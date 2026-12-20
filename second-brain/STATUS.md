# Status – Tegel

**Stand:** 20.12.2026 · **Phase:** ✅ Demo online (eigener Cloudflare-Server + GitHub Pages)

## Fertig
- Crawler + Wissensbasis (373 Dokumente: Beiträge, Seiten, PDFs, Instagram), wöchentliches + tägliches Update eingerichtet
- Suche mit Schul-Abkürzungen, Mehrsprachigkeit, Du-Form
- Widget „Tegel“ (T·g·l hervorgehoben, KI-Funke im Blau-Grün der BBS), Größen nach Branchenstandard (380 × 620, mobil Vollbild)
- Vorschau auf Smartphone/Tablet/Laptop/PC (`docs/geraete/`), Einbau-Anleitung (`docs/EINBAU-ANLEITUNG.md`)

## Online (seit 20.12.2026)
- **Server:** https://tegel.bbs-lingen-tg.workers.dev (Cloudflare-Konto menke@bbs-lingen-tg.eu) – KI-Kette: **Groq** (Qwen 3.8, ~1 s) → Workers AI (Llama 3.3) → OpenRouter-Gratis → Suchmodus; alle Schlüssel aktiv (20.12.)
- **Demo zum Herzeigen:** https://tegel.bbs-lingen-tg.workers.dev/vorschau.html bzw. https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html
- getestet: Deutsch, Englisch, Ukrainisch ✓ · `DEBUG = "1"` in wrangler.toml noch an (vor Livegang entfernen)

## Nächster Schritt
**Schritt 3 – Antwortqualität:** 40–60 Testfragen, dann Bildungsgang-Finder.

## Kapazität (Schätzung 18.12.2026)
- **Gratis-Kette schafft ca. 330–430 KI-Antworten/Tag** (Workers AI ~150–250, Groq ~90, OpenRouter 50, SambaNova 40);
  mit einmalig 10 $ bei OpenRouter ca. **1.300/Tag** (neues Konto: zunächst 50/Tag bei OpenRouter). Häufige Fragen kommen aus dem Antwortspeicher (zählen nicht).
  Darüber hinaus: Suchmodus (Fundstellen ohne KI) – der Chat fällt nie ganz aus.
- **Erwarteter Bedarf** (1.600–1.800 Schüler:innen + Interessierte): normal ca. **20–150 Fragen/Tag**,
  Startwoche / Anmeldephase (Jan–Feb) ca. **300–500/Tag**. Echte Besucherzahlen: Google Analytics der Schule (Zugang nur Schule).
- Nach dem Start: anonymen Tageszähler einbauen (nur Anzahl, keine Inhalte) und nach 2 Wochen neu bewerten.
