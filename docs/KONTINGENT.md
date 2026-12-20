# Wie viele Fragen schafft Tegel am Tag? – und wie man das erweitert

Stand: 20.12.2026 · Alle Konten laufen auf Andre (menke@bbs-lingen-tg.eu), **alles gratis**.

## Aktuelles Kontingent jederzeit live ansehen

👉 **https://tegel.bbs-lingen-tg.workers.dev/api/kontingent** – zeigt die echten Tagesgrenzen und Restmengen direkt von
Groq und OpenRouter (alle 10 Minuten aktualisiert, keine Schlüssel sichtbar).

**Gemessen am 20.12.2026, 14:16 Uhr** (nach dem großen Antworttest):

| Anbieter / Modell | Grenze | übrig | Zurücksetzen |
|---|---|---|---|
| Groq – Qwen 3.8 (Hauptmodell) | **100 Anfragen/Tag**, 8.000 Tokens/Minute | 59 | in ~10 Std. (gleitend über 24 Std.) |
| Groq – gpt-oss-20b (Reserve) | 100 Anfragen/Tag, 8.000 Tokens/Minute | 99 | – |
| Groq – gpt-oss-120b (zweites Modell) | 100 Anfragen/Tag | – | – |
| OpenRouter | **Gratis-Konto ohne Einzahlung → 50 Anfragen/Tag**, 20/Minute; Guthaben-Limit 0 $, verbraucht 0 $ | – | täglich |
| Cloudflare Workers AI | 10.000 Neurons/Tag (≈ 70–100 Antworten) | im Cloudflare-Dashboard | täglich 01:00 Uhr |

→ Der Antworttest mit 45 Fragen hat **ca. 40 Anfragen** beim Groq-Hauptmodell verbraucht – also rund 40 % von dessen
Tagesgrenze, aber nur einen kleinen Teil der ganzen Kette. Kein Problem; Tests am besten nicht mehrmals am selben Tag.

### Nachtrag 20.12.2026 (abends): Was die Grenzen in der Praxis bedeuten

- **Groq Qwen 3.8 (Hauptmodell):** zusätzlich nur **1.000 Ausgabe-Tokens pro Minute** (gemessen) → etwa **eine Antwort pro Minute**.
  Kommen mehrere Fragen gleichzeitig, übernimmt automatisch das zweite Groq-Modell (gpt-oss-120b), danach Cloudflare.
- Alle Groq-Modelle: **8.000 Tokens pro Minute** für Frage + Wissens-Abschnitte + Antwort. Eine Frage braucht ca. 5.000 →
  ebenfalls etwa eine Frage pro Minute und Modell. Tegel schickt deshalb seit heute weniger, dafür zusammenhängende Abschnitte mit.
- Die Seite `/api/kontingent` zeigt jetzt alle drei Groq-Modelle und unter **„letzteFehler“** die letzten Ablehnungen der
  Anbieter (nur deren Meldung, keine Chat-Inhalte). Steht dort nichts, läuft alles normal.

## So arbeitet Tegel

Jede Frage geht nacheinander an die folgenden Stellen, bis eine antwortet:

| Reihenfolge | Anbieter | Gratis pro Tag (ca.) | Tempo | Bemerkung |
|---|---|---|---|---|
| 1 | **Groq** – Qwen 3.8 / gpt-oss-120b | **ca. 40 Antworten je Modell**: Die Grenze sind 200.000 Tokens pro Tag und Modell (gemessen 20.12.2026), eine Antwort braucht ca. 4.900. Dazu 8.000 Tokens/Minute → bei Andrang ca. 1 Frage/Minute je Modell | ~1 s | beste Antworten |
| 2 | **Cloudflare Workers AI** – Llama 3.3 | ca. **70–100 Antworten** (10.000 „Neurons“/Tag) | ~4 s | läuft im selben Konto wie der Server; lässt bei langen Listen gelegentlich einen Eintrag weg |
| 3 | **OpenRouter** – Gratis-Modelle | **50 Anfragen** (ohne Einzahlung) | 5–20 s | oft überlastet, nur Reserve |
| 4 | **Suchmodus** | **unbegrenzt** | sofort | zeigt die passenden Fundstellen ohne KI |

Das kleine Modell gpt-oss-20b ist seit dem 20.12.2026 **nicht mehr** in der Kette: Es hat im Test Angaben erfunden.

**Bedeutungs-Suche und Workers AI teilen sich ein Kontingent.** Die Bedeutungs-Suche (sie versteht „krank abmelden“ ↔ „Krankmeldung“)
braucht fast nichts (ca. 0,02 Neurons je Frage), läuft aber über dasselbe Cloudflare-Tageskontingent wie das Reserve-Modell Llama.
Ist es aufgebraucht, sucht Tegel bis zum nächsten Tag nur noch nach Wörtern (im Prüflauf 60 % statt 87 % Treffer).
Wer das vermeiden will: Workers Paid (5 $/Monat) oder Option B unten, dann wird Llama kaum noch gebraucht.

Dazu kommt der **Antwortspeicher**: Wird dieselbe Frage innerhalb von 24 Stunden noch einmal gestellt, kommt die Antwort
aus dem Speicher – das kostet **kein** Kontingent. Bei einer Schule sind viele Fragen gleich („Wann ist das Büro offen?“).

**Zusammen: ca. 200 KI-Antworten pro Tag** (Groq 2 × ca. 40, Workers AI ~70–100, OpenRouter 50), **danach Suchmodus.** Groq zählt gleitend über 24 Stunden, Cloudflare und OpenRouter setzen täglich zurück.

