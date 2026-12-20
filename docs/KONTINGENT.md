# Wie viele Fragen schafft Tegel am Tag? – und wie man das erweitert

Stand: 20.12.2026 · Alle Konten laufen auf Andre (menke@bbs-lingen-tg.eu), **alles gratis**.

## So arbeitet Tegel

Jede Frage geht nacheinander an die folgenden Stellen, bis eine antwortet:

| Reihenfolge | Anbieter | Gratis pro Tag (ca.) | Tempo | Bemerkung |
|---|---|---|---|---|
| 1 | **Groq** – Qwen 3.8 / gpt-oss | ca. **100–150 Antworten** (je Modell ~100 Anfragen bzw. 200.000 Tokens; 8.000 Tokens/Minute) | ~1 s | beste Antworten |
| 2 | **Cloudflare Workers AI** – Llama 3.3 | ca. **70–100 Antworten** (10.000 „Neurons“/Tag) | ~4 s | läuft im selben Konto wie der Server |
| 3 | **OpenRouter** – Gratis-Modelle | **50 Anfragen** (ohne Einzahlung) | 5–20 s | oft überlastet, nur Reserve |
| 4 | Groq – kleines Modell | weitere ~100 Anfragen | <1 s | einfachere Antworten |
| 5 | **Suchmodus** | **unbegrenzt** | sofort | zeigt die passenden Fundstellen ohne KI |

Dazu kommt der **Antwortspeicher**: Wird dieselbe Frage innerhalb von 24 Stunden noch einmal gestellt, kommt die Antwort
aus dem Speicher – das kostet **kein** Kontingent. Bei einer Schule sind viele Fragen gleich („Wann ist das Büro offen?“).

**Zusammen: ca. 200–300 KI-Antworten pro Tag, danach Suchmodus.** Die Tageskontingente werden nachts (UTC) zurückgesetzt.

## Wie viel wird gebraucht?

- Normalbetrieb (1.600–1.800 Schüler:innen + Interessierte): geschätzt **20–150 Fragen/Tag** → reicht gratis.
- Startwoche, Infotag, Anmeldephase (Jan./Feb.): geschätzt **300–500 Fragen/Tag** → an Spitzentagen kommt ein Teil
  aus dem Suchmodus. Dann lohnt eine der Erweiterungen unten.
- Der große Antworttest (45 Fragen) verbraucht etwa ein Drittel eines Tageskontingents – kein Problem.

## Wo sehe ich den Verbrauch?

| Wo | Was |
|---|---|
| **Groq:** console.groq.com → *Usage* bzw. *Settings → Limits* | Anfragen/Tokens pro Tag, eigene Limits |
| **Cloudflare:** dash.cloudflare.com → *Workers & Pages* → **tegel** → *Metrics* | Anzahl der Aufrufe (= ungefähr Anzahl Fragen) |
| **Cloudflare:** → *AI* → *Workers AI* | verbrauchte Neurons pro Tag |
| **OpenRouter:** openrouter.ai → *Activity* | Anfragen über OpenRouter |

## Erweitern – von billig nach komfortabel

| Option | Kosten | Wirkung | Aufwand |
|---|---|---|---|
| **A. OpenRouter: einmalig 10 $ Guthaben** (auf dem Tegel-Konto) | **einmalig ca. 9 €** – das Guthaben wird **nicht** verbraucht, Tegel nutzt nur Gratis-Modelle | 50 → **1.000 Gratis-Anfragen/Tag** | 5 Min. – openrouter.ai → *Credits* → *Add credits* |
| **B. OVHcloud AI Endpoints** (EU, Frankreich) | ca. **5–8 €/Monat** bei 300 Fragen/Tag | praktisch unbegrenzt, EU-Datenschutz, kein Training | 15 Min. – Konto + Schlüssel als Secret `OVH_AI_TOKEN` (steht in der Kette schon an 1. Stelle) |
| **C. Groq „Developer“-Tarif** (Kreditkarte, nutzungsabhängig) | Cent-Beträge pro 100 Fragen | höhere Limits bei Groq | 5 Min. im Groq-Konto |
| **D. Cloudflare Workers Paid** | 5 $/Monat | mehr Workers-AI-Kontingent | 2 Min. im Cloudflare-Konto |
| **E. SambaNova** (gratis) | 0 € | +40 Anfragen/Tag | 5 Min. – Secret `SAMBANOVA_API_KEY` |

**Empfehlung:** Für den Normalbetrieb reicht gratis. Vor der Anmeldephase **Option A** (einmalig, kein Abo).
Wenn die Schule es dauerhaft und datenschutzfreundlich will: **Option B** (EU-Anbieter).
Jede Option ist nur ein neuer Schlüssel bei GitHub (Secrets) + einmal „Server aktualisieren“ – am Code ändert sich nichts.
