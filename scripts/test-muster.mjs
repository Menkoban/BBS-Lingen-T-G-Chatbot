#!/usr/bin/env node
/**
 * Mustertest der Suche (kostenlos, ohne KI): stellt zu JEDEM Ausbildungsberuf und JEDER Schulform viele
 * Fragevarianten (umgangssprachlich, Tippfehler, zusammengesetzte Wörter, Kurzformen) und prüft, ob die passende
 * Seite bei den Abschnitten landet, die die KI bekommt. Zeigt Fehlermuster je Variante.  Aufruf: npm run test:muster
 */
import { readFile } from 'node:fs/promises';
import { createIndex } from '../public/core/rag.js';
import { selectContext } from '../public/core/chat.js';

const index = createIndex(JSON.parse(await readFile(new URL('../public/data/index.json', import.meta.url))));
const docs = index.docs.filter((d) => /^(03_teilzeit_berufsschule|04_vollzeit)\/[^/]+\/(tz|vz)-/.test(d.path) || /it_berufe\/(it-|kaufmann)/.test(d.path));

/** Kurzname aus dem Titel: „Elektroniker/-in für Betriebstechnik“ → „Elektroniker für Betriebstechnik“ */
const simple = (t) => t.replace(/&shy;/g, '').replace(/\s*\/\s*-?in(nen)?\b/gi, '').replace(/\s*\/\s*\w+in\b/gi, '').replace(/\*r|\*in/g, '')
  .replace(/\(.*?\)/g, '').replace(/^[A-Z0-9]{2,5}\d?(-S)?,? ?– ?/, '').replace(/ – .*$/, (m) => (m.length < 40 ? m.replace(' – ', ' ') : '')).replace(/\s+/g, ' ').trim();
/** Tippfehler: zwei Buchstaben im längsten Wort vertauschen bzw. einen weglassen */
const longest = (s) => s.split(/[\s/-]+/).sort((a, b) => b.length - a.length)[0];
const swap = (s) => { const w = longest(s); const i = Math.floor(w.length / 2); return s.replace(w, w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1)); };
const drop = (s) => { const w = longest(s); const i = Math.floor(w.length / 2); return s.replace(w, w.slice(0, i) + w.slice(i + 1)); };

const VARIANTS = {
  'normal': (n) => `Was ist ${n}?`,
  'klein, ohne Satzzeichen': (n) => `${n.toLowerCase()} infos`,
  'Dauer': (n) => `Wie lange dauert ${n}?`,
  'Voraussetzungen (brauche)': (n) => `was brauche ich für ${n}`,
  'umgangssprachlich': (n) => `kann man bei euch ${n} machen`,
  'Tippfehler (vertauscht)': (n) => `Was ist ${swap(n)}?`,
  'Tippfehler (Buchstabe fehlt)': (n) => `infos zu ${drop(n).toLowerCase()}`,
  'nur Stichwort': (n) => n,
};
const res = Object.fromEntries(Object.keys(VARIANTS).map((k) => [k, { ok: 0, n: 0, miss: [] }]));
for (const d of docs) {
  const name = simple(d.title);
  if (name.length < 4) continue;
  for (const [k, f] of Object.entries(VARIANTS)) {
    const q = f(name);
    const { hits } = selectContext(index, q, q, []);
    const pos = hits.findIndex((h) => h.doc.path === d.path);
    res[k].n++;
    if (pos >= 0 && pos < 4) res[k].ok++; else res[k].miss.push(`${q}  →  erwartet ${d.path.split('/').slice(-2).join('/')}, bekam ${hits.slice(0, 2).map((h) => h.doc.path.split('/').pop()).join(', ')}`);
  }
}
let total = 0; let okAll = 0;
for (const [k, r] of Object.entries(res)) { total += r.n; okAll += r.ok; console.log(`${String(r.ok).padStart(3)}/${r.n}  ${k}`); }
console.log(`\nGesamt: ${okAll}/${total} (${Math.round(100 * okAll / total)} %) – ${docs.length} Berufe/Schulformen × ${Object.keys(VARIANTS).length} Varianten`);
if (process.argv.includes('--details')) for (const [k, r] of Object.entries(res)) { console.log(`\n== ${k}`); r.miss.slice(0, 12).forEach((m) => console.log('  ', m)); }
process.exit(okAll / total >= 0.9 ? 0 : 1);
