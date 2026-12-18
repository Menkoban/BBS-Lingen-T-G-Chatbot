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
   Kategorien wie *Corona* werden ausgeschlossen oder stark abgewertet.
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
   Lehrkräfte-Stundenplan → standardmäßig **ausgeschlossen**, bis die Schule etwas anderes sagt.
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
└── 99_archiv/            alte Beiträge (vor 2022) – abgewertet, nur als Fallback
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
| **2 Crawler & Wissensbasis** | Crawler umbauen (Kategorien, PDF-Versionen, Kalender, OCR, Ausschlüsse), Abkürzungen, Datums-Gewichtung | vollständige `knowledge/` + Index |
| **3 Qualität** | 40–60 Testfragen (Anmeldung, FOS, Techniker, Bücherlisten, Termine, Kontakt …), Faktencheck, Prompt-Feinschliff | Testbericht |
| **4 Betrieb** | Cloudflare Worker + Schlüssel, wöchentliches Update, Vorschau auf GitHub Pages | Demo-Link für die Schulleitung |
| **5 Wissens-Manager** | Admin-Oberfläche (Funktionen 1–6), optional Windows-Programm | Pflege ohne Programmierkenntnisse |
| **6 Livegang** | Datenschutz-Abstimmung, Einbau in WordPress, Anleitung `SCHRITT-FUER-SCHRITT.md` | Bot auf bbs-lingen-tg.de |

Phasen 1–4 sind in dieser Cloud-Umgebung direkt umsetzbar (Internetzugriff auf die Website
funktioniert). Für 4 und 6 brauchen wir deine Zugänge (Cloudflare, API-Schlüssel, WordPress).

---

## 9. Offene Fragen an dich

1. **Zielgruppe:** Vor allem Schüler:innen/Eltern/Betriebe – oder auch Lehrkräfte (dann evtl. interne Infos)?
2. **`_unsichtbar`-Beiträge (48):** draußen lassen? (Empfehlung: ja)
3. **Altbestand:** Beiträge vor 2022 abgewertet behalten (Empfehlung) oder ganz weglassen?
4. **Wissens-Manager:** Web-Oberfläche (Empfehlung) oder installierbares Windows-Programm?
5. **Zugänge:** Gibt es Zugriff auf das WordPress-Backend der Schule bzw. eine Ansprechperson?
6. **Name/Persona** des Bots (z. B. „BBS-Lotse“) und Kontakt-E-Mail für Rückmeldungen?
