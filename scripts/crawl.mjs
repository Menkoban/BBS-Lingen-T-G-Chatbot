#!/usr/bin/env node
/**
 * Crawler für die öffentlichen Inhalte der BBS Lingen – Technik und Gestaltung.
 *
 * Quellen:
 *   1. WordPress-Beiträge (REST-API) – nach Kategorie (Bildungsgang) in Ordner sortiert
 *   2. Statische Seiten (Kontakt, Team, Geschichte …) – als HTML, weil das Theme (BeTheme) den Inhalt
 *      nicht über die REST-API ausliefert
 *   3. PDF-Dokumente aus der Mediathek – nur neueste Fassung je Dokument
 *   4. Instagram-Beiträge aus dem Feed auf der Startseite (Plugin „Smash Balloon“) – werden gesammelt
 *
 * Alles Schulspezifische steht in config/schule.json.
 * Ergebnis: Markdown-Dateien mit Frontmatter in ./knowledge/<ordner>/
 * Aufruf:   npm run crawl            (alles)
 *           npm run crawl:instagram  (nur Instagram, für den täglichen Lauf)
 */
import { mkdir, writeFile, rm, readFile, readdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONFIG = JSON.parse(await readFile(path.join(ROOT, 'config', 'schule.json'), 'utf8'));
const CC = CONFIG.crawler;
const SITE = CONFIG.schule.website;
const OUT = path.join(ROOT, 'knowledge');
// Erst in einen Zwischenordner crawlen und nur übernehmen, wenn das Ergebnis plausibel ist
const STAGE = path.join(ROOT, '.cache', 'knowledge-neu');
const CACHE = path.join(ROOT, '.cache');
const UA = CC.user_agent;
const SINCE = CC.beitraege_ab;
const PDF_EXCLUDE = CC.pdf_ausschliessen.map((s) => new RegExp(s, 'i'));
const INSTA_DIR = path.join(OUT, '10_social_media', 'instagram');
const INSTA_MAX_AGE_DAYS = 365;

// ---------------------------------------------------------------------------
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
td.use(gfm);
td.remove(['script', 'style', 'noscript', 'form', 'iframe', 'svg', 'button', 'input', 'select', 'textarea']);
td.addRule('images', {
  filter: 'img',
  replacement: (_c, node) => {
    const alt = (node.getAttribute('alt') || '').trim();
    return alt && alt.length > 3 ? ` (Bild: ${alt}) ` : '';
  },
});
td.addRule('emptyLinks', {
  filter: (node) => node.nodeName === 'A' && !node.textContent.trim(),
  replacement: () => '',
});

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  hellip: '…', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', auml: 'ä', ouml: 'ö', uuml: 'ü',
  Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', euro: '€' };
const decode = (s = '') => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n] ?? m);

/**
 * Personen-Karten („**Name**“ / „[E-Mail](mailto:…)“ / Leerzeile / Fach-Zeilen) in eine Zeile je Person umbauen.
 * Sonst ordnet die KI die Fach-Zeilen leicht der NÄCHSTEN Person zu (z. B. „Seelsorge / Beratung“).
 */
