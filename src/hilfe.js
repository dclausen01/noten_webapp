/**
 * Hilfe der App: Artikel mit Screenshots (static/hilfe/*.jpg, erzeugt von scripts/hilfe-screenshots.mjs), Suche und geführter Rundgang.
 * Inhalte stehen hier als Daten; Auszeichnung in Texten: **fett** und `Code`, alles andere wird maskiert (siehe formatiere()).
 */

export const KATEGORIEN = [
  { id: 'start', titel: 'Erste Schritte', icon: '🚀' },
  { id: 'klassen', titel: 'Klassen und Kurse', icon: '🏫' },
  { id: 'noten', titel: 'Noten eintragen', icon: '📝' },
  { id: 'auswerten', titel: 'Auswerten und Zusammenarbeit', icon: '🤝' },
  { id: 'leitung', titel: 'Für die Klassenleitung', icon: '🎓' },
  { id: 'mehr', titel: 'Weitere Funktionen', icon: '🧰' },
];

/**
 * @typedef {{ titel?: string, absaetze?: string[], schritte?: string[], hinweis?: string }} Abschnitt
 * @type {Array<{ slug: string, kategorie: string, titel: string, kurz: string, schlagworte: string[], bilder?: Array<{ datei: string, text: string }>, abschnitte: Abschnitt[], links?: Array<{ text: string, href: string }>, verwandt?: string[] }>}
 */
