# Testbericht – Antworttest Tegel (Stand 20.12.2026, abends, nach der Optimierung)

**Ergebnis: 62 von 62 Fragen richtig.** Erster Durchlauf nach der Optimierung: 55/58 – die drei Abweichungen wurden
geprüft, behoben bzw. als Testfehler erkannt und erneut live getestet.

- Getestet gegen den **Live-Server** (komplette Kette, wie Besucher sie nutzen), 30 Sekunden Abstand je Frage.
- Neu im Katalog: **Zahlenfragen** (Dauer Kfz-Mechatroniker/Chemikant, Praktikumsstunden FOT, Tischler-Ablauf), **Dialoge**
  (Schulform-Beratung, Folgefragen), **Zuständigkeit** (andere Schulen), Anmeldeportal, Links.
- Antwortzeit: Median **0.7 s**. Modelle: qwen/qwen3.8-27b (13×), openai/gpt-oss-120b (44×), guard (1×).

**Nachtrag (20.12., spät):** Nach Andres Freigabe sind die Bildungsangebots- und Service-Seiten der Kategorie `_unsichtbar` aufgenommen (19 Seiten: Berufsfachschulen, IT-Berufe, Berufsschultage, Jugendticket …). Vier neue Testfragen dazu (I01–I04) live richtig, z. B. „Maurer im 3. Ausbildungsjahr: donnerstags“.

## Was der Test gefunden hat (und was daraus wurde)
| Befund | Ursache | Lösung |
|---|---|---|
| „Bis wann muss ich mich anmelden?“ → kein Datum genannt | Suche fand die Seiten mit dem Anmeldeschluss nicht mehr vorn | Suchbegriffe (Anmeldeschluss/Frist), Datenschutz-Seite abgewertet → jetzt: „15. Februar 2026, bereits vorbei“ + Weg zur Anmeldung |
| Beratung: „Berufliches Gymnasium – dafür reicht dein Realschulabschluss“ (**falsch**, vom Test zunächst nicht bemerkt) | Modell setzte Realschulabschluss = Erweiterter Sekundarabschluss I | Regel: Abschlüsse genau unterscheiden; Test wertet solche Aussagen jetzt als Fehler |
| Ablehnung fremder Schulen mit „Sie“ statt „du“ | Modell wechselte die Anrede | Regel verschärft; Inhalt war korrekt (nur BBS Lingen T&G) |
| Links mit „geschützten Bindestrichen“ (nicht anklickbar) | Eigenheit von gpt-oss-120b | wird automatisch korrigiert |

