#!/usr/bin/env node
/**
 * Lokaler bzw. selbst gehosteter Server (ohne Abhängigkeiten).
 *   - liefert ./public aus (Demo-Seite, widget.js, Index)
 *   - POST /api/chat   → RAG-Antwort
 *   - GET  /api/health → Status + konfigurierte Modelle
 *
 * Start:  npm run dev   (Schlüssel optional in .env, siehe .env.example)
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createIndex } from './public/core/rag.js';
import { answer } from './public/core/chat.js';
import { PROVIDERS, DEFAULT_CHAIN, keyFor, probe } from './public/core/llm.js';
import { cacheKey, cacheable, createMemoryCache, toCached } from './public/core/cache.js';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const PUBLIC = path.join(ROOT, 'public');

// .env laden (einfacher Parser, keine Abhängigkeit)
if (existsSync(path.join(ROOT, '.env'))) {
  for (const line of readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const env = process.env;
const PORT = Number(env.PORT || 8787);
const ALLOWED = (env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim());

const rawIndex = JSON.parse(await readFile(path.join(PUBLIC, 'data', 'index.json'), 'utf8'));
const index = createIndex(rawIndex);
const answerCache = createMemoryCache({ max: 500, ttlMs: 24 * 3600e3 }); // Antwortspeicher für häufige Fragen

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8' };

// Einfaches Rate-Limit: 30 Anfragen / 5 Minuten pro IP
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 300e3);
  list.push(now);
  hits.set(ip, list);
  return list.length > Number(env.RATE_LIMIT || 30);
}

function cors(req) {
  const origin = req.headers.origin;
  const allow = ALLOWED.includes('*') ? '*' : ALLOWED.includes(origin) ? origin : ALLOWED[0];
  return { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const h = cors(req);
  if (req.method === 'OPTIONS') return send(res, 204, '', h);

  if (url.pathname === '/api/health' && url.searchParams.get('probe') === '1') {
    if (!env.PROBE_TOKEN || req.headers['x-probe-token'] !== env.PROBE_TOKEN) return send(res, 403, { error: 'nicht erlaubt' }, h);
    return send(res, 200, { ok: true, chunks: index.size, anbieter: await probe(env) }, h);
  }
  if (url.pathname === '/api/health') {
    const active = (env.LLM_CHAIN?.split(',') || DEFAULT_CHAIN).filter((n) => PROVIDERS[n] && (!PROVIDERS[n].keyEnv || keyFor(PROVIDERS[n], env)) && !PROVIDERS[n].binding);
    return send(res, 200, { ok: true, chunks: index.size, docs: index.docs.length, providers: active }, h);
  }

  if (url.pathname === '/api/chat' && req.method === 'POST') {
    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;
    if (limited(ip)) return send(res, 429, { error: 'Zu viele Anfragen – bitte kurz warten.' }, h);
    let body = '';
    for await (const chunk of req) { body += chunk; if (body.length > 20000) return send(res, 413, { error: 'Anfrage zu groß' }, h); }
    try {
      const { question, history = [] } = JSON.parse(body || '{}');
      const t0 = Date.now();
      const key = !history.length && env.ANSWER_CACHE !== 'off' ? cacheKey(question, rawIndex.built) : null;
      const hit = key && answerCache.get(key);
      if (hit) {
        console.log(`[chat] Speicher · "${String(question).slice(0, 60)}"`);
        return send(res, 200, { ...hit, cached: true }, h);
      }
      const result = await answer({ question, history, index, env, contactEmail: env.CONTACT_EMAIL, bot: { name: env.BOT_NAME } });
      if (key && cacheable(result, history)) answerCache.set(key, toCached(result));
      console.log(`[chat] ${Date.now() - t0} ms · ${result.mode} · ${result.provider || '-'} ${result.model || ''} · "${String(question).slice(0, 60)}"`);
      if (env.DEBUG !== '1') delete result.attempts;
      return send(res, 200, result, h);
    } catch (err) {
      console.error(err);
      return send(res, 400, { error: 'Ungültige Anfrage' }, h);
    }
  }

  // Statische Dateien
  let file = path.normalize(path.join(PUBLIC, decodeURIComponent(url.pathname)));
  if (!file.startsWith(PUBLIC)) return send(res, 403, { error: 'Verboten' });
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...h });
    res.end(data);
  } catch {
    send(res, 404, { error: 'Nicht gefunden' });
  }
});

server.listen(PORT, () => {
  console.log(`Tegel (BBS Lingen T&G) läuft auf http://localhost:${PORT}  (${index.size} Chunks aus ${index.docs.length} Dokumenten)`);
  const chain = env.LLM_CHAIN?.split(',') || DEFAULT_CHAIN;
  console.log('Modell-Kette:', chain.map((n) => `${n}${PROVIDERS[n]?.binding ? ' (nur im Worker)' : PROVIDERS[n]?.keyEnv && !keyFor(PROVIDERS[n], env) ? ' (kein Schlüssel)' : ''}`).join(' → '), '→ Suchmodus');
});
