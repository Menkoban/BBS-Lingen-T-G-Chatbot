/**
 * Cloudflare Worker (kostenloser Tarif: 100.000 Anfragen/Tag).
 *   - liefert ./public als statische Assets aus
 *   - POST /api/chat → RAG-Antwort (Schlüssel als Worker-Secrets, nie im Browser!)
 *
 * Deploy:  npx wrangler deploy      (siehe README → „Variante B“)
 */
import { createIndex } from './public/core/rag.js';
import { answer } from './public/core/chat.js';
import { probe, PROVIDERS, recentErrors } from './public/core/llm.js';
import { cacheKey, cacheable, createMemoryCache, toCached } from './public/core/cache.js';

let indexPromise;
let vectorInfo = { aktiv: false, grund: 'noch nicht geladen' };
/** Suchindex laden; dazu (falls vorhanden und zum Index passend) die Bedeutungs-Vektoren. Fehlen sie, bleibt die Wort-Suche. */
const getIndex = (env, req) => (indexPromise ||= (async () => {
  const raw = await (await env.ASSETS.fetch(new URL('/data/index.json', req.url))).json();
  const index = Object.assign(createIndex(raw), { version: raw.built || '' });
  try {
    const metaRes = await env.ASSETS.fetch(new URL('/data/vectors.json', req.url));
    if (!metaRes.ok) throw new Error('keine Vektoren vorhanden');
    const meta = await metaRes.json();
    if (meta.built !== raw.built || meta.count !== raw.chunks.length) throw new Error('Vektoren passen nicht zum Index');
    const bin = new Int8Array(await (await env.ASSETS.fetch(new URL('/data/vectors.bin', req.url))).arrayBuffer());
    if (!index.setVectors(bin, meta.dim)) throw new Error('Vektor-Datei hat die falsche Größe');
    vectorInfo = { aktiv: true, abschnitte: meta.count, modell: meta.model, calibration: meta.calibration };
  } catch (err) { vectorInfo = { aktiv: false, grund: String(err.message || err) }; }
  return index;
})());

/** Bedeutungs-Vektor für Fragen über Cloudflare Workers AI (bge-m3, mehrsprachig; kostet praktisch nichts: ca. 0,02 Neuronen je Frage) */
const EMBED_MODEL = '@cf/baai/bge-m3';
async function embed(env, texts) {
  const r = await env.AI.run(EMBED_MODEL, { text: texts });
  const data = r?.data || r?.response || [];
  if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Embedding-Antwort leer');
  return data;
}
const withEmbed = (env) => (env.AI ? { ...env, EMBED: (texts) => Promise.race([embed(env, texts), new Promise((_, rej) => setTimeout(() => rej(new Error('Embedding-Zeit')), 2500))]) } : env);
/** Eich-Prüfung: Passen Server-Modell und die beim Bau benutzten Vektoren zusammen? (Kosinus nahe 1 = ja) */
async function vectorCheck(env) {
  if (!vectorInfo.aktiv) return { aktiv: false, grund: vectorInfo.grund };
  try {
    const [v] = await embed(env, ['Wie melde ich mich krank, wenn ich nicht zur Schule kommen kann?']);
    const c = vectorInfo.calibration;
    let s = 0; let a = 0; let b = 0;
    for (let i = 0; i < c.length; i++) { s += v[i] * c[i]; a += v[i] * v[i]; b += c[i] * c[i]; }
    return { aktiv: true, abschnitte: vectorInfo.abschnitte, modell: vectorInfo.modell, eichung: Math.round((1000 * s) / Math.sqrt(a * b)) / 1000 };
  } catch (err) { return { aktiv: true, fehler: String(err.message || err) }; }
}

// Antwortspeicher: im Arbeitsspeicher der Worker-Instanz + (falls verfügbar) Cloudflare-Cache über Instanzen hinweg.
// Hinweis: Auf *.workers.dev-Adressen ist der Cloudflare-Cache u. U. wirkungslos – dann greift nur der Arbeitsspeicher.
const memory = createMemoryCache({ max: 500, ttlMs: 24 * 3600e3 });
const CACHE_TTL_S = 24 * 3600;
/** Kurzer Verlauf der Kette für die Fehlersuche, z. B. „groq:429 openrouter:Timeout workers-ai:ok“ (keine Inhalte) */
function trace(result) {
  return (result.attempts || []).filter((a) => !a.skipped || a.skipped === 'Zeitbudget')
    .map((a) => `${a.provider}:${a.ok ? 'ok' : a.error || a.skipped}${a.ms ? `(${Math.round(a.ms / 100) / 10}s)` : ''}`).join(' ') || undefined;
}

