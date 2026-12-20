#!/usr/bin/env node
/**
 * Bedeutungs-Suche: berechnet zu jedem Abschnitt des Suchindex einen Bedeutungs-Vektor (Modell bge-m3, mehrsprachig).
 * Damit findet Tegel auch Stellen, die andere Wörter benutzen als die Frage („krank abmelden“ ↔ „Krankmeldung“).
 * Läuft nach dem Index-Bau (npm run index). Schon berechnete Abschnitte werden wiederverwendet (Abgleich über Prüfsumme),
 * deshalb ist nur der erste Lauf langsam (einige Minuten). Schlägt etwas fehl, bleibt die Wort-Suche allein aktiv.
 *
 * Ausgabe: public/data/vectors.bin (ein Byte je Zahl, 1024 je Abschnitt) + public/data/vectors.json (Prüfsummen, Stand).
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'public', 'data');
export const DIM = 1024;
export const SCALE = 400; // Werte liegen fast immer unter 0,3 → ×400 nutzt den Bereich −127…127 gut aus
export const MODEL = 'Xenova/bge-m3';
export const CALIBRATION = 'Wie melde ich mich krank, wenn ich nicht zur Schule kommen kann?';
export const embedText = (doc, c) => `${doc.title}${c.h ? ` › ${c.h}` : ''}\n${c.t}`.slice(0, 1800);
export const quantize = (v) => Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * SCALE))));

export async function loadModel() {
  const { pipeline } = await import('@huggingface/transformers');
  const ex = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
  return async (texts) => {
    const out = [];
    for (let i = 0; i < texts.length; i += 8) {
      const o = await ex(texts.slice(i, i + 8), { pooling: 'cls', normalize: true });
      for (let j = 0; j < o.dims[0]; j++) out.push(o.data.slice(j * DIM, (j + 1) * DIM));
    }
    return out;
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const index = JSON.parse(await readFile(path.join(DATA, 'index.json'), 'utf8'));
    const texts = index.chunks.map((c) => embedText(index.docs[c.d], c));
    const hashes = texts.map((t) => createHash('sha1').update(t).digest('hex').slice(0, 16));
    // Vorhandene Vektoren wiederverwenden
    const known = new Map();
    if (existsSync(path.join(DATA, 'vectors.json')) && existsSync(path.join(DATA, 'vectors.bin'))) {
      const old = JSON.parse(await readFile(path.join(DATA, 'vectors.json'), 'utf8'));
      const bin = new Int8Array((await readFile(path.join(DATA, 'vectors.bin'))).buffer.slice(0));
      if (old.model === MODEL && old.dim === DIM && old.scale === SCALE) old.hashes.forEach((h, i) => known.set(h, bin.subarray(i * DIM, (i + 1) * DIM)));
    }
    const todo = [...new Set(hashes.filter((h) => !known.has(h)))];
    const firstAt = new Map(); hashes.forEach((h, i) => { if (!firstAt.has(h)) firstAt.set(h, i); });
    let embed = null;
    if (todo.length || !known.size) {
      console.log(`Bedeutungs-Vektoren: ${todo.length} neue Abschnitte (von ${texts.length}) …`);
      embed = await loadModel();
      for (let i = 0; i < todo.length; i += 64) {
        const part = todo.slice(i, i + 64);
        const vecs = await embed(part.map((h) => texts[firstAt.get(h)]));
        part.forEach((h, j) => known.set(h, quantize(vecs[j])));
        if (i % 320 === 0 && i) console.log(`  ${i}/${todo.length}`);
      }
    }
    const out = new Int8Array(texts.length * DIM);
    hashes.forEach((h, i) => out.set(known.get(h), i * DIM));
    // Eich-Vektor: Der Server bettet denselben Satz ein und vergleicht (zeigt, ob Server-Modell und dieses Modell zusammenpassen)
    let calibration = null;
    const prev = existsSync(path.join(DATA, 'vectors.json')) ? JSON.parse(await readFile(path.join(DATA, 'vectors.json'), 'utf8')) : null;
    if (prev?.calibration && prev.model === MODEL && !embed) calibration = prev.calibration;
    else calibration = [...quantize((await (embed || await loadModel())([CALIBRATION]))[0])];
    await writeFile(path.join(DATA, 'vectors.bin'), Buffer.from(out.buffer));
    await writeFile(path.join(DATA, 'vectors.json'), JSON.stringify({ model: MODEL, dim: DIM, scale: SCALE, built: index.built, count: texts.length, calibration, hashes }));
    console.log(`✓ ${texts.length} Bedeutungs-Vektoren → public/data/vectors.bin (${Math.round(out.length / 1024)} KB, ${todo.length} neu berechnet)`);
  } catch (err) {
    // Ohne passende Vektoren arbeitet der Server mit der Wort-Suche weiter (er prüft den Stand gegen den Index)
    console.error(`⚠ Bedeutungs-Vektoren konnten nicht erzeugt werden: ${err.message}. Die Wort-Suche bleibt aktiv.`);
    await rm(path.join(DATA, 'vectors.json'), { force: true });
  }
}
