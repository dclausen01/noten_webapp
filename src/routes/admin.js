/**
 * Admin-Routen: Schuljahre, Klassen, Schüler, Fächer, Einladungen,
 * Zuweisungen, Notenschlüssel, User-Verwaltung.
 */

import { getDb } from '../db.js';
import fs from 'node:fs';
import path from 'node:path';
import { fuehreBackupAus, testeZiel as testeBackupZiel, listeSicherungen, erzeugeSchnappschuss as erzeugeBackupSchnappschuss } from '../backup/backup.js';
import {
  ladeEinstellungen as ladeBackupEinstellungen, speichereEinstellungen as speichereBackupEinstellungen, pruefeEingabe as pruefeBackupEingabe,
  letzteLaeufe as letzteBackupLaeufe, TYPEN as BACKUP_TYPEN, MIN_INTERVALL, MAX_INTERVALL,
} from '../backup/einstellungen.js';
import { ladeAngaben, speichereAngaben, fehlendePflichtfelder, FELDER as RECHT_FELDER, STANDARD_RECHTSGRUNDLAGE, STANDARD_SPEICHERDAUER, STANDARD_PROTOKOLLE } from '../rechtliches.js';
import { requireAdmin, makeToken, hashPassword, isLdapConfigured } from '../auth.js';
import { widerrufeLdapSchluessel } from '../api-keys.js';
import { DEFAULT_NS_CSV, DEFAULT_GEWICHTUNG } from '../grade-calc.js';
import { searchLehrkraefte } from '../auth/ldap.js';
import {
  getLdapSettingsRow, saveLdapSettings, clearLdapBindPassword, resolveLdapConfig,
} from '../auth/ldap-settings.js';
import { fuegeSchuelerHinzuFallsNeu } from '../schueler-utils.js';
import { gibKlassennamenFrei } from '../klassennamen.js';
import { legeEinladungAn } from '../einladungen.js';
import { pruefeNotenschluesselWechsel, seedeTeilnehmerAusKlasse } from '../fach-teilnehmer.js';
import { syncFach } from '../noten-sync.js';
import { loescheKlasseMitSchuelerUebernahme } from '../klassenwechsel.js';
import {
  istGueltigesSchuljahrFormat, sortiereSchuljahreAbsteigend, aktuellesStartjahr, parseSchuljahr,
} from '../schuljahr-utils.js';
import { BILDUNGSGAENGE } from '../spa-schema.js';
import { protokolliereKlassenWechsel, TYPEN as NS_TYPEN, globalerSchluessel, vorgabeCsv, folgtGlobal, pruefeCsv, speichereGlobal, klassenZahlen, MAX_HINWEIS } from '../notenschluessel.js';
import { seedeSpaFaecher } from '../spa-noten-service.js';
import { auswertung as aktivitaetsAuswertung, ZEITRAEUME as AKTIVITAET_ZEITRAEUME, WOCHENTAGE } from '../aktivitaet.js';
import { funktionenUebersicht, FUNKTIONEN, PROFILE, standardProfil, setzeStandardProfil } from '../funktionen.js';
import { ARTEN as FEEDBACK_ARTEN, STATI as FEEDBACK_STATI, ladeFeedback, feedbackZahlen, setzeFeedbackStatus, loescheFeedback } from '../feedback.js';

