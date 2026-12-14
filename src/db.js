/**
 * Datenbank-Setup mit better-sqlite3-multiple-ciphers (SQLCipher-kompatibler
 * Fork von better-sqlite3, identische API) — die komplette Datenbankdatei
 * liegt verschlüsselt auf der Platte, nicht nur einzelne Felder. Schützt die
 * Datei selbst und Backups davon, falls mehrere Personen Zugriff auf den
 * Server haben; schützt NICHT gegen jemanden mit Zugriff auf den laufenden
 * Prozess/dessen Umgebungsvariablen (der käme über den Schlüssel ohnehin an
 * die Klardaten). Erstellt beim Start das Schema, falls die DB-Datei fehlt,
 * und verschlüsselt eine vorhandene Klartext-Datei einmalig automatisch
 * (siehe migriereZuVerschluesselt()).
 *
 * Tabellen (1:1 vom alten Flask-Modell übernommen):
 *   users, invitations, schuljahre, klassen, schueler, faecher,
 *   fach_zuweisungen, klassen_lehrkraefte,
 *   klausuren, klausur_ergebnisse, unterrichtsleistungen, ul_ergebnisse,
 *   noten, fehlzeiten
 */

import Database from 'better-sqlite3-multiple-ciphers';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseSchuljahr } from './schuljahr-utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_DB_PATH = path.join(__dirname, '..', 'data', 'noten.sqlite3');
export const DB_PATH = process.env.DB_PFAD || DEFAULT_DB_PATH;

// Eigene ENV-Variable statt SECRET, damit sich der DB-Schlüssel unabhängig
// vom Session-Secret setzen lässt. Der Schlüssel MUSS aus der Umgebung
// kommen — die einzige Ausnahme ist die Testsuite.
//
// Bewusst NICHT an "ist nicht Produktion" gekoppelt: NODE_ENV wird auf einem
// Plesk-Server leicht vergessen, und ein Ersatzschlüssel aus dem Quelltext
// hätte die Verschlüsselung dann still wertlos gemacht — die Datei wäre zwar
// verschlüsselt gewesen, aber mit einem Schlüssel, der öffentlich im
// Repository steht. Hier muss NODE_ENV=test ausdrücklich gesetzt sein
// (was in app.js ohnehin den Serverstart unterbindet), sonst bricht der
// Start ab. Für die Testsuite reicht ein fester Wert: jeder Lauf legt eine
// eigene, frische Wegwerf-Datenbank in einem temporären Verzeichnis an.
const TEST_SCHLUESSEL = 'nur-fuer-die-testsuite-niemals-fuer-echte-daten';
export const DB_ENCRYPTION_KEY = process.env.DB_ENCRYPTION_KEY
  || (process.env.NODE_ENV === 'test' ? TEST_SCHLUESSEL : null);
if (!DB_ENCRYPTION_KEY) {
  console.error(
    'FEHLER: ENV-Variable DB_ENCRYPTION_KEY ist nicht gesetzt.\n'
    + 'Die Datenbank wird damit verschlüsselt und ist ohne diesen Schlüssel nicht mehr lesbar.\n'
    + 'Erzeugen mit:  openssl rand -hex 32\n'
    + 'Setzen in Plesk unter Node.js → Umgebungsvariablen (lokal: export DB_ENCRYPTION_KEY=...).\n'
    + 'Den Schlüssel getrennt von der Datenbank sichern — geht er verloren, sind die Daten unwiederbringlich verloren.',
  );
  process.exit(1);
}

// Schema-Version für Migrationen
export const SCHEMA_VERSION = 24;

// Spalten der beiden Sitzplan-Tabellen — einmal definiert, damit SCHEMA
// (neue Datenbanken) und der Neuaufbau in migriereSitzplanRaeume()
// (Bestandsdatenbanken) garantiert dieselbe Struktur erzeugen. Der Raum ist
// Teil des Schlüssels und case-unabhängig: "A 204" und "a 204" sind derselbe.
const SITZPLAENE_SPALTEN = `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    raum TEXT NOT NULL DEFAULT '' COLLATE NOCASE,
    plaetze TEXT NOT NULL DEFAULT '[]', -- JSON-Array: [{id, x, y, text}]
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (klasse_id, owner_id, raum)`;
const SITZPLAN_GETEILT_SPALTEN = `
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    raum TEXT NOT NULL DEFAULT '' COLLATE NOCASE,
    plaetze TEXT NOT NULL DEFAULT '[]',
    geteilt_von_id INTEGER REFERENCES users(id),
    geteilt_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (klasse_id, raum)`;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- COLLATE NOCASE: Der Login sucht den Benutzernamen unabhängig von
    -- Groß-/Kleinschreibung (das AD tut das bei sAMAccountName auch), also
    -- muss er auch case-unabhängig EINDEUTIG sein. Ohne das konnten
    -- "mueller" und "Mueller" nebeneinander existieren, und die Login-Suche
    -- traf eine beliebige der beiden Zeilen -- ein per Einladungslink
    -- angelegtes Konto konnte damit eine LDAP-Lehrkraft dauerhaft aussperren.
    -- (NOCASE faltet nur ASCII A-Z; "Müller"/"müller" bleiben verschieden.)
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'teacher',
    display_name TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    invited_by_id INTEGER REFERENCES users(id),
    -- 'lokal': Login per Passwort (Einladungslink). 'ldap': Login per LDAP-Bind,
    -- password_hash ist dann nur ein nie verwendeter Platzhalter.
    auth_source TEXT NOT NULL DEFAULT 'lokal',
    -- Stabile Kennung aus dem Verzeichnis (z. B. sAMAccountName), nur bei auth_source='ldap'.
    login_sub TEXT
);

CREATE TABLE IF NOT EXISTS invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    email TEXT,
    display_name TEXT,
    role TEXT NOT NULL DEFAULT 'teacher',
    created_by_id INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT,
    used_at TEXT,
    used_by_id INTEGER REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS schuljahre (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bezeichnung TEXT NOT NULL UNIQUE,
    gewichtung_muendlich INTEGER NOT NULL DEFAULT 60
);

CREATE TABLE IF NOT EXISTS klassen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schuljahr_id INTEGER NOT NULL REFERENCES schuljahre(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    notenschluessel TEXT NOT NULL DEFAULT 'IHK',
    notenschluessel_csv TEXT NOT NULL DEFAULT '',
    -- Lehrkraft, die die Klasse selbst angelegt hat (Selbstbedienung ohne
    -- vorherige Admin-Zuweisung). NULL bei admin-angelegten Klassen.
    created_by_id INTEGER REFERENCES users(id),
    -- Optional: Schüler/innen dieser Klasse werden an zwei Schulen
    -- unterrichtet (z. B. duales Modell) — Fehlzeiten-Erfassung bekommt
    -- dann zwei Spalten je Typ + Summe, siehe fehlzeiten_schule2.
    zwei_schulen INTEGER NOT NULL DEFAULT 0,
    -- Erlaubt anderen Lehrkräften, bei einer Namenskollision beim
    -- Selbst-Anlegen sofort ein eigenes Fach in dieser Klasse anzulegen,
    -- ohne Zustimmung der bereits verbundenen Personen (siehe
    -- src/klassen-verknuepfung.js). Ersetzt die frühere
    -- Verknüpfungsanfrage mit Einstimmigkeitszwang.
    offen_fuer_beitritt INTEGER NOT NULL DEFAULT 0,
    -- Nur gesetzt bei notenschluessel = 'SPA': 'SPA_REGULAR' oder 'SPA_PIA'
    -- (siehe src/spa-schema.js) -- bestimmt, welche Fächer/Komponenten/
    -- Gewichte gelten. Eine SPA-Klasse läuft durchgehend über 4 Halbjahre
    -- (2 Schuljahre) (die frühere Funktion "Klasse ins nächste Schuljahr übertragen" entfällt).
    spa_bildungsgang TEXT,
    -- Interne, unsichtbare Hülle für einen Kurs OHNE Ausgangsklasse (siehe
    -- routes/teacher.js /kurse/neu): ein Kurs bleibt technisch an eine
    -- "Heimat-Klasse" gebunden (Schuljahr/Notenschlüssel, siehe
    -- src/fach-teilnehmer.js), braucht dafür aber keine echte, für
    -- Lehrkräfte sichtbare Klasse mit eigenen Schüler/innen -- eine solche
    -- Hülle hat nie eigene Schüler/innen (die Teilnehmerliste des Kurses
    -- kommt ausschließlich über fach_teilnehmer) und wird aus jeder
    -- Klassen-Auflistung herausgefiltert (ladeMeineKlassen und alle Stellen,
    -- die "echte" Klassen aufzählen).
    ist_kurs_huelle INTEGER NOT NULL DEFAULT 0,
    -- Sammelklasse "Ohne Klasse" je Schuljahr: nimmt beim Löschen einer
    -- Klasse deren Schüler/innen (nur Stammdaten, keine Noten/Fächer) auf
    -- und ist kein echter Jahrgang -- siehe src/klassenwechsel.js.
    ist_ablage INTEGER NOT NULL DEFAULT 0,
    UNIQUE (schuljahr_id, name)
);

