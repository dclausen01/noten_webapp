/**
 * Sync-Mechanismus: gibt der Klassenleitung Einblick in die Noten anderer
 * Lehrkräfte, ohne dass diese permanent live mitschauen kann. Eine Lehrkraft
 * synchronisiert ihr Fach entweder per Knopfdruck (jederzeit) oder — wenn
 * sie den Haken "automatisch synchronisieren" gesetzt hat — bei jeder
 * Notenänderung automatisch. Der zuletzt synchronisierte Stand landet in
 * fach_sync_stand/fach_sync_meta; die Klassenleitung sieht NUR diesen Stand
 * (siehe /teacher/klassen/:id/uebersicht), nie die Live-Notentafel fremder
 * Fächer.
 */

import { getDb } from './db.js';
import { FEHLZEIT_TYPEN } from './grade-calc.js';
import { berechneGesamtnoten, ladeFaecherFuerKlassenleitung } from './noten-service.js';
import { ladeSperrenFuerKlasse } from './noten-sperre.js';
import { fachGiltInHalbjahr, verrechnungsProzent, halbjahrNr, halbjahrText, klassenLaufzeit } from './klassen-jahre.js';
import { fachHatLehrkraftImHalbjahr, lehrkraefteDesFachs } from './unterfaecher.js';
import { zusammensetzungImHalbjahr, teiltabelleImHalbjahr } from './fach-zusammensetzung.js';

/** Schreibt den aktuellen Notenstand eines Fachs/Halbjahrs in den Sync-Stand. */
export function syncFach(fachId, halbjahr, userId) {
  const db = getDb();
  const noten = berechneGesamtnoten(fachId, halbjahr);
  const tx = db.transaction(() => {
    const upsert = db.prepare(`
      INSERT INTO fach_sync_stand (fach_id, halbjahr, schueler_id, note, synced_at, synced_by_id)
      VALUES (?, ?, ?, ?, datetime('now'), ?)
      ON CONFLICT(fach_id, halbjahr, schueler_id) DO UPDATE SET
        note = excluded.note, synced_at = excluded.synced_at, synced_by_id = excluded.synced_by_id
    `);
    for (const [schuelerId, note] of noten) {
      upsert.run(fachId, halbjahr, schuelerId, note, userId);
    }
    db.prepare(`
      INSERT INTO fach_sync_meta (fach_id, halbjahr, synced_at, synced_by_id)
      VALUES (?, ?, datetime('now'), ?)
      ON CONFLICT(fach_id, halbjahr) DO UPDATE SET
        synced_at = excluded.synced_at, synced_by_id = excluded.synced_by_id
    `).run(fachId, halbjahr, userId);
  });
  tx();
  // Ein Unterfach fließt in die Fachnote seines Elternfachs ein: dessen Stand mit aktualisieren.
  const elternId = db.prepare('SELECT parent_fach_id FROM faecher WHERE id = ?').get(fachId)?.parent_fach_id;
  if (elternId) syncFach(elternId, halbjahr, userId);
  // Fließt diese Halbjahresnote per Verrechnung ins nächste Halbjahr ein und
  // wurde dieses schon einmal synchronisiert, wird dessen Stand mit aktualisiert.
  const fach = db.prepare('SELECT * FROM faecher WHERE id = ?').get(fachId);
  const nr = halbjahrNr(halbjahr);
  if (fach && nr) {
    const naechstes = halbjahrText(nr + 1);
    const schonSynchronisiert = db.prepare('SELECT 1 AS x FROM fach_sync_meta WHERE fach_id = ? AND halbjahr = ?').get(fachId, naechstes);
    if (schonSynchronisiert && verrechnungsProzent(fach.klasse_id, naechstes, fach) > 0) syncFach(fachId, naechstes, userId);
  }
}

/**
 * Überträgt den aktuellen Stand EINER Person (Fach + Halbjahr) in den Sync-Stand, ohne die übrigen Personen
 * des Fachs zu berühren -- für die direkte Noteneingabe: sie erscheint sofort in der Halbjahresübersicht
 * der Klassenleitung (einschließlich Elternfach eines Unterfachs und bereits synchronisierter Folge-Halbjahre
 * mit Verrechnung), ohne dass jemand erst „synchronisieren" drücken muss. Eine Konferenznote bleibt erhalten.
 */
