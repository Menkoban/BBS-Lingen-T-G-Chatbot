/**
 * Kostenlose Sprachmodelle mit automatischem Fallback.
 *
 * Alle Anbieter sprechen das OpenAI-kompatible Chat-Completions-Format.
 * Die Kette wird der Reihe nach abgearbeitet: Fehlt ein API-Schlüssel, wird der
 * Anbieter übersprungen; bei Rate-Limit (429), Serverfehler oder Timeout geht es
 * automatisch zum nächsten. Wer gerade gedrosselt ist, pausiert kurz ("Cooldown").
 *
 * Übersichten kostenloser Anbieter: https://github.com/mnfst/awesome-free-llm-apis
 */

export const PROVIDERS = {
  // EU-Anbieter (Paris). ACHTUNG Stand 12/2026: im Gratis-Modus keine API mehr (HTTP 402) – nur mit Guthaben/Abo.
  mistral: {
    label: 'Mistral AI (EU)',
    url: 'https://api.mistral.ai/v1/chat/completions',
    keyEnv: 'MISTRAL_API_KEY',
    models: ['mistral-small-latest', 'open-mistral-nemo'],
  },
  // Groq – sehr schnell (1–3 s). Limits gelten PRO MODELL. Stand 12/2026 deutlich gekürzt (laut Doku ca. 10/min, 100/Tag,
  // 8.000 Token/min) → im Groq-Konto unter „Limits“ prüfen. Frühere Angabe (11/2026: je 30/min, 1.000/Tag),
  // deshalb mehrere Modelle: Eine Frage mit Quellen hat ca. 3.000–4.000 Token, ein Modell schafft also ~2 Fragen/min.
  // Reasoning knapp halten (reasoning_effort) – das spart Sekunden und Token.
  groq: {
    label: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    keyEnv: 'GROQ_API_KEY',
    // Qwen zuerst: Im Faktencheck von 100 Antworten war Qwen 3.8 genauer (5 von 40 fehlerhaft) als gpt-oss-120b
    // (18 von 58 – schmückte v. a. Schlussschritte aus). Das kleine gpt-oss-20b steht als „groq-lite“ weiter hinten.
    models: ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b'],
    // Groq-Gratis (seit 12/2026): Qwen höchstens 1.000 Ausgabe-Token pro Minute – größere Anforderungen werden abgewiesen
    modelTokenCap: { 'qwen/qwen3.8-27b': 800 },
    modelExtra: {
      // „low“: Mit „medium“ verbrauchte das Nachdenken bei langen Quellen die ganzen Antwort-Token → leere Antwort (20.12.2026)
      'openai/gpt-oss-120b': { reasoning_effort: 'low', include_reasoning: false },
      // Ohne Denk-Token: Groq-Gratis erlaubt nur 8.000 Token/Minute (Frage + Quellen + max_tokens). Mit „Nachdenken“
      // (20.12.2026 getestet) passte die Anfrage nicht mehr hinein und das Ersatzmodell antwortete. Die Genauigkeit
      // kommt stattdessen aus dem Prompt (Zahlenkontrolle) und zusammenhängenden Quellen-Abschnitten.
      'qwen/qwen3.8-27b': { reasoning_effort: 'none' },
    },
  },
  'groq-lite': {
    label: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    keyEnv: 'GROQ_API_KEY',
    models: ['openai/gpt-oss-20b'],
    modelExtra: { 'openai/gpt-oss-20b': { reasoning_effort: 'low', include_reasoning: false } },
  },
  // Cerebras – sehr schnell; Gratis-Stufe (Stand 11/2026): je Modell 5/min, 30.000 Token/min, 1 Mio. Token/Tag
  cerebras: {
    label: 'Cerebras',
    url: 'https://api.cerebras.ai/v1/chat/completions',
    keyEnv: 'CEREBRAS_API_KEY',
    models: ['gpt-oss-120b', 'qwen-3.8-27b'],
    modelExtra: { 'gpt-oss-120b': { reasoning_effort: 'low' } },
  },
  // OpenRouter – Gratis-Modelle wechseln dort laufend (oft nach Wochen). Deshalb werden sie automatisch aus der
  // aktuellen Modellliste gewählt (siehe openRouterFreeModels) und in EINER Anfrage als Fallback-Liste geschickt.
  // Limit: 20/min, 50/Tag (1.000/Tag nach einmaligem Kauf von 10 $ Guthaben). Nie bezahlte Modelle in der Liste!
  openrouter: {
    label: 'OpenRouter (Gratis-Modelle, automatisch gewählt)',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    keyEnv: 'OPENROUTER_API_KEY',
    dynamic: true,
    models: ['auto-free'],
    // Denknotizen nicht in die Antwort mischen (Modelle mit getrenntem „reasoning“-Feld)
    extra: { reasoning: { exclude: true } },
    // Höchstens 18 s: Die Gratis-Modelle brauchen oft 15–20 s. Länger zu warten würde das Zeitbudget (30 s) aufbrauchen,
    // bevor die schnelle Reserve (Workers AI) drankommt – im Live-Test endete eine Frage deshalb im Suchmodus.
    timeoutMs: 18000,
  },
  // OVHcloud AI Endpoints – EU-Anbieter (Frankreich), anonym ohne Schlüssel nutzbar, erlaubt Browser-Anfragen (CORS).
  // Limit anonym: 2 Anfragen/Minute pro Modell und IP-Adresse. Optionaler Schlüssel (OVH_AI_TOKEN) hebt das Limit.
  ovh: {
    label: 'OVHcloud AI Endpoints (EU)',
    url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    keyEnv: null,
    optionalKeyEnv: 'OVH_AI_TOKEN',
    models: ['Meta-Llama-3_3-70B-Instruct', 'Qwen3.5-397B-A17B', 'gpt-oss-120b'],
    // Qwen/gpt-oss sind Reasoning-Modelle und brauchen Token-Spielraum; Llama antwortet direkt
    maxTokens: 1500,
    timeoutMs: 45000,
  },
  // OVHcloud MIT Schlüssel (Stand 12/2026: 400 Anfragen/Min, ~6 €/Monat bei 300 Fragen/Tag) – EU, kein Training.
  // Steht vorne, wird aber nur genutzt, wenn OVH_AI_TOKEN gesetzt ist; sonst greift weiter hinten „ovh“ (anonym).
  'ovh-eu': {
    label: 'OVHcloud AI Endpoints (EU, mit Schlüssel)',
    url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    keyEnv: 'OVH_AI_TOKEN',
    models: ['gpt-oss-120b', 'Qwen3.8-27B', 'Meta-Llama-3_3-70B-Instruct'],
    modelExtra: { 'gpt-oss-120b': { reasoning_effort: 'low' } },
    maxTokens: 1500,
    timeoutMs: 30000,
  },
  // Cloudflare Workers AI – nur im Worker verfügbar (Binding "AI"), 10.000 Neurons/Tag frei, kein Training.
  // Gemma 4 26B: ~150 Fragen/Tag gratis und breit mehrsprachig (Arabisch, Ukrainisch, Türkisch …).
  'workers-ai': {
    label: 'Cloudflare Workers AI',
    binding: 'AI',
    // Live-Test 20.12.2026: Gemma 4 / GLM 4.7 sind „Nachdenk-Modelle“ und lieferten mit 1.200 Token leere Antworten →
    // Llama 3.3 (zuverlässig, mehrsprachig) zuerst, Gemma 4 mit mehr Token-Spielraum als Reserve.
    models: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/google/gemma-4-26b-a4b-it'],
    // Teilt sich die 10.000 Neuronen/Tag mit der Bedeutungs-Suche → nie „auf Verdacht“ im Wettlauf starten,
    // sondern nur, wenn die Anbieter davor wirklich gescheitert sind.
    noHedge: true,
    modelMaxTokens: { '@cf/google/gemma-4-26b-a4b-it': 3000 },
  },
  // SambaNova Free – je Modell nur 20 Anfragen/Tag; laut Anbieter nicht für Produktivbetrieb → kleine Reserve.
  sambanova: {
    label: 'SambaNova (Gratis-Reserve)',
    url: 'https://api.sambanova.ai/v1/chat/completions',
    keyEnv: 'SAMBANOVA_API_KEY',
    models: ['gpt-oss-120b', 'gemma-4-31B-it'],
    modelExtra: { 'gpt-oss-120b': { reasoning_effort: 'low' } },
  },
  // Ohne Konto & ohne Schlüssel nutzbar – ideal für Demo/Test, aber ohne SLA.
  // Limit (Stand 11/2026): 1 Antwort / 45 s pro IP; von "localhost" aus wird ein Captcha verlangt.
  pollinations: {
    label: 'Pollinations (ohne Schlüssel)',
    url: 'https://text.pollinations.ai/openai',
    keyEnv: null,
    models: ['openai-fast'],
    extra: { referrer: 'bbs-lingen-tg-chatbot' },
    stream: false, // Antwortformat beim Streamen nicht verlässlich → komplette Antwort abwarten
    // Reasoning-Modell: braucht Token-Spielraum für das "Nachdenken" und ist langsamer
    maxTokens: 2000,
    timeoutMs: 45000,
  },
};

