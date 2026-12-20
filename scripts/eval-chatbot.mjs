#!/usr/bin/env node
/**
 * Großer Praxistest: stellt alle Fragen aus tests/fragen.json dem echten Chatbot (Suche + KI)
 * und prüft die Antworten automatisch gegen die erwarteten Fakten.
 *
 *   npm run eval                         → kostenloses Modell ohne Schlüssel (1 Antwort / 45 s, ca. 80 min)
 *   LLM_CHAIN=github GITHUB_TOKEN=… EVAL_DELAY_MS=0 npm run eval   → mit Schlüssel in wenigen Minuten
 *
 * Optionen (Umgebungsvariablen):
 *   EVAL_FILE      Fragenkatalog (Standard: tests/fragen.json)
 *   EVAL_OUT       Ergebnisdatei  (Standard: tests/ergebnisse.json) – bereits beantwortete Fragen werden übersprungen
 *   EVAL_DELAY_MS  Pause zwischen KI-Anfragen (Standard: 46000 wegen des Gratis-Limits)
 *   EVAL_ONLY      Komma-getrennte IDs, z. B. "C04,D11"
 *   EVAL_API       Statt lokal den laufenden Server fragen (komplette Kette inkl. Workers AI, Speicher, Zeitbudget),
 *                  z. B. https://chat-test.seminar-bbs-os.workers.dev/api/chat
 *                  Der Server erlaubt 30 Fragen / 5 min pro Absender → EVAL_DELAY_MS=11000 verwenden.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createIndex } from '../public/core/rag.js';
import { answer } from '../public/core/chat.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FILE = path.resolve(ROOT, process.env.EVAL_FILE || 'tests/fragen.json');
const OUT = path.resolve(ROOT, process.env.EVAL_OUT || 'tests/ergebnisse.json');
const DELAY = Number(process.env.EVAL_DELAY_MS ?? 46000);
const env = { LLM_CHAIN: 'ovh,pollinations', LLM_TIMEOUT_MS: 60000, ...process.env };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Typografische Varianten vereinheitlichen (geschützte Leerzeichen, Bindestrich-Varianten wie „77046‑930“)
const norm = (s) => String(s || '').toLowerCase()
  .replace(/[\u202f\u00a0\u2009]/g, ' ').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\*\*/g, '');
/** "a|b|c" → true, wenn eine Variante (ohne Groß-/Kleinschreibung) im Text vorkommt */
const has = (text, alts) => alts.split('|').some((a) => norm(text).includes(norm(a).trim()));
const matchesRegex = (text, pattern) => new RegExp(pattern, 'i').test(norm(text));

function grade(q, r) {
  const text = r.answer;
  if (q.typ === 'negativ') {
    const forbidden = (q.verboten || []).filter((p) => matchesRegex(text, p));
    const ok = !forbidden.length && (r.mode === 'none' || (q.erwartet || []).some((e) => has(text, e)));
    return { note: ok ? 'OK' : 'FEHLER', found: [], missing: forbidden.map((f) => `verboten: ${f}`) };
  }
  // Auch bei normalen Fragen: ausdrücklich falsche Aussagen (verboten) führen zu FEHLER
  const wrong = (q.verboten || []).filter((p) => matchesRegex(text, p));
  if (wrong.length) return { note: 'FEHLER', found: [], missing: wrong.map((f) => `verboten: ${f}`) };
  const found = q.erwartet.filter((e) => has(text, e));
  const missing = q.erwartet.filter((e) => !has(text, e));
  let note = found.length === q.erwartet.length ? 'OK' : found.length ? 'TEILWEISE' : 'FEHLER';
  if (r.mode === 'search' && note !== 'OK') note = 'SUCHMODUS';
  return { note, found, missing };
}

const questions = JSON.parse(await readFile(FILE, 'utf8'));
const only = process.env.EVAL_ONLY?.split(',').map((s) => s.trim());
const index = createIndex(JSON.parse(await readFile(path.join(ROOT, 'public/data/index.json'), 'utf8')));
const results = existsSync(OUT) ? JSON.parse(await readFile(OUT, 'utf8')) : {};

