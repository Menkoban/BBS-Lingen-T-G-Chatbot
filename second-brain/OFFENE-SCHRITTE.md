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
- [x] OpenRouter: Datenschutz-Einstellung (Training/Logging) ausgeschaltet – von Andre bestätigt (20.12.2026)
- [ ] optional SambaNova → Schlüssel als Secret
- [ ] optional einmalig 10 $ OpenRouter (nur bei Engpässen)

## ✅ Schritt 3 – Antwortqualität (erledigt 20.12.2026, 45/45)
- [x] Fremdsprachige Antworten wurden verworfen → behoben (20.12.)
- [ ] Audit-Rest (25 von 775, Liste in `tests/audit/fehlschlaege.json`): echte Einzelfälle, z. B. Name beim Finanzmanagement, IServ-Messenger, Termine am Ende des Robotik-Flyers, Prüfungsfächer Fachschule (nur PDF-Link), Stundentafel-/Stoffverteilungs-PDFs. Versuch „kurze Seiten vollständig mitgeben“ brachte nichts (744–746, größer schlechter) → verworfen.
- [x] Workers-AI-Kontingent: am 21.12. um 12:35 UTC wieder frei (Eichung 0,99). Ursache vermutlich paralleles Mitstarten im Wettlauf – seit 21.12. abgestellt. Kontrolle am 22.12. 06:00 UTC: hält (Eichung 0,99, keine Fehler).
- [x] **Falsche/alte Berufe (Meldung Andre 22.12.)** – Plan:
  - [x] 1. Website vollständig entlang aller Links crawlen (Link-Graph) und mit dem Wissen abgleichen: Welche Seiten im Wissen sind auf der Website nirgends mehr verlinkt („verwaist“)?
  - [x] 2. Berufe-Übersicht nur noch aus dem bauen, was die Website auf ihren Berufsfeld-Seiten selbst aufführt
  - [x] 3. Verwaiste/alte Angebotsseiten (z. B. versteckte IT-Berufe, BVJ von 2018) aus dem Wissen nehmen bzw. klar als „nicht im aktuellen Angebot“ kennzeichnen
  - [x] 4. Prüfung in den Crawler einbauen, damit das bei jedem Update automatisch passiert
  - [x] 5. Tests, Audit (741/775), live nachgeprüft (IT-Berufe: 4 Fachinformatiker; IT-Kaufleute: „nicht mehr im Angebot, bitte nachfragen“; Berufsfachschulen: 7 Schwerpunkte + BITA)
  - [ ] 6. 👤 Andre: bestätigen, welche Berufe ihm aufgefallen sind und ob IT-Systemelektroniker (steht noch in den Berufsschultagen 2026/27) wirklich entfällt
- [ ] **Kontingent kostenfrei erhöhen** (Plan nach Nachrecherche 21.12., Details `docs/KI-ANBIETER-RECHERCHE.md` Nachtrag 2): 1) Workers AI auf sparsames Modell (Gemma 4 26B / qwen3-30b, Nachdenken aus) – Test über GitHub-Lauf, 2) dauerhafter Antwortspeicher in Cloudflare KV, 3) 👤 Munito-AI-Konto zum Testen (EU, ungetestet), 4) Groq-Zwischenspeicher messen, 👤 SambaNova, 5) 👤 Anfragen an GWDG und NLQ/MK (AIS.chat) – wartet auf Andres Auswahl
- [ ] Gemma 4 / GLM bei Workers AI liefern leer (Nachdenk-Modelle) → Parameter prüfen, sonst Llama behalten
- [x] `DEBUG` aus, `ALLOWED_ORIGINS` begrenzt (Schulseite + Demo-Seiten)
- [x] FOS-Gestaltung-Frage: wird jetzt korrekt beantwortet (Realschulabschluss, Praktikum, Frist 15.02.)
- [ ] abgelaufene Fristen deutlich kennzeichnen (Regel im Prompt vorhanden, gezielt nachtesten)
- [x] 45 Testfragen live (inkl. EN/UK/AR/TR, Grenzfälle) → `tests/TESTBERICHT.md`: 45/45
- [ ] 👤 liest 10–15 Antworten gegen