// Reihenfolge „Qualität zuerst“: große schnelle Modelle (Groq, 2–3 s) → OpenRouter-Gratis (Nemotron 3 Ultra, Gemma 4;
// stärker, aber oft 15–20 s) → Workers AI (Llama 3.3 70B, schnell, etwas einfachere Antworten) → kleines Groq-Modell → OVHcloud
// (ohne Schlüssel, aber oft 10–40 s) → Pollinations als letzte KI-Stufe → danach Suchmodus.
// (GitHub Models wurde am 30.07.2026 abgeschaltet und ist deshalb nicht mehr in der Kette.)
// BBS Lingen (Recherche 18.12.2026, docs/KI-ANBIETER-RECHERCHE.md): EU zuerst (nur mit Schlüssel aktiv), dann gratis.
// Anbieter ohne Schlüssel werden automatisch übersprungen – die Kette funktioniert also schon mit 0 Konten (Workers AI im Worker,
// OVH anonym, Pollinations, Suchmodus). Mistral/Cerebras sind definiert, aber nicht mehr in der Standard-Kette.
// 'groq-lite' (gpt-oss-20b) ist bewusst NICHT mehr in der Kette: Im Praxistest (20.12.2026) hat es eine WLAN-Anleitung samt
// Netzwerknamen frei erfunden. Lieber der Suchmodus mit Fundstellen als eine erfundene Antwort.
export const DEFAULT_CHAIN = ['ovh-eu', 'workers-ai', 'groq', 'openrouter', 'sambanova', 'ovh', 'pollinations'];
/** Kette ohne Server (App/Browser): nur Anbieter ohne Schlüssel */
export const KEYLESS_CHAIN = ['ovh', 'pollinations'];

