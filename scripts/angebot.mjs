#!/usr/bin/env node
/**
 * Aktuelles Bildungsangebot laut Website ermitteln.
 *
 * Hintergrund (Meldung 22.12.2026): Tegel nannte Berufe, die die Schule nicht mehr anbietet. Ursache: Alte Seiten
 * (z. B. in der WordPress-Kategorie „_unsichtbar“ oder Schulformen von 2018) sind weiter abrufbar und über alte
 * Seitenleisten verlinkt – die Website führt sie aber nicht mehr in ihren Angebotslisten.
 *
 * Maßgeblich ist deshalb, was die Website selbst als Angebot aufführt:
 *   Hauptmenü „Bildungsangebote“ → Seite je Berufsfeld bzw. Schulform → die dort im Inhalt verlinkten Seiten.
 *   Verlinkt eine solche Schulform-Seite weitere Schulform-Seiten (BFS dual → 7 Schwerpunkte), zählen diese mit.
 *
 * Ergebnis: knowledge/angebot.json  { stand, seiten: [URL …], je_bereich: { Menüseite: [URL …] } }
 * Genutzt von scripts/uebersichten.mjs. Schlägt der Abruf fehl oder ist das Ergebnis unplausibel, bleibt die alte Datei.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONFIG = JSON.parse(await readFile(path.join(ROOT, 'config', 'schule.json'), 'utf8'));
const SITE = CONFIG.schule.website.replace(/\/$/, '');
const UA = CONFIG.crawler.user_agent;
const OUT = path.join(ROOT, 'knowledge', 'angebot.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(40000) });
      if (r.ok) return await r.text();
    } catch { /* erneut versuchen */ }
    await sleep(1500 * (i + 1));
  }
  return '';
}
const host = new URL(SITE).host.replace(/^www\./, '');
function norm(href, base) {
  let u;
  try { u = new URL(href.replace(/&amp;/g, '&'), base); } catch { return null; }
  if (u.host.replace(/^www\./, '') !== host) return null;
  if (/\.(pdf|jpe?g|png|gif|svg|zip|docx?|xlsx?|pptx?|mp4|ics|css|js|webp|ico|php)$/i.test(u.pathname)) return null;
  if (/\/(wp-json|wp-admin|wp-content|wp-includes|feed|tag|author|category)\//.test(u.pathname)) return null;
  return `${SITE}${u.pathname.endsWith('/') ? u.pathname : `${u.pathname}/`}`;
}
const hrefs = (html, base) => new Set([...html.matchAll(/href="([^"#]+)"/g)].map((m) => norm(m[1], base)).filter(Boolean));
/** Menü (Kopf, Navigation, Fuß) und eigentlichen Inhalt trennen */
function split(html) {
  const re = /<(header|nav|footer)\b[\s\S]*?<\/\1>/g;
  return { menu: (html.match(re) || []).join(' '), inhalt: html.replace(re, ' ') };
}
const isOffer = (u) => /\/(tz|vz)-[^/]+\/$/.test(u);

const home = await page(`${SITE}/`);
const menu = hrefs(split(home).menu, `${SITE}/`);
const bereiche = [...menu].filter((u) => /\/bildungsangebote\/.+/.test(u));
const jeBereich = {};
const seiten = new Set();
for (const b of bereiche) {
  await sleep(400);
  const html = await page(b);
  if (!html) continue;
  const first = [...hrefs(split(html).inhalt, b)].filter((u) => !menu.has(u) && u !== b);
  const list = new Set(first);
  // Zweite Stufe nur von Angebots-Seiten zu Angebots-Seiten (z. B. „Berufsfachschule dual“ → ihre Schwerpunkte)
  for (const f of first.filter(isOffer)) {
    await sleep(400);
    const sub = await page(f);
    for (const u of hrefs(split(sub).inhalt, f)) if (isOffer(u) && !menu.has(u)) list.add(u);
  }
  jeBereich[b.replace(SITE, '')] = [...list].sort();
  for (const u of list) seiten.add(u);
}

const angebote = [...seiten].filter(isOffer);
// Plausibilität: Die Schule hat rund 35 Berufe und 20 Schulform-Seiten – bei deutlich weniger war der Abruf gestört
if (bereiche.length < 10 || angebote.length < 40) {
  console.error(`✗ Angebot unplausibel (${bereiche.length} Menüseiten, ${angebote.length} Angebotsseiten) – alte Datei bleibt.`);
  process.exit(existsSync(OUT) ? 0 : 1);
}
await writeFile(OUT, `${JSON.stringify({ stand: new Date().toISOString().slice(0, 10), quelle: `${SITE}/bildungsangebote/`, seiten: [...seiten].sort(), je_bereich: jeBereich }, null, 1)}\n`);
console.log(`✓ knowledge/angebot.json (${bereiche.length} Menüseiten, ${angebote.length} Angebotsseiten)`);
