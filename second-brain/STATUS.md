# Status – Tegel

**Stand:** 20.12.2026 spät nachts · **Phase:** ✅ Online · Wort- + Bedeutungs-Suche, Belegprüfung, Voll-Audit 60 % → 91 % · offen: Belegprüfung live nachtesten (Kontingent war aufgebraucht), Inhaltsmängel der Website melden, Abstimmung Schule

## Fertig
- Crawler + Wissensbasis (373 Dokumente: Beiträge, Seiten, PDFs, Instagram), wöchentliches + tägliches Update eingerichtet
- Suche mit Schul-Abkürzungen, Mehrsprachigkeit, Du-Form
- Widget „Tegel“ (T·g·l hervorgehoben, KI-Funke im Blau-Grün der BBS), Größen nach Branchenstandard (380 × 620, mobil Vollbild)
- Vorschau auf Smartphone/Tablet/Laptop/PC (`docs/geraete/`), Einbau-Anleitung (`docs/EINBAU-ANLEITUNG.md`)

## Online (seit 20.12.2026)
- **Server:** https://tegel.bbs-lingen-tg.workers.dev (Cloudflare-Konto menke@bbs-lingen-tg.eu) – KI-Kette: **Groq** (Qwen 3.8, ~1 s) → OpenRouter-Gratis → Workers AI (Llama 3.3, letzte Reserve) → Suchmodus; alle Schlüssel aktiv (20.12.)
- **Demo zum Herzeigen:** https://tegel.bbs-lingen-tg.workers.dev/vorschau.html bzw. https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html
- **Antworttest 62/62** (`tests/TESTBERICHT.md`): Fakten, Zahlen, Dialoge, 5 Sprachen, Zuständigkeit ✓
- Wissensbasis 403 Dokumente inkl. Texterkennung (Plakate, Scan-PDFs), Anmeldeportal, Wegweiser „Welche Schulform passt?“
- Kategorie `_unsichtbar`: Bildungsangebots- und Service-Seiten aufgenommen (Schalter `versteckte_kategorie.aufnehmen: "zugeordnet"`); 27 sonstige versteckte Meldungen bleiben draußen
- Diagnose aus, erlaubte Domains: Schulseite + eigene Demo-Seiten; Geräte-Ausweichweg aus (Datenschutz)
- **Eigene Dokumente:** Ordner `DOKUMENTE-HIER-HOCHLADEN/` (Drag & Drop auf GitHub) → automatisch in die Wissensbasis (live getestet: ~2 Min. bis zur Antwort)
- Anleitungen: `docs/BEDIENUNGSANLEITUNG.md` (Andre), **https://tegel.bbs-lingen-tg.workers.dev/einbau.html** (mit Kopier-Knöpfen), `docs/EINBAU-ANLEITUNG.md` + **PDF** + `docs/Tegel-Einbau-Code.txt` (Koordinator), `docs/DATENSCHUTZ-BAUSTEIN.md`, `docs/KONTINGENT.md`

## Nächster Schritt
1. **Schritt 7:** Schulleitung + Datenschutz → Einbau-Link an den Koordinator.
2. Später (🤖): Bildungsgang-Finder als Klick-Dialog, Vorschläge je Seite, Wissens-Manager `/admin`.

## Kapazität (Stand 20.12.2026, Details: `docs/KONTINGENT.md`)
- **Gemessen:** Groq 200.000 Tokens/Tag je Modell ≈ 40 Antworten je Modell (2 Modelle; gpt-oss-20b seit 20.12. entfernt), 8.000 Tokens/Min.; OpenRouter Gratis-Konto (0 $ eingezahlt) → 50/Tag; Workers AI ~70–100. **Zusammen ca. 200 KI-Antworten/Tag** (Bedeutungs-Suche teilt sich das Workers-AI-Kontingent: ist es leer, nur noch Wort-Suche) + Antwortspeicher; danach Suchmodus. **Live:** https://tegel.bbs-lingen-tg.workers.dev/api/kontingent
  Erweiterung: einmalig 10 $ OpenRouter (→ 1.000/Tag) oder OVHcloud-Schlüssel (EU, ca. 5–8 €/Monat).
- **Erwarteter Bedarf** (1.600–1.800 Schüler:innen + Interessierte): normal ca. **20–150 Fragen/Tag**,
  Startwoche / Anmeldephase (Jan–Feb) ca. **300–500/Tag**. Echte Besucherzahlen: Google Analytics der Schule (Zugang nur Schule).
- Nach dem Start: anonymen Tageszähler einbauen (nur Anzahl, keine Inhalte) und nach 2 Wochen neu bewerten.
