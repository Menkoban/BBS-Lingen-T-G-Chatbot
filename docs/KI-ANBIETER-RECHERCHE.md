# KI-Anbieter-Recherche für den Chatbot der BBS Lingen Technik und Gestaltung

**Stand: 18.12.2026** · Recherche per Websuche, offiziellen Dokumentationsseiten und (wo möglich) direktem Abruf der Anbieter-APIs.

**Annahmen:** 50–300 Fragen/Tag, Spitzen bis ca. 1.000/Tag · pro Frage ca. 6.000 Input-Tokens (Systemprompt + RAG-Chunks) und 500 Output-Tokens · Backend: Cloudflare Worker (Free) mit OpenAI-kompatibler Fallback-Kette · Nutzende in der EU, viele minderjährig → DSGVO ist wichtig · Antworten mehrsprachig (DE, EN, AR, UK, TR, RU, PL).

**Legende zur Belegqualität**

| Zeichen | Bedeutung |
|---|---|
| ✅ | **Offiziell geprüft:** am 18.12.2026 direkt auf der Anbieterseite/-doku oder per Live-API gelesen |
| 🟡 | **Drittquelle:** Blog, Aggregator, GitHub-Issue (Datum angegeben, wo bekannt) |
| ❓ | **Unklar/widersprüchlich:** muss im Konto des Anbieters geprüft werden |

---

## 1. Die wichtigsten Veränderungen seit der alten Kette (Stand 11/2026)

| Anbieter (alte Kette) | Was sich geändert hat | Beleg |
|---|---|---|
| **Mistral „Experiment“/Free** | **Kostenloser API-Zugang ist weg.** Laut offizieller Doku enthält der „Free mode“ „a monthly allowance for trying Vibe and Studio, but **no API usage**“. API-Aufrufe schlagen mit **HTTP 402 (Code 2314)** fehl, bis Prepaid-Guthaben (Pay-as-you-go) oder ein Pro/Team-Plan aktiv ist. Laut Entwickler-Berichten seit ca. Anfang/Ende 11/2026. | ✅ docs.mistral.ai (Tier-Seite), 🟡 GitHub-Issues (Datum 5.11.–7.12.2026 uneinheitlich) |
| **Groq** | Free-Limits massiv gesenkt: **gpt-oss-120b, gpt-oss-20b, qwen3.8-27b: 10 RPM, 100 RPD, 8K TPM, 200K TPD** (vorher 30 RPM / 1.000 RPD). Laut Blogs per Mail angekündigt, wirksam **14.12.2026**. **Llama 3.3 70B und Llama 3.1 8B sind nur noch „Enterprise/Contact Sales“.** | ✅ console.groq.com/docs/rate-limits(.md) + /docs/models(.md), 🟡 Datum 14.12. aus Blogs |
| **OpenRouter** | Unverändert 20 RPM; 50 RPD (<10 $ jemals gekauft) bzw. 1.000 RPD (≥10 $, faktisch ab 9 $). Modellliste der `:free`-Modelle hat sich komplett gedreht (kein gpt-oss-120b:free mehr). | ✅ openrouter.ai/docs/api-reference/limits, ✅ Live-API `/api/v1/models` |
| **Cloudflare Workers AI** | 10.000 Neuronen/Tag gratis weiterhin gültig. Neue Top-Modelle (Kimi, GLM-5.x, DeepSeek V4) **nur mit Workers Paid**. Gratis nutzbar u. a. **Gemma 4 26B**, GLM-4.7-Flash, Nemotron 3 120B, gpt-oss-120b/20b, Mistral Small 3.1. | ✅ Pricing-Seite + Changelog (28.07.2026) |
| **OVHcloud AI Endpoints** | Anonym weiterhin 2 Anfragen/Min pro IP und Modell; mit Key 400 RPM. | 🟡 optinest.de (4.11.2026), 🟡 OVH-Katalogseite |
| **Pollinations** | Anonymer Zugang entfernt, **kostenloser Key nötig**. | 🟡 free-llm.com (10/2026) |
| **Cerebras** | Kein dauerhafter Gratis-Tarif mehr: **einmalig 5 $ Guthaben, nur mit hinterlegter Zahlungsmethode, verfällt nach 30 Tagen.** | ✅ cerebras.ai/pricing + Rate-Limit-Doku |
| **Gemini Free** | Ausschluss bestätigt: „You may use only Paid Services when making API Clients available to users in the European Economic Area“. Zusätzlich: Unpaid-Daten dürfen für Training genutzt und von Menschen gelesen werden; Nutzung der API erst ab 18 Jahren (betrifft den Betreiber, nicht die Schüler). | ✅ aistudio.google.com/docs/terms (gültig ab 23.03.2026) |
| **GitHub Models** | **Am 30.07.2026 eingestellt.** | ✅ docs.github.com |

**Fazit:** Die alte Kette ist in ihrer bisherigen Form nicht mehr tragfähig. Mistral liefert gratis gar nichts mehr, Groq schafft nur noch ca. 100 Anfragen pro Modell und Tag und wegen **8K Tokens/Minute** bei 6–8K-Prompts faktisch **nur ~1 Anfrage pro Minute**. Für einen öffentlichen Schul-Bot mit bis zu 1.000 Fragen/Tag braucht es entweder eine **kleine bezahlte EU-Basis (ca. 3–10 €/Monat)** oder eine breitere Gratis-Kette mit mehreren Konten.

---

## 2. Übersicht aller geprüften Anbieter

### 2.1 Anbieter mit dauerhaftem Gratis-Kontingent (aktuell nutzbar)