export default async function adminRoutes(fastify) {
  fastify.addHook('preHandler', requireAdmin);

  // ---------- Aktivität / Auslastung ----------
  fastify.get('/aktivitaet', async (request, reply) => {
    const gewuenscht = parseInt(request.query?.tage, 10);
    const tage = AKTIVITAET_ZEITRAEUME.includes(gewuenscht) ? gewuenscht : 90;
    return reply.viewEjs('admin/aktivitaet.ejs', {
      user: request.user, a: aktivitaetsAuswertung(tage), ZEITRAEUME: AKTIVITAET_ZEITRAEUME, WOCHENTAGE,
      funktionenUebersicht: funktionenUebersicht(), FUNKTIONEN, PROFILE,
    });
  });

  // ---------- Startprofil für neue Lehrkräfte ----------
  fastify.get('/funktionen', async (request, reply) => reply.viewEjs('admin/funktionen.ejs', {
    user: request.user, PROFILE, FUNKTIONEN, standard: standardProfil(), uebersicht: funktionenUebersicht(),
  }));
  fastify.post('/funktionen', async (request, reply) => {
    const profil = String(request.body?.profil || '');
    if (!setzeStandardProfil(profil)) request.flash?.('error', 'Unbekanntes Profil.');
    else request.flash?.('success', profil ? `Neue Lehrkräfte starten mit „${PROFILE[profil].titel}“.` : 'Keine Vorgabe: Neue Lehrkräfte wählen ihr Startprofil selbst.');
    return reply.redirect('/admin/funktionen');
  });

  // ---------- Feedback der Nutzer:innen ----------
  fastify.get('/feedback', async (request, reply) => {
    const art = String(request.query?.art || '');
    const status = String(request.query?.status || '');
    return reply.viewEjs('admin/feedback.ejs', {
      user: request.user, eintraege: ladeFeedback({ art, status }), zahlen: feedbackZahlen(), ARTEN: FEEDBACK_ARTEN, STATI: FEEDBACK_STATI, FUNKTIONEN,
      filter: { art, status },
    });
  });
  fastify.post('/feedback/:id/status', async (request, reply) => {
    setzeFeedbackStatus(Number(request.params.id), String(request.body?.status || ''));
    return reply.redirect(String(request.body?.zurueck || '').startsWith('/admin/feedback') ? request.body.zurueck : '/admin/feedback');
  });
  fastify.post('/feedback/:id/loeschen', async (request, reply) => {
    loescheFeedback(Number(request.params.id));
    return reply.redirect(String(request.body?.zurueck || '').startsWith('/admin/feedback') ? request.body.zurueck : '/admin/feedback');
  });

  // ---------- Dashboard ----------
  fastify.get('/', async (request, reply) => {
    const db = getDb();
    const stats = {
      users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
      schuljahre: db.prepare('SELECT COUNT(*) AS c FROM schuljahre').get().c,
      klassen: db.prepare('SELECT COUNT(*) AS c FROM klassen WHERE ist_kurs_huelle = 0').get().c,
      schueler: db.prepare('SELECT COUNT(*) AS c FROM schueler').get().c,
      faecher: db.prepare('SELECT COUNT(*) AS c FROM faecher').get().c,
      offene_einladungen: db.prepare('SELECT COUNT(*) AS c FROM invitations WHERE used_at IS NULL').get().c,
    };
    const startjahrJetzt = aktuellesStartjahr();
    const schuljahre = sortiereSchuljahreAbsteigend(db.prepare('SELECT * FROM schuljahre').all())
      .map((sj) => ({ ...sj, istAktuell: parseSchuljahr(sj.bezeichnung)?.startJahr === startjahrJetzt }));
    return reply.viewEjs('admin/dashboard.ejs', { user: request.user, stats, schuljahre });
  });

  // ---------- Schuljahre ----------
  fastify.post('/schuljahre/neu', async (request, reply) => {
    const bez = String(request.body?.bezeichnung || '').trim();
    if (!bez) {
      request.flash?.('error', 'Bezeichnung fehlt.');
      return reply.redirect('/admin');
    }
    // Erzwingt das feste Schema "YYYY/YY" (die zweite Jahreszahl ist immer
    // YYYY + 1) — nur so lassen sich Schuljahre zuverlässig nach ihrem
    // echten Startjahr erkennen/sortieren, unabhängig von der Reihenfolge,
    // in der sie angelegt wurden (ein nachträglich erfasstes, vergangenes
    // Schuljahr darf nie als "aktuell" oder "nächstes" erscheinen).
    if (!istGueltigesSchuljahrFormat(bez)) {
      request.flash?.('error', `Ungültiges Format „${bez}" — Schuljahre müssen als YYYY/YY angegeben werden, z. B. 2025/26.`);
      return reply.redirect('/admin');
    }
    try {
      getDb().prepare('INSERT INTO schuljahre (bezeichnung, gewichtung_muendlich) VALUES (?, ?)')
        .run(bez, DEFAULT_GEWICHTUNG);
    } catch (e) {
      request.flash?.('error', 'Schuljahr existiert bereits.');
    }
    return reply.redirect('/admin');
  });

  fastify.post('/schuljahre/:id/loeschen', async (request, reply) => {
    getDb().prepare('DELETE FROM schuljahre WHERE id = ?').run(request.params.id);
    return reply.redirect('/admin');
  });

  fastify.post('/schuljahre/:id/gewichtung', async (request, reply) => {
    const wert = parseInt(request.body?.gewichtung, 10);
    if (!Number.isFinite(wert) || wert < 0 || wert > 100) {
      request.flash?.('error', 'Ungültige Gewichtung (0–100).');
    } else {
      getDb().prepare('UPDATE schuljahre SET gewichtung_muendlich = ? WHERE id = ?')
        .run(wert, request.params.id);
    }
    return reply.redirect('/admin');
  });

  // ---------- Schuljahr-Detail (Klassen) ----------
  fastify.get('/schuljahre/:id', async (request, reply) => {
    const sj = getDb().prepare('SELECT * FROM schuljahre WHERE id = ?').get(request.params.id);
    if (!sj) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Schuljahr nicht gefunden.' });
    const klassen = getDb().prepare(
      'SELECT * FROM klassen WHERE schuljahr_id = ? AND ist_kurs_huelle = 0 ORDER BY name'
    ).all(sj.id);
    return reply.viewEjs('admin/schuljahr_detail.ejs', { user: request.user, schuljahr: sj, klassen });
  });

  fastify.post('/schuljahre/:id/klassen/neu', async (request, reply) => {
    const name = String(request.body?.name || '').trim();
    let ns = String(request.body?.notenschluessel || 'IHK');
    if (!['IHK', 'BG'].includes(ns)) ns = 'IHK';
    if (!name) return reply.redirect(`/admin/schuljahre/${request.params.id}`);
    try {
      gibKlassennamenFrei(request.params.id, name); // eine Klasse im Papierkorb mit diesem Namen weicht
      getDb().prepare(
        'INSERT INTO klassen (schuljahr_id, name, notenschluessel, notenschluessel_csv) VALUES (?, ?, ?, ?)'
      ).run(request.params.id, name, ns, DEFAULT_NS_CSV[ns]);
    } catch (e) {
      request.flash?.('error', 'Klasse existiert bereits.');
    }
    return reply.redirect(`/admin/schuljahre/${request.params.id}`);
  });

  // ---------- Klassen ----------
  fastify.get('/klassen/:id', async (request, reply) => {
    const klasse = getKlasseMitSchuljahr(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    const schueler = getDb().prepare(
      'SELECT * FROM schueler WHERE klasse_id = ? ORDER BY nachname, vorname'
    ).all(klasse.id);
    const faecher = getDb().prepare(
      'SELECT f.*, '
      + '  (SELECT GROUP_CONCAT(u.display_name || COALESCE(NULLIF(\' / \' || u.username, \' / \'), \'\'), \', \') '
      + '     FROM fach_zuweisungen fz JOIN users u ON u.id = fz.user_id WHERE fz.fach_id = f.id) AS lehrer_liste '
      + 'FROM faecher f WHERE f.klasse_id = ? ORDER BY f.name'
    ).all(klasse.id);
    const klassenleitungListe = getDb().prepare(`
      SELECT kls.id, kls.user_id, u.display_name, u.username
      FROM klassenleitung kls JOIN users u ON u.id = kls.user_id
      WHERE kls.klasse_id = ?
      ORDER BY u.username
    `).all(klasse.id);
    const zuweisbareLehrkraefte = getDb().prepare(
      "SELECT id, username, display_name FROM users WHERE role != 'admin' AND active = 1 ORDER BY username"
    ).all().filter((u) => !klassenleitungListe.some((kl) => kl.user_id === u.id));
    return reply.viewEjs('admin/klasse_detail.ejs', {
      user: request.user, klasse, schueler, faecher, klassenleitungListe, zuweisbareLehrkraefte,
    });
  });

  // ---------- Klassenleitung (Admin darf sie jederzeit setzen/ändern) ----------
  fastify.post('/klassen/:id/klassenleitung/hinzufuegen', async (request, reply) => {
    const userId = parseInt(request.body?.user_id, 10);
    if (!userId) {
      request.flash?.('error', 'Bitte eine Lehrkraft auswählen.');
      return reply.redirect(`/admin/klassen/${request.params.id}`);
    }
    getDb().prepare('INSERT OR IGNORE INTO klassenleitung (klasse_id, user_id) VALUES (?, ?)')
      .run(request.params.id, userId);
    request.flash?.('success', 'Als Klassenleitung eingetragen.');
    return reply.redirect(`/admin/klassen/${request.params.id}`);
  });

  fastify.post('/klassenleitung/:id/entfernen', async (request, reply) => {
    const eintrag = getDb().prepare('SELECT klasse_id FROM klassenleitung WHERE id = ?').get(request.params.id);
    if (!eintrag) return reply.redirect('/admin');
    getDb().prepare('DELETE FROM klassenleitung WHERE id = ?').run(request.params.id);
    request.flash?.('success', 'Klassenleitung entfernt.');
    return reply.redirect(`/admin/klassen/${eintrag.klasse_id}`);
  });

  fastify.post('/klassen/:id/loeschen', async (request, reply) => {
    const sjId = getDb().prepare('SELECT schuljahr_id FROM klassen WHERE id = ?').get(request.params.id)?.schuljahr_id;
    loescheKlasseMitSchuelerUebernahme(Number(request.params.id));
    return reply.redirect(`/admin/schuljahre/${sjId}`);
  });

  // ---------- Schüler ----------
  fastify.post('/klassen/:id/schueler/neu', async (request, reply) => {
    const nn = String(request.body?.nachname || '').trim();
    const vn = String(request.body?.vorname || '').trim();
    if (nn && vn) {
      if (!fuegeSchuelerHinzuFallsNeu(request.params.id, nn, vn)) {
        request.flash?.('info', `${nn}, ${vn} ist in dieser Klasse bereits vorhanden — nicht doppelt angelegt.`);
      }
    }
    return reply.redirect(`/admin/klassen/${request.params.id}`);
  });

  fastify.post('/klassen/:id/schueler/bulk', async (request, reply) => {
    const text = String(request.body?.text || '');
    const tx = getDb().transaction((lines) => {
      let uebersprungen = 0;
      for (const line of lines) {
        const [nn, vn] = line.split(',', 2).map((s) => s.trim());
        if (!nn) continue;
        if (!fuegeSchuelerHinzuFallsNeu(request.params.id, nn, vn || '')) uebersprungen++;
      }
      return uebersprungen;
    });
    const uebersprungen = tx(text.split(/\r?\n/));
    if (uebersprungen) request.flash?.('info', `${uebersprungen} bereits vorhandene(r) Schüler/in übersprungen — nicht doppelt angelegt.`);
    return reply.redirect(`/admin/klassen/${request.params.id}`);
  });

  fastify.post('/schueler/:id/loeschen', async (request, reply) => {
    const klasseId = getDb().prepare('SELECT klasse_id FROM schueler WHERE id = ?')
      .get(request.params.id)?.klasse_id;
    getDb().prepare('DELETE FROM schueler WHERE id = ?').run(request.params.id);
    return reply.redirect(`/admin/klassen/${klasseId}`);
  });

  // ---------- Fächer ----------
  fastify.post('/klassen/:id/faecher/neu', async (request, reply) => {
    const name = String(request.body?.name || '').trim();
    if (name) {
      try {
        const info = getDb().prepare('INSERT INTO faecher (klasse_id, name) VALUES (?, ?)')
          .run(request.params.id, name);
        // Teilnehmerliste startet mit allen Schüler/innen der Klasse -- ohne
        // das bliebe die Notentafel leer, bis der nächste Serverneustart die
        // fehlende Teilnehmerliste über die Migration nachträglich auffüllt
        // (siehe fuelleFachTeilnehmerAuf() in db.js).
        seedeTeilnehmerAusKlasse(info.lastInsertRowid, request.params.id);
      } catch (e) {
        request.flash?.('error', 'Fach existiert bereits in dieser Klasse.');
      }
    }
    return reply.redirect(`/admin/klassen/${request.params.id}`);
  });

  fastify.post('/faecher/:id/loeschen', async (request, reply) => {
    const klasseId = getDb().prepare('SELECT klasse_id FROM faecher WHERE id = ?')
      .get(request.params.id)?.klasse_id;
    getDb().prepare('DELETE FROM faecher WHERE id = ?').run(request.params.id);
    return reply.redirect(`/admin/klassen/${klasseId}`);
  });

  // ---------- Notenschlüssel ----------
  fastify.get('/klassen/:id/notenschluessel', async (request, reply) => {
    const klasse = getKlasseMitSchuljahr(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });
    const anzahlFaecher = getDb().prepare('SELECT COUNT(*) AS c FROM faecher WHERE klasse_id = ?').get(klasse.id).c;
    return reply.viewEjs('admin/notenschluessel.ejs', {
      user: request.user, klasse, anzahlFaecher, bildungsgaenge: BILDUNGSGAENGE,
      folgtGlobal: folgtGlobal(klasse),
      kursKonflikte: klasse.notenschluessel === 'SPA' ? [] : (() => { const p = pruefeNotenschluesselWechsel(klasse.id, klasse.notenschluessel === 'IHK' ? 'BG' : 'IHK'); return p.ok ? [] : p.konflikte; })(),
    });
  });

  fastify.post('/klassen/:id/notenschluessel', async (request, reply) => {
    const klasse = getKlasseMitSchuljahr(request.params.id);
    if (!klasse) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Klasse nicht gefunden.' });

    // SPA ist beim Anlegen bewusst fest/unveränderlich (der Bildungsgang
    // bestimmt die gesamte Fächerstruktur, siehe src/spa-schema.js) -- ein
    // nachträglicher Wechsel WEG von SPA würde die schon eingetragenen
    // SPA-Fächer/-Noten verwaist zurücklassen, ein Wechsel DES Bildungsgangs
    // widerspräche derselben Klasse mit bereits anderslautender Struktur.
    if (klasse.notenschluessel === 'SPA') {
      request.flash?.('error', 'Der Notenschlüssel einer SPA-Klasse ist fest (Bildungsgang bei Anlage gewählt) und lässt sich nicht mehr ändern.');
      return reply.redirect(`/admin/klassen/${klasse.id}/notenschluessel`);
    }

    let ns = String(request.body?.notenschluessel || 'IHK');
    if (!['IHK', 'BG', 'SPA'].includes(ns)) ns = 'IHK';

    if (ns === 'SPA') {
      // Aus demselben Grund nur erlaubt, solange die Klasse noch keine
      // eigenen (IHK/BG-)Fächer hat -- sonst müsste diese Umstellung
      // bestehende Klausuren/ULs neben den neuen SPA-Fächern stehen lassen.
      const anzahlFaecher = getDb().prepare('SELECT COUNT(*) AS c FROM faecher WHERE klasse_id = ?').get(klasse.id).c;
      if (anzahlFaecher > 0) {
        request.flash?.('error', 'SPA erfordert eine noch fächerlose Klasse -- bitte stattdessen eine neue Klasse anlegen.');
        return reply.redirect(`/admin/klassen/${klasse.id}/notenschluessel`);
      }
      const spaBildungsgang = String(request.body?.spa_bildungsgang || '');
      if (!BILDUNGSGAENGE.some((b) => b.schluessel === spaBildungsgang)) {
        request.flash?.('error', 'Bitte einen Bildungsgang für die SPA-Klasse auswählen.');
        return reply.redirect(`/admin/klassen/${klasse.id}/notenschluessel`);
      }
      getDb().prepare('UPDATE klassen SET notenschluessel = ?, notenschluessel_csv = ?, spa_bildungsgang = ? WHERE id = ?')
        .run('SPA', '', spaBildungsgang, klasse.id);
      seedeSpaFaecher(getDb(), klasse.id, spaBildungsgang, request.user.id, null, { zuweisen: false });
      request.flash?.('success', 'Notenschlüssel auf SPA gesetzt -- die festen Fächer wurden angelegt.');
      return reply.redirect(`/admin/klassen/${klasse.id}`);
    }

    // Die Zahlen des Schlüssels stehen unter Admin → Notenschlüssel und gelten für alle Klassen. Eine früher
    // hinterlegte eigene Definition bleibt bis zum Zurücksetzen erhalten; beim Wechsel des Typs passt sie nicht mehr.
    const csv = request.body?.aktion === 'zuruecksetzen' || ns !== klasse.notenschluessel ? '' : (klasse.notenschluessel_csv || '');
    // Die Administration kann den Schlüssel immer ändern. Betrifft der Wechsel klassenübergreifende Kurse (gemischte Schlüssel
    // in einer Teilnehmerliste), muss sie das ausdrücklich bestätigen -- sonst würde sie es unbemerkt verursachen.
    const pruefung = pruefeNotenschluesselWechsel(klasse.id, ns);
    if (!pruefung.ok && ns !== klasse.notenschluessel && request.body?.trotzdem !== '1') {
      request.flash?.('error',
        `Der Wechsel betrifft klassenübergreifende Kurse: ${pruefung.konflikte.join('; ')}. Dort würden Schüler/innen mit unterschiedlichen Schlüsseln gemischt. Zum Ändern bitte „Trotzdem ändern“ ankreuzen.`);
      return reply.redirect(`/admin/klassen/${klasse.id}/notenschluessel`);
    }
    const wechsel = ns !== klasse.notenschluessel;
    getDb().prepare('UPDATE klassen SET notenschluessel = ?, notenschluessel_csv = ? WHERE id = ?')
      .run(ns, csv, klasse.id);
    if (wechsel) {
      const protokoll = protokolliereKlassenWechsel(klasse.id, klasse.notenschluessel, ns, request.user.id);
      // Fächer mit eingeschaltetem automatischem Sync: den synchronisierten Stand (Klassenleitung) sofort mit dem neuen Schlüssel neu berechnen.
      const syncs = getDb().prepare(`
        SELECT m.fach_id, m.halbjahr, MIN(z.user_id) AS user_id FROM fach_sync_meta m
        JOIN faecher f ON f.id = m.fach_id JOIN fach_zuweisungen z ON z.fach_id = f.id AND z.auto_sync = 1
        WHERE f.klasse_id = ? GROUP BY m.fach_id, m.halbjahr
      `).all(klasse.id);
      for (const sy of syncs) { try { syncFach(sy.fach_id, sy.halbjahr, sy.user_id); } catch { /* wird beim nächsten Sync nachgeholt */ } }
      request.flash?.('success',
        `Notenschlüssel von ${klasse.notenschluessel} auf ${ns} geändert. Klausur- und Zusatzleistungsnoten wurden aus den Punkten neu berechnet; `
        + `${protokoll.endnoten} direkt eingetragene Endnoten und ${protokoll.konferenznoten} Konferenznoten bleiben unverändert und sollten geprüft werden. `
        + 'Die Lehrkräfte sehen einen Hinweis.');
    }
    return reply.redirect(`/admin/klassen/${klasse.id}/notenschluessel`);
  });

  // ---------- Übergeordnete Notenschlüssel (IHK, BG) ----------
  const zeigeNsUebersicht = (request, reply, extra = {}) => reply.viewEjs('admin/notenschluessel_uebersicht.ejs', {
    user: request.user,
    schluessel: NS_TYPEN.map((typ) => ({ ...globalerSchluessel(typ), vorgabe: vorgabeCsv(typ), ...klassenZahlen(typ) })),
    maxHinweis: MAX_HINWEIS,
    eingabe: {},
    ...extra,
  });

  fastify.get('/notenschluessel', async (request, reply) => zeigeNsUebersicht(request, reply));

  fastify.post('/notenschluessel/:typ', async (request, reply) => {
    const typ = request.params.typ;
    if (!NS_TYPEN.includes(typ)) return reply.code(404).viewEjs('error.ejs', { code: 404, message: 'Notenschlüssel nicht gefunden.' });
    const zuruecksetzen = request.body?.aktion === 'zuruecksetzen';
    const roh = zuruecksetzen ? vorgabeCsv(typ) : request.body?.csv;
    const hinweis = String(request.body?.hinweis || '').trim().slice(0, MAX_HINWEIS);
    const pruefung = pruefeCsv(typ, roh);
    if (!pruefung.ok) {
      return reply.code(400).viewEjs('admin/notenschluessel_uebersicht.ejs', {
        user: request.user,
        schluessel: NS_TYPEN.map((t) => ({ ...globalerSchluessel(t), vorgabe: vorgabeCsv(t), ...klassenZahlen(t) })),
        maxHinweis: MAX_HINWEIS,
        eingabe: { typ, csv: String(roh ?? ''), hinweis }, fehler: pruefung.fehler,
      });
    }
    const ergebnis = speichereGlobal(typ, pruefung.csv, request.user.id, hinweis);
    request.flash?.('success', ergebnis.geaendert
      ? `Notenschlüssel ${typ} gespeichert. Lehrkräfte, die ihn nutzen, sehen einen Hinweis.`
      : `Notenschlüssel ${typ} unverändert.`);
    return reply.redirect('/admin/notenschluessel');
  });

  // ---------- User-Verwaltung ----------
  fastify.get('/users', async (request, reply) => {
    const users = getDb().prepare(
      'SELECT * FROM users ORDER BY role, username'
    ).all();
    return reply.viewEjs('admin/users.ejs', { user: request.user, users });
  });

  fastify.post('/users/:id/toggle', async (request, reply) => {
    if (Number(request.params.id) === request.user.id) {
      request.flash?.('error', 'Du kannst dich nicht selbst deaktivieren.');
      return reply.redirect('/admin/users');
    }
    getDb().prepare('UPDATE users SET active = 1 - active WHERE id = ?').run(request.params.id);
    return reply.redirect('/admin/users');
  });

  fastify.post('/users/:id/reset', async (request, reply) => {
    const ziel = getDb().prepare('SELECT auth_source FROM users WHERE id = ?').get(request.params.id);
    if (ziel?.auth_source === 'ldap') {
      request.flash?.('error', 'LDAP-Konten haben kein lokales Passwort — das Passwort wird im Verzeichnis verwaltet.');
      return reply.redirect('/admin/users');
    }
    const pw = String(request.body?.password || '');
    if (pw.length < 8) {
      request.flash?.('error', 'Passwort muss mindestens 8 Zeichen haben.');
    } else {
      getDb().prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        .run(hashPassword(pw), request.params.id);
    }
    return reply.redirect('/admin/users');
  });

  // ---------- Datensicherung: Sicherungsziel, Intervall, Läufe ----------
  const zeigeBackup = async (request, reply, extra = {}) => {
    const einstellungen = ladeBackupEinstellungen();
    let sicherungen = []; let listenFehler = null;
    if (einstellungen.ziel) {
      try { sicherungen = await listeSicherungen(); } catch (e) { listenFehler = e.message; }
    }
    return reply.viewEjs('admin/backup.ejs', {
      user: request.user, einstellungen, typen: BACKUP_TYPEN, laeufe: letzteBackupLaeufe(15), sicherungen, listenFehler,
      minIntervall: MIN_INTERVALL, maxIntervall: MAX_INTERVALL, ...extra,
    });
  };

  fastify.get('/backup', async (request, reply) => zeigeBackup(request, reply));

  fastify.post('/backup', async (request, reply) => {
    const pruefung = pruefeBackupEingabe(request.body);
    if (!pruefung.ok) {
      request.flash?.('error', pruefung.fehler);
      return reply.redirect('/admin/backup');
    }
    speichereBackupEinstellungen(pruefung.werte, {
      passwort: String(request.body?.passwort ?? ''), passwortLoeschen: Boolean(request.body?.passwort_loeschen),
    });
    request.flash?.('success', pruefung.werte.aktiv ? 'Einstellungen gespeichert -- die automatische Sicherung ist aktiv.' : 'Einstellungen gespeichert (automatische Sicherung aus).');
    return reply.redirect('/admin/backup');
  });

  fastify.post('/backup/testen', async (request, reply) => {
    const res = await testeBackupZiel();
    request.flash?.(res.ok ? 'success' : 'error', res.ok ? `Test erfolgreich: ${res.meldung}` : `Test fehlgeschlagen: ${res.meldung}`);
    return reply.redirect('/admin/backup');
  });

  fastify.post('/backup/jetzt', async (request, reply) => {
    const res = await fuehreBackupAus('manuell');
    request.flash?.(res.ok ? 'success' : 'error', res.ok ? `Sicherung erstellt: ${res.meldung}` : `Sicherung fehlgeschlagen: ${res.meldung}`);
    return reply.redirect('/admin/backup');
  });

  // Aktueller Schnappschuss als Datei (verschlüsselt mit DB_ENCRYPTION_KEY) -- für eine manuelle Sicherung.
  fastify.get('/backup/herunterladen', async (request, reply) => {
    const s = await erzeugeBackupSchnappschuss();
    const strom = fs.createReadStream(s.pfad);
    strom.on('close', () => { fs.promises.rm(s.verzeichnis, { recursive: true, force: true }).catch(() => {}); });
    reply.header('Content-Type', 'application/octet-stream');
    reply.header('Content-Disposition', `attachment; filename="${path.basename(s.pfad)}"`);
    reply.header('Cache-Control', 'no-store');
    return reply.send(strom);
  });

  // ---------- Rechtliches: Angaben für Datenschutzerklärung und Impressum ----------
  fastify.get('/rechtliches', async (request, reply) => {
    const angaben = ladeAngaben();
    return reply.viewEjs('admin/rechtliches.ejs', {
      user: request.user, angaben, felder: RECHT_FELDER, fehlend: fehlendePflichtfelder(angaben),
      standard: { rechtsgrundlage: STANDARD_RECHTSGRUNDLAGE, speicherdauer: STANDARD_SPEICHERDAUER, protokolle: STANDARD_PROTOKOLLE },
    });
  });

  fastify.post('/rechtliches', async (request, reply) => {
    speichereAngaben(request.body);
    request.flash?.('success', 'Angaben für Datenschutzerklärung und Impressum gespeichert.');
    return reply.redirect('/admin/rechtliches');
  });

  // ---------- LDAP: Einstellungen ----------
  fastify.get('/ldap/einstellungen', async (request, reply) => {
    const settings = getLdapSettingsRow();
    return reply.viewEjs('admin/ldap_einstellungen.ejs', {
      user: request.user,
      settings,
      envGesetzt: Boolean(process.env.LDAP_URL),
    });
  });

  fastify.post('/ldap/einstellungen', async (request, reply) => {
    const b = request.body || {};
    try {
      saveLdapSettings({
        url: String(b.url || '').trim(),
        base_dn: String(b.base_dn || '').trim(),
        user_filter: String(b.user_filter || '').trim(),
        bind_user_template: String(b.bind_user_template || '').trim(),
        bind_dn: String(b.bind_dn || '').trim(),
        bind_pw: String(b.bind_pw || ''), // leer = bestehendes Passwort unverändert lassen
        login_attr: String(b.login_attr || '').trim(),
        name_attr: String(b.name_attr || '').trim(),
        teacher_search_filter: String(b.teacher_search_filter || '').trim(),
        tls_ca_pem: String(b.tls_ca_pem || '').trim(),
        tls_reject_unauthorized: !b.tls_insecure,
        auto_provision: Boolean(b.auto_provision),
        required_group: String(b.required_group || '').trim(),
      });
      // Eine neue Gruppenprüfung greift erst bei der nächsten Anmeldung -- auf Wunsch sofort für alle: laufende
      // Sitzungen von LDAP-Konten beenden (lokale Konten wie der Admin bleiben angemeldet).
      if (b.ldap_sitzungen_beenden) {
        const beendet = getDb().prepare(`
          DELETE FROM sessions WHERE json_extract(data, '$.userId') IN (SELECT id FROM users WHERE auth_source = 'ldap')
        `).run().changes;
        // Auch die API-Schlüssel der LDAP-Konten -- sonst behielte ein Programm den Zugriff, den die Gruppenprüfung entziehen soll.
        const widerrufen = widerrufeLdapSchluessel();
        request.flash?.('success', `LDAP-Einstellungen gespeichert. ${beendet} laufende Anmeldung(en) von LDAP-Konten beendet, ${widerrufen} API-Schlüssel widerrufen.`);
        return reply.redirect('/admin/ldap/einstellungen');
      }
      request.flash?.('success', 'LDAP-Einstellungen gespeichert.');
    } catch (e) {
      request.flash?.('error', 'Speichern fehlgeschlagen: ' + e.message);
    }
    return reply.redirect('/admin/ldap/einstellungen');
  });

  fastify.post('/ldap/einstellungen/passwort-loeschen', async (request, reply) => {
    clearLdapBindPassword();
    request.flash?.('success', 'Service-Account-Passwort entfernt.');
    return reply.redirect('/admin/ldap/einstellungen');
  });

  // ---------- LDAP: Lehrkräfte-Import ----------
  fastify.get('/ldap', async (request, reply) => {
    const konfiguriert = isLdapConfigured();
    const q = String(request.query?.q || '').trim();
    let ergebnisse = [];
    let error = null;
    if (konfiguriert && q) {
      try {
        ergebnisse = await searchLehrkraefte(resolveLdapConfig(), { query: q });
      } catch (e) {
        error = e.message;
      }
    } else if (!konfiguriert) {
      error = 'LDAP ist nicht konfiguriert. Unter „LDAP-Einstellungen" konfigurieren.';
    }
    const bekannt = new Set(
      getDb().prepare("SELECT login_sub FROM users WHERE auth_source = 'ldap'").all()
        .map((r) => r.login_sub),
    );
    return reply.viewEjs('admin/ldap.ejs', {
      user: request.user, konfiguriert, q, ergebnisse, error, bekannt,
    });
  });

  fastify.post('/ldap/import', async (request, reply) => {
    const loginSub = String(request.body?.login_sub || '').trim();
    const displayName = String(request.body?.display_name || '').trim();
    const username = String(request.body?.username || '').trim() || loginSub;
    const q = String(request.body?.q || '');
    if (!loginSub || !username) {
      request.flash?.('error', 'Kein LDAP-Kennzeichen übergeben.');
      return reply.redirect('/admin/ldap?q=' + encodeURIComponent(q));
    }
    try {
      getDb().prepare(`INSERT INTO users
        (username, display_name, password_hash, role, active, auth_source, login_sub)
        VALUES (?, ?, ?, 'teacher', 1, 'ldap', ?)`)
        .run(username, displayName || username, hashPassword(makeToken()), loginSub);
      request.flash?.('success', `Lehrkraft „${displayName || username}" wurde aus LDAP importiert und kann sich jetzt anmelden.`);
    } catch (e) {
      request.flash?.('error', 'Import fehlgeschlagen: Benutzername oder LDAP-Kennzeichen ist bereits vergeben.');
    }
    return reply.redirect('/admin/ldap?q=' + encodeURIComponent(q));
  });

  // ---------- Einladungen ----------
  fastify.get('/einladungen', async (request, reply) => {
    const einl = getDb().prepare(`
      SELECT i.*, u.username AS erstellt_von, bu.username AS verwendet_von
      FROM invitations i
      JOIN users u ON u.id = i.created_by_id
      LEFT JOIN users bu ON bu.id = i.used_by_id
      ORDER BY i.created_at DESC
    `).all();
    const users = getDb().prepare(
      "SELECT id, username, display_name FROM users WHERE role != 'admin' ORDER BY username"
    ).all();
    const faecher = getDb().prepare(`
      SELECT f.id, f.name, CASE WHEN k.ist_kurs_huelle = 1 THEN 'Kurs' ELSE k.name END AS klasse_name, s.bezeichnung AS schuljahr_bezeichnung
      FROM faecher f
      JOIN klassen k ON k.id = f.klasse_id
      JOIN schuljahre s ON s.id = k.schuljahr_id
      ORDER BY s.bezeichnung DESC, k.name, f.name
    `).all();
    return reply.viewEjs('admin/einladungen.ejs', {
      user: request.user, einladungen: einl, users, faecher,
    });
  });

  fastify.post('/einladungen/neu', async (request, reply) => {
    const e = legeEinladungAn({ userId: request.user.id, email: request.body?.email, displayName: request.body?.display_name, ttlDays: request.body?.ttl_days });
    request.flash?.('success', e.generiert
      ? `Einladung für „${e.displayName}“ erstellt (zufälliger Name – du hast keinen eingegeben).`
      : `Einladung für „${e.displayName}“ erstellt.`);
    return reply.redirect('/admin/einladungen');
  });

  fastify.post('/einladungen/:id/loeschen', async (request, reply) => {
    getDb().prepare('DELETE FROM invitations WHERE id = ?').run(request.params.id);
    return reply.redirect('/admin/einladungen');
  });

  // ---------- Zuweisungen ----------
  fastify.get('/zuweisungen', async (request, reply) => {
    const users = getDb().prepare(
      "SELECT * FROM users WHERE role != 'admin' AND active = 1 ORDER BY username"
    ).all();
    const faecher = getDb().prepare(`
      SELECT f.id, f.name, k.id AS klasse_id, k.ist_kurs_huelle AS huelle, CASE WHEN k.ist_kurs_huelle = 1 THEN 'Kurs' ELSE k.name END AS klasse_name, s.bezeichnung AS schuljahr_bezeichnung
      FROM faecher f
      JOIN klassen k ON k.id = f.klasse_id
      JOIN schuljahre s ON s.id = k.schuljahr_id
      ORDER BY s.bezeichnung DESC, k.name, f.name
    `).all();
    const zuweisungen = getDb().prepare(`
      SELECT fz.id, u.username, u.display_name, f.name AS fach_name,
             CASE WHEN k.ist_kurs_huelle = 1 THEN 'Kurs' ELSE k.name END AS klasse_name, s.bezeichnung AS schuljahr_bezeichnung
      FROM fach_zuweisungen fz
      JOIN users u ON u.id = fz.user_id
      JOIN faecher f ON f.id = fz.fach_id
      JOIN klassen k ON k.id = f.klasse_id
      JOIN schuljahre s ON s.id = k.schuljahr_id
      ORDER BY u.username, s.bezeichnung, k.name
    `).all();
    const klassenlehrer = getDb().prepare(`
      SELECT kl.id, u.username, u.display_name, f.name AS fach_name,
             CASE WHEN k.ist_kurs_huelle = 1 THEN 'Kurs' ELSE k.name END AS klasse_name, s.bezeichnung AS schuljahr_bezeichnung
      FROM klassen_lehrkraefte kl
      JOIN users u ON u.id = kl.user_id
      JOIN faecher f ON f.id = kl.fach_id
      JOIN klassen k ON k.id = kl.klasse_id
      JOIN schuljahre s ON s.id = k.schuljahr_id
      ORDER BY u.username, s.bezeichnung, k.name
    `).all();
    return reply.viewEjs('admin/zuweisungen.ejs', {
      user: request.user, users, faecher, zuweisungen, klassenlehrer,
    });
  });

  fastify.post('/zuweisungen/neu', async (request, reply) => {
    const user_id = parseInt(request.body?.user_id, 10);
    const fach_id = parseInt(request.body?.fach_id, 10);
    if (!user_id || !fach_id) return reply.redirect('/admin/zuweisungen');
    try {
      getDb().prepare('INSERT INTO fach_zuweisungen (user_id, fach_id) VALUES (?, ?)')
        .run(user_id, fach_id);
    } catch {}
    return reply.redirect('/admin/zuweisungen');
  });

  fastify.post('/zuweisungen/:id/loeschen', async (request, reply) => {
    getDb().prepare('DELETE FROM fach_zuweisungen WHERE id = ?').run(request.params.id);
    return reply.redirect('/admin/zuweisungen');
  });

  fastify.post('/klassenlehrer/neu', async (request, reply) => {
    const user_id = parseInt(request.body?.user_id, 10);
    const klasse_id = parseInt(request.body?.klasse_id, 10);
    const fach_id = parseInt(request.body?.fach_id, 10);
    if (!user_id || !klasse_id || !fach_id) return reply.redirect('/admin/zuweisungen');
    try {
      getDb().prepare('INSERT INTO klassen_lehrkraefte (user_id, klasse_id, fach_id) VALUES (?, ?, ?)')
        .run(user_id, klasse_id, fach_id);
    } catch {}
    return reply.redirect('/admin/zuweisungen');
  });

  fastify.post('/klassenlehrer/:id/loeschen', async (request, reply) => {
    getDb().prepare('DELETE FROM klassen_lehrkraefte WHERE id = ?').run(request.params.id);
    return reply.redirect('/admin/zuweisungen');
  });
}

function getKlasseMitSchuljahr(id) {
  return getDb().prepare(`
    SELECT k.*, s.bezeichnung AS schuljahr_bezeichnung
    FROM klassen k JOIN schuljahre s ON s.id = k.schuljahr_id
    WHERE k.id = ?
  `).get(id);
}
