# Recherche: Modell-Hersteller und ihre eigenen APIs (Gratis-Zugänge)

**Stand: 21.12.2026** · Rechenbasis: 1 Antwort ≈ 5.000 Eingabe- + 500 Ausgabe-Token (5.500 Token).
**Belegstatus:** ✅ = offiziell belegt (heute auf der Anbieterseite gelesen) · 🟡 = nur Drittquelle · ❓ = nicht herausgefunden / widersprüchlich.

## Kurzfazit

In diesem Bereich gibt es **keinen neuen Gratis-Zugang, der für einen öffentlichen Schul-Chatbot mit minderjährigen EU-Nutzern sauber zulässig ist**. Die zwei technisch großen Gratis-Töpfe (Google Gemma 4 / Gemini Flash-Lite und Z.ai GLM-4.7-Flash) scheitern an den Nutzungsbedingungen bzw. am Datenstandort. Alle anderen Hersteller bieten entweder nichts Kostenloses, nur ein einmaliges Startguthaben oder verlangen eine Einzahlung.

Drei Punkte weichen von der Recherche vom 18.12. ab oder schärfen sie:

1. **Google – das Hindernis ist größer als bisher notiert.** Die Bedingungen verbieten nicht nur das Gratis-Kontingent für EU-Endnutzer, sondern generell (auch bezahlt) Apps, die „wahrscheinlich von unter 18-Jährigen genutzt werden“. Die alte Notiz „betrifft den Betreiber, nicht die Schüler“ stimmt so nicht.
2. **Google – Datenregel in der EU ist besser als notiert:** Sitzt der Entwickler im EWR, gelten die Datenschutzregeln der Bezahl-Dienste (kein Training) auch für das Gratis-Kontingent. Das hebt das Verbot aus Punkt 1 aber nicht auf.
3. **Mistral – offizielle Seiten widersprechen sich.** Die Doku sagt „keine API-Nutzung im Free mode (Fehler 402)“, das Hilfe-Center sagt „Free mode (Standard) hat die niedrigsten Limits, für Evaluation und Prototyping“. Klären lässt sich das nur mit einem Testaufruf mit dem vorhandenen Schlüssel.

---

## 1. Google (Gemini API / AI Studio)

### Die genauen Klauseln (✅ wörtlich aus https://aistudio.google.com/docs/terms, gültig ab 23.03.2026)

