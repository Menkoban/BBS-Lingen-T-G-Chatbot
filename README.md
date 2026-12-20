# Tegel – KI-Chat-Assistent der BBS Lingen – Technik und Gestaltung

Ein Chatbot als **schwebendes Pop-up unten rechts** auf www.bbs-lingen-tg.de. Ein Klick auf das Icon öffnet ein
kleines Chatfenster über der Seite, ein zweiter Klick schließt es. Tegel beantwortet Fragen zu Ausbildungsberufen,
Schulformen, Anmeldung, Bücherlisten, Ansprechpersonen und zum Schulleben. Die Antworten enthalten Quellen von der
Schul-Website und kommen **in der Sprache der Frage**.

![Chatfenster](docs/screenshots/02-chat-offen.png)

> **Online:** https://tegel.bbs-lingen-tg.workers.dev · **Vorschau auf der Schulseite:** https://tegel.bbs-lingen-tg.workers.dev/vorschau.html
>
> **Für Andre:** [Bedienungsanleitung](docs/BEDIENUNGSANLEITUNG.md) · [Kontingent](docs/KONTINGENT.md) · Stand & Plan: [second-brain/](second-brain/STATUS.md)
> · Einbau für die Website-Betreuung:
> [docs/EINBAU-ANLEITUNG.md](docs/EINBAU-ANLEITUNG.md) · Namensideen: [docs/NAMENSVORSCHLAEGE.md](docs/NAMENSVORSCHLAEGE.md)
> · KI-Anbieter: [docs/KI-ANBIETER-RECHERCHE.md](docs/KI-ANBIETER-RECHERCHE.md)

## Bausteine

| Baustein | Umsetzung |
|---|---|
| **Konfiguration** | `config/schule.json`: Name, Farben, Adresse, Kategorien → Ordner, Ausschlüsse. Für eine andere Schule genügt fast eine neue Datei |
| **Wissensbasis** | `scripts/crawl.mjs` liest die Beiträge (nach Bildungsgang sortiert), Seiten, PDFs (je Dokument nur die neueste Fassung) und den Instagram-Feed der Startseite und legt alles als Markdown in `knowledge/` ab |
| **Suche** | Zwei Suchen kombiniert: deutsche Stammformen-Suche (BM25) mit Schul-Abkürzungen und Alltagswörtern **plus Bedeutungs-Suche** (Embeddings `bge-m3`, `scripts/build-vectors.mjs` → `public/data/vectors.bin`; die Frage bettet Cloudflare Workers AI ein). Veraltete/doppelte Dokumente stehen in `config/schule.json` → `index_ausschliessen` |
| **Qualitätskontrolle** | `npm test`: Kernfragen, Mustertest (432 Fragen), Plaudereien, **Voll-Audit** (`tests/audit/`: ca. 780 Alltagsfragen zu allen Seiten, je mit wörtlichem Beleg). Inhaltsmängel der Website: `tests/audit/INHALTSMAENGEL.md` |
| **Mehrsprachig** | Fremdsprachige Fragen werden für die Suche ins Deutsche übersetzt; die Antwort kommt in der Sprache der Frage |
| **KI** | Ausweich-Kette: OVHcloud (EU) → Cloudflare Workers AI → Groq → OpenRouter → … → Suchmodus ohne KI |
| **Widget** | `public/widget.js`: eine Datei, Shadow DOM (keine Konflikte mit WordPress), barrierearm, mobil Vollbild |
| **Aktualität** | GitHub Action: montags alles neu einlesen, täglich den Instagram-Feed |

## Lokal starten

```bash
npm install
npm run dev
```

Dann <http://localhost:8787> öffnen. Ohne Schlüssel antwortet der Bot über OVHcloud anonym (2 Fragen pro Minute)
bzw. im Suchmodus. Schlüssel kommen in eine `.env` (Vorlage: `.env.example`).

| Befehl | Zweck |
|---|---|
| `npm run crawl` | Website neu einlesen (dauert ca. 1–2 Min., PDFs werden zwischengespeichert) |
| `npm run crawl:instagram` | nur den Instagram-Feed einsammeln |
| `npm run dokumente` | eigene Dokumente aus `DOKUMENTE-HIER-HOCHLADEN/` übernehmen |
| `npm run index` | eigene Dokumente übernehmen + Suchindex bauen |
| `EVAL_API=https://tegel.bbs-lingen-tg.workers.dev/api/chat EVAL_DELAY_MS=20000 npm run eval` | Antworttest (45 Fragen) gegen den Live-Server |
| `npm test` | Suchtest mit typischen Fragen |
| `npm run check` | eigene Ergänzungen gegen die Quellen prüfen |

## Wissensbasis pflegen

- **Eigene Dokumente:** Dateien (PDF, Word, PowerPoint, Text) in den Ordner [`DOKUMENTE-HIER-HOCHLADEN/`](DOKUMENTE-HIER-HOCHLADEN/)
  hochladen (auf GitHub: *Add file → Upload files*) – nach 3–5 Minuten kennt Tegel den Inhalt.

- **Eigene FAQ:** Datei in `knowledge/09_eigene_ergaenzungen/` anlegen (Vorlage `VORLAGE.md`). Sie wird nie
  überschrieben und bevorzugt gefunden.
- **Ausschlüsse:** in `config/schule.json` (`kategorien_ausschliessen`, `seiten_ausschliessen`, `pdf_ausschliessen`).
- **Später:** Wissens-Manager als Web-Oberfläche (siehe PLAN.md, Phase 5).

## Veröffentlichen

Wie beim Seminar-Bot: Cloudflare Worker (`wrangler.toml`, Workflow `deploy-worker.yml`, Schlüssel als
GitHub-Secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `OVH_AI_TOKEN`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`).

## Datenschutz

Nur öffentliche Inhalte. Ausgeschlossen sind unsichtbare Beiträge, passwortgeschützte Seiten und Corona-Unterlagen.
Der Server speichert keine Chats. Vor dem Livegang mit der Schulleitung und der/dem Datenschutzbeauftragten abstimmen.
