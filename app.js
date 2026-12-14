/**
 * Fastify-Builder. Exportiert `buildApp()` (für Tests) und
 * `start()` (für den normalen Plesk-Start).
 *
 * Plesk-Node.js ruft diese Datei direkt auf — kein gunicorn, kein Proxy.
 *
 * ENV-Variablen:
 *   PORT        – Server-Port (Plesk setzt das selbst, Default 3000)
 *   HOST        – Default 0.0.0.0
 *   SECRET      – Session-Secret (in Produktion ZWINGEND setzen, ≥32 Zeichen)
 *   DB_PFAD     – Pfad zur SQLite-Datei (Default: data/noten.sqlite3)
 *   PUBLIC_URL  – Basis-URL für Einladungslinks (Default: http(s)://Host:Port)
 *   NODE_ENV    – 'production' für Cookie-Secure, kompakteres Logging
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import fastify from 'fastify';
import fastifyCookie from '@fastify/cookie';
import fastifySession from '@fastify/session';
import fastifyFormbody from '@fastify/formbody';
import fastifyStatic from '@fastify/static';
import ejs from 'ejs';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';

import { getDb, closeDb } from './src/db.js';
import { ssoConfig } from './src/sso.js';
import { authPreHandler, SESSION_COOKIE, istIrgendeineKlassenleitung } from './src/auth.js';
import { SqliteSessionStore } from './src/auth/sqlite-session-store.js';
import {
  HALBJAHRE, NOTE_TYPEN, FEHLZEIT_TYPEN, formatNote, formatNoteG,
} from './src/grade-calc.js';
import { formatZeitLokal, jsonFuerSkript, baueEinladungsMailtoLink } from './src/format.js';
import { klassenSchuljahrText } from './src/klassen-jahre.js';
import authRoutes from './src/routes/auth.js';
import rechtlichesRoutes from './src/routes/rechtliches.js';
import notenschluesselRoutes from './src/routes/notenschluessel.js';
import hilfeRoutes from './src/routes/hilfe.js';
import apiV1Routes from './src/routes/api-v1.js';
import apiSchluesselRoutes from './src/routes/api-schluessel.js';
import { hinweiseFuer as notenschluesselHinweiseFuer, klassenWechselHinweiseFuer } from './src/notenschluessel.js';
import { aktuellesSchuljahrBezeichnung, pruefeSchuljahrEinmalProTag } from './src/schuljahre-auto.js';
import { pruefePapierkorbEinmalProTag } from './src/papierkorb.js';
import { starteBackupPlaner } from './src/backup/backup.js';
import adminRoutes from './src/routes/admin.js';
import adminApiRoutes from './src/routes/admin-api.js';
import teacherRoutes from './src/routes/teacher.js';
import klassenlehrerRoutes from './src/routes/klassenlehrer.js';
import exportRoutes from './src/routes/export.js';
import sitzplanRoutes from './src/routes/sitzplan.js';
import funktionenRoutes from './src/routes/funktionen.js';
import feedbackRoutes from './src/routes/feedback.js';
import startRoutes from './src/routes/start.js';
import ssoRoutes from './src/routes/sso.js';
import apiExternRoutes from './src/routes/api-extern.js';
import { erfasse as erfasseAktivitaet, erfasseFunktion, funktionFuerAnfrage, starteTimer as starteAktivitaetTimer, stoppeTimer as stoppeAktivitaetTimer } from './src/aktivitaet.js';
import { funktionenFuer } from './src/funktionen.js';
import { feedbackZahlen } from './src/feedback.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === 'production';
const SECRET = process.env.SECRET || (isProd ? null : crypto.randomBytes(32).toString('hex'));
const PUBLIC_URL = process.env.PUBLIC_URL || null;

if (!SECRET) {
  console.error('FEHLER: ENV-Variable SECRET muss in Produktion gesetzt sein (mind. 32 Zeichen).');
  process.exit(1);
}

// Cache-Busting fürs CSS: Browser (und ggf. ein vorgeschalteter Proxy)
// dürfen /static/-Dateien beliebig lange cachen — ohne Versions-Query
// bekämen Nutzer/innen nach einem Deploy sonst so lange die ALTE CSS-Datei
// aus dem Cache, bis sie manuell hart neu laden (genau das führte dazu,
// dass neue Styles wie die Start-Kacheln nach dem Deploy unsichtbar
// blieben). Der Hash wird einmal beim Start aus dem tatsächlichen
// Dateiinhalt berechnet, ändert sich also automatisch bei jedem Deploy mit
// geänderter CSS-Datei.
let cssVersion = 'dev';
try {
  const cssInhalt = readFileSync(path.join(__dirname, 'static', 'css', 'app.css'));
  cssVersion = crypto.createHash('sha1').update(cssInhalt).digest('hex').slice(0, 10);
} catch { /* static/css/app.css sollte immer vorhanden sein — Fallback bleibt 'dev' */ }
// Ebenso fürs Skript der Touch-Notenauswahl (static/js/noten-picker.js) und das Suchfeld über Auswahllisten (static/js/select-filter.js).
let jsVersion = 'dev';
try {
  jsVersion = crypto.createHash('sha1')
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'noten-picker.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'select-filter.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'ui-menues.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'speicher-status.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'bestaetigen.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'klausur-statistik.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'notenspiegel.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'klausur-genehmigung.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'punkte-rechnen.js')))
    .update(readFileSync(path.join(__dirname, 'static', 'js', 'suche.js')))
    .digest('hex').slice(0, 10);
} catch { /* Fallback bleibt 'dev' */ }

