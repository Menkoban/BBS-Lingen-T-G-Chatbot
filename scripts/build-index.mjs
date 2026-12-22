#!/usr/bin/env node
/**
 * Zerlegt die Markdown-Wissensbasis (./knowledge) in Text-Abschnitte ("Chunks")
 * und schreibt sie nach ./public/data/index.json.
 *
 * Aufruf: npm run index
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createIndex } from '../public/core/rag.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const KB = path.join(ROOT, 'knowledge');
const OUT = process.env.INDEX_OUT || path.join(ROOT, 'public', 'data', 'index.json');

const MAX = +(process.env.CHUNK_MAX || 600); // Zeichen pro Chunk (≈ 250–300 Tokens)
const OVERLAP = +(process.env.CHUNK_OVERLAP || 100);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : p;
  }));
  return files.flat().filter((f) => f.endsWith('.md') && !/README|CRAWL_REPORT|VORLAGE/i.test(path.basename(f)));
}

/**
 * Textreinigung vor dem Indexieren (Fund aus dem Voll-Audit): unsichtbare Trennzeichen zerteilen Wörter
 * („Maschinen­technik“ wird sonst nicht gefunden), E-Mail-Adressen stehen als „name[ät]…“, Tabellenreste aus HTML.
 */
function tidy(text) {
  return text
    .replace(/&shy;|\u00ad/g, '')
    .replace(/\s*(\\?\[ät\\?\]|\(ät\)|\[at\]|\(at\))\s*/gi, '@')
    .replace(/<\/?(td|tr|tbody|table|th|thead|span|div|p|br)\b[^>]*>/gi, ' ')
    .replace(/(\d)\\\./g, '$1.')
    .replace(/[ \t]{2,}/g, ' ');
}

/**
 * PDF-Dokumente haben oft kryptische Titel („BFR Info Arbeitsmaterial 2026 NEU“, „Einschulung 2526 Holztechnik“).
 * Für die Suche wird der Titel um den ausgeschriebenen Bildungsgang und die Art des Dokuments ergänzt, damit
 * „Was brauche ich für die Kfz-Berufsfachschule?“ das Dokument findet (Fund aus dem Voll-Audit: 07_service am schwächsten).
 */
