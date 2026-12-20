#!/usr/bin/env node
/**
 * Prüft die Aufrufstrecke zu den KI-Anbietern gegen einen nachgebauten Server (ohne Schlüssel, ohne Kontingent).
 * Fängt Programmierfehler ab, die sonst erst live auffallen (20.12.2026: „opts is not defined“ → Groq antwortete
 * 40 Minuten lang nicht, das Ersatzmodell sprang ein). Läuft mit `npm test`.
 */
import http from 'node:http';
import { complete, recentErrors, PROVIDERS } from '../public/core/llm.js';

const seen = [];
const srv = http.createServer((req, res) => {
  let b = '';
  req.on('data', (c) => { b += c; });
  req.on('end', () => {
    const j = JSON.parse(b);
    seen.push(j);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ choices: [{ message: { content: 'Das Sekretariat ist von Montag bis Freitag geöffnet. Dies ist eine ausreichend lange deutsche Antwort für die Prüfung der Strecke, damit sie als brauchbar gilt und nicht verworfen wird.' } }] }));
  });
});
await new Promise((r) => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`;
let ok = true;
const check = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) ok = false; };

const r = await complete([{ role: 'user', content: 'Test' }], { LLM_CHAIN: 'groq', GROQ_API_KEY: 'test', GROQ_URL: url });
check(r.model === PROVIDERS.groq.models[0], `Hauptmodell antwortet (${r.model})`);
check(recentErrors.length === 0, `keine Fehler auf der Strecke${recentErrors.length ? `: ${recentErrors.map((e) => e.meldung).join('; ')}` : ''}`);
const cap = PROVIDERS.groq.modelTokenCap?.[PROVIDERS.groq.models[0]];
check(!cap || seen[0].max_tokens <= cap, `max_tokens ${seen[0].max_tokens} hält die Anbieter-Grenze ein (${cap || 'keine'})`);
srv.close();
process.exit(ok ? 0 : 1);
