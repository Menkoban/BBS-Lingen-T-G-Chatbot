/**
 * Retrieval-Kern (läuft identisch im Browser, in Node.js und im Cloudflare Worker).
 *
 * - Deutsches Stemming (CISTEM, Weissweiler & Fraser 2017)
 * - Stoppwortfilter + Synonym-/Abkürzungserweiterung (LiV, UB, APVO …)
 * - BM25-Ranking mit Titel-/Überschriften-Boost, Dokumenttyp-Gewichtung und Diversität
 */

const STOPWORDS = new Set(`
ab läuft abläuft ablaufen
aber alle allem allen aller alles als also am an ander andere anderem anderen anderer anderes anderm andern anders
auch auf aus bei bin bis bist da damit dann das dass dasselbe dazu dein deine deinem deinen deiner dem demselben den
denn denselben der derer derselbe derselben des desselben dessen dich die dies diese dieselbe dieselben diesem diesen
dieser dieses dir doch dort du durch ein eine einem einen einer eines einig einige einigem einigen einiger einiges
einmal er es etwas euch euer eure eurem euren eurer eures für gegen gewesen hab habe haben hat hatte hatten hier hin
hinter ich ihm ihn ihnen ihr ihre ihrem ihren ihrer ihres im in indem ins ist jede jedem jeden jeder jedes jene jenem
jenen jener jenes jetzt kann kein keine keinem keinen keiner keines können könnte machen man manche manchem manchen
mancher manches mein meine meinem meinen meiner meines mich mir mit muss musste nach nicht nichts noch nun nur ob oder
ohne sehr sein seine seinem seinen seiner seines selbst sich sie sind so solche solchem solchen solcher solches soll
sollte sondern sonst über um und uns unsere unserem unseren unser unseres unter viel vom von vor während war waren
warst was weg weil weiter welche welchem welchen welcher welches wenn werde werden wie wieder will wir wird wirst wo
wollen wollte würde würden zu zum zur zwar zwischen bitte gibt gib geht gerne wer wann wieso warum weshalb welche
mal ja nein hallo hi danke vielen dank können kannst könnten mir mich muss müssen darf dürfen ich's gilt etwa
viele viel wieviel wieviele vieviele lange genau eigentlich überhaupt bekomme bekommt habe hast gibt's kriege
hätte hätten wäre wären gern gerne beim bzw usw okay ok klar sagen sag erklär erkläre erklären wissen weiß möchte
`.split(/\s+/).filter(Boolean));

/** Domänenspezifische Synonyme und Abkürzungen (Schlüssel = kleingeschriebenes Wort). */
/** Bei JEDER Änderung an der Suche (Synonyme, Gewichte, Stoppwörter …) hochzählen – sonst liefert der Antwortspeicher
 *  bis zu 24 h lang noch Antworten, die mit der alten Suche entstanden sind. */
export const SEARCH_VERSION = 's2026-12-22b';

