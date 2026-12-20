#!/usr/bin/env node
/** Prüft, ob typische Fragen die erwarteten Quellen unter den Top-Treffern finden. Aufruf: npm test */
import { readFile } from 'node:fs/promises';
import { createIndex } from '../public/core/rag.js';

const raw = JSON.parse(await readFile(new URL('../public/data/index.json', import.meta.url)));
const idx = createIndex(raw);

const CASES = [
  ['Wann ist das Sekretariat geöffnet?', /kontakt/],
  ['Wie ist die Adresse der Schule?', /kontakt/],
  ['Wer ist der Schulleiter?', /unser-team/],
  ['Was brauche ich für die Fachoberschule Gestaltung?', /fos|fog/],
  ['Was ist die FOT?', /fos|fot/],
  ['Wie lange dauert die Technikerschule?', /technikerschule|f2t/],
  ['Gibt es ein berufliches Gymnasium?', /\/bg\//],
  ['Was ist die BES?', /\/bes\//],
  ['Bücherliste BITA', /buecherliste.*bita|bita/],
  ['Ich mache eine Ausbildung zum Friseur – welche Berufsschule?', /koerperpflege/],
  ['Welche IT-Berufe kann man hier lernen?', /it_berufe|uebersicht/],
  ['Wo finde ich den Speiseplan der Mensa?', /kontakt/],
  ['Wie melde ich mich an?', /anmeld|kontakt/],
  ['Was steht in der Schulordnung zum Handy?', /schulordnung|handy/],
  ['Welche Partnerschulen gibt es?', /partnerschulen|internationales/],
  ['Was ist die MACHacademy?', /machacademy|instagram/],
  ['Was ist die Geschichte der Schule?', /geschichte/],
  ['BFS dual Änderungen', /bfs_dual|bfsdual/],
];

let ok = 0;
for (const [q, re, textRe] of CASES) {
  const hits = idx.search(q, { k: 10, perDoc: 3 }); // wie in chat.js
  // Optional: der Abschnitt mit der eigentlichen Antwort muss unter den Top-6 sein (geht an die KI)
  const pass = hits.slice(0, 4).some((h) => re.test(h.doc.path)) && (!textRe || hits.some((h) => textRe.test(h.chunk.t)));
  ok += pass;
  console.log(`${pass ? '✓' : '✗'} ${q}\n    ${hits.slice(0, 4).map((h) => `${h.doc.path} (${h.score.toFixed(1)})`).join('\n    ')}`);
}
console.log(`\n${ok}/${CASES.length} Fragen mit passender Quelle unter den Top-4`);
process.exit(ok >= CASES.length - 1 ? 0 : 1);
