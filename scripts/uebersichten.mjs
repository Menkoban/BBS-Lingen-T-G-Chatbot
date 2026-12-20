#!/usr/bin/env node
/**
 * Erzeugt Übersichtsseiten aus der Wissensbasis, damit allgemeine Fragen („Welche Ausbildungsberufe gibt es?“,
 * „Welche Schulformen gibt es?“) vollständig beantwortet werden – die Website selbst hat keine solche Gesamtliste.
 * Läuft automatisch vor dem Index-Bau (npm run index), also auch nach jedem wöchentlichen Crawl.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const KB = path.join(ROOT, 'knowledge');
const NAMES = {
  bautechnik: 'Bautechnik', chemietechnik: 'Chemietechnik', elektrotechnik: 'Elektrotechnik', fahrzeugtechnik: 'Fahrzeugtechnik',
  farbtechnik_raumgestaltung: 'Farbtechnik und Raumgestaltung', holztechnik: 'Holztechnik', it_berufe: 'IT-Berufe',
  koerperpflege: 'Körperpflege (Friseur/in, Kosmetiker/in)', metalltechnik: 'Metalltechnik',
  bes: 'BES – Berufseinstiegsschule (Klasse 1, Klasse 1 Sprache und Integration, Klasse 2)', bfs: 'BFS – Einjährige Berufsfachschule',
  bfs_dual: 'BFS dual – Berufsfachschule dual', bita: 'BITA – Zweijährige Berufsfachschule Informationstechnische/r Assistent/in',
  fos: 'FOS – Fachoberschule (Technik und Gestaltung)', bg: 'BG – Berufliches Gymnasium Technik',
  technikerschule: 'Fachschule Technik (Technikerschule)', bvj: 'BVJ – Berufsvorbereitungsjahr', bek: 'BEK – Berufseinstiegsklasse',
};
const meta = (md) => Object.fromEntries([...md.matchAll(/^(\w+):\s*"(.*)"\s*$/gm)].map((m) => [m[1], m[2]]));
const BERUF = /(\/|-|\()\s?in\b|\/-in|kraft|kaufmann|kauffrau|fachinformatiker|mechatroniker|mechaniker|elektroniker|friseur|kosmetiker|tischler|maurer|zimmer|maler|lackierer|chemikant|bauzeichner/i;
const SCHULFORM = /fachoberschule|berufsfachschule|gymnasium|fachschule|berufseinstiegsschule|einstiegsklasse|berufsvorbereitung|assistent|techniker|BES|BFS|FOS|FOT|FOG|BITA/;
const NEWS = /übergibt|übergabe|besucht|besuch|zu gast|exkursion|workshop|projekt|preis|wettbewerb|verabschied|lossprechung|ehemalige|fahrt|ausflug|spende|kontaktdaten|prüfungsfächer|änderungen|stand \d|vermessung|fachgruppe|messe|information(sabend|sveranstaltung)|kopie von|löschen nach|wir sind/i;
const skip = /^(\d{4}-|uebersicht)|aktuelles|lossprechung|verabschiedung|zu-gast|workshop|exkursion|besuch/i;

async function overview(folder, title, intro) {
  const dir = path.join(KB, folder);
  if (!existsSync(dir)) return;
  const lines = [];
  for (const sub of (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const items = [];
    for (const f of (await readdir(path.join(dir, sub))).filter((x) => x.endsWith('.md') && !skip.test(x)).sort()) {
      const m = meta(await readFile(path.join(dir, sub, f), 'utf8'));
      const t = (m.titel || '').replace(/&shy;/g, '').replace(/\s+/g, ' ');
      // Nur Berufe bzw. Schulformen, keine Neuigkeiten aus derselben Kategorie
      const isEntry = /^(tz|vz)-/.test(f) || (folder.startsWith('03') ? BERUF : SCHULFORM).test(t);
      if (t && !/^PDF:/.test(t) && isEntry && !NEWS.test(t)) items.push(`  - ${t} (${m.quelle})`);
    }
    if (items.length) {
      const name = NAMES[sub] || sub;
      // Eigene Überschrift je Bereich → eigener Suchabschnitt („Ausbildungsberufe im Berufsfeld Elektrotechnik“)
      lines.push('', folder.startsWith('03') ? `## Ausbildungsberufe im Berufsfeld ${name}` : `## ${name}`, '',
        folder.startsWith('03') ? `Im Berufsfeld **${name}** werden an der BBS Lingen Technik und Gestaltung diese Ausbildungsberufe unterrichtet (Berufsschule):` : '',
        ...items.map((x) => x.replace(/^  - /, '- ')));
    }
  }
  if (!lines.length) return;
  const today = new Date().toISOString().slice(0, 10);
  const body = `---\ntitel: "${title}"\nquelle: "https://www.bbs-lingen-tg.de/bildungsangebote/"\ntyp: "Übersicht"\nkategorie: "${folder}"\nstand: "${today}"\n---\n\n# ${title}\n\n${intro}\n\n${lines.join('\n')}\n`;
  await writeFile(path.join(dir, 'uebersicht.md'), body);
  console.log(`✓ ${folder}/uebersicht.md (${lines.filter((l) => l.startsWith('## ')).length} Bereiche)`);
}

await overview('03_teilzeit_berufsschule', 'Übersicht: Alle Ausbildungsberufe (Berufsschule, Teilzeit) an der BBS Lingen Technik und Gestaltung',
  'An der BBS Lingen – Technik und Gestaltung werden Auszubildende (duale Ausbildung, Berufsschule in Teilzeit) in diesen Berufsfeldern und Ausbildungsberufen unterrichtet:');
await overview('04_vollzeit', 'Übersicht: Alle Vollzeit-Schulformen an der BBS Lingen Technik und Gestaltung',
  'Diese Vollzeit-Schulformen bietet die BBS Lingen – Technik und Gestaltung an (vom Hauptschulabschluss bis zum Abitur und zum staatlich geprüften Techniker):');