/** Schulformen, Berufe und Alltagswörter der BBS Lingen T&G. Abkürzungen (siehe ABBREVIATIONS) zählen voll. */
/** Mindest-Ähnlichkeit, ab der ein reiner Bedeutungs-Treffer zählt (darunter: Plauderei/Unsinn → keine Quelle) */
const SEM_MIN = 0.4;
/** Rundbriefe des Kultusministeriums u. Ä.: allgemein gehalten, ähneln vielen Fragen ein wenig → abwerten */
const LETTER_RE = /brief|ministerin|schreiben-|datenschutz|impressum/i;
export const SYNONYMS = {
  // Umgangssprachliche Berufsnamen (Fund aus dem Voll-Audit: kommen auf den Seiten der Schule nicht vor)
  schreiner: 'tischler holztechnik', schreinerin: 'tischler holztechnik', dreher: 'zerspanungsmechaniker', fräser: 'zerspanungsmechaniker', zerspaner: 'zerspanungsmechaniker',
  schlosser: 'metallbauer konstruktionsmechaniker', blechschlosser: 'konstruktionsmechaniker feinblechbautechnik', bauschlosser: 'metallbauer konstruktionstechnik',
  automechaniker: 'kraftfahrzeugmechatroniker', autoschrauber: 'kraftfahrzeugmechatroniker', kfzler: 'kraftfahrzeugmechatroniker', mechatroniker: 'mechatroniker',
  autolackierer: 'fahrzeuglackierer', anstreicher: 'maler lackierer', zimmermann: 'zimmerer', zimmerleute: 'zimmerer',
  landmaschinenmechaniker: 'land baumaschinenmechatroniker', trecker: 'land baumaschinenmechatroniker', traktor: 'land baumaschinenmechatroniker', landmaschinen: 'land baumaschinenmechatroniker',
  fahrradmechaniker: 'zweiradmechatroniker', motorradmechaniker: 'zweiradmechatroniker', fahrrad: 'zweiradmechatroniker', motorrad: 'zweiradmechatroniker',
  programmierer: 'fachinformatiker anwendungsentwicklung', softwareentwickler: 'fachinformatiker anwendungsentwicklung', admin: 'fachinformatiker systemintegration',
  systemadministrator: 'fachinformatiker systemintegration', fidp: 'fachinformatiker daten prozessanalyse', fidv: 'fachinformatiker digitale vernetzung',
  frisörin: 'friseur körperpflege', betriebselektriker: 'elektroniker betriebstechnik', elektroinstallateur: 'elektroniker energie gebäudetechnik',
  fernsehtechniker: 'informationselektroniker', radiotechniker: 'informationselektroniker', industrieelektriker: 'elektroniker betriebstechnik', stahlbauer: 'konstruktionsmechaniker metallbauer',
  industrielackierer: 'verfahrensmechaniker beschichtungstechnik', lackierer: 'fahrzeuglackierer maler lackierer farbtechnik', maschinenbautechniker: 'fachschule maschinentechnik techniker', bautechniker: 'fachschule bautechnik techniker',
  elektrotechniker: 'fachschule elektrotechnik techniker', elternrat: 'schulelternrat elternvertretung elternvertreter vorsitzender', elternvertreter: 'schulelternrat elternvertretung', firmen: 'partner sponsoren betriebe', partnerfirmen: 'partner sponsoren',
  // Alltagsfragen
  vertretungsplan: 'stundenplan iserv infobildschirm vertretung', vertretung: 'stundenplan vertretungsplan', ausfällt: 'stundenplan vertretungsplan unterrichtsausfall', ausfall: 'stundenplan vertretungsplan unterrichtsausfall',
  schließfach: 'spind schloss schlösser', schliessfach: 'spind schloss schlösser', spind: 'schließfach schloss', fehlstunden: 'fehlzeiten webuntis', berichtsheft: 'tätigkeitsnachweis ausbildungsnachweis', wochenbericht: 'tätigkeitsnachweis',
  laptop: 'notebook tablet endgerät', schulbücher: 'bücherliste lernmittelleihe', mieten: 'lernmittelleihe ausleihe', leihen: 'lernmittelleihe ausleihe', nachhilfe: 'lernförderung bildung teilhabe',
  kostet: 'kosten gebührenfrei schulgeld', kosten: 'gebührenfrei schulgeld', schulgeld: 'gebührenfrei kosten', gebühren: 'gebührenfrei kosten', umsonst: 'gebührenfrei kostenlos', gratis: 'gebührenfrei kostenlos',
  tiktok: 'tiktok instagram kontakt', insta: 'instagram', instagram: 'instagram kontakt', facebook: 'facebook kontakt', youtube: 'youtube kontakt',
  elternsprechtag: 'sprechtag buchungssystem', sprechtag: 'sprechtag buchungssystem', mail: 'e-mail email', email: 'e-mail', mailadresse: 'e-mail email buero',
  hauptschule: 'hauptschulabschluss', realschule: 'realschulabschluss sekundarabschluss', quali: 'hauptschulabschluss', 'mittlere': 'realschulabschluss sekundarabschluss',
  sekretärin: 'sekretariat', sekretariat: 'sekretariat büro öffnungszeiten', büro: 'sekretariat öffnungszeiten', verspätung: 'fehlzeiten verspätet', spät: 'verspätet fehlzeiten',
  ausland: 'auslandspraktikum erasmus europa', auslandspraktikum: 'erasmus europa ausland', wlan: 'wlan internet iserv', passwort: 'iserv kennwort',
  // Schulformen / Bildungsgänge
  bes: 'berufseinstiegsschule', bes1: 'berufseinstiegsschule klasse', bes2: 'berufseinstiegsschule klasse',
  bfs: 'berufsfachschule', bfsdual: 'berufsfachschule dual', bita: 'informationstechnische assistent berufsfachschule',
  ita: 'informationstechnische assistent', fos: 'fachoberschule', fot: 'fachoberschule technik',
  fog: 'fachoberschule gestaltung', bg: 'berufliches gymnasium', gymnasium: 'berufliches gymnasium abitur',
  f2t: 'technikerschule fachschule', fs: 'fachschule technikerschule', techniker: 'technikerschule fachschule',
  technikerin: 'technikerschule fachschule', technikerschule: 'fachschule techniker staatlich geprüfte', technikerschul: 'fachschule techniker', bvj: 'berufsvorbereitungsjahr', bek: 'berufseinstiegsklasse',
  tz: 'teilzeit berufsschule', berufsschule: 'teilzeit ausbildungsberufe', azubi: 'auszubildende ausbildung berufsschule',
  azubis: 'auszubildende ausbildung berufsschule', lehre: 'ausbildung', lehrling: 'auszubildende ausbildung',
  saufen: 'alkohol karneval feiern', fasching: 'karneval', kosmetik: 'körperpflege fachgruppe', haare: 'friseur körperpflege fachgruppe', firmenliste: 'praktikumspartner praktikumsbetriebe', ausgelernt: 'verabschiedung facharbeiter freisprechung', abschlussfeier: 'verabschiedung freisprechung', bauberufe: 'bautechnik fachgruppe maurer zimmerer', geprüft: 'prüfungsfächer fachschulen fachoberschulen', modulbeschreibung: 'modulhandbuch', handyverbot: 'handyhandreichung handy', abends: 'teilzeit abendform', praktikanten: 'schülerpraktikum leitfaden', schülerpraktikanten: 'schülerpraktikum leitfaden',
  lange: 'dauer regelausbildungszeit ausbildungsdauer', abgeben: 'einreichen einwerfen briefkasten', programmieren: 'programmierung vorkenntnisse', versichert: 'versicherungsrechtlich versicherung unfallversicherung',
  sv: 'schülervertretung', schülersprecher: 'sv schülervertretung berater beraterteam', trinkwasser: 'wasserspender', verloren: 'fundsachen hausmeister', vergessen: 'fundsachen', fundsache: 'fundsachen hausmeister', chatten: 'messenger iserv', programme: 'tools unterrichtstools', eu: 'europawahl', prüfungsvorbereitung: 'bildungsurlaub bildungsveranstaltungen', vorgänger: 'geschichte schulleiter', treffen: 'treffpunkt pausenhalle', trifft: 'treffpunkt pausenhalle', smart: 'knx gebäudeautomation', fachabi: 'fachhochschulreife fachoberschule', krank: 'fehlzeit schulversäumnissen krankmeldung', abmelden: 'fehlzeit schulversäumnissen', krankmelden: 'fehlzeit schulversäumnissen', speichert: 'datenschutz datenschutzbeauftragter', gespeichert: 'datenschutz datenschutzbeauftragter', verdient: 'ausbildungsvergütung vergütung', verdienst: 'ausbildungsvergütung vergütung', gehalt: 'ausbildungsvergütung vergütung', prüfungsfächer: 'prüfungsfächer fachschulen fachoberschulen', fächer: 'stundentafel', alumni: 'ehemalige kontaktdaten', ehemaliger: 'ehemalige', führerscheinprüfung: 'beurlaubung urlaubsanträge', beurlaubung: 'urlaubsanträge freistellung', wickeln: 'wickeldaten maschinen antriebstechnik', lehrlinge: 'berufsschüler auszubildende', eintragen: 'anmelden registrieren', finanzen: 'finanz personalmanagement', malerklasse: 'farbtechnik maler arbeitsmaterialien', arbeitsschuhe: 'sicherheitsschuhe arbeitsmaterialien', erstwähler: 'erstwählerinnen europawahl', bildungsurlaub: 'bildungsurlaubsgesetz bildungsveranstaltungen', osterferien: 'ferien ferientermine', herbstferien: 'ferien ferientermine', weihnachtsferien: 'ferien ferientermine', winterferien: 'halbjahresferien zeugnisferien ferien', zeugnisferien: 'halbjahresferien ferien', pfingstferien: 'ferien ferientermine', brückentag: 'himmelfahrt ferien unterrichtsfrei', schulfrei: 'ferien unterrichtsfrei', zeugnisse: 'halbjahreszeugnisse zeugnis', zeugnisausgabe: 'halbjahreszeugnisse ausgabe', friseure: 'friseur körperpflege fachgruppe', ki: 'künstliche intelligenz unterrichtstools tools', rassismus: 'vielfalt diskriminierung', diskriminierung: 'vielfalt', förderverein: 'förderung verein institut', rdl: 'leitstelle', it: 'informationstechnik fachinformatiker',
  fiae: 'fachinformatiker anwendungsentwicklung', fisi: 'fachinformatiker systemintegration',
  kfz: 'fahrzeugtechnik kraftfahrzeug mechatroniker', auto: 'fahrzeugtechnik kfz',
  friseur: 'körperpflege', friseurin: 'körperpflege', frisör: 'körperpflege friseur',
  maler: 'farbtechnik raumgestaltung', lackierer: 'farbtechnik raumgestaltung', tischler: 'holztechnik',
  schreiner: 'tischler holztechnik', elektriker: 'elektrotechnik elektroniker', maurer: 'bautechnik', zimmerer: 'bautechnik',
  mechaniker: 'metalltechnik fahrzeugtechnik', chemie: 'chemietechnik',
  // Abschlüsse
  abi: 'abitur allgemeine hochschulreife berufliches gymnasium', abitur: 'hochschulreife berufliches gymnasium',
  fachabi: 'fachhochschulreife fachoberschule', fachabitur: 'fachhochschulreife fachoberschule',
  realschulabschluss: 'sekundarabschluss', hauptschulabschluss: 'abschluss berufseinstiegsschule',
  // Organisatorisches
  anmelden: 'anmeldung online anmeldeportal anmeldeschluss', melde: 'anmeldung anmelden', meldet: 'anmeldung anmelden',
  anmeldefrist: 'anmeldeschluss anmeldung', anmeldeschluss: 'anmeldung februar', bewerbungsschluss: 'anmeldeschluss anmeldung', bewerbungsfrist: 'anmeldeschluss anmeldung', anmeldung: 'anmeldeportal aufnahme bewerbung',
  bewerben: 'anmeldung bewerbung aufnahme anmeldeschluss', bewerbung: 'anmeldung aufnahme', frist: 'anmeldeschluss termin',
  öffnungszeiten: 'büro sekretariat geöffnet uhr', geöffnet: 'öffnungszeiten büro', sekretariat: 'büro öffnungszeiten',
  büro: 'sekretariat öffnungszeiten', adresse: 'beckstraße anschrift', anschrift: 'adresse beckstraße',
  telefon: 'tel kontakt', kontakt: 'telefon email büro', email: 'mail büro',
  schulleiter: 'schulleitung', schulleiterin: 'schulleitung', chef: 'schulleitung schulleiter', direktor: 'schulleiter schulleitung',
  leitet: 'schulleitung schulleiter',
  bücher: 'bücherliste buecherliste arbeitsmaterial arbeitsbuch fachbuch', buch: 'bücherliste', bücherliste: 'buecherliste',
  material: 'bücherliste arbeitsmaterial', mensa: 'speiseplan essen cafeteria', essen: 'mensa speiseplan cafeteria',
  stundenplan: 'stundenplan webuntis', praktikum: 'praktikumsvertrag praktikumsbestimmungen praktikumspartner',
  termine: 'orgaplan termin veranstaltungen', infoveranstaltung: 'termine veranstaltungen infoveranstaltungen', infoveranstaltungen: 'termine veranstaltungen', infotag: 'termine infoveranstaltungen veranstaltungen', infoabend: 'termine infoveranstaltungen veranstaltungen', veranstaltung: 'termine veranstaltungen', veranstaltungen: 'termine', schnuppertag: 'termine infoveranstaltungen veranstaltungen', ferien: 'ferien ferientermine schulferien', krank: 'krankmeldung entschuldigung fehlzeiten',
  entschuldigung: 'fehlzeiten krankmeldung', handy: 'smartphone schulordnung', regeln: 'schulordnung',
  beratung: 'sozialarbeit beratungslehrkraft', probleme: 'beratung sozialarbeit', sorgen: 'beratung sozialarbeit', abteilungsleiter: 'abteilung verantwortliche zuständig', abteilungsleiterin: 'abteilung verantwortliche zuständig', abteilungsleitung: 'abteilung verantwortliche zuständig', schulleiter: 'schulleitung', schulleiterin: 'schulleitung', direktor: 'schulleiter schulleitung', rektor: 'schulleiter schulleitung', chef: 'schulleiter schulleitung', stress: 'beratung sozialarbeit probleme', ärger: 'beratung sozialarbeit probleme', mobbing: 'beratung sozialarbeit probleme', gemobbt: 'beratung sozialarbeit probleme', kummer: 'beratung sozialarbeit', streit: 'beratung sozialarbeit konflikten', reden: 'beratung einzelberatung', sozialarbeiter: 'schulsozialarbeiter sozialarbeit beratung', sozialarbeiterin: 'schulsozialarbeiterin sozialarbeit beratung', vertrauenslehrer: 'beratungslehrer beratung', beratungslehrer: 'beratung sozialarbeit', geschichte: 'schulgeschichte gegründet', gegründet: 'geschichte',
  ticket: 'jugendticket fahrkarte', bus: 'jugendticket schülerbeförderung', fahrkarte: 'jugendticket schülerbeförderung',
  ausland: 'internationales austausch erasmus partnerschulen', austausch: 'internationales partnerschulen erasmus',
  ag: 'arbeitsgemeinschaft projekte', ags: 'arbeitsgemeinschaft projekte', robotik: 'robotic vex',
  weiterbildung: 'kurse cisco steinbeis', cisco: 'networking academy', wlan: 'iserv e-learning', iserv: 'e-learning',
  teilzeit: 'berufsschule', vollzeit: 'schulformen',
  // Berufsschultage: „An welchen Tagen habe ich Schule?“ → Seite „Einschulung und Schultage der Teilzeitberufsschule“
  tag: 'unterrichtstag schultage einschulung teilzeitberufsschule', tage: 'unterrichtstag schultage einschulung teilzeitberufsschule',
  tagen: 'unterrichtstag schultage einschulung teilzeitberufsschule', schultag: 'unterrichtstag schultage einschulung',
  schultage: 'unterrichtstag einschulung teilzeitberufsschule', berufsschultag: 'unterrichtstag schultage einschulung',
  berufsschultage: 'unterrichtstag schultage einschulung', wochentag: 'unterrichtstag schultage', blockunterricht: 'unterrichtstag schultage block',
  einschulung: 'unterrichtstag schultage erster schultag', schulbeginn: 'einschulung unterrichtstag unterricht beginnt', sommerferien: 'ferien ferientermine unterricht beginnt', schulstart: 'einschulung unterricht beginnt',
  // Kurzformen der Berufsfelder
  elektro: 'elektrotechnik elektroniker', metall: 'metalltechnik', holz: 'holztechnik', bau: 'bautechnik',
  farbe: 'farbtechnik raumgestaltung', fahrzeug: 'fahrzeugtechnik', fahrzeuge: 'fahrzeugtechnik', autos: 'fahrzeugtechnik kfz',
  informatik: 'informationstechnik fachinformatiker', handwerk: 'ausbildungsberufe',
  beruf: 'ausbildungsberufe ausbildungsberuf ausbildung', berufe: 'ausbildungsberufe ausbildungsberuf ausbildung',
  ausbildungen: 'ausbildungsberufe ausbildung',
  // „Was brauche ich für …?“ fragt nach Aufnahmevoraussetzungen (Live-Test 20.12.: Abschnitt wurde sonst nicht gefunden)
  brauche: 'voraussetzungen aufnahmevoraussetzungen', braucht: 'voraussetzungen aufnahmevoraussetzungen',
  benötige: 'voraussetzungen aufnahmevoraussetzungen', benötigt: 'voraussetzungen aufnahmevoraussetzungen',
  mitbringen: 'voraussetzungen aufnahmevoraussetzungen', aufgenommen: 'aufnahmevoraussetzungen voraussetzungen',
  aufnahme: 'aufnahmevoraussetzungen voraussetzungen', reinkommen: 'aufnahmevoraussetzungen voraussetzungen',
};