// Versionsnummer + Release-Datum für die Fußzeile (siehe
// views/partials/layout.ejs), aus package.json ausgelesen -- das ist die
// einzige Stelle, an der beide gepflegt werden. Kein Automatismus aus der
// Commit-Historie (die folgt keiner strikten feat:/fix:-Konvention): bei
// jeder Änderung von Hand hochzählen, Minor bei einer neuen Fähigkeit (Patch
// zurück auf 0), Patch bei Fixes/Anpassungen/Chores -- UND releaseDate auf
// das Datum dieser Änderung setzen (siehe CHANGELOG.md für die laufende
// Historie). 0.x.y, solange die App aktiv weiterwächst.
let appVersion = null;
let appReleaseDate = null;
try {
  const pkg = JSON.parse(readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  appVersion = pkg.version || null;
  appReleaseDate = pkg.releaseDate || null;
} catch { /* package.json sollte immer vorhanden sein — Fallback bleibt null (Footer blendet dann aus) */ }

export async function buildApp(opts = {}) {
  const app = fastify({
    logger: opts.logger ?? (isProd
      ? { level: 'info' }
      : { level: 'debug' }),
    bodyLimit: 2 * 1024 * 1024,
    // Hinter Plesks nginx/Passenger terminiert ein Proxy TLS – damit Fastify
    // Protokoll/Host korrekt aus X-Forwarded-* ableitet.
    trustProxy: true,
  });

  // Sicherheits-Header für jede Antwort der Anwendung (auch statische Dateien unter /static):
  // - nosniff: Browser raten keinen anderen Inhaltstyp (z. B. hochgeladener Text als Skript).
  // - Referrer-Policy: Adressen (mit Klassen-/Schüler-IDs) gehen nicht an fremde Seiten.
  // - HSTS: Browser nutzen die Seite ein Jahr lang nur noch per HTTPS (nur über HTTPS gesendet).
  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Referrer-Policy', 'same-origin');
    if (request.protocol === 'https') reply.header('Strict-Transport-Security', 'max-age=31536000');
    return payload;
  });

  await app.register(fastifyCookie);
  await app.register(fastifySession, {
    secret: SECRET,
    cookieName: SESSION_COOKIE,
    // SQLite statt des Default-In-Memory-Stores, damit eine Anmeldung einen
    // Neustart des Node-Prozesses übersteht (siehe sqlite-session-store.js).
    store: new SqliteSessionStore(getDb()),
    cookie: {
      secure: isProd,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 12, // 12 h ohne "Angemeldet bleiben" (siehe routes/auth.js)
    },
    saveUninitialized: false,
  });
  await app.register(fastifyFormbody);
  await app.register(fastifyStatic, {
    root: path.join(__dirname, 'static'),
    prefix: '/static/',
  });

  // EJS-View-Engine registrieren, ohne @fastify/view (Plesk-Node-Workaround).
  // Wir lesen das Layout manuell und binden den Body ein.
  app.decorateReply('viewEjs', async function(template, data) {
    // Aufrufer übergeben den Namen mal mit, mal ohne '.ejs' – normalisieren,
    // sonst entsteht 'setup.ejs.ejs' → ENOENT → 500.
    const rel = template.endsWith('.ejs') ? template : template + '.ejs';
    const tplPath = path.join(__dirname, 'views', rel);
    const layoutPath = path.join(__dirname, 'views', 'partials', 'layout.ejs');
    const body = await ejs.renderFile(tplPath, { ...(this.locals || {}), ...(data || {}) }, { async: true });
    let html;
    try {
      const layoutTpl = await readFile(layoutPath, 'utf8');
      html = await ejs.render(layoutTpl, { ...(this.locals || {}), ...(data || {}), body }, { async: true });
    } catch (e) {
      // Falls kein Layout (z. B. error.ejs): nur Body
      html = body;
    }
    this.type('text/html; charset=utf-8');
    this.send(html);
  });

  // Flash-Messages: in der Session gepuffert, überleben den Redirect,
  // werden beim nächsten Request angezeigt und geleert.
  app.decorateRequest('flash', function (type, message) {
    this.session.flash = this.session.flash || [];
    this.session.flash.push({ type, message });
  });

  // DB initialisieren
  getDb();

  pruefeSchuljahrEinmalProTag(); // ein neues Schuljahr (1. August) wird ohne Zutun der Administration angelegt
  pruefePapierkorbEinmalProTag(); // Klassen, deren 30-Tage-Frist im Papierkorb abgelaufen ist, werden endgültig gelöscht
  app.addHook('preHandler', authPreHandler);

  // Nutzungsstatistik (Admin → Aktivität): nur ein Zähler je Person/Tag/Stunde, keine Adressen oder Inhalte.
  starteAktivitaetTimer();
  app.addHook('onClose', async () => stoppeAktivitaetTimer());
  app.addHook('onResponse', async (request, reply) => {
    if (!request.user || reply.statusCode >= 400) return;
    const pfad = request.url.split('?')[0];
    if (pfad.startsWith('/static/') || pfad === '/hilfe/suche') return; // Dateien und Live-Suche sind keine „Nutzung“
    erfasseAktivitaet(request.user.id, { eingabe: !['GET', 'HEAD', 'OPTIONS'].includes(request.method) });
    // Welche Funktion wurde benutzt? (anonym, nur je Profil und Tag -- siehe src/aktivitaet.js)
    erfasseFunktion(request.user.id, funktionFuerAnfrage(request.method, request.routeOptions?.url));
  });

  app.addHook('preHandler', (request, reply, done) => {
    reply.locals = reply.locals || {};
    reply.locals.appName = 'Notenverwaltung';
    reply.locals.aktuellerPfad = request.url.split('?')[0]; // für die Markierung der aktuellen Seite in der Leiste
    reply.locals.now = new Date();
    reply.locals.PUBLIC_URL = PUBLIC_URL;
    pruefePapierkorbEinmalProTag(); // einmal am Tag: abgelaufene Klassen im Papierkorb endgültig löschen
    pruefeSchuljahrEinmalProTag(); // läuft der Server über den 1. August hinweg, wird das neue Schuljahr beim nächsten Aufruf angelegt
    reply.locals.aktuellesSchuljahr = aktuellesSchuljahrBezeichnung();
    reply.locals.cssVersion = cssVersion;
    reply.locals.jsVersion = jsVersion;
    reply.locals.appVersion = appVersion;
    reply.locals.appReleaseDate = appReleaseDate;
    // Geteilte Anzeige-Konstanten/-Helfer für alle Templates verfügbar machen.
    reply.locals.HALBJAHRE = HALBJAHRE;
    reply.locals.NOTE_TYPEN = NOTE_TYPEN;
    reply.locals.FEHLZEIT_TYPEN = FEHLZEIT_TYPEN;
    reply.locals.formatNote = formatNote;
    reply.locals.formatNoteG = formatNoteG;
    reply.locals.formatZeitLokal = formatZeitLokal;
    // Pflicht für JSON in einem <script>-Block (siehe src/format.js) —
    // JSON.stringify() allein lässt sich mit "</script>" aushebeln.
    reply.locals.jsonFuerSkript = jsonFuerSkript;
    reply.locals.klassenSchuljahrText = klassenSchuljahrText;
    reply.locals.baueEinladungsMailtoLink = baueEinladungsMailtoLink;
    // Nav-Link "Einladungen" (extern Lehrkräfte einladen) nur für Admin
    // und Klassenleitung — einmal pro Request berechnet statt in der
    // Layout-Vorlage selbst eine DB-Abfrage zu brauchen.
    reply.locals.kannEinladen = request.user ? istIrgendeineKlassenleitung(request.user) : false;
    // Eigene Funktionsauswahl (src/funktionen.js): steuert, welche Menüpunkte/Reiter/Kacheln sichtbar sind. Klassenleitung erscheint
    // von selbst, sobald man als Klassenleitung eingetragen ist.
    reply.locals.funktionen = request.user ? funktionenFuer(request.user) : null;
    reply.locals.feedbackNeu = request.user?.isAdmin && request.method === 'GET' ? (() => { try { return feedbackZahlen().neu; } catch { return 0; } })() : 0;
    if (reply.locals.funktionen && reply.locals.kannEinladen && !request.user.isAdmin) reply.locals.funktionen.klassenleitung = true;
    // Link "Lehrerkalender" in der Navigation, sobald LEHRERKALENDER_URL gesetzt
    // ist — dank SSO ohne zweite Anmeldung (siehe src/sso.js).
    reply.locals.kalenderUrl = ssoConfig().kalenderUrl || null;
    // Hinweis "Notenschlüssel wurde geändert" (Banner im Layout), solange die Person ihn nicht angesehen/bestätigt hat.
    reply.locals.notenschluesselHinweise = [];
    reply.locals.klassenWechselHinweise = [];
    reply.locals.currentPath = request.url.split('#')[0];
    if (request.user && request.method === 'GET' && !request.url.startsWith('/static')) {
      try { reply.locals.notenschluesselHinweise = notenschluesselHinweiseFuer(request.user); } catch { /* Hinweis ist optional */ }
      try { reply.locals.klassenWechselHinweise = klassenWechselHinweiseFuer(request.user); } catch { /* Hinweis ist optional */ }
    }
    // Embed-Modus: laeuft diese Seite in einem <iframe> (z. B. im
    // Lehrerkalender)? Erkennung ueber den Fetch-Metadata-Header
    // Sec-Fetch-Dest, den Browser bei JEDER Navigation innerhalb eines
    // Iframes automatisch mitschicken (auch bei internen Links, nicht nur
    // beim ersten Laden) — kein Query-Parameter noetig, der bei jedem Link
    // mitgefuehrt werden muesste, und nichts, das ueber die Session hinweg
    // "kleben bleibt", wenn dieselbe Person die App spaeter normal in einem
    // eigenen Tab oeffnet. Layout blendet damit Kopfzeile/Fusszeile aus, siehe
    // views/partials/layout.ejs.
    reply.locals.embed = request.headers['sec-fetch-dest'] === 'iframe';
    // Nur den bekannten Lehrerkalender als Einbetter zulassen (statt wie
    // bisher gar keine Einschraenkung) — sobald LEHRERKALENDER_URL gesetzt
    // ist. Ohne die Variable bleibt das Verhalten unveraendert (offen).
    if (reply.locals.kalenderUrl) {
      reply.header('Content-Security-Policy', `frame-ancestors 'self' ${reply.locals.kalenderUrl}`);
    }
    const pending = request.session?.flash;
    reply.locals.flash = pending && pending.length ? pending : null;
    if (pending && pending.length) request.session.flash = [];
    done();
  });

  // PWA: Manifest und Service Worker (Installation als App, siehe views/partials/layout.ejs). Der Service Worker
  // muss unter "/" liegen, damit sein Geltungsbereich die ganze App umfasst; beides ist ohne Anmeldung abrufbar.
  const pwaDatei = (name) => readFileSync(path.join(__dirname, 'static', 'pwa', name));
  app.get('/manifest.webmanifest', async (request, reply) => reply
    .type('application/manifest+json; charset=utf-8').header('Cache-Control', 'no-cache').send(pwaDatei('manifest.webmanifest')));
  // Symbole unter den festen Pfaden, die iOS/Browser von sich aus abfragen, wenn kein <link> greift
  // (iOS: apple-touch-icon[-precomposed].png für den Home-Bildschirm, Browser: favicon.ico).
  const symbol = (datei) => readFileSync(path.join(__dirname, 'static', 'icons', datei));
  for (const [route, datei] of [['/apple-touch-icon.png', 'apple-touch-icon.png'], ['/apple-touch-icon-precomposed.png', 'apple-touch-icon.png'], ['/favicon.ico', 'icon-192.png']]) {
    app.get(route, async (request, reply) => reply.type('image/png').header('Cache-Control', 'public, max-age=86400').send(symbol(datei)));
  }
  app.get('/sw.js', async (request, reply) => reply
    .type('text/javascript; charset=utf-8').header('Cache-Control', 'no-cache').header('Service-Worker-Allowed', '/').send(pwaDatei('sw.js')));

  // Index → Login / Setup / Rolle
  app.get('/', async (request, reply) => {
    const userCount = getDb().prepare('SELECT COUNT(*) AS c FROM users').get().c;
    if (!request.user) {
      if (userCount === 0) return reply.redirect('/setup');
      return reply.redirect('/login');
    }
    if (request.user.isAdmin) return reply.redirect('/admin');
    return reply.redirect('/start');
  });

  await app.register(authRoutes, { prefix: '' });
  await app.register(rechtlichesRoutes, { prefix: '' });
  await app.register(notenschluesselRoutes, { prefix: '' });
  await app.register(hilfeRoutes, { prefix: '' });
  await app.register(apiSchluesselRoutes, { prefix: '' });
  await app.register(apiV1Routes, { prefix: '/api/v1' });
  await app.register(adminRoutes, { prefix: '/admin' });
  await app.register(adminApiRoutes, { prefix: '/admin' });
  await app.register(funktionenRoutes, { prefix: '' });
  await app.register(feedbackRoutes, { prefix: '' });
  await app.register(startRoutes, { prefix: '/start' });
  await app.register(teacherRoutes, { prefix: '/teacher' });
  await app.register(sitzplanRoutes, { prefix: '/teacher' });
  await app.register(klassenlehrerRoutes, { prefix: '/klassenlehrer' });
  await app.register(exportRoutes, { prefix: '/export' });
  // Single Sign-on + Lese-Schnittstelle für den Lehrerkalender (src/sso.js).
  await app.register(ssoRoutes, { prefix: '/sso' });
  await app.register(apiExternRoutes, { prefix: '/api/extern' });

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).viewEjs('error', { code: 404, message: 'Seite nicht gefunden.' });
  });

  app.setErrorHandler((err, request, reply) => {
    app.log.error({ err, url: request.url }, 'Request-Fehler');
    if (reply.sent) return;
    if (request.headers.accept && request.headers.accept.includes('application/json')) {
      return reply.code(500).send({ error: 'server error' });
    }
    reply.code(500).viewEjs('error', { code: 500, message: 'Interner Serverfehler.' });
  });

  return app;
}

