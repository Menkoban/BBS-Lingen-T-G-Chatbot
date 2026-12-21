# Recherche: Vermittler, Gateways und Plattformen (Stand 21.12.2026)

Rechenbasis überall: **5.000 Eingabe-Token + 500 Ausgabe-Token je Antwort**.
Belegstatus: ✅ = offiziell belegt (heute auf Anbieterseite oder per Live-API gelesen) · 🟡 = nur Drittquelle · ❓ = nicht herausgefunden · 🧮 = eigene Rechnung/Schätzung.

---

## 0. Kurzfazit

1. **Der größte kostenlose Zugewinn liegt im eigenen Cloudflare-Konto:** Das Reserve-Modell Llama 3.3 70B schafft nur ca. **42 Antworten/Tag**; Gemma 4 26B schafft **169**, GLM-4.7-Flash **219**, Qwen3-30B-A3B **261** aus denselben 10.000 Neuronen.
2. **Leere Antworten bei Gemma 4:** Cloudflare zeigt in einem eigenen Beispiel den Schalter `chat_template_kwargs: { enable_thinking: false }` und liest die Antwort aus `choices[0].message.content` (nicht aus `response`). Das ist sehr wahrscheinlich die Lösung – muss aber noch getestet werden.
3. **Neuer echter Gratis-Vermittler:** Requesty (200 Anfragen/Tag, keine Kreditkarte, laut eigener Seite). Die Gratis-Modelle dort stammen aber von NVIDIA (nur Testbetrieb) und Google – datenschutzrechtlich schwach.
4. **Kein Förderprogramm** von Cloudflare erhöht das Workers-AI-Kontingent für eine deutsche Schule.
5. **Alles andere** (Vercel, Hugging Face, Pollinations, Puter, Kilo, OpenCode Zen, Ollama Cloud, Oracle, Colab) ist für diesen Zweck ungeeignet oder bringt kaum etwas – Details unten.

---

## 1. OpenRouter

| Punkt | Ergebnis | Beleg |
|---|---|---|
| Gratis-Limit ohne Einzahlung | **20 Anfragen/Minute, 50 Anfragen/Tag** für alle `:free`-Modelle zusammen | ✅ https://openrouter.ai/docs/api-reference/limits |
| Mit ≥ 10 $ jemals gekauft (faktisch ab 9) | 20/Minute, **1.000/Tag** | ✅ gleiche Seite |
| Mehr Gratis-Anfragen ohne Zahlung? | **Nein.** „Making additional accounts or API keys will not affect your rate limits“. Neu: zusätzliche, nicht bezifferte Begrenzung für neue Konten („new accounts are limited to …“). | ✅ gleiche Seite |
| Guthaben-Falle | Bei negativem Guthaben gibt es Fehler 402 **auch für Gratis-Modelle** | ✅ gleiche Seite |
| Eigene Schlüssel (BYOK) | Bringt keine Gratis-Inferenz, nur Gebührenfreiheit bis 25.000 $/Monat | ✅ https://openrouter.ai/docs/faq |
| Produktivnutzung | Gratis-Modelle „are usually not suitable for production use“ (Hinweis, kein Verbot) | ✅ https://openrouter.ai/docs/faq |
| Was OpenRouter speichert | Keine Prompts/Antworten (außer Opt-in), nur Metadaten | ✅ https://openrouter.ai/docs/guides/privacy/data-collection |
| Privacy-Schalter | Getrennte Schalter für Gratis- und Bezahlmodelle: Anbieter, die mit Eingaben trainieren, ausschließen. Zero-Data-Retention je Anfrage mit `provider.zdr: true`. | ✅ https://openrouter.ai/docs/features/privacy-and-logging |
| EU-Verarbeitung | `eu.openrouter.ai` nur für Business/Enterprise | ✅ gleiche Seite |
| Mindestalter Kontoinhaber | 18 Jahre (betrifft den Betreiber, nicht die Schüler) | 🟡 Suchergebnis-Auszug von openrouter.ai/terms |

### Aktuelle `:free`-Modelle (Live-API, 21.12.2026) ✅ https://openrouter.ai/api/v1/models

