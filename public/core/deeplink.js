/**
 * Sprunglinks zur genauen Fundstelle.
 *
 * - Webseiten/Wiki: Textanker „#:~:text=…“ (Chrome, Edge, Safari ab 16.1, Firefox ab 131). Der Browser scrollt zur
 *   Stelle und markiert sie. Passt der Text einmal nicht, öffnet sich einfach die Seite – es geht nichts kaputt.
 * - PDFs: „#page=N“ (Seite aus dem Index, Feld p) – Chrome, Edge und Firefox öffnen das PDF auf dieser Seite.
 *
 * Gewählt wird der Satz des zitierten Abschnitts, der am besten zur Aussage in der Antwort passt.
 */

const STOP = new Set(('aber alle auch auf aus bei bin bis das dass dem den der des die dies diese dieser doch dort durch ein eine einem einen '
  + 'einer eines für hat hier ich ihr ihre im in ist jede jeder kann können mit muss müssen nach nicht noch nur oder sich sie sind so über um '
  + 'und uns von vor war wenn werden wie wir wird zu zum zur sowie bzw ggf').split(' '));

// Wörter ab 3 Zeichen und Uhrzeiten („10:00“) – Letztere verraten Tabellenzellen wie Öffnungszeiten
const words = (s) => (String(s).toLowerCase().match(/\d{1,2}:\d{2}|[a-zäöüß0-9]{3,}/g) || []).filter((w) => !STOP.has(w));