| Anbieter | Gratis-Limit | Beste Gratis-Modelle | Training mit Eingaben? | Datenstandort | OpenAI-kompatibel | Einschätzung | Beleg |
|---|---|---|---|---|---|---|---|
| **Cloudflare Workers AI** | 10.000 Neuronen/Tag (Reset 00:00 UTC), geteilt über alle Modelle. Bei 6.000 in / 500 out ≈ **147 Anfragen/Tag mit Gemma 4 26B**, ≈ 195 mit GLM-4.7-Flash, ≈ 44 mit gpt-oss-120b, ≈ 46 mit Mistral Small 3.1 | `@cf/google/gemma-4-26b-a4b-it`, `@cf/zai-org/glm-4.7-flash`, `@cf/openai/gpt-oss-120b`, `@cf/mistralai/mistral-small-3.1-24b-instruct` | **Nein** („Cloudflare does not use Customer Content … to train AI models“) | Nicht angegeben (globales Netz; US-Firma) | Ja (+ direkte Worker-Bindung, **kein extra API-Key**) | **Pflicht-Baustein**, weil schon im selben Konto wie der Worker | ✅ Pricing, Changelog, Data-Usage-Seite |
| **Groq** | Pro Modell: 10 RPM, **100 RPD**, **8K TPM**, 200K TPD; gecachte Tokens zählen nicht | `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b` | Laut früheren Groq-Bedingungen nein (❓ aktuell nicht neu geprüft) | USA (13 Rechenzentren, nicht näher benannt) | Ja | Weiterhin sinnvoll, aber nur noch als **Fallback**; Prompt auf ≤ 4K Tokens kürzen | ✅ docs (Rate Limits, Models) |
| **OpenRouter** | 20 RPM; **50 RPD** bzw. **1.000 RPD nach einmalig 10 $ Kauf** (gilt für alle `:free`-Modelle zusammen) | Live am 18.12.2026: `google/gemma-4-31b-it:free`, `google/gemma-4-26b-a4b-it:free`, `z-ai/glm-5.3:free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-super-vl:free`, `openrouter/free` (Auto-Router) | **Je nach Provider möglich** – in den Privacy-Einstellungen „Training-Provider“ für Free-Modelle **ausschalten**; ZDR per `provider.zdr: true` erzwingbar | Je nach Provider; EU-Region (`eu.openrouter.ai`) nur für Business/Enterprise | Ja | Sehr guter Fallback; **10 $ einmalig lohnen sich** (20× mehr Kontingent) | ✅ Limits-Doku, Privacy-Doku, Live-Modellliste |
| **OVHcloud AI Endpoints (anonym)** | **2 Anfragen/Minute pro IP und Modell**, ohne Konto | gpt-oss-120b, Qwen3.8-27B, Llama 3.3 70B u. a. | Nein (laut Produktseite/Vertrag keine Speicherung, kein Training) | **EU** | Ja | Gut als **schlüsselloser Notfall-Fallback**; Achtung: Worker-IPs sind geteilt → Limits können „fremd“ verbraucht sein | 🟡 optinest.de (4.11.2026) |
| **SambaNova Cloud (Free Tier)** | gpt-oss-120b und gemma-4-31B-it: je **20 RPM, 20 RPD**, 200K TPD; gilt ohne hinterlegte Zahlungsmethode | gpt-oss-120b, Gemma 4 31B | ❓ | USA | Ja | Nur kleiner Zusatz-Fallback. Offiziell: „Preview models … should not be used in production environments“ | ✅ docs.sambanova.ai/…/rate-limits.md |
| **Z.ai (GLM)** | GLM-4.7-Flash, GLM-4.5-Flash kostenlos; Limits nicht veröffentlicht (Drittquellen: ~1 gleichzeitige Anfrage) | GLM-4.7-Flash | ❓ | **China** (nicht angegeben) | Ja | **Für minderjährige EU-Nutzer nicht empfohlen** (Drittland ohne Angemessenheitsbeschluss) | ✅ docs.z.ai Pricing (Preis 0), 🟡 Limits |
| **Pollinations** | Mit kostenlosem Key; anonym abgeschafft; ca. 1 Anfrage/15–45 s (widersprüchlich) | wechselnd („openai“-Klasse) | ❓ | ❓ | Ja | Nur letzter Notnagel; Qualität/Datenschutz unklar | 🟡 GitHub-PR, free-llm.com |
| **LLM7.io** | angeblich 100.000 Tokens/Tag; offizielle Limit-Seite 404 | wechselnd | ❓ | ❓ | Ja | Nicht empfohlen (intransparent) | 🟡 agentdeals.dev, free-llm.com |
| **Vercel AI Gateway** | 5 $/Monat Gratis-Credits pro Team, nur Teil der Modelle, evtl. Zahlungsmethode nötig | Teilkatalog | je nach Upstream | USA | Ja | Option für später; Bedingungen ❓ | 🟡 mehrere Aggregatoren (12/2026) |

### 2.2 Nur Testphase / Startguthaben (nicht dauerhaft)

| Anbieter | Angebot | Bemerkung | Beleg |
|---|---|---|---|
| **Cerebras** | einmalig 5 $ mit Zahlungsmethode, 30 Tage | Danach Pay-as-you-go | ✅ cerebras.ai/pricing |
| **NVIDIA build.nvidia.com (NIM)** | ca. 40 RPM, keine Credits mehr | **Nur Trial/Prototyping**, Produktion erfordert AI-Enterprise-Lizenz; Nutzung der Daten widersprüchlich beschrieben | 🟡 NVIDIA-Forum (Staff-Antworten), Aggregatoren |
| **Cohere (Trial-Key)** | 1.000 Calls/Monat, 20 RPM | **Nicht für Produktion/kommerzielle Nutzung**; Cohere übernimmt Aleph Alpha (Fusion 09/2026) | 🟡 mehrere Quellen |
| **Fireworks** | einmalig 1 $, 10 RPM ohne Karte | zu klein | 🟡 |
| **Alibaba Model Studio (intl.)** | ca. 1 Mio. Tokens pro Modell, 90 Tage, **nur Region Singapur** (Frankfurt ohne Freikontingent) | Daten außerhalb EU | 🟡 |
| **Moonshot/Kimi** | 2 $ Testguthaben | China | 🟡 kimi.com Help-Center |
| **Nebius Token Factory** | keine Standard-Freikontingente; 25 $ über „Builder Program“ (90 Tage) | Karte bei Onboarding | 🟡 |
| **STACKIT AI Model Serving** | 30-Tage-Testphase nach manueller Prüfung | sonst kostenpflichtig (s. u.) | 🟡 optinest.de (21.10.2026) |
| **Scaleway Generative APIs** | **1 Mio. Tokens gratis** für Neukunden (einmalig) | Danach sehr günstig, s. u. | 🟡 optinest.de (16.10.2026) |
| **OVHcloud Public Cloud** | **200 € Startguthaben** für neue Public-Cloud-Projekte | Würde den keyed Betrieb (≈ 6 €/Monat) lange abdecken – **im Konto prüfen**, ob AI Endpoints damit bezahlt werden dürfen | 🟡 optinest.de (4.11.2026) ❓ |

### 2.3 Gratis-Angebot weggefallen / eingestellt (nicht mehr einplanen)