| Modell | Tatsächlicher Anbieter dahinter | Einschätzung für Tegel |
|---|---|---|
| `google/gemma-4-31b-it:free` | **Google AI Studio** | gutes Deutsch; aber Googles Gratis-Stufe (Training, EU-Einschränkung laut vorhandener Recherche) |
| `google/gemma-4-26b-a4b-it:free` | **Google AI Studio** | wie oben |
| `z-ai/glm-5.3:free` | Decart | stark; Datenumgang ❓ |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | NVIDIA (Verfügbarkeit heute 0 %) | nur Testbetrieb |
| `nvidia/nemotron-3.5-super-vl:free`, `nvidia/nemotron-3.5-lightning:free`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | NVIDIA | nur Testbetrieb, NVIDIA protokolliert |
| `prime-intellect/intellect-4:free` (neu) | PrimeIntellect | Deutsch ❓ |
| `recursive/flint-v1.1:free` (neu), `liquid/lfm-3-1.7b:free` (neu), `scaledown/toolcall(-fast):free` (neu) | jeweils Hersteller | Programmier-/Werkzeug-Modelle, für deutsche Auskünfte ungeeignet |
| `openrouter/free` | automatischer Verteiler | Modell nicht steuerbar |

Anbieter je Modell: ✅ https://openrouter.ai/api/v1/models/{modell}/endpoints

**Widerspruch / Risiko:** Die beiden Gemma-Gratis-Modelle laufen über Google AI Studio. Wer in OpenRouter den Schalter „Anbieter, die trainieren dürfen“ für Gratis-Modelle ausschaltet, verliert sie möglicherweise (❓ nicht getestet). Die Aussage der Recherche vom 18.12. („Training-Provider ausschalten“) bleibt richtig, kann aber die Auswahl stark verkleinern.

**Änderung gegenüber 18.12.:** Limits unverändert. Neue Gratis-Modelle: intellect-4, flint-v1.1, lfm-3-1.7b, toolcall, nemotron-3.5-lightning, nemotron-3-nano-omni.

---

## 2. Cloudflare

### 2.1 Workers AI – Neuronen je Modell und Antworten pro Tag

Quelle aller Neuronen-Werte: ✅ https://developers.cloudflare.com/workers-ai/platform/pricing/ – Gratis: 10.000 Neuronen/Tag, Reset 00:00 UTC. Rechnung 🧮: `5.000 × Eingabe/1 Mio. + 500 × Ausgabe/1 Mio.`

| Modell | Neuronen je 1 Mio. Eingabe / Ausgabe | Neuronen je Antwort | **Antworten/Tag** | Bemerkung |
|---|---|---|---|---|
| `@cf/ibm-granite/granite-4.0-h-micro` | 1.542 / 10.158 | 12,8 | 782 | sehr kleines Modell, Deutschqualität fraglich |
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | 4.119 / 34.868 | 38,0 | 263 | 8B, schwaches Deutsch, erfindet eher |
| `@cf/qwen/qwen3-30b-a3b-fp8` | 4.625 / 30.475 | 38,4 | **261** | Nachdenk-Modell, Kontext nur 32.000 Token; Deutsch ordentlich (ungetestet) |
| `@cf/zai-org/glm-4.7-flash` | 5.500 / 36.400 | 45,7 | **219** | „100+ Sprachen“, Nachdenk-Modell |
| `@cf/google/gemma-4-26b-a4b-it` | 9.091 / 27.273 | 59,1 | **169** | bestes Deutsch in dieser Preisklasse, Nachdenk-Modell |
| `@cf/openai/gpt-oss-20b` | 18.182 / 27.273 | 104,5 | 96 | laut Projekt bereits aussortiert (erfand Angaben) |
| `@cf/meta/llama-4-scout-17b-16e-instruct` | 24.545 / 77.273 | 161,4 | 62 | |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | 31.876 / 50.488 | 184,6 | 54 | sehr gutes Deutsch, aber teuer |
| `@cf/openai/gpt-oss-120b` | 31.818 / 68.182 | 193,2 | 52 | |
| **`@cf/meta/llama-3.3-70b-instruct-fp8-fast` (heute im Einsatz)** | 26.668 / 204.805 | 235,7 | **42** | |
| `@cf/nvidia/nemotron-3-120b-a12b` | 45.455 / 136.364 | 295,5 | 34 | |
| `@cf/qwen/qwen3.8-27b` | 40.909 / 290.909 | 350,0 | 29 | |
| `@cf/moonshotai/kimi-k2.5` | 54.545 / 272.727 | 409,1 | 24 | |

