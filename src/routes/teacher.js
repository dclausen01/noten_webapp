/**
 * Lehrkraft-Routen: Notentafel (AJAX), Klausuren, Unterrichtsleistungen, schriftlich.
 * Zugriffsschutz: User muss dem Fach zugewiesen sein (oder Admin).
 */

import { getDb } from '../db.js';
import { formatZeitLokal, sortiereNachName } from '../format.js';
import { setzeEndnote, notenBereich } from '../halbjahr-endnoten.js';
import { planeEndnotenImport, wendeEndnotenImportAn, rasterFuerFach, planeSpaImport, wendeSpaImportAn, spaSpalten } from '../endnoten-import.js';
import { ladeEndnotenRaster } from '../endnoten-raster.js';
import { erkenneSchuelerZeile } from '../schueler-eingabe.js';
import { ladeVorlagen, speicherbareFaecher, speichereVorlage, importiereVorlage, loescheVorlage } from '../fach-vorlagen.js';
import {
  ladeUnterfaecher, lehrkraefteDesFachs, UNTERFACH_TRENNER, legeUnterfachAn, setzeFachHalbjahre, weiseLehrkraftZu, setzeZuweisungHalbjahre,
  halbjahreOhneUnterfaecher, ladeZuweisungenDerKlasse, zuweisungsHalbjahre, fachHatLehrkraftImHalbjahr,
  freieHalbjahre, traegeMichEin, traegeMichAus, halbjahreMitDatenInKlasse,
} from '../unterfaecher.js';
import { halbjahrAusEingabeFuerFach, halbjahreFuerFach, fachGiltInHalbjahr, fachHalbjahrNummern, parseHalbjahreEingabe, aktuelleHalbjahrNummern, halbjahrAusEingabe, halbjahreFuerKlasse, halbjahrSchuljahrMap, halbjahrNr, muendlichProzentFuerFach, klassenLaufzeit, findeLaufendeKlasse, sortiereFaecher, ladeVerrechnung, ladeVerrechnungFuerFach, klasseLaeuftImSchuljahr, istHalbjahrVergangen, jetzt, jahresOptionen, parseJahrEingabe, MAX_SCHULJAHRE } from '../klassen-jahre.js';
import {
  requireAuth, userHatFachZgriff, erlaubteHalbjahreImFach, userDarfTeilnehmerVerwalten, userHatKlassenZugriff, userIstKlassenlehrer, userDarfKlasseExportieren,
  userDarfFachLoeschen, userDarfKlasseVerwalten, userDarfSichAlsKlassenleitungEintragen, klasseHatKlassenleitung, hatFachInKlasse,
  ladeMeineKlassen, ladeMeineKurse, userDarfSelbstKlasseAnlegen, istIrgendeineKlassenleitung, makeToken,
} from '../auth.js';
import {
  HALBJAHRE, autoDistribute, DEFAULT_GEWICHTUNG, DEFAULT_NS_CSV, parseTendenzNote, NTG, parseKlausurTeile, passeTeileAnAufgabenzahl, passeTeileAnTeilzahl, MAX_KLAUSUR_TEILE, TEIL_ARTEN, TEIL_ART_NAMEN, verrechnungsTabelle, hoechsteNote, KNAPP_MODI,
} from '../grade-calc.js';
import { korrekturMoeglich, korrigiereGesamtnote, nimmKorrekturenZurueck, datumText } from '../notenkorrektur.js';
import { rundenSchluessel, aktuelleRunde, starteRunde, beendeRunde, waehleZufaellig, rundenAnsicht } from '../besprechung.js';
import { starteVerknuepfung, ermittleVerbundenePersonen } from '../klassen-verknuepfung.js';
import { fremdeNotenImFach, fremdeNotenInKlasse, fremdeNotenDerPerson } from '../loeschschutz.js';
import { unterfaecherAlsText, speichereFachEinstellungen } from '../fach-einstellungen.js';
import {
  ladeFachMitUmfeld, getNotenschluesselCsv, ladeNotenuebersicht, ladeFaecherFuerSchueler, ladeFaecherFuerKlassenleitung, unterfaecherDesHalbjahrs,
} from '../noten-service.js';
import { baueHalbjahresuebersichtCsv } from '../export-halbjahresuebersicht.js';
import { syncFach, syncPerson, syncFallsAutoAktiv, holeSyncMeta, ladeHalbjahresuebersicht } from '../noten-sync.js';
import {
  ladeAbschlussnoten,
  ladeAbgangszeugnisDaten, ladeAbschlussuebersicht,
} from '../fach-abschluss.js';
import {
  istSchuelerGesperrtInFach, sperren, entsperren, aufhebungAnfragen,
  ladeSperrenFuerSchueler, holeSperre,
} from '../noten-sperre.js';
import {
  ladeVersetzZiele, versetzeSchueler, loescheKlasseMitSchuelerUebernahme, ladeAblagePersonen, uebernehmeAusAblage,
} from '../klassenwechsel.js';
import { parseSchuelerCsv } from '../csv-import.js';
import { fuegeSchuelerHinzuFallsNeu, benenneSchuelerUm } from '../schueler-utils.js';
import {
  seedeTeilnehmerAusKlasse, ladeTeilnehmerMitHerkunft, fuegeTeilnehmerHinzu, entferneTeilnehmer,
  sucheSchuelerFuerFach, legeManuellenTeilnehmerAn,
} from '../fach-teilnehmer.js';
import { benenneKlasseUm, benenneKursUm } from '../umbenennen.js';
import { legeKursAn } from '../kurse.js';
import { legeKlasseAn, aendereLaufzeit } from '../klasse-anlegen.js';
import { legeEinladungAn } from '../einladungen.js';
import { merkeZuletztBenutzt } from '../zuletzt-benutzt.js';
import { loescheFuerMich, stelleWiederHer, ladePapierkorb, anzahlImPapierkorb, loescheSofort, FRIST_TAGE } from '../papierkorb.js';
import { sortiereSchuljahreAbsteigend, sortiereSchuljahreFuerReiter, parseSchuljahr, liegtInDerZukunft } from '../schuljahr-utils.js';
import { BILDUNGSGAENGE, KOMPONENTEN_NAMEN, WPK_KURSE, standardKonfig, pruefeKonfig } from '../spa-schema.js';
import {
  ladeSpaVorlagen, ladeSpaVorlage, speichereSpaVorlage, loescheSpaVorlage, freierVorlagenName, ladeSpaVorlageInKlasse,
  editorModell, neuesFach, leseFaecherAusFormular, ersterFormularFehler,
} from '../spa-vorlagen.js';
import {
  berechneFachFuerSchueler as berechneSpaFachFuerSchueler, vorwerteFuer as spaVorwerteFuer,
  ladeEingabeAnzeige as ladeSpaEingabeAnzeige,
  seedeSpaFaecher, spaSchemaFuerFach, spaKlassenKonfig, spaBasisSchemaVon, synchronisiereKomponentenUnterfaecher, spaKomponentenKonfig, spaSetzeKomponenteAktiv, spaKomponentenHalbjahre, seedeKomponentenUnterfaecher,
} from '../spa-noten-service.js';
import {
  zeugnisMitQuellen, ladeQuellenSeite, speichereQuellenAuswahl, loescheQuellenAuswahl,
} from '../spa-zeugnis-quellen.js';
import { beratungszettelDocx } from '../beratungszettel.js';
import { leistungsZiel, setzeLeistungsZiel, spaTendenz, spaTendenzAusNote } from '../spa-leistung.js';
import { ladeEinstellung } from '../einstellungen.js';
import { speichereSpaFeld } from '../spa-eingabe.js';
import { stelleAnfrage, entscheideAnfrage, schliesseEigeneAnfrage, kannAnfragen } from '../fach-anfragen.js';
import Busboy from '@fastify/busboy';
import { Readable } from 'node:stream';

/**
 * Liest genau ein Datei-Feld aus einem multipart/form-data-Buffer. Absichtlich
 * ohne @fastify/multipart (das registriert seinen Content-Type-Parser global
 * für die ganze App via fastify-plugin und würde damit dafür sorgen, dass
 * ANDERE Routen multipart/form-data plötzlich mit leerem statt mit 415
 * abgelehntem Body erhalten — siehe die Regression in
 * fach_detail.ejs/Punkte-Eingabe, die genau auf dem alten 415-Verhalten
 * beruht). Der Content-Type-Parser für multipart wird stattdessen weiter
 * unten NUR innerhalb eines eigenen, gekapselten fastify.register()-Blocks
 * registriert, gilt also wirklich nur für den CSV-Upload.
 */
function leseMultipartDatei(buffer, contentType, feldname) {
  return new Promise((resolve, reject) => {
    let busboy;
    try {
      busboy = new Busboy({ headers: { 'content-type': contentType } });
    } catch (e) {
      return reject(e);
    }
    let ergebnis = null;
    busboy.on('file', (name, stream) => {
      const chunks = [];
      stream.on('data', (c) => chunks.push(c));
      stream.on('end', () => {
        if (name === feldname) ergebnis = Buffer.concat(chunks);
      });
    });
    busboy.on('error', reject);
    busboy.on('finish', () => resolve(ergebnis));
    Readable.from(buffer).pipe(busboy);
  });
}

/** Fach-assignierte Lehrkraft ODER Klassenleitung darf die Notentafel eines Fachs bearbeiten. */
function userDarfFachBearbeiten(user, fach) {
  return userHatFachZgriff(user, fach.id) || userIstKlassenlehrer(user, fach.klasse_id);
}

/** Lehrkraft eines Unterfachs, Lehrkraft des Fachs selbst oder Klassenleitung (Zusammensetzungs-Seite). */
function userDarfZusammensetzungSehen(user, fach) {
  if (userHatFachZgriff(user, fach.id) || userIstKlassenlehrer(user, fach.klasse_id)) return true;
  return ladeUnterfaecher(fach.id).some((u) => userHatFachZgriff(user, u.id));
}

function renderZusammensetzung(request, reply, fach, halbjahr) {
  const uebersicht = ladeNotenuebersicht(fach, halbjahr);
  const komposition = {
    unterfaecher: uebersicht.komposition.unterfaecher.map((u) => ({ ...u, darfOeffnen: userHatFachZgriff(request.user, u.id) })),
  };
  return reply.viewEjs('teacher/fach_zusammensetzung.ejs', {
    HALBJAHRE: halbjahreFuerFach(fach), HALBJAHR_SCHULJAHR: halbjahrSchuljahrMap(fach.klasse_id),
    user: request.user, fach, halbjahr, komposition, rows: uebersicht.rows, verrechnung: uebersicht.verrechnung,
    darfGewichteAendern: userDarfZusammensetzungSehen(request.user, fach),
    darfEndnoteEintragen: userHatFachZgriff(request.user, fach.id, halbjahr) || userIstKlassenlehrer(request.user, fach.klasse_id),
  });
}

/**
 * Halbjahres-Text aus Query/Body für ein Fach bzw. eine Klasse: gültig sind
 * die Halbjahre der Klasse (je nach Laufzeit "1. Halbjahr" ... "N. Halbjahr",
 * siehe src/klassen-jahre.js); akzeptiert auch nur die Ziffer, sonst das erste.
 */
function halbjahrFuerFach(fach, roh) {
  return halbjahrAusEingabeFuerFach(fach, roh);
}

function halbjahrFuerFachId(fachId, roh) {
  const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(fachId);
  return fach ? halbjahrAusEingabeFuerFach(fach, roh) : HALBJAHRE[0];
}

function halbjahrFuerKlasseId(klasseId, roh) {
  return halbjahrAusEingabe(klasseId, roh);
}

/** Aktives Halbjahr (laut Query oder erstes im Schema aktives) für eine SPA-Fachseite. */
function spaAktivesHalbjahr(schema, query) {
  const aktive = schema.filter((s) => s.aktiv).map((s) => s.halbjahr);
  const hj = parseInt(query?.hj, 10);
  return aktive.includes(hj) ? hj : (aktive[0] ?? 1);
}

/** Berechnete Ergebnisse + Vorwerte aller Fach-Teilnehmer/innen für ein Halbjahr, für Seite und JSON-Refresh gleich aufbereitet. */
function spaZeilenFuerHalbjahr(fach, teilnehmer, halbjahr) {
  const vorwert = spaVorwerteFuer(getDb(), fach.klasse_id, fach.spa_fach_key, halbjahr);
  const vorwertBySchueler = new Map(vorwert.werte.map((w) => [w.schuelerId, w]));
  const zeilen = teilnehmer.map((t) => {
    const ergebnisse = berechneSpaFachFuerSchueler(getDb(), fach.id, t.id);
    const ergebnis = ergebnisse.find((e) => e.halbjahr === halbjahr) ?? null;
    return { schueler: t, ergebnis, vorwert: vorwertBySchueler.get(t.id) ?? null };
  });
  return { zeilen, vorwertLabel: vorwert.label };
}

/** Rendert die Eingabemaske eines SPA-Fachs (eigenes Bewertungsmodell, siehe spa-schema.js/spa-noten-service.js). */
function renderSpaFachDetail(request, reply, fach) {
  const db = getDb();
  const { schema } = spaSchemaFuerFach(db, fach.id);
  const halbjahr = spaAktivesHalbjahr(schema, request.query);
  const schemaHj = schema.find((s) => s.halbjahr === halbjahr);
  const teilnehmer = ladeTeilnehmerMitHerkunft(fach);
  const { zeilen, vorwertLabel } = spaZeilenFuerHalbjahr(fach, teilnehmer, halbjahr);
  const eingaben = new Map(zeilen.map((z) => [
    z.schueler.id, ladeSpaEingabeAnzeige(db, fach.id, z.schueler.id, halbjahr, schemaHj),
  ]));
  const sperren = ladeSperrenFuerSchueler(teilnehmer.map((t) => t.id), String(halbjahr));
  return reply.viewEjs('teacher/fach_detail_spa.ejs', {
    user: request.user, fach, schema, schemaHj, halbjahr,
    aktiveHalbjahre: schema.filter((s) => s.aktiv).map((s) => s.halbjahr),
    zeilen, vorwertLabel, eingaben, sperren,
    komponentenNamen: KOMPONENTEN_NAMEN, wpkKurse: WPK_KURSE, spaSpaltenNamen: spaSpalten(schemaHj).map((x) => x.name),
    syncSichtbar: Boolean(reply.locals.funktionen?.synchronisation) || klasseHatKlassenleitung(fach.klasse_id),
    darfBearbeiten: userDarfFachBearbeiten(request.user, fach),
    // Welche Rest-Komponenten aktiv sind (z. B. bei LF3), stellt die Klassenleitung auf der
    // Klassenseite ein (Fächer und Lehrkräftezuordnung) -- hier nur die Anzeige der abgeschalteten.
    inaktiveKomponenten: spaKomponentenKonfig(db, fach.id, halbjahr).filter((k) => !k.aktiv),
  });
}

