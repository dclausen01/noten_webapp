/**
 * Halbjahresübersicht (Klassenleitung): Fehlzeiten des Halbjahres je Person (entschuldigt, unentschuldigt, betrieblich, gesamt),
 * damit alle Daten für die Übertragung in ein anderes System auf einmal sichtbar sind -- in beiden Ansichten
 * (/teacher/klassen/:id/uebersicht und Reiter „Halbjahresübersicht“ der Klassenleitung), bei zwei Schulen als Summe.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noten-test-hj-fehlzeiten-'));
process.env.DB_PFAD = path.join(tempDir, 'test.sqlite3');
process.env.SECRET = 'test-secret-fuer-hj-fehlzeiten-bitte-lang-genug-12';
process.env.NODE_ENV = 'test';
delete process.env.LDAP_URL;

const { buildApp } = await import('../app.js');
const { getDb } = await import('../src/db.js');
const { HALBJAHRE } = await import('../src/grade-calc.js');
const fastify = await buildApp({ logger: false });
const base = await fastify.listen({ port: 0, host: '127.0.0.1' });
test.after(() => fastify.close());
const HJ = HALBJAHRE[0];
const cookies = new Map();
async function req(url, body) {
  const headers = {};
  if (cookies.size) headers.cookie = Array.from(cookies.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
  const opts = { headers, redirect: 'manual' };
  if (body) { opts.method = 'POST'; headers['content-type'] = 'application/x-www-form-urlencoded'; opts.body = new URLSearchParams(body); }
  const r = await fetch(base + url, opts);
  for (const raw of r.headers.getSetCookie()) { const [k, ...v] = raw.split(';')[0].split('='); cookies.set(k.trim(), v.join('=').trim()); }
  return r;
}
let kid; let s1; let s2;
const zeile = (html, name) => {
  const i = html.indexOf(`<td class="name">${name}`);
  return html.slice(i, html.indexOf('</tr>', i));
};
const zellen = (z) => Array.from(z.matchAll(/<td class="fz-spalte[^"]*">(?:<strong>)?([^<]*)/g)).map((m) => m[1]);

test('Fehlzeiten je Person und Art plus Gesamt in beiden Halbjahresübersichten', async () => {
  await req('/setup', { username: 'admin', display_name: 'Admin', password: 'adminpass123', password2: 'adminpass123' });
  getDb().prepare("UPDATE users SET auth_source = 'ldap' WHERE username = 'admin'").run();
  await req('/admin/schuljahre/neu', { bezeichnung: '2025/26' });
  const sj = getDb().prepare('SELECT id FROM schuljahre').get().id;
  await req('/teacher/klassen/neu', { schuljahr_id: String(sj), name: '9B', notenschluessel: 'IHK' });
  kid = getDb().prepare('SELECT id FROM klassen').get().id;
  await req(`/teacher/klassen/${kid}/klassenlehrer/eintragen`, {});
  s1 = getDb().prepare('INSERT INTO schueler (klasse_id, nachname, vorname) VALUES (?, ?, ?)').run(kid, 'Adler', 'Anna').lastInsertRowid;
  s2 = getDb().prepare('INSERT INTO schueler (klasse_id, nachname, vorname) VALUES (?, ?, ?)').run(kid, 'Berg', 'Ben').lastInsertRowid;
  await req(`/teacher/klassen/${kid}/faecher/neu`, { name: 'Deutsch' });
  const r = await req(`/klassenlehrer/klasse/${kid}/speichern`, {
    hj: HJ,
    [`stunden_${s1}_entschuldigt`]: '12', [`stunden_${s1}_unentschuldigt`]: '4.5', [`stunden_${s1}_betrieblich`]: '0',
  });
  assert.equal(r.status, 302);

  const a = await (await req(`/teacher/klassen/${kid}/uebersicht?hj=${encodeURIComponent(HJ)}`)).text();
  assert.match(a, /<th class="fz-spalte"[^>]*>Fehlzeiten gesamt <small>\(h\)<\/small><\/th>/);
  assert.deepEqual(zellen(zeile(a, 'Adler')), ['12', '4,5', '0', '16,5']);
  assert.deepEqual(zellen(zeile(a, 'Berg')), ['0', '0', '0', '0']);

  const b = await (await req(`/klassenlehrer/klasse/${kid}?hj=${encodeURIComponent(HJ)}`)).text();
  assert.deepEqual(zellen(zeile(b, 'Adler')).slice(0, 4), ['12', '4,5', '0', '16,5']);
});

test('Anderes Halbjahr getrennt; bei zwei Schulen die Summe beider Schulen', async () => {
  const hj2 = HALBJAHRE[1];
  const a2 = await (await req(`/teacher/klassen/${kid}/uebersicht?hj=${encodeURIComponent(hj2)}`)).text();
  assert.deepEqual(zellen(zeile(a2, 'Adler')), ['0', '0', '0', '0']);

  await req(`/klassenlehrer/klasse/${kid}/zwei-schulen`, { aktiv: '1' });
  await req(`/klassenlehrer/klasse/${kid}/speichern`, {
    hj: HJ,
    [`stunden_${s1}_entschuldigt`]: '12', [`stunden2_${s1}_entschuldigt`]: '8', [`stunden_${s1}_unentschuldigt`]: '4.5', [`stunden2_${s1}_unentschuldigt`]: '0',
  });
  const a = await (await req(`/teacher/klassen/${kid}/uebersicht?hj=${encodeURIComponent(HJ)}`)).text();
  assert.deepEqual(zellen(zeile(a, 'Adler')), ['20', '4,5', '0', '24,5']);
});

test('CSV-Export der Halbjahresübersicht: Kopf, Zeilen, Fehlzeiten, Dezimalkomma, Schutz', async () => {
  const r = await req(`/teacher/klassen/${kid}/uebersicht.csv?hj=${encodeURIComponent(HJ)}`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/csv/);
  assert.match(r.headers.get('content-disposition'), /attachment; filename="Halbjahresuebersicht_2025_26_9B_1\._Halbjahr\.csv"/);
  const bytes = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual(Array.from(bytes.slice(0, 3)), [0xef, 0xbb, 0xbf], 'UTF-8 mit BOM für Excel');
  const text = new TextDecoder('utf-8', { ignoreBOM: false }).decode(bytes);
  const zeilen = text.trim().split('\n');
  assert.equal(zeilen[0].replace('\ufeff', ''), 'Schuljahr;Klasse;Halbjahr;Nachname;Vorname;Deutsch;Ø Notenschnitt;Fehlzeiten entschuldigt (h);Fehlzeiten unentschuldigt (h);Fehlzeiten betrieblich (h);Fehlzeiten gesamt (h);Status');
  assert.equal(zeilen[1], '2025/26;9B;1. Halbjahr;Adler;Anna;;;20;4,5;0;24,5;');
  assert.equal(zeilen[2], '2025/26;9B;1. Halbjahr;Berg;Ben;;;0;0;0;0;');
  // Anzeige-Link in beiden Ansichten
  const a = await (await req(`/teacher/klassen/${kid}/uebersicht?hj=${encodeURIComponent(HJ)}`)).text();
  assert.match(a, /href="\/teacher\/klassen\/\d+\/uebersicht\.csv\?hj=1\.%20Halbjahr"[^>]*>⬇ CSV-Export/);
  const b = await (await req(`/klassenlehrer/klasse/${kid}?hj=${encodeURIComponent(HJ)}`)).text();
  assert.match(b, /uebersicht\.csv\?hj=1\.%20Halbjahr"[^>]*>⬇ CSV-Export/);
  // ohne Anmeldung kein Zugriff
  const anon = await fetch(`${base}/teacher/klassen/${kid}/uebersicht.csv`, { redirect: 'manual' });
  assert.notEqual(anon.status, 200);
});

test('csvZelle: Trennzeichen, Anführungszeichen und Formel-Schutz', async () => {
  const { csvZelle } = await import('../src/export-halbjahresuebersicht.js');
  assert.equal(csvZelle('a;b'), '"a;b"');
  assert.equal(csvZelle('sag "hi"'), '"sag ""hi"""');
  assert.equal(csvZelle('=SUMME(A1)'), "'=SUMME(A1)");
  assert.equal(csvZelle('@x'), "'@x");
  assert.equal(csvZelle('-3,5'), '-3,5');
  assert.equal(csvZelle(null), '');
});