/** Markdown/Index-Zusätze entfernen, damit der Text dem sichtbaren Text der Webseite entspricht */
function plain(s) {
  return String(s)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\(Bild: [^)]*\)/g, ' ')
    .replace(/\(E-Mail: [^)]*\)/g, ' ')
    // Hervorhebungen entfernen – aber maskierte Zeichen behalten („Fachleiter\*innen“ steht so auf der Seite)
    .replace(/(?<!\\)(\*\*|__|[*`])/g, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .replace(/^\s*(#{1,6}|[-+•]|\d+[.)])\s+/gm, '')
    .replace(/^\s*Wiki: /gm, ''); // Titel-Präfix aus dem Index, steht so nicht auf der Seite
}

/** Kandidaten: Sätze bzw. Zeilenteile (Tabellenzeilen „A: x · B: y“ werden in Zellen zerlegt) */
function segments(chunkText) {
  // Personen-Karten aus dem Crawler („- **StR Max Muster**: Physik, Pädagogik (E-Mail: …)“): Der Name steht wörtlich auf
  // der Seite, die zusammengefügte Fächerliste nicht → nur die Namen als Kandidaten
  const names = [...String(chunkText).matchAll(/^\s*-\s*\*\*([^*\n]{5,60})\*\*:.*\((E-Mail|Bild): /gm)].map((m) => m[1].trim());
  const parts = plain(String(chunkText).replace(/^\s*-\s*\*\*[^*\n]{5,60}\*\*:.*\((E-Mail|Bild): .*$/gm, '')).split(/\n+/)
    .flatMap((line) => line.split(/\s+·\s+|\s+\|\s+/))
    // Tabellenzeilen aus dem Crawler („Dienstag: 10:00 – 12:00, 13:00 – 15:00“): Bezeichnung und Werte stehen auf
    // der Webseite in getrennten Zellen → einzeln als Kandidaten
    // „Bezeichnung: Wert“ → nur den Wert (die Bezeichnung steht auf der Seite meist woanders, z. B. im Tabellenkopf)
    .flatMap((part) => (/^[^:]{2,30}:\s/.test(part) ? part.replace(/^[^:]{2,30}:\s+/, '').split(/,\s+|\s+\/\s+/) : [part]))
    .flatMap((part) => part.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„"])/))
    .map((s) => s.replace(/\s+/g, ' ').trim())
    // Reste von Link-Adressen o. Ä. stehen nicht als Text auf der Seite
    .filter((s) => !/https?:|www\.|\]\(|\.(de|pdf|html?)\b/i.test(s))
    // mindestens 4 Wörter – oder ein kurzer Wert mit Zahlen (Uhrzeit, Datum), der so in einer Tabellenzelle steht
    .filter((s) => s.split(' ').length >= 4 || (/\d/.test(s) && s.length >= 8 && s.split(' ').length >= 2));
  return [...names, ...parts];
}

/**
 * Bester Textausschnitt (zusammenhängende 4–9 Wörter) aus dem Abschnitt zur Aussage `hint`.
 * @returns {string|null}
 */
export function snippet(chunkText, hint = '') {
  const want = new Set(words(hint));
  const segs = segments(chunkText);
  // Seltene Wörter zählen mehr: „Öffnungszeiten“ (1× im Abschnitt) verrät die Stelle besser als „Bibliothek“ (5×)
  const df = new Map();
  for (const seg of segs) for (const w of new Set(words(seg))) df.set(w, (df.get(w) || 0) + 1);
  const weight = (w) => (want.has(w) ? 1 / (df.get(w) || 1) : 0);
  let best = null;
  let bestScore = -1;
  for (const seg of segs) {
    const toks = seg.split(' ');
    const n = Math.min(9, toks.length);
    // Fenster über den Satz schieben: das Stück mit den meisten Übereinstimmungen gewinnt (bei Gleichstand das frühere)
    for (let i = 0; i + n <= toks.length; i++) {
      const win = toks.slice(i, i + n);
      // Treffer zur Aussage zählen; bei Gleichstand längere Stücke (eindeutiger) und frühere bevorzugen
      const score = [...new Set(words(win.join(' ')))].reduce((a, w) => a + weight(w), 0) + n * 0.02 + (i === 0 ? 0.01 : 0);
      if (score > bestScore) { bestScore = score; best = win; }
    }
  }
  if (!best) return null;
  // Satzzeichen am Rand entfernen; zu kurze/unsichere Stücke nicht verwenden
  const text = best.join(' ').replace(/^[^\wÄÖÜäöüß„"]+|[^\wÄÖÜäöüß"“)]+$/g, '');
  return (text.split(' ').length >= 4 && text.length >= 20) || (/\d/.test(text) && text.length >= 8)
    || (text.split(' ').length >= 2 && text.length >= 8 && /^[A-ZÄÖÜ]/.test(text)) ? text : null;
}

/** Textanker kodieren: „-“, „,“ und „&“ haben in #:~:text= eine Sonderbedeutung */
const enc = (s) => encodeURIComponent(s).replace(/-/g, '%2D');

/**
 * Link auf die genaue Stelle eines Treffers.
 * @param {{doc:{url:string,type?:string}, chunk:{t:string,p?:number}}} hit
 * @param {string} [hint] Aussage aus der Antwort (oder die Frage), zu der die Stelle passen soll
 */
export function deepLink(hit, hint = '') {
  const url = String(hit?.doc?.url || '');
  if (!/^https?:\/\//.test(url)) return url;
  const base = url.split('#')[0];
  const isPdf = /\.pdf($|\?)/i.test(base) || /PDF/.test(hit.doc.type || '');
  const s = snippet(hit.chunk?.t || '', hint);
  if (isPdf) {
    // Seite des zitierten Satzes (Seitenwechsel im Abschnitt: chunk.pp), sonst Seite des Abschnittsanfangs
    let page = hit.chunk?.p || 1;
    if (s && hit.chunk?.pp?.length) {
      // Position der ersten drei Wörter im Originaltext (Leerraum beliebig) – passt zu den Positionen in chunk.pp
      const re = new RegExp(s.split(' ').slice(0, 3).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'));
      const at = hit.chunk.t.search(re);
      if (at >= 0) for (const [pos, p] of hit.chunk.pp) if (pos <= at) page = p;
    }
    return page > 1 ? `${base}#page=${page}` : base;
  }
  // Eigene Ergänzungen (geprüfte Kernfakten) verweisen auf die Originalseite, ihr Wortlaut steht dort aber nicht
  if (/Eigene Ergänzung/i.test(hit.doc.type || '')) return base;
  return s ? `${base}#:~:text=${enc(s)}` : base;
}

/** Zu jeder Zitatnummer [n] den Satz der Antwort sammeln, in dem sie steht (= Aussage, die belegt wird) */
export function citedSentences(text) {
  const out = new Map();
  const sentences = String(text).split(/(?<=[.!?:])\s+|\n+/);
  for (let k = 0; k < sentences.length; k++) {
    let s = sentences[k];
    // „… folgende Öffnungszeiten [1]:“ + Liste ohne eigene Zitate → die Liste gehört zur Aussage dazu
    if (/:\s*$/.test(s)) {
      for (let j = k + 1; j < sentences.length && /^\s*([-*•]|\d+[.)])\s/.test(sentences[j]) && !/\[\d/.test(sentences[j]); j++) s += ` ${sentences[j]}`;
    }
    for (const m of s.matchAll(/\[(\d{1,2})\]/g)) {
      const n = +m[1];
      out.set(n, `${out.get(n) || ''} ${s.replace(/\[\d{1,2}\]/g, ' ')}`.trim());
    }
  }
  return out;
}