export const ARTIKEL = [
  // ---------------------------------------------------------------- Erste Schritte
  {
    slug: 'anmelden', kategorie: 'start', titel: 'Anmelden und Menü',
    kurz: 'Anmeldung mit dem Schulkonto, die Startseite und das Menü.',
    schlagworte: ['login', 'anmeldung', 'passwort', 'ldap', 'schulkonto', 'abmelden', 'menü', 'startseite', 'angemeldet bleiben', 'einladung', 'extern'],
    bilder: [{ datei: 'login', text: 'Anmeldeseite' }, { datei: 'start', text: 'Startseite mit den vier Bereichen' }],
    abschnitte: [
      { titel: 'Anmelden', schritte: [
        'Die Adresse der Notenverwaltung im Browser öffnen (am Handy und Tablet funktioniert sie genauso).',
        'Benutzernamen und Passwort deines **Schulkontos** eingeben und auf **Anmelden** klicken.',
        'Mit dem Haken **Angemeldet bleiben** bleibst du auf diesem Gerät länger angemeldet. Auf fremden Geräten besser nicht setzen.',
      ] },
      { titel: 'Externe Lehrkräfte', absaetze: [
        'Wer kein Schulkonto hat, bekommt von der Klassenleitung oder der Administration einen **Einladungslink** und legt damit ein eigenes Konto mit Passwort an. Wer Einladungen verschickt, gibt dazu einen **Anzeigenamen** ein, damit er in der Liste erkennt, für wen der Link gedacht ist; ohne Eingabe vergibt die App einen zufälligen Namen aus dem Star-Trek-Universum (nur als Etikett, er erscheint nicht in der Mail und nicht im neuen Konto). Das Passwort lässt sich unter **🔑 Passwort ändern** (oben rechts im Menü) ändern.',
      ] },
      { titel: 'Die Startseite', absaetze: [
        'Nach der Anmeldung siehst du – sobald du ein Fach geöffnet hast – oben **Weitermachen** mit deinen zuletzt geöffneten Fächern (nur für diese Anmeldung, nichts bleibt gespeichert) und vier Kacheln: **Noteneingabe** (hier trägst du Noten ein; mit dem **Stern ☆** an einem Fach merkst du es als **★ Favorit** – Favoriten stehen dann oben), **Klassen-Verwaltung** (Klassen und Kurse verwalten), **Sitzpläne** und **Klassenleitung** (Übersicht, Konferenz, Zeugnisse).',
        'Beim Speichern von Eingaben zeigt oben in der Mitte ein kleines Zeichen **Speichert … / Gespeichert ✓ / ⚠ Offline**, ob die Änderung angekommen ist. Vor dem Löschen fragt ein eigenes Fenster nach; **Abbrechen** ist vorausgewählt.',
        'Das Menü **☰** oben rechts bringt dich überall hin, auch zu **❓ Hilfe**, **🤖 API-Zugang** und **Abmelden**. Mit den Symbolen daneben stellst du das Farbschema auf Hell, Dunkel oder System.',
      ], hinweis: 'Die App lässt sich auf dem Handy als **App installieren**: im Menü auf „📲 App installieren“ tippen (iPhone: Teilen → „Zum Home-Bildschirm“).' },
    ],
    links: [{ text: 'Zur Startseite', href: '/start' }], verwandt: ['noteneingabe-ueberblick', 'klasse-anlegen'],
  },

  // ---------------------------------------------------------------- Klassen und Kurse
  {
    slug: 'klasse-anlegen', kategorie: 'klassen', titel: 'Klasse anlegen, umbenennen und löschen',
    kurz: 'Eine neue Klasse mit Schuljahr und Notenschlüssel anlegen; Klasse umbenennen; was „Klasse löschen“ bedeutet.',
    schlagworte: ['klasse', 'neue klasse', 'anlegen', 'schuljahr', 'notenschlüssel', 'ihk', 'bg', 'spa', 'einschulung', 'laufzeit', 'umbenennen', 'name ändern', 'löschen', 'beitreten', 'vorhandene klasse'],
    bilder: [{ datei: 'klassen-liste', text: 'Klassen-Verwaltung' }, { datei: 'klasse-anlegen', text: 'Neue Klasse anlegen' }, { datei: 'klasse-detail', text: 'Klassenseite: erster Knopf und Menü hinter den drei Balken, Reiter Fächer · Schüler/innen · Einstellungen' }],
    abschnitte: [
      { titel: 'Neue Klasse anlegen', schritte: [
        'Im Menü **Klassen-Verwaltung** öffnen und oben auf **+ Neue Klasse anlegen** klicken.',
        'Existiert die Klasse schon im System, wählst du unter **Vorhandene Klasse wählen** die richtige aus und trittst ihr bei. So entstehen keine doppelten Klassen. Die Auswahl ist ein **Suchfeld mit Trefferliste**: Es filtert beim Tippen (auch bei Tippfehlern, ohne Rücksicht auf Groß-/Kleinschreibung und Umlaute); mit **↑/↓** und **Enter** wählst du einen Treffer (Enter allein nimmt den obersten). Gibt es die Klasse noch nicht, legst du sie mit **+ Neue Klasse anlegen** gleich neben **Klasse wählen** an.',
        'Sonst im Reiter **Neue Klasse anlegen** das **Schuljahr** (das aktuelle ist vorausgewählt und mit „(aktuell)“ gekennzeichnet), den **Klassennamen**, den **Notenschlüssel** (IHK 1–6, BG 0–15 Punkte oder SPA) und das **Einschulungsjahr** angeben und speichern.',
      ], hinweis: 'Klassen anlegen dürfen Lehrkräfte mit Schulkonto. Externe Lehrkräfte werden von der Klassenleitung einem Fach zugeordnet.' },
      { titel: 'Klasse umbenennen', absaetze: [
        'Auf der Klassenseite im Menü **☰ → ⚙ Klasse einstellen** gibt es **✏️ Klasse umbenennen**. Das darf **jede Lehrkraft, die der Klasse angehört**. Der neue Name gilt sofort für alle, die in der Klasse eingetragen sind. Im Schuljahr darf es keine zwei Klassen mit gleichem Namen geben.',
      ] },
      { titel: 'Klasse löschen und Papierkorb', absaetze: [
        '**🗑 Klasse löschen** (im Menü **☰** neben „← Klassen-Verwaltung“) blendet die Klasse nur **für dich** aus und legt sie in deinen Papierkorb. Die anderen Lehrkräfte sehen sie weiter. Mehr dazu im Artikel „Papierkorb“.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung öffnen', href: '/teacher/klassen' }], verwandt: ['schueler-eintragen', 'faecher-lehrkraefte', 'papierkorb'],
  },
  {
    slug: 'schueler-eintragen', kategorie: 'klassen', titel: 'Schüler:innen eintragen (einzeln, mehrere, CSV)',
    kurz: 'Personen einer Klasse hinzufügen: einzeln, als Liste oder per CSV-Datei; Abgang und Versetzen.',
    schlagworte: ['schüler', 'schülerinnen', 'personen', 'hinzufügen', 'import', 'csv', 'untis', 'excel', 'liste', 'mehrere auf einmal', 'abgang', 'versetzen', 'ohne klasse', 'sammelklasse', 'trennzeichen', 'semikolon'],
    bilder: [{ datei: 'schueler-csv', text: 'Schüler/innen hinzufügen: Einzeln, Mehrere auf einmal, CSV-Import' }],
    abschnitte: [
      { titel: 'Drei Wege', schritte: [
        'Auf der Klassenseite im Menü **☰ → ➕ Schüler/innen hinzufügen** wählen (oder den Reiter **👥 Schüler/innen** öffnen). Der Bereich bleibt offen, bis du ihn mit **✕ Schließen** ausblendest – praktisch für mehrere Personen nacheinander.',
        '**Einzeln:** Nachname und Vorname eintragen und auf **+ Hinzufügen** klicken.',
        '**Mehrere auf einmal:** Eine Person pro Zeile einfügen, z. B. aus einer Tabelle (`Müller, Anna` oder `Müller;Anna`). Bei Doppelnamen ohne Komma fragt die App nach, was Nach- und Vorname ist.',
        '**CSV-Import:** Eine CSV-Datei mit den Spalten Nachname und Vorname hochladen. Eine Kopfzeile und das Trennzeichen (Semikolon, Komma, Tab) erkennt die App selbst, z. B. bei Listen aus Excel oder Untis.',
      ], hinweis: 'Wer schon in der Klasse ist, wird nicht doppelt angelegt; die Meldung nennt, wie viele übersprungen wurden.' },
      { titel: 'Schreibfehler im Namen korrigieren', absaetze: [
        'Hinter jeder Person öffnet **☰** den Eintrag **✏️ Name ändern …**. Das darf **jede Lehrkraft, die der Klasse zugeordnet ist** – nicht nur die Klassenleitung. Es gibt je Person nur einen Eintrag: Die Korrektur gilt sofort für **alle Lehrkräfte der Klasse**, in allen Fächern und Kursen, auf Zeugnissen und im Sitzplan. Deshalb muss den Schreibfehler nur eine Person korrigieren. Alle Noten bleiben erhalten.',
      ], hinweis: 'Gibt es in der Klasse schon jemanden mit genau diesem Namen, wird nicht geändert (so entstehen keine Doppelten).' },
      { titel: 'Abgang, Versetzen, Löschen', absaetze: [
        'Hinter jeder Person öffnet **☰** die Aktionen: **Versetzen** in eine andere Klasse (alle Noten bleiben erhalten), **Abgang** (Person verlässt die Klasse, Noten bleiben, ein Abgangszeugnis ist möglich) oder **Löschen** (entfernt die Person samt Noten unwiderruflich – nur, solange keine Noten anderer Lehrkräfte daran hängen).',
        'Wird eine Klasse endgültig gelöscht, landen ihre Personen (nur der Name) in der Sammelklasse **„Ohne Klasse“**. Von dort lassen sie sich über **Aus Ohne Klasse übernehmen** in eine eigene Klasse holen.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung', href: '/teacher/klassen' }], verwandt: ['klasse-anlegen', 'kurse'],
  },
  {
    slug: 'faecher-lehrkraefte', kategorie: 'klassen', titel: 'Fächer anlegen und Lehrkräfte zuordnen',
    kurz: 'Fächer in der Klasse anlegen, Halbjahre festlegen, Lehrkräfte zuordnen, sich als Klassenleitung eintragen.',
    schlagworte: ['fach', 'fächer', 'anfrage', 'anfragen', 'mitarbeit', 'benachrichtigung', 'bestätigen', 'ablehnen', 'anlegen', 'lehrkraft', 'zuordnen', 'zuweisung', 'klassenleitung', 'eintragen', 'halbjahre', 'verrechnung', 'unterfächer', 'selbst eintragen', 'frei', 'vorlage', 'suche', 'suchfeld', 'filter'],
    bilder: [{ datei: 'faecher-lehrkraefte', text: 'Fächer und Lehrkräftezuordnung auf der Klassenseite' }],
    abschnitte: [
      { titel: 'Fach anlegen', schritte: [
        'Auf der Klassenseite zu **Fächer** gehen und den Namen des Fachs eintragen (z. B. „Englisch“). Mit Vorlagen lassen sich Fächer aus anderen Klassen übernehmen.',
        'Setze beim Anlegen den Haken **Mich als Lehrkraft in diesem Fach eintragen**, wenn du selbst Noten einträgst. **Ohne Haken** bekommt das Fach keine Lehrkraft (z. B. wenn andere es übernehmen); eintragen kannst du dich später jederzeit selbst oder die Klassenleitung ordnet zu. **Vorlagen** (Fächer-Vorlage oder SPA-Fächervorgabe) tragen dich nie automatisch ein; bei der SPA-Vorgabe gibt es dafür den Haken **Mich in allen Fächern als Lehrkraft eintragen**.',
        'Über das **⚙ Zahnrad** am Fach stellst du den Namen, die **Halbjahre**, in denen das Fach gilt, **Unterfächer** und die **Verrechnung** der Halbjahre ein.',
      ] },
      { titel: 'Lehrkräfte zuordnen', absaetze: [
        'Jedes Fach hat eine oder mehrere zugeordnete Lehrkräfte; nur sie tragen dort Noten ein. In jeder Lehrkräfte-Auswahl (auch in der Administration) ist die Auswahl ein **Suchfeld mit Trefferliste**, das beim Tippen filtert, z. B. „mueller“ oder „anna mus“. Du kannst dich **selbst für ein freies Fach eintragen**; die Klassenleitung ordnet auch andere Lehrkräfte zu und kann die Zuordnung auf einzelne Halbjahre begrenzen.',
      ] },
      { titel: 'Mitarbeit in einem Fach anfragen', absaetze: [
        'Ist in einem Fach **noch keine Lehrkraft** eingetragen, kann sich jede Lehrkraft mit LDAP-Zugang dort direkt eintragen (**🎓 Für dieses Fach eintragen**; in einer Klasse, der du noch nicht angehörst, über **Klasse anlegen** mit dem Namen der bestehenden Klasse – sie muss für automatischen Beitritt freigegeben sein). Externe Lehrkräfte ordnet die Klassenleitung zu.',
        'Ist in einem Fach **schon eine Lehrkraft** eingetragen, kannst du mit **🙋 Mitarbeit anfragen** (Klassenseite bzw. Beitrittsseite) anfragen, dich dazuzusetzen. Die eingetragenen Lehrkräfte des Fachs **und die Klassenleitung** sehen die Anfrage auf ihrer **Startseite** unter **🔔 Benachrichtigungen** und können sie **bestätigen** oder **ablehnen**. Wer zuerst entscheidet, entscheidet für alle; danach verschwindet die Benachrichtigung bei den anderen. Bei Bestätigung bist du für alle Halbjahre des Fachs eingetragen. Die Antwort siehst du auf deiner Startseite, bis du sie mit **OK** wegklickst; eine wartende Anfrage kannst du **zurückziehen**.',
      ] },
      { titel: 'Klassenleitung', absaetze: [
        'Mit **Als Klassenleitung eintragen** übernimmst du die Verwaltung der Klasse (sobald niemand eingetragen ist und du ein eigenes Fach in der Klasse hast). Die Klassenleitung sieht die **synchronisierten** Noten aller Fächer, führt die Notenkonferenz und erstellt Zeugnisse. Weitere Klassenlehrkräfte lassen sich eintragen.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung', href: '/teacher/klassen' }], verwandt: ['sync', 'klassenleitung', 'verrechnung-endnoten'],
  },
  {
    slug: 'kurse', kategorie: 'klassen', titel: 'Kurse anlegen und Teilnehmerliste füllen',
    kurz: 'Kurse über mehrere Klassen, Teilnehmer per Suche, manuell oder als CSV (Nachname;Vorname;Klasse).',
    schlagworte: ['kurs', 'kurse', 'ag', 'wahlpflicht', 'teilnehmer', 'teilnehmerliste', 'csv', 'import', 'klassenübergreifend', 'umbenennen', 'notenschlüssel bg', 'manuell'],
    bilder: [{ datei: 'kurs-teilnehmer', text: 'Teilnehmerliste eines Kurses mit CSV-Import' }],
    abschnitte: [
      { titel: 'Kurs anlegen', schritte: [
        'In der **Klassen-Verwaltung** auf **+ Neuen Kurs anlegen** klicken, **Kursname** und **Schuljahr** wählen. Der Notenschlüssel ist **BG (0–15 Punkte)** voreingestellt; IHK ist wählbar.',
        'Danach landest du in der **Teilnehmerliste** des Kurses.',
      ] },
      { titel: 'Teilnehmer aufnehmen', absaetze: [
        '**Suche:** Name oder Klasse eintippen und Personen aus bestehenden Klassen desselben Schuljahres anklicken (der Notenschlüssel muss passen).',
        '**Manuell anlegen:** Nachname, Vorname und Klasse eintragen. Gibt es die Klasse noch nicht, wird sie als leere Klasse angelegt.',
        '**Liste per CSV importieren:** Eine Datei mit den Spalten **Nachname;Vorname;Klasse** hochladen. Kopfzeile und Trennzeichen werden erkannt, Doppelte übersprungen. Die Meldung nennt „x hinzugefügt, y übersprungen“ und listet nicht übernommene Zeilen (z. B. falscher Notenschlüssel der Klasse).',
      ] },
      { titel: 'Umbenennen', absaetze: [
        'Beim Kurs in der Klassen-Verwaltung öffnet **⚙ Einstellungen** die Kurs-Einstellungen, ebenso gibt es auf der Fachseite **✏️ Kurs umbenennen**. Das darf jede Lehrkraft, die dem Kurs zugeordnet ist; der Name gilt für alle.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung', href: '/teacher/klassen' }], verwandt: ['schueler-eintragen', 'api'],
  },
  {
    slug: 'papierkorb', kategorie: 'klassen', titel: 'Papierkorb: Klassen löschen und wiederherstellen',
    kurz: 'Jede Lehrkraft blendet Klassen für sich aus; endgültig gelöscht wird erst, wenn alle gelöscht haben, nach 30 Tagen.',
    schlagworte: ['papierkorb', 'löschen', 'wiederherstellen', 'ausblenden', '30 tage', 'ablaufzeit', 'endgültig', 'klasse löschen', 'sofort löschen', 'sofort endgültig', 'gleicher name'],
    bilder: [{ datei: 'papierkorb', text: 'Papierkorb mit gelöschter Klasse' }],
    abschnitte: [
      { titel: 'So funktioniert es', absaetze: [
        '**Klasse löschen** blendet die Klasse nur für dich aus (Klassen-Verwaltung, Noteneingabe, Klassenleitung). Die anderen Lehrkräfte der Klasse sehen sie weiter.',
        'Im **🗑 Papierkorb** (in „Klassen-Verwaltung“, im Menü **☰** neben „📝 Zur Noteneingabe“) liegen deine gelöschten Klassen. Mit **↩ Wiederherstellen** holst du eine Klasse für dich zurück.',
        'Solange noch Lehrkräfte die Klasse nutzen, steht dort **„noch keine Ablaufzeit“**. Haben **alle** Lehrkräfte der Klasse sie gelöscht, läuft eine Frist von **30 Tagen** (das Datum steht im Papierkorb). Danach werden Fächer, Klausuren und Noten **unwiderruflich** gelöscht. Wer in der Frist wiederherstellt, stoppt sie.',
        'Nutzt **niemand sonst** die Klasse mehr (steht ein Datum im Papierkorb), kannst du sie mit **🗑 Sofort löschen** ohne Wartezeit **endgültig** löschen. Das geht nicht, solange andere Lehrkräfte die Klasse noch nutzen. Auch ein KI-Agent kann das über die API (`DELETE /papierkorb/{id}`).',
        'Legst du danach eine neue Klasse mit dem **gleichen Namen** im selben Schuljahr an, blockiert die gelöschte Klasse den Namen nicht: Sie bleibt im Papierkorb und behält ihren Namen zurück, wenn du sie wiederherstellst (ist er dann vergeben, mit dem Zusatz „(wiederhergestellt)“).',
      ], hinweis: 'Die Personen (nur Name) bleiben nach dem endgültigen Löschen in der Sammelklasse „Ohne Klasse“.' },
    ],
    links: [{ text: 'Papierkorb öffnen', href: '/teacher/papierkorb' }], verwandt: ['klasse-anlegen'],
  },

  // ---------------------------------------------------------------- Noten eintragen
  {
    slug: 'noteneingabe-ueberblick', kategorie: 'noten', titel: 'Noteneingabe: Überblick, Schuljahr und Halbjahre',
    kurz: 'Deine Fächer als Kacheln, Schuljahr-Auswahl, Halbjahre und die Notenübersicht eines Fachs.',
    schlagworte: ['noteneingabe', 'fach', 'kacheln', 'schuljahr', 'filter', 'aktuell', 'halbjahr', 'notenübersicht', 'zukunft', 'ganze note', 'runden', 'gesamtnote', 'endnote direkt'],
    bilder: [{ datei: 'noteneingabe', text: 'Noteneingabe mit Schuljahr-Auswahl' }, { datei: 'fach-uebersicht', text: 'Notenübersicht mit Halbjahren und „ganze Note“' }],
    abschnitte: [
      { titel: 'Die Übersicht', absaetze: [
        'Unter **Noteneingabe** siehst du deine Fächer, nach Klassen gruppiert, und die Kurse. Mit der **Schuljahr-Auswahl** blendest du ein Schuljahr ein; das laufende ist mit **(aktuell)** gekennzeichnet. Schuljahre, die erst noch beginnen, werden ausgeblendet (neues Schuljahr: 1. August).',
      ] },
      { titel: 'Ein Fach öffnen', absaetze: [
        'Ein Klick auf ein Fach öffnet die Fachseite des aktuellen Halbjahres. Oben wechselst du das **Halbjahr**. Beim Öffnen steht die **Notenübersicht** vorn. Über **✏️ Noteneingabe ▾** erreichst du **Unterrichtsleistung**, **Klausuren** und die **Direkte Endnoteneingabe**. Die **Synchronisation** steckt im Menü **☰** oben (**🔄 Synchronisieren**), sobald die Klasse eine Klassenleitung hat.',
        'Die Tabelle zeigt je Person die Note der Unterrichtsleistung, die schriftliche Note (Klausuren) und die **Gesamtnote**. Mit dem Haken **ganze Note** unter einer Spaltenüberschrift rundest du die Anzeige dieser Spalte auf ganze Noten (nur die Anzeige; gespeichert wird genau).',
      ] },
      { titel: 'Gewichtung: Unterrichtsleistung und schriftliche Leistung', absaetze: [
        'Über der Notenübersicht steht **⚖ Gewichtung** (aufklappbar). Dort stellst du ein, wie viel Prozent der Gesamtnote aus der **Unterrichtsleistung** und wie viel aus der **schriftlichen Leistung** kommen, z. B. **65 % / 35 %** im 11. Jahrgang. Die Einstellung gilt für dieses Fach bzw. diesen Kurs (alle Halbjahre); ohne eigene Einstellung gilt die Vorgabe des Schuljahres (60 % / 40 %). Mit dem Haken kannst du sie auch in deinen anderen Fächern der Klasse übernehmen, **Standard wiederherstellen** setzt sie zurück.',
        'Das ändert nur die **Gesamtnote**. Die Gewichtungen **innerhalb** der beiden Bereiche bleiben, wie sie sind: Bei den Klausuren teilen sich alle Klausuren den schriftlichen Anteil (nur eine Klausur = 100 % der schriftlichen Leistung; ändert man bei mehreren eine Gewichtung, passen sich die anderen automatisch an), in der Unterrichtsleistung bestimmen die Zusatzleistungen ihren Anteil und die Datumstabelle den Rest.',
      ] },
      { titel: 'Direkte Endnoteneingabe', absaetze: [
        'Über **✏️ Direkte Endnoteneingabe** trägst du eine feste Endnote ein, die die berechnete ersetzt (`ntg` = nicht teilgenommen).',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klausuren', 'unterrichtsleistung', 'verrechnung-endnoten', 'notenschluessel'],
  },
  {
    slug: 'klausuren', kategorie: 'noten', titel: 'Klausuren eintragen (Schriftliche Leistung)',
    kurz: 'Klausur anlegen, Punkte je Aufgabe, Extrapunkte, Gewichtung, Notizen.',
    schlagworte: ['klausur', 'genehmigung', 'genehmigen', 'drittel', 'schlechter als 4', 'schriftliche leistung', 'schriftlich', 'klassenarbeit', 'notenspiegel', 'klassendurchschnitt', 'durchschnitt', 'verteilung', 'punkte', 'aufgaben', 'maximale punkte', 'extrapunkte', 'gewichtung', 'datum', 'notiz', 'note berechnen', 'eintragen'],
    bilder: [{ datei: 'klausur-eintragen', text: 'Klausur mit Punkten je Aufgabe' }],
    abschnitte: [
      { titel: 'Klausur anlegen', schritte: [
        'In der Fachseite **✏️ Noteneingabe ▾ → Schriftliche Leistung** öffnen und mit **＋ Neu hinzufügen** eine Klausur anlegen (Name, optional Datum).',
        'Unter **⚙ Klausur einstellen** (bei einer neuen Klausur aufgeklappt, sobald Punkte da sind eingeklappt) stehen Gewichtung, Datum, Anzahl der Teile und **Anzahl Aufgaben**. In der Zeile **Max. Punkte** über der Tabelle trägst du die erreichbaren Punkte je Aufgabe ein.',
        'In der Tabelle je Person die **erreichten Punkte** je Aufgabe eintragen. Die Note erscheint sofort nach dem Notenschlüssel der Klasse; alles wird automatisch gespeichert.',
        'Statt einer Zahl darfst du auch eine **Rechnung** eintippen, z. B. `2+1,5+3` oder `(4+2)/2`: Beim Verlassen des Feldes (Tab, Enter oder Pfeiltaste) wird sie ausgerechnet, das Feld zeigt die **Summe**, und die Summe gilt als Punktzahl der Aufgabe. Erlaubt sind + − × ÷ (auch `*` und `/`) und Klammern, Komma oder Punkt. Das gilt auch für Zusatzleistungen und Extrapunkte. Ungültiges (z. B. `3+`) oder mehr als die Höchstpunkte wird rot markiert und nicht gespeichert; die Rechnung selbst wird nicht gespeichert.',
        'Mit der **Tastatur** kommst du schnell durch die Tabelle: **↑ ↓** (und **Enter**) springen zur Person darüber/darunter in derselben Spalte, **← →** zum Feld daneben (nächste Aufgabe, Extrapunkte). Links/rechts springt erst, wenn der Cursor am Rand des Textes steht oder der Inhalt markiert ist; nach einem Sprung ist der Inhalt markiert, du kannst also gleich weiter pfeilen. Gesperrte Felder werden übersprungen. Das gilt in Klausuren, Zusatzleistungen und der Datumstabelle.',
      ] },
      { titel: 'Hinweis: nur noch wenige Punkte bis zur besseren Note', absaetze: [
        'Fehlen einer Person nur wenige Punkte bis zur nächsten besseren Note (Vorgabe: **höchstens 2 Punkte**), steht neben ihrer Note ein kleines **▲ 1,5** (so viele Punkte fehlen noch; Mouseover: „bis zur Note 2, ab 81 %“). Das ist ein **pädagogischer Hinweis**, z. B. für Gespräche oder Nachbesserungsangebote – die Note selbst ändert sich dadurch nicht.',
        'Unter **⚙ Klausur einstellen → Extras** stellst du ein, ob der Hinweis die fehlenden **Punkte** oder **Prozent** zeigt (▲ 3,2 %), ab wie vielen Punkten bzw. Prozent er erscheint, oder ob er ganz **ausgeschaltet** ist. Dort lässt sich auch die **Prozentzahl bei „Punkte gesamt“** ein- und ausschalten. Mit „Für alle Klausuren dieses Fachs übernehmen“ gilt die Einstellung für alle Klausuren des Fachs; neue Klausuren starten mit den Vorgaben.',
        'Bei Notenschlüsseln mit Dezimalnoten (IHK) zählt die nächste bessere **ganze Note** (wie bei „ganze Note“: 2,5 → 3), bei BG die nächste Notenpunkt-Stufe. Extrapunkte zählen mit. Bei **mehrteiligen Klausuren** und solange noch Punkte fehlen, gibt es keinen Hinweis.',
      ] },
      { titel: 'Hinweis: Klausur muss genehmigt werden', absaetze: [
        'Hat bei einer Klausur **ein Drittel oder mehr** der Personen mit eingetragenen Punkten eine Note **schlechter als 4**, erscheint über der Tabelle der Hinweis **⚠ Die Klausur muss genehmigt werden** (mit Anzahl und Prozentsatz). Bei **IHK** (und SPA) zählen die Noten **5 und 6** (auf ganze Noten gerundet, ab 4,5), bei **BG** weniger als **4 Notenpunkte** (0 bis 3).',
        'Es zählen nur Personen, für die Punkte eingetragen sind; der Hinweis aktualisiert sich beim Eintragen und verschwindet wieder, wenn der Anteil unter ein Drittel sinkt. Er ist ein **Hinweis, keine Sperre**.',
      ] },
      { titel: 'Notenspiegel und Klassendurchschnitt', absaetze: [
        'Mit dem Haken **📈 Notenspiegel** oben in der Klausur blendest du unter der Tabelle den **Klassendurchschnitt** (mit Median, bester und schlechtester Note, Anzahl der Personen) und den **Notenspiegel** ein: eine Säulengrafik, wie viele Personen welche Note haben. Bei IHK zählt der Spiegel auf ganze Noten gerundet (1–6), bei BG je Notenpunkt (15 bis 0). Der Durchschnitt wird aus den genauen Noten gebildet.',
        'Die Anzeige **aktualisiert sich beim Eintragen** von selbst; berücksichtigt werden nur Personen mit Note. Der Haken gehört zu deinem Konto und gilt auf jedem Gerät. Standardmäßig ist der Notenspiegel ausgeblendet.',
      ] },
      { titel: 'Statistik: welche Aufgaben waren zu schwer oder zu leicht?', absaetze: [
        'Über dem Eingabefeld der Klausur schaltest du mit **📊 Statistik** eine Auswertung unter der Tabelle ein oder aus (sie ist zunächst aus; die Wahl merkt sich der Browser; die Funktion lässt sich unter **Meine Funktionen** ganz ausblenden). Sie rechnet beim Eintragen von selbst mit und zeigt je Aufgabe: **Ø Punkte**, den **Lösungsgrad** (Ø Punkte geteilt durch die Höchstpunkte) mit der Einschätzung **zu schwer** (unter 30 %), **ausgewogen** oder **zu leicht** (ab 85 %), den Anteil mit **voller Punktzahl** und mit **0 Punkten** sowie die **Trennschärfe**.',
        'Die **Trennschärfe** sagt, wie gut eine Aufgabe zwischen stärkeren und schwächeren Leistungen unterscheidet (Korrelation der Aufgabe mit den übrigen Aufgaben): ab 0,3 gut, unter 0,2 schwach. **Negativ** ist ein Warnzeichen – gerade die Starken verlieren dort Punkte; dann lohnt ein Blick auf Aufgabenstellung und Bewertung. Sie wird erst ab 10 Personen berechnet.',
        'Leere Felder zählen wie in der Punktesumme als 0 Punkte; Personen ganz ohne Eintrag werden nicht mitgezählt. Das sind **Hinweise, keine Urteile**: Eine schwere Aufgabe kann bewusst anspruchsvoll sein, und bei kleinen Klassen (unter 30 Personen) schwanken die Werte stark. Bei mehrteiligen Klausuren bleiben die Inhalt-/Sprache-Noten außen vor.',
      ] },
      { titel: 'Gewichtung, Extrapunkte, Notizen', absaetze: [
        '**Gewichtung:** Wie stark die Klausur in die schriftliche Note eingeht. Eine einzelne Klausur zählt zu 100 % der schriftlichen Leistung; bei mehreren Klausuren teilen sie sich den schriftlichen Anteil, und wenn du eine Gewichtung änderst, passen sich die anderen automatisch an (Summe bleibt gleich). Das Verhältnis zur Unterrichtsleistung stellst du in der Notenübersicht unter **⚖ Gewichtung** ein.',
        '**Extrapunkte** (optional, bei einteiligen Klausuren): Zusatzaufgaben, die nicht zur Gesamtpunktzahl zählen, aber zu den erreichten Punkten addiert werden; so sind Noten über 100 % möglich. Die Höchstzahl legst du in der Spalte „Extra“ fest.',
        'Unter der Tabelle steht ein **Notizfeld** zur Klausur.',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klausur-teile', 'notenschluessel'],
  },
  {
    slug: 'klausur-teile', kategorie: 'noten', titel: 'Mehrteilige Klausuren: Hörverstehen und Inhalt & Sprache',
    kurz: 'Klausuren aus mehreren Teilen, Hörverstehen mit Verrechnungstabelle, Mediation/Textaufgabe mit Inhalt und Sprache.',
    schlagworte: ['teile', 'mehrteilig', 'hörverstehen', 'verrechnungspunkte', 'verrechnungstabelle', 'mediation', 'textaufgabe', 'inhalt', 'sprache', '50:50', 'gewichtung', 'fremdsprache', 'englisch', 'bestimmt beste note'],
    bilder: [{ datei: 'klausur-teile', text: 'Teile-Tabelle mit Art, Aufgaben und Gewichtung' }],
    abschnitte: [
      { titel: 'Teile einrichten', schritte: [
        'In der Klausur bei **Anzahl Teile** z. B. `2` eintragen. Darunter erscheint die Teile-Tabelle.',
        'Je Teil Name, **Art** und **Gewichtung %** festlegen (z. B. Hörverstehen 40 %, Textaufgabe 60 %). Die Gesamtnote ist der gewichtete Mittelwert der Teilnoten.',
      ] },
      { titel: 'Art des Teils', absaetze: [
        '**Standard:** Die Punkte der Aufgaben ergeben prozentual die Teilnote.',
        '**Hörverstehen (Verrechnungstabelle):** Eine Aufgabe mit den **Verrechnungspunkten** (meist 15, auch 20 oder 25). Die Note folgt der Verrechnungstabelle, ohne zu runden: bei 15 Punkten gibt es die 2 erst ab **4,05** Punkten. Die Tabelle lässt sich unter der Teile-Tabelle aufklappen.',
        '**Inhalt & Sprache** (Mediation, Textaufgabe): Zwei Spalten, in die du **direkt Noten bzw. Notenpunkte** einträgst (BG 0–15). Die Teilnote ist das Mittel im Verhältnis **Inhalt : Sprache** (meist 50:50). Beispiel: Inhalt 4 und Sprache 3 ergeben 3,5.',
      ] },
      { titel: 'Bestimmt beste Note', absaetze: [
        'Mit dieser Option legt ein Teil die beste erreichbare Gesamtnote fest: Die anderen Teile können sie dann nicht verbessern, nur verschlechtern.',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klausuren', 'notenschluessel', 'faecher-tipps'],
  },
  {
    slug: 'unterrichtsleistung', kategorie: 'noten', titel: 'Unterrichtsleistung: Datumstabelle und Zusatzleistungen',
    kurz: 'Noten je Unterrichtstermin, n.a./e/ne für Fehlende, Abschnitte mit Zwischennote, Notizen; Zusatzleistungen wie Referate.',
    schlagworte: ['unterrichtsleistung', 'mündlich', 'datumstabelle', 'termin', 'datum', 'n.a.', 'nicht anwesend', 'entschuldigt', 'nicht entschuldigt', 'abschnitt', 'zwischennote', 'gewichtung', 'unterrichtsinhalt', 'referat', 'zusatzleistung', 'durchschnitt', 'notiz', 'korrektur'],
    bilder: [{ datei: 'datumstabelle', text: 'Datumstabelle mit Terminen und Noten' }],
    abschnitte: [
      { titel: 'Datumstabelle', schritte: [
        'In der Fachseite **✏️ Noteneingabe ▾ → Unterrichtsleistung** öffnen und ein Datum mit **+ Datum hinzufügen** anlegen. Im Datumsfeld steht schon **das heutige Datum**: Für heute genügt der Klick auf den Knopf, sonst wählst du vorher ein anderes Datum.',
        'Je Person die Note für diesen Termin eintragen. Statt einer Note gibt es drei Fehlstatus: **n.a.** (nicht anwesend) und **e** (entschuldigt) **zählen nicht** in den Durchschnitt, **ne** (nicht entschuldigt) zählt als **schlechteste Note** (IHK: 6, BG: 0 Punkte). Am Handy erscheint beim Antippen eine Auswahl mit Noten und diesen drei Status. Die Spalten **n.a.** und **e / ne** zählen die Termine je Person.',
        'Unter jedem Datum kannst du eine kurze Notiz zum **Unterrichtsinhalt** eintragen. Das Notizsymbol hinter dem Namen öffnet Notizen zur Person; dort wählst du das **Datum der Notiz** frei, auch rückwirkend für einen früheren Tag.',
      ] },
      { titel: 'Abschnitte (optional)', schritte: [
        'Über der Tabelle **Abschnitte (optional)** aufklappen, ein **Beginn-Datum** (und optional einen Titel) wählen und **+ Abschnitt beginnen** klicken. Ein Abschnitt gilt ab seinem Beginn bis zum nächsten Abschnitt; der erste umfasst auch frühere Termine.',
        'Jeder Abschnitt hat im Tabellenkopf eine **Notiz für den gesamten Abschnitt** (die Notizen je Tag bleiben daneben erhalten), einen **Titel**, den **Beginn** und eine **Gewichtung**. Rechts neben seinen Terminen steht je Person die **Zwischennote** (Durchschnitt des Abschnitts).',
        'Der **Ø der Datumstabelle** ist dann das nach den Gewichten gewichtete Mittel der Zwischennoten (z. B. Gewicht 1 und 2 oder 30 und 70; ein Abschnitt ohne Note zählt nicht). Ohne Abschnitte gilt weiter der einfache Durchschnitt aller Termine. Löschst du einen Abschnitt, bleiben Termine und Noten erhalten.',
      ] },
      { titel: 'Einteilung auf einen Blick', absaetze: [
        'Über den Reitern der Unterrichtsleistung (und ebenso bei der Schriftlichen Leistung) zeigt die **Einteilung** als Balken und Tabelle, wie sich der Bereich zusammensetzt: je Teil der Anteil **im Bereich** (Summe 100 %) und der Anteil **an der Gesamtnote**. Ändert man den Anteil einer Zusatzleistung, passt sich die Datumstabelle automatisch an; bei den Klausuren passen sich die anderen Klausuren an.',
      ] },
      { titel: 'Zusatzleistungen', absaetze: [
        'Mit **＋ Neu hinzufügen** neben der Datumstabelle legst du Zusatzleistungen an (z. B. Referat). Wie bei Klausuren trägst du Punkte ein; die **Gewichtung** bestimmt den Anteil am Topf der Unterrichtsleistung. Der Rest geht in die Datumstabelle.',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klausuren', 'verrechnung-endnoten', 'faecher-tipps'],
  },
  {
    slug: 'notenschluessel', kategorie: 'noten', titel: 'Notenschlüssel IHK, BG und SPA',
    kurz: 'Wie Prozent in Noten umgerechnet werden; Schlüssel ansehen; Änderungen durch die Administration.',
    schlagworte: ['notenschlüssel', 'ihk', 'bg', 'spa', 'prozent', 'note', 'punkte', 'tendenz', 'umrechnung', 'tabelle', 'schlüssel geändert', 'hinweis'],
    bilder: [{ datei: 'notenschluessel', text: 'Notenschlüssel ansehen (SPA aufgeklappt)' }, { datei: 'admin-notenschluessel', text: 'Administration: Schlüssel bearbeiten' }],
    abschnitte: [
      { titel: 'Die drei Schlüssel', absaetze: [
        '**IHK:** Prozent → Note 1–6 (kleiner ist besser). **BG:** Prozent → Notenpunkte 0–15 (größer ist besser). **SPA:** Prozent → Note 1–6; daraus werden **Leistungspunkte** (Punkte = 17 − 3 × Note) und die **Tendenznote** abgeleitet.',
        'Im Menü **Notenschlüssel** siehst du alle Tabellen; die SPA-Tabelle zeigt Prozent, Note, Punkte und Tendenz Schritt für Schritt. Die Abschnitte sind eingeklappt, ein Klick öffnet sie.',
      ] },
      { titel: 'Änderungen', absaetze: [
        'Die Zahlen pflegt die **Administration** zentral (Admin → Notenschlüssel); sie gelten für alle Klassen. Wird ein Schlüssel geändert, den du nutzt, erscheint oben eine Meldung mit Datum und Hinweis. **Verstanden** blendet sie aus; die Änderung gilt ab dem laufenden Halbjahr.',
        'Stellt die Administration den **Schlüsseltyp einer Klasse oder eines Kurses** um (IHK ↔ BG), erscheint ebenfalls eine Meldung. Klausur- und Zusatzleistungsnoten werden dann aus den Punkten **neu berechnet**. **Direkt eingetragene Endnoten** und Konferenznoten bleiben dagegen unverändert (alte Skala): Bitte prüfe sie, korrigiere sie bei Bedarf und synchronisiere bereits synchronisierte Noten erneut.',
      ] },
    ],
    links: [{ text: 'Notenschlüssel ansehen', href: '/notenschluessel' }], verwandt: ['klausur-teile', 'spa'],
  },
  {
    slug: 'verrechnung-endnoten', kategorie: 'noten', titel: 'Verrechnung der Halbjahre, Endnoten und Notenkorrektur',
    kurz: 'Anteil der Vorhalbjahresnote, direkte Endnoten, Gesamtnote korrigieren.',
    schlagworte: ['verrechnung', 'import', 'csv', 'excel', 'einlesen', 'spa', 'halbjahre', 'vorhalbjahr', 'prozent', 'endnote', 'direkt', 'ntg', 'gesamtnote', 'korrektur', 'korrigieren', 'zeugnis', 'abschlussnote'],
    bilder: [{ datei: 'fach-uebersicht', text: 'Notenübersicht eines Fachs' }],
    abschnitte: [
      { titel: 'Verrechnung', absaetze: [
        'In den Fach-Einstellungen (⚙ Zahnrad) legst du je Halbjahr fest, zu wie viel Prozent die Note des **Vorhalbjahres** in das nächste einfließt (0 % = gar nicht). In der Notenübersicht erscheint dann eine Spalte **Vorhalbjahr**.',
      ] },
      { titel: 'Endnoten', absaetze: [
        'Eine **direkt eingetragene Endnote** ersetzt die berechnete Halbjahresnote (Fachlehrkraft über **Direkte Endnoteneingabe**, Klassenleitung im Reiter **Endnoten** der Klassenleitung). Vergangene Halbjahre trägt die Klassenleitung ein, auch für Fächer ohne Lehrkraft.',
        'In der **Notenbesprechung** lässt sich die Gesamtnote korrigieren; der Korrekturwert erscheint mit Datum in der Datumstabelle.',
      ] },
      { titel: 'Endnoten aus Excel oder CSV einlesen', schritte: [
        'Unter **✏️ Noteneingabe ▾ → Direkte Endnoteneingabe** den Bereich **📥 Endnoten aus Excel oder CSV einlesen** aufklappen.',
        'In Excel die Zellen **samt Kopfzeile** kopieren und einfügen, oder eine **CSV-Datei** wählen. Die erste Zeile enthält **Nachname**, **Vorname** und eine Spalte **Endnote** (oder den Fachnamen); darunter eine Zeile je Person. Erlaubt sind Noten (IHK 1–6, BG 0–15) und `ntg`.',
        'Mit **🔍 Vorschau** prüfst du, was sich ändern würde (unbekannte Namen, ungültige Werte, gesperrte Personen werden angezeigt), mit **✔ Übernehmen** speicherst du. **Leere Zellen ändern nichts.**',
      ], hinweis: 'Die Klassenleitung kann das auch für alle Fächer einer Klasse auf einmal (Reiter **Endnoten** der Klassenleitung), z. B. für vergangene Halbjahre – siehe Artikel „Endnoten direkt eintragen (Klassenleitung)“.' },
      { titel: 'Bei SPA-Fächern', absaetze: [
        'In SPA-Fächern gibt es den Bereich in der **Direkten Endnoteneingabe** (Tabelle mit Punkten, Prüfung usw.). Die erste Zeile enthält **Nachname**, **Vorname** und die **Spaltenüberschriften der Tabelle darunter** (je Komponente, oder **Punkte**, **Prüfung**, **n/a**); eingelesen wird für das gewählte Halbjahr. Erlaubt sind Punkte von **0 bis 15**; in der Spalte **n/a** schreibst du `ja` oder `nein`. Leere Zellen ändern nichts, gesperrte Personen werden übersprungen.',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['notenbesprechung', 'klassenleitung', 'endnoten-klassenleitung'],
  },
  {
    slug: 'notenbesprechung', kategorie: 'noten', titel: 'Notenbesprechung mit Würfel',
    kurz: 'Personen nacheinander besprechen, zufällige Reihenfolge, mehrere Fächer, Gesamtnote korrigieren.',
    schlagworte: ['notenbesprechung', 'würfeln', 'zufällig', 'reihenfolge', 'besprechen', 'mehrere fächer', 'notiz', 'korrektur', 'gesamtnote'],
    bilder: [{ datei: 'besprechung', text: 'Notenbesprechung einer Person' }],
    abschnitte: [
      { titel: 'Besprechung starten', schritte: [
        'In der Fachseite im Menü **☰** neben „← Meine Noteneingabe“ auf **🗣 Notenbesprechung starten** klicken: Du siehst eine Person nach der anderen mit allen Noten.',
        'Mit **🎲 Zufällig starten** (oder dem Würfelknopf in der Besprechung) kommt die nächste Person **zufällig** dran; jede nur einmal. Die Zählung läuft weiter, so siehst du, wie viele noch kommen.',
        'Sind dir mehrere Fächer der Klasse zugeordnet, gehören **alle automatisch zur Besprechung** – du musst nichts auswählen. Oben schaltest du zwischen den **Fächern** um; die Personen aller Fächer erscheinen einmal in einer gemeinsamen Reihenfolge, und die Würfelrunde gilt für alle Fächer zusammen.',
      ] },
      { titel: 'Korrigieren und Notizen', absaetze: [
        'Die **Gesamtnote** kannst du hier korrigieren; sie wird als Korrekturwert mit Datum in die Datumstabelle eingetragen. Notizen zur Person bleiben als Verlauf erhalten.',
      ] },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['verrechnung-endnoten'],
  },
  {
    slug: 'spa', kategorie: 'noten', titel: 'SPA: Lernfelder und Komponenten',
    kurz: 'Fächer, die zu einem Lernfeld gehören (z. B. DV-Unterricht als Teil von LF4), Leistungspunkte und Tendenz.',
    schlagworte: ['spa', 'lernfeld', 'lf4', 'komponente', 'unterfach', 'dv-unterricht', 'fachschule', 'leistungspunkte', 'tendenz', 'zeugnis', 'gesamtpunkte', 'endpunkte'],
    abschnitte: [
      { titel: 'Lernfelder und Komponenten', absaetze: [
        'In SPA-Klassen sind die Fächer **Lernfelder** (LF1, LF2, …). Ein Lernfeld kann aus **Komponenten** bestehen (Unterfächern, z. B. „DV-Unterricht“ als Teil von LF4). Lehrkräfte werden den Komponenten zugeordnet und tragen **dort** Klausuren, Unterrichtsleistung und Noten ein; das Lernfeld setzt sich daraus zusammen.',
        'Klausuren und Unterrichtsleistung werden nach dem **SPA-Schlüssel** (Noten 1–6) bewertet. Die App leitet daraus **Leistungspunkte** (0–15) und die **Tendenznote** ab (in der Notenübersicht eigene Spalten). Direkt eingetragene Gesamtpunkte (0–15) haben Vorrang.',
      ], hinweis: 'Die Zeugnisübersicht für SPA-Klassen findest du auf der Klassenseite unter **📋 Zeugnisübersicht**.' },
      { titel: 'Endnotentabelle: Tastatur und Synchronisation', absaetze: [
        'In der **Direkten Endnoteneingabe** eines SPA-Fachs kommst du mit der Tastatur durch die Tabelle: **↑ ↓** und **Enter** springen zur Person darüber/darunter in derselben Spalte, **← →** zum Feld daneben (gesperrte Felder werden übersprungen).',
        'Auch SPA-Fächer lassen sich mit der Klassenleitung **synchronisieren**: über das Menü **☰ → 🔄 Synchronisieren** (auf der Fachseite und in der Endnotentabelle). Übertragen wird die Gesamtnote des Fachs wie in der Notenübersicht.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung', href: '/teacher/klassen' }], verwandt: ['notenschluessel', 'api', 'sync'],
  },

  // ---------------------------------------------------------------- Auswerten und Zusammenarbeit
  {
    slug: 'sync', kategorie: 'auswerten', titel: 'Synchronisation mit der Klassenleitung',
    kurz: 'Die Klassenleitung sieht nur den synchronisierten Notenstand: per Knopf oder automatisch.',
    schlagworte: ['sync', 'synchronisieren', 'synchronisation', 'klassenleitung', 'auto', 'automatisch', 'halbjahresübersicht', 'stand'],
    bilder: [{ datei: 'fach-uebersicht', text: 'Fachseite (Notenübersicht, Menü „Noteneingabe“, Synchronisation im Menü ☰)' }],
    abschnitte: [
      { titel: 'Warum Sync?', absaetze: [
        'Die Klassenleitung sieht **nie** die Live-Noten deiner Fächer, nur den Stand, den du **synchronisiert** hast. So behältst du die Kontrolle, bis du die Noten freigeben möchtest.',
      ] },
      { titel: 'So geht es', schritte: [
        'Im Menü **☰** oben in der Fachseite **🔄 Synchronisieren** wählen. Es öffnet sich ein Dialog, der die Synchronisation erklärt und anzeigt, wann zuletzt synchronisiert wurde.',
        '**Synchronisieren:** überträgt den aktuellen Notenstand des Fachs und Halbjahres an die Klassenleitung.',
        '**Künftig bei jeder Änderung automatisch synchronisieren** (Haken im Dialog): Danach löst jede Notenänderung in diesem Fach sofort einen Sync aus; beim Speichern wird einmal sofort synchronisiert.',
        '**Ausschalten:** denselben Eintrag **🔄 Synchronisieren** wählen, den Haken entfernen und speichern.',
      ], hinweis: 'Auch Eintragungen über die API lösen den Sync aus, wenn der automatische Sync eingeschaltet ist.' },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klassenleitung', 'api'],
  },
  // ---------------------------------------------------------------- Für die Klassenleitung
  {
    slug: 'klassenleitung', kategorie: 'leitung', titel: 'Klassenleitung: Überblick',
    kurz: 'Was die Klassenleitung kann, wie man Klassenleitung wird und wo man was findet.',
    schlagworte: ['klassenleitung', 'klassenlehrer', 'klassenlehrkraft', 'überblick', 'rechte', 'eintragen', 'co-klassenleitung', 'weitere klassenlehrkräfte', 'reiter', 'verwalten', 'bereich'],
    bilder: [{ datei: 'leitung-uebersicht', text: 'Klassenleitung: Auswahl der Klasse' }, { datei: 'klassenleitung', text: 'Bereich einer Klasse mit Reitern' }],
    abschnitte: [
      { titel: 'Klassenleitung werden', schritte: [
        'Auf der Klassenseite (**Klassen-Verwaltung → Klasse**) auf **Als Klassenleitung eintragen** klicken. Das geht, solange noch niemand eingetragen ist und du in der Klasse mindestens ein **eigenes Fach** hast.',
        'Weitere Personen trägst du im Reiter **Weitere Klassenlehrkräfte** als **Co-Klassenlehrkraft** ein. Sie haben dieselben Rechte wie du.',
      ], hinweis: 'Sobald eine Klassenleitung eingetragen ist, verwaltet sie die Klasse (Fächer, Personen, Löschen); die erstellende Lehrkraft behält ihren normalen Zugriff.' },
      { titel: 'Was die Klassenleitung kann', absaetze: [
        '**Überblick:** Die Noten aller Fächer im **synchronisierten** Stand (nie die Live-Noten der Fachlehrkräfte).',
        '**Verwalten:** Fächer anlegen und bearbeiten, Lehrkräfte zuordnen, Personen eintragen, versetzen, Abgang eintragen, Klasse umbenennen und Laufzeit ändern.',
        '**Konferenz:** Konferenznoten, Notizen, Noten sperren und entsperren. **Auswerten:** Endnoten, Fehlzeiten, Abschluss- und Abgangsübersicht, Zeugnisse, CSV-Export.',
      ] },
      { titel: 'Wo finde ich was?', absaetze: [
        'Über das Menü **Klassenleitung** wählst du die Klasse. Dort gibt es oben die **Halbjahre** und darunter die Reiter **Übersicht**, **Halbjahresübersicht**, **Endnoten (Direkteingabe)**, **Fehlzeiten**, **Abschluss-/Abgangsübersicht** und **Weitere Klassenlehrkräfte**. Fächer und Personen verwaltest du über den Knopf **🏫 Klassen-Verwaltung dieser Klasse** oben (springt direkt zur Klassen-Verwaltung genau dieser Klasse).',
      ] },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }, { text: 'Rundgang für die Klassenleitung', href: '/hilfe/rundgang-klassenleitung' }],
    verwandt: ['halbjahresuebersicht', 'notenkonferenz', 'klassen-verwalten'],
  },
  {
    slug: 'halbjahresuebersicht', kategorie: 'leitung', titel: 'Halbjahresübersicht und Synchronisation prüfen',
    kurz: 'Die synchronisierten Noten aller Fächer, Notenschnitt, Status, Notizen – und was „noch nie synchronisiert“ bedeutet.',
    schlagworte: ['halbjahresübersicht', 'sync', 'synchronisiert', 'noch nie synchronisiert', 'notenschnitt', 'durchschnitt', 'fehlzeiten', 'fehlstunden', 'csv', 'export', 'status', 'notizen', 'fächer ohne lehrkraft', 'löschen', 'zusammensetzung'],
    bilder: [{ datei: 'leitung-halbjahr', text: 'Halbjahresübersicht mit Sync-Stand je Fach' }],
    abschnitte: [
      { titel: 'Die Tabelle', absaetze: [
        'Im Reiter **Halbjahresübersicht** (Halbjahr oben wählen) steht je Fach eine Spalte mit der **Lehrkraft** und dem Zeitpunkt der **letzten Synchronisation**. Daneben siehst du den **Ø Notenschnitt** der Person, den **Status** (🔒 gesperrt, ggf. mit Entsperr-Anfrage), die **Notizen** und den Knopf **Konferenz → Öffnen**.',
        'Rechts neben dem Notenschnitt stehen die **Fehlzeiten des Halbjahres** je Person (in Stunden): **entschuldigt**, **unentschuldigt**, **betrieblich** und **Fehlzeiten gesamt**. Bei Klassen mit zwei Schulen ist es die Summe beider Schulen. Eingetragen werden sie im Reiter **Fehlzeiten**; so hast du alle Daten für die Übertragung in ein anderes System auf einen Blick.',
        'Mit **⬇ CSV-Export** oben lädst du die Übersicht des gewählten Halbjahres als Datei herunter (eine Zeile je Person: Noten je Fach, Ø Notenschnitt, Fehlzeiten, Status; Excel-tauglich mit Semikolon und Dezimalkomma). Sie enthält denselben synchronisierten Stand wie die Tabelle, nie die Live-Noten der Fachlehrkräfte.',
        'Eine Spalte mit **„noch nie synchronisiert“** heißt: Die Fachlehrkraft hat diesen Stand noch nicht freigegeben. Bitte sie, auf **Jetzt synchronisieren** zu klicken oder den Haken **automatisch synchronisieren** zu setzen.',
        'Ein 🎓 hinter einer Note kennzeichnet eine **Konferenznote** (Entscheidung der Notenkonferenz).',
      ] },
      { titel: 'Fächer ohne Lehrkraft', absaetze: [
        'Fächer, denen niemand zugeordnet ist (z. B. versehentlich angelegt), listet die Übersicht unten auf. Du kannst sie dort **löschen**, solange keine Lehrkraft zugeordnet ist; ihre Noten gehen dabei verloren. Endnoten für solche Fächer trägst du im Reiter **Endnoten** ein.',
      ] },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }], verwandt: ['sync', 'notenkonferenz', 'endnoten-klassenleitung'],
  },
  {
    slug: 'notenkonferenz', kategorie: 'leitung', titel: 'Notenkonferenz: Konferenzmodus, Konferenznoten, Sperren',
    kurz: 'Person für Person durchgehen, Konferenznoten festlegen, Notizen, Noten sperren und Entsperr-Anfragen beantworten.',
    schlagworte: ['konferenz', 'konferenzmodus', 'notenkonferenz', 'konferenznote', 'sperren', 'entsperren', 'entsperrung angefragt', 'sperre', 'notiz', 'entscheidung', 'überschreiben'],
    bilder: [{ datei: 'leitung-konferenz', text: 'Konferenzmodus: gesperrte Person mit Entsperr-Anfrage' }, { datei: 'leitung-konferenznote', text: 'Konferenznote und Notiz' }],
    abschnitte: [
      { titel: 'Konferenzmodus starten', schritte: [
        'In der **Halbjahresübersicht** auf **🎓 Konferenzmodus starten** klicken (oder bei einer Person auf **Öffnen**).',
        'Du siehst eine Person nach der anderen; mit **← Zurück** und **Weiter →** blätterst du durch die Klasse. Oben wählst du das Halbjahr.',
      ] },
      { titel: 'Konferenznote und Notiz', absaetze: [
        'In der Tabelle **Noten** steht je Fach der **Sync-Stand**. Trägst du in der Spalte der Konferenznote eine Zahl ein und klickst auf **💾**, überschreibt sie den Stand als **Entscheidung der Notenkonferenz**. Die Fachlehrkraft behält ihre eigene Note, und ein erneuter Sync löscht die Konferenznote nicht. Leer lassen = unverändert.',
        'Unter **Notizen** hältst du Entscheidungen der Konferenz fest (klassenweit sichtbar für die Klassenleitung).',
      ] },
      { titel: 'Noten sperren und entsperren', absaetze: [
        '**🔒 Noten sperren** verhindert für das Halbjahr jede weitere Änderung der Noten dieser Person durch die Fachlehrkräfte (Punkte und Noten lassen sich nicht mehr eintragen; die Person ist in den Notenübersichten mit 🔒 markiert).',
        'Fachlehrkräfte können eine **Entsperrung anfragen** (mit Begründung). Die Anfrage erscheint in der Konferenzansicht und als Zahl **Offene Entsperr-Anfragen** in der Übersicht. Mit **🔓 Entsperren** gibst du die Eingabe wieder frei.',
      ], hinweis: 'Gesperrt wird je Person und Halbjahr. So bleiben Zeugnisnoten nach der Konferenz stabil.' },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }], verwandt: ['halbjahresuebersicht', 'endnoten-klassenleitung', 'abschluss-zeugnisse'],
  },
  {
    slug: 'endnoten-klassenleitung', kategorie: 'leitung', titel: 'Endnoten direkt eintragen (Klassenleitung)',
    kurz: 'Endnoten vergangener Halbjahre und von Fächern ohne Lehrkraft im Raster eintragen oder aus Excel/CSV einlesen.',
    schlagworte: ['endnoten', 'import', 'einlesen', 'csv', 'excel', 'tabelle', 'einfügen', 'direkteingabe', 'raster', 'vergangene halbjahre', 'fach ohne lehrkraft', 'ntg', 'nicht teilgenommen', 'gesperrt', 'halbjahre'],
    bilder: [{ datei: 'leitung-endnoten', text: 'Reiter „Endnoten (Direkteingabe)“' }],
    abschnitte: [
      { titel: 'Wann und wie', absaetze: [
        'Im Reiter **Endnoten (Direkteingabe)** trägst du je Person und Fach eine **feste Endnote** ein. Sie ersetzt die berechnete Note (leer = berechnete Note, `ntg` = nicht teilgenommen).',
        'Das geht für **vergangene Halbjahre** und für **Fächer ohne Lehrkraft**. In laufenden Halbjahren tragen die Fachlehrkräfte ihre Endnote selbst ein (**Direkte Endnoteneingabe** auf der Fachseite).',
        'Gesperrte Personen (🔒) müssen zuerst im Konferenzmodus entsperrt werden. Fächer für ein Halbjahr legst du über **🏫 Klassen-Verwaltung dieser Klasse → Fächer** an (Haken bei den Halbjahren).',
      ] },
      { titel: 'Aus Excel oder CSV einlesen', schritte: [
        'Im Reiter **Endnoten (Direkteingabe)** das Halbjahr wählen und **📥 Endnoten aus Excel oder CSV einlesen** aufklappen.',
        'In Excel (oder LibreOffice, Google Tabellen) die Zellen **samt Kopfzeile** kopieren und in das Feld einfügen – oder eine **CSV-Datei** wählen (Excel: „Speichern unter → CSV“). Die erste Zeile enthält **Nachname**, **Vorname** (oder eine Spalte **Name** als „Nachname, Vorname“) und je Fach eine Spalte mit dem **Fachnamen**; darunter steht eine Zeile je Person. Erlaubt sind Noten (IHK 1–6, BG 0–15) und `ntg`.',
        'Mit **🔍 Vorschau** siehst du, was sich ändern würde: neue und geänderte Noten, unveränderte, unbekannte Personen oder Spalten und Werte mit Problem (z. B. gesperrt, nimmt nicht teil, ungültige Note). Es wird noch nichts gespeichert.',
        'Mit **✔ Übernehmen** werden die gültigen Einträge gespeichert. **Leere Zellen ändern nichts** und löschen keine Endnote; Zeilen mit Problem werden übersprungen. Es gelten dieselben Regeln wie bei der Direkteingabe im Raster.',
      ], hinweis: 'Namen werden unabhängig von Groß-/Kleinschreibung und Umlauten (ü = ue) zugeordnet. Gibt es zwei Personen mit gleichem Namen in der Klasse, wird die Zeile nicht übernommen.' },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }], verwandt: ['verrechnung-endnoten', 'notenkonferenz'],
  },
  {
    slug: 'fehlzeiten-notizen', kategorie: 'leitung', titel: 'Fehlzeiten und Notizen zu Personen',
    kurz: 'Fehlstunden je Person erfassen (auch an zwei Schulen) und Notizen zu einzelnen Schüler:innen führen.',
    schlagworte: ['fehlzeiten', 'fehlstunden', 'entschuldigt', 'unentschuldigt', 'betrieblich', 'zwei schulen', 'notizen', 'notiz', 'schüler notizen'],
    bilder: [{ datei: 'leitung-fehlzeiten', text: 'Fehlzeiten je Person' }],
    abschnitte: [
      { titel: 'Fehlzeiten erfassen', schritte: [
        'Im Reiter **Fehlzeiten** das Halbjahr oben wählen.',
        'Je Person die **Stunden** für **entschuldigt**, **unentschuldigt** und **betrieblich** eintragen (halbe Stunden sind möglich).',
        'Auf **💾 Fehlzeiten speichern** klicken.',
      ], hinweis: 'Werden die Personen an zwei Schulen unterrichtet, schaltest du oben **„an zwei Schulen unterrichtet“** ein: Dann gibt es je Fehlzeitenart zwei Spalten (Schule 1, Schule 2) und eine Summe.' },
      { titel: 'Notizen zu einer Person', absaetze: [
        'Der Knopf **📝 Notizen** hinter dem Namen öffnet ein Fenster mit allen Notizen der Person (mit Datum und Verfasser:in). Dort ergänzt du neue Notizen mit **+ Notiz hinzufügen**. Notizen aus der Notenbesprechung und der Konferenz erscheinen ebenfalls im Verlauf.',
      ] },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }], verwandt: ['notenkonferenz', 'abschluss-zeugnisse'],
  },
  {
    slug: 'abschluss-zeugnisse', kategorie: 'leitung', titel: 'Abschluss- und Abgangsübersicht, Zeugnisse, Export',
    kurz: 'Abschlussnoten über die Schullaufbahn, Abgangs- und Abschlusszeugnis, SPA-Zeugnisübersicht, CSV-Export.',
    schlagworte: ['abschluss', 'abgang', 'abgangszeugnis', 'abschlusszeugnis', 'zeugnis', 'fachabschlussnote', 'schnitt', 'spa zeugnisübersicht', 'export', 'csv', 'abgang eintragen', 'laufzeit', 'abschlussjahr'],
    bilder: [{ datei: 'leitung-abschluss', text: 'Abschluss-/Abgangsübersicht' }],
    abschnitte: [
      { titel: 'Abschluss-/Abgangsübersicht', absaetze: [
        'Der Reiter zeigt die **Fachabschlussnote** je Fach über die gesamte Laufzeit und den **Ø Abschluss**. Fächer, die noch laufen, zeigen **„läuft“**, weil sie noch keine Abschlussnote haben (ein Fach ist abgeschlossen, wenn sein letztes Halbjahr vorbei ist). Bei Fächern aus Unterfächern lässt sich die Zusammensetzung aufklappen.',
        'In der Spalte **Aktion** öffnet **🎓 Abgangs-/Abschlusszeugnis** das Zeugnis der Person mit den Noten aller Fächer.',
      ] },
      { titel: 'Abgang und Laufzeit', absaetze: [
        'Verlässt eine Person die Klasse während des Schuljahres, trägst du auf der Klassenseite über **☰ → Abgang** einen Abgang ein (die Noten bleiben erhalten; **Reaktivieren** macht es rückgängig). Die **Laufzeit** der Klasse (Einschulung, Abschlussjahr) stellst du auf der Klassenseite ein (**☰ → 📅 Einschulungsjahr festlegen**); danach richten sich Halbjahre und „abgeschlossen“.',
      ] },
      { titel: 'SPA und Export', absaetze: [
        'Für SPA-Klassen gibt es auf der Klassenseite die **📋 Zeugnisübersicht** mit den Zeugnisnoten nach dem SPA-Bewertungssystem. Den Notenstand der Klasse exportierst du über **📥 CSV-Export** auf der Klassenseite.',
      ] },
    ],
    links: [{ text: 'Zur Klassenleitung', href: '/klassenlehrer' }], verwandt: ['notenkonferenz', 'spa'],
  },
  {
    slug: 'klassen-verwalten', kategorie: 'leitung', titel: 'Klasse verwalten: Lehrkräfte, Rechte und Löschschutz',
    kurz: 'Fächer und Zuordnungen pflegen, weitere Klassenlehrkräfte, wer was darf, Löschschutz und Einladungen externer Lehrkräfte.',
    schlagworte: ['klasse verwalten', 'zuordnen', 'zuweisung', 'rechte', 'löschschutz', 'noten anderer lehrkräfte', 'externe lehrkräfte', 'einladung', 'einladungslink', 'co-klassenleitung', 'ohne klasse', 'versetzen', 'beitritt', 'offen für beitritt'],
    bilder: [{ datei: 'faecher-lehrkraefte', text: 'Fächer und Lehrkräftezuordnung' }, { datei: 'leitung-weitere', text: 'Weitere Klassenlehrkräfte' }],
    abschnitte: [
      { titel: 'Lehrkräfte zuordnen', absaetze: [
        'Auf der Klassenseite ordnest du bei **Fächer** Lehrkräfte den Fächern zu (auch nur für einzelne Halbjahre) und kannst über das **⚙ Zahnrad** Namen, Halbjahre, Unterfächer und Verrechnung eines Fachs ändern. Fächer ohne Lehrkraft siehst du in der Halbjahresübersicht.',
        '**Externe Lehrkräfte** ohne Schulkonto lädst du über **Einladungen** (Menü) per Link ein; danach ordnest du sie einem Fach zu.',
      ] },
      { titel: 'Wer darf was?', absaetze: [
        '**Fachlehrkraft:** trägt in ihrem Fach Noten ein. **Klassenleitung:** verwaltet Fächer, Personen und die Klasse, sieht die synchronisierten Noten. Wer nur der Klasse beigetreten ist, hat noch keine Verwaltungsrechte.',
        'Ist eine Klasse **offen für Beitritt**, können Kolleg:innen sich über „Vorhandene Klasse wählen“ anschließen.',
      ] },
      { titel: 'Löschschutz für Noten anderer', absaetze: [
        'Fächer und Personen lassen sich nur löschen, solange daran **keine Noten anderer Lehrkräfte** hängen; sonst bleibt es dem Admin vorbehalten. Personen, die die Klasse verlassen, bekommen einen **Abgang** (Noten bleiben). Wird eine Klasse endgültig gelöscht (durch den Admin), landen ihre Personen (nur Name) in der Sammelklasse **„Ohne Klasse“**; von dort holst du sie über **Aus „Ohne Klasse“ übernehmen** in eine andere Klasse.',
        '**Klasse löschen** blendet sie nur für dich aus (Papierkorb); endgültig gelöscht wird sie erst, wenn alle Lehrkräfte der Klasse sie gelöscht haben, nach 30 Tagen.',
      ] },
    ],
    links: [{ text: 'Klassen-Verwaltung', href: '/teacher/klassen' }], verwandt: ['faecher-lehrkraefte', 'papierkorb', 'klassenleitung'],
  },
  // ---------------------------------------------------------------- Weitere Funktionen
  {
    slug: 'suche', kategorie: 'start', titel: 'Suche „Was möchtest du tun?“ und Erste Schritte',
    kurz: 'Seiten, Aktionen und Hilfe mit einem Tastendruck finden – auch ausgeschaltete Funktionen; Checkliste für den Einstieg.',
    schlagworte: ['suche', 'suchen', 'finden', 'tastenkürzel', 'strg k', 'schnellzugriff', 'erste schritte', 'checkliste', 'einstieg', 'neu', 'funktion einschalten', 'ausgeschaltet'],
    abschnitte: [
      { titel: 'Suchen und direkt hinspringen', schritte: [
        'Oben auf **🔍 Suchen** klicken oder **Strg+K** (Mac: **⌘+K**) bzw. **/** drücken.',
        'Etwas eintippen, z. B. „Klausur“, „Zeugnis“, „Passwort“ oder „Klasse anlegen“. Es erscheinen **Seiten und Aktionen** und passende **Hilfe-Artikel**.',
        'Mit **↑ ↓** wählen und **Enter** drücken (oder anklicken). **Esc** schließt die Suche.',
      ], hinweis: 'Die Suche findet auch **ausgeschaltete Funktionen** (siehe „Meine Funktionen“). Sie sind mit „ausgeschaltet“ markiert; **Enter schaltet sie ein und öffnet sie gleich**.' },
      { titel: 'Erste Schritte auf der Startseite', absaetze: [
        'Wer noch am Anfang steht, sieht auf der Startseite eine **Checkliste**: Klasse anlegen → Fach anlegen → Schüler/innen eintragen → erste Klausur anlegen. Jeder Schritt ist ein Link; erledigte Schritte werden abgehakt. Sind alle erledigt, verschwindet die Checkliste von selbst; mit **Ausblenden** geht das früher.',
      ] },
    ],
    links: [{ text: 'Zur Startseite', href: '/start' }], verwandt: ['funktionen', 'noteneingabe-ueberblick'],
  },
  {
    slug: 'faecher-tipps', kategorie: 'start', titel: 'Tipps je Fach: Englisch, Deutsch und Sport',
    kurz: 'Welche Funktionen in welchem Fach wichtig sind: Hörverstehen und Teile (Englisch), Teile mit „bestimmt beste Note“ (Deutsch), Abschnitte und Zusatzleistungen (Sport).',
    schlagworte: ['fach', 'fächer', 'tipps', 'beispiel', 'einstieg', 'neu hier', 'englisch', 'fremdsprache', 'deutsch', 'sport', 'bewertungstabelle', 'verrechnungstabelle', 'klausur teile', 'bestimmt beste note', 'abschnitte', 'zwischennote', 'gewichtung', 'zusatzleistung', 'weitere unterrichtsleistung'],
    bilder: [{ datei: 'klausur-teile', text: 'Klausur mit Teilen (Englisch, Deutsch)' }, { datei: 'datumstabelle', text: 'Datumstabelle (Sport; Abschnitte teilen sie in Blöcke)' }],
    abschnitte: [
      { titel: 'Für alle Fächer', absaetze: [
        'Jedes Fach hat zwei Seiten: die **Schriftliche Leistung** (Klausuren) und die **Unterrichtsleistung** (mündlich: Datumstabelle plus Zusatzleistungen). Beides erreichst du in der Fachseite über **✏️ Noteneingabe ▾**. Wie beide Teile zur Gesamtnote beitragen, zeigt dir die **Notenübersicht** des Fachs.',
        'Welche Funktionen du für dein Fach brauchst, steht unten. Alles andere kannst du zunächst ignorieren; unter **Meine Funktionen** lässt sich die Oberfläche zusätzlich verschlanken.',
      ] },
      { titel: 'Englisch: Hörverstehen und Klausurteile', schritte: [
        'Öffne **✏️ Noteneingabe ▾ → Schriftliche Leistung**, lege die Klausur an und stelle unter **⚙ Klausur einstellen** die **Anzahl Teile** ein, z. B. Hörverstehen, Mediation und Textaufgabe.',
        'Je Teil wählst du **Name**, **Art** und **Gewichtung %**. Die Gesamtnote ist der gewichtete Mittelwert der Teilnoten.',
        'Beim Teil **Hörverstehen** wählst du die Art **Hörverstehen (Verrechnungstabelle)** und trägst in einer Aufgabe die **Verrechnungspunkte** ein (meist 15, auch 20 oder 25). Die Note folgt der **Bewertungstabelle** ohne Rundung: bei 15 Punkten gibt es die 2 erst ab 4,05 Punkten. Die Tabelle lässt sich unter der Teile-Tabelle aufklappen und ansehen.',
        'Bei **Mediation** und **Textaufgabe** wählst du die Art **Inhalt & Sprache**: Du trägst Inhalt und Sprache direkt als Note (BG: Notenpunkte) ein; das Verhältnis ist meist 50:50 und einstellbar.',
      ], hinweis: 'Ausführlich mit Beispiel: Artikel „Mehrteilige Klausuren“.' },
      { titel: 'Deutsch: Klausurteile, ein Teil gibt die beste Note vor', schritte: [
        'Teile die Klausur wie oben in **mehrere Bereiche** (z. B. Textanalyse, Schreibaufgabe, Sprachrichtigkeit): **Anzahl Teile** einstellen und je Teil Name, Aufgaben und **Gewichtung %** festlegen.',
        'In der letzten Spalte der Teile-Tabelle, **Bestimmt beste Note**, wählst du den Teil, der die **beste erreichbare Gesamtnote** vorgibt. Die anderen Teile können die Gesamtnote dann nur noch verschlechtern, nicht über diesen Teil hinaus verbessern.',
        'Bestimmt kein Teil die beste Note, steht die Auswahl auf **„Kein Teil“**; dann zählt allein der gewichtete Mittelwert.',
      ], hinweis: 'Beispiel: Bestimmt die Schreibaufgabe die beste Note und erreicht eine Person dort eine 4, kann die Gesamtnote auch mit glänzenden anderen Teilen nicht besser als 4 werden.' },
      { titel: 'Sport: Abschnitte, Zwischennoten und weitere Unterrichtsleistungen', schritte: [
        'Öffne **✏️ Noteneingabe ▾ → Unterrichtsleistung** und lege in der **Datumstabelle** mit **+ Datum hinzufügen** deine Termine an; je Person trägst du eine Note ein, **n.a.** und **e** (entschuldigt) zählen nicht, **ne** (nicht entschuldigt) zählt als schlechteste Note.',
        'Unter **Abschnitte (optional)** teilst du die Tabelle in Blöcke, z. B. nach Sportarten oder Themen: Beginn-Datum und Titel wählen, **+ Abschnitt beginnen**. Jeder Abschnitt hat eine **Notiz für den ganzen Abschnitt**, eine **Zwischennote** je Person (in der Tabelle sichtbar) und eine **Gewichtung**.',
        'Der Durchschnitt der Datumstabelle ist das nach den Gewichten der Abschnitte gewichtete Mittel der Zwischennoten (z. B. 1 und 2 oder 30 und 70).',
        'Weitere Leistungen, die nicht in die Datumstabelle gehören (z. B. Sportpraxis-Prüfung, Theorietest, Referat), legst du daneben mit **＋ Neu hinzufügen** als **Zusatzleistung** an. Ihre **Gewichtung** ist der Anteil an der Unterrichtsleistung; der Rest bis 100 % entfällt auf die Datumstabelle.',
      ], hinweis: 'Beispiel: Zusatzleistung „Sportpraxis“ mit 40 % – dann zählt die Datumstabelle (mit ihren Abschnitten) zu 60 % der Unterrichtsleistung.' },
    ],
    links: [{ text: 'Zur Noteneingabe', href: '/teacher' }], verwandt: ['klausur-teile', 'klausuren', 'unterrichtsleistung', 'notenschluessel'],
  },
  {
    slug: 'funktionen', kategorie: 'mehr', titel: 'Meine Funktionen: nur sehen, was du brauchst',
    kurz: 'Startprofil wählen und Funktionen wie Sitzpläne oder Statistik ein- und ausschalten.',
    schlagworte: ['funktionen', 'profil', 'einfach', 'ausblenden', 'einblenden', 'sitzplan', 'sitzpläne', 'statistik', 'favoriten', 'api', 'klassenleitung', 'synchronisation', 'übersichtlich', 'menü', 'einschalten', 'ausschalten'],
    abschnitte: [
      { titel: 'Startprofil', absaetze: [
        'Beim ersten Anmelden fragt die Startseite, wie du die App nutzen möchtest: **Nur Klassen und Noten** (Klassen anlegen, Schüler/innen eintragen, Noten eingeben – sonst nichts), **Klassenleitung** (zusätzlich Synchronisation, Statistik und die Klassenleitungs-Seiten) oder **Alles anzeigen**. Bis du gewählt hast, siehst du alles.',
      ] },
      { titel: 'Einzelne Funktionen ein- und ausschalten', schritte: [
        'Im Menü **☰ → ⚙ Meine Funktionen** öffnen.',
        'Bei **Einzelne Funktionen** die Haken setzen oder entfernen und **Speichern**.',
        'Eine ausgeschaltete Funktion lässt sich auch über die **Suche** (🔍) finden und mit Enter gleich einschalten.',
        'Ausgeschaltete Funktionen sind nur **ausgeblendet** (Menüpunkte, Reiter, Kacheln); nichts wird gelöscht oder gesperrt. Mit dem Haken erscheinen sie sofort wieder.',
      ], hinweis: 'Die **Klassenleitung** erscheint von selbst, sobald du als Klassenleitung eingetragen bist, und die **Synchronisation** an Fächern von Klassen mit Klassenleitung – auch bei „Nur Klassen und Noten“.' },
    ],
    links: [{ text: 'Meine Funktionen öffnen', href: '/konto/funktionen' }], verwandt: ['noteneingabe-ueberblick', 'api'],
  },
  {
    slug: 'feedback', kategorie: 'mehr', titel: 'Feedback geben: Lob, Wünsche und Probleme',
    kurz: 'Der Administration mitteilen, was gut funktioniert, was fehlt oder was nicht stimmt – anonym oder mit Namen.',
    schlagworte: ['feedback', 'rückmeldung', 'wunsch', 'wünsche', 'lob', 'problem', 'fehler', 'verbesserung', 'vorschlag', 'melden', 'anonym', 'anforderung', 'anforderung nicht erfüllt', 'fehlt', 'funktion fehlt', 'geht nicht', 'nicht möglich', 'kann nicht', 'vermisse', 'wunschfunktion'],
    abschnitte: [
      { titel: 'Feedback senden', schritte: [
        'Unten auf jeder Seite (**Feedback**) oder im Menü **☰ → 💬 Feedback** öffnen.',
        'Wählen, worum es geht: **👍 Das gefällt mir**, **💡 Ich wünsche mir …** oder **🐞 Etwas stimmt nicht**.',
        'Text schreiben (mindestens 5, höchstens 2000 Zeichen), optional die betroffene **Funktion** wählen und **Feedback senden**.',
      ], hinweis: 'Dein Feedback ist **anonym**: Es wird kein Konto gespeichert, solange du nicht **Meinen Namen mitsenden** ankreuzt. Bitte schreibe keine Namen oder Noten von Schüler/innen hinein.' },
      { titel: 'Die Notenapp erfüllt meine Anforderung nicht', absaetze: [
        'Fehlt dir eine Funktion, lässt sich eine Bewertungsregel deines Fachs nicht abbilden oder findest du in der Hilfe keine Antwort? Dann sag es uns: Wähle **💡 Ich wünsche mir …** und beschreibe kurz, **was du erreichen möchtest** (z. B. „Ich muss in Sport drei Teilnoten unterschiedlich gewichten“) und **wie du es heute löst**. So lässt sich prüfen, ob es schon geht oder was ergänzt werden kann.',
        'Du erreichst das Formular aus jedem Hilfe-Artikel, aus der Hilfe-Suche („Nichts gefunden“) und aus der Suche **Strg+K** mit dem Hinweis **Anforderung nicht erfüllt? Wunsch senden**.',
      ] },
    ],
    links: [{ text: 'Feedback geben', href: '/feedback?art=wunsch' }], verwandt: ['funktionen'],
  },
  {
    slug: 'api', kategorie: 'mehr', titel: 'API-Zugang für KI-Agenten',
    kurz: 'Persönliche API-Schlüssel, damit ein KI-Agent Noten auslesen, auswerten und eintragen kann.',
    schlagworte: ['api', 'schlüssel', 'token', 'ki', 'agent', 'claude', 'automatisierung', 'openapi', 'dokumentation', 'dry run', 'probelauf', 'schreiben', 'lesen'],
    bilder: [{ datei: 'api-zugang', text: 'API-Zugang: Schlüssel anlegen' }, { datei: 'api-docs', text: 'API-Dokumentation' }],
    abschnitte: [
      { titel: 'Schlüssel anlegen', schritte: [
        'Im Menü **🤖 API-Zugang** einen **Namen** (wofür?), die **Berechtigung** („nur lesen“ oder „lesen und Noten eintragen“) und die **Gültigkeit** wählen.',
        '**Schlüssel erzeugen** und den angezeigten Schlüssel (`nk_…`) **sofort kopieren**: Er wird nur dieses eine Mal gezeigt.',
        'Den Schlüssel dem Programm geben, das ihn als `Authorization: Bearer nk_…` mitsendet. Widerrufen wirkt sofort.',
        'Vor dem Ablauf (oder danach) verlängerst du einen Schlüssel mit **↻ Verlängern**: Er gilt dann wieder für die eingestellte Dauer ab heute. Das geht **nur hier in der App**, nicht über die API – ein Programm kann sich seinen Schlüssel also nicht selbst verlängern, ohne Besuch in der App läuft er irgendwann ab.',
      ], hinweis: 'Ein Schlüssel hat genau deine Rechte. API-Schlüssel gibt es nur für Schulkonten (LDAP), jeweils höchstens ein Jahr gültig. Gelöscht werden über die API nur Klassen, und nur über den Papierkorb (in den Papierkorb legen, wiederherstellen, bei Nichtnutzung durch andere sofort endgültig löschen); Eintragungen lassen sich mit `?dry_run=true` vorab prüfen.' },
      { titel: 'Verwaltung durch den Admin', absaetze: [
        'Unter **API-Zugänge** sieht der Admin alle Schlüssel mit Lehrkraft, Ablauf und letzter Nutzung. Er kann einzelne Schlüssel **deaktivieren** (und wieder aktivieren) oder **löschen** und die API insgesamt **abschalten** (Vorgabe: eingeschaltet). Ein deaktivierter Schlüssel steht in deiner Liste als „vom Admin deaktiviert“.',
      ] },
      { titel: 'Dokumentation', absaetze: [
        'Die vollständige Beschreibung mit Beispielen und einem Vorschlag für den System-Prompt eines Agenten steht unter **/api/v1/docs**, maschinenlesbar als **OpenAPI** unter `/api/v1/openapi.json`. Die API kann u. a. Kurse und Klassen umbenennen, Klassen (samt Laufzeit, Schüler:innen und Fächern) und Kurse anlegen, die Laufzeit einer Klasse ändern, den Papierkorb auslesen, Teilnehmer aufnehmen, Klausuren und Noten eintragen und mit der Klassenleitung synchronisieren.',
      ] },
    ],
    links: [{ text: 'API-Zugang öffnen', href: '/konto/api' }, { text: 'API-Dokumentation', href: '/api/v1/docs' }], verwandt: ['sync', 'kurse'],
  },
];

/** Geführter Rundgang: Schritt für Schritt durch die wichtigsten Funktionen. `artikel` verweist auf die Hilfe, `href` auf die Seite zum Ausprobieren. */
export const RUNDGANG = [
  { titel: 'Willkommen', bild: 'start', text: 'Dieser Rundgang führt dich in etwa 10 Minuten durch die wichtigsten Funktionen. Zu jedem Schritt gibt es einen Knopf, der die passende Seite öffnet. Auf der **Startseite** findest du die vier Bereiche: Noteneingabe, Klassen-Verwaltung, Sitzpläne und Klassenleitung. Das Menü **☰** bringt dich überall hin.', artikel: 'anmelden', href: '/start', linkText: 'Startseite öffnen' },
  { titel: 'Klasse anlegen', bild: 'klasse-anlegen', text: 'In der **Klassen-Verwaltung** legst du mit **+ Neue Klasse anlegen** eine Klasse an: Schuljahr (das aktuelle ist vorausgewählt), Name, Notenschlüssel und Einschulungsjahr. Gibt es die Klasse schon, trittst du ihr einfach bei.', artikel: 'klasse-anlegen', href: '/teacher/klassen', linkText: 'Klassen-Verwaltung öffnen' },
  { titel: 'Schüler:innen eintragen', bild: 'schueler-csv', text: 'Auf der Klassenseite trägst du Personen **einzeln**, als **Liste** oder per **CSV-Datei** ein. Kopfzeile und Trennzeichen erkennt die App selbst.', artikel: 'schueler-eintragen', href: '/teacher/klassen', linkText: 'Zu den Klassen' },
  { titel: 'Fächer und Lehrkräfte', bild: 'faecher-lehrkraefte', text: 'Lege die **Fächer** der Klasse an und ordne **Lehrkräfte** zu. Du kannst dich auch selbst für ein freies Fach eintragen oder dich als **Klassenleitung** eintragen.', artikel: 'faecher-lehrkraefte', href: '/teacher/klassen', linkText: 'Zu den Klassen' },
  { titel: 'Noteneingabe', bild: 'noteneingabe', text: 'In der **Noteneingabe** siehst du deine Fächer. Die **Schuljahr-Auswahl** zeigt das aktuelle Schuljahr mit „(aktuell)“, künftige Schuljahre sind ausgeblendet. Ein Klick auf ein Fach öffnet die Notenübersicht.', artikel: 'noteneingabe-ueberblick', href: '/teacher', linkText: 'Noteneingabe öffnen' },
  { titel: 'Notenübersicht', bild: 'fach-uebersicht', text: 'Oben wechselst du das **Halbjahr**. Die Tabelle zeigt Unterrichtsleistung, schriftliche Note und **Gesamtnote**. Mit dem Haken **ganze Note** rundest du die Anzeige einer Spalte. Die Synchronisation mit der Klassenleitung findest du im Menü **☰** oben.', artikel: 'noteneingabe-ueberblick', href: '/teacher', linkText: 'Ein Fach öffnen' },
  { titel: 'Klausuren', bild: 'klausur-eintragen', text: 'Unter **✏️ Noteneingabe ▾ → Schriftliche Leistung** legst du Klausuren an: Aufgaben, **Max. Punkte** je Aufgabe und die erreichten Punkte je Person. Die Note erscheint sofort nach dem Notenschlüssel; alles wird automatisch gespeichert.', artikel: 'klausuren', href: '/teacher', linkText: 'Zur Noteneingabe' },
  { titel: 'Mehrteilige Klausuren', bild: 'klausur-teile', text: 'Klausuren können aus **Teilen** bestehen: **Hörverstehen** (Verrechnungspunkte, Tabelle ohne Rundung) und **Inhalt & Sprache** (zwei direkt eingetragene Noten, meist 50:50). Die Teilnoten gehen gewichtet in die Gesamtnote ein.', artikel: 'klausur-teile', href: '/teacher', linkText: 'Zur Noteneingabe' },
  { titel: 'Unterrichtsleistung', bild: 'datumstabelle', text: 'In der **Datumstabelle** trägst du je Unterrichtstermin eine Note ein (**n.a.** = nicht anwesend, **e** = entschuldigt, **ne** = nicht entschuldigt) und kannst den Unterrichtsinhalt notieren; optional teilst du sie in **Abschnitte** mit Zwischennote. Zusatzleistungen wie Referate legst du daneben an.', artikel: 'unterrichtsleistung', href: '/teacher', linkText: 'Zur Noteneingabe' },
  { titel: 'Tipps für dein Fach', bild: 'klausur-teile', text: '**Englisch:** Klausur in Teile aufteilen, Hörverstehen mit Bewertungstabelle (Verrechnungspunkte). **Deutsch:** Klausurteile, von denen einer die **beste Note vorgibt**. **Sport:** Datumstabelle in **Abschnitte** mit Zwischennoten und Gewichtung teilen und **weitere Unterrichtsleistungen** mit Gewichtung ergänzen. Der Artikel zeigt je Fach, wo du was findest.', artikel: 'faecher-tipps', href: '/hilfe/faecher-tipps', linkText: 'Tipps je Fach lesen' },
  { titel: 'Notenschlüssel', bild: 'notenschluessel', text: 'Unter **Notenschlüssel** siehst du, wie Prozent in Noten umgerechnet werden (IHK, BG, SPA). Ändert die Administration einen Schlüssel, bekommst du einen Hinweis.', artikel: 'notenschluessel', href: '/notenschluessel', linkText: 'Notenschlüssel ansehen' },
  { titel: 'Notenbesprechung', bild: 'besprechung', text: 'Mit **🗣 Notenbesprechung starten** gehst du Person für Person durch; der **Würfel** wählt zufällig die nächste Person, jede nur einmal. Die Gesamtnote lässt sich korrigieren.', artikel: 'notenbesprechung', href: '/teacher', linkText: 'Zur Noteneingabe' },
  { titel: 'Sync mit der Klassenleitung', bild: 'klassenleitung', text: 'Die Klassenleitung sieht nur den **synchronisierten** Stand. Mit **Jetzt synchronisieren** oder dem Haken **automatisch synchronisieren** gibst du deine Noten frei.', artikel: 'sync', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Kurse', bild: 'kurs-teilnehmer', text: 'Für Kurse über mehrere Klassen legst du unter **+ Neuen Kurs anlegen** einen Kurs an (Standard-Schlüssel BG) und füllst die **Teilnehmerliste** per Suche, manuell oder per **CSV** (`Nachname;Vorname;Klasse`).', artikel: 'kurse', href: '/teacher/klassen', linkText: 'Klassen-Verwaltung' },
  { titel: 'Papierkorb', bild: 'papierkorb', text: '**Klasse löschen** blendet sie nur für dich aus. Im **Papierkorb** holst du sie zurück. Endgültig gelöscht wird erst, wenn alle Lehrkräfte gelöscht haben und 30 Tage vergangen sind.', artikel: 'papierkorb', href: '/teacher/papierkorb', linkText: 'Papierkorb öffnen' },
  { titel: 'API für KI-Agenten', bild: 'api-zugang', text: 'Unter **🤖 API-Zugang** erzeugst du persönliche Schlüssel, mit denen ein KI-Agent Noten auslesen, auswerten und eintragen kann – mit deinen Rechten und nur, wenn du es erlaubst.', artikel: 'api', href: '/konto/api', linkText: 'API-Zugang öffnen' },
  { titel: 'Geschafft – und Hilfe', bild: 'hilfe', text: 'Das waren die wichtigsten Funktionen. In der **Hilfe** findest du zu jedem Thema einen Artikel mit Bildern; die **Suche** hilft bei konkreten Fragen. Viel Erfolg!', artikel: null, href: '/hilfe', linkText: 'Zur Hilfe' },
];

/** Geführter Rundgang für die Klassenleitung. */
export const RUNDGANG_KLASSENLEITUNG = [
  { titel: 'Klassenleitung werden', bild: 'klassenleitung', text: 'Auf der Klassenseite trägst du dich mit **Als Klassenleitung eintragen** ein (solange niemand eingetragen ist und du ein eigenes Fach in der Klasse hast). Weitere Personen trägst du als **Co-Klassenlehrkraft** ein. Im Menü **Klassenleitung** wählst du die Klasse; oben stehen die **Halbjahre**, darunter die Reiter.', artikel: 'klassenleitung', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Halbjahresübersicht', bild: 'leitung-halbjahr', text: 'Die **Halbjahresübersicht** zeigt den zuletzt **synchronisierten** Stand je Fach, den Notenschnitt, den Status und Notizen. **„Noch nie synchronisiert“** heißt: Die Fachlehrkraft muss ihr Fach freigeben (Knopf oder automatischer Sync).', artikel: 'halbjahresuebersicht', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Notenkonferenz', bild: 'leitung-konferenznote', text: 'Der **Konferenzmodus** führt dich Person für Person durch die Klasse. Eine **Konferenznote** überschreibt den Sync-Stand als Entscheidung der Konferenz, **Notizen** halten Beschlüsse fest.', artikel: 'notenkonferenz', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Sperren und Entsperren', bild: 'leitung-konferenz', text: 'Mit **🔒 Noten sperren** friert die Konferenz die Noten einer Person für das Halbjahr ein. Fachlehrkräfte können eine **Entsperrung anfragen**; die Anfragen siehst du in der Übersicht und beim Eintrag der Person. **🔓 Entsperren** gibt wieder frei.', artikel: 'notenkonferenz', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Endnoten direkt eintragen', bild: 'leitung-endnoten', text: 'Im Reiter **Endnoten (Direkteingabe)** trägst du Endnoten für **vergangene Halbjahre** und **Fächer ohne Lehrkraft** ein. In laufenden Halbjahren machen das die Fachlehrkräfte selbst.', artikel: 'endnoten-klassenleitung', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Fehlzeiten und Notizen', bild: 'leitung-fehlzeiten', text: 'Im Reiter **Fehlzeiten** erfasst du Stunden je Person (entschuldigt, unentschuldigt, betrieblich; auch für zwei Schulen). **📝 Notizen** hinter dem Namen führen den Verlauf zu einer Person.', artikel: 'fehlzeiten-notizen', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Abschluss, Abgang und Zeugnisse', bild: 'leitung-abschluss', text: 'Die **Abschluss-/Abgangsübersicht** zeigt die Fachabschlussnoten über die Laufzeit; von dort öffnest du das **Abgangs-/Abschlusszeugnis**. Der **CSV-Export** und (bei SPA) die **Zeugnisübersicht** liegen auf der Klassenseite.', artikel: 'abschluss-zeugnisse', href: '/klassenlehrer', linkText: 'Klassenleitung öffnen' },
  { titel: 'Klasse und Lehrkräfte verwalten', bild: 'faecher-lehrkraefte', text: 'Auf der Klassenseite ordnest du **Lehrkräfte** den Fächern zu, bearbeitest Fächer (**⚙**) und trägst Personen ein. **Weitere Klassenlehrkräfte** und **Einladungen** externer Lehrkräfte findest du im Bereich Klassenleitung bzw. im Menü. Fächer und Personen mit Noten anderer Lehrkräfte sind vor dem Löschen geschützt.', artikel: 'klassen-verwalten', href: '/teacher/klassen', linkText: 'Klassen-Verwaltung öffnen' },
  { titel: 'Geschafft', bild: 'hilfe', text: 'Das war der Überblick für die Klassenleitung. Zu jedem Thema gibt es in der **Hilfe** einen ausführlichen Artikel; die **Suche** hilft bei konkreten Fragen.', artikel: null, href: '/hilfe', linkText: 'Zur Hilfe' },
];

/** Alle Rundgänge: `basis` ist der Pfad der Schritt-Seiten (…/1, …/2). */
export const RUNDGAENGE = {
  lehrkraft: { id: 'lehrkraft', titel: 'Geführter Rundgang', basis: '/hilfe/rundgang', schritte: RUNDGANG, merke: 'rundgang' },
  klassenleitung: { id: 'klassenleitung', titel: 'Rundgang für die Klassenleitung', basis: '/hilfe/rundgang-klassenleitung', schritte: RUNDGANG_KLASSENLEITUNG, merke: 'rundgang-klassenleitung' },
};

// ---------------------------------------------------------------- Formatierung

const MASKE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const maskiere = (s) => String(s).replace(/[&<>"']/g, (c) => MASKE[c]);

/** Maskiert Text und setzt **fett** sowie `code`. Nur für Inhalte aus diesem Modul gedacht. */
export function formatiere(text) {
  return maskiere(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>');
}

export const artikelNachSlug = (slug) => ARTIKEL.find((a) => a.slug === slug) || null;

// ---------------------------------------------------------------- Suche

/** Vergleichsform: klein, Umlaute und „ae/oe/ue“ vereinheitlicht („Hörverstehen“ = „Hoerverstehen“), ß = ss, ohne Markup. */
export function normalisiere(s) {
  return String(s)
    .toLowerCase()
    .replace(/\*\*|`/g, '')
    .replace(/ß/g, 'ss')
    .replace(/ä|ae/g, 'a')
    .replace(/ö|oe/g, 'o')
    .replace(/ü|ue/g, 'u')
    .replace(/[^a-z0-9: .-]+/g, ' ');
}

const alsText = (a) => a.abschnitte.flatMap((ab) => [ab.titel, ...(ab.absaetze || []), ...(ab.schritte || []), ab.hinweis]).filter(Boolean).join(' ');

const INDEX = ARTIKEL.map((a) => ({
  artikel: a,
  titel: normalisiere(a.titel),
  schlag: normalisiere(a.schlagworte.join(' ')),
  kurz: normalisiere(a.kurz),
  text: normalisiere(alsText(a)),
  rohText: alsText(a).replace(/\*\*|`/g, ''),
}));

function zaehle(haystack, token) {
  let n = 0;
  for (let i = haystack.indexOf(token); i !== -1 && n < 5; i = haystack.indexOf(token, i + token.length)) n += 1;
  return n;
}

/** Ausschnitt: der erste Satz des Rohtexts, in dem das Suchwort vorkommt (sonst der Anfang), höchstens ca. 200 Zeichen. */
function ausschnitt(roh, token) {
  const saetze = roh.split(/(?<=[.!?:])\s+/);
  const satz = saetze.find((s) => normalisiere(s).includes(token)) || saetze[0] || '';
  return satz.length > 200 ? `${satz.slice(0, 200).trim()}…` : satz;
}

/**
 * Sucht in der Hilfe. Alle Wörter der Anfrage müssen vorkommen (Titel, Schlagworte, Kurztext oder Text); Titel und Schlagworte zählen
 * stärker. @returns {Array<{slug: string, titel: string, kategorie: string, kurz: string, snippet: string, punkte: number}>}
 */
export function sucheHilfe(anfrage, max = 8) {
  const tokens = normalisiere(anfrage).split(/\s+/).filter((t) => t.length >= 2);
  if (!tokens.length) return [];
  const treffer = [];
  for (const e of INDEX) {
    let punkte = 0;
    let alle = true;
    for (const t of tokens) {
      const imTitel = e.titel.includes(t);
      const inSchlag = e.schlag.includes(t);
      const inKurz = e.kurz.includes(t);
      const inText = zaehle(e.text, t);
      if (!imTitel && !inSchlag && !inKurz && !inText) { alle = false; break; }
      punkte += (imTitel ? (e.titel.startsWith(t) ? 14 : 10) : 0) + (inSchlag ? 6 : 0) + (inKurz ? 4 : 0) + inText;
    }
    if (!alle) continue;
    treffer.push({
      slug: e.artikel.slug, titel: e.artikel.titel, kategorie: e.artikel.kategorie, kurz: e.artikel.kurz, punkte,
      snippet: ausschnitt(e.rohText, tokens.find((t) => e.text.includes(t)) || tokens[0]),
    });
  }
  return treffer.sort((a, b) => b.punkte - a.punkte || a.titel.localeCompare(b.titel, 'de')).slice(0, max);
}
