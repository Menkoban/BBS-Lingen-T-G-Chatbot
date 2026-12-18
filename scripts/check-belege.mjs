#!/usr/bin/env node
/**
 * Prüft, ob die Fakten der eigenen Ergänzungen (knowledge/09_eigene_ergaenzungen) noch von den aktuellen
 * Quellen gedeckt sind (Zitate in belege.json). Schreibt Abweichungen nach .cache/beleg-warnungen.txt.
 * Aufruf: npm run check
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { existsSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const KB = path.join(ROOT, 'knowledge');
const norm = (s) => s.toLowerCase().replace(/[*_\\]/g, '').replace(/\s+/g, ' ');

let corpus = '';
for (const dir of (await readdir(KB, { withFileTypes: true })).filter((d) => d.isDirectory() && /^(0[0-8]|10)_/.test(d.name))) {
  // Unterordner (z. B. 03_teilzeit_berufsschule/metalltechnik) mit einlesen
  for (const f of await readdir(path.join(KB, dir.name), { recursive: true })) {
    if (f.endsWith('.md')) corpus += norm(await readFile(path.join(KB, dir.name, f), 'utf8'));
  }
}
const belegeFile = path.join(KB, '09_eigene_ergaenzungen', 'belege.json');
const belege = existsSync(belegeFile) ? JSON.parse(await readFile(belegeFile, 'utf8')) : {};
const warnungen = [];
for (const [datei, zitate] of Object.entries(belege)) {
  if (datei.startsWith('_')) continue;
  for (const z of zitate) if (!corpus.includes(norm(z))) warnungen.push(`${datei}: Beleg „${z}“ steht nicht mehr in den Quellen – Angabe prüfen und ggf. anpassen.`);
}
await mkdir(path.join(ROOT, '.cache'), { recursive: true });
await writeFile(path.join(ROOT, '.cache', 'beleg-warnungen.txt'), warnungen.join('\n'));
console.log(warnungen.length ? warnungen.map((w) => `⚠ ${w}`).join('\n') : `✓ Alle Belege der eigenen Ergänzungen sind weiterhin in den Quellen vorhanden.`);