const KUERZEL = [
  [/\bbfr\b|kfz|fahrzeugtechnik/i, 'Berufsfachschule Fahrzeugtechnik (Kfz)'], [/\bbfh\b|holz/i, 'Berufsfachschule Holztechnik (Tischler)'],
  [/\bbff\b|farbtechnik|broeker/i, 'Berufsfachschule Farbtechnik und Raumgestaltung (Maler, Lackierer)'], [/\bbfb\b/i, 'Berufsfachschule Bautechnik'],
  [/\bbfem\b|mechatronik/i, 'Berufsfachschule Mechatronik'], [/\bbfe\b/i, 'Berufsfachschule Elektrotechnik'], [/\bbfc\b|chemie/i, 'Berufsfachschule Chemietechnik'],
  [/\bbfm\b/i, 'Berufsfachschule Metalltechnik'], [/\bbfk\b/i, 'Berufsfachschule Körperpflege (Friseur)'], [/labau|land-?bfs/i, 'Berufsfachschule Land- und Baumaschinentechnik'],
  [/\bfog\b/i, 'Fachoberschule Gestaltung'], [/\bfot\b/i, 'Fachoberschule Technik'], [/\bfos\b/i, 'Fachoberschule Technik und Gestaltung'],
  [/fsbt/i, 'Fachschule Bautechnik (Technikerschule)'], [/fset/i, 'Fachschule Elektrotechnik (Technikerschule)'], [/fsmt/i, 'Fachschule Maschinentechnik (Technikerschule)'],
  [/\bbita\b/i, 'BITA Informationstechnische Assistenten'], [/\bbes\b|\bbek\b/i, 'Berufseinstiegsschule'], [/bfs-?dual|bfsdual/i, 'Berufsfachschule dual'],
  [/\bmin\d/i, 'Industriemechaniker'], [/\bmze\d/i, 'Zerspanungsmechaniker'], [/\bmfw\d/i, 'Feinwerkmechaniker'], [/\bmmk?\d/i, 'Metallbauer / Konstruktionsmechaniker'],
];
const ARTEN = [
  [/buecherliste|bücherliste|literaturliste/i, 'Bücherliste, benötigte Schulbücher'], [/arbeitsmaterial|material/i, 'Arbeitsmaterial, was mitzubringen ist'],
  [/einschulung/i, 'Einschulung, erster Schultag, Material'], [/stundentafel/i, 'Stundentafel, Fächer und Stunden'], [/praktikumsvertrag/i, 'Praktikumsvertrag (Formular)'],
  [/praktikumsbestimmungen/i, 'Regeln für das Praktikum'], [/praktikumspartner|praktikumsbetriebe/i, 'Liste der Praktikumsbetriebe'], [/taetigkeitsnachweis/i, 'Tätigkeitsnachweis, Wochenbericht im Praktikum (Vorlage)'],
  [/beurteilung|rueckmeldung/i, 'Beurteilung durch den Betrieb (Formular)'], [/betriebliche-ausbildung|betriebsbestaetigung/i, 'Schreiben an Betriebe zum Betriebspraktikum'],
  [/lernmittelleihe|ausleihe/i, 'Schulbücher ausleihen (Lernmittelleihe)'], [/blockplan/i, 'Blockplan, Zeiten des Blockunterrichts'], [/stoffverteilung|makro/i, 'Stoffverteilung, Unterrichtsthemen je Lernfeld'],
  [/modulhandbuch/i, 'Modulhandbuch, Inhalte der Module'], [/flyer|schulfolder/i, 'Flyer, Kurzinfo zum Bildungsgang'], [/infos-eltern|elternbrief/i, 'Informationen für Eltern (Fehlzeiten, Krankmeldung, Regeln)'],
];
function describe(title, rel) {
  // Seiten der Berufe/Schulformen heißen intern nach ihrem Kürzel (tz-maf, vz-bfem); so fragen auch Azubis („MAF Ansprechpartner“)
  const kz = path.basename(rel, '.md').match(/^(?:tz|vz)-([a-z]{2,5}\d?)$/);
  if (kz && !new RegExp(`\\b${kz[1]}\\b`, 'i').test(title)) return `${title} (Kürzel ${kz[1].toUpperCase()})`;
  if (!/^07_service\/(dokumente|flyer|buecherlisten|praktikum|stundentafeln)\//.test(rel)) return title;
  const key = `${title} ${path.basename(rel, '.md')}`;
  const add = [...KUERZEL.filter(([re]) => re.test(key)).slice(0, 2).map(([, t]) => t), ...ARTEN.filter(([re]) => re.test(key)).slice(0, 1).map(([, t]) => t)]
    .filter((t) => !title.toLowerCase().includes(t.toLowerCase()));
  return add.length ? `${title} – ${add.join(' – ')}` : title;
}

function parse(md) {
  md = tidy(md);
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^(\w+):\s*"?(.*?)"?\s*$/);
      if (kv) meta[kv[1]] = kv[2].replace(/\\"/g, '"');
    }
  }
  return { meta, body: m ? md.slice(m[0].length) : md };
}

/** Teilt einen Abschnitt in überlappende Stücke an Absatz-/Satzgrenzen. */
function split(text) {
  if (text.length <= MAX) return [text];
  const parts = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + MAX);
    if (end < text.length) {
      const window = text.slice(start, end);
      // Satzende, aber nicht hinter einer Aufzählungsziffer („1. Ausbildungsjahr: …“ blieb sonst als „1.“ am Abschnittsende hängen)
      let dot = -1;
      for (const m of window.matchAll(/(?<!\d)\. /g)) dot = m.index;
      const cut = Math.max(window.lastIndexOf('\n\n'), dot, window.lastIndexOf('\n'));
      if (cut > MAX * 0.5) end = start + cut + 1;
    }
    parts.push(text.slice(start, end).trim());
    if (end >= text.length) break;
    start = Math.max(end - OVERLAP, start + 1);
    // auf Wortanfang springen
    const ws = text.indexOf(' ', start);
    if (ws !== -1 && ws - start < 30) start = ws + 1;
  }
  return parts.filter(Boolean);
}

function chunkMarkdown(body) {
  const lines = body.split('\n');
  const sections = [];
  const path_ = [];
  let buf = [];
  const flush = () => {
    const text = buf.join('\n').trim();
    const h = path_.filter(Boolean).join(' › ');
    // Auch reine Überschriften behalten (z. B. Listen-Seiten wie „Fachrichtungen“) – sie werden unten zusammengeführt
    if (text.length > 30 || (h && path_.length)) sections.push({ h, text });
    buf = [];
  };
  for (const line of lines) {
    // Inhaltsverzeichnis-Zeilen aus PDFs („Versäumnis ........ 12“) enthalten keine Antwort, drängen aber
    // echte Abschnitte aus den Suchtreffern → weglassen
    if (/(\.\s?){8,}\s*\d*\s*$/.test(line)) continue;
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flush();
      const level = h[1].length;
      path_.length = level;
      path_[level - 1] = h[2].replace(/[*_\[\]]/g, '').replace(/\(http[^)]*\)/g, '').trim();
      continue;
    }
    buf.push(line);
  }
  flush();

  // Sehr kurze aufeinanderfolgende Abschnitte zusammenführen
  const merged = [];
  for (const s of sections) {
    const last = merged[merged.length - 1];
    if (last && last.text.length + s.text.length < MAX * 0.6) {
      last.text += `\n\n${s.h && s.h !== last.h ? `**${s.h.split(' › ').pop()}**\n` : ''}${s.text}`;
    } else merged.push({ ...s, text: s.text || `**${s.h.split(' › ').pop()}**` });
  }
  return merged.filter((s) => s.text.replace(/\*/g, '').trim().length > 2).flatMap((s) => split(s.text).map((t) => ({ h: s.h, t })));
}