| Anbieter | Status | Beleg |
|---|---|---|
| **Mistral API** | Free mode ohne API (402/2314) | ✅ docs.mistral.ai |
| **GitHub Models** | eingestellt 30.07.2026 | ✅ docs.github.com |
| **Google Gemini/Gemma (Free)** | in EU für Endnutzer-Apps unzulässig | ✅ AI-Studio-Terms |
| **Hugging Face Inference Providers** | Free-Accounts: keine Monats-Credits mehr (seit ca. 7.10.2026); PRO 9 $/Monat inkl. 2 $ | 🟡 HF-Doku-Snippet + Aggregatoren |
| **Together AI** | kein Gratis-Guthaben, Mindestkauf 5–15 $ | 🟡 |
| **DeepInfra** | Karte/Prepaid nötig | 🟡 free-llm.com (10/2026) |
| **Chutes** | „We do not offer a free tier at this time“, ab 10 $/Monat | 🟡 (Zitat der Chutes-Preisseite, 11.10.2026) |
| **Hetzner Inference (Experiment)** | Gratis-Experiment **endete 08.12.2026** → jetzt kostenpflichtiges Produkt (s. u.) | 🟡 emit-solution.com, GitHub-Issue; ✅ Hetzner-Doku zeigt Abrechnung pro Token |
| **Ollama Cloud** | Free-Plan seit ca. Ende 10/2026 durch Pay-as-you-go ersetzt | 🟡 |
| **IteraCompute** | Gratis-Aktion (30 Mio. Tokens/Monat Qwen3.8-27B) **endete 24.11.2026** | 🟡 GitHub-PRs |
| **kluster.ai** | Inferenz bereits 07/2025 eingestellt | 🟡 kluster.ai-Blog |
| **xAI, DeepSeek** | nur bezahlt; DeepSeek zudem China-Hosting | 🟡 / ✅ DeepSeek-Preisseite |

### 2.4 Öffentliche/Bildungs-Angebote (Deutschland/Niedersachsen)

| Angebot | Was es ist | API für Schul-Webseite? | Beleg |
|---|---|---|---|
| **AIS.chat (ehem. „telli“)** | KI-Chat der Länder (FWU), in **Niedersachsen seit 16.02.2026 für alle öffentlichen Schulen kostenlos** über die Niedersächsische Bildungscloud; seit Mai 2026 umbenannt; EU-Server, kein Training | **Keine freigegebene öffentliche API.** Der Open-Source-Code (GitHub FWU-DE) enthält zwar eine API-Komponente mit Keys pro Projekt/Bundesland – ob Niedersachsen Schulen Keys für eigene Anwendungen ausgibt, ist unbekannt → **Anfrage beim NLQ / Kultusministerium lohnt sich** (wäre die datenschutzbeste Gratis-Lösung) | 🟡 FWU-Pressemitteilung, egovernment.de, GitHub FWU-DE |
| **GWDG / KISSKI „Chat AI“ (SAIA-API)** | Open-Weight-Modelle in Göttingen, OpenAI-kompatible API | Zugang über **Academic Cloud** – laut GWDG „für Hochschulen, Fachhochschulen und Forschungseinrichtungen“; **Schulen werden nicht genannt**. Gratis-Variante nur „für Test- und Evaluationszwecke“. → Anfrage an kisski-support@gwdg.de möglich, Chancen eher gering | ✅ docs.ai.gwdg.de/en/procurement, 🟡 KISSKI-Seite |
| **fobizz** | In Niedersachsen keine Landeslizenz; Finanzierung über „Ermöglichungsbudget“ (2.000–15.000 € pro Schule) | Keine allgemeine LLM-API | 🟡 fobizz.com/de/niedersachsen |
| **Mistral Education-Plan** | Pro-Plan für Studierende **und Lehrkräfte** (institutionelle E-Mail) für ca. 5,99 $/Monat inkl. monatlichem API-Kontingent (Höhe widersprüchlich, ~15 $) | Technisch ja, aber **persönlicher Plan einer Lehrkraft** – für einen Schul-Produktivdienst rechtlich/organisatorisch ungeeignet | 🟡 mehrere Drittquellen, Preis ❓ |

---

## 3. Günstige bezahlte Optionen (EU bevorzugt)

**Rechenbasis:** 300 Fragen/Tag × 30 Tage = 9.000 Anfragen/Monat → **54 Mio. Input- und 4,5 Mio. Output-Tokens**. Für Spitzenmonate mit 1.000/Tag: Faktor 3,3. Preise netto (zzgl. MwSt.), Stand jeweils angegeben.

