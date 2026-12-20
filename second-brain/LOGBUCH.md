# Logbuch – Tegel

- **18.12.2026** – Planung, Recherche (Website, Social Media, KI-Anbieter), Crawler + Wissensbasis gebaut, Mehrsprachigkeit,
  Name „Tegel“, Logo-Runden, KI-Funke, Live-Vorschau auf allen Geräten, Größen nach Standard, Fahrplan,
  Entscheidung gratis + Cloudflare, Second Brain angelegt.
- **18.12.2026** – Entscheidung: OpenRouter über Andres bestehendes Konto (1.000 Gratis-Anfragen/Tag).
- **20.12.2026** – Entscheidung neue Konten auf Andres Namen; GitHub-Pages-Demo vorbereitet (`vorschau.html`: Schulseite eingebettet + Tegel), Workflows auf Standard-Branch umgestellt.
- **20.12.2026** – Cloudflare-Konto + Secrets eingerichtet, **Tegel online** (tegel.bbs-lingen-tg.workers.dev); Fehler behoben: fremdsprachige Antworten verworfen, Gemma/GLM leer → Llama 3.3 zuerst; Pages-Demo nutzt den Server.
- **20.12.2026** – Groq + OpenRouter eingerichtet und einzeln getestet (Testhilfe `chain` nur mit DEBUG); Groq nach vorn.
- **20.12.2026** – Ziel-Sitzung: Upload-Ordner für Dokumente, Antworttest 45/45 (3 Fehler behoben), Kontingent-Übersicht, Bedienungsanleitung, Einbau-Anleitung + PDF, Datenschutz-Baustein, Server abgesichert (Domains, Diagnose aus, Geräte-Ausweichweg aus).
- **20.12.2026** – Live-Kontingentanzeige `/api/kontingent` gebaut; gemessen: Groq 100/Tag je Modell, OpenRouter Gratis 50/Tag.
- **20.12.2026** – Upload-Ordner live nachgewiesen (Testdokument nach ~2 Min. beantwortet, nach Löschen ~1,5 Min. vergessen); Einbau-Seite mit Kopier-Knöpfen `einbau.html`, Code als TXT, PDF mit kopierbarem Code; OVHcloud in KONTINGENT.md erklärt.
- **20.12.2026** – Einbau-Code beider Varianten (aus der PDF kopiert) auf www.bbs-lingen-tg.de getestet: Tegel lädt und antwortet (KI). Offen nur noch: Datenschutz-Abstimmung + Einbau durch Koordinator (Schulseite).
- **20.12.2026** – Abschnitt „Betrieb & Kontingent“ (Modelle, Tagesgrenzen, Erweiterung: OpenRouter einmalig 10 $ vs. OVHcloud laufend nach Verbrauch) in Einbau-Anleitung, PDF, einbau.html und Bedienungsanleitung.
- **20.12.2026** – Optik überarbeitet (nur Name im Kopf, menschlichere Begrüßung, 3 Vorschlagsfragen, „Deine Frage“), Antworten ohne Gedankenstriche, automatische Übersichten aller Ausbildungsberufe/Schulformen.
- **20.12.2026** – Natürlichere Antworten: Tippfehler-Toleranz in der Suche, „Berufe“ = Ausbildungsberufe, Übersicht je Berufsfeld, keine Rede von „Quellen“ (Regel + automatische Korrektur).
- **20.12.2026** – Zuständigkeit: Tegel antwortet nur zur BBS Lingen T&G (andere Schulen → freundlicher Hinweis, Kooperationen ja); natürlicher Gesprächsstil (kurz, Folgefragen, Rückfragen). Live getestet. Beobachtet: Zahlendreher bei Tischler-Ablauf (C09 in Testkatalog).
- **20.12.2026 abends** – Optimierung „fachlich richtig + hilfsbereit“: Audit gegen die Website (Lücken: `_unsichtbar`-Inhalte, Bild-Beiträge, Anmeldeportal), OCR, Wegweiser, Kontextauswahl, kompakter Prompt, Groq-Grenzen (1.000 Ausgabe-Tokens/Min.), eigener Fehler (Groq 40 Min. stumm) gefunden und mit Test abgesichert, Kontingent-Anzeige mit Fehlermeldungen. Test 58/58.
- **20.12.2026 abends** – Volles Update auf GitHub von Hand angestoßen (neuer Auslöser `.jetzt-aktualisieren` + `[voll-aktualisieren]`): Texterkennung läuft dort (4 Bild-Beiträge, 4 Scan-PDFs). Offen nur noch: Andres Entscheidung zu `_unsichtbar`.
- **20.12.2026 spät** – Nach Freigabe: 19 `_unsichtbar`-Seiten (BFS, IT-Berufe, Berufsschultage, Jugendticket …) aufgenommen, 403 Dokumente; Nachtest live 62/62.
- **20.12.2026 nachts** – Vielfalt-Test (41 umgangssprachliche Live-Fragen, `tests/fragen-vielfalt.json`): alle Antworten einzeln gelesen, 6 Fehlermuster an der Wurzel behoben (kein Abschluss → BES; Terminübersicht `08_aktuelles/termine.md`; Sorgen → Beratung/Sozialarbeit mit Namen; Muster auch bei Fremdsprachen; Schulgeschichte ganz; Aufräumen von Modell-Anmerkungen). Nachtest live 15/15 sinngemäß richtig. GitHub-Lauf „tests“ war rot (3 vom Seminar-Bot übernommene, veraltete Testfälle) → angepasst, jetzt grün. Der Live-Bot war davon nie betroffen.