/** Frage an den laufenden Server (EVAL_API) – Antwort im selben Format wie answer() */
async function askServer(question, history = []) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(process.env.EVAL_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://www.bbs-lingen-tg.de' },
        body: JSON.stringify({ question, history }), signal: AbortSignal.timeout(90000),
      });
      if (res.status === 429) { await sleep(60000); continue; } // Server-Schutz: max. 30 Fragen / 5 min
      const d = await res.json();
      return { answer: d.answer || d.error || '', sources: d.sources || [], mode: d.mode || 'fehler', model: d.model, provider: d.provider, cached: d.cached, attempts: [] };
    } catch (err) {
      if (i === 2) return { answer: `Serverfehler: ${err.message}`, sources: [], mode: 'fehler', attempts: [] };
    }
  }
  return { answer: 'Server: zu viele Anfragen', sources: [], mode: 'fehler', attempts: [] };
}

let lastLlmCall = 0;
for (const q of questions) {
  if (only && !only.includes(q.id)) continue;
  if (results[q.id] && !only) continue;

  // 1) Findet die Suche die erwartete Quelle? (gleiche Parameter wie chat.js)
  const hits = index.search(q.frage, { k: 10, perDoc: 3 });
  const rank = q.quelle ? hits.findIndex((h) => h.doc.path === q.quelle) + 1 : null;

  // 2) Antwort holen – Gratis-Limit respektieren; bei Drosselung einmal warten und wiederholen
  let r;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const wait = lastLlmCall + DELAY - Date.now();
    if (wait > 0) await sleep(wait);
    const t0 = Date.now();
    r = process.env.EVAL_API ? await askServer(q.frage, q.verlauf || []) : await answer({ question: q.frage, history: q.verlauf || [], index, env });
    r.ms = Date.now() - t0;
    // Im Server-Modus zählt auch der Suchmodus als echtes Ergebnis (genau das soll der Test messen) → kein neuer Versuch
    if (process.env.EVAL_API || r.mode === 'llm' || r.mode === 'none' || r.mode === 'smalltalk') { lastLlmCall = Date.now(); break; }
    lastLlmCall = Date.now(); // Suchmodus = KI war gedrosselt → warten und neu versuchen
    if (attempt < 3) process.stdout.write(`   (${q.id}: KI gedrosselt, neuer Versuch …)\n`);
  }

  const g = grade(q, r);
  results[q.id] = {
    id: q.id, frage: q.frage, thema: q.thema, typ: q.typ || 'positiv', quelle: q.quelle, quellenRang: rank,
    erwartet: q.erwartet, musterantwort: q.musterantwort, bewertung: g.note, gefunden: g.found, fehlt: g.missing,
    antwort: r.answer, modus: r.mode, modell: r.model || null, quellen: (r.sources || []).map((s) => s.title), ms: r.ms,
    anbieter: r.provider || null, ausSpeicher: r.cached || false,
    attempts: (r.attempts || []).map((a) => `${a.provider}${a.error ? `:${a.error}` : a.ok ? ':ok' : a.skipped ? ':-' : ''}`).join(' '),
  };
  await writeFile(OUT, JSON.stringify(results, null, 2));
  const done = Object.keys(results).length;
  console.log(`${String(done).padStart(3)}/${questions.length} ${q.id} ${g.note.padEnd(9)} Quelle#${rank ?? '-'} ${r.mode} ${r.ms} ms – ${q.frage.slice(0, 60)}`);
}

// Zusammenfassung
const all = Object.values(results);
const count = (f) => all.filter(f).length;
const pos = all.filter((r) => r.typ !== 'negativ');
console.log('\n=== Zusammenfassung ===');
console.log(`Fragen: ${all.length}`);
for (const n of ['OK', 'TEILWEISE', 'SUCHMODUS', 'FEHLER']) console.log(`${n.padEnd(10)} ${count((r) => r.bewertung === n)}`);
console.log(`Quelle in den Top-10 gefunden: ${pos.filter((r) => r.quellenRang > 0).length}/${pos.length}`);