Nur mit Bezahl-Tarif (im Gratis-Tarif gesperrt): glm-5.2, glm-5.3, glm-5.3-flash, kimi-k2.6, kimi-k2.7-code, deepseek-v4*, inkling-2-small. ✅ Preisseite (Markierung „Paid“) und https://developers.cloudflare.com/changelog/ (Eintrag 28.07.2026: glm-4.7-flash, gemma-4-26b und nemotron-3-120b bleiben gratis nutzbar).

**Wichtig:** Bei Nachdenk-Modellen zählen die Nachdenk-Token als Ausgabe. Bleibt das Nachdenken an und verbraucht z. B. 1.000 statt 500 Ausgabe-Token, sinken die Werte auf Gemma 137, GLM 156, Qwen3-30B 187 Antworten/Tag 🧮.

**Bewertung:** Sparsamstes Modell mit *gutem* Deutsch ist **Gemma 4 26B (169/Tag)**. GLM-4.7-Flash (219/Tag) und Qwen3-30B-A3B (261/Tag) sind sparsamer, ihre Deutschqualität muss aber erst getestet werden. Gewinn gegenüber Llama 3.3 70B: **+127 bis +219 Antworten/Tag**.

**Korrektur zur Recherche vom 18.12.:** Dort stehen 147 (Gemma) bzw. 195 (GLM) – gerechnet mit 6.000 Eingabe-Token. Mit 5.000 sind es 169 bzw. 219. Das Modell qwen3-30b-a3b-fp8 fehlte dort.

### 2.2 Kosten des Embedding-Modells bge-m3

`@cf/baai/bge-m3`: 1.075 Neuronen je 1 Mio. Token ✅ (Preisseite). 🧮 Eine Frage mit 30 Token = **0,03 Neuronen**; 1.000 Fragen/Tag ≈ 32 Neuronen. Einmaliges Einlesen von z. B. 500 Textstücken × 400 Token ≈ 215 Neuronen. → **vernachlässigbar**.

### 2.3 Warum „Thinking“-Modelle leere Antworten liefern – und wie man das Nachdenken abstellt

| Befund | Beleg |
|---|---|
| Gemma 4 26B und GLM-4.7-Flash sind als „Reasoning: Yes“ markiert. Beide Modellseiten führen den Parameter `chat_template_kwargs` (Objekt) **ohne Beschreibung**. Kein `reasoning_effort` bei diesen beiden Modellen. | ✅ https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/ · ✅ https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/ |
| **Offizielles Cloudflare-Beispiel** mit Gemma 4 26B: `env.AI.run("@cf/google/gemma-4-26b-a4b-it", { messages, chat_template_kwargs: { enable_thinking: false } })`, Antwort aus **`result.choices[0].message.content`**; das Beispiel prüft ausdrücklich auf eine leere Antwort. | ✅ https://developers.cloudflare.com/stream/examples/summarize-videos-with-workers-ai/ |
| Antwortformat dieser Modelle ist das OpenAI-Format (`choices[]`, `usage`), **nicht** das alte Feld `response`. | ✅ Modellseiten (Ausgabe-Schema) |
| Kimi K2.5 nutzte `chat_template_kwargs.enable_thinking` und lieferte das Nachdenken in `reasoning_content`; Kimi K2.6 nutzt `chat_template_kwargs.thinking` und das Feld `reasoning`. → Der Schalter-Name ist **je Modell verschieden**. | ✅ https://developers.cloudflare.com/changelog/ (Eintrag 20.04.2026, Kimi K2.6) |
| Erfahrungsbericht: Mit kleinem `max_tokens` (180) verbrauchte Gemma 4 alles fürs Nachdenken → leerer Inhalt; mit 2.048 ging es. Antwort in `choices[0].message.content` lesen, nicht `.reasoning`/`.response`. | 🟡 https://dev.to/dannwaneri/cloudflare-deprecated-my-production-model-the-recommended-upgrade-costs-4m-tokens-gemma-4-moe-3hd7 |
| Für **GLM-4.7-Flash** gibt es keine offizielle Angabe, welcher Schlüssel in `chat_template_kwargs` wirkt. | ❓ nicht herausgefunden – `enable_thinking: false` ausprobieren |

