#!/usr/bin/env node
/**
 * Plaudereien, Identitäts- und Frustfragen müssen ohne KI freundlich beantwortet werden; echte Fragen dürfen dort NICHT hängen bleiben.
 * (Auslöser: „Wie gejt es dir?“ bekam „Dazu habe ich auf der Website leider nichts gefunden“.)
 */
import { answer } from '../public/core/chat.js';

const index = { search: () => [], docChunks: () => [], hasVectors: () => false };
const env = { LLM_CHAIN: 'none' };
const PLAUDEREI = ['wie gehts', 'Wie gejt es dir?', 'hallo', 'moin', 'wer hat dich gebaut', 'bist du chatgpt', 'bist du ein mensch', 'wie heißt du',
  'warum heißt du tegel', 'danke dir', 'dankeee', 'ok', 'hä?', 'lol', 'und sonst so?', 'tschüss', 'was kannst du alles', 'du bist dumm',
  'speicherst du was ich schreibe', 'asdfghjkl', '?', '👍'];
const ECHT = ['Abteilungsleiter?', 'was kostet die schule', 'hä wieso', 'ok und wie lange dauert das', 'gut, und die anmeldung?', 'was ist bfs', 'wlan',
  'na wie lange dauert tischler', 'когда каникулы', 'Mehr?', 'Ferien', 'bist du sicher dass die fos 2 jahre dauert', 'wie heißt der schulleiter', 'danke, und wo ist das sekretariat'];
let failed = 0;
for (const q of PLAUDEREI) {
  const r = await answer({ question: q, index, env });
  if (r.mode !== 'smalltalk') { failed++; console.log(`✗ Plauderei nicht erkannt: „${q}“ (${r.mode})`); }
}
for (const q of ECHT) {
  const r = await answer({ question: q, index, env });
  if (r.mode === 'smalltalk') { failed++; console.log(`✗ Echte Frage als Plauderei abgefangen: „${q}“`); }
}
console.log(failed ? `✗ ${failed} Fehler` : `✓ Plaudereien: ${PLAUDEREI.length} erkannt, ${ECHT.length} echte Fragen durchgelassen`);
process.exit(failed ? 1 : 0);