## Wie viel wird gebraucht?

- Normalbetrieb (1.600–1.800 Schüler:innen + Interessierte): geschätzt **20–150 Fragen/Tag** → reicht gratis.
- Startwoche, Infotag, Anmeldephase (Jan./Feb.): geschätzt **300–500 Fragen/Tag** → an Spitzentagen kommt ein Teil
  aus dem Suchmodus. Dann lohnt eine der Erweiterungen unten.
- Der große Antworttest (45 Fragen) verbraucht ca. 40 Anfragen beim Groq-Hauptmodell (gemessen) – kein Problem.

## Wo sehe ich den Verbrauch?

| Wo | Was |
|---|---|
| **Live-Anzeige:** https://tegel.bbs-lingen-tg.workers.dev/api/kontingent | Grenzen + Restmengen Groq/OpenRouter |
| **Groq:** console.groq.com → *Usage* bzw. *Settings → Limits* | Anfragen/Tokens pro Tag, eigene Limits |
| **Cloudflare:** dash.cloudflare.com → *Workers & Pages* → **tegel** → *Metrics* | Anzahl der Aufrufe (= ungefähr Anzahl Fragen) |
| **Cloudflare:** → *AI* → *Workers AI* | verbrauchte Neurons pro Tag |
| **OpenRouter:** openrouter.ai → *Activity* | Anfragen über OpenRouter |

## Erweitern – von billig nach komfortabel

| Option | Kosten | Wirkung | Aufwand |
|---|---|---|---|
| **A. OpenRouter: einmalig 10 $ Guthaben** (auf dem Tegel-Konto) | **einmalig ca. 9 €** (danach dauerhaft) – das Guthaben wird **nicht** verbraucht, Tegel nutzt nur Gratis-Modelle | 50 → **1.000 Gratis-Anfragen/Tag** | 5 Min. – openrouter.ai → *Credits* → *Add credits* |
| **B. OVHcloud AI Endpoints** (EU, Frankreich) | **laufend nach Verbrauch** (monatliche Rechnung, kein Einmalbetrag): ca. 1 €/Monat bei wenig Betrieb bis **5–8 €/Monat** bei 300 Fragen/Tag | praktisch unbegrenzt, EU-Datenschutz, kein Training | 15 Min. – Konto + Schlüssel als Secret `OVH_AI_TOKEN` (steht in der Kette schon an 1. Stelle) |
| **C. Groq „Developer“-Tarif** (Kreditkarte, nutzungsabhängig) | Cent-Beträge pro 100 Fragen | höhere Limits bei Groq | 5 Min. im Groq-Konto |
| **D. Cloudflare Workers Paid** | 5 $/Monat | mehr Workers-AI-Kontingent | 2 Min. im Cloudflare-Konto |
| **E. SambaNova** (gratis) | 0 € | +40 Anfragen/Tag | 5 Min. – Secret `SAMBANOVA_API_KEY` |

**Empfehlung:** Für den Normalbetrieb reicht gratis. Vor der Anmeldephase **Option A** (einmalig, kein Abo).
Wenn die Schule es dauerhaft und datenschutzfreundlich will: **Option B** (EU-Anbieter).
Jede Option ist nur ein neuer Schlüssel bei GitHub (Secrets) + einmal „Server aktualisieren“ – am Code ändert sich nichts.

## Was steckt hinter Option B (OVHcloud) – „praktisch unbegrenzt“?

**OVHcloud** ist ein großer **französischer Cloud-Anbieter** (Rechenzentren in Frankreich/EU). Sein Dienst
**„AI Endpoints“** stellt dieselben offenen KI-Modelle bereit wie die Gratis-Anbieter (z. B. gpt-oss-120b, Qwen, Llama) –
aber als **bezahlter Dienst mit Rechnung**:

- **Ohne Schlüssel** (so nutzt Tegel OVH heute als letzte Reserve): nur **2 Anfragen pro Minute** – kaum der Rede wert.
- **Mit Schlüssel:** bis zu **400 Anfragen pro Minute**. Das erreicht eine Schule nie → deshalb „praktisch unbegrenzt“.
  Es gibt **kein Tageslimit**; man zahlt **pro Nutzung** (pro verarbeitetem Text, „Token“).
- **Kosten:** Bei ca. 300 Fragen am Tag etwa **5–8 € im Monat**, bei 50 Fragen am Tag entsprechend nur gut 1 €.
  Man kann in der OVH-Konsole ein **Ausgabenlimit** setzen, damit es nie teurer wird als gewollt.
- **Datenschutz:** EU-Anbieter, **kein Training** mit den Eingaben, Auftragsverarbeitungsvertrag (AVV) online abschließbar →
  die sauberste Lösung für eine Schule mit minderjährigen Nutzer:innen.
- **Einrichtung (ca. 15 Min.):** Konto bei ovhcloud.com → „Public Cloud“-Projekt anlegen (Zahlungsmittel nötig) →
  *AI Endpoints* → API-Schlüssel erzeugen → bei GitHub als Secret **`OVH_AI_TOKEN`** speichern → Actions →
  „Server aktualisieren“. Tegel nutzt OVH dann automatisch **als Erstes** (steht in der Kette schon an Platz 1),
  Groq/Cloudflare/OpenRouter bleiben als Reserve.

Kurz: **Gratis-Kette = begrenzte Tagesmengen, 0 €. OVH mit Schlüssel = keine Tagesgrenze, ein paar Euro im Monat, EU.**
