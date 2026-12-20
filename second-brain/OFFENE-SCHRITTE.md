# Offene Schritte – Tegel (der Plan)

👤 = Andre · 🤖 = Claude · 🏫 = Schule. Details zu jedem Schritt: `docs/FAHRPLAN.md`.

## ✅ Schritt 1 – Entscheidungen (erledigt 18.12.2026)
- [x] Betrieb **gratis** · [x] Server **Cloudflare** · [ ] Konten-Inhaber: vorerst eigene Funktions-E-Mail, später an Schule übergeben

## ✅ Schritt 1b – Demo online (erledigt 20.12.2026)
- [x] 🤖 Workflows auf den Standard-Branch umgestellt, `vorschau.html` (Schulseite + Tegel) gebaut
- [x] 👤 GitHub Pages eingeschaltet · [x] 🤖 geprüft: Pages + Server antworten mit KI

## ⏳ Schritt 2 – Konten anlegen (👤 mit 🤖) – **neue Konten auf Andres Namen** ← **als Nächstes**
- [ ] Funktions-E-Mail anlegen
- [x] Cloudflare-Konto (menke@bbs-lingen-tg.eu), Subdomain `bbs-lingen-tg`, API-Token + Account-ID als Secrets (20.12.2026) → Server online
- [ ] Groq-Konto → Schlüssel als Secret
- [ ] OpenRouter: **neues Konto** – Schlüssel „Tegel BBS Lingen“ mit Credit limit 0, Training aus, Secret `OPENROUTER_API_KEY` (50/Tag; optional 10 $ → 1.000/Tag)
- [ ] optional SambaNova → Schlüssel als Secret
- [ ] optional einmalig 10 $ OpenRouter (nur bei Engpässen)

## Schritt 3 – Antwortqualität (🤖, 👤 prüft)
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