// Veraltete/doppelte Dokumente laut config/schule.json (index_ausschliessen) kommen nicht in den Suchindex
const SKIP = (JSON.parse(await readFile(path.join(ROOT, 'config', 'schule.json'), 'utf8')).index_ausschliessen || []).map((r) => new RegExp(r, 'i'));
const allFiles = (await walk(KB)).sort();
const files = allFiles.filter((f) => !SKIP.some((re) => re.test(path.relative(KB, f))));
if (allFiles.length !== files.length) console.log(`  ${allFiles.length - files.length} veraltete/doppelte Dokumente ausgelassen (index_ausschliessen)`);
const docs = [];
const chunks = [];
for (const file of files) {
  const { meta, body } = parse(await readFile(file, 'utf8'));
  const d = docs.length;
  // Seiten, die die Website nicht mehr in ihrem Angebot führt (Hinweis aus scripts/uebersichten.mjs): Der Zusatz im Titel
  // steht bei JEDEM Abschnitt im Kontext der KI, nicht nur beim ersten
  const altesAngebot = /\*\*Hinweis \(automatisch\):\*\*/.test(body) ? ' – ACHTUNG: nicht mehr im aktuellen Angebot der Schulwebsite' : '';
  docs.push({
    title: describe(meta.titel || path.basename(file, '.md'), path.relative(KB, file)) + altesAngebot,
    url: meta.quelle || '',
    type: meta.typ || 'Webseite',
    date: meta.stand || '',
    path: path.relative(KB, file),
  });
  // Erste Zeile "# Titel" entfernen (steckt schon im Dokumenttitel)
  // PDF-Seitenmarken („<!-- Seite N -->“) entfernen, aber merken, wo jede Seite beginnt → Seite je Abschnitt (c.p)
  const marked = body.replace(/^# .*\n/, '');
  const starts = [{ at: 0, p: 1 }];
  let plain = '';
  let last = 0;
  for (const m of marked.matchAll(/\n*<!-- Seite (\d+) -->\n*/g)) {
    plain += marked.slice(last, m.index) + '\n\n';
    starts.push({ at: plain.length, p: +m[1] });
    last = m.index + m[0].length;
  }
  plain += marked.slice(last);
  const pageAt = (pos) => starts.filter((s) => s.at <= pos).pop().p;
  let searchFrom = 0;
  for (const c of chunkMarkdown(plain)) {
    const chunk = { d, h: c.h, t: c.t };
    if (starts.length > 1) {
      // Abschnitt im Text wiederfinden: erstes Stück (40 Zeichen, alle 30 Zeichen versetzt), das ab der letzten
      // Fundstelle vorkommt; daraus den Anfang des Abschnitts zurückrechnen → Seite, auf der er beginnt
      const body = c.t.replace(/^\*\*[^*]+\*\*\n/, '');
      let start = -1;
      for (let i = 0; i + 40 <= body.length && start < 0; i += 30) {
        const pos = plain.indexOf(body.slice(i, i + 40), Math.max(0, searchFrom - 3000));
        if (pos >= 0) start = Math.max(0, pos - i);
      }
      if (start < 0) start = searchFrom;
      chunk.p = pageAt(start);
      // Seitenwechsel innerhalb des Abschnitts: [[Zeichenposition im Abschnittstext, Seite], …] → Link auf die Seite
      // des zitierten Satzes statt auf die erste Seite des Abschnitts
      const off = c.t.length - body.length; // vorangestellte Überschrift
      const inside = starts.filter((x) => x.at > start && x.at < start + body.length).map((x) => [x.at - start + off, x.p]);
      if (inside.length) chunk.pp = inside;
      searchFrom = start;
    }
    chunks.push(chunk);
  }
}

await mkdir(path.dirname(OUT), { recursive: true });
const json = JSON.stringify({ version: 1, built: new Date().toISOString(), docs, chunks });
await writeFile(OUT, json);

const idx = createIndex({ docs, chunks });
console.log(`✓ ${docs.length} Dokumente → ${idx.size} Chunks → ${path.relative(ROOT, OUT)} (${(json.length / 1024).toFixed(0)} KB)`);