const ABBREVIATIONS = new Set(['bes', 'bes1', 'bes2', 'bfs', 'bfsdual', 'bita', 'ita', 'fos', 'fot', 'fog', 'bg', 'f2t', 'fs',
  'bvj', 'bek', 'tz', 'sv', 'rdl', 'fiae', 'fisi', 'kfz', 'abi', 'fachabi', 'ag', 'ags']);
/** Alltagswörter, deren Synonym das eigentliche Anliegen ist → Synonyme mit vollem Gewicht */
const INTENT_WORDS = new Set(['friseur', 'friseurin', 'frisör', 'maler', 'lackierer', 'tischler', 'schreiner', 'elektriker', 'dreher', 'fräser', 'zerspaner', 'schlosser', 'blechschlosser', 'automechaniker', 'autolackierer', 'anstreicher', 'zimmermann', 'trecker', 'traktor', 'landmaschinenmechaniker', 'fahrradmechaniker', 'motorradmechaniker', 'programmierer', 'softwareentwickler', 'admin', 'schreinerin', 'kostet', 'schulgeld', 'elternsprechtag', 'betriebselektriker',
  'maurer', 'zimmerer', 'melde', 'meldet', 'brauche', 'braucht', 'benötige', 'benötigt', 'mitbringen', 'reinkommen', 'mensa', 'essen', 'sorgen', 'probleme', 'stress', 'ärger', 'mobbing', 'gemobbt', 'kummer', 'streit', 'infoveranstaltung', 'infotag', 'infoabend', 'schnuppertag', 'handy', 'techniker', 'technikerin', 'azubi', 'azubis', 'fachabitur', 'technikerschule', 'beruf', 'berufe', 'ausbildungen', 'elektro', 'metall', 'holz', 'bau', 'farbe', 'fahrzeug', 'fahrzeuge', 'tagen', 'schultag', 'schultage', 'berufsschultag', 'berufsschultage', 'einschulung']);
