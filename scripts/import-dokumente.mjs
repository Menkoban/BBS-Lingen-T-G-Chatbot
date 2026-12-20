#!/usr/bin/env node
/**
 * Eigene Dokumente in die Wissensbasis übernehmen.
 *
 * Wer Wissen ergänzen will, das NICHT auf der Website steht, legt Dateien einfach in den Ordner
 * „DOKUMENTE-HIER-HOCHLADEN/“ (auf GitHub im Browser per Drag & Drop: „Add file → Upload files“).
 * Unterstützt: .pdf, .docx, .odt, .pptx, .txt, .md
 *
 * Dieses Skript (läuft automatisch in „Wissensbasis aktualisieren“):
 *   1. kopiert jede Datei nach public/dokumente/ → abrufbar unter https://tegel.bbs-lingen-tg.workers.dev/dokumente/…
 *      (damit die Quellen-Links im Chat funktionieren)
 *   2. wandelt den Text nach knowledge/11_eigene_dokumente/<name>.md um (mit Kopfdaten)
 *   3. entfernt Einträge, deren Datei gelöscht wurde
 *
 * Aufruf: npm run dokumente
 */
import { mkdir, readdir, readFile, writeFile, copyFile, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const IN = path.join(ROOT, 'DOKUMENTE-HIER-HOCHLADEN');
const PUB = path.join(ROOT, 'public', 'dokumente');
const OUT = path.join(ROOT, 'knowledge', '11_eigene_dokumente');
const CONFIG = JSON.parse(await readFile(path.join(ROOT, 'config', 'schule.json'), 'utf8'));
const SERVER = CONFIG.schule.server || 'https://tegel.bbs-lingen-tg.workers.dev';
const TYPES = new Set(['.pdf', '.docx', '.odt', '.pptx', '.txt', '.md']);

const slug = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
const esc = (v) => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const has = (cmd) => { try { execFileSync(cmd, ['--version'], { stdio: 'ignore' }); return true; } catch { try { execFileSync(cmd, ['-v'], { stdio: 'ignore' }); return true; } catch { return false; } } };

/** PDF: Seitenmarken behalten (für Sprunglinks auf die PDF-Seite), sonst Fließtext. */
function pdfText(file) {
  const raw = execFileSync('pdftotext', ['-enc', 'UTF-8', '-layout', file, '-'], { maxBuffer: 50e6 }).toString();
  return raw.replace(/\u00AD\s*/g, '').split('\f').map((p, i) => (i ? `\n<!-- Seite ${i + 1} -->\n` : '') + p
    .split('\n').map((l) => l.replace(/\s{3,}/g, '  ').trim()).join('\n')).join('').replace(/\n{3,}/g, '\n\n').trim();
}

function toText(file, ext) {
  if (ext === '.txt' || ext === '.md') return null; // direkt gelesen
  if (ext === '.pdf') return pdfText(file);
  // Word / OpenOffice / PowerPoint → Markdown (pandoc)
  return execFileSync('pandoc', [file, '-t', 'gfm', '--wrap=none'], { maxBuffer: 50e6 }).toString().trim();
}

async function main() {
  await mkdir(IN, { recursive: true });
  await mkdir(PUB, { recursive: true });
  await mkdir(OUT, { recursive: true });
  const files = (await readdir(IN)).filter((f) => TYPES.has(path.extname(f).toLowerCase()) && !/^liesmich\.md$/i.test(f));
  const tools = { pdf: has('pdftotext'), pandoc: has('pandoc') };
  const keep = new Set();
  const report = [];
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    if ((ext === '.pdf' && !tools.pdf) || (['.docx', '.odt', '.pptx'].includes(ext) && !tools.pandoc)) {
      report.push(`⚠ ${f}: Werkzeug fehlt (pdftotext/pandoc) – übersprungen`); continue;
    }
    const src = path.join(IN, f);
    const name = slug(f);
    const pubName = name; // Dateiname im Netz (ohne Leer-/Sonderzeichen)
    await copyFile(src, path.join(PUB, pubName));
    keep.add(pubName);
    let text;
    try {
      text = ext === '.txt' || ext === '.md' ? (await readFile(src, 'utf8')).trim() : toText(src, ext);
    } catch (err) { report.push(`⚠ ${f}: konnte nicht gelesen werden (${err.message.slice(0, 80)})`); continue; }
    if (!text || text.replace(/<!--.*?-->/g, '').trim().length < 80) {
      report.push(`⚠ ${f}: kaum Text gefunden (eingescanntes Dokument?) – bitte als durchsuchbares PDF oder Word hochladen`); continue;
    }
    const title = f.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    const st = await stat(src);
    const meta = { titel: `Dokument: ${title}`, quelle: `${SERVER}/dokumente/${encodeURIComponent(pubName)}`,
      typ: 'Eigenes Dokument', kategorie: '11_eigene_dokumente', stand: st.mtime.toISOString().slice(0, 10) };
    const md = `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${esc(v)}`).join('\n')}\n---\n\n# ${meta.titel}\n\n${text}\n`;
    await writeFile(path.join(OUT, `${name.replace(/\.[^.]+$/, '')}.md`), md);
    report.push(`✓ ${f} (${Math.round(text.length / 1000)}k Zeichen)`);
  }
  // Gelöschte Dateien auch aus der Wissensbasis entfernen
  for (const f of await readdir(PUB)) if (!keep.has(f)) await rm(path.join(PUB, f));
  const wanted = new Set([...keep].map((n) => `${n.replace(/\.[^.]+$/, '')}.md`));
  for (const f of await readdir(OUT)) if (f.endsWith('.md') && !wanted.has(f)) await rm(path.join(OUT, f));
  console.log(report.length ? report.join('\n') : 'Keine eigenen Dokumente im Ordner DOKUMENTE-HIER-HOCHLADEN/.');
  await mkdir(path.join(ROOT, '.cache'), { recursive: true });
  await writeFile(path.join(ROOT, '.cache', 'dokumente-bericht.txt'), report.filter((l) => l.startsWith('⚠')).join('\n'));
}

await main();