function personCards(md) {
  return md.replace(
    /\*\*([^*\n]{3,80})\*\*\s*\n\[E-Mail\]\(mailto:([^)\s]+)\)\s*\n\n((?:(?!\*\*)[^\n#|][^\n]*\n?){1,4})/g,
    (_, name, mail, roles) => {
      const r = roles.split('\n').map((x) => x.trim()).filter(Boolean).join(', ');
      return `- **${name.trim()}**: ${r} (E-Mail: ${mail})\n`;
    },
  );
}

/**
 * Tabellen, die das GFM-Plugin als HTML stehen lässt (ohne Kopfzeile oder mit Block-Inhalten), zeilenweise
 * mit Spaltenbeschriftung ausgeben: „- Montag: – · Dienstag: 10:00 – 12:00 · …“.
 * Früher wurden die Zellen einfach aneinandergereiht – leere Zellen fielen weg und Werte rutschten in die
 * falsche Spalte (Praxistest: Öffnungszeiten der Bibliothek landeten beim falschen Wochentag).
 */
export function tableToMd(tableHtml) {
  // Mehrzeilige Zellen (z. B. mehrere Namen mit <br>) mit „ / “ trennen, damit nichts verschmilzt
  const cellText = (h) => td.turndown(h).replace(/\*\*/g, '').split(/\n+/).map((s) => s.trim()).filter(Boolean).join(' / ');
  const rawRows = [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((m) => [...m[1].matchAll(/<t([dh])\b[^>]*>([\s\S]*?)<\/t\1>/gi)]);
  const rows = rawRows.map((r) => r.map((c) => cellText(c[2])));
  const width = rows.length ? Math.max(...rows.map((r) => r.length)) : 0;
  const first = rows[0] || [];
  // Echte Datentabelle: Kopfzeile über alle Spalten, als Überschrift (<th>) oder fett markiert, kurz – und mindestens
  // eine Datenzeile. Namens-Raster ohne Kopfzeile (z. B. „Unsere PS-Leiter“) bleiben Fließtext.
  const headerMarked = (rawRows[0] || []).every((c) => c[1].toLowerCase() === 'h' || /<(strong|b)\b/i.test(c[2]));
  const isHeader = rows.length > 1 && width > 1 && first.length === width && headerMarked
    && first.every((c) => c && c.length <= 60);
  // Sonst (meist Layout-Tabellen mit einer Spalte): wie bisher als Fließtext – Zeilenumbrüche bleiben erhalten
  if (!isHeader) return td.turndown(tableHtml.replace(/<(\/?)(table|tbody|thead|tfoot|tr|td|th)\b[^>]*>/gi, '<$1div>'));
  // Wochenpläne (Spalten = Wochentage, z. B. Öffnungszeiten): eine Zeile je Tag mit allen Zeitfenstern.
  // Zeilenweise („Montag: – · Dienstag: 10–12 · …“) übersah die KI im Test das zweite Zeitfenster am Dienstag.
  const DAY = /^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mo|di|mi|do|fr|sa|so)\.?$/i;
  if (first.every((h) => DAY.test(h))) {
    const isEmpty = (v) => !v || /^[–—-]$/.test(v);
    return first.map((h, j) => {
      const slots = rows.slice(1).map((r) => r[j]).filter((v) => !isEmpty(v));
      const dash = rows.slice(1).some((r) => /^[–—-]$/.test(r[j] || ''));
      return `- ${h}: ${slots.length ? slots.join(', ') : dash ? 'geschlossen' : 'keine Angabe'}`;
    }).join('\n');
  }
  return rows.slice(1)
    .filter((r) => r.some((v) => v && !/^[–—-]$/.test(v))) // Trennzeilen ohne Inhalt weglassen
    .map((r) => first.map((h, j) => `${h}: ${r[j] && r[j] !== '' ? r[j] : '–'}`).join(' · '))
    .map((l) => `- ${l}`).join('\n');
}

export function htmlToMd(html) {
  const md = td.turndown(html || '')
    // Tabellen ohne Kopfzeile / mit Block-Inhalten lässt das GFM-Plugin als HTML stehen → zeilenweise mit Spalten
    .replace(/<table[\s\S]*?<\/table>/gi, (t) => `\n\n${tableToMd(t)}\n\n`)
    .replace(/ /g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return personCards(md);
}

function frontmatter(meta) {
  const esc = (v) => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  return `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${esc(v)}`).join('\n')}\n---\n\n`;
}

const slugify = (s) => s.toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

async function get(url, as = 'json') {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (as === 'json') return await res.json();
      if (as === 'buffer') return Buffer.from(await res.arrayBuffer());
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

const savedNames = new Map(); // "kategorie/name" -> Quelle
async function save(category, name, meta, body) {
  const dir = path.join(STAGE, category);
  await mkdir(dir, { recursive: true });
  // Zwei Seiten mit gleichem Dateinamen (z. B. Wiki-Titel, die sich nur in Groß-/Kleinschreibung unterscheiden)
  // dürfen sich nicht überschreiben → zweite bekommt ein Kürzel aus ihrer Adresse
  const key = `${category}/${name}`;
  // Gleiches Dokument in mehreren Fassungen (WordPress: …/uploads/2020/06/X.pdf und …/uploads/2022/06/X.pdf):
  // nur die NEUESTE behalten – ältere Fassungen widersprechen sich sonst mit der aktuellen (Uhrzeiten, Formulare)
  const upload = (u) => (String(u).match(/\/uploads\/(\d{4})\/(\d{2})\//) || []).slice(1).join('');
  const prev = savedNames.get(key);
  if (prev && prev !== meta.quelle && upload(prev) && upload(meta.quelle)) {
    if (upload(meta.quelle) < upload(prev)) return null; // ältere Fassung → verwerfen
    savedNames.set(key, meta.quelle); // neuere Fassung überschreibt die ältere
  } else if (prev && prev !== meta.quelle) {
    let h = 0;
    for (const ch of String(meta.quelle)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    name = `${name}-${h.toString(36).slice(0, 5)}`;
  }
  savedNames.set(`${category}/${name}`, meta.quelle);
  const file = path.join(dir, `${name}.md`);
  await writeFile(file, frontmatter(meta) + `# ${meta.titel}\n\n${body.trim()}\n`);
  return file;
}

async function pool(items, limit, fn) {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (i < items.length) { const idx = i++; out[idx] = await fn(items[idx], idx); }
  }));
  return out;
}


