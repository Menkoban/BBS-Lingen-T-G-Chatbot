# Plan: KI-Chatbot für die BBS Lingen – Technik und Gestaltung

Stand: 18.12.2026 · Grundlage: Analyse von www.bbs-lingen-tg.de und des bestehenden
Seminar-Assistenten (Repo `Chatbot_Studienseminar_BBS_Osnabrueck`).

**Ziel:** Ein Pop-up-Chatbot unten rechts auf www.bbs-lingen-tg.de, der Fragen von
Schüler:innen, Eltern, Ausbildungsbetrieben und Interessierten zu Bildungsgängen, Anmeldung,
Terminen, Ansprechpartnern, Schulordnung usw. beantwortet – mit Quellenangaben, 0 € Betriebskosten
und einer kleinen Software, mit der sich das Wissen aktualisieren und pflegen lässt.

---

## 1. Was auf der Website steckt (gemessen am 18.12.2026)

| Quelle | Umfang | Bemerkung |
|---|---|---|
| WordPress-Seiten | 46 | fast alle sind **Übersichtsseiten** (Inhalt per WPBakery-Raster), der eigentliche Text steckt in den Beiträgen |
| WordPress-Beiträge | **373** (≈ 67.000 Wörter) | seit 2017; nach Kategorien sortiert (TZ-Metall, VZ-FOS, VZ-F2T …) |
| PDF-Dokumente | **668** in der Mediathek | Bücherlisten, Flyer, Orgaplan, Schulordnung, Schulprogramm, Praktikumsverträge, Stundentafeln … |
| Termine | Kalender-Plugin (All-in-One Event Calendar) | Export als iCal möglich |
| Extern verlinkt | Mensa-Speiseplan (website-start.de), Online-Anmeldung (anmeldung.schule) | nur verlinken, nicht crawlen (ändert sich täglich bzw. ist ein Formular) |

Technik der Seite: WordPress 6.3, Theme „BeTheme“, WPBakery, REST-API offen (`/wp-json/wp/v2/…`),
Sitemaps vorhanden. Hauptfarbe `#1e73be` (Blau). Stammdaten: Beckstraße 23, 49809 Lingen,
Tel. 0591 710020, Büro Mo–Fr 07:30–13:30, Mo–Do 14:00–15:00.

**Gute Nachricht:** Dieselbe Technik wie beim Studienseminar (WordPress + REST-API + PDFs) –
der vorhandene Crawler lässt sich weitgehend übernehmen.

### Besonderheiten, die anders sind als beim Seminar

1. **Viel Altbestand.** Über die Hälfte der Beiträge ist von 2017–2020 (u. a. Kategorie „Corona“).
   → Jeder Abschnitt bekommt ein Datum; neuere Quellen werden in der Suche bevorzugt, und der Bot
   nennt bei älteren Infos das Datum („Stand: 2019 – bitte im Sekretariat nachfragen“).
   **Entschieden:** Beiträge vor 2022 und die Kategorie *Corona* kommen nicht in die Wissensbasis.
2. **Viele PDF-Versionen desselben Dokuments** (z. B. `260327Orgaplan2026.pdf` und
   `261123Orgaplan2026.pdf`, Bücherlisten mit `-1`, `-2`). → Versionserkennung: pro Dokument nur
   die neueste Fassung in die Wissensbasis.
3. **Struktur nach Bildungsgängen.** Die Kategorien bilden die Schulformen ab
   (TZ = Teilzeit/Berufsschule nach Berufsfeld, VZ = Vollzeitschulformen). → Die Wissensbasis wird
   genau so gegliedert (siehe 3.), damit Fragen wie „Was brauche ich für die FOS Gestaltung?“
   gezielt den richtigen Bildungsgang treffen.
4. **Schul-Abkürzungen** (BES, BFS, BFS dual, BITA/ITA, FOS/FOT/FOG, BG, F2T/Technikerschule, TZ,
   BVJ, SV, RDL …) → eigenes Abkürzungs- und Synonymverzeichnis für die Suche.
5. **Nicht öffentliche Bereiche:** Kategorie `_unsichtbar` (48 Beiträge) und passwortgeschützter
   Lehrkräfte-Stundenplan → **ausgeschlossen** (entschieden).
