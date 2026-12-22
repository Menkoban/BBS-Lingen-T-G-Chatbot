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
const skip = /^(\d{4}-|uebersicht|wegweiser)|aktuelles|lossprechung|verabschiedung|zu-gast|workshop|exkursion|besuch/i;

/** Abschnitt „Aufnahme-/Zugangsvoraussetzungen“ einer Schulform-Seite wörtlich herausziehen (max. ~600 Zeichen). */
function requirement(md) {
  const body = md.replace(/^---[\s\S]*?---/, '');
  const m = body.match(/(?:^|\n)[#* ]*(?:Aufnahme|Zugangs|Eingangs)voraussetzung\w*[:* ]*\n+([\s\S]{40,900}?)(?=\n[#]{1,6} |\n\*\*[^\n]{3,60}\*\*\s*\n|$)/i)
    || body.match(/((?:In die|Aufgenommen|Voraussetzung)[^\n]{0,80}(?:aufgenommen|Voraussetzung)[\s\S]{20,500}?)(?=\n\n[#*]|\n[#]{1,6} |$)/i);
  if (!m) return '';
  return m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*#>]/g, '').replace(/\n{2,}/g, '\n').trim().slice(0, 650);
}
const wegweiser = [];

// Aktuelles Angebot laut Website (scripts/angebot.mjs). Seiten zu Berufen/Schulformen, die die Website nicht mehr in ihren
// Angebotslisten führt, kommen NICHT in die Übersichten und erhalten einen Warnhinweis im Text (Meldung 22.12.2026:
// Tegel nannte Berufe, die es an der Schule nicht mehr gibt).
const ANGEBOT_FILE = path.join(KB, 'angebot.json');
const ANGEBOT = existsSync(ANGEBOT_FILE) ? JSON.parse(await readFile(ANGEBOT_FILE, 'utf8')) : null;
const slash = (u = '') => (u.endsWith('/') ? u : `${u}/`).replace(/^http:/, 'https:');
const aktuell = (url) => !ANGEBOT || ANGEBOT.seiten.includes(slash(url));
const HINWEIS = '> **Hinweis (automatisch):** Diese Seite ist auf der Schulwebsite noch abrufbar, steht dort aber NICHT mehr in der Liste des aktuellen Bildungsangebots. Dieses Angebot deshalb nicht als aktuelles Angebot der Schule nennen; wer danach fragt, soll im Sekretariat nachfragen, ob es noch besteht.';
const alt = [];
/** Warnhinweis direkt unter der Überschrift setzen bzw. wieder entfernen (mehrfach ausführbar) */
async function hinweis(file, an) {
  const md = await readFile(file, 'utf8');
  const ohne = md.replace(/\n> \*\*Hinweis \(automatisch\):\*\*[^\n]*\n/g, '\n');
  const neu = an ? ohne.replace(/^(# .*\n)/m, `$1\n${HINWEIS}\n`) : ohne;
  if (neu !== md) await writeFile(file, neu);
}

async function overview(folder, title, intro) {
  const dir = path.join(KB, folder);
  if (!existsSync(dir)) return;
  const lines = [];
  for (const sub of (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const items = [];
    for (const f of (await readdir(path.join(dir, sub))).filter((x) => x.endsWith('.md') && !skip.test(x)).sort()) {
      const md = await readFile(path.join(dir, sub, f), 'utf8');
      const m = meta(md);
      const t = (m.titel || '').replace(/&shy;/g, '').replace(/\s+/g, ' ');
      if (folder.startsWith('04')) wegweiser.push({ bereich: NAMES[sub] || sub, titel: t, url: m.quelle, vor: requirement(md), file: f });
      // Nur Berufe bzw. Schulformen, keine Neuigkeiten aus derselben Kategorie
      const isEntry = /^(tz|vz)-/.test(f) || (folder.startsWith('03') ? BERUF : SCHULFORM).test(t);
      const entry = t && !/^PDF:/.test(t) && isEntry && !NEWS.test(t) && t !== (NAMES[sub] || sub);
      // Nur Seiten mit Kürzel (tz-/vz-) oder Berufsbezeichnung prüfen – allgemeine Infoseiten bleiben unberührt
      const veraltet = !!ANGEBOT && !aktuell(m.quelle) && (/^(tz|vz)-/.test(f) || (entry && folder.startsWith('03')));
      await hinweis(path.join(dir, sub, f), veraltet);
      if (veraltet) { alt.push(`${folder}/${sub}/${f} – ${t}`); continue; }
      if (entry) items.push(`  - ${t} (${m.quelle})`);
    }
    if (items.length) {
      const name = NAMES[sub] || sub;
      // Eigene Überschrift je Bereich → eigener Suchabschnitt („Ausbildungsberufe im Berufsfeld Elektrotechnik“)
      lines.push('', folder.startsWith('03') ? `## Ausbildungsberufe im Berufsfeld ${name}` : `## ${name}`, '',
        folder.startsWith('03') ? `Im Berufsfeld **${name}** werden an der BBS Lingen Technik und Gestaltung diese ${items.length} Ausbildungsberufe unterrichtet (Berufsschule; bei einer Aufzählung alle ${items.length} nennen; maßgeblich ist diese Liste laut den Angebotsseiten der Schulwebsite – Berufe, die nur in älteren Dokumenten, Flyern oder Beiträgen vorkommen, zählen NICHT zum aktuellen Angebot):` : '',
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

if (alt.length) console.log(`⚠ ${alt.length} Seiten nicht mehr im Angebot der Website (aus Übersichten genommen, Hinweis gesetzt):\n${alt.map((x) => `   - ${x}`).join('\n')}`);
const ALT_FILES = new Set(alt.map((x) => x.split(' – ')[0].split('/').pop()));

// Wegweiser „Welche Schulform passt zu mir?“ – Aufnahmevoraussetzungen je Schulform, wörtlich von den Seiten der Schule
{
  const rows = wegweiser.filter((w) => w.vor && !ALT_FILES.has(w.file) && !NEWS.test(w.titel) && (/^(tz|vz)-/.test(w.file) || SCHULFORM.test(w.titel)));
  if (rows.length) {
    const today = new Date().toISOString().slice(0, 10);
    const parts = rows.map((w) => `## ${w.titel}: Aufnahmevoraussetzungen\n\nSchulform: **${w.titel}** (${w.bereich}). Mehr: ${w.url}\n\n${w.vor}`);
    const title = 'Wegweiser: Welche Schulform passt zu mir? Aufnahmevoraussetzungen aller Vollzeit-Schulformen';
    await writeFile(path.join(KB, '04_vollzeit', 'wegweiser.md'),
      `---\ntitel: "${title}"\nquelle: "https://www.bbs-lingen-tg.de/bildungsangebote/"\ntyp: "Übersicht"\nkategorie: "04_vollzeit"\nstand: "${today}"\n---\n\n# ${title}\n\nWelche Schulform passt, hängt vom vorhandenen Schulabschluss, vom Interesse (Technik, Gestaltung, IT …) und davon ab, ob ein Ausbildungsplatz vorhanden ist. Die Voraussetzungen der einzelnen Schulformen (wörtlich von den Seiten der Schule):\n\n${parts.join('\n\n')}\n`);
    console.log(`✓ 04_vollzeit/wegweiser.md (${rows.length} Schulformen mit Voraussetzungen)`);
  }
}

// Terminübersicht „Was steht als Nächstes an?“ – kommende Termine aus den aktuellen Beiträgen und Instagram.
// Ohne sie findet die Suche bei „Wann ist die nächste Infoveranstaltung?“ nichts, weil der Beitrag anders heißt (z. B. „Try Your Future“).
{
  const MON = ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'];
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const recent = new Date(now); recent.setMonth(recent.getMonth() - 10);
  const DATE = new RegExp(`(\\d{1,2})\\\\?\\.\\s*(${MON.join('|')})\\s+(20\\d{2})|(\\d{1,2})\\.(\\d{1,2})\\.(20\\d{2})`, 'gi');
  const fmt = (d) => `${d.getDate()}. ${MON[d.getMonth()][0].toUpperCase()}${MON[d.getMonth()].slice(1)} ${d.getFullYear()}`;
  const entries = [];
  for (const folder of ['08_aktuelles', '10_social_media/instagram']) {
    const dir = path.join(KB, folder);
    if (!existsSync(dir)) continue;
    for (const f of (await readdir(dir)).filter((x) => x.endsWith('.md') && x !== 'termine.md')) {
      const md = await readFile(path.join(dir, f), 'utf8');
      const m = meta(md);
      if (!m.stand || new Date(m.stand) < recent) continue;
      const body = md.replace(/^---[\s\S]*?---/, '').replace(/^# .*$/m, '');
      const lines = []; let first = null;
      for (const line of body.split('\n')) {
        let future = null;
        for (const d of line.matchAll(DATE)) {
          const date = d[1] ? new Date(+d[3], MON.indexOf(d[2].toLowerCase()), +d[1]) : new Date(+d[6], +d[5] - 1, +d[4]);
          if (date >= now && (!future || date < future)) future = date;
        }
        if (!future) continue;
        const text = line.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*#>\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 320);
        if (text && !lines.includes(text)) lines.push(text);
        if (!first || future < first) first = future;
      }
      if (lines.length) entries.push({ first, titel: (m.titel || '').replace(/^Instagram \([\d-]+\): /, '').slice(0, 90), url: m.quelle, stand: m.stand, lines: lines.slice(0, 4), insta: folder.startsWith('10') });
    }
  }
  entries.sort((a, b) => a.first - b.first);
  // Derselbe Termin steht oft auf der Website und bei Instagram → Website-Beitrag reicht
  const web = entries.filter((e) => !e.insta);
  const list = entries.filter((e) => !e.insta || !web.some((w) => +w.first === +e.first));
  const parts = list.map((e) => `## Termin: ${e.titel}\n\n${e.lines.map((l) => `- ${l}`).join('\n')}\n\nMehr dazu: ${e.url} (Beitrag vom ${e.stand.split('-').reverse().join('.')})`);
  // Jährlicher Anmeldeschluss der Vollzeit-Schulformen (steht so auf den Seiten der Schulformen)
  let frist = '';
  const fos = path.join(KB, '04_vollzeit', 'fos', 'vz-fog.md');
  if (existsSync(fos) && /Anmeldeschluss\W+ist in der Regel jedes Jahr der\W+15\W+Februar/i.test(await readFile(fos, 'utf8'))) {
    const y = now > new Date(now.getFullYear(), 1, 15) ? now.getFullYear() + 1 : now.getFullYear();
    frist = `## 15. Februar ${y}: Anmeldeschluss für die Vollzeit-Schulformen (Schuljahr ${y}/${y + 1})\n\n- Der Anmeldeschluss für die Vollzeit-Schulformen ist in der Regel jedes Jahr der 15. Februar. Der nächste Anmeldeschluss ist also der 15. Februar ${y} für das Schuljahr ${y}/${y + 1}.\n- Die Anmeldung läuft online über das Anmeldeportal: https://bbs-lingen-tg.anmeldung.schule/index.php`;
  }
  const title = 'Termine: Nächste Veranstaltungen, Infoveranstaltungen und Fristen an der BBS Lingen Technik und Gestaltung';
  const today = new Date().toISOString().slice(0, 10);
  await writeFile(path.join(KB, '08_aktuelles', 'termine.md'),
    `---\ntitel: "${title}"\nquelle: "https://www.bbs-lingen-tg.de/"\ntyp: "Übersicht"\nkategorie: "08_aktuelles"\nstand: "${today}"\n---\n\n# ${title}\n\nDiese kommenden Termine, Veranstaltungen und Fristen stehen in den aktuellen Beiträgen der Schule (zusammengestellt am ${fmt(now)}, sortiert nach Datum). Weitere Termine wie Ferien und Zeugnisausgabe stehen im Organisationsplan.\n\n${[...parts, frist].filter(Boolean).join('\n\n') || 'Zurzeit sind in den aktuellen Beiträgen keine kommenden Termine genannt.'}\n`);
  console.log(`✓ 08_aktuelles/termine.md (${list.length} kommende Termine)`);
}

// Übersicht „Schulleitung und Abteilungsleitungen“ aus der Seite „Unser Team“: Dort stehen Abteilung, Name und Zuständigkeiten
// in getrennten Überschriften; als ein Satz je Abteilung liest die KI sie zuverlässig (Praxistest: ein Name fehlte).
{
  const file = path.join(KB, '01_schule', 'unser-team.md');
  if (existsSync(file)) {
    const md = (await readFile(file, 'utf8')).replace(/&shy;|\u00ad/g, '');
    const m = meta(md);
    const lines = md.split('\n').map((l) => l.trim()).filter((l) => l && l !== '* * *' && !/^\(Bild:/.test(l));
    const tel = (l) => (l.match(/^\[([\d ]+)\]\(<tel:/) || [])[1];
    const rows = [];
    const lead = md.match(/#### ([^\n]+)\n+Schulleiter\b/); const vice = md.match(/#### ([^\n]+)\n+Ständiger Vertreter/);
    if (lead) rows.push(`- Schulleiter: ${lead[1]}`);
    if (vice) rows.push(`- Ständiger Vertreter des Schulleiters (stellvertretender Schulleiter): ${vice[1]}`);
    for (let i = 0; i < lines.length; i++) {
      const a = lines[i].match(/^#### (Abteilung \d+)$/);
      if (!a) continue;
      const name = (lines[i + 1] || '').replace(/^#### /, '');
      const jobs = []; let phone = '';
      for (let j = i + 2; j < lines.length && !/^#{2,4} /.test(lines[j]); j++) {
        if (tel(lines[j])) phone = tel(lines[j]);
        else if (/^\\?-/.test(lines[j])) jobs.push(lines[j].replace(/^\\?-\s*/, ''));
      }
      rows.push(`- ${a[1]}: Abteilungsleitung ${name}, zuständig für ${jobs.join(', ')}${phone ? `. Telefon: ${phone.replace(/\s+/g, ' ')}` : ''}`);
    }
    if (rows.length > 2) {
      const title = 'Übersicht: Schulleitung, Abteilungsleiterinnen und Abteilungsleiter (Abteilungen 1 bis 5) mit Zuständigkeiten';
      const today = new Date().toISOString().slice(0, 10);
      await writeFile(path.join(KB, '01_schule', 'leitung-uebersicht.md'),
        `---\ntitel: "${title}"\nquelle: "${m.quelle}"\ntyp: "Übersicht"\nkategorie: "01_schule"\nstand: "${today}"\n---\n\n# ${title}\n\nSo ist die Leitung der BBS Lingen Technik und Gestaltung laut der Seite „Unser Team“ aufgeteilt (auf der Website heißen die Abteilungsleitungen „Verantwortliche“):\n\n${rows.join('\n')}\n`);
      console.log(`✓ 01_schule/leitung-uebersicht.md (${rows.length} Einträge)`);
    }
  }
}
