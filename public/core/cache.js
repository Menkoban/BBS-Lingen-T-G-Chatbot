/**
 * Antwortspeicher für häufige Fragen (nur serverseitig genutzt: Worker und Node-Server).
 *
 * Fragen mit denselben Inhaltswörtern teilen sich eine Antwort, z. B. „Wann ist Bewerbungsschluss?“ und
 * „bewerbungsschluss wann“. Verneinungen („nicht“, „kein“ …) gehören zum Schlüssel, damit „Muss ich …“ und
 * „Muss ich nicht …“ getrennt bleiben. Gespeichert werden nur KI-Antworten auf Fragen OHNE Gesprächsverlauf.
 * Der Schlüssel enthält den Stand der Wissensbasis, der Suche und der KI-Regeln: Nach einem Update gelten alte Antworten
 * nicht mehr.
 */
import { tokenize, SEARCH_VERSION } from './rag.js';

/** Bei Änderungen an den KI-Regeln (Prompt) hochzählen, damit gespeicherte Antworten verfallen.
 *  Änderungen an der Suche zählen über SEARCH_VERSION (rag.js) automatisch mit. */
export const ANSWER_RULES_VERSION = '2026-12-21d';

const NEGATION = /(^|[^a-zäöüß])(nicht|kein|keine|keinen|keiner|keinem|keines|nie|niemals|ohne)(?=[^a-zäöüß]|$)/g;

/**
 * @param {string} question
 * @param {string} kbVersion Stand der Wissensbasis (z. B. index.built)
 * @returns {string|null} Schlüssel oder null (nicht speicherbar)
 */
export function cacheKey(question, kbVersion = '') {
  const q = String(question || '').toLowerCase().slice(0, 800);
  const stems = [...new Set(tokenize(q))].sort();
  if (!stems.length) return null;
  const neg = [...q.matchAll(NEGATION)].map((m) => m[2]).sort().join('+');
  return `${ANSWER_RULES_VERSION}|${SEARCH_VERSION}|${kbVersion}|${stems.join(' ')}|${neg}`;
}

/** Einfacher Speicher im Arbeitsspeicher mit Ablaufzeit und Größenbegrenzung (älteste fliegen raus). */
export function createMemoryCache({ max = 500, ttlMs = 24 * 3600e3 } = {}) {
  const map = new Map();
  return {
    get(key) {
      const e = key && map.get(key);
      if (!e) return null;
      if (e.exp < Date.now()) { map.delete(key); return null; }
      map.delete(key); map.set(key, e); // zuletzt benutzt nach hinten
      return e.value;
    },
    set(key, value) {
      if (!key) return;
      map.set(key, { value, exp: Date.now() + ttlMs });
      while (map.size > max) map.delete(map.keys().next().value);
    },
    get size() { return map.size; },
  };
}

/** Darf diese Antwort gespeichert werden? Nur echte KI-Antworten (kein Suchmodus, kein Fehler). */
export function cacheable(result, history) {
  return result && result.mode === 'llm' && (!history || !history.length);
}

/** Speicherbare Form (ohne interne Diagnosedaten) */
export function toCached(result) {
  const { answer, sources, mode, provider, model } = result;
  return { answer, sources, mode, provider, model };
}
