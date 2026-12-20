# Status – Tegel

**Stand:** 20.12.2026 · **Phase:** Demo-Version wird online gestellt (GitHub Pages), danach Cloudflare

## Fertig
- Crawler + Wissensbasis (373 Dokumente: Beiträge, Seiten, PDFs, Instagram), wöchentliches + tägliches Update eingerichtet
- Suche mit Schul-Abkürzungen, Mehrsprachigkeit, Du-Form
- Widget „Tegel“ (T·g·l hervorgehoben, KI-Funke im Blau-Grün der BBS), Größen nach Branchenstandard (380 × 620, mobil Vollbild)
- Vorschau auf Smartphone/Tablet/Laptop/PC (`docs/geraete/`), Einbau-Anleitung (`docs/EINBAU-ANLEITUNG.md`)

## Läuft noch nicht
- nicht online (kein Cloudflare-Konto / keine Schlüssel) – lokal getestet

## Nächster Schritt
**Schritt 1b:** Andre schaltet GitHub Pages ein (1 Klick) → Demo unter https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html.
Danach **Schritt 2:** neue Konten auf Andres Namen (Cloudflare → Groq → OpenRouter), Claude führt Klick für Klick.

## Kapazität (Schätzung 18.12.2026)
- **Gratis-Kette schafft ca. 330–430 KI-Antworten/Tag** (Workers AI ~150–250, Groq ~90, OpenRouter 50, SambaNova 40);
  mit einmalig 10 $ bei OpenRouter ca. **1.300/Tag** (neues Konto: zunächst 50/Tag bei OpenRouter). Häufige Fragen kommen aus dem Antwortspeicher (zählen nicht).
  Darüber hinaus: Suchmodus (Fundstellen ohne KI) – der Chat fällt nie ganz aus.
- **Erwarteter Bedarf** (1.600–1.800 Schüler:innen + Interessierte): normal ca. **20–150 Fragen/Tag**,
  Startwoche / Anmeldephase (Jan–Feb) ca. **300–500/Tag**. Echte Besucherzahlen: Google Analytics der Schule (Zugang nur Schule).
- Nach dem Start: anonymen Tageszähler einbauen (nur Anzahl, keine Inhalte) und nach 2 Wochen neu bewerten.