6. **Gescannte PDFs** (Flyer, alte Formulare) enthalten oft keinen Text → optional Texterkennung (OCR)
   mit Tesseract im wöchentlichen Update.

---

## 2. Was wir vom alten Chatbot übernehmen

Etwa **80 % lassen sich wiederverwenden** – der Seminar-Assistent ist bereits produktionsreif.

| Baustein (alt) | Übernahme | Anpassung |
|---|---|---|
| `public/widget.js` – Pop-up, Shadow DOM, mobil Vollbild, Streaming | ✅ fast 1:1 | Farbe, Logo, Texte, Begrüßung, Vorschlagsfragen |
| `public/core/rag.js` – CISTEM-Stemmer + BM25 + Synonyme | ✅ | Abkürzungen der BBS, **Datums-Gewichtung**, Bildungsgang-Filter |
| `public/core/llm.js` – Kette kostenloser Modelle mit Fallback | ✅ 1:1 | eigene API-Schlüssel |
| `public/core/chat.js` – Prompt, Suchmodus | ✅ | Prompt auf Schule/Zielgruppen umschreiben |
| `worker.js`, `wrangler.toml`, `server.mjs` | ✅ | Name, erlaubte Domain |
| `scripts/crawl.mjs` | 🔧 umbauen | Kategorien→Ordner, PDF-Versionen, Kalender, OCR, Ausschlüsse; Wiki-Teil entfällt |
| `scripts/build-index.mjs`, Tests, Evaluierung | ✅ | neue Testfragen (`tests/fragen.json`) |
| GitHub-Workflows (wöchentliches Update, Deploy, Pages) | ✅ | |
| Android-App / PWA | ⏸ zunächst weglassen | bei Bedarf später |

**Empfehlung:** Den Code nicht forken, sondern in dieses Repo kopieren und dabei die
schulspezifischen Dinge (URL, Farben, Kategorien, Abkürzungen, Prompt) in **eine Konfigurationsdatei**
`config/schule.json` auslagern. Dann ist jeder weitere Schul-Chatbot nur noch eine neue Konfiguration.

---

## 3. Wissensbasis (Ordnersystem)

```
knowledge/
├── 00_stammdaten/        Kontakt, Anfahrt, Öffnungszeiten, Impressum, Geschichte
├── 01_schule/            Leitbild, Schulprogramm, Schulordnung, Teams, Schulvorstand, SV, Partner
├── 02_anmeldung/         Anmeldung, Fristen, Aufnahmevoraussetzungen, Beratung
├── 03_teilzeit_berufsschule/
│   ├── bautechnik/  chemietechnik/  elektrotechnik/  fahrzeugtechnik/
│   ├── farbtechnik_raumgestaltung/  holztechnik/  it_berufe/  koerperpflege/  metalltechnik/
├── 04_vollzeit/
│   ├── bes/  bfs/  bfs_dual/  bita/  fos/  bg/  technikerschule/
├── 05_weiterbildung/     Cisco Academy, PearsonVUE, Steinbeis, Learning Institute
├── 06_schulleben/        Projekte & AGs, Schülerfirmen, Internationales, Fahrten
├── 07_service/           Bücherlisten, Stundentafeln, Formulare, Praktikum, E-Learning/IServ
├── 08_termine/           aus dem Kalender (iCal), nur kommende + aktuelles Schuljahr
├── 09_eigene_ergaenzungen/  von Hand gepflegte FAQ – wird nie überschrieben, hat Vorrang
├── 10_social_media/      Instagram-Beiträge (Texte), YouTube-Videos (Titel/Beschreibung)
```

Jede Datei ist Markdown mit Kopfdaten (Titel, Quelle-URL, Datum, Bildungsgang, Typ), z. B.:

```markdown
---
titel: FOG – Fachoberschule Gestaltung
quelle: https://www.bbs-lingen-tg.de/…
datum: 2026-03-02
bildungsgang: fos
typ: beitrag
---
```

---

## 4. Architektur (wie beim Seminar, bewährt)