**Wahrscheinliche Ursachen der leeren Antworten (Hypothese, noch zu testen):** (a) der Worker liest das Feld `response`, die neuen Modelle antworten aber unter `choices[0].message.content`; (b) das Ausgabe-Limit (500 Token) wird vom Nachdenken aufgebraucht.
**Empfohlener Test:** `chat_template_kwargs: { enable_thinking: false }` + `max_completion_tokens` (statt des veralteten `max_tokens`) + beide Felder auslesen (`choices[0].message.content`, ersatzweise `response`).

### 2.4 Programme, die das Kontingent gratis erhöhen

| Programm | Ergebnis | Beleg |
|---|---|---|
| Cloudflare for Education | Kein Gratis-Kontingent. Einziges Gratis-Angebot „Project Cybersafe Schools“ (E-Mail-Schutz, DNS-Filter) nur für kleine öffentliche Schulbezirke **in den USA**. | ✅ https://www.cloudflare.com/education/ |
| Project Galileo | Für gefährdete Organisationen (Menschenrechte, Zivilgesellschaft, Journalismus, Demokratie). Schulen nicht genannt. Enthält Business-Plan und Workers, **Workers AI nicht genannt**. | ✅ https://www.cloudflare.com/galileo/ |
| Cloudflare for Startups | Nur gewinnorientierte Firmen; ausdrücklich nicht für Vereine. **Workers AI ist seit 01.12.2026 nicht mehr durch Credits gedeckt.** | ✅ https://www.cloudflare.com/forstartups/ |
| Nonprofit-Schiene (bis 250.000 $) | Bewerbung endete am **01.12.2025**; verlangte 501(c)(3) oder gleichwertig. | ✅ https://blog.cloudflare.com/expanding-startups-for-nonprofits |
| Cloudflare for Students | 1 Jahr Workers-Vorteile, nur USA mit .edu-Adresse | 🟡 Suchergebnis-Auszug von cloudflare.com/students |

→ **Kein nutzbares Programm.**

### 2.5 AI Gateway, KV, Vectorize (Gratis-Grenzen)

| Dienst | Gratis-Grenzen | Beleg |
|---|---|---|
| **AI Gateway** | Caching, Rate-Limiting und Auswertung **kostenlos**. 100.000 Protokolle gesamt (Gateways ab 24.09.2026 nutzen Workers Logs). | ✅ https://developers.cloudflare.com/ai-gateway/reference/pricing/ |
| AI-Gateway-Cache | Nur bei **exakt gleicher Anfrage** (ganzer Anfragetext). Kein Ähnlichkeits-Cache. Standard aus; Laufzeit 60 Sekunden bis 1 Monat; „volatile“. Ob Treffer Neuronen sparen, steht dort nicht (❓, naheliegend ja). | ✅ https://developers.cloudflare.com/ai-gateway/features/caching/ |
| **Workers KV** | 100.000 Lesezugriffe/Tag, **1.000 Schreibzugriffe/Tag**, 1 GB, Schlüssel max. 512 Byte, Wert max. 25 MiB, 1 Schreibzugriff/Sekunde je Schlüssel | ✅ https://developers.cloudflare.com/kv/platform/limits/ |
| **Vectorize** | 30 Mio. abgefragte Vektor-Dimensionen/Monat, 5 Mio. gespeicherte Dimensionen, 100 Indizes. 🧮 Bei 1.024 Dimensionen (bge-m3): max. ca. 4.880 Textstücke; bei 1.000 Textstücken ca. 28.000 Suchen/Monat (≈ 940/Tag). | ✅ https://developers.cloudflare.com/vectorize/platform/pricing/ |

