# Recherche Inferenz-Anbieter (Hoster offener Modelle) – Gratis-Kontingente

**Stand: 21.12.2026** · Ergänzt/prüft `docs/KI-ANBIETER-RECHERCHE.md` (18.12.2026) für den Bereich „reine Inferenz-Anbieter“.
Rechenbasis: **5.000 Eingabe- + 500 Ausgabe-Token = 5.500 Token je Antwort.**

Belegstatus: ✅ = heute auf offizieller Seite/Doku/API des Anbieters gelesen · 🟡 = nur Drittquelle · ❓ = nicht herausgefunden / widersprüchlich.

---

## 1. Wichtigste Ergebnisse in Kürze

1. **Neu und mit Abstand größter Fund: Munito AI (Paris, Frankreich).** Dauerhafter Gratis-Tarif mit **2 Mio. bzw. 4 Mio. Token pro Tag und Modell**, EU-Endpunkt, keine Speicherung, kein Training, AVV ist Teil der AGB. Keine Kreditkarte, aber **Telefonnummer-Verifizierung**. Läuft auf „Restkapazität“ (kann mit Fehler 503 ablehnen). ✅
2. **Korrektur zu Groq:** Die 100 Anfragen/Tag sind bei unserer Prompt-Größe **nicht erreichbar**. Das Token-Tageslimit (200.000) greift vorher: **ca. 36 Antworten/Tag je Modell**, nicht 100. ✅ (Zahlen offiziell, Rechnung von mir)
3. **Requesty (Gateway, kein reiner Hoster):** 200 Gratis-Anfragen/Tag ohne Karte; davon ist nur **Gemma 4 31B** datenschutzmäßig vertretbar (kein Training, aber 30 Tage Speicherung beim Zulieferer). ✅
4. **CLōD (Kanada):** 50 Anfragen / 200.000 Token pro Tag gratis, Gemma 4 31B, ohne Karte. ✅ Limits; Datenstandort ❓
5. **Alle klassischen Hoster** (Together, Fireworks, DeepInfra, Novita, Nebius, Hyperbolic, Chutes, Featherless, Baseten, Friendli, Inference.net, Parasail, Cerebras) haben **kein dauerhaftes Gratis-Kontingent** – nur Prepaid oder Start-Guthaben mit Zahlungsmittel. Bestätigt die Aussagen vom 18.12.
6. **NVIDIA build/NIM** bleibt ausgeschlossen: offiziell nur „prototyping, research, development and testing“, Produktion braucht Lizenz; Eingaben werden laut Requesty-Modelldaten 30 Tage gespeichert und fürs Training genutzt.

---

## 2. Tabelle: Anbieter mit echtem Gratis-Angebot