/** Wörter, mit denen Fragende meist nur sich selbst beschreiben ("ich als Schüler …") → kaum Themengewicht */
const SELF_WORDS = new Set(['schüler', 'schülerin', 'schülerinnen', 'eltern', 'mutter', 'vater', 'sohn', 'tochter', 'kind']);

/** CISTEM-Stemmer für das Deutsche. */
export function stem(input) {
  if (!input) return input;
  let w = input.toLowerCase()
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ä/g, 'a').replace(/ß/g, 'ss');
  w = w.replace(/^ge(.{4,})/, '$1');
  w = w.replace(/sch/g, '$').replace(/ei/g, '%').replace(/ie/g, '&');
  w = w.replace(/(.)\1/g, '$1*');
  while (w.length > 3) {
    if (w.length > 5 && /(em|er|nd)$/.test(w)) w = w.slice(0, -2);
    else if (/[esnt]$/.test(w)) w = w.slice(0, -1);
    else break;
  }
  return w.replace(/(.)\*/g, '$1$1').replace(/\$/g, 'sch').replace(/%/g, 'ei').replace(/&/g, 'ie');
}

const WORD_RE = /[a-zäöüß0-9]+/g;

/** Text → Liste von Stammformen (ohne Stoppwörter). */
export function tokenize(text) {
  const words = (text || '').toLowerCase().match(WORD_RE) || [];
  const out = [];
  for (const w of words) {
    if (w.length < 2 || STOPWORDS.has(w)) continue;
    out.push(stem(w));
  }
  return out;
}