| Anbieter / Modell | Sitz / Hosting | Preis pro 1 Mio. Tokens (in / out) | ≈ Kosten/Monat bei 300/Tag | bei 1.000/Tag | Datenschutz | Beleg |
|---|---|---|---|---|---|---|
| **Hetzner Inference – GLM 5.3 Flash** | 🇩🇪 Deutschland, nur EU-Rechenzentren | 0,10 € / 0,40 € (cached in 0,025 €) | **≈ 7,20 €** (weniger mit Prompt-Cache) | ≈ 24 € | Keine Speicherung, kein Training, ISO 27001; Ausgabenlimit pro Token einstellbar (Standard 10 €) | 🟡 4geeks.com, unite.ai (Start 01.12.2026); ✅ Hetzner-Doku „Requests and responses are never stored permanently“ |
| **Hetzner Inference – Kolibri 1 (Aleph Alpha)** | 🇩🇪 | 0,07 € / 0,28 € | **≈ 5,00 €** | ≈ 17 € | wie oben | 🟡 – **Achtung: Kolibri ist nur auf Deutsch/Englisch optimiert** → schlecht für Arabisch/Ukrainisch/Türkisch |
| **OVHcloud – gpt-oss-120b** | 🇫🇷 EU | 0,08 € / 0,40 € | **≈ 6,10 €** | ≈ 20 € | kein Training, keine Speicherung (Vertragsanhang 10); ISO 27001, SOC 2 | 🟡 optinest.de (4.11.2026); OVH-UK-Seite: 0,07 £/0,34 £ |
| **OVHcloud – gpt-oss-20b** | 🇫🇷 EU | 0,04 € / 0,15 € | ≈ 2,80 € | ≈ 9,50 € | wie oben | 🟡 |
| **OVHcloud – Qwen3.8-27B** | 🇫🇷 EU | 0,40 € / 2,70 € | ≈ 33,80 € | ≈ 113 € | wie oben | 🟡 |
| **Scaleway – mistral-small-3.2-24b** | 🇫🇷 Paris | 0,15 € / 0,35 € | ≈ 9,70 € | ≈ 32 € | EU-Rechenzentren; AVV verfügbar | 🟡 optinest.de (16.10.2026) |
| **Scaleway – gpt-oss-120b** | 🇫🇷 Paris | 0,15 € / 0,60 € | ≈ 10,80 € | ≈ 36 € | wie oben | 🟡 |
| **Scaleway – gemma-4-26b-a4b** | 🇫🇷 Paris | 0,25 € / 0,50 € | ≈ 15,80 € | ≈ 53 € | wie oben | 🟡 |
| **IONOS AI Model Hub – gpt-oss-120b** | 🇩🇪 | ≈ 0,15 € / 0,65 € | ≈ 11,00 € | ≈ 37 € | DE-Hosting | 🟡 (Preise je Quelle leicht abweichend) |
| **STACKIT – gpt-oss-20b** | 🇩🇪 (EU01 „Germany South“) | 0,15 € / 0,25 € | ≈ 9,20 € | ≈ 31 € | keine Speicherung, kein Training | 🟡 optinest.de (21.10.2026) |
| **STACKIT – gpt-oss-120b / Gemma 4 31B / Llama 3.3 70B** | 🇩🇪 | 0,45 € / 0,65 € | ≈ 27,20 € | ≈ 91 € | wie oben | 🟡 beri.net (11/2026) |
| **Mistral – Mistral Small 4** | 🇫🇷 | 0,15 $ / 0,60 $ | ≈ 10,80 $ | ≈ 36 $ | EU; Training-Opt-out in Admin-Konsole setzen | ✅ docs.mistral.ai/inference/pricing |
| **Mistral – Ministral 3 8B** | 🇫🇷 | 0,15 $ / 0,15 $ | ≈ 8,80 $ | ≈ 29 $ | wie oben | ✅ |
| **Cloudflare Workers AI (Paid) – Gemma 4 26B** | global (US-Firma) | 0,10 $ / 0,30 $ + 5 $/Monat Workers Paid (inkl. 10k Neuronen/Tag) | ≈ 5 $ + ≈ 3 $ | ≈ 5 $ + ≈ 20 $ | kein Training | ✅ Pricing-Seite |
| **Groq Developer – gpt-oss-120b** | USA | 0,33 $ / 0,71 $ | ≈ 21 $ | ≈ 70 $ | – | ✅ console.groq.com/docs/models |
| **OpenRouter – 10 $ einmalig** | je Provider | – | **einmalig 10 $** → 1.000 Free-Anfragen/Tag | – | Training-Provider abschalten | ✅ |
| *(nur zum Vergleich)* DeepSeek V4-Flash | 🇨🇳 China | 0,14 $ / 0,28 $ (Cache-Hit 0,0028 $) | ≈ 8,80 $ | – | **für Schule nicht empfohlen** | ✅ api-docs.deepseek.com (laut Suchergebnis) |

**Einordnung:** Ein vollständig DSGVO-sauberer, bezahlter EU-Betrieb kostet bei realistischer Last **ca. 3–10 € pro Monat** (≈ 40–120 € pro Jahr). Das ist weniger als eine einzige Lizenz vieler Schul-Tools und könnte z. B. über den Schulträger, den Förderverein oder das „Ermöglichungsbudget“ laufen.

---

## 4. Modellqualität für Deutsch und Mehrsprachigkeit (kurz)

- **gpt-oss-120b:** offiziell auf 14 Sprachen evaluiert (MMMLU: Deutsch 83,0, Arabisch 82,7). Solide, aber eher „englisch-denkend“; Reasoning-Modell → Parameter `reasoning_effort: low` setzen, sonst lange Antwortzeiten. ✅ OpenAI-Modellkarte (arXiv 2508.10925)
- **Gemma 4 (26B-A4B / 31B):** Gemma-Familie ist breit mehrsprachig trainiert (über 140 Sprachen); gute Wahl für AR/UK/TR/RU/PL. Konkrete Gemma-4-Benchmarks pro Sprache nicht gefunden. 🟡
- **Qwen3.8-27B:** stark in Reasoning und vielen Sprachen; auf Groq gratis, sonst relativ teurer Output. 🟡
- **GLM 5.3 Flash / GLM 5.3:** stark, mehrsprachig; bei Hetzner in DE gehostet. 🟡
- **Mistral Small (3.2/4):** traditionell sehr gutes Deutsch/Französisch/europäische Sprachen. 🟡
- **Kolibri 1 (Aleph Alpha, 10/2026):** nur **Deutsch/Englisch** – sehr gutes Deutsch, aber **ungeeignet für die mehrsprachige Anforderung**. 🟡
- **Empfehlung:** Vor dem Go-live einen kleinen **Sprachtest** (10 Fragen × 7 Sprachen) gegen die 3–4 Kandidaten fahren; der Worker kann das Modell pro Sprache wählen (z. B. Gemma 4 für AR/UK/TR).

---

## 5. Empfohlene neue Ketten

### 5.0 Technische Hinweise, die für alle Varianten gelten

1. **Kontext kürzen:** Statt 6–8K lieber **3–4K Tokens** RAG-Kontext (Top-4 statt Top-8 Chunks). Halbiert Kosten, verdoppelt Gratis-Kontingente und passt in Groqs **8K TPM**.
2. **Statischen Teil (Systemprompt, Schul-Stammdaten) an den Anfang** stellen → Prompt-Caching (Groq: gecachte Tokens zählen nicht gegen Limits; Hetzner: Cache-Input 75 % billiger).
3. **„Circuit Breaker“ im Worker:** Bei 429/402 den Anbieter für X Minuten bzw. bis Mitternacht UTC in KV als „leer“ markieren, damit nicht jede Frage erst durch tote Anbieter läuft.
4. **Antwort-Cache:** Häufige Fragen (Anmeldung, Bildungsgänge, Termine) in KV cachen (z. B. 24 h, Schlüssel = normalisierte Frage + Sprache). Spart bei Schulbots erfahrungsgemäß einen großen Teil der LLM-Aufrufe.
5. **Keine personenbezogenen Daten** an Anbieter senden: Kein Logging von IP/Namen, Hinweistext im Widget („Bitte keine persönlichen Daten eingeben“), optional einfache Regex-Maskierung (E-Mail, Telefonnummern).
6. **Gemini/Google-Free, Z.ai, DeepSeek, Kimi, Alibaba (Singapur)** grundsätzlich **nicht** in die Kette (Nutzungsbedingungen bzw. Drittlandtransfer für Minderjährigen-Daten).

### 5.1 ⭐ Empfehlung „Ausgewogen“ (EU-Basis für wenige Euro + Gratis-Fallbacks)