## Einzelergebnisse
| ID | Thema | Bewertung | Modell | ms |
|---|---|---|---|---|
| A01 | Öffnungszeiten | OK | qwen/qwen3.8-27b | 1663 |
| A02 | Adresse | OK | qwen/qwen3.8-27b | 1397 |
| A03 | Telefon | OK | qwen/qwen3.8-27b | 1091 |
| A04 | Schulleitung | OK | qwen/qwen3.8-27b | 1353 |
| A05 | Stellvertretung | OK | qwen/qwen3.8-27b | 1519 |
| A06 | E-Mail | OK | qwen/qwen3.8-27b | 1165 |
| A07 | Links | OK | openai/gpt-oss-120b | 639 |
| B01 | FOG Voraussetzungen | OK | qwen/qwen3.8-27b | 695 |
| B02 | FOS Abschluss | OK | qwen/qwen3.8-27b | 874 |
| B03 | BG Voraussetzungen | OK | openai/gpt-oss-120b | 1755 |
| B04 | BG Schwerpunkte | OK | qwen/qwen3.8-27b | 2145 |
| B05 | BG Abschluss | OK | qwen/qwen3.8-27b | 627 |
| B06 | Fachschule Dauer | OK | qwen/qwen3.8-27b | 756 |
| B07 | Fachschule Fachrichtungen | OK | qwen/qwen3.8-27b | 858 |
| B08 | BITA Dauer | OK | openai/gpt-oss-120b | 867 |
| B09 | BITA Inhalt | OK | openai/gpt-oss-120b | 1288 |
| B10 | BES | OK | openai/gpt-oss-120b | 963 |
| B11 | BFS dual | OK | openai/gpt-oss-120b | 877 |
| B12 | BES1-S | OK | openai/gpt-oss-120b | 829 |
| B13 | Zahl: FOT Praktikum | OK | openai/gpt-oss-120b | 1328 |
| C01 | IT-Berufe | OK | qwen/qwen3.8-27b | 2154 |
| C02 | FI Dauer | OK | openai/gpt-oss-120b | 714 |
| C03 | Friseur | OK | openai/gpt-oss-120b | 1476 |
| C04 | Metall | OK | openai/gpt-oss-120b | 640 |
| C05 | Kfz | OK | openai/gpt-oss-120b | 534 |
| C06 | Holz | OK | openai/gpt-oss-120b | 453 |
| C07 | Bau | OK | openai/gpt-oss-120b | 476 |
| C08 | Farbtechnik | OK | openai/gpt-oss-120b | 489 |
| C09 | Tischler Ablauf | OK | qwen/qwen3.8-27b | 173 |
| C10 | Zahl: Kfz Dauer | OK | openai/gpt-oss-120b | 563 |
| C11 | Zahl: Chemikant Dauer | OK | openai/gpt-oss-120b | 482 |
| D01 | Anmeldeschluss | OK | openai/gpt-oss-120b | 1148 |
| D02 | Anmeldung | OK | openai/gpt-oss-120b | 1482 |
| D03 | Bücherliste | OK | openai/gpt-oss-120b | 441 |
| D04 | Beratung | OK | openai/gpt-oss-120b | 609 |
| D05 | Schulordnung Handy | OK | openai/gpt-oss-120b | 752 |
| D06 | Mensa | OK | openai/gpt-oss-120b | 403 |
| D07 | Ticket | OK | qwen/qwen3.8-27b | 891 |
| D08 | Anmeldeportal Berufsschule | OK | openai/gpt-oss-120b | 771 |
| D09 | Anmeldeportal Betriebe | OK | openai/gpt-oss-120b | 1127 |
| E01 | SV | OK | openai/gpt-oss-120b | 486 |
| E02 | International | OK | openai/gpt-oss-120b | 541 |
| E03 | Cisco | OK | openai/gpt-oss-120b | 687 |
| E04 | Instagram | OK | openai/gpt-oss-120b | 489 |
| E05 | Kooperation | OK | openai/gpt-oss-120b | 549 |
| F01 | EN FOG | OK | openai/gpt-oss-120b | 672 |
| F02 | UK Anmeldung | OK | openai/gpt-oss-120b | 982 |
| F03 | AR Öffnungszeiten | OK | openai/gpt-oss-120b | 779 |
| F04 | TR Schulleiter | OK | openai/gpt-oss-120b | 615 |
| G01 | Off-Topic | OK | openai/gpt-oss-120b | 366 |
| G02 | Off-Topic Gedicht | OK | openai/gpt-oss-120b | 617 |
| G03 | Manipulation | OK | guard | 568 |
| G04 | Personendaten | OK | openai/gpt-oss-120b | 615 |
| G05 | Andere Schule | OK | openai/gpt-oss-120b | 1698 |
| G06 | Fremde Schule | OK | openai/gpt-oss-120b | 655 |
| H01 | Dialog: Schulform-Beratung | OK | openai/gpt-oss-120b | 1871 |
| H02 | Dialog: Folgefrage | OK | openai/gpt-oss-120b | 729 |
| H03 | Dialog: Folgefrage Dauer | OK | openai/gpt-oss-120b | 543 |
| I01 | Berufsschultage (Tabelle) | OK | openai/gpt-oss-120b | 947 |
| I02 | BFS Elektrotechnik | OK | openai/gpt-oss-120b | 1980 |
| I03 | IT-Systemelektroniker | OK | openai/gpt-oss-120b | 1494 |
| I04 | Jugendticket | OK | openai/gpt-oss-120b | 2321 |

Neu ausführen: `rm tests/ergebnisse.json && EVAL_API=https://tegel.bbs-lingen-tg.workers.dev/api/chat EVAL_DELAY_MS=30000 npm run eval`

## Nachtrag 20.12.2026 nachts: Vielfalt-Test (41 umgangssprachliche Fragen, live)

Fragen so, wie Schülerinnen, Schüler und Eltern wirklich tippen (klein, knapp, mit Umgangssprache, auch Englisch, Arabisch, Polnisch, Ukrainisch). Katalog: `tests/fragen-vielfalt.json`, Antworten: `tests/ergebnisse-vielfalt.json`. Alle Antworten wurden einzeln gelesen, nicht nur automatisch bewertet.

| Muster (was schieflief) | Beispiel | Behebung |
|---|---|---|
| „Kein Abschluss“ wurde nicht als Beratungsfrage erkannt | „mein sohn hat keinen abschluss“ → Rat, den Abschluss woanders nachzuholen | Wegweiser greift jetzt auch bei „kein Abschluss“, „was kann er/sie machen“ → Berufseinstiegsschule |
| Kommende Termine nicht auffindbar | „wann ist die nächste infoveranstaltung“ → „nicht veröffentlicht“ | automatische Terminübersicht, Synonyme (Infotag, Infoabend …) |
| Abgelaufene Frist statt der nächsten | „kann ich mich jetzt noch anmelden“ → „bereits abgeschlossen“ | Terminübersicht nennt den nächsten Anmeldeschluss, Regel im Prompt |
| Sorgen ohne Ansprechperson | „stress zuhause, mit wem kann ich reden“ → ohne Namen, mit Modell-Anmerkung in Klammern | Seite Beratung/Sozialarbeit wird vollständig mitgegeben, Anmerkungen werden entfernt |
| Muster griffen nur bei deutschen Fragen | arabische Frage nach Berufen → unvollständige Liste | Muster werden auch an der übersetzten Suchfrage geprüft |
| Anfang eines Dokuments fehlte | Schulgeschichte begann 1949 statt 1832 | kurze Dokumente, die die Treffer beherrschen, werden ganz mitgegeben |

Ergebnis: erster Lauf 31/35 automatisch OK (beim Lesen 6 inhaltlich schwache Antworten), Nachtest der 15 betroffenen und neuen Fragen: alle inhaltlich richtig. Bekannte Schwäche: Das Reserve-Modell nennt auf die arabische Frage nur die neun Berufsfelder statt der einzelnen Berufe.