## ✅ Optimierung 20.12.2026 (abgeschlossen) – „fachlich richtig + hilfsbereiter Gesprächspartner“ (Ziel von Andre)

Bestandsaufnahme (Audit gegen die echte Website) → Lücken → Maßnahmen:

**A. Wissensbasis (was Tegel gar nicht wissen konnte)**
- [x] **A1 – von Andre freigegeben (20.12.), umgesetzt als „zugeordnet“ (19 Bildungsangebots-/Service-Seiten):** Kategorie `_unsichtbar` ist NICHT intern, sondern „nicht im News-Strom“: dort liegen alle Berufsfachschulen (BFS Bau/Chemie/Elektro/Holz/Metall/Fahrzeug),
      IT-Berufe (IT-Systemelektroniker, Kaufleute), „Einschulung und Berufsschultage“, Jugendticket, DKS 360° → technisch vorbereitet (`config/schule.json` → `versteckte_kategorie.aufnehmen: true`), aber wegen Andres Entscheidung vom 18.12. noch AUS
- [x] A2 16 Beiträge bestehen nur aus Bildern (Plakate/Einladungen), 6 PDFs sind Scans → Texterkennung (OCR) eingebaut (4 Bild-Beiträge + 4 Scan-PDFs gelesen, mit Hinweis „aus Bild erkannt“)
- [x] A3 Anmeldeportal (Vollzeit bewerben / Berufsschule anmelden / Betriebe) und wichtige Links (WebUntis-Ausbilderzugang, IServ, Schulbroschüre) fehlen
- [x] A4 Wegweiser „Welche Schulform passt?“: Übersicht mit Aufnahmevoraussetzungen + Abschluss je Schulform (aus den Seiten erzeugt)

**B. Antworten (richtig, natürlich, hilfreich)**
- [x] B1 Zahlendreher (Tischler): zusammenhängende Abschnitte statt Schnipsel, Zahlen-Selbstkontrolle im Prompt (Modell mit „Nachdenken“ getestet: passt nicht in Groqs Gratis-Grenzen → verworfen)
- [x] B2 Folgefragen/Gesprächsfluss: Suche berücksichtigt den Verlauf besser („dafür“, „dort“, Antworten auf Rückfragen)
- [x] B3 Prompt verschlanken (Token-Limit 8.000/Min. bei Groq → kürzerer Prompt = mehr Antworten pro Minute)

- [x] B4 Groq-Grenzen: Qwen max. 1.000 Ausgabe-Tokens/Minute (Anforderung auf 800 begrenzt), gpt-oss-120b mit kurzem Nachdenken
- [x] B5 Eigener Fehler am 20.12. abends behoben (Groq ~40 Min. ohne Antwort, Ersatzmodell sprang ein) + Test der Aufrufstrecke in `npm test`

**C. Nachweis**
- [x] C1 Testkatalog auf 58 Fragen erweitert (Zahlen, Dialoge, Zuständigkeit) und live gelaufen: **62/62** → `tests/TESTBERICHT.md`

## ✅ Vielfalt-Test 20.12.2026 nachts (abgeschlossen)
- [x] Mustertest Suche (`npm run test:muster`, 432 Fragen, 99 %)
- [x] 41 umgangssprachliche Live-Fragen, alle Antworten gelesen, Muster behoben, Nachtest bestanden
- [x] GitHub-Lauf „tests“ repariert (veraltete Seminar-Testfälle in `scripts/test-llm-chain.mjs`)
- [ ] Beobachten: Reserve-Modell (Llama) hängt fast immer eine Anschlussfrage an; bei arabischer Frage nennt es nur die Berufsfelder