```mermaid
flowchart LR
  subgraph Update["wöchentlich + auf Knopfdruck (GitHub Action)"]
    WP[WordPress-API: Seiten, Beiträge] --> C[crawl.mjs]
    PDF[668 PDFs → neueste Versionen, OCR] --> C
    CAL[Kalender iCal] --> C
    C --> K[(knowledge/*.md)]
    E[09_eigene_ergaenzungen] --> K
    K --> I[build-index.mjs] --> J[(index.json)]
  end
  subgraph Betrieb["Cloudflare Worker (kostenlos)"]
    U[Pop-up auf bbs-lingen-tg.de] --> A[/api/chat/]
    A --> S[BM25-Suche + Datum + Bildungsgang] --> J
    S --> L{Modell-Kette: Mistral EU → Groq → OpenRouter → … → Suchmodus}
    L --> U
  end
  ADM[Wissens-Manager] -->|„Jetzt aktualisieren“, FAQ, Ausschlüsse| Update
```

Kosten: 0 € (Cloudflare Free, GitHub Actions, Free-Tier-Modelle). Datenmenge: ca. 3.000–5.000
Textabschnitte → Index ≈ 3–6 MB, passt problemlos in den Worker.

---

## 5. Die „kleine Software“ zum Aktualisieren: der Wissens-Manager

**Empfehlung: Web-Oberfläche unter `https://<worker>/admin`**, passwortgeschützt, läuft im selben
Cloudflare Worker. Vorteil: nichts installieren, läuft auf jedem Schul-PC, Tablet und Handy, keine
Updates auf Rechnern nötig. Im Hintergrund nutzt sie die GitHub-API (ein Token mit Rechten nur auf
dieses Repo, als Worker-Secret).

Funktionen (Version 1):

1. **„Jetzt aktualisieren“** – startet den Crawl sofort (statt bis Montag zu warten) und zeigt den
   Fortschritt: gelesene Seiten/PDFs, neu/geändert/entfernt, Testergebnis.
2. **Übersicht der Quellen** – welche Seiten und PDFs drin sind, mit Datum; einzelne
   **ausschließen** oder **wieder aufnehmen** (z. B. veraltete Flyer).
3. **Eigene FAQ pflegen** – Fragen/Antworten anlegen, ändern, löschen (z. B. „Wann ist
   Anmeldeschluss?“). Wird als Datei in `09_eigene_ergaenzungen/` gespeichert und sofort eingespielt.
4. **Testfrage stellen** – Antwort + gefundene Quellen sehen, bevor man etwas veröffentlicht.
5. **Rückmeldungen** – „Daumen runter“-Antworten aus dem Chat (ohne Personendaten) als Liste, um
   Lücken gezielt mit FAQ zu füllen.
6. **Zusätzliche Dokumente hochladen** – PDF/Word, die nicht auf der Website stehen
   (z. B. interne Infoblätter, die öffentlich sein dürfen).

Alternative, falls ausdrücklich eine **installierbare Software** gewünscht ist: dieselbe Oberfläche
als Windows-Programm (.exe, z. B. mit Tauri) verpacken – doppelte Arbeit, daher erst in Phase 5.

---

## 6. Einbindung in die Website

Eine Zeile in den Footer der WordPress-Seite (Plugin „WPCode“ oder Theme-Einstellungen von BeTheme
→ „Custom JS“):

```html
<script src="https://chat-bbs-lingen-tg.<konto>.workers.dev/widget.js"
        data-api="https://chat-bbs-lingen-tg.<konto>.workers.dev/api/chat"
        data-color="#1e73be" data-title="BBS Lingen T&G – Assistent" defer></script>
```

Dafür brauchen wir **Admin-Zugang zur Schul-Website** (oder die Person, die die Seite betreut).
Später optional eigene Domain, z. B. `chat.bbs-lingen-tg.de`.

---

## 7. Datenschutz & Recht

- Nur öffentliche Inhalte; `_unsichtbar`, passwortgeschützte Seiten und Personaldaten jenseits der
  öffentlichen Ansprechpartner bleiben draußen.
- Server speichert keine Chats; EU-Anbieter Mistral steht vorne in der Kette.
- Hinweis im Chat: KI-generiert, Quellen prüfen, keine persönlichen Daten eingeben.
- **Vor dem Livegang:** Abstimmung mit Schulleitung und Datenschutzbeauftragter/m, Ergänzung der
  Datenschutzerklärung (Textbaustein liefern wir mit). Ggf. Info an den Schulträger (Landkreis Emsland).
- Die Website lädt bereits Google Analytics (UA) – betrifft den Bot nicht, aber ggf. erwähnenswert.