/** Schlüssel eines Anbieters aus der Umgebung lesen (keyEnv darf ein Name oder eine Liste von Namen sein). */
export function keyFor(p, env = {}) {
  const names = p.keyEnv || p.optionalKeyEnv;
  if (!names) return null;
  return [].concat(names).map((n) => env[n]).find(Boolean) || null;
}

// ---------------------------------------------------------------- OpenRouter: Gratis-Modelle automatisch wählen
/** Bevorzugte Modellfamilien (vorne = besser für deutsche Faktenantworten). Unbekannte Familien kommen danach. */
const OR_PREFERRED = ['nemotron-3-ultra', 'gemma-4-31b', 'llama-4', 'llama-3.3-70b', 'mistral-large', 'mistral-medium',
  'deepseek', 'qwen3', 'nemotron-3.5-super', 'gemma-4-26b', 'gpt-oss-120b', 'glm', 'mistral-small'];
/** Ungeeignet für Faktenfragen: Filter-/Sicherheitsmodelle, Code-, Musik-, Sprach-, Einbettungsmodelle */
const OR_EXCLUDE = /(guard|safety|lyria|code|coder|embed|tts|whisper|rerank|music|audio|image)/i;
const OR_LIST_URL = 'https://openrouter.ai/api/v1/models';
let orCache = { at: 0, list: null };

/** Parametergröße aus dem Modellnamen („31b“, „550b-a55b“ → 31 / 550); unbekannt = null */
function paramSize(id) {
  const m = String(id).toLowerCase().match(/(\d+(?:\.\d+)?)b(?![a-z0-9])/);
  return m ? Number(m[1]) : null;
}