async function edgeKey(key) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return new Request(`https://antwortspeicher.tegel-assistent.invalid/${hex}`);
}
async function cacheGet(key) {
  const hit = memory.get(key);
  if (hit) return hit;
  try {
    const res = await caches.default.match(await edgeKey(key));
    if (res) { const v = await res.json(); memory.set(key, v); return v; }
  } catch { /* Cache nicht verfügbar */ }
  return null;
}
async function cachePut(key, value, ctx) {
  memory.set(key, value);
  try {
    const put = caches.default.put(await edgeKey(key), new Response(JSON.stringify(value), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${CACHE_TTL_S}` } }));
    if (ctx?.waitUntil) ctx.waitUntil(put); else await put;
  } catch { /* Cache nicht verfügbar */ }
}

const hits = new Map(); // Best-effort-Rate-Limit pro Worker-Instanz

function corsHeaders(req, env) {
  const allowed = (env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim());
  const origin = req.headers.get('Origin');
  const allow = allowed.includes('*') ? '*' : allowed.includes(origin) ? origin : allowed[0];
  return { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
}


/**
 * Kontingent-Anzeige (/api/kontingent): fragt die echten Tagesgrenzen und Restmengen bei Groq und OpenRouter ab.
 * Keine Schlüssel in der Antwort. Ergebnis 10 Minuten zwischengespeichert, damit niemand per Dauerabfrage
 * Kontingent verbraucht (Groq-Abfrage kostet 1 Mini-Anfrage).
 */
let quotaCache = { t: 0, data: null };
async function quota(env) {
  if (quotaCache.data && Date.now() - quotaCache.t < 600e3) return { ...quotaCache.data, ausSpeicher: true };
  const out = { stand: new Date().toISOString() };
  const num = (v) => (v == null || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : v);
  if (env.GROQ_API_KEY) {
    out.groq = {};
    for (const model of ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b']) {
      try {
        // Mit denselben Modell-Einstellungen wie im Betrieb fragen → zeigt auch, ob Groq sie annimmt und ob das
        // Tageskontingent an Tokens (ca. 200.000 je Modell ≈ 40–50 Antworten) aufgebraucht ist. max_tokens in der Größe
        // einer echten Frage: Groq prüft die Grenze vorab, verbraucht wird nur die kurze Antwort „OK“.
        const extra = PROVIDERS.groq.modelExtra?.[model] || PROVIDERS['groq-lite'].modelExtra?.[model] || {};
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST', headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Antworte nur mit: OK' }], max_tokens: 4500, ...extra }),
        });
        const g = (n) => num(r.headers.get(n));
        out.groq[model] = { status: r.status, anfragenProTag: g('x-ratelimit-limit-requests'), anfragenUebrig: g('x-ratelimit-remaining-requests'),
          tokensProMinute: g('x-ratelimit-limit-tokens'), tokensUebrig: g('x-ratelimit-remaining-tokens'), zuruecksetzenIn: r.headers.get('x-ratelimit-reset-requests') };
        if (!r.ok) {
          const msg = String((await r.json().catch(() => ({})))?.error?.message || '').replace(/org_\w+|gsk_\w+/g, '…').slice(0, 220);
          out.groq[model].meldung = msg;
          out.groq[model].erneutIn = r.headers.get('retry-after');
        }
      } catch (e) { out.groq[model] = { fehler: String(e.message).slice(0, 80) }; }
    }
  } else out.groq = 'kein Schlüssel';
  if (env.OPENROUTER_API_KEY) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/key', { headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}` } });
      const d = (await r.json()).data || {};
      out.openrouter = { status: r.status, gratisKonto: d.is_free_tier, guthabenLimit: d.limit, verbrauchtUSD: d.usage,
        hinweis: d.is_free_tier ? 'ohne Einzahlung: 50 Gratis-Anfragen/Tag, 20/Minute' : 'mit Einzahlung >= 10 $: 1.000 Gratis-Anfragen/Tag' };
    } catch (e) { out.openrouter = { fehler: String(e.message).slice(0, 80) }; }
  } else out.openrouter = 'kein Schlüssel';
  out.workersAi = '10.000 Neurons/Tag gratis – Verbrauch: dash.cloudflare.com → AI → Workers AI';
  quotaCache = { t: Date.now(), data: out };
  return out;
}

