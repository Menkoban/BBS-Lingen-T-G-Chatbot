# Offene Schritte – Tegel (der Plan)

👤 = Andre · 🤖 = Claude · 🏫 = Schule. Details zu jedem Schritt: `docs/FAHRPLAN.md`.

## ✅ Schritt 1 – Entscheidungen (erledigt 18.12.2026)
- [x] Betrieb **gratis** · [x] Server **Cloudflare** · [ ] Konten-Inhaber: vorerst eigene Funktions-E-Mail, später an Schule übergeben

## ✅ Schritt 1b – Demo online (erledigt 20.12.2026)
- [x] 🤖 Workflows auf den Standard-Branch umgestellt, `vorschau.html` (Schulseite + Tegel) gebaut
- [x] 👤 GitHub Pages eingeschaltet · [x] 🤖 geprüft: Pages + Server antworten mit KI

## ✅ Schritt 2 – Konten anlegen (erledigt 20.12.2026)
- [x] Konten laufen auf menke@bbs-lingen-tg.eu
- [x] Cloudflare-Konto (menke@bbs-lingen-tg.eu), Subdomain `bbs-lingen-tg`, API-Token + Account-ID als Secrets (20.12.2026) → Server online
- [x] Groq-Konto → `GROQ_API_KEY` (getestet: Qwen 3.8 in 0,9 s)
- [x] OpenRouter: neues Konto, Schlüssel „Tegel“ mit Credit limit 0 → `OPENROUTER_API_KEY` (Schlüssel gültig; Gratis-Modelle zeitweise überlastet)
- [ ] OpenRouter: Datenschutz-Einstellung (Training/Logging aus) noch nicht gefunden → gemeinsam nachholen
- [ ] optional SambaNova → Schlüssel als Secret
- [ ] optional einmalig 10 $ OpenRouter (nur bei Engpässen)

## ⏳ Schritt 3 – Antwortqualität (🤖, 👤 prüft) ← **als Nächstes**
- [x] Fremdsprachige Antworten wurden verworfen → behoben (20.12.)
- [ ] Gemma 4 / GLM bei Workers AI liefern leer (Nachdenk-Modelle) → Parameter prüfen, sonst Llama behalten
- [ ] vor Livegang: `DEBUG` in wrangler.toml entfernen, `ALLOWED_ORIGINS` auf Schul-Domain begrenzen
- [x] FOS-Gestaltung-Frage: wird jetzt korrekt beantwortet (Realschulabschluss, Praktikum, Frist 15.02.)
- [ ] abgelaufene Fristen deutlich kennzeichnen
- [ ] 40–60 Testfragen mit echten Schlüsseln (inkl. Englisch/Ukrainisch/Arabisch) → Testbericht
- [ ] 👤 liest 10–15 Antworten gegen

## Schritt 4 – Extras (🤖)
- [ ] Bildungsgang-Finder (Klick-Dialog)
- [ ] Vorschläge passend zur aktuellen Seite
- [ ] anonymer Tageszähler (nur Anzahl Fragen, keine Inhalte) für die Kapazitätsplanung

## Schritt 5 – Online schalten (🤖)
- [ ] Server veröffentlichen, Demo-Link + QR-Code

## Schritt 6 – Wissens-Manager `/admin` (🤖)
- [ ] Jetzt aktualisieren · Quellen ein/aus · eigene FAQ · Testfrage · Rückmeldungen · Dokumente hochladen

## Schritt 7 – Abstimmung Schule (👤 + 🏫, 🤖 liefert Unterlagen)
- [ ] Vorstellung Schulleitung · [ ] Datenschutz (Textbaustein + Datenfluss-Beschreibung) · [ ] Besucherzahlen (Google Analytics) erfragen
- [ ] Konten an Funktions-Adresse der Schule übergeben (siehe „E-Mail umstellen“ in STATUS/Chat 18.12.)

## Schritt 8 – Einbau Website (🏫, 5 Min.)
- [ ] Anleitung mit Server-Adresse an Website-Betreuung · [ ] gemeinsam testen · [ ] erlaubte Domain begrenzen (🤖)

## Schritt 9 – Nach dem Start
- [ ] 2 Wochen Rückmeldungen + Tageszähler auswerten, FAQ ergänzen · [ ] Übergabe-Anleitung Wissens-Manager