/**
 * Wählt aus der aktuellen OpenRouter-Liste die besten Gratis-Modelle (Cache 6 h, Liste ist öffentlich).
 * Rückgabe: die 3 besten passenden Gratis-Modelle (OpenRouter erlaubt höchstens 3 Einträge in „models“).
 * Der Zufalls-Router „openrouter/free“ wird nur genutzt, wenn keine passenden Modelle gefunden werden:
 * Er wählte im Praxistest auch schwache Modelle, die Denknotizen statt einer Antwort lieferten.
 * Modelle, die unbrauchbar geantwortet haben, bleiben 6 h aussortiert (orBlock).
 * Es kommen NUR Modelle mit Preis 0 in die Liste – eine Anfrage kann so nie Kosten verursachen.
 */
const orBlock = new Map(); // Gratis-Modell -> gesperrt bis (nach unbrauchbarer Antwort)
function pickUsable(list, now = Date.now()) {
  const ok = list.filter((id) => !((orBlock.get(id) || 0) > now)).slice(0, OR_MAX_MODELS);
  return ok.length ? ok : ['openrouter/free'];
}
/** OpenRouter: höchstens so viele Modelle pro Anfrage (sonst HTTP 400 „'models' array must have 3 items or fewer“) */
const OR_MAX_MODELS = 3;
export async function openRouterFreeModels(env = {}, now = Date.now()) {
  if (env.OPENROUTER_MODELS) return String(env.OPENROUTER_MODELS).split(',').map((s) => s.trim()).filter(Boolean);
  if (orCache.list && now - orCache.at < 6 * 3600e3) return pickUsable(orCache.list, now);
  const doFetch = env.FETCH || ((...a) => fetch(...a));
  let picked = [];
  try {
    const res = await doFetch(OR_LIST_URL, { method: 'GET', headers: {} });
    const data = (await res.json()).data || [];
    const soon = now + 3 * 86400e3; // Modelle, die in < 3 Tagen auslaufen, nicht mehr nehmen
    picked = data
      .filter((m) => Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0)
      .filter((m) => m.id !== 'openrouter/free' && !OR_EXCLUDE.test(m.id))
      .filter((m) => (m.context_length || 0) >= 32000)
      .filter((m) => !m.architecture?.output_modalities || m.architecture.output_modalities.includes('text'))
      .filter((m) => !m.expiration_date || Date.parse(m.expiration_date) > soon)
      .filter((m) => { const b = paramSize(m.id); return b === null || b >= 20; })
      .map((m) => {
        const id = m.id.toLowerCase();
        const pref = OR_PREFERRED.findIndex((f) => id.includes(f));
        return { id: m.id, rank: pref === -1 ? OR_PREFERRED.length : pref, created: m.created || 0 };
      })
      .sort((a, b) => a.rank - b.rank || b.created - a.created)
      .map((m) => m.id);
  } catch {
    picked = []; // Liste nicht erreichbar → nur der Gratis-Router
  }
  orCache = { at: now, list: picked };
  return pickUsable(picked, now);
}
/** Nur für Tests: Modellliste-Cache leeren */
export function _resetOpenRouterCache() { orCache = { at: 0, list: null }; orBlock.clear(); }

/** Letzte Anbieter-Fehler (nur Status/Meldung des Anbieters) – wird unter /api/kontingent angezeigt */
export const recentErrors = [];
const cooldown = new Map(); // "provider/model" -> Zeitstempel bis wann pausiert

/** Entfernt Werbe-/Hinweis-Anhänge mancher Gratis-Endpunkte. */
function sanitize(text) {
  return String(text || '')
    .split(/\n-{3,}\s*\n.*pollinations/i)[0]
    .replace(/\n+\**\s*(Support|Powered by) Pollinations[\s\S]*$/i, '')
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    // gpt-oss schreibt „geschützte Bindestriche“ (U+2011) – die machen Links und E-Mail-Adressen unbrauchbar
    .replace(/\u2011/g, '-')
    // Zitate im Stil „【6†L5-L7】“ (gpt-oss) → „[6]“
    .replace(/【\s*(\d{1,2})(?:†[^】]*)?】/g, '[$1]')
    .trim();
}

