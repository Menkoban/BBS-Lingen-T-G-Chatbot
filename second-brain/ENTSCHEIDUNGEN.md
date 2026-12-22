# Entscheidungen – Tegel

| Datum | Entscheidung | Begründung / Hinweis |
|---|---|---|
| 18.12.2026 | Zielgruppe: **alle** (Schüler:innen, Eltern, Betriebe, Interessierte, Lehrkräfte), nur öffentliche Inhalte | |
| 18.12.2026 | Kategorie `_unsichtbar` und Neuigkeiten **vor 2022** raus; Bildungsgang-Beschreibungen bleiben (sind die aktuellen Seiteninhalte) | |
| 18.12.2026 | Instagram über den Feed auf der Schul-Startseite einsammeln (täglich) | ohne Login, ohne Instagram-API |
| 18.12.2026 | Name **„Tegel“** – T, g, l farbig hervorgehoben (Technik · Gestaltung · Lingen) | |
| 18.12.2026 | Icon **KI-Funke** im Blau-Grün-Verlauf des BBS-Logos | Logo-Runden 1+2 in `docs/logo-entwuerfe/` |
| 18.12.2026 | Größen nach Branchenstandard: 380 × max. 620 px, Button 60 px; Smartphone Vollbild | Vergleich Intercom, Zendesk, HubSpot, Tidio, tawk.to |
| 18.12.2026 | Antworten in **Du-Form** und in der **Sprache der Frage** | |
| 18.12.2026 | **Betrieb gratis** (Gratis-KI-Kette) | später auf EU-Bezahlanbieter umstellbar (ca. 5–8 €/Monat) – eine Einstellung |
| 18.12.2026 | **Server: Cloudflare Workers** (kostenlos, wartungsfrei) | unabhängig vom WordPress-Server |
| 18.12.2026 | Einbau in WordPress durch die **Website-Betreuung** per Anleitung (Andre hat keinen Backend-Zugang) | |
| ~~18.12.2026~~ | ~~OpenRouter über Andres bestehendes Konto~~ (ersetzt am 20.12.) (eigener Schlüssel „Tegel BBS Lingen“, Credit limit 0) | frühere Einzahlung ≥ 10 $ → 1.000 Gratis-Anfragen/Tag; nur `:free`-Modelle, Guthaben bleibt unberührt; Limit gilt pro Konto (ggf. geteilt mit Seminar-Bot) |
| 20.12.2026 | **Neue Konten auf Andres Namen** (Cloudflare, Groq, OpenRouter) statt bestehender Konten | sauber getrennt vom Seminar-Bot; neues OpenRouter-Konto hat 50 Gratis-Anfragen/Tag (1.000 nach einmalig 10 $) |
| 20.12.2026 | **Vorzeigbare Online-Version zuerst über GitHub Pages** (Repo ist öffentlich) mit `vorschau.html` (Schulseite eingebettet + Tegel) | ohne Konten sofort online; volle KI-Qualität nach Cloudflare-Einrichtung |
| 20.12.2026 | Server-Adresse **https://tegel.bbs-lingen-tg.workers.dev** (Cloudflare-Subdomain `bbs-lingen-tg`, Worker-Name `tegel`) | Adresse steht im Einbau-Code → danach nicht mehr ändern |
| 20.12.2026 | KI-Reihenfolge: **Groq zuerst**, dann Workers AI, dann OpenRouter | Live-Test: Groq 0,9 s und genauer; Workers AI 3,9 s |
| 20.12.2026 | **Eigene Dokumente über GitHub-Upload-Ordner** `DOKUMENTE-HIER-HOCHLADEN/` statt eigener Upload-Seite | sofort nutzbar, kostenlos, Drag & Drop im Browser; Wissens-Manager bleibt als späterer Komfort-Schritt |
| 20.12.2026 | **Geräte-Ausweichweg aus** (Browser fragt nie direkt KI-Anbieter) | Datenschutz: sonst sähe der Anbieter die IP-Adresse von Schüler:innen |
| 20.12.2026 | Erlaubte Domains: bbs-lingen-tg.de, tegel.bbs-lingen-tg.workers.dev, menkoban.github.io; Diagnose aus | Echtbetrieb |
| 20.12.2026 | OpenRouter bleibt **Gratis-Konto ohne Einzahlung** (getrennt vom anderen Konto); Training/Logging ausgeschaltet (Andre bestätigt) | 50 Anfragen/Tag reichen als Reserve |
| 20.12.2026 | **Zuständigkeit nur BBS Lingen T&G**: keine Auskunft zu BBS Lingen Wirtschaft, Agrar und Soziales oder anderen Schulen (außer beschriebene Kooperationen) | Wunsch Andre |
| 20.12.2026 | Gesprächsstil wie ein normaler Chatbot: kurz bei kurzen Fragen, Folgefragen, keine Rede von „Quellen“, keine Gedankenstriche | Wunsch Andre |
| 20.12.2026 | **OFFEN – Andre entscheidet:** Kategorie `_unsichtbar` doch aufnehmen? | Audit: Die Kategorie ist nicht „intern“, sondern blendet Beiträge nur aus dem News-Strom aus. Dort liegen u. a. alle Berufsfachschulen (BFS Bau, Chemie, Elektro, Holz, Metall, Fahrzeug), IT-Systemelektroniker/Kaufleute, „Einschulung und Berufsschultage 2026/27“, Jugendticket. Ohne sie kann Tegel dazu nichts sagen. Schalter: `config/schule.json` → `versteckte_kategorie.aufnehmen` |
| 20.12.2026 | Texterkennung (OCR) für Bild-Beiträge und Scan-PDFs, mit Warnhinweis im Text | Plakate/Einladungen waren sonst unsichtbar |
| 20.12.2026 | Kein „Nachdenk-Modus“ beim Hauptmodell | passt nicht in Groq-Gratis (1.000 Ausgabe-Tokens/Min., 8.000 Tokens/Min.) |
| 20.12.2026 | **`_unsichtbar`: Bildungsangebots- und Service-Seiten aufnehmen** (Variante „zugeordnet“), von Andre freigegeben | ersetzt die Entscheidung vom 18.12.; sonstige versteckte Meldungen (27) bleiben draußen; zurück mit `aufnehmen: false` |
| 20.12.2026 | Automatische **Terminübersicht** (`knowledge/08_aktuelles/termine.md`): kommende Termine aus Beiträgen/Instagram + nächster Anmeldeschluss (15. Februar), wird bei jedem Update neu erzeugt | „Wann ist die nächste Infoveranstaltung?“ fand sonst nichts; „Kann ich mich noch anmelden?“ nannte nur die abgelaufene Frist |
| 20.12.2026 | **Bedeutungs-Suche zusätzlich zur Wort-Suche** (Embeddings bge-m3; Vektoren werden beim Index-Bau lokal bzw. in GitHub Actions berechnet, die Frage bettet Cloudflare Workers AI ein, ca. 0,02 Neuronen je Frage) | Voll-Audit: Wort-Suche 60 %, kombiniert 78 %. Ohne Vektoren (Fehler beim Bau) läuft automatisch die Wort-Suche weiter |
| 20.12.2026 | Veraltete/doppelte Dokumente bleiben in `knowledge/`, kommen aber nicht in den Suchindex (`index_ausschliessen`) | alte Ministerbriefe, Corona-Pläne, alte Flyer mit früheren Abteilungsleitern verdrängten richtige Treffer |
| 20.12.2026 | Tests kommen künftig von der Website (Audit je Seite), nicht aus Claudes Ideen | Andre fand im Praxistest laufend Fehler, die im selbst ausgedachten Katalog fehlten |
| 20.12.2026 | **gpt-oss-20b (`groq-lite`) nicht mehr in der Modell-Kette** | hat im Praxistest eine WLAN-Anleitung mit Netzwerknamen erfunden; lieber Suchmodus als erfundene Antwort |
| 20.12.2026 | Textabschnitte 600 statt 1.100 Zeichen, 20 Kandidaten je Frage | Audit 79 % → 83 %: mehr verschiedene Stellen passen ins Zeichen-Budget |
| 20.12.2026 | **Belegprüfung vor dem Anzeigen**: überprüfbare Angaben der Antwort müssen in den Quellen stehen, sonst Neuversuch bzw. „steht nicht auf der Website“ | auch das Hauptmodell erfand bei fehlender Information Details (WLAN-Name, Support-Adresse); Regeln im Prompt allein reichen nicht |
| 21.12.2026 | KI-Reihenfolge: Groq → **OpenRouter → Workers AI** (Llama nur noch letzte Reserve) | Llama und die Bedeutungs-Suche teilen sich 10.000 Neuronen/Tag; war das Kontingent leer, fiel die Suche auf reine Wortsuche zurück (60 % statt 90 % Treffer). So bleibt die Bedeutungs-Suche fast immer an. |
| 21.12.2026 | **Ferientermine als eigene Ergänzung** (amtliche Ferienordnung Niedersachsen, nicht von der Schul-Website) | häufigste Alltagsfrage ohne Antwort; Angaben sind landesweit verbindlich; schulinterne freie Tage bleiben ausdrücklich offen (Sekretariat). Andre kann die Datei jederzeit löschen. |
- **21.12.2026** – Workers AI wird nicht mehr „auf Verdacht“ parallel gestartet (Wettlauf nach 6 s), sondern nur noch, wenn die Anbieter davor wirklich gescheitert sind. Grund: Das Tageskontingent (10.000 Neuronen) teilt sie sich mit der Bedeutungs-Suche; jeder unnötige Start kostet Suchqualität für den Rest des Tages.
- **21.12.2026** – Audit-Fragen dürfen einen zweiten Beleg („auch“) haben, wenn dieselbe Auskunft wörtlich an anderer Stelle steht und das einzeln geprüft wurde. Grenzfälle (anderer Name, andere Zahl, nur Teilauskunft) zählen weiter als Fehlschlag.
- **21.12.2026** – Andre: Die Ferientermine aus der Ferienordnung des Kultusministeriums (`knowledge/09_eigene_ergaenzungen/ferientermine-niedersachsen.md`) **bleiben im Wissen**.
- **22.12.2026** – **Maßgeblich für „Was bietet die Schule an?“ sind die Angebotsseiten der Website** (Menü „Bildungsangebote“ → Berufsfeld/Schulform → dort verlinkte Seiten; `scripts/angebot.mjs` → `knowledge/angebot.json`, läuft bei jedem Update). Seiten zu Berufen/Schulformen, die dort nicht mehr stehen, kommen nicht in die Übersichten und tragen einen Warnhinweis (Text und Titel). Anlass: Andre meldete falsche/alte Berufe. Betroffen am 22.12.: IT-Systemelektroniker/in, Kaufleute Digitalisierungsmanagement, Kaufleute IT-System-Management, alte Seite „IT-Berufe“ (sieben Berufe), BFS Mechatronik, BVJ Körperpflege. Offen: Die Liste der Berufsschultage 2026/27 nennt weiterhin „ESY IT-System-Elektroniker“ und „WIN/WSY nur 1. Ausbildungsjahr“ – Andre bitte bestätigen, was davon noch gilt.