CREATE TABLE IF NOT EXISTS schueler (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    nachname TEXT NOT NULL,
    vorname TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    -- 'aktiv' oder 'abgang' -- ein Abgang entfernt die Person aus allen
    -- AKTUELLEN Notentafeln (siehe schueler-utils.js), ohne die Noten
    -- vergangener Halbjahre zu löschen (die bleiben an die schueler_id
    -- gebunden stehen, siehe Abgangszeugnis in fach-abschluss.js).
    status TEXT NOT NULL DEFAULT 'aktiv',
    abgang_am TEXT
);

CREATE TABLE IF NOT EXISTS faecher (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    -- Optional: manche Fächer laufen über mehrere Schuljahre und werden nie
    -- "abgeschlossen" — daher bewusst kein Pflichtfeld. Ist es gesetzt, ist
    -- die Fachabschlussnote je Schüler/in in fach_abschlussnoten eingefroren
    -- (siehe src/fach-abschluss.js) und wird nicht mehr live neu berechnet.
    abgeschlossen INTEGER NOT NULL DEFAULT 0,
    abgeschlossen_am TEXT,
    abgeschlossen_von_id INTEGER REFERENCES users(id),
    -- Ein Kurs ist strukturell ein ganz normales Fach (Klausuren, ULs,
    -- Teilnehmerliste funktionieren identisch) -- die Markierung dient nur
    -- der Anzeige (z. B. eigene Rubrik in "Klassen-Verwaltung", siehe
    -- routes/teacher.js /kurse/neu) und schränkt nichts an der Notenlogik ein.
    ist_kurs INTEGER NOT NULL DEFAULT 0,
    -- Nur bei SPA-Klassen gesetzt: Schlüssel in src/spa-schema.js (z. B.
    -- 'LF2', 'PRAXIS', 'WPK'), bestimmt das feste Bewertungsschema dieses
    -- Fachs. spa_wpk_kurs ist nur beim WPK-Fach genutzt (Name des gewählten
    -- Wahlpflichtkurses, siehe WPK_KURSE).
    spa_fach_key TEXT,
    spa_wpk_kurs TEXT,
    UNIQUE (klasse_id, name)
);

-- Eingaben je (Fach × Schüler:in × Halbjahr) für SPA-Fächer: der
-- Direktwert (halbjahrModus 'direkt'), eine optionale Prüfungsnote (nur
-- angezeigt bzw. bei Englisch/Mathematik 4. Hj. über pruefungswert in die
-- Endnote verrechnet, siehe src/spa-noten-service.js) sowie eine importierte
-- (importierte) Endnote, die die Berechnung überschreibt. Komponentenwerte
-- (halbjahrModus 'komponenten_gewichtet') stehen separat in
-- spa_komponenten_noten.
CREATE TABLE IF NOT EXISTS spa_eingaben (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr INTEGER NOT NULL,
    ist_na INTEGER NOT NULL DEFAULT 0,
    direktwert REAL,
    pruefungswert REAL,
    importierte_endnote REAL,
    UNIQUE (fach_id, schueler_id, halbjahr)
);

-- Komponentenwerte je (Fach × Schüler:in × Halbjahr × Komponente) für SPA-
-- Fächer mit halbjahrModus 'komponenten_gewichtet' (z. B. LF2: gesundheit/
-- erziehung/entwicklung).
CREATE TABLE IF NOT EXISTS spa_komponenten_noten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr INTEGER NOT NULL,
    komponente_schluessel TEXT NOT NULL,
    punkte REAL,
    UNIQUE (fach_id, schueler_id, halbjahr, komponente_schluessel)
);

-- SPA: Klausuren/Unterrichtsleistung eines Fachs (wie bei IHK, Tabellen
-- klausuren/unterrichtsleistungen/unterricht_termine mit halbjahr = "<n>. Halbjahr")
-- ergeben je Halbjahr eine Leistungsnote, die in Punkte umgerechnet den Punktwert
-- des Halbjahres ersetzt (bzw. bei Fächern mit Komponenten die hier gewählte
-- Komponente füttert), solange dort nichts von Hand eingetragen ist -- siehe
-- src/spa-leistung.js.
CREATE TABLE IF NOT EXISTS spa_leistung_ziele (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr INTEGER NOT NULL,
    komponente_schluessel TEXT NOT NULL,
    UNIQUE (fach_id, halbjahr)
);

-- Pro Person gewählte Quellfächer für eine Position des SPA-Abschlusszeugnisses
-- (position = "<Fach-Schlüssel>:<Halbjahr>", z. B. "LF1:4"). Ohne Zeilen gilt
-- der Standard (das SPA-Fach der aktuellen Klasse); mit Zeilen wird die Position
-- aus den gewählten Fächern (auch früherer Klassen) zusammengestellt,
-- siehe src/spa-zeugnis-quellen.js.
CREATE TABLE IF NOT EXISTS spa_zeugnis_quellen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    position TEXT NOT NULL,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    UNIQUE (schueler_id, position, fach_id)
);

-- Je Klasse (genauer: je SPA-Fach, das schon eindeutig zu einer Klasse
-- gehört) abgeschaltete Rest-Anteil-Komponenten eines Lernfelds (z. B. LF3:
-- Kunst/Spiel/Musik/Bewegung) -- eine Zeile bedeutet "deaktiviert", ihr
-- Fehlen "aktiv" (Default). Nur Komponenten mit restAnteil=true in
-- src/spa-schema.js sind schaltbar (feste Gewichte wie Pädagogik/Bericht
-- bleiben immer aktiv); die Berechnung verteilt das Restbudget dann auf die
-- verbleibenden aktiven Rest-Komponenten (siehe spa-grade-calc.js,
-- berechneZwischennote). Von der Klassenleitung änderbar, siehe
-- spaSchemaFuerFach()/spaSetzeKomponenteAktiv() in spa-noten-service.js.
CREATE TABLE IF NOT EXISTS spa_deaktivierte_komponenten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr INTEGER NOT NULL,
    komponente_schluessel TEXT NOT NULL,
    UNIQUE (fach_id, halbjahr, komponente_schluessel)
);

-- Explizite Teilnehmerliste je Fach statt "alle Schüler/innen der Klasse":
-- beim Anlegen eines Fachs mit der ganzen Heimat-Klasse (klasse_id oben)
-- vorbefüllt, danach frei anpassbar (einzelne abwählen, oder Schüler/innen
-- aus ANDEREN Klassen desselben Schuljahres hinzufügen) -- deckt
-- klassenübergreifende Kurse mit nur einem Teil der Schüler/innen ab, ohne
-- dass die Kurslehrkraft eine eigene Fake-Klasse anlegen muss. Die
-- Fachabschlussnote, der Sync-Stand und die Klassenleitungs-Übersicht
-- richten sich nach dieser Liste (siehe src/noten-service.js,
-- src/fach-abschluss.js, routes/teacher.js Halbjahresübersicht).
CREATE TABLE IF NOT EXISTS fach_teilnehmer (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    UNIQUE (fach_id, schueler_id)
);

-- Eingefrorene Fachabschlussnote je Schüler/in (Mittelwert aus allen
-- vorhandenen Halbjahren dieses Fachs, siehe src/fach-abschluss.js). Wird beim "Fach abschließen"
-- (neu) berechnet und beim "wieder öffnen" NICHT gelöscht (nur der
-- abgeschlossen-Status auf faecher), damit ein erneutes Abschließen die
-- Werte einfach überschreibt.
CREATE TABLE IF NOT EXISTS fach_abschlussnoten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    note REAL,
    UNIQUE (fach_id, schueler_id)
);

-- Direkt eingetragene Endnote je Fach, Schüler/in und Halbjahr. Sie ersetzt
-- die aus Klausuren/Unterrichtsleistung berechnete Halbjahresnote (z. B. für
-- vergangene Halbjahre, die die Klassenleitung direkt einträgt, oder wenn die
-- Fachlehrkraft die Endnote selbst festlegt). ntg = 1: "nicht teilgenommen"
-- (note bleibt NULL, zählt in keinen Schnitt).
CREATE TABLE IF NOT EXISTS halbjahr_endnoten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    note REAL,
    ntg INTEGER NOT NULL DEFAULT 0,
    eingetragen_von_id INTEGER REFERENCES users(id),
    eingetragen_am TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (fach_id, schueler_id, halbjahr)
);

-- Notensperre: nach der Notenkonferenz kann die Klassenleitung die Noten
-- einer/eines Schüler:in klassenweit für ein Halbjahr sperren — betroffene
-- Fachlehrkräfte können dann keine Punkte/Noten mehr für diese Person
-- eintragen (siehe Durchsetzung in routes/teacher.js), können aber eine
-- Aufhebung anfragen statt selbst zu entsperren.
CREATE TABLE IF NOT EXISTS notensperren (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    gesperrt_von_id INTEGER REFERENCES users(id),
    gesperrt_am TEXT NOT NULL DEFAULT (datetime('now')),
    aufhebung_angefragt INTEGER NOT NULL DEFAULT 0,
    aufhebung_angefragt_von_id INTEGER REFERENCES users(id),
    aufhebung_angefragt_am TEXT,
    aufhebung_grund TEXT,
    UNIQUE (klasse_id, schueler_id, halbjahr)
);