/** Ab so vielen Zeichen wird ein Antwortanfang geprüft und – wenn brauchbar – angezeigt */
const GATE_CHARS = 160;
/** Zeitlimit, das nur greift, solange noch nichts angezeigt wurde (danach darf die Antwort zu Ende laufen) */
function shownOr(timeoutPromise, isShown) {
  return timeoutPromise.catch((e) => { if (isShown()) return new Promise(() => {}); throw e; });
}

const DE_WORDS = /\b(der|die|das|und|ist|nicht|Sie|mit|für|von|den|dem|zu|im|auf|eine?n?|werden|wird|können|müssen|bei)\b/gi;
const EN_WORDS = /\b(the|and|is|are|of|to|for|with|this|that|you|from|not|answer|source|sources|question)\b/gi;
/**
 * Prüft, ob eine Antwort brauchbar ist. Manche Gratis-Modelle geben statt der Antwort ihre Denknotizen aus
 * (oft Englisch, mit „Analyze the Request“, Wiederholung der Regeln …) – solche Antworten werden verworfen.
 * @returns {string|null} Grund oder null (= brauchbar)
 */
export function unusable(text, { foreign = false } = {}) {
  const t = String(text || '');
  if (/(analy[sz]e the (request|sources|question)|synthesi[sz]e the answer|\*\*rules:?\*\*|FRAGE is (just|only)|the user (is asking|wants)|let me (check|think)|draft(ing)? the (answer|response))/i.test(t)) return 'Denknotizen statt Antwort';
  if (/(^|\n)\s*(Regeln:|QUELLEN:|=====)/.test(t)) return 'Prompt wiederholt';
  // Fremdsprachige Frage (Englisch, Ukrainisch …) → Antwort in dieser Sprache ist richtig, nicht „unbrauchbar“
  if (t.length > 120 && !foreign) {
    const de = (t.match(DE_WORDS) || []).length;
    const en = (t.match(EN_WORDS) || []).length;
    if (en > de) return 'nicht auf Deutsch';
  }
  return null;
}

/**
 * Liest einen Server-Sent-Events-Strom (OpenAI-Format „data: {…}“ bzw. Workers AI „data: {"response": …}“).
 * onPiece(text, chunk) bekommt jedes Textstück. Kommt `idleMs` lang nichts mehr, wird abgebrochen.
 */
async function readSSE(body, onPiece, idleMs = 20000) {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let idle;
  const idleTimeout = () => new Promise((_, rej) => {
    idle = setTimeout(() => rej(Object.assign(new Error('Timeout (Strom stockt)'), { name: 'AbortError' })), idleMs);
  });
  try {
    for (;;) {
      const { value, done } = await Promise.race([reader.read(), idleTimeout()]);
      clearTimeout(idle);
      if (done) break;
      buf += typeof value === 'string' ? value : dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') return;
        let chunk;
        try { chunk = JSON.parse(data); } catch { continue; }
        if (chunk.error) throw Object.assign(new Error(String(chunk.error.message || chunk.error).slice(0, 200)), { status: chunk.error.code || 'Fehler' });
        const piece = chunk.choices?.[0]?.delta?.content ?? chunk.response ?? '';
        if (piece) onPiece(piece, chunk);
      }
    }
  } finally {
    clearTimeout(idle);
    reader.cancel().catch(() => {});
  }
}

