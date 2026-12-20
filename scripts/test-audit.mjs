#!/usr/bin/env node
/**
 * Voll-Audit der Suche: Zu jeder Seite der Wissensbasis liegen in tests/audit/*.json Fragen in Alltagssprache
 * (mit erwarteter Datei und einem wörtlichen Beleg). Geprüft wird ohne KI, ob der Beleg in dem Kontext steht,
 * den die KI zu dieser Frage bekäme. Steht er dort nicht, kann die Antwort nicht stimmen.
 *
 *   node scripts/test-audit.mjs            Zusammenfassung + Fehlschläge
 *   AUDIT_MIN=85 node scripts/test-audit.mjs   schlägt fehl, wenn die Quote darunter liegt (für npm test)
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createIndex } from '../public/core/rag.js';
import { selectContext } from '../public/core/chat.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'tests', 'audit');
const index = createIndex(JSON.parse(await readFile(path.join(ROOT, 'public/data/index.json'), 'utf8')));
const norm = (s) => String(s).toLowerCase().replace(/[\\*_`#>\[\]()­]/g, '').replace(/\s+/g, ' ').trim();

const cases = [];
for (const f of (await readdir(DIR)).filter((x) => /^[a-z]\.json$/.test(x)).sort()) {
  for (const c of JSON.parse(await readFile(path.join(DIR, f), 'utf8'))) if (c.pfad && c.beleg) cases.push({ ...c, satz: f[0] });
}

const res = { ok: 0, datei: 0, fehl: 0 };
const fails = [];
const byFolder = {};
for (const c of cases) {
  const { hits } = selectContext(index, c.frage, c.frage, []);
  const text = norm(hits.map((h) => h.chunk.t).join('\n'));
  const inDoc = hits.some((h) => h.doc.path === c.pfad || h.doc.path?.endsWith(c.pfad));
  const hasFact = text.includes(norm(c.beleg));
  // „ok“ = die Tatsache steht im Kontext (egal aus welcher Datei); „datei“ = richtige Datei, aber anderer Abschnitt
  const r = hasFact ? 'ok' : inDoc ? 'datei' : 'fehl';
  res[r]++;
  const folder = c.pfad.split('/')[0];
  byFolder[folder] ??= { ok: 0, datei: 0, fehl: 0 };
  byFolder[folder][r]++;
  if (r !== 'ok') fails.push({ r, frage: c.frage, pfad: c.pfad, beleg: c.beleg, abweichend: c.abweichend, top: hits.slice(0, 3).map((h) => h.doc.path) });
}
const n = cases.length;
const pct = (x) => `${Math.round((100 * x) / Math.max(1, n))} %`;
console.log(`Audit: ${n} Fragen zu ${new Set(cases.map((c) => c.pfad)).size} Dateien`);
console.log(`  Tatsache im Kontext:            ${res.ok} (${pct(res.ok)})`);
console.log(`  richtige Datei, anderer Abschnitt: ${res.datei} (${pct(res.datei)})`);
console.log(`  Datei nicht gefunden:           ${res.fehl} (${pct(res.fehl)})`);
for (const [k, v] of Object.entries(byFolder).sort()) {
  const t = v.ok + v.datei + v.fehl;
  console.log(`  ${k.padEnd(30)} ${String(v.ok).padStart(3)}/${String(t).padEnd(3)} ok, ${v.datei} Abschnitt, ${v.fehl} fehlt`);
}
await writeFile(path.join(DIR, 'fehlschlaege.json'), JSON.stringify(fails, null, 1));
if (process.env.AUDIT_SHOW) for (const f of fails.filter((x) => x.r === 'fehl').slice(0, +process.env.AUDIT_SHOW)) console.log(`✗ ${f.frage}  → erwartet ${f.pfad}, bekam ${f.top.join(', ')}`);
const min = +(process.env.AUDIT_MIN || 0);
if (min && (100 * res.ok) / n < min) { console.error(`✗ Quote unter ${min} %`); process.exit(1); }