| Thema | Wortlaut | Bedeutung für Tegel |
|---|---|---|
| Alter | „You must be 18 years of age or older to use the APIs. You also will not use the Services as part of a website, application, or other service (collectively, "API Clients") that is directed towards or is likely to be accessed by individuals under the age of 18.“ | Der erste Satz betrifft den Betreiber. Der **zweite Satz betrifft die Endnutzer** und gilt für alle „Services“, also auch für die bezahlte Stufe. Ein Schul-Chatbot wird wahrscheinlich von unter 18-Jährigen genutzt → **nicht zulässig, auch nicht gegen Bezahlung.** |
| EWR | „You may use only Paid Services when making API Clients available to users in the European Economic Area, Switzerland, or the United Kingdom.“ | Maßgeblich ist der **Standort der Endnutzer**, nicht der des Entwicklers. Selbst testen in Deutschland ist gratis erlaubt, eine App für EU-Nutzer nur mit Bezahl-Dienst. |
| Daten im EWR | „If you're in the European Economic Area, Switzerland, or the United Kingdom, the terms under "How Google uses Your Data" in "Paid Services" apply to all Services, including Google AI Studio and unpaid quota in the Gemini API, even though they are offered free of charge.“ | Bezieht sich auf „you“ = den Entwickler. Für Entwickler im EWR gilt also auch gratis: kein Training mit den Eingaben, Verarbeitung nach Googles Auftragsverarbeitungs-Zusatz. |
| Wann ist es „Paid“? | „Your access to Gemini API is a "Paid Service" only when accessing the API through a Cloud Project associated with an active billing account.“ | Bezahl-Stufe braucht ein Abrechnungskonto mit Vorauszahlung, üblicherweise mindestens 5 $ (✅ https://aistudio.google.com/docs/billing) → widerspricht „keine Einzahlung“. |
| Datenstandort | „This data may be stored transiently or cached in any country in which Google or its agents maintain facilities.“ | Kein zugesicherter EU-Standort. |

Hinweis: Googles Abrechnungs-FAQ sagt, die Gratis-Stufe sei im EWR verfügbar (✅ https://aistudio.google.com/docs/billing). Das ist kein Widerspruch zur Klausel oben: Verfügbar für den Entwickler ja, für eine App mit EU-Endnutzern nein. Deutschland steht in der Regionsliste (✅ https://aistudio.google.com/docs/available-regions).

### Limits der Gratis-Stufe

- Google **veröffentlicht für Text-Modelle keine Gratis-Limits mehr**; sie stehen nur nach Anmeldung unter aistudio.google.com/rate-limit (✅ https://aistudio.google.com/docs/rate-limits – dort nur Tabellen für Spezialmodelle, mit dem Zusatz „Specified rate limits are not guaranteed“). Limits gelten pro Projekt, Tageswechsel um Mitternacht Pazifik-Zeit.
- Gratis nutzbare Modelle (✅ https://aistudio.google.com/docs/pricing): Gemini 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite, 3.1 Flash-Lite, 3 Flash Preview, 2.5 Flash-Lite, **Gemma 4** (nur gratis, keine Bezahl-Stufe). Nicht gratis: Gemini 4 Carbon/Neon, 3.1 Pro.
- Ablesungen Dritter (🟡 https://www.aifreeapi.com/en/posts/gemini-api-free-tier-rate-limits, Ablesungen vom 02.09. und 21.10.2026 aus je einem Projekt):

| Modell | Anfragen/Min | Token/Min | Anfragen/Tag |
|---|---|---|---|
| Gemini 3.8 Flash, 3.6 Flash | 5 | 250.000 | 20 |
| Gemini 3.5 / 3.1 Flash-Lite | 15 | 250.000 | 500 |
| Gemma 4 | 30 | nicht berichtet | 14.400 |

  Andere Drittquellen nennen für Flash-Lite 10 Anfragen/Min bzw. nur 20/Tag → **widersprüchlich**.
- Gratis-Stufe laut Preisseite: „Used to improve our products: Yes“ (außerhalb EWR-Sonderregel, siehe oben).
- OpenAI-kompatibel: ja, `https://generativelanguage.googleapis.com/v1beta/openai/` (🟡 über Sammelliste, bekannt aus Google-Doku).
- Kreditkarte: für Gratis-Stufe nein.

**Für Schul-Chatbot geeignet? Nein.** Gratis-Kontingent für EU-Endnutzer untersagt, und Apps für unter 18-Jährige generell untersagt. Das gilt auch für Gemma über die Gemini-API (gleiche Bedingungen; die Bedingungen erwähnen Gemma nicht gesondert). Gemma 4 bleibt nutzbar über Cloudflare Workers AI und OpenRouter (dort gelten deren Bedingungen).

---

## 2. Mistral

| Frage | Ergebnis | Beleg |
|---|---|---|
| Gratis-API im „Free mode“? | Doku: „Free mode includes a monthly allowance for trying Vibe and Studio, but no API usage.“ Schlüssel lassen sich anlegen, aber „Model requests made with these keys, such as chat completions, fail with HTTP status 402 (code 2314).“ | ✅ https://docs.mistral.ai/deployment/ai-studio/tier |
| Gegenstimme | Hilfe-Center (aktualisiert „over a week ago“): „Free mode (the default) has the lowest limits, intended for evaluation and prototyping.“ und „use a pay-as-you-go API key created in the console on Free mode or with pay-as-you-go“ | ✅ https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them |
| „Experiment“-Plan | Beide Hilfe-Artikel dazu liefern heute 404 (gelöscht). | ✅ eigener Abruf (404) von help.mistral.ai/en/articles/450104-… und 455206-… |
| Schnellstart-Doku | verlangt „A Mistral account on a plan with API access“ und verweist auf Zahlungsmethode | ✅ https://docs.mistral.ai/getting-started/quickstarts/studio/activate-and-generate-api-key |
| Codestral-Gratis-Endpoint | Nichts Offizielles gefunden; Sammelseiten widersprechen sich (gratis / nicht gratis). | 🟡 ❓ |
| Education-Angebot | Preisseite zeigt heute kein Education-/Studenten-Angebot (Pläne: Free, Pro 14,99 $, Team 24,99 $). Laut Preis-Beobachtern wurde der Studententarif um den 10.–16.12.2026 von der Preisseite entfernt; der Hilfe-Artikel dazu liefert 404. Die gebündelten API-Guthaben im Pro-Plan sollen seit ca. 21.11.2026 nicht mehr gelistet sein. | ✅ https://mistral.ai/pricing · 🟡 https://pricingsaas.com/news/article/mistral-removed-its-pro-student-discount · 🟡 https://www.usagepricing.com/blueprint/activity/mistral-ai-2026-12-16-vibe-student-plan-dropped |
| Training | Free mode: Eingaben/Ausgaben dürfen fürs Training genutzt werden, Widerspruch möglich | ✅ https://help.mistral.ai/en/articles/347617-do-you-use-my-user-data-to-train-your-artificial-intelligence-models |
| Einzige Gratis-API | Moderationsmodell („Mistral Moderation 2“) | 🟡 Suchergebnis |

**Bewertung:** Die offiziellen Mistral-Seiten widersprechen sich. Die Mehrzahl der Belege (Doku, gelöschte Experiment-Artikel, Entwicklerberichte seit 11/2026) spricht dafür, dass es keine Gratis-API mehr gibt. **Empfohlener 1-Minuten-Test:** ein Chat-Aufruf mit dem alten Mistral-Schlüssel – kommt 402, ist es endgültig geklärt; kommt eine Antwort, wäre Mistral (EU, gutes Deutsch) wieder ein Kandidat, allerdings mit Training-Voreinstellung, die man abschalten müsste. Ob das schon live geprüft wurde, geht aus den Projektnotizen nicht eindeutig hervor.

---

## 3. Übersichtstabelle aller Hersteller

| Anbieter | Gratis-Angebot | Limits | Karte/Telefon | Produktiv / Endnutzer erlaubt? | Minderjährige | Training mit Eingaben | Datenstandort | OpenAI-kompatibel | Beleg |
|---|---|---|---|---|---|---|---|---|---|
| **Google Gemini/Gemma** | ja, dauerhaft | siehe oben (nur Drittquellen) | nein | **nein** für EU-Endnutzer (nur Paid) | **Apps für u18 verboten** | gratis ja; für EWR-Entwickler nein | weltweit | ja | ✅ Terms, 🟡 Limits |
| **Mistral** | sehr wahrscheinlich nein (402) | – | Zahlungsmethode für API | – | – | Free mode: ja (abwählbar) | EU | ja | ✅, in sich widersprüchlich |
| **Cohere** | Trial-Key, dauerhaft | 1.000 Aufrufe/Monat, Chat 20/Min | nein | **nein**: „not permitted to be used for production or commercial purposes“ | „not intended to be used by minors“; Betreiber volljährig | ja, für Forschung/Entwicklung nach De-Identifizierung, kein Widerspruch genannt | USA/Kanada/UK | ja (`/compatibility/v1`) | ✅ https://docs.cohere.com/docs/rate-limits · ✅ https://cohere.com/pricing · ✅ https://cohere.com/privacy |
| **OpenAI** | Gratis-Tages-Token gegen Datenfreigabe | 250.000/Tag (große Modelle) bzw. 2,5 Mio./Tag (mini/nano) für „Build“; 1 Mio./10 Mio. für „Launch/Grow“ | **Guthaben nötig**: „You need a positive account balance“ | ja | – | **ja, das ist die Gegenleistung** | USA | ja | ✅ https://help.openai.com/en/articles/10306912-sharing-feedback-evaluation-and-fine-tuning-data-and-api-inputs-and-outputs-with-openai |
| OpenAI Nonprofit | nur ChatGPT-Rabatte, **keine API** („nonprofit discounts are only available for ChatGPT Business Standard seats and ChatGPT Enterprise“) | – | – | – | – | – | – | – | ✅ https://help.openai.com/en/articles/9359041-openai-for-nonprofits |
| **Anthropic** | kein Gratis-API-Zugang für Schulen. Programme: Hochschul-Plan, „Claude for Teachers“ (Bedingungen als US K-12 gekennzeichnet), Gratis-Zugang für Wissenschaftler | – | – | – | – | – | – | – | ✅ https://claude.com/solutions/education |
| **xAI** | Abrechnungs-Doku nennt keine Gratis-Guthaben mehr; Seite zum Datenfreigabe-Programm liefert 404. Früher 150 $/Monat nach 5 $ Ausgabe, EU-Länder ausgeschlossen. | – | – | – | – | – | – | ja | ✅ https://docs.grok.com/docs/key-information/billing · 🟡 Drittquellen (widersprüchlich, ob/ wann beendet) |
| **DeepSeek** | keins auf der Preisseite | – | Vorauszahlung | – | – | ❓ | China | ja | ✅ https://api-docs.deepseek.com/quick_start/pricing |
| **Alibaba Model Studio (Qwen)** | einmalig, typ. 1 Mio. Token je Modell, 90 Tage | ≈ 180 Antworten je Modell, einmalig | Konto mit vollständigen Angaben; Karte ❓ | ja | ❓ | laut Alibaba-FAQ nein (🟡) | **nur Singapur**: „Only models in the Singapore region are entitled to free quotas; other regions have no free quota.“ → Frankfurt ohne Gratis-Kontingent | ja | ✅ https://www.alibabacloud.com/help/en/model-studio/new-free-quota (Stand 21.12.2026) |
| **Z.ai (Zhipu international)** | GLM-4.7-Flash, GLM-4.5-Flash, GLM-4.6V-Flash dauerhaft „Free“ | offiziell nur im Konto sichtbar (z.ai/manage-apikey/rate-limits); Drittquellen: 1 gleichzeitige Anfrage, teils „~1.000/Tag“ (unbestätigt) | ❓ | ja, Einbau in eigene Apps für Endnutzer erlaubt | Datenschutzerklärung: „not directed to, or intended for, individuals under 18“; u18 nur mit Erlaubnis der Eltern | API: „will not train models on such User Content“ (Ausnahmen Missbrauch/Sicherheit) | **Singapur** („generally processed in Singapore“), Vertragspartner Firma in Singapur, Recht von Singapur, DSGVO/EWR nicht erwähnt | ja (`https://api.z.ai/api/paas/v4/`) | ✅ https://docs.z.ai/guides/overview/pricing · ✅ https://docs.z.ai/legal-agreement/privacy-policy · ✅ https://docs.z.ai/legal-agreement/terms-of-use · 🟡 Limits |
| **Moonshot / Kimi** | keins: „a minimum recharge of $1 is required to start using the API“; 5 $-Gutschein erst ab 5 $ Einzahlung | – | Einzahlung | – | – | ❓ | China/Singapur ❓ | ja | ✅ https://platform.kimi.ai/docs/pricing/limits |
| **MiniMax** | keins in der Preis-Doku; Startguthaben nur laut Drittquellen | – | Aufladung | – | – | ❓ | China ❓ | ja | ✅ https://platform.minimax.io/docs/guides/pricing-paygo · 🟡 |
| **AI21** | einmalig 10 $ | Preisseite: 7 Tage; Doku laut Sammelliste: 3 Monate → **widersprüchlich** | nein | nur Evaluation | ❓ | nicht für Basismodelle (🟡) | Israel/USA ❓ | ❓ | ✅ https://www.ai21.com/pricing/ · 🟡 https://github.com/ai-gateways/awesome-free-ai-providers |
| **Reka** | nur Video-API (3 Stunden Video); Chat-API braucht Guthaben | – | – | – | – | Gratis-Nutzung: ja | ❓ | ja (Chat) | 🟡 Sammelliste mit Verweis auf docs.reka.ai |
| **Perplexity** | keins (alles nutzungsbasiert) | – | Zahlung | – | – | – | USA | teilweise | ✅ https://docs.perplexity.ai/guides/pricing |
| **Meta** | keins. Llama-API-Adresse leitet auf dev.meta.ai um; dort „Pay-as-you-go“ (Muse-Modelle), günstigstes Modell Muse Ember 1.1 zu 0,07 $ / 0,35 $ je 1 Mio. Token | – | Zahlung | – | ❓ | nur im „Contributor mode“ (Abo) | ❓, EU nicht erwähnt | ❓ | ✅ https://dev.meta.ai/docs/overview.md · ✅ https://dev.meta.ai/docs/pricing-rate-limits |
| **Microsoft (Foundry)** | **kein Gratis-Nachfolger** für GitHub Models (eingestellt 30.07.2026): „Unlike GitHub Models, which was free with rate limits, Foundry Models usage is billed to your Azure subscription“; Voraussetzung „Azure subscription with a valid payment method“ | Azure-Startguthaben 200 $/30 Tage (🟡), Nutzbarkeit für Modelle unklar | Karte + Telefon | – | – | nein | wählbar (EU möglich) | ja | ✅ https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/quickstart-github-models (Stand 16.12.2026) |
| **Amazon Bedrock** | nur allgemeines AWS-Startguthaben: 100 $ + bis zu 100 $ für Aufgaben; Bedrock im Gratis-Plan enthalten | **6 Monate, dann wird das Konto geschlossen** und nach 90 Tagen gelöscht | laut FAQ für die meisten Neukunden keine Zahlungsmethode | ja | ❓ | nein (🟡) | wählbar (Frankfurt möglich) | ja | ✅ https://aws.amazon.com/free/ · ✅ https://aws.amazon.com/free/free-tier-faqs/ |
| **IBM watsonx.ai Lite** | dauerhaft, aber winzig: 300.000 Token/Monat | ≈ 54 Antworten/**Monat** (≈ 2/Tag); 2 Anfragen/Sek. (🟡); Löschung nach 30 Tagen ohne Aktivität | **Karte nötig** („Payment details are required up front“) | nicht ausdrücklich verboten; „Production“ steht erst beim Bezahl-Plan | ❓ | nein (🟡) | wählbar (Frankfurt) ❓ | nur über Gateway (🟡) | ✅ https://www.ibm.com/products/watsonx-ai/pricing · ✅ https://www.ibm.com/products/cloud/free |

---

## 4. Rangliste der möglichen Gratis-Zugewinne (ehrlich bewertet)

| Rang | Quelle | Geschätzte Antworten/Tag | Zulässig für Tegel? | Empfehlung |
|---|---|---|---|---|
| 1 | **Mistral – Testaufruf mit vorhandenem Schlüssel** | unbekannt (0 bei 402; früher sehr viel) | ja, falls es funktioniert (EU-Anbieter; Training abwählen) | **Einzige Maßnahme ohne Risiko: 1 Testaufruf.** Erwartung: eher 402. |
| 2 | Z.ai GLM-4.7-Flash | technisch wohl einige hundert (1 Anfrage gleichzeitig; Tageslimit unbelegt) | **zweifelhaft**: Verarbeitung in Singapur, keine DSGVO-Zusagen, Dienst „nicht für unter 18“ | Nur nach Rücksprache mit dem/der Datenschutzbeauftragten; dasselbe Modell läuft bereits gratis über Cloudflare Workers AI. |
| 3 | Google Gemma 4 über Gemini-API | technisch sehr viele (🟡 14.400 Anfragen/Tag, Token-Limit unbekannt) | **nein** (EU-Endnutzer nur mit Paid; Apps für u18 verboten) | Nicht einbauen. |
| 4 | Google Gemini 3.5/3.1 Flash-Lite | 🟡 bis 500 | **nein** (wie Rang 3) | Nicht einbauen. |
| 5 | Cohere Trial-Key | ≈ 33 (1.000/Monat) | **nein** (Produktivnutzung untersagt, Training ohne Widerspruch, nicht für Minderjährige) | Nicht einbauen. |
| 6 | Alibaba Model Studio | einmalig ≈ 180 je Modell, kein Tageswert | nein (nur Singapur, läuft nach 90 Tagen ab) | Nicht einbauen. |
| 7 | AWS Bedrock Startguthaben | 200 $ reichen rechnerisch lange, aber Konto endet nach 6 Monaten | nur Übergang; Konto wird geschlossen | Nicht als Dauerlösung. |
| 8 | IBM watsonx Lite | ≈ 2 | Karte nötig, zu klein | Nicht einbauen. |
| – | OpenAI Datenfreigabe-Token | bis ≈ 45 (große Modelle) bzw. ≈ 450 (mini) | nein: Einzahlung nötig **und** Schülereingaben gingen ins Training | Nicht einbauen. |

**Summe sauberer Zugewinne aus diesem Bereich: 0 Antworten/Tag** (bzw. unbekannt, falls der Mistral-Test wider Erwarten gelingt).

## 5. Korrekturen für docs/KI-ANBIETER-RECHERCHE.md

1. Zeile „Gemini Free“ (Abschnitt 1): Die Klausel zum Alter betrifft **auch die Endnutzer** („likely to be accessed by individuals under the age of 18“) und gilt unabhängig von gratis/bezahlt. Zusätzlich neu: EWR-Entwickler erhalten auch gratis die Paid-Datenregeln (kein Training).
2. Mistral: Hinweis ergänzen, dass Hilfe-Center und Doku sich widersprechen; Experiment-Artikel sind gelöscht (404); Education-Tarif ist laut Preisbeobachtern seit ca. 10.–16.12.2026 von der Preisseite verschwunden (Abschnitt 2.4 der alten Recherche ist damit überholt).
3. Z.ai: Datenstandort ist **Singapur** (nicht „China, nicht angegeben“); API-Inhalte werden laut Bedingungen nicht fürs Training genutzt.
4. Alibaba: „nur Singapur“ ist jetzt ✅ offiziell belegt (bisher 🟡).
5. Moonshot/Kimi: kein Testguthaben ohne Einzahlung (✅; bisher 🟡 „2 $ Testguthaben“).
6. Cohere: Limits und Produktionsverbot jetzt ✅ offiziell belegt.
7. Meta: neuer Eintrag – eigene API ist kostenpflichtig (dev.meta.ai), kein Gratis-Kontingent.
8. Microsoft: kein Gratis-Nachfolger für GitHub Models (✅).

## 6. Nicht herausgefunden

- Googles aktuelle Gratis-Limits je Modell aus erster Hand (nur nach Anmeldung in AI Studio sichtbar).
- Ob Mistral-Schlüssel im Free mode heute tatsächlich 402 liefern (kein Live-Test durchgeführt).
- Echte Limits von Z.ai für GLM-4.7-Flash (nur im Konto sichtbar).
- Ob das frühere xAI-Datenfreigabe-Programm offiziell beendet ist (Seite 404, keine Ankündigung gefunden).
- AI21: Laufzeit des Startguthabens (7 Tage vs. 3 Monate).
- Ob Schulen bei OpenAI/Goodstack als Nonprofit gelten (für die API ohnehin ohne Belang).
