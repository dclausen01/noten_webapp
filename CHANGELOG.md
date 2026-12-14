# Changelog

Versionsnummer (`package.json`: `version`) und Release-Datum
(`package.json`: `releaseDate`) werden von Hand gepflegt, siehe
[README.md → Versionsnummer](README.md#versionsnummer). Diese Datei wird ab
`0.36.0` laufend bei jedem Versionssprung um einen Eintrag ergänzt -- ältere
Versionen sind hier nicht rückwirkend erfasst.

## 1.19.0 - 2026-12-14

### Notenschlüssel einer Klasse: Administration kann immer ändern, Lehrkräfte bekommen einen Hinweis

- Die **Administration kann den Notenschlüssel (IHK ↔ BG) einer Klasse jetzt immer ändern.** Betrifft der Wechsel klassenübergreifende Kurse mit gemischten Schlüsseln, wird er nicht mehr einfach abgelehnt, sondern lässt sich mit **„Trotzdem ändern“** bestätigen. Der Knopf **🔑 Notenschlüssel ändern (Admin)** steht jetzt auch auf der Klassenseite und bei den Kurs-Einstellungen. (SPA-Klassen bleiben wegen ihrer festen Fächerstruktur ausgenommen.)
- **Hinweis für die Lehrkräfte:** Wer an der Klasse bzw. dem Kurs beteiligt ist, sieht oben eine Meldung „Bei der Klasse … wurde der Notenschlüssel von … auf … geändert“ mit der Bitte, die Umrechnung zu prüfen und bei Bedarf zu korrigieren; sie nennt, wie viele direkt eingetragene Endnoten und Konferenznoten noch aus der alten Skala stammen, und bleibt bis „Verstanden“ stehen (mehrere Wechsel derselben Klasse werden zusammengefasst).
- Klausur- und Zusatzleistungsnoten werden aus den Punkten sofort neu berechnet; Fächer mit automatischem Sync werden gleich neu synchronisiert. Direkt eingetragene Endnoten werden bewusst **nicht** automatisch umgerechnet. Hilfe ergänzt.

## 1.20.0 - 2026-12-14

### Beratungszettel zur mündlichen Prüfung (SPA)

- Neuer Knopf **🖨️ Beratungszettel mündliche Prüfung** in der Zeugnisübersicht einer SPA-Klasse: das amtliche Formular „Notenbekanntgabe und Erklärung des Prüflings zur mündlichen Prüfung“ als Word-Dokument, **ein Blatt je Prüfling** (drei Seiten, Seitenzählung je Blatt neu bei 1). Gefüllt werden Name, Klasse, je Fach die **Vornote** aus den Zeugnispositionen und die Note der **schriftlichen Prüfung** aus dem Prüfungsblock — beides aus derselben Berechnung wie das Abschlusszeugnis, keine zweite Rechenlogik. „mündlich“ und „Abschl.“ bleiben leer (entstehen erst nach der Prüfung); „Aktuell“ bleibt ebenfalls unbesetzt.
- **Nur SPA und nur Klassenleitung:** die Route antwortet für IHK/BG-Klassen mit 404 und für Lehrkräfte ohne Klassenleitung mit 403; der Knopf ist an derselben Bedingung ausgeblendet. Dafür neu: `src/beratungszettel.js`, Vorlage `assets/beratungszettel-vorlage.docx` (Platzhalter im amtlichen Formular), neue Abhängigkeit `jszip` (DOCX lesen/schreiben).
- Die Fachtabelle des Formulars wird über den **WinSchool-Code** in der Kopfzelle (`BFSDE`, `SA21`, …) und die Zeilenbeschriftung adressiert, nicht über Spaltennummern — eine geänderte Spaltenreihenfolge im Formular ändert die Zuordnung nicht. Die Fußzeile zeigt die Seitenzahl **je Blatt** (`1/3`) statt über das ganze Dokument zu zählen.


## 1.18.0 - 2026-12-14

### Notenbesprechung für alle Lehrkräfte

- Die **Notenbesprechung** ist keine abschaltbare Funktion mehr: Alle Lehrkräfte sehen **🗣 Notenbesprechung starten** (und den Würfel) im Menü ☰ ihrer Fächer, auch mit dem Profil „Nur Klassen und Noten“. Zuvor war sie dort ausgeblendet. Der Eintrag ist aus „Meine Funktionen“ entfallen, das Profil „Klassenleitung“ enthält sie nicht mehr extra, und die Suche findet sie immer.

## 1.17.0 - 2026-12-14

### CSV-Export der Halbjahresübersicht

- Neuer Knopf **⬇ CSV-Export** in der Halbjahresübersicht (eigene Seite und Reiter der Klassenleitung): eine Zeile je Person mit Schuljahr, Klasse, Halbjahr, Name, der Note je Fach, Ø Notenschnitt, den Fehlzeiten (entschuldigt, unentschuldigt, betrieblich, gesamt) und dem Status. Excel-tauglich (UTF-8, Semikolon, Dezimalkomma). Inhalt und Berechtigung wie die Bildschirmansicht: nur die Klassenleitung bzw. der Admin, und nur der synchronisierte Stand, nie die Live-Noten. Zellen, die wie eine Excel-Formel beginnen, werden entschärft.

## 1.16.0 - 2026-12-14

### Fehlzeiten in der Halbjahresübersicht

- Die **Halbjahresübersicht** der Klassenleitung (eigene Seite und Reiter in der Klassenleitung) zeigt jetzt je Person die **Fehlzeiten des Halbjahres** in Stunden: entschuldigt, unentschuldigt, betrieblich und **Fehlzeiten gesamt**. Bei Klassen mit zwei Schulen ist es die Summe beider Schulen. So sind Noten und Fehlzeiten für die Übertragung in ein anderes System auf einmal sichtbar.

## 1.15.0 - 2026-12-10

### Klausuren wie die Unterrichtsleistung darstellen, Einteilung einklappbar

- Die **Schriftliche Leistung** ist jetzt wie die Unterrichtsleistung aufgebaut: aufklappbarer Hinweis „Wie wird die schriftliche Leistung gewichtet?“ und die Einteilung darunter. Die Gewichtung einer Klausur ist jetzt ihr **Anteil an der schriftlichen Leistung** (Summe 100 %, eine einzelne Klausur = 100 %) – in Reiter, Eingabefeld und Notenbesprechung. Ändert man eine Klausur, passen sich die anderen automatisch an (Eingabe 10 % bei 35 % schriftlich = 3,5 % der Gesamtnote). Intern und in der API bleibt es der Anteil an der Gesamtnote.
- Die **Einteilung** (Balken und Tabelle) ist bei beiden Bereichen **einklappbar**; die Wahl wird im Browser gemerkt.

## 1.14.0 - 2026-12-10

### Sichtbare Einteilung bei Unterrichtsleistung und Klausuren

- Bei der **Unterrichtsleistung** gibt es jetzt wie bei den Klausuren eine sichtbare **Einteilung** (Balken und Tabelle): Datumstabelle und Zusatzleistungen mit ihrem Anteil im Bereich (Summe 100 %) und ihrem Anteil an der Gesamtnote. Die Datumstabelle bekommt automatisch den Rest und zeigt ihren Anteil auch im Reiter.
- Dazu der aufklappbare Hinweis „Wie wird die Unterrichtsleistung gewichtet?“. Die Schriftliche Leistung hat dieselbe Einteilung; das Klausur-Feld heißt jetzt „Gewichtung (Anteil an der Gesamtnote)“ (wie bei den Zusatzleistungen „Anteil an der Unterrichtsleistung“). Hilfe ergänzt.

## 1.13.0 - 2026-12-10

### Gewichtung Unterrichtsleistung / schriftliche Leistung über die API

- Neuer Endpunkt `PUT /faecher/{id}/gewichtung` (Schlüssel „schreiben“): stellt wie in der Notenübersicht den Anteil der Unterrichtsleistung bzw. der schriftlichen Leistung ein (`unterrichtsleistung_prozent`, `schriftlich_prozent` oder `standard: true`; optional `fuer_alle_faecher`, Probelauf mit `dry_run`). Die Klausur-Gewichtungen werden dabei wie in der App im gleichen Verhältnis umgerechnet. Der aktuelle Anteil steht weiterhin in `GET /faecher/{id}/noten`. Dokumentation in `docs/API.md` und der API-Seite ergänzt.

## 1.12.0 - 2026-12-10

### Gewichtung Unterrichtsleistung / schriftliche Leistung je Fach und Kurs

- In der **Notenübersicht** gibt es jetzt den aufklappbaren Bereich **⚖ Gewichtung**: Dort stellst du für dieses Fach bzw. diesen Kurs ein, wie viel Prozent der Gesamtnote aus der Unterrichtsleistung und wie viel aus der schriftlichen Leistung kommen (z. B. 65 % / 35 % im 11. Jahrgang). Die beiden Felder rechnen sich gegenseitig auf 100 % aus. Die Einstellung gilt für alle Halbjahre; „Standard wiederherstellen“ nutzt wieder die Vorgabe des Schuljahres, optional lässt sich der Wert in allen eigenen Fächern der Klasse übernehmen.
- Die Gewichtungen **innerhalb** der Bereiche bleiben unverändert (Zusatzleistungen und Datumstabelle in der Unterrichtsleistung, einzelne Klausuren in der schriftlichen Leistung); die Teilnoten ändern sich nicht, nur die Gesamtnote. Die Klausur-Gewichtungen werden dabei im gleichen Verhältnis auf den neuen schriftlichen Anteil umgerechnet.
- Bei den **Klausuren** gilt jetzt: Mehrere Klausuren teilen sich den schriftlichen Anteil; ändert man die Gewichtung einer Klausur, passen sich die anderen automatisch an (Summe bleibt gleich). Eine einzelne Klausur zählt zu 100 % der schriftlichen Leistung. Dazu gibt es einen Hinweis „Wie werden die Klausuren gewichtet?“ im Bereich Schriftliche Leistung und einen Abschnitt in der Hilfe.
- Export und API rechnen mit dem fachbezogenen Anteil.

## 1.11.1 - 2026-12-10

### Korrektur: „⚙ Einstellungen“ an einem Kurs (iOS-Download „einstellungen“)

- Ein Tipp auf „⚙ Einstellungen“ bei einem Kurs lud auf iOS eine leere Datei „einstellungen“ herunter, statt eine Seite zu öffnen. Ursache: Für Kurse gab es die Einstellungsseite nicht; die Anfrage wurde mit einer leeren 404-Antwort ohne Seiteninhalt beantwortet.
- Neu: eigene Seite „⚙ Kurs einstellen“ (Umbenennen, Teilnehmer/innen, Löschen). Die Kachel in der Klassen-Verwaltung und die alte Adresse führen dorthin.
- Fehlerseiten (z. B. „Fach nicht gefunden“) kommen bei den Fach-Einstellungen und der Lehrkräfte-Verwaltung jetzt immer als normale Seite an, nie mehr als leere Antwort.

## 1.11.0 - 2026-12-10

### Synchronisieren im Menü ☰, mit Dialog

- Der Reiter **⋮ Mehr → Synchronisation** der Fachseite entfällt. Stattdessen gibt es im Menü **☰** oben den Eintrag
  **🔄 Synchronisieren** (auch bei SPA-Fächern; in der SPA-Endnotentabelle ebenfalls im ☰-Menü).
- Er öffnet einen **Dialog**: kurze Erklärung, wann zuletzt synchronisiert wurde, der Haken **„Künftig bei jeder Änderung automatisch
  synchronisieren“** und der Knopf **Synchronisieren** (synchronisiert einmal und speichert den Haken). Zum Ausschalten denselben Eintrag
  wählen, den Haken entfernen und speichern.
- `POST /teacher/fach/:id/sync` nimmt dafür `auto_wahl=1` und `auto=1` entgegen; ohne `auto_wahl` bleibt der Haken unverändert.
  Hilfe, Suche und Tests angepasst.

## 1.10.0 - 2026-12-10

### Fach mit Lehrkräften: Mitarbeit anfragen, Benachrichtigung auf der Startseite

- Neu: **🙋 Mitarbeit anfragen** bei Fächern, in denen schon Lehrkräfte eingetragen sind (Klassenseite unter „Weitere Fächer“ bzw. Beitrittsseite einer
  bestehenden Klasse). Nur Lehrkräfte mit LDAP-Zugang; Externe ordnet weiter die Klassenleitung zu.
- Die im Fach eingetragenen Lehrkräfte **und** die Klassenleitung sehen die Anfrage auf der Startseite unter **🔔 Benachrichtigungen** und können sie
  **bestätigen** oder **ablehnen**. Wer zuerst entscheidet, entscheidet für alle – danach verschwindet sie bei den anderen. Bestätigen trägt die
  anfragende Person für alle Halbjahre des Fachs ein. Sie sieht auf ihrer Startseite „wartet auf Bestätigung“ (mit „Zurückziehen“) bzw. die Antwort
  (mit „OK“). Neue Tabelle `fach_anfragen`.
- Geprüft und mit Tests abgesichert: Fächer **ohne** Lehrkraft kann sich jede Lehrkraft mit LDAP-Zugang selbst eintragen – aber nur, wenn sie der Klasse
  angehört oder die Klasse für automatischen Beitritt freigegeben ist (Beitritt über „Klasse anlegen“ mit dem Namen der bestehenden Klasse);
  externe Lehrkräfte können das nicht.
- Hilfe: Artikel „Fächer anlegen und Lehrkräfte zuordnen“ um „Mitarbeit in einem Fach anfragen“ ergänzt.

## 1.9.0 - 2026-12-10

### Lehrkraft nur noch mit Haken eintragen; richtige Markierung in der oberen Leiste

- **Fächer und Vorlagen**: Beim Anlegen eines Fachs gibt es den Haken **Mich als Lehrkraft in diesem Fach eintragen**
  (standardmäßig aus). Bei der **SPA-Fächervorgabe** (beim Anlegen einer SPA-Klasse und beim nachträglichen Laden) gibt es den Haken
  **Mich in allen Fächern als Lehrkraft eintragen** (ebenfalls aus) – vorher wurde die Lehrkraft in alle Fächer der Vorlage eingetragen.
  Beim Umstellen einer Klasse auf SPA durch die Administration wird niemand automatisch eingetragen. Fächer-Vorlagen trugen schon
  bisher keine Lehrkraft ein. Skripte ohne diese Formularfelder verhalten sich wie bisher.
- **Obere Leiste**: Fach-Einstellungen (⚙), Lehrkräfte-Zuordnung, Unterfächer, SPA-Schema, Teilnehmerliste, SPA-Vorlagen und Papierkorb
  markierten fälschlich **Noteneingabe**; sie gehören jetzt zur **Klassen-Verwaltung**. Der Sitzplan einer Klasse markiert
  **Sitzpläne**, der Konferenzmodus **Klassenleitung**.
- Hilfe: Artikel „Fächer anlegen und Lehrkräfte zuordnen“ ergänzt.

## 1.8.0 - 2026-12-10

### SPA: Tastaturnavigation und Synchronisation; Klassenleitung: Sprung zur Klassen-Verwaltung

- **Direkte Endnoteneingabe (SPA)**: Navigation wie in einer Tabellenkalkulation – **↑ ↓** und **Enter** springen in
  derselben Spalte zur Person darüber/darunter, **← →** zum Feld daneben (gesperrte Felder werden übersprungen;
  ↑ ↓ zählen keine Zahlen mehr hoch/runter).
- **Synchronisation für SPA-Fächer**: Die Fachseite von SPA-Fächern hat jetzt wie alle Fächer **⋮ Mehr → Synchronisation**
  (jetzt synchronisieren, automatisch synchronisieren); von der Endnotentabelle aus gibt es im Menü ☰ den Eintrag
  **🔄 Mit Klassenleitung synchronisieren**. Übertragen wird die Gesamtnote des Fachs wie in der Notenübersicht.
- **Klassenleitung**: Auf der Seite einer Klasse gibt es oben den Knopf **🏫 Klassen-Verwaltung dieser Klasse** (springt direkt
  zur Klassen-Verwaltung genau dieser Klasse; vorher nur im Menü ☰ als „Zur Klasse“).
- Hilfe: SPA-Artikel und Klassenleitungs-Artikel angepasst.

## 1.7.0 - 2026-12-10

### Klausuren: Hinweis „muss genehmigt werden“

- Liegt bei einer Klausur **ein Drittel oder mehr** der Personen mit eingetragenen Punkten **schlechter als 4**,
  erscheint über der Tabelle der Hinweis **⚠ Die Klausur muss genehmigt werden** mit Anzahl und Prozentsatz.
  **IHK/SPA:** Note 5 oder 6 (auf ganze Noten gerundet, ab 4,5); **BG:** weniger als 4 Notenpunkte (0 bis 3).
- Es zählen nur Personen, für die Punkte eingetragen sind. Der Hinweis aktualisiert sich beim Eintragen und
  verschwindet wieder, wenn der Anteil unter ein Drittel fällt. Er ist ein Hinweis, keine Sperre.
- Hilfe-Artikel „Klausuren eintragen“ um den Abschnitt „Hinweis: Klausur muss genehmigt werden“ ergänzt.

## 1.6.1 - 2026-12-07

### Excel/CSV-Import auch für SPA-Fächer

- Die **Direkte Endnoteneingabe** eines SPA-Fachs (Tabelle mit Punkten, Prüfung, n/a bzw. Komponenten) hat jetzt
  ebenfalls den Bereich **📥 Endnoten aus Excel oder CSV einlesen**. Die Kopfzeile enthält `Nachname`, `Vorname` und die
  Spaltenüberschriften der Tabelle (je Komponente, oder `Punkte`, `Prüfung`, `n/a`); es gilt das Halbjahr der
  Seite. Punkte 0 bis 15 (Komma oder Punkt), `n/a` als ja/nein; leere Zellen ändern nichts, gesperrte Personen werden übersprungen.
- Neu: `POST /teacher/fach/:id/spa/endnoten/import`. Das Speichern der Felder nutzt denselben Code wie die Eingabe
  per Feld (`src/spa-eingabe.js`).
- Behoben: Der Platzhalter im Einlese-Feld zeigte `&#10;` statt Zeilenumbrüchen.

## 1.6.0 - 2026-12-07

### Direkte Endnoteneingabe: Excel/CSV-Import auch für Lehrkräfte

- Der Bereich **📥 Endnoten aus Excel oder CSV einlesen** gibt es jetzt auch auf der Fachseite unter
  **✏️ Noteneingabe ▾ → Direkte Endnoteneingabe**: Tabelle einfügen oder CSV wählen, Vorschau, Übernehmen.
  Kopfzeile `Nachname`, `Vorname` und eine Spalte `Endnote` (oder `Note` bzw. der Fachname). Es gelten dieselben
  Regeln wie bei der Eingabe im Raster (Teilnehmende, keine Sperre, Notenbereich oder `ntg`); leere Zellen ändern nichts.
- Neu: `POST /teacher/fach/:id/endnoten/import` (Fachzugriff im Halbjahr bzw. Klassenleitung der Klasse). Die Oberfläche
  steckt jetzt in einem gemeinsamen Baustein für Klassenleitung und Fachseite; der Rechenkern arbeitet auf einem
  „Raster“ (ganze Klasse oder ein Fach).
- Hilfe: Artikel „Verrechnung der Halbjahre, Endnoten und Notenkorrektur“ um den Abschnitt ergänzt.

## 1.5.1 - 2026-12-07

### „Meine Klassen“ heißt „Klassen-Verwaltung“

- Der Bereich **Meine Klassen** heißt jetzt **Klassen-Verwaltung**: im oberen Menü, als Seitenüberschrift, bei den
  Zurück-Knöpfen („← Klassen-Verwaltung“), in der Suche (findet auch „meine Klassen“ und „Klasseneinstellungen“),
  in der Hilfe, im Rundgang und in der README.
- Auf der **Startseite** trägt die Kachel den Zusatz **„Klassen-Verwaltung (meine)“**, damit klar ist, dass nur die
  eigenen Klassen gemeint sind; im oberen Menü steht der Name ohne Zusatz.
- Die Hilfe-Bilder zeigen noch die alte Beschriftung (werden beim nächsten Neuerzeugen der Bildschirmfotos angepasst).

## 1.5.0 - 2026-12-07

### Klassenleitung: Endnoten aus Excel oder CSV einlesen

- Im Reiter **Endnoten (Direkteingabe)** der Klassenleitung gibt es den Bereich **📥 Endnoten aus Excel oder CSV
  einlesen**: Zellen samt Kopfzeile aus Excel/LibreOffice/Google Tabellen einfügen oder eine CSV-Datei wählen
  (UTF-8 und das von Excel übliche Windows-1252 werden erkannt). Kopfzeile: `Nachname`, `Vorname` (oder `Name` als
  „Nachname, Vorname“) und je Fach eine Spalte mit dem Fachnamen; Trennzeichen Tab, Semikolon oder Komma.
- Erst eine **Vorschau** (neu/geändert, unverändert, Probleme je Zeile), gespeichert wird nach **Übernehmen**.
  Leere Zellen ändern nichts. Namen werden unabhängig von Groß-/Kleinschreibung und Umlauten zugeordnet.
- Es gelten die Regeln der Direkteingabe: vergangene Halbjahre bzw. Fächer ohne Lehrkraft, nur Teilnehmende,
  keine gesperrten Personen; Noten im Bereich des Notenschlüssels oder `ntg`. Danach wird wie bei der
  Direkteingabe mit der Klassenleitungs-Übersicht synchronisiert.
- Neu: `POST /teacher/klassen/:id/endnoten/import` (nur Klassenleitung), Hilfe-Artikel „Endnoten direkt eintragen“
  um den Abschnitt „Aus Excel oder CSV einlesen“ ergänzt.

## 1.4.3 - 2026-12-02

### Noteneingabe: „Klausuren“ heißt „Schriftliche Leistung“

- Im Menü **✏️ Noteneingabe ▾** der Fachseite heißt der Bereich „Klausuren“ jetzt **Schriftliche Leistung**
  (passend zu „Unterrichtsleistung“ und der Spalte „Schriftliche Note“ der Notenübersicht). Die einzelnen
  Klausuren darin heißen weiter Klausur.
- Hilfe (Artikel „Klausuren eintragen“, Rundgang, Tipps je Fach), Erste-Schritte-Checkliste und Suche
  nennen den neuen Namen; „schriftliche Leistung“ findet den Hilfe-Artikel und die Noteneingabe.

## 1.4.2 - 2026-11-30

### Notenbesprechung: alle Fächer sind immer dabei

- Die weiteren Fächer der Klasse, für die man eingetragen ist, gehören jetzt **automatisch** zur
  Notenbesprechung. Die Auswahl „Weitere Fächer in diese Besprechung einbeziehen“ (die sich nach jeder
  Wahl wieder aufklappte) entfällt; die Fach-Reiter stehen immer da, sobald es mehrere Fächer gibt.
- Die Würfelrunde gilt für alle Fächer gemeinsam. Die Adressen tragen keine Fachwahl (`faecher=…`) mehr;
  eine alte Fachwahl in einer gespeicherten Adresse wird ignoriert.

## 1.4.1 - 2026-11-26

### Abhängigkeiten: Sicherheitsupdates ohne Umbau

- `npm audit fix` (ohne Breaking Changes): `proxy-addr` 2.0.8, `brace-expansion` 2.1.8 und `fast-uri` 2.4.8/3.1.9
  (indirekte Abhängigkeiten) auf die gepatchten Versionen gehoben; dazu Patch-Updates `@fastify/busboy` 3.2.6,
  `better-sqlite3-multiple-ciphers` 13.2.0 und `semver` 7.8.6. Keine Änderung am Programmcode.
- Offen bleibt der Umstieg auf Fastify 5 (und passende Plugin-Versionen), weil die Fixes für `fastify`,
  `@fastify/static` und `find-my-way` nur dort erscheinen; geplant als eigene Version.

## 1.4.0 - 2026-11-26

### Klausuren: Notenspiegel und Klassendurchschnitt

- Neuer Haken **📈 Notenspiegel** je Klausur: blendet unter der Tabelle den **Klassendurchschnitt**
  (mit Median, bester und schlechtester Note, Anzahl der Personen) und den **Notenspiegel** als
  Säulengrafik ein (IHK: ganze Noten 1–6, BG: Notenpunkte 15 bis 0). Der Durchschnitt nutzt die genauen
  Noten; die Anzeige aktualisiert sich beim Eintragen von selbst. Standardmäßig ausgeblendet.
- Der Haken gehört zum Konto (serverseitig gespeichert wie der Statistik-Haken, `notenspiegel_an`).
- Hilfe-Artikel „Klausuren eintragen“ um den Abschnitt „Notenspiegel und Klassendurchschnitt“ ergänzt.

## 1.3.2 - 2026-11-25

### Klausur-Statistik: Haken wird zuverlässig gespeichert

- Der Haken „📊 Statistik“ lag nur im Browser-Speicher (`localStorage`) und ging verloren, wenn der Browser
  seine Website-Daten löschte (Schul-Rechner, privater Modus, Safari nach längerer Pause) oder ein anderes
  Gerät/ein anderer Browser benutzt wurde. Er gehört jetzt zum **Konto** und wird serverseitig gespeichert
  (neue Tabelle `user_einstellungen`, `POST /konto/einstellung`); der Server-Wert hat Vorrang.
- Eine früher im Browser gespeicherte Wahl wird beim ersten Öffnen einmalig aufs Konto übernommen.
- Beim Zurück-Navigieren aus dem Seiten-Cache wird die Anzeige wieder zum Haken passend gesetzt.

## 1.3.1 - 2026-11-25

### Hilfe: „Anforderung nicht erfüllt“ führt zum Feedback

- Kann die Notenapp eine Anforderung nicht erfüllen (Funktion fehlt, keine Antwort in der Hilfe), leitet die
  Hilfe zum Feedback-Formular (vorausgewählt „💡 Ich wünsche mir …“) weiter: Hinweis auf der Hilfe-Startseite,
  am Ende jedes Hilfe-Artikels, bei „Nichts gefunden“ in der Hilfe-Suche (Seite und Live-Suche) und in der
  Suche **Strg+K**. Die Seite, von der man kommt, wird als Herkunft mitgegeben.
- Der Artikel „Feedback geben“ erklärt, wie man eine fehlende Anforderung beschreibt, und wird bei Suchwörtern
  wie „Anforderung“, „fehlt“ oder „geht nicht“ gefunden.

## 1.3.0 - 2026-11-25

### Hilfe: Tipps je Fach (Englisch, Deutsch, Sport)

- Neuer Hilfe-Artikel **„Tipps je Fach: Englisch, Deutsch und Sport“** in der Kategorie
  „Erste Schritte“: Englisch (Klausur in Teile aufteilen, Hörverstehen mit Bewertungstabelle),
  Deutsch (Klausurteile, ein Teil „bestimmt beste Note“), Sport (Datumstabelle in Abschnitte mit
  Zwischennoten und Gewichtung teilen, weitere Unterrichtsleistungen als Zusatzleistung mit Gewichtung).
- **Neu hier?**: Der Banner auf der Startseite verlinkt die Tipps, der geführte Rundgang hat dazu
  den neuen Schritt „Tipps für dein Fach“; der Rundgang-Schritt „Unterrichtsleistung“ nennt jetzt
  auch e/ne und die Abschnitte. Die Artikel „Mehrteilige Klausuren“ und „Unterrichtsleistung“
  verweisen auf die Tipps.

## 1.2.2 - 2026-11-25

### Löschen: kein Sprung mehr auf die Klassenübersicht

- Anfragen zu einer **schon gelöschten** Klausur, Zusatzleistung, Datumstabellen-Termin oder
  -Abschnitt führten bisher auf die Übersicht aller Klassen („Meine Noteneingabe“). Sie führen
  jetzt zurück auf die Fachseite, von der sie kamen (nur der eigene Pfad wird übernommen).
- **Ursache für solche verspäteten Anfragen**: Das Auto-Speichern per Formular-Reload (Datum,
  Gewichtung, Aufgabenzahl …) konnte mit dem Löschen kollidieren. Es wartet jetzt, solange die
  Rückfrage „Klausur löschen?“ offen ist (vorher lud die Seite neu und der Dialog verschwand),
  und entfällt nach bestätigtem Löschen; nach „Abbrechen“ wird wie gewohnt gespeichert.
- Der Bestätigungsdialog sendet ein Formular nie zweimal ab (Doppelklick/doppeltes Ereignis).

## 1.2.1 - 2026-11-25

### Datumstabelle: Abschnittsnotiz aufklappbar, Reiter-Sprung behoben

- **Notiz je Abschnitt aufklappbar**: Im Tabellenkopf steht nur noch „📝 Notiz zum Abschnitt“
  mit einer Kurzvorschau; die Notiz klappt per Klick auf (Zustand bleibt je Abschnitt erhalten).
- **Fehler behoben**: Nach „+ Abschnitt beginnen“ (und ebenso „+ Datum hinzufügen“) sprang die
  Seite auf eine Zusatzleistung und verließ die Datumstabelle. Ursache: Beim Öffnen des Fachs
  gilt der vorgegebene Reiter, der Merkzettel (`localStorage`) behielt aber einen alten Eintrag
  aus einem früheren Besuch, den der Reload nach dem Absenden wieder anwandte. Jetzt wird der
  Merkzettel beim Öffnen auf den tatsächlich angezeigten Reiter gesetzt (gilt für alle Reiter-Gruppen).

## 1.2.0 - 2026-11-25

### Datumstabelle: e und ne, Abschnitte, Notizdatum

- **Neue Fehlstatus `e` und `ne`** neben `n.a.`: **e** (entschuldigt) zählt wie n.a.
  nicht in den Durchschnitt, **ne** (nicht entschuldigt) zählt als schlechteste Note
  (IHK/SPA: 6, BG: 0 Punkte). Eingabe per Tastatur oder Touch-Auswahl; eigene Spalte
  **e / ne** mit den Zählern je Person, Anzeige auch in der Notenbesprechung.
  Neue Spalte `unterricht_noten.status` (bestehende n.a.-Einträge gelten unverändert).
- **Abschnitte (optional)**: Die Datumstabelle lässt sich ab einem Beginn-Datum in
  Abschnitte teilen. Jeder Abschnitt hat Titel, eine **übergeordnete Notiz** (die
  Notizen je Tag bleiben), eine **Zwischennote** je Person (Durchschnitt des
  Abschnitts, in der Tabelle sichtbar) und eine relative **Gewichtung**. Der Ø der
  Datumstabelle ist dann das gewichtete Mittel der Zwischennoten; ohne Abschnitte
  ändert sich nichts. Neue Tabelle `unterricht_abschnitte`.
- **Datum der Unterrichtsnotizen wählbar**: Im Notizdialog der Datumstabelle lässt
  sich das Datum der Notiz frei wählen, so können Notizen auch rückwirkend zu einem
  bestimmten Tag angelegt werden (Vorgabe: heute). Liste und Notenbesprechung zeigen
  das Bezugsdatum. Neue Spalte `notenbesprechung_notizen.datum`.
- **API**: `PUT /termine/{id}/noten` nimmt zusätzlich `"e"` und `"ne"`; die Noten-Abfrage
  liefert `status` je Datumsnote sowie `datumstabelle_abschnitte` und
  `datums_abschnittsnoten` (Abschnitte lassen sich nur in der App einrichten).
- Hilfe-Artikel „Unterrichtsleistung“ um Fehlstatus, Abschnitte und Notizdatum ergänzt.

## 1.1.0 - 2026-11-24

### Fachseite: Reiter neu sortiert

- Die Reiter der Fachseite stehen jetzt so: **Notenübersicht** (beim Öffnen immer vorn) · **✏️ Noteneingabe ▾** · **⋮ Mehr**.
  Das Menü **Noteneingabe** enthält **Unterrichtsleistung**, **Klausuren** und **✏️ Direkte Endnoteneingabe**; unter **Mehr** steckt die
  Synchronisation (nur an Klassen mit Klassenleitung oder wenn in „Meine Funktionen“ eingeschaltet).
- Die direkte Endnoteneingabe ist kein aufklappbarer Block in der Notenübersicht mehr, sondern ein eigener Menüpunkt mit eigener
  Ansicht (bei SPA-Fächern weiter die eigene Seite). Der gewählte Reiter wird wie bisher nach Neuladen und Speichern gemerkt, beim
  frischen Öffnen eines Fachs steht aber immer die Notenübersicht vorn.
- Mehrere Menüs in der Reiter-Leiste sind möglich (Klick außerhalb schließt sie); der Umschalter des Menüs ist hervorgehoben, solange
  einer seiner Punkte aktiv ist. Hilfe angepasst, Tests aktualisiert.

## 1.0.0 - 2026-11-24

### Erste Version für das gesamte Kollegium

Die Notenverwaltung verlässt die Entwicklungsphase (`0.x`) und geht ans Kollegium. Diese Version bringt keine neue Funktion;
sie markiert den Stand, mit dem die Kolleginnen und Kollegen starten. Die Nummer folgt ab jetzt SemVer: Neue Fähigkeiten erhöhen die
Minor-Zahl (`1.x.0`), Fehlerbehebungen und kleine Anpassungen die Patch-Zahl (`1.0.x`).

Der Stand im Überblick (Einzelheiten stehen in den Einträgen darunter):

- **Klassen und Noten:** Klassen, Kurse, Fächer und Schüler/innen anlegen (auch per CSV); Klausuren mit Teilen, Hörverstehen und
  Inhalt & Sprache; Unterrichtsleistung mit Datumstabelle und Zusatzleistungen; Punkte als Zahl **oder Rechnung**, Pfeiltasten-Navigation;
  Notenschlüssel IHK/BG/SPA; Verrechnung der Halbjahre, Endnoten, Notenbesprechung.
- **Auswertung:** Klausur-Statistik (zu schwer/zu leicht, Trennschärfe), Hinweis „knapp vor der besseren Note“, Prozentanzeige – alles
  je Klausur einstellbar (**Klausur einstellen → Extras**).
- **Klassenleitung:** Notenkonferenz mit Sperren, Zeugnisse, Fehlzeiten, Abschluss- und Abgangsübersicht, Synchronisation.
- **Übersichtlich für alle:** „Meine Funktionen“ mit Startprofilen (Standardprofil für neue Konten durch die Administration), Suche
  „Was möchtest du tun?“ (Strg+K), „Erste Schritte“-Checkliste, Hilfe mit Bildern, Suche und geführtem Rundgang, Feedback.
- **Zusammenarbeit und Betrieb:** Sitzpläne, Namen korrigieren (gilt für alle Lehrkräfte der Klasse), Papierkorb, Einladungen, LDAP-Anmeldung,
  verschlüsselte Datenbank mit Sicherung, anonyme Nutzungs- und Funktionsstatistik für die Administration.
- **API für KI-Agenten:** persönliche Schlüssel mit „nur lesen“/„schreiben“, Probelauf (`dry_run`), Dokumentation unter `/api/v1/docs`;
  Schlüssel lassen sich nur in der App verlängern.

## 0.151.0 - 2026-11-24

### Klausur einstellen → Extras: Hinweis „knapp“ einstellbar, Prozentanzeige schaltbar

- In **⚙ Klausur einstellen** gibt es jetzt die Reiter **Allgemein** und **Extras**. Unter **Extras**:
  - **Hinweis „knapp vor der besseren Note“:** Anzeige in **Punkten** (▲ 1,5) oder in **Prozent** (▲ 3,2 %) bis zur
    nächsten besseren Note, jeweils mit **eigener Grenze** (Vorgabe: 2 Punkte bzw. 5 %), oder **ausgeschaltet**.
  - **Prozentzahl bei „Punkte gesamt“** ein-/ausschalten (Vorgabe: an).
  - **„Für alle Klausuren dieses Fachs übernehmen“.**
- Die Einstellungen gelten je Klausur (neue Klausuren starten mit den Vorgaben; Spalten `knapp_modus`,
  `knapp_grenze_punkte`, `knapp_grenze_prozent`, `prozent_anzeige` in `klausuren`) und werden mit „Extras speichern“ übernommen;
  danach bleiben „Klausur einstellen“ und der Reiter Extras offen. Die Erklärzeile unter der Tabelle und der Mouseover passen sich an.
  `POST /teacher/klausuren/:id/extras`; die JSON-Daten der Fachseite liefern `knapp.modus` und `knapp.fehlendProzent`.
- Hilfe ergänzt; Tests in `test/knapp-hinweis.test.js`.

## 0.150.0 - 2026-11-23

### Klausuren: Hinweis, wenn nur noch wenige Punkte zur besseren Note fehlen

- Fehlen einer Person **höchstens 2 Punkte** bis zur nächsten besseren Note, steht in der
  Klausurtabelle neben der Note ein kleines **▲ 1,5** (Mouseover: „Nur noch 1,5 Punkt(e) bis zur Note 2
  (ab 81 %)“), erklärt in einer Zeile unter der Tabelle. Rein **pädagogisch** (Gespräche,
  Nachbesserung); die Note bleibt unverändert. Der Hinweis aktualisiert sich beim Eintragen mit.
- Berechnung (`punkteZurBesserenNote` in `src/grade-calc.js`): kleinste Prozentstufe des Notenschlüssels
  der Klasse, die schon die bessere Note ergibt – bei Dezimalnoten (IHK) die nächste bessere
  **ganze** Note wie bei „ganze Note“, bei BG die nächste Notenpunkt-Stufe; Rundung auf ganze Prozent wie
  bei der Notenvergabe, Extrapunkte zählen mit. Keine Hinweise bei der besten Note, unvollständigen
  Punkten und **mehrteiligen Klausuren**. Die Grenze (2 Punkte) steht in `KNAPP_MAX_PUNKTE`.
- Die JSON-Daten der Fachseite (`/teacher/fach/:id/noten`) enthalten dafür je Klausur `knapp`.
  Hilfe ergänzt; Tests in `test/knapp-hinweis.test.js`.

## 0.149.0 - 2026-11-23

### Suche „Was möchtest du tun?“, Erste Schritte, Standardprofil, API-Schlüssel verlängern

- **🔍 Suche in der Kopfzeile** (Strg+K / ⌘+K / `/`): findet Seiten und Aktionen (z. B. „Klasse anlegen“, „Zeugnis“,
  „Passwort“, „Papierkorb“) und Hilfe-Artikel; ↑ ↓ wählen, Enter öffnet, Esc schließt. **Ausgeschaltete Funktionen** werden
  mit „ausgeschaltet“ gefunden, **Enter schaltet sie ein und öffnet sie** (`POST /konto/funktionen/einschalten`). Admins finden
  die Admin-Seiten. Neu: `src/suche.js`, `static/js/suche.js`, `GET /suche` (JSON).
- **Erste Schritte** auf der Startseite: Checkliste Klasse → Fach → Schüler/innen → erste Klausur (aus den vorhandenen Daten
  abgeleitet, jeder Schritt ein Link). Ganz neu (nichts erledigt) ersetzt sie die Kachelauswahl; sie verschwindet, sobald alles
  erledigt ist, oder mit „Ausblenden“.
- **Startprofil für neue Lehrkräfte** (Admin → Startprofil): Neu angelegte Konten ohne eigene Wahl beginnen mit „Nur Klassen und
  Noten“, „Klassenleitung“ oder „Alles anzeigen“ – ohne Auswahl-Frage. Bestehende Konten bleiben unverändert; jede Person kann das
  Profil jederzeit selbst ändern.
- **API-Schlüssel verlängern:** Auf der Seite „API-Zugang“ gibt es je Schlüssel **↻ Verlängern**: Die Gültigkeit wird auf die
  eingestellte Dauer ab heute gesetzt (nie kürzer als bisher; abgelaufene, nicht widerrufene Schlüssel werden damit wieder
  gültig). Das geht **nur in der App** (angemeldete Person) – die API selbst kann Schlüssel nicht verlängern, ohne Besuch in der
  App läuft ein Schlüssel also ab. Die gewählte Dauer wird jetzt je Schlüssel gespeichert (`api_keys.gueltig_tage`, bei älteren
  Schlüsseln aus Anlage- und Ablaufdatum abgeleitet); „läuft bald ab“ erscheint 14 Tage vorher. Doku (OpenAPI-Hinweis,
  `docs/API.md`) ergänzt.
- Die Funktionsstatistik zählt nun auch die Suche. Hilfe ergänzt; Tests in `test/phase3-suche-api-verlaengern.test.js`.

## 0.148.0 - 2026-11-21

### Punkte gesamt mit Prozentwert

- In der Spalte **Punkte gesamt** (Klausuren und Zusatzleistungen) steht jetzt immer der
  Prozentwert dabei, z. B. `24 / 25 (96 %)` – bisher nur bei Klausuren mit Extrapunkten. Er
  aktualisiert sich beim Eintragen mit; mit Extrapunkten kann er über 100 % liegen.

## 0.147.0 - 2026-11-21

### Pfeiltasten-Navigation in den Eingabetabellen

- In der **Klausur-**, **Zusatzleistungs-** und **Datumstabelle** lässt sich jetzt wie in einer
  Tabellenkalkulation navigieren: **↑ ↓** und **Enter** springen in derselben Spalte zur Person
  darüber/darunter, neu **← →** zum Nachbarfeld derselben Zeile (nächste Aufgabe, Extrapunkte,
  nächster Termin).
- Links/rechts springt nur, wenn der Cursor am Rand des Textes steht oder der Inhalt markiert
  ist – so bleibt das Bearbeiten im Feld normal; nach einem Sprung ist der Inhalt markiert.
  Gesperrte Felder (Notenkonferenz-Sperre) werden übersprungen; eine eingetippte Rechnung wird
  beim Wechsel ausgerechnet. Die Extrapunkte-Spalte hat nun ebenfalls ↑ ↓/Enter.
- Hilfe ergänzt; Test in `test/punkte-rechnen.test.js`.

## 0.146.0 - 2026-11-21

### Rechnen in den Punktefeldern; Banner „Neu hier?“ lässt sich schließen

- **Rechnungen als Punkte:** In den Punktefeldern von Klausuren, Zusatzleistungen und
  Extrapunkten darf man statt einer Zahl eine Rechnung eintippen, z. B. `2+1,5+3` oder
  `(4+2)/2`. Beim Verlassen des Feldes (Tab, Enter, Pfeiltasten) wird sie ausgerechnet, das Feld
  zeigt die Summe, und die Summe wird als Punktzahl der Aufgabe gespeichert (Tipp am Feld:
  „Rechnung: … = …“). Erlaubt: Zahlen mit Komma oder Punkt, `+ − * / × · ÷ :` und Klammern.
  Gerechnet wird mit einem eigenen kleinen Parser, **nicht** mit `eval`
  (`static/js/punkte-rechnen.js`). Ergebnisse werden auf zwei Nachkommastellen geglättet.
- Ungültige Eingaben (`3+`, `abc`, Division durch 0) und Summen über den Höchstpunkten werden rot
  markiert und nicht gespeichert – vorher blieb ein abgelehnter Wert unbemerkt.
- Die Felder sind jetzt Textfelder (`inputmode="decimal"`, Handy-Zahlenblock) und zeigen
  Kommazahlen; gespeichert wird weiterhin eine Zahl, die API und Berechnungen sind unverändert.
  Die Klausur-Statistik rechnet mit dem fertigen Ergebnis.
- **Fehler behoben:** Das Banner „👋 Neu hier?“ auf der Startseite ließ sich mit dem ✕ nicht
  schließen: Seine `display`-Regel hebelte das Attribut `hidden` aus. Jetzt gilt global
  `[hidden] { display: none !important; }` – das beseitigt dieselbe Fehlerklasse auch an anderen Stellen.
- Hilfe ergänzt; Tests in `test/punkte-rechnen.test.js`.

## 0.145.0 - 2026-11-21

### Aufgeräumte Oberfläche, „Meine Funktionen“, Funktionsstatistik und Feedback

**Oberfläche für den Normalfall (Klasse anlegen, Noten eintragen):**

- **Fachseite:** Die Reiter folgen dem Arbeitsablauf: **Klausuren · Unterrichtsleistung ·
  Notenübersicht** (die Eingabe steht vorn, nicht mehr hinter „⋮ Mehr“). Die
  Einstellungen einer Klausur (Gewichtung, Datum, Teile, Anzahl Aufgaben) stecken in
  **⚙ Klausur einstellen**: bei einer neuen Klausur offen, sobald Punkte eingetragen
  sind eingeklappt. Die Kurzanleitung steht unten. Die **Synchronisation** (unter
  „⋮ Mehr“) erscheint nur an Klassen mit Klassenleitung.
- **Noteneingabe:** Filter erst bei mehr als drei Klassen/Kursen; Kacheln ohne „0 Klausur(en)“
  und ohne „🎓 Du“, wenn nur man selbst eingetragen ist.
- **Meine Klassen:** „+ Neue Klasse anlegen“ ist der Hauptknopf, „+ Neuen Kurs anlegen“ als
  Umriss daneben; „Zur Noteneingabe“ steht im ☰-Menü; der rote „Löschen“-Knopf ist von der
  Kurs-Karte verschwunden (jetzt „⚙ Einstellungen“ → Kurs löschen).
- **Klassenseite:** Reiter nur noch **Fächer · Schüler/innen**; „Einstellungen“ ist im ☰-Menü
  als **⚙ Klasse einstellen**, ebenso „📥 Fächer aus Vorlage importieren“ und „💾 Fächer als Vorlage
  speichern“; der erklärende Absatz steckt hinter ⓘ.
- **Fach-Einstellungen:** Unterfächer und Verrechnung unter „Erweitert“ (eingeklappt, solange
  nichts davon in Gebrauch ist).

**Meine Funktionen (Konto):**

- Beim ersten Anmelden wählt man auf der Startseite ein **Startprofil**: *Nur Klassen und Noten*,
  *Klassenleitung* oder *Alles anzeigen*. Unter **☰ → ⚙ Meine Funktionen** lassen sich außerdem
  **Sitzpläne, Notenbesprechung, Klausur-Statistik, Favoriten, Klassenleitung, Synchronisation und
  API-Zugang** einzeln ein- und ausschalten. Es wird nur die **Anzeige** gesteuert (Menüpunkte,
  Reiter, Kacheln, Sterne); nichts ist gesperrt, und die Seiten bleiben erreichbar.
- **Klassenleitung** erscheint von selbst, sobald man als Klassenleitung eingetragen ist;
  **Synchronisation** an Fächern von Klassen mit Klassenleitung. Wer noch nichts gewählt hat,
  sieht wie bisher alles. Die Auswahl liegt in der neuen Tabelle `user_funktionen`.

**Statistik für die Administration (Aktivität):** Neuer Abschnitt **„Welche Funktionen werden
genutzt?“** mit Personen, Anteil der Aktiven, Aufrufen und Tagen je Funktion (Kernfunktionen,
weitere Funktionen, Konto), Hinweis „kaum genutzt“/„nicht genutzt“, dazu **„Was haben die
Lehrkräfte eingeschaltet?“** (Profile und Funktionen, nur Anzahlen). Gezählt wird anonym wie
bisher: ein nicht umkehrbares Profil je Person und **Tag**, keine Uhrzeit, keine Inhalte
(Tabelle `nutzung_funktionen`, nach 400 Tagen gelöscht). Die Klausur-Statistik meldet das
Einschalten per `POST /funktion-genutzt`.

**Feedback:** Unter **💬 Feedback** (Fußzeile und ☰-Menü) können Nutzer:innen **Lob, Wünsche und
Probleme** schreiben, optional mit Funktion. Anonym, solange nicht „Meinen Namen mitsenden“
gewählt ist; 5 bis 2000 Zeichen, höchstens 10 am Tag je Konto. Die Administration sieht sie unter
**Feedback** (Zähler neuer Rückmeldungen in der Leiste, Filter nach Art und Status, „Gelesen“,
„Erledigt“, Löschen). Tabelle `feedback`.

Hilfe ergänzt (Meine Funktionen, Feedback; Reiter der Fachseite); Tests in
`test/funktionen-feedback.test.js`.

## 0.144.0 - 2026-11-21

### Klausur-Statistik, „Neu hinzufügen“, heutiges Datum in der Datumstabelle

- **📊 Statistik zur Klausur** (an-/abschaltbar): Schalter über der Tabelle jeder
  Klausur, zunächst aus, die Wahl wird im Browser gemerkt. Unter der Tabelle zeigt
  sie je Aufgabe Ø Punkte, **Lösungsgrad** (Ø / Höchstpunkte, Balken) mit der
  Einschätzung *zu schwer* (< 30 %) / *ausgewogen* / *zu leicht* (≥ 85 %), den Anteil
  mit voller Punktzahl und mit 0 Punkten und die **Trennschärfe**
  (Item-Rest-Korrelation: wie gut die Aufgabe starke von schwächeren Leistungen
  trennt; ab 0,3 gut, negativ = Warnung). Darüber: Personenzahl, Ø, Median.
  Die Werte rechnen beim Eintragen live mit (`static/js/klausur-statistik.js`).
- Vorsichtig gedacht: Leere Felder zählen als 0, Personen ohne jeden Eintrag nicht
  mit; die Trennschärfe gibt es erst ab 10 Personen, unter 30 Personen steht ein
  Hinweis „nur Orientierung“; Inhalt-/Sprache-Noten mehrteiliger Klausuren werden
  nicht ausgewertet. Nicht enthalten (bewusst, damit die Oberfläche ruhig bleibt):
  Notenverteilung, Cronbachs α, Vergleich über mehrere Klausuren.
- Der **＋-Reiter** bei Klausuren und Unterrichtsleistung heißt jetzt
  **＋ Neu hinzufügen**.
- **Datumstabelle:** Das Datumsfeld ist mit dem heutigen Datum (Ortszeit Berlin)
  vorbelegt; für heute genügt „+ Datum hinzufügen“, sonst vorher ein Datum wählen.
- Hilfe ergänzt (Klausuren, Unterrichtsleistung); neue Tests
  `test/klausur-statistik.test.js`.

## 0.143.0 - 2026-11-19

### API: Schüler:innen umbenennen

- Neuer Endpunkt **`PUT /api/v1/schueler/{id}/name`** (Scope `schreiben`) mit Body
  `{ "nachname": "…", "vorname": "…" }` – ein oder beide Felder; nicht angegebene
  bleiben unverändert. Wie in der App darf das jede Lehrkraft, die der Klasse
  angehört; die Korrektur gilt sofort für alle (ein Datensatz je Person, `schueler_id`
  und Noten bleiben).
- `?dry_run=true` prüft nur. Leere oder zu lange Namen (> 100 Zeichen) → 422, ein
  schon vorhandener Name in der Klasse → 409 `conflict`, fremde Lehrkraft → 403,
  unbekannte Person → 404; die Sammelklasse „Ohne Klasse“ nur für den Admin.
- Antwort: `{ gespeichert, schueler: { id, klasse_id, nachname, vorname, vorher } }`.
- `benenneSchuelerUm` (`src/schueler-utils.js`) kann jetzt Probelauf und einzelne
  Felder; Doku in `src/api-docs.js` (OpenAPI, `/api/v1/docs`) und `docs/API.md`;
  Test in `test/api-v1.test.js`.

## 0.142.3 - 2026-11-19

### Alle Bestätigungsdialoge geprüft

- Alle Bestätigungen der App (Löschen, Abgang, Entfernen, Widerrufen, Sperren,
  Sitzplan übertragen …) wurden mit den Demo-Daten für Lehrkraft und Admin im Browser
  ausgelöst und mit „Löschen/Bestätigen“ beantwortet: in allen 166 geprüften Fällen
  kam der Dialog, und die Aktion wurde abgeschickt. Weitere Fehler wie bei den Personen
  in der Klassenliste (0.142.2) gab es nicht.
- „Teilnehmer entfernen“ bei nachträglich per Suche hinzugefügten Zeilen und „Notiz
  löschen“ (Unterrichtsnotizen) fragen jetzt ebenfalls im neuen Dialog statt im
  Browser-Fenster nach.

## 0.142.2 - 2026-11-19

### Fehler behoben: Löschen aus dem Aktionsmenü wirkungslos

- Nach der Bestätigung im neuen Dialog („Löschen“, „Abgang“ …) wurde die Aktion bei
  den Personen in der Klassenliste nicht ausgeführt, die Person blieb erhalten.
  Ursache: Ein Klick im Dialog schloss das Aktionsmenü der Zeile und entfernte
  damit das Formular, das danach abgeschickt werden sollte. Jetzt bleibt das Menü
  beim Klick im Dialog offen, und `static/js/bestaetigen.js` schickt zur Sicherheit
  eine Kopie des Formulars ab, falls es nicht mehr im Dokument liegt.

## 0.142.1 - 2026-11-19

### Namen ändern: Felder untereinander

- Im Dialog „Name ändern“ (und im Aufklapper der Admin-Klassenseite) stehen
  **Nachname** und **Vorname** jetzt untereinander, mit Beschriftung über dem Feld
  und Feldern über die volle Breite – vorher standen sie versetzt nebeneinander.

## 0.142.0 - 2026-11-19

### Namen von Schüler/innen korrigieren

- Neuer Eintrag **✏️ Name ändern …** im ☰-Menü jeder Person (Klassenseite; in der
  Administration als Aufklapper „Name ändern“). Der Dialog ändert Nachname und
  Vorname, z. B. bei Schreibfehlern.
- Es gibt je Person nur einen Datensatz: Die Korrektur gilt **sofort für alle
  Lehrkräfte der Klasse** und überall (Fächer, Kurse, Notentafeln, Zeugnisse,
  Sitzplan); Noten, Notizen und Zuordnungen bleiben unverändert. Es muss also nur
  eine Person den Fehler beheben.
- Erlaubt ist es jeder Lehrkraft mit Zugriff auf die Klasse (Klassenleitung,
  Fachlehrkräfte, Ersteller/in, Admin) – wie das Anlegen von Personen. Fremde
  Lehrkräfte erhalten 403. Leere oder zu lange (> 100 Zeichen) Namen und ein Name,
  den es in der Klasse schon gibt, werden abgelehnt; nur die Schreibweise der
  eigenen Person (Groß-/Kleinschreibung) zu ändern ist erlaubt.
- `POST /teacher/schueler/:id/umbenennen`, Funktion `benenneSchuelerUm`
  (`src/schueler-utils.js`), Hilfe-Abschnitt ergänzt, Tests in
  `test/schueler-umbenennen.test.js`.

## 0.141.0 - 2026-11-18

### UI/UX: weitere Verbesserungen

- **Hauptnavigation in der Kopfzeile** (ab 900 px Breite): Start, Dashboard, Lehrkräfte,
  Aktivität, Zuweisungen, Einladungen, Hilfe – je nach Rolle; die aktuelle Seite ist
  hervorgehoben (`aria-current`). Am Handy bleibt alles im ☰-Menü.
- **Zurück-Knöpfe als Umriss** (`btn-zurueck`) und „Umbenennen“ sieht anklickbar aus;
  die Kopfzeile der **SPA-Endnotenseite** folgt jetzt auch dem Muster „erster Knopf +
  ☰-Menü“.
- **Hilfetexte zum Aufklappen** (ⓘ) auf der Fachseite statt langer Dauer-Hinweise;
  die **Hilfe-Übersicht** ist am Handy ein Akkordeon (Kategorien zugeklappt).
- **Rückmeldung beim Speichern:** ein kleines Zeichen „Speichert … / Gespeichert ✓ /
  ⚠ Offline“ (`static/js/speicher-status.js`, gilt seitenweit, nicht pro Feld).
- **Eigener Löschen-Dialog** statt `confirm()` (`static/js/bestaetigen.js`):
  Frage im Klartext, klarer Knopf („Löschen“ …), **Abbrechen** ist vorausgewählt.
- **Combobox statt Suchfeld + Auswahlliste:** alle Auswahlen mit `data-filter`
  (Klassen, Lehrkräfte, Fächer) sind ein Eingabefeld mit Trefferliste; Pfeiltasten,
  Enter, Escape; die eigentliche Auswahlliste bleibt im Formular (Pflichtfeld).
- **Favoriten (★)** in der Noteneingabe: Stern an jeder Fach-/Kurs-Kachel, markierte
  Fächer stehen oben im Abschnitt „★ Favoriten“ (neue Tabelle `fach_favoriten`,
  `POST /teacher/faecher/:id/favorit`, nur für eigene Fächer).
- Hilfe-Texte angepasst; neue Tests `test/ux-weitere-vorschlaege.test.js`.
- Nicht umgesetzt: Brotkrumen-Navigation.

## 0.140.0 - 2026-11-18

### Personenlisten ohne eigenes Scrollfenster

- Die Listen der **Schüler/innen** (Klassenseite, auch die ehemaligen mit Abgang,
  und Admin-Klassenseite) und der **Teilnehmer/innen** (Fach/Kurs) sind wieder
  normale Tabellen über die volle Breite – kein eigenes Scrollfenster und kein
  schmaler Block mehr (Klasse `tabelle-offen`). Die breiten Notentafeln und
  Verwaltungslisten behalten ihr seitliches Scrollen, damit die Seite nicht über
  den Rand läuft.

## 0.139.0 - 2026-11-18

### UI/UX: aufgeräumte Seitenköpfe, Reiter auf der Klassenseite, „Weitermachen“

- **Klassenseite in drei Reitern:** **📚 Fächer** (voreingestellt) · **👥 Schüler/innen**
  · **⚙ Einstellungen** (Klasse umbenennen, Freigabe für andere Lehrkräfte,
  Einschulungsjahr). Die Klassenleitung und „Als Klassenleitung eintragen“ bleiben
  über den Reitern sichtbar; die Sammelklasse „Ohne Klasse“ zeigt nur die
  Schüler/innen. Der zuletzt gewählte Reiter wird gemerkt; „Schüler/innen
  hinzufügen“ und „Einschulungsjahr festlegen“ im ☰-Menü wechseln selbst in den
  richtigen Reiter, ebenso Adressen mit `#faecher-lehrkraefte`, `#verrechnung` usw.
- **Fachseite:** In der Kopfzeile bleibt nur „← Meine Noteneingabe“; Sitzplan,
  Notenbesprechung und Zufällig starten stecken im ☰-Menü (vorher vier gestapelte
  Knöpfe). Die Tabelle beginnt am Handy rund 170 px weiter oben.
- **Klassenleitung und Konferenzmodus:** „Zur Klasse“ im ☰-Menü; Halbjahr-Tabs und
  Reiter sind am Handy je **eine scrollbare Zeile** (der aktive Eintrag wird ins
  Sichtfeld geholt) statt acht Zeilen Knöpfe; die **Zurück/Weiter-Leiste im
  Konferenzmodus bleibt beim Scrollen oben stehen**.
- **Meine Klassen:** Papierkorb und Infos stecken im ☰-Menü neben „Zur
  Noteneingabe“; „+ Neue Klasse anlegen“ und „+ Neuen Kurs anlegen“ stehen am Handy
  nebeneinander in einer Zeile – die Klassenliste beginnt deutlich früher.
- **Startseite:** am Handy kompakte Kacheln (Symbol links, Text rechts; die ganze
  Seite passt auf einen Bildschirm) und **„Weitermachen“** mit den bis zu drei
  zuletzt geöffneten Fächern dieser Anmeldung. Sie werden nur in der Sitzung
  gehalten (`src/zuletzt-benutzt.js`): nichts am Konto, nichts auf dem Gerät, beim
  Abmelden weg; es erscheinen nur Fächer, auf die noch Zugriff besteht.
- Technik: gemeinsames Skript `static/js/ui-menues.js` (Menüs schließen per Klick
  daneben/Escape, Bereiche einblenden, Reiter über Adresse aktivieren) und
  Vorlage `views/partials/kopf-menue.ejs` für die ☰-Menüs. Hilfe-Texte und die
  Bildschirmfotos (Klassenseite, Schüler hinzufügen u. a.) sind angepasst.

## 0.138.0 - 2026-11-18

### UI/UX: schnelle Gewinne aus der Überprüfung

- **Kontraste:** Die blauen und roten Knöpfe mit weißer Schrift erreichen jetzt in
  Hell, Dunkel (System) und Dunkel (Auswahl) mindestens 4,5:1 (vorher im
  Dunkelmodus nur 2,8:1 bzw. 3,5:1, hell 4,2:1); neue Farb-Token `--accent-fill`,
  `--danger-fill` (je mit `-hover`). Rote Schrift („Klasse löschen“) wurde
  abgedunkelt, der deaktivierte „← Zurück“ besser lesbar. Ein Test rechnet die
  Kontraste aus der CSS nach.
- **Tabellen** (Schülerliste, Notenübersicht, Verwaltungslisten) schrumpfen auf ihre
  Breite; der leere weiße Block daneben entfällt. Bei Platzmangel scrollen sie wie
  bisher.
- **Berührungsflächen:** Mindestens 44 px für Fußzeilen-Links (Schrift nicht mehr
  11 px), Markenname, Menü-Knopf, Kartenlinks (Noteneingabe/Sitzplan), Klassenkacheln,
  Fachnamen, Hinweis-Banner und – am Handy – Eingabefelder, Punktefelder,
  Löschen-Knöpfe. Gemessen im Handy-Format: 213 → 12 zu kleine Berührungsflächen
  über 17 geprüfte Seiten.
- **Beschriftungen:** Alle Icon-Knöpfe 🗑 und 💾 haben einen Namen für Screenreader
  (z. B. „Klasse 12A löschen“, „Konferenznote Englisch speichern“), die
  Punktefelder („Punkte Adler, Anna – Aufgabe 2“) und Konferenznoten sind
  beschriftet; ein Test prüft alle Vorlagen. Eingabefelder (auch Datum) zeigen den
  Tastaturfokus.
- **Admin → Zuweisungen:** Interne Kurs-Hüllen erschienen als „__kurshuelle_…“ (in
  der Tabelle und in der Fach-Auswahl, auch bei den Einladungen). Jetzt steht dort
  „Kurs“; bei der Klassenleitung tauchen Kurse nicht mehr auf.

## 0.137.0 - 2026-11-18

### Klassenseite: weitere Punkte ins ☰-Menü, Hinweis „Mehr Optionen“

- **➕ Schüler/innen hinzufügen** und **📅 Einschulungsjahr festlegen** (nur
  Klassenleitung) stehen jetzt ebenfalls im ☰-Menü der Klassenseite. Die Bereiche
  (Einzeln / Mehrere auf einmal / CSV-Import / Aus „Ohne Klasse“ bzw. das
  Einschulungsjahr-Formular) sind zunächst verborgen; ein Klick im Menü blendet
  sie ein, springt hin und setzt den Cursor ins erste Feld. Ein zuvor geöffneter
  Schüler-Bereich bleibt nach dem Hinzufügen offen (praktisch für mehrere
  Personen nacheinander), „✕ Schließen“ blendet ihn wieder aus; zur Korrektur
  zurückgegebene Zeilen („Mehrere auf einmal“) öffnen ihn von selbst, und die
  Adresse `#einschulungsjahr-festlegen` bzw. `#schueler-hinzufuegen` öffnet den
  jeweiligen Bereich.
- **Hinweis „Mehr Optionen“** wie ein Hover an **allen** Drei-Balken-Knöpfen:
  Hauptmenü der Leiste, Menü der Klassenseite und Menü je Person (statt des
  bisherigen `title`). Er erscheint beim Darüberfahren bzw. mit der Tastatur und
  verschwindet, sobald das Menü offen ist. Auf Touch-Geräten gibt es kein Hovern;
  dort bleibt das ☰ als Zeichen.

## 0.136.0 - 2026-11-18

### Klassenseite: aufgeräumte Kopfzeile

- **Meine Klassen → Klasse:** In der Kopfzeile ist nur noch der erste Knopf
  („← Meine Klassen“) immer sichtbar. Alle weiteren Aktionen – 📝 Noteneingabe,
  🪑 Sitzplan, 📋 Zeugnisübersicht (SPA), 📥 CSV-Export, 🎓 Klassenleitung und
  🗑 Klasse löschen – stecken hinter den **drei Balken (☰)** daneben und klappen
  als Liste auf (am Handy wie am Rechner). Das Menü schließt per Klick daneben
  und mit Escape, funktioniert auch ohne JavaScript, und „Klasse löschen“ fragt
  wie bisher nach. Gibt es außer dem ersten Knopf nichts, erscheint kein Menü.
- Technisch: Die Kopfzeile ist ein `<div>` statt `<p>` (ein `<details>` darf nicht
  in einem Absatz stehen); der Menü-Knopf hat eine eigene Klasse, damit ihn das
  Skript der Personen-Menüs („Abgang“, „Versetzen“ …) nicht erfasst.

## 0.135.0 - 2026-11-15

### „App neu laden“ im Menü

- Neuer Knopf **🔄 App neu laden** im Menü (☰, neben „App installieren“ und dem
  Farbschema): ein **harter Reload**. Er holt Stylesheets, Skripte und das
  Manifest am Browser-Cache vorbei frisch vom Server, aktualisiert den Service
  Worker und lädt die Seite danach neu (spätestens nach 5 Sekunden, auch wenn
  etwas hängt). Praktisch, wenn die Darstellung nach einer Aktualisierung noch
  veraltet aussieht – vor allem in der installierten App, die keine Adressleiste
  und keine Neu-laden-Taste hat. Anmeldung und gewähltes Farbschema bleiben
  erhalten. In eingebetteter Ansicht (iframe) gibt es den Knopf wie die
  Installieren-Schaltfläche nicht.

## 0.134.0 - 2026-11-13

### Einladungen: Anzeigename in der Liste, zufälliger Star-Trek-Name

- **Anzeigename sichtbar:** Die Einladungslisten (Admin → Einladungen und
  Klassenleitung → Einladungen) haben eine neue Spalte **Name** (mit E-Mail, falls
  angegeben); bei eingelösten Einladungen steht zusätzlich, von wem. So lässt sich
  jeder Link beim Verschicken der richtigen Person zuordnen.
- **Ohne Anzeigename ein zufälliger Name aus dem Star-Trek-Universum** (rund 290
  Einträge: Personen, Raumschiffe, Stationen, Orte, Waffen, Technik, Völker …
  `src/startrek-namen.js`). Die Namen offener Einladungen sind eindeutig (sind alle
  vergeben, kommt eine römische Zahl dazu); die Liste kennzeichnet sie mit
  „🖖 zufällig“, und nach dem Anlegen erscheint eine Rückmeldung.
- Das zufällige Etikett ist **nur zum Wiederfinden**: Es steht **nicht** in der
  Anrede der Mail („Hallo,“ statt „Hallo Worf,“), nicht auf der Einladungsseite,
  nicht im vorbelegten Namensfeld und wird nicht Name des neuen Kontos (dann gilt
  der Benutzername). Dafür neue Spalte `invitations.name_generiert`.
- Behoben nebenbei: Beim Einlösen einer Einladung wurde „eingeladen von“ am neuen
  Konto nicht gesetzt (die Abfrage lud `created_by_id` nicht mit).
- Anlegen der Einladung liegt jetzt gemeinsam für Admin und Klassenleitung in
  `src/einladungen.js` (Anzeigename auf 100 Zeichen begrenzt). Hilfe („Anmelden“)
  ergänzt.

## 0.133.0 - 2026-11-13

### Testphase: Personenansicht bei „Aktivität“, Admin-Artikel aus der Hilfe

- **Admin → Aktivität zeigt vorübergehend wieder die Konten mit Namen:** Tabelle
  „Alle Konten“ mit Einteilung, aktiven Tagen, Anfragen, Eingaben, Fächern,
  letzter Aktivität und Kontoalter; statt des Anonymitätskastens steht ein Hinweis
  „🧪 Testphase“. Gespeichert wird dafür **nichts Neues**: Es bleibt bei einem
  Zähler je Person und Tag (`nutzung_tage`); die Zuordnung zum Namen entsteht erst
  beim Anzeigen, indem der Zählwert jedes aktiven Kontos mit dem Server-Schlüssel
  neu berechnet wird (keine Uhrzeiten je Person, keine Inhalte). **Beenden der
  Testphase:** Umgebungsvariable `AKTIVITAET_PERSONEN=0` – dann zeigt die Seite
  wieder nur Zahlen und Gruppen samt Anonymitätskasten. Nutzung vor Beginn der
  Erfassung (0.128.0) ist nicht enthalten; „Anmeldungen“ je Konto gibt es nicht mehr.
- **Hilfe:** Die Artikel „Administration (für Admins)“ und „Aktivität und
  Auslastung (anonym)“ sind entfernt (samt Bildschirmfotos und Eintrag im
  Screenshot-Skript); die Anonymitäts-Aussage träfe in der Testphase nicht zu.

## 0.132.0 - 2026-11-13

### Aufräumen: Suchfeld über Auswahllisten, Knopf bei „Klasse wählen“

- **„+ Neue Klasse anlegen“ steht jetzt direkt neben „Klasse wählen“** (Meine
  Klassen → Neue Klasse anlegen → Vorhandene Klasse wählen): ein Klick wechselt
  zum Formular für eine neue Klasse und setzt den Cursor ins Namensfeld.
- **Suchfeld über langen Auswahllisten** (`static/js/select-filter.js`, an
  `<select data-filter>`): Es filtert beim Tippen **unscharf** – Groß-/Kleinschreibung,
  Umlaute (ä/ae, ö/oe, ü/ue, ß/ss) und Akzente sind egal, mehrere Wörter müssen
  alle passen (Reihenfolge egal), verstreute Buchstaben („mstr“ für „Muster“) und
  ein Tippfehler bei längeren Wörtern werden verziehen; die besten Treffer stehen
  oben. Genau ein Treffer wird gleich ausgewählt, **Enter** wählt den besten Treffer
  (und schickt das Formular nicht ab), **Esc** leert das Feld, darunter steht die
  Trefferzahl. Ohne JavaScript bleibt die normale Liste.
- Eingebaut bei der **Klassenauswahl** („Vorhandene Klasse wählen“), bei **allen
  Lehrkräfte-Auswahlen** (Lehrkraft einem Fach zuordnen, Co-Klassenlehrkraft,
  Admin: Klassenleitung eintragen, Zuweisungen Lehrkraft → Fach und Klassenleitung)
  sowie bei der **Fach-Auswahl** der Zuweisungen und der **Zielklasse** beim
  Versetzen.
- Hilfe („Klasse anlegen“, „Fächer anlegen und Lehrkräfte zuordnen“) ergänzt.

## 0.131.0 - 2026-11-12

### Sicherheit: Papierkorb schützt fremde Noten, API nur für Schulkonten mit Admin-Kontrolle

- **Papierkorb -- Löschschutz:** Wer die Zuweisung einer anderen Lehrkraft entfernt und dann die Klasse löscht, konnte deren Noten bisher
  über „Sofort löschen“ (oder `DELETE /api/v1/papierkorb/{id}`, oder nach Ablauf der 30 Tage automatisch) vernichten. Jetzt bleibt eine
  Klasse im Papierkorb, solange ein Fach Noten enthält, dem keine Lehrkraft zugeordnet ist: kein „Sofort löschen“ (stattdessen ein Hinweis),
  die API antwortet `409 fremde_noten` (`details.faecher`), der automatische Ablauf überspringt sie. Endgültig löschen kann sie dann nur der
  Admin. `GET /api/v1/papierkorb` liefert dazu `blockiert_durch_faecher`.
- **API nur für Schulkonten (LDAP):** Schlüssel anlegen und benutzen können nur LDAP-Konten; lokale Konten (auch der Admin) nicht -- der
  Menüeintrag „🤖 API-Zugang“ erscheint nur für sie, ein Schlüssel eines lokalen Kontos wird mit `403 nur_ldap` abgelehnt.
- **Gültigkeit höchstens ein Jahr:** Auswahl 30 Tage, 90 Tage, 6 Monate, 1 Jahr (kein „unbegrenzt“ mehr). Bisher unbegrenzte Schlüssel
  laufen ein Jahr nach dem Update ab.
- **Admin: API-Zugänge** (`/admin/api`, neuer Menüpunkt): alle Schlüssel mit Lehrkraft, Ablauf, letzter Nutzung und Status;
  Schlüssel **deaktivieren** (wieder aktivierbar) oder **löschen**; die API insgesamt **abschalten** (Vorgabe: an) -- dann antwortet
  `/api/v1` mit `503 api_deaktiviert` und es lassen sich keine Schlüssel anlegen; die Dokumentation bleibt öffentlich.
- **„Alle laufenden Anmeldungen von LDAP-Konten beenden“** (LDAP-Einstellungen) widerruft jetzt auch alle API-Schlüssel der LDAP-Konten.
- Datenbank: Schema 24 (Spalte `api_keys.gesperrt_at`, Tabelle `app_einstellungen`), wird beim Start automatisch ergänzt.

## 0.130.0 - 2026-11-12

### API: Schüler:innen, Fächer, Laufzeit und Papierkorb

- **`POST /api/v1/klassen/{id}/schueler`:** Personen einer Klasse anlegen
  (Nachname, Vorname; Doppelte – auch in der Anfrage selbst – werden
  übersprungen, neue werden automatisch Teilnehmer:innen aller Fächer der
  Klasse; alles oder nichts, höchstens 500 je Aufruf, `?dry_run=true`).
- **`POST /api/v1/klassen/{id}/faecher`:** Fach in einer Klasse anlegen (wie
  „+ Neues Fach anlegen“): optional `halbjahre` (Nummern oder „3. Halbjahr“),
  die Lehrkraft des Schlüssels wird zugeordnet, die Teilnehmerliste startet mit
  der Klasse; ein vorhandenes Fach wird mit `bereits_vorhanden` zurückgegeben.
- **Laufzeit beim Anlegen** (`POST /klassen`, seit 0.129.0) und jetzt auch
  **nachträglich: `PUT /api/v1/klassen/{id}/laufzeit`** (`einschulung_jahr`,
  `anzahl_jahre` oder `abschluss_jahr`, `null` = Standard; nicht angegebene
  Felder bleiben; Halbjahre mit Daten dürfen nicht wegfallen → `409`).
  Berechtigt sind die Klassenleitung (sobald eine eingetragen ist), sonst die
  Person, die die Klasse angelegt hat, und der Admin. Die Antworten nennen jetzt
  `anzahl_jahre`, `schuljahre`, `halbjahre` und `abschluss_ist_standard`.
- **Papierkorb:** `GET /api/v1/papierkorb` liest die eigenen gelöschten Klassen
  aus (mit `noch_aktiv`, Ablaufdatum, `sofort_loeschbar`); `DELETE
  /api/v1/klassen/{id}` legt eine Klasse in den Papierkorb (wie in der App für
  Lehrkräfte, wiederherstellbar); `POST /api/v1/papierkorb/{id}/wiederherstellen`
  holt sie zurück; **`DELETE /api/v1/papierkorb/{id}`** löscht sie **sofort
  endgültig**, aber nur, wenn keine weitere Lehrkraft mehr mit der Klasse
  verbunden ist (sonst `409 noch_verbunden`). Die API löscht sonst weiterhin
  nichts. Ein POST/PUT ohne Body gilt jetzt als `{}` statt als Fehler.

### Papierkorb in der App

- Neu im Papierkorb: **🗑 Sofort löschen** (ohne die 30 Tage abzuwarten), sichtbar
  nur, wenn niemand sonst die Klasse mehr nutzt.

### Behoben

- `findeLaufendeKlasse()` ignorierte den Papierkorb: Eine Klasse, die alle
  Lehrkräfte gelöscht hatten (`papierkorb_ab` gesetzt), blockierte weiter ihren
  Namen – in der App unsichtbar, aber im Weg bei jeder Neuanlage (auch beim
  Aufnehmen von Teilnehmern in eine Klasse gleichen Namens). Solche Klassen
  zählen jetzt nicht mehr als „läuft schon“. Weil der Name je Schuljahr in der
  Datenbank eindeutig sein muss, bekommt die Papierkorb-Klasse bei einer
  Namensgleichheit den Zusatz „ (gelöscht #<id>)“ (im Papierkorb unsichtbar) und
  erhält beim Wiederherstellen ihren Namen zurück – ist er inzwischen vergeben,
  mit dem Zusatz „ (wiederhergestellt)“. Gilt für Klasse anlegen (App, API, Admin),
  Umbenennen und das Anlegen über Teilnehmerlisten.
- Intern: Laufzeit ändern liegt jetzt in `src/klasse-anlegen.js`
  (`aendereLaufzeit`), Namensfreigabe in `src/klassennamen.js`, Sofort-Löschen in
  `src/papierkorb.js`. Doku (`/api/v1/docs`, OpenAPI, `docs/API.md`) und Hilfe
  („Papierkorb“, „API“) ergänzt.

## 0.129.0 - 2026-11-12

### API: Klassen anlegen

- Neuer Endpunkt **`POST /api/v1/klassen`** (Berechtigung `schreiben`, `?dry_run=true`):
  legt eine Klasse an wie „+ Neue Klasse anlegen“ in der App. Felder: `name`,
  `schuljahr` (Bezeichnung oder ID, Standard: aktuelles Schuljahr),
  `notenschluessel` (`IHK` Standard, `BG`, `SPA`), bei SPA `spa_bildungsgang`
  (`SPA_REGULAR`/`SPA_PIA`, Pflicht) und `spa_vorlage` (`standard`, `keine` oder
  ID einer eigenen Vorlage), `einschulung_jahr`, `anzahl_jahre` oder
  `abschluss_jahr`, `offen_fuer_beitritt`. Die Klasse startet ohne Personen
  (Schüler:innen und Fächer legt man in der App an; bei SPA kommt die
  Fächervorgabe automatisch).
- Wiederholen ist gefahrlos: Läuft die Klasse im Schuljahr schon, wird sie nicht
  doppelt angelegt (`bereits_vorhanden: true`, `zugriff`). Ungültige Angaben
  ergeben `422`, statt wie in der App stillschweigend durch Standardwerte ersetzt
  zu werden. Anlegen dürfen – wie in der App – Lehrkräfte mit Schul-Zugang (LDAP)
  und der Admin.
- Intern: Das Anlegen einer Klasse (Laufzeit, SPA-Fächervorgabe) liegt jetzt in
  `src/klasse-anlegen.js` und wird von App und API gemeinsam genutzt.
  Dokumentation (`/api/v1/docs`, OpenAPI, `docs/API.md`) und Hilfe ergänzt.

## 0.128.0 - 2026-11-12

### Aktivitätsstatistik jetzt anonym

- Die in 0.127.0 eingeführte Statistik (Admin → Aktivität) wertet **keine
  einzelnen Personen** mehr aus: Die Tabelle „Alle Konten“ mit Namen entfällt,
  angezeigt werden nur noch **Zahlen und Gruppen** (Keine Aktivität, Einmal
  reingeschaut, Wenig aktiv, Regelmäßig, Intensiv), „Wann waren die Konten
  zuletzt aktiv?“ (als Gruppen), Verlauf und Auslastung. Bei weniger als 10
  Konten weist die Seite darauf hin, dass sich Einzelne aus den Zahlen
  erahnen lassen. Neu: aufklappbarer Kasten „So bleibt die Statistik anonym“.
- **Datenhaltung:** Es gibt keinen Bezug zum Konto mehr. Je Person wird nur ein
  nicht umkehrbarer Zählwert (HMAC-SHA-256, Schlüssel aus `SECRET` in der
  Server-Umgebung, nicht aus der Datenbank) mit dem **Tag** – nie mit der
  Uhrzeit – gespeichert (`nutzung_tage`). Die Tageszeiten der Auslastung stehen
  nur als Summe über alle Personen (`nutzung_stunden`). Aufbewahrung weiter
  400 Tage. Wird `SECRET` geändert, beginnt das Zählen der Tage je Person neu.
- Migration: Die personenbezogene Tabelle `nutzer_aktivitaet` und die Spalten
  `users.letzter_login`/`users.anmeldungen` aus 0.127.0 werden beim Start
  gelöscht; die Erfassung beginnt damit neu.
- Hilfe: neuer Artikel **„Aktivität und Auslastung (anonym)“** mit Bildschirmfoto
  (erklärt, was gespeichert wird und was nicht), Artikel „Administration“
  verweist darauf; Standardtext „Protokolle“ unter Admin → Rechtliches
  beschreibt die anonymen Zähler.

## 0.127.0 - 2026-11-12

### Aktivität und Auslastung (Admin)

- Neue Admin-Seite **📊 Aktivität** (`/admin/aktivitaet`, Menüpunkt „Aktivität“;
  Zeitraum 30 Tage, 90 Tage oder 12 Monate): Wie viele Konten waren in den
  letzten 7/30 Tagen aktiv, wie viele noch nie? Einteilung aller Konten nach
  aktiven Tagen im Zeitraum – **Keine Aktivität**, **Einmal reingeschaut**,
  **Wenig aktiv** (2–4 Tage), **Regelmäßig** (5–19), **Intensiv** (ab 20) –
  dazu der Anteil derer, die **nie etwas eingetragen** haben, die
  Wiederkehrquote und der Median der aktiven Tage.
- **Verlauf** der aktiven Personen je Tag (je Woche bei 12 Monaten) und
  **Auslastung**: Anfragen im Zeitraum, davon Eingaben, Anfragen je Tag mit
  Nutzung, Spitze (meiste Personen/Anfragen in einer Stunde) sowie eine
  Wochentag-×-Uhrzeit-Karte in Ortszeit.
- Tabelle **Alle Konten** mit aktiven Tagen, Anfragen, Eingaben, Anmeldungen,
  Fächern, letzter Aktivität und Kontoalter.
- Erfasst wird nur ein **Zähler je Person, Tag und Stunde** (Tabelle
  `nutzer_aktivitaet`; Aufrufe und Änderungen; Dateien unter `/static` und die
  Live-Suche der Hilfe zählen nicht, auch API-Anfragen zählen). Gesammelt wird im
  Speicher und alle 30 Sekunden geschrieben; Daten älter als 400 Tage werden
  gelöscht. Neu am Konto: `letzter_login` und `anmeldungen`.
- **Hinweis:** Die Erfassung beginnt mit dieser Version; frühere Nutzung ist
  nicht rekonstruierbar. Die Seite weist darauf hin, solange der gewählte
  Zeitraum länger ist als die Erfassung.
- Standardtext „Protokolle“ unter Admin → Rechtliches nennt die Zähler
  (nur für noch nicht angepasste Texte wirksam); Hilfe-Artikel
  „Administration“ ergänzt.

## 0.126.0 - 2026-11-12

### Hilfe für die Klassenleitung

- Neue Kategorie **🎓 Für die Klassenleitung** in der Hilfe (`/hilfe`) mit
  sieben Artikeln und Bildschirmfotos: Überblick (Klassenleitung werden,
  Rechte), Halbjahresübersicht und Synchronisation, Notenkonferenz
  (Konferenzmodus, Konferenznoten, Sperren/Entsperren, Entsperr-Anfragen),
  Endnoten direkt eintragen, Fehlzeiten und Notizen, Abschluss-/Abgangsübersicht
  mit Zeugnissen und Export, Klasse verwalten (Lehrkräfte, Rechte, Löschschutz).
  Der bisherige Artikel `klassenleitung` wurde dabei erweitert und
  in die neue Kategorie verschoben.
- Zweiter **geführter Rundgang für die Klassenleitung** (9 Schritte) unter
  `/hilfe/rundgang-klassenleitung`; Rundgänge sind jetzt in `RUNDGAENGE`
  (`src/hilfe.js`) beschrieben und haben je einen eigenen gemerkten Fortschritt.
  Die Hilfe-Startseite zeigt beide Rundgänge, Artikel der Klassenleitung
  verlinken ihren Rundgang.
- Bildschirmfotos-Skript (`scripts/hilfe-screenshots.mjs`) erzeugt acht neue
  `leitung-*`-Bilder aus erfundenen Demodaten (Synchronisation, Sperre,
  Entsperr-Anfrage, Konferenznote, Fehlzeiten, Fächer ohne Lehrkraft).

### Behoben

- Im **Konferenzmodus** stand bei gesperrten Personen „gesperrt … von
  unbekannt“ und bei Entsperr-Anfragen „angefragt von —“. Die Namen der sperrenden
  bzw. anfragenden Lehrkraft werden jetzt angezeigt (`holeSperre` in
  `src/noten-sperre.js`, Test ergänzt).

## 0.125.0 - 2026-11-12

- **Hilfe mit Suche und Screenshots (`/hilfe`).** Neuer Menüpunkt „❓ Hilfe“ (und Link in der Fußzeile, auch ohne Anmeldung): 17 Artikel zu allen
  Funktionen -- Anmelden, Klassen und Kurse (Schüler:innen einzeln/als Liste/per CSV, Fächer und Lehrkräfte, Kurs-Teilnehmerliste, Papierkorb,
  Umbenennen), Noteneingabe (Klausuren, mehrteilige Klausuren mit Hörverstehen und Inhalt & Sprache, Unterrichtsleistung, Notenschlüssel, Verrechnung und
  Endnoten, Notenbesprechung, SPA-Lernfelder), Sync und Klassenleitung, API-Zugang, Administration -- mit 22 Bildschirmfotos (`static/hilfe/`).
  Die **Suche** findet Artikel beim Tippen (Live-Vorschläge) oder über „Suchen“; sie versteht Umlaute und Ersatzschreibung („Hoerverstehen“ = „Hörverstehen“)
  und verlangt alle eingegebenen Wörter.
- **Geführter Rundgang (`/hilfe/rundgang`).** 16 Schritte mit Bild, Erklärung, Knopf zur passenden Seite zum Ausprobieren und Link zum Artikel; Zurück/Weiter
  (auch mit den Pfeiltasten), Fortschrittsbalken, Merken des Schritts („Rundgang fortsetzen“). Die Startseite weist neue Nutzer:innen mit einem ausblendbaren
  Hinweis darauf hin.
- Die Screenshots entstehen reproduzierbar aus einer Demo-Datenbank mit erfundenen Namen: `node scripts/hilfe-screenshots.mjs` (siehe README).

## 0.124.0 - 2026-11-12

- **API: Kurse anlegen.** `POST /api/v1/kurse` mit `{"name", "schuljahr", "notenschluessel"}` (wie „+ Neuen Kurs anlegen“ in der App; Standard-Notenschlüssel BG,
  Schuljahr als Bezeichnung oder ID, ohne Angabe das aktuelle). Der Kurs wird der Lehrkraft des Schlüssels zugeordnet; gibt es ihn schon, wird er mit
  `bereits_vorhanden` zurückgegeben (Wiederholen ist gefahrlos), `?dry_run=true` prüft nur. Danach die Teilnehmer mit `POST /faecher/{id}/teilnehmer` aufnehmen.
  Anlegen dürfen Lehrkräfte mit Schul-Zugang (LDAP) und der Admin. Die Anlage-Logik liegt gemeinsam für App und API in `src/kurse.js`.
- **API: Fächer, die zu Lernfeldern gehören (SPA-Komponenten, Unterfächer).** Sie stehen jetzt in `GET /klassen` und `GET /faecher/{id}` mit `art`
  (`fach`, `lernfeld`, `komponente`, `unterfach`, `kurs`) und `uebergeordnet` (Lernfeld bzw. Fach); `GET /faecher/{id}` des Lernfelds nennt die Unterfächer.
  Eintragen (Klausuren, Zusatzleistungen, Datumsnoten, Endnoten) geht direkt in der Komponente bzw. im Unterfach; Lernfeld und Fach mit Unterfächern
  lassen sich lesen (auch von Lehrkräften, die nur einem Unterfach zugeordnet sind), aber nicht beschreiben -- die 409-Antwort nennt die IDs der Unterfächer.
  In SPA-Fächern liefert die Notenübersicht zusätzlich `leistungspunkte` (0–15) und `tendenz`. Dokumentation ergänzt.

## 0.123.0 - 2026-11-11

- **API: Kurse umbenennen.** `PUT /api/v1/faecher/{id}/name` (Berechtigung „schreiben“) mit `{"name": "…"}`: jede Lehrkraft, die dem Kurs
  zugeordnet ist, darf das; der Name gilt für alle Lehrkräfte des Kurses (Namen von Unterfächern ziehen mit), höchstens 100 Zeichen,
  `?dry_run=true` prüft nur. Nur für Kurse (Fächer einer Klasse: 409). Die Prüfungen liegen gemeinsam für App und API in `src/umbenennen.js`.
  Dokumentation ergänzt.

## 0.122.0 - 2026-11-11

- **Kurse: BG ist der Standard-Notenschlüssel.** Beim Anlegen eines neuen Kurses ist „BG (0–15 Punkte)“ voreingestellt (auch wenn kein
  Schlüssel mitgeschickt wird); IHK bleibt wählbar.
- **API: Klassen umbenennen.** `PUT /api/v1/klassen/{id}/name` (Berechtigung „schreiben“) mit `{"name": "…"}`: wie in der App darf das jede
  Lehrkraft der Klasse, der Name gilt sofort für alle, die in der Klasse eingetragen sind; gleiche Regeln (eindeutig je Schuljahr, höchstens
  60 Zeichen, nicht mit „__“ beginnen, Sammelklasse ausgenommen), `?dry_run=true` prüft nur. Die Prüfungen liegen jetzt gemeinsam für App und API in
  `src/umbenennen.js`. Dokumentation (`/api/v1/docs`, OpenAPI, `docs/API.md`) ergänzt.

## 0.121.0 - 2026-11-11

- **Klassen und Kurse umbenennen -- für alle Beteiligten.** Auf der Klassenseite („✏️ Klasse umbenennen“) und auf der Fachseite eines Kurses
  („✏️ Kurs umbenennen“) kann jede Lehrkraft den Namen ändern, die der Klasse bzw. dem Kurs angehört (nicht nur Klassenleitung oder
  Ersteller/in). Der Name steht nur einmal und gilt sofort für alle, die in der Klasse bzw. im Kurs eingetragen sind (Meine Klassen,
  Noteneingabe, Sitzpläne, Klassenleitung ...). Je Schuljahr muss ein Klassenname eindeutig sein (auch ohne Beachtung der
  Groß-/Kleinschreibung); leere, zu lange (Klasse 60, Kurs 100 Zeichen) und mit „__“ beginnende Klassennamen werden abgelehnt. Die Sammelklasse
  „Ohne Klasse“ lässt sich nicht umbenennen. Bei Kursen ziehen die Namen eventueller Unterfächer mit.

## 0.120.0 - 2026-11-11

- **API: Teilnehmerliste.** `POST /api/v1/faecher/{id}/teilnehmer` nimmt Personen mit Nachname, Vorname und Klasse in die Teilnehmerliste eines
  Fachs oder Kurses auf (bis zu 500 je Aufruf) -- dieselbe Logik wie „Manuell anlegen“ bzw. der CSV-Import in der App: fehlende Personen
  werden in der Klasse angelegt, fehlende Klassen im Schuljahr des Fachs als leere Klasse mit dem Notenschlüssel des Fachs, Doppelte
  werden übersprungen, der Notenschlüssel einer vorhandenen Klasse muss passen. Alles oder nichts (bei Fehlern wird auch Neu-Angelegtes
  zurückgenommen), `?dry_run=true` zeigt das Ergebnis ohne Speichern; die Antwort enthält die `schueler_id`s für das Eintragen von Noten.
  Erlaubt ist, wer die Teilnehmer in der App verwalten darf. `GET /api/v1/faecher/{id}/teilnehmer` liest die Liste aus.
- Dokumentation (`/api/v1/docs`, OpenAPI, `docs/API.md`) ergänzt.

## 0.119.0 - 2026-11-11

- **CSV-Import in der Teilnehmerliste eines Kurses.** Auf der Teilnehmer-Seite eines Kurses (und Fachs) gibt es unter „Manuell anlegen“ eine
  Upload-Box „Liste per CSV importieren“ für Dateien mit den Spalten **Nachname;Vorname;Klasse**. Kopfzeile und Trennzeichen (Semikolon,
  Komma, Tab) werden automatisch erkannt; ohne Kopfzeile gelten die ersten drei Spalten. Je Zeile gilt dasselbe wie bei „Manuell anlegen“: fehlende
  Klassen werden im Schuljahr des Fachs als leere Klasse angelegt, der Notenschlüssel muss passen, wer schon Teilnehmer/in ist, wird
  übersprungen. Die Meldung nennt die Zähler („x hinzugefügt, y übersprungen“) und listet nicht übernommene Zeilen (falscher Notenschlüssel, fehlender
  Name oder fehlende Klasse); die übrigen Zeilen werden trotzdem übernommen. Bis zu 1000 Zeilen je Datei.
- Der CSV-Parser (`parseSchuelerCsv`) liest optional eine dritte Spalte „Klasse“ (Kopfzeile „Klasse“/„Klassenname“/„Class“).
- API-Dokumentation: Hinweis, dass Schüler:innen und Teilnehmerlisten in der App gepflegt werden.

## 0.118.0 - 2026-11-11

- **API: Synchronisation mit der Klassenleitung.** Neue Endpunkte `POST /api/v1/faecher/{id}/sync` („Jetzt synchronisieren“) und
  `PUT /api/v1/faecher/{id}/auto-sync` (Haken „automatisch synchronisieren“ ein-/ausschalten; beim Einschalten sofort ein Sync, Konto muss
  dem Fach zugeordnet sein). `GET /api/v1/faecher/{id}` zeigt unter `sync`, ob der Auto-Sync an ist und wann zuletzt (und von wem)
  synchronisiert wurde. Eintragungen über die API lösen den Sync bei eingeschaltetem Auto-Sync wie in der App von selbst aus.
  Dokumentation (`/api/v1/docs`, OpenAPI, `docs/API.md`) ergänzt.

## 0.117.0 - 2026-11-11

- **API für KI-Agenten (`/api/v1`).** Ein Agent oder Programm kann im Namen einer Lehrkraft Klassen, Fächer und Noten **auslesen,
  auswerten und eintragen**:
  - *Auslesen:* Klassen/Fächer/Schüler:innen, Aufbau eines Fachs (Klausuren, Zusatzleistungen, Termine), Notenübersicht, Statistik
    (Durchschnitt, Verteilung, nicht bestanden), Notenschlüssel; *Berechnen:* Note aus Punkten (auch mehrteilige Klausuren) ohne Speichern.
  - *Eintragen:* Klausuren und Zusatzleistungen anlegen, Punkte (mehrere Personen auf einmal), Termine der Datumstabelle und deren Noten,
    Endnoten. Alles oder nichts, Probelauf mit `?dry_run=true`, Wiederholen gefahrlos; gelöscht wird über die API nichts.
  - *Rechte:* Ein Schlüssel handelt mit den Rechten seiner Lehrkraft (Fach- und Halbjahreszugriff, Teilnahme, Notenkonferenz-Sperre).
    SPA-Fächer und Fächer aus Unterfächern lassen sich nicht beschreiben (409), lesen geht.
- **API-Schlüssel:** Menü „🤖 API-Zugang“: Schlüssel `nk_…` anlegen (Klartext nur einmal sichtbar, in der Datenbank nur der Hash), Berechtigung
  „lesen“ oder „schreiben“, Gültigkeit 30 Tage/90 Tage/1 Jahr/unbegrenzt, Widerruf, „zuletzt benutzt“. Begrenzung 120 Anfragen pro Minute.
- **Dokumentation:** Seite `/api/v1/docs` (mit Schnellstart, Regeln, Ablauf und Vorschlag für den System-Prompt eines Agenten),
  maschinenlesbar `/api/v1/openapi.json` (OpenAPI 3) und `docs/API.md`.
- Neue Tabelle `api_keys` (wird automatisch angelegt).

## 0.116.2 - 2026-11-10

- **Korrektur Klausur-Teile: Hörverstehen rundet nicht mehr, Inhalt & Sprache werden direkt gemittelt.**
  - *Hörverstehen:* Die Verrechnungspunkte wurden vor dem Nachschlagen auf ganze Prozent gerundet, 4 von 15 Punkten (26,67 %)
    ergaben dadurch schon Note 2 statt 1. Jetzt gilt die Verrechnungstabelle exakt: ab 4,05 von 15 Punkten die 2, ab 14,25 die 15 usw.
    (bei 20 Punkten ab 6,6 die 3).
  - *Inhalt & Sprache:* Hier trägst du direkt je eine Note bzw. Notenpunkte ein (nicht Rohpunkte); die Teilnote ist deren Mittel
    (Inhalt 4 und Sprache 3 ergeben 3,5; vorher wurden die Eingaben noch einmal über Prozent umgerechnet). Die Obergrenze der Eingabe ist
    die beste Note des Schlüssels (BG 15, IHK 6). Bereits mit dieser Art eingetragene Werte werden jetzt als Noten gelesen und müssen
    gegebenenfalls neu eingetragen werden.
  - Hilfetext und Spaltenköpfe („Inhalt (Note)“, „Sprache (Note)“) angepasst.

## 0.116.0 - 2026-11-10

- **Papierkorb für Klassen.** „Klasse löschen“ blendet die Klasse jetzt nur noch für die löschende Lehrkraft aus: Sie verschwindet
  aus „Meine Klassen“, der Noteneingabe und der Klassenleitungs-Übersicht, die anderen Lehrkräfte der Klasse sehen sie weiter. Jede
  Lehrkraft der Klasse (Ersteller/in, Fach-Zuweisung, Klassenleitung) darf das; Löschen und der Löschschutz für fremde Noten
  entfallen, weil dabei nichts mehr entfernt wird.
- **Papierkorb** (Meine Klassen → „🗑 Papierkorb“): zeigt die eigenen gelöschten Klassen. Jede Lehrkraft kann sie dort für sich
  wiederherstellen. Solange noch Lehrkräfte die Klasse nutzen, steht dort „noch keine Ablaufzeit“ (mit der Zahl der Lehrkräfte).
- **Endgültige Löschung nach 30 Tagen.** Haben alle Lehrkräfte der Klasse sie gelöscht, läuft eine Frist von 30 Tagen (das Ablaufdatum
  steht im Papierkorb). Stellt in der Zeit jemand die Klasse wieder her oder wird eine neue Lehrkraft eingetragen, entfällt die Frist.
  Danach werden Fächer, Klausuren und Noten unwiderruflich gelöscht; die Personen (nur Name) bleiben wie bisher in der Sammelklasse
  „Ohne Klasse“. Die Prüfung läuft beim Start und einmal am Tag.
- **Admin** löscht weiterhin sofort und endgültig.

## 0.115.0 - 2026-11-10

- **Zukünftige Schuljahre in der Noteneingabe ausgeblendet.** Angezeigt werden nur das aktuelle und die vergangenen Schuljahre:
  - In der Schuljahr-Auswahl der Noteneingabe fehlen Schuljahre, die erst noch beginnen.
  - Fächer und Klassen, die ganz in der Zukunft liegen, erscheinen in der Noteneingabe noch nicht; zum 1. August rücken sie von selbst nach.
    Auf der Klassenseite („Meine Klassen“) bleiben sie sichtbar und bearbeitbar.
  - Auf der Fachseite fehlen die Halbjahr-Reiter künftiger Schuljahre; das gerade aufgerufene Halbjahr bleibt immer sichtbar.

## 0.114.0 - 2026-11-10

- **Aktuelles Schuljahr in der Auswahl sichtbar.** In der Noteneingabe steht in der Schuljahr-Auswahl hinter dem laufenden
  Schuljahr „(aktuell)“. Dasselbe gilt für die Schuljahr-Auswahl beim Anlegen von Klassen und Kursen (dort ist das aktuelle Schuljahr
  vorausgewählt) und für die Schuljahr-Liste im Adminbereich. Das Schuljahr beginnt jedes Jahr am 1. August, die Kennzeichnung
  rückt automatisch weiter.
- **Schuljahre legen sich selbst an.** Das aktuelle Schuljahr (z. B. 2026/27 ab dem 1. August 2026) wird beim Start und danach
  einmal am Tag geprüft und bei Bedarf angelegt; die Administration muss das nicht mehr von Hand tun. Vorhandene Schuljahre
  bleiben unverändert, von Hand anlegen geht weiterhin.

## 0.113.0 - 2026-11-09

- **Haken „ganze Note“ auch bei Unterrichtsleistung und Klausur.** In der Notenübersicht hat jetzt jede der drei Notenspalten
  -- Unterrichtsleistung, Schriftliche Note (Klausuren) und Gesamtnote -- ihren eigenen Haken in der Kopfzelle. Wie bei der
  Gesamtnote ändert er nur die Anzeige (der genaue Wert steht beim Darüberfahren), wird je Fach im Browser gemerkt und gilt auch
  nach Live-Änderungen der Punkte.

## 0.112.1 - 2026-11-09

- **Haken „ganze Note“ in der Kopfzelle.** Der Haken zum Runden der Gesamtnote sitzt jetzt direkt unter der Überschrift
  „Gesamtnote“ (bei Fächern aus Unterfächern unter „Fachnote“) statt über der Tabelle. Funktion unverändert.

## 0.112.0 - 2026-11-09

- **Notenübersicht: Gesamtnote auf ganze Note runden.** Über der Notenübersicht eines Fachs (auch bei Fächern aus Unterfächern)
  gibt es den Haken „Gesamtnote auf ganze Note runden“. Er rundet nur die Anzeige in dieser Tabelle (2,36 → 2; 4,5 → 5; bei
  BG-Punkten 9,9 → 10); gespeicherte Noten, Zeugnis, Export und die Berechnung bleiben genau. Beim Darüberfahren steht der genaue
  Wert („Genau: 2,36“). Die Wahl merkt sich der Browser je Fach und gilt auch nach Live-Änderungen der Punkte.

## 0.111.0 - 2026-11-08

- **Hilfetext unter Klausuren.** Im Reiter *Klausuren* steht oben ein eingeklappter Abschnitt „Kurzanleitung: Klausur mit
  mehreren Teilen, Hörverstehen und Inhalt & Sprache“: Schritt für Schritt von der Anzahl der Teile über die Art (Hörverstehen mit
  Verrechnungspunkten, Inhalt & Sprache, Standard) und die Gewichtung bis zu den Punkten und der Verrechnungstabelle.

## 0.110.0 - 2026-11-08

- **Klausur-Teile mit Art: Hörverstehen und Inhalt & Sprache.** Jeder Teil einer mehrteiligen Klausur hat jetzt eine Art:
  - *Standard* wie bisher (Punkte der Aufgaben ergeben prozentual die Teilnote).
  - *Hörverstehen (Verrechnungstabelle)*: eine Aufgabe mit den Verrechnungspunkten (Vorgabe 15, auch 20/25 über „Max. Punkte“).
    Die Note folgt der Verrechnungstabelle, also dem Notenschlüssel der Klasse; die Tabelle (ab wie vielen Punkten welche
    Note, nicht nach dem Komma gerundet) lässt sich unter der Klausur aufklappen und entspricht bei BG der Tabelle für 15/20/25 Punkte.
  - *Inhalt & Sprache* (Mediation, Textaufgabe): zwei Aufgaben (Inhalt, Sprache) bekommen je eine eigene Note, die Teilnote ist
    deren Mittel im einstellbaren Verhältnis (Vorgabe 50:50).
  Die Teilnoten gehen wie bisher gewichtet in die Gesamtnote der Klausur ein (z. B. Hörverstehen 40 %, Textaufgabe 60 %).
  Die Auswahlfelder der Teile-Tabelle speichern jetzt ebenfalls automatisch.
## 0.109.0 - 2026-11-05

- **Eigenes Passwort ändern** (Menü → „Passwort ändern“, `/konto/passwort`) für lokale Konten, vor allem den Admin:
  aktuelles Passwort erforderlich (Fehlversuche führen zur Sperre), neues mit mindestens 8 Zeichen; danach bleibt man
  angemeldet, andere Sitzungen des Kontos werden beendet. LDAP-Konten ändern ihr Passwort im Schulverzeichnis.
- **Kopfzeile mit Menü (☰) auf jeder Bildschirmbreite:** Navigation, Name/Rolle, „Passwort ändern“, Abmelden,
  „App installieren“ und Farbschema liegen im aufklappbaren Menü; die Leiste zeigt nur noch den Namen der Anwendung.
  Schließt mit ☰, Escape, Klick daneben oder nach Wahl eines Links.

## 0.108.1 - 2026-11-05

- **Sicherheit: Dokumentenstamm `public/`.** Zeigte der Dokumentenstamm in Plesk auf das Anwendungsverzeichnis
  (Plesk-Standard), lieferte nginx alle Dateien darin ohne Anmeldung aus -- auch die Datenbank unter `data/` und eine
  alte unverschlüsselte Sicherung. Neu ist der leere Ordner `public/` (nur `robots.txt`) als Dokumentenstamm; die
  README beschreibt die Plesk-Einstellung, eine zusätzliche nginx-Sperre und das Verschieben der Datenbank aus dem
  Webverzeichnis (`DB_PFAD`).
- **Prüfskript** `npm run pruefe:oeffentlich -- <URL>`: fragt von außen ab, ob Datenbank, Quellcode oder
  Konfiguration abrufbar sind (je Datei nur das erste Byte).
- **Sicherheits-Header** auf allen Antworten: `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`,
  über HTTPS `Strict-Transport-Security` (ein Jahr).

## 0.108.0 - 2026-11-05

- **Sicherheit: keine Weiterleitung auf fremde Seiten.** Nach dem Login (`?next=`) und beim Bestätigen des
  Notenschlüssel-Hinweises wurde ein Ziel wie `/\evil.example` akzeptiert -- der Browser landete auf einer fremden
  Seite (z. B. Phishing direkt nach der Anmeldung). Jetzt sind nur Pfade dieser Anwendung erlaubt.
- **Sicherheit: neue Sitzung bei jeder Anmeldung** (Schutz gegen Session-Fixation); die bisherige Sitzung wird
  verworfen.
- **Auf Halbjahre begrenzte Zuordnung gilt auch ohne Halbjahres-Angabe.** Ohne `hj` fielen Notenbesprechung,
  Notenliste, Synchronisieren und das Anlegen von Klausuren, Unterrichtsleistungen und Terminen auf das aktuelle
  Halbjahr zurück -- ohne zu prüfen, ob die Lehrkraft dort zugeordnet ist. Jetzt wird das tatsächlich verwendete
  Halbjahr geprüft.
- **Punkte, Extrapunkte, Termin-Noten, SPA-Eingaben und Besprechungsnotizen nur für Teilnehmer/innen des Fachs.**
  Bisher ließen sich Einträge für beliebige Schüler-IDs anlegen.
- **WebDAV nur per https** (http:// nur für localhost), sonst gingen Benutzer und Passwort unverschlüsselt durchs Netz.
- **LDAP-Einstellungen:** neuer Haken „Beim Speichern alle laufenden Anmeldungen von LDAP-Konten beenden“ -- damit gilt
  eine neue Gruppenprüfung sofort.
- Der Hinweis auf geänderte Notenschlüssel lädt die Klassen der Person nur noch einmal je Seitenaufruf.

## 0.107.2 - 2026-11-05

- **Keine Halbjahre mit Daten mehr entfernen.** Beim Kürzen der Laufzeit einer Klasse wurden nur Klausuren,
  Unterrichtsleistungen und Termine geprüft -- direkt eingetragene Endnoten, SPA-Noten und Fehlzeiten in wegfallenden
  Halbjahren verschwanden aus der Anzeige. Beim Ändern der Halbjahre eines Fachs (und beim Entfernen von Unterfächern)
  zählten SPA-Noten nicht mit, weil sie das Halbjahr als Zahl speichern. Beide Stellen nutzen jetzt dieselbe Prüfung;
  die Meldung nennt die betroffenen Halbjahre. Wieder geleerte SPA-Eingabefelder zählen nicht als Eintragung.

## 0.107.1 - 2026-11-05

- **Wiederherstellen ohne Datenverlust in der Sicherheitskopie.** Bisher wurde das Write-Ahead-Log (`-wal`) der
  bisherigen Datenbank gelöscht -- Änderungen, die nur dort standen (z. B. nach einem harten Abbruch), fehlten in der
  beiseitegelegten Kopie. Jetzt wird es vorher eingearbeitet bzw. mit der Kopie aufbewahrt.
- **Nie zwei Sicherungsläufe gleichzeitig, auch über mehrere Prozesse.** Die Sperre lag nur im Arbeitsspeicher eines
  Prozesses; startete Passenger mehrere Instanzen, sicherte jede. Und schlug schon das Protokollieren fehl, blieb die
  Sperre für immer gesetzt. Jetzt liegt sie in der Datenbank; ein nach zwei Stunden nicht beendeter Lauf gilt als
  abgebrochen.
- **Sauberes Beenden:** Auf SIGTERM/SIGINT schließt die Anwendung offene Anfragen und die Datenbank.

## 0.107.0 - 2026-11-05

- **Notenschlüssel-Änderungen nicht mehr rückwirkend.** Ändert der Admin einen übergeordneten Notenschlüssel (IHK,
  BG, SPA), gilt die neue Fassung ab dem laufenden Halbjahr. Abgeschlossene Halbjahre rechnen mit der Fassung, die zu
  ihrem Ende galt; durch die Notenkonferenz gesperrte Noten mit der Fassung vom Zeitpunkt der Sperre. Bisher änderten
  sich mit jeder Anpassung sofort alle Noten aller Halbjahre, auch gesperrte. Die heute gespeicherten Schlüssel sind die
  ersten Fassungen und gelten für alle bisherigen Halbjahre -- an bestehenden Noten ändert sich nichts. Gilt auch für
  den CSV-Export.

## 0.106.0 - 2026-11-04

- **Notenschlüssel standardmäßig eingeklappt** -- in der Übersicht für alle (`/notenschluessel`) und im Adminbereich
  (*Admin → Notenschlüssel*); nach einem Eingabefehler bleibt der betroffene Schlüssel offen.
- **SPA-Notenschlüssel im Adminbereich editierbar.** Neben IHK und BG gibt es einen eigenen SPA-Schlüssel (Prozent → Note 1–6,
  Vorgabe: die IHK-Werte). SPA-Klassen verwenden ihn für Klausuren und Unterrichtsleistung; Leistungspunkte (0–15) und
  Tendenznote werden daraus abgeleitet, die SPA-Tabelle in der Übersicht zeigt das Schritt für Schritt. Änderungen lösen den
  Hinweis für SPA-Lehrkräfte aus. Die Datenbank-Tabelle wird beim Start automatisch erweitert.
- **Pro Klasse nur noch der Typ.** *Admin → Klasse → Notenschluessel* hat kein Zahlenfeld mehr: die Zahlen der Schlüssel gelten
  für alle Klassen (Admin → Notenschlüssel), die Verrechnung der Halbjahre wird je Fach bzw. in der Klasse eingestellt.
  Eine früher hinterlegte eigene Definition einer Klasse bleibt erhalten und lässt sich mit „Auf übergeordneten Schlüssel
  zurücksetzen“ entfernen.

## 0.105.0 - 2026-11-04

- **Notenschlüssel-Übersicht (`/notenschluessel`): einklappbar und mit SPA.** IHK, BG und SPA stehen als aufklappbare Abschnitte
  untereinander (die von den eigenen Klassen genutzten sind vorgeöffnet, ein Link aus dem Änderungshinweis öffnet den
  jeweiligen Schlüssel). Der SPA-Abschnitt erklärt die Berechnung und zeigt je Prozentstufe des IHK-Schlüssels die IHK-Note,
  die Leistungspunkte (0–15, auch gerundet) und die Tendenznote, dazu die Skala Punkte → Tendenznote.

## 0.104.0 - 2026-11-04

- **Zusammenführung des Branchs `claude/noten-webapp-ldap-integration-cknkop`.** Übernimmt die dort entwickelten Änderungen
  0.95.2 (Löschbestätigung „Fächer ohne Lehrkraft“: XSS behoben) und 0.96.0 (Klassenleitung nur mit eigenem Fach, Löschschutz
  für Noten anderer Lehrkräfte, Sammelklasse „Ohne Klasse“ nur durch den Admin, Versetzen prüft Quelle und Ziel; Datenbank-Migration
  „Schema 23“). Die beiden Einträge stehen unten unter ihren ursprünglichen Nummern.

## 0.103.0 - 2026-11-04

- **SPA: Klausuren und Unterrichtsleistung nach dem IHK-Notenschlüssel.** Bisher rechneten SPA-Klassen den Prozentwert
  über den BG-Punkteschlüssel. Jetzt gilt der IHK-Schlüssel (der übergeordnete aus *Admin → Notenschlüssel*, siehe 0.102.0):
  Klausuren, Unterrichtsleistung und Gesamt zeigen Noten (1–6). Für die Leistungspunkte (0–15) und die Tendenznote wird die
  Note umgerechnet: Punkte = 17 − 3 × Note (1 = 14, 2 = 11, 3 = 8, 4 = 5, 5 = 2, 6 = 0), sodass 1,7 → 2+, 2,3 → 2− usw.
  genau auf der SPA-Notenskala landen. Direkt eingetragene Gesamtpunkte (0–15) bleiben Punkte und haben weiter Vorrang.
  Der Änderungshinweis zu geänderten IHK-Schlüsseln erreicht damit auch SPA-Lehrkräfte.
- Hinweis: Bereits bewertete SPA-Klausuren werden sofort nach dem neuen Schlüssel berechnet; die Leistungspunkte können
  sich dadurch geringfügig ändern (z. B. 100 % ergibt 14 statt 15 Punkte, Tendenz „1“ statt „1+“).

## 0.102.0 - 2026-11-04

- **Übergeordnete Notenschlüssel (IHK, BG) durch den Admin anpassbar.** Neue Seite *Admin → Notenschlüssel*: je Schlüssel
  Prozent-/Noten-Definition, optionaler kurzer Hinweis an die Lehrkräfte und „Auf Standard zurücksetzen“. Die Eingabe wird
  geprüft (Wertebereich, keine doppelten Prozentwerte, Ende bei 0 %, Note wird mit sinkender Prozentzahl nicht besser).
  Alle Klassen ohne eigenen Schlüssel folgen dem übergeordneten Schlüssel (Noten, Notenübersicht und CSV-Export);
  Klassen mit eigener Definition (Admin → Klasse → Notenschlüssel) behalten sie. Speichert man dort eine Definition, die
  dem Standard oder dem übergeordneten Schlüssel entspricht, folgt die Klasse künftig diesem.
- **Hinweis bei Änderungen.** Lehrkräfte, die einen angepassten Schlüssel nutzen (Klasse, der sie zugeordnet sind, ohne
  eigenen Schlüssel), sehen oben auf jeder Seite eine Meldung mit Datum und Hinweistext, bis sie „Verstanden“ wählen oder
  sich den Schlüssel ansehen. Jede inhaltliche Änderung löst sie erneut aus; unveränderte Eingaben nicht.
- **Notenschlüssel ansehen.** Neuer Menüpunkt *Notenschlüssel* (`/notenschluessel`) für alle angemeldeten Personen:
  nur lesend, mit Tabelle je Schlüssel, Datum der letzten Anpassung und Hinweis.
- Neue Tabellen `notenschluessel_global` und `notenschluessel_gelesen` (werden automatisch angelegt).

## 0.101.0 - 2026-11-04

- **Datumstabelle: Notiz zum Unterrichtsinhalt je Datum.** Unter jedem Datum im Spaltenkopf steht ein kleines Textfeld
  „Unterrichtsinhalt“ (bis 300 Zeichen), das beim Verlassen des Feldes gespeichert wird; leer lassen entfernt die
  Notiz. Die Inhalte erscheinen auch in der Notenbesprechung bei der Datumstabelle (als Liste „Unterrichtsinhalte“ und im
  Hinweistext der Termine). Neue Spalte `unterricht_termine.inhalt`.

## 0.100.0 - 2026-11-03

- **LDAP-Anmeldung mit AD-Gruppenprüfung.** Bisher prüfte die Anmeldung nur Benutzername und Kennwort; mit dem Haken
  „Anmeldung ohne Vorab-Import“ konnte sich deshalb jedes Konto des Verzeichnisses (auch von Schüler/innen) ein
  Konto anlegen. Neu: unter Admin → LDAP-Einstellungen (bzw. `LDAP_REQUIRED_GROUP`) lässt sich eine **erforderliche
  AD-Gruppe** eintragen, z. B. `AAD-LUL` (Name oder DN). Nur Mitglieder (auch über verschachtelte Gruppen) dürfen sich
  anmelden; das gilt für bestehende und automatisch angelegte Konten und im Service-Account- wie im Direkt-Bind-Modus.
  Wer mit gültigem Kennwort, aber ohne Mitgliedschaft anmeldet, erhält die Meldung „Dein Konto gehört nicht zur
  Gruppe …“ (kein Konto, keine Sitzung); bei falschem Kennwort bleibt es bei der allgemeinen Meldung. Lässt sich die
  Mitgliedschaft nicht prüfen (Gruppe nicht gefunden, fehlende Leserechte), wird nicht angemeldet. Die Lehrkräfte-Suche
  im Admin-Import zeigt nur Gruppenmitglieder. **Leer = keine Gruppenprüfung** (wie bisher). Bereits angemeldete
  Browser bleiben bis zum Ablauf der Sitzung angemeldet; lokale Konten (z. B. der Admin) sind nicht betroffen.

## 0.99.0 - 2026-10-29

- **Notenbesprechung: Fächer umschalten statt untereinander.** Sind mehrere Fächer einbezogen, stehen sie wie die
  Halbjahre als Reiter (Buttons) oben; angezeigt wird immer nur das gewählte Fach (Noten, Klausuren, Datumstabelle,
  Zusatzleistungen, Notizen). Beim Umschalten bleiben Person, Halbjahr, Fächerwahl und die Würfelrunde erhalten.
  Notizen gehören zum angezeigten Fach.
- **Notenkorrektur in der Notenbesprechung.** Unter den Noten lässt sich die Gesamtnote einer Person auf einen
  Wunschwert korrigieren. Dafür wird ein Korrekturwert errechnet und mit dem heutigen Datum als eigener Termin
  („Korrektur“) in die Datumstabelle eingetragen; er fließt wie jeder Termin in die Unterrichtsleistung und damit in die
  Gesamtnote ein (auch die Verrechnung mit dem Vorhalbjahr wird berücksichtigt). Ist die Wunschnote nicht erreichbar,
  wird der beste erreichbare Wert genommen und das gemeldet. Eine erneute Korrektur am selben Tag überschreibt den
  Korrekturwert, „Korrekturen zurücknehmen“ entfernt ihn wieder. Jede Korrektur steht zusätzlich als Notiz in der
  Besprechung. Nicht möglich ist sie bei direkt eingetragener Endnote, gesperrten Personen, Fächern aus Unterfächern, SPA
  und wenn ein Korrekturwert die Gesamtnote nicht verändern würde (z. B. Zusatzleistungen mit 100 % Gewicht).
  Neue Spalte `unterricht_termine.korrektur`; Korrektur-Termine sind in der Datumstabelle gekennzeichnet.

## 0.98.0 - 2026-10-29

- **Notenbesprechung: Würfelbutton.** „🎲 Würfeln“ ruft die nächste Person zufällig auf; jede Person kommt in
  einer Runde nur einmal dran. Die Zählung läuft linear nach der Reihenfolge des Aufrufs (1 / 24, 2 / 24, …), dazu
  steht, wie viele schon aufgerufen wurden und wie viele noch kommen. ◀ Zurück / Weiter ▶ folgen in der Runde der
  Aufrufreihenfolge. „Neue Runde“ beginnt von vorn, „Runde beenden“ kehrt zur alphabetischen Reihenfolge zurück; sind
  alle dran gewesen, ist der Würfel gesperrt. Auf der Fachseite startet „🎲 Zufällig starten“ die Besprechung gleich
  mit einer zufälligen Person. Der Stand liegt in der Sitzung (getrennt je Fächerwahl und Halbjahr).
- **Notenbesprechung über mehrere Fächer.** In einer aufklappbaren Auswahl lassen sich weitere Fächer derselben Klasse
  hinzunehmen, für die man eingetragen ist. Die Besprechung zeigt dann je Person einen Block pro Fach (Noten,
  Klausuren, Datumstabelle, Zusatzleistungen); die Personen sind alle aus den gewählten Fächern (wer in einem Fach nicht
  teilnimmt, bekommt dort einen Hinweis). Notizen lassen sich einem der gewählten Fächer zuordnen; die Fachwahl bleibt in
  allen Links erhalten. Würfelrunde und Navigation gelten für die gewählte Fächerkombination.

## 0.97.1 - 2026-10-26

- **Klausur: Höchstzahl der Extrapunkte.** In der Zeile „Max. Punkte“ gibt es unter „Extra“ ein Feld für die
  maximalen Extrapunkte (Extra-Aufgaben, die nicht bearbeitet werden müssen). Diese Höchstzahl zählt **nicht** zur
  Gesamtpunktzahl der Klausur (die Prozentrechnung bleibt auf die Punkte der Aufgaben bezogen); erreichte
  Extrapunkte kommen weiterhin zu den Punkten dazu, der Prozentwert kann über 100 liegen. Eingaben über der
  Höchstzahl werden abgelehnt. Ohne Angabe gilt wie bisher die Gesamtpunktzahl als Obergrenze. Die Höchstzahl lässt
  sich nicht unter bereits eingetragene Extrapunkte senken. Spalte `klausuren.max_extrapunkte`.

## 0.97.0 - 2026-10-26

- **Klausur: optionale Extrapunkte.** Bei einteiligen Klausuren gibt es neben den Aufgaben eine Spalte „Extra“.
  Extrapunkte zählen zu den erreichten Punkten; der Prozentwert darf dadurch über 100 liegen (angezeigt als z. B.
  „11.5 / 10 (115 %)“), die Note ist dann höchstens die beste Note des Notenschlüssels. Das Feld ist optional
  (leer oder 0 = keine Extrapunkte), erlaubt sind 0 bis zur Gesamtpunktzahl der Klausur. Allein ergeben Extrapunkte
  keine Note, die Aufgabenpunkte müssen vollständig sein. Bei mehrteiligen Klausuren gibt es keine Extrapunkte (dort
  bestimmen die Teilnoten das Ergebnis). Die Extrapunkte fließen in Notenübersicht, Gesamtnote, SPA-Punkte und CSV-Export ein.
- **Notizen zur Klausur.** Unter der Schülertabelle jeder Klausur steht ein Textfeld „Notizen zur Klausur“
  (bis 5000 Zeichen), das automatisch gespeichert wird (beim Tippen verzögert, beim Verlassen sofort).
- Datenbank: neue Spalten `klausur_ergebnisse.extrapunkte` und `klausuren.notiz` (werden bei Bestandsdatenbanken beim Start ergänzt).

## 0.95.3 - 2026-10-26

- **„Mündlich“ heißt jetzt überall „Unterrichtsleistung“.** Betroffen sind die Spaltenüberschrift „Unterrichtsleistung“
  in der Notenübersicht des Fachs und in der Notenbesprechung (statt „Mündliche Note“), die Beschriftung
  „Gewichtung Unterrichtsleistung“ im Admin-Dashboard, die Hinweistexte (SPA-Noteneingabe), die Spalte
  „Unterrichtsleistung (bewertet)“ im CSV-Export sowie README und Code-Kommentare. Interne Bezeichner (Datenbankspalten,
  JSON-Schlüssel, Routen) bleiben unverändert, es ändert sich keine Berechnung.

## 0.96.0 - 2026-10-12

- **Klassenleitung nur mit eigenem Fach.** Als Klassenleitung eintragen kann sich (solange niemand eingetragen ist)
  jede Lehrkraft, die in der Klasse mindestens ein eigenes Fach hat; ohne Fach erscheint ein Hinweis statt des Knopfs.
  Selbst Eingetragene stehen für alle sichtbar mit „selbst eingetragen am …“ in der Klassenleitungs-Zeile.
- **Löschschutz für Noten anderer Lehrkräfte.** Klassenleitung bzw. erstellende Lehrkraft löschen Fächer,
  Schüler/innen und Klassen nur noch, wenn daran keine Noten anderer Lehrkräfte hängen (auch nicht über „Zuordnung
  entfernen, dann als Fach ohne Lehrkraft löschen“). Alles andere löscht nur der Admin; bei Personen gibt es den
  Hinweis auf „Abgang“.
- **Sammelklasse „Ohne Klasse“ verwaltet nur der Admin.** Wer eine Klasse löscht, wird nicht mehr ihre Klassenleitung
  und sieht damit keine Abgangszeugnisse fremder, dort geparkter Personen. Bestehende Einträge dieser Art entfernt die
  Datenbank-Migration (Schema 23). Personen holt man über „Aus Ohne Klasse übernehmen“ in eine eigene Klasse.
- **Versetzen prüft Quelle und Ziel.** Nur mit Verwaltungsrecht an beiden Klassen (Ziel „Ohne Klasse“ immer erlaubt);
  bisher konnte man in fremde Klassen versetzen bzw. aus der Sammelklasse ganz ohne Recht.

## 0.95.2 - 2026-10-11

- **Sicherheit: Löschbestätigung bei „Fächer ohne Lehrkraft“ (Klassenleitung).** Der Bestätigungstext stand
  ungeschützt im `onsubmit`-Attribut: Die Rückfrage vor dem Löschen erschien nie (ein Klick löschte das Fach samt
  Noten), und ein präparierter Fachname wie `x onmouseover=… y` wurde zu einem ausführbaren Event-Handler im Browser
  der Klassenleitung. Jetzt HTML-maskiert; ein Test verhindert dieses Muster in allen Views.

## 0.95.1 - 2026-10-11

- **Startseite: Kacheln neu angeordnet.** Reihenfolge jetzt Noteneingabe, Meine Klassen, Sitzpläne,
  Klassenleitung.

## 0.95.0 - 2026-10-10

- **Datensicherung (Admin → Datensicherung).** Ein Speicher außerhalb des Servers lässt sich hinterlegen
  (Verzeichnis bzw. eingebundenes Netzlaufwerk oder WebDAV mit Benutzer/Passwort; das Passwort wird verschlüsselt
  gespeichert und nie angezeigt). Die Anwendung sichert dort die komplette Datenbank im eingestellten Intervall
  (Stunden) und behält die neuesten *n* Sicherungen. Die Sicherungsdatei ist ein konsistenter Schnappschuss, der mit
  `DB_ENCRYPTION_KEY` verschlüsselt bleibt (am Ziel keine lesbaren Notendaten) und vor dem Ablegen geprüft wird.
  Dazu: „Verbindung testen“, „Jetzt sichern“, Download des aktuellen Stands, Protokoll der letzten Läufe und Liste der
  Sicherungen am Ziel. Fehler (falsche Zugangsdaten, Ziel nicht beschreibbar …) erscheinen als klare Meldung; nach
  einem Fehler wird nach einer Stunde erneut versucht.
- **Wiederherstellen:** `npm run backup:wiederherstellen -- <datei>` prüft die Sicherung (Schlüssel, Integrität,
  Schema-Version), legt eine vorhandene Datenbank als Kopie beiseite und setzt die Sicherung ein. Ablauf und der
  Hinweis, `DB_ENCRYPTION_KEY` und `SECRET` getrennt aufzubewahren, stehen im README und auf der Admin-Seite.
- Weitere Sicherungsziele (SFTP, S3 …) lassen sich in `src/backup/ziele.js` ergänzen, sobald die IT entschieden hat.

## 0.94.0 - 2026-10-10

- **Datenschutzerklärung und Impressum.** Neue öffentliche Seiten `/datenschutz` und `/impressum` (ohne
  Anmeldung erreichbar), verlinkt in der Fußzeile jeder Seite, auch auf der Anmeldeseite. Die Datenschutzerklärung
  deckt Verantwortliche Stelle, Datenschutzbeauftragte/n, Zwecke und Rechtsgrundlage, verarbeitete Daten,
  Zugriff, Speicherdauer, Cookies/lokale Speicherung (nur ein technisch notwendiges Sitzungs-Cookie, kein
  Tracking, keine Drittanbieter, daher kein Cookie-Banner), Server-Protokolle, Betroffenenrechte und
  Beschwerderecht ab. Das Impressum nennt die Schule als Betreiberin einer schulintern genutzten Anwendung.
- **Admin → Rechtliches** (neuer Menüpunkt): Name, Anschrift, Schulleitung, Kontakt, Datenschutzbeauftragte/r,
  Aufsichtsbehörde sowie optional eigene Texte für Rechtsgrundlage, Speicherdauer und Server-Protokolle.
  Fehlende Angaben stehen auf den Seiten als sichtbare Platzhalter; ohne eigenen Text gelten Standardtexte.
  Alle Eingaben werden HTML-sicher ausgegeben.

## 0.93.0 - 2026-10-09

- **Notenauswahl per Touch.** Auf Touch-Geräten (Handy/Tablet) öffnet das Antippen eines Notenfeldes
  (Datumstabelle, Endnoten-Direkteingabe im Fach und in der Zusammensetzung, Endnoten-Raster der
  Klassenleitung; IHK und BG) statt der Bildschirmtastatur eine Auswahl am unteren Rand: ganz vorne
  **n.a.** (bei den Endnoten **ntg**), danach die Noten des Notenschlüssels (IHK 1–6 mit optional
  „Zwischennoten“ x,3/x,7; BG 0–15), dazu „Leeren“. Nach der Wahl geht es mit der nächsten Person derselben
  Spalte weiter (◀ ▶ zum Blättern, „Fertig“ schließt). Für Werte wie 2,5 schaltet „⌨ Tastatur“ auf die
  normale Eingabe um. **Am PC (Maus/Tastatur) bleibt alles wie bisher:** Note direkt eintippen. Erkennung über
  den primären Zeiger (`pointer: coarse`), das Skript liegt in `static/js/noten-picker.js`.
- **Halbjahres-Reiter brechen um.** Bei Klassen mit vielen Halbjahren machten die Reiter „1. Halbjahr … 6.
  Halbjahr“ die ganze Seite auf dem Handy seitlich breiter als den Bildschirm; sie laufen jetzt in eine
  zweite Zeile.

## 0.92.3 - 2026-10-09

- **Klassenseite: „Weitere Fächer“ farblich abgesetzt.** Der aufklappbare Bereich hat einen gestrichelten
  Rand und einen leicht getönten Hintergrund; der Knopf „Weitere Fächer (n)“ ist als gestrichelter
  Umriss-Knopf gestaltet und hebt sich so von den normalen (gefüllten) Knöpfen ab.

## 0.92.2 - 2026-10-09

- **Fach ohne Lehrkraft öffnen: statt „403 Keine Berechtigung“ das Eintragen anbieten.** Wer Zugriff auf
  die Klasse hat und ein Fach (oder Unterfach) öffnet, in dem noch keine Lehrkraft eingetragen ist, sieht
  jetzt eine Seite „Noch keine Lehrkraft eingetragen“ mit dem Knopf „Für dieses Fach eintragen“. Danach
  geht es direkt im Fach weiter. Ist das Fach schon vergeben, bekommen andere Lehrkräfte den Hinweis, dass
  nur die eingetragene Lehrkraft und die Klassenleitung es bearbeiten dürfen; wer keinen Zugriff auf die
  Klasse hat, bekommt weiterhin 403.

## 0.92.1 - 2026-10-09

- **Klassenseite: „Weitere Fächer“ klappt nach unten auf, statt die eigenen Fächer zu verdecken.** Die
  zwei Reiter „Meine Fächer“/„Weitere Fächer“ entfallen. Die eigenen Fächer stehen immer da; darunter
  öffnet der Knopf „Weitere Fächer (n)“ die übrigen. Zugeklappt sieht man nur die eigenen, aufgeklappt
  alle Fächer. Standard ist zugeklappt (ohne eigenes Fach aufgeklappt); die Wahl wird im Browser gemerkt.
  Die Klassenleitung hat den Knopf weiterhin nicht und sieht alle Fächer immer.

## 0.92.0 - 2026-10-09

- **Fächer nur noch auf der Klassenseite.** „Meine Klassen“ zeigt wieder nur die Klassenkacheln, ohne
  Fächer (die 0.91.0-Ansicht dort entfällt). Auf der Klassenseite sehen Lehrkräfte, die nicht die
  Klassenleitung sind, unter „Fächer und Lehrkräftezuordnung“ zwei Reiter: **Meine Fächer** (Fächer, in
  denen sie selbst oder in einem Unterfach eingetragen sind) und **Weitere Fächer** (alle übrigen, mit
  Lehrkräften und „Eintragen“ bei freien Fächern bzw. Halbjahren). Die Klassenleitung hat diese Reiter
  nicht und sieht alle Fächer immer. Die Noteneingabe bleibt bei den eigenen Fächern.

## 0.91.1 - 2026-10-09

- **Noteneingabe: Haken „Lehrkräfte der Fächer anzeigen“ entfernt.** Die Lehrkräfte stehen wie bisher an
  jedem eigenen Fach; ein Schalter dafür ist nicht mehr nötig.

## 0.91.0 - 2026-10-09

- **Weitere Fächer der Klassen nur noch unter „Meine Klassen“.** Die Noteneingabe zeigt nur noch die
  eigenen Fächer (mit ihren Lehrkräften, „Weitere Halbjahre übernehmen“ und „Austragen“). Die Fächer, in
  denen man nicht eingetragen ist, stehen jetzt in der Kachel der jeweiligen Klasse unter „Meine
  Klassen“, mit ihren Lehrkräften und dem Knopf „Für dieses Fach eintragen“ bei freien Fächern bzw.
  Halbjahren. Dort lassen sie sich pro Klasse **ausblenden** („Ausblenden“/„Anzeigen“, wird im Browser
  gemerkt); für die Klassenleitung bleiben sie dauerhaft sichtbar. Klassen ohne eigenes Fach erscheinen
  nicht mehr in der Noteneingabe.

## 0.90.1 - 2026-10-09

- **„Meine Klassen“: Infos aufklappbar.** Der Infotext oben steht jetzt in einem Block „ℹ️ Infos zu Klassen
  und Kursen“, der standardmäßig eingeklappt ist. Er erklärt zusätzlich, was „+ Neue Klasse anlegen“
  (vorhandene Klasse wählen oder neu anlegen, Freigabe, Klassenleitung) und „+ Neuen Kurs anlegen“
  (Teilnehmer/innen aus mehreren Klassen) bewirken.

## 0.90.0 - 2026-10-09

- **Fächer: nur noch das Zahnrad (⚙).** Auf der Klassenseite steht je Fach nur noch das Zahnrad; ✎, 👥,
  🎓 und 🗑 sowie das ✎ und ✕ bei den Lehrkräften und die Symbole an den Unterfächern sind weg. Alles
  Weitere liegt hinter dem Zahnrad, gilt für IHK/BG **und** SPA und steht in Reitern: **Allgemein**
  (Name, Halbjahre, Unterfächer-Text, Verrechnung bzw. das SPA-Bewertungsschema, dazu **Fach löschen**),
  **Lehrkräfte** (Lehrkraft hinzufügen, ihre Halbjahre ändern, entfernen), **Unterfächer** und
  **Teilnehmer** (nur IHK/BG).
- **Reiter „Unterfächer“ entsteht automatisch**, sobald ein Fach Unterfächer hat (bei SPA also bei allen
  Lernfeldern mit Komponenten). Je Unterfach: Halbjahre der Zusammensetzung (SPA-Komponenten) und die
  zugeordneten Lehrkräfte. Nach jeder Änderung geht es auf demselben Reiter weiter.
- Die Klassenseite zeigt weiterhin die Lehrkräfte je Fach/Unterfach und die Knöpfe zum Selbst-Eintragen
  und -Austragen. Das SPA-Bewertungsschema darf jetzt auch die erstellende Lehrkraft ändern, solange es
  noch keine Klassenleitung gibt (wie bei IHK/BG).

## 0.89.1 - 2026-10-09

- **Klassenseite: Aktions-Icons der Fächer stehen stabil.** ✎, 👥, 🎓, ⚙ und 🗑 sitzen jetzt in einem
  festen Container mit festen Plätzen (je Fach fünf, je Unterfach zwei). Fehlt eine Aktion, bleibt ihr
  Platz frei, sodass die übrigen Icons in jeder Zeile an derselben Stelle stehen und nicht mehr je nach
  Namenslänge in die nächste Zeile rutschen. Auf dem Handy stehen die Icons rechtsbündig in einer eigenen
  Zeile unter dem Fachnamen, am Desktop rechts neben dem Namen. Das Halbjahr-Popup (✎) bleibt ein
  schwebendes Formular und verschiebt die Zeile nicht.

## 0.89.0 - 2026-10-09

- **SPA-Editor: Reiter „Allgemein" für die Fach-weiten Optionen.** Die Haken **im Abschlusszeugnis
  zeigen**, **mit Prüfung**, **„n/a" je Person möglich** und **als Komma-Note (z. B. 3,0)** standen
  bisher in jedem Halbjahr einzeln, gelten aber für das ganze Fach. Sie stehen jetzt einmal je Fach im
  neuen Reiter „Allgemein" (neben den Reitern der vier Halbjahre) -- in den SPA-Vorlagen und beim
  Bewertungsschema eines Fachs (⚙). Zeugnisposition und Prüfung nennen dort ihr Halbjahr (leer =
  letztes aktives Halbjahr; bei der Zeugnisposition mehrere möglich, z. B. `2, 4` für Praxis mit zwei
  Zeilen im Abschlusszeugnis). Bestehende Vorlagen und Klassen bleiben unverändert und werden korrekt
  in den Reiter übernommen.
- **Namensspalte fixiert auch in der SPA-Zeugnisübersicht** (Klassenleitung).

## 0.88.5 - 2026-10-09

- **Namensspalte fixiert auch in der Abschluss-/Abgangsübersicht** (beide Seiten) **und in den
  direkten Noteneingaben**: Direkte Endnoteneingabe eines Fachs (IHK/BG und SPA) sowie das
  Endnoten-Raster der Klassenleitung. Die Spalte „Schüler/in" bleibt beim seitlichen Scrollen
  links stehen.

## 0.88.4 - 2026-10-09

- **Namensspalte auch in der Halbjahresübersicht und der Notenübersicht fixiert.** Wie in den
  Noten-Tafeln bleibt die Spalte „Schüler/in" beim seitlichen Scrollen links stehen -- in der
  Halbjahresübersicht (Klassenleitung, beide Seiten) und in der Notenübersicht eines Fachs (auch
  bei Fächern aus Unterfächern). Dazu werden die Tabellenrahmen intern getrennt gezeichnet
  (gleiches Aussehen), damit am Rand der festen Spalte nichts durchscheint.

## 0.88.3 - 2026-10-09

- **Fach öffnen: immer zuerst die Notenübersicht.** Bisher stand beim Öffnen eines Fachs der
  zuletzt benutzte Reiter (z. B. Klausuren) vorn. Jetzt beginnt jedes neue Öffnen -- aus der
  Noteneingabe-Übersicht, über die Klassenseite oder per Adresse -- mit der Notenübersicht.
  Der gewählte Reiter bleibt nur erhalten, solange man auf der Fachseite bleibt: Neuladen,
  Zurück-Taste, Formular absenden (z. B. Klausur anlegen) und Halbjahr wechseln.

## 0.88.2 - 2026-10-09

- **Datumstabelle: Hinweistext aufklappbar**, standardmäßig eingeklappt („Hinweis zur
  Datumstabelle"). Die Seite wird dadurch kompakter; der Text bleibt mit einem Klick erreichbar.

## 0.88.1 - 2026-10-09

- **Noteneingabe: Namensspalte bleibt beim seitlichen Scrollen links stehen** -- in der
  Datumstabelle (Unterrichtsleistung) sowie in den Tafeln für Klausuren und
  Unterrichtsleistungen. Auf dem Handy sieht man so immer, zu welcher Person die Zelle gehört.
  Lange Namen brechen auf schmalen Bildschirmen um, damit die feste Spalte nicht zu breit wird.

## 0.88.0 - 2026-10-09

- **Fach einstellen über ein Zahnrad (⚙), auch bei IHK/BG.** Wie bei SPA gibt es am Fach
  ein ⚙ (für die Klassenleitung bzw. die erstellende Lehrkraft, solange es keine
  Klassenleitung gibt). Die neue Seite vereint:
  - **Unterfächer als Text**, eines pro Zeile: `Name; Gewicht; Halbjahre`, z. B.
    `Algebra; 3; 3-4` (Gewicht in der Fachnote, leer = 1; Halbjahre als Liste oder Bereich,
    leer/`alle` = alle). Eine Zeile entfernen löscht das Unterfach, solange nichts darin
    eingetragen ist (sonst Hinweis).
  - **Name** und **Halbjahre** des Fachs (Halbjahre mit eingetragenen Noten bleiben geschützt),
  - **Verrechnung der Halbjahre** (optional für alle Fächer der Klasse).
- **Entfernt** auf der Klassenseite: die Symbole ✎ (Halbjahre von Fach/Unterfach), 📖 (Unterfach
  hinzufügen), 🗑 am Unterfach, ⚖️ (Verrechnung) und der Dialog am Fachnamen -- der Fachname
  ist jetzt ein Link zur Noteneingabe. Die **Übersicht bleibt** auf der Hauptseite (Fächer mit
  Unterfächern, Halbjahren und Lehrkräften, Verrechnungs-Tabelle mit ⚙ je Fach). SPA-Fächer
  behalten ihr Bewertungsschema-⚙ und die Komponenten-Schalter.

## 0.87.3 - 2026-10-09

- **Kein Eintragen als Lehrkraft bei Fächern mit Unterfächern.** Der Knopf „Für dieses
  Fach eintragen" (Noteneingabe, Klassenseite, Beitrittsseite) erscheint nur noch bei
  Fächern **ohne** Unterfächer -- bei allen Notenschlüsseln, auch bei SPA-Fächern mit
  Komponenten (z. B. Lernfeld 3). Eingetragen wird man dort in den Unterfächern bzw.
  Komponenten. Das gilt auch serverseitig (Direktaufruf und Beitritt mit Fachname).

## 0.87.2 - 2026-10-09

- **Stift-Symbol (Halbjahre des Fachs ändern)** erscheint auf der Klassenseite nur noch
  für die Klassenleitung -- bzw. für die erstellende Lehrkraft, solange es noch keine
  Klassenleitung gibt (und den Admin). Auch der Direktaufruf ist auf diese Personen
  beschränkt; bisher durfte jede Lehrkraft mit dem Fach die Halbjahre ändern.
- **Fach ohne Lehrkraft übernehmen beim Beitritt.** Wer einer freigegebenen Klasse beitritt
  (Klasse mit gleichem Namen anlegen bzw. „Vorhandene Klasse wählen"), wurde bisher
  abgewiesen, wenn er ein vorhandenes Fach ohne Lehrkraft eintippte. Jetzt wird er dafür
  eingetragen (und kann sich später selbst austragen). Die Beitrittsseite listet die
  Fächer ohne Lehrkraft zum direkten Übernehmen auf; Fächer mit Lehrkraft bleiben
  geschützt.

## 0.87.1 - 2026-10-09

- **App-Symbol auf dem iPhone robuster.** Das iOS-Symbol (180 × 180 Pixel, PNG) liegt
  jetzt zusätzlich unter den festen Adressen `/apple-touch-icon.png` und
  `/apple-touch-icon-precomposed.png` (dort fragt iOS von sich aus nach, wenn ihm der
  Link im Seitenkopf nicht genügt); `/favicon.ico` liefert ebenfalls ein Symbol statt
  einer Fehlerseite. Das Manifest enthält nur noch PNG-Symbole (iOS kann kein SVG).
  Ein schon installiertes Symbol aktualisiert iOS nicht: die App vom Home-Bildschirm
  löschen und neu installieren.

## 0.87.0 - 2026-10-09

- **Noteneingabe zeigt auch die Fächer der anderen Lehrkräfte** der eigenen Klassen
  (Klassen, die man angelegt hat oder denen man beigetreten ist), jeweils mit den
  eingetragenen Lehrkräften. Der Abschnitt „Weitere Fächer der Klasse" lässt sich je
  Klasse **ausblenden** (wird im Browser gemerkt); die **Klassenleitung** sieht alle
  Fächer der Klasse dauerhaft, auch ohne eigenes Fach. Ein Schalter blendet die
  Lehrkräfte aller Fächer ein/aus.
- **Fächer ohne Lehrkraft: selbst eintragen.** Ist zu einem Fach (in einzelnen
  Halbjahren) noch niemand eingetragen, kann sich jede Lehrkraft mit Zugriff auf die
  Klasse dafür eintragen -- auch wenn sie das Fach nicht angelegt hat (Noteneingabe und
  Klassenseite). Es zählen die noch nicht vergangenen Halbjahre ohne Lehrkraft. Wer sich
  selbst eingetragen hat, kann sich wieder **austragen**, das Fach ist danach wieder
  frei. Alle anderen Zuordnungen (auch die von der Klassenleitung vergebenen) verwaltet
  nur die Klassenleitung.

## 0.86.0 - 2026-10-09

- **Klassenleitung eintragen für alle mit Klassenzugriff.** Bisher konnte sich nur die
  erstellende Lehrkraft (oder der Admin) als Klassenleitung eintragen. Jetzt kann es
  jede Lehrkraft mit Zugriff auf die Klasse -- auch ohne sie angelegt zu haben --,
  **solange noch niemand eingetragen ist**. Zwei gleichzeitige Eintragungen: nur die
  erste gilt.
- **Danach übernimmt diese Person die Verwaltung der Klasse.** Weitere Personen können
  sich nicht mehr selbst eintragen (die Klassenleitung trägt Co-Klassenleitungen ein; der
  Admin darf immer). Die erstellende Lehrkraft verliert ihre Sonderrechte
  (Fächer/Schüler löschen, Abgang, Abgangszeugnis, Sicht auf alle Fächer in der
  externen Schnittstelle, Export der Klasse ohne eigenes Fach), behält aber den normalen
  Zugriff. Wird die Klassenleitung später entfernt, gilt wieder die alte Regel.

## 0.85.1 - 2026-10-08

- **Einladungslinks sind wirklich nur einmal einlösbar.** Das Einlösen und das
  Anlegen des Kontos laufen jetzt in einer Transaktion: Der Link wird zuerst als
  verbraucht markiert, nur dann entsteht das Konto. Auch bei gleichzeitigen Aufrufen
  mit demselben Link bekommt nur der erste ein Konto. Ein gescheiterter Versuch
  (Benutzername vergeben, Passwort zu kurz) verbraucht den Link nicht.

## 0.85.0 - 2026-10-08

- **Als App installieren.** Neuer Knopf „📲 App installieren" in der Kopfzeile:
  - Android, Windows, Linux (Chrome, Edge, Chromium): öffnet direkt den
    Installationsdialog des Browsers. Bietet der Browser ihn gerade nicht an,
    erscheint eine kurze Anleitung (Menü bzw. Installieren-Symbol der Adressleiste).
  - iPhone/iPad: eine Schritt-für-Schritt-Anleitung (Safari → Teilen →
    „Zum Home-Bildschirm" → „Hinzufügen"); Safari am Mac: „Zum Dock hinzufügen";
    Firefox: Hinweis, dass dort keine Installation möglich ist.
  - Läuft die Seite schon als App (oder eingebettet im Lehrerkalender), erscheint der
    Knopf nicht.
- Technik: Web-App-Manifest (`/manifest.webmanifest`), Service Worker (`/sw.js`),
  App-Symbole (auch maskierbar und für iOS) unter `static/icons/`. Der Service Worker
  speichert **keine** Seiten oder Daten zwischen; ohne Verbindung erscheint nur eine
  Hinweisseite. Die Installation braucht https (außer auf localhost).

## 0.84.1 - 2026-10-07

- **Direkte Endnoteneingabe** (Fachseite) ist beim Öffnen der Seite **eingeklappt**.
  Beim **Wechsel des Halbjahres** bleibt sie offen, wenn sie offen war.
- Der Knopf zeigt deutlicher, dass die Eingabe offen ist: dunkel hinterlegt, fett,
  mit Unterstrich und Pfeil (▸ zu / ▾ offen).

## 0.84.0 - 2026-10-07

- **SPA-Fächervorgabe komplett editierbar, als Vorlage ablegbar.** Neue Seite
  „SPA-Vorlagen" (erreichbar über das Anlegeformular für SPA-Klassen und die
  Klassenseite): Fächer/Lernfelder anlegen, umbenennen, entfernen; je Halbjahr
  festlegen, ob das Fach vorhanden/aktiv ist, ob es mit einem Punktwert oder
  aus gewichteten Komponenten bewertet wird (Komponenten frei benennbar, feste
  Prozente oder „Rest"), wie mit Vorwerten verrechnet wird (50/50, gewichtet mit
  Vorgänger-Halbjahr, anderem Fach oder Prüfungsnote, Mittelwert aus Halbjahren)
  sowie Abschlusszeugnis, Prüfung, „n/a" und Komma-Note. Eine neue Vorlage startet
  als Kopie der Standard-Vorgabe (SPA regulär/PiA), einer eigenen Vorlage oder leer.
  Ungültiges (z. B. mehr als 100 %, Fächer, die sich im Kreis verrechnen) wird
  mit Meldung abgelehnt.
- **Beim Anlegen einer SPA-Klasse** lässt sich die Standard-Vorgabe (wie bisher
  vorbelegt), eine eigene Vorlage oder **keine Vorlage** wählen; die Fächer können
  später über „SPA-Fächervorgabe laden" (Klassenseite, Klassenleitung) nachgeladen
  werden -- dabei entstehen nur Fächer, die es noch nicht gibt. Die Fächer einer
  Klasse lassen sich auch als Vorlage ablegen.
- Die Klasse bekommt eine **Kopie** des Schemas (je Fach); spätere Änderungen an
  der Vorlage ändern bestehende Klassen nicht. Das Schema eines einzelnen Fachs
  lässt sich in der Klasse mit ⚙ anpassen (Klassenleitung). Bestehende Klassen
  folgen unverändert der Standard-Vorgabe.

## 0.83.0 - 2026-10-07

- **Untertabelle je Fach** in der Halbjahres- und der Abschluss-/Abgangsübersicht
  (ausklappbar unter der Haupttabelle, „⚙ Zusammensetzung <Fach>"; auf den
  Seiten unter „Meine Klassen" und im Klassenleitungs-Bereich): zeigt je Person
  die **Noten der Unterfächer** bzw. die **Punkte der SPA-Komponenten**
  (LF2/LF3) samt ihrem Anteil in der Spaltenüberschrift und der Fachnote
  als letzte Spalte. In der Abschlussübersicht steht je Bestandteil der
  Durchschnitt über seine Halbjahre, die Werte der einzelnen Halbjahre erscheinen
  als Tooltip.

## 0.82.0 - 2026-10-07

- **Zusammensetzung der Fächer** ist in der **Halbjahres-** und der
  **Abschluss-/Abgangsübersicht** sichtbar (unter dem Fachnamen, „⚙ …"; auf den
  Seiten unter „Meine Klassen" und im Klassenleitungs-Bereich), für alle
  Notenschlüssel:
  - Fach mit Unterfächern (IHK/BG/SPA): Halbjahresübersicht zeigt die im
    Halbjahr geltenden Unterfächer mit ihrem Anteil an der Fachnote
    („Algebra 75 % · Geometrie 25 %"); die Abschlussübersicht zeigt alle
    Unterfächer, bei Teilzeiträumen mit den Halbjahren („Algebra (3.–4. Hj.)").
  - SPA-Fächer mit Komponenten (LF2, LF3): die im Halbjahr aktiven Komponenten
    mit ihren Prozentwerten (abgewählte Komponenten fehlen); in der
    Abschlussübersicht alle Komponenten.
  - Fächer ohne Unterfächer, bzw. Halbjahre mit direkter Bewertung, zeigen
    nichts an.

## 0.81.0 - 2026-10-07

- **Halbjahresübersicht und Abschluss-/Abgangsübersicht** zeigen unter jedem
  Fachnamen die **zugeordneten Lehrkräfte** („🎓 Name, …", bzw. „keine
  Lehrkraft"). In der Halbjahresübersicht zählen die Zuordnungen, die im
  gewählten Halbjahr gelten; in der Abschlussübersicht alle. Lehrkräfte von
  Unterfächern erscheinen mit dem Zusatz „(Unterfach)". Gilt für die Seiten
  unter „Meine Klassen" und im Klassenleitungs-Bereich.

## 0.80.1 - 2026-10-07

- Fix: Direkt eingetragene Endnoten der Klassenleitung (z. B. für vergangene
  Halbjahre) fehlten in der **Halbjahresübersicht**, solange das Fach keine
  Lehrkraft hatte oder nie synchronisiert wurde -- sie standen nur im Raster und
  in der Abschlussübersicht. Die Halbjahresübersicht zeigt sie jetzt immer,
  wenn die Klassenleitung sie eingetragen hat oder dem Fach (im Halbjahr) keine
  Lehrkraft zugeordnet ist, auch für früher eingetragene Werte. Endnoten einer
  Fachlehrkraft erscheinen weiter erst mit deren Synchronisation; eine
  Konferenznote hat Vorrang.

## 0.80.0 - 2026-10-07

- **Klassenleitung: Fächer ohne Lehrkraft** lassen sich im Reiter „Endnoten
  (Direkteingabe)" jetzt in **jedem Halbjahr** direkt ausfüllen (bisher nur in
  vergangenen); die Werte gelten sofort und erscheinen in der
  Halbjahresübersicht. Ist dem Fach (im Halbjahr) eine Lehrkraft zugeordnet,
  bleibt die Direkteingabe der Klassenleitung auf vergangene Halbjahre
  beschränkt. Wird später eine Lehrkraft eingetragen, sieht sie die Werte und
  kann sie ändern, solange die Person nicht durch die Notenkonferenz gesperrt ist.
- **Noteneingabe: Schuljahr-Filter.** Zusätzlich zum Klassenfilter lässt sich ein
  Schuljahr wählen; angezeigt werden nur Klassen und Fächer, deren Halbjahre
  (bei begrenzter Zuordnung: die eigenen Halbjahre) in diesem Schuljahr liegen.
  Die Auswahl wird im Browser gemerkt.

## 0.79.0 - 2026-10-07

- **Direkte Noteneingabe wird sofort synchronisiert:** Eine direkt eingetragene
  Endnote bzw. Gesamtpunktzahl (Fachseite, Klassenleitungs-Raster, Unterfächer,
  SPA) erscheint ohne weiteres „Synchronisieren" in der **Halbjahresübersicht**
  der Klassenleitung -- für die betroffene Person, bei Unterfächern auch im
  Fach, und bei Verrechnung in bereits synchronisierten Folge-Halbjahren. Auf
  den Fachseiten der Lehrkräfte gilt sie ohnehin sofort. Eine Konferenznote
  bleibt unberührt.

## 0.78.1 - 2026-10-07

- Fix Klassenleitung (SPA): Im Reiter **„Endnoten (Direkteingabe)"** fehlten die
  SPA-Fächer. Sie stehen jetzt im Raster (für Halbjahre, die das SPA-Schema des
  Fachs kennt); als Platzhalter erscheinen die berechneten Endpunkte. Direkt
  eingetragene Gesamtpunkte gelten als **Endpunkte** dieses Halbjahres, leer =
  wieder berechnet.
- Fix Klassenleitung: Beim **Wechsel des Halbjahres** bleibt jetzt das gewählte
  Menü (Reiter) erhalten, statt jedes Mal zur Übersicht zu springen.

## 0.78.0 - 2026-10-07

- **Direkte Noteneingabe bei Unterfächern:** Auch die **SPA-Komponenten-Unterfächer**
  (z. B. Kunst, Musik) haben jetzt die „Direkte Eingabe der Gesamtpunkte" (0–15).
  Die Punkte ersetzen die aus Klausuren/Unterrichtsleistung berechneten
  Leistungspunkte und fließen als Wert der Komponente ins Lernfeld ein; leer =
  wieder berechnet. Bei **Fächern mit Unterfächern** gibt es auf der
  Zusammensetzungs-Seite eine Spalte „Direkteingabe", mit der sich die Fachnote
  des Halbjahres direkt eintragen lässt (ersetzt die gewichtete Berechnung).
  Normale Unterfächer (IHK/BG) hatten die Endnoteneingabe bereits.

## 0.77.1 - 2026-10-07

- Noteneingabe: Die Klassen (und damit der Klassenfilter) sind **alphabetisch
  nach Klassenname** sortiert (deutsche Sortierung, Zahlen numerisch); bei
  gleichem Namen steht das neuere Schuljahr vorn. Die Fächer einer Klasse
  bleiben wie bisher nach Halbjahren und alphabetisch geordnet.

## 0.77.0 - 2026-10-07

- **Fächer aus Vorlage importieren** trägt die importierende Lehrkraft nicht mehr
  automatisch ein: Alle importierten Fächer (und Unterfächer) starten **ohne
  Lehrkraft** und werden danach über die Klassenseite neu zugeordnet.

## 0.76.1 - 2026-10-07

- Fix: Hinter dem Klassennamen stand nach einer Änderung des Einschulungsjahres
  weiter das beim Anlegen gewählte Schuljahr. Jetzt zeigen die Überschriften
  (Klassenansicht, Klassenleitung, Sitzplan, Konferenz, Halbjahres-/Abschluss-
  übersicht, Zeugnis, Noteneingabe, Klassenlisten) die **Laufzeit der Klasse**,
  z. B. „2024/25–2026/27" (bei einem Jahr nur „2025/26"), und folgen damit
  Einschulungsjahr und Anzahl Jahre.

## 0.76.0 - 2026-10-07

- Klassenansicht („Meine Klassen"): In der obersten Zeile unter dem Titel steht
  für alle mit Zugriff auf die Klasse, **wer als Klassenleitung eingetragen
  ist** (alle Klassenlehrkräfte, alphabetisch) bzw. „noch niemand eingetragen".

## 0.75.0 - 2026-10-07

- Fächer aus Vorlage importieren: ab zwei Vorlagen gibt es oben im Dialog ein
  **Filterfeld**. Es durchsucht Vorlagenname, Fächer und Unterfächer (mehrere
  Suchbegriffe müssen alle passen) und blendet nicht passende Vorlagen aus; das
  Feld ist beim Öffnen sofort bedienbar.

## 0.74.0 - 2026-10-07

- **Mehrere Schüler/innen auf einmal:** Neben dem Komma sind jetzt auch
  **Semikolon, Tab und Leerzeichen** als Trenner zwischen Nach- und Vorname
  erlaubt (immer Nachname zuerst) -- z. B. aus einer Tabelle kopiert.
  Nach einem Komma/Semikolon/Tab ist alles Weitere der Vorname (auch mehrteilig).
- **Doppelnamen-Erkennung:** Zeilen nur mit Leerzeichen und mehr als zwei Wörtern
  (z. B. „Müller Schmidt Anna") sind nicht eindeutig. Sie werden nicht
  angelegt, sondern mit Hinweis angezeigt: bitte direkt nach dem Nachnamen ein
  Komma setzen („Müller Schmidt, Anna"). Die Zeilen stehen im Feld zur
  Korrektur bereit, alle übrigen Personen werden sofort angelegt.

## 0.73.1 - 2026-10-07

- Fix: Dieselbe Klasse konnte **doppelt** entstehen (zwei Klassen mit gleichem
  Namen und unterschiedlichen Fächern). Weil eine Klasse über mehrere
  Schuljahre läuft, prüfte die Doppelt-Sperre nur das gewählte Schuljahr. Jetzt
  wird beim Anlegen einer Klasse und beim manuellen Hinzufügen einer Person zu
  einem Fach (Feld „Klasse") eine bereits laufende Klasse gleichen Namens
  erkannt: man tritt ihr bei bzw. nutzt sie, statt eine zweite anzulegen. Nach
  Ende der Laufzeit bleibt derselbe Name für einen neuen Jahrgang möglich.

## 0.73.0 - 2026-10-07

- „Neue Klasse anlegen" → **„Vorhandene Klasse wählen"**: Es gibt nur noch die
  Auswahl bereits vorhandener Klassen (Name, Schuljahr, Notenschlüssel; ohne die
  eigenen). Schuljahr, Notenschlüssel, Einschulungsjahr und Anzahl der
  Schuljahre kommen von der gewählten Klasse und lassen sich dort nicht mehr
  einstellen; auch das Freigabe-Häkchen entfällt, da die Klasse schon freigegeben
  ist. Die Auswahl führt in den Beitritt zu dieser Klasse.
- Bei **„Neue Klasse anlegen"** ist der Haken „Automatisch für andere Lehrkräfte
  freigeben" jetzt standardmäßig gesetzt.

## 0.72.0 - 2026-10-07

- **Fächer-Vorlagen:** Neben „+ Neues Fach anlegen" gibt es auf der Klassenseite
  zwei weitere Buttons. **„💾 Fächer als Vorlage speichern"** sichert die
  gewählten Fächer samt Unterfächern, Halbjahren, Unterfach-Gewichten und
  Verrechnung unter einem Namen. **„📥 Fächer aus Vorlage importieren"** legt
  diese Fächer in jeder neuen Klasse mit demselben Notenschlüssel an
  (bestehende Fächer bleiben unberührt; Halbjahre jenseits der Laufzeit der
  Klasse entfallen). Die **Lehrkraftzuordnung ist nicht Teil der Vorlage** –
  beim Import wird nur die importierende Person zugeordnet, alle anderen
  ordnet die Klassenleitung neu zu. Vorlagen gehören der speichernden Lehrkraft
  und lassen sich im Import-Dialog löschen.

## 0.71.0 - 2026-10-07

- **„Fach abschließen" entfällt** (Button, Reiter und Routen zum Abschließen und
  Wiederöffnen). Ob ein Fach abgeschlossen ist, ergibt sich jetzt aus seinen
  Halbjahren: Ist das letzte Halbjahr des Fachs vorbei, gilt es als
  abgeschlossen und zeigt seine **Fachabschlussnote** (Mittelwert aus allen
  Halbjahren, live berechnet statt eingefroren). Das gilt in der Notenübersicht,
  der Abschluss-/Abgangsübersicht, im Abgangszeugnis und im SPA-Zeugnis.
  Fächer, die noch laufen, zeigen „läuft" bzw. den aktuellen Stand. Früher von
  Hand gesetzte Abschlüsse spielen keine Rolle mehr.

## 0.70.0 - 2026-10-07

- Der Reiter **„Teilnehmer/innen"** ist aus der Noteneingabe entfernt. Die
  Verwaltung (Personen entfernen, per Suche oder manuell hinzufügen) liegt jetzt
  bei „Meine Klassen": Button 👥 an jedem Fach der Klassenseite, bei Kursen in
  der Kursliste (eigene Seite je Fach).
- **Berechtigung:** Solange sich niemand als Klassenleitung der Klasse
  eingetragen hat, darf jede Lehrkraft mit Zugriff auf die Klasse die Teilnehmer
  verwalten; danach nur noch die Klassenleitung (und der Admin). Kurse:
  die ihnen zugeordneten Lehrkräfte.

## 0.69.0 - 2026-10-07

- **Manuelle Noten entfernt:** Der Reiter „Manuelle Noten", die Spalten
  „Mündliche Noten"/„Schriftliche Noten" in der Notenübersicht, der Abschnitt in
  der Notenbesprechung, die beiden Routen und die CSV-Spalten „Mündlich
  (manuell)"/„Schriftlich (manuell)" entfallen -- das übernimmt die direkte
  Noteneingabe. Die Spalten „Mündliche/Schriftliche Note" (berechnet) werden nun
  immer angezeigt. Alte Einträge bleiben nur in der Datenbank liegen und
  blockieren keine Halbjahres-Änderungen mehr.

## 0.68.0 - 2026-10-07

- Fächer lassen sich **nachträglich bearbeiten**: Ein Klick auf den Fachnamen
  (Klassenleitung) öffnet einen Dialog mit „Bearbeiten" und „Zur Noteneingabe".
  „Bearbeiten" ändert Name, Halbjahre und die **Verrechnung** des Fachs
  (Unterfächer: Name und Halbjahre; Unterfächer ziehen den neuen Namen des Fachs
  mit). Vorgegebene SPA-Fächer und -Komponenten sind nicht umbenennbar.
- Beim **Anlegen eines Fachs** lässt sich die Verrechnung gleich mit einstellen
  (nur Klassenleitung; vorbelegt mit der Klassen-Vorgabe).
- Fächer sind zusätzlich **nach Halbjahren sortiert**: Teilbereiche aufsteigend
  (früheste zuerst), Fächer in allen Halbjahren ganz unten; lückenhafte Angaben
  (z. B. 1. und 3. Halbjahr) zählen wie „alle Halbjahre". Innerhalb einer Gruppe
  alphabetisch. Gilt auf der Klassenseite, in der Noteneingabe-Übersicht und in
  den Klassenleitungs-Übersichten.

## 0.67.0 - 2026-10-07

- Klassenseite: Bei den Halbjahres-Einstellungen von Fächern, Unterfächern und
  Lehrkräften gibt es nur noch den **Stift** (✎) ohne kleines Dreieck; die
  Halbjahre des Fachs stehen als Text daneben.
- **Touch-Optimierung:** Buttons, Symbol-Buttons, Menüeinträge, Eingabefelder,
  Auswahllisten und Halbjahres-Checkboxen sind größer (mind. ca. 44 px), die
  Grundschrift ist etwas größer (15 → 17 px).

## 0.66.0 - 2026-10-07

- Noteneingabe: Oben gibt es einen **Klassenfilter** (Auswahl „Alle Klassen",
  einzelne Klasse oder „Kurse"), sobald Fächer in mehr als einer Klasse bzw.
  in Klassen und Kursen liegen. Die Auswahl wird im Browser gemerkt.

## 0.65.0 - 2026-10-07

- Fächer werden **alphabetisch** sortiert (deutsche Sortierung: Groß-/Klein-
  schreibung egal, Umlaute wie A/O/U, Zahlen numerisch: „LF2" vor „LF10"):
  Klassenseite (samt Unterfächern), Noteneingabe-Übersicht, Klassenleitungs-
  Übersichten, Abschluss/Zeugnis und CSV-Export.

## 0.64.1 - 2026-10-07

- SPA: Die Spalte **„Altnote (importiert)"** entfällt in der Eingabemaske; ihre
  Aufgabe übernimmt der **Vorwert**. Bereits gespeicherte Altnoten werden bei der
  Berechnung nicht mehr berücksichtigt, das Feld wird nicht mehr angenommen.

## 0.64.0 - 2026-10-07

- **Verrechnung der Halbjahre auch für SPA-Fächer**, je Fach einzeln auf der
  Fachseite (Noteneingabe): einklappbarer Abschnitt „Verrechnung der Halbjahre"
  (ändern nur Klassenleitung). Zu den eingestellten Prozent fließen die
  Leistungspunkte des Vorhalbjahres in die des Halbjahres ein; sie speisen wie
  bisher Direktwert bzw. Komponente und damit die Endpunkte. SPA-Fächer erben
  keine Klassen-Vorgabe (Standard: keine Verrechnung).

## 0.63.0 - 2026-10-07

- Die Abschnitte **„Laufzeit der Klasse"** und **„Verrechnung der Halbjahre"**
  sind aus dem Klassenleitungs-Bereich verschwunden. Die Laufzeit stellt die
  Klassenleitung im Menü „Einschulungsjahr festlegen" auf der Klassenseite ein
  (Meine Klassen).
- Die **Verrechnung der Halbjahre** gilt jetzt **je Fach** (nicht für
  Unterfächer und SPA-Fächer): auf der Klassenseite gibt es oberhalb der Fächer
  einen einklappbaren Abschnitt „Verrechnung der Halbjahre" (nur Klassenleitung)
  mit einem Dialog je Fach (⚖️) und der Option „Für alle Fächer der Klasse
  übernehmen". Bisherige Klassen-Einstellungen gelten weiter für Fächer ohne
  eigene Einstellung.
- Fix: Unterfächer wurden bisher zusätzlich selbst verrechnet, obwohl das Fach
  die gewichteten Unterfach-Noten schon verrechnet (doppelte Verrechnung).

## 0.62.1 - 2026-10-07

- SPA: Die Komponenten-Unterfächer (Rest-Anteil-Komponenten, z. B. Kunst/Spiel/
  Musik/Bewegung) lassen sich jetzt **komplett abwählen**: im Halbjahres-Menü
  einfach kein Halbjahr ankreuzen. Sind in einem Halbjahr alle Rest-Komponenten
  abgewählt, werden die festen Gewichte auf 100 % hochgerechnet (sonst bliebe
  ein Restbudget ungenutzt). Feste Komponenten (z. B. Pädagogik) bleiben
  weiterhin immer aktiv.

## 0.62.0 - 2026-10-07

- Klassenseite: Das Formular zum Anlegen neuer Fächer oberhalb der Fächerliste
  entfällt. Stattdessen steht unter allen Fächern der Button **„+ Neues Fach
  anlegen"**, der einen Dialog (Name und Halbjahre) öffnet.

## 0.61.1 - 2026-10-07

- Fix: Rote Buttons (🗑 Löschen im Aktionsmenü, ✕ bei Lehrkräften und Fächern)
  hatten roten Text auf rotem Grund und waren unleserlich. Jetzt roter Text/Rand
  auf transparentem Grund, beim Überfahren weiße Schrift auf Rot.

## 0.61.0 - 2026-10-07

- SPA: Die **Zusammensetzung der Fächer** (Komponenten der Lernfelder, z. B. LF3:
  Kunst/Spiel/Musik/Bewegung) steht jetzt auf der Klassenseite im Abschnitt
  „Fächer und Lehrkräftezuordnung" und erscheint als **vorgegebene Unterfächer**
  unter dem Lernfeld. Rest-Anteil-Komponenten lassen sich dort je Halbjahr
  abschalten (nur Klassenleitung), feste Komponenten (z. B. Pädagogik) sind
  markiert. Der alte Schalter auf der Fachseite und die Route
  `/fach/:id/spa/komponente` entfallen.
- Komponenten-Unterfächer können wie alle Unterfächer Lehrkräfte je Halbjahr
  haben. Deren Klausuren/Unterrichtsleistung (in Punkten) füttern die
  Komponente des Lernfelds; ein von Hand eingetragener Komponentenwert hat
  Vorrang. Vorgegebene Komponenten lassen sich nicht löschen, SPA-Lernfelder
  bekommen keine freien Unterfächer.

## 0.60.0 - 2026-10-07

- Lehrkräfte arbeiten **strikt je Halbjahr**: Ist eine Zuordnung auf bestimmte
  Halbjahre begrenzt, sieht die Lehrkraft nur dort die Fachseite (Reiter nur
  für ihre Halbjahre; ein nicht erlaubtes Halbjahr führt auf das nächstliegende
  erlaubte) und kann nur dort Klausuren, Unterrichtsleistung, Noten, Endnoten,
  Notizen u. a. bearbeiten. Das Dashboard zeigt bei begrenzter Zuordnung die
  Halbjahre an. Zuordnungen ohne Einschränkung und Admins sind unverändert.

## 0.59.0 - 2026-10-07

- Klassenseite: Fächeranlage und Lehrkraftzuordnung stehen jetzt in einem
  gemeinsamen Abschnitt **„Fächer und Lehrkräftezuordnung"**. Die Fächer sind
  als Liste aufgeführt; die frühere Fächer-Tabelle und die Abschnitte
  „Lehrkräfte zuordnen" samt „Lehrkräfte entfernen" entfallen.
- Je Fach zwei Buttons: **🎓 Lehrkraft zuordnen** (nur in Halbjahren ohne
  Unterfächer) und **📖 Unterfach hinzufügen**. Zugeordnete Lehrkräfte stehen
  eingerückt unter dem Fach/Unterfach (mit ihren Halbjahren) und lassen sich
  dort ändern (✎) bzw. entfernen (✕); mehrere Lehrkräfte je Fach/Unterfach sind
  möglich. So bleibt über alle Halbjahre ersichtlich, wer wann unterrichtet.
- **Unterfächer** (für alle Notenschlüssel): eigene Klausuren, Unterrichts-
  leistung und Noteneingabe; die Fachnote des Halbjahres ergibt sich gewichtet
  aus den Unterfächern (Gewichte auf der Zusammensetzungs-Seite des Fachs, leer
  = gleiches Gewicht; noch unbenotete Unterfächer zählen nicht mit). Die
  Halbjahreszuordnung bleibt am Fach, Unterfächer und Lehrkraftzuordnung lassen
  sich je Halbjahr ändern. Klassenleitungs-Übersichten, Export und Zeugnis
  zeigen weiterhin nur das Fach; der Sync eines Unterfachs aktualisiert auch
  den Stand des Fachs.

## 0.58.0 - 2026-10-07

- Klassenansicht: Die Aktionen je Person (und bei ehemaligen Schüler/innen)
  stehen hinter einem Menü mit drei Balken. Darin: Versetzen, Abgang, Abgang +
  Abgangszeugnis und Löschen (bzw. Abgangszeugnis, Reaktivieren, Löschen).
  "Versetzen" öffnet einen Dialog, in dem die Zielklasse ausgewählt wird.

## 0.57.0 - 2026-10-07

- "Klasse ins nächste Schuljahr übertragen" heißt jetzt "Einschulungsjahr
  festlegen" (Klassenseite): Einschulungsjahr wählen und die **Anzahl Jahre**
  an der Schule einstellen (1 bis 6, z. B. 2 oder 3; leer = Standard, SPA 2,
  BG/IHK 3). Dieselbe Einstellung gibt es beim Anlegen einer Klasse und im
  Klassenleitungsbereich unter "Laufzeit der Klasse" (dort statt des
  Abschlussschuljahres). Das Kopieren einer Klasse in ein anderes Schuljahr
  entfällt, da eine Klasse über ihre ganze Laufzeit in derselben Klasse bleibt.

## 0.56.1 - 2026-10-07

- "Meine Klassen": Button "Zur Noteneingabe" oben, je Klasse ein Link
  "Noteneingabe" und auf der Klassenseite der Button "Noteneingabe". Sie führen
  zur Noteneingabe und springen dort direkt zur jeweiligen Klasse.

## 0.56.0 - 2026-10-07

- SPA: Die Noteneingabe ist jetzt wie bei IHK/BG die Fachseite mit
  Notenübersicht, Datumstabelle, Klausuren und Zusatzleistungen
  (mündlich/schriftlich, Bewertung in Punkten 0-15). Die Halbjahrespunkte
  fließen in die Endnotentabelle des Fachs ein; die Übersicht zeigt dafür die
  neue Spalte "Endpunkte (Endnotentabelle)" samt Tendenz.
- Die bisherige SPA-Tabelle (Komponenten, Zusammensetzung z. B. von
  Lernfeld 3, Vorwert, Tendenz) ist die "Direkte Endnoteneingabe": Button auf
  der Fachseite bzw. `?ansicht=endnoten`. Handeingaben dort haben wie bisher
  Vorrang vor den berechneten Leistungspunkten; ein Link führt zurück zur
  Noteneingabe.

## 0.55.0 - 2026-10-07

- Die historischen Halbjahre sind entfernt: Reiter "Historische Halbjahre"
  auf der Fachseite, "Vergangene Schuljahre hinzufügen", der
  Notenimport (Text/CSV) und die Klassenleitungs-Seite je Fach entfallen,
  ebenso die Auswahl vergangener Schuljahre im Dashboard und in der
  Halbjahresübersicht. Bestehende historische Noten und rein historische Fächer
  werden beim Start der Datenbank gelöscht.
- Ersatz: Halbjahre über die Laufzeit der Klasse, Fächer je Halbjahr und die
  direkte Endnoteneingabe (Fachseite und Klassenleitung). Abschluss-/
  Abgangsübersicht, Abgangs-/Abschlusszeugnis und die SPA-Zeugnisquellen
  nutzen jetzt alle Halbjahre der Fächer (berechnet oder als Endnote
  eingetragen); Fächer, die nur in einzelnen Halbjahren gelten, tragen
  Halbjahre und Schuljahr in der Überschrift.

## 0.54.0 - 2026-10-07

- Verrechnung der Halbjahresnoten: Im Klassenleitungsbereich (Reiter "Weitere
  Klassenlehrkräfte", Abschnitt "Verrechnung der Halbjahre") lässt sich je
  Übergang einstellen, zu wie viel Prozent die Note eines Halbjahres in das
  nächste einfließt, z. B. 1. → 2. Halbjahr 50 %, 3. → 4. Halbjahr 0 %. Das
  Halbjahr besteht dann aus (100 − p) % eigenen Leistungen und p % der
  endgültigen Note des Vorhalbjahres (samt dessen Endnote bzw. eigener
  Verrechnung). Ohne eigene Note im Halbjahr entsteht keine Note.
- Fachseite: bei aktiver Verrechnung zeigt die Notenübersicht die Spalte
  "Vorhalbjahr"; die Tabelle der direkten Endnoteneingabe zeigt die
  verrechnete Note als "Berechnet". Die Synchronisation mit der Klassenleitung
  aktualisiert ein bereits synchronisiertes Folgehalbjahr mit.

## 0.53.0 - 2026-10-07

- Direkte Endnoteneingabe: Bei allen Fächern (außer SPA) gibt es auf der
  Fachseite neben der Notenübersicht den Button "Direkte Endnoteneingabe". Die
  Tabelle zeigt je Person die berechnete Halbjahresnote und ein Feld für die
  Endnote des gewählten Halbjahres (Zahl, "ntg" = nicht teilgenommen, leer =
  berechnete Note). Die direkte Endnote ersetzt die berechnete Note in der
  Übersicht, im Sync mit der Klassenleitung und in Abschluss/Zeugnis.
- Klassenleitungsbereich: neuer Reiter "Endnoten (Direkteingabe)" -- die
  Klassenleitung trägt für vergangene Halbjahre die Endnoten aller Fächer in
  einem Raster ein. Ist eine Person durch die Notenkonferenz gesperrt, muss
  sie zuerst entsperrt werden (gilt auch für die Fachseite).
- Fächer je Halbjahr: Beim Anlegen eines Fachs werden die Halbjahre
  angekreuzt, in denen es gilt (Vorbelegung: beide Halbjahre des aktuellen
  Schuljahres). In der Fächerliste lassen sie sich ändern (nicht, solange im
  wegfallenden Halbjahr Leistungen oder Endnoten stehen). Das Fach erscheint
  nur in diesen Halbjahren (Reiter, Halbjahresübersicht, Konferenzmodus,
  Raster); bestehende Fächer gelten in allen Halbjahren.

## 0.52.0 - 2026-10-07

- Klassen laufen über mehrere Schuljahre: jede Klasse hat ein
  Einschulungs- und ein Abschlussschuljahr (beim Anlegen optional, später im
  Klassenleitungsbereich unter "Laufzeit der Klasse" änderbar). Bestehende
  Klassen starten im Schuljahr, in dem sie angelegt wurden; ohne Abschlussjahr
  gilt die Standarddauer: BG/IHK drei Jahre (6 Halbjahre), SPA zwei Jahre
  (4 Halbjahre).
- Die Halbjahre werden über die Laufzeit durchgezählt (1. bis N. Halbjahr, im
  Reiter mit dem Schuljahr als Tooltip). Fachseiten, Klassenleitungsübersicht,
  Konferenzmodus, Notenbesprechung, Export und Abschluss-/Abgangsauswertung
  kennen alle Halbjahre der Klasse; ohne Angabe öffnet sich das aktuelle
  Halbjahr nach Datum. Der Mündlich-Anteil richtet sich nach dem Schuljahr des
  jeweiligen Halbjahres.
- Eine Klasse erscheint in "Meine Klassen" im Reiter jedes Schuljahres ihrer
  Laufzeit. Die Laufzeit lässt sich nicht so kürzen, dass Halbjahre mit
  bereits eingetragenen Leistungen wegfallen.

## 0.51.2 - 2026-10-06

- SPA-Eingabemaske: Die Felder für die Notenpunkte haben keine Pfeile mehr,
  die Punkte werden direkt getippt.
- SPA: Beim Ein-/Ausschalten einer Komponente der Zusammensetzung (z. B.
  Lernfeld 3) bleiben Scroll-Position und der angeklickte Umschalter erhalten,
  die Seite springt nicht mehr nach oben.

## 0.51.1 - 2026-10-06

- SPA: Die Zusammensetzung eines Lernfelds (z. B. Lernfeld 3: Komponenten
  ein-/ausschalten) lässt sich wieder auswählen. Der Klick zeigte bisher den
  JSON-Quelltext der Antwort statt die Seite; jetzt geht es zurück zur
  Fachseite des Halbjahrs.

## 0.51.0 - 2026-10-02

- Datumstabelle: Anwesenheit mit "n.a." (nicht anwesend). Die Felder nehmen nur
  noch Noten (auch mit Komma) oder n.a. an; jede andere Eingabe -- auch eine
  Zahl außerhalb des Notenbereichs -- wird automatisch zu n.a. Einträge mit
  n.a. zählen nicht in den Durchschnitt, werden aber je Person gezählt.
- Die Summe der n.a.-Einträge steht in der Datumstabelle (Spalte "n.a."), in
  der Notenübersicht (sobald Termine vorhanden sind) und in der
  Notenbesprechung (dort auch die einzelnen Termine mit n.a.).

## 0.50.0 - 2026-10-02

- Datumstabelle: Neben jeder Person gibt es einen kleinen Notizzettel (📝).
  Ein Klick öffnet ein Popup mit dem Verlauf der Notizen zur
  Unterrichtsleistung (je Person, Fach und Halbjahr) und einem Feld für eine
  neue Notiz (Strg+Enter speichert). Das Symbol ist gelb hinterlegt und zeigt
  die Anzahl, sobald Notizen vorhanden sind. Verfasser/in und Admins können
  eigene Notizen löschen.
- Die Notizen erscheinen in der Notenbesprechung (eigener Kasten bei der
  Datumstabelle und in der Notizenliste, Art "Unterricht (Datumstabelle)")
  sowie in den Notizlisten der Klassenübersicht und des Konferenzmodus. In der
  Notenbesprechung kann diese Art auch direkt angelegt werden.

## 0.49.2 - 2026-10-01

- Klausuren/Unterrichtsleistungen: Die Zeile "Max. Punkte" in der Tabelle ist
  farblich deutlich abgesetzt (getönter Hintergrund, Akzentlinien oben und
  unten, hervorgehobene Beschriftung "▼ Max. Punkte"), im hellen wie im
  dunklen Design.

## 0.49.1 - 2026-10-01

- Klausuren: Gewichtung, Datum und Anzahl Teile stehen in einer Reihe und
  rutschen auf schmalen Bildschirmen (Smartphone) automatisch in die nächste
  Zeile; die Erklärung zur Anzahl Teile steht darunter. Bei den
  Unterrichtsleistungen gilt das für Gewichtung und Datum.

## 0.49.0 - 2026-10-01

- Klausuren und Unterrichtsleistungen: Die maximal erreichbaren Punkte je
  Aufgabe stehen jetzt als eigene Zeile "Max. Punkte" direkt über den Spalten
  der Schülertabelle (statt in einer Liste darüber) und lassen sich dort
  bearbeiten -- so sind sie der jeweiligen Aufgabe sofort zuzuordnen. Die
  Summe steht über der Spalte "Punkte gesamt".

## 0.48.0 - 2026-10-01

- Klausuren neu gegliedert: Beim Anlegen werden nur noch Name und Datum
  eingegeben. In der Klausur gibt es dann "Anzahl Teile" (Standard 1).
  - 1 Teil: normale Klausur mit "Anzahl Aufgaben" und Max-Punkten je Aufgabe.
  - Mehr Teile: eine Tabelle mit Name, Aufgaben und Gewichtung je Teil, dazu
    die Auswahl, welcher Teil die beste Note begrenzt (nur bei mehreren
    Teilen sichtbar). Die Aufgabenzahl ergibt sich aus den Teilen, die
    Max-Punkte sind nach Teilen gruppiert.
  - Ändern der Teilezahl verteilt die Aufgaben bzw. ergänzt/entfernt Teile von
    hinten; Eingaben in der Teile-Tabelle werden beim Verlassen des Feldes
    automatisch gespeichert (Fokus und Scroll-Position bleiben erhalten).
- Der Bereich "Klausur aus mehreren Teilen (optional)" mit "Teile speichern"
  und "Wieder einteilig machen" entfällt.

## 0.47.1 - 2026-10-01

- Klausuren: Der Cursor springt beim Eintippen von Punkten nicht mehr an den
  Anfang des Feldes, langsam getippte Ziffern landen in der richtigen
  Reihenfolge (Auto-Speichern wartet zudem 0,8 s).
- "Anzahl Aufgaben" wird jetzt beim Verlassen des Feldes bzw. mit Enter
  übernommen statt nach jeder Ziffer: Zwischenstände wie "1" auf dem Weg zu
  "12" haben die Teile einer mehrteiligen Klausur vorher durcheinandergebracht.
  Die Teile (Aufgaben je Teil) passen sich der neuen Anzahl an.

## 0.47.0 - 2026-10-01

- Klausuren und Unterrichtsleistungen: Zahlenfelder (Aufgabenzahl, Max-Punkte,
  Gewichtung, Teile) haben keine Pfeile mehr, die Werte werden direkt getippt.
- Beim Eintragen springt die Seite nicht mehr nach oben: Scroll-Position und
  das fokussierte Feld bleiben nach dem automatischen Speichern erhalten
  (Max-Punkte, Anzahl Aufgaben, Teile, Gewichtung).
- "Anzahl Aufgaben" ist auch bei mehrteiligen Klausuren änderbar; die Teile
  passen sich an: zusätzliche Aufgaben kommen zum letzten Teil, fehlende
  werden von hinten abgezogen (bleibt nur ein Teil übrig, ist die Klausur
  wieder einteilig).

## 0.46.1 - 2026-10-01

- SPA: Klausuren und Unterrichtsleistung werden jetzt direkt in Punkten
  (0-15) bewertet statt über eine Schulnote 1-6: der Punkteschlüssel der
  Klasse (wie der BG-Schlüssel) übersetzt den Prozentwert in Punkte, die
  Tendenznote (1+ ... 6) wird daraus mit der SPA-Skala berechnet. Die
  Leistungspunkte ersetzen wie bisher den Punktwert des Halbjahres bzw.
  füttern die gewählte Komponente (Handeingaben haben Vorrang). In der
  Ansicht heißen die Spalten "Punkte"/"Gesamtpunkte" und eine neue Spalte
  zeigt die Tendenz. Die mehrteilige Klausur mit "beste Note bestimmt"
  deckelt entsprechend nach oben (mehr Punkte = besser).

## 0.46.0 - 2026-10-01

- SPA: Klausuren und Unterrichtsleistung (Datumstabelle, Zusatzleistungen,
  mehrteilige Klausuren) werden wie bei IHK abgehandelt -- auf der
  SPA-Fachseite führt der neue Button "📝 Klausuren & Unterrichtsleistung" zur
  gewohnten Ansicht mit allen vier Halbjahren. Die daraus berechnete
  Leistungsnote (Note 1-6, Gewichtung schriftlich/mündlich wie im Schuljahr
  eingestellt) wird in SPA-Punkte umgerechnet (1 = 14, 2 = 11, 3 = 8, 4 = 5,
  5 = 2, 6 = 0) und ersetzt den Punktwert des Halbjahres; ein von Hand
  eingetragener Wert behält Vorrang und die Eingabemaske zeigt die
  Leistungsnote als Platzhalter. Bei Fächern mit Komponenten (z. B. LF2/LF3)
  wird pro Fach und Halbjahr gewählt, in welche Komponente die Leistungsnote
  einfließt. Nur die Zeugnisnoten folgen weiter dem eigenen SPA-
  Bewertungssystem.

## 0.45.0 - 2026-10-01

- Klausuren können aus mehreren Teilen bestehen (alle Notenschlüssel mit
  Klausuren, also IHK und BG): im Klausur-Reiter unter "Klausur aus mehreren
  Teilen" werden Teile mit Name, Aufgabenzahl und prozentualer Gewichtung
  angelegt. Jeder Teil bekommt aus seinen Aufgaben eine eigene Note (in der
  Tabelle je Teil eine Note-Spalte), die Gesamtnote der Klausur wird
  prozentual aus den Teilnoten berechnet. Optional bestimmt EIN Teil die
  beste erreichbare Note: die anderen Teile können die Gesamtnote dann nicht
  weiter aufwerten, sie aber immer abwerten (bei IHK ist kleiner besser, bei
  BG größer -- die Richtung wird aus dem Notenschlüssel erkannt). Eine
  Gesamtnote gibt es erst, wenn alle Teile vollständig bepunktet sind. Die
  Klausur lässt sich jederzeit wieder einteilig machen, eingetragene Punkte
  bleiben erhalten. Wirkt auch in Notenübersicht, Halbjahresübersicht,
  Synchronisation und CSV-Export.

## 0.44.0 - 2026-09-30

- SPA-Abschlusszeugnis: pro Person lässt sich jede Zeugnisposition
  (Lernfeld/Fach) aus beliebigen Fächern der Person zusammenstellen -- auch
  aus Fächern früherer Klassen und rein historischen Fächern vergangener
  Schuljahre, nicht mehr nur aus den Fächern der aktuellen Klasse. Neuer Link
  "🎛 Fächer wählen" je Person im Abschlusszeugnis (4. Halbjahr der
  Zeugnisübersicht); mehrere gewählte Fächer werden gemittelt (Schulnoten
  1-6 werden dafür in Punkte umgerechnet). Ohne Auswahl bleibt alles beim
  Standard, angepasste Positionen sind mit ✎ markiert; die Auswahl lässt sich
  auf den Standard zurücksetzen.

## 0.43.0 - 2026-09-30

- Abgangs-/Abschlusszeugnis zeigt jetzt ALLE Fächer/Lernfelder über ALLE
  Schuljahre. Bisher fehlten die rein historischen Fächer vergangener
  Schuljahre (und damit deren Noten), es war nur das aktuelle Schuljahr
  enthalten. Je Fach gibt es die Einzelnoten (chronologisch, auch SPA-
  Halbjahre) und den aktuellen Stand; die Fächer müssen nicht abgeschlossen
  sein. Ein bereits abgeschlossenes Lernfeld zählt nur mit seiner
  Gesamtnote (Abschlussnote).
- Abgang: neben "🚪 Abgang" gibt es "🚪🎓 Abgang + Abgangszeugnis" -- trägt
  den Abgang ein und öffnet direkt das Zeugnis mit allen Noten bis zu diesem
  Schuljahr. Die Zeugnisseite heißt bei Abgang "Abgangszeugnis", sonst
  "Abschlusszeugnis"; der Link in der Abschluss-/Abgangsübersicht heißt
  entsprechend "Abgangs-/Abschlusszeugnis".

## 0.42.1 - 2026-09-30

- Fix: SPA-Klassen bekommen jetzt ebenfalls Zugriff auf die Personen in der
  Sammelklasse "Ohne Klasse" (Reiter "Aus „Ohne Klasse“ übernehmen") und
  können Personen dorthin versetzen. Zwischen echten SPA-Klassen ist das
  Versetzen bei gleichem Bildungsgang möglich; SPA <-> IHK/BG bleibt
  ausgeschlossen.

## 0.42.0 - 2026-09-30

- Sammelklasse "Ohne Klasse": ist jetzt für jede Lehrkraft einsehbar (in
  "Meine Klassen" und als Klassenseite) und erlaubt jeder Lehrkraft das
  Versetzen der enthaltenen Personen in eine Klasse. Löschen der Sammelklasse
  sowie Abgang/Löschen einzelner Personen bleiben Klassenleitung/Ersteller/in/
  Admin vorbehalten.
- Klassenseite: neuer Reiter "Aus „Ohne Klasse“ übernehmen" neben
  Einzeln/Mehrere/CSV -- Personen aus der Sammelklasse per Suche und
  Mehrfachauswahl direkt in die eigene Klasse übernehmen (Noten bleiben
  erhalten), wie bei den Kursen.

## 0.41.0 - 2026-09-30

- Schüler/innen versetzen: auf der Klassenseite lässt sich eine Person über
  "↔ Versetzen nach …" in eine andere Klasse (auch eines anderen Schuljahres,
  gleicher Notenschlüssel) oder in die Sammelklasse "Ohne Klasse" verschieben
  -- z. B. beim Wiederholen/Überspringen einer Stufe. Alle Noten bleiben
  erhalten (sie hängen an der Person), die Teilnahme an den Fächern der
  bisherigen Klasse bleibt bestehen und die Person wird Teilnehmer/in der
  Fächer der neuen Klasse. SPA-Klassen sind ausgenommen.
- Klasse löschen: die Schüler/innen (nur die Person, nicht die Noten der
  gelöschten Fächer) werden jetzt nicht mehr mitgelöscht, sondern in die
  Sammelklasse "Ohne Klasse" des Schuljahres übernommen und können von dort
  in andere Klassen versetzt werden. Gilt auch für das Löschen im Admin-
  Bereich. Wer eine Klasse löscht, wird Klassenleitung der Sammelklasse.
- Die Halbjahresübersicht/Abschlussübersicht einer Klasse zeigt Fächer einer
  fremden Klasse nur noch im selben Schuljahr, damit die alten Fächer einer
  versetzten Person nicht als Spalten in der neuen Klasse auftauchen.

## 0.40.1 - 2026-09-30

- Fix: "Klasse löschen" durfte bisher nur die erstellende Lehrkraft oder der
  Admin -- jetzt darf das auch jede eingetragene (Co-)Klassenleitung, die
  die Klasse nicht selbst angelegt hat (dieselbe Regel wie überall sonst
  beim Verwalten einer Klasse).

## 0.40.0 - 2026-09-29

- Externe Lehrkräfte einladen (Klassenleitung + Admin): die App verschickt
  weiterhin keine E-Mails selbst, aber neben dem "Link kopieren"-Button
  gibt es jetzt einen ✉️-Button, der das eigene E-Mail-Programm mit
  vorausgefülltem Betreff und Text (Anrede, Einladungslink, Gültigkeit)
  öffnet -- Empfänger ist automatisch die beim Erstellen der Einladung
  angegebene E-Mail-Adresse, falls vorhanden.

## 0.39.0 - 2026-09-29

- Abschluss-/Abgangsübersicht (Klassenleitungsübersicht-Reiter und eigene
  Seite): zeigt jetzt alle Fächer über die gesamte Schullaufbahn -- neben
  den aktuellen Fächern des laufenden Schuljahres auch alle rein
  historischen Fächer vergangener Schuljahre samt Fachabschlussnote, statt
  nur die aktuellen. Rein historische Fächer sind zusätzlich mit ihrem
  Schuljahr (bzw. der Schuljahr-Spanne, falls sie mehrere umfassen)
  beschriftet. Der "Ø Abschluss"-Notenschnitt mittelt entsprechend über
  alle abgeschlossenen Fächer, nicht mehr nur die aktuellen.

## 0.38.2 - 2026-09-29

- Fix: Noteneingabe zeigte bei einem rein historischen Fach weiterhin die
  Halbjahresumschaltung des laufenden Schuljahres an, obwohl die für dieses
  Fach keine Bedeutung hat -- sie ist jetzt ausgeblendet, stattdessen ist
  der Reiter "Historische Halbjahre" (mit Teilnehmer/innen und Noten) von
  vornherein aktiv statt der (für so ein Fach immer leeren) Notenübersicht.
- Fix: bei einem normalen Fach führte ein Wechsel der Halbjahresumschaltung
  dazu, dass Teilnehmer/innen und Noten scheinbar verschwanden, wenn zuvor
  über "⋮ Mehr" ein anderer Reiter gewählt war -- die Umschaltung springt
  jetzt gezielt zurück zur Notenübersicht.

## 0.38.1 - 2026-09-29

- Fix: Noteneingabe (Dashboard) zeigte bei Auswahl eines vergangenen
  Schuljahres zusätzlich weiterhin alle Fächer des aktuellen Schuljahres an
  -- diese werden jetzt nur noch unter "Aktuelles Schuljahr" angezeigt.
- Fix: die Kacheln der vergangenen Schuljahre führten auf die normale
  Notenübersicht eines Fachs, die für ein rein historisches Fach immer leer
  ist (keine Teilnehmer/innen, keine Klausuren) -- der Link führt jetzt
  direkt in den Reiter "Historische Halbjahre" mit den tatsächlichen
  Teilnehmer/innen und Noten.

## 0.38.0 - 2026-09-29

- Historische Noten: neues Kürzel <code>ntg</code> (nicht teilgenommen) kann
  jetzt statt einer Zahl eingetragen werden (manuell und per Text-/CSV-Import)
  -- zählt wie eine fehlende Note nicht in den Notenschnitt, wird aber
  explizit als "ntg" angezeigt statt als "–".
- Fach abschließen (Fachabschlussnote aus allen Halbjahren) ist jetzt auch
  für rein historische Fächer über die Klassenleitungs-Seite
  (/klassenlehrer/fach/:id/historie) verfügbar, nicht mehr nur über die
  normale Fach-Seite einer zugewiesenen Lehrkraft.
- Klassenleitungsübersicht: die Halbjahresübersicht eines vergangenen
  Schuljahres zeigt jetzt beide Halbjahre nebeneinander statt nur eines.

## 0.37.1 - 2026-09-29

- Fix: Bei einem rein historischen Fach zeigte die normale Fach-Seite
  (Noteneingabe) im Panel "Historische Halbjahre" nur den Fachnamen, aber
  keine Teilnehmer/innen oder Noten -- die Liste stützte sich fälschlich auf
  die (bei einem rein historischen Fach absichtlich leere) Teilnehmerliste
  der Live-Notentafel statt auf alle aktuellen Schüler/innen der Klasse, wie
  es die Speicher-Route und die Klassenleitungs-Seite bereits richtig
  machten.
- Fach löschen (Klassenleitung): Sprung zurück zum Fächer-Bereich statt an
  den Seitenanfang.

## 0.37.0 - 2026-09-28

- Fix: rein historische Fächer (z. B. für ein vergangenes Schuljahr mit
  anderem Fächerkanon angelegt) konnten in der Halbjahresübersicht der
  Klassenleitung fälschlich als aktuelles Fach ohne Teilnehmer/innen
  auftauchen, u. a. nach einem Server-Neustart. Behoben an der Quelle
  (`ladeFaecherFuerKlassenleitung`, `fuelleFachTeilnehmerAuf`) plus
  einmalige Bereinigung bereits betroffener Bestandsdaten.
- Klassenleitungsübersicht: Fächer ohne zugewiesene Lehrkraft können jetzt
  von der Klassenleitung gelöscht werden (Aufräumen versehentlich oder
  falsch angelegter Fächer) -- gesperrt, solange noch eine Lehrkraft
  zugewiesen ist.
- Klassenleitungsübersicht: neue Schuljahr-Auswahl in der
  Halbjahresübersicht (Standard: aktuelles Schuljahr); bei Auswahl eines
  vergangenen Schuljahres werden dessen historische Fächer/Noten
  angezeigt statt des laufenden Sync-Standes.

## 0.36.0 - 2026-09-28

- Klassenleitung: Lehrkräfte können den Fächern vergangener Halbjahre
  zugeordnet werden und bekommen dadurch Zugriff auf die Notentafel/Historie.
- Vergangenes Schuljahr hinzufügen: nur noch die im Formular genannten
  Fächer/Lernfelder werden angelegt, nicht mehr automatisch die aktuellen
  Fächer der Klasse (die können in einem vergangenen Schuljahr andere
  gewesen sein).
- Historische Noten über mehrere Fächer/Lernfelder auf einen Schlag per Text
  einfügen oder CSV-Upload importieren, statt Fach für Fach und Schüler für
  Schüler von Hand.
- Vergangene, von einer Fachlehrkraft selbst angelegte historische Halbjahre
  werden der Klassenleitung synchronisiert angezeigt (nur lesend, nicht mehr
  überschreibbar).
- Noteneingabe (Dashboard): rein historische Fächer erscheinen nicht mehr im
  aktuellen Schuljahr, sondern nur noch nach expliziter Auswahl des
  jeweiligen vergangenen Schuljahres über eine neue Schuljahr-Auswahl.
