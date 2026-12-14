# Notenverwaltung Webapp

Multi-User-Notenverwaltung als **Single-Process-Node.js-App**, erreichbar
direkt unter der Subdomain ohne Reverse-Proxy, ohne gunicorn, ohne
Portverwaltungs-Workarounds.

Architektur: **wie `notentabellen-spa`** — Fastify + better-sqlite3,
alles in einem Prozess, alles auf einem Port. Plesk-Node.js startet
die App direkt und routet die Subdomain darauf.

## Stack

| Komponente  | Technologie                                |
|-------------|--------------------------------------------|
| Server      | Fastify 4                                  |
| Views       | EJS (server-gerendert)                     |
| Datenbank   | better-sqlite3 (eine Datei, synchron)      |
| Auth        | `@fastify/session` + bcryptjs              |
| Notenlogik  | 1:1 portiert aus `src/grade_calc.py`       |
| Frontend    | Vanilla CSS (kein CDN, keine Build-Pipeline), unterstützt Dark Mode |

## Funktionen

- **Startseite (`/start`):** Landet jede Lehrkraft nach dem Anmelden auf
  (Admins weiterhin auf `/admin`) — vier Kacheln zu Klassen-Verwaltung,
  Sitzpläne, Noteneingabe und Klassenleitung (`src/routes/start.js`,
  `views/start.ejs`).
- **Als App installierbar (PWA):** Knopf „App installieren" in der Kopfzeile (Android/Windows/Linux per
  Browser-Dialog, iOS mit Anleitung); Manifest und Service Worker in `static/pwa/`, Symbole in
  `static/icons/`. Der Service Worker cacht bewusst keine Seiten oder Noten. Braucht https.
- **Rollen:** Admin / Lehrkraft / Klassenleitung
- **Setup:** Beim ersten Start wird der erste Admin via `/setup` angelegt
- **LDAP/Active-Directory-Login:** optional, siehe Abschnitt „LDAP-Konfiguration"
  unten. Ist LDAP nicht konfiguriert, ändert sich am Verhalten nichts.
- **Externe Lehrkräfte ohne LDAP-Zugang:** Admin erzeugt Einladungslinks,
  Lehrkräfte wählen selbst Benutzername + Passwort (lokales Konto)
- **Notenverwaltung:** Klausuren, Unterrichtsleistungen (ULs) und schriftliche Leistungen,
  mit automatischer Gewichtung
- **Notentafel:** Live-Gesamtnoten via AJAX
- **Fehlzeiten:** Pro Halbjahr, drei Typen (entschuldigt/unentschuldigt/betrieblich),
  optional mit zweiter Schule (siehe unten)
- **CSV-Export:** Pro Klasse oder komplettes Schuljahr (UTF-8 BOM, Excel-freundlich)
- **Notenschlüssel:** IHK (1–6), BG (0–15) und SPA, zentral unter Admin → Notenschlüssel. Änderungen gelten
  ab dem laufenden Halbjahr: abgeschlossene Halbjahre rechnen mit der Fassung zu ihrem Ende, durch die
  Notenkonferenz gesperrte Noten mit der Fassung vom Zeitpunkt der Sperre (`notenschluessel_fassungen`,
  `csvRechner` in `src/notenschluessel.js`)

## Lokal starten

```bash
# Voraussetzungen: Node.js >= 20
npm install
npm start         # → http://localhost:3001
```

Beim ersten Start wirst du auf `/setup` geleitet und legst den Admin an.

### Tests

```bash
npm test
```

Deckt:
- **Notenberechnung** (gleiche Szenarien wie der Python-Smoketest)
- **End-to-End-Smoketest** (Setup → Klasse → Fach → Schüler/in → Notentafel → CSV)

### CLI: Admin direkt anlegen

```bash
node src/cli/seed-admin.js --username admin --display "T. Lehrer" --password geheim123
```

## LDAP-Konfiguration

Lehrkräfte können sich statt mit einem lokalen Passwort mit ihrer
LDAP/Active-Directory-Kennung anmelden. Das Vorgehen (Konfiguration,
Direkt-Bind vs. Service-Account, TLS) ist 1:1 aus `notentabellen-spa`
übernommen (`src/auth/ldap.js`).

### Konfigurationsquelle: Admin-Oberfläche oder Plesk-ENV-Variablen

Die LDAP-Konfiguration kann entweder direkt in der App unter
**Admin → LDAP-Einstellungen** eingetragen werden, oder wie bisher über
`LDAP_*`-Umgebungsvariablen in der Plesk-Node.js-UI. Ist unter
„LDAP-Einstellungen" eine LDAP-URL gespeichert, hat sie Vorrang — die
ENV-Variablen werden dann ignoriert (kein Mischen beider Quellen). Ohne
gespeicherte Einstellungen greifen wie gehabt die ENV-Variablen.

Das Service-Account-Passwort wird bei Eingabe über die Oberfläche
**verschlüsselt** in der DB abgelegt (AES-256-GCM, Schlüssel aus `SECRET`
abgeleitet — siehe `src/auth/secret-crypto.js`) und kann über die
Oberfläche **nicht wieder im Klartext angezeigt** werden; ein leeres
Passwort-Feld beim Speichern lässt ein bereits gesetztes Passwort
unverändert.

### Wer darf sich anmelden?

Zwei Modi, einstellbar unter Admin → LDAP-Einstellungen:

- **Ohne Auto-Provisioning (Standard):** Rollen/Konten kommen ausschließlich
  aus der lokalen DB. Eine LDAP-Anmeldung funktioniert nur für Konten, die
  der Admin vorher unter **Admin → LDAP-Import** angelegt hat (Verzeichnis
  durchsuchen oder LDAP-Kennung manuell eintragen → „Anlegen").
- **Mit Auto-Provisioning** (Haken „Anmeldung ohne Vorab-Import" unter
  Admin → LDAP-Einstellungen): Jede Person mit gültigen LDAP-Zugangsdaten
  kann sich anmelden — das Konto (Rolle „Lehrkraft", `auth_source = 'ldap'`)
  wird beim ersten erfolgreichen Login automatisch angelegt, ganz ohne
  Admin-Aktion. Da es sich um ein LDAP-Konto handelt, bekommt es sofort
  volles Selbstbedienungsrecht (siehe unten) — die Person kann direkt eigene
  Klassen anlegen. **Der Haken wirkt unabhängig davon, ob die LDAP-URL selbst
  in der DB oder per Plesk-ENV-Variable konfiguriert ist** — bei reiner
  ENV-Konfiguration reicht es, hier nur den Haken zu setzen und das Feld
  „LDAP-URL" leer zu lassen. Neu angelegte Konten erscheinen danach ganz
  normal in „Fächer und Lehrkräftezuordnung" auf der Klassenseite, sodass eine
  Klassenleitung sie zusätzlich gezielt einem Fach zuweisen kann. **Achtung:**
  Das gilt für jeden Bind, der zu Base-DN/Suchfilter passt — bei einem
  gemeinsamen Verzeichnis mit z. B. Schüler-Konten unbedingt Base-DN/Filter
  auf die Lehrkräfte-OU eingrenzen.

### Env-Variablen (Plesk-Node.js-UI → Umgebungsvariablen)

| Variable | Pflicht | Bedeutung |
|---|---|---|
| `LDAP_URL` | für LDAP-Login | z. B. `ldaps://dc01.schule.local:636`. Fehlt sie, ist LDAP komplett deaktiviert. |
| `LDAP_BASE_DN` | für LDAP-Login | Such-Basis, z. B. `DC=schule,DC=local` |
| `LDAP_USER_FILTER` | optional | Default `(sAMAccountName={{username}})` |
| `LDAP_BIND_USER_TEMPLATE` | Variante A | Direkt-Bind, z. B. `SCHULE\{{username}}` oder `{{username}}@schule.local` — kein Service-Account fürs Login nötig |
| `LDAP_BIND_DN` / `LDAP_BIND_PW` | Variante B, **immer** für den LDAP-Import | Service-Account. Wird für die Admin-Verzeichnissuche gebraucht, selbst wenn Login per Direkt-Bind läuft |
| `LDAP_LOGIN_ATTR` | optional | Default `sAMAccountName` |
| `LDAP_NAME_ATTR` | optional | Default `displayName` |
| `LDAP_TEACHER_SEARCH_FILTER` | optional | Filter für die Admin-Suche, `{{query}}` wird ersetzt |
| `LDAP_REQUIRED_GROUP` | optional | Nur Mitglieder dieser AD-Gruppe (Name oder DN, z. B. `AAD-LUL`) dürfen sich anmelden, auch über verschachtelte Gruppen; die Admin-Suche zeigt dann nur sie. Leer = keine Gruppenprüfung. Lässt sich die Mitgliedschaft nicht prüfen, wird nicht angemeldet. Auch in Admin → LDAP-Einstellungen einstellbar. |
| `LDAP_TLS_CA_PFAD` | optional | Pfad zur PEM-Datei der internen CA |
| `LDAP_TLS_REJECT_UNAUTHORIZED` | optional | `false` schaltet die Zertifikatsprüfung ab (nur Notlösung) |

Siehe `.env.example` für ein vollständiges Beispiel.

### Ablauf

1. ENV-Variablen in Plesk setzen, App neu starten.
2. Admin → **LDAP-Import** → Lehrkraft suchen → **„Als Lehrkraft anlegen"**.
3. Die Lehrkraft meldet sich künftig mit ihrer gewohnten LDAP-Kennung + AD-Passwort an.
4. Diagnose bei Problemen: `npm run ldap-test -- <benutzername> <passwort>` auf
   dem Server (zeigt die aufgelöste Konfiguration und den genauen Fehler).

Externe Lehrkräfte ohne LDAP-Konto laufen unverändert über den
Einladungslink (Admin → Einladungen) — beide Kontotypen (LDAP / lokal)
funktionieren parallel und sind in **Admin → Lehrkräfte** an der Spalte
„Quelle" zu erkennen.

## Anmeldung: Sitzungen & „Angemeldet bleiben"

### Sitzungsspeicher in SQLite statt im Arbeitsspeicher

Sitzungen (`@fastify/session`) liegen in der Tabelle `sessions` derselben
SQLite-Datenbank (`src/auth/sqlite-session-store.js`) statt im
Default-In-Memory-Store. Der Unterschied merkt man vor allem beim
Plesk-Deploy: Ein `npm-Installation` + `App neu starten` beendet den
Node-Prozess — mit dem alten In-Memory-Store wäre danach **jede**
angemeldete Person ohne Vorwarnung ausgeloggt gewesen. Mit dem
SQLite-Store übersteht eine Anmeldung den Neustart, solange die Sitzung
selbst noch nicht abgelaufen ist. Abgelaufene Zeilen werden beiläufig bei
jedem Login mit aufgeräumt, ein separater Cronjob ist nicht nötig.

**Neue Sitzung bei jeder Anmeldung:** Nach erfolgreichem Login (auch Setup und
Einladung) bekommt der Browser eine neue Sitzungs-ID, die bisherige wird
verworfen (Schutz gegen Session-Fixation). Das Weiterleitungsziel nach dem
Login (`?next=`) muss ein Pfad dieser Anwendung sein (`src/weiterleitung.js`;
Formen wie `/\evil.example` werden abgelehnt). Unter Admin → LDAP-Einstellungen
lassen sich beim Speichern alle laufenden Anmeldungen von LDAP-Konten beenden,
damit z. B. eine neue Gruppenprüfung sofort für alle gilt.

### Eigenes Passwort ändern

Lokale Konten (der Admin, über eine Einladung registrierte Lehrkräfte) ändern
ihr Passwort im Menü (☰) unter **„Passwort ändern"** (`/konto/passwort`). Das
aktuelle Passwort muss stimmen (Fehlversuche führen wie beim Login zu einer
Sperre), das neue braucht mindestens 8 Zeichen. Danach bleibt man im aktuellen
Browser angemeldet, alle anderen Sitzungen des Kontos werden beendet.
LDAP-Konten ändern ihr Passwort im Schulverzeichnis; für sie fehlt der Eintrag.

### Haken „Angemeldet bleiben" auf der Login-Seite

Die Login-Seite hat ein vorausgewähltes Kontrollkästchen **„Angemeldet
bleiben"**:

- **Gesetzt (Standard):** die Sitzung gilt **30 Tage**, statt wie bisher
  nur 12 Stunden — für den üblichen Fall, dass eine Lehrkraft ihr eigenes
  Gerät nutzt und sich nicht bei jedem Besuch neu anmelden möchte.
- **Entfernt:** wie bisher 12 Stunden Inaktivität, empfohlen auf einem
  fremden/gemeinsam genutzten Gerät.

Technisch wird dazu beim Login `request.session.cookie.maxAge` gesetzt
(`src/routes/auth.js`, Funktion `wendeSessionDauerAn`) — unabhängig davon,
ob die Anmeldung lokal per Passwort oder per LDAP (inkl. Auto-Provisioning)
erfolgt.

### Ratelimit gegen automatisiertes Durchprobieren von Passwörtern

`src/auth/login-ratelimit.js`, persistiert in der Tabelle `login_ratelimit`
(übersteht wie die Sitzungen einen App-Neustart):

- Die ersten beiden falschen Anmeldeversuche für einen Benutzernamen zeigen
  nur die normale Fehlermeldung.
- Der **3. Fehlversuch in Folge** sperrt weitere Anmeldeversuche für diesen
  Benutzernamen für **30 Sekunden** — unabhängig vom Passwort, also auch
  ein danach korrekt eingegebenes.
- Jeder weitere Fehlversuch **nach Ablauf** der vorherigen Sperre
  **verdoppelt** deren Dauer (30s → 60s → 120s → 240s → …,
  exponentieller Backoff). Eine erfolgreiche Anmeldung setzt den Zähler
  auf null zurück.
- Versuche **während** einer bereits aktiven Sperre zählen bewusst nicht
  zusätzlich und verlängern sie nicht — sonst ließe sich ein fremdes Konto
  durch bloßes Weiter-Versuchen beliebig lange sperren.
- Der Schlüssel ist der eingegebene Benutzername (klein geschrieben,
  getrimmt) — unabhängig davon, ob er überhaupt existiert, damit sich auch
  das Erraten von Benutzernamen nicht per Skript durchprobieren lässt.
  Technische Fehler (z. B. LDAP-Server nicht erreichbar) zählen nicht als
  Fehlversuch, nur tatsächlich falsche Zugangsdaten.

## Datenbank-Verschlüsselung

Die komplette SQLite-Datei liegt verschlüsselt auf der Platte (SQLCipher
über `better-sqlite3-multiple-ciphers`, ein Drop-in-Ersatz für
`better-sqlite3` mit identischer API) — nicht nur einzelne Felder. Das
schützt die Datenbankdatei selbst und jedes Backup davon, z. B. falls
mehrere Personen Zugriff auf den Server haben. **Nicht** geschützt ist,
wer bereits Zugriff auf den laufenden Prozess bzw. dessen
Umgebungsvariablen hat — der käme über `DB_ENCRYPTION_KEY` ohnehin an die
Klardaten.

- **Schlüssel:** eigene ENV-Variable `DB_ENCRYPTION_KEY` (unabhängig von
  `SECRET`, damit sich beide getrennt setzen lassen). **Immer
  erforderlich** — ohne sie startet die App gar nicht erst, mit einem
  Hinweis auf der Konsole. Das hängt bewusst *nicht* an `NODE_ENV`: die
  Variable wird auf einem Plesk-Server schnell einmal vergessen, und ein
  Ersatzschlüssel aus dem Quelltext hätte die Verschlüsselung dann still
  wertlos gemacht. Einzige Ausnahme ist die Testsuite (`NODE_ENV=test`),
  die ohnehin nur temporäre Wegwerf-Datenbanken anlegt.
- **Bestehende, noch unverschlüsselte Installationen** werden beim ersten
  Start nach dem Update **automatisch und ohne Datenverlust** migriert
  (`migriereZuVerschluesselt()` in `src/db.js`): alle Tabellen + Daten
  werden in eine neue, verschlüsselte Datei kopiert, deren Zeilenzahlen
  gegen das Original geprüft und erst dann an die Stelle der
  Klartext-Datei geschoben (ein einzelner, atomarer `rename`). Scheitert
  irgendetwas davor, bleibt die alte Datei unverändert liegen und der
  Start bricht mit dem echten Fehler ab. Ein zweiter Start migriert nicht
  erneut. **Vor dem Update trotzdem einmal von Hand sichern** (siehe
  Backup) — die Klartext-Datei wird ersetzt, es bleibt bewusst keine
  unverschlüsselte Kopie daneben liegen: die hätte jedes Backup des
  Datenverzeichnisses mitgenommen und die Verschlüsselung damit praktisch
  aufgehoben.
- **Von einer früheren Version dieser Migration** kann noch eine Datei
  `noten.sqlite3.vor-verschluesselung.bak` im Datenverzeichnis liegen. Sie
  enthält **alle Daten im Klartext**; die App weist bei jedem Start darauf
  hin. Nach der Prüfung, dass alles läuft, löschen.
- **Anwendungscode bleibt unverändert:** Da die Verschlüsselung auf
  Datei-Ebene passiert, sieht jede SQL-Abfrage (Sortierung, Suche, Export
  …) weiterhin normalen Klartext — kein Risiko, eine Stelle im Code zu
  übersehen und dort unverschlüsselte Daten zu erzeugen.
- **`DB_ENCRYPTION_KEY` niemals verlieren oder zusammen mit dem Backup der
  `.sqlite3`-Datei ablegen** — ohne ihn ist die Datenbank unwiederbringlich
  unlesbar.

## Fehlzeiten: optionale zweite Schule

Manche Schüler/innen werden an zwei Schulen unterrichtet (z. B. duales
Modell) — dann müssen Fehlzeiten an beiden Schulen erfasst werden. Auf der
Fehlzeiten-Seite einer Klasse kann die Klassenleitung/der Admin den Haken
„Schüler/innen werden an zwei Schulen unterrichtet" setzen. Danach bekommt
jede Fehlzeitenart (entschuldigt/unentschuldigt/betrieblich) zwei
Stunden-Spalten (Schule 1 / Schule 2) plus eine live berechnete Summe. Ohne
den Haken bleibt die Ansicht wie bisher (eine Spalte je Typ) — das ist rein
optional pro Klasse.

### Notizen je Schüler/in (Klassenleitungsseite)

Statt einem Notiz-Textfeld je Fehlzeitenart (drei pro Zeile, unübersichtlich)
gibt es auf der Fehlzeiten-Seite jetzt genau **einen „📝 Notizen"-Button je
Schüler/in**. Er öffnet einen Dialog (natives `<dialog>`-Element) mit einem
gemeinsamen, chronologischen Notizbuch für diese Person: alle bisherigen
Einträge werden mit Autor/in und Zeitstempel angezeigt, jede Klassenlehrkraft
der Klasse (Klassenleitung **und** Co-Klassenlehrkraft) kann unten einen
neuen Eintrag hinzufügen. Bestehende Einträge werden nie überschrieben
(`schueler_notizen`-Tabelle, Verlauf statt ein einzelnes Feld). Das ist
bewusst **unabhängig** von den Notizen, die bei der Notenbesprechung zu
einem Fach/Halbjahr eingetragen werden können (`notenbesprechung_notizen`).
Das alte, pro Fehlzeitenart gespeicherte `fehlzeiten.notiz`-Feld wird nicht
mehr im UI angezeigt oder befüllt — vorhandene Altdaten bleiben aus
Bestandsschutz in der Datenbank erhalten, gehen also nicht verloren, sind
aber nicht mehr sichtbar/editierbar.

## Schuljahre: Format, Sortierung und "aktuelles" Schuljahr

Schuljahre folgen im Admin-Bereich (`/admin`, „Schuljahr anlegen") zwingend
dem Schema **„YYYY/YY"**, wobei die zweite Zahl immer (YYYY + 1) modulo 100
ist (z. B. `2025/26`, am Jahrhundertwechsel `2099/00`) — jedes andere
Format wird abgelehnt (`src/schuljahr-utils.js`, `parseSchuljahr`/
`istGueltigesSchuljahrFormat`). Das ist keine reine Formsache: alle Listen
und Auswahlfelder (Admin-Dashboard, Klassen-Übersicht, Klassen-Übertragung)
sortieren Schuljahre über `sortiereSchuljahreAbsteigend` nach
dem **tatsächlichen Startjahr**, nicht nach der Reihenfolge, in der sie
angelegt wurden. Wird ein vergangenes Schuljahr nachträglich erfasst (z. B.
weil es beim Ersteinrichten vergessen wurde), landet es dadurch immer an
der chronologisch richtigen Stelle — nie oben in der Liste und nie mit dem
„(aktuell)"-Hinweis im Admin-Dashboard, der ausschließlich über das
heutige Kalenderdatum ermittelt wird (deutsches Schuljahr läuft ca.
August–Juli, siehe `aktuellesStartjahr()`).

## Klassen über mehrere Schuljahre, Halbjahre und Endnoten

Eine Klasse läuft vom **Einschulungs- bis zum Abschlussschuljahr**
(`klassen.einschulung_jahr`/`abschluss_jahr`, Startjahre; einstellbar als
„Einschulungsjahr festlegen" auf der Klassenseite bzw. unter „Laufzeit der
Klasse" im Klassenleitungsbereich, jeweils mit der **Anzahl Jahre**, z. B. 2
oder 3). Die frühere Funktion „Klasse ins nächste Schuljahr übertragen" gibt
es nicht mehr. Ohne Angabe gilt
die Standarddauer: BG/IHK drei Jahre, SPA zwei Jahre. Die **Halbjahre** werden
über die Laufzeit durchgezählt (`1. Halbjahr` … `N. Halbjahr`, siehe
`src/klassen-jahre.js`); die Schlüssel sind weiterhin Texte, sodass
bestehende Daten gültig bleiben. Ohne Halbjahres-Parameter öffnen sich Seiten
im **aktuellen Halbjahr** nach Datum (in Tests ist „heute" eingefroren,
`NOTEN_HEUTE` überschreibt es).

- **Fächer je Halbjahr:** `faecher.halbjahre` (JSON, NULL = alle) legt fest,
  in welchen Halbjahren ein Fach gilt (Haken beim Anlegen, später änderbar).
- **Keine Halbjahre mit Daten entfernen:** Weder die Laufzeit einer Klasse noch
  die Halbjahre eines Fachs lassen sich so ändern, dass Halbjahre mit
  Eintragungen wegfallen — gezählt werden Klausuren, Unterrichtsleistungen,
  Termine der Datumstabelle, direkte Endnoten und SPA-Noten, bei der Laufzeit
  zusätzlich Fehlzeiten (`halbjahreMitDaten`/`halbjahreMitDatenInKlasse` in
  `src/unterfaecher.js`).
- **Direkte Endnote:** `halbjahr_endnoten` (je Fach, Person, Halbjahr; Zahl oder
  `ntg`) ersetzt die berechnete Halbjahresnote. Fachseite: Button „Direkte
  Endnoteneingabe"; Klassenleitung: Reiter „Endnoten (Direkteingabe)" für
  vergangene Halbjahre. Eine Notenkonferenz-Sperre muss vorher aufgehoben werden.
- **Fächer-Vorlagen:** Auf der Klassenseite lassen sich Fächer samt Unterfächern,
  Halbjahren, Gewichten und Verrechnung als Vorlage speichern (je Lehrkraft und
  Notenschlüssel, Tabellen `fach_vorlagen`/`fach_vorlagen_faecher`) und bei neuen
  Klassen importieren -- ohne Lehrkraftzuordnung.
- **Verrechnung:** `faecher.verrechnung` (JSON `{ "1": 50 }`) = Prozent der
  Note aus Halbjahr n, die in Halbjahr n+1 einfließen (Einstellung je Fach auf
  der Klassenseite, einklappbarer Abschnitt oberhalb der Fächer, Dialog je Fach;
  nicht für Unterfächer). SPA-Fächer stellen sie einzeln auf ihrer Fachseite ein
  (Leistungspunkte des Vorhalbjahres). Fächer ohne eigene Einstellung nutzen
  die ältere Klassen-Vorgabe `klassen.verrechnung` (nicht SPA).
- **SPA:** Die Fachseite ist die normale Noteneingabe (Klausuren/Unterrichtsleistung
  in Punkten); die SPA-Tabelle mit Komponenten/Vorwerten ist die „Direkte
  Endnoteneingabe" (`?ansicht=endnoten`).
- Die früheren **historischen Halbjahre** gibt es nicht mehr; beim Start einer
  Bestandsdatenbank werden ihre Tabellen und rein historische Fächer entfernt.

## Klassen selbst anlegen (ohne Admin-Zuweisung)

Lehrkräfte mit **LDAP-Zugang** (also von der Schule verwaltete Konten) können
unter **„Klassen-Verwaltung"** eigene Klassen in einem bestehenden Schuljahr
anlegen — eine vorherige Zuweisung durch den Admin ist nicht nötig. Beim
Anlegen eines Fachs wird die erstellende Lehrkraft automatisch diesem Fach
zugewiesen (sieht es sofort in der eigenen Notentafel). Das Formular „Neue
Klasse anlegen" ist standardmäßig eingeklappt (`<details>`), damit die
Felder nur bei Bedarf erscheinen.

**Der beim Anlegen gewählte Notenschlüssel (IHK/BG) steht danach fest** —
für die Klassenleitung gibt es bewusst keine Möglichkeit, ihn nachträglich
zu ändern (Fehleingaben würden sonst leicht unbemerkt die Berechnung
bereits eingetragener Noten verfälschen). Nur der Admin kann ihn im
Ausnahmefall über `/admin/klassen/:id/notenschluessel` korrigieren — dabei
greift dieselbe Absicherung gegen einen Notenschlüssel-Mix bei
klassenübergreifenden Kursen wie beim Hinzufügen von Teilnehmer/innen
(siehe unten, `pruefeNotenschluesselWechsel` in `src/fach-teilnehmer.js`).

**Über einen Einladungslink registrierte ("externe") Konten haben dieses
Selbstbedienungsrecht bewusst NICHT** (`userDarfSelbstKlasseAnlegen` in
`src/auth.js`, geprüft anhand `auth_source`: `'ldap'` vs. `'lokal'`) — sie
sehen an derselben Stelle nur einen Hinweis, sich von einer Klassenleitung
oder dem Admin einem Fach zuweisen zu lassen. Das gilt für `POST
/teacher/klassen/neu` und die Verknüpfungsanfrage bei Namenskollisionen
(`/teacher/klassen/:id/verknuepfen`) gleichermaßen — beide sind letztlich
Wege, sich selbst Zugriff auf ein Fach zu verschaffen, ohne dass jemand
anders das explizit entschieden hat.

Schuljahre selbst legt weiterhin nur der Admin an (Admin → Dashboard). Auf
„Klassen-Verwaltung" werden die vorhandenen Klassen in **Reitern je Schuljahr**
angezeigt (`.reiter`/`.reiter-panel`, reines Client-Side-Umschalten ohne
Neuladen) — das aktuelle Schuljahr steht dabei immer ganz links, alle
anderen folgen absteigend nach Startjahr (`sortiereSchuljahreFuerReiter`
in `src/schuljahr-utils.js`). Ein nachträglich erfasstes, vergangenes
Schuljahr landet dadurch am Ende der Reiter statt ganz vorne.

**Keine doppelten Schüler-Einträge:** Egal ob per Einzeleingabe,
Sammel-Einfügen oder CSV-Upload — vor jedem Anlegen prüft
`src/schueler-utils.js` (`fuegeSchuelerHinzuFallsNeu`), ob in der Klasse
bereits jemand mit demselben Nachnamen/Vornamen existiert (Groß-/
Kleinschreibung und Leerzeichen am Rand spielen dabei keine Rolle). Ein
erneuter Import oder ein zweiter Klick auf „Hinzufügen" legt niemanden
doppelt an; betroffene Namen werden als „bereits vorhanden" übersprungen
und das per Flash-Meldung/Ergebnisseite rückgemeldet.

### Klassenleitung (selbst eintragen, nicht nur Admin)

Solange eine Klasse noch keine Klassenleitung hat, kann sich **jede
Lehrkraft mit eigenem Fach in der Klasse** auf der Klassenseite selbst als
**Klassenleitung** eintragen (`userDarfSichAlsKlassenleitungEintragen` in
`src/auth.js`) — egal, ob sie das Fach angelegt hat, beigetreten ist oder
sich in ein freies Fach eingetragen hat. Ohne eigenes Fach erscheint statt
des Knopfs der Hinweis, zuerst ein Fach anzulegen. Wer sich selbst
eingetragen hat, steht für alle sichtbar mit „selbst eingetragen am …" in
der Klassenleitungs-Zeile. Danach trägt die Klassenleitung weitere Personen
selbst ein; der Admin kann das für jede Klasse. Als Klassenleitung:

- kann sie weitere Fächer anlegen,
- kann sie **andere Lehrkräfte** Fächern dieser Klasse zuordnen — bisher
  ging das nur über Admin → Zuweisungen, jetzt zusätzlich direkt auf der
  Klassenseite,
- sieht sie in der **Halbjahresübersicht** die zuletzt synchronisierten
  Noten aller Fächer der Klasse (siehe unten) — **nicht** live die
  Notentafeln der einzelnen Fachlehrkräfte, das bleibt bewusst diesen
  vorbehalten.

Jede Lehrkraft sieht die Live-Notentafel weiterhin nur für Fächer, die sie
selbst angelegt hat oder denen sie zugewiesen wurde — auch die
Klassenleitung nicht ausgenommen.

**Co-Klassenlehrkraft:** Eine bestehende Klassenleitung kann auf der
Klassenseite (Abschnitt „Klassenleitung") weitere Personen als
gleichberechtigte Co-Klassenlehrkraft eintragen (und wieder entfernen).
Diese haben danach exakt dieselben Rechte — insbesondere Zugriff auf die
Klassenleitungsseite und damit auf die Fehlzeiten-Pflege —, da die
Berechtigungsprüfung (`userIstKlassenlehrer`) ohnehin schon jede Person in
der `klassenleitung`-Tabelle als vollwertige Klassenleitung behandelt.

### Löschschutz: keine Noten anderer Lehrkräfte vernichten

Ein Fach, eine Person oder eine Klasse zu löschen entfernt alle zugehörigen
Noten unwiderruflich. Die Klassenleitung (bzw. die erstellende Lehrkraft,
solange es keine Klassenleitung gibt) darf deshalb nur löschen, woran
**keine Noten anderer Lehrkräfte** hängen (`src/loeschschutz.js`):

- **Fach:** ohne Noten, oder sie ist die einzige zugeordnete Lehrkraft.
  Ein Fach mit Noten, aber ohne Lehrkraft (z. B. nach entfernter
  Zuordnung) gilt als fremd — auch unter „Fächer ohne Lehrkraft".
- **Klasse:** nur, wenn jedes ihrer Fächer nach dieser Regel löschbar ist.
- **Schüler/in:** nur ohne Noten in Fächern anderer Lehrkräfte — sonst
  „Abgang" eintragen (die Noten bleiben erhalten).

Alles andere löscht nur der Admin; die Fehlermeldung nennt die betroffenen
Fächer.

### Sammelklasse „Ohne Klasse" und Versetzen

Beim Löschen einer Klasse wandern ihre Schüler/innen (nur die Person) in
die Sammelklasse „Ohne Klasse" des Schuljahres. Die Sammelklasse
**verwaltet nur der Admin** — wer eine Klasse löscht, wird nicht ihre
Klassenleitung (sonst sähe er die Noten aller dort geparkten Personen).
Lehrkräfte holen Personen über **„Aus Ohne Klasse übernehmen"** in eine
Klasse, die sie selbst verwalten.

**Versetzen** verlangt das Verwaltungsrecht an der bisherigen **und** an
der neuen Klasse; „Ohne Klasse" ist als Ziel immer erlaubt. Die
Auswahlliste zeigt nur Klassen, in die man versetzen darf.

### Externe Lehrkräfte einladen (`/teacher/einladungen`)

Nicht mehr nur der Admin (`/admin/einladungen`), sondern **jede
Klassenleitung** kann Einladungslinks für externe Lehrkräfte erzeugen
(`istIrgendeineKlassenleitung` in `src/auth.js` — jede Person mit
mindestens einem Eintrag in `klassenleitung`/`klassen_lehrkraefte`, oder
der Admin). Der Nav-Link „Einladungen" erscheint nur, wenn das zutrifft.

Über so einen Link registriert sich die eingeladene Person **sofort
selbst** mit eigenem Benutzernamen/Passwort — keine Freischaltung durch
den Admin nötig, das Konto ist direkt einsatzbereit (genau wie bei den
bisherigen Admin-Einladungen). Der entscheidende Unterschied liegt in den
**Rechten**: ein so entstandenes Konto (`auth_source = 'lokal'`) bekommt
**kein** Selbstbedienungsrecht (siehe oben) — es kann ausschließlich in
Fächern Noten eintragen, denen es von einer Klassenleitung oder dem Admin
explizit zugewiesen wurde (Klassenseite → „Fächer und Lehrkräftezuordnung" oder als
Co-Klassenlehrkraft). Lehrkräfte mit LDAP-Zugang sind davon nicht
betroffen und behalten ihr volles Selbstbedienungsrecht.

Jede Klassenleitung sieht und verwaltet dabei nur ihre **eigenen**
erzeugten Einladungen (`created_by_id`) — der Admin sieht weiterhin alle
unter `/admin/einladungen`.

### Namenskollisionen: automatischer Beitritt statt Verknüpfungsanfrage

Legt jemand eine Klasse mit einem Namen an, der in diesem Schuljahr schon
vergeben ist, entsteht **keine zweite, doppelte Klasse**. Stattdessen
(`src/klassen-verknuepfung.js`, `POST /teacher/klassen/:id/verknuepfen`):

- Ist die bestehende Klasse noch mit niemandem verbunden (z. B. eine leere,
  vom Admin angelegte Hülle), bekommt die anfragende Person sofort Zugriff
  mit dem von ihr genannten Fach — unabhängig vom Freigabe-Haken.
- Ist die Klasse bereits mit Personen verbunden UND beim Anlegen für
  **„Automatisch für andere Lehrkräfte freigeben"** markiert
  (`klassen.offen_fuer_beitritt`, per Checkbox beim Anlegen gesetzt, danach
  auf der Klassenseite als Klassenleitung jederzeit umschaltbar), bekommt
  die anfragende Person ebenfalls sofort Zugriff — ohne dass jemand
  zustimmen muss. Das genannte Fach wird angelegt (falls es das noch nicht
  gibt) und ihr zugewiesen; existiert es in dieser Klasse schon, wird sie
  stattdessen diesem bestehenden Fach hinzugefügt (kein doppeltes Fach).
- Ist die Klasse verbunden und NICHT freigegeben, wird der Beitritt
  abgelehnt — mit dem Hinweis, die Klassenleitung oder den Admin um eine
  Zuweisung zu bitten.

Ersetzt eine frühere Verknüpfungsanfrage mit Einstimmigkeitszwang aller
bereits verbundenen Personen (siehe Git-Historie) — die brauchte für den
eigentlich häufigen Fall (dieselbe Klasse, ein zweites Fach von einer
anderen Lehrkraft) unnötig lange.

### Klasse anlegen: vorhandenen Namen wählen oder neu anlegen

Das Formular „Neue Klasse anlegen" ist als **Register** aufgeteilt:
„Vorhandene Klasse wählen" (ein `<select>` mit allen bereits im System
verwendeten Klassennamen, schuljahresübergreifend — für konsistente
Schreibweise, z. B. immer „12BFI1" statt mal „12 BFI 1") und, als jeweils
letztes Register, „Neue Klasse anlegen" mit freiem Textfeld für einen
Namen, der noch nirgends vorkommt. Beide Register senden an denselben
Endpunkt (`POST /teacher/klassen/neu`) — der Name kommt nur aus
unterschiedlichen Eingabefeldern.

Ein früherer Import direkt aus WebUntis wurde wieder entfernt: die
inoffizielle API lieferte am BBZ RD-Eck keine Schülerlisten (siehe
Git-Historie für Details) und war absehbar nicht zuverlässig genug für den
produktiven Einsatz. Klassen und Schüler/innen anlegen läuft daher
ausschließlich über die Formulare auf dieser Seite: Einzeleingabe,
Sammel-Einfügen (Textfeld, eine Zeile je Person) oder **CSV-Datei-Upload**
(`POST /teacher/klassen/:id/schueler/csv`, `src/csv-import.js`) — eine
Spalte Nachname und eine Vorname, mit oder ohne Kopfzeile, Semikolon/
Komma/Tab als Trennzeichen wird automatisch erkannt, z. B. für eine von
Hand aus WebUntis oder einer anderen Schulverwaltungssoftware exportierte
Liste. Dieser eine Endpunkt akzeptiert bewusst `multipart/form-data` in
einem eigenen, gekapselten Fastify-Plugin-Scope (`@fastify/busboy` statt
eines global registrierten Multipart-Plugins) — alle übrigen Formulare der
App bleiben unverändert bei `application/x-www-form-urlencoded`.

### Klassenübergreifende Kurse (Teilnehmerliste statt eigener Fake-Klasse)

Manche Fächer/Kurse setzen sich aus Schüler/innen **mehrerer Klassen**
zusammen, jeweils nur mit einem Teil davon (z. B. ein Wahlkurs mit
Teilnehmenden aus 10A und 10B). Damit die Kurslehrkraft dafür **keine**
eigene Klasse anlegen muss und die jeweils **eigene** Klassenleitung die
Note trotzdem synchronisiert sieht, hat jedes Fach eine explizite
Teilnehmerliste (`fach_teilnehmer`, `src/fach-teilnehmer.js`) statt implizit
"alle Schüler/innen der Klasse":

- Ein Fach bleibt an eine **Heimat-Klasse** gebunden (Anlegerecht,
  Notenschlüssel-Vorschlag). Beim Anlegen wird die Teilnehmerliste
  automatisch mit allen aktuellen (und später neu hinzukommenden)
  Schüler/innen dieser Klasse vorbefüllt — für ein normales Fach ändert
  sich dadurch nichts.
- Auf der Klassenseite („Klassen-Verwaltung", Button 👥 am Fach; bei Kursen in der
  Kursliste) lässt sich die Liste anpassen: einzelne Personen entfernen, oder
  über **Suche** (Name ODER Klassenname, über alle Klassen desselben
  Schuljahres) weitere hinzufügen. Das darf jede Lehrkraft der Klasse, solange
  sich niemand als Klassenleitung eingetragen hat; danach nur noch die
  Klassenleitung. In der Noteneingabe gibt es diese Verwaltung nicht mehr.
- **Absicherung gegen gemischten Notenschlüssel:** Eine Person aus einer
  Klasse mit abweichendem Notenschlüssel (IHK/BG) lässt sich nicht
  hinzufügen — die Fehlermeldung sagt das explizit, statt Klausurpunkte
  inkompatibel zu mischen.
- **Manuelles Anlegen** (zweites Register, für Personen, die noch gar
  nicht im System sind): Nachname, Vorname und **Klasse sind alle drei
  Pflicht**. Existiert die angegebene Klasse im Schuljahr des Fachs noch
  nicht, wird sie automatisch als leere Hülle mit demselben
  Notenschlüssel wie das Fach angelegt (ein Notenschlüssel-Konflikt kann
  dadurch gar nicht erst entstehen) — findet später die tatsächliche
  Klassenleitung zu dieser Klasse, kann sie sich dort direkt als
  Klassenleitung eintragen und muss nur noch die übrigen Schüler/innen
  ergänzen, statt bei null anzufangen.
- Die Klassenleitungs-Halbjahresübersicht, der Konferenzmodus, der
  Sync-Mechanismus und die Fachabschlussnote richten sich alle nach dieser
  Teilnehmerliste statt nach der Heimat-Klasse (`ladeFaecherFuerKlassenleitung`/
  `ladeFaecherFuerSchueler` in `src/noten-service.js`) — die **eigene**
  Klassenleitung jeder teilnehmenden Person sieht die synchronisierte Note
  also unabhängig davon, welche Klasse das Fach administrativ „besitzt".
  Ebenso richtet sich eine Notensperre (Notenkonferenz) immer nach der
  **eigenen** Klasse einer Person, nicht nach der Heimat-Klasse des Fachs.

### Noten-Sync statt Live-Zugriff für die Klassenleitung

Die Klassenleitung sieht **nie** die Live-Notentafel fremder Fächer — nur
die Lehrkraft, die einem Fach zugewiesen ist, kann dort Noten eintragen und
sehen. Damit die Klassenleitung trotzdem zum Halbjahresende einen Überblick
bekommt, synchronisiert jede Lehrkraft ihr Fach selbst:

- **„Jetzt synchronisieren"**-Button auf der Fachseite: überträgt den
  aktuellen Notenstand (Gesamtnote je Schüler/in, aktuelles Halbjahr) in
  einen für die Klassenleitung sichtbaren Sync-Stand.
- **Haken „automatisch mit Klassenleitung synchronisieren"**: ist er
  gesetzt, löst jede Notenänderung in diesem Fach sofort einen Sync aus,
  statt dass die Lehrkraft manuell auf den Button klicken muss.

Ohne einen der beiden Wege bleibt eine Lehrkraft für dieses Fach für die
Klassenleitung auf dem letzten synchronisierten Stand (oder „noch nie
synchronisiert") — eine permanente Live-Kontrolle durch die Klassenleitung
ist bewusst nicht möglich.

### Halbjahresübersicht (Klassenleitung/Admin)

Unter **Klasse → Halbjahresübersicht** sieht die Klassenleitung für das
gewählte Halbjahr eine Tabelle Schüler/in × Fach mit dem jeweils zuletzt
synchronisierten Stand, dem Zeitpunkt der letzten Synchronisierung je Fach,
einem Notenschnitt je Schüler/in (Durchschnitt über alle synchronisierten
Fächer), und — per Knopfdruck aufklappbar — allen Notizen aus
Notenbesprechungen/Notenkonferenzen (siehe unten) als Vorbereitung für
Halbjahresgespräche.

### Beratungszettel zur mündlichen Prüfung (SPA)

In der **Zeugnisübersicht** einer SPA-Klasse (4. Halbjahr) erzeugt der Knopf
**🖨️ Beratungszettel mündliche Prüfung** das amtliche Formular „Notenbekanntgabe
und Erklärung des Prüflings zur mündlichen Prüfung“ als Word-Dokument — ein
Blatt je Prüfling (drei Seiten: Vorderseite, Rückseite mit § 19 BS-PrüVO,
Erklärung nach § 20 (5)), Seitenzählung je Blatt neu beginnend.

Die Werte kommen aus derselben Berechnung wie das Abschlusszeugnis
(`zeugnisMitQuellen()`): **Vornote** aus den Zeugnispositionen, **schriftlich**
aus dem Prüfungsblock. „mündlich“ und „Abschl.“ bleiben leer, weil sie erst nach
der mündlichen Prüfung entstehen. Die Fachtabelle des Formulars wird über den
WinSchool-Code seiner Kopfzelle angesprochen (`BFSDE`, `SA21`, …), nicht über
Spaltennummern — eine geänderte Spaltenreihenfolge im Formular ändert nichts an
der Zuordnung (`src/beratungszettel.js`, Vorlage
`assets/beratungszettel-vorlage.docx`).

Bewusst eng gefasst: nur **SPA-Klassen** (alle anderen Notenschlüssel → 404) und
nur die **Klassenleitung** bzw. der Admin (sonst 403) — die Route prüft beides
selbst, der Knopf ist zusätzlich an derselben Bedingung ausgeblendet.

## Kacheloptik für Übersichtsseiten & Theme-Umschalter

### Kacheloptik (`.klasse-liste`/`.kachel-*` in `static/css/app.css`)

Alle reinen **Übersichts-/Listenseiten** — Seiten, die im Kern „eine Liste
von Dingen zum Anklicken" sind — verwenden ein einheitliches Kachel-Layout
(`<ul class="klasse-liste">`, je Eintrag ein `<li>` mit `.kachel-zeile`
(Icon + Titel), optional `.kachel-sub` (Untertext) und `.kachel-aktionen`
(Aktionen-Zeile)) statt einer klassischen Tabelle:

- Admin-Dashboard (Schuljahre), Schuljahr-Detailseite (Klassen),
  Klassenleitung-Dashboard, Sitzplan-Übersicht, Lehrkraft-Dashboard
  (Fächer je Klasse), Klassen-Übersicht der Lehrkraft.

**Bewusst nicht umgestellt** sind Tabellen mit tatsächlicher
Dateneingabe/-bearbeitung (Notentafel, Fehlzeiten-Pflege, Schüler- und
Fächer-Verwaltungstabellen) — dort bleibt die kompakte, tabellarische
Darstellung erhalten, da sie für Zeilen-für-Zeilen-Bearbeitung besser
geeignet ist als Kacheln.

### Menü (☰) in der Kopfzeile

Die Kopfzeile zeigt nur den Namen der Anwendung und den Menü-Button. Alle
Optionen — Navigation, Name/Rolle, „Passwort ändern", Abmelden, „App
installieren" und der Farbschema-Umschalter — liegen im aufklappbaren Menü
(auf jeder Bildschirmbreite gleich). Es schließt mit erneutem Klick auf ☰,
Escape, einem Klick daneben oder nach Wahl eines Links.

### Theme-Umschalter: System/Hell/Dunkel

Oben rechts im Kopfbereich (auch ohne Anmeldung, z. B. auf `/setup` oder der
Login-Seite, da es eine Geräte- und keine Kontoeinstellung ist) lässt sich
das Farbschema umschalten:

- 🖥️ **System** (Standard): folgt der Betriebssystem-/Browser-Einstellung
  (`prefers-color-scheme`).
- ☀️ **Hell** / 🌙 **Dunkel**: erzwingt das jeweilige Schema unabhängig von
  der Systemeinstellung.

Technisch steuert das `data-theme="light"|"dark"` am `<html>`-Element
(fehlt das Attribut, gilt „System"), gespeichert in `localStorage`
(`theme-pref`) — rein browserseitig, kein Serverkontakt, keine Cookie- oder
Konto-Bindung. Ein kleines, blockierendes `<script>` ganz am Anfang von
`<head>` (vor dem CSS-`<link>`, siehe `views/partials/layout.ejs`) liest den
gespeicherten Wert und setzt das Attribut synchron, bevor überhaupt etwas
gerendert wird — ohne das würde beim Laden kurz das falsche Schema
aufblitzen (Flash of Wrong Theme).

## Noteneingabe (vormals „Fächer")

Die Notentafel eines Fachs (jetzt „Noteneingabe" genannt) ist neu
strukturiert:

- **Notenübersicht** oben, direkt unter den Halbjahr-Reitern: eine Tabelle
  mit allen Schüler/innen sowie den berechneten Werten **Unterrichtsleistung** (aus den
  Unterrichtsleistungen), **Schriftliche Note** (aus den Klausuren) und
  **Gesamtnote**.
- Darunter zwei **Reiter** (nebeneinander liegende Buttons) „Klausuren" und
  „Unterrichtsleistungen". In jedem Reiter können Klausuren/ULs angelegt
  werden; jede bekommt eine eigene Tabelle mit allen Schüler/innen zur
  Punkteeingabe. Die daraus berechnete Note fließt live (ohne Neuladen) in
  die Notenübersicht oben.
- Gibt es mehrere Klausuren bzw. mehrere Zusatzleistungen, erscheinen sie
  innerhalb ihres Reiters als eigene **Unter-Reiter** (z. B. „Klausur 1" /
  „Klausur 2" nebeneinander) statt als gestapelte Karten untereinander —
  immer nur eine Klausur/Zusatzleistung ist sichtbar. Die Auswahl wird wie
  bei den Hauptreitern je Fach in `localStorage` gemerkt, damit sie nach
  einem Formular-Speichern (voller Seiten-Reload) erhalten bleibt.

### Unterrichtsleistung: Datumstabelle + Zusatzleistungen

Der Reiter „Unterrichtsleistung" hat zwei Bereiche:

- **Datumstabelle**: eine Spalte je Unterrichtstermin (per „+ Datum
  hinzufügen" angelegt), eine Note je Schüler/in **ohne Einzelgewichtung** —
  gedacht für z. B. eine Note pro Unterrichtsstunde. Der
  Durchschnitt aller eingetragenen Noten (Spalte „Ø") bildet die Basis der
  Unterrichtsleistungsnote.
- **Zusatzleistungen** (technisch weiterhin die bisherigen
  „Unterrichtsleistungen" — Name, Teilaufgaben/Punkte, eigene Gewichtung):
  zusätzliche, einzeln benotete Leistungen wie Präsentationen. Die
  Gewichtung gilt als **Anteil an der Unterrichtsleistung** (nicht der
  Gesamtnote) — der Rest bis 100 % dieses Anteils entfällt automatisch auf
  die Datumstabelle. Beispiel: Unterrichtsleistung zählt 60 % der
  Gesamtnote, eine Präsentation bekommt 10 % Gewichtung → die Präsentation
  zählt 10 % der 60 %, die Datumstabelle die restlichen 90 % der 60 %.
  Ohne Gewichtung zählt eine Zusatzleistung nicht mit (kein
  Auto-Verteilen mehr wie früher bei „Unterrichtsleistungen" — eine neu
  angelegte Zusatzleistung startet bei 0 %, bis die Lehrkraft ihr
  ausdrücklich einen Anteil gibt). Ist die Datumstabelle leer, zählen nur
  die Zusatzleistungen (untereinander normiert), analog zur bestehenden
  „nur tatsächlich Vorhandenes zählt"-Logik bei Klausuren/Gesamtnote.

Die früheren „Manuellen Noten" (Reiter, Spalten, CSV-Felder; flossen nie in die
Berechnung ein) sind entfernt -- direkte Noten trägt man jetzt über die
„Direkte Endnoteneingabe" ein. Bereits gespeicherte alte Einträge bleiben nur
in der Datenbank (Tabelle `noten`) liegen.

### Notenbesprechungsmodus

Über „🗣 Notenbesprechung starten" auf der Noteneingabe-Seite gelangt man in
einen Modus, der immer nur **eine** Schüler/in mit ihren/seinen Noten,
Punkten und Klausuren/ULs zeigt. Mit „← Zurück" / „Weiter →" wechselt man
zur vorherigen/nächsten Schüler/in (alphabetisch). Jede Schüler/in bekommt
ein Notizfeld — Einträge werden als Verlauf gespeichert (nicht
überschrieben), wahlweise als **Notenbesprechung** (an das aktuelle Fach
gebunden) oder als **Notenkonferenz-Entscheidung** (klassenweit, fachübergreifend
sichtbar). Alle Notizen einer Schüler/in erscheinen in der
Halbjahresübersicht der Klassenleitung.

## Hilfe, Rundgang und Screenshots

Unter `/hilfe` (Menü „❓ Hilfe“, öffentlich erreichbar) gibt es Artikel mit Bildschirmfotos, eine Suche (`/hilfe/suche?q=` liefert die Live-Treffer als JSON) und
einen geführten Rundgang (`/hilfe/rundgang`). Die Inhalte stehen als Daten in `src/hilfe.js` (Artikel, Rundgang-Schritte, Suchindex), die Seiten in
`src/routes/hilfe.js` und `views/hilfe/`. Die Bilder liegen in `static/hilfe/*.jpg` und lassen sich neu erzeugen, wenn sich die Oberfläche ändert:

```bash
PLAYWRIGHT_PATH=/pfad/zu/playwright/index.mjs CHROMIUM_PATH=/pfad/zu/chromium node scripts/hilfe-screenshots.mjs        # alle Bilder
node scripts/hilfe-screenshots.mjs klausur-teile notenschluessel                                                       # nur einzelne
```

Das Skript baut eine Demo-Datenbank mit erfundenen Namen (festes Datum 1. Oktober 2025, nichts wird gespeichert) und fotografiert die Seiten mit Playwright. Ein Test
(`test/hilfe.test.js`) prüft, dass alle verwendeten Bilder vorhanden sind. Neue Artikel: in `ARTIKEL` ergänzen (mit Schlagworten für die Suche).

## API für KI-Agenten

Unter `/api/v1` gibt es eine JSON-API, mit der ein KI-Agent oder ein Programm im Namen einer Lehrkraft Noten **auslesen, auswerten und
eintragen** kann. Jede Lehrkraft mit **Schulkonto (LDAP)** legt ihre API-Schlüssel selbst an (Menü **🤖 API-Zugang**, `/konto/api`; nur der
Hash wird gespeichert, Berechtigung „lesen“ oder „schreiben“, gültig höchstens ein Jahr); lokale Konten, auch der Admin, haben keinen
API-Zugang. Der Admin sieht unter **API-Zugänge** (`/admin/api`) alle Schlüssel, deaktiviert (wieder aktivierbar) oder löscht sie und
schaltet die API insgesamt ab (Vorgabe: an; abgeschaltet antwortet `/api/v1` mit 503). „Alle laufenden Anmeldungen von LDAP-Konten
beenden“ (LDAP-Einstellungen) widerruft auch deren Schlüssel. Ein Schlüssel hat genau die Rechte seiner Lehrkraft; Eintragen ist
„alles oder nichts“ und lässt sich mit `?dry_run=true` vorab prüfen. Dokumentation: [docs/API.md](docs/API.md), in der laufenden App
`/api/v1/docs` und `/api/v1/openapi.json`. Code: `src/routes/api-v1.js`, `src/api-keys.js`, Beschreibung der Endpunkte `src/api-docs.js`.
(Die ältere Schnittstelle `/api/extern` ist nur für den Lehrerkalender.)

## Single Sign-on für den Lehrerkalender

Diese App ist der **Anmeldedienst** für den Lehrerkalender
(`HaacB/lehrerkalender`): Wer hier angemeldet ist, kommt ohne zweite
Anmeldung in den Kalender. Umgekehrt schickt der Kalender Unangemeldete
hierher, sodass es schulweit **eine** Anmeldemaske gibt — die dieser App.

### Ablauf

```
Kalender  ──GET /sso/authorize?client_id&redirect_uri&state──▶  Notenverwaltung
                                                                 │ (ggf. /login)
Kalender  ◀──302 redirect_uri?code=<Einmal-Code>&state──────────┘
Kalender  ──POST /sso/token {client_id, client_secret, code}───▶  (server-zu-server)
Kalender  ◀──{ sub, username, name, rolle }─────────────────────┘
```

Der Code ist **einmalig**, 60 Sekunden gültig und liegt nur als
SHA-256-Hash in `sso_codes`. `redirect_uri` muss exakt in
`SSO_REDIRECT_URIS` stehen — eine unbekannte Adresse wird nie angesprungen.

### Kennung (`sub`)

| Kontotyp | `sub` |
|----------|-------|
| AD/LDAP  | `login_sub` (sAMAccountName), kleingeschrieben |
| lokal (Einladungslink) | `nv:` + Benutzername, kleingeschrieben |

Der Kalender leitet daraus Dateiname und Schlüssel seiner
Pro-Nutzer-Datenbank ab. Bei AD-Konten ist das exakt die Kennung, die er
bisher aus seinem eigenen LDAP-Login gewonnen hat — bestehende
Kalenderdaten bleiben nach der Umstellung also erreichbar. Das `nv:`-Präfix
bei lokalen Konten kann nie mit einer AD-Kennung kollidieren (`:` ist im
sAMAccountName nicht erlaubt).

### Lese-Schnittstelle für die Klassen-Verknüpfung

Ebenfalls server-zu-server, mit demselben Geheimnis als Bearer-Token und
der Kennung der Lehrkraft in `X-Noten-Sub`:

| Endpunkt | Antwort |
|----------|---------|
| `GET /api/extern/ping` | `{ ok, app, version }` |
| `GET /api/extern/klassen` | Klassen der Lehrkraft mit Fächern, Schuljahr, Schülerzahl, Rolle |
| `GET /api/extern/klassen/:id` | dieselbe Klasse **plus** Schülerliste (`nachname`, `vorname`) |

Herausgegeben wird nur, worauf die Lehrkraft auch in der Oberfläche Zugriff
hätte (dieselben Helfer aus `src/auth.js`). **Noten werden bewusst nicht
geliefert:** Der Kalender verknüpft Klassen und verlinkt in die Notentafel
(`/teacher/fach/:id`, `/teacher/klassen/:id`) — Quelle der Noten bleibt
diese App.

### Einrichtung

```
SSO_CLIENT_SECRET=<openssl rand -base64 32>          # identisch im Kalender
SSO_REDIRECT_URIS=https://kalender.bbz-rd-eck.com/auth/sso/callback
LEHRERKALENDER_URL=https://kalender.bbz-rd-eck.com   # optional: Navigationslink
```

Ohne `SSO_CLIENT_SECRET`/`SSO_REDIRECT_URIS` sind `/sso/*` und
`/api/extern/*` abgeschaltet (404) — die App verhält sich dann exakt wie
vorher.

## Deployment auf Plesk (noten.bbz-rd-eck.com)

Plesk-Web-Admin-Edition hat **kein** Python/Passenger für Flask. Wir nutzen
Plesks **Node.js-Support** (Phusion Passenger) — der ist vorhanden.
Der Deploy läuft vollständig über die Plesk-Web-UI, **kein** SSH nötig.

> **Wichtig:** Die App startet Plesk selbst. Du musst nichts manuell auf der
> Kommandozeile starten. Das einzige, was laufen muss, ist `npm install` in der
> Plesk-Node.js-UI, damit die Abhängigkeiten vorhanden sind.

### 1. Git-Repository in Plesk verknüpfen (einmalig)

1. Plesk → `noten.bbz-rd-eck.com` → **Git** → **Repository hinzufügen**
2. **URL:** `git@github.com:deraal09/noten_webapp.git` (oder euer Fork)
3. **Verzweigung:** `devel`
4. Plesk zeigt einen Public-Key an — den bei GitHub als **Deploy-Key**
   mit **Read-Only**-Zugriff eintragen
5. **Bereitstellung:** „Verzweigung devel automatisch zu /noten.bbz-rd-eck.com"
   aktivieren → ab jetzt läuft Auto-Deploy nach jedem `git push`

### 2. Node.js in Plesk aktivieren (einmalig)

1. Plesk → `noten.bbz-rd-eck.com` → **Node.js**
2. **Anwendungs-Wurzel:** das Verzeichnis mit `app.js` (i. d. R. das Repo-Root)
3. **Dokumentenstamm:** der Ordner **`public`** im Anwendungsverzeichnis (z. B. `/httpdocs/public`) —
   **nicht** das Anwendungsverzeichnis selbst, siehe Kasten unten
4. **Anwendungs-Startdatei:** `app.js`
5. **Anwendungsmodus:** `production`

> **Sicherheit: Dokumentenstamm = `public`.** nginx liefert alle Dateien im
> Dokumentenstamm direkt aus, **bevor** die Anwendung gefragt wird — ohne
> Anmeldung. Zeigt der Dokumentenstamm auf das Anwendungsverzeichnis (Plesk-
> Standard), sind Datenbank (`data/`), Quellcode, `package.json` usw. für jeden
> abrufbar. Der Ordner `public/` enthält nur eine `robots.txt`; alles andere
> (auch `/static/…`) liefert die Anwendung selbst aus. Nach jeder Änderung an
> Plesk/nginx von außen prüfen:
> `npm run pruefe:oeffentlich -- https://noten.bbz-rd-eck.com`
> (fragt je Datei nur das erste Byte ab; Exit-Code 1 = etwas ist abrufbar).
> Zusätzlich lässt sich unter „Apache & nginx-Einstellungen" → „Zusätzliche
> nginx-Anweisungen" eine Sperre eintragen (zweite Sicherung, falls der
> Dokumentenstamm einmal versehentlich zurückgestellt wird):
> ```
> location ~ ^/(data|src|test|views|node_modules|tmp|scripts)/ { return 404; }
> location ~ ^/(app\.js|package(-lock)?\.json|README\.md|CHANGELOG\.md|\.gitignore|\.env.*)$ { return 404; }
> ```

Plesk/Passenger weist der App automatisch einen Port **oder einen Unix-Socket**
zu und konfiguriert nginx dorthin. `app.js` erkennt beides automatisch
(`PORT` numerisch → TCP-Port, sonst → Socket-Pfad).

### 3. Umgebungsvariablen setzen (in Plesk-UI)

| Variable      | Wert                                            |
|---------------|-------------------------------------------------|
| `NODE_ENV`    | `production`                                    |
| `SECRET`      | 64+ zufällige Zeichen (z. B. `openssl rand -hex 32`) |
| `DB_ENCRYPTION_KEY` | 64+ zufällige Zeichen, unabhängig von `SECRET` (z. B. `openssl rand -hex 32`) — verschlüsselt die Datenbankdatei, siehe unten |
| `PUBLIC_URL`  | `https://noten.bbz-rd-eck.com`                  |
| `DB_PFAD`     | **empfohlen:** Pfad außerhalb des Webverzeichnisses, z. B. `/var/www/vhosts/bbz-rd-eck.com/private/noten/noten.sqlite3` (Default: `data/noten.sqlite3` im Anwendungsverzeichnis) |

Wichtig: `SECRET` ist das Session-Secret — wenn die App neu gestartet
wird, werden alle Sessions ungültig, wenn du es änderst.
**Fehlt `DB_ENCRYPTION_KEY`, beendet sich die App sofort mit Exit 1** —
unabhängig von `NODE_ENV`. Fehlt `SECRET`, gilt dasselbe, sobald
`NODE_ENV=production` gesetzt ist. Symptom ist dann jeweils **504** auf
jedem Request; der Grund steht im Node-Log von Plesk.
**`DB_ENCRYPTION_KEY` niemals verlieren** (separat sichern, z. B.
Passwort-Tresor) — ohne ihn ist die Datenbankdatei unwiederbringlich
unlesbar, auch für uns nicht wiederherstellbar.

> **Natives Modul `better-sqlite3-multiple-ciphers`:** liefert
> vorkompilierte Binärdateien für die gängigen Linux/macOS/Windows-
> Plattformen mit aus — normalerweise ist **kein** Kompilieren auf dem
> Server nötig. Nur falls für die genaue Node-Version/Architektur der
> Plesk-Subdomain keine passende vorkompilierte Datei existiert, baut
> `npm install` automatisch aus dem Quellcode (dann sind `python3`,
> `make`, `g++`/build-essential auf dem Server nötig). Bei einem Wechsel
> der Node-Version in der Plesk-UI sicherheitshalber `npm rebuild` (oder
> erneut `npm ci`) laufen lassen.

#### Datenbank aus dem Webverzeichnis verschieben (einmalig)

Liegt die Datenbank noch unter `data/` im Anwendungsverzeichnis, gehört sie an
einen Ort, den der Webserver nie ausliefert — bei Plesk z. B. der Ordner
`private` der Domain (liegt neben `httpdocs`):

1. Plesk → Node.js → **„Node.js deaktivieren"** (die App muss gestoppt sein,
   sonst schreibt sie während des Verschiebens weiter).
2. Im Dateimanager einen Ordner `private/noten` anlegen und
   `data/noten.sqlite3` dorthin **verschieben** — liegen daneben
   `noten.sqlite3-wal` und `noten.sqlite3-shm`, diese mit verschieben
   (sie gehören zur Datenbank).
3. Umgebungsvariable `DB_PFAD` auf den neuen Pfad setzen, z. B.
   `/var/www/vhosts/bbz-rd-eck.com/private/noten/noten.sqlite3`.
4. **„Node.js aktivieren"**, Anmeldung testen (alle bleiben angemeldet — die
   Sitzungen liegen in derselben Datei).
5. Erst danach den leeren Ordner `data/` löschen.

Eine eingerichtete Datensicherung (Admin → Datensicherung) bleibt gültig; ihr
Ziel darf nur nicht das neue Datenbankverzeichnis sein.

### 4. Dependencies installieren (über Plesk-UI)

Plesk → Node.js → **„npm-Installation"** klicken. Damit wird
`npm install` (mit dem aktuellen `package.json`) ausgeführt. Beim
ersten Mal und nach jeder Änderung an `package(-lock).json` nötig.
Idempotent — mehrfaches Klicken schadet nicht.

### 5. App starten / neu starten (Plesk-Node.js-UI)

Die App wird **nicht** per Hand auf der Shell gestartet. Plesk übernimmt das:

1. Plesk → `noten.bbz-rd-eck.com` → **Node.js**
2. Prüfen, dass dort steht:
   - **Anwendungs-Startdatei:** `app.js`
   - **Anwendungsmodus:** `production`
   - **Dokumentenstamm:** `public` (siehe Schritt 2 — **nicht** der Plesk-Standard)
3. **„Anwendung neu starten"** klicken
4. Warte ein paar Sekunden, dann im Browser testen:
   ```
   https://noten.bbz-rd-eck.com/
   ```

Nach jedem `git push` oder wenn sich `package.json`/`package-lock.json`
geändert hat: **„npm-Installation"** → **„Anwendung neu starten"**.

**Automatischer Neustart über Plesk-Bereitstellungsaktionen:** Eine
Bereitstellungsaktion mit
`export PATH=/opt/plesk/node/22/bin:$PATH && npm install && touch tmp/restart.txt`
übernimmt beides automatisch nach jedem Git-Pull — `touch tmp/restart.txt`
ist Passengers Standard-Mechanismus, um die App beim nächsten Request neu zu
starten. Ein manueller Klick auf „Anwendung neu starten" ist damit i. d. R.
NICHT nötig. Einzige Voraussetzung: das Verzeichnis `tmp/` muss existieren
(es ist in `.gitignore`, wird also nicht mitgeklont) — sicherheitshalber die
Aktion auf `mkdir -p tmp && touch tmp/restart.txt` erweitern, damit der
Befehl auch beim allerersten Deploy nicht mit „No such file or directory"
fehlschlägt.

### 6. Ersten Admin anlegen

Nach dem ersten Start:
```
https://noten.bbz-rd-eck.com/setup
```

Oder per CLI auf dem Server (per SSH als `root@noten.bbz-rd-eck.com`):
```bash
cd /var/www/vhosts/bbz-rd-eck.com/noten.bbz-rd-eck.com/
node src/cli/seed-admin.js --username admin --display "Dein Name"
```

### 7. Fehlerbehebung

Bei wiederholtem 504:
- App-Log prüfen: `tail -50 logs/stderr.log` (oder `tmp/stderr.log`)
- Plesk-UI → Node.js → **„Anwendung neu starten"**
- ENV-Variablen `SECRET` und `NODE_ENV=production` in Plesk-UI
  kontrollieren (fehlt `SECRET`, beendet sich die App sofort mit Exit 1)

## Verzeichnisstruktur

```
webapp/
├── app.js              # Einstiegspunkt (Plesk-Node ruft das auf)
├── package.json
├── src/
│   ├── auth.js         # Session, Passwort-Hashing, Permission-Checks
│   ├── db.js           # better-sqlite3-Setup + Schema
│   ├── grade-calc.js   # Notenberechnung (portiert aus grade_calc.py)
│   ├── routes/
│   │   ├── auth.js     # /login, /logout, /setup, /einladung/<token>
│   │   ├── sso.js      # /sso/authorize, /sso/token (Lehrerkalender-SSO)
│   │   ├── api-extern.js # /api/extern/* (Klassen/Schüler für den Kalender)
│   │   ├── admin.js    # Schuljahre, Klassen, Schüler, Fächer, …
│   │   ├── teacher.js  # Notentafel, Klausuren, ULs, AJAX-API
│   │   ├── klassenlehrer.js  # Fehlzeiten
│   │   └── export.js   # CSV-Export
│   └── cli/
│       └── seed-admin.js
├── views/              # EJS-Templates
│   ├── auth/
│   ├── admin/
│   ├── teacher/
│   ├── klassenlehrer/
│   └── partials/layout.ejs
├── static/css/app.css  # liefert die App unter /static/… selbst aus
├── public/             # Dokumentenstamm in Plesk: absichtlich leer (nur robots.txt)
├── scripts/
│   ├── build.js        # Pre-Deploy-Check (package.json, Syntax, Views)
│   └── pruefe-oeffentliche-dateien.js  # npm run pruefe:oeffentlich -- <URL>
├── test/
│   ├── grade-calc.test.js
│   └── e2e.test.js
└── data/               # SQLite-Datei (nicht ins Repo!)
```

## ENV-Variablen

| Variable      | Default                       | Bedeutung                          |
|---------------|-------------------------------|------------------------------------|
| `PORT`        | `3001` (lokal)                | Plesk/Passenger setzt selbst – Zahl ODER Socket-Pfad |
| `HOST`        | `0.0.0.0`                     | Bind-Adresse (nur bei TCP-Port)    |
| `SECRET`      | (zwingend in Produktion)      | Session-Secret (≥32 Zeichen)       |
| `DB_ENCRYPTION_KEY` | (immer zwingend)         | Schlüssel für die Datenbank-Verschlüsselung (≥32 Zeichen), siehe unten |
| `DB_PFAD`     | `data/noten.sqlite3`          | Pfad zur SQLite-Datei              |
| `PUBLIC_URL`  | `http(s)://Host:Port`         | Basis-URL für Einladungslinks      |
| `NODE_ENV`    | (nicht gesetzt)               | `production` für kompaktes Logging |
| `SSO_CLIENT_ID`     | `lehrerkalender`        | Kennung der Partner-App (Lehrerkalender) |
| `SSO_CLIENT_SECRET` | (leer = SSO aus)        | gemeinsames Geheimnis, identisch im Kalender als `NOTEN_CLIENT_SECRET` |
| `SSO_REDIRECT_URIS` | (leer = SSO aus)        | erlaubte Rücksprungadressen, kommagetrennt |
| `LEHRERKALENDER_URL`| (nicht gesetzt)         | Basis-URL des Kalenders → Link in der Navigation |

## Backup

Nur die Datei `data/noten.sqlite3` muss gesichert werden. Sie enthält
alle Schuljahre, Klassen, Schüler/innen, Fächer, Noten und Fehlzeiten —
und liegt seit der Datenbank-Verschlüsselung (siehe unten) bereits
verschlüsselt auf der Platte, das Backup ist also automatisch mitgesichert.

```bash
# Plesk-UI → Backup-Manager → Datenbank-Dateien einschließen
# Oder per Cron:
cp /var/www/vhosts/bbz-rd-eck.com/noten.bbz-rd-eck.com/data/noten.sqlite3 \
   /backup/noten-$(date +%Y%m%d).sqlite3
```

Wird stattdessen das ganze `data/`-Verzeichnis gesichert: vorher prüfen,
dass dort keine `noten.sqlite3.vor-verschluesselung.bak` mehr liegt —
diese Datei stammt aus einer früheren Version der Migration und enthält
alle Daten im Klartext (die App warnt beim Start davor).

**Wichtig:** `DB_ENCRYPTION_KEY` gehört **nicht** in dasselbe Backup wie
die Datenbankdatei (sonst schützt die Verschlüsselung ein gestohlenes
Backup nicht mehr) — getrennt sichern, z. B. in einem Passwort-Tresor.
Ohne diesen Schlüssel ist auch ein Backup der `.sqlite3`-Datei wertlos.

## Architektur-Wechsel: warum?

Die alte Webapp-Version basierte auf Python/Flask + gunicorn + Node.js-Proxy
als Workaround für Plesks fehlenden Python-Support. Das verursachte
ständig Konflikte (Gogs auf Port 3000, Plesks nginx-Override,
Doppel-Proxy-Stack).

Mit dem hier vorliegenden Rewrite läuft die App als **ein** Node.js-Prozess
direkt unter Plesks Node.js-Support. **Kein** Reverse-Proxy, **kein**
gunicorn, **kein** zweiter Port, **kein** nginx-Override.

## Wartung / Updates

Plesk Web Admin trennt Git-Repo und Node.js-App in zwei voneinander
unabhängige UIs. Der Deploy läuft deshalb vollständig über die Plesk-Oberfläche:

1. Lokal: `npm run build` → `npm test` → `git push origin devel`
2. Plesk Git: Auto-Deploy pullt `devel` (oder manuell „Jetzt Pull ausführen")
3. Plesk Node.js: **„npm-Installation"** → **„App neu starten"**

### Häufige Fehler nach Deploy

- **500 Internal Server Error** → App-Code wirft unbehandelten Fehler.
  **App-Log auslesen** (Plesk-Dateimanager → `logs/stderr.log` oder
  `tmp/stderr.log`), Stacktrace suchen.
- **504 Gateway Timeout** → fast immer `SECRET` fehlt oder < 32 Zeichen in
  der Plesk-Node.js-UI → App beendet sich sofort. App-Log prüfen.
- **„Die Anwendung wird nach der ersten Anfrage neu gestartet"** (grünes
  Banner) → **kein Fehler**, das ist Passengers Restart-Hinweis.
- **App hängt im Restart-Loop** → Plesk → Node.js → „App neu starten"
  klicken, dann Log sichten.

### Rollback

`git revert <bad-sha> && git push origin devel` → Auto-Deploy läuft mit
dem alten Stand. Bei DB-Migrationen: `SCHEMA_VERSION` in `src/db.js`
beachten — Migrationen sind nicht automatisch rückwärtskompatibel.

### Verfügbare Skripte im Überblick

| `npm run …` | Zweck                              |
|-------------|------------------------------------|
| `start`     | App starten                        |
| `dev`       | App mit Auto-Reload starten        |
| `build`     | Pre-Deploy-Check                   |
| `test`      | Tests ausführen                    |
| `seed:admin`| Admin per CLI anlegen              |

## Datensicherung

Unter **Admin → Datensicherung** lässt sich ein Speicher außerhalb des Servers hinterlegen, auf den die Notendaten
(die komplette Datenbank) in einem einstellbaren Intervall kopiert werden. LDAP und der Programmcode gehören nicht
dazu.

- **Ziel:** ein Verzeichnis (lokal oder ein eingebundenes Netzlaufwerk, absoluter Pfad, nicht das Datenbank-Verzeichnis)
  oder ein **WebDAV**-Speicher (Adresse mit `https://`, Benutzer, Passwort; das Passwort liegt verschlüsselt in der DB;
  `http://` nur für localhost, sonst gingen die Zugangsdaten unverschlüsselt durchs Netz). Weitere Ziele
  (SFTP, S3 …) lassen sich in `src/backup/ziele.js` ergänzen, sobald die IT feststeht.
- **Intervall und Aufbewahrung:** alle *n* Stunden (z. B. 24); die neuesten *m* Sicherungen bleiben am Ziel, ältere
  werden gelöscht (andere Dateien am Ziel bleiben unberührt). Nach dem Einschalten wird gleich gesichert, nach einem
  Fehler nach einer Stunde erneut. „Verbindung testen“, „Jetzt sichern“ und ein Download des aktuellen Stands gibt es
  ebenfalls; die letzten Läufe stehen im Protokoll. Es läuft nie mehr als ein Lauf gleichzeitig -- auch nicht, wenn
  Passenger mehrere Instanzen der Anwendung startet (die Sperre liegt in der Datenbank). Ein Lauf, der nach zwei
  Stunden nicht beendet ist (Absturz, Neustart), gilt als abgebrochen und blockiert nicht.
- **Dateien:** `noten-backup-JJJJMMTT-HHMMSS.sqlite3`, ein konsistenter Schnappschuss (`VACUUM INTO`) der
  Datenbank, **weiterhin mit `DB_ENCRYPTION_KEY` verschlüsselt**. Am Ziel liegen also keine lesbaren Noten. Der
  Schnappschuss wird kurz im temporären Verzeichnis des Servers angelegt (freier Platz in Größe der Datenbank nötig).
- **Aufbewahrung der Schlüssel:** Zum Wiederherstellen werden die Sicherungsdatei, `DB_ENCRYPTION_KEY` und `SECRET`
  (für gespeicherte Passwörter wie das LDAP-Service-Konto) gebraucht. Die beiden Schlüssel **getrennt** und sicher
  aufbewahren -- nicht am selben Ort wie die Sicherung, und nicht nur auf diesem Server.
- **Wiederherstellen** (nach einer Neuinstallation): Anwendung stoppen, `DB_ENCRYPTION_KEY` und `SECRET` wie zuvor
  setzen, die Sicherungsdatei auf den Server kopieren und
  `npm run backup:wiederherstellen -- /pfad/zu/noten-backup-….sqlite3` ausführen. Das Skript öffnet die Datei mit dem
  Schlüssel, prüft sie (Integrität, Schema-Version nicht neuer als das Programm), legt eine vorhandene Datenbank als
  Kopie `….vor-wiederherstellung-…` beiseite und setzt die Sicherung ein. Änderungen, die nur noch im Write-Ahead-Log
  (`-wal`) der bisherigen Datenbank stehen, werden vorher eingearbeitet bzw. wandern mit der Kopie -- sie bleibt
  vollständig. Danach die Anwendung starten. (Beim normalen Beenden per SIGTERM schließt die Anwendung die Datenbank
  selbst sauber.)
- **Empfehlung:** Die Wiederherstellung einmal auf einem Testsystem durchspielen, bevor sie gebraucht wird.

## Datenschutz und Impressum

`/datenschutz` und `/impressum` sind ohne Anmeldung erreichbar und in der Fußzeile jeder Seite verlinkt. Die
Angaben der Schule (Name, Anschrift, Schulleitung, Datenschutzbeauftragte/r, Aufsichtsbehörde, optional
Rechtsgrundlage, Speicherdauer und Server-Protokolle) pflegt die Administration unter **Admin → Rechtliches**
(Tabelle `rechtliche_angaben`). Fehlende Angaben erscheinen als sichtbarer Platzhalter. Die Texte sind eine
allgemeine Vorlage für eine schulintern betriebene Anwendung ohne Tracking und ohne Drittanbieter (nur ein
technisch notwendiges Sitzungs-Cookie, daher kein Cookie-Banner) und sollten vor dem Einsatz von der
Schulleitung und der/dem Datenschutzbeauftragten geprüft werden. Werden später Statistik-Tools oder externe
Dienste eingebunden, müssen Erklärung und Einwilligung entsprechend angepasst werden.

## Versionsnummer

Die Fußzeile zeigt eine Version im Format `MAJOR.MINOR.PATCH` samt Release-Datum
(z. B. `v1.0.0 (24.11.2026)`), ausgelesen aus `package.json` (`version` und
`releaseDate`; `app.js` → `reply.locals.appVersion`/`appReleaseDate` →
`views/partials/layout.ejs`). Mit `1.0.0` (24.11.2026) ging die App ans gesamte
Kollegium; davor galt `0.x` (Entwicklungsphase). Die Hauptversion steigt nur bei
einem Bruch, der auch Anwender:innen oder Schnittstellen (API) betrifft.

Es gibt **keinen Automatismus**, der die Version aus der Commit-Historie
ableitet — die Commit-Nachrichten folgen keiner strikten
`feat:`/`fix:`-Konvention, aus der sich das zuverlässig berechnen ließe.
Stattdessen werden `version` und `releaseDate` in `package.json` von Hand
gepflegt, bei jeder Versionsänderung zusammen:

- **Minor hoch, Patch auf 0** bei einer neuen Fähigkeit (z. B. ein neuer
  Menüpunkt, eine neue Aktion für eine Rolle).
- **Patch hoch** bei Bugfixes, kleinen Anpassungen, Chores, Doku, Tests.
- **`releaseDate`** auf das Datum dieser Änderung setzen (`YYYY-MM-DD`) und
  einen kurzen Eintrag in [`CHANGELOG.md`](CHANGELOG.md) ergänzen.

Das ist bewusst einfach gehalten (kein `feat:`/`fix:`-Zwang, kein
Release-Tooling) — dafür braucht es Disziplin bei jedem Commit, der die
Version ändert; ein vergessener Bump macht die Zahl ungenauer, aber nicht
falsch im Sinne von „bricht etwas".

## Dark Mode

Die App folgt automatisch der Betriebssystem-/Browser-Einstellung
(`prefers-color-scheme`) — kein manueller Umschalter, kein JavaScript nötig.
Alle Farben in `static/css/app.css` sind als CSS-Variablen in `:root`
definiert; ein `@media (prefers-color-scheme: dark) { :root { ... } }`-Block
überschreibt sie für den Dark Mode. Neue Styles sollten `var(--…)` statt
fester Hex-Farben verwenden, damit sie in beiden Modi funktionieren.

## Entwicklung

```bash
# Auto-Reload während der Entwicklung
npm run dev

# Tests
npm test

# Lint / Typecheck
# (dieses Projekt nutzt bewusst kein TypeScript und keinen Linter,
#  um die Komplexität gering zu halten)
```