CREATE TABLE IF NOT EXISTS fach_zuweisungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    -- "automatisch mit Klassenleitung synchronisieren": bei 1 löst jede
    -- Notenänderung dieser Lehrkraft in diesem Fach sofort einen Sync aus
    -- (siehe src/noten-sync.js), statt nur auf Knopfdruck.
    auto_sync INTEGER NOT NULL DEFAULT 0,
    UNIQUE (user_id, fach_id)
);

-- Fächer-Vorlagen (je Lehrkraft und Notenschlüssel): die Fächerstruktur einer
-- Klasse (Fächer, Unterfächer, Halbjahre, Gewichte, Verrechnung) zum Wiederverwenden
-- bei neuen Klassen -- bewusst OHNE Lehrkraftzuordnung (siehe src/fach-vorlagen.js).
CREATE TABLE IF NOT EXISTS fach_vorlagen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    notenschluessel TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (user_id, notenschluessel, name)
);

CREATE TABLE IF NOT EXISTS fach_vorlagen_faecher (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vorlage_id INTEGER NOT NULL REFERENCES fach_vorlagen(id) ON DELETE CASCADE,
    parent_id INTEGER REFERENCES fach_vorlagen_faecher(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    halbjahre TEXT,
    gewicht REAL,
    verrechnung TEXT
);

-- SPA-Vorlagen (je Lehrkraft): die komplette, frei editierbare Fächervorgabe für SPA-Klassen
-- (Fächer mit Bewertungsschema je Halbjahr) als JSON, siehe src/spa-vorlagen.js.
CREATE TABLE IF NOT EXISTS spa_vorlagen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    bildungsgang TEXT NOT NULL,
    konfig TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS klassen_lehrkraefte (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    UNIQUE (user_id, klasse_id, fach_id)
);

-- Klassen-weite Klassenleitung (im Unterschied zu klassen_lehrkraefte oben,
-- das historisch je Fach eine Zeile braucht). Wer hier steht, sieht alle
-- Noten der Klasse und kann Fächer anlegen/Lehrkräfte zuordnen.
CREATE TABLE IF NOT EXISTS klassenleitung (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (klasse_id, user_id)
);

-- VERALTET, wird nicht mehr beschrieben: frühere Verknüpfungsanfrage bei
-- Namenskollision mit Einstimmigkeitszwang aller bereits verbundenen
-- Personen. Ersetzt durch klassen.offen_fuer_beitritt (siehe
-- src/klassen-verknuepfung.js) -- schneller für den Normalfall (dieselbe
-- Klasse, zweites Fach) und ohne Warten auf mehrere Zustimmungen. Die
-- Tabellen bleiben stehen, damit eine bestehende Installation mit noch
-- offenen Alt-Anfragen nicht durch eine DROP-TABLE-Migration Daten
-- verliert; es werden nur keine neuen Zeilen mehr angelegt.
CREATE TABLE IF NOT EXISTS klassen_verknuepfungsanfragen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ziel_klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    angefragt_von_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vorgeschlagenes_fach TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'offen', -- 'offen' | 'angenommen' | 'abgelehnt'
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    entschieden_at TEXT
);

CREATE TABLE IF NOT EXISTS klassen_verknuepfungsantworten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anfrage_id INTEGER NOT NULL REFERENCES klassen_verknuepfungsanfragen(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    zustimmung INTEGER, -- NULL = noch offen, 1 = zugestimmt, 0 = abgelehnt
    entschieden_at TEXT,
    UNIQUE (anfrage_id, user_id)
);

-- Zuletzt synchronisierte Gesamtnote je Fach/Halbjahr/Schüler ("Sync-Stand").
-- Wird NICHT live berechnet, sondern nur beim Sync (Knopfdruck oder
-- Auto-Sync) aktualisiert — genau das gibt der Klassenleitung Einblick,
-- ohne live in fremde Notentafeln schauen zu können (src/noten-sync.js).
CREATE TABLE IF NOT EXISTS fach_sync_stand (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    note REAL,
    synced_at TEXT NOT NULL DEFAULT (datetime('now')),
    synced_by_id INTEGER REFERENCES users(id),
    -- Von der Klassenleitung im Konferenzmodus überschriebene Note (z. B.
    -- Entscheidung der Notenkonferenz) — bleibt bei einem erneuten Sync durch
    -- die Fachlehrkraft erhalten (das UPSERT in noten-sync.js aktualisiert nur
    -- note/synced_at/synced_by_id) und wird angezeigt, falls gesetzt.
    konferenz_note REAL,
    konferenz_note_von_id INTEGER REFERENCES users(id),
    konferenz_note_am TEXT,
    UNIQUE (fach_id, halbjahr, schueler_id)
);