## ⏳ Voll-Audit der Suche (begonnen 20.12.2026 nachts) – Auslöser: Andre findet im Praxistest immer wieder Fehler
Grund: Bisherige Tests kamen aus Claudes eigenen Ideen, nicht systematisch von der Website. Die Suche arbeitet mit Wörtern, nicht mit Bedeutung.
- [x] 1. Zu JEDER Seite der Wissensbasis Fragen in Alltagssprache erzeugt: 799 Fragen zu 315 Dateien (`tests/audit/a–e.json`, mit erwarteter Seite + wörtlichem Beleg) + 53 Plauder-/Alltagseingaben ohne Seite
- [x] 2. Offline-Prüfung `scripts/test-audit.mjs` (Teil von `npm test`, Mindestquote 72 %): Ausgangswert nur Wort-Suche **60 %**
- [x] 3. Bedeutungs-Suche eingebaut (bge-m3: Vektoren je Abschnitt in `public/data/vectors.bin`, Frage-Vektor über Workers AI, Kombination per Rangfusion) → **78 %**; live geprüft (Eichung 0,99)
- [x] 4. 69 veraltete/doppelte Dokumente aus dem Index genommen (`index_ausschliessen` in `config/schule.json`); Berufsschultage zeilengenau
- [x] 5. Geprüft und verworfen: Gewichtung der Bedeutungs-Treffer nach Dokumentart (74 %), Reranker (kein Gewinn)
- [x] 6. Kleinere Abschnitte (600 Zeichen, 20 Kandidaten), umgangssprachliche Berufsnamen, Ansprechpersonen-Abschnitt, Schulkosten, Berufsschultage zeilengenau → Audit **83 %** (Mindestquote in `npm test`: 78 %)
- [x] 7. Textreinigung beim Index-Bau (weiche Trennzeichen, `[ät]` → @, HTML-Reste)
- [x] 8. Plaudereien/Identität/Frust/Datenschutz fest beantwortet (`scripts/test-plauderei.mjs`)
- [x] 9. Notfall-Modell gpt-oss-20b aus der Kette genommen (hat WLAN-Anleitung erfunden)
- [x] 9b. **Belegprüfung** jeder Antwort (E-Mail, Telefon, Links, Zahlen ab 3 Ziffern, Namen nach Herr/Frau, Eigenbezeichnungen): Unbelegtes → einmal neu schreiben lassen, sonst ehrliche Auskunft (`ungrounded()` in `public/core/chat.js`, Test `scripts/test-belegpruefung.mjs`). Auslöser: gpt-oss-120b und gpt-oss-20b erfanden WLAN-Namen und Support-Adresse
- [x] 9c. Belegprüfung live nachgetestet (21.12.): 15 von 16 Fragen mit KI-Antwort geprüft. Richtig: WLAN, Sekretärin, Schulbescheinigung, Lehrergehalt (ehrlich „steht nicht da“), 6 Elektroberufe, Schulkosten, Adresse/Mail, Jaske, Mechatroniker Block, Bücherliste Kfz, alle 5 Abteilungsleitungen, Raum C 206 (nach neuer Regel richtig: 2. OG Block C). Gefundene Fehler → Regeln ergänzt: Raum/Gebäude zusammengereimt (behoben, live bestätigt); BAföG von der Fachschule auf die FOS übertragen und „Handynummer“ für eine Durchwahl (Regel ergänzt, Live-Bestätigung steht aus, Kontingent war wieder leer); Osterferien-Verweis auf den Orgaplan (Regel ergänzt, Bestätigung steht aus). Nachtrag 21.12. früh: B02, B06, B07, B15 live bestätigt (Osterferien „steht nicht auf der Website“, BAföG nur für Fachschulen genannt, Durchwahl statt „Handynummer“, Unterrichtsausfall → Homepage/IServ-Infobildschirm). Alle 16 Fragen damit richtig.
- [x] 9d. PDF-Titel um Bildungsgang und Dokumentart ergänzt (z. B. „BFR Info Arbeitsmaterial“ → „… Berufsfachschule Fahrzeugtechnik (Kfz) – Arbeitsmaterial“), Grunddaten immer im Kontext, weitere Alltags-Synonyme → Audit **87 %** (Mindestquote 82 %)
- [x] 10. Rest (13 %) durchgesehen (21.12.): überwiegend keine echten Lücken, sondern Doppelungen (dieselbe Auskunft steht in einer anderen Datei und wird von dort beantwortet, z. B. Karneval-Infos, FOG-Studium, Bücherlisten) sowie Einzelheiten aus alten PDF-Tabellen. Weitere Synonyme (Schulbeginn, Elternrat) ergänzt. Bleibt als Beobachtungspunkt in `tests/audit/fehlschlaege.json`. Nachtrag 21.12. früh: Kontext pro Frage vergrößert (9000 Zeichen, 30 Treffer), Stundenplan-Regel, weitere Synonyme (Friseure, KI, Rassismus, Förderverein) → Audit **90 %** (696/775); Mindestwert im Test auf 86 % angehoben. Nachtrag 2 (21.12.): Alle 78 Rest-Fälle einzeln bewertet (4 Prüfläufe, Kontext vollständig gelesen): 38 waren in Wahrheit beantwortbar (Auskunft steht in anderer Datei), 20 teilweise, 20 nicht. Daraufhin behoben: allgemeiner Krankmelde-Weg (Schulordnung Anlage 5) immer zuerst bei Krank/Fehlzeit/Beurlaubung; Datenschutzbeauftragter bei Datenschutz-Fragen; Index schneidet nicht mehr hinter „1.“ ab; Synonyme (Vergütung, Alumni, Lehrlinge, Arbeitsschuhe …). Audit jetzt **91 %** wörtlich, real ca. 95 % beantwortbar. Verbleibend: Einzelheiten aus alten PDFs/Flyern und Namen aus Tabellen.
- [ ] 11. 👤/🏫 Inhaltsmängel der Website melden (`tests/audit/INHALTSMAENGEL.md`); Entscheidung Andre: fehlende Alltagsthemen (Ferien, WLAN, Schulbescheinigung …) als eigenes Dokument hochladen?
- [ ] 12. Beobachten: Reserve-Modell (Llama) lässt bei langen Listen manchmal einen Eintrag weg; Groq lässt je Modell nur ca. 1 Anfrage/Minute zu (8.000 Tokens/Min. bei ca. 4.900 je Anfrage)

