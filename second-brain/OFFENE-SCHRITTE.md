# Offene Schritte – Tegel (der Plan)

👤 = Andre · 🤖 = Claude · 🏫 = Schule. Details zu jedem Schritt: `docs/FAHRPLAN.md`.

## ✅ Schritt 1 – Entscheidungen (erledigt 18.12.2026)
- [x] Betrieb **gratis** · [x] Server **Cloudflare** · [ ] Konten-Inhaber: vorerst eigene Funktions-E-Mail, später an Schule übergeben

## ⏳ Schritt 1b – Demo online über GitHub Pages ← **als Nächstes**
- [x] 🤖 Workflows auf den Standard-Branch umgestellt, `vorschau.html` (Schulseite + Tegel) gebaut
- [ ] 👤 einmalig: GitHub → Settings → Pages → Source: **GitHub Actions**, dann Actions → „Demo auf GitHub Pages“ → Run workflow
- [ ] 🤖 prüfen: https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html

## Schritt 2 – Konten anlegen (👤 mit 🤖) – **neue Konten auf Andres Namen**
- [ ] Funktions-E-Mail anlegen
- [ ] Cloudflare-Konto → API-Token + Account-ID als GitHub-Secrets
- [ ] Groq-Konto → Schlüssel als Secret
- [ ] OpenRouter: **neues Konto** – Schlüssel „Tegel BBS Lingen“ mit Credit limit 0, Training aus, Secret `OPENROUTER_API_KEY` (50/Tag; optional 10 $ → 1.000/Tag)
- [ ] optional SambaNova → Schlüssel als Secret
- [ ] optional einmalig 10 $ OpenRouter (nur bei Engpässen)

## Schritt 3 – Antwortqualität (🤖, 👤 prüft)
- [ ] FOS-Gestaltung-Frage: Aufnahmevoraussetzungen sicher finden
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