export function syncPerson(fachId, halbjahr, schuelerId, userId) {
  const db = getDb();
  const note = berechneGesamtnoten(fachId, halbjahr).get(schuelerId) ?? null;
  db.transaction(() => {
    db.prepare(`
      INSERT INTO fach_sync_stand (fach_id, halbjahr, schueler_id, note, synced_at, synced_by_id)
      VALUES (?, ?, ?, ?, datetime('now'), ?)
      ON CONFLICT(fach_id, halbjahr, schueler_id) DO UPDATE SET
        note = excluded.note, synced_at = excluded.synced_at, synced_by_id = excluded.synced_by_id
    `).run(fachId, halbjahr, schuelerId, note, userId);
    db.prepare(`
      INSERT INTO fach_sync_meta (fach_id, halbjahr, synced_at, synced_by_id)
      VALUES (?, ?, datetime('now'), ?)
      ON CONFLICT(fach_id, halbjahr) DO UPDATE SET synced_at = excluded.synced_at, synced_by_id = excluded.synced_by_id
    `).run(fachId, halbjahr, userId);
  })();
  const fach = db.prepare('SELECT * FROM faecher WHERE id = ?').get(fachId);
  if (fach?.parent_fach_id) syncPerson(fach.parent_fach_id, halbjahr, schuelerId, userId);
  const nr = halbjahrNr(halbjahr);
  if (fach && nr) {
    const naechstes = halbjahrText(nr + 1);
    const schonSynchronisiert = db.prepare('SELECT 1 AS x FROM fach_sync_meta WHERE fach_id = ? AND halbjahr = ?').get(fachId, naechstes);
    if (schonSynchronisiert && verrechnungsProzent(fach.klasse_id, naechstes, fach) > 0) syncPerson(fachId, naechstes, schuelerId, userId);
  }
}

/** Nach einer Notenänderung aufrufen: synchronisiert nur, wenn der Haken für diese Lehrkraft/dieses Fach gesetzt ist. */
export function syncFallsAutoAktiv(fachId, halbjahr, userId) {
  const row = getDb().prepare('SELECT auto_sync FROM fach_zuweisungen WHERE fach_id = ? AND user_id = ?')
    .get(fachId, userId);
  if (row?.auto_sync) syncFach(fachId, halbjahr, userId);
}

/** Sync-Metadaten (zuletzt synchronisiert am/von) für ein Fach+Halbjahr, oder null. */
export function holeSyncMeta(fachId, halbjahr) {
  return getDb().prepare(`
    SELECT m.synced_at, u.display_name, u.username
    FROM fach_sync_meta m LEFT JOIN users u ON u.id = m.synced_by_id
    WHERE m.fach_id = ? AND m.halbjahr = ?
  `).get(fachId, halbjahr) || null;
}

/**
 * Daten für die Halbjahresübersicht einer Klasse (Klassenleitung/Admin) --
 * zeigt NUR den zuletzt synchronisierten Stand je Fach (siehe Modul-Kommentar
 * oben), nie Live-Werte. Ausgelagert aus routes/teacher.js, damit sowohl die
 * eigenständige Seite (/teacher/klassen/:id/uebersicht) als auch der
 * gleichnamige Reiter auf der Klassenleitungsübersicht (routes/klassenlehrer.js)
 * dieselbe Logik verwenden.
 */