| Rang | Anbieter / Modell | Warum |
|---|---|---|
| 1 | **OVHcloud AI Endpoints, gpt-oss-120b (mit Key)** – alternativ **Hetzner GLM 5.3 Flash** | EU, kein Training, keine Speicherung, 400 RPM, ≈ 3–6 €/Monat; OVH-Startguthaben (200 €) könnte den Betrieb lange decken (❓ prüfen) |
| 2 | **Cloudflare Workers AI, Gemma 4 26B** (Worker-Bindung) | gratis ≈ 150–250 Anfragen/Tag, kein extra Key, kein Training, sehr gut mehrsprachig |
| 3 | **Hetzner GLM 5.3 Flash** (bzw. OVH, falls Hetzner Rang 1 ist) | zweiter unabhängiger EU-Anbieter → Ausfallsicherheit |
| 4 | **Groq gpt-oss-120b → Groq qwen3.8-27b** | je 100 Anfragen/Tag gratis, extrem schnell |
| 5 | **OpenRouter `:free`** (Gemma 4 31B → GLM 5.3 → Nemotron 3 Ultra; Training-Provider aus) | 50/Tag bzw. 1.000/Tag nach 10 $ |
| 6 | **OVHcloud anonym** (gpt-oss-120b, 2 RPM) | schlüsselloser Notfall |
| 7 | **Stichwort-Suche** (lokaler Fallback) | funktioniert immer |

**Kosten:** ca. 3–8 €/Monat (+ optional einmalig 10 $ OpenRouter). **Kapazität:** praktisch unbegrenzt (Rang 1 trägt 1.000+/Tag allein).

### 5.2 🔒 Variante „Datenschutz-optimal“ (nur EU-Anbieter mit AVV, kein US-Gratis)

| Rang | Anbieter / Modell |
|---|---|
| 1 | **Hetzner Inference (DE), GLM 5.3 Flash** – deutscher Anbieter, keine Speicherung, kein Training |
| 2 | **OVHcloud AI Endpoints (FR/EU), gpt-oss-120b** mit Key |
| 3 | **Scaleway (Paris), mistral-small-3.2-24b** oder **STACKIT (DE), gpt-oss-20b** |
| 4 | **Mistral (FR), Mistral Small 4** (Pay-as-you-go, Training-Opt-out setzen) – optional |
| 5 | Stichwort-Suche |

Mit allen Anbietern einen **Auftragsverarbeitungsvertrag (AVV/DPA)** abschließen (bei Hetzner, OVH, Scaleway, STACKIT, IONOS online verfügbar). Ausgabenlimit pro Token setzen (Hetzner: Standard 10 €/Monat). **Kosten:** ca. 6–15 €/Monat. *(Cloudflare Workers AI kann hier optional bleiben: kein Training, aber US-Unternehmen ohne zugesicherten Datenstandort – mit Datenschutzbeauftragter/m klären.)*

### 5.3 💸 Variante „Maximal gratis“ (0 €, mehr Konten, weniger Garantien)

| Rang | Anbieter / Modell | Gratis-Kapazität/Tag (bei ~6,5K Tokens) |
|---|---|---|
| 1 | Cloudflare Workers AI – Gemma 4 26B | ≈ 150 (≈ 250 bei 4K-Kontext) |
| 2 | Groq – gpt-oss-120b | 100 (max. ~1/Minute wegen 8K TPM) |
| 3 | Groq – qwen3.8-27b | 100 (dito) |
| 4 | OpenRouter `:free` (Gemma 4 31B, GLM 5.3, Nemotron 3 Ultra) | 50 (bzw. 1.000 mit einmalig 10 $) |
| 5 | Groq – gpt-oss-20b | 100 |
| 6 | SambaNova Free – gpt-oss-120b, dann gemma-4-31B-it | 20 + 20 |
| 7 | OVHcloud anonym – gpt-oss-120b / Qwen3.8 | 2/Minute pro Modell (geteilte IPs!) |
| 8 | Pollinations (Gratis-Key) | wenige |
| 9 | Stichwort-Suche | ∞ |

**Gesamt:** ≈ 440 Anfragen/Tag ohne Zahlung, ≈ 1.400/Tag mit den einmaligen 10 $ bei OpenRouter. Reicht für den Normalbetrieb, aber: **Groq/SambaNova/OpenRouter-Free sind US-Dienste ohne Garantie**, Limits können sich (wie zuletzt bei Groq und Mistral) jederzeit ändern; SambaNova untersagt Produktion ausdrücklich.

---

## 6. Konten, die angelegt werden müssen (mit neuer Funktions-E-Mail)

Empfehlung: eine **Funktionsadresse der Schule** (z. B. `chatbot@…` der BBS) verwenden, **2FA** aktivieren, Zugangsdaten im Schul-Passwortmanager hinterlegen. Bei bezahlten Diensten: Rechnungsadresse Schule bzw. Schulträger, AVV abschließen.

| Konto | Variante | Zahlungsmittel nötig? | Hinweis |
|---|---|---|---|
| **Cloudflare** | alle | nein (Free) | Hostet Worker + Workers AI + KV; ggf. das Konto des alten Bots **nicht** mitbenutzen (neues Konto für die BBS Lingen) |
| **OVHcloud** (Public-Cloud-Projekt + AI-Endpoints-Key) | Ausgewogen, Datenschutz | ja (Kreditkarte/SEPA, Identitätsprüfung möglich) | Startguthaben prüfen |
| **Hetzner Console** (Inference-Token) | Ausgewogen, Datenschutz | ja (Hetzner-Kundenkonto mit Verifizierung) | Ausgabenlimit je Token setzen |
| **Groq** | Ausgewogen, Gratis | nein | |
| **OpenRouter** | Ausgewogen, Gratis | optional (10 $ einmalig) | Privacy: „Training-Provider“ für Free-Modelle deaktivieren |
| **Scaleway** oder **STACKIT** | Datenschutz | ja | STACKIT: Registrierung wird manuell geprüft |
| **Mistral** | optional | ja (Prepaid) | Privacy → „Anonymous improvement data“ aus |
| **SambaNova** | Gratis | nein (Free Tier gilt nur **ohne** Zahlungsmethode) | |
| **Pollinations** | Gratis | nein | Gratis-Key nötig |
| *(Anfrage, kein Konto)* NLQ/Kultusministerium wegen **AIS.chat-API**; kisski-support@gwdg.de wegen **GWDG Chat AI** | – | – | wäre jeweils die datenschutzbeste Gratis-Lösung, falls freigegeben |