---

## 8. Vorgehen in Phasen

| Phase | Inhalt | Ergebnis |
|---|---|---|
| **1 Grundgerüst** | Code aus dem Seminar-Repo übernehmen, `config/schule.json`, Branding | lokal lauffähiger Bot mit Demo-Seite |
| **2 Crawler & Wissensbasis** | Crawler umbauen (Kategorien, PDF-Versionen, Kalender, Instagram, OCR, Ausschlüsse), Abkürzungen, Datums-Gewichtung | vollständige `knowledge/` + Index |
| **2b Extras** | Bildungsgang-Finder, Mehrsprachigkeit, seitenbezogene Vorschläge | |
| **3 Qualität** | 40–60 Testfragen (Anmeldung, FOS, Techniker, Bücherlisten, Termine, Kontakt …), Faktencheck, Prompt-Feinschliff | Testbericht |
| **4 Betrieb** | Cloudflare Worker + Schlüssel, wöchentliches Update, Vorschau auf GitHub Pages | Demo-Link für die Schulleitung |
| **5 Wissens-Manager** | Admin-Oberfläche (Funktionen 1–6), optional Windows-Programm | Pflege ohne Programmierkenntnisse |
| **6 Livegang** | Datenschutz-Abstimmung, Einbau durch Website-Betreuung nach `docs/EINBAU-ANLEITUNG.md`, Anleitung `SCHRITT-FUER-SCHRITT.md` | Bot auf bbs-lingen-tg.de |

Phasen 1–4 sind in dieser Cloud-Umgebung direkt umsetzbar (Internetzugriff auf die Website
funktioniert). Für 4 und 6 brauchen wir deine Zugänge (Cloudflare, API-Schlüssel, WordPress).

---

## 9. Entscheidungen (18.12.2026)

| Frage | Entscheidung |
|---|---|
| Darstellung | **Schwebendes Icon unten rechts**, öffnet/schließt ein kleines Chatfenster, das über der Seite liegt – kein neuer Tab, keine neue Seite. Mobil: Fenster füllt den Bildschirm. Entwurf: [`docs/entwurf/entwurf.png`](docs/entwurf/entwurf.png) |
| Zielgruppe | **alle** (Schüler:innen, Eltern, Betriebe, Interessierte, Lehrkräfte) – nur öffentliche Inhalte |
| `_unsichtbar` | bleibt draußen |
| Beiträge vor 2022 | kommen nicht in die Wissensbasis |
| Name + Icon | noch offen – Vorschläge „Lina“, „Tegi“, „BBS-Lotse“ (siehe Entwurf); Name, Farben, Icon stehen in `config/schule.json` und sind jederzeit änderbar |
| Wissens-Manager | Web-Oberfläche (Empfehlung) |
| WordPress-Zugang | **keiner** → wir liefern eine fertige **Einbau-Anleitung für die Website-Betreuung** ([`docs/EINBAU-ANLEITUNG.md`](docs/EINBAU-ANLEITUNG.md)), die du weiterleitest |

---

## 10. Social Media

Gefunden auf der Website: **Instagram `@bbs_lingen_tg`** (aktiv, auf der Startseite eingebunden),
**TikTok `@bbs.lingen.tg`**, einzelne **YouTube**-Videos in Beiträgen. Facebook, LinkedIn o. Ä.: nicht verlinkt.

**Instagram – so lösen wir es:** Auf der Startseite der Schule läuft das Plugin *Smash Balloon
Instagram Feed*. Es schreibt die **4 neuesten Beiträge mit vollem Text** direkt in den Seitenquelltext.
Der Crawler liest sie dort aus (ohne Instagram selbst abzufragen – kein Login, kein Verstoß gegen
Instagrams Nutzungsbedingungen) und **sammelt sie dauerhaft** in `10_social_media/instagram/`.
Damit kein Beitrag verloren geht, prüft eine kleine Action diesen Teil **täglich**
(der Rest bleibt wöchentlich). Ältere Beiträge vor dem Start fehlen dabei.

**Optional, für die komplette Historie:** offizielle *Instagram Graph API* – braucht einen
Zugangsschlüssel vom Instagram-Konto der Schule (Business-/Creator-Konto + Meta-App). Lohnt sich,
falls die Schule mitmacht; die Anleitung dafür liefern wir mit.