async function callOpenAICompatible(p, model, key, messages, { timeoutMs, maxTokens, doFetch, models, onToken, url = p.url }) {
  const extra = { ...(p.extra || {}), ...(p.modelExtra?.[model] || {}) };
  const ctrl = new AbortController();
  let timer;
  // Zeitlimit auch für Transporte ohne AbortSignal (z. B. native HTTP-Anfragen in der App)
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      ctrl.abort();
      const e = new Error('Timeout');
      e.name = 'AbortError';
      reject(e);
    }, timeoutMs);
  });
  try {
    const res = await Promise.race([timeout, doFetch(url, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { Authorization: `Bearer ${key}` } : {}),
        ...(url.includes('openrouter') ? { 'HTTP-Referer': 'https://www.bbs-lingen-tg.de', 'X-Title': 'BBS Lingen TG Assistent' } : {}),
      },
      body: JSON.stringify({
        model: models ? models[0] : model, ...(models ? { models: models.slice(0, OR_MAX_MODELS) } : {}),
        messages, temperature: 0.2, max_tokens: maxTokens, ...extra, ...(onToken ? { stream: true } : {}),
      }),
    })]);
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }
    // Wort für Wort: Das Zeitlimit gilt bis die Antwort freigegeben ist (Qualitätskontrolle in complete()),
    // danach nur noch „Strom stockt“ – eine laufende Antwort wird nicht mittendrin abgeschnitten.
    const isStream = onToken && res.body?.getReader && !/json/i.test(res.headers?.get?.('content-type') || '');
    if (isStream) {
      let content = '';
      let used;
      await Promise.race([timeout, readSSE(res.body, (piece, chunk) => {
        content += piece;
        used = used || chunk.model;
        if (onToken(piece)) clearTimeout(timer);
      })]);
      return models ? { content, model: used } : content;
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    return models ? { content, model: data.model } : content;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fragt die Modelle der Kette nacheinander an, bis eines eine Antwort liefert. Bleibt eines zu lange stumm,
 * wird das nächste parallel gefragt (Wettlauf, LLM_HEDGE_MS) – das schnellere brauchbare gewinnt.
 * @param {{role:string, content:string}[]} messages
 * @param {object} env  Schlüssel/Bindings (process.env, Worker-env oder {} im Browser)
 * @returns {Promise<{text:string, provider:string, model:string, attempts:object[]}>}
 */
export async function complete(messages, env = {}, opts = {}) {
  const chain = (env.LLM_CHAIN ? String(env.LLM_CHAIN).split(',') : DEFAULT_CHAIN).map((s) => s.trim()).filter(Boolean);
  const timeoutMs = Number(env.LLM_TIMEOUT_MS || opts.timeoutMs || 25000);
  const maxTokens = Number(env.LLM_MAX_TOKENS || opts.maxTokens || 1200); // Platz für ausführliche Antworten (ca. 250 Wörter + Quellen)
  // Gesamtzeit-Budget: Danach wird kein weiteres Modell mehr gefragt (→ Suchmodus bzw. Ausweichweg über das Gerät),
  // damit niemand eine Minute auf eine Antwort wartet. 0 = ohne Budget.
  const deadline = Number(env.LLM_DEADLINE_MS ?? opts.deadlineMs ?? 0);
  // Wettlauf: Liefert ein Modell nach so vielen ms noch keinen (brauchbaren) Text, wird das nächste PARALLEL gefragt;
  // wer zuerst brauchbar antwortet, gewinnt (Praxis: Nemotron denkt 8–15 s, Workers AI wäre in 2–4 s da). 0 = aus.
  const hedgeMs = Number(env.LLM_HEDGE_MS ?? opts.hedgeMs ?? 6000);
  const t0 = Date.now();
  const attempts = [];
  const left = () => (deadline ? deadline - (Date.now() - t0) : Infinity);

  // Alle möglichen Versuche (Anbieter × Modell) in Reihenfolge der Kette
  const queue = [];
  for (const name of chain) {
    const p = PROVIDERS[name];
    if (!p) { attempts.push({ provider: name, skipped: 'unbekannt' }); continue; }
    const key = keyFor(p, env);
    if (p.keyEnv && !key) { attempts.push({ provider: name, skipped: 'kein Schlüssel' }); continue; }
    if (p.binding && !env[p.binding]) { attempts.push({ provider: name, skipped: 'kein Binding' }); continue; }
    const models = env[`${name.toUpperCase().replace(/-/g, '_')}_MODELS`]?.split(',') || p.models;
    for (const model of models) queue.push({ name, p, key, model });
  }
  const doFetch = env.FETCH || ((...a) => fetch(...a));
  const badKey = new Set(); // Anbieter mit ungültigem Schlüssel → restliche Modelle überspringen
  let owner = null; // Versuch, dessen Text gerade im Chat steht (Wort für Wort)

  /** Ein Versuch. Löst mit {text, …} auf oder wirft. `lost()` = ein anderer Versuch hat schon gewonnen. */
  async function attempt(c, lost) {
    const { name, p, key, model } = c;
    const id = `${name}/${model}`;
    const started = Date.now();
    const orModels = p.dynamic ? await openRouterFreeModels(env) : null;
    let buf = '';
    const onToken = opts.onDelta && p.stream !== false ? (piece) => {
      if (lost()) throw Object.assign(new Error('überholt'), { status: 'überholt' });
      buf += piece;
      if (owner === c) { opts.onDelta(piece); return true; }
      const vis = sanitize(buf);
      if (vis.length < GATE_CHARS) return false;
      const bad = unusable(vis);
      if (bad) throw Object.assign(new Error(bad), { status: orModels ? 'unbrauchbar' : 'unbrauchbar-pause' });
      if (owner) throw Object.assign(new Error('überholt'), { status: 'überholt' }); // anderer Text steht schon
      owner = c;
      opts.onDelta(buf); // Rohtext (nicht getrimmt – sonst fehlt das Leerzeichen zum nächsten Stück)
      return true;
    } : null;
    const shown = () => owner === c;
    try {
      const l = left();
      let raw;
      if (p.binding) {
        const t = Math.min(timeoutMs, l);
        const timeout = () => new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('Timeout'), { name: 'AbortError' })), t));
        if (onToken) {
          const stream = await Promise.race([env[p.binding].run(model, { messages, max_tokens: p.modelMaxTokens?.[model] || maxTokens, temperature: 0.2, stream: true }), timeout()]);
          let content = '';
          await Promise.race([readSSE(stream, (piece) => { content += piece; onToken(piece); }), shownOr(timeout(), shown)]);
          raw = content;
        } else {
          raw = (await Promise.race([env[p.binding].run(model, { messages, max_tokens: p.modelMaxTokens?.[model] || maxTokens, temperature: 0.2 }), timeout()])).response;
        }
      } else {
        raw = await callOpenAICompatible(p, model, key, messages, {
          timeoutMs: Math.min(p.timeoutMs || timeoutMs, l),
          maxTokens: Math.min(Math.max(maxTokens, p.maxTokens || 0), p.modelTokenCap?.[model] || Infinity), doFetch,
          models: orModels, onToken,
          // Adresse überschreibbar (z. B. OVH_URL für eigene/lokale OpenAI-kompatible Endpunkte oder Tests)
          url: env[`${name.toUpperCase().replace(/-/g, '_')}_URL`] || p.url });
      }
      let used = model;
      if (raw && typeof raw === 'object') { used = raw.model || orModels?.[0] || model; raw = raw.content; }
      const text = sanitize(raw);
      if (!text) throw new Error('leere Antwort');
      const bad = unusable(text, { foreign: !!opts.foreign });
      if (bad) {
        // Bei OpenRouter das konkrete Gratis-Modell für 6 h aussortieren, sonst das Modell 10 min pausieren
        if (orModels) orBlock.set(used, Date.now() + 6 * 3600e3);
        throw Object.assign(new Error(bad), { status: orModels ? 'unbrauchbar' : 'unbrauchbar-pause' });
      }
      if (lost()) throw Object.assign(new Error('überholt'), { status: 'überholt' });
      attempts.push({ provider: name, model: used, ok: true, ms: Date.now() - started });
      return { text, provider: p.label, model: used };
    } catch (err) {
      const status = err.status || (err.name === 'AbortError' ? 'Timeout' : 'Fehler');
      // Schon angezeigter Text gehört zu einem Versuch, der gescheitert ist → im Chat zurücksetzen
      if (owner === c) { owner = null; opts.onReset?.(); }
      attempts.push({ provider: name, model, error: String(status), detail: String(err.cause?.code || err.message).slice(0, 120), ms: Date.now() - started });
      // Für die Kontingent-Anzeige: letzte Fehler der Anbieter merken (ohne Inhalte der Fragen)
      recentErrors.push({ zeit: new Date().toISOString(), anbieter: name, modell: model, status: String(status), meldung: String(err.cause?.code || err.message).replace(/org_\w+|gsk_\w+|sk-\w+/g, '…').slice(0, 200) });
      if (recentErrors.length > 12) recentErrors.shift();
      // Rate-Limit (429, bei Pollinations 402 "FREE_LIMIT") → 45 s Pause, Auth-Fehler → 10 min,
      // Timeout/5xx → 5 s, sonstige (z. B. 400) → keine
      const pause = status === 429 || status === 402 ? 45e3 : status === 401 || status === 403 || status === 'unbrauchbar-pause' ? 600e3
        : status === 'Timeout' || status >= 500 ? 5e3 : 0;
      if (pause) cooldown.set(id, Date.now() + pause);
      if (status === 401 || status === 403) badKey.add(name); // Schlüssel ungültig → nächster Anbieter
      throw err;
    }
  }

  /** Nächsten startbaren Versuch aus der Warteschlange holen (Pausen, Zeitbudget und ungültige Schlüssel beachten) */
  function next() {
    while (queue.length) {
      const c = queue.shift();
      if (badKey.has(c.name)) continue;
      if ((cooldown.get(`${c.name}/${c.model}`) || 0) > Date.now()) { attempts.push({ provider: c.name, model: c.model, skipped: 'Cooldown' }); continue; }
      if (left() < 2000) { attempts.push({ provider: c.name, model: c.model, skipped: 'Zeitbudget' }); continue; }
      return c;
    }
    return null;
  }

  let winner = null;
  const running = new Map(); // Versuch → Promise
  let hedgeBlocked = false;
  const start = (c) => {
    hedgeBlocked = false;
    const pr = attempt(c, () => !!winner && winner !== c).then((r) => ({ c, r }), (e) => ({ c, e }));
    running.set(c, { pr, at: Date.now() });
  };
  let c = next();
  if (c) start(c);
  while (running.size) {
    // Auf das erste Ergebnis warten – oder darauf, dass der jüngste Versuch zu lange ohne Text bleibt (→ Wettlauf)
    const newest = [...running.values()].pop();
    const hedgeIn = hedgeMs && running.size < 2 && !owner && !hedgeBlocked ? Math.max(0, newest.at + hedgeMs - Date.now()) : null;
    let hedgeTimer;
    const hedge = hedgeIn === null ? null : new Promise((res) => { hedgeTimer = setTimeout(() => res({ hedge: true }), hedgeIn); });
    const out = await Promise.race([...[...running.values()].map((x) => x.pr), ...(hedge ? [hedge] : [])]);
    clearTimeout(hedgeTimer);
    if (out.hedge) {
      // Anbieter mit knappem, geteiltem Kontingent (noHedge) nicht parallel starten – auf den laufenden Versuch warten
      if (!owner) { if (queue[0] && PROVIDERS[queue[0].name]?.noHedge) hedgeBlocked = true; else if ((c = next())) start(c); }
      continue;
    }
    running.delete(out.c);
    if (out.r) { winner = out.c; return { ...out.r, attempts }; }
    if (!running.size && (c = next())) start(c);
  }
  const err = new Error('Kein Sprachmodell erreichbar');
  err.attempts = attempts;
  throw err;
}

