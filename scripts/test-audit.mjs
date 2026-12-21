#!/usr/bin/env node
/**
 * Voll-Audit der Suche: Zu jeder Seite der Wissensbasis liegen in tests/audit/*.json Fragen in Alltagssprache
 * (mit erwarteter Datei und einem wörtlichen Beleg; optional „auch“ = gleichwertige Belege aus anderen Stellen). Geprüft wird ohne KI, ob der Beleg in dem Kontext steht,
 * den die KI zu dieser Frage bekäme. Steht er dort nicht, kann die Antwort nicht stimmen.
 *
 *   node scripts/test-audit.mjs            Zusammenfassung + Fehlschläge
 *   AUDIT_MIN=85 node scripts/test-audit.mjs   schlägt fehl, wenn die Quote darunter liegt (für npm test)
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createIndex } from '../public/core/rag.js';
import { selectContext } from '../public/core/chat.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'tests', 'audit');
const index = createIndex(JSON.parse(await readFile(path.join(ROOT, 'public/data/index.json'), 'utf8')));
const norm = (s) => String(s).toLowerCase().replace(/[\\*_`#>\[\]()­]/g, '').replace(/\s+/g, ' ').trim();

// Bedeutungs-Vektoren der Abschnitte (public/data/vectors.*) und der Fragen (tests/audit/fragen-vektoren.*), falls vorhanden.
// Fehlende Frage-Vektoren berechnet `AUDIT_EMBED=1 node scripts/test-audit.mjs` (braucht das Modell, einige Minuten).
const DATA = path.join(ROOT, 'public/data');
let qvecs = new Map();
if (existsSync(path.join(DATA, 'vectors.json')) && !process.env.AUDIT_NUR_WORT) {
  const meta = JSON.parse(await readFile(path.join(DATA, 'vectors.json'), 'utf8'));
  index.setVectors(new Int8Array((await readFile(path.join(DATA, 'vectors.bin'))).buffer.slice(0)), meta.dim);
  if (existsSync(path.join(DIR, 'fragen-vektoren.json'))) {
    const qs = JSON.parse(await readFile(path.join(DIR, 'fragen-vektoren.json'), 'utf8'));
    const bin = new Int8Array((await readFile(path.join(DIR, 'fragen-vektoren.bin'))).buffer.slice(0));
    qs.forEach((q, i) => qvecs.set(q, bin.subarray(i * meta.dim, (i + 1) * meta.dim)));
  }
}
const cases = [];
for (const f of (await readdir(DIR)).filter((x) => /^[a-z]\.json$/.test(x)).sort()) {
  for (const c of JSON.parse(await readFile(path.join(DIR, f), 'utf8'))) if (c.pfad && c.beleg && index.docs.some((d) => d.path === c.pfad)) cases.push({ ...c, satz: f[0] });
}

if (process.env.AUDIT_EMBED && index.hasVectors()) {
  const { loadModel, quantize, DIM } = await import('./build-vectors.mjs');
  const missing = [...new Set(cases.map((c) => c.frage).filter((q) => !qvecs.has(q)))];
  if (missing.length) {
    console.log(`Berechne ${missing.length} Frage-Vektoren …`);
    const vecs = await (await loadModel())(missing);
    missing.forEach((q, i) => qvecs.set(q, quantize(vecs[i])));
    const keys = [...qvecs.keys()];
    const out = new Int8Array(keys.length * DIM);
    keys.forEach((q, i) => out.set(qvecs.get(q), i * DIM));
    await writeFile(path.join(DIR, 'fragen-vektoren.bin'), Buffer.from(out.buffer));
    await writeFile(path.join(DIR, 'fragen-vektoren.json'), JSON.stringify(keys));
  }
}
console.log(index.hasVectors() ? `Modus: Wort- + Bedeutungs-Suche (${qvecs.size} Frage-Vektoren)` : 'Modus: nur Wort-Suche');
const res = { ok: 0, datei: 0, fehl: 0 };
const fails = [];
const byFolder = {};
for (const c of cases) {
  const { hits } = selectContext(index, c.frage, c.frage, [], { qvec: qvecs.get(c.frage) || null });
  // Wie im echten Prompt: Seitentitel und Abschnitts-Überschrift gehören zum Kontext, den die KI sieht
  const text = norm(hits.map((h) => `${h.doc.title}\n${h.chunk.h || ''}\n${h.chunk.t}`).join('\n'));
  const inDoc = hits.some((h) => h.doc.path === c.pfad || h.doc.path?.endsWith(c.pfad));
  // „auch“: weitere zulässige Belege – dieselbe Auskunft steht (einzeln geprüft, 21.12.2026) wörtlich in einer anderen Datei/Stelle
  const hasFact = [c.beleg, ...(c.auch || [])].some((b) => text.includes(norm(b)));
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