- **TikTok:** kein sinnvoller Zugang ohne Login/Scraping → nur verlinken („Mehr auf TikTok …“).
- **YouTube:** Titel und Beschreibung der verlinkten Videos über die offene oEmbed-Schnittstelle.
- **Bild-Inhalte** (Text auf Instagram-Grafiken, Flyer-Bilder): optional OCR – nur wenn nötig.

Social-Media-Texte werden in der Suche **niedriger gewichtet** als offizielle Seiten/PDFs und
verfallen nach 12 Monaten (Veranstaltungs-Posts veralten schnell).

---

## 11. KI-Modelle: Kette (aktualisiert nach Tiefenrecherche 18.12.2026)

Ausführlich mit Quellen: [`docs/KI-ANBIETER-RECHERCHE.md`](docs/KI-ANBIETER-RECHERCHE.md).

**Was sich seit dem Seminar-Bot (11/2026) geändert hat:**
- **Mistral:** im Gratis-Modus keine API mehr (HTTP 402) – nur mit Guthaben/Abo.
- **Groq:** stark gekürzt (ca. 10/Min, 100/Tag je Modell) – nur noch Reserve.
- **GitHub Models** (seit 30.07.2026) und **Cerebras** (nur noch Test) fallen weg.
- **Gemini Free:** bestätigt nicht für Nutzer:innen in der EU zulässig.
- Weiter gratis: **Cloudflare Workers AI** (10.000 Neurons/Tag ≈ 150 Fragen mit Gemma 4, gut mehrsprachig) und **OpenRouter**.
- Neu: **Hetzner Inference** (Deutschland, kein Training, ab ~7 €/Monat).

**Im Code umgesetzt** (`public/core/llm.js`, Reihenfolge; ohne Schlüssel wird ein Anbieter übersprungen):
`ovh-eu` (OVHcloud mit Schlüssel, EU, ~6 €/Monat) → `workers-ai` (Gemma 4, gratis) → `groq` → `openrouter` →
`groq-lite` → `sambanova` → `ovh` (anonym) → `pollinations` → Suchmodus.
Der Bot läuft also **auch mit 0 Konten** – getestet am 18.12.2026 lokal über OVHcloud anonym.

**Empfehlung:** Für den Echtbetrieb ~5–8 €/Monat für einen EU-Anbieter (OVHcloud oder Hetzner) – das ist
die einzige Variante, die dauerhaft stabil **und** datenschutzfreundlich ist. Gratis-Variante möglich, aber ohne Garantie.
Konten mit **neuer Funktions-E-Mail** (Limits gelten pro Konto).

---

## 12. Verbesserungsvorschläge (über den Seminar-Bot hinaus)

1. **Bildungsgang-Finder** ⭐ – geführter Dialog per Klick-Antworten: „Welchen Abschluss hast du?“ →
   „Was interessiert dich: Technik, Gestaltung, IT …?“ → „Ausbildung vorhanden?“ → passende Schulformen
   mit Link. Für eine BBS mit 15+ Schulformen der größte Nutzen.
2. **Seitenbezogene Vorschläge** – auf der FOS-Seite schlägt der Bot FOS-Fragen vor, auf der
   Technikerschule Techniker-Fragen (das Widget kennt die aktuelle URL).
3. **Mehrsprachig** ⭐ – antwortet automatisch in der Sprache der Frage (Arabisch, Ukrainisch,
   Türkisch, Englisch, Russisch …). Passt zu BES-S „Sprache und Integration“ und zu Eltern ohne
   Deutschkenntnisse. Dazu ein Schalter **„Leichte Sprache“**.
4. **Termine-Antworten** – „Was ist diese Woche?“, „Wann sind Zeugnisse?“ aus dem Schulkalender.
5. **Weiterleiten an Menschen** – bei Unsicherheit: passende Ansprechperson + vorbereitete E-Mail
   (mailto, nichts wird gespeichert) bzw. Telefon/Bürozeiten.
6. **Anonyme Themen-Statistik** – welche Themen häufig gefragt werden und wo der Bot nichts fand
   (ohne Chattexte, ohne IP). Zeigt der Schule, welche Infos auf der Website fehlen.