---

## 7. Offene Punkte / vor dem Go-live im Konto prüfen

1. **Groq-Free-Limits** im eigenen Konto (Settings → Limits) bestätigen – die Doku-Tabelle ist nicht eindeutig beschriftet (Tab „Free Plan Limits“ ist voreingestellt; die Developer-Limits laut Modellseite sind 1K RPM/250K TPM).
2. **OVHcloud:** Gilt das 200-€-Startguthaben auch für AI Endpoints? Aktuelle Preise in der Konsole.
3. **Hetzner:** offizielle Preisseite lesen (Werte hier aus Pressequellen vom 01.12.2026); Modellliste (GLM 5.3 Flash, GLM 5.3, Kolibri 1, BGE M3).
4. **Cloudflare/Groq/OpenRouter:** EU-US Data Privacy Framework-Zertifizierung und AVV prüfen (nicht im Rahmen dieser Recherche verifiziert).
5. **Mistral Education-Plan:** Preis und API-Kontingent sind in Drittquellen widersprüchlich.
6. **Sprachtest** der Kandidatenmodelle mit echten Fragen in allen Zielsprachen.

---

## 8. Quellen

### Offiziell geprüft (✅, abgerufen 18.12.2026)
- Groq Rate Limits: https://console.groq.com/docs/rate-limits (und `.md`-Variante)
- Groq Modelle & Preise: https://console.groq.com/docs/models (`.md`)
- Groq Pricing: https://groq.com/pricing
- OpenRouter Limits: https://openrouter.ai/docs/api-reference/limits
- OpenRouter Privacy & Logging: https://openrouter.ai/docs/features/privacy-and-logging
- OpenRouter Live-Modellliste: https://openrouter.ai/api/v1/models
- Google AI Studio / Gemini API Terms: https://aistudio.google.com/docs/terms (vorher https://ai.google.dev/gemini-api/terms)
- Mistral Free mode / Tiers: https://docs.mistral.ai/deployment/ai-studio/tier
- Mistral API-Preise: https://docs.mistral.ai/inference/pricing
- Mistral Preisseite: https://mistral.ai/pricing
- Cloudflare Workers AI Pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare Workers AI Changelog: https://developers.cloudflare.com/changelog/product/workers-ai/
- Cloudflare Workers AI Data Usage: https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Cerebras Pricing: https://www.cerebras.ai/pricing
- Cerebras Rate Limits: https://inference-docs.cerebras.ai/support/rate-limits
- SambaNova Rate Limits: https://docs.sambanova.ai/docs/en/models/rate-limits.md
- GitHub Models (eingestellt): https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models
- Hetzner Inference-Doku: https://docs.hetzner.com/general/company-and-policy/experiments/inference/
- Z.ai Pricing: https://docs.z.ai/guides/overview/pricing
- GWDG Procurement: https://docs.ai.gwdg.de/en/procurement/index.html
- OVHcloud gpt-oss-120b Katalog (UK-Preise): https://www.ovhcloud.com/en-gb/public-cloud/ai-endpoints/catalog/gpt-oss-120b/
- gpt-oss Modellkarte: https://arxiv.org/pdf/2508.10925