/** Datum einer Klausur/Zusatzleistung: optional, aber wenn angegeben nur im validen YYYY-MM-DD-Format -- sonst null. */
function alsGueltigesDatumOderNull(wert) {
  const s = String(wert || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

// Auf bestimmte Halbjahre begrenzte Zuordnung (fach_zuweisungen.halbjahre): Routen prüfen das Halbjahr, mit dem sie
// tatsächlich arbeiten -- auch wenn keines mitgeschickt wurde und sie auf das aktuelle zurückfallen.
const KEIN_HALBJAHR = 'Keine Berechtigung für dieses Halbjahr.';

// Eintragungen (Punkte, Noten, Notizen) nur für Personen, die am Fach teilnehmen -- sonst ließen sich Einträge für
// beliebige Schüler-IDs anlegen (die dann z. B. den Löschschutz für diese Person auslösen).
const nimmtTeil = (fachId, schuelerId) => Boolean(getDb()
  .prepare('SELECT 1 FROM fach_teilnehmer WHERE fach_id = ? AND schueler_id = ?').get(fachId, schuelerId));

// Meldung für alles, was userDarfKlasseVerwalten() verlangt (siehe src/auth.js).
const KLASSE_VERWALTEN_NUR = 'Das darf nur die Klassenleitung, die Lehrkraft, die die Klasse angelegt hat, oder der Admin — '
  + 'es betrifft auch Fächer und Noten anderer Lehrkräfte.';

// Meldung, wenn beim Löschen Noten anderer Lehrkräfte verloren gingen (siehe src/loeschschutz.js).
const notenAndererMeldung = (was, faecher) => `${was} enthält Noten anderer Lehrkräfte (${faecher.join(', ')}) -- `
  + 'löschen würde sie unwiderruflich entfernen. Das kann nur der Admin.';

/**
 * Namen aller eingetragenen Klassenlehrkräfte einer Klasse (beide Quellen, siehe userIstKlassenlehrer), alphabetisch.
 * Wer sich selbst eingetragen hat, bekommt den Zusatz "selbst eingetragen am …" -- so sehen die anderen
 * Lehrkräfte der Klasse, wer die Verwaltung übernommen hat.
 */
function ladeKlassenleitungNamen(klasseId) {
  const rows = getDb().prepare(`
    SELECT u.display_name, u.username,
      (SELECT kl.created_at FROM klassenleitung kl WHERE kl.klasse_id = ? AND kl.user_id = u.id AND kl.selbst_eingetragen = 1) AS selbst_am
    FROM users u WHERE u.id IN (
      SELECT user_id FROM klassenleitung WHERE klasse_id = ?
      UNION SELECT user_id FROM klassen_lehrkraefte WHERE klasse_id = ?
    )
  `).all(klasseId, klasseId, klasseId);
  return sortiereNachName(rows.map((r) => ({ name: r.display_name || r.username, selbstAm: r.selbst_am })))
    .map((r) => (r.selbstAm ? `${r.name} (selbst eingetragen am ${formatZeitLokal(r.selbstAm).split(',')[0]})` : r.name));
}

/**
 * Verrechnung aus einem Formular (p_<n> = Prozent der Note aus Halbjahr n, die in n+1 einfließen).
 * @returns {{werte: Object<string, number>} | {fehler: string}} leere Felder und 0 zählen nicht
 */
function parseVerrechnungEingabe(body, laufzeit) {
  const werte = {};
  for (let n = 1; n < laufzeit.anzahlHalbjahre; n++) {
    const roh = String(body?.[`p_${n}`] ?? '').trim().replace(',', '.');
    if (roh === '') continue;
    const p = Number(roh);
    if (!Number.isFinite(p) || p < 0 || p > 100) return { fehler: `Ungültiger Prozentwert für Halbjahr ${n} → ${n + 1} (erlaubt: 0 bis 100).` };
    if (p > 0) werte[n] = Math.round(p * 10) / 10;
  }
  return { werte };
}

const MAX_KLAUSUR_NOTIZ = 5000;
/**
 * Ziel nach einer Anfrage zu einem Eintrag, den es nicht mehr gibt (Klausur, Zusatzleistung, Termin, Abschnitt gelöscht, z. B. weil
 * eine verspätete Auto-Speicherung nach dem Löschen eintrifft): zurück auf die Fachseite, von der die Anfrage kam -- nicht auf die
 * Übersicht aller Klassen. Nur der Pfad der eigenen Fachseite wird übernommen (kein Weiterleiten auf fremde Adressen).
 */
function zurueckZurFachseite(request, reply) {
  try {
    const u = new URL(request.headers.referer || '', 'http://lokal.invalid');
    if (/^\/teacher\/fach\/\d+$/.test(u.pathname)) return reply.redirect(u.pathname + u.search);
  } catch (e) { /* ohne gültige Herkunft: Übersicht */ }
  return reply.redirect('/teacher');
}

/**
 * Haken „Mich als Lehrkraft eintragen“ in Formularen, die Fächer anlegen: Das Formular schickt `lehrkraft_wahl=1` mit dem Haken
 * (Feld `feld`); ohne `lehrkraft_wahl` (Skripte, ältere Aufrufe) bleibt es beim bisherigen Verhalten: eintragen.
 */
function lehrkraftEintragenGewuenscht(body, feld) {
  if (String(body?.lehrkraft_wahl ?? '') !== '1') return true;
  return String(body?.[feld] ?? '') === '1';
}

const MAX_TERMIN_INHALT = 300;
const MAX_ABSCHNITT_TITEL = 60;
const MAX_ABSCHNITT_NOTIZ = 1000;

export default async function teacherRoutes(fastify) {
  fastify.addHook('preHandler', requireAuth);

  // Zugriff strikt je Halbjahr: Routen unter /fach/:id, die ein Halbjahr mitschicken
  // (Formularfeld "halbjahr" bzw. Query "hj"), verlangen eine Zuordnung, die dieses
  // Halbjahr abdeckt. Die Fachseite selbst (GET /fach/:id) leitet stattdessen auf ein
  // erlaubtes Halbjahr um, die Endnoten-Route erlaubt zusätzlich der Klassenleitung.
  fastify.addHook('preHandler', async (request, reply) => {
    const url = request.routeOptions?.url || '';
    if (!/\/fach\/:id\//.test(url) || url.endsWith('/endnote')) return;
    const roh = request.body?.halbjahr ?? request.query?.hj;
    if (roh === undefined || roh === null || roh === '' || halbjahrNr(String(roh)) === null && !/^\d{1,2}$/.test(String(roh))) return;
    if (!userHatFachZgriff(request.user, request.params.id)) return; // die Route meldet das selbst
    if (userHatFachZgriff(request.user, request.params.id, roh)) return;
    const meldung = 'Keine Berechtigung für dieses Halbjahr.';
    if (request.method === 'GET' && !request.headers.accept?.includes('application/json') && !url.endsWith('/noten')) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: meldung });
    }
    return reply.code(403).send({ ok: false, error: 'forbidden', message: meldung });
  });

  // Lehrkräfte eines Fachs für die Anzeige (Du/Name, Halbjahre nur bei Teil-Zuordnung, ob selbst eingetragen).
  const lehrkraefteDarstellung = (user, liste, laufzeit) => (liste ?? []).map((z) => ({
    id: z.id, ich: z.user_id === user.id, selbst: z.selbst, name: z.name,
    halbjahre: z.halbjahre.length < laufzeit.anzahlHalbjahre ? `${z.halbjahre.map((n) => `${n}.`).join(', ')} Hj.` : '',
  }));
  // ---------- Dashboard (Lehrkraft) ----------
  fastify.get('/', async (request, reply) => {
    if (request.user.isAdmin) {
      const schuljahre = sortiereSchuljahreAbsteigend(getDb().prepare('SELECT * FROM schuljahre').all());
      return reply.viewEjs('teacher/dashboard_admin.ejs', { user: request.user, schuljahre });
    }
    // Faecher des Users, nach Klasse gruppiert. Kurse (ist_kurs=1) bekommen
    // eine eigene, klassenlose Rubrik statt unter ihrer unsichtbaren
    // Kurs-Hülle zu erscheinen (siehe /kurse/neu, klassen.ist_kurs_huelle) --
    // deren technischer Name (__kurshuelle_…) wäre als "Klassen"-Überschrift
    // nur verwirrend.
    const rows = getDb().prepare(`
      SELECT f.id, f.name, f.ist_kurs, f.halbjahre AS fach_halbjahre, fz.halbjahre AS zuw_halbjahre, k.id AS klasse_id, k.name AS klasse_name, k.notenschluessel,
             s.id AS schuljahr_id, s.bezeichnung AS schuljahr_bezeichnung,
             (SELECT COUNT(*) FROM klausuren kk WHERE kk.fach_id = f.id) AS anzahl_klausuren,
             (SELECT COUNT(*) FROM unterrichtsleistungen uu WHERE uu.fach_id = f.id) AS anzahl_uls
      FROM fach_zuweisungen fz
      JOIN faecher f ON f.id = fz.fach_id
      JOIN klassen k ON k.id = f.klasse_id
      JOIN schuljahre s ON s.id = k.schuljahr_id
      WHERE fz.user_id = ?
        AND NOT EXISTS (SELECT 1 FROM klassen_geloescht g WHERE g.klasse_id = k.id AND g.user_id = fz.user_id)
      ORDER BY s.bezeichnung DESC, k.name, f.name
    `).all(request.user.id);
    const byKlasse = new Map();
    const kurse = [];
    for (const r of rows) {
      // Halbjahre, in denen die Lehrkraft das Fach hat (Fach-Halbjahre geschnitten mit der Zuordnung) und die
      // Schuljahre, in die sie fallen -- für Schuljahr-Filter und Anzeige.
      const laufzeit = klassenLaufzeit(r.klasse_id);
      const nummern = zuweisungsHalbjahre({ halbjahre: r.zuw_halbjahre }, { halbjahre: r.fach_halbjahre, klasse_id: r.klasse_id }, laufzeit);
      const alleFachSchuljahre = [...new Set(nummern.map((n) => laufzeit.schuljahre[Math.floor((n - 1) / 2)]?.bezeichnung).filter(Boolean))];
      // Schuljahre, die erst noch beginnen, blenden wir aus: dort gibt es noch nichts einzutragen. Liegt das ganze Fach in
      // der Zukunft, erscheint es in der Noteneingabe noch nicht (ab dem 1. August von selbst); auf der Klassenseite bleibt es.
      const fachSchuljahre = alleFachSchuljahre.filter((bez) => !liegtInDerZukunft(bez, jetzt()));
      if (alleFachSchuljahre.length && !fachSchuljahre.length) continue;
      // Nur bei einer auf einzelne Halbjahre begrenzten Zuordnung anzeigen, in welchen Halbjahren die Lehrkraft das Fach hat.
      let halbjahreText = null;
      if (r.zuw_halbjahre && nummern.length < laufzeit.anzahlHalbjahre) halbjahreText = `${nummern.map((n) => `${n}.`).join(', ')} Halbjahr`;
      const eintrag = { id: r.id, name: r.name, klasse_id: r.klasse_id, halbjahre: r.fach_halbjahre, schuljahre: fachSchuljahre, anzahl_klausuren: r.anzahl_klausuren, anzahl_uls: r.anzahl_uls, halbjahreText };
      if (r.ist_kurs) {
        kurse.push({ ...eintrag, notenschluessel: r.notenschluessel, schuljahr_bezeichnung: r.schuljahr_bezeichnung });
        continue;
      }
      if (!byKlasse.has(r.klasse_id)) byKlasse.set(r.klasse_id, {
        id: r.klasse_id, name: r.klasse_name, notenschluessel: r.notenschluessel,
        schuljahr_bezeichnung: r.schuljahr_bezeichnung, faecher: [],
      });
      byKlasse.get(r.klasse_id).faecher.push(eintrag);
    }

    // Die Noteneingabe zeigt nur die eigenen Fächer (mit ihren Lehrkräften und freien Halbjahren). Die übrigen Fächer
    // der Klasse stehen auf der Klassenseite (Reiter "Weitere Fächer"; die Klassenleitung sieht dort alle).
    for (const klasse of byKlasse.values()) {
      const laufzeit = klassenLaufzeit(klasse.id);
      const fachRows = getDb().prepare('SELECT * FROM faecher WHERE klasse_id = ? AND ist_kurs = 0').all(klasse.id);
      const zuweisungen = ladeZuweisungenDerKlasse(klasse.id, fachRows, laufzeit);
      for (const f of klasse.faecher) {
        f.lehrkraefte = lehrkraefteDarstellung(request.user, zuweisungen.get(f.id), laufzeit);
        // Freie Stellen auch an den eigenen Fächern anbieten (weitere Halbjahre ohne Lehrkraft)
        f.frei = freieHalbjahre(fachRows.find((r) => r.id === f.id) ?? { id: f.id, klasse_id: klasse.id, ist_kurs: 0 }, laufzeit);
      }
    }

    // Klassen alphabetisch nach Klassenname (bei gleichem Namen bleibt das neuere Schuljahr vorn).
    const klassenListe = sortiereNachName(Array.from(byKlasse.values()));
    for (const k of klassenListe) k.schuljahre = [...new Set(k.faecher.flatMap((f) => f.schuljahre))];
    const favoritenIds = new Set(getDb().prepare('SELECT fach_id FROM fach_favoriten WHERE user_id = ?').all(request.user.id).map((r) => r.fach_id));
    for (const k of klassenListe) for (const f of k.faecher) { f.favorit = favoritenIds.has(f.id); f.klasse_name = k.name; }
    for (const f of kurse) { f.favorit = favoritenIds.has(f.id); f.klasse_name = 'Kurs'; }
    const alleSchuljahre = sortiereSchuljahreAbsteigend([...new Set([...klassenListe.flatMap((k) => k.schuljahre), ...kurse.flatMap((f) => f.schuljahre)])].map((bezeichnung) => ({ bezeichnung })));
    for (const k of klassenListe) k.faecher = sortiereFaecher(k.faecher);
    const favoriten = [...klassenListe.flatMap((k) => k.faecher), ...kurse].filter((f) => f.favorit);
    return reply.viewEjs('teacher/dashboard.ejs', {
      user: request.user, favoriten, byKlasse: klassenListe, kurse: sortiereNachName(kurse), alleSchuljahre: alleSchuljahre.map((s) => s.bezeichnung),
    });
  });

  // Stern an der Fach-Kachel: Fach als Favorit merken bzw. wieder entfernen (nur für Fächer, an denen die Lehrkraft beteiligt ist).
  fastify.post('/faecher/:id/favorit', async (request, reply) => {
    const fachId = Number(request.params.id);
    const db = getDb();
    const hatZuweisung = db.prepare('SELECT 1 FROM fach_zuweisungen WHERE fach_id = ? AND user_id = ?').get(fachId, request.user.id);
    if (!hatZuweisung) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    const schonFavorit = db.prepare('SELECT 1 FROM fach_favoriten WHERE user_id = ? AND fach_id = ?').get(request.user.id, fachId);
    if (schonFavorit) db.prepare('DELETE FROM fach_favoriten WHERE user_id = ? AND fach_id = ?').run(request.user.id, fachId);
    else db.prepare('INSERT INTO fach_favoriten (user_id, fach_id) VALUES (?, ?)').run(request.user.id, fachId);
    return reply.redirect('/teacher');
  });

  // ---------- Fach-Detail (Noteneingabe) ----------
  fastify.get('/fach/:id', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    // Bewusst NUR die dem Fach zugewiesene Lehrkraft (nicht jede
    // Klassenleitung) -- die Live-Notentafel bleibt bis zum Sync unter
    // Kontrolle der Fachlehrkraft (siehe src/noten-sync.js). Eine
    // Klassenleitung ohne eigene Zuweisung trägt Endnoten vergangener
    // Halbjahre im Klassenleitungsbereich ein (Reiter "Endnoten").
    // Ausnahme: In einem Halbjahr, in dem sich das Fach aus Unterfächern
    // zusammensetzt, ist die (rein lesende) Zusammensetzungs-Seite auch für die
    // Lehrkräfte der Unterfächer und die Klassenleitung offen.
    const zusammensetzungHj = halbjahrFuerFach(fach, request.query?.hj);
    if (unterfaecherDesHalbjahrs(fach, zusammensetzungHj).length) {
      if (!userDarfZusammensetzungSehen(request.user, fach)) {
        return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
      }
      return renderZusammensetzung(request, reply, fach, zusammensetzungHj);
    }
    if (!userHatFachZgriff(request.user, fach.id)) {
      // Lehrkräfte mit Zugriff auf die Klasse dürfen sich in ein Fach eintragen, solange dort (in noch nicht
      // vergangenen Halbjahren) keine Lehrkraft eingetragen ist. Danach nur noch die eingetragene Lehrkraft und die Klassenleitung.
      if (!fach.ist_kurs && userHatKlassenZugriff(request.user, fach.klasse_id)) {
        const frei = freieHalbjahre(fach);
        if (frei.length) {
          return reply.viewEjs('teacher/fach_frei.ejs', { user: request.user, fach, frei, alleHalbjahre: klassenLaufzeit(fach.klasse_id).anzahlHalbjahre });
        }
        return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'In diesem Fach ist bereits eine Lehrkraft eingetragen. Bearbeiten dürfen es nur diese Lehrkraft und die Klassenleitung.' });
      }
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    merkeZuletztBenutzt(request, fach.id); // für „Weitermachen“ auf der Startseite (nur in der Sitzung, wird beim Abmelden verworfen)
    // Strikt je Halbjahr: nur die Halbjahre der Zuordnung (siehe src/unterfaecher.js).
    // Ein nicht erlaubtes (oder fehlendes) Halbjahr führt auf das nächstliegende erlaubte.
    const erlaubteHj = erlaubteHalbjahreImFach(request.user, fach.id);
    if (erlaubteHj && !userHatFachZgriff(request.user, fach.id, zusammensetzungHj)) {
      const gueltige = halbjahreFuerFach(fach).filter((h) => erlaubteHj.includes(halbjahrNr(h)));
      if (!gueltige.length) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
      const ziel = halbjahrNr(zusammensetzungHj) ?? 1;
      const naechstes = gueltige.reduce((b, h) => (Math.abs(halbjahrNr(h) - ziel) < Math.abs(halbjahrNr(b) - ziel) ? h : b), gueltige[0]);
      const q = new URLSearchParams({ ...request.query, hj: naechstes });
      return reply.redirect(`/teacher/fach/${fach.id}?${q}`);
    }
    // SPA-Fächer werden wie IHK/BG über Klausuren und Unterrichtsleistung
    // (Unterrichtsleistung/schriftlich) bewertet, in Punkten 0-15 -- diese Seite ist die
    // normale Noteneingabe. Die Punkte speisen die Endnotentabelle des Fachs
    // (siehe src/spa-leistung.js); deren eigene Ansicht mit Komponenten,
    // Vorwerten und Tendenz (src/spa-noten-service.js, spa-schema.js) ist die
    // "Direkte Endnoteneingabe" (?ansicht=endnoten).
    if (fach.spa_fach_key && request.query?.ansicht === 'endnoten') {
      return renderSpaFachDetail(request, reply, fach);
    }
    const halbjahr = halbjahrFuerFach(fach, request.query?.hj);
    const uebersicht = ladeNotenuebersicht(fach, halbjahr);
    const zuweisung = getDb().prepare('SELECT auto_sync FROM fach_zuweisungen WHERE fach_id = ? AND user_id = ?')
      .get(fach.id, request.user.id);
    const syncMeta = holeSyncMeta(fach.id, halbjahr);
    const abschlussnoten = fach.abgeschlossen ? ladeAbschlussnoten(fach) : new Map();
    // Sperren über die Schüler-IDs statt "die eine Klasse" -- bei einem
    // klassenübergreifenden Kurs liegt die Sperre bei der jeweils EIGENEN
    // Klasse einer teilnehmenden Person (siehe fach_teilnehmer).
    const sperren = ladeSperrenFuerSchueler(uebersicht.schueler.map((s) => s.id), halbjahr);
    const teilnehmer = ladeTeilnehmerMitHerkunft(fach);
    // Anzahl der Unterrichtsnotizen je Person (Notizzettel-Symbol in der Datumstabelle).
    const unterrichtNotizAnzahl = {};
    for (const n of getDb().prepare(`
      SELECT schueler_id, COUNT(*) AS anzahl FROM notenbesprechung_notizen
      WHERE fach_id = ? AND halbjahr = ? AND typ = 'unterricht' GROUP BY schueler_id
    `).all(fach.id, halbjahr)) unterrichtNotizAnzahl[n.schueler_id] = n.anzahl;
    let spaLeistung = null;
    if (fach.spa_fach_key) {
      const hjNr = halbjahrNr(halbjahr);
      const schemaHj = spaSchemaFuerFach(getDb(), fach.id).schema.find((x) => x.halbjahr === hjNr);
      // Endpunkte/Tendenz laut Endnotentabelle (inkl. Vorwerten, Komponenten und Handeingaben) je Person.
      const endpunkte = new Map();
      for (const t of ladeTeilnehmerMitHerkunft(fach)) {
        const e = berechneSpaFachFuerSchueler(getDb(), fach.id, t.id).find((x) => x.halbjahr === hjNr) ?? null;
        endpunkte.set(t.id, e);
      }
      spaLeistung = {
        hjNr, schemaHj, ziel: leistungsZiel(getDb(), fach.id, hjNr), endpunkte,
        komponentenNamen: KOMPONENTEN_NAMEN, darfBearbeiten: userDarfFachBearbeiten(request.user, fach),
        verrechnungEinstellung: {
          werte: ladeVerrechnungFuerFach(fach), anzahlHalbjahre: klassenLaufzeit(fach.klasse_id).anzahlHalbjahre,
          darfAendern: userIstKlassenlehrer(request.user, fach.klasse_id),
        },
      };
    } else if (fach.spa_komponente) {
      // Vorgegebene SPA-Komponente (Unterfach): bewertet in Punkten; die Punkte füttern die Komponente des Elternfachs.
      const eltern = getDb().prepare('SELECT id, name FROM faecher WHERE id = ?').get(fach.parent_fach_id);
      spaLeistung = {
        hjNr: halbjahrNr(halbjahr), schemaHj: null, ziel: null, endpunkte: new Map(),
        komponentenNamen: KOMPONENTEN_NAMEN, darfBearbeiten: userDarfFachBearbeiten(request.user, fach),
        komponente: { name: fach.kurzname || fach.name, elternId: eltern.id, elternName: eltern.name },
      };
    }
    return reply.viewEjs('teacher/fach_detail.ejs', {
      // Synchronisation: sichtbar, wenn die Klasse eine Klassenleitung hat oder die Funktion in „Meine Funktionen“ eingeschaltet ist
      syncSichtbar: Boolean(reply.locals.funktionen?.synchronisation) || klasseHatKlassenleitung(fach.klasse_id),
      // Vorbelegung des Datumsfelds der Datumstabelle: heute (Ortszeit der Schule)
      heute: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(jetzt()),
      // Halbjahre in noch nicht begonnenen Schuljahren werden ausgeblendet (das angezeigte Halbjahr bleibt immer sichtbar).
      HALBJAHRE: halbjahreFuerFach(fach).filter((h) => (!erlaubteHj || erlaubteHj.includes(halbjahrNr(h)))
        && (h === halbjahr || !liegtInDerZukunft(halbjahrSchuljahrMap(fach.klasse_id)[h], jetzt()))),
      HALBJAHR_SCHULJAHR: halbjahrSchuljahrMap(fach.klasse_id), spaLeistung, spaTendenz, spaTendenzAusNote,
      user: request.user, fach, halbjahr,
      schueler: uebersicht.schueler, klausuren: uebersicht.klausuren, uls: uebersicht.uls,
      termine: uebersicht.termine, abschnitte: uebersicht.abschnitte || [], unterrichtNotizAnzahl, statistikAn: ladeEinstellung(request.user.id, 'statistik_an'), notenspiegelAn: ladeEinstellung(request.user.id, 'notenspiegel_an'),
      rows: uebersicht.rows, schriftlichPct: uebersicht.schriftlichPct, ulPct: uebersicht.ulPct, verrechnung: uebersicht.verrechnung,
      autoSync: Boolean(zuweisung?.auto_sync), syncMeta,
      abschlussnoten, sperren, teilnehmer,
      csvStr: uebersicht.csvStr, verrechnungsTabelle, TEIL_ARTEN, TEIL_ART_NAMEN,
    });
  });

  // Komponente wählen, in die die Leistungsnote aus Klausuren/Unterrichtsleistung
  // bei einem SPA-Fach mit Komponenten (z. B. LF2/LF3) einfließt -- leer = keine.
  fastify.post('/fach/:id/spa/leistung-ziel', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.spa_fach_key) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'SPA-Fach nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const hjNr = parseInt(request.body?.halbjahr, 10);
    const schemaHj = spaSchemaFuerFach(getDb(), fach.id).schema.find((x) => x.halbjahr === hjNr);
    const komponente = String(request.body?.komponente || '');
    if (schemaHj?.halbjahrModus === 'komponenten_gewichtet'
        && (komponente === '' || schemaHj.komponenten.some((k) => k.schluessel === komponente))) {
      setzeLeistungsZiel(getDb(), fach.id, hjNr, komponente);
      request.flash?.('success', komponente ? 'Die Leistungsnote fließt jetzt in diese Komponente ein.' : 'Die Leistungsnote fließt in keine Komponente ein.');
    } else {
      request.flash?.('error', 'Ungültige Komponente für dieses Halbjahr.');
    }
    return reply.redirect(`/teacher/fach/${fach.id}?hj=${hjNr}`);
  });

  // ---------- SPA-Eingabemaske (eigenes Bewertungsmodell, siehe oben) ----------
  fastify.get('/fach/:id/spa/daten', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.spa_fach_key) return reply.code(404).send({ error: 'not found' });
    if (!userHatFachZgriff(request.user, fach.id)) return reply.code(403).send({ error: 'forbidden' });
    const { schema } = spaSchemaFuerFach(getDb(), fach.id);
    const halbjahr = spaAktivesHalbjahr(schema, request.query);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const teilnehmer = ladeTeilnehmerMitHerkunft(fach);
    const { zeilen, vorwertLabel } = spaZeilenFuerHalbjahr(fach, teilnehmer, halbjahr);
    return reply.send({
      halbjahr,
      vorwertLabel,
      schueler: zeilen.map((z) => ({
        schueler_id: z.schueler.id,
        zwischennote: z.ergebnis?.zwischennote ?? null,
        endpunkte: z.ergebnis?.endpunkte ?? null,
        tendenz: z.ergebnis?.tendenz ?? null,
        vorwert: z.vorwert ? { endpunkte: z.vorwert.endpunkte, tendenz: z.vorwert.tendenz } : null,
      })),
    });
  });

  fastify.post('/fach/:id/spa/eingabe', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.spa_fach_key) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userDarfFachBearbeiten(request.user, fach)) return reply.code(403).send({ ok: false, error: 'forbidden' });

    const schuelerId = parseInt(request.body?.schueler_id, 10);
    const halbjahr = parseInt(request.body?.halbjahr, 10);
    const { schema } = spaSchemaFuerFach(getDb(), fach.id);
    if (!Number.isFinite(schuelerId) || !schema.some((s) => s.halbjahr === halbjahr)) {
      return reply.code(400).send({ ok: false, error: 'bad params' });
    }
    if (!nimmtTeil(fach.id, schuelerId)) return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    if (istSchuelerGesperrtInFach(fach.id, schuelerId, String(halbjahr))) {
      return reply.code(403).send({ ok: false, error: 'gesperrt' });
    }

    const r = speichereSpaFeld({ db: getDb(), fach, schema, schuelerId, halbjahr, feld: String(request.body?.feld || ''), roh: request.body?.wert });
    if (!r.ok) return reply.code(400).send({ ok: false, error: r.error });
    return reply.send({ ok: true });
  });

  // Excel/CSV-Import für die Direkte Endnoteneingabe eines SPA-Fachs (Spalten der Eingabemaske, Punkte 0-15), siehe src/endnoten-import.js.
  fastify.post('/fach/:id/spa/endnoten/import', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.spa_fach_key) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userDarfFachBearbeiten(request.user, fach)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const halbjahr = parseInt(request.body?.halbjahr, 10);
    const text = String(request.body?.text ?? '');
    if (request.body?.aktion === 'uebernehmen') {
      const r = wendeSpaImportAn(fach, halbjahr, text);
      if (!r.ok) return reply.code(400).send({ ok: false, error: r.fehler });
      return reply.send({ ok: true, gespeichert: r.gespeichert, uebersprungen: r.uebersprungen, probleme: r.probleme });
    }
    const plan = planeSpaImport(fach, halbjahr, text);
    if (!plan.ok) return reply.code(400).send({ ok: false, error: plan.fehler });
    return reply.send({ ok: true, halbjahr, eintraege: plan.eintraege.map(({ person, fach: spalte, alt, neu, status, grund }) => ({ person, fach: spalte, alt, neu, status, grund })), probleme: plan.probleme, zaehler: plan.zaehler });
  });

  // WPK-Kursname (z. B. "Krippe (U3)") ist eine Eigenschaft des ganzen Fachs,
  // nicht je Schüler/in -- eigener, kleiner Endpunkt statt Überladung von
  // /spa/eingabe.
  fastify.post('/fach/:id/spa/wpk-kurs', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || fach.spa_fach_key !== 'WPK') return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userDarfFachBearbeiten(request.user, fach)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const kurs = String(request.body?.kurs || '').trim().slice(0, 100);
    getDb().prepare('UPDATE faecher SET spa_wpk_kurs = ? WHERE id = ?').run(kurs || null, fach.id);
    return reply.send({ ok: true });
  });

  // ---------- Sync mit Klassenleitung ----------
  fastify.post('/fach/:id/sync', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    // Der Dialog schickt den Haken „automatisch“ mit (auto_wahl=1): setzen bzw. entfernen, dann einmal synchronisieren.
    const autoWahl = request.body?.auto_wahl === '1';
    if (autoWahl) {
      getDb().prepare('UPDATE fach_zuweisungen SET auto_sync = ? WHERE fach_id = ? AND user_id = ?')
        .run(request.body?.auto === '1' ? 1 : 0, request.params.id, request.user.id);
    }
    syncFach(request.params.id, halbjahr, request.user.id);
    request.flash?.('success', autoWahl && request.body?.auto === '1' ? 'Noten synchronisiert – künftig automatisch bei jeder Änderung.'
      : autoWahl ? 'Noten synchronisiert; das automatische Synchronisieren ist aus.' : 'Noten mit der Klassenleitung synchronisiert.');
    return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
  });

  fastify.post('/fach/:id/auto-sync', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const aktiv = request.body?.aktiv === '1';
    getDb().prepare('UPDATE fach_zuweisungen SET auto_sync = ? WHERE fach_id = ? AND user_id = ?')
      .run(aktiv ? 1 : 0, request.params.id, request.user.id);
    if (aktiv) syncFach(request.params.id, halbjahr, request.user.id); // sofort auf aktuellen Stand bringen
    return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
  });

  // ---------- Noten-API (JSON für Live-Aktualisierung) ----------
  fastify.get('/fach/:id/noten', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).send({ error: 'not found' });
    if (!userHatFachZgriff(request.user, fach.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.query?.hj);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const uebersicht = ladeNotenuebersicht(fach, halbjahr);
    return reply.send({
      schueler: uebersicht.rows, halbjahr, csv_typ: fach.notenschluessel,
      schriftlich_pct: uebersicht.schriftlichPct, ul_pct: uebersicht.ulPct,
    });
  });

  // ---------- Notenbesprechungsmodus (eine Schüler:in nach der anderen) ----------
  // Mehrere Fächer: neben dem Fach der Adresse gehören alle weiteren Fächer derselben Klasse dazu, für die man eingetragen ist.
  // Die Personen sind dann alle aus diesen Fächern; jedes Fach hat einen Reiter.
  // Würfelrunde: zufällige Reihenfolge, jede Person nur einmal; Zählung nach Aufrufreihenfolge (siehe src/besprechung.js).
  const nachNamen = (a, b) => (a.nachname < b.nachname ? -1 : a.nachname > b.nachname ? 1 : (a.vorname < b.vorname ? -1 : a.vorname > b.vorname ? 1 : 0));

  // Alle weiteren Fächer derselben Klasse, für die man eingetragen ist, gehören immer mit zur Besprechung (keine Auswahl nötig).
  const ladeBesprechungsfaecher = (request, fach, halbjahr) => {
    const weitere = getDb().prepare('SELECT id FROM faecher WHERE klasse_id = ? AND ist_kurs = 0 AND id != ?').all(fach.klasse_id, fach.id)
      .map((r) => ladeFachMitUmfeld(r.id))
      .filter((f) => f && fachGiltInHalbjahr(f, halbjahr) && userHatFachZgriff(request.user, f.id, halbjahr))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'));
    const faecher = [fach, ...weitere];
    const uebersichten = new Map(faecher.map((f) => [f.id, ladeNotenuebersicht(f, halbjahr)]));
    // Personen aller Fächer (einmal je Person); bei einem Fach genau die Reihenfolge der Notenübersicht.
    const personen = new Map();
    for (const f of faecher) for (const r of uebersichten.get(f.id).rows) if (!personen.has(r.schueler_id)) personen.set(r.schueler_id, { schueler_id: r.schueler_id, nachname: r.nachname, vorname: r.vorname });
    const liste = faecher.length === 1 ? uebersichten.get(fach.id).rows.map((r) => personen.get(r.schueler_id)) : [...personen.values()].sort(nachNamen);
    return { faecher, uebersichten, personen: liste, faecherQuery: '' };
  };
  const besprechungsUrl = (fachId, schuelerId, halbjahr, faecherQuery) => `/teacher/fach/${fachId}/besprechung/${schuelerId}?hj=${encodeURIComponent(halbjahr)}${faecherQuery}`;

  fastify.get('/fach/:id/besprechung/:schuelerId', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const halbjahr = halbjahrFuerFachId(fach.id, request.query?.hj);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: KEIN_HALBJAHR });
    const auswahl = ladeBesprechungsfaecher(request, fach, halbjahr);
    const schuelerId = Number(request.params.schuelerId);
    const idx = auswahl.personen.findIndex((p) => p.schueler_id === schuelerId);
    if (idx === -1) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht in diesem Fach.' });
    const person = auswahl.personen[idx];
    const fachIds = auswahl.faecher.map((f) => f.id);
    // Angezeigt wird das Fach der Adresse; die weiteren gewählten Fächer sind als Reiter wählbar.
    const notizen = getDb().prepare(`
      SELECT n.*, u.display_name, u.username, f.name AS fach_name FROM notenbesprechung_notizen n
      LEFT JOIN users u ON u.id = n.created_by_id
      LEFT JOIN faecher f ON f.id = n.fach_id
      WHERE n.schueler_id = ? AND n.halbjahr = ? AND (n.fach_id = ? OR n.fach_id IS NULL)
      ORDER BY n.created_at DESC
    `).all(person.schueler_id, halbjahr, fach.id);
    const zeile = auswahl.uebersichten.get(fach.id).rows.find((r) => r.schueler_id === person.schueler_id) ?? null;
    const fachReiter = fachIds.length > 1 ? auswahl.faecher.map((f) => {
      return { fach: f, aktiv: f.id === fach.id, url: besprechungsUrl(f.id, person.schueler_id, halbjahr, '') };
    }) : [];
    const korrektur = zeile ? korrekturMoeglich(fach, halbjahr, person.schueler_id) : { ok: false, grund: 'Die Person nimmt an diesem Fach nicht teil.' };
    const hatKorrektur = Boolean(zeile && zeile.terminNoten.some((t) => t.korrektur && t.wert !== null));
    // Navigation: Würfelrunde (Aufrufreihenfolge) oder alphabetisch
    const alleIds = auswahl.personen.map((p) => p.schueler_id);
    const runde = rundenAnsicht(aktuelleRunde(request.session, rundenSchluessel(fachIds, halbjahr)), alleIds, person.schueler_id);
    const nach = (id) => (id === null ? null : auswahl.personen.find((p) => p.schueler_id === id) ?? null);
    const imRunde = Boolean(runde?.imRundenmodus);
    return reply.viewEjs('teacher/notenbesprechung.ejs', {
      user: request.user, fach, halbjahr, HALBJAHRE: halbjahreFuerFach(fach), HALBJAHR_SCHULJAHR: halbjahrSchuljahrMap(fach.klasse_id),
      person, zeile, notizen, fachReiter, korrektur, hatKorrektur,
      faecherQuery: auswahl.faecherQuery,
      runde, imRunde,
      vorherige: imRunde ? nach(runde.vorherigeId) : (idx > 0 ? auswahl.personen[idx - 1] : null),
      naechste: imRunde ? nach(runde.naechsteId) : (idx < auswahl.personen.length - 1 ? auswahl.personen[idx + 1] : null),
      position: imRunde ? runde.position : idx + 1, anzahl: auswahl.personen.length,
    });
  });

  // Würfeln: eine zufällige, noch nicht aufgerufene Person (aktion "neu" beginnt eine neue Runde, "ende" beendet sie).
  fastify.post('/fach/:id/besprechung/wuerfeln', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const halbjahr = halbjahrFuerFachId(fach.id, request.body?.hj);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: KEIN_HALBJAHR });
    const auswahl = ladeBesprechungsfaecher(request, fach, halbjahr);
    const alleIds = auswahl.personen.map((p) => p.schueler_id);
    if (!alleIds.length) return reply.redirect(`/teacher/fach/${fach.id}?hj=${encodeURIComponent(halbjahr)}`);
    const schluessel = rundenSchluessel(auswahl.faecher.map((f) => f.id), halbjahr);
    const aktuell = alleIds.includes(Number(request.body?.schueler_id)) ? Number(request.body.schueler_id) : null;
    const aktion = request.body?.aktion;
    if (aktion === 'ende') {
      beendeRunde(request.session);
      return reply.redirect(besprechungsUrl(fach.id, aktuell ?? alleIds[0], halbjahr, auswahl.faecherQuery));
    }
    let runde = aktuelleRunde(request.session, schluessel);
    if (!runde || aktion === 'neu') runde = starteRunde(request.session, schluessel);
    const naechste = waehleZufaellig(alleIds, runde.gerufen);
    if (naechste === null) {
      request.flash?.('info', 'Alle Personen sind schon dran gewesen -- mit „Neue Runde“ geht es von vorn los.');
      return reply.redirect(besprechungsUrl(fach.id, runde.gerufen[runde.gerufen.length - 1], halbjahr, auswahl.faecherQuery));
    }
    runde.gerufen.push(naechste);
    return reply.redirect(besprechungsUrl(fach.id, naechste, halbjahr, auswahl.faecherQuery));
  });

  // Notenkorrektur: Gesamtnote korrigieren; der Korrekturwert steht danach mit Datum in der Datumstabelle.
  fastify.post('/fach/:id/besprechung/:schuelerId/korrektur', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    const halbjahr = halbjahrFuerFachId(fach.id, request.body?.hj);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const schuelerId = Number(request.params.schuelerId);
    const zurueck = besprechungsUrl(fach.id, schuelerId, halbjahr, '');
    const fm = (zahl) => (zahl === null ? '–' : String(zahl).replace('.', ','));
    if (request.body?.aktion === 'zuruecknehmen') {
      const n = nimmKorrekturenZurueck({ fach, halbjahr, schuelerId });
      if (n) syncFallsAutoAktiv(fach.id, halbjahr, request.user.id);
      request.flash?.(n ? 'success' : 'info', n ? 'Die Korrekturwerte dieser Person wurden aus der Datumstabelle entfernt.' : 'Es gibt keine Korrekturwerte, die zurückgenommen werden könnten.');
      return reply.redirect(zurueck);
    }
    const ziel = Number(String(request.body?.ziel ?? '').trim().replace(',', '.'));
    const res = korrigiereGesamtnote({ fach, halbjahr, schuelerId, ziel: String(request.body?.ziel ?? '').trim() === '' ? NaN : ziel, datum: datumText(jetzt()) });
    if (!res.ok) {
      request.flash?.('error', res.fehler);
      return reply.redirect(zurueck);
    }
    const datumDe = res.datum.split('-').reverse().join('.');
    const text = `Notenkorrektur: Gesamtnote ${fm(res.alt)} → ${fm(res.neu)}; Korrekturwert ${fm(res.wert)} in der Datumstabelle (${datumDe}).`;
    getDb().prepare(`
      INSERT INTO notenbesprechung_notizen (schueler_id, fach_id, halbjahr, typ, text, created_by_id)
      VALUES (?, ?, ?, 'besprechung', ?, ?)
    `).run(schuelerId, fach.id, halbjahr, text, request.user.id);
    syncFallsAutoAktiv(fach.id, halbjahr, request.user.id);
    request.flash?.(res.erreicht ? 'success' : 'info', res.erreicht
      ? `Gesamtnote korrigiert: ${fm(res.alt)} → ${fm(res.neu)} (Korrekturwert ${fm(res.wert)} am ${datumDe} in der Datumstabelle).`
      : `Gesamtnote ${fm(res.alt)} → ${fm(res.neu)}: ${fm(ziel)} war mit einem Korrekturwert im Notenbereich nicht erreichbar (Korrekturwert ${fm(res.wert)} am ${datumDe}).`);
    return reply.redirect(zurueck);
  });

  fastify.post('/fach/:id/besprechung/:schuelerId/notiz', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const typ = ['konferenz', 'unterricht'].includes(request.body?.typ) ? request.body.typ : 'besprechung';
    const text = String(request.body?.text || '').trim();
    // Bei mehreren Fächern darf die Notiz zu einem der gewählten Fächer gehören (nur eigene Fächer derselben Klasse).
    let notizFachId = Number(request.params.id);
    const gewaehltesFach = parseInt(request.body?.fach_id, 10);
    if (Number.isInteger(gewaehltesFach) && gewaehltesFach !== notizFachId) {
      const haupt = ladeFachMitUmfeld(request.params.id);
      const anderes = ladeFachMitUmfeld(gewaehltesFach);
      if (anderes && haupt && anderes.klasse_id === haupt.klasse_id && !anderes.ist_kurs && userHatFachZgriff(request.user, anderes.id, halbjahr)) notizFachId = anderes.id;
    }
    // Nur für Personen, die an diesem bzw. dem gewählten Fach teilnehmen (Besprechung über mehrere Fächer).
    const schuelerId = Number(request.params.schuelerId);
    if (!nimmtTeil(notizFachId, schuelerId) && !nimmtTeil(Number(request.params.id), schuelerId)) {
      return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    }
    if (text) {
      getDb().prepare(`
        INSERT INTO notenbesprechung_notizen (schueler_id, fach_id, halbjahr, typ, text, created_by_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(request.params.schuelerId, typ === 'konferenz' ? null : notizFachId, halbjahr, typ, text, request.user.id);
    }
    return reply.redirect(`/teacher/fach/${request.params.id}/besprechung/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
  });

  // ---------- Direkte Endnoteneingabe (je Fach, Person und Halbjahr) ----------
  // Ersetzt die berechnete Halbjahresnote (siehe src/halbjahr-endnoten.js).
  // Fachlehrkräfte tragen sie auf der Fachseite ein, die Klassenleitung im
  // Klassenleitungsbereich (siehe /klassen/:id/endnote). Eine Notenkonferenz-
  // Sperre der Person für dieses Halbjahr verhindert die Eingabe -- sie muss
  // erst entsperrt werden.
  function speichereEndnote(request, reply, fach, { schuelerId, halbjahr, wert }) {
    if (!ladeTeilnehmerMitHerkunft(fach).some((t) => t.id === schuelerId)) {
      return reply.code(404).send({ ok: false, error: 'Person nimmt nicht an diesem Fach teil.' });
    }
    if (istSchuelerGesperrtInFach(fach.id, schuelerId, halbjahr)) {
      return reply.code(403).send({ ok: false, error: 'Die Noten dieser Person sind für dieses Halbjahr gesperrt (Notenkonferenz) -- die Klassenleitung muss erst entsperren.' });
    }
    const ergebnis = setzeEndnote(fach.id, schuelerId, halbjahr, wert, notenBereich(fach.notenschluessel), request.user.id);
    if (!ergebnis.ok) return reply.code(400).send({ ok: false, error: ergebnis.fehler });
    // Direkteingabe gilt sofort überall: Fachseite (liest dieselbe Endnote) UND Halbjahresübersicht der Klassenleitung.
    syncPerson(fach.id, halbjahr, schuelerId, request.user.id);
    syncFallsAutoAktiv(fach.id, halbjahr, request.user.id);
    return reply.send({ ok: true, note: ergebnis.note, ntg: ergebnis.ntg });
  }

  fastify.post('/fach/:id/endnote', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).send({ ok: false, error: 'not found' });
    const halbjahr = halbjahrFuerFach(fach, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr) && !userIstKlassenlehrer(request.user, fach.klasse_id)) {
      return reply.code(403).send({ ok: false, error: 'forbidden' });
    }
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    if (!Number.isFinite(schuelerId)) return reply.code(400).send({ ok: false, error: 'bad params' });
    return speichereEndnote(request, reply, fach, { schuelerId, halbjahr, wert: request.body?.wert });
  });

  // Klassenleitung: Endnoten vergangener Halbjahre direkt eintragen (Raster im
  // Klassenleitungsbereich). Nur für Halbjahre, die schon vorbei sind, und nur,
  // solange die Person nicht durch die Notenkonferenz gesperrt ist.
  fastify.post('/klassen/:id/endnote', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    const fachId = parseInt(request.body?.fach_id, 10);
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    const fach = ladeFachMitUmfeld(fachId);
    if (!fach || !Number.isFinite(schuelerId) || !ladeFaecherFuerKlassenleitung(klasse.id).some((f) => f.id === fach.id)) {
      return reply.code(404).send({ ok: false, error: 'Fach nicht in dieser Klasse.' });
    }
    if (!fachGiltInHalbjahr(fach, halbjahr)) {
      return reply.code(400).send({ ok: false, error: 'Das Fach gilt in diesem Halbjahr nicht.' });
    }
    // Vergangene Halbjahre immer; sonst nur, solange dem Fach (im Halbjahr) keine Lehrkraft zugeordnet ist.
    const laufzeitK = klassenLaufzeit(klasse.id);
    if (!istHalbjahrVergangen(laufzeitK, halbjahrNr(halbjahr), jetzt()) && fachHatLehrkraftImHalbjahr(fach, halbjahrNr(halbjahr), laufzeitK)) {
      return reply.code(400).send({ ok: false, error: 'Die Klassenleitung kann Endnoten nur für vergangene Halbjahre oder für Fächer ohne Lehrkraft direkt eintragen.' });
    }
    return speichereEndnote(request, reply, fach, { schuelerId, halbjahr, wert: request.body?.wert });
  });

  // Endnoten aus einer Tabelle einlesen (aus Excel kopiert oder CSV-Datei), siehe src/endnoten-import.js: für die Klassenleitung
  // (alle Fächer der Klasse) und für Fachlehrkräfte (ein Fach, „Direkte Endnoteneingabe“).
  // aktion=vorschau zeigt nur, was passieren würde; aktion=uebernehmen speichert die gültigen, geänderten Einträge.
  const fuehreEndnotenImportAus = (request, reply, { raster, halbjahr }) => {
    const text = String(request.body?.text ?? '');
    if (request.body?.aktion === 'uebernehmen') {
      const r = wendeEndnotenImportAn(raster, halbjahr, text, request.user.id);
      if (!r.ok) return reply.code(400).send({ ok: false, error: r.fehler });
      const fachIds = new Set();
      for (const b of r.betroffen) { syncPerson(b.fach_id, halbjahr, b.schueler_id, request.user.id); fachIds.add(b.fach_id); }
      for (const f of fachIds) syncFallsAutoAktiv(f, halbjahr, request.user.id);
      return reply.send({ ok: true, gespeichert: r.gespeichert, uebersprungen: r.uebersprungen, probleme: r.probleme });
    }
    const plan = planeEndnotenImport(raster, text);
    if (!plan.ok) return reply.code(400).send({ ok: false, error: plan.fehler });
    return reply.send({ ok: true, halbjahr, eintraege: plan.eintraege.map(({ person, fach, alt, neu, status, grund }) => ({ person, fach, alt, neu, status, grund })), probleme: plan.probleme, zaehler: plan.zaehler });
  };

  fastify.post('/klassen/:id/endnoten/import', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    return fuehreEndnotenImportAus(request, reply, { raster: ladeEndnotenRaster(klasse, halbjahr), halbjahr });
  });

  fastify.post('/fach/:id/endnoten/import', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).send({ ok: false, error: 'not found' });
    const halbjahr = halbjahrFuerFach(fach, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr) && !userIstKlassenlehrer(request.user, fach.klasse_id)) {
      return reply.code(403).send({ ok: false, error: 'forbidden' });
    }
    if (!fachGiltInHalbjahr(fach, halbjahr)) return reply.code(400).send({ ok: false, error: 'Das Fach gilt in diesem Halbjahr nicht.' });
    return fuehreEndnotenImportAus(request, reply, { raster: rasterFuerFach(fach, halbjahr), halbjahr });
  });

  // ---------- Notizen zur Unterrichtsleistung (Notizzettel in der Datumstabelle) ----------
  // Je Person, Fach und Halbjahr, als Verlauf (nichts wird überschrieben). Sie
  // erscheinen auch in der Notenbesprechung (typ 'unterricht').
  const unterrichtNotizen = (schuelerId, fachId, halbjahr, userId, isAdmin) =>
    getDb().prepare(`
      SELECT n.id, n.text, n.created_at, n.created_by_id, u.display_name, u.username,
             COALESCE(n.datum, substr(n.created_at, 1, 10)) AS bezugsdatum
      FROM notenbesprechung_notizen n LEFT JOIN users u ON u.id = n.created_by_id
      WHERE n.schueler_id = ? AND n.fach_id = ? AND n.halbjahr = ? AND n.typ = 'unterricht'
      ORDER BY bezugsdatum DESC, n.created_at DESC, n.id DESC
    `).all(schuelerId, fachId, halbjahr).map((n) => ({
      // datum = Tag, auf den sich die Notiz bezieht (nachträglich wählbar); am = Zeitpunkt des Anlegens.
      id: n.id, text: n.text, von: n.display_name || n.username || 'unbekannt', datum: n.bezugsdatum,
      am: formatZeitLokal(n.created_at), loeschbar: isAdmin || n.created_by_id === userId,
    }));
  const unterrichtNotizKontext = (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) { reply.code(404).send({ ok: false, error: 'not found' }); return null; }
    if (!userHatFachZgriff(request.user, fach.id)) { reply.code(403).send({ ok: false, error: 'forbidden' }); return null; }
    const schuelerId = parseInt(request.params.schuelerId, 10);
    if (!ladeTeilnehmerMitHerkunft(fach).some((t) => t.id === schuelerId)) {
      reply.code(404).send({ ok: false, error: 'not found' });
      return null;
    }
    const halbjahr = halbjahrFuerFachId(fach.id, request.query?.hj ?? request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) { reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR }); return null; }
    return { fach, schuelerId, halbjahr };
  };

  fastify.get('/fach/:id/unterricht/notizen/:schuelerId', async (request, reply) => {
    const ctx = unterrichtNotizKontext(request, reply);
    if (!ctx) return;
    return reply.send({ ok: true, notizen: unterrichtNotizen(ctx.schuelerId, ctx.fach.id, ctx.halbjahr, request.user.id, request.user.isAdmin) });
  });

  fastify.post('/fach/:id/unterricht/notizen/:schuelerId', async (request, reply) => {
    const ctx = unterrichtNotizKontext(request, reply);
    if (!ctx) return;
    const text = String(request.body?.text || '').trim().slice(0, 4000);
    if (!text) return reply.code(400).send({ ok: false, error: 'leer' });
    // Bezugsdatum: frei wählbar, damit Notizen auch nachträglich zu einem bestimmten Tag angelegt werden können.
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    getDb().prepare(`
      INSERT INTO notenbesprechung_notizen (schueler_id, fach_id, halbjahr, typ, text, created_by_id, datum)
      VALUES (?, ?, ?, 'unterricht', ?, ?, ?)
    `).run(ctx.schuelerId, ctx.fach.id, ctx.halbjahr, text, request.user.id, datum);
    return reply.send({ ok: true, notizen: unterrichtNotizen(ctx.schuelerId, ctx.fach.id, ctx.halbjahr, request.user.id, request.user.isAdmin) });
  });

  fastify.post('/unterricht/notizen/:noteId/loeschen', async (request, reply) => {
    const n = getDb().prepare("SELECT * FROM notenbesprechung_notizen WHERE id = ? AND typ = 'unterricht'").get(request.params.noteId);
    if (!n) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, n.fach_id, n.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    if (!request.user.isAdmin && n.created_by_id !== request.user.id) return reply.code(403).send({ ok: false, error: 'forbidden' });
    getDb().prepare('DELETE FROM notenbesprechung_notizen WHERE id = ?').run(n.id);
    return reply.send({ ok: true, notizen: unterrichtNotizen(n.schueler_id, n.fach_id, n.halbjahr, request.user.id, request.user.isAdmin) });
  });

  // ---------- Gewichtung Unterrichtsleistung / schriftliche Leistung ----------
  // Eigener Anteil dieses Fachs/Kurses (gilt für alle Halbjahre); „standard=1“ stellt die Vorgabe des Schuljahres wieder her.
  // Die Gewichtungen der einzelnen Klausuren werden auf den neuen schriftlichen Anteil mitskaliert; die Gewichtungen innerhalb der
  // Unterrichtsleistung (Zusatzleistungen, Datumstabelle) und die Teilnoten bleiben unverändert.
  fastify.post('/fach/:id/gewichtung', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(fach.id, request.body?.halbjahr);
    const zurueck = () => reply.redirect(`/teacher/fach/${fach.id}?hj=${encodeURIComponent(halbjahr)}`);
    if (fach.abgeschlossen) {
      request.flash?.('error', 'Dieses Fach ist abgeschlossen – die Gewichtung lässt sich nicht mehr ändern.');
      return zurueck();
    }
    const b = request.body || {};
    let wert = null;
    if (b.standard !== '1') {
      const n = Number(String(b.muendlich ?? '').replace(',', '.'));
      if (String(b.muendlich ?? '').trim() === '' || !Number.isFinite(n) || n < 0 || n > 100) {
        request.flash?.('error', 'Bitte einen Anteil zwischen 0 und 100 % angeben.');
        return zurueck();
      }
      wert = Math.round(n * 10) / 10;
    }
    const db = getDb();
    const ziele = [fach];
    if (b.fuer_alle === '1' && !fach.ist_kurs) {
      for (const f of db.prepare('SELECT id FROM faecher WHERE klasse_id = ? AND parent_fach_id IS NULL AND id != ? AND ist_kurs = 0').all(fach.klasse_id, fach.id)) {
        const zeile = ladeFachMitUmfeld(f.id);
        if (zeile && !zeile.abgeschlossen && userHatFachZgriff(request.user, zeile.id)) ziele.push(zeile);
      }
    }
    for (const ziel of ziele) {
      setzeFachGewichtung(ziel, wert);
      syncFallsAutoAktiv(ziel.id, halbjahr, request.user.id);
    }
    request.flash?.('success', wert === null
      ? 'Gewichtung auf die Vorgabe des Schuljahres zurückgesetzt.'
      : `Gewichtung gespeichert: Unterrichtsleistung ${String(wert).replace('.', ',')} % · schriftliche Leistung ${String(Math.round((100 - wert) * 10) / 10).replace('.', ',')} %${ziele.length > 1 ? ` (in ${ziele.length} Fächern)` : ''}.`);
    return zurueck();
  });

  // ---------- Klausuren ----------
  fastify.post('/fach/:id/klausuren/neu', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const name = String(request.body?.name || '').trim();
    const aufgaben = Math.max(1, parseInt(request.body?.aufgaben, 10) || 1);
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    if (!name) return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
    const info = getDb().prepare(`INSERT INTO klausuren (fach_id, halbjahr, name, datum, max_punkte_pro_aufgabe, gewichtung)
                     VALUES (?, ?, ?, ?, ?, 0)`)
      .run(request.params.id, halbjahr, name, datum, JSON.stringify(Array(aufgaben).fill(1)));
    autoVerteileKlausuren(request.params.id, halbjahr, { erzwingen: true });
    syncFallsAutoAktiv(request.params.id, halbjahr, request.user.id);
    // Direkt auf die neu angelegte Klausur springen (siehe ?tab=/?open=
    // Handling in fach_detail.ejs) -- Punkte können dann sofort eingetragen
    // werden, statt erst wieder zum passenden Reiter klicken zu müssen.
    return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}&tab=klausuren&open=klausur-panel-${info.lastInsertRowid}`);
  });

  fastify.post('/klausuren/:id/loeschen', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    getDb().prepare('DELETE FROM klausuren WHERE id = ?').run(request.params.id);
    autoVerteileKlausuren(k.fach_id, k.halbjahr);
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}`);
  });

  fastify.post('/klausuren/:id/gewichtung', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    // Eingabe = Anteil an der schriftlichen Leistung in % (wie die Anteile in der Unterrichtsleistung); gespeichert wird der Anteil an
    // der Gesamtnote (Summe aller Klausuren = schriftlicher Anteil). Eine einzelne Klausur zählt immer 100 % der schriftlichen Leistung.
    const gw = Number(String(request.body?.gewichtung ?? '').replace(',', '.')) || 0;
    const db = getDb();
    const andere = db.prepare('SELECT id, gewichtung FROM klausuren WHERE fach_id = ? AND halbjahr = ? AND id != ? ORDER BY id').all(k.fach_id, k.halbjahr, request.params.id);
    const fachZeile = db.prepare('SELECT klasse_id, gewichtung_muendlich FROM faecher WHERE id = ?').get(k.fach_id);
    const gesamt = Math.round((100 - muendlichProzentFuerFach(fachZeile, k.halbjahr, DEFAULT_GEWICHTUNG)) * 10) / 10;
    if (!andere.length) {
      db.prepare('UPDATE klausuren SET gewichtung = ? WHERE id = ?').run(gesamt, request.params.id);
    } else {
      // Mehrere Klausuren teilen sich gemeinsam den schriftlichen Anteil: Wird eine geändert,
      // passen sich die anderen im selben Verhältnis wie bisher an (Summe bleibt gleich).
      const neu = Math.round((Math.min(Math.max(gw, 0), 100) * gesamt / 100) * 10) / 10;
      const rest = Math.round((gesamt - neu) * 10) / 10;
      const summeAndere = andere.reduce((a, o) => a + o.gewichtung, 0);
      const anteile = summeAndere > 0
        ? andere.map((o) => (rest * o.gewichtung) / summeAndere)
        : andere.map(() => rest / andere.length);
      const gerundet = anteile.map((a) => Math.round(a * 10) / 10);
      const diff = Math.round((rest - gerundet.reduce((a, b) => a + b, 0)) * 10) / 10;
      gerundet[gerundet.length - 1] = Math.round((gerundet[gerundet.length - 1] + diff) * 10) / 10;
      const upd = db.prepare('UPDATE klausuren SET gewichtung = ? WHERE id = ?');
      db.transaction(() => {
        upd.run(neu, request.params.id);
        andere.forEach((o, i) => upd.run(Math.max(0, gerundet[i]), o.id));
      })();
    }
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}`);
  });

  // Extras einer Klausur: Hinweis „knapp vor der besseren Note“ (Modus, Grenzen) und Prozentanzeige bei „Punkte gesamt“;
  // optional für alle Klausuren dieses Fachs übernehmen.
  fastify.post('/klausuren/:id/extras', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const b = request.body || {};
    const modus = KNAPP_MODI.includes(String(b.knapp_modus)) ? String(b.knapp_modus) : 'punkte';
    const zahl = (wert, vorgabe, max) => {
      const n = Number(String(wert ?? '').replace(',', '.'));
      return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n * 100) / 100, max) : vorgabe;
    };
    const grenzeP = zahl(b.knapp_grenze_punkte, 2, 50);
    const grenzePct = zahl(b.knapp_grenze_prozent, 5, 100);
    const prozent = b.prozent_anzeige === '1' ? 1 : 0;
    const db = getDb();
    const sql = `UPDATE klausuren SET knapp_modus = ?, knapp_grenze_punkte = ?, knapp_grenze_prozent = ?, prozent_anzeige = ? WHERE ${b.fuer_alle === '1' ? 'fach_id = ?' : 'id = ?'}`;
    const info = db.prepare(sql).run(modus, grenzeP, grenzePct, prozent, b.fuer_alle === '1' ? k.fach_id : request.params.id);
    request.flash?.('success', b.fuer_alle === '1' ? `Extras für ${info.changes} Klausur(en) dieses Fachs gespeichert.` : 'Extras gespeichert.');
    return reply.redirect(`/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}`);
  });

  fastify.post('/klausuren/:id/datum', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    getDb().prepare('UPDATE klausuren SET datum = ? WHERE id = ?').run(datum, request.params.id);
    return reply.redirect(`/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}`);
  });

  fastify.post('/klausuren/:id/maxpunkte', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe, teile FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    // Bei einer mehrteiligen Klausur passen sich die Teile an die neue
    // Aufgabenzahl an (siehe passeTeileAnAufgabenzahl) -- Aufgaben kommen zum
    // letzten Teil dazu bzw. werden von hinten abgezogen.
    const teileInfo = parseKlausurTeile(k.teile);
    const anzahl = Math.max(1, Math.min(40, parseInt(request.body?.anzahl_aufgaben, 10) || JSON.parse(k.max_punkte_pro_aufgabe).length));
    if (teileInfo) {
      const angepasst = passeTeileAnAufgabenzahl(teileInfo, anzahl);
      getDb().prepare('UPDATE klausuren SET teile = ? WHERE id = ?')
        .run(angepasst ? JSON.stringify(angepasst) : null, request.params.id);
    }
    const neueWerte = [];
    for (let i = 0; i < anzahl; i++) {
      neueWerte.push(Number(request.body?.['mp_' + i]) || 1);
    }
    getDb().prepare('UPDATE klausuren SET max_punkte_pro_aufgabe = ? WHERE id = ?')
      .run(JSON.stringify(neueWerte), request.params.id);
    // Höchstzahl der Extrapunkte (nur einteilige Klausuren; leer = nicht festgelegt). Zählt nicht zur Gesamtpunktzahl.
    if (!teileInfo && request.body && 'max_extra' in request.body) {
      const roh = String(request.body.max_extra ?? '').trim().replace(',', '.');
      const neuMax = roh === '' ? null : Number(roh);
      if (neuMax !== null && (!Number.isFinite(neuMax) || neuMax < 0)) {
        request.flash?.('error', 'Max. Extrapunkte: bitte eine Zahl ab 0 eintragen.');
      } else {
        const hoechster = getDb().prepare('SELECT MAX(extrapunkte) AS m FROM klausur_ergebnisse WHERE klausur_id = ?').get(request.params.id).m ?? 0;
        if (neuMax !== null && neuMax < hoechster) {
          request.flash?.('error', `Max. Extrapunkte nicht geändert: es sind schon Extrapunkte bis ${hoechster} eingetragen.`);
        } else {
          getDb().prepare('UPDATE klausuren SET max_extrapunkte = ? WHERE id = ?').run(neuMax || null, request.params.id);
        }
      }
    }
    // bestehende Ergebnisse anpassen
    const ergebnisse = getDb().prepare('SELECT id, punkte FROM klausur_ergebnisse WHERE klausur_id = ?').all(request.params.id);
    for (const e of ergebnisse) {
      const arr = JSON.parse(e.punkte);
      if (arr.length !== anzahl) {
        const extended = arr.slice(0, anzahl);
        while (extended.length < anzahl) extended.push(null);
        getDb().prepare('UPDATE klausur_ergebnisse SET punkte = ? WHERE id = ?')
          .run(JSON.stringify(extended), e.id);
      }
    }
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}`);
  });

  // Mehrteilige Klausur einrichten/ändern: Teile mit Namen, Aufgabenzahl und
  // prozentualer Gewichtung; optional bestimmt EIN Teil die beste erreichbare
  // Gesamtnote (siehe klausurNote in src/grade-calc.js). Die Aufgaben bleiben
  // eine gemeinsame Liste -- die Teile gruppieren sie nur der Reihe nach.
  // Schreibt die Teile (null = einteilig) und bringt Max-Punkte-Liste sowie die
  // eingetragenen Punkte auf die Gesamt-Aufgabenzahl (vorhandene Werte bleiben).
  function schreibeTeile(request, k, teileObj, gesamtAufgaben, maxVorgaben = {}) {
    const id = request.params.id;
    const alteMax = JSON.parse(k.max_punkte_pro_aufgabe);
    const neueMax = Array.from({ length: gesamtAufgaben }, (_, i) => alteMax[i] ?? 1);
    // Wechselt ein Teil seine Art, bekommen seine Aufgaben passende Höchstpunkte (Hörverstehen: 15 Verrechnungspunkte).
    let start = 0;
    (teileObj?.teile ?? []).forEach((t, ti) => {
      (maxVorgaben[ti] ?? []).forEach((wert, j) => { if (start + j < neueMax.length) neueMax[start + j] = wert; });
      start += t.aufgaben;
    });
    getDb().prepare('UPDATE klausuren SET teile = ?, max_punkte_pro_aufgabe = ? WHERE id = ?')
      .run(teileObj ? JSON.stringify(teileObj) : null, JSON.stringify(neueMax), id);
    for (const e of getDb().prepare('SELECT id, punkte FROM klausur_ergebnisse WHERE klausur_id = ?').all(id)) {
      const arr = JSON.parse(e.punkte).slice(0, gesamtAufgaben);
      while (arr.length < gesamtAufgaben) arr.push(null);
      getDb().prepare('UPDATE klausur_ergebnisse SET punkte = ? WHERE id = ?').run(JSON.stringify(arr), e.id);
    }
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
  }

  fastify.post('/klausuren/:id/teile', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe, teile FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const zurueck = `/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}&tab=klausuren&open=klausur-panel-${request.params.id}`;
    const liste = (roh) => (Array.isArray(roh) ? roh : [roh]);

    // "Einteilig machen": Teile entfernen, die Aufgaben bleiben unverändert.
    if (request.body?.einteilig === '1') {
      getDb().prepare('UPDATE klausuren SET teile = NULL WHERE id = ?').run(request.params.id);
      syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
      request.flash?.('success', 'Klausur ist wieder einteilig.');
      return reply.redirect(zurueck);
    }

    const namen = liste(request.body?.teil_name);
    const aufgabenRoh = liste(request.body?.teil_aufgaben);
    const gewichtungen = liste(request.body?.teil_gewichtung);
    const arten = liste(request.body?.teil_art);
    const anteile = liste(request.body?.teil_anteil);
    const alteTeile = parseKlausurTeile(k.teile)?.teile ?? [];
    const maxVorgaben = {};
    const noteMax = hoechsteNote(getNotenschluesselCsv({ klasse_id: getDb().prepare('SELECT klasse_id FROM faecher WHERE id = ?').get(k.fach_id)?.klasse_id })) || 15;
    const bestimmendRoh = request.body?.bestimmend;
    const bestimmendZeile = bestimmendRoh === undefined || bestimmendRoh === '' ? null : parseInt(bestimmendRoh, 10);
    const teile = [];
    let bestimmend = null;
    const zeilen = Math.min(Math.max(namen.length, aufgabenRoh.length, gewichtungen.length), MAX_KLAUSUR_TEILE);
    for (let i = 0; i < zeilen; i++) {
      const leer = (v) => v === undefined || String(v).trim() === '';
      if (leer(namen[i]) && leer(aufgabenRoh[i]) && leer(gewichtungen[i])) continue; // komplett leere Zeile = kein Teil
      // Eine nicht (mehr) lesbare Aufgabenzahl zählt als 1, damit das Löschen einer Ziffer keinen Teil verschwinden lässt.
      const art = TEIL_ARTEN.includes(arten[i]) ? arten[i] : 'standard';
      // Hörverstehen = eine Aufgabe (Verrechnungspunkte), Inhalt & Sprache = zwei Aufgaben.
      const aufgaben = art === 'hoeren' ? 1 : art === 'inhalt_sprache' ? 2 : Math.max(1, parseInt(aufgabenRoh[i], 10) || 1);
      const gewichtung = Number(String(gewichtungen[i] ?? '').replace(',', '.'));
      const anteil = Number(String(anteile[i] ?? '').replace(',', '.'));
      if (bestimmendZeile === i) bestimmend = teile.length;
      if (art !== (alteTeile[i]?.art ?? 'standard')) {
        if (art === 'hoeren') maxVorgaben[teile.length] = [15];
        // Inhalt und Sprache werden direkt als Noten eingetragen: Höchstwert = beste Note des Notenschlüssels (BG 15, IHK 6)
        if (art === 'inhalt_sprache') maxVorgaben[teile.length] = [noteMax, noteMax];
      }
      teile.push({
        name: String(namen[i] ?? '').trim() || `Teil ${teile.length + 1}`,
        aufgaben: Math.min(aufgaben, 20),
        gewichtung: Number.isFinite(gewichtung) && gewichtung >= 0 ? gewichtung : 0,
        art,
        inhaltAnteil: Number.isFinite(anteil) && anteil >= 0 && anteil <= 100 ? anteil : 50,
      });
    }
    const gesamtAufgaben = teile.reduce((a, t) => a + t.aufgaben, 0);
    if (teile.length < 2 || gesamtAufgaben > 40 || teile.reduce((a, t) => a + t.gewichtung, 0) <= 0) {
      request.flash?.('error', 'Eine mehrteilige Klausur braucht mindestens zwei Teile mit je mindestens einer Aufgabe und einer Gewichtung über 0 %.');
      return reply.redirect(zurueck);
    }

    schreibeTeile(request, k, { teile, bestimmend }, gesamtAufgaben, maxVorgaben);
    request.flash?.('success', 'Teile der Klausur gespeichert.');
    return reply.redirect(zurueck);
  });

  // Anzahl der Teile ändern (1 = einteilig). Verteilt die Aufgaben bzw. ergänzt/
  // entfernt Teile, siehe passeTeileAnTeilzahl.
  fastify.post('/klausuren/:id/teile-anzahl', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe, teile FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const zurueck = `/teacher/fach/${k.fach_id}?hj=${encodeURIComponent(k.halbjahr)}&tab=klausuren&open=klausur-panel-${request.params.id}`;
    const anzahl = Math.max(1, Math.min(MAX_KLAUSUR_TEILE, parseInt(request.body?.anzahl_teile, 10) || 1));
    const aktuell = JSON.parse(k.max_punkte_pro_aufgabe).length;
    const neu = passeTeileAnTeilzahl(parseKlausurTeile(k.teile), aktuell, anzahl);
    const gesamt = neu ? neu.teile.reduce((a, t) => a + t.aufgaben, 0) : aktuell;
    if (gesamt > 40) {
      request.flash?.('error', 'Eine Klausur kann höchstens 40 Aufgaben haben.');
      return reply.redirect(zurueck);
    }
    schreibeTeile(request, k, neu, gesamt);
    return reply.redirect(zurueck);
  });

  fastify.post('/klausuren/:id/punkte', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const maxArr = JSON.parse(k.max_punkte_pro_aufgabe);
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    const idx = parseInt(request.body?.aufgabe_idx, 10);
    if (!Number.isFinite(schuelerId) || !Number.isFinite(idx) || idx < 0 || idx >= maxArr.length) {
      return reply.code(400).send({ ok: false, error: 'bad params' });
    }
    if (!nimmtTeil(k.fach_id, schuelerId)) return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    if (istSchuelerGesperrtInFach(k.fach_id, schuelerId, k.halbjahr)) {
      return reply.code(403).send({ ok: false, error: 'gesperrt' });
    }
    let wert = null;
    if (request.body?.wert !== '' && request.body?.wert !== null && request.body?.wert !== undefined) {
      wert = Number(request.body.wert);
      if (!Number.isFinite(wert) || wert < 0 || wert > maxArr[idx]) {
        return reply.code(400).send({ ok: false, error: 'Punktwert außerhalb des Bereichs' });
      }
    }
    const existing = getDb().prepare(
      'SELECT id, punkte FROM klausur_ergebnisse WHERE klausur_id = ? AND schueler_id = ?'
    ).get(request.params.id, schuelerId);
    let arr;
    if (existing) {
      arr = JSON.parse(existing.punkte);
      if (arr.length !== maxArr.length) {
        while (arr.length < maxArr.length) arr.push(null);
        arr = arr.slice(0, maxArr.length);
      }
      arr[idx] = wert;
      getDb().prepare('UPDATE klausur_ergebnisse SET punkte = ? WHERE id = ?')
        .run(JSON.stringify(arr), existing.id);
    } else {
      arr = new Array(maxArr.length).fill(null);
      arr[idx] = wert;
      getDb().prepare('INSERT INTO klausur_ergebnisse (klausur_id, schueler_id, punkte) VALUES (?, ?, ?)')
        .run(request.params.id, schuelerId, JSON.stringify(arr));
    }
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
    return reply.send({ ok: true });
  });

  // Extrapunkte je Person (optional): zählen zur Gesamtpunktzahl einer einteiligen Klausur, der Prozentwert darf über 100 liegen.
  fastify.post('/klausuren/:id/extrapunkte', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe, max_extrapunkte, teile FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    if (!Number.isFinite(schuelerId)) return reply.code(400).send({ ok: false, error: 'bad params' });
    if (parseKlausurTeile(k.teile)) {
      return reply.code(400).send({ ok: false, error: 'Extrapunkte gibt es nur bei einteiligen Klausuren.' });
    }
    if (!nimmtTeil(k.fach_id, schuelerId)) return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    if (istSchuelerGesperrtInFach(k.fach_id, schuelerId, k.halbjahr)) {
      return reply.code(403).send({ ok: false, error: 'gesperrt' });
    }
    const maxArr = JSON.parse(k.max_punkte_pro_aufgabe);
    const maxSumme = maxArr.reduce((a, b) => a + b, 0);
    // Obergrenze: die für die Klausur festgelegten Max. Extrapunkte; ohne Angabe so viele, wie die Klausur Punkte hat.
    const grenze = k.max_extrapunkte > 0 ? k.max_extrapunkte : Math.max(maxSumme, 1);
    const roh = String(request.body?.wert ?? '').trim().replace(',', '.');
    let wert = null;
    if (roh !== '') {
      wert = Number(roh);
      if (!Number.isFinite(wert) || wert < 0 || wert > grenze) {
        return reply.code(400).send({ ok: false, error: `Extrapunkte: 0 bis ${grenze}${k.max_extrapunkte > 0 ? ' (Max. Extrapunkte dieser Klausur)' : ''}.` });
      }
      if (wert === 0) wert = null;
    }
    const vorhanden = getDb().prepare('SELECT id FROM klausur_ergebnisse WHERE klausur_id = ? AND schueler_id = ?').get(request.params.id, schuelerId);
    if (vorhanden) {
      getDb().prepare('UPDATE klausur_ergebnisse SET extrapunkte = ? WHERE id = ?').run(wert, vorhanden.id);
    } else if (wert !== null) {
      getDb().prepare('INSERT INTO klausur_ergebnisse (klausur_id, schueler_id, punkte, extrapunkte) VALUES (?, ?, ?, ?)')
        .run(request.params.id, schuelerId, JSON.stringify(new Array(maxArr.length).fill(null)), wert);
    }
    syncFallsAutoAktiv(k.fach_id, k.halbjahr, request.user.id);
    return reply.send({ ok: true, wert });
  });

  // Notizen zur Klausur (ein Textfeld je Klausur, unter der Schülertabelle).
  fastify.post('/klausuren/:id/notiz', async (request, reply) => {
    const k = getDb().prepare('SELECT fach_id, halbjahr FROM klausuren WHERE id = ?').get(request.params.id);
    if (!k) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, k.fach_id, k.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const text = String(request.body?.text ?? '').replace(/\r\n/g, '\n');
    if (text.length > MAX_KLAUSUR_NOTIZ) {
      return reply.code(400).send({ ok: false, error: `Die Notiz ist zu lang (höchstens ${MAX_KLAUSUR_NOTIZ} Zeichen).` });
    }
    getDb().prepare('UPDATE klausuren SET notiz = ? WHERE id = ?').run(text, request.params.id);
    return reply.send({ ok: true });
  });

  // ---------- Unterrichtsleistungen ----------
  fastify.post('/fach/:id/uls/neu', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const name = String(request.body?.name || '').trim();
    const aufgaben = Math.max(1, parseInt(request.body?.aufgaben, 10) || 1);
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    if (!name) return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
    // Gewichtung ist beim Anlegen optional angebbar (Standard weiterhin 0,
    // also uncounted, wenn nichts eingetragen wird) -- keine automatische
    // Verteilung: eine Zusatzleistung zählt erst, wenn die Lehrkraft ihr
    // ausdrücklich einen Anteil am Unterrichtsleistungs-Topf gibt — der Rest
    // entfällt sonst automatisch auf die Datumstabelle (siehe
    // unterrichtsleistungNote() in grade-calc.js).
    const gewichtung = Math.min(100, Math.max(0, Number(request.body?.gewichtung) || 0));
    const info = getDb().prepare(`INSERT INTO unterrichtsleistungen (fach_id, halbjahr, name, datum, max_punkte_pro_aufgabe, gewichtung)
                     VALUES (?, ?, ?, ?, ?, ?)`)
      .run(request.params.id, halbjahr, name, datum, JSON.stringify(Array(aufgaben).fill(1)), gewichtung);
    syncFallsAutoAktiv(request.params.id, halbjahr, request.user.id);
    // Direkt auf die neu angelegte Zusatzleistung springen (siehe ?tab=/?open=
    // Handling in fach_detail.ejs) -- Punkte können dann sofort eingetragen
    // werden, statt erst wieder zum passenden Reiter klicken zu müssen.
    return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}&tab=uls&open=ul-panel-${info.lastInsertRowid}`);
  });

  fastify.post('/uls/:id/loeschen', async (request, reply) => {
    const u = getDb().prepare('SELECT fach_id, halbjahr FROM unterrichtsleistungen WHERE id = ?').get(request.params.id);
    if (!u) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, u.fach_id, u.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    getDb().prepare('DELETE FROM unterrichtsleistungen WHERE id = ?').run(request.params.id);
    syncFallsAutoAktiv(u.fach_id, u.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${u.fach_id}?hj=${encodeURIComponent(u.halbjahr)}`);
  });

  fastify.post('/uls/:id/gewichtung', async (request, reply) => {
    const u = getDb().prepare('SELECT fach_id, halbjahr FROM unterrichtsleistungen WHERE id = ?').get(request.params.id);
    if (!u) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, u.fach_id, u.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const gw = Number(request.body?.gewichtung) || 0;
    getDb().prepare('UPDATE unterrichtsleistungen SET gewichtung = ? WHERE id = ?').run(gw, request.params.id);
    syncFallsAutoAktiv(u.fach_id, u.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${u.fach_id}?hj=${encodeURIComponent(u.halbjahr)}`);
  });

  fastify.post('/uls/:id/datum', async (request, reply) => {
    const u = getDb().prepare('SELECT fach_id, halbjahr FROM unterrichtsleistungen WHERE id = ?').get(request.params.id);
    if (!u) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, u.fach_id, u.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    getDb().prepare('UPDATE unterrichtsleistungen SET datum = ? WHERE id = ?').run(datum, request.params.id);
    return reply.redirect(`/teacher/fach/${u.fach_id}?hj=${encodeURIComponent(u.halbjahr)}`);
  });

  fastify.post('/uls/:id/maxpunkte', async (request, reply) => {
    const u = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe FROM unterrichtsleistungen WHERE id = ?').get(request.params.id);
    if (!u) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, u.fach_id, u.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    const anzahl = Math.max(1, parseInt(request.body?.anzahl_aufgaben, 10) || JSON.parse(u.max_punkte_pro_aufgabe).length);
    const neueWerte = [];
    for (let i = 0; i < anzahl; i++) neueWerte.push(Number(request.body?.['mp_' + i]) || 1);
    getDb().prepare('UPDATE unterrichtsleistungen SET max_punkte_pro_aufgabe = ? WHERE id = ?')
      .run(JSON.stringify(neueWerte), request.params.id);
    const ergebnisse = getDb().prepare('SELECT id, punkte FROM ul_ergebnisse WHERE ul_id = ?').all(request.params.id);
    for (const e of ergebnisse) {
      const arr = JSON.parse(e.punkte);
      if (arr.length !== anzahl) {
        const extended = arr.slice(0, anzahl);
        while (extended.length < anzahl) extended.push(null);
        getDb().prepare('UPDATE ul_ergebnisse SET punkte = ? WHERE id = ?')
          .run(JSON.stringify(extended), e.id);
      }
    }
    syncFallsAutoAktiv(u.fach_id, u.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${u.fach_id}?hj=${encodeURIComponent(u.halbjahr)}`);
  });

  fastify.post('/uls/:id/punkte', async (request, reply) => {
    const u = getDb().prepare('SELECT fach_id, halbjahr, max_punkte_pro_aufgabe FROM unterrichtsleistungen WHERE id = ?').get(request.params.id);
    if (!u) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, u.fach_id, u.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const maxArr = JSON.parse(u.max_punkte_pro_aufgabe);
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    const idx = parseInt(request.body?.aufgabe_idx, 10);
    if (!Number.isFinite(schuelerId) || !Number.isFinite(idx) || idx < 0 || idx >= maxArr.length) {
      return reply.code(400).send({ ok: false, error: 'bad params' });
    }
    if (!nimmtTeil(u.fach_id, schuelerId)) return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    if (istSchuelerGesperrtInFach(u.fach_id, schuelerId, u.halbjahr)) {
      return reply.code(403).send({ ok: false, error: 'gesperrt' });
    }
    let wert = null;
    if (request.body?.wert !== '' && request.body?.wert !== null && request.body?.wert !== undefined) {
      wert = Number(request.body.wert);
      if (!Number.isFinite(wert) || wert < 0 || wert > maxArr[idx]) {
        return reply.code(400).send({ ok: false, error: 'Punktwert außerhalb des Bereichs' });
      }
    }
    const existing = getDb().prepare(
      'SELECT id, punkte FROM ul_ergebnisse WHERE ul_id = ? AND schueler_id = ?'
    ).get(request.params.id, schuelerId);
    let arr;
    if (existing) {
      arr = JSON.parse(existing.punkte);
      if (arr.length !== maxArr.length) {
        while (arr.length < maxArr.length) arr.push(null);
        arr = arr.slice(0, maxArr.length);
      }
      arr[idx] = wert;
      getDb().prepare('UPDATE ul_ergebnisse SET punkte = ? WHERE id = ?')
        .run(JSON.stringify(arr), existing.id);
    } else {
      arr = new Array(maxArr.length).fill(null);
      arr[idx] = wert;
      getDb().prepare('INSERT INTO ul_ergebnisse (ul_id, schueler_id, punkte) VALUES (?, ?, ?)')
        .run(request.params.id, schuelerId, JSON.stringify(arr));
    }
    syncFallsAutoAktiv(u.fach_id, u.halbjahr, request.user.id);
    return reply.send({ ok: true });
  });

  // ---------- Datumstabelle (Unterrichtsleistung ohne Einzelgewichtung) ----------
  fastify.post('/fach/:id/unterricht/termine/neu', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const datum = String(request.body?.datum || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
      request.flash?.('error', 'Ungültiges Datum.');
      return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
    }
    getDb().prepare('INSERT INTO unterricht_termine (fach_id, halbjahr, datum) VALUES (?, ?, ?)')
      .run(request.params.id, halbjahr, datum);
    return reply.redirect(`/teacher/fach/${request.params.id}?hj=${halbjahr}`);
  });

  fastify.post('/unterricht/termine/:id/loeschen', async (request, reply) => {
    const t = getDb().prepare('SELECT fach_id, halbjahr FROM unterricht_termine WHERE id = ?').get(request.params.id);
    if (!t) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, t.fach_id, t.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    getDb().prepare('DELETE FROM unterricht_termine WHERE id = ?').run(request.params.id);
    syncFallsAutoAktiv(t.fach_id, t.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${t.fach_id}?hj=${encodeURIComponent(t.halbjahr)}`);
  });

  // Kurze Notiz zum Unterrichtsinhalt eines Termins der Datumstabelle (leer = Notiz entfernen).
  fastify.post('/unterricht/termine/:id/inhalt', async (request, reply) => {
    const t = getDb().prepare('SELECT fach_id, halbjahr FROM unterricht_termine WHERE id = ?').get(request.params.id);
    if (!t) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, t.fach_id, t.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const text = String(request.body?.text ?? '').replace(/\s+/g, ' ').trim();
    if (text.length > MAX_TERMIN_INHALT) {
      return reply.code(400).send({ ok: false, error: `Der Unterrichtsinhalt ist zu lang (höchstens ${MAX_TERMIN_INHALT} Zeichen).` });
    }
    getDb().prepare('UPDATE unterricht_termine SET inhalt = ? WHERE id = ?').run(text, request.params.id);
    return reply.send({ ok: true, text });
  });

  fastify.post('/unterricht/termine/:id/note', async (request, reply) => {
    const t = getDb().prepare('SELECT fach_id, halbjahr FROM unterricht_termine WHERE id = ?').get(request.params.id);
    if (!t) return reply.code(404).send({ ok: false, error: 'not found' });
    if (!userHatFachZgriff(request.user, t.fach_id, t.halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden' });
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    if (!Number.isFinite(schuelerId)) return reply.code(400).send({ ok: false, error: 'bad params' });
    if (!nimmtTeil(t.fach_id, schuelerId)) return reply.code(404).send({ ok: false, error: 'Die Person nimmt nicht an diesem Fach teil.' });
    if (istSchuelerGesperrtInFach(t.fach_id, schuelerId, t.halbjahr)) {
      return reply.code(403).send({ ok: false, error: 'gesperrt' });
    }
    const fach = ladeFachMitUmfeld(t.fach_id);
    const [min, max] = fach.notenschluessel === 'BG' ? [0, 15] : [1, 6];
    // Eingabe: leer = nichts eingetragen, Zahl im Notenbereich = Note, "e" = entschuldigt, "ne" = nicht
    // entschuldigt, alles andere ("n.a.", Text, Zahl außerhalb des Bereichs) = n.a. (nicht anwesend).
    const roh = String(request.body?.wert ?? '').trim();
    let wert = null;
    let status = '';
    if (roh !== '') {
      const zahl = /^[+-]?\d+([.,]\d+)?$/.test(roh) ? Number(roh.replace(',', '.')) : NaN;
      if (Number.isFinite(zahl) && zahl >= min && zahl <= max) wert = zahl;
      else if (/^e\.?$/i.test(roh)) status = 'e';
      else if (/^n\.?e\.?$/i.test(roh)) status = 'ne';
      else status = 'na';
    }
    getDb().prepare(`
      INSERT INTO unterricht_noten (termin_id, schueler_id, wert, nicht_anwesend, status) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(termin_id, schueler_id) DO UPDATE SET wert = excluded.wert, nicht_anwesend = excluded.nicht_anwesend, status = excluded.status
    `).run(request.params.id, schuelerId, wert, status === 'na' ? 1 : 0, status);
    syncFallsAutoAktiv(t.fach_id, t.halbjahr, request.user.id);
    return reply.send({ ok: true, wert, na: status === 'na', status });
  });

  // ---------- Abschnitte der Datumstabelle (optional) ----------
  // Ein Abschnitt beginnt an einem Datum und gilt bis zum nächsten Abschnitt. Er hat eine übergeordnete
  // Notiz, eine Zwischennote (Schnitt seiner Termine) und eine relative Gewichtung.
  fastify.post('/fach/:id/unterricht/abschnitte/neu', async (request, reply) => {
    if (!userHatFachZgriff(request.user, request.params.id)) return reply.code(403).send({ error: 'forbidden' });
    const halbjahr = halbjahrFuerFachId(request.params.id, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, request.params.id, halbjahr)) return reply.code(403).send({ ok: false, error: 'forbidden', message: KEIN_HALBJAHR });
    const ziel = `/teacher/fach/${request.params.id}?hj=${encodeURIComponent(halbjahr)}`;
    const datum = alsGueltigesDatumOderNull(request.body?.datum);
    if (!datum) { request.flash?.('error', 'Ungültiges Datum.'); return reply.redirect(ziel); }
    const titel = String(request.body?.titel || '').replace(/\s+/g, ' ').trim().slice(0, MAX_ABSCHNITT_TITEL);
    getDb().prepare('INSERT INTO unterricht_abschnitte (fach_id, halbjahr, ab_datum, titel) VALUES (?, ?, ?, ?)')
      .run(request.params.id, halbjahr, datum, titel);
    syncFallsAutoAktiv(request.params.id, halbjahr, request.user.id);
    return reply.redirect(ziel);
  });

  const ladeAbschnittMitZugriff = (request, reply) => {
    const a = getDb().prepare('SELECT * FROM unterricht_abschnitte WHERE id = ?').get(request.params.id);
    if (!a) { reply.code(404).send({ ok: false, error: 'not found' }); return null; }
    if (!userHatFachZgriff(request.user, a.fach_id, a.halbjahr)) { reply.code(403).send({ ok: false, error: 'forbidden' }); return null; }
    return a;
  };

  // Titel, Notiz, Gewichtung und/oder Beginn eines Abschnitts ändern (nur die übergebenen Felder).
  fastify.post('/unterricht/abschnitte/:id', async (request, reply) => {
    const a = ladeAbschnittMitZugriff(request, reply);
    if (!a) return;
    const b = request.body || {};
    const neu = { titel: a.titel, notiz: a.notiz, gewichtung: a.gewichtung, ab_datum: a.ab_datum };
    if (b.titel !== undefined) neu.titel = String(b.titel).replace(/\s+/g, ' ').trim().slice(0, MAX_ABSCHNITT_TITEL);
    if (b.notiz !== undefined) {
      neu.notiz = String(b.notiz).trim();
      if (neu.notiz.length > MAX_ABSCHNITT_NOTIZ) return reply.code(400).send({ ok: false, error: `Die Notiz ist zu lang (höchstens ${MAX_ABSCHNITT_NOTIZ} Zeichen).` });
    }
    if (b.gewichtung !== undefined) {
      const g = Number(String(b.gewichtung).replace(',', '.'));
      if (!Number.isFinite(g) || g < 0 || g > 1000) return reply.code(400).send({ ok: false, error: 'Die Gewichtung muss eine Zahl von 0 bis 1000 sein.' });
      neu.gewichtung = Math.round(g * 100) / 100;
    }
    if (b.ab_datum !== undefined) {
      const d = alsGueltigesDatumOderNull(b.ab_datum);
      if (!d) return reply.code(400).send({ ok: false, error: 'Ungültiges Datum.' });
      neu.ab_datum = d;
    }
    getDb().prepare('UPDATE unterricht_abschnitte SET titel = ?, notiz = ?, gewichtung = ?, ab_datum = ? WHERE id = ?')
      .run(neu.titel, neu.notiz, neu.gewichtung, neu.ab_datum, a.id);
    syncFallsAutoAktiv(a.fach_id, a.halbjahr, request.user.id);
    return reply.send({ ok: true, ...neu });
  });

  fastify.post('/unterricht/abschnitte/:id/loeschen', async (request, reply) => {
    const a = getDb().prepare('SELECT * FROM unterricht_abschnitte WHERE id = ?').get(request.params.id);
    if (!a) return zurueckZurFachseite(request, reply);
    if (!userHatFachZgriff(request.user, a.fach_id, a.halbjahr)) return reply.code(403).send({ error: 'forbidden' });
    getDb().prepare('DELETE FROM unterricht_abschnitte WHERE id = ?').run(a.id);
    syncFallsAutoAktiv(a.fach_id, a.halbjahr, request.user.id);
    return reply.redirect(`/teacher/fach/${a.fach_id}?hj=${encodeURIComponent(a.halbjahr)}`);
  });

  // ---------- Notensperre: Entsperrung anfragen (Fachlehrkraft) ----------
  fastify.post('/fach/:id/sperre/:schuelerId/anfragen', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const halbjahr = halbjahrFuerFach(fach, request.body?.halbjahr);
    if (!userHatFachZgriff(request.user, fach.id, halbjahr)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: KEIN_HALBJAHR });
    const grund = String(request.body?.grund || '').trim();
    const gefunden = aufhebungAnfragen(fach.klasse_id, request.params.schuelerId, halbjahr, request.user.id, grund);
    request.flash?.(gefunden ? 'success' : 'error',
      gefunden ? 'Entsperrung angefragt — die Klassenleitung wurde informiert.' : 'Keine Sperre gefunden.');
    return reply.redirect(`/teacher/fach/${fach.id}?hj=${encodeURIComponent(halbjahr)}`);
  });

  // ---------- Selbstbedienung: Klassen anlegen/verwalten ohne Admin-Zuweisung ----------
  // Jede angemeldete Lehrkraft kann eigene Klassen anlegen (Ersteller/in
  // behält automatisch Zugriff, siehe userHatKlassenZugriff). Eine spätere
  // Zuweisung weiterer Lehrkräfte über Admin → Zuweisungen bleibt optional.

  fastify.get('/klassen', async (request, reply) => {
    const db = getDb();
    const schuljahre = sortiereSchuljahreAbsteigend(db.prepare('SELECT * FROM schuljahre').all());
    const schuljahreReiter = sortiereSchuljahreFuerReiter(schuljahre);
    const klassen = ladeMeineKlassen(request.user.id);
    const klassenNachSchuljahr = new Map();
    for (const sj of schuljahreReiter) klassenNachSchuljahr.set(sj.id, []);
    // Sammelklassen "Ohne Klasse" mit Personen sind für alle Lehrkräfte sichtbar.
    const sichtbareKlassen = [...klassen];
    const ablagen = db.prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung FROM klassen k
      JOIN schuljahre s ON s.id = k.schuljahr_id
      WHERE k.ist_ablage = 1 AND EXISTS (SELECT 1 FROM schueler sc WHERE sc.klasse_id = k.id)
    `).all();
    for (const a of ablagen) if (!sichtbareKlassen.some((k) => k.id === a.id)) sichtbareKlassen.push(a);
    // Eine Klasse läuft über mehrere Schuljahre (siehe src/klassen-jahre.js) und
    // erscheint im Reiter jedes Schuljahres ihrer Laufzeit.
    const schuljahrStart = new Map(schuljahreReiter.map((sj) => [sj.id, parseSchuljahr(sj.bezeichnung)?.startJahr]));
    for (const k of sichtbareKlassen) {
      const laufzeit = klassenLaufzeit(k.id);
      for (const sj of schuljahreReiter) {
        const start = schuljahrStart.get(sj.id);
        if (sj.id === k.schuljahr_id || (start !== undefined && klasseLaeuftImSchuljahr(laufzeit, start))) {
          klassenNachSchuljahr.get(sj.id)?.push(k);
        }
      }
    }

    // Kurse (siehe ladeMeineKurse) bekommen in "Klassen-Verwaltung" eine eigene
    // Rubrik neben den echten Klassen -- gleiches Gruppieren nach Schuljahr,
    // aber getrennte Map, damit die View beides unterscheidbar rendern kann.
    const kurse = ladeMeineKurse(request.user.id)
      .map((k) => ({ ...k, darfLoeschen: userDarfFachLoeschen(request.user, k) }));
    const kurseNachSchuljahr = new Map();
    for (const sj of schuljahreReiter) kurseNachSchuljahr.set(sj.id, []);
    for (const k of kurse) kurseNachSchuljahr.get(k.schuljahr_id)?.push(k);

    // Bereits vorhandene Klassen (aller Lehrkräfte), denen man noch nicht angehört -- "Vorhandene Klasse wählen"
    // übernimmt Schuljahr, Notenschlüssel, Einschulungsjahr und Laufzeit dieser Klasse unverändert und führt
    // in den Beitritt (siehe klassen-verknuepfung.js). Kurs-Hüllen sind keine echten Klassen.
    const vorhandeneKlassen = db.prepare(`
      SELECT k.id, k.name, k.notenschluessel, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id
      WHERE k.ist_kurs_huelle = 0 AND k.ist_ablage = 0 ORDER BY s.bezeichnung DESC, k.name
    `).all().filter((k) => !userHatKlassenZugriff(request.user, k.id));

    return reply.viewEjs('teacher/klassen_liste.ejs', {
      user: request.user, schuljahre, schuljahreReiter, klassenNachSchuljahr, klassen: sichtbareKlassen, papierkorbAnzahl: anzahlImPapierkorb(request.user.id),
      kurseNachSchuljahr, bildungsgaenge: BILDUNGSGAENGE, spaVorlagen: ladeSpaVorlagen(request.user.id), jahresOptionen: jahresOptionen(),
      kannSelbstKlasseAnlegen: userDarfSelbstKlasseAnlegen(request.user), vorhandeneKlassen,
    });
  });

  fastify.post('/klassen/neu', async (request, reply) => {
    if (!userDarfSelbstKlasseAnlegen(request.user)) {
      request.flash?.('error', 'Nur Lehrkräfte mit LDAP-Zugang können eigene Klassen anlegen. Bitte eine Klassenleitung oder den Admin bitten, dich einem Fach zuzuweisen.');
      return reply.redirect('/teacher/klassen');
    }
    // "Vorhandene Klasse wählen": nichts wird neu angelegt oder eingestellt -- Schuljahr, Notenschlüssel,
    // Einschulungsjahr und Laufzeit gehören der bestehenden Klasse, man tritt ihr bei.
    if (request.body?.vorhandene_klasse_id !== undefined) {
      const vorhanden = getDb().prepare('SELECT id FROM klassen WHERE id = ? AND ist_kurs_huelle = 0 AND ist_ablage = 0')
        .get(parseInt(request.body.vorhandene_klasse_id, 10));
      if (!vorhanden) {
        request.flash?.('error', 'Bitte eine vorhandene Klasse auswählen.');
        return reply.redirect('/teacher/klassen');
      }
      return reply.redirect(userHatKlassenZugriff(request.user, vorhanden.id)
        ? `/teacher/klassen/${vorhanden.id}`
        : `/teacher/klassen/${vorhanden.id}/verknuepfen`);
    }
    const schuljahrId = parseInt(request.body?.schuljahr_id, 10);
    const name = String(request.body?.name || '').trim();
    let ns = String(request.body?.notenschluessel || 'IHK');
    if (!['IHK', 'BG', 'SPA'].includes(ns)) ns = 'IHK';
    // SPA-Klassen (Sozialpädagogische Assistenz) brauchen zusätzlich den
    // Bildungsgang -- der bestimmt, welche festen Fächer/Komponenten/
    // Gewichte gelten (siehe src/spa-schema.js) und wird beim Anlegen
    // einmalig festgelegt (nicht nachträglich änderbar, da er die gesamte
    // Fächerstruktur bestimmt).
    let spaBildungsgang = null;
    if (ns === 'SPA') {
      spaBildungsgang = String(request.body?.spa_bildungsgang || '');
      if (!BILDUNGSGAENGE.some((b) => b.schluessel === spaBildungsgang)) {
        request.flash?.('error', 'Bitte einen Bildungsgang für die SPA-Klasse auswählen.');
        return reply.redirect('/teacher/klassen');
      }
    }
    // Erlaubt anderen Lehrkräften später einen sofortigen Beitritt bei
    // Namenskollision, ohne Zustimmung einzuholen (siehe klassen-verknuepfung.js).
    // SPA: Fächervorgabe laden -- 'standard' (Vorgabe des Bildungsgangs, Vorbelegung), eine eigene Vorlage oder 'keine'.
    const spaQuelle = ns === 'SPA' ? String(request.body?.spa_vorlage || 'standard') : 'keine';
    if (ns === 'SPA' && !['standard', 'keine'].includes(spaQuelle) && !ladeSpaVorlage(parseInt(spaQuelle, 10), request.user.id)) {
      request.flash?.('error', 'Die gewählte SPA-Vorlage gibt es nicht.');
      return reply.redirect('/teacher/klassen');
    }
    const offenFuerBeitritt = request.body?.offen_fuer_beitritt === '1' ? 1 : 0;
    if (!schuljahrId || !name) {
      request.flash?.('error', 'Schuljahr und Name sind erforderlich.');
      return reply.redirect('/teacher/klassen');
    }
    // Gibt es diese Klasse schon (läuft sie im gewählten Schuljahr)? Dann nicht doppelt anlegen, sondern beitreten.
    const laufende = findeLaufendeKlasse(name, schuljahrId);
    if (laufende) {
      request.flash?.('error', `Die Klasse „${name}" gibt es schon (${laufende.notenschluessel}) -- sie wurde nicht doppelt angelegt.`);
      return reply.redirect(userHatKlassenZugriff(request.user, laufende.id)
        ? `/teacher/klassen/${laufende.id}`
        : `/teacher/klassen/${laufende.id}/verknuepfen`);
    }
    const angelegt = legeKlasseAn({
      userId: request.user.id, schuljahrId, name, notenschluessel: ns, spaBildungsgang, spaVorlage: spaQuelle, offenFuerBeitritt: offenFuerBeitritt === 1,
      einschulungJahr: request.body?.einschulung_jahr, anzahlJahre: request.body?.anzahl_jahre, abschlussJahr: request.body?.abschluss_jahr,
      spaLehrkraftEintragen: lehrkraftEintragenGewuenscht(request.body, 'spa_mich_eintragen'),
    });
    if (angelegt.ok) return reply.redirect(`/teacher/klassen/${angelegt.klasseId}`);
    // Name in diesem Schuljahr bereits vergeben → statt Fehlermeldung zum Beitritt weiterleiten, damit die Klasse nicht doppelt entsteht.
    if (angelegt.doppelt) return reply.redirect(`/teacher/klassen/${angelegt.doppelt}/verknuepfen`);
    request.flash?.('error', 'Klasse existiert in diesem Schuljahr bereits.');
    return reply.redirect('/teacher/klassen');
  });

  // ---------- Laufzeit der Klasse (Einschulungs-/Abschlussschuljahr) ----------
  // Bestimmt, über wie viele Schuljahre/Halbjahre die Klasse läuft (siehe
  // src/klassen-jahre.js). Leer = Standard (Einschulung: Schuljahr der Klasse,
  // Abschluss: SPA zwei, sonst drei Jahre). Nur Klassenleitung/Admin.
  fastify.post('/klassen/:id/laufzeit', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin dürfen die Laufzeit ändern.' });
    }
    const zurueck = `/teacher/klassen/${klasse.id}`;
    const heimat = parseSchuljahr(getDb().prepare('SELECT bezeichnung FROM schuljahre WHERE id = ?').get(klasse.schuljahr_id)?.bezeichnung)?.startJahr ?? null;
    const einschulung = parseJahrEingabe(request.body?.einschulung_jahr) ?? heimat;
    // Dauer in Jahren (z. B. 2 oder 3) hat Vorrang vor einem direkt gewählten Abschlussschuljahr; leer = Standard.
    const anzahlJahre = parseInt(request.body?.anzahl_jahre, 10);
    const abschluss = Number.isFinite(anzahlJahre) && anzahlJahre >= 1 && einschulung !== null
      ? einschulung + anzahlJahre - 1
      : parseJahrEingabe(request.body?.abschluss_jahr);
    const r = aendereLaufzeit(klasse, { einschulung, abschluss });
    if (!r.ok) {
      request.flash?.('error', r.fehler);
      return reply.redirect(zurueck);
    }
    request.flash?.('success', 'Laufzeit der Klasse gespeichert.');
    return reply.redirect(zurueck);
  });

  // ---------- Verrechnung der Halbjahresnoten je Fach (Prozent je Übergang) ----------
  // p_<n> = Prozent der Note aus Halbjahr n, die in Halbjahr n+1 einfließen
  // (0 = gar nicht). Gilt für das Fach (nicht für Unterfächer -- sie fließen
  // gewichtet ins Fach, das selbst verrechnet). SPA-Fächer: die Leistungspunkte
  // des Vorhalbjahres fließen ein (siehe src/spa-leistung.js), nur je Fach.
  // Mit "fuer_alle" für alle Nicht-SPA-Fächer der Klasse. Nur Klassenleitung/Admin.
  fastify.post('/faecher/:id/verrechnung', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, fach.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin dürfen die Verrechnung ändern.' });
    }
    // SPA-Fächer stellen die Verrechnung auf ihrer Fachseite (Noteneingabe) ein, alle anderen auf der Klassenseite.
    const zurueck = fach.spa_fach_key
      ? `/teacher/fach/${fach.id}?hj=${encodeURIComponent(halbjahrFuerFach(fach, request.body?.halbjahr))}`
      : `/teacher/klassen/${fach.klasse_id}#verrechnung`;
    if (fach.parent_fach_id) {
      request.flash?.('error', 'Für Unterfächer gibt es keine eigene Verrechnung -- sie gilt für das Fach.');
      return reply.redirect(zurueck);
    }
    const eingabe = parseVerrechnungEingabe(request.body, klassenLaufzeit(fach.klasse_id));
    if (eingabe.fehler) {
      request.flash?.('error', eingabe.fehler);
      return reply.redirect(zurueck);
    }
    const werte = eingabe.werte;
    // Immer als eigene Einstellung speichern ("{}" = bewusst keine Verrechnung), damit die Klassen-Vorgabe nicht durchschlägt.
    const json = JSON.stringify(werte);
    if (request.body?.fuer_alle === '1') {
      getDb().prepare('UPDATE faecher SET verrechnung = ? WHERE klasse_id = ? AND parent_fach_id IS NULL AND spa_fach_key IS NULL').run(json, fach.klasse_id);
    } else {
      getDb().prepare('UPDATE faecher SET verrechnung = ? WHERE id = ?').run(json, fach.id);
    }
    // Die Sync-Stände sind damit veraltet -- Fachlehrkräfte mit Auto-Sync aktualisieren sich bei der nächsten Eingabe.
    request.flash?.('success', request.body?.fuer_alle === '1' ? 'Verrechnung für alle Fächer gespeichert.' : `Verrechnung für „${fach.name}" gespeichert.`);
    return reply.redirect(zurueck);
  });

  // ---------- Beitritt zu einer bereits bestehenden Klasse (Namenskollision) ----------
  fastify.get('/klassen/:id/verknuepfen', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (userHatKlassenZugriff(request.user, klasse.id)) return reply.redirect(`/teacher/klassen/${klasse.id}`);
    if (!userDarfSelbstKlasseAnlegen(request.user)) {
      return reply.code(403).viewEjs('error.ejs', {
        code: 403, message: 'Nur Lehrkräfte mit LDAP-Zugang können sich selbst einer Klasse zuordnen. Bitte eine Klassenleitung oder den Admin bitten, dich einem Fach zuzuweisen.',
      });
    }
    const verbundene = ermittleVerbundenePersonen(klasse.id);
    verbundene.delete(request.user.id);
    const kannBeitreten = verbundene.size === 0 || Boolean(klasse.offen_fuer_beitritt);
    // Fächer ohne Lehrkraft: lassen sich direkt übernehmen (statt einen Fachnamen einzutippen)
    const laufzeit = klassenLaufzeit(klasse.id);
    const freieFaecher = kannBeitreten
      ? sortiereFaecher(getDb().prepare('SELECT * FROM faecher WHERE klasse_id = ? AND ist_kurs = 0').all(klasse.id), laufzeit)
        .filter((f) => freieHalbjahre(f, laufzeit).length)
      : [];
    // Fächer, in denen schon Lehrkräfte eingetragen sind: dort lässt sich Mitarbeit anfragen (Bestätigung durch eine Lehrkraft des Fachs
    // oder die Klassenleitung) -- auch wenn die Klasse nicht für automatischen Beitritt freigegeben ist.
    const anfrageFaecher = sortiereFaecher(getDb().prepare('SELECT * FROM faecher WHERE klasse_id = ? AND ist_kurs = 0 AND parent_fach_id IS NULL').all(klasse.id), laufzeit)
      .map((f) => ({ ...f, lehrkraefte: lehrkraefteDesFachs(f), anfrage: kannAnfragen(f, request.user.id) }))
      .filter((f) => f.anfrage.ok || f.anfrage.offen);
    return reply.viewEjs('teacher/klasse_verknuepfen.ejs', { user: request.user, klasse, kannBeitreten, freieFaecher, anfrageFaecher });
  });

  fastify.post('/klassen/:id/verknuepfen', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userDarfSelbstKlasseAnlegen(request.user)) {
      return reply.code(403).viewEjs('error.ejs', {
        code: 403, message: 'Nur Lehrkräfte mit LDAP-Zugang können sich selbst einer Klasse zuordnen. Bitte eine Klassenleitung oder den Admin bitten, dich einem Fach zuzuweisen.',
      });
    }
    const fach = String(request.body?.fach || '').trim();
    if (!fach) {
      request.flash?.('error', 'Bitte ein Fach angeben.');
      return reply.redirect(`/teacher/klassen/${klasse.id}/verknuepfen`);
    }
    const ergebnis = starteVerknuepfung({
      klasseId: klasse.id, angefragtVonId: request.user.id, vorgeschlagenesFach: fach,
    });
    if (ergebnis.direkterBeitritt) {
      request.flash?.('success', ergebnis.uebernommen
        ? `Zugriff erhalten — du bist jetzt für „${fach}" eingetragen (bisher ohne Lehrkraft). Du kannst dich auf der Klassenseite wieder austragen.`
        : `Zugriff erhalten — dein Fach „${fach}".`);
      return reply.redirect(`/teacher/klassen/${klasse.id}`);
    }
    if (ergebnis.fachExistiert) {
      request.flash?.('error', `Das Fach „${fach}" gibt es in dieser Klasse schon und hat bereits eine Lehrkraft. Bitte die Klassenleitung oder den Admin, dich zuzuordnen — oder einen anderen Fachnamen wählen.`);
      // Wer schon (über ein anderes Fach) dabei ist, landet auf der Klassenseite
      // -- die Beitrittsseite würde ohnehin dorthin weiterleiten.
      return reply.redirect(userHatKlassenZugriff(request.user, klasse.id)
        ? `/teacher/klassen/${klasse.id}` : `/teacher/klassen/${klasse.id}/verknuepfen`);
    }
    request.flash?.('error', 'Diese Klasse ist nicht für automatischen Beitritt freigegeben. Bitte die Klassenleitung oder den Admin um Zuweisung bitten.');
    return reply.redirect('/teacher/klassen');
  });

  // ---------- Freigabe für automatischen Beitritt nachträglich umschalten ----------
  fastify.post('/klassen/:id/offen-fuer-beitritt', async (request, reply) => {
    if (!userIstKlassenlehrer(request.user, request.params.id)) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    const offen = request.body?.offen === '1' ? 1 : 0;
    getDb().prepare('UPDATE klassen SET offen_fuer_beitritt = ? WHERE id = ?').run(offen, request.params.id);
    return reply.redirect(`/teacher/klassen/${request.params.id}`);
  });

  // ---------- Halbjahresübersicht (Klassenleitung/Admin) ----------
  // Zeigt NUR den zuletzt synchronisierten Stand (fach_sync_stand), nie
  // Live-Werte — das ist genau der Punkt des Sync-Mechanismus.
  fastify.get('/klassen/:id/uebersicht', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin haben Zugriff auf die Übersicht.' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.query?.hj);
    const { faecher, zeilen, syncMeta, sperren } = ladeHalbjahresuebersicht(klasse, halbjahr);

    return reply.viewEjs('teacher/klasse_uebersicht.ejs', {
      user: request.user, klasse, halbjahr, HALBJAHRE: halbjahreFuerKlasse(klasse.id), HALBJAHR_SCHULJAHR: halbjahrSchuljahrMap(klasse.id), faecher, zeilen, syncMeta, sperren,
    });
  });

  // CSV der Halbjahresübersicht (gleiche Berechtigung und gleicher Inhalt wie die Bildschirmansicht: synchronisierter Stand).
  fastify.get('/klassen/:id/uebersicht.csv', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin haben Zugriff auf die Übersicht.' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.query?.hj);
    const dateiname = `Halbjahresuebersicht_${klasse.schuljahr_bezeichnung}_${klasse.name}_${halbjahr}.csv`.replace(/[^\w.-]/g, '_');
    return reply
      .header('Content-Type', 'text/csv; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="${dateiname}"`)
      .send(baueHalbjahresuebersichtCsv(klasse, halbjahr));
  });

  // ---------- Zeugnisübersicht für SPA-Klassen (Klassenleitung/Admin) ----------
  // Eigene, live berechnete Übersicht statt der obigen sync-basierten
  // Halbjahresübersicht -- SPA hat weder Klausuren/ULs noch einen
  // Sync-Mechanismus, dafür 4 statt 2 Halbjahre und (im 4. Hj.) das
  // Abschlusszeugnis mit Prüfungsblock (siehe spa-noten-service.js).
  fastify.get('/klassen/:id/zeugnis', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (klasse.notenschluessel !== 'SPA') {
      return reply.code(404).viewEjs('error.ejs', {
        code: 404, message: 'Die Zeugnisübersicht gibt es nur für SPA-Klassen -- für andere Notenschlüssel siehe die Halbjahresübersicht der Klassenleitung.',
      });
    }
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin haben Zugriff auf die Zeugnisübersicht.' });
    }
    let halbjahr = parseInt(request.query?.hj, 10);
    if (![1, 2, 3, 4].includes(halbjahr)) halbjahr = 1;
    const zeilen = zeugnisMitQuellen(getDb(), klasse, halbjahr);
    return reply.viewEjs('teacher/klasse_zeugnis_spa.ejs', {
      user: request.user, klasse, halbjahr, zeilen,
      // Beratungszettel zur mündlichen Prüfung: nur SPA und nur Klassenleitung
      // (siehe Route /klassen/:id/beratungszettel). Der Schalter steuert nur die
      // Sichtbarkeit des Knopfes -- die Route prüft beides selbst noch einmal.
      darfBeratungszettel: klasse.notenschluessel === 'SPA' && userIstKlassenlehrer(request.user, klasse.id),
    });
  });

  // ---------- Beratungszettel zur mündlichen Prüfung (nur SPA) ----------
  // Amtliches Formular je Prüfling, gefüllt aus denselben Werten wie das
  // Abschlusszeugnis (Zeugnispositionen = Vornote, Prüfungsblock =
  // schriftliche Prüfung), siehe src/beratungszettel.js. Bewusst eng gefasst:
  // nur SPA-Klassen und nur die Klassenleitung (bzw. der Admin) -- für andere
  // Notenschlüssel gibt es dieses Blatt nicht, dort antwortet die Route 404.
  fastify.get('/klassen/:id/beratungszettel', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (klasse.notenschluessel !== 'SPA') {
      return reply.code(404).viewEjs('error.ejs', {
        code: 404, message: 'Beratungszettel zur mündlichen Prüfung gibt es nur für SPA-Klassen.',
      });
    }
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', {
        code: 403, message: 'Nur die Klassenleitung oder der Admin darf die Beratungszettel erzeugen.',
      });
    }
    let puffer;
    try {
      puffer = await beratungszettelDocx(getDb(), klasse);
    } catch (fehler) {
      if (/keine Prüflinge/.test(fehler.message)) {
        return reply.code(404).viewEjs('error.ejs', {
          code: 404, message: 'Diese Klasse hat keine Schüler/innen -- es gibt nichts zu drucken.',
        });
      }
      request.log.error({ err: fehler, klasse: klasse.id }, 'beratungszettel: Erzeugung fehlgeschlagen');
      return reply.code(500).viewEjs('error.ejs', {
        code: 500, message: 'Der Beratungszettel konnte nicht erzeugt werden. Bitte die Klassenleitung informieren.',
      });
    }
    const dateiname = `Beratungszettel_${klasse.name}_${klasse.schuljahr_bezeichnung}.docx`.replace(/[^\w.-]+/g, '_');
    return reply
      .header('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
      .header('Content-Disposition', `attachment; filename="${dateiname}"`)
      .send(puffer);
  });

  // ---------- SPA-Abschlusszeugnis: Quellfächer je Person wählen ----------
  // Jede Zeugnisposition (Lernfeld/Fach) lässt sich pro Person aus beliebigen
  // ihrer Fächer zusammenstellen -- auch aus früheren Klassen (siehe
  // src/spa-zeugnis-quellen.js).
  function ladeSpaKlasseFuerQuellen(request, reply) {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse || klasse.notenschluessel !== 'SPA') {
      reply.code(404).viewEjs('error.ejs', { code: 404, message: 'SPA-Klasse nicht gefunden.' });
      return null;
    }
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin darf das Abschlusszeugnis zusammenstellen.' });
      return null;
    }
    return klasse;
  }

  fastify.get('/klassen/:id/zeugnis/:schuelerId/quellen', async (request, reply) => {
    const klasse = ladeSpaKlasseFuerQuellen(request, reply);
    if (!klasse) return reply;
    const daten = ladeQuellenSeite(getDb(), klasse, Number(request.params.schuelerId));
    if (!daten) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht in dieser Klasse.' });
    return reply.viewEjs('teacher/zeugnis_quellen.ejs', { user: request.user, klasse, ...daten });
  });

  fastify.post('/klassen/:id/zeugnis/:schuelerId/quellen', async (request, reply) => {
    const klasse = ladeSpaKlasseFuerQuellen(request, reply);
    if (!klasse) return reply;
    const schuelerId = Number(request.params.schuelerId);
    if (!ladeQuellenSeite(getDb(), klasse, schuelerId)) {
      return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht in dieser Klasse.' });
    }
    if (request.body?.zuruecksetzen === '1') {
      loescheQuellenAuswahl(getDb(), schuelerId);
      request.flash?.('success', 'Auswahl zurückgesetzt -- das Abschlusszeugnis nutzt wieder die Fächer der aktuellen Klasse.');
    } else {
      const roh = request.body?.quelle;
      speichereQuellenAuswahl(getDb(), klasse, schuelerId, Array.isArray(roh) ? roh : (roh ? [roh] : []));
      request.flash?.('success', 'Zusammenstellung des Abschlusszeugnisses gespeichert.');
    }
    return reply.redirect(`/teacher/klassen/${klasse.id}/zeugnis/${schuelerId}/quellen`);
  });

  // ---------- Abschluss-/Abgangsübersicht (Klassenleitung/Admin) ----------
  // Fasst die Fachabschlussnoten aller (abgeschlossenen) Fächer
  // zusammen — für Fächer, die nicht abgeschlossen wurden, gibt es keine
  // Abschlussnote (siehe src/fach-abschluss.js, bewusst optional).
  fastify.get('/klassen/:id/abschluss', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin haben Zugriff auf die Abschlussübersicht.' });
    }
    const { faecher, zeilen } = ladeAbschlussuebersicht(klasse.id);

    return reply.viewEjs('teacher/klasse_abschluss.ejs', { user: request.user, klasse, faecher, zeilen });
  });

  // ---------- Konferenzmodus (eine Schüler:in nach der anderen, klassenweit) ----------
  // Wie die Notenbesprechung (siehe oben), aber für die Klassenleitung: zeigt
  // alle Fächer im Sync-Stand (nie Live-Werte, siehe Kommentar oben) und
  // erlaubt, die Note je Fach als Konferenz-Entscheidung zu überschreiben
  // sowie klassenweite Notizen zu hinterlegen.
  fastify.get('/klassen/:id/konferenz/:schuelerId', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung oder der Admin haben Zugriff auf den Konferenzmodus.' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.query?.hj);
    const db = getDb();
    const schuelerListe = db.prepare('SELECT * FROM schueler WHERE klasse_id = ? ORDER BY nachname, vorname').all(klasse.id);
    const idx = schuelerListe.findIndex((s) => s.id === Number(request.params.schuelerId));
    if (idx === -1) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht in dieser Klasse.' });
    const schueler = schuelerListe[idx];
    // Nur Fächer, an denen DIESE Person tatsächlich teilnimmt (kann bei
    // klassenübergreifenden Kursen von "alle Fächer der Klasse" abweichen).
    const faecher = ladeFaecherFuerSchueler(schueler.id).filter((f) => fachGiltInHalbjahr(f, halbjahr));
    const standRows = faecher.length ? db.prepare(`
      SELECT * FROM fach_sync_stand
      WHERE halbjahr = ? AND schueler_id = ? AND fach_id IN (${faecher.map(() => '?').join(',')})
    `).all(halbjahr, schueler.id, ...faecher.map((f) => f.id)) : [];
    const standByFach = new Map(standRows.map((r) => [r.fach_id, r]));
    const fachZeilen = faecher.map((f) => {
      const s = standByFach.get(f.id) || null;
      const ueberschrieben = s?.konferenz_note !== null && s?.konferenz_note !== undefined;
      return {
        fach: f,
        note: s?.note ?? null,
        konferenzNote: s?.konferenz_note ?? null,
        aktuelleNote: ueberschrieben ? s.konferenz_note : (s?.note ?? null),
        ueberschrieben,
        syncedAt: s?.synced_at ?? null,
      };
    });
    const vorhandeneNoten = fachZeilen.map((z) => z.aktuelleNote).filter((n) => n !== null && n !== undefined);
    const schnitt = vorhandeneNoten.length
      ? Math.round((vorhandeneNoten.reduce((a, b) => a + b, 0) / vorhandeneNoten.length) * 100) / 100
      : null;

    const notizen = db.prepare(`
      SELECT n.*, u.display_name, u.username, f.name AS fach_name FROM notenbesprechung_notizen n
      LEFT JOIN users u ON u.id = n.created_by_id
      LEFT JOIN faecher f ON f.id = n.fach_id
      WHERE n.schueler_id = ? AND n.halbjahr = ?
      ORDER BY n.created_at DESC
    `).all(schueler.id, halbjahr);

    return reply.viewEjs('teacher/konferenzmodus.ejs', {
      user: request.user, klasse, halbjahr, HALBJAHRE: halbjahreFuerKlasse(klasse.id), HALBJAHR_SCHULJAHR: halbjahrSchuljahrMap(klasse.id), schueler, fachZeilen, schnitt, notizen,
      vorherige: idx > 0 ? schuelerListe[idx - 1] : null,
      naechste: idx < schuelerListe.length - 1 ? schuelerListe[idx + 1] : null,
      position: idx + 1, anzahl: schuelerListe.length,
      sperre: holeSperre(klasse.id, schueler.id, halbjahr),
    });
  });

  fastify.post('/klassen/:id/konferenz/:schuelerId/sperren', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || !userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    sperren(klasse.id, request.params.schuelerId, halbjahr, request.user.id);
    request.flash?.('success', 'Noten für dieses Halbjahr gesperrt.');
    return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
  });

  fastify.post('/klassen/:id/konferenz/:schuelerId/entsperren', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || !userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    entsperren(klasse.id, request.params.schuelerId, halbjahr);
    request.flash?.('success', 'Noten wieder entsperrt.');
    return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
  });

  fastify.post('/klassen/:id/konferenz/:schuelerId/note', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id, notenschluessel FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || !userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    const fachId = parseInt(request.body?.fach_id, 10);
    // Nicht mehr "Fach gehört zu meiner Klasse" (bei klassenübergreifenden
    // Kursen falsch), sondern "die Person ist mein eigener Schüler UND nimmt
    // an diesem Fach teil".
    const eigenerSchueler = getDb().prepare('SELECT id FROM schueler WHERE id = ? AND klasse_id = ?')
      .get(request.params.schuelerId, klasse.id);
    const fach = eigenerSchueler ? getDb().prepare(`
      SELECT f.id FROM faecher f JOIN fach_teilnehmer ft ON ft.fach_id = f.id
      WHERE f.id = ? AND ft.schueler_id = ?
    `).get(fachId, request.params.schuelerId) : null;
    if (!Number.isFinite(fachId) || !fach) return reply.code(404).send({ error: 'fach not found' });
    const wertRaw = String(request.body?.note ?? '').trim().replace(',', '.');
    const wert = wertRaw === '' ? null : Number(wertRaw);
    if (wert !== null) {
      if (!Number.isFinite(wert)) {
        request.flash?.('error', 'Ungültige Note.');
        return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
      }
      const [min, max] = klasse.notenschluessel === 'BG' ? [0, 15] : [1, 6];
      if (wert < min || wert > max) {
        request.flash?.('error', `Note außerhalb des Bereichs ${min}–${max}.`);
        return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
      }
    }
    getDb().prepare(`
      INSERT INTO fach_sync_stand (fach_id, halbjahr, schueler_id, konferenz_note, konferenz_note_von_id, konferenz_note_am)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(fach_id, halbjahr, schueler_id) DO UPDATE SET
        konferenz_note = excluded.konferenz_note,
        konferenz_note_von_id = excluded.konferenz_note_von_id,
        konferenz_note_am = excluded.konferenz_note_am
    `).run(fachId, halbjahr, request.params.schuelerId, wert, request.user.id);
    request.flash?.('success', wert === null ? 'Konferenznote zurückgesetzt.' : 'Konferenznote gespeichert.');
    return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
  });

  fastify.post('/klassen/:id/konferenz/:schuelerId/notiz', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || !userIstKlassenlehrer(request.user, klasse.id)) {
      return reply.code(403).send({ error: 'forbidden' });
    }
    const halbjahr = halbjahrFuerKlasseId(klasse.id, request.body?.halbjahr);
    const text = String(request.body?.text || '').trim();
    if (text) {
      getDb().prepare(`
        INSERT INTO notenbesprechung_notizen (schueler_id, fach_id, halbjahr, typ, text, created_by_id)
        VALUES (?, NULL, ?, 'konferenz', ?, ?)
      `).run(request.params.schuelerId, halbjahr, text, request.user.id);
    }
    return reply.redirect(`/teacher/klassen/${request.params.id}/konferenz/${request.params.schuelerId}?hj=${encodeURIComponent(halbjahr)}`);
  });

  fastify.get('/klassen/:id', async (request, reply) => {
    const klasse = getDb().prepare(`
      SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id
      WHERE k.id = ?
    `).get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    // Die Sammelklasse "Ohne Klasse" ist für ALLE Lehrkräfte einsehbar, damit
    // jede Lehrkraft die dort geretteten Personen in ihre Klassen übernehmen kann.
    if (!klasse.ist_ablage && !userHatKlassenZugriff(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const schueler = getDb().prepare(
      'SELECT * FROM schueler WHERE klasse_id = ? ORDER BY nachname, vorname'
    ).all(klasse.id);
    const laufzeit = klassenLaufzeit(klasse.id);
    // Fächer als Baum: Fächer der obersten Ebene mit ihren Unterfächern (siehe src/unterfaecher.js).
    // SPA: die Komponenten der Lernfelder erscheinen als vorgegebene Unterfächer (idempotent, auch für ältere Klassen).
    if (klasse.notenschluessel === 'SPA') seedeKomponentenUnterfaecher(getDb(), klasse.id);
    const alleFaecher = sortiereFaecher(getDb().prepare('SELECT * FROM faecher WHERE klasse_id = ?').all(klasse.id), laufzeit);
    const baum = alleFaecher.filter((f) => !f.parent_fach_id).map((f) => {
      const komponenten = f.spa_fach_key ? spaKomponentenHalbjahre(getDb(), f) : new Map();
      return {
        fach: { ...f, hjNummern: fachHalbjahrNummern(f, laufzeit) },
        freieHj: halbjahreOhneUnterfaecher(f, laufzeit),
        kinder: alleFaecher.filter((u) => u.parent_fach_id === f.id).map((u) => {
          const info = u.spa_komponente ? komponenten.get(u.spa_komponente) : null;
          // Komponenten-Unterfach: angezeigt werden die aktiven Halbjahre laut Komponenten-Einstellung.
          return { ...u, hjNummern: info ? info.aktiv : fachHalbjahrNummern(u, laufzeit), komponenteInfo: info ?? null };
        }),
      };
    });
    const zuweisungenProFach = Object.fromEntries(ladeZuweisungenDerKlasse(klasse.id, alleFaecher, laufzeit));
    // Halbjahre ohne Lehrkraft je Fach: dort kann sich jede Lehrkraft mit Klassenzugriff selbst eintragen.
    const freiProFach = Object.fromEntries(alleFaecher.map((f) => [f.id, freieHalbjahre(f, laufzeit)]));
    // „Mitarbeit anfragen“: Fächer mit Lehrkraft, in denen ich (noch) nicht für alle Halbjahre eingetragen bin; Klassenleitung ordnet direkt zu.
    const kannAnfragenFach = {};
    const offeneAnfrageFach = {};
    if (userDarfSelbstKlasseAnlegen(request.user) && !userIstKlassenlehrer(request.user, klasse.id)) {
      for (const f of alleFaecher) {
        const k = kannAnfragen(f, request.user.id);
        if (k.ok) kannAnfragenFach[f.id] = true;
        else if (k.offen) offeneAnfrageFach[f.id] = true;
      }
    }
    // Verrechnung je Fach (ohne Unterfächer und SPA-Fächer): wirksame Einstellung und ob sie eine eigene ist.
    const verrechnungProFach = Object.fromEntries(alleFaecher.filter((f) => !f.parent_fach_id && !f.spa_fach_key).map((f) => [
      f.id, { werte: ladeVerrechnungFuerFach(f), eigene: f.verrechnung !== null },
    ]));
    // Löschen/Abgang/Abgangszeugnis nur anzeigen, wenn die Aktion auch
    // durchgeht (dieselbe Regel wie in den Routen, siehe userDarfKlasseVerwalten).
    const darfVerwalten = userDarfKlasseVerwalten(request.user, klasse.id);
    const istKlassenlehrer = userIstKlassenlehrer(request.user, klasse.id);
    const kannExportieren = userDarfKlasseExportieren(request.user, klasse.id);
    const kannSelbstAlsKlassenlehrerEintragen = !istKlassenlehrer && !klasse.ist_ablage
      && userDarfSichAlsKlassenleitungEintragen(request.user, klasse.id);
    // Noch keine Klassenleitung, aber (noch) kein eigenes Fach: Hinweis statt Knopf.
    const klassenleitungErstMitFach = !istKlassenlehrer && !klasse.ist_ablage && !kannSelbstAlsKlassenlehrerEintragen
      && !klasseHatKlassenleitung(klasse.id) && !hatFachInKlasse(request.user, klasse.id);

    let zuweisbareLehrkraefte = [];
    if (istKlassenlehrer) {
      zuweisbareLehrkraefte = getDb().prepare(
        "SELECT id, username, display_name FROM users WHERE role != 'admin' AND active = 1 ORDER BY username"
      ).all();
    }

    return reply.viewEjs('teacher/klasse_detail.ejs', {
      laufzeit, vorbelegungHj: aktuelleHalbjahrNummern(laufzeit), baum, zuweisungenProFach, kannAnfragenFach, offeneAnfrageFach, verrechnungProFach, bulkVorbelegung: String(request.query?.bulk || '').slice(0, 2000), klassenleitungNamen: klasse.ist_ablage ? [] : ladeKlassenleitungNamen(klasse.id), freiProFach, vorlagen: klasse.ist_ablage ? [] : ladeVorlagen(request.user.id, klasse.notenschluessel), spaVorlagen: klasse.notenschluessel === 'SPA' ? ladeSpaVorlagen(request.user.id) : [], speicherbareFaecher: sortiereFaecher(speicherbareFaecher(klasse.id), laufzeit), teilnehmerVerwaltbar: userDarfTeilnehmerVerwalten(request.user, { id: 0, klasse_id: klasse.id, ist_kurs: 0 }), klassenVerrechnung: ladeVerrechnung(klasse.id),
      user: request.user, klasse, schueler, kannExportieren, darfVerwalten,
      istKlassenlehrer, kannSelbstAlsKlassenlehrerEintragen, klassenleitungErstMitFach, zuweisbareLehrkraefte,
      jahresOptionen: jahresOptionen(),
      darfVersetzen: darfVerwalten, darfUmbenennen: userHatKlassenZugriff(request.user, klasse.id),
      versetzZiele: darfVerwalten ? ladeVersetzZiele(klasse).filter((k) => k.ist_ablage || userDarfKlasseVerwalten(request.user, k.id)) : [],
      ablagePersonen: darfVerwalten && !klasse.ist_ablage ? ladeAblagePersonen() : [],
    });
  });

  // Als Klassenleitung eintragen: jede Lehrkraft mit Zugriff auf die Klasse, solange noch niemand eingetragen
  // ist (auch wer die Klasse nicht angelegt hat). Danach verwaltet diese Person die Klasse (siehe userDarfKlasseVerwalten).
  fastify.post('/klassen/:id/klassenlehrer/eintragen', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id, ist_ablage FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.redirect('/teacher/klassen');
    if (klasse.ist_ablage || !userHatKlassenZugriff(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung für diese Klasse.' });
    }
    const eintragen = getDb().transaction(() => {
      if (!userDarfSichAlsKlassenleitungEintragen(request.user, klasse.id)) return false;
      getDb().prepare('INSERT OR IGNORE INTO klassenleitung (klasse_id, user_id, selbst_eingetragen) VALUES (?, ?, 1)').run(klasse.id, request.user.id);
      return true;
    });
    if (eintragen()) request.flash?.('success', 'Du bist jetzt als Klassenleitung eingetragen und siehst alle Noten dieser Klasse.');
    else if (klasseHatKlassenleitung(klasse.id)) request.flash?.('error', 'Für diese Klasse ist schon eine Klassenleitung eingetragen. Weitere Personen trägt die Klassenleitung selbst ein.');
    else request.flash?.('error', 'Als Klassenleitung eintragen kann sich nur, wer in dieser Klasse ein eigenes Fach hat. Bitte zuerst ein Fach anlegen.');
    return reply.redirect(`/teacher/klassen/${klasse.id}`);
  });

  // ---------- Co-Klassenlehrkraft: eine bestehende Klassenleitung kann
  // weitere Personen als gleichberechtigte Klassenleitung eintragen (u. a.
  // damit diese auch Fehlzeiten pflegen können, siehe routes/klassenlehrer.js). ----------
  fastify.post('/klassen/:id/klassenleitung/hinzufuegen', async (request, reply) => {
    if (!userIstKlassenlehrer(request.user, request.params.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann weitere Klassenlehrkräfte eintragen.' });
    }
    const userId = parseInt(request.body?.user_id, 10);
    if (!userId) {
      request.flash?.('error', 'Bitte eine Lehrkraft auswählen.');
      return reply.redirect(`/teacher/klassen/${request.params.id}`);
    }
    getDb().prepare('INSERT OR IGNORE INTO klassenleitung (klasse_id, user_id) VALUES (?, ?)')
      .run(request.params.id, userId);
    request.flash?.('success', 'Als Co-Klassenlehrkraft eingetragen.');
    return reply.redirect(`/klassenlehrer/klasse/${request.params.id}?tab=klassenleitung`);
  });

  fastify.post('/klassenleitung/:id/entfernen', async (request, reply) => {
    const eintrag = getDb().prepare('SELECT klasse_id FROM klassenleitung WHERE id = ?').get(request.params.id);
    if (!eintrag) return reply.redirect('/teacher/klassen');
    if (!userIstKlassenlehrer(request.user, eintrag.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann hier Einträge entfernen.' });
    }
    getDb().prepare('DELETE FROM klassenleitung WHERE id = ?').run(request.params.id);
    request.flash?.('success', 'Klassenleitung entfernt.');
    return reply.redirect(`/klassenlehrer/klasse/${eintrag.klasse_id}?tab=klassenleitung`);
  });

  fastify.post('/klassen/:id/zuweisungen/neu', async (request, reply) => {
    if (!userIstKlassenlehrer(request.user, request.params.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann hier Lehrkräfte zuweisen.' });
    }
    const userId = parseInt(request.body?.user_id, 10);
    const fachId = parseInt(request.body?.fach_id, 10);
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(fachId);
    if (!userId || !fach || fach.klasse_id !== Number(request.params.id)) {
      request.flash?.('error', 'Ungültige Auswahl.');
      return reply.redirect(klasseAnker(request.params.id));
    }
    const ziel = reiterZiel(request, fach.klasse_id, klasseAnker(request.params.id));
    // Halbjahre aus dem Formular; ohne Angabe gilt die Lehrkraft in allen (möglichen) Halbjahren des Fachs.
    const ergebnis = weiseLehrkraftZu(fach, userId, halbjahreAusFormular(request.body?.halbjahre, fach.klasse_id));
    if (!ergebnis.ok) request.flash?.('error', ergebnis.fehler);
    return reply.redirect(ziel);
  });

  fastify.post('/zuweisungen/:id/loeschen', async (request, reply) => {
    const z = getDb().prepare(`
      SELECT fz.id, f.klasse_id FROM fach_zuweisungen fz JOIN faecher f ON f.id = fz.fach_id WHERE fz.id = ?
    `).get(request.params.id);
    if (!z) return reply.redirect('/teacher/klassen');
    if (!userIstKlassenlehrer(request.user, z.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann hier Zuweisungen entfernen.' });
    }
    getDb().prepare('DELETE FROM fach_zuweisungen WHERE id = ?').run(request.params.id);
    return reply.redirect(reiterZiel(request, z.klasse_id, klasseAnker(z.klasse_id)));
  });

  // Selbstbedienung: Ist zu einem Fach (in einzelnen Halbjahren) noch keine Lehrkraft eingetragen, darf sich jede
  // Lehrkraft mit Zugriff auf die Klasse dafür eintragen -- auch wenn sie das Fach nicht angelegt hat -- und sich
  // später selbst wieder austragen. Alles andere (andere eintragen/entfernen, Halbjahre ändern) bleibt bei der Klassenleitung.
  const zurueckNach = (request, klasseId) => (request.body?.zurueck === 'noteneingabe' ? `/teacher#klasse-${klasseId}` : klasseAnker(klasseId));

  fastify.post('/faecher/:id/selbst-eintragen', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach || fach.ist_kurs) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userHatKlassenZugriff(request.user, fach.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung für diese Klasse.' });
    }
    const res = traegeMichEin(fach, request.user.id);
    if (res.ok) request.flash?.('success', `Du bist jetzt für „${fach.name}“ eingetragen (${res.halbjahre.length === klassenLaufzeit(fach.klasse_id).anzahlHalbjahre ? 'alle Halbjahre' : `${res.halbjahre.map((n) => `${n}.`).join(', ')} Halbjahr`}).`);
    else request.flash?.('error', res.fehler);
    if (res.ok && request.body?.zurueck === 'fach') return reply.redirect(`/teacher/fach/${fach.id}`);
    return reply.redirect(zurueckNach(request, fach.klasse_id));
  });

  // Anfrage, sich zu einem Fach zu setzen, in dem schon Lehrkräfte eingetragen sind (src/fach-anfragen.js): Nur Lehrkräfte mit LDAP-Zugang.
  // Entscheiden dürfen die eingetragenen Lehrkräfte oder die Klassenleitung; beide sehen die Anfrage auf der Startseite.
  fastify.post('/faecher/:id/anfrage', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach || fach.ist_kurs) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userDarfSelbstKlasseAnlegen(request.user)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur Lehrkräfte mit LDAP-Zugang können sich selbst zu einem Fach anfragen. Bitte die Klassenleitung oder den Admin bitten, dich zuzuordnen.' });
    }
    const res = stelleAnfrage(fach, request.user.id);
    if (res.ok) request.flash?.('success', `Anfrage für „${fach.name}“ gesendet. Die eingetragenen Lehrkräfte und die Klassenleitung sehen sie auf ihrer Startseite; du siehst die Antwort auf deiner.`);
    else request.flash?.(res.offen ? 'info' : 'error', res.fehler);
    return reply.redirect(userHatKlassenZugriff(request.user, fach.klasse_id) ? zurueckNach(request, fach.klasse_id) : `/teacher/klassen/${fach.klasse_id}/verknuepfen`);
  });

  const entscheideAnfrageRoute = (bestaetigen) => async (request, reply) => {
    const res = entscheideAnfrage(parseInt(request.params.id, 10), request.user, bestaetigen);
    if (res.verboten) return reply.code(403).viewEjs('error.ejs', { code: 403, message: res.fehler });
    if (res.ok) request.flash?.('success', bestaetigen ? `${res.von} ist jetzt für „${res.fach}“ eingetragen.` : `Anfrage von ${res.von} für „${res.fach}“ abgelehnt.`);
    else request.flash?.(res.erledigt ? 'info' : 'error', res.fehler);
    return reply.redirect('/start');
  };
  fastify.post('/fach-anfragen/:id/bestaetigen', entscheideAnfrageRoute(true));
  fastify.post('/fach-anfragen/:id/ablehnen', entscheideAnfrageRoute(false));
  // Eigene Anfrage zurückziehen bzw. die Antwort wegklicken
  fastify.post('/fach-anfragen/:id/schliessen', async (request, reply) => {
    schliesseEigeneAnfrage(parseInt(request.params.id, 10), request.user.id);
    return reply.redirect('/start');
  });

  fastify.post('/zuweisungen/:id/selbst-austragen', async (request, reply) => {
    const z = getDb().prepare(`
      SELECT fz.id, f.klasse_id, f.name FROM fach_zuweisungen fz JOIN faecher f ON f.id = fz.fach_id WHERE fz.id = ? AND fz.user_id = ?
    `).get(request.params.id, request.user.id);
    if (!z) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die eigene Eintragung kann hier aufgehoben werden.' });
    if (traegeMichAus(z.id, request.user.id)) request.flash?.('success', `Du bist nicht mehr für „${z.name}“ eingetragen -- das Fach ist wieder frei.`);
    else request.flash?.('error', 'Diese Zuordnung hat die Klassenleitung vergeben -- sie kann nur von ihr entfernt werden.');
    return reply.redirect(zurueckNach(request, z.klasse_id));
  });

  // "Klasse löschen": Der Admin löscht sofort und endgültig. Lehrkräfte blenden die Klasse nur für sich aus (Papierkorb); erst
  // wenn die letzte Lehrkraft sie gelöscht hat, läuft die 30-Tage-Frist bis zur endgültigen Löschung (src/papierkorb.js).
  const datumDe = (d) => d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  fastify.post('/klassen/:id/loeschen', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id, ist_ablage FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.redirect('/teacher/klassen');
    if (request.user.isAdmin) {
      const { gerettet } = loescheKlasseMitSchuelerUebernahme(klasse.id);
      if (gerettet > 0) {
        request.flash?.('success', `Klasse gelöscht. ${gerettet} Schüler/innen wurden in die Sammelklasse „Ohne Klasse“ übernommen -- `
          + 'von dort holst du sie über „Aus Ohne Klasse übernehmen“ in eine deiner Klassen.');
      }
      return reply.redirect('/teacher/klassen');
    }
    // Die Sammelklasse "Ohne Klasse" verwaltet nur der Admin; an fremden Klassen hat man nichts zu löschen.
    if (klasse.ist_ablage || !userHatKlassenZugriff(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Diese Klasse kannst du nicht löschen -- nur Lehrkräfte, die der Klasse angehören (die Sammelklasse „Ohne Klasse“ nur der Admin).' });
    }
    const ergebnis = loescheFuerMich(request.user.id, klasse.id);
    request.flash?.('success', ergebnis.letzte
      ? `Klasse in den Papierkorb gelegt. Alle Lehrkräfte der Klasse haben sie gelöscht -- sie wird am ${datumDe(ergebnis.ablauf)} endgültig gelöscht, bis dahin kannst du sie im Papierkorb wiederherstellen.`
      : 'Klasse für dich ausgeblendet und in den Papierkorb gelegt. Die anderen Lehrkräfte sehen sie weiter; endgültig gelöscht wird sie erst, wenn alle sie gelöscht haben.');
    return reply.redirect('/teacher/klassen');
  });

  // Klasse umbenennen: jede Lehrkraft, die der Klasse angehört (nicht nur die Klassenleitung). Der Name steht nur einmal in der
  // Klasse und gilt damit sofort für alle, die in der Klasse eingetragen sind. Je Schuljahr muss er eindeutig sein.
  fastify.post('/klassen/:id/umbenennen', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || klasse.ist_kurs_huelle) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (klasse.ist_ablage) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Die Sammelklasse „Ohne Klasse“ lässt sich nicht umbenennen.' });
    if (!userHatKlassenZugriff(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur Lehrkräfte, die der Klasse angehören, können sie umbenennen.' });
    }
    const ziel = `/teacher/klassen/${klasse.id}`;
    const r = benenneKlasseUm(klasse, request.body?.name);
    if (!r.ok) request.flash?.('error', r.fehler);
    else if (r.geaendert) request.flash?.('success', `Klasse umbenannt: „${r.alt}“ → „${r.neu}“. Der neue Name gilt für alle Lehrkräfte der Klasse.`);
    return reply.redirect(ziel);
  });

  // Kurs umbenennen: jede Lehrkraft, die dem Kurs zugeordnet ist; gilt für alle Lehrkräfte des Kurses (der Name steht nur einmal).
  fastify.post('/kurse/:id/umbenennen', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.ist_kurs) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Kurs nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur Lehrkräfte, die dem Kurs zugeordnet sind, können ihn umbenennen.' });
    }
    const ziel = `/teacher/fach/${fach.id}`;
    const r = benenneKursUm(fach, request.body?.name);
    if (!r.ok) request.flash?.('error', r.fehler);
    else if (r.geaendert) request.flash?.('success', `Kurs umbenannt: „${r.alt}“ → „${r.neu}“. Der neue Name gilt für alle Lehrkräfte des Kurses.`);
    return reply.redirect(ziel);
  });

  fastify.get('/papierkorb', async (request, reply) => reply.viewEjs('teacher/papierkorb.ejs', {
    user: request.user, klassen: ladePapierkorb(request.user.id), fristTage: FRIST_TAGE, datumDe,
  }));

  fastify.post('/papierkorb/:id/wiederherstellen', async (request, reply) => {
    if (stelleWiederHer(request.user.id, Number(request.params.id))) {
      request.flash?.('success', 'Klasse wiederhergestellt -- sie steht wieder unter „Klassen-Verwaltung“.');
    }
    return reply.redirect('/teacher/papierkorb');
  });

  // Sofort endgültig löschen: nur wenn die Klasse in meinem Papierkorb liegt und niemand sonst sie mehr nutzt (keine Wartefrist).
  fastify.post('/papierkorb/:id/endgueltig', async (request, reply) => {
    const r = loescheSofort(request.user.id, Number(request.params.id));
    if (r.ok) {
      request.flash?.('success', `Klasse „${r.klasse.name}“ endgültig gelöscht.${r.gerettet > 0 ? ` ${r.gerettet} Schüler/innen wurden in die Sammelklasse „Ohne Klasse“ übernommen.` : ''}`);
    } else if (r.grund === 'fremde-noten') {
      request.flash?.('error', `Die Klasse enthält Noten in Fächern ohne zugeordnete Lehrkraft (${r.faecher.join(', ')}) -- sie gehören jemandem, der nicht zugestimmt hat. Endgültig löschen kann sie nur der Admin.`);
    } else if (r.grund === 'noch-verbunden') {
      request.flash?.('error', `Die Klasse wird noch von ${r.nochAktiv} weiteren Lehrkraft${r.nochAktiv === 1 ? '' : 'en'} genutzt -- sofort löschen geht erst, wenn alle sie gelöscht haben.`);
    } else {
      request.flash?.('error', 'Diese Klasse liegt nicht in deinem Papierkorb.');
    }
    return reply.redirect('/teacher/papierkorb');
  });

  const VERSETZEN_FEHLER = {
    'abgang': 'Personen mit Abgang können nicht versetzt werden -- bitte zuerst reaktivieren.',
    'ziel-unbekannt': 'Zielklasse nicht gefunden.',
    'gleiche-klasse': 'Die Person ist bereits in dieser Klasse.',
    'notenschluessel': 'Die Zielklasse hat einen anderen Notenschlüssel (bei SPA: anderer Bildungsgang).',
    'name-vergeben': 'In der Zielklasse gibt es bereits eine Person mit diesem Namen.',
  };

  // Versetzen: die Person wechselt die Klasse, behält aber ALLE Noten (siehe
  // src/klassenwechsel.js) -- z. B. beim Wiederholen/Überspringen einer Stufe.
  // Verlangt das Verwaltungsrecht an der bisherigen UND an der neuen Klasse. Die Sammelklasse "Ohne Klasse"
  // ist als Ziel immer erlaubt; als Quelle verwaltet sie nur der Admin -- Lehrkräfte holen Personen von dort
  // über "Aus Ohne Klasse übernehmen" in eine eigene Klasse.
  fastify.post('/schueler/:id/versetzen', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.redirect('/teacher/klassen');
    if (!userDarfKlasseVerwalten(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    const roh = String(request.body?.ziel_klasse_id || '');
    const zielId = roh === 'ohne-klasse' ? roh : parseInt(roh, 10);
    if (Number.isInteger(zielId)) {
      const ziel = getDb().prepare('SELECT id, ist_ablage FROM klassen WHERE id = ?').get(zielId);
      if (ziel && !ziel.ist_ablage && !userDarfKlasseVerwalten(request.user, ziel.id)) {
        return reply.code(403).viewEjs('error.ejs', {
          code: 403, message: 'In diese Klasse darfst du niemanden versetzen -- das darf nur, wer auch die Zielklasse verwaltet (Klassenleitung, Ersteller/in, Admin).',
        });
      }
    }
    const ergebnis = versetzeSchueler(request.params.id, Number.isNaN(zielId) ? null : zielId);
    if (ergebnis.ok) request.flash?.('success', 'Person versetzt -- alle Noten bleiben erhalten.');
    else request.flash?.('error', VERSETZEN_FEHLER[ergebnis.fehler] || 'Versetzen nicht möglich.');
    return reply.redirect(`/teacher/klassen/${s.klasse_id}`);
  });

  // Reiter "Aus Ohne Klasse übernehmen": ausgewählte Personen der Sammelklasse
  // wandern in diese Klasse (Noten bleiben an der Person erhalten).
  fastify.post('/klassen/:id/schueler/aus-ablage', async (request, reply) => {
    const klasse = getDb().prepare('SELECT id, ist_ablage, ist_kurs_huelle FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.redirect('/teacher/klassen');
    if (klasse.ist_ablage || klasse.ist_kurs_huelle || !userDarfKlasseVerwalten(request.user, klasse.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    const roh = request.body?.schueler_id;
    const ids = (Array.isArray(roh) ? roh : [roh]).map((x) => parseInt(x, 10)).filter(Number.isInteger);
    const { uebernommen, fehler } = uebernehmeAusAblage(klasse.id, ids);
    if (uebernommen > 0) request.flash?.('success', `${uebernommen} Person(en) aus „Ohne Klasse“ übernommen -- alle Noten bleiben erhalten.`);
    if (fehler.length) request.flash?.('error', `Nicht übernommen (Name bereits in der Klasse): ${fehler.join('; ')}`);
    return reply.redirect(`/teacher/klassen/${klasse.id}`);
  });

  fastify.post('/klassen/:id/schueler/neu', async (request, reply) => {
    if (!userHatKlassenZugriff(request.user, request.params.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const nn = String(request.body?.nachname || '').trim();
    const vn = String(request.body?.vorname || '').trim();
    if (nn && vn) {
      if (!fuegeSchuelerHinzuFallsNeu(request.params.id, nn, vn)) {
        request.flash?.('info', `${nn}, ${vn} ist in dieser Klasse bereits vorhanden — nicht doppelt angelegt.`);
      }
    }
    return reply.redirect(`/teacher/klassen/${request.params.id}`);
  });

  fastify.post('/klassen/:id/schueler/bulk', async (request, reply) => {
    if (!userHatKlassenZugriff(request.user, request.params.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const text = String(request.body?.text || '');
    // Zeilen mit unklarer Namensreihenfolge (Doppelnamen ohne Komma) werden nicht angelegt, sondern zur Korrektur zurückgegeben.
    const mehrdeutig = [];
    const tx = getDb().transaction((lines) => {
      let uebersprungen = 0;
      let angelegt = 0;
      for (const line of lines) {
        const e = erkenneSchuelerZeile(line);
        if (e.typ === 'leer') continue;
        if (e.typ === 'mehrdeutig') { mehrdeutig.push(e.zeile); continue; }
        if (fuegeSchuelerHinzuFallsNeu(request.params.id, e.nachname, e.vorname)) angelegt++;
        else uebersprungen++;
      }
      return { uebersprungen, angelegt };
    });
    const { uebersprungen, angelegt } = tx(text.split(/\r?\n/));
    if (uebersprungen) request.flash?.('info', `${uebersprungen} bereits vorhandene(r) Schüler/in übersprungen — nicht doppelt angelegt.`);
    if (mehrdeutig.length) {
      request.flash?.('error', `Bei ${mehrdeutig.length === 1 ? 'dieser Zeile' : 'diesen Zeilen'} ist nicht sicher erkennbar, was Nach- und Vorname ist (Doppelname?): `
        + `${mehrdeutig.map((z) => `„${z}“`).join(', ')}. Bitte direkt nach dem Nachnamen ein Komma setzen, z. B. „Müller Schmidt, Anna“. `
        + `${mehrdeutig.length === 1 ? 'Die Zeile steht' : 'Die Zeilen stehen'} unten im Feld „Mehrere auf einmal" zur Korrektur bereit`
        + `${angelegt ? `; die übrigen ${angelegt} wurden angelegt` : ''}.`);
      return reply.redirect(`/teacher/klassen/${request.params.id}?bulk=${encodeURIComponent(mehrdeutig.join('\n').slice(0, 2000))}`);
    }
    return reply.redirect(`/teacher/klassen/${request.params.id}`);
  });

  // CSV-Datei-Upload (z. B. ein manueller Untis-Export). Eigener, gekapselter
  // Plugin-Scope: der multipart/form-data-Content-Type-Parser gilt dadurch
  // NUR für diese eine Route, alle übrigen Formulare/Routen der App bleiben
  // unverändert bei application/x-www-form-urlencoded (siehe Kommentar bei
  // leseMultipartDatei oben).
  fastify.register(async function (scoped) {
    scoped.addContentTypeParser('multipart/form-data', { parseAs: 'buffer' }, (request, payload, done) => {
      done(null, payload);
    });

    scoped.post('/klassen/:id/schueler/csv', { bodyLimit: 1 * 1024 * 1024 }, async (request, reply) => {
      if (!userHatKlassenZugriff(request.user, request.params.id)) {
        return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
      }
      let dateiBuffer;
      try {
        dateiBuffer = await leseMultipartDatei(request.body, request.headers['content-type'], 'datei');
      } catch {
        dateiBuffer = null;
      }
      if (!dateiBuffer) {
        request.flash?.('error', 'Bitte eine CSV-Datei auswählen.');
        return reply.redirect(`/teacher/klassen/${request.params.id}`);
      }
      const zeilen = parseSchuelerCsv(dateiBuffer.toString('utf8'));
      if (!zeilen.length) {
        request.flash?.('error', 'Aus der Datei konnten keine Schüler/innen gelesen werden — Format prüfen (Nachname, Vorname je Zeile).');
        return reply.redirect(`/teacher/klassen/${request.params.id}`);
      }
      const tx = getDb().transaction((rows) => {
        let angelegt = 0;
        let uebersprungen = 0;
        for (const r of rows) {
          if (fuegeSchuelerHinzuFallsNeu(request.params.id, r.nachname, r.vorname)) angelegt++; else uebersprungen++;
        }
        return { angelegt, uebersprungen };
      });
      const { angelegt, uebersprungen } = tx(zeilen);
      request.flash?.('success', `${angelegt} Schüler/in(nen) aus der Datei importiert.`
        + (uebersprungen ? ` ${uebersprungen} bereits vorhandene(r) übersprungen.` : ''));
      return reply.redirect(`/teacher/klassen/${request.params.id}`);
    });
  });

  // Namen korrigieren (Schreibfehler): Es gibt nur einen Datensatz je Person, die Änderung gilt daher sofort für ALLE Lehrkräfte der
  // Klasse. Darum darf es jede Lehrkraft mit Zugriff auf die Klasse (wie beim Anlegen von Personen), nicht nur die Klassenleitung.
  fastify.post('/schueler/:id/umbenennen', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.redirect('/teacher/klassen');
    if (!userHatKlassenZugriff(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const ergebnis = benenneSchuelerUm(request.params.id, request.body?.nachname, request.body?.vorname);
    if (ergebnis.ok && ergebnis.geaendert) request.flash?.('success', 'Name geändert -- die Änderung gilt für alle Lehrkräfte dieser Klasse.');
    else if (!ergebnis.ok) {
      request.flash?.('error', {
        leer: 'Nachname und Vorname dürfen nicht leer sein.',
        'zu-lang': 'Der Name ist zu lang (höchstens 100 Zeichen je Feld).',
        doppelt: 'In dieser Klasse gibt es bereits eine Person mit diesem Namen -- nicht geändert.',
      }[ergebnis.fehler] || 'Name konnte nicht geändert werden.');
    }
    return reply.redirect(request.body?.zurueck === 'admin' ? `/admin/klassen/${s.klasse_id}` : `/teacher/klassen/${s.klasse_id}`);
  });

  // Komplettes Löschen: entfernt die Person samt ALLER Noten unwiderruflich
  // (ON DELETE CASCADE, siehe src/db.js) -- für Karteileichen/Fehleingaben.
  // Für eine Person, die die Klasse während des laufenden Schuljahres
  // verlässt, siehe stattdessen /schueler/:id/abgang (Noten bleiben erhalten).
  fastify.post('/schueler/:id/loeschen', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.redirect('/teacher/klassen');
    if (!userDarfKlasseVerwalten(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    const fremd = fremdeNotenDerPerson(request.user, Number(request.params.id));
    if (fremd.length) {
      return reply.code(403).viewEjs('error.ejs', {
        code: 403,
        message: `${notenAndererMeldung('Diese Person', fremd)} Verlässt die Person die Klasse, bitte stattdessen „Abgang“ eintragen -- die Noten bleiben dann erhalten.`,
      });
    }
    getDb().prepare('DELETE FROM schueler WHERE id = ?').run(request.params.id);
    return reply.redirect(`/teacher/klassen/${s.klasse_id}`);
  });

  // Abgang: Person bleibt als Datensatz (samt aller bisherigen Noten)
  // bestehen, zählt aber nicht mehr als aktuelle/s Schüler/in der Klasse --
  // neue Fächer/Kurse übernehmen sie beim Anlegen nicht mehr automatisch
  // (siehe seedeTeilnehmerAusKlasse), bereits bestehende Teilnahmen bleiben
  // unangetastet, damit laufende Notentafeln nicht plötzlich Lücken bekommen.
  fastify.post('/schueler/:id/abgang', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.redirect('/teacher/klassen');
    if (!userDarfKlasseVerwalten(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    getDb().prepare("UPDATE schueler SET status = 'abgang', abgang_am = datetime('now') WHERE id = ?")
      .run(request.params.id);
    // Option "Abgang + Abgangszeugnis": danach direkt das Zeugnis mit allen Noten öffnen.
    if (request.body?.zeugnis === '1') return reply.redirect(`/teacher/schueler/${request.params.id}/abgangszeugnis`);
    return reply.redirect(`/teacher/klassen/${s.klasse_id}`);
  });

  // Reaktivieren: macht einen versehentlichen Abgang rückgängig.
  fastify.post('/schueler/:id/reaktivieren', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.redirect('/teacher/klassen');
    if (!userDarfKlasseVerwalten(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    getDb().prepare("UPDATE schueler SET status = 'aktiv', abgang_am = NULL WHERE id = ?").run(request.params.id);
    return reply.redirect(`/teacher/klassen/${s.klasse_id}`);
  });

  // Abgangszeugnis: Notenübersicht über ALLE Fächer einer Person (alle
  // Halbjahre + Abschlussnote je Fach) auf einer
  // Seite -- unabhängig vom Abgangs-Status, damit sich auch für aktive
  // Schüler/innen schon vorab ein Zwischenstand ansehen lässt.
  fastify.get('/schueler/:id/abgangszeugnis', async (request, reply) => {
    const s = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?').get(request.params.id);
    if (!s) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht gefunden.' });
    if (!userDarfKlasseVerwalten(request.user, s.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: KLASSE_VERWALTEN_NUR });
    }
    const daten = ladeAbgangszeugnisDaten(request.params.id);
    if (!daten) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schüler/in nicht gefunden.' });
    return reply.viewEjs('teacher/abgangszeugnis.ejs', { user: request.user, ...daten });
  });

  fastify.post('/klassen/:id/faecher/neu', async (request, reply) => {
    if (!userHatKlassenZugriff(request.user, request.params.id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const name = String(request.body?.name || '').trim();
    if (name) {
      try {
        // Halbjahre, in denen das Fach gilt (Checkboxen); nichts/alles gewählt = alle Halbjahre der Klasse.
        const halbjahreNr = parseHalbjahreEingabe(request.body?.halbjahre, klassenLaufzeit(request.params.id));
        // Verrechnung (nur Klassenleitung): sie gilt dann als eigene Einstellung des Fachs.
        let verrechnungJson = null;
        if (userIstKlassenlehrer(request.user, request.params.id) && request.body?.verrechnung_gesetzt === '1') {
          const eingabe = parseVerrechnungEingabe(request.body, klassenLaufzeit(request.params.id));
          if (eingabe.fehler) {
            request.flash?.('error', eingabe.fehler);
            return reply.redirect(`/teacher/klassen/${request.params.id}`);
          }
          verrechnungJson = JSON.stringify(eingabe.werte);
        }
        const info = getDb().prepare('INSERT INTO faecher (klasse_id, name, halbjahre, verrechnung) VALUES (?, ?, ?, ?)')
          .run(request.params.id, name, halbjahreNr ? JSON.stringify(halbjahreNr) : null, verrechnungJson);
        // Ersteller/in wird dem eigenen Fach nur zugewiesen, wenn der Haken „Mich als Lehrkraft eintragen“ gesetzt ist (siehe
        // lehrkraftEintragenGewuenscht) — eine spätere Zuweisung (Fach-Einstellungen, Admin → Zuweisungen) bleibt jederzeit möglich.
        if (lehrkraftEintragenGewuenscht(request.body, 'mich_eintragen')) {
          getDb().prepare('INSERT OR IGNORE INTO fach_zuweisungen (user_id, fach_id) VALUES (?, ?)')
            .run(request.user.id, info.lastInsertRowid);
        }
        // Teilnehmerliste startet mit allen Schüler/innen der Klasse -- bei
        // Bedarf später auf der Fach-Seite anpassbar (siehe "Teilnehmer/innen").
        seedeTeilnehmerAusKlasse(info.lastInsertRowid, request.params.id);
      } catch (e) {
        request.flash?.('error', 'Fach existiert bereits in dieser Klasse.');
      }
    }
    return reply.redirect(`/teacher/klassen/${request.params.id}`);
  });

  // ---------- Fächer-Vorlagen (siehe src/fach-vorlagen.js) ----------
  const alsIdListe = (roh) => (Array.isArray(roh) ? roh : [roh]).map((x) => parseInt(x, 10)).filter((n) => Number.isInteger(n));

  fastify.post('/klassen/:id/vorlagen/speichern', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userHatKlassenZugriff(request.user, klasse.id)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    const ergebnis = speichereVorlage(request.user.id, klasse, request.body?.name, alsIdListe(request.body?.fach_ids));
    request.flash?.(ergebnis.ok ? 'success' : 'error', ergebnis.ok ? `Vorlage gespeichert (${ergebnis.anzahl} Fächer).` : ergebnis.fehler);
    return reply.redirect(`/teacher/klassen/${klasse.id}#faecher-lehrkraefte`);
  });

  fastify.post('/klassen/:id/vorlagen/importieren', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userHatKlassenZugriff(request.user, klasse.id)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    const ergebnis = importiereVorlage(parseInt(request.body?.vorlage_id, 10), request.user.id, klasse, {
      mitVerrechnung: userIstKlassenlehrer(request.user, klasse.id),
    });
    if (!ergebnis.ok) request.flash?.('error', ergebnis.fehler);
    else {
      const teile = [];
      if (ergebnis.angelegt.length) teile.push(`${ergebnis.angelegt.length} Fächer importiert`);
      if (ergebnis.uebersprungen.length) teile.push(`übersprungen, weil es sie schon gibt: ${ergebnis.uebersprungen.join(', ')}`);
      request.flash?.(ergebnis.angelegt.length ? 'success' : 'error', `${teile.join('; ') || 'Die Vorlage enthält keine Fächer.'}. Die Fächer haben noch keine Lehrkraft -- bitte neu zuordnen.`);
    }
    return reply.redirect(`/teacher/klassen/${klasse.id}#faecher-lehrkraefte`);
  });

  fastify.post('/vorlagen/:id/loeschen', async (request, reply) => {
    loescheVorlage(parseInt(request.params.id, 10), request.user.id);
    const klasseId = parseInt(request.body?.klasse_id, 10);
    request.flash?.('success', 'Vorlage gelöscht.');
    return reply.redirect(Number.isInteger(klasseId) ? `/teacher/klassen/${klasseId}#faecher-lehrkraefte` : '/teacher/klassen');
  });

  // ---------- SPA-Vorlagen: frei editierbare Fächervorgabe (siehe src/spa-vorlagen.js) ----------
  const bildungsgangName = (b) => BILDUNGSGAENGE.find((x) => x.schluessel === b)?.bezeichnung ?? b;

  fastify.get('/spa-vorlagen', async (request, reply) => {
    return reply.viewEjs('teacher/spa_vorlagen.ejs', {
      user: request.user, vorlagen: ladeSpaVorlagen(request.user.id), bildungsgaenge: BILDUNGSGAENGE, bildungsgangName,
    });
  });

  fastify.post('/spa-vorlagen/neu', async (request, reply) => {
    const bildungsgang = String(request.body?.bildungsgang || '');
    if (!BILDUNGSGAENGE.some((b) => b.schluessel === bildungsgang)) {
      request.flash?.('error', 'Bitte einen Bildungsgang wählen.');
      return reply.redirect('/teacher/spa-vorlagen');
    }
    // Basis: Standard des Bildungsgangs, eine eigene Vorlage (Kopie) oder ganz leer.
    const basis = String(request.body?.basis || 'standard');
    let faecher;
    let basisName = `Eigene Vorlage ${bildungsgangName(bildungsgang)}`;
    if (basis === 'leer') faecher = [];
    else if (basis === 'standard') { faecher = standardKonfig(bildungsgang); basisName = `Standard ${bildungsgangName(bildungsgang)}`; }
    else {
      const quelle = ladeSpaVorlage(parseInt(basis, 10), request.user.id);
      if (!quelle) { request.flash?.('error', 'Vorlage nicht gefunden.'); return reply.redirect('/teacher/spa-vorlagen'); }
      faecher = quelle.faecher; basisName = quelle.name;
    }
    const wunsch = String(request.body?.name || '').trim();
    const name = wunsch || freierVorlagenName(request.user.id, basis === 'leer' || basis === 'standard' ? basisName : `${basisName} (Kopie)`);
    const res = speichereSpaVorlage(request.user.id, { name, bildungsgang, faecher });
    if (!res.ok) { request.flash?.('error', res.fehler); return reply.redirect('/teacher/spa-vorlagen'); }
    return reply.redirect(`/teacher/spa-vorlagen/${res.id}`);
  });

  const zeigeVorlagenEditor = (reply, request, vorlage, faecher, extra = {}) => reply.viewEjs('teacher/spa_vorlage.ejs', {
    user: request.user, vorlage, bildungsgaenge: BILDUNGSGAENGE, modell: editorModell(faecher),
    alleFaecher: faecher.map((f) => ({ schluessel: f.schluessel, name: f.name })), ...extra,
  });

  fastify.get('/spa-vorlagen/:id', async (request, reply) => {
    const vorlage = ladeSpaVorlage(parseInt(request.params.id, 10), request.user.id);
    if (!vorlage) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Vorlage nicht gefunden.' });
    // ?neu=1: zusätzlich eine leere Fach-Karte zum Ausfüllen (nach "Fach hinzufügen").
    const faecher = request.query?.neu ? [...vorlage.faecher, { ...neuesFach(), name: '' }] : vorlage.faecher;
    return zeigeVorlagenEditor(reply, request, vorlage, faecher, { neuesFachOffen: Boolean(request.query?.neu) });
  });

  fastify.post('/spa-vorlagen/:id', async (request, reply) => {
    const vorlage = ladeSpaVorlage(parseInt(request.params.id, 10), request.user.id);
    if (!vorlage) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Vorlage nicht gefunden.' });
    const body = request.body || {};
    const faecher = leseFaecherAusFormular(body);
    if (body.aktion === 'fach_neu') faecher.push({ ...neuesFach(), name: '' });
    const bildungsgang = String(body.bildungsgang || vorlage.bildungsgang);
    const name = String(body.name || '').trim();
    // Neu hinzugefügte, noch unbenannte Fächer blockieren das Speichern nicht -- sie bleiben im Formular.
    const speicherbar = faecher.filter((f) => f.name);
    const formularFehler = ersterFormularFehler(speicherbar);
    if (formularFehler) return zeigeVorlagenEditor(reply, request, { ...vorlage, name, bildungsgang }, faecher, { fehler: formularFehler });
    const res = speichereSpaVorlage(request.user.id, { id: vorlage.id, name, bildungsgang, faecher: speicherbar });
    if (!res.ok) return zeigeVorlagenEditor(reply, request, { ...vorlage, name, bildungsgang }, faecher, { fehler: res.fehler });
    if (body.aktion === 'fach_neu') return reply.redirect(`/teacher/spa-vorlagen/${vorlage.id}?neu=1#neues-fach`);
    request.flash?.('success', 'Vorlage gespeichert.');
    return reply.redirect(`/teacher/spa-vorlagen/${vorlage.id}`);
  });

  fastify.post('/spa-vorlagen/:id/loeschen', async (request, reply) => {
    loescheSpaVorlage(parseInt(request.params.id, 10), request.user.id);
    request.flash?.('success', 'Vorlage gelöscht.');
    return reply.redirect('/teacher/spa-vorlagen');
  });

  // Vorlage (oder Standard) in eine bestehende SPA-Klasse laden: legt nur Fächer an, die es noch nicht gibt.
  fastify.post('/klassen/:id/spa-vorlage/laden', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung darf die Fächervorgabe laden.' });
    const res = ladeSpaVorlageInKlasse(klasse, String(request.body?.quelle || 'standard'), request.user.id, { zuweisen: lehrkraftEintragenGewuenscht(request.body, 'mich_eintragen') });
    if (!res.ok) request.flash?.('error', res.fehler);
    else request.flash?.(res.angelegt.length ? 'success' : 'error', res.angelegt.length ? `Fächer angelegt: ${res.angelegt.join(', ')}.` : 'Es wurden keine Fächer angelegt -- die Fächer der Vorlage gibt es in dieser Klasse schon.');
    return reply.redirect(`/teacher/klassen/${klasse.id}#faecher-lehrkraefte`);
  });

  // Die Fächervorgabe dieser Klasse (Fächer samt Schema) als eigene Vorlage ablegen.
  fastify.post('/klassen/:id/spa-vorlage/speichern', async (request, reply) => {
    const klasse = getDb().prepare('SELECT * FROM klassen WHERE id = ?').get(request.params.id);
    if (!klasse || klasse.notenschluessel !== 'SPA') return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'SPA-Klasse nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, klasse.id)) return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung darf die Fächervorgabe als Vorlage ablegen.' });
    const faecher = spaKlassenKonfig(getDb(), klasse.id).faecher.map((f) => ({ schluessel: f.schluessel, name: f.name, typ: /^LF\d/.test(f.schluessel) ? 'LF' : 'FACH', schema: f.schema }));
    const res = faecher.length
      ? speichereSpaVorlage(request.user.id, { name: String(request.body?.name || '').trim(), bildungsgang: klasse.spa_bildungsgang, faecher })
      : { ok: false, fehler: 'Die Klasse hat noch keine Fächer, die sich als Vorlage ablegen ließen.' };
    if (!res.ok) { request.flash?.('error', res.fehler); return reply.redirect(`/teacher/klassen/${klasse.id}#spa-vorlage-laden`); }
    request.flash?.('success', 'Fächervorgabe als Vorlage gespeichert.');
    return reply.redirect(`/teacher/spa-vorlagen/${res.id}`);
  });

  // Reiter der Fach-Einstellungen (⚙): Allgemein · Lehrkräfte · Unterfächer (automatisch, wenn es welche gibt) · Teilnehmer.
  const fachReiterKontext = (request, fach) => ({
    id: fach.id, name: fach.name, spa: Boolean(fach.spa_fach_key),
    hatUnterfaecher: Boolean(getDb().prepare('SELECT 1 FROM faecher WHERE parent_fach_id = ? LIMIT 1').get(fach.id)),
    zeigeLehrkraefte: userIstKlassenlehrer(request.user, fach.klasse_id),
    zeigeTeilnehmer: !fach.spa_fach_key && !fach.ist_kurs && userDarfTeilnehmerVerwalten(request.user, { id: 0, klasse_id: fach.klasse_id, ist_kurs: 0 }),
  });
  // Rücksprung zu einem Reiter der Fach-Einstellungen: Formularfeld zurueck="lehrkraefte:<fachId>" (auch unterfaecher, einstellungen).
  const reiterZiel = (request, klasseId, standard) => {
    const m = /^(lehrkraefte|unterfaecher|einstellungen):(\d+)$/.exec(String(request.body?.zurueck || ''));
    if (!m) return standard;
    const f = getDb().prepare('SELECT id, klasse_id, spa_fach_key FROM faecher WHERE id = ?').get(Number(m[2]));
    if (!f || f.klasse_id !== Number(klasseId)) return standard;
    if (m[1] === 'einstellungen') return f.spa_fach_key ? `/teacher/faecher/${f.id}/spa-schema` : `/teacher/faecher/${f.id}/einstellungen`;
    return `/teacher/faecher/${f.id}/${m[1]}`;
  };

  // Bewertungsschema eines einzelnen SPA-Fachs der Klasse bearbeiten (Klassenleitung): wie ein Fach der Vorlage.
  const ladeSchemaFach = (request, reply) => {
    const fach = getDb().prepare('SELECT f.*, k.name AS klasse_name, k.spa_bildungsgang FROM faecher f JOIN klassen k ON k.id = f.klasse_id WHERE f.id = ?').get(request.params.id);
    if (!fach || !fach.spa_fach_key) { reply.code(404).viewEjs('error.ejs', { code: 404, message: 'SPA-Fach nicht gefunden.' }); return null; }
    if (!userDarfKlasseVerwalten(request.user, fach.klasse_id)) { reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung (bzw. die erstellende Lehrkraft) darf das Bewertungsschema ändern.' }); return null; }
    return fach;
  };
  const klassenFaecherModell = (fach, ersatz) => spaKlassenKonfig(getDb(), fach.klasse_id).faecher
    .map((f) => (f.fachId === fach.id ? ersatz : { schluessel: f.schluessel, name: f.name, typ: 'FACH', schema: f.schema }));

  const zeigeSpaSchema = (reply, request, fach, extra) => {
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    return reply.viewEjs('teacher/spa_fach_schema.ejs', {
      user: request.user, fach, laufzeit, gewaehlteHj: fachHalbjahrNummern(fach, laufzeit), reiter: fachReiterKontext(request, fach), ...extra,
    });
  };

  fastify.get('/faecher/:id/spa-schema', async (request, reply) => {
    const fach = ladeSchemaFach(request, reply); if (!fach) return reply;
    const eigenes = { schluessel: fach.spa_fach_key, name: fach.name, typ: 'FACH', schema: spaBasisSchemaVon(fach, fach.spa_bildungsgang) };
    return zeigeSpaSchema(reply, request, fach, {
      modell: editorModell([eigenes]), alleFaecher: klassenFaecherModell(fach, eigenes).map((f) => ({ schluessel: f.schluessel, name: f.name })),
    });
  });

  fastify.post('/faecher/:id/spa-schema', async (request, reply) => {
    const fach = ladeSchemaFach(request, reply); if (!fach) return reply;
    const body = { ...(request.body || {}), fach_idx: '0', f0_key: fach.spa_fach_key };
    const [eingabe] = leseFaecherAusFormular(body);
    const alle = klassenFaecherModell(fach, eingabe);
    const pruefung = ersterFormularFehler([eingabe]) ? { ok: false, fehler: ersterFormularFehler([eingabe]) } : pruefeKonfig(alle);
    const doppelt = getDb().prepare('SELECT 1 FROM faecher WHERE klasse_id = ? AND name = ? AND id != ?').get(fach.klasse_id, eingabe.name, fach.id);
    if (!pruefung.ok || doppelt) {
      return zeigeSpaSchema(reply, request, fach, {
        modell: editorModell([eingabe]), alleFaecher: alle.map((f) => ({ schluessel: f.schluessel, name: f.name })),
        fehler: doppelt ? `Es gibt in der Klasse schon ein Fach „${eingabe.name}“.` : pruefung.fehler,
      });
    }
    const neu = pruefung.faecher.find((f) => f.schluessel === fach.spa_fach_key);
    getDb().prepare('UPDATE faecher SET name = ?, spa_schema = ? WHERE id = ?').run(neu.name, JSON.stringify(neu.schema), fach.id);
    synchronisiereKomponentenUnterfaecher(getDb(), fach.id);
    request.flash?.('success', 'Bewertungsschema gespeichert.');
    return reply.redirect(`/teacher/klassen/${fach.klasse_id}#faecher-lehrkraefte`);
  });

  // Halbjahre ändern, in denen ein Fach gilt. Nicht entfernen, wenn in einem
  // wegfallenden Halbjahr schon Leistungen oder Endnoten eingetragen sind.
  fastify.post('/faecher/:id/halbjahre', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    // Halbjahre eines Fachs ändern: nur die erstellende Lehrkraft (solange es keine Klassenleitung gibt) bzw. die Klassenleitung.
    if (!userDarfKlasseVerwalten(request.user, fach.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung (bzw. die erstellende Lehrkraft) kann die Halbjahre eines Fachs ändern.' });
    }
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    const neu = parseHalbjahreEingabe(request.body?.halbjahre, laufzeit);
    const ziel = reiterZiel(request, fach.klasse_id, request.body?.zurueck === 'klasse' ? `/teacher/klassen/${fach.klasse_id}#faecher-lehrkraefte` : `/teacher/fach/${fach.id}`);
    // Vorgegebene SPA-Komponente (Unterfach): "Halbjahre" schaltet die Komponente je Halbjahr ein/aus (nur Klassenleitung).
    if (fach.spa_komponente) {
      if (!userIstKlassenlehrer(request.user, fach.klasse_id)) {
        return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann die Zusammensetzung ändern.' });
      }
      const eltern = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(fach.parent_fach_id);
      const info = spaKomponentenHalbjahre(getDb(), eltern).get(fach.spa_komponente);
      const gewaehlt = halbjahreAusFormular(request.body?.halbjahre, fach.klasse_id) ?? [];
      if (!info?.schaltbar) {
        request.flash?.('error', 'Diese Komponente hat ein festes Gewicht und lässt sich nicht abschalten.');
      } else {
        // Auch "kein Halbjahr" ist erlaubt: die Komponente ist dann komplett abgewählt.
        for (const nr of info.alle) spaSetzeKomponenteAktiv(getDb(), eltern.id, nr, fach.spa_komponente, gewaehlt.includes(nr));
        request.flash?.('success', gewaehlt.some((n) => info.alle.includes(n)) ? 'Zusammensetzung gespeichert.' : 'Komponente komplett abgewählt.');
      }
      return reply.redirect(ziel);
    }
    const ergebnis = setzeFachHalbjahre(fach, neu);
    if (!ergebnis.ok) {
      request.flash?.('error', ergebnis.fehler);
      return reply.redirect(ziel);
    }
    request.flash?.('success', 'Halbjahre gespeichert.');
    return reply.redirect(ziel);
  });

  // ⚙ Fach einstellen (IHK/BG): Name, Halbjahre, Unterfächer als Text und Verrechnung der Halbjahre auf einer Seite.
  // Nur die Klassenleitung -- bzw. die erstellende Lehrkraft, solange es noch keine Klassenleitung gibt (und der Admin).
  // SPA-Fächer stellen ihr Bewertungsschema auf /faecher/:id/spa-schema ein.
  const ladeEinstellungsFach = (request, reply) => {
    const fach = getDb().prepare('SELECT f.*, k.name AS klasse_name FROM faecher f JOIN klassen k ON k.id = f.klasse_id WHERE f.id = ?').get(request.params.id);
    if (fach && fach.ist_kurs) {
      // Kurse haben eine eigene, kleine Einstellungsseite (Name, Löschen)
      reply.redirect(`/teacher/kurse/${fach.id}/einstellungen`);
      return null;
    }
    if (!fach || fach.parent_fach_id || fach.spa_komponente) {
      reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
      return null;
    }
    if (!userDarfKlasseVerwalten(request.user, fach.klasse_id)) {
      reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung (bzw. die erstellende Lehrkraft) kann Fächer einstellen.' });
      return null;
    }
    if (fach.spa_fach_key) { reply.redirect(`/teacher/faecher/${fach.id}/spa-schema`); return null; }
    return fach;
  };
  const zeigeFachEinstellungen = (reply, request, fach, extra = {}) => {
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    return reply.viewEjs('teacher/fach_einstellungen.ejs', {
      user: request.user, fach, laufzeit, gewaehlteHj: fachHalbjahrNummern(fach, laufzeit),
      unterfaecherText: unterfaecherAlsText(fach), verrechnung: ladeVerrechnungFuerFach(fach), reiter: fachReiterKontext(request, fach),
      ...extra,
    });
  };

  // Einstellungen eines Kurses (⚙ in der Klassen-Verwaltung): Name ändern, Kurs löschen.
  fastify.get('/kurse/:id/einstellungen', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || !fach.ist_kurs) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Kurs nicht gefunden.' });
    if (!userHatFachZgriff(request.user, fach.id) && !userDarfFachLoeschen(request.user, fach)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur Lehrkräfte, die dem Kurs zugeordnet sind, können ihn einstellen.' });
    }
    return reply.viewEjs('teacher/kurs_einstellungen.ejs', { user: request.user, fach, darfLoeschen: userDarfFachLoeschen(request.user, fach) });
  });

  fastify.get('/faecher/:id/einstellungen', async (request, reply) => {
    const fach = ladeEinstellungsFach(request, reply); if (!fach) return reply;
    return zeigeFachEinstellungen(reply, request, fach);
  });

  fastify.post('/faecher/:id/einstellungen', async (request, reply) => {
    const fach = ladeEinstellungsFach(request, reply); if (!fach) return reply;
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    const body = request.body || {};
    const verrechnung = laufzeit.anzahlHalbjahre >= 2 ? parseVerrechnungEingabe(body, laufzeit) : null;
    const zeigeFehler = (fehler) => zeigeFachEinstellungen(reply, request, fach, {
      fehler, eingabeName: body.name, eingabeText: body.unterfaecher, gewaehlteHj: parseHalbjahreEingabe(body.halbjahre, laufzeit) ?? laufzeit.halbjahre.map((_, i) => i + 1),
      verrechnung: verrechnung?.werte ?? ladeVerrechnungFuerFach(fach),
    });
    if (verrechnung?.fehler) return zeigeFehler(verrechnung.fehler);
    const ergebnis = speichereFachEinstellungen(fach, {
      name: body.name, nummern: parseHalbjahreEingabe(body.halbjahre, laufzeit), unterfaecherText: body.unterfaecher,
    });
    if (!ergebnis.ok) return zeigeFehler(ergebnis.fehler);
    if (verrechnung) {
      // Immer als eigene Einstellung speichern ("{}" = bewusst keine Verrechnung), damit die Klassen-Vorgabe nicht durchschlägt.
      const json = JSON.stringify(verrechnung.werte);
      if (body.fuer_alle === '1') getDb().prepare('UPDATE faecher SET verrechnung = ? WHERE klasse_id = ? AND parent_fach_id IS NULL AND spa_fach_key IS NULL').run(json, fach.klasse_id);
      else getDb().prepare('UPDATE faecher SET verrechnung = ? WHERE id = ?').run(json, fach.id);
    }
    request.flash?.('success', `„${String(body.name).trim()}“ gespeichert.`);
    for (const h of ergebnis.hinweise) request.flash?.('error', h);
    return reply.redirect(`/teacher/klassen/${fach.klasse_id}#faecher-lehrkraefte`);
  });

  // Reiter "Lehrkräfte" und "Unterfächer" der Fach-Einstellungen (nur Klassenleitung): Lehrkräfte je Halbjahr zuordnen.
  const ladeLehrkraefteFach = (request, reply) => {
    const fach = getDb().prepare('SELECT f.*, k.name AS klasse_name FROM faecher f JOIN klassen k ON k.id = f.klasse_id WHERE f.id = ?').get(request.params.id);
    if (!fach || fach.ist_kurs || fach.parent_fach_id || fach.spa_komponente) {
      reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
      return null;
    }
    if (!userIstKlassenlehrer(request.user, fach.klasse_id)) {
      reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann Lehrkräfte zuordnen.' });
      return null;
    }
    return fach;
  };
  const lehrkraefteAnsicht = (request, fach) => {
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    if (fach.spa_fach_key) seedeKomponentenUnterfaecher(getDb(), fach.klasse_id);
    const alle = getDb().prepare('SELECT * FROM faecher WHERE klasse_id = ?').all(fach.klasse_id);
    const komponenten = fach.spa_fach_key ? spaKomponentenHalbjahre(getDb(), fach) : new Map();
    const kinder = sortiereFaecher(alle.filter((u) => u.parent_fach_id === fach.id), laufzeit).map((u) => {
      const info = u.spa_komponente ? komponenten.get(u.spa_komponente) : null;
      return { ...u, hjNummern: info ? info.aktiv : fachHalbjahrNummern(u, laufzeit), komponenteInfo: info ?? null };
    });
    return {
      user: request.user, fach, laufzeit, kinder, hatUnterfaecher: kinder.length > 0, freieHj: halbjahreOhneUnterfaecher(fach, laufzeit),
      zuweisungen: Object.fromEntries(ladeZuweisungenDerKlasse(fach.klasse_id, alle, laufzeit)),
      zuweisbare: getDb().prepare("SELECT id, username, display_name FROM users WHERE role != 'admin' AND active = 1 ORDER BY username").all(),
      vorbelegung: aktuelleHalbjahrNummern(laufzeit), reiter: fachReiterKontext(request, fach),
    };
  };

  fastify.get('/faecher/:id/lehrkraefte', async (request, reply) => {
    const fach = ladeLehrkraefteFach(request, reply); if (!fach) return reply;
    const ansicht = lehrkraefteAnsicht(request, fach);
    return reply.viewEjs('teacher/fach_lehrkraefte.ejs', { ...ansicht, zuweisungen: ansicht.zuweisungen[fach.id] || [] });
  });

  fastify.get('/faecher/:id/unterfaecher', async (request, reply) => {
    const fach = ladeLehrkraefteFach(request, reply); if (!fach) return reply;
    const ansicht = lehrkraefteAnsicht(request, fach);
    if (!ansicht.kinder.length) return reply.redirect(`/teacher/faecher/${fach.id}/lehrkraefte`);
    return reply.viewEjs('teacher/fach_unterfaecher.ejs', ansicht);
  });

  // Fach bearbeiten (Klassenleitung): Name, Halbjahre und -- bei Fächern -- Verrechnung in einem Dialog.
  // Unterfächer: Name und Halbjahre. Vorgegebene SPA-Fächer/-Komponenten sind nicht umbenennbar.
  fastify.post('/faecher/:id/bearbeiten', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, fach.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann Fächer bearbeiten.' });
    }
    const ziel = `/teacher/klassen/${fach.klasse_id}#faecher-lehrkraefte`;
    if (fach.spa_fach_key || fach.spa_komponente) {
      request.flash?.('error', 'Vorgegebene SPA-Fächer und -Komponenten lassen sich nicht bearbeiten.');
      return reply.redirect(ziel);
    }
    const laufzeit = klassenLaufzeit(fach.klasse_id);
    const name = String(request.body?.name || '').trim().slice(0, fach.parent_fach_id ? 60 : 100);
    if (!name) {
      request.flash?.('error', 'Bitte einen Namen angeben.');
      return reply.redirect(ziel);
    }
    const verrechnung = !fach.parent_fach_id ? parseVerrechnungEingabe(request.body, laufzeit) : null;
    if (verrechnung?.fehler) {
      request.flash?.('error', verrechnung.fehler);
      return reply.redirect(ziel);
    }
    // Halbjahre zuerst: schlägt es fehl (Daten in wegfallenden Halbjahren), bleibt alles unverändert.
    const halbjahre = setzeFachHalbjahre(fach, parseHalbjahreEingabe(request.body?.halbjahre, laufzeit));
    if (!halbjahre.ok) {
      request.flash?.('error', halbjahre.fehler);
      return reply.redirect(ziel);
    }
    try {
      const db = getDb();
      db.transaction(() => {
        if (fach.parent_fach_id) {
          const eltern = db.prepare('SELECT name FROM faecher WHERE id = ?').get(fach.parent_fach_id);
          db.prepare('UPDATE faecher SET name = ?, kurzname = ? WHERE id = ?').run(`${eltern.name}${UNTERFACH_TRENNER}${name}`, name, fach.id);
        } else {
          db.prepare('UPDATE faecher SET name = ?, verrechnung = ? WHERE id = ?').run(name, JSON.stringify(verrechnung.werte), fach.id);
          for (const u of ladeUnterfaecher(fach.id)) {
            db.prepare('UPDATE faecher SET name = ? WHERE id = ?').run(`${name}${UNTERFACH_TRENNER}${u.kurzname || u.name}`, u.id);
          }
        }
      })();
      request.flash?.('success', `„${name}" gespeichert.`);
    } catch (e) {
      request.flash?.('error', 'Ein Fach mit diesem Namen gibt es in dieser Klasse schon.');
    }
    return reply.redirect(ziel);
  });

  // ---------- Unterfächer und Lehrkraftzuordnung je Halbjahr (siehe src/unterfaecher.js) ----------
  const klasseAnker = (klasseId) => `/teacher/klassen/${klasseId}#faecher-lehrkraefte`;
  const halbjahreAusFormular = (roh, klasseId) => {
    const laufzeit = klassenLaufzeit(klasseId);
    const liste = (Array.isArray(roh) ? roh : [roh]).map((x) => parseInt(x, 10)).filter((n) => Number.isInteger(n) && n >= 1 && n <= laufzeit.anzahlHalbjahre);
    return liste.length ? [...new Set(liste)] : null;
  };

  fastify.post('/faecher/:id/unterfaecher', async (request, reply) => {
    const fach = getDb().prepare('SELECT * FROM faecher WHERE id = ?').get(request.params.id);
    if (!fach) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userIstKlassenlehrer(request.user, fach.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann Unterfächer hinzufügen.' });
    }
    const ergebnis = legeUnterfachAn(fach, request.body?.name, halbjahreAusFormular(request.body?.halbjahre, fach.klasse_id));
    request.flash?.(ergebnis.ok ? 'success' : 'error', ergebnis.ok ? 'Unterfach angelegt.' : ergebnis.fehler);
    return reply.redirect(klasseAnker(fach.klasse_id));
  });

  fastify.post('/zuweisungen/:id/halbjahre', async (request, reply) => {
    const z = getDb().prepare(`
      SELECT fz.id, f.klasse_id FROM fach_zuweisungen fz JOIN faecher f ON f.id = fz.fach_id WHERE fz.id = ?
    `).get(request.params.id);
    if (!z) return reply.redirect('/teacher/klassen');
    if (!userIstKlassenlehrer(request.user, z.klasse_id)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann Zuordnungen ändern.' });
    }
    const nummern = halbjahreAusFormular(request.body?.halbjahre, z.klasse_id) ?? [];
    const ergebnis = setzeZuweisungHalbjahre(z.id, nummern);
    request.flash?.(ergebnis.ok ? 'success' : 'error', ergebnis.ok ? 'Halbjahre der Zuordnung gespeichert.' : ergebnis.fehler);
    return reply.redirect(reiterZiel(request, z.klasse_id, klasseAnker(z.klasse_id)));
  });

  // Gewichte der Unterfächer in der Fachnote (leer = 1).
  fastify.post('/fach/:id/unterfach-gewichte', async (request, reply) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || fach.parent_fach_id) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
    if (!userDarfZusammensetzungSehen(request.user, fach)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Keine Berechtigung.' });
    }
    const halbjahr = halbjahrFuerFach(fach, request.body?.halbjahr);
    const db = getDb();
    let fehler = false;
    for (const u of ladeUnterfaecher(fach.id)) {
      const roh = request.body?.[`gewicht_${u.id}`];
      if (roh === undefined) continue;
      const text = String(roh).trim().replace(',', '.');
      const wert = text === '' ? null : Number(text);
      if (wert !== null && !(wert > 0 && wert <= 100)) { fehler = true; continue; }
      db.prepare('UPDATE faecher SET gewicht = ? WHERE id = ?').run(wert, u.id);
    }
    request.flash?.(fehler ? 'error' : 'success', fehler ? 'Gewichte müssen zwischen 0 und 100 liegen -- ungültige Werte wurden nicht gespeichert.' : 'Gewichte gespeichert.');
    return reply.redirect(`/teacher/fach/${fach.id}?hj=${encodeURIComponent(halbjahr)}`);
  });

  // ---------- Neuen Kurs anlegen (Fach, dessen Teilnehmerliste sich aus
  // mehreren Klassen zusammensetzt) -- braucht bewusst KEINE eigene
  // Ausgangsklasse (mehr): der Kurs bekommt stattdessen eine unsichtbare,
  // leere Klassen-Hülle als technischen Anker für Schuljahr/Notenschlüssel
  // (klassen.ist_kurs_huelle -- wird aus jeder Klassen-Auflistung
  // herausgefiltert, siehe ladeMeineKlassen). Teilnehmer/innen kommen
  // ausschließlich über "Teilnehmer/innen hinzufügen" auf der Fach-Seite
  // dazu -- aus bestehenden Klassen, oder manuell neu (legt bei Bedarf
  // still eine neue, für alle offene Klasse an, siehe fach-teilnehmer.js
  // legeManuellenTeilnehmerAn/src/klassen-verknuepfung.js). Landet danach
  // gleich auf der Fach-Seite, im Teilnehmer/innen-Reiter.
  fastify.post('/kurse/neu', async (request, reply) => {
    if (!userDarfSelbstKlasseAnlegen(request.user)) {
      request.flash?.('error', 'Nur Lehrkräfte mit LDAP-Zugang können eigene Kurse anlegen. Bitte eine Klassenleitung oder den Admin bitten, dich einem Fach zuzuweisen.');
      return reply.redirect('/teacher/klassen');
    }
    const schuljahrId = parseInt(request.body?.schuljahr_id, 10);
    // Kurse starten standardmäßig mit dem BG-Schlüssel (Notenpunkte 0-15), siehe src/kurse.js.
    const r = legeKursAn({ userId: request.user.id, schuljahrId, name: request.body?.name, notenschluessel: request.body?.notenschluessel });
    if (!r.ok) {
      request.flash?.('error', r.fehler);
      return reply.redirect('/teacher/klassen');
    }
    return reply.redirect(`/teacher/fach/${r.fachId}/teilnehmer`);
  });

  fastify.post('/faecher/:id/loeschen', async (request, reply) => {
    const f = getDb().prepare('SELECT id, klasse_id, ist_kurs, spa_komponente FROM faecher WHERE id = ?').get(request.params.id);
    if (!f) return reply.redirect('/teacher/klassen');
    if (f.spa_komponente) {
      request.flash?.('error', 'Vorgegebene SPA-Komponenten lassen sich nicht löschen -- nur je Halbjahr abschalten.');
      return reply.redirect(`/teacher/klassen/${f.klasse_id}#faecher-lehrkraefte`);
    }
    if (!userDarfFachLoeschen(request.user, f)) {
      const fremd = !f.ist_kurs && userDarfKlasseVerwalten(request.user, f.klasse_id) ? fremdeNotenImFach(request.user, f.id) : [];
      return reply.code(403).viewEjs('error.ejs', {
        code: 403,
        message: fremd.length ? notenAndererMeldung('Dieses Fach', fremd)
          : !f.ist_kurs ? KLASSE_VERWALTEN_NUR
          : userHatFachZgriff(request.user, f.id)
            ? 'Diesem Kurs sind weitere Lehrkräfte zugeordnet — löschen würde auch deren Noten entfernen. Das kann nur der Admin.'
            : 'Keine Berechtigung.',
      });
    }
    getDb().prepare('DELETE FROM faecher WHERE id = ?').run(request.params.id);
    // Eine Kurs-Hülle (siehe /kurse/neu) gehört exakt einem Kurs -- mit ihm
    // verschwindet auch sie, statt als leere Karteileiche liegen zu bleiben.
    getDb().prepare("DELETE FROM klassen WHERE id = ? AND ist_kurs_huelle = 1").run(f.klasse_id);
    // Ein Kurs hängt nur noch technisch an einer unsichtbaren Klassen-Hülle
    // -- die gibt es dort nichts anzuschauen, zurück zur Kursliste statt zu
    // dieser Hülle.
    return reply.redirect(f.ist_kurs ? '/teacher/klassen' : `/teacher/klassen/${f.klasse_id}`);
  });

  // ---------- Teilnehmer/innen eines Fachs (klassenübergreifende Kurse) ----------
  // Ein Fach bleibt an eine Heimat-Klasse gebunden (Notenschlüssel, Anlegerecht),
  // die tatsächliche Teilnehmerliste kann aber darüber hinausgehen -- siehe
  // src/fach-teilnehmer.js.
  // Verwaltung der Teilnehmerliste: eigene Seite (erreichbar über "Klassen-Verwaltung"), nicht Teil der
  // Noteneingabe. Berechtigung siehe userDarfTeilnehmerVerwalten in src/auth.js.
  const teilnehmerSeite = (fachId) => `/teacher/fach/${fachId}/teilnehmer`;
  const ladeTeilnehmerFach = (request, reply, ajax = false) => {
    const fach = ladeFachMitUmfeld(request.params.id);
    if (!fach || fach.parent_fach_id || fach.spa_fach_key) {
      if (ajax) reply.code(404).send({ ok: false, error: 'Fach nicht gefunden.' });
      else reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Fach nicht gefunden.' });
      return null;
    }
    if (!userDarfTeilnehmerVerwalten(request.user, fach)) {
      const message = 'Die Teilnehmer/innen kann nur die Klassenleitung verwalten.';
      if (ajax) reply.code(403).send({ ok: false, error: message });
      else reply.code(403).viewEjs('error.ejs', { code: 403, message });
      return null;
    }
    return fach;
  };

  fastify.get('/fach/:id/teilnehmer', async (request, reply) => {
    const fach = ladeTeilnehmerFach(request, reply);
    if (!fach) return reply;
    return reply.viewEjs('teacher/fach_teilnehmer.ejs', {
      user: request.user, fach, teilnehmer: ladeTeilnehmerMitHerkunft(fach), reiter: fach.ist_kurs ? null : fachReiterKontext(request, fach),
    });
  });

  fastify.get('/fach/:id/teilnehmer/suche', async (request, reply) => {
    const fach = ladeTeilnehmerFach(request, reply, true);
    if (!fach) return reply;
    const treffer = sucheSchuelerFuerFach(fach, request.query?.q);
    return reply.send({ treffer });
  });

  fastify.post('/fach/:id/teilnehmer/hinzufuegen', async (request, reply) => {
    const istAjax = Boolean(request.headers.accept?.includes('application/json'));
    const fach = ladeTeilnehmerFach(request, reply, istAjax);
    if (!fach) return reply;
    const schuelerId = parseInt(request.body?.schueler_id, 10);
    const ergebnis = fuegeTeilnehmerHinzu(fach, schuelerId);
    const meldungen = {
      'nicht-gefunden': 'Schüler/in nicht gefunden.',
      'anderes-schuljahr': 'Diese Person ist einem anderen Schuljahr zugeordnet.',
      notenschluessel: 'Notenschlüssel der Klassen passen nicht zusammen (IHK/BG) — dieser Kurs kann nicht gemischt werden.',
      'bereits-teilnehmer': 'Ist bereits Teilnehmer/in.',
    };
    if (!ergebnis.ok) {
      if (istAjax) return reply.code(400).send({ ok: false, error: meldungen[ergebnis.fehler] || 'Hinzufügen fehlgeschlagen.' });
      request.flash?.('error', meldungen[ergebnis.fehler] || 'Hinzufügen fehlgeschlagen.');
      return reply.redirect(teilnehmerSeite(fach.id));
    }
    if (istAjax) {
      const s = getDb().prepare(`
        SELECT s.id, s.nachname, s.vorname, (s.klasse_id != ?) AS fremd, k.name AS klasse_name
        FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE s.id = ?
      `).get(fach.klasse_id, schuelerId);
      return reply.send({ ok: true, teilnehmer: { ...s, fremd: Boolean(s.fremd) } });
    }
    return reply.redirect(teilnehmerSeite(fach.id));
  });

  fastify.post('/fach/:id/teilnehmer/manuell', async (request, reply) => {
    const fach = ladeTeilnehmerFach(request, reply);
    if (!fach) return reply;
    const ergebnis = legeManuellenTeilnehmerAn(fach, {
      nachname: request.body?.nachname, vorname: request.body?.vorname, klassenName: request.body?.klasse,
    });
    if (!ergebnis.ok) {
      const meldungen = {
        pflichtfelder: 'Nachname, Vorname und Klasse sind erforderlich.',
        notenschluessel: 'Notenschlüssel der angegebenen Klasse passt nicht zu diesem Fach (IHK/BG) — dieser Kurs kann nicht gemischt werden.',
        'bereits-teilnehmer': 'Ist bereits Teilnehmer/in.',
      };
      request.flash?.('error', meldungen[ergebnis.fehler] || 'Hinzufügen fehlgeschlagen.');
    }
    return reply.redirect(teilnehmerSeite(fach.id));
  });

  // CSV-Import der Teilnehmerliste (Nachname;Vorname;Klasse, Kopfzeile und Trenner werden erkannt): je Zeile wie „Manuell anlegen“
  // (legeManuellenTeilnehmerAn prüft Schuljahr und Notenschlüssel, legt fehlende Klassen an, überspringt Doppelte).
  // Eigener, gekapselter Plugin-Scope für multipart/form-data, siehe den Klassen-Import oben.
  fastify.register(async function (scoped) {
    scoped.addContentTypeParser('multipart/form-data', { parseAs: 'buffer' }, (request, payload, done) => { done(null, payload); });

    scoped.post('/fach/:id/teilnehmer/csv', { bodyLimit: 1 * 1024 * 1024 }, async (request, reply) => {
      const fach = ladeTeilnehmerFach(request, reply);
      if (!fach) return reply;
      const zurueck = teilnehmerSeite(fach.id);
      let dateiBuffer;
      try {
        dateiBuffer = await leseMultipartDatei(request.body, request.headers['content-type'], 'datei');
      } catch {
        dateiBuffer = null;
      }
      if (!dateiBuffer) {
        request.flash?.('error', 'Bitte eine CSV-Datei auswählen.');
        return reply.redirect(zurueck);
      }
      const zeilen = parseSchuelerCsv(dateiBuffer.toString('utf8'));
      if (!zeilen.length) {
        request.flash?.('error', 'Aus der Datei konnten keine Zeilen gelesen werden — Format prüfen (Nachname;Vorname;Klasse je Zeile).');
        return reply.redirect(zurueck);
      }
      if (zeilen.length > 1000) {
        request.flash?.('error', 'Die Datei hat mehr als 1000 Zeilen — bitte aufteilen.');
        return reply.redirect(zurueck);
      }
      const GRUND = {
        pflichtfelder: 'Nachname, Vorname oder Klasse fehlt',
        notenschluessel: 'Notenschlüssel der Klasse passt nicht zum Fach',
      };
      let hinzugefuegt = 0;
      let uebersprungen = 0;
      const probleme = [];
      getDb().transaction(() => {
        for (const z of zeilen) {
          const e = legeManuellenTeilnehmerAn(fach, { nachname: z.nachname, vorname: z.vorname, klassenName: z.klasse });
          if (e.ok) hinzugefuegt += 1;
          else if (e.fehler === 'bereits-teilnehmer') uebersprungen += 1;
          else probleme.push(`${z.nachname}, ${z.vorname}${z.klasse ? ` (${z.klasse})` : ''}: ${GRUND[e.fehler] || 'nicht übernommen'}`);
        }
      })();
      request.flash?.(hinzugefuegt ? 'success' : 'info', `${hinzugefuegt} hinzugefügt, ${uebersprungen} übersprungen (bereits Teilnehmer/in).`);
      if (probleme.length) {
        request.flash?.('error', `${probleme.length} Zeile${probleme.length === 1 ? '' : 'n'} nicht übernommen: ${probleme.slice(0, 8).join('; ')}${probleme.length > 8 ? ' …' : ''}`
          + (probleme.some((p) => p.includes('Klasse fehlt')) ? ' — die Datei braucht je Zeile eine Klasse (Spalte „Klasse“).' : ''));
      }
      return reply.redirect(zurueck);
    });
  });

  fastify.post('/fach/:id/teilnehmer/entfernen', async (request, reply) => {
    const fach = ladeTeilnehmerFach(request, reply);
    if (!fach) return reply;
    entferneTeilnehmer(fach.id, parseInt(request.body?.schueler_id, 10));
    return reply.redirect(teilnehmerSeite(fach.id));
  });

  // ---------- Einladungen für externe Lehrkräfte (nicht mehr nur Admin) ----------
  // Jede Klassenleitung kann externe Personen per Link einladen. Die so
  // registrierten Konten (auth_source 'lokal') bekommen bewusst KEIN
  // Selbstbedienungsrecht (siehe userDarfSelbstKlasseAnlegen) — sie müssen
  // von einer Klassenleitung/dem Admin einem Fach zugewiesen werden
  // (Klassenseite → "Lehrkräfte zuordnen"/"Klassenleitung"), genau wie
  // jede andere Lehrkraft, die dort in der Auswahlliste auftaucht.
  fastify.get('/einladungen', async (request, reply) => {
    if (!istIrgendeineKlassenleitung(request.user)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann externe Lehrkräfte einladen.' });
    }
    const einladungen = getDb().prepare(`
      SELECT i.*, bu.username AS verwendet_von
      FROM invitations i
      LEFT JOIN users bu ON bu.id = i.used_by_id
      WHERE i.created_by_id = ?
      ORDER BY i.created_at DESC
    `).all(request.user.id);
    return reply.viewEjs('teacher/einladungen.ejs', { user: request.user, einladungen });
  });

  fastify.post('/einladungen/neu', async (request, reply) => {
    if (!istIrgendeineKlassenleitung(request.user)) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die Klassenleitung kann externe Lehrkräfte einladen.' });
    }
    const e = legeEinladungAn({ userId: request.user.id, email: request.body?.email, displayName: request.body?.display_name, ttlDays: request.body?.ttl_days });
    request.flash?.('success', e.generiert
      ? `Einladung für „${e.displayName}“ erstellt (zufälliger Name – du hast keinen eingegeben).`
      : `Einladung für „${e.displayName}“ erstellt.`);
    return reply.redirect('/teacher/einladungen');
  });

  fastify.post('/einladungen/:id/loeschen', async (request, reply) => {
    const inv = getDb().prepare('SELECT created_by_id FROM invitations WHERE id = ?').get(request.params.id);
    if (!inv) return reply.redirect('/teacher/einladungen');
    if (inv.created_by_id !== request.user.id && !request.user.isAdmin) {
      return reply.code(403).viewEjs('error.ejs', { code: 403, message: 'Nur die eigenen Einladungen können gelöscht werden.' });
    }
    getDb().prepare('DELETE FROM invitations WHERE id = ?').run(request.params.id);
    return reply.redirect('/teacher/einladungen');
  });
}

/**
 * Setzt den Anteil der Unterrichtsleistung (%) eines Fachs/Kurses (null = Vorgabe des Schuljahres) und rechnet die
 * Klausur-Gewichtungen aller Halbjahre im gleichen Verhältnis auf den neuen schriftlichen Anteil um. Gewichtungen innerhalb der
 * Unterrichtsleistung bleiben unberührt. `ziel` ist eine Fach-Zeile (mit klasse_id und gewichtung_muendlich); wird auch von der API genutzt.
 */
export function setzeFachGewichtung(ziel, wert) {
  const db = getDb();
  const halbjahre = db.prepare('SELECT DISTINCT halbjahr FROM klausuren WHERE fach_id = ?').all(ziel.id).map((r) => r.halbjahr);
  const alt = new Map(halbjahre.map((h) => [h, 100 - muendlichProzentFuerFach(ziel, h, DEFAULT_GEWICHTUNG)]));
  db.prepare('UPDATE faecher SET gewichtung_muendlich = ? WHERE id = ?').run(wert, ziel.id);
  const aktuell = { ...ziel, gewichtung_muendlich: wert };
  for (const h of halbjahre) {
    const neuSchriftlich = 100 - muendlichProzentFuerFach(aktuell, h, DEFAULT_GEWICHTUNG);
    const altSchriftlich = alt.get(h);
    const kl = db.prepare('SELECT id, gewichtung FROM klausuren WHERE fach_id = ? AND halbjahr = ?').all(ziel.id, h);
    const summe = kl.reduce((a, k) => a + k.gewichtung, 0);
    if (Math.abs(neuSchriftlich - altSchriftlich) < 1e-9) continue;
    if (summe > 0 && altSchriftlich > 0) {
      const faktor = neuSchriftlich / altSchriftlich;
      const upd = db.prepare('UPDATE klausuren SET gewichtung = ? WHERE id = ?');
      const neuW = kl.map((k) => Math.round(k.gewichtung * faktor * 10) / 10);
      const diff = Math.round((Math.round(summe * faktor * 10) / 10 - neuW.reduce((a, c) => a + c, 0)) * 10) / 10;
      neuW[neuW.length - 1] = Math.max(0, Math.round((neuW[neuW.length - 1] + diff) * 10) / 10);
      kl.forEach((k, i) => upd.run(neuW[i], k.id));
    } else {
      autoVerteileKlausuren(ziel.id, h, { erzwingen: true });
    }
  }
}

// Verteilt die Gewichtung der Klausuren eines Fachs/Halbjahrs neu.
//
// erzwingen=false (Default, z. B. nach dem Löschen einer Klausur): füllt nur
// Klausuren, die noch bei 0 stehen, aus dem verbleibenden Budget auf —
// bereits gesetzte Gewichtungen bleiben unangetastet.
//
// erzwingen=true (beim Anlegen einer neuen Klausur): verteilt IMMER alle
// Klausuren gleichmäßig neu. Nötig, weil eine bereits vorhandene Klausur das
// komplette Budget beanspruchen kann (z. B. die einzige Klausur mit 100%) —
// dann bliebe für eine neu angelegte Klausur beim reinen Auffüllen nichts
// mehr übrig und sie hinge dauerhaft bei Gewichtung 0 (und damit ohne
// Einfluss auf Schriftliche Note/Gesamtnote, siehe grade-calc.js
// teilNote()/gesamtnoteHj()). Das Neuverteilen kann eine zuvor manuell
// gesetzte Gewichtung überschreiben — das ist der bewusste Kompromiss:
// sichtbar falsch verteilte Prozente lassen sich sofort im Formular
// korrigieren, eine unsichtbar bei 0 hängende Klausur (fehlende Note in der
// Übersicht) nicht.
export function autoVerteileKlausuren(fachId, halbjahr, { erzwingen = false } = {}) {
  const klausuren = getDb().prepare(
    'SELECT id, gewichtung FROM klausuren WHERE fach_id = ? AND halbjahr = ? ORDER BY id'
  ).all(fachId, halbjahr);
  if (!klausuren.length) return;
  const fach = getDb().prepare('SELECT klasse_id, gewichtung_muendlich FROM faecher WHERE id = ?').get(fachId);
  const schriftlichPct = 100 - muendlichProzentFuerFach(fach, halbjahr, DEFAULT_GEWICHTUNG);
  const upd = getDb().prepare('UPDATE klausuren SET gewichtung = ? WHERE id = ?');

  if (erzwingen) {
    const weights = autoDistribute(klausuren.length, schriftlichPct);
    for (let i = 0; i < klausuren.length; i++) upd.run(weights[i], klausuren[i].id);
    return;
  }
  const offene = klausuren.filter((k) => k.gewichtung === 0);
  if (!offene.length) return;
  const belegt = klausuren.reduce((sum, k) => sum + k.gewichtung, 0);
  const rest = Math.max(0, schriftlichPct - belegt);
  const weights = autoDistribute(offene.length, rest);
  for (let i = 0; i < offene.length; i++) upd.run(weights[i], offene[i].id);
}