**Bewertung:** Der AI-Gateway-Cache hilft Tegel kaum, weil zwei gleiche Fragen selten exakt dieselbe Anfrage erzeugen. Der **eigene Antwortspeicher in KV** (Schlüssel = bereinigte Frage + Sprache + Wissensstand) ist der richtige Weg; 1.000 neue Einträge/Tag reichen.

### 2.6 Datenschutz Workers AI
Kein Training mit Kundendaten (✅ laut vorhandener Recherche, https://developers.cloudflare.com/workers-ai/platform/data-usage/). Beide Kandidaten tragen „Zero data retention: Yes“ (✅ Modellseiten). Datenstandort: nicht zugesichert.

---

## 3. Weitere Gateways und Plattformen

### 3.1 Echte Gratis-Angebote (dauerhaft, ohne Einzahlung)

| Anbieter | Genaue Limits | Kreditkarte? | Produktiv erlaubt? | Training mit Eingaben | Datenstandort | Urteil | Beleg |
|---|---|---|---|---|---|---|---|
| **Requesty** | **200 Anfragen/Tag**, nur Gratis-Modelle; Anfragen/Minute ❓. Gratis-Modelle heute: `google/gemma-4-31b-it`, `nvidia/nemotron-3-ultra-550b-a55b`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` | Nein („No credit card, no trial timer“) | „production prototypes“ – Dauerbetrieb nicht zugesagt | Requesty selbst: nein. Anbieter dahinter: ❓ (NVIDIA-Gratis = Testbetrieb mit Protokollierung; Gemma vermutlich Google) | Weiterleitung über EU-Infrastruktur auch im Gratis-Tarif; Modelle laufen „US“ bzw. „Global“ | **Bester neuer Fund**, aber nur als hinterer Notnagel; vor Einsatz Anbieter je Modell prüfen | ✅ https://www.requesty.ai/free-models · ✅ https://www.requesty.ai/models/free |
| **Kilo Gateway** | `kilo-auto/free` und `:free`-Modelle; **keine veröffentlichten Zahlen** („share a request allowance“), je Konto bzw. je IP | „No credits required“; Karte ❓ | ❓ | **Ja möglich:** Auto Free „may route your requests to providers that log prompts and outputs and use them to improve their services“ | ❓ | **Nicht empfohlen** (Datenschutz) | ✅ https://kilo.ai/docs/gateway/models-and-providers · ✅ https://kilo.ai/docs/gateway/usage-and-billing |
| **Pollinations** | Schlüssel (`sk_…`) Pflicht. Gratis-Modelle: 20 Anfragen/Minute, **2.000 je 24 Stunden** je Konto – aber nur mit positivem „Quest“- oder Bezahl-Guthaben. Gratis-Textmodelle heute: **nur 4 Community-Modelle** (u. a. ein 0,8B-Modell, weitergereichtes Nemotron) | Nein | ❓ | ❓ (Community-Betreiber) | ❓ | **Ungeeignet** – keine verlässlichen Modelle | ✅ https://github.com/pollinations/pollinations/blob/main/APIDOCS.md · ✅ https://gen.pollinations.ai/text/models?free=true |
| **Vercel AI Gateway** | Monatliches Gratis-Guthaben (**Betrag in der offiziellen Doku nicht genannt**; Drittquellen: 5 $), nur Teilkatalog, niedrigere Limits je Modell (Zahlen nicht veröffentlicht). Gratis-Sprachmodelle heute: nemotron-3.5-lightning-free, flint-v1.1, beam-contributor, toolcall, glyph-cluster | Kann verlangt werden (Fehler `customer_verification_required`: „must add a valid payment method before using free credits“) | kein zeitliches Testangebot | Vercel: nein, speichert keine Inhalte; Anbieter dahinter getrennt | EU-Endpunkt nur Pro/Enterprise | **Bringt nichts** (keine brauchbaren Deutsch-Modelle im Gratis-Teil) | ✅ https://vercel.com/docs/ai-gateway/pricing · /rate-limits · /faq · ✅ https://ai-gateway.vercel.sh/v1/models |
| **Hugging Face ZeroGPU** (eigener Space) | Kostenlose Konten „in good standing“ (E-Mail bestätigt, Konto > 30 Tage): **2 ZeroGPU-Spaces**, nur Gradio. Tageskontingent GPU-Zeit: ohne Anmeldung 2 Minuten, **Gratis-Konto 5 Minuten**, PRO 40 Minuten | Nein | nicht als Dauer-Backend gedacht (Warteschlange) | eigenes Modell, kein Training | USA/EU ❓ | 🧮 5 Minuten ≈ 30–60 Antworten/Tag bei 5–10 Sekunden je Antwort – **nur theoretisch**, ungetestet, Wartezeiten | ✅ https://huggingface.co/docs/hub/spaces-zerogpu |

### 3.2 Kein (nutzbares) Gratis-Angebot

| Anbieter | Stand | Beleg |
|---|---|---|
| **Hugging Face Inference Providers** | Gratis-Konten: **keine** Monats-Credits („None“, Guthabenkauf nötig); PRO 2 $/Monat | ✅ https://huggingface.co/docs/inference-providers/pricing |
| **Hugging Face Spaces (CPU)** | CPU Basic (2 vCPU, 16 GB) kostet zwar 0 $/Stunde, aber **Gradio-/Docker-Spaces anlegen erfordert jetzt einen Bezahl-Plan**; nur statische Spaces sind gratis. Gratis-Hardware schläft bei Nichtnutzung ein. → Kein kostenloser eigener CPU-Endpunkt mehr. | ✅ https://huggingface.co/docs/hub/spaces-overview |
| **GitHub Models** | „As of July 30, 2026, GitHub Models has been fully retired.“ Empfohlene Nachfolger: Azure AI Foundry (bezahlt), GitHub Copilot (anderer Dienst). Kein Gratis-Nachfolger. | ✅ https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models |
| **Ollama Cloud** | Stufe „Pay as you go: 0 $“ enthält **kein** Gratis-Kontingent (Bezahlung je Token); Pro 20 $/Monat. Kein Training mit Eingaben. | ✅ https://ollama.com/pricing · ✅ https://docs.ollama.com/cloud |
| **OpenCode Zen** | Gratis-Modelle (z. B. deepseek-v4.1-flash-free, hy4-flash-free, nemotron-3.5-…-free) – aber: „**Free-tier chat models require OpenCode**; use paid models or Go from other clients.“ → für einen eigenen Bot nicht zulässig. Einige Gratis-Modelle nutzen Daten zur Verbesserung. | ✅ https://opencode.ai/docs/zen.md |
| **Puter.js („user pays“)** | Jeder Nutzer muss sich **mit eigenem Puter-Konto anmelden**; Gratis-Freibetrag je Nutzer nicht beziffert. Mindestalter 13 (bzw. höheres Landesalter ohne Elterneinwilligung); kanadisches Recht (British Columbia); Datenstandort nicht genannt; Bedingungen von 2023. → **Für einen anonymen Schul-Bot mit Minderjährigen ungeeignet** (Kontozwang, Drittland, in Deutschland Einwilligung unter 16). | ✅ https://docs.puter.com/user-pays-model/ · ✅ https://developer.puter.com/pricing/ · ✅ https://puter.com/terms |
| **LLM7** | Startseite nur noch: „One LLM API. Over 50% lower prices.“ Kein Gratis-Kontingent veröffentlicht; aus Gratis-Listen entfernt. | ✅ https://llm7.io/ · 🟡 OmniRoute-Liste (23.11.2026) |
| **Portkey** | Preisseite leitet auf Palo Alto Networks um (offenbar übernommen). War ohnehin nur Gateway mit eigenen Schlüsseln, keine Gratis-Inferenz. | ✅ Weiterleitung von https://portkey.ai/pricing |
| **Poe API** | Nur mit Abo-Punkten („All Poe subscribers can use their existing subscription points“); 500 Anfragen/Minute. Gratis-Nutzung nicht beschrieben. | ✅ https://creator.poe.com/docs/external-applications/openai-compatible-api |
| **Glama Gateway** | Gratis-Kontingent | ❓ nicht herausgefunden (Seite nennt nichts) |
| **„xKiro“** (500.000 Token/Tag laut einer Liste) | Anbieter nicht auffindbar | 🟡 nur OmniRoute-Liste; nicht verwenden |

### 3.3 Eigener Rechner in der Cloud

| Angebot | Stand | Realistisch für 3–10 Sekunden? | Beleg |
|---|---|---|---|
| **Oracle Cloud Always Free (ARM)** | Seit Mitte 2026 **halbiert: 2 Kerne, 12 GB RAM** (1.500 Kern-Stunden, 9.000 GB-Stunden/Monat). Untätige Maschinen können eingezogen werden (7 Tage unter 20 % Auslastung). | **Nein.** 🧮 Eigene Schätzung: Ein 4-Milliarden-Parameter-Modell liest auf 2 ARM-Kernen grob 10–30 Token/Sekunde → 5.000 Eingabe-Token = mehrere Minuten. Nur mit Mini-Kontext (< 500 Token) und Mini-Modell denkbar – Qualität dann unbrauchbar. Kreditkarte bei Anmeldung: ❓ (nach verbreiteter Erfahrung ja). | ✅ https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm · 🟡 https://infoq.com/news/2026/07/oracle-cloud-free-tier-limits/ (Stichtag 15.06.2026) |
| **Google Colab** | Verboten: „file hosting, media serving, or other web service offerings not related to interactive compute with Colab“. | **Unzulässig** als Endpunkt | 🟡 Suchergebnis-Auszug der Colab-FAQ/Terms (https://colab.research.google.com/terms) |
| **Kaggle** | Regeln zum Betrieb als Endpunkt | ❓ nicht herausgefunden; praktisch ungeeignet (Sitzungen enden) |

### 3.4 Förderprogramme für Schulen / Fördervereine

| Programm | Stand | Beleg |
|---|---|---|
| **Microsoft Azure (Nonprofit)** | 2.000 $ Azure-Guthaben/Jahr für anerkannte gemeinnützige Organisationen; jährlich zu erneuern. Ob ein Schul-Förderverein in Deutschland anerkannt wird: ❓. Schulen selbst gelten als Bildungseinrichtung, nicht als Nonprofit. | 🟡 Suchergebnis-Auszüge von microsoft.com/nonprofits und learn.microsoft.com |
| **AWS Nonprofit Credit Program** | 1.000–5.000 $/Jahr über TechSoup (in Deutschland: Stifter-helfen); Gebühr und Zulassung von Fördervereinen ❓ | 🟡 Suchergebnis-Auszüge von aws.amazon.com |
| **Google for Nonprofits** | Workspace kostenlos; **Cloud-Credits für Schulen nicht belegt** (Lehr-Credits nur Hochschulen) | 🟡 Suchergebnis-Auszüge von google.com/nonprofits |
| **TechSoup / Stifter-helfen** | Vermittelt IT-Spenden an gemeinnützige Organisationen; KI-Guthaben nicht belegt | ❓ |

**Bewertung:** Nur über einen eingetragenen, gemeinnützigen **Förderverein** denkbar; Aufwand (Anerkennung, eigenes Cloud-Konto, jährliche Erneuerung, Kostenrisiko bei Überschreitung) steht in keinem Verhältnis. Azure-/AWS-Guthaben würden außerdem ein bezahltes Konto mit Zahlungsmittel voraussetzen.

---

## 4. KI im Browser (nur Stand, weiterhin nicht empfohlen)

| Technik | Stand Ende 2026 | Beleg |
|---|---|---|
| **Chrome Prompt API (Gemini Nano)** | Im Web ab Chrome 148 gelistet, in Erweiterungen ab 138. Sprachen: en, ja, es, **de**, fr. Braucht Windows/macOS/Linux/Chromebook Plus, **22 GB freien Speicher**, Grafikkarte > 4 GB oder 16 GB RAM + 4 Kerne. **Nicht auf Android und iOS.** | ✅ https://developer.chrome.com/docs/ai/prompt-api (Stand 21.10.2026) |
| **WebLLM / WebGPU** | WebGPU in Chrome/Edge, Firefox (ab 141, Windows; macOS ab 145) und Safari 26 vorhanden; Handys uneinheitlich. Modell-Download mehrere GB. | 🟡 https://web.dev/blog/webgpu-supported-major-browsers (Ende 2025) |

**Bewertung:** Schüler nutzen überwiegend Handys → Chrome-KI fällt dort komplett aus, WebLLM verlangt große Downloads. Als Zusatz nicht realistisch; die bisherige Entscheidung des Betreibers bleibt richtig.

---

## 5. Rangliste der besten Gratis-Zugewinne

| Rang | Maßnahme | Geschätzter Zugewinn | Risiko / Aufwand | Beleg der Grundlage |
|---|---|---|---|---|
| 1 | **Workers AI: Reserve-Modell wechseln** auf Gemma 4 26B (Nachdenken aus, Antwortfeld `choices[0].message.content`) | **+127 Antworten/Tag** (42 → 169) | Test nötig; kein neues Konto | ✅ Preisseite, ✅ Cloudflare-Beispiel |
| 1b | … oder GLM-4.7-Flash bzw. Qwen3-30B-A3B, falls Deutsch-Test bestanden | +177 bzw. +219/Tag (→ 219 bzw. 261) | Deutschqualität und Schalter ungetestet | ✅ Preisseite |
| 2 | **Antwortspeicher in KV** (dauerhaft) | abhängig vom Anteil wiederholter Fragen; bei 30 % Wiederholungen ≈ +40 % Reichweite aller Anbieter 🧮 | 1.000 neue Einträge/Tag gratis | ✅ KV-Limits |
| 3 | **Eingabe kürzen** (z. B. 3.000 statt 5.000 Token) | Gemma 169 → 244/Tag, GLM 219 → 288/Tag 🧮 | evtl. weniger Kontext | ✅ Preisseite |
| 4 | **Requesty Gratis-Konto** als hinterer Notnagel | bis **+200/Tag** | Modelle von NVIDIA (Testbetrieb) / Google; Datenschutz vorab klären; neues Konto | ✅ requesty.ai |
| 5 | **OpenRouter `:free`** (falls noch nicht in der Kette) | +50/Tag | Gemma läuft über Google AI Studio | ✅ Limits-Doku |
| 6 | Hugging Face ZeroGPU-Space | theoretisch +30–60/Tag | hoher Bauaufwand, Wartezeiten, ungetestet | ✅ ZeroGPU-Doku |
| – | Kilo, Pollinations, Vercel, Puter, OpenCode Zen, Ollama Cloud, Oracle, Colab, Browser-KI | **0** (ungeeignet oder unzulässig) | siehe oben | |

**Nicht empfohlen:** mehrere Konten beim selben Anbieter (OpenRouter schreibt ausdrücklich, dass das nichts bringt; bei anderen meist Verstoß gegen die Bedingungen).

---

## 6. Offene Punkte

1. Test im Worker: Gemma 4 26B und GLM-4.7-Flash mit `chat_template_kwargs: { enable_thinking: false }`, `max_completion_tokens`, Antwort aus `choices[0].message.content`. Verbrauchte Ausgabe-Token aus `usage` protokollieren.
2. Deutsch-Vergleich Gemma 4 26B / GLM-4.7-Flash / Qwen3-30B-A3B mit echten Schulfragen.
3. Requesty: Anfragen/Minute, Anbieter und Datenumgang je Gratis-Modell, Vertrag zur Auftragsverarbeitung.
4. OpenRouter: Welche `:free`-Modelle bleiben übrig, wenn „Training-Anbieter“ ausgeschaltet ist?
5. Vercel: Höhe des Monats-Guthabens (offiziell nicht genannt).