## Schritt 3b – Antwortqualität laufend (🤖)
- [x] Zahlendreher Tischler: behoben, im Testkatalog (C09–C11, B13)

## Schritt 4 – Extras (🤖)
- [ ] Bildungsgang-Finder (Klick-Dialog)
- [ ] Vorschläge passend zur aktuellen Seite
- [ ] anonymer Tageszähler (nur Anzahl Fragen, keine Inhalte) für die Kapazitätsplanung

## ✅ Schritt 5 – Online schalten
- [x] Server + Demo-Links online · [ ] QR-Code für Infotag

## Schritt 6 – Wissen erweitern / Wissens-Manager (🤖)
- [x] **Upload-Ordner `DOKUMENTE-HIER-HOCHLADEN/`** (PDF/Word/PPTX/TXT, automatisch übernommen; Anleitung in `docs/BEDIENUNGSANLEITUNG.md`)
- [ ] Jetzt aktualisieren · Quellen ein/aus · eigene FAQ · Testfrage · Rückmeldungen · Dokumente hochladen

## ⏳ Schritt 7 – Abstimmung Schule (👤 + 🏫) ← **als Nächstes** · Unterlagen fertig: Einbau-PDF, Datenschutz-Baustein, Kontingent
- [ ] Vorstellung Schulleitung · [ ] Datenschutz (Textbaustein + Datenfluss-Beschreibung) · [ ] Besucherzahlen (Google Analytics) erfragen
- [ ] Konten an Funktions-Adresse der Schule übergeben (siehe „E-Mail umstellen“ in STATUS/Chat 18.12.)

## Schritt 8 – Einbau Website (🏫, 5 Min.)
- [ ] `docs/Tegel-Einbau-Anleitung.pdf` an den Abteilungsleiter/Koordinator schicken · [ ] gemeinsam testen · [ ] erlaubte Domain begrenzen (🤖)

## Schritt 9 – Nach dem Start
- [ ] 2 Wochen Rückmeldungen + Tageszähler auswerten, FAQ ergänzen · [ ] Übergabe-Anleitung Wissens-Manager