### Drittquellen (🟡)
- Groq-Limitsenkung 14.12.2026: https://www.activepieces.com/blog/groq-free-tier-daily-request-limits-2026-guide · https://agentdeals.dev/vendor/groq · https://www.grizzlypeaksoftware.com/articles/p/groq-free-tier-in-2027-whats-left-after-a-year-of-cuts-veoij16h · https://benchlm.ai/free-tier/groq
- Mistral ohne Gratis-API: https://github.com/allut/event-radar/issues/729 · https://github.com/ArboreTeam/Arbore/issues/870 · https://github.com/BloodyDeathRoll/wtw/pull/456 · https://agentdeals.dev/mistral-api-pricing-2026
- Mistral Training/Opt-out: https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training · https://docs.mistral.ai/admin/monitor-comply/privacy-data-controls
- Mistral Education: https://www.aipromonow.com/en/promos/mistral-pro-education-plan-students-teachers · https://dupple.com/learn/mistral-ai-pricing · https://academycon.de/en/ratgeber/mistral-le-chat-students/
- Free-LLM-Änderungen 10/2026: https://free-llm.com/guides/free-llm-apis-october-2026-what-changed · https://free-llm.com/ · https://github.com/nejib1/Free-LLM
- OpenRouter Free-Modelle 12/2026: https://www.betterclaw.io/blog/openrouter-free-models · https://costgoat.com/pricing/openrouter-free-models
- OVHcloud AI Endpoints: https://optinest.de/ai-infrastructure/providers/inference-apis/ovhcloud-ai-endpoints-models-prices-and-data-processing · https://apirank.vip/tutorials/ovhcloud-ai-endpoints-api-review-2026/
- Scaleway: https://optinest.de/ai-infrastructure/providers/inference-apis/scaleway-generative-apis-models-prices-and-data-processing · https://www.scaleway.com/en/generative-apis/
- STACKIT: https://optinest.de/ai-infrastructure/providers/inference-apis/stackit-ai-model-serving-models-prices-and-data-processing · https://www.beri.net/article/eu-sovereign-cloud-for-ai-aws-european-sovereign-cloud-bleu-delos-stackit-compared-2026 · https://wz-it.com/en/blog/european-llm-api-comparison/
- IONOS: https://docs.ionos.com/cloud/support/general-information/price-list/ionos-cloud-inc · https://cloud.ionos.com/managed/ai-model-hub · https://optinest.de/ai-infrastructure/providers/inference-apis/ionos-ai-model-hub-models-prices-and-data-processing
- Hetzner Inference (bezahlt ab 01.12.2026, Experiment-Ende 08.12.2026): https://4geeks.com/en/blog/ai-tools/what-is-hetzner-inference-api · https://www.unite.ai/hetzner-launches-eu-hosted-inference-api-with-zero-data-retention/ · https://emit-solution.com/en/blog/hetzner-inference-experiment-ends · https://github.com/elgorro/aiquila/issues/858
- Aleph Alpha Kolibri: https://www.marktechpost.com/2026/10/04/aleph-alpha-releases-kolibri-a-78-1b-open-weight-english-german-moe-model-with-only-3-46b-active-parameters/ · https://www.eu-startups.com/2026/10/germanys-aleph-alpha-releases-kolibri-a-sovereign-ai-model-for-mission-critical-government-and-industry-applications/
- NVIDIA NIM: https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317 · https://forums.developer.nvidia.com/t/clarification-on-trial-api-use/334275 · https://agentdeals.dev/vendor/nvidia-nim
- Hugging Face: https://huggingface.co/docs/inference-providers/main/en/pricing · https://klymentiev.com/blog/huggingface-inference-api · https://www.usagepricing.com/blueprint/activity/hugging-face-2026-10-15-free-inference-credits-removed
- Together/Fireworks: https://www.eesel.ai/blog/together-ai-pricing · https://freellmapihub.com/p/fireworks-ai
- Chutes: https://free-llm.com/provider/chutes-ai · https://arcanumrpgs.com/blog/chutes-ai-roleplay/
- Nebius: https://startupperks.co/programs/nebius-token-factory-trial-credit · https://aitools.flocci.in/tool/nebius-token-factory
- Cohere: https://www.activepieces.com/blog/cohere-api-a-2026-developer-guide · https://benchlm.ai/free-tier/cohere
- Alibaba Qwen: https://www.developersdigest.tech/models/free-api/qwen · https://creditforstartups.com/resources/qwen-api-key
- Kimi: https://www.kimi.com/en/help/kimi-api/api-free-trial · https://developer.puter.com/tutorials/kimi-api-pricing/
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
- Pollinations / LLM7: https://github.com/xdev-asia/ai-router/pull/24 · https://agentdeals.dev/vendor/pollinations-ai · https://agentdeals.dev/vendor/llm7-io
- IteraCompute: https://github.com/mnfst/awesome-free-llm-apis/pull/161 · https://github.com/pacocartones/free-llm-api-hub/pull/486
- kluster.ai: https://kluster.ai/blog/end-of-life-for-inference-fine-tuning-and-dedicated-deployments
- Ollama Cloud: https://www.ayautomate.com/free-models/ollama-cloud-gpt-oss-120b-cloud · https://www.betterclaw.io/blog/is-ollama-free
- Vercel AI Gateway: https://freeaiapi.org/articles/vercel-api-key-guide · https://stillfree.dev/llm-apis/vercel-ai-gateway/
- AIS.chat/telli Niedersachsen: https://fwu.de/presse/telli-in-weiterem-bundesland-im-einsatz-niedersachsen-fuehrt-ki-chatbot-an-schulen-ein/ · https://www.egovernment.de/niedersachsen-fuehrt-telli-landesweit-an-schulen-ein-a-f6b4dd231216e3e9d36923d180b9109c/ · https://de.wikipedia.org/wiki/AIS.chat · https://github.com/FWU-DE/telli-dialog · https://www.news4teachers.de/2026/05/staatliche-unterrichts-ki-aus-telli-wird-ais-chat-und-schulen-muessen-schon-wieder-alles-aendern/comment-page-1/
- fobizz Niedersachsen: https://fobizz.com/de/niedersachsen/ · https://deutsches-schulportal.de/unterricht/fobizz-schulki-und-co-welche-ki-tools-koennen-schulen-nutzen/
- GWDG/KISSKI: https://kisski.gwdg.de/leistungen/2-02-llm-service/ · https://kisski.gwdg.de/services/infrastructure/software/apikeys/ · https://docs.hpc.gwdg.de/services/saia/index.html
- Gemini-EU-Einschränkung (Sekundär): https://www.zerolimitai.com/free-llm-api/gemini · https://pecollective.com/blog/free-llm-api-tiers-compared-2026/
- Gemma 4 vs. gpt-oss: https://axiomi.si/guides/gpt-oss-vs-gemma-4

---

## Nachtrag 21.12.2026 – Kontingent kostenfrei erhöhen

Nachrecherche (Websuche 21.12.): Cerebras, Mistral, GitHub Models, Gemini (EU) und Hugging Face (Gratis-Guthaben seit 15.10.2026 gestrichen) bleiben ohne dauerhaftes Gratis-Angebot. Neue Gratis-Anbieter, die für eine Schule infrage kommen, wurden nicht gefunden. Der größere Hebel liegt deshalb im eigenen System:

| Nr. | Maßnahme | Erwarteter Gewinn | Aufwand / Risiko |
|---|---|---|---|
| 1 | **Dauerhafter Antwortspeicher** (Cloudflare KV, gratis: 100.000 Lesezugriffe und 1.000 Schreibzugriffe/Tag). Heute liegt der Speicher nur im Arbeitsspeicher des Servers und geht nach kurzer Zeit verloren. | Jede wiederholte Frage kostet keine KI mehr – bei einer Schule der größte Hebel | Claude; Antworten veralten erst mit dem nächsten Wissens-Update (Schlüssel enthält Versionsstand) |
| 2 | **Workers AI: sparsameres Modell** (Gemma 4 26B / GLM-4.7-Flash statt Llama 3.3 70B). Llama kostet ca. 260 Neuronen je Antwort (≈ 38/Tag), Gemma ca. 68 (≈ 147/Tag). Bisher lieferten Gemma/GLM leere Antworten (Nachdenk-Modelle) → Parameter klären. | ca. +100 Antworten/Tag | Claude; braucht Test über einen GitHub-Lauf |
| 3 | **SambaNova-Gratis-Konto** (2 Modelle × 20 Anfragen/Tag) | +40/Tag | Andre: Konto + Schlüssel als GitHub-Secret; Anbieter nennt es „nicht für Produktion“ |
| 4 | **GWDG / KISSKI „Chat AI“** (öffentliche Wissenschafts-Infrastruktur in Göttingen): Gratis-Stufe laut KISSKI-Seite 10 Zugriffe/Minute, 3.000/Monat. Ob Schulen zugelassen sind, ist nicht belegt → Anfrage an kisski-support@gwdg.de. | ca. +100/Tag, datenschutzfreundlichste Lösung | Andre/Schule: Anfrage per E-Mail |
| 5 | **Groq-Zwischenspeicher**: Laut Groq zählen zwischengespeicherte Prompt-Anfänge nicht aufs Limit (belegt für gpt-oss-120b). Der feste Regel-Teil (ca. 2.100 Token) steht bereits vorn. Ob das im Gratis-Tarif greift, ist nicht gemessen. | evtl. +50 % bei einem Groq-Modell | Claude: Messung einbauen |
| 6 | Nicht gratis, aber einmalig: **10 $ bei OpenRouter** → 1.000 statt 50 Gratis-Anfragen/Tag | +950/Tag | widerspricht der Entscheidung „keine Einzahlung“ |

