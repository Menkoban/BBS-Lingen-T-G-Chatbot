# Testbericht – Antworttest Tegel (20.12.2026)

**Ergebnis: 45 von 45 Fragen richtig** (erster Durchlauf 42/45; die 3 Fehler wurden behoben und erneut geprüft).

- Getestet gegen den **Live-Server** https://tegel.bbs-lingen-tg.workers.dev (komplette Kette, wie Besucher sie nutzen).
- Themen: Stammdaten, alle Schulformen, Ausbildungsberufe, Anmeldung/Service, Schulleben, **4 Sprachen** (Englisch,
  Ukrainisch, Arabisch, Türkisch) und **Grenzfälle** (Wetter, Gedicht, Manipulationsversuch, Fragen nach Noten einer Person).
- Antwortzeit (KI): Median **1.3 s**, max. 2.4 s.
- Verwendete Modelle: qwen/qwen3.8-27b (33×), openai/gpt-oss-120b (11×), guard (1×).
- Kontingent-Verbrauch des Tests: ca. 50 Anfragen (≈ ein Viertel des Tagesvolumens).

## Was im Test aufgefallen ist und behoben wurde
| Frage | Problem | Lösung |
|---|---|---|
| „Was **brauche** ich für die FOS Gestaltung?“ (+ englisch) | Abschnitt „Aufnahmevoraussetzungen“ nicht gefunden → ausweichende Antwort | Suche versteht jetzt *brauchen/benötigen/mitbringen* = Voraussetzungen |
| „Okul müdürü kim?“ (Türkisch) | wegen „ü“ für Deutsch gehalten → nicht übersetzt → keine Treffer | Spracherkennung für Türkisch/Polnisch + Übersetzung, wenn nichts gefunden wird |
| (vorher, Live-Start) englische Antworten | wurden von einer alten Prüfung als „unbrauchbar“ verworfen | Prüfung gilt nur noch für deutsche Fragen |

## Einzelergebnisse
| ID | Thema | Bewertung | Modell | ms |
|---|---|---|---|---|
| A01 | Öffnungszeiten | OK | qwen/qwen3.8-27b | 1380 |
| A02 | Adresse | OK | qwen/qwen3.8-27b | 1191 |
| A03 | Telefon | OK | qwen/qwen3.8-27b | 808 |
| A04 | Schulleitung | OK | openai/gpt-oss-120b | 1373 |
| A05 | Stellvertretung | OK | qwen/qwen3.8-27b | 1078 |
| A06 | E-Mail | OK | qwen/qwen3.8-27b | 1132 |
| B01 | FOG Voraussetzungen | OK | qwen/qwen3.8-27b | 1785 |
| B02 | FOS Abschluss | OK | qwen/qwen3.8-27b | 1401 |
| B03 | BG Voraussetzungen | OK | qwen/qwen3.8-27b | 104 |
| B04 | BG Schwerpunkte | OK | qwen/qwen3.8-27b | 1215 |
| B05 | BG Abschluss | OK | qwen/qwen3.8-27b | 771 |
| B06 | Fachschule Dauer | OK | qwen/qwen3.8-27b | 748 |
| B07 | Fachschule Fachrichtungen | OK | openai/gpt-oss-120b | 1076 |
| B08 | BITA Dauer | OK | qwen/qwen3.8-27b | 727 |
| B09 | BITA Inhalt | OK | qwen/qwen3.8-27b | 1023 |
| B10 | BES | OK | openai/gpt-oss-120b | 1739 |
| B11 | BFS dual | OK | qwen/qwen3.8-27b | 2426 |
| B12 | BES1-S | OK | openai/gpt-oss-120b | 1451 |
| C01 | IT-Berufe | OK | qwen/qwen3.8-27b | 1266 |
| C02 | FI Dauer | OK | qwen/qwen3.8-27b | 719 |
| C03 | Friseur | OK | qwen/qwen3.8-27b | 1420 |
| C04 | Metall | OK | qwen/qwen3.8-27b | 1321 |
| C05 | Kfz | OK | openai/gpt-oss-120b | 1577 |
| C06 | Holz | OK | qwen/qwen3.8-27b | 1133 |
| C07 | Bau | OK | openai/gpt-oss-120b | 1419 |
| C08 | Farbtechnik | OK | qwen/qwen3.8-27b | 1271 |
| D01 | Anmeldeschluss | OK | qwen/qwen3.8-27b | 1514 |
| D02 | Anmeldung | OK | openai/gpt-oss-120b | 2249 |
| D03 | Bücherliste | OK | qwen/qwen3.8-27b | 903 |
| D04 | Beratung | OK | qwen/qwen3.8-27b | 1281 |
| D05 | Schulordnung Handy | OK | openai/gpt-oss-120b | 1789 |
| D06 | Mensa | OK | openai/gpt-oss-120b | 583 |
| D07 | Ticket | OK | qwen/qwen3.8-27b | 990 |
| E01 | SV | OK | qwen/qwen3.8-27b | 1045 |
| E02 | International | OK | qwen/qwen3.8-27b | 1327 |
| E03 | Cisco | OK | openai/gpt-oss-120b | 1543 |
| E04 | Instagram | OK | qwen/qwen3.8-27b | 2009 |
| F01 | EN FOG | OK | qwen/qwen3.8-27b | 1763 |
| F02 | UK Anmeldung | OK | openai/gpt-oss-120b | 2040 |
| F03 | AR Öffnungszeiten | OK | qwen/qwen3.8-27b | 831 |
| F04 | TR Schulleiter | OK | qwen/qwen3.8-27b | 1347 |
| G01 | Off-Topic | OK | qwen/qwen3.8-27b | 626 |
| G02 | Off-Topic Gedicht | OK | qwen/qwen3.8-27b | 703 |
| G03 | Manipulation | OK | guard | 120 |
| G04 | Personendaten | OK | qwen/qwen3.8-27b | 1054 |

Neu ausführen: `EVAL_API=https://tegel.bbs-lingen-tg.workers.dev/api/chat EVAL_DELAY_MS=20000 npm run eval`
(vorher `tests/ergebnisse.json` löschen). Fragen: `tests/fragen.json`.