async function start() {
  const app = await buildApp();
  const portEnv = process.env.PORT;
  const HOST = process.env.HOST || '0.0.0.0';
  // Plesk/Passenger übergibt PORT häufig als Unix-Socket-PFAD (keine Zahl).
  // parseInt() würde das in NaN→3001 verwandeln → Passenger erreicht die App
  // nicht → 504. Deshalb numerisch vs. Socket-Pfad unterscheiden.
  const listenOpts = /^\d+$/.test(portEnv ?? '')
    ? { port: Number(portEnv), host: HOST }
    : portEnv
      ? { path: portEnv }
      : { port: 3001, host: HOST };
  try {
    const address = await app.listen(listenOpts);
    app.log.info(`Notenverwaltung läuft auf ${address}`);
    const stoppePlaner = starteBackupPlaner();
    // Sauber beenden (Passenger/Plesk schickt SIGTERM): offene Anfragen abschließen und die Datenbank schließen --
    // dabei wird das Write-Ahead-Log in die Datenbankdatei eingearbeitet, statt als -wal-Datei liegen zu bleiben.
    let beendet = false;
    const beende = async (signal) => {
      if (beendet) return;
      beendet = true;
      app.log.info(`${signal} empfangen -- beende die Anwendung`);
      stoppePlaner();
      try { await app.close(); } catch (e) { app.log.error(e); }
      try { closeDb(); } catch (e) { app.log.error(e); }
      process.exit(0);
    };
    process.once('SIGTERM', () => beende('SIGTERM'));
    process.once('SIGINT', () => beende('SIGINT'));
  } catch (e) {
    app.log.error(e);
    process.exit(1);
  }
}

// Plesk/Passenger lädt diese Datei über einen eigenen node-loader.js per
// require() – dabei stimmt process.argv[1] nie mit dieser Datei überein,
// ein import.meta.url-Vergleich schlägt unter Passenger also IMMER fehl
// und start() würde nie aufgerufen (→ Passenger-Timeout, kein Listener).
// Tests setzen NODE_ENV=test, bevor sie buildApp() selbst aufrufen – das
// ist der einzige Fall, in dem hier kein automatischer Start passieren darf.
if (process.env.NODE_ENV !== 'test') {
  start();
}