/** Entfernt wiederkehrende Kopf-/Fußzeilen und fügt umbrochene Zeilen zu Absätzen zusammen. */
export function cleanPdfText(raw) {
  // Seitenumbrüche (\f von pdftotext) als unsichtbare Marken „<!-- Seite N -->“ behalten: build-index merkt sich so
  // die Seite jedes Abschnitts, und der Chatbot kann direkt auf die richtige PDF-Seite verlinken (…pdf#page=N)
  // Weiche Trennzeichen am Zeilenende („Stu\u00AD dienseminare“) wieder zusammenziehen – sonst findet die Suche das Wort nicht
  const pages = raw.replace(/\u00AD\s*/g, '').replace(/\f\s*$/, '').split('\f');
  const lines = pages.flatMap((pg, i) => [...(i ? ['', `<!-- Seite ${i + 1} -->`, ''] : []), ...pg.replace(/[ \t]+/g, ' ').split('\n')])
    .map((l) => l.trim());
  const freq = new Map();
  for (const l of lines) if (l) freq.set(l, (freq.get(l) || 0) + 1);
  const kept = lines.filter((l) => !l || /^<!-- Seite \d+ -->$/.test(l) || (!(freq.get(l) >= 5 && l.length < 120) && !/^[\d.\s]{1,8}$/.test(l)));
  const out = [];
  for (const l of kept) {
    const prev = out[out.length - 1];
    if (l && prev && !/[.:!?;)]$/.test(prev) && /^[a-zäöüß(„"-]/.test(l)) out[out.length - 1] = `${prev} ${l}`;
    else out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------------------------------------------------------------------------
// Hilfen für die BBS-Website

/** Kategorie-Slug → Ordner der Wissensbasis (spezifischste Kategorie gewinnt, „aktuelles“ zuletzt). */
function folderFor(slugs, postSlug = '') {
  // Beitrags-Slug nennt oft die eigene Kategorie (z. B. „vz-bita-2“) → diese zuerst
  const own = slugs.find((s) => CC.ordner[s] && postSlug.startsWith(s));
  if (own) return CC.ordner[own];
  const ordered = [...slugs].sort((a, b) => (a === 'aktuelles' || a === 'newsletter') - (b === 'aktuelles' || b === 'newsletter')
    || (CC.ordner[b] || '').split('/').length - (CC.ordner[a] || '').split('/').length);
  for (const s of ordered) if (CC.ordner[s]) return CC.ordner[s];
  return '08_aktuelles';
}
const isTimeless = (slugs) => slugs.some((s) => CC.zeitlose_kategorien.some((p) => (p.endsWith('-') ? s.startsWith(p) : s === p)));

/** Hauptinhalt einer BeTheme-Seite: alles zwischen <div id="Content"> und <footer>, ohne Navigation/Formulare. */
function mainContent(html) {
  const i = html.indexOf('id="Content"');
  const j = html.indexOf('<footer', i);
  if (i < 0) return '';
  return html.slice(html.lastIndexOf('<', i), j > 0 ? j : undefined)
    .replace(/<(script|style|noscript|nav|form)\b[\s\S]*?<\/\1>/gi, '')
    // E-Mail-Verschleierung der Website („buero[ät]…“) zurückübersetzen, damit die Adresse auffindbar ist
    .replace(/\[(?:ät|at)\]/gi, '@');
}

/** Links auf PDFs aus der Mediathek der Schule (für „PDF ist noch verlinkt → aufnehmen, auch wenn alt“). */
const pdfLinks = (html) => [...String(html).matchAll(/href="([^"]+\.pdf)"/gi)].map((m) => decode(m[1]).split('#')[0]);

/** Dateiname ohne Datumspräfix/Versionsendung → erkennt Fassungen desselben Dokuments (Orgaplan, Bücherlisten). */
export function docKey(url) {
  return decodeURIComponent(url.split('/').pop()).toLowerCase()
    .replace(/\.pdf$/, '')
    .replace(/^\d{6}[-_]?/, '') // 261123Orgaplan2026 → orgaplan2026
    .replace(/^\d{4}-\d{2}-\d{2}[-_]?/, '')
    .replace(/[-_](\d|neu|new|final|v\d+)$/g, '') // Buecherliste-BITA-2026-2 → …-2026
    // Jahreszahlen/Schuljahre und Versionsnummern entfernen: Orgaplan2024 und Orgaplan2026 sind Fassungen desselben Dokuments
    .replace(/[-_]?(19|20)\d{2}([-_/](\d{2}|(19|20)\d{2}))?/g, '')
    .replace(/[-_]?v\d+$/g, '')
    .replace(/[-_]+/g, '-').replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------------------
/** Texterkennung (OCR) für Bilder und gescannte PDFs – nur wenn `tesseract` installiert ist (im GitHub-Ablauf: ja). */
let hasOcr;
function ocrAvailable() {
  if (hasOcr === undefined) { try { execFileSync('tesseract', ['--version'], { stdio: 'ignore' }); hasOcr = true; } catch { hasOcr = false; } }
  return hasOcr;
}
/** Erkannten Text säubern; null, wenn zu wenig sinnvoller Text (Fotos ohne Schrift, Logos). */
export function cleanOcr(raw) {
  const lines = String(raw).split('\n').map((l) => l.replace(/[|_~^°»«]+/g, ' ').replace(/\s+/g, ' ').trim())
    // Zeilen behalten, die überwiegend aus Buchstaben/Ziffern bestehen und mind. ein „echtes“ Wort enthalten
    .filter((l) => l.length >= 3 && /[a-zäöüß]{3,}/i.test(l) && (l.match(/[a-zäöüß0-9]/gi) || []).length / l.length > 0.6);
  const text = lines.join('\n');
  const words = text.match(/[a-zäöüß]{4,}/gi) || [];
  return words.length >= 25 ? text : null;
}
async function ocrFile(file) {
  try { return execFileSync('tesseract', [file, '-', '-l', 'deu', '--psm', '3'], { maxBuffer: 20e6, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch { return ''; }
}
async function ocrImageUrl(url, key) {
  const dir = path.join(CACHE, 'ocr');
  await mkdir(dir, { recursive: true });
  const txt = path.join(dir, `${key}.txt`);
  if (existsSync(txt)) return readFile(txt, 'utf8');
  const img = path.join(dir, `${key}${path.extname(url.split('?')[0]) || '.jpg'}`);
  await writeFile(img, await get(url, 'buffer'));
  const out = await ocrFile(img);
  await writeFile(txt, out);
  return out;
}
async function ocrPdf(local, key) {
  const dir = path.join(CACHE, 'ocr');
  await mkdir(dir, { recursive: true });
  const txt = path.join(dir, `pdf-${key}.txt`);
  if (existsSync(txt)) return readFile(txt, 'utf8');
  const base = path.join(dir, `pdf-${key}`);
  try { execFileSync('pdftoppm', ['-r', '170', '-png', '-f', '1', '-l', '6', local, base], { stdio: 'ignore' }); } catch { return ''; }
  let out = '';
  for (const f of (await readdir(dir)).filter((x) => x.startsWith(`pdf-${key}-`) && x.endsWith('.png')).sort()) {
    out += `${await ocrFile(path.join(dir, f))}\n\f`;
    await rm(path.join(dir, f));
  }
  await writeFile(txt, out);
  return out;
}
const OCR_NOTE = '> Hinweis: Dieser Text wurde automatisch aus einem Bild/Scan erkannt. Einzelne Angaben (v. a. Zahlen, Uhrzeiten, Namen) können Lesefehler enthalten – im Zweifel das Original ansehen.';

async function crawlPosts(stats, linkedPdfs) {
  const cats = await get(`${SITE}/wp-json/wp/v2/categories?per_page=100&_fields=id,slug`);
  const slugOf = Object.fromEntries(cats.map((c) => [c.id, c.slug]));
  const fields = '_fields=id,slug,link,title,content,date,modified,categories,featured_media';
  const posts = [];
  for (let page = 1; ; page++) {
    const batch = await get(`${SITE}/wp-json/wp/v2/posts?per_page=100&page=${page}&${fields}`).catch(() => []);
    posts.push(...batch);
    if (!batch.length) break; // WordPress liefert manchmal < 100 pro Seite (gefilterte Anhänge) – erst bei leerer Seite aufhören
  }
  const HID = CC.versteckte_kategorie || {};
  const hidTitle = HID.ausschliessen_titel ? new RegExp(HID.ausschliessen_titel, 'i') : null;
  const hidSlug = HID.ausschliessen_slug ? new RegExp(HID.ausschliessen_slug, 'i') : null;
  const slugFolder = (slug) => (CC.slug_ordner || []).find(([re]) => new RegExp(re, 'i').test(slug))?.[1];
  const titleOf = (p) => decode(p.title.rendered.replace(/<[^>]+>/g, ' ')).replace(/\u00AD/g, '').replace(/\s+/g, ' ').trim();
  // Neueste zuerst: bei gleichem Titel in der versteckten Kategorie (z. B. zwei Fassungen „IT-Berufe“) gewinnt die neuere
  posts.sort((a, b) => b.date.localeCompare(a.date));
  const hiddenTitles = new Set();
  for (const p of posts) {
    const slugs = p.categories.map((id) => slugOf[id]).filter(Boolean);
    if (slugs.some((s) => CC.kategorien_ausschliessen.includes(s))) { stats.skipped.push(`Kategorie ausgeschlossen: ${p.slug}`); continue; }
    const title = titleOf(p);
    // Arbeitskopien der Redaktion („Kopie von – Löschen nach …“) gehören nicht in die Wissensbasis
    if (/kopie von|löschen nach/i.test(title)) { stats.skipped.push(`Arbeitskopie: ${p.slug}`); continue; }
    const hidden = slugs.includes(HID.name);
    const mapped = slugFolder(p.slug);
    // Versteckte Kategorie: false = nichts, 'zugeordnet' = nur Seiten mit Ordner-Zuordnung (Bildungsangebote/Service), true = alle
    if (hidden && (!HID.aufnehmen || (HID.aufnehmen === 'zugeordnet' && !mapped))) { stats.hidden++; continue; }
    if (hidden) {
      if ((hidTitle && hidTitle.test(title)) || (hidSlug && hidSlug.test(p.slug))) { stats.skipped.push(`Versteckt + Altlast: ${p.slug}`); continue; }
      if (hiddenTitles.has(title.toLowerCase())) { stats.skipped.push(`Versteckt, ältere Fassung: ${p.slug}`); continue; }
      hiddenTitles.add(title.toLowerCase());
    }
    const visible = slugs.filter((s) => s !== HID.name);
    const timeless = isTimeless(visible) || !!mapped;
    if (!timeless && p.date < SINCE) { stats.old++; continue; }
    let body = htmlToMd(p.content.rendered.replace(/\[\/?[a-z_]+[^\]]*\]/g, ''));
    pdfLinks(p.content.rendered).forEach((u) => linkedPdfs.add(u));
    // Beiträge, die (fast) nur aus Bildern bestehen (Plakate, Einladungen): Text per OCR aus den Bildern lesen
    if (body.replace(/\(Bild:[^)]*\)/g, '').trim().length < 80) {
      const imgs = [...p.content.rendered.matchAll(/<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+\.(?:jpe?g|png))"/gi)].map((m) => decode(m[1]))
        // Originalgröße statt Vorschaubild (…-300x200.jpg → ….jpg)
        .map((u) => u.replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1'));
      // Viele Ankündigungen bestehen nur aus dem Beitragsbild (Plakat) → dieses lesen
      if (!imgs.length && p.featured_media && ocrAvailable() && p.date >= SINCE) {
        try {
          const media = await get(`${SITE}/wp-json/wp/v2/media/${p.featured_media}?_fields=source_url,mime_type,alt_text`);
          if (/^image\//.test(media.mime_type || '')) imgs.push(media.source_url);
        } catch { /* kein Beitragsbild abrufbar */ }
      }
      let ocr = '';
      if (imgs.length && ocrAvailable() && p.date >= SINCE) {
        for (const [i, u] of [...new Set(imgs)].slice(0, 4).entries()) {
          try { const t = cleanOcr(await ocrImageUrl(u, `${p.id}-${i}`)); if (t) ocr += `${t}\n\n`; } catch { /* Bild nicht ladbar */ }
        }
      }
      if (ocr) { body = `${body}\n\n${OCR_NOTE}\n\n${ocr}`.trim(); stats.ocrPosts++; }
      else if (body.length < 40) { stats.skipped.push(`Beitrag ohne Inhalt${imgs.length && !ocrAvailable() ? ' (nur Bilder, OCR nicht installiert)' : ''}: ${p.slug}`); continue; }
    }
    const folder = mapped || folderFor(visible, p.slug);
    const name = folder.startsWith('08_') ? `${p.date.slice(0, 10)}_${p.slug}`.slice(0, 90) : p.slug.slice(0, 80);
    await save(folder, name, {
      titel: title, quelle: p.link,
      typ: folder.startsWith('08_') ? 'Aktuelles (Beitrag)' : 'Webseite', kategorie: folder,
      // Zeitlose Bildungsgang-Beiträge: letztes Änderungsdatum zählt, Neuigkeiten: Veröffentlichungsdatum
      stand: (timeless ? p.modified : p.date).slice(0, 10), bildungsgang: visible.filter((s) => s !== 'aktuelles').join(','),
    }, body);
    stats.posts++;
  }
}

async function crawlPages(stats, linkedPdfs) {
  const pages = await get(`${SITE}/wp-json/wp/v2/pages?per_page=100&_fields=id,slug,link,title,modified`);
  for (const p of pages) {
    if (CC.seiten_ausschliessen.includes(p.slug)) continue;
    const folder = CC.seiten[p.slug];
    if (!folder) continue; // Übersichtsseiten (Bildungsangebote …) bestehen nur aus Beitrags-Kacheln → über Beiträge abgedeckt
    try {
      const html = mainContent(await get(p.link, 'text'));
      pdfLinks(html).forEach((u) => linkedPdfs.add(u));
      const body = htmlToMd(html).replace(/^Do you like it\?.*$/gim, '').replace(/^\[?Mehr erfahren\]?.*$/gim, '');
      if (body.length < 40) { stats.skipped.push(`Seite ohne Inhalt: ${p.slug}`); continue; }
      await save(folder, p.slug, {
        titel: decode(p.title.rendered).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), quelle: p.link,
        typ: 'Webseite', kategorie: folder, stand: p.modified.slice(0, 10),
      }, body);
      stats.pages++;
    } catch (err) { stats.skipped.push(`Seiten-Fehler: ${p.slug} (${err.message})`); }
  }
}

/** Fußzeile der Startseite: Adresse, Telefon, Öffnungszeiten + feste Links (Anmeldung, Mensa, Social Media). */
async function crawlStammdaten(stats, homeHtml) {
  const s = CONFIG.schule;
  const footer = (homeHtml.match(/Hier erreichen Sie uns[\s\S]*?(?=Impressum)/i) || [''])[0];
  const body = [
    htmlToMd(footer),
    '',
    ...(s.email ? [`**E-Mail (Sekretariat):** ${s.email}`, ''] : []),
    ...(s.schultraeger ? [`**Schulträger:** ${s.schultraeger}`, ''] : []),
    '## Wichtige Links',
    `- Online-Anmeldung: ${s.anmeldung_url}`,
    `- Speiseplan der Mensa: ${s.mensa_url}`,
    `- Instagram: ${s.instagram}`,
    `- TikTok: ${s.tiktok}`,
    `- Datenschutz: ${s.datenschutz_url}`,
    ...(s.iserv_url ? [`- IServ (Schulserver, E-Mail, Aufgaben): ${s.iserv_url}`] : []),
    ...(s.webuntis_ausbilder_url ? [`- WebUntis-Zugang für Ausbildungsbetriebe (Stundenplan/Fehlzeiten der Auszubildenden): ${s.webuntis_ausbilder_url}`] : []),
    ...(s.broschuere_url ? [`- Schulbroschüre / Schulportfolio (online blättern): ${s.broschuere_url}`] : []),
  ].join('\n');
  // Anmeldeportal: Text der Startseite übernehmen (erklärt die drei Wege: Vollzeit, Berufsschule, Betriebe)
  try {
    const portal = await get(s.anmeldung_url, 'text');
    const text = decode(portal.replace(/<(script|style|nav)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, '\n'))
      .split('\n').map((l) => l.trim()).filter(Boolean);
    const from = text.findIndex((l) => /Online-Bewerbungssystem/i.test(l));
    const to = text.findIndex((l) => /Copyright/i.test(l));
    const lines = text.slice(from >= 0 ? from : 0, to > 0 ? to : undefined).filter((l) => l.length > 3);
    if (lines.join(' ').length > 200) {
      await save('02_anmeldung_beratung', 'online-anmeldung-portal', {
        titel: 'Online-Anmeldung: So funktioniert das Anmeldeportal (Vollzeit bewerben, Berufsschule anmelden, Betriebe)',
        quelle: s.anmeldung_url, typ: 'Webseite', kategorie: '02_anmeldung_beratung', stand: new Date().toISOString().slice(0, 10),
      }, `Die Anmeldung an der ${s.name} läuft online über das Anmeldeportal: ${s.anmeldung_url}\n\n${lines.join('\n')}`);
      stats.pages++;
    }
  } catch (err) { stats.skipped.push(`Anmeldeportal nicht lesbar (${err.message})`); }
  await save('00_stammdaten', 'kontakt-adresse-oeffnungszeiten', {
    titel: `Kontakt, Adresse, Öffnungszeiten und wichtige Links – ${s.name}`, quelle: `${SITE}/`,
    typ: 'Webseite', kategorie: '00_stammdaten', stand: new Date().toISOString().slice(0, 10),
  }, body);
  stats.pages++;
}

function pdfFolder(url) {
  const f = decodeURIComponent(url.split('/').pop()).toLowerCase();
  for (const [re, folder] of CC.pdf_ordner) if (new RegExp(re, 'i').test(f)) return folder;
  return '07_service/dokumente';
}

async function crawlPdfs(stats, linkedPdfs) {
  let hasPdftotext = true;
  try { execFileSync('pdftotext', ['-v'], { stdio: 'ignore' }); } catch { hasPdftotext = false; }
  if (!hasPdftotext) { stats.skipped.push('PDFs übersprungen: `pdftotext` (poppler-utils) nicht installiert'); return; }

  const media = [];
  for (let page = 1; ; page++) {
    const batch = await get(`${SITE}/wp-json/wp/v2/media?per_page=100&page=${page}&mime_type=application/pdf&_fields=id,source_url,title,date,modified`).catch(() => []);
    media.push(...batch);
    if (!batch.length) break; // WordPress liefert manchmal < 100 pro Seite (gefilterte Anhänge) – erst bei leerer Seite aufhören
  }
  stats.pdfTotal = media.length;
  // Aufnehmen: alles ab Stichtag + ältere PDFs, die in aufgenommenen Seiten/Beiträgen noch verlinkt sind
  const norm = (u) => u.replace(/^http:/, 'https:');
  const linked = new Set([...linkedPdfs].map(norm));
  const wanted = media.filter((m) => m.date >= SINCE || linked.has(norm(m.source_url)));
  stats.pdfOld = media.length - wanted.length;
  // Neueste Fassung je Dokument
  wanted.sort((a, b) => b.date.localeCompare(a.date));
  const byKey = new Set();
  const latest = wanted.filter((m) => {
    const k = docKey(m.source_url);
    if (byKey.has(k)) { stats.skipped.push(`Ältere Fassung: ${m.source_url}`); return false; }
    byKey.add(k); return true;
  });

  await mkdir(path.join(CACHE, 'pdf'), { recursive: true });
  const seen = new Set();
  await pool(latest, 4, async (m) => {
    const url = m.source_url;
    if (PDF_EXCLUDE.some((re) => re.test(url))) { stats.skipped.push(`PDF ausgeschlossen: ${url}`); return; }
    const local = path.join(CACHE, 'pdf', `${m.id}.pdf`);
    try {
      if (!existsSync(local)) await writeFile(local, await get(url, 'buffer'));
      const raw = execFileSync('pdftotext', ['-enc', 'UTF-8', local, '-'], { maxBuffer: 50e6 }).toString();
      let text = cleanPdfText(raw);
      if (text.length < 150) {
        // Gescanntes PDF: Texterkennung (nur neuere Dokumente, max. 6 Seiten)
        const t = ocrAvailable() && m.date >= SINCE ? cleanOcr(await ocrPdf(local, m.id)) : null;
        if (!t) { stats.noText.push(url); return; }
        text = `${OCR_NOTE}\n\n${t}`; stats.ocrPdfs++;
      }
      const hash = createHash('sha1').update(text).digest('hex');
      if (seen.has(hash)) { stats.skipped.push(`PDF-Duplikat: ${url}`); return; }
      seen.add(hash);
      const file = decodeURIComponent(url.split('/').pop());
      const title = decode(m.title?.rendered || file).replace(/[-_]+/g, ' ').trim();
      const folder = pdfFolder(url);
      await save(folder, slugify(file.replace(/\.pdf$/i, '')), {
        titel: `PDF: ${title}`, quelle: url, typ: 'PDF-Dokument', kategorie: folder, stand: m.date.slice(0, 10),
      }, text);
      stats.pdfs++;
    } catch (err) {
      stats.skipped.push(`PDF-Fehler: ${url} (${err.message})`);
    }
  });
}

/**
 * Instagram: Das Plugin „Smash Balloon Instagram Feed“ schreibt die neuesten Beiträge samt vollem Text
 * in die Startseite (Bild-Alt-Text, Datum in data-date). Wir lesen nur die Schul-Website – nicht Instagram.
 * Beiträge werden GESAMMELT (nie überschrieben), nach INSTA_MAX_AGE_DAYS Tagen entfernt.
 */
export function parseInstagram(homeHtml) {
  const items = [];
  for (const m of homeHtml.matchAll(/<div class="sbi_item[^"]*"[^>]*?data-date="(\d+)"[\s\S]*?href="(https:\/\/www\.instagram\.com\/(?:p|reel)\/([\w-]+)\/?)"[\s\S]*?<img[^>]*?alt="([^"]*)"/g)) {
    const [, ts, link, code, alt] = m;
    const caption = decode(alt).trim();
    if (caption.length < 20) continue;
    items.push({ code, link, date: new Date(+ts * 1000).toISOString().slice(0, 10), caption });
  }
  return items;
}

async function crawlInstagram(stats, homeHtml) {
  await mkdir(INSTA_DIR, { recursive: true });
  for (const it of parseInstagram(homeHtml)) {
    const file = path.join(INSTA_DIR, `${it.date}_${it.code}.md`);
    const first = it.caption.split('\n')[0].replace(/[#*_]/g, '').slice(0, 90);
    const meta = { titel: `Instagram (${it.date}): ${first}`, quelle: it.link, typ: 'Instagram-Beitrag',
      kategorie: '10_social_media', stand: it.date };
    if (!existsSync(file)) stats.instaNew++;
    await writeFile(file, frontmatter(meta) + `# ${meta.titel}\n\n${it.caption}\n`);
    stats.insta++;
  }
  const cutoff = new Date(Date.now() - INSTA_MAX_AGE_DAYS * 864e5).toISOString().slice(0, 10);
  for (const f of await readdir(INSTA_DIR)) {
    if (/^\d{4}-\d{2}-\d{2}_/.test(f) && f.slice(0, 10) < cutoff) { await rm(path.join(INSTA_DIR, f)); stats.instaRemoved++; }
  }
}

// ---------------------------------------------------------------------------
// Ohne Crawl laden (z. B. für Tests): CRAWL_LIB=1
if (process.env.CRAWL_LIB !== '1') await main();

async function main() {
  const onlyInsta = process.argv.includes('--nur-instagram');
  const stats = { hidden: 0, ocrPosts: 0, ocrPdfs: 0, pages: 0, posts: 0, old: 0, pdfs: 0, pdfTotal: 0, pdfOld: 0, insta: 0, instaNew: 0, instaRemoved: 0,
    noText: [], skipped: [] };
  const homeHtml = await get(`${SITE}/`, 'text');

  console.log('→ Instagram (Feed auf der Startseite) …');
  await crawlInstagram(stats, homeHtml);
  console.log(`  ${stats.insta} Beiträge im Feed, davon ${stats.instaNew} neu, ${stats.instaRemoved} veraltete entfernt`);
  if (onlyInsta) return;

  const generated = ['00_stammdaten', '01_schule', '02_anmeldung_beratung', '03_teilzeit_berufsschule', '04_vollzeit',
    '05_weiterbildung', '06_schulleben', '07_service', '08_aktuelles'];
  await rm(STAGE, { recursive: true, force: true });
  await mkdir(STAGE, { recursive: true });
  const linkedPdfs = new Set();

  console.log('→ Beiträge (nach Bildungsgang) …');
  await crawlPosts(stats, linkedPdfs);
  console.log('→ Seiten (Kontakt, Team, Geschichte …) …');
  await crawlPages(stats, linkedPdfs);
  await crawlStammdaten(stats, homeHtml);
  console.log('→ PDF-Dokumente …');
  await crawlPdfs(stats, linkedPdfs);

  // Plausibilitätsprüfung: Fällt eine Quelle aus, bleibt der bisherige Stand dieses Ordners erhalten.
  // Ordner 09 (eigene Ergänzungen) und 10 (Social Media, gesammelt) werden nie angefasst.
  const countMd = async (dir) => {
    if (!existsSync(dir)) return 0;
    const entries = await readdir(dir, { recursive: true });
    return entries.filter((f) => f.endsWith('.md')).length;
  };
  const warnings = [];
  let replaced = 0;
  for (const dir of generated) {
    const before = await countMd(path.join(OUT, dir));
    const after = await countMd(path.join(STAGE, dir));
    if (before >= 3 && after < before * 0.5) {
      warnings.push(`Ordner ${dir}: nur ${after} statt bisher ${before} Dokumente gefunden – alter Stand bleibt erhalten. Bitte prüfen, ob sich die Website geändert hat.`);
      continue;
    }
    await rm(path.join(OUT, dir), { recursive: true, force: true });
    if (after) await cp(path.join(STAGE, dir), path.join(OUT, dir), { recursive: true });
    replaced++;
  }
  if (!replaced) {
    console.error(`✗ Keine Quelle lieferte plausible Daten – Wissensbasis bleibt unverändert.\n${warnings.join('\n')}`);
    process.exit(1);
  }
  await writeFile(path.join(CACHE, 'crawl-warnungen.txt'), warnings.join('\n'));
  for (const w of warnings) console.warn(`⚠ ${w}`);

  const report = [
    `# Crawl-Bericht`, ``, `Stand: ${new Date().toISOString()}`, ``,
    `| Quelle | Anzahl |`, `|---|---|`,
    `| Webseiten | ${stats.pages} |`,
    `| Beiträge (aufgenommen) | ${stats.posts} |`,
    `| Beiträge vor ${SINCE} (weggelassen, Neuigkeiten) | ${stats.old} |`,
    `| PDF-Dokumente (aufgenommen, neueste Fassung) | ${stats.pdfs} |`,
    `| PDFs in der Mediathek gesamt / alt & nicht mehr verlinkt | ${stats.pdfTotal} / ${stats.pdfOld} |`,
    `| PDFs ohne Text (auch nach Texterkennung) | ${stats.noText.length} |`,
    `| Beiträge der versteckten Kategorie (nicht aufgenommen) | ${stats.hidden} |`,
    `| Per Texterkennung (OCR) gelesen: Bild-Beiträge / Scan-PDFs | ${stats.ocrPosts} / ${stats.ocrPdfs} |`,
    `| Instagram-Beiträge im Feed / neu | ${stats.insta} / ${stats.instaNew} |`,
    ...(warnings.length ? [``, `## ⚠ Warnungen`, ``, ...warnings.map((w) => `- ${w}`)] : []),
    ``, `## PDFs ohne Text (${stats.noText.length})`, ``, ...stats.noText.sort().map((s) => `- ${s}`),
    ``, `## Übersprungen (${stats.skipped.length})`, ``, ...stats.skipped.sort().map((s) => `- ${s}`), ``,
  ].join('\n');
  await writeFile(path.join(OUT, 'CRAWL_REPORT.md'), report);
  console.log(report.split('## PDFs ohne Text')[0]);
}