const json = (body, status, headers) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const h = corsHeaders(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });

    if (url.pathname === '/api/health') {
      const index = await getIndex(env, req);
      // Live-Prüfung aller KI-Anbieter – nur mit geheimem Prüfschlüssel (setzt der Workflow „Server aktualisieren“)
      if (url.searchParams.get('probe') === '1') {
        if (!env.PROBE_TOKEN || req.headers.get('X-Probe-Token') !== env.PROBE_TOKEN) return json({ error: 'nicht erlaubt' }, 403, h);
        return json({ ok: true, chunks: index.size, anbieter: await probe(env) }, 200, h);
      }
      return json({ ok: true, chunks: index.size }, 200, h);
    }

    if (url.pathname === '/api/kontingent') return json({ ...(await quota(env)), bedeutungsSuche: (await getIndex(env, req), await vectorCheck(env)), letzteFehler: recentErrors.slice(-12) }, 200, { ...h, 'Cache-Control': 'no-store' });

    if (url.pathname === '/api/chat' && req.method === 'POST') {
      const ip = req.headers.get('CF-Connecting-IP') || 'x';
      const now = Date.now();
      const list = (hits.get(ip) || []).filter((t) => now - t < 300e3);
      list.push(now);
      hits.set(ip, list);
      if (list.length > Number(env.RATE_LIMIT || 30)) return json({ error: 'Zu viele Anfragen – bitte kurz warten.' }, 429, h);

      const body = await req.json().catch(() => ({}));
      // Nur in der Testphase (DEBUG = "1"): einzelne Anbieter gezielt prüfen, z. B. {"question": "…", "chain": "groq"}.
      // Antwortspeicher dabei aus, damit wirklich der gewählte Anbieter antwortet.
      if (env.DEBUG === '1' && typeof body.chain === 'string' && /^[a-z,-]{2,80}$/.test(body.chain)) {
        env = { ...env, LLM_CHAIN: body.chain, ANSWER_CACHE: 'off' };
      }
      const index = await getIndex(env, req);
      const history = Array.isArray(body.history) ? body.history : [];
      // Schlüssel enthält die Server-Version: Jede Veröffentlichung (neue Regeln, neue Suche) verwirft alte Antworten
      const key = !history.length && env.ANSWER_CACHE !== 'off' ? cacheKey(body.question, `${index.version}|${env.CF_VERSION_METADATA?.id || ''}`) : null;
      const cached = key ? await cacheGet(key) : null;

      // Wort für Wort (body.stream): Antwort als Server-Sent Events – „delta“ (Textstück), „reset“ (bisherigen Text
      // verwerfen, nächstes Modell übernimmt) und zum Schluss „done“ mit der fertigen Antwort samt Quellen.
      if (body.stream) {
        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const enc = new TextEncoder();
        const send = (event, data) => writer.write(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)).catch(() => {});
        const work = (async () => {
          try {
            let result = cached ? { ...cached, cached: true } : null;
            if (!result) {
              result = await answer({
                question: body.question, history, index, env: withEmbed(env), contactEmail: env.CONTACT_EMAIL, bot: { name: env.BOT_NAME },
                onDelta: (t) => send('delta', { t }), onReset: () => send('reset', {}),
              });
              if (key && cacheable(result, history)) await cachePut(key, toCached(result), ctx);
            }
            result.trace = trace(result);
            if (env.DEBUG !== '1') delete result.attempts;
            await send('done', result);
          } catch (err) {
            await send('done', { error: 'Serverfehler', mode: 'fehler' });
          } finally {
            await writer.close().catch(() => {});
          }
        })();
        ctx.waitUntil(work);
        return new Response(readable, {
          status: 200,
          headers: { ...h, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' },
        });
      }

      if (cached) return json({ ...cached, cached: true }, 200, h);
      const result = await answer({ question: body.question, history, index, env: withEmbed(env), contactEmail: env.CONTACT_EMAIL, bot: { name: env.BOT_NAME } });
      if (key && cacheable(result, history)) await cachePut(key, toCached(result), ctx);
      result.trace = trace(result);
      if (env.DEBUG !== '1') delete result.attempts;
      return json(result, 200, h);
    }

    if (url.pathname === '/') return env.ASSETS.fetch(new Request(new URL('/index.html', url), req));

    // Statische Dateien. Widget, Such-Kern und Index dürfen von anderen Seiten (z. B. der Schul-Website) geladen
    // werden – nötig für den Ausweichweg, bei dem der Browser selbst sucht und die KI direkt anfragt.
    const res = await env.ASSETS.fetch(req);
    if (/^\/(widget\.js|core\/|data\/)/.test(url.pathname)) {
      const out = new Response(res.body, res);
      out.headers.set('Access-Control-Allow-Origin', '*');
      return out;
    }
    return res;
  },
};