export function ladeHalbjahresuebersicht(klasse, halbjahr) {
  const db = getDb();
  const schueler = db.prepare('SELECT * FROM schueler WHERE klasse_id = ? ORDER BY nachname, vorname').all(klasse.id);
  const hjLaufzeit = klassenLaufzeit(klasse.id);
  const faecher = ladeFaecherFuerKlassenleitung(klasse.id).filter((f) => fachGiltInHalbjahr(f, halbjahr))
    .map((f) => ({ ...f, lehrkraefte: lehrkraefteDesFachs(f, halbjahrNr(halbjahr), hjLaufzeit), zusammensetzung: zusammensetzungImHalbjahr(f, halbjahrNr(halbjahr)) }))
    .map((f) => ({ ...f, teiltabelle: f.zusammensetzung ? teiltabelleImHalbjahr(f, halbjahr, schueler.map((x) => x.id)) : null }));
  const syncMeta = new Map(faecher.map((f) => [f.id, holeSyncMeta(f.id, halbjahr)]));
  const standRows = faecher.length ? db.prepare(`
    SELECT fach_id, schueler_id, note, konferenz_note FROM fach_sync_stand
    WHERE halbjahr = ? AND fach_id IN (${faecher.map(() => '?').join(',')})
  `).all(halbjahr, ...faecher.map((f) => f.id)) : [];
  // Von der Klassenleitung im Konferenzmodus überschriebene Note hat Vorrang
  // vor dem reinen Sync-Stand der Fachlehrkraft.
  const stand = new Map(); // schueler_id -> Map(fach_id -> {note, ueberschrieben})
  for (const s of schueler) stand.set(s.id, new Map());
  for (const r of standRows) {
    const ueberschrieben = r.konferenz_note !== null && r.konferenz_note !== undefined;
    stand.get(r.schueler_id)?.set(r.fach_id, { note: ueberschrieben ? r.konferenz_note : r.note, ueberschrieben });
  }

  // Direkt eingetragene Endnoten der Klassenleitung (und in Fächern ohne Lehrkraft) gelten sofort -- auch wenn
  // sie vor der Sofort-Synchronisation eingetragen wurden oder nie jemand "synchronisiert" hat. Eine Konferenznote
  // hat weiterhin Vorrang; Endnoten einer Fachlehrkraft erscheinen erst mit deren Sync.
  if (faecher.length) {
    const nr = halbjahrNr(halbjahr);
    const laufzeit = klassenLaufzeit(klasse.id);
    const eigeneKlasse = new Set(schueler.map((s) => s.id));
    const von = db.prepare(`
      SELECT e.fach_id, e.schueler_id, e.note, e.ntg, e.eingetragen_von_id FROM halbjahr_endnoten e
      WHERE e.halbjahr = ? AND e.fach_id IN (${faecher.map(() => '?').join(',')})
    `).all(halbjahr, ...faecher.map((f) => f.id));
    const istKlassenleitung = (userId) => {
      if (!userId) return false;
      return Boolean(db.prepare("SELECT 1 FROM users WHERE id = ? AND role = 'admin'").get(userId)
        || db.prepare('SELECT 1 FROM klassenleitung WHERE user_id = ? AND klasse_id = ?').get(userId, klasse.id)
        || db.prepare('SELECT 1 FROM klassen_lehrkraefte WHERE user_id = ? AND klasse_id = ?').get(userId, klasse.id));
    };
    const fachById = new Map(faecher.map((f) => [f.id, f]));
    const ohneLehrkraft = new Map();
    for (const e of von) {
      if (!eigeneKlasse.has(e.schueler_id) || !stand.has(e.schueler_id)) continue;
      const vorhanden = stand.get(e.schueler_id).get(e.fach_id);
      if (vorhanden?.ueberschrieben) continue; // Konferenznote
      if (!ohneLehrkraft.has(e.fach_id)) ohneLehrkraft.set(e.fach_id, !fachHatLehrkraftImHalbjahr(fachById.get(e.fach_id), nr, laufzeit));
      if (ohneLehrkraft.get(e.fach_id) || istKlassenleitung(e.eingetragen_von_id)) {
        stand.get(e.schueler_id).set(e.fach_id, { note: e.ntg ? null : e.note, ueberschrieben: false });
      }
    }
  }

  const notizRows = schueler.length ? db.prepare(`
    SELECT n.*, u.display_name, u.username, f.name AS fach_name FROM notenbesprechung_notizen n
    LEFT JOIN users u ON u.id = n.created_by_id
    LEFT JOIN faecher f ON f.id = n.fach_id
    WHERE n.halbjahr = ? AND n.schueler_id IN (${schueler.map(() => '?').join(',')})
    ORDER BY n.created_at DESC
  `).all(halbjahr, ...schueler.map((s) => s.id)) : [];
  const notizenNachSchueler = new Map();
  for (const n of notizRows) {
    if (!notizenNachSchueler.has(n.schueler_id)) notizenNachSchueler.set(n.schueler_id, []);
    notizenNachSchueler.get(n.schueler_id).push(n);
  }

  // Fehlzeiten des Halbjahres je Person (Stunden je Art und gesamt; bei zwei Schulen beide Schulen zusammen,
  // wie die Summe im Reiter „Fehlzeiten“), damit alle Daten für die Übertragung in ein anderes System auf einmal sichtbar sind.
  const fehlzeiten = new Map(schueler.map((s) => [s.id, { gesamt: 0, ...Object.fromEntries(FEHLZEIT_TYPEN.map((t) => [t, 0])) }]));
  if (schueler.length) {
    const ids = schueler.map((s) => s.id);
    const platz = ids.map(() => '?').join(',');
    const tabellen = klasse.zwei_schulen ? ['fehlzeiten', 'fehlzeiten_schule2'] : ['fehlzeiten'];
    for (const tabelle of tabellen) {
      for (const r of db.prepare(`SELECT schueler_id, typ, stunden FROM ${tabelle} WHERE halbjahr = ? AND schueler_id IN (${platz})`).all(halbjahr, ...ids)) {
        const f = fehlzeiten.get(r.schueler_id);
        if (f && FEHLZEIT_TYPEN.includes(r.typ)) f[r.typ] += Number(r.stunden) || 0;
      }
    }
    for (const f of fehlzeiten.values()) f.gesamt = FEHLZEIT_TYPEN.reduce((a, t) => a + f[t], 0);
  }

  const zeilen = schueler.map((s) => {
    const noten = faecher.map((f) => stand.get(s.id)?.get(f.id) ?? { note: null, ueberschrieben: false });
    const vorhanden = noten.map((n) => n.note).filter((n) => n !== null && n !== undefined);
    const schnitt = vorhanden.length ? vorhanden.reduce((a, b) => a + b, 0) / vorhanden.length : null;
    return { schueler: s, noten, schnitt, fehlzeiten: fehlzeiten.get(s.id), notizen: notizenNachSchueler.get(s.id) || [] };
  });

  return { faecher, zeilen, syncMeta, sperren: ladeSperrenFuerKlasse(klasse.id, halbjahr) };
}