7. **Sofort testbar ohne Website-Einbau** – Demo-Link + **QR-Code** für Plakate/Infotag, eigene
   Vollbild-Chatseite. So kann der Bot vorgeführt werden, bevor er auf der Website ist.
8. **Barrierefreiheit** – Tastatur, Screenreader, Kontraste nach WCAG 2.1 AA.
9. **Eigene Subdomain** später (z. B. `chat.bbs-lingen-tg.de`) – wirkt offizieller.

---

## 13. Was du von mir bekommst, um es weiterzugeben

- **`docs/EINBAU-ANLEITUNG.md`** – kurze Anleitung für die Website-Betreuung (2 Varianten:
  Plugin „WPCode“ oder Theme-Feld bei BeTheme), mit dem fertigen Code-Schnipsel und Testschritten.
- Demo-Link + QR-Code zum Vorführen.
- Textbaustein für die Datenschutzerklärung.

---

## 14. Stand der Umsetzung (18.12.2026)

| Phase | Stand |
|---|---|
| 1 Grundgerüst | ✅ Code übernommen, `config/schule.json`, Widget „Tegel“ in Schulfarben mit schwebendem Icon |
| 2 Crawler & Wissensbasis | ✅ 173 Beiträge, 182 PDFs (neueste Fassung), 14 Seiten, Instagram-Feed → 373 Dokumente / 1.641 Abschnitte |
| 2b Extras | ✅ Mehrsprachigkeit (Übersetzung für die Suche), Du-Form, Bildungsgang-Rückfrage im Prompt · ⏳ Bildungsgang-Finder (Klick-Dialog), seitenbezogene Vorschläge |
| 3 Qualität | ⏳ 18/18 Suchtests ✓; Antworttests mit echten Schlüsseln stehen aus (z. B. abgelaufene Fristen deutlicher markieren) |
| 4 Betrieb | ⏳ braucht Cloudflare-Konto + Schlüssel |
| 5 Wissens-Manager | ⏳ |
| 6 Livegang | ⏳ Anleitung für die Website-Betreuung liegt bereit |

**Hinweis zu „vor 2022 raus“:** Neuigkeiten vor 2022 sind draußen (134 Beiträge). Die *Beschreibungen der
Bildungsgänge* (z. B. „Metalltechnik“, „Berufliches Gymnasium“) sind oft 2018 angelegt, aber bis heute die
gültigen Inhalte der Bildungsangebot-Seiten – die bleiben drin (sonst fehlten fast alle Berufe). Ebenso ältere
PDFs, die dort noch verlinkt sind.

---

## 15. Offene Punkte (Stand 18.12.2026, nach Geräte-Vorschau)

**Entschieden:** Name **Tegel** (T·g·l hervorgehoben), Icon **KI-Funke** im Blau-Grün-Verlauf des BBS-Logos.
Geräte-Vorschau: `docs/geraete/` (Smartphone = Vollbild, Tablet 29 %, Laptop 24 %, PC 12 % der Bildschirmfläche).

1. **Antwortqualität:** FOG-Frage („Was brauche ich für die FOS Gestaltung?“) wurde ausweichend beantwortet
   („keine spezifischen Voraussetzungen in den Quellen“) → Aufnahmevoraussetzungen der FOS prüfen (PDF „Anmeldungen2026“,
   FOG-Beitrag), ggf. eigene Ergänzung in `09_eigene_ergaenzungen` anlegen; abgelaufene Fristen deutlich markieren.
2. **Laptop:** Fenster (640 px hoch) überdeckt rechts das Menü (Schulleben/Service) → Höhe auf ca. 80 % begrenzen, ggf. 360 px breit.
3. **Smartphone:** schwebendes Icon liegt über den blauen Buttons am rechten Rand → etwas kleiner (56 px) oder weiter nach rechts unten.
4. **Bildungsgang-Finder** (Klick-Dialog) und **seitenbezogene Vorschläge** bauen.
5. **Live-Schaltung:** Funktions-E-Mail anlegen, Cloudflare-Konto, mind. ein KI-Schlüssel; Entscheidung gratis vs. ~5–8 €/Monat (EU).
6. **Wissens-Manager** (Web-Oberfläche) bauen.
7. **Livegang:** Datenschutz mit Schulleitung abstimmen, Textbaustein Datenschutzerklärung, Einbau-Anleitung an die Website-Betreuung schicken.
