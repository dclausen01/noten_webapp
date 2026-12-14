/**
 * CSV-Export der Halbjahresübersicht (Klassenleitung): eine Zeile je Person mit dem zuletzt synchronisierten Stand aller Fächer,
 * Ø Notenschnitt, Fehlzeiten des Halbjahres (Stunden) und Status -- für die Übertragung in ein anderes System.
 * Gleicher Inhalt wie die Bildschirmansicht (ladeHalbjahresuebersicht), also nie die Live-Noten der Fachlehrkräfte.
 * Excel-freundlich: UTF-8 mit BOM, ; als Trennzeichen, Dezimalkomma.
 */

import { ladeHalbjahresuebersicht } from './noten-sync.js';
import { klassenLaufzeit, halbjahrNr, schuljahrDesHalbjahrs } from './klassen-jahre.js';
import { formatNote } from './grade-calc.js';

/** Eine CSV-Zelle: Anführungszeichen bei ; " Zeilenumbruch; Zellen, die wie eine Excel-Formel beginnen, werden entschärft. */
export function csvZelle(v) {
  if (v === null || v === undefined) return '';
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const zahl = (n) => String(Math.round((Number(n) || 0) * 10) / 10).replace('.', ',');
const note = (n) => (n === null || n === undefined ? '' : formatNote(n).replace('.', ','));

/** @returns {string} komplette CSV-Datei (mit BOM) */
export function baueHalbjahresuebersichtCsv(klasse, halbjahr) {
  const { faecher, zeilen, sperren } = ladeHalbjahresuebersicht(klasse, halbjahr);
  const laufzeit = klassenLaufzeit(klasse.id);
  const schuljahr = (laufzeit && schuljahrDesHalbjahrs(laufzeit, halbjahrNr(halbjahr))) || klasse.schuljahr_bezeichnung || '';
  const kopf = [
    'Schuljahr', 'Klasse', 'Halbjahr', 'Nachname', 'Vorname',
    ...faecher.map((f) => f.name),
    'Ø Notenschnitt',
    'Fehlzeiten entschuldigt (h)', 'Fehlzeiten unentschuldigt (h)', 'Fehlzeiten betrieblich (h)', 'Fehlzeiten gesamt (h)',
    'Status',
  ];
  const zeilenCsv = zeilen.map((z) => [
    schuljahr, klasse.name, halbjahr, z.schueler.nachname, z.schueler.vorname,
    ...z.noten.map((n) => note(n.note)),
    note(z.schnitt),
    zahl(z.fehlzeiten.entschuldigt), zahl(z.fehlzeiten.unentschuldigt), zahl(z.fehlzeiten.betrieblich), zahl(z.fehlzeiten.gesamt),
    sperren.get(z.schueler.id) ? 'gesperrt' : '',
  ]);
  return '﻿' + [kopf, ...zeilenCsv].map((r) => r.map(csvZelle).join(';')).join('\n') + '\n';
}