/** Suchanfrage → gewichtete Terme (Originalterme 1.0, Synonyme 0.5). */
export function queryTerms(query) {
  const weights = new Map();
  const add = (t, wgt) => weights.set(t, Math.max(weights.get(t) || 0, wgt));
  const raw = (query || '').toLowerCase().match(WORD_RE) || [];
  // „Elektroberufe“, „Metallausbildung“, „Holzberufe“ → Berufsfeld + „berufe“ (sonst findet die Suche die Berufe-Übersicht nicht)
  const words = raw.flatMap((w) => {
    const m = w.match(/^(.{3,}?)(berufen?|beruf|ausbildungen|ausbildung|azubis?|lehre)$/);
    return m && !SYNONYMS[w] && !/^(ausbildungs|lehr|traum|wunsch)$/.test(m[1]) ? [w, m[1], 'berufe'] : [w];
  });
  for (const w of words) {
    if (w.length < 2 || (STOPWORDS.has(w) && !SYNONYMS[w])) continue;
    if (!STOPWORDS.has(w)) add(stem(w), SELF_WORDS.has(w) ? 0.35 : 1);
    // Abkürzungen (LiV, UB, APVO …) bedeuten genau ihre Auflösung → volles Gewicht; echte Synonyme → halbes
    if (SYNONYMS[w]) for (const s of tokenize(SYNONYMS[w])) add(s, ABBREVIATIONS.has(w) || INTENT_WORDS.has(w) ? 1 : SELF_WORDS.has(w) ? 0.2 : 0.5);
  }
  return weights;
}