/**
 * Live-Prüfung: fragt jeden Anbieter der Kette einzeln mit einer Mini-Frage an (für den wöchentlichen Server-Check).
 * @returns {Promise<{provider:string, status:'ok'|'fehler'|'nicht eingerichtet', model?:string, ms?:number, error?:string}[]>}
 */
export async function probe(env = {}) {
  const chain = (env.LLM_CHAIN ? String(env.LLM_CHAIN).split(',') : DEFAULT_CHAIN).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const name of chain) {
    const p = PROVIDERS[name];
    if (!p) continue;
    if ((p.keyEnv && !keyFor(p, env)) || (p.binding && !env[p.binding])) { out.push({ provider: name, status: 'nicht eingerichtet' }); continue; }
    const t0 = Date.now();
    try {
      const r = await complete([{ role: 'user', content: 'Antworte nur mit: OK' }], { ...env, LLM_CHAIN: name, LLM_MAX_TOKENS: '300', LLM_DEADLINE_MS: '0' });
      out.push({ provider: name, status: 'ok', model: r.model, ms: Date.now() - t0 });
    } catch (err) {
      const last = (err.attempts || []).filter((a) => a.error).pop();
      out.push({ provider: name, status: 'fehler', error: last ? `${last.error} ${last.detail || ''}`.trim().slice(0, 160) : 'unbekannt', ms: Date.now() - t0 });
    }
  }
  return out;
}