Nicht empfohlen: mehrere Konten beim selben Anbieter (verstößt gegen die Nutzungsbedingungen), gpt-oss-20b zurück in die Kette (hat Angaben erfunden).

Quellen: console.groq.com/docs/prompt-caching und /docs/rate-limits; kisski.gwdg.de/leistungen/2-02-llm-service; docs.ai.gwdg.de; inference-docs.cerebras.ai/support/rate-limits; help.mistral.ai (Experiment-Plan); ai.google.dev/gemini-api/docs/rate-limits; usagepricing.com (Hugging Face 15.10.2026).

---

## Nachtrag 2 vom 21.12.2026 – ausführliche Nachrecherche (alle Anbietergruppen)

Vier Rechercheläufe mit offiziellen Quellen; Einzelberichte mit allen URLs in `docs/recherche-2026-12-21/` (inferenz, hersteller, plattformen, eu-bildung). Rechenbasis: ca. 5.000 Eingabe- + 500 Ausgabe-Token je Antwort.

### Was sich gegenüber dem 18.12. ändert

- **Groq:** Es greift das Token-Tageslimit (200.000/Tag je Modell), nicht die 100 Anfragen → nur ca. **36 Antworten/Tag je Modell**, zwei Modelle ≈ 72 (console.groq.com/docs/rate-limits).
- **Workers AI:** Llama 3.3 70B schafft nur ca. **42 Antworten/Tag**. Sparsamer (developers.cloudflare.com/workers-ai/platform/pricing): Gemma 4 26B ≈ 169, GLM-4.7-Flash ≈ 219, qwen3-30b-a3b-fp8 ≈ 261. Leere Antworten bei Gemma vermutlich, weil das Nachdenken nicht abgeschaltet ist (`chat_template_kwargs: { enable_thinking: false }`) und die Antwort im Feld `choices[0].message.content` steht statt in `response` – ungetestet.
- **OVHcloud:** 200-$-Startguthaben gilt nur 1 Monat und braucht Zahlungsmittel; Schlüssel ohne Zahlungsmittel funktionieren nicht. Anonym bleiben 2 Anfragen/Minute je IP und Modell.
- **Google Gemini/Gemma:** Bedingungen verbieten Gratis-Nutzung für Endnutzer im EWR und zusätzlich Apps, die voraussichtlich von unter 18-Jährigen genutzt werden (aistudio.google.com/docs/terms). Achtung: Die `:free`-Gemma-Modelle bei OpenRouter laufen über Google AI Studio.
- **Z.ai:** Verarbeitung in Singapur (nicht China), „nicht für unter 18-Jährige“.
- **Mistral:** Doku sagt „keine API im Free-Modus“, Hilfe-Center widerspricht → nur ein Testaufruf klärt es.

### Neue Funde

| Anbieter | Gratis-Angebot | Vorbehalte | Beleg |
|---|---|---|---|
| **Munito AI** (Munito AI France SAS, Paris) | Dauerhafter Free-Tarif: 2 Mio. Token/Tag (DeepSeek V4.1 Flash, GLM-5.3-Flash) bzw. 4 Mio./Tag je anderes Chat-Modell (z. B. Gemma 4 12B, Qwen4-35B) → rechnerisch 360–720 Antworten/Tag je Modell. EU-Host `api.eu.munito.ai`, keine Speicherung, kein Training, AVV Teil der AGB. Keine Karte, Telefon-Prüfung. | Läuft auf Restkapazität mit niedriger Priorität (503 möglich), keine Verfügbarkeitszusage; sehr junge Firma (Stammkapital 1.000 €); Kontoinhaber 18+; Deutsch-Qualität und Ausfallrate **nicht getestet**; Datenschutzerklärung/Unterauftragnehmer noch nicht gelesen | offiziell: docs.munito.ai/rate-limits, /gdpr-data-residency, legal.munito.ai/terms (14.12.2026); zweimal unabhängig abgerufen |
| **Requesty** (Gateway) | 200 Gratis-Anfragen/Tag, ohne Karte | Gratis-Modelle nur Gemma 4 31B (30 Tage Speicherung, Standort „global“) und NVIDIA-Nemotron (Training) | offiziell: docs.requesty.ai/features/free-models |
| **CLōD** | 50 Anfragen / 200.000 Token/Tag | Datenstandort unbekannt | offiziell: clod.io/free-cheap-ai |
| **GWDG „Chat AI Free“** | Schulen nicht ausgeschlossen; Limits widersprüchlich (400–800/Tag bzw. 3.000/Monat) | Gratis nur „for testing and evaluation“; öffentliche Anwendungen = bezahlter Vertrag (rechnerisch ca. 4–14 €/Monat) | offiziell: docs.ai.gwdg.de, kisski.gwdg.de |

### Bestätigt ohne brauchbares Gratis-Angebot

Cerebras, Together, Fireworks, Hyperbolic, DeepInfra, Novita, Nebius, Chutes, Featherless, Baseten, NVIDIA NIM (nur Prototyping), Cohere (keine Produktion, nicht für Minderjährige), OpenAI (Gratis-Token nur mit Guthaben und Trainingsfreigabe), Anthropic, xAI, DeepSeek, Alibaba (nur Singapur), Kimi, Meta, Microsoft/GitHub Models, AWS Bedrock, IBM (≈ 2 Antworten/Tag), Hugging Face, Ollama Cloud, Puter, Vercel, Oracle Always Free (zu langsam), Browser-KI. Cloudflare-Förderprogramme und Nonprofit-Programme von Microsoft/Google/AWS schließen staatliche Schulen aus; KI-Servicezentren (WestAI, hessian.AI) erlauben keinen Produktivbetrieb.

### Empfohlene Reihenfolge

1. **Workers AI auf sparsames Modell umstellen** (Gemma 4 26B oder qwen3-30b, Nachdenken aus) → +130 bis +220 Antworten/Tag, kein neues Konto.
2. **Dauerhafter Antwortspeicher in Cloudflare KV** → wiederholte Fragen kosten nichts.
3. **Munito AI testen** (Konto durch Andre, Schlüssel als Secret; zuerst hinten in der Kette, Qualität und Ausfälle messen) → möglicherweise +300 bis +700/Tag bei EU-Datenhaltung.
4. **Groq-Zwischenspeicher messen** (evtl. +22/Tag), **SambaNova** (+40/Tag).
5. **Anfragen stellen:** GWDG (API-Key mit ehrlicher Zweckangabe, schriftliche Erlaubnis für öffentlichen Chatbot) und NLQ/Kultusministerium (AIS.chat-API).
