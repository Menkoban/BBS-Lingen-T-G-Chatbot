#!/usr/bin/env node
/** Belegprüfung: Erfundene Angaben (E-Mail, Telefon, Link, Zahlen, Namen, Eigenbezeichnungen) müssen auffallen, belegte nicht. */
import { ungrounded } from '../public/core/chat.js';

const ctx = 'Alle Klassenräume sind mit WLAN ausgestattet. Tel.: 0591 71 00 2-18, Herr Steinweg steinwegh@bbs-lingen-tg.eu. Kosten ca. 2 500 €. '
  + 'Beginn 07:55 Uhr. Anmeldeschluss 15. Februar 2027. https://bbs-lingen-tg.anmeldung.schule/index.php 3 ½ Jahre buero@bbs-lingen-tg.eu 0591 710020 '
  + 'Carola Radke, Fachgruppe Körperpflege. Berufsfeld IT-Berufe.';
const cases = [
  ['Melde dich im Netzwerk **BBS-Lingen-TG-WLAN** an, Hilfe: it-support@bbs-lingen-tg.eu oder 0591 710020 [1].', ['it-support@bbs-lingen-tg.eu', 'BBS-Lingen-TG-WLAN']],
  ['Herr Steinweg (Tel. 0591 71002-18, steinwegh@bbs-lingen-tg.eu), Kosten ca. 2.500 €, Beginn 7:55 Uhr, bis 15. Februar 2027, 3,5 Jahre, www.bbs-lingen-tg.anmeldung.schule [2]', []],
  ['Frau Müller hilft dir um 08:15 Uhr, Tel. 0591 999888, im Jahr 2031, kostet 350 €.', ['0591 999888', '08:15', '2031', '350', 'Frau Müller']],
  ['Im **Elektrotechnik-Bereich** und bei den **IT-Berufe** hilft Frau Radke, Link: https://bbs‑lingen‑tg.anmeldung.schule/index.php', []],
  ['Die Ausbildung dauert 3 Jahre, im 2. Jahr ist montags Schule [1][2].', []],
];
let failed = 0;
for (const [text, expected] of cases) {
  const got = ungrounded(text, ctx);
  const ok = got.length === expected.length && expected.every((e) => got.includes(e));
  if (!ok) { failed++; console.log(`✗ „${text.slice(0, 50)}…“ → ${JSON.stringify(got)} statt ${JSON.stringify(expected)}`); }
}
console.log(failed ? `✗ ${failed} Fehler` : `✓ Belegprüfung: ${cases.length} Fälle (Erfundenes erkannt, Belegtes durchgelassen)`);
process.exit(failed ? 1 : 0);
