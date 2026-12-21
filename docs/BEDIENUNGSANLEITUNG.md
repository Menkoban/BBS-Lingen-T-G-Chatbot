# Tegel – Bedienungsanleitung für Andre

Alles Wichtige auf einer Seite: Links, Wissen erweitern, Veröffentlichung, Kontingent, Wartung.

## 1. Die wichtigsten Adressen

| Was | Adresse |
|---|---|
| **Vorschau zum Herzeigen** (Schulseite + Tegel) | https://tegel.bbs-lingen-tg.workers.dev/vorschau.html |
| Infoseite / Demo | https://tegel.bbs-lingen-tg.workers.dev |
| Dieselbe Demo über GitHub Pages | https://menkoban.github.io/BBS-Lingen-T-G-Chatbot/vorschau.html |
| **Dokumente hochladen** (Drag & Drop) | https://github.com/Menkoban/BBS-Lingen-T-G-Chatbot/upload/claude/blissful-goldberg-kvphc1/DOKUMENTE-HIER-HOCHLADEN |
| Automatische Abläufe (Updates, Server) | https://github.com/Menkoban/BBS-Lingen-T-G-Chatbot/actions |
| Schlüssel (Secrets) | GitHub → Settings → Secrets and variables → Actions |
| **Kontingent live** (Restmengen Groq/OpenRouter) | https://tegel.bbs-lingen-tg.workers.dev/api/kontingent |
| Server-Statistik | dash.cloudflare.com → Workers & Pages → **tegel** → Metrics |

## 2. Wo läuft was? (Cloudflare oder GitHub Pages?)

- **Cloudflare (`tegel.bbs-lingen-tg.workers.dev`) ist der eigentliche Tegel-Server.** Er beantwortet die Fragen (mit den
  geheimen KI-Schlüsseln) und liefert das Chat-Fenster aus. **Diese Adresse wird in die Schul-Website eingebaut.**
- **GitHub Pages** zeigt nur dieselben Demo-Seiten noch einmal (praktisch als zweiter Link). Die Antworten kommen auch dort
  vom Cloudflare-Server.
- Beides aktualisiert sich **automatisch**, sobald sich etwas ändert – du musst nichts von Hand veröffentlichen.

## 3. Wissen erweitern

### a) Website der Schule – läuft von allein
Jeden **Montag** liest Tegel alle Seiten, Beiträge und PDFs der Schulwebsite neu ein, **täglich** den Instagram-Feed.
Neue Infos auf der Website kennt Tegel also spätestens nach einer Woche.
**Sofort aktualisieren:** Actions → „**Wissensbasis aktualisieren**“ → **Run workflow** (dauert ca. 3–5 Min.).
Alternative (das kann auch Claude für dich tun): die Datei `.jetzt-aktualisieren` ändern und `[voll-aktualisieren]` in die Commit-Nachricht schreiben.

### b) Eigene Dokumente hochladen – „Dateien reinschmeißen“
Für Infos, die **nicht** auf der Website stehen (Infoblätter, Terminübersichten, FAQ-Listen …):
1. Den Link **„Dokumente hochladen“** oben öffnen (am besten als Lesezeichen speichern).
2. Dateien ins Fenster ziehen: **PDF, Word (.docx), OpenOffice (.odt), PowerPoint (.pptx), Text (.txt)**.
3. Unten **Commit changes** klicken.
4. Nach ca. **3–5 Minuten** kennt Tegel den Inhalt – im Chat erscheint das Dokument als Quelle mit Link.

**Löschen:** Im Ordner `DOKUMENTE-HIER-HOCHLADEN` die Datei anklicken → Mülleimer → *Commit changes*.
**Ersetzen:** Neue Fassung mit **gleichem Dateinamen** hochladen.

⚠ Nur **öffentliche** Dokumente hochladen – der Ordner und die Dateien sind öffentlich abrufbar (keine Personaldaten,
keine internen Listen). Eingescannte PDFs ohne Text kann Tegel nicht lesen → als Word oder durchsuchbares PDF speichern.
Kann eine Datei nicht gelesen werden, kommt automatisch eine E-Mail (GitHub-Issue „Wissensbasis prüfen“).

### c) Kurze eigene Antworten (FAQ)
Für einzelne Fakten („Die Zeugnisausgabe ist am …“) reicht auch eine Textdatei im Upload-Ordner, z. B. `FAQ-Termine.txt`:

```
Wann ist die Zeugnisausgabe?
Die Zeugnisausgabe im Schuljahr 2026/27 ist am 30. Januar 2027 in der 3. Stunde.
```

Eigene Dokumente werden in der Suche bevorzugt und gelten als aktuell.

### d) Später: Wissens-Manager
Geplant ist eine eigene, passwortgeschützte Seite `…/admin` mit Upload-Knopf, „Jetzt aktualisieren“ und Testfrage.
Bis dahin ist der GitHub-Upload der einfachste Weg (funktioniert auch am Handy im Browser).

