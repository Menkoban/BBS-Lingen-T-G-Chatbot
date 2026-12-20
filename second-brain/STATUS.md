# Status – Tegel

**Stand:** 20.12.2026 abends · **Phase:** ✅ Online, optimiert und getestet (58/58) · offen: Freigabe „_unsichtbar“-Inhalte, Abstimmung Schule

## Fertig
- Crawler + Wissensbasis (373 Dokumente: Beiträge, Seiten, PDFs, Instagram), wöchentliches + tägliches Update eingerichtet
- Suche mit Schul-Abkürzungen, Mehrsprachigkeit, Du-Form
- Widget „Tegel“ (T·g·l hervorgehoben, KI-Funke im Blau-Grün der BBS), Größen nach Branchenstandard (380 × 620, mobil Vollbild)
- Vorschau auf Smartphone/Tablet/Laptop/PC (`docs/geraete/`), Einbau-Anleitung (`docs/EINBAU-ANLEITUNG.md`)

## Online (seit 20.12.2026)
- **Server:** https://tegel.bbs-lingen-tg.workers.dev (Cloudflare-Konto menke@bbs-lingen-tg.eu) – KI-Kette: **Groq** (Qwen 3.8, ~1 s) → Workers AI (Llama 3.3) → OpenRouter-Gratis → Suchmodus; alle Schlüssel aktiv (20.12.)
- **Demo zum Herzeigen:** https://tegel.bbs-lingen-tg.workers.dev/vorschau.html bzw. https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html
- **Antworttest 58/58** (`tests/TESTBERICHT.md`): Fakten, Zahlen, Dialoge, 5 Sprachen, Zuständigkeit ✓
- Wissensbasis 384 Dokumente inkl. Texterkennung (Plakate, Scan-PDFs), Anmeldeportal, Wegweiser „Welche Schulform passt?“
- **Wartet auf Andre:** Kategorie `_unsichtbar` (BFS-Seiten, IT-Berufe, Berufsschultage …) aufnehmen? Schalter in `config/schule.json`
- Diagnose aus, erlaubte Domains: Schulseite + eigene Demo-Seiten; Geräte-Ausweichweg aus (Datenschutz)
- **Eigene Dokumente:** Ordner `DOKUMENTE-HIER-HOCHLADEN/` (Drag & Drop auf GitHub) → automatisch in die Wissensbasis (live getestet: ~2 Min. bis zur Antwort)
- Anleitungen: `docs/BEDIENUNGSANLEITUNG.md` (Andre), **https://tegel.bbs-lingen-tg.workers.dev/einbau.html** (mit Kopier-Knöpfen), `docs/EINBAU-ANLEITUNG.md` + **PDF** + `docs/Tegel-Einbau-Code.txt` (Koordinator), `docs/DATENSCHUTZ-BAUSTEIN.md`, `docs/KONTINGENT.md`

## Nächster Schritt
1. **Andre:** Freigabe der `_unsichtbar`-Inhalte (siehe ENTSCHEIDUNGEN) → Claude schaltet ein, crawlt neu, testet.
2. **Schritt 7:** Schulleitung + Datenschutz → Einbau-Link an den Koordinator.
3. Später (🤖): Bildungsgang-Finder als Klick-Dialog, Vorschläge je Seite, Wissens-Manager `/admin`.

## Kapazität (Stand 20.12.2026, Details: `docs/KONTINGENT.md`)
- **Gemessen:** Groq 100 Anfragen/Tag je Modell (3 Modelle), 8.000 Tokens/Min.; OpenRouter Gratis-Konto (0 $ eingezahlt) → 50/Tag; Workers AI ~70–100. **Zusammen ca. 300–400 KI-Antworten/Tag** + Antwortspeicher; danach Suchmodus. **Live:** https://tegel.bbs-lingen-tg.workers.dev/api/kontingent
  Erweiterung: einmalig 10 $ OpenRouter (→ 1.000/Tag) oder OVHcloud-Schlüssel (EU, ca. 5–8 €/Monat).
- **Erwarteter Bedarf** (1.600–1.800 Schüler:innen + Interessierte): normal ca. **20–150 Fragen/Tag**,
  Startwoche / Anmeldephase (Jan–Feb) ca. **300–500/Tag**. Echte Besucherzahlen: Google Analytics der Schule (Zugang nur Schule).
- Nach dem Start: anonymen Tageszähler einbauen (nur Anzahl, keine Inhalte) und nach 2 Wochen neu bewerten.