-- Zeitpunkt des letzten Syncs je Fach/Halbjahr (für die Anzeige "zuletzt
-- synchronisiert am ..." unabhängig von einzelnen Schüler-Zeilen).
CREATE TABLE IF NOT EXISTS fach_sync_meta (
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    synced_at TEXT NOT NULL DEFAULT (datetime('now')),
    synced_by_id INTEGER REFERENCES users(id),
    PRIMARY KEY (fach_id, halbjahr)
);

CREATE TABLE IF NOT EXISTS klausuren (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    name TEXT NOT NULL,
    -- Datum der Klausur (YYYY-MM-DD), optional -- Nachweis, wann die
    -- Leistung erbracht wurde (z. B. für eine Notenkonferenz).
    datum TEXT,
    max_punkte_pro_aufgabe TEXT NOT NULL DEFAULT '[]',
    gewichtung REAL NOT NULL DEFAULT 0,
    -- Mehrteilige Klausur (JSON, siehe parseKlausurTeile in src/grade-calc.js);
    -- NULL = einteilig. Die Aufgaben-Punkte bleiben eine einzige Liste, die
    -- Teile gruppieren sie nur der Reihe nach.
    teile TEXT
);

CREATE TABLE IF NOT EXISTS klausur_ergebnisse (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klausur_id INTEGER NOT NULL REFERENCES klausuren(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    punkte TEXT NOT NULL DEFAULT '[]',
    UNIQUE (klausur_id, schueler_id)
);

CREATE TABLE IF NOT EXISTS unterrichtsleistungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    name TEXT NOT NULL,
    -- Datum der Zusatzleistung (YYYY-MM-DD), optional -- Nachweis, wann die
    -- Leistung erbracht wurde (z. B. für eine Notenkonferenz).
    datum TEXT,
    max_punkte_pro_aufgabe TEXT NOT NULL DEFAULT '[]',
    gewichtung REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ul_ergebnisse (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ul_id INTEGER NOT NULL REFERENCES unterrichtsleistungen(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    punkte TEXT NOT NULL DEFAULT '[]',
    UNIQUE (ul_id, schueler_id)
);

-- Datumstabelle für die Unterrichtsleistung: eine Spalte je Unterrichtstermin,
-- eine Note je Schüler/in und Termin, ohne Einzelgewichtung -- der
-- Durchschnitt aller eingetragenen Werte bildet die Basis der
-- Unterrichtsleistungsnote (siehe unterrichtsleistungNote() in
-- grade-calc.js). "unterrichtsleistungen" bleiben davon unberührt und
-- fungieren seither als frei gewichtbare Zusatzleistungen (z. B.
-- Präsentationen), deren Gewichtung den Anteil bestimmt, den die
-- Datumstabelle NICHT ausmacht.
CREATE TABLE IF NOT EXISTS unterricht_termine (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    datum TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_unterricht_termine_fach ON unterricht_termine(fach_id, halbjahr);

-- Optionale Abschnitte der Datumstabelle: Ein Termin gehört zum Abschnitt mit dem
-- spätesten ab_datum <= Termin-Datum (liegt er vor dem ersten, zum ersten). Jeder
-- Abschnitt hat eine übergeordnete Notiz, eine Zwischennote (Schnitt seiner
-- Termine) und eine relative Gewichtung für den Datumstabellen-Durchschnitt.
CREATE TABLE IF NOT EXISTS unterricht_abschnitte (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    ab_datum TEXT NOT NULL,
    titel TEXT NOT NULL DEFAULT '',
    notiz TEXT NOT NULL DEFAULT '',
    gewichtung REAL NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_unterricht_abschnitte_fach ON unterricht_abschnitte(fach_id, halbjahr, ab_datum);

CREATE TABLE IF NOT EXISTS unterricht_noten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    termin_id INTEGER NOT NULL REFERENCES unterricht_termine(id) ON DELETE CASCADE,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    wert REAL,
    UNIQUE (termin_id, schueler_id)
);

CREATE TABLE IF NOT EXISTS noten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    typ TEXT NOT NULL,
    wert REAL NOT NULL,
    position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS fehlzeiten (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    typ TEXT NOT NULL,
    stunden REAL NOT NULL DEFAULT 0,
    notiz TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (schueler_id, halbjahr, typ)
);

-- Fehlzeiten an der zweiten Schule, für Klassen mit klassen.zwei_schulen=1
-- (z. B. Schüler/innen im dualen Modell, die an zwei Schulen unterrichtet
-- werden). Bewusst eine separate Tabelle statt einer weiteren Spalte in
-- fehlzeiten, damit die bestehende UNIQUE-Zeile pro Schüler/Halbjahr/Typ
-- unangetastet bleibt — die Summe beider Tabellen ergibt den Gesamtwert.
CREATE TABLE IF NOT EXISTS fehlzeiten_schule2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    typ TEXT NOT NULL,
    stunden REAL NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (schueler_id, halbjahr, typ)
);

-- Notizen aus Notenbesprechungen (typ='besprechung', an ein Fach gebunden)
-- oder Notenkonferenz-Entscheidungen (typ='konferenz', fach_id NULL,
-- klassenweit). Mehrere Einträge pro Schüler/Halbjahr möglich (Verlauf statt
-- ein überschreibbares Feld).
CREATE TABLE IF NOT EXISTS notenbesprechung_notizen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    fach_id INTEGER REFERENCES faecher(id) ON DELETE CASCADE,
    halbjahr TEXT NOT NULL,
    typ TEXT NOT NULL DEFAULT 'besprechung', -- 'besprechung' | 'konferenz'
    text TEXT NOT NULL,
    created_by_id INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Freie Notizen zu einer Person auf der Klassenleitungsseite (Fehlzeiten) —
-- unabhängig von notenbesprechung_notizen (an Noten/Halbjahre gebunden) und
-- vom alten fehlzeiten.notiz-Feld (je Fehlzeitenart, nicht mehr im UI
-- genutzt, aber aus Bestandsschutz nicht gelöscht). Verlauf statt ein
-- überschreibbares Feld — mehrere Klassenlehrkräfte tragen hier
-- gemeinsam ein, keiner soll den Eintrag der/des anderen überschreiben.
CREATE TABLE IF NOT EXISTS schueler_notizen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_by_id INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sitzplan: freie Anordnung auf einem "Blatt" (x/y in Prozent, damit
-- beliebige Raumformen abgebildet werden können, statt eines starren
-- Raster-Layouts). Je Klasse und RAUM (eine Klasse sitzt im Computerraum
-- anders als im Klassenraum) hat jede Lehrkraft mit Klassenzugriff einen
-- eigenen, privaten Entwurf — erst per Knopfdruck (Übertragen) wird er in
-- sitzplan_geteilt kopiert und damit für andere Lehrkräfte der Klasse
-- sichtbar (gleiches Prinzip wie der Noten-Sync: kein automatisches Teilen).
-- raum = '' steht für Pläne aus der Zeit vor der Raumangabe.
CREATE TABLE IF NOT EXISTS sitzplaene (${SITZPLAENE_SPALTEN});

-- Der zuletzt an alle Lehrkräfte der Klasse übertragene Stand je Raum.
CREATE TABLE IF NOT EXISTS sitzplan_geteilt (${SITZPLAN_GETEILT_SPALTEN});

CREATE TABLE IF NOT EXISTS schema_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Eine feste Zeile (id=1) mit der LDAP-Konfiguration aus der Admin-Oberfläche.
-- bind_pw_encrypted ist AES-256-GCM-verschlüsselt (Schlüssel aus ENV SECRET
-- abgeleitet, siehe src/auth/secret-crypto.js) — niemals im Klartext abgelegt
-- und über die Oberfläche auch nicht wieder auslesbar.
CREATE TABLE IF NOT EXISTS ldap_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    url TEXT,
    base_dn TEXT,
    user_filter TEXT,
    bind_user_template TEXT,
    bind_dn TEXT,
    bind_pw_encrypted TEXT,
    login_attr TEXT,
    name_attr TEXT,
    teacher_search_filter TEXT,
    tls_ca_pem TEXT,
    tls_reject_unauthorized INTEGER NOT NULL DEFAULT 1,
    -- Legt bei jeder erfolgreichen LDAP-Anmeldung automatisch ein Konto an,
    -- falls noch keins existiert (statt Pflicht-Import durch den Admin).
    auto_provision INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Server-seitiger Sitzungsspeicher für @fastify/session
-- (src/auth/sqlite-session-store.js) statt des Default-In-Memory-Stores.
-- Damit übersteht eine Anmeldung einen App-Neustart (z. B. nach jedem
-- Deploy auf Plesk) — ohne diese Tabelle wären sonst alle angemeldeten
-- Personen bei jedem Neustart ohne Vorwarnung ausgeloggt.
-- Anonyme Nutzungsstatistik (src/aktivitaet.js): KEINE Verknüpfung mit Konten. profil ist ein nicht umkehrbarer Zufallswert
-- (HMAC mit Schlüssel aus der Umgebung, nicht aus der Datenbank), nur auf Tagesebene; Tageszeiten stehen nur als Summe aller
-- Personen in nutzung_stunden.
-- Favoriten der Lehrkräfte in der Noteneingabe (Stern an der Fach-Kachel): reine Anzeige-Vorliebe pro Konto.
CREATE TABLE IF NOT EXISTS fach_favoriten (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, fach_id)
);
-- Eigene Auswahl der Funktionen je Konto (src/funktionen.js): profil = gewähltes Startprofil ('einfach' | 'klassenleitung' | 'alles'),
-- NULL = noch nicht gewählt (dann ist alles sichtbar); aktiv = JSON-Liste der eingeschalteten Funktionen.
CREATE TABLE IF NOT EXISTS user_funktionen (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    profil TEXT,
    aktiv TEXT NOT NULL DEFAULT '[]'
);
-- Anfragen einer Lehrkraft, sich zu einem Fach zu setzen, für das schon Lehrkräfte eingetragen sind (src/fach-anfragen.js). Entscheiden darf
-- eine der eingetragenen Lehrkräfte oder die Klassenleitung; solange status = 'offen', erscheint sie ihnen auf der Startseite.
-- gesehen = 1: die anfragende Person hat die Antwort (bestätigt/abgelehnt) auf ihrer Startseite weggeklickt.
CREATE TABLE IF NOT EXISTS fach_anfragen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id INTEGER NOT NULL REFERENCES faecher(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'offen', -- 'offen' | 'bestaetigt' | 'abgelehnt'
    erstellt_am TEXT NOT NULL DEFAULT (datetime('now')),
    entschieden_von_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    entschieden_am TEXT,
    gesehen INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_fach_anfragen_fach ON fach_anfragen(fach_id, status);
CREATE INDEX IF NOT EXISTS idx_fach_anfragen_user ON fach_anfragen(user_id, status);

-- Kleine persönliche Einstellungen je Konto (src/einstellungen.js), z. B. ob die Klausur-Statistik eingeblendet ist; sie gelten
-- auf jedem Gerät und Browser (nicht nur im localStorage des einen Browsers).
CREATE TABLE IF NOT EXISTS user_einstellungen (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    schluessel TEXT NOT NULL,
    wert TEXT NOT NULL,
    PRIMARY KEY (user_id, schluessel)
);
-- Anonyme Funktionsnutzung (siehe src/aktivitaet.js): wie nutzung_tage nur ein nicht umkehrbares Profil je Person, nur Tage.
CREATE TABLE IF NOT EXISTS nutzung_funktionen (
    profil TEXT NOT NULL,
    tag TEXT NOT NULL,
    funktion TEXT NOT NULL,
    aufrufe INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (profil, tag, funktion)
);
CREATE INDEX IF NOT EXISTS idx_nutzung_funktionen_tag ON nutzung_funktionen(tag);
-- Rückmeldungen der Nutzer:innen (src/feedback.js): ohne Konto-Bezug, solange „Namen mitsenden“ nicht gewählt wurde.
CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    art TEXT NOT NULL,
    text TEXT NOT NULL,
    funktion TEXT,
    seite TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'neu',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS nutzung_tage (
    profil TEXT NOT NULL,
    tag TEXT NOT NULL,
    anfragen INTEGER NOT NULL DEFAULT 0,
    eingaben INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (profil, tag)
);
CREATE INDEX IF NOT EXISTS idx_nutzung_tage_tag ON nutzung_tage(tag);
CREATE TABLE IF NOT EXISTS nutzung_stunden (
    tag TEXT NOT NULL,
    stunde INTEGER NOT NULL,
    anfragen INTEGER NOT NULL DEFAULT 0,
    eingaben INTEGER NOT NULL DEFAULT 0,
    nutzer INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (tag, stunde)
);

CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- Ratelimit für Login-Versuche (src/auth/login-ratelimit.js): ab dem 3.
-- Fehlversuch in Folge für einen Benutzernamen wird die Anmeldung für eine
-- Weile gesperrt, jede weitere fehlgeschlagene Anmeldung danach verdoppelt
-- die Sperrdauer (exponentieller Backoff gegen automatisiertes
-- Durchprobieren von Passwörtern).
-- Einmal-Codes für Single Sign-on von Schwester-Apps (src/sso.js): Der
-- Lehrerkalender schickt Lehrkräfte zum Anmelden hierher und tauscht danach
-- server-zu-server einen 60 Sekunden gültigen Code gegen die Identität ein.
-- Gespeichert wird nur der SHA-256-Hash des Codes — ein Blick in die DB
-- erlaubt also kein Nachspielen. Der Code wird beim Einlösen gelöscht.
CREATE TABLE IF NOT EXISTS sso_codes (
    code_hash TEXT PRIMARY KEY,
    client_id TEXT NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    redirect_uri TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sso_codes_expires_at ON sso_codes(expires_at);

-- Angaben für Datenschutzerklärung und Impressum (Admin → Rechtliches): ein Eintrag je Feld.
CREATE TABLE IF NOT EXISTS rechtliche_angaben (
    schluessel TEXT PRIMARY KEY,
    wert TEXT NOT NULL DEFAULT ''
);

-- Datensicherung (Admin → Datensicherung): eine feste Zeile (id=1) mit dem Sicherungsziel und ein Protokoll der Läufe.
-- passwort_verschluesselt ist AES-256-GCM-verschlüsselt (siehe src/auth/secret-crypto.js), nie im Klartext.
CREATE TABLE IF NOT EXISTS backup_einstellungen (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    aktiv INTEGER NOT NULL DEFAULT 0,
    typ TEXT NOT NULL DEFAULT 'verzeichnis',          -- 'verzeichnis' | 'webdav'
    ziel TEXT NOT NULL DEFAULT '',                    -- absoluter Pfad bzw. WebDAV-Adresse
    benutzer TEXT NOT NULL DEFAULT '',
    passwort_verschluesselt TEXT NOT NULL DEFAULT '',
    intervall_stunden INTEGER NOT NULL DEFAULT 24,
    aufbewahren INTEGER NOT NULL DEFAULT 14           -- so viele Sicherungen bleiben am Ziel (neueste)
);

CREATE TABLE IF NOT EXISTS backup_laeufe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gestartet_at TEXT NOT NULL,
    beendet_at TEXT,
    ausloeser TEXT NOT NULL DEFAULT 'geplant',        -- 'geplant' | 'manuell'
    ok INTEGER NOT NULL DEFAULT 0,
    dateiname TEXT NOT NULL DEFAULT '',
    groesse INTEGER NOT NULL DEFAULT 0,
    meldung TEXT NOT NULL DEFAULT ''
);

-- Übergeordnete Notenschlüssel (IHK, BG): Admin → Notenschlüssel. Ohne Zeile gilt die Vorgabe aus src/grade-calc.js.
-- Jede Änderung zählt version hoch; wer den Schlüssel nutzt, bekommt einmalig einen Hinweis (notenschluessel_gelesen).
CREATE TABLE IF NOT EXISTS notenschluessel_global (
    typ TEXT PRIMARY KEY CHECK (typ IN ('IHK', 'BG', 'SPA')),
    csv TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    hinweis TEXT NOT NULL DEFAULT '',
    geaendert_at TEXT NOT NULL DEFAULT (datetime('now')),
    geaendert_von_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- Verlauf der übergeordneten Notenschlüssel: jede Fassung gilt ab gueltig_ab (UTC). Ein Halbjahr wird mit der
-- Fassung berechnet, die zum Ende des Halbjahrs galt; gesperrte Noten (Notenkonferenz) mit der Fassung vom Zeitpunkt
-- der Sperre (siehe csvRechner in src/notenschluessel.js). Die beim Einführen geltende Fassung gilt rückwirkend für alles.
CREATE TABLE IF NOT EXISTS notenschluessel_fassungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    typ TEXT NOT NULL,
    version INTEGER NOT NULL,
    csv TEXT NOT NULL,
    gueltig_ab TEXT NOT NULL
);

-- API-Schlüssel für KI-Agenten und andere Programme (siehe src/api-keys.js, docs/API.md): persönlich je Lehrkraft, mit deren Rechten.
-- Gespeichert wird nur der SHA-256-Hash; der Schlüssel selbst wird einmalig bei der Anlage angezeigt.
CREATE TABLE IF NOT EXISTS api_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_hash TEXT NOT NULL UNIQUE,
    key_prefix TEXT NOT NULL,
    scope TEXT NOT NULL DEFAULT 'lesen' CHECK (scope IN ('lesen', 'schreiben')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT,
    last_used_at TEXT,
    revoked_at TEXT,
    -- vom Admin vorübergehend deaktiviert (wieder aktivierbar); widerrufen (revoked_at) ist endgültig
    gesperrt_at TEXT
);

-- Einfache Schalter der Anwendung (Schlüssel/Wert), z. B. api_aktiv = '0'|'1' (fehlt = Vorgabe, siehe src/api-keys.js).
CREATE TABLE IF NOT EXISTS app_einstellungen (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Papierkorb für Klassen: Jede Lehrkraft, die eine Klasse "löscht", blendet sie nur für sich aus (Zeile hier). Sind alle
-- Lehrkräfte der Klasse durch, läuft klassen.papierkorb_ab; 30 Tage danach wird die Klasse endgültig gelöscht (src/papierkorb.js).
CREATE TABLE IF NOT EXISTS klassen_geloescht (
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    geloescht_at TEXT NOT NULL,
    PRIMARY KEY (klasse_id, user_id)
);

-- Wechsel des Schlüsseltyps einer Klasse/eines Kurses durch die Administration (IHK <-> BG): Lehrkräfte der Klasse bekommen einmalig
-- einen Hinweis, die Umrechnung zu prüfen (klassen_ns_gelesen). endnoten/konferenznoten = zum Zeitpunkt der Änderung vorhandene,
-- direkt eingetragene Werte, die nicht automatisch umgerechnet werden.
CREATE TABLE IF NOT EXISTS klassen_ns_aenderungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse_id INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
    von TEXT NOT NULL,
    nach TEXT NOT NULL,
    geaendert_at TEXT NOT NULL DEFAULT (datetime('now')),
    geaendert_von_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    endnoten INTEGER NOT NULL DEFAULT 0,
    konferenznoten INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS klassen_ns_gelesen (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    aenderung_id INTEGER NOT NULL REFERENCES klassen_ns_aenderungen(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, aenderung_id)
);

CREATE TABLE IF NOT EXISTS notenschluessel_gelesen (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    typ TEXT NOT NULL,
    version INTEGER NOT NULL,
    PRIMARY KEY (user_id, typ)
);

CREATE TABLE IF NOT EXISTS login_ratelimit (
    schluessel TEXT PRIMARY KEY,
    fehlversuche INTEGER NOT NULL DEFAULT 0,
    gesperrt_bis INTEGER
);
`;

// Fügt einer bereits existierenden Tabelle (aus einer älteren SCHEMA_VERSION)
// eine Spalte hinzu, falls sie fehlt. CREATE TABLE IF NOT EXISTS deckt nur
// neue DBs ab — Bestandsinstallationen brauchen ALTER TABLE.
function ensureColumn(db, table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}

// Erzwingt, dass Benutzernamen auch unabhängig von Groß-/Kleinschreibung
// eindeutig sind. Bei neu angelegten Datenbanken erledigt das schon die
// Spaltendefinition (username ... COLLATE NOCASE); Bestandsdatenbanken haben
// dort noch die case-sensitive Variante, und eine Spalten-Kollation lässt
// sich in SQLite nicht per ALTER TABLE ändern -- ein zusätzlicher
// UNIQUE-Index mit COLLATE NOCASE erreicht dasselbe. Auf neuen Datenbanken
// ist er redundant, aber harmlos (die users-Tabelle ist winzig).
//
// Existieren bereits Namen, die sich nur in der Schreibweise unterscheiden,
// lässt sich der Index nicht anlegen. Die App startet dann trotzdem -- ein
// Schulserver soll wegen Altdaten nicht stehen bleiben -- weist aber bei
// jedem Start darauf hin. Missbrauchen lässt sich der Zustand nicht mehr:
// findeBenutzerFuerLogin() in src/auth.js verweigert eine mehrdeutige
// Anmeldung, statt eine beliebige der Zeilen zu nehmen.
function stelleBenutzernamenEindeutigSicher(db) {
  try {
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_nocase ON users(username COLLATE NOCASE)');
  } catch {
    const dubletten = db.prepare(`
      SELECT GROUP_CONCAT(username, ', ') AS namen
      FROM users GROUP BY username COLLATE NOCASE HAVING COUNT(*) > 1
    `).all().map((r) => r.namen);
    console.warn(
      '[db] ACHTUNG: Diese Benutzernamen unterscheiden sich nur in der Groß-/Kleinschreibung: '
      + `${dubletten.join(' | ')}. Anmeldungen mit abweichender Schreibweise werden abgelehnt, `
      + 'bis die Namen eindeutig sind (Admin → Lehrkräfte). Danach greift die Eindeutigkeit automatisch.',
    );
  }
}

// Befüllt fach_teilnehmer für jedes Fach, das noch KEINE einzige
// Teilnehmer-Zeile hat, mit allen Schüler/innen seiner Heimat-Klasse --
// deckt sowohl frisch migrierte Bestandsfächer (vor Einführung der Tabelle)
// als auch den Normalfall neu angelegter Fächer ab. Ein Fach, dessen
// Teilnehmerliste bereits (und sei es nur teilweise) gepflegt wurde, bleibt
// unangetastet -- diese Abfrage überschreibt nie eine bewusst angepasste
// Liste, sie füllt nur eine komplett leere auf.
//
// Schüler/innen der Klasse, siehe fach-abschluss.js), und eine automatisch
// aufgefüllte Liste hat sie bislang fälschlich wie ein aktuelles Fach in der
// Halbjahresübersicht auftauchen lassen (siehe ladeFaecherFuerKlassenleitung
// in noten-service.js).
function fuelleFachTeilnehmerAuf(db) {
  db.exec(`
    INSERT INTO fach_teilnehmer (fach_id, schueler_id)
    SELECT f.id, s.id FROM faecher f
    JOIN schueler s ON s.klasse_id = f.klasse_id
    WHERE NOT EXISTS (SELECT 1 FROM fach_teilnehmer ft WHERE ft.fach_id = f.id)
  `);
}

// Bestandsdatenbanken haben die Sitzplan-Tabellen noch ohne Raum, mit
// UNIQUE (klasse_id, owner_id) bzw. PRIMARY KEY (klasse_id). Eine solche
// Eindeutigkeitsregel lässt sich in SQLite nicht per ALTER TABLE ändern —
// deshalb Neuaufbau: neue Tabelle anlegen, Inhalte mit raum = '' kopieren,
// alte löschen, neue umbenennen. In einer Transaktion, damit ein Abbruch
// mittendrin nichts halb umgebaut zurücklässt. Läuft nur, solange die
// Spalte `raum` fehlt, also genau einmal je Tabelle.
function migriereSitzplanRaeume(db) {
  const hatRaum = (tabelle) => db.prepare(`PRAGMA table_info(${tabelle})`).all().some((c) => c.name === 'raum');
  db.transaction(() => {
    if (!hatRaum('sitzplaene')) {
      db.exec(`CREATE TABLE sitzplaene_neu (${SITZPLAENE_SPALTEN})`);
      db.exec(`INSERT INTO sitzplaene_neu (id, klasse_id, owner_id, raum, plaetze, updated_at)
               SELECT id, klasse_id, owner_id, '', plaetze, updated_at FROM sitzplaene`);
      db.exec('DROP TABLE sitzplaene');
      db.exec('ALTER TABLE sitzplaene_neu RENAME TO sitzplaene');
    }
    if (!hatRaum('sitzplan_geteilt')) {
      db.exec(`CREATE TABLE sitzplan_geteilt_neu (${SITZPLAN_GETEILT_SPALTEN})`);
      db.exec(`INSERT INTO sitzplan_geteilt_neu (klasse_id, raum, plaetze, geteilt_von_id, geteilt_at)
               SELECT klasse_id, '', plaetze, geteilt_von_id, geteilt_at FROM sitzplan_geteilt`);
      db.exec('DROP TABLE sitzplan_geteilt');
      db.exec('ALTER TABLE sitzplan_geteilt_neu RENAME TO sitzplan_geteilt');
    }
  })();
}

function migrate(db) {
  // Schema-Version vor diesem Start (null = neue Datenbank) -- für einmalige Datenkorrekturen.
  const versionsZeile = db.prepare("SELECT value FROM schema_meta WHERE key = 'version'").get();
  const alteVersion = versionsZeile ? Number(versionsZeile.value) : null;
  ensureColumn(db, 'users', 'auth_source', "auth_source TEXT NOT NULL DEFAULT 'lokal'");
  ensureColumn(db, 'users', 'login_sub', 'login_sub TEXT');
  // 1 = der Anzeigename der Einladung wurde zufällig erzeugt (Etikett zum Wiederfinden), nicht eingegeben: nie als Anrede/Kontoname verwenden.
  ensureColumn(db, 'invitations', 'name_generiert', 'name_generiert INTEGER NOT NULL DEFAULT 0');
  // Gültigkeitsdauer eines API-Schlüssels in Tagen (für „Verlängern“ in der App); ältere Schlüssel: aus Anlage- und Ablaufdatum abgeleitet
  ensureColumn(db, 'api_keys', 'gueltig_tage', 'gueltig_tage INTEGER');
  // Extras je Klausur („Klausur einstellen“ → Extras): Hinweis „knapp vor der besseren Note“ und Prozentanzeige bei „Punkte gesamt“
  ensureColumn(db, 'klausuren', 'knapp_modus', "knapp_modus TEXT NOT NULL DEFAULT 'punkte'");
  ensureColumn(db, 'klausuren', 'knapp_grenze_punkte', 'knapp_grenze_punkte REAL NOT NULL DEFAULT 2');
  ensureColumn(db, 'klausuren', 'knapp_grenze_prozent', 'knapp_grenze_prozent REAL NOT NULL DEFAULT 5');
  ensureColumn(db, 'klausuren', 'prozent_anzeige', 'prozent_anzeige INTEGER NOT NULL DEFAULT 1');
  // 0.127.0 hatte personenbezogene Nutzungsdaten eingeführt; seit 0.128.0 ist die Statistik anonym -- Altdaten entfernen.
  db.exec('DROP TABLE IF EXISTS nutzer_aktivitaet');
  for (const spalte of ['letzter_login', 'anmeldungen']) {
    if (db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === spalte)) {
      try { db.exec(`ALTER TABLE users DROP COLUMN ${spalte}`); } catch { db.exec(`UPDATE users SET ${spalte} = ${spalte === 'anmeldungen' ? '0' : 'NULL'}`); }
    }
  }
  // Partial-Index: login_sub muss nur unter LDAP-Konten eindeutig sein.
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_login_sub ON users(login_sub) WHERE login_sub IS NOT NULL');
  stelleBenutzernamenEindeutigSicher(db);
  ensureColumn(db, 'klassen', 'created_by_id', 'created_by_id INTEGER REFERENCES users(id)');
  ensureColumn(db, 'fach_zuweisungen', 'auto_sync', 'auto_sync INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'klassen', 'zwei_schulen', 'zwei_schulen INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'fach_sync_stand', 'konferenz_note', 'konferenz_note REAL');
  ensureColumn(db, 'fach_sync_stand', 'konferenz_note_von_id', 'konferenz_note_von_id INTEGER REFERENCES users(id)');
  ensureColumn(db, 'fach_sync_stand', 'konferenz_note_am', 'konferenz_note_am TEXT');
  ensureColumn(db, 'faecher', 'abgeschlossen', 'abgeschlossen INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'faecher', 'abgeschlossen_am', 'abgeschlossen_am TEXT');
  ensureColumn(db, 'faecher', 'abgeschlossen_von_id', 'abgeschlossen_von_id INTEGER REFERENCES users(id)');
  ensureColumn(db, 'klausuren', 'datum', 'datum TEXT');
  // Kurze Notiz zum Unterrichtsinhalt je Termin der Datumstabelle.
  ensureColumn(db, 'unterricht_termine', 'inhalt', "inhalt TEXT NOT NULL DEFAULT ''");
  // Geforderte AD-Gruppe für die LDAP-Anmeldung (Name oder DN, z. B. AD-LUL); NULL/leer = keine Gruppenprüfung.
  ensureColumn(db, 'ldap_settings', 'required_group', 'required_group TEXT');
  // 1 = Korrektur-Termin der Datumstabelle (Notenkorrektur in der Notenbesprechung, siehe src/notenkorrektur.js).
  ensureColumn(db, 'unterricht_termine', 'korrektur', 'korrektur INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'klausuren', 'teile', 'teile TEXT');
  // Optionale Extrapunkte je Person (zählen zur Gesamtpunktzahl, Prozent darf über 100 liegen) und eine Notiz je Klausur.
  ensureColumn(db, 'klausur_ergebnisse', 'extrapunkte', 'extrapunkte REAL');
  ensureColumn(db, 'klausuren', 'notiz', "notiz TEXT NOT NULL DEFAULT ''");
  // Höchstzahl der Extrapunkte je Klausur (NULL = nicht festgelegt). Sie zählt NICHT zur Gesamtpunktzahl der Klausur:
  // Extra-Aufgaben müssen nicht bearbeitet werden, erreichte Extrapunkte kommen aber zu den Punkten dazu.
  ensureColumn(db, 'klausuren', 'max_extrapunkte', 'max_extrapunkte REAL');
  ensureColumn(db, 'unterrichtsleistungen', 'datum', 'datum TEXT');
  // Datumstabelle: "n.a." (nicht anwesend) statt einer Note; wert bleibt dann NULL und zählt nicht in den Schnitt.
  ensureColumn(db, 'unterricht_noten', 'nicht_anwesend', 'nicht_anwesend INTEGER NOT NULL DEFAULT 0');
  // Datumstabelle: Status statt Note ('' = keiner, 'na' = nicht anwesend, 'e' = entschuldigt -- beide zählen nicht,
  // 'ne' = nicht entschuldigt -- zählt als schlechteste Note). nicht_anwesend bleibt für 'na' mitgeführt.
  ensureColumn(db, 'unterricht_noten', 'status', "status TEXT NOT NULL DEFAULT ''");
  db.exec("UPDATE unterricht_noten SET status = 'na' WHERE nicht_anwesend = 1 AND status = ''");
  // Datum, auf das sich eine Unterrichtsnotiz bezieht (nachträglich wählbar); NULL = Tag des Anlegens.
  ensureColumn(db, 'notenbesprechung_notizen', 'datum', 'datum TEXT');
  ensureColumn(db, 'klassen', 'offen_fuer_beitritt', 'offen_fuer_beitritt INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'faecher', 'ist_kurs', 'ist_kurs INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'schueler', 'status', "status TEXT NOT NULL DEFAULT 'aktiv'");
  ensureColumn(db, 'schueler', 'abgang_am', 'abgang_am TEXT');
  ensureColumn(db, 'klassen', 'spa_bildungsgang', 'spa_bildungsgang TEXT');
  ensureColumn(db, 'faecher', 'spa_fach_key', 'spa_fach_key TEXT');
  ensureColumn(db, 'faecher', 'spa_wpk_kurs', 'spa_wpk_kurs TEXT');
  // Kopie des Bewertungsschemas eines SPA-Fachs (JSON); NULL = Standard aus src/spa-schema.js.
  ensureColumn(db, 'faecher', 'spa_schema', 'spa_schema TEXT');
  // 1 = die Lehrkraft hat sich selbst für das Fach eingetragen (und darf sich selbst wieder austragen).
  ensureColumn(db, 'fach_zuweisungen', 'selbst_eingetragen', 'selbst_eingetragen INTEGER NOT NULL DEFAULT 0');
  // 1 = die Lehrkraft hat sich selbst als Klassenleitung eingetragen (Anzeige "selbst eingetragen am …").
  ensureColumn(db, 'klassenleitung', 'selbst_eingetragen', 'selbst_eingetragen INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'klassen', 'ist_kurs_huelle', 'ist_kurs_huelle INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'klassen', 'ist_ablage', 'ist_ablage INTEGER NOT NULL DEFAULT 0');
  // Beginn der 30-Tage-Frist bis zur endgültigen Löschung (ISO-Zeit); NULL = mindestens eine Lehrkraft nutzt die Klasse noch.
  ensureColumn(db, 'klassen', 'papierkorb_ab', 'papierkorb_ab TEXT');
  // API-Schlüssel: vom Admin deaktivierbar; Gültigkeit höchstens ein Jahr -- bisher unbegrenzte Schlüssel laufen ein Jahr nach der Umstellung ab.
  ensureColumn(db, 'api_keys', 'gesperrt_at', 'gesperrt_at TEXT');
  db.exec("UPDATE api_keys SET expires_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+365 days') WHERE expires_at IS NULL AND revoked_at IS NULL");
  // Laufzeit einer Klasse in Schuljahren (Startjahr, z. B. 2025 für 2025/26): siehe src/klassen-jahre.js.
  // NULL = Einschulung ist das Schuljahr der Klasse, Abschluss die Standarddauer (SPA 2, sonst 3 Jahre).
  ensureColumn(db, 'klassen', 'einschulung_jahr', 'einschulung_jahr INTEGER');
  ensureColumn(db, 'klassen', 'abschluss_jahr', 'abschluss_jahr INTEGER');
  // Halbjahre, in denen ein Fach gilt (JSON-Array der Halbjahr-Nummern, z. B. [1,2]); NULL = alle Halbjahre der Klasse.
  ensureColumn(db, 'faecher', 'halbjahre', 'halbjahre TEXT');
  // Verrechnung der Halbjahresnoten: JSON {"1": 50, ...} = Prozent der Note aus Halbjahr n, die in Halbjahr n+1 einfließen (fehlt = 0).
  ensureColumn(db, 'klassen', 'verrechnung', 'verrechnung TEXT');
  // Unterfächer: ein Fach kann sich je Halbjahr aus Unterfächern zusammensetzen. Ein Unterfach ist
  // technisch ein ganz normales Fach (eigene Noteneingabe, Teilnehmerliste, Lehrkräfte) mit
  // parent_fach_id; `kurzname` ist sein Name ohne Elternfach-Präfix, `gewicht` der Anteil an der
  // Fachnote in Prozent (NULL = gleichmäßig auf alle Unterfächer des Halbjahres verteilt).
  ensureColumn(db, 'faecher', 'parent_fach_id', 'parent_fach_id INTEGER REFERENCES faecher(id) ON DELETE CASCADE');
  ensureColumn(db, 'faecher', 'kurzname', 'kurzname TEXT');
  // Eigener Anteil der Unterrichtsleistung (%) an der Gesamtnote dieses Fachs/Kurses; NULL = Vorgabe des Schuljahres.
  ensureColumn(db, 'faecher', 'gewichtung_muendlich', 'gewichtung_muendlich REAL');
  ensureColumn(db, 'faecher', 'gewicht', 'gewicht REAL');
  // SPA: Unterfach, das eine vorgegebene Komponente (z. B. 'kunst') des Elternfachs abbildet (siehe src/spa-noten-service.js).
  // Verrechnung der Halbjahre je Fach (JSON { vonHalbjahr: prozent }); NULL = Vorgabe der Klasse (klassen.verrechnung).
  ensureColumn(db, 'faecher', 'verrechnung', 'verrechnung TEXT');
  ensureColumn(db, 'faecher', 'spa_komponente', 'spa_komponente TEXT');
  // Halbjahre, in denen die Lehrkraft dem Fach/Unterfach zugeordnet ist (JSON-Array der Halbjahr-Nummern); NULL = alle Halbjahre des Fachs.
  ensureColumn(db, 'fach_zuweisungen', 'halbjahre', 'halbjahre TEXT');
  for (const k of db.prepare('SELECT k.id, s.bezeichnung FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.einschulung_jahr IS NULL').all()) {
    const jahr = parseSchuljahr(k.bezeichnung)?.startJahr;
    if (jahr) db.prepare('UPDATE klassen SET einschulung_jahr = ? WHERE id = ?').run(jahr, k.id);
  }
  // Historische Halbjahre wurden entfernt (ersetzt durch die Endnoten je
  // Halbjahr, siehe halbjahr_endnoten): Bestandsdaten dürfen verworfen werden.
  // Rein historische Fächer (nur für vergangene Schuljahre angelegt) fallen
  // samt ihren Noten weg, die Tabellen und die Spalte werden entfernt.
  db.exec('DROP TABLE IF EXISTS historische_noten');
  db.exec('DROP TABLE IF EXISTS historische_halbjahre');
  if (db.prepare('PRAGMA table_info(faecher)').all().some((c) => c.name === 'nur_historisch')) {
    db.exec('DELETE FROM faecher WHERE nur_historisch = 1');
    try {
      db.exec('ALTER TABLE faecher DROP COLUMN nur_historisch');
    } catch {
      // Ältere SQLite-Version ohne DROP COLUMN: die Spalte bleibt ungenutzt (DEFAULT 0) stehen.
    }
  }
  migriereSitzplanRaeume(db);
  // Übergeordnete Notenschlüssel: neben IHK und BG gibt es jetzt auch einen eigenen SPA-Schlüssel (CHECK erweitern).
  const nsSql = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'notenschluessel_global'").get()?.sql || '';
  if (nsSql && !nsSql.includes("'SPA'")) {
    db.exec(`
      ALTER TABLE notenschluessel_global RENAME TO notenschluessel_global_alt;
      CREATE TABLE notenschluessel_global (
        typ TEXT PRIMARY KEY CHECK (typ IN ('IHK', 'BG', 'SPA')),
        csv TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        hinweis TEXT NOT NULL DEFAULT '',
        geaendert_at TEXT NOT NULL DEFAULT (datetime('now')),
        geaendert_von_id INTEGER REFERENCES users(id) ON DELETE SET NULL
      );
      INSERT INTO notenschluessel_global SELECT typ, csv, version, hinweis, geaendert_at, geaendert_von_id FROM notenschluessel_global_alt;
      DROP TABLE notenschluessel_global_alt;
    `);
  }
  // Verlauf der Notenschlüssel: die heute gespeicherten Fassungen sind die ersten und gelten für alle bisherigen
  // Halbjahre (nicht angepasste Schlüssel bekommen ihre erste Fassung beim ersten Speichern).
  db.exec(`
    INSERT INTO notenschluessel_fassungen (typ, version, csv, gueltig_ab)
    SELECT g.typ, g.version, g.csv, '0000-01-01 00:00:00' FROM notenschluessel_global g
    WHERE NOT EXISTS (SELECT 1 FROM notenschluessel_fassungen f WHERE f.typ = g.typ)
  `);
  // Schema 23: Die Sammelklasse "Ohne Klasse" verwaltet nur noch der Admin. Bisher wurde, wer eine Klasse
  // löschte, automatisch ihre Klassenleitung -- und sah damit die Noten aller dort geparkten Personen.
  if (alteVersion !== null && alteVersion < 23) {
    db.exec('DELETE FROM klassenleitung WHERE klasse_id IN (SELECT id FROM klassen WHERE ist_ablage = 1)');
  }
  fuelleFachTeilnehmerAuf(db);
}

// SQL-String-Literal escapen (einfache Anführungszeichen verdoppeln) --
// für PRAGMA-Werte und Pfade, die als String-Literal in ein SQL-Statement
// eingebettet werden müssen (kein Platzhalter/Parameter-Binding möglich).
function alsSqlLiteral(text) {
  return text.replace(/'/g, "''");
}

// Prüft, ob unter `pfad` bereits eine (unverschlüsselte) Klartext-SQLite-Datei
// liegt -- true, wenn sie sich ohne Schlüssel lesen lässt. Existiert die
// Datei nicht, ist das kein Klartext-Fall, sondern eine Neuinstallation.
function istUnverschluesseltePlaintextDatei(pfad) {
  if (!fs.existsSync(pfad)) return false;
  try {
    const test = new Database(pfad, { readonly: true, fileMustExist: true });
    test.pragma('quick_check');
    test.close();
    return true;
  } catch {
    return false; // vermutlich schon verschlüsselt -- der reguläre Open-Versuch unten meldet echte Fehler klar
  }
}

// SQL-Bezeichner (Tabellenname) escapen -- Tabellennamen kommen aus
// sqlite_master und lassen sich nicht als Parameter binden.
function alsSqlBezeichner(name) {
  return `"${name.replace(/"/g, '""')}"`;
}

// Zählt die Zeilen jeder Tabelle der frisch verschlüsselten Kopie und
// vergleicht sie mit der Quelle. Schlägt das fehl (oder lässt sich die Kopie
// gar nicht mit dem Schlüssel öffnen), gilt die Migration als gescheitert --
// der Aufrufer lässt die Klartext-Datei dann unangetastet stehen.
function pruefeKopie(tempPfad, schluessel, erwarteteZeilen) {
  const kopie = new Database(tempPfad, { fileMustExist: true });
  try {
    kopie.pragma("cipher='sqlcipher'");
    kopie.pragma(`key='${alsSqlLiteral(schluessel)}'`);
    for (const { name, anzahl } of erwarteteZeilen) {
      const c = kopie.prepare(`SELECT COUNT(*) AS c FROM ${alsSqlBezeichner(name)}`).get().c;
      if (c !== anzahl) {
        throw new Error(`Tabelle ${name}: ${c} statt ${anzahl} Zeilen in der verschlüsselten Kopie`);
      }
    }
  } finally {
    kopie.close();
  }
}

// Verschlüsselt eine bestehende Klartext-Datenbankdatei einmalig, ohne
// vorhandene Daten unbrauchbar zu machen: Tabellen + Inhalte werden in eine
// neue, mit `schluessel` verschlüsselte Datei kopiert (Indizes fehlen dort
// zunächst -- SCHEMA/migrate() erzeugen sie direkt danach über
// "CREATE INDEX IF NOT EXISTS" neu, siehe getDb()).
//
// Die Klartext-Datei wird dabei NICHT als Sicherungskopie behalten: eine
// vollständige, unverschlüsselte Kopie aller Noten und Fehlzeiten, die
// dauerhaft neben der verschlüsselten Datei im selben Verzeichnis liegt,
// würde die Verschlüsselung praktisch aufheben (jedes Backup des
// Datenverzeichnisses hätte sie mitgenommen). Stattdessen wird die Kopie
// VOR dem Ersetzen gegengeprüft (pruefeKopie) und danach per rename über die
// Klartext-Datei geschoben -- unter POSIX ein atomarer Schritt, es gibt also
// keinen Moment, in dem die Datenbank fehlt oder halb geschrieben ist.
// Scheitert irgendetwas davor, bleibt die Klartext-Datei unverändert liegen
// und der Start bricht mit dem echten Fehler ab.
function migriereZuVerschluesselt(pfad, schluessel) {
  const tempPfad = pfad + '.migration-tmp';
  const tempAufraeumen = () => {
    for (const suffix of ['', '-wal', '-shm']) fs.rmSync(tempPfad + suffix, { force: true });
  };
  try {
    tempAufraeumen();
    const quelle = new Database(pfad);
    let zeilenzahlen;
    try {
      // Cipher VOR dem ATTACH festlegen -- sonst würde die angehängte Zieldatei
      // mit dem Standard-Cipher der Bibliothek (sqleet) statt sqlcipher
      // verschlüsselt, und getDb() könnte sie unten mit cipher='sqlcipher' nicht
      // mehr öffnen.
      quelle.pragma("cipher='sqlcipher'");
      quelle.exec(`ATTACH DATABASE '${alsSqlLiteral(tempPfad)}' AS verschluesselt KEY '${alsSqlLiteral(schluessel)}'`);
      const tabellen = quelle.prepare(
        "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL"
      ).all();
      for (const t of tabellen) {
        quelle.exec(t.sql.replace(/^CREATE TABLE/i, 'CREATE TABLE verschluesselt.'));
        quelle.exec(`INSERT INTO verschluesselt.${alsSqlBezeichner(t.name)} SELECT * FROM main.${alsSqlBezeichner(t.name)}`);
      }
      zeilenzahlen = tabellen.map((t) => ({
        name: t.name,
        anzahl: quelle.prepare(`SELECT COUNT(*) AS c FROM main.${alsSqlBezeichner(t.name)}`).get().c,
      }));
      quelle.exec('DETACH DATABASE verschluesselt');
      quelle.pragma('wal_checkpoint(TRUNCATE)');
    } finally {
      quelle.close();
    }

    pruefeKopie(tempPfad, schluessel, zeilenzahlen);

    // Erst jetzt, nach bestandener Gegenprüfung: die Klartext-Datei atomar
    // durch die verschlüsselte ersetzen. Ihr -wal/-shm gehört zur alten,
    // unverschlüsselten Datei und muss mit weg.
    fs.renameSync(tempPfad, pfad);
    for (const suffix of ['-wal', '-shm']) fs.rmSync(pfad + suffix, { force: true });
    const gesamt = zeilenzahlen.reduce((summe, t) => summe + t.anzahl, 0);
    console.log(
      `[db] Bestehende Datenbank wurde verschlüsselt (${zeilenzahlen.length} Tabellen, ${gesamt} Zeilen geprüft). `
      + 'Die bisherige Klartext-Datei wurde dabei ersetzt und existiert nicht mehr.',
    );
  } catch (e) {
    // Aufräumen darf den eigentlichen Fehler nicht überdecken -- scheitert
    // es (z. B. weil genau dieser Pfad das Problem war), bleibt die
    // Ursachenmeldung erhalten und die Reste werden beim nächsten Versuch
    // entfernt.
    try { tempAufraeumen(); } catch { /* Ursache unten ist die wichtigere Meldung */ }
    throw new Error(
      `Verschlüsselung der bestehenden Datenbank fehlgeschlagen: ${e.message}. `
      + `Die bisherige Datenbank unter ${pfad} wurde nicht verändert.`,
      { cause: e },
    );
  }
}

// Frühere Versionen dieser Migration haben die Klartext-Datei als
// ".vor-verschluesselung.bak" liegen lassen. Wer damals schon migriert hat,
// hat also weiterhin eine vollständige, unverschlüsselte Kopie aller Daten
// im Datenverzeichnis -- bei jedem Start deutlich darauf hinweisen, bis sie
// weg ist. Bewusst kein automatisches Löschen: es ist die einzige Datei, die
// diese Installation vor der Verschlüsselung hatte.
function warneVorAlterKlartextSicherung(pfad) {
  const sicherungPfad = pfad + '.vor-verschluesselung.bak';
  if (!fs.existsSync(sicherungPfad)) return;
  console.warn(
    `[db] ACHTUNG: ${sicherungPfad} ist eine UNVERSCHLÜSSELTE Kopie der kompletten Datenbank `
    + '(aus einer früheren Version dieser Migration). Solange sie existiert, schützt die '
    + 'Verschlüsselung weder die Platte noch Backups des Datenverzeichnisses. '
    + 'Bitte prüfen, dass die App läuft, und die Datei anschließend löschen.',
  );
}

let _db = null;

export function getDb() {
  if (_db) return _db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  if (istUnverschluesseltePlaintextDatei(DB_PATH)) {
    migriereZuVerschluesselt(DB_PATH, DB_ENCRYPTION_KEY);
  }
  warneVorAlterKlartextSicherung(DB_PATH);

  _db = new Database(DB_PATH);
  _db.pragma("cipher='sqlcipher'");
  _db.pragma(`key='${alsSqlLiteral(DB_ENCRYPTION_KEY)}'`);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  _db.exec(SCHEMA);
  migrate(_db);
  const v = _db.prepare("SELECT value FROM schema_meta WHERE key='version'").get();
  if (!v) {
    _db.prepare("INSERT INTO schema_meta (key, value) VALUES ('version', ?)").run(String(SCHEMA_VERSION));
  } else if (Number(v.value) < SCHEMA_VERSION) {
    _db.prepare("UPDATE schema_meta SET value = ? WHERE key='version'").run(String(SCHEMA_VERSION));
  }
  return _db;
}

export function closeDb() {
  if (_db) {
    _db.close();
    _db = null;
  }
}