## 4. Kontingent (wie viele Fragen pro Tag?)


Tegel läuft **kostenlos**. Jede Frage geht der Reihe nach an diese Dienste, bis einer antwortet:

| Reihenfolge | Dienst / Modell | Gratis pro Tag (gemessen 20.12.2026) |
|---|---|---|
| 1 | **Groq** – Qwen 3.8 und gpt-oss-120b (Hauptmodelle, ~1 Sek.) | zusammen ca. 80 Antworten (Grenze: 200.000 Tokens je Modell und Tag) |
| 2 | **OpenRouter** – wechselnde Gratis-Modelle (Reserve) | 50 Anfragen (ohne Einzahlung) |
| 3 | **Cloudflare Workers AI** – Llama 3.3 (letzte Reserve; teilt sich das Kontingent mit der Bedeutungs-Suche) | ca. 70–100 Anfragen |
| 4 | **Suchmodus** – zeigt die passenden Fundstellen ohne KI | unbegrenzt |

**Zusammen ca. 200 KI-Antworten pro Tag** (gemessen am 20.12.2026). Gleiche Fragen innerhalb von 24 Stunden kommen aus dem Speicher und
zählen nicht. Ist alles aufgebraucht, zeigt Tegel die Fundstellen – der Chat fällt nie aus.
Aktueller Stand live: https://tegel.bbs-lingen-tg.workers.dev/api/kontingent

**Erweitern, falls es nicht reicht** (z. B. Anmeldephase):

| Option | Bezahlart | Kosten | Wirkung |
|---|---|---|---|
| **OpenRouter-Guthaben** | **einmalig** | 10 $ (ca. 9 €), Guthaben wird **nicht** verbraucht | 50 → **1.000** Gratis-Anfragen/Tag – dauerhaft |
| **OVHcloud-Schlüssel** (EU, Frankreich) | **laufend nach Verbrauch**, monatliche Rechnung – **kein** Einmalbetrag | ca. 1 €/Monat (wenig Betrieb) bis 5–8 €/Monat (300 Fragen/Tag); Ausgabenlimit einstellbar | **kein Tageslimit**, EU-Datenschutz, kein Training |

Beides ist in wenigen Minuten erledigt (Schlüssel/Guthaben beim Anbieter → bei GitHub eintragen → „Server aktualisieren“);
am Einbau auf der Website ändert sich dadurch **nichts**. Ansprechpartner: Andre Menke.

Ausführlich (Verbrauch ansehen, weitere Optionen): **[KONTINGENT.md](KONTINGENT.md)**

## 5. Einbau in die Schul-Website
Die fertige Anleitung für die Website-Betreuung: **https://tegel.bbs-lingen-tg.workers.dev/einbau.html** (mit „Code kopieren“-Knöpfen) bzw. **[EINBAU-ANLEITUNG.md](EINBAU-ANLEITUNG.md)**, Code als Textdatei: `docs/Tegel-Einbau-Code.txt` (auch als PDF:
`docs/Tegel-Einbau-Anleitung.pdf`) + **[DATENSCHUTZ-BAUSTEIN.md](DATENSCHUTZ-BAUSTEIN.md)**.
Vor dem Versenden: Datenschutz mit der Schulleitung/dem Datenschutzbeauftragten abstimmen.

## 6. Wartung – was tun, wenn …

| … | dann |
|---|---|
| eine E-Mail „Wissensbasis prüfen“ kommt | meist hat sich die Website geändert; Claude fragen („Schau dir das Issue an“) |
| Tegel nur noch Fundstellen zeigt | Tageskontingent aufgebraucht → am nächsten Tag wieder normal; bei Dauer: KONTINGENT.md |
| Tegel eine Frage falsch oder gar nicht beantwortet | Frage notieren und Claude geben („Tegel antwortet auf … falsch“). Sie kommt in die Testfragen (`tests/audit/`), damit der Fehler nicht wiederkommt |
| Tegel etwas Veraltetes zitiert (alter Flyer, alte Liste) | das Dokument in `config/schule.json` unter `index_ausschliessen` eintragen lassen, oder besser: auf der Website löschen |
| auf der Website etwas fehlt (z. B. Ferientermine, WLAN) | Tegel kann nur wiedergeben, was dort steht. Entweder auf der Website ergänzen oder als eigenes Dokument hochladen (Abschnitt 3b) |
| ein KI-Schlüssel ungültig wird | neuen Schlüssel beim Anbieter erzeugen → bei GitHub-Secret „Update“ → Actions → „Server aktualisieren“ |
| die Konten an die Schule übergeben werden sollen | E-Mail in den Konten ändern bzw. neue Schlüssel als Secrets eintragen (ca. 30 Min.) |