const TYPE_WEIGHT = {
  'Webseite': 1.15,
  'Aktuelles (Beitrag)': 0.95,
  'PDF-Dokument': 0.85,
  'Instagram-Beitrag': 0.75,
  'Eigene Ergänzung': 1.3,
  'Eigenes Dokument': 1.15, // hochgeladen über DOKUMENTE-HIER-HOCHLADEN/
  'Übersicht': 1.35, // automatisch erzeugte Gesamtlisten (alle Ausbildungsberufe / Schulformen)
};

/** Aktualität: Neues leicht bevorzugen, Altes (Jahre zurück) abwerten. Eigene Ergänzungen/Webseiten-Stammdaten sind zeitlos. */
export function freshness(date, type, now = Date.now()) {
  if (!date || type === 'Eigene Ergänzung' || type === 'Eigenes Dokument' || type === 'Übersicht') return 1;
  const ageYears = (now - Date.parse(date)) / (365.25 * 864e5);
  if (!(ageYears >= 0)) return 1;
  if (type === 'Webseite') return ageYears > 4 ? 0.9 : 1; // Bildungsgang-Seiten ändern sich selten – kaum abwerten
  return Math.max(0.6, 1.08 - 0.12 * ageYears); // 0 J: 1,08 · 1 J: 0,96 · 2 J: 0,84 · ≥ 4 J: 0,6
}

/**
 * Baut aus der rohen Index-Datei (docs + chunks) einen durchsuchbaren BM25-Index.
 * @param {{docs: object[], chunks: {d:number,h:string,t:string}[]}} raw
 */