| Anbieter | Gratis-Limits | Karte / Telefon | Produktiv erlaubt? | Training mit Eingaben? | Datenstandort | Modelle (Deutsch) | OpenAI-kompatibel | Antworten/Tag (5.500 Token) | Beleg |
|---|---|---|---|---|---|---|---|---|---|
| **Munito AI** (Munito AI France SAS, Paris) | Je Organisation und Modell: **2.000.000 Token/Tag** für DeepSeek-V4.1-Flash-1017, DeepSeek-V4-Flash, GLM-5.3-Flash; **4.000.000 Token/Tag** für jedes andere Chat-Modell (Gemma 4 12B, Inkling 2 Mini, Qwen4-35B-A3B preview). Reset 00:00 UTC. Je Minute z. B. Gemma 4 12B: 20 Anfragen, 40.000 Eingabe-Token; DeepSeek V4.1 Flash: 200 Anfragen, 400.000 Eingabe-Token. Gratis läuft immer als „flex“ (niedrigste Priorität, zuerst 503). | Keine Karte. **Telefon-Verifizierung Pflicht.** Kontoinhaber mind. 18. | Nicht ausdrücklich geregelt. Keine Verfügbarkeitszusage („when capacity is available“). | **Nein** („does not use your inputs or outputs to train models“); keine Speicherung (Zero Data Retention) als Standard | **EU-Host** `api.eu.munito.ai` verarbeitet nur in der EU; AVV gilt ohne Unterschrift; Konto/Telefonprüfung können außerhalb der EU laufen | Gemma 4 12B (Gemma-Familie gut mehrsprachig; 32K Kontext reicht), DeepSeek V4.1 Flash, Qwen4-35B (preview). Deutsch-Qualität **nicht getestet** ❓. **Nicht verwenden:** „Abliterated“-Modell (Schutzfilter entfernt). | Ja | 2 Mio. → **≈ 363**; 4 Mio. → **≈ 727** je Modell (theoretisch; real abhängig von Restkapazität) | ✅ https://docs.munito.ai/rate-limits · https://docs.munito.ai/pricing · https://docs.munito.ai/service-tiers · https://docs.munito.ai/gdpr-data-residency · https://docs.munito.ai/data-privacy · https://legal.munito.ai/terms (Stand 14.12.2026) |
| **Groq** (USA) | Free Plan je Modell: `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `qwen/qwen3.8-27b`: **10 RPM, 100 RPD, 8.000 TPM, 200.000 TPD**. `gpt-oss-safeguard-20b`: 3 RPM, 100 RPD, 2.000 TPM. Sonst nur Whisper/Orpheus/Prompt-Guard. Llama 3.3 70B, Llama 3.1 8B, MiniMax M2.7, Muse Spark: nur Enterprise. Limits gelten pro Organisation. | Keine Karte (🟡). Kontoinhaber mind. 18 ✅ | Kein Verbot gefunden; Kunde ist selbst verantwortlich, wenn die App von Minderjährigen genutzt wird (Abschnitt 6.3) | **Nein** (Services Agreement 4.2); Standard: keine Speicherung, bei Fehlersuche/Missbrauch bis 30 Tage; Zero Data Retention einschaltbar | **USA** (Google-Cloud-Speicher in den USA; Standardvertragsklauseln) | gpt-oss-120b, qwen3.8-27b brauchbar; gpt-oss-20b hat laut Projekt Angaben erfunden | Ja | **≈ 36 je Modell** (200.000 ÷ 5.500), max. 1 Anfrage/Minute wegen 8.000 TPM. Mit Prompt-Cache evtl. ≈ 58 bei gpt-oss-120b (s. Abschnitt 3) | ✅ https://console.groq.com/docs/rate-limits · https://console.groq.com/docs/models · https://console.groq.com/docs/your-data · https://console.groq.com/docs/legal/services-agreement (22.06.2026) |
| **SambaNova Cloud** (USA) | Free Tier: `gpt-oss-120b` und `gemma-4-31B-it` je **20 RPM, 20 RPD, 200.000 TPD**. Gilt nur, solange **kein** Zahlungsmittel hinterlegt ist. | Keine Karte laut Doku ✅; Drittquellen widersprechen (Konsole verlange Zahlungsdaten) 🟡 | **Nein** – alle Modelle „Preview“, „should not be used in production environments“ | Laut Mitarbeiter-Forum nein; **keine verbindliche Klausel gefunden** ❓ | USA | Gemma 4 31B (gut mehrsprachig), gpt-oss-120b | Ja | **20 + 20 = 40** | ✅ https://docs.sambanova.ai/docs/en/models/rate-limits.md · https://docs.sambanova.ai/docs/en/models/sambacloud-models.md · 🟡 https://community.sambanova.ai/t/data-handling-and-retention/1314 |
| **CLōD** (LōD Technologies Inc., laut Drittquelle Kanada) | Gratis-Textmodelle: **50 Anfragen und 200.000 Token/Tag**; je Anfrage max. 8.000 Eingabe- und 2.000 Ausgabe-Token. Modelle: Gemma 4 31B IT, Qwen 3.5 9B, Trinity Mini (kann wechseln). | Keine Karte ✅ | Nicht geregelt; für „Prototypen“ beworben | Startseite: „No training on your data“, „Zero data retention“ ✅ (Werbeaussage, AGB nicht gelesen) | ❓ nicht angegeben | Gemma 4 31B | Ja (`api.clod.io/v1`) | **≈ 36** | ✅ https://clod.io/free-cheap-ai · https://clod.io/ · 🟡 Land: github.com/amardeeplakshkar/awesome-free-llm-apis |
| **Requesty** (Gateway/Vermittler, nicht selbst Hoster) | Free Models, alle zusammen: **200 Anfragen/Tag, 20/Minute** für neue Organisationen (1.000/Tag, 60/Min. für zahlende). Gratis am 17.12.2026: `google/gemma-4-31b-it`, 3 NVIDIA-Nemotron-Modelle. „free for now“ – Änderungen werden vorab im Changelog angekündigt. | Keine Karte, Guthaben 0 genügt ✅ | Nicht eingeschränkt | Gemma 4 31B: **kein Training, aber 30 Tage Speicherung**, Standort „global“. Nemotron-Modelle: **Training ja** (NVIDIA Trial Terms) → nicht verwenden | Requesty selbst: EU-Endpunkt Frankfurt vorhanden; ob Gratis-Modelle darüber laufen ❓; Inferenz „global“ | Gemma 4 31B | Ja (`router.requesty.ai/v1`) | **bis 200** (nur Gemma 4 31B nutzen) | ✅ https://docs.requesty.ai/features/free-models.md · ✅ Live-API https://router.requesty.ai/v1/models (Felder `data_retention`, `data_used_for_training`) · https://docs.requesty.ai/features/eu-routing.md |
| **Vaaya** (Betreiber/Sitz nicht genannt; Reset „Mitternacht IST“ deutet auf Indien) | **200.000 Token/Tag, 30 RPM** pro Konto, über alle Gratis-Modelle geteilt (gpt-oss-120b, gpt-oss-20b, DeepSeek V4 Flash, Gemma 4 26B). GitHub-Konto mind. 90 Tage alt. „Free while we can afford it.“ | Keine Karte | Für „Prototypen, interne Werkzeuge, kleine Apps“; Produktion → bezahlt | „Prompts are never used to train models“; Zulieferer unbekannt | ❓ | Gemma 4 26B, gpt-oss-120b | Ja | ≈ 36 | ✅ https://vaaya.ai/free-llm-api |
| **NVIDIA build / NIM** (USA) | Keine veröffentlichten Zahlen; „hängt vom Modell und gleichzeitigen Nutzern ab“, Limit im Konto sichtbar. Drittquellen: ca. 40 RPM. | Keine Karte; evtl. Telefon 🟡 | **Nein** – „for prototyping, research, development and testing purposes only“; Produktion braucht AI-Enterprise-Lizenz | Laut Requesty-Modelldaten: 30 Tage Speicherung **und Training** (NVIDIA API Trial Terms). Trial-Terms selbst nicht abrufbar (404) ❓ | USA/global | viele | Ja | – (nicht zulässig) | ✅ https://docs.api.nvidia.com/nim/docs/product · https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317 · 🟡 Zahlen |
| **Together AI** (USA) | Ein Modell mit Preis 0: `Prism-ML/Ternary-Bonsai-27B`. Aber: **erster Kauf mind. 15 $** laut Billing-Doku; ob das Gratis-Modell ohne Kauf nutzbar ist ❓. Keine festen Limits veröffentlicht. | vermutlich Kauf nötig ❓ | – | ❓ | USA | unbekanntes Modell, Deutsch ❓ | Ja | ❓ | ✅ https://www.together.ai/pricing · https://docs.together.ai/docs/serverless/models.md · https://docs.together.ai/docs/billing-credits-payments |

### Kleinst-/Nischenanbieter aus Sammel-Listen (nur Drittquelle, nicht empfohlen)

Quelle: https://github.com/amardeeplakshkar/awesome-free-llm-apis (Einträge geprüft 12.–19.12.2026) und https://github.com/mnfst/awesome-free-llm-apis. 🟡

| Anbieter | Angebot laut Liste | Warum nicht |
|---|---|---|
| Kado | 1.000 Anfragen/Tag je Endnutzer, DeepSeek V4.1 Flash | **Werbefinanziert** („contextual partner offers“) – für Schule ungeeignet (✅ https://kado.so/docs/products/llm) |
| Kilo AI Gateway | 200 Anfragen/Stunde pro IP, ohne Key | Gratis-Routen dürfen Prompts loggen/trainieren (NVIDIA-Endpunkte) |
| Token Harbor, BlockRun, Malibu | 60 RPM / 1 Mio. Token/Tag u. ä. | Prompts werden ausgewertet bzw. laufen auf fremden Privatrechnern |
| Kitani, GrexLabs, LLMTR, CrowLLM, UnoRouter, OrcaRouter, KiosAPI, Zro, FreeInference, Runcrate, AxForge, Gonka, Synap, Mixlayer, cheapllm.shop | 50–200 Anfragen/Tag oder unbekannt | Betreiber/Datenschutz unklar, teils „uncensored“-Modelle, teils China-Modelle; keine belastbaren AGB |
| SiliconFlow (China) | Gratis-Modelle mit festen Limits; DeepSeek: 30/Stunde, 100/Tag ohne Identitätsprüfung (✅ https://docs.siliconflow.com/en/userguide/rate-limits/rate-limit-and-upgradation); international laut Drittquellen nur ca. 1 $ Startguthaben, in EU evtl. nicht verfügbar 🟡 | China, Identitätsprüfung |

Hinweis: `github.com/cheahjs/free-llm-api-resources` war heute **nicht abrufbar (HTTP 404)**.

---

## 3. Groq im Detail (Prüfung der alten Aussagen)

- **Tabelle ist der Free Plan.** Die Seite hat zwei Reiter („Free Plan Limits“ / „Developer Plan Limits“). Im HTML stehen für den Free-Reiter 10 / 100 / 8K / 200K, für den Developer-Reiter bei gpt-oss-120b 1K RPM, 500K RPD, 250K TPM. Der Einleitungssatz („base limits for the Developer plan“) ist irreführend. ✅ https://console.groq.com/docs/rate-limits
- **Engpass ist das Token-Tageslimit, nicht die 100 Anfragen:** 200.000 ÷ 5.500 = **36 Antworten/Tag je Modell**. Die Recherche vom 18.12. rechnet mit 100/Tag – das ist zu optimistisch. Zwei brauchbare Modelle (gpt-oss-120b, qwen3.8-27b) → **≈ 72/Tag** statt 200.
- **Token pro Minute:** 8.000 TPM → nur **1 Antwort pro Minute** je Modell; die zweite innerhalb derselben Minute bekommt 429.
- **Prompt-Caching:** ✅ „Cached tokens do not count towards your rate limits.“ Gilt nur für **gpt-oss-120b, gpt-oss-20b, gpt-oss-safeguard-20b** (nicht Qwen). Automatisch, ohne Aufpreis, Mindest-Präfix 128–1.024 Token je Modell, Cache verfällt nach ca. 2 Stunden ohne Nutzung. Einschränkung: gecachte Token werden erst **nach** der Verarbeitung abgezogen. **Ob das im Free Plan greift, steht nirgends ausdrücklich** („works automatically on all your API requests“) ❓ → messen (Feld `usage.prompt_tokens_details.cached_tokens` und Header `x-ratelimit-remaining-tokens`). Wenn ja und der feste Teil ca. 2.100 Token hat: 200.000 ÷ 3.400 ≈ **58/Tag** bei gpt-oss-120b; dann auch 2 Antworten/Minute möglich. https://console.groq.com/docs/prompt-caching
- **Recht:** Kontoinhaber mind. 18; kein Training mit Eingaben; „intended to avoid incurring Fees“ ist verboten (mehrere Konten zum Umgehen der Limits wären das). ✅ Services Agreement vom 22.06.2026.
- Drittquellen (llms.free, plugsky, OpenRouter-Blog) nennen noch 30 RPM / 1.000 RPD – **veraltet**, widerspricht der offiziellen Doku.

---

## 4. Anbieter ohne dauerhaftes Gratis-Angebot (geprüft)

| Anbieter | Stand | Beleg |
|---|---|---|
| **Cerebras** | Einmalig 5 $ nur mit verifiziertem Zahlungsmittel, verfällt nach 30 Tagen; ohne Zahlungsmittel API inaktiv. Trial-Limits: gpt-oss-120b 5 RPM, 1 Mio. Token/Tag. Drittlisten mit „30 RPM / 14.400 RPD“ sind veraltet. | ✅ https://inference-docs.cerebras.ai/support/rate-limits · https://www.cerebras.ai/pricing |
| **Fireworks** | Prepaid. Ohne Zahlungsmittel/Guthaben 10 RPM, aber kein Gratis-Guthaben genannt. | ✅ https://docs.fireworks.ai/guides/quotas_usage/rate-limits |
| **Hyperbolic** | Mind. 5 $ Guthaben nötig, um Inferenz zu nutzen. Drittquellen (5 $ bzw. 1 $ Startguthaben) widersprechen sich. | ✅ https://hyperbolic.ai/docs/general/billing-payments.md |
| **DeepInfra** | „add a card or pre-pay“; kein Free Tier auf Preisseite. Drittquelle „10 $/Monat gratis“ nicht bestätigt. | ✅ https://deepinfra.com/pricing |
| **Novita** | Keine 0-Preis-Modelle; „eligible trial credits“ ohne Betrag; Drittquelle: 10 $ nur über Empfehlungsprogramm. | ✅ https://novita.ai/pricing |
| **Nebius Token Factory** | Kein Free Tier in der Doku; Limits nur im Dashboard. Drittquelle: ca. 1 $ Testguthaben. | ✅ https://docs.tokenfactory.nebius.com/ai-models-inference/rate-limits |
| **Chutes** | Nur Prepaid-Guthaben. | ✅ https://chutes.ai/pricing |
| **Featherless** | Kein Free Tier; ab 5 $ Prepaid. | ✅ https://featherless.ai/pricing |
| **Baseten** | Kein Free Tier dokumentiert; unverifizierte Konten 15 RPM / 100.000 TPM, aber kostenpflichtig. Gratis-Startguthaben (30 $) nur Drittquelle. | ✅ https://docs.baseten.co/inference/model-apis/pricing-and-limits.md |
| **Friendli** | Alle Modelle bepreist, kein Free Tier genannt. | ✅ https://friendli.ai/pricing |
| **Inference.net** | Nur bezahlte Pässe ab 20 $/Monat; 5 $ Bonus erst bei erster Zahlung. | ✅ https://inference.net/pricing |
| **Parasail** | Kein Free Tier genannt. | ✅ https://www.parasail.io/pricing |
| **GMI Cloud** | Kein Gratis-API-Angebot gefunden (eigener Blog nennt keins). | ✅ https://www.gmicloud.ai/en/blog/free-ai-inference-api-tiers-comparison |
| **Lambda Inference** | Laut Drittquelle am 25.09.2025 eingestellt. | 🟡 spheron.network (08.12.2026) |
| **kluster.ai** | Inferenz eingestellt (07/2025) – Drittlisten führen es fälschlich noch. | 🟡 (wie Recherche 18.12.) |
| **Lepton (NVIDIA DGX Cloud Lepton)** | Nicht herausgefunden. | ❓ |

---

## 5. Bewertung: Für den Schul-Chatbot geeignet?

| Anbieter | Geeignet? | Begründung |
|---|---|---|
| **Munito AI** | **Ja, als neuer Hauptkandidat – mit Vorbehalt** | Einziger Gratis-Anbieter mit EU-Verarbeitung, AVV, keiner Speicherung und keinem Training. Sehr großes Kontingent. Vorbehalte: sehr junge Firma (Stammkapital 1.000 €), Gratis nur auf Restkapazität (503 möglich → Kette muss weiterreichen), Telefonnummer nötig, keine Inhaltsfilter beim Anbieter, Deutsch-Qualität der Modelle erst testen. EU-Host `api.eu.munito.ai` verwenden. |
| **Groq** | Ja, aber kleiner als gedacht | Kein Training, schnell, aber USA und nur ≈ 36 Antworten/Tag je Modell. Prompt-Cache messen. |
| **Requesty (Gemma 4 31B)** | Bedingt | 200/Tag ohne Karte; aber Vermittler, 30 Tage Speicherung beim Zulieferer, Standort global, „free for now“. Nur mit strikter Regel „keine persönlichen Daten“. |
| **SambaNova** | Bedingt (kleiner Notnagel) | 40/Tag; Anbieter sagt „nicht für Produktion“; Datenschutz nicht verbindlich belegt. |
| **CLōD** | Bedingt | ≈ 36/Tag; kein Training laut Werbung; Standort unklar. |
| **Vaaya** | Eher nein | Betreiber und Zulieferer unbekannt. |
| **NVIDIA, Kado, Kilo, Token Harbor, Malibu, SiliconFlow u. a.** | Nein | Produktion untersagt, Training/Logging, Werbung oder China. |

---

## 6. Rangliste: die 5 besten Gratis-Zugewinne

| Rang | Anbieter / Modell | Geschätzte Antworten/Tag | Aufwand | Belegstatus |
|---|---|---|---|---|
| 1 | **Munito AI (EU-Host)** – Gemma 4 12B, dann DeepSeek V4.1 Flash | theoretisch ≈ 727 + ≈ 363; vorsichtig geschätzt **300–700** (Restkapazität) | Konto + Telefonnummer; Schlüssel als Secret; Sprachtest | ✅ Limits offiziell; reale Verfügbarkeit nicht gemessen |
| 2 | **Requesty** – `google/gemma-4-31b-it` | **bis 200** | Konto ohne Karte | ✅ |
| 3 | **Groq-Prompt-Cache nutzen/messen** (gpt-oss-120b) | **+ ca. 22** (von 36 auf ≈ 58), falls im Free Plan wirksam | nur Messung im Code | ✅ Regel offiziell, Wirkung im Free Plan ❓ |
| 4 | **SambaNova** – gemma-4-31B-it + gpt-oss-120b | **40** | Konto ohne Zahlungsmittel | ✅ |
| 5 | **CLōD** – Gemma 4 31B | **≈ 36** | Konto ohne Karte | ✅ Limits, Datenstandort ❓ |

**Wichtig für die Planung:** Die bisherige Annahme „Groq = 100 Antworten/Tag je Modell“ muss auf **≈ 36** korrigiert werden (Token-Tageslimit). Ohne neue Anbieter liefert Groq mit zwei Modellen nur ≈ 72/Tag.

---

## 7. Offene Punkte

1. Munito: Konto anlegen und über 2–3 Tage messen, wie oft der Gratis-Tarif 503 liefert; Deutsch-Test Gemma 4 12B / DeepSeek V4.1 Flash; Datenschutzerklärung (legal.munito.ai/privacy) und Unterauftragnehmer-Liste (trust.munito.ai/subprocessors) lesen – heute nicht gelesen.
2. Groq: Prompt-Cache im Free Plan messen.
3. Requesty: Geht der EU-Endpunkt mit Gratis-Modellen? Wer ist der Zulieferer für Gemma 4 31B?
4. NVIDIA API Trial Terms: Originaltext nicht abrufbar (404) – Aussagen zu Training nur indirekt (Requesty-API, Forum).
5. Together „Ternary Bonsai 27B“: ohne 15-$-Kauf nutzbar? Nicht geklärt.