export function createIndex(raw) {
  const { docs, chunks } = raw;
  const postings = new Map(); // term -> [[chunkIdx, tf], …]
  const lengths = new Float32Array(chunks.length);
  let total = 0;
  chunks.forEach((c, i) => {
    const doc = docs[c.d];
    // Titel und Überschrift zählen doppelt → bessere Treffer bei "Wer ist Fachleiter für Sport?"
    const tokens = [
      ...tokenize(doc.title), ...tokenize(doc.title),
      ...tokenize(c.h), ...tokenize(c.h),
      ...tokenize(c.t),
    ];
    lengths[i] = tokens.length;
    total += tokens.length;
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    for (const [t, n] of tf) {
      let list = postings.get(t);
      if (!list) postings.set(t, (list = []));
      list.push([i, n]);
    }
  });
  const avgLen = total / Math.max(1, chunks.length);
  // Aussagekräftige Wörter je Seitentitel (ohne Schulname, Kürzel wie „FOT“, Füllwörter) für den Titel-Treffer
  const TITLE_SKIP = new Set(['bbs', 'lingen', 'allgemein', 'allgemeine', 'information', 'informationen', 'in', 'fur', 'und', 'der', 'die', 'das'].map((w) => stem(w)));
  const titleTokens = docs.map((d) => {
    // Für den Titel-Treffer zählt der eigentliche Titel, nicht der Zusatz „(Kürzel XYZ)“ aus dem Index-Bau
    const title = String(d.title || '').replace(/&shy;/g, '').replace(/\(Kürzel [A-Z0-9]+\)/g, ' ').toLowerCase().replace(/bbs lingen[ –-]*technik und gestaltung/g, ' ');
    const words = (title.match(WORD_RE) || []).filter((w) => w.length >= 3 && !STOPWORDS.has(w));
    let toks = [...new Set(words.map((w) => stem(w)))].filter((t) => !TITLE_SKIP.has(t));
    // Kürzel am Titelanfang („FOT – Fachoberschule Technik“) nicht verlangen, wenn der Titel sonst genug aussagt
    const long = toks.filter((t) => t.length >= 5);
    if (long.length >= 2) toks = long;
    return toks.length <= 6 ? toks : [];
  });
  const vocabulary = [...postings.keys()];

  /**
   * Deutsche Komposita: "bewerb" soll auch "bewerbungsschluss", "krank" auch "krankmeldung" finden.
   * Jeder Suchterm (≥ 4 Zeichen) wird um Index-Terme erweitert, die mit ihm beginnen.
   */
  const expandedFrom = new Map(); // Erweiterungsterm -> Ursprungsterm
  /**
   * Seltene Komposita in ihre Bestandteile zerlegen: „Wochenstunden“ → „Woche“ + „Stunden“,
   * wenn beide Teile im Index vorkommen. Hilft, wenn die Quelle „Stunden in der Woche“ schreibt.
   */
  function decompound(query, out) {
    const words = (query || '').toLowerCase().match(/[a-zäöüß]+/g) || [];
    for (const w of words) {
      if (w.length < 10 || STOPWORDS.has(w)) continue;
      const whole = stem(w);
      if ((postings.get(whole)?.length || 0) >= 20) continue; // häufiges Wort → nicht zerlegen
      for (let i = 4; i <= w.length - 4; i++) {
        const left = stem(w.slice(0, i).replace(/s$/, '')); // Fugen-s („Unterrichts|besuch“)
        const right = stem(w.slice(i));
        if (left.length >= 3 && right.length >= 4 && postings.has(left) && postings.has(right)) {
          if (!out.has(left)) out.set(left, 0.6);
          if (!out.has(right)) out.set(right, 0.6);
          break;
        }
      }
    }
  }

  /** Damerau-Levenshtein-Abstand ≤ max (frühzeitiger Abbruch) – für Tippfehler wie „ebrufe“ → „berufe“. */
  function closeEnough(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let rowMin = Infinity;
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        rowMin = Math.min(rowMin, d[i][j]);
      }
      if (rowMin > max) return false;
    }
    return d[a.length][b.length] <= max;
  }

  function expand(terms, query) {
    expandedFrom.clear();
    const out = new Map(terms);
    // Unbekannte Wörter (Tippfehler) auf ähnlich geschriebene Wörter abbilden: zuerst auf bekannte Suchbegriffe
    // (Synonym-Liste, z. B. „eletkro“ → „elektro“ → Elektrotechnik), sonst auf häufige Wörter des Index
    const synKeys = Object.keys(SYNONYMS);
    const corrected = new Map();
    for (const [term, w] of terms) {
      if (term.length < 4 || postings.has(term)) continue;
      const max = term.length >= 8 ? 2 : 1;
      const key = synKeys.find((k) => k.length >= 4 && closeEnough(term, stem(k), max));
      const cands = key ? [stem(key)] : vocabulary.filter((v) => v.length >= 4 && closeEnough(term, v, max))
        .sort((x, y) => postings.get(y).length - postings.get(x).length).slice(0, 2);
      for (const c of cands) { if (!out.has(c)) out.set(c, w * 0.9); corrected.set(c, w * 0.9); }
      // Synonyme des korrigierten Worts mitnehmen (z. B. berufe → ausbildungsberufe)
      for (const c of cands) for (const [k, syn] of Object.entries(SYNONYMS)) {
        if (stem(k) === c) for (const t of tokenize(syn)) if (!out.has(t)) out.set(t, w * 0.9);
      }
    }
    decompound(query, out);
    for (const [term, w] of [...terms, ...corrected]) {
      if (term.length < 5) continue;
      let n = 0;
      for (const v of vocabulary) {
        const prefix = v.startsWith(term);
        const suffix = term.length >= 6 && v.endsWith(term) && v.length - term.length >= 4;
        if (v.length > term.length && (prefix || suffix) && !out.has(v)) {
          out.set(v, w * 0.5);
          expandedFrom.set(v, term);
          if (++n >= 25) break;
        }
      }
    }
    return out;
  }

  /**
   * @param {string} query
   * @param {{k?: number, perDoc?: number}} [opts]
   * @returns {{chunk: object, doc: object, score: number}[]}
   */
  /**
   * Bedeutungs-Vektoren (optional, vom Server geladen): ein Int8-Vektor je Abschnitt. Mit ihnen und dem Vektor der Frage
   * (`qvec`) kombiniert `search` Wort- und Bedeutungs-Suche. Ohne sie bleibt alles bei der Wort-Suche.
   */
  let vectors = null;
  function setVectors(bin, dim) { vectors = bin && bin.length === chunks.length * dim ? { bin, dim } : null; return !!vectors; }
  function semantic(qvec, n) {
    const { bin, dim } = vectors;
    const sims = new Float32Array(chunks.length);
    for (let i = 0; i < chunks.length; i++) {
      let s = 0; let a = 0;
      const o = i * dim;
      for (let j = 0; j < dim; j++) { const v = bin[o + j]; s += qvec[j] * v; a += v * v; }
      sims[i] = a ? s / Math.sqrt(a) : 0;
    }
    return [...sims.keys()].sort((x, y) => sims[y] - sims[x]).slice(0, n).map((i) => ({ i, sim: sims[i] }));
  }

  function search(query, { k = 6, perDoc = 2, qvec = null } = {}) {
    const terms = expand(queryTerms(query), query);
    const useVec = !!(vectors && qvec && qvec.length === vectors.dim);
    if (!terms.size && !useVec) return [];
    const N = chunks.length;
    const k1 = 1.2;
    const b = 0.75;
    const scores = new Map();
    for (const [term, qWeight] of terms) {
      const list = postings.get(term);
      if (!list) continue;
      let idf = Math.log(1 + (N - list.length + 0.5) / (list.length + 0.5));
      const base = expandedFrom.get(term);
      const baseList = base && postings.get(base);
      if (baseList) idf = Math.min(idf, Math.log(1 + (N - baseList.length + 0.5) / (baseList.length + 0.5)));
      for (const [i, tf] of list) {
        const s = idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * lengths[i]) / avgLen)));
        scores.set(i, (scores.get(i) || 0) + s * qWeight);
      }
    }
    // Titel-Treffer: Nennt die Frage (fast) den ganzen Titel einer Seite („Fachoberschule Technik“, „Mechatroniker“,
    // „Berufseinstiegsschule Klasse 2“), gehört genau diese Seite nach vorn – nicht eine Übersicht, die das Wort nur erwähnt.
    const qSet = new Set(terms.keys());
    const titleBoost = (d) => {
      const tt = titleTokens[d];
      if (!tt.length) return 1;
      const hit = tt.filter((t) => qSet.has(t)).length;
      if (hit === tt.length) return tt.length >= 2 ? 2.0 : 1.8;
      return hit >= 2 && hit / tt.length >= 0.6 ? 1.4 : 1;
    };
    const ranked = [...scores.entries()]
      .map(([i, s]) => {
        const doc = docs[chunks[i].d];
        // Datenschutzerklärung/Impressum enthalten viele Alltagswörter („anmelden“, „Kontakt“) → nur vorn, wenn danach gefragt wird
        const legal = /datenschutz|impressum/.test(doc.path) && !/datenschutz|impressum|daten|cookie|verantwortlich/i.test(query) ? 0.45 : 1;
        const title = doc.type === 'Webseite' ? titleBoost(chunks[i].d) : 1;
        return { i, score: s * (TYPE_WEIGHT[doc.type] || 1) * freshness(doc.date, doc.type) * legal * title };
      })
      .sort((a, b2) => b2.score - a.score);

    // Kombination (Reciprocal Rank Fusion): Platz in der Wort-Suche + Platz in der Bedeutungs-Suche.
    // Messung am Voll-Audit (799 Alltagsfragen): richtige Stelle im Kontext 60 % (nur Wörter) → 82 % (kombiniert).
    let order = ranked;
    if (useVec) {
      const fused = new Map();
      ranked.slice(0, 30).forEach((r, n) => fused.set(r.i, { i: r.i, score: r.score, f: 1 / (30 + n) }));
      semantic(qvec, 30).forEach((r, n) => {
        if (r.sim < SEM_MIN) return;
        const e = fused.get(r.i) || { i: r.i, score: 0, f: 0 };
        // Rundbriefe des Ministeriums ähneln vielen Fragen ein wenig → abwerten. (Eine Gewichtung nach Dokumentart wie bei der
        // Wort-Suche hat im Audit geschadet: 74 % statt 78 %, viele Antworten stehen in PDFs.)
        const w = LETTER_RE.test(docs[chunks[r.i].d].path) ? 0.7 : 1;
        e.f += w / (30 + n); e.sim = r.sim; fused.set(r.i, e);
      });
      order = [...fused.values()].sort((a, b2) => b2.f - a.f);
    }
    const perDocCount = new Map();
    const out = [];
    for (const r of order) {
      const c = chunks[r.i];
      const n = perDocCount.get(c.d) || 0;
      if (n >= perDoc) continue;
      perDocCount.set(c.d, n + 1);
      out.push({ chunk: c, doc: docs[c.d], score: r.score, i: r.i, sim: r.sim });
      if (out.length >= k) break;
    }
    // Sehr schwache Treffer (< 25 % des besten) verwerfen
    const best = Math.max(0, ...out.map((r) => r.score));
    // Abdeckung: Anteil der eigentlichen Suchbegriffe, die im Abschnitt vorkommen (für den Suchmodus)
    const core = [...queryTerms(query)].filter(([, w]) => w === 1).map(([t]) => t);
    return out.filter((r) => useVec || r.score >= best * 0.25).map((r) => {
      const words = new Set([...tokenize(r.doc.title), ...tokenize(r.chunk.h), ...tokenize(r.chunk.t)]);
      const found = core.filter((t) => words.has(t) || [...words].some((w) => w.startsWith(t) && t.length >= 4));
      return { ...r, coverage: core.length ? found.length / core.length : 0 };
    });
  }

  /** Alle Abschnitte eines Dokuments (z. B. der komplette Wegweiser) in Lesereihenfolge. */
  function docChunks(pathEnd) {
    const out = [];
    chunks.forEach((c, i) => { if (docs[c.d].path.endsWith(pathEnd)) out.push({ chunk: c, doc: docs[c.d], score: 0, i, coverage: 0 }); });
    return out;
  }

  return { search, docChunks, setVectors, hasVectors: () => !!vectors, size: chunks.length, docs };
}
