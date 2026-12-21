# Recherche: Europäische, deutsche, öffentliche und Bildungs-Angebote für eine kostenlose LLM-API

**Stand: 21.12.2026** · Für: Chatbot „Tegel“ (BBS Lingen – Technik und Gestaltung) · Bedarf: 200–1.000 Antworten/Tag, je ca. 5.000 Eingabe- + 500 Ausgabe-Token (= 5,5 Mio. Token/Tag bei 1.000 Antworten).

**Belegstatus:** ✅ = offiziell belegt (heute auf der Anbieterseite gelesen) · 🟡 = nur Drittquelle bzw. nur Suchtreffer-Auszug · ❓ = nicht herausgefunden / widersprüchlich.

---

## 1. Kurzfazit

1. **Es gibt keinen offiziellen, dauerhaft kostenlosen EU-/Bildungs-Weg, der einen öffentlichen Endnutzer-Chatbot ausdrücklich erlaubt.** Alle Gratis-Angebote sind entweder „nur Test/Evaluation/Forschung/Prototyp“ oder einmalige Startguthaben.
2. **Der mit Abstand beste Kandidat bleibt GWDG/KISSKI (Göttingen):** Schulen sind *nicht ausgeschlossen* (Registrierung mit normaler E-Mail möglich, „Infrastrukturleistungen für Firmen und Institutionen“), das Gratis-Kontingent ist ordentlich (je nach Doku-Stelle 400–800 Anfragen/Tag), Standort Niedersachsen, kein Training, keine Speicherung. **Aber:** Gratis-Stufe offiziell nur „für Test- und Evaluationszwecke“; „öffentlich zugängliche Anwendungen“ nennt die GWDG als typischen Fall für den **bezahlten** Vertrag „Chat AI Flexible“. → Ohne schriftliche Erlaubnis der GWDG wäre ein Dauerbetrieb ein Verstoß gegen den Zweck der Gratis-Stufe. Deshalb: **anfragen**, nicht einfach nutzen.
3. **AIS.chat (ehem. telli)** hat technisch eine API-Komponente mit Schlüsseln pro Bundesland, aber **keinen dokumentierten Weg für Schulen**, eigene Anwendungen anzuschließen. Nur per Anfrage beim Land (NLQ/MK) zu klären.
4. **Nonprofit-Programme der US-Konzerne (Microsoft, Google, AWS) schließen Schulen ausdrücklich aus.** Ein gemeinnütziger **Förderverein** (e. V. mit Freistellungsbescheid) könnte über Stifter-helfen/TechSoup theoretisch Azure- oder AWS-Guthaben bekommen – Einordnung als „Bildungseinrichtung“ ist aber ungeklärt, und es sind US-Clouds.
5. **Korrektur zur Recherche vom 18.12.:** Das OVHcloud-Startguthaben (200 $) ist **nur 1 Monat gültig** und braucht eine hinterlegte Zahlungsmethode – es deckt den Betrieb also *nicht* „lange“. OVH-Schlüssel ohne Zahlungsmethode funktionieren für AI Endpoints nicht. Der anonyme Zugang (2 Anfragen/Min. pro IP und Modell) ist jetzt **offiziell belegt**.

---

## 2. Tabelle aller geprüften Angebote

### 2.1 GWDG / KISSKI „Chat AI“ / SAIA-API (Göttingen)

| Punkt | Ergebnis | Beleg |
|---|---|---|
| Wer darf? | Academic Cloud ist „für Hochschulen und Forschungseinrichtungen“ – **aber** eine AcademicID kann jeder mit E-Mail + Passwort anlegen („Neuregistrierung“). KISSKI-FAQ: Infrastrukturleistungen „stehen nur Firmen und Institutionen zur Verfügung, jedoch nicht Privatpersonen“. Schulen werden nirgends genannt, aber auch nicht ausgeschlossen. | ✅ https://kisski.gwdg.de/footer/faq/ · ✅ https://docs.ai.gwdg.de/en/procurement/index.html |
| Gratis-Stufe | „Chat AI Free“: Zugriff auf die in Göttingen gehosteten Open-Weight-Modelle „for testing and evaluation purposes“, kostenlos, „on an individual basis without further contractual agreements“. KISSKI-Seite: „Die Basis-Limits sind kostenfrei und darüber hinaus ist ein Vertragsabschluss notwendig.“ | ✅ https://docs.ai.gwdg.de/en/services/chat-ai/procurement/index.html · ✅ https://kisski.gwdg.de/services/infrastructure/software/apikeys/ |
| Limits (Widerspruch!) | Doku-Text: neue Konten **1/Sekunde, 400/Stunde, 800/Tag**. Beispiel-Antwortkopf auf derselben Seite (datiert 21.09.2026): **10/Minute, 200/Stunde, 400/Tag, 3.000/Monat**. Zusatz: Gratis-Limits werden „periodisch“ an freie Kapazität angepasst (Gratis-Zugang läuft auf Restkapazität). Die echten Werte stehen in den Antwortköpfen des eigenen Schlüssels (`x-ratelimit-limit-*`). | ✅ https://docs.ai.gwdg.de/en/services/saia/technical/api/basics/ · ✅ https://docs.ai.gwdg.de/en/services/saia/administration/rate-limits/ |
| Reicht das? | 3.000/Monat ≈ 100/Tag (Zusatz-Baustein). 800/Tag würde den Normalbetrieb fast allein tragen. | eigene Rechnung |
| Modelle | u. a. GPT OSS 120B, Gemma 4 31B, Qwen 3.8 27B, Qwen 3.6 35B, Llama 3.1 8B, EuroLLM 22B, Apertus 70B, DeepSeek V4 Flash, GLM 5.3 / 5.3 Flash, Kimi K3, Mistral Large 4 (alle in Göttingen gehostet). OpenAI-kompatibel: `https://chat-ai.academiccloud.de/v1/chat/completions` | ✅ https://docs.ai.gwdg.de/en/procurement/token-price/ · ✅ API-Basics (s. o.) |
| Antragsweg | 1) AcademicID anlegen (academiccloud.de). 2) API-Key „buchen“ über https://kisski.gwdg.de/services/infrastructure/software/apikeys/ → Formular fragt geplante Nutzung ab, Anfrage wird intern geprüft. Kontakt: kisski-support@gwdg.de, Verträge: support@gwdg.de / verkauf@gwdg.de | ✅ KISSKI-FAQ, ✅ Procurement |
| Nutzungsbedingungen | KISSKI-AGB (Version 2 vom 03.04.2024, weiterhin verlinkt): Nutzung „im Rahmen von Pilotprojekten **ausschließlich zu nicht-kommerziellen Forschungszwecken** kostenfrei“; „keine persönlichen oder personenbezogenen Daten“; Pflicht zu kurzem Nutzungsbericht. KI-Dienste-Bedingungen: bei Nutzung im Auftrag einer Organisation „sollte“ ein AVV mit der GWDG geschlossen werden. API-Schlüssel darf nicht an andere weitergegeben werden. | ✅ https://kisski.gwdg.de/docs/nutzungserklaerung.pdf · ✅ https://docs.ai.gwdg.de/user/terms-and-conditions/terms-of-use/index.html |
| Öffentlicher Chatbot erlaubt? | **Gratis: nicht ausdrücklich erlaubt, eher nein.** „Chat AI Flexible“ (bezahlt, monatliche Abrechnung): „Typical use cases are publicly accessible applications.“ Dafür braucht die Organisation zusätzlich einen „Academic Cloud Basic“-Vertrag (12 Monate). | ✅ Chat-AI-Procurement (s. o.) |
| Kosten bezahlt | Unverbindliche Beispielpreise pro 1 Mio. Token: GPT OSS 120B 0,0029 € ein / 0,8766 € aus; Qwen 3.6 35B 0,0114 / 0,6057; Gemma 4 31B 0,139 / 2,33. → bei 1.000 Antworten/Tag mit GPT OSS 120B rechnerisch **≈ 14 €/Monat**, bei 300/Tag ≈ 4 €. Kosten des Academic-Cloud-Basic-Vertrags: ❓ nicht herausgefunden. | ✅ https://docs.ai.gwdg.de/en/procurement/token-price/ (als „illustrative, non-binding“ gekennzeichnet) |
| Datenschutz | Rechenzentrum Göttingen (Niedersachsen), keine Speicherung von Anfragen, kein Training, AVV möglich. | ✅ https://docs.ai.gwdg.de/en/services/chat-ai/usage/faq/index.html |

### 2.2 Länder- und Bundes-Angebote für Schulen, KI-Servicezentren, Hochschul-Dienste

| Angebot | Wer darf? | API für eigene Schul-Anwendung? | Kosten | Eignung für öffentlichen Chatbot | Beleg |
|---|---|---|---|---|---|
| **AIS.chat** (ehem. telli; FWU im Auftrag der Länder) | Lehrkräfte/Schüler öffentlicher Schulen, in Niedersachsen landesweit über das Medienregal der Niedersächsischen Bildungscloud | Der offene Quellcode enthält eine API-Komponente (`apps/api`); Schlüssel werden vom Admin **pro Projekt = Bundesland** erzeugt. **Kein dokumentierter Weg für Schulen.** Das frühere Repository `telli-api` gibt es nicht mehr (404), Nachfolger: `FWU-DE/ais-chat`. | für Schulen gratis (Chat-Oberfläche) | Nein, solange das Land keinen Schlüssel herausgibt → nur per Anfrage klärbar | ✅ https://github.com/FWU-DE/ais-chat · ✅ https://www.mk.niedersachsen.de/startseite/aktuelles/presseinformationen/niedersachsen-bringt-ki-in-den-unterricht-schul-chatbot-startet-landesweit-248679.html |
| **Niedersächsische Bildungscloud / NLQ / n-21** | Schulen in Niedersachsen | Keine KI-API für eigene Anwendungen gefunden. NLQ-Tagung „Offene KI in der Schule“ (02/2026) empfiehlt Aufbau einer souveränen Schul-KI-Infrastruktur – also noch nicht vorhanden. | – | Nein | 🟡 Suchtreffer (Ergebnisbericht der Tagung, Wikimedia Commons); ❓ |
| **WestAI** (KI-Servicezentrum, RWTH Aachen u. a.) | Wer nicht an einer NRW-Hochschule ist, kann per E-Mail Zugang zu den LLMs der RWTH beantragen (Institution + Kurzbeschreibung) | Ja, OpenAI-kompatibel | Kosten nicht genannt; Servicezentren arbeiten laut Drittquelle derzeit kostenfrei | **Nein:** „exclusively for exploratory research and prototyping“, best effort, keine Verfügbarkeitsgarantie, Beta | ✅ https://help.itc.rwth-aachen.de/service/5a9d03f1675f4f85ac9b3fd7bb853d44/article/80525f9e55c443af86d2698d0cbed743/ (Kontakt: contact@westai.de) |
| **hessian.AI** (KI-Servicezentrum) | Unternehmen, Forschungseinrichtungen, staatliche Institutionen (Projektantrag, zunächst 3 Monate) | **Keine gehostete LLM-API** – nur GPU-Rechenzeit für Training/Proof of Concept und Beratung | kostenfrei (gefördert) | Nein (kein Inferenz-Dienst) | ✅ https://www.hessian.ai/de/compute-dienstleistungen/ · ✅ https://hessian.ai/de/ki-servicezentrum/ |
| **KI-Servicezentrum Berlin-Brandenburg** (HPI) | Benannte Projektmitglieder von Pilotprojekten | keine öffentliche LLM-API gefunden | kostenfrei für Pilotprojekte | Nein: kein Produktionsbetrieb, kein Hosting von Produkten | 🟡 Suchtreffer (HPI-Nutzungsbedingungen 11.03.2024, MWFK-PDF) |
| **KI:connect.nrw** | Angehörige der 36 öffentlichen NRW-Hochschulen | API-Schlüssel nur für eingeloggte Hochschulangehörige | – | Nein (nur NRW-Hochschulen) | 🟡 Suchtreffer (RWTH-, FernUni-Seiten) |
| **HAWKI, bwGPT, KIT KI.Toolbox, Uni-Potsdam-LLM-Proxy, ScaDS.AI-LLM-API (TU Dresden)** | jeweils eigene Hochschulangehörige | teils ja, aber nur intern | – | Nein für eine niedersächsische Schule. (ScaDS.AI-Seite war über die Feiertage nicht erreichbar → ❓) | 🟡 Suchtreffer |
| **LLMoin (Dataport), F13 (BW), BayernKI, S.KI** | Landesverwaltungen (LLMoin: Ressorts und nachgeordnete Behörden der Trägerländer) | nein, kein externer Zugang gefunden | – | Nein | 🟡 LLMoin-FAQ (Bremen) als Suchtreffer; zu F13, BayernKI, S.KI **nicht herausgefunden** |
| **Public AI Inference Utility** (gemeinnützig, Schweiz u. a.; Apertus, EuroLLM, ALIA) | jeder | Ja, OpenAI-kompatibel (`api.publicai.co`) | **Nicht mehr gratis:** einmalig 2 $ Startguthaben, danach Abrechnung pro Token (z. B. Apertus 8B 0,10/0,20 $, Apertus 70B 0,82/2,92 $ je Mio.). 2025 war es noch kostenlos. | Nein als Gratis-Weg (2 $ ≈ wenige Tausend Anfragen nur mit dem kleinen 8B-Modell); Rechenstandort verteilt, nicht garantiert EU | ✅ https://platform.publicai.co/ · ✅ https://platform.publicai.co/plans · ✅ Live-API `/v1/models` (Preise) |

### 2.3 EU-Cloud-Anbieter: Gratis-Kontingent oder Bildungsprogramm

| Anbieter | Gratis-Angebot (Stand 21.12.2026) | Dauerhaft? | Bedingungen | Datenschutz | Eignung | Beleg |
|---|---|---|---|---|---|---|
| **OVHcloud AI Endpoints – anonym** | 2 Anfragen/Minute **pro IP und pro Modell**, ohne Konto | ja (solange OVH es anbietet) | Cloudflare-Worker teilen sich Ausgangs-IPs mit Fremden → Limit kann von anderen verbraucht sein. Ob anonyme Nutzung für einen Produktivdienst gedacht ist, wird nicht gesagt (Marketingseite spricht vom „Playground“). | EU (Frankreich) | nur Notfall-Rückfallebene | ✅ https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-getting-started |
| **OVHcloud – mit Schlüssel** | 400 Anfragen/Min. pro Projekt und Modell, aber **kostenpflichtig**. Schlüssel aus Projekten im „Discovery mode (without a payment method) cannot use the service“. Startguthaben 200 $ für das erste Public-Cloud-Projekt, **nur 1 Monat gültig**, Zahlungsmethode nötig. Kein Bildungs-/Schulprogramm gefunden. | nein | Kreditkarte/SEPA | EU, kein Training | nur bezahlt sinnvoll | ✅ Getting-started (s. o.) · ✅ https://www.ovhcloud.com/en/public-cloud/free-ai-api/ |
| **Scaleway Generative APIs** | 1.000.000 Token gratis | **einmalig** („Every new customer gets 1,000,000 free tokens“); Drittquelle behauptet „monatlich“ – nicht bestätigt | ohne Zahlungsmethode strengere Limits, Nutzung bleibt im Gratis-Kontingent | Paris | 1 Mio. Token ≈ 180 Antworten insgesamt → nur zum Testen | 🟡 Suchtreffer-Auszüge der offiziellen Seiten scaleway.com/en/generative-apis-signup/ und …/docs/generative-apis/faq (direkter Abruf wurde blockiert) |
| **IONOS AI Model Hub** | Gratis-Phasen liefen 01.12.2024–31.03.2025 bzw. bis 30.06.2025 und sind **beendet**; jetzt Abrechnung pro Token | nein | – | Deutschland | nur bezahlt | ✅ https://docs.ionos.com/cloud/ai/ai-model-hub/faqs (keine Gratis-Stufe erwähnt) · 🟡 Daten der alten Aktion aus Suchtreffern |
| **STACKIT AI Model Serving** | 30 Tage Testzugang, endet automatisch, Anmeldung wird manuell geprüft | nein | – | Deutschland | nur Test | 🟡 Suchtreffer (stackit.com-Landingpage) |
| **T-Systems AI Foundation Services (LLM Hub)** | Test-Schlüssel nach manueller Prüfung, Dauer/Umfang nicht genannt | nein | bezahlte Tarife laut Drittquelle ab 1.000 €/Monat Mindestumsatz | Deutschland (Open Telekom Cloud) | Nein | ✅ https://docs.llmhub.t-systems.net/faq/ · 🟡 lyceum.technology (10.11.2026) |
| **Infomaniak AI Services** (Schweiz) | „Mit 1M kostenlosen Credits loslegen“ – laut Hilfe-Seite Test für **einen Monat**; danach z. B. Gemma 4 31B 0,20/0,40 CHF je Mio. Token. Bildungsprogramm nur für **Studierende** (Webhosting/Mail), kein Schul-/Vereinsprogramm veröffentlicht. | nein | Kreditkarte laut FAQ nötig | Schweiz (Angemessenheitsbeschluss) | nur Test | ✅ https://www.infomaniak.com/de/hosting/ai-services/tarife · 🟡 Suchtreffer zu FAQ 2845 und /de/bildung |
| **Hetzner Inference** | Gratis-Experiment endete 08.12.2026; kein Bildungsprogramm gefunden | nein | – | Deutschland | nur bezahlt (≈ 5–7 €/Monat, siehe Recherche 18.12.) | 🟡 (unverändert zur Recherche vom 18.12.) |
| **Mistral (Education)** | Education-Rabatt war ein vergünstigter Pro-Plan für Studierende/Lehrkräfte mit institutioneller E-Mail. Stand heute: Hilfe-Artikel dazu liefert **404**, Preisseite nennt keinen Education-Plan mehr; Tracker meldet Streichung am 16.12.2026. Free-Plan weiterhin ohne API-Guthaben. | ❓ vermutlich eingestellt | persönlicher Plan, kein Schul-Dienst | Frankreich | Nein | ✅ https://mistral.ai/pricing (kein Education-Plan) · 🟡 usagepricing.com (16.12.2026) |
| **Aleph Alpha / Cohere** | kein eigenes Gratis-API-Programm für Schulen gefunden | – | – | – | Nein | ❓ nicht herausgefunden (nichts Neues gegenüber 18.12.) |
| **Nebius, Exoscale** | keine Gratis-Stufe / kein Bildungsprogramm gefunden | – | – | – | Nein | ❓ nicht herausgefunden |
| **Lyceum** (Berlin) | 20 $ Startguthaben, verfällt nicht, Kartenprüfung nötig | einmalig | – | EU | nur Test | 🟡 Eigenangabe im Firmenblog lyceum.technology (10.11.2026) |

### 2.4 Programme für Schulen und gemeinnützige Vereine

| Programm | Staatliche Schule? | Förderverein (e. V., gemeinnützig)? | Was gäbe es? | Reicht es für LLM-Betrieb? | Beleg |
|---|---|---|---|---|---|
| **Microsoft for Nonprofits (Azure-Guthaben)** | **Nein** – „Schulen, Hochschuleinrichtungen und Universitäten“ (auch öffentliche und gemeinnützige) sowie Behörden ausgeschlossen | Möglich, wenn als gemeinnützig anerkannt und *nicht* als Bildungseinrichtung eingestuft – ❓ Einzelfallprüfung | 2.000 $ Azure-Guthaben pro Jahr, jährlich verlängerbar | Rechnerisch ja (Azure-Modelle, EU-Region wählbar). Aber: Lizenzen nur für Mitarbeitende/Vorstand des Vereins; Betrieb eines Dienstes *für die Schule* ist ein Graubereich; US-Konzern | ✅ https://www.microsoft.com/de-de/nonprofits/eligibility · 🟡 Betrag aus Suchtreffer microsoft.com/de-de/nonprofits/offers-for-nonprofits |
| **Google for Nonprofits** | **Nein** – „Behörden und staatliche Einrichtungen“ und „Schulen, Bildungseinrichtungen und Universitäten (karitative Zweige von Bildungseinrichtungen ausgenommen)“ | evtl. als „karitativer Zweig“ – ❓ | Workspace, Gemini-App; Cloud-Guthaben nicht konkret belegt | unklar; Gemini-Gratis-API ist in der EU für Endnutzer-Apps ohnehin unzulässig | ✅ https://support.google.com/nonprofits/answer/3215869?hl=de |
| **Google Cloud Education Credits** | Nein – nur Lehrende an akkreditierten Hochschulen, für Kurse; „not available for course infrastructure“ | Nein | – | Nein | 🟡 Suchtreffer (support.google.com/google-cloud-higher-ed) |
| **AWS Nonprofit Credit Program** (über TechSoup / in DE: Stifter-helfen) | **Nein** – „Educational institutions, including K-12 schools … are not eligible“ | theoretisch über TechSoup-Partner, ❓ | bis 5.000 $ Guthaben, 1× pro Geschäftsjahr, mind. 1 Jahr gültig, für On-Demand-Dienste | rechnerisch ja (Bedrock, Region Frankfurt), wenn Bedrock abgedeckt ist – nicht ausdrücklich bestätigt | ✅ https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/ |
| **Stifter-helfen (Haus des Stiftens, TechSoup-Partner DE)** | Nein (keine Gemeinnützigkeit im steuerlichen Sinn) | Ja, Registrierung mit Freistellungsbescheid; prüft u. a. im Auftrag von Microsoft; Verwaltungsgebühr bei Produktspenden. Ob Schul-Fördervereine für Cloud-Guthaben zugelassen werden: ❓ | Zugang zu Microsoft-Nonprofit, TechSoup Cloud Manager | siehe Microsoft/AWS | 🟡 Suchtreffer hausdesstiftens.org (Seite stifter-helfen.de blockierte Abruf); Auskunft: it-produkte@hausdesstiftens.org, Tel. 02241 146 408-0 |
| **GitHub Education (Teacher Benefits)** | Ja, Lehrkräfte an anerkannten Schulen | – | Copilot Pro gratis, GitHub Team, Lernmaterial. **Kein API-/Inferenz-Kontingent**; GitHub Models ist seit 30.07.2026 eingestellt | Nein | ✅ https://github.com/education/teachers |
| **Cloudflare Project Galileo** | Nein – für Menschenrechts-, Journalismus-, Demokratie-Organisationen | Nein | Schutzdienste, keine Workers-AI-Guthaben | Nein | 🟡 Suchtreffer cloudflare.com/galileo |
| **Cloudflare Project Cybersafe Schools / for Education** | Nur öffentliche K-12-Schulbezirke **in den USA** | – | Sicherheitsprodukte | Nein | 🟡 Suchtreffer blog.cloudflare.com/project-cybersafe-schools |
| **Hugging Face Academia Hub** | Nein – nur Hochschulen, mind. 250 Plätze, ab 10 $/Platz/Monat; enthält nur 2 $ Rechenguthaben je Platz | Nein | – | Nein | ✅ https://huggingface.co/docs/hub/academia-hub |
| **NVIDIA build.nvidia.com** | jeder Entwickler | – | ca. 40 Anfragen/Min., nur Test/Prototyp | Nein (nicht für Produktion; kein Schulprogramm gefunden) | 🟡 NVIDIA-Forum |
| **Azure for Students / Dev Tools for Teaching** | Nur Studierende ab 18 an Hochschulen | Nein | – | Nein | 🟡 Suchtreffer azure.microsoft.com |

---

## 3. Widersprüche und Korrekturen

| Thema | Widerspruch | Einschätzung |
|---|---|---|
| GWDG-Gratis-Limits | Doku-Text „1/s, 400/h, 800/Tag“ gegen Beispiel-Antwortkopf „10/min, 200/h, 400/Tag, 3.000/Monat“ (beides auf derselben offiziellen Seite) | Erst mit eigenem Schlüssel messbar. Vorsichtig mit 3.000/Monat planen. |
| GWDG-Zielgruppe | Academic Cloud „für Hochschulen“ ↔ KISSKI „Firmen und Institutionen, auch Unternehmen“ ↔ KISSKI-AGB „ausschließlich nicht-kommerzielle Forschungszwecke“ | Schule ist formal nicht ausgeschlossen, der *Zweck* (Dauerbetrieb eines Auskunfts-Bots) passt aber nicht zur Gratis-Stufe. |
| OVH-Startguthaben | Recherche 18.12. („könnte Betrieb lange decken“) ↔ offizielle Seite: 200 $, 1 Monat gültig, Zahlungsmethode nötig; andere OVH-Seiten nennen 200 € bzw. 270 $ | Offizielle Bedingung gilt: nur 1 Monat. |
| Scaleway 1 Mio. Token | offiziell „every new customer“ (einmalig) ↔ Drittquelle european-alternatives.eu „monatlich“ | Als einmalig behandeln. |
| Mistral Education | Drittquellen (Rabatt 5,99 $) ↔ heute: Hilfe-Artikel 404, Preisseite ohne Education-Plan | Vermutlich gestrichen; ohnehin ungeeignet. |
| Public AI | 2025 „kostenlos, 20 Anfragen/Min.“ ↔ heute 2 $ Startguthaben + Token-Preise | Kein Gratis-Weg mehr. |
| AIS.chat-Modelle | MK-Pressemitteilung nennt u. a. GPT-5 und Llama 3.3 70B – das betrifft die Chat-Oberfläche, nicht eine API für Schulen | – |

---

## 4. Bewertung

- **Rechtlich sauber *und* gratis *und* dauerhaft** gibt es in diesem Bereich derzeit nichts „von der Stange“. Es gibt aber zwei Stellen, bei denen eine **freundliche, konkrete Anfrage** realistische Chancen hat, weil die Infrastruktur öffentlich finanziert ist und in Niedersachsen steht: GWDG/KISSKI und das Land (AIS.chat).
- **Datenschutz:** GWDG wäre die beste Lösung überhaupt (Niedersachsen, keine Speicherung, kein Training, AVV vorgesehen). Die KISSKI-AGB verlangen ohnehin, keine personenbezogenen Daten zu senden – das passt zum bestehenden Hinweis im Widget.
- **Wenn Gratis nicht genehmigt wird:** Der bezahlte GWDG-Weg („Chat AI Flexible“) ist ausdrücklich für öffentlich zugängliche Anwendungen gedacht und wäre mit rechnerisch 4–14 €/Monat sehr günstig – widerspricht aber der Vorgabe „darf nichts kosten“ und braucht einen Vertrag der Schule/des Schulträgers.
- **US-Nonprofit-Guthaben über den Förderverein** (Azure 2.000 $/Jahr, AWS bis 5.000 $/Jahr) wären mengenmäßig mehr als genug, sind aber unsicher (Einstufung als Bildungseinrichtung, Betrieb für die Schule statt für den Verein), bürokratisch und datenschutzlich schwächer als jede EU-Lösung. Nur als letzte Option.
- **Alles andere** (WestAI, hessian.AI, KI:connect, Hochschul-Dienste, LLMoin, Galileo, GitHub Education, Hugging Face, Mistral Education) scheidet aus: falsche Zielgruppe oder „nur Forschung/Prototyp“.

---

## 5. Rangliste der aussichtsreichsten Wege (mit nächstem Schritt)

| Rang | Weg | Chance | Gewinn | Konkreter nächster Schritt |
|---|---|---|---|---|
| 1 | **GWDG/KISSKI – Gratis-Schlüssel mit ausdrücklicher Erlaubnis** | mittel | 100–800 Antworten/Tag, beste Datenschutzlage | AcademicID mit Schul-Funktionsadresse anlegen → API-Key buchen: https://kisski.gwdg.de/services/infrastructure/software/apikeys/ → im Formular **ehrlich** beschreiben: öffentliche BBS in Niedersachsen, nicht-kommerzieller Auskunfts-Chatbot als Pilotprojekt, keine personenbezogenen Daten, erwartete Last, Bereitschaft zu Nutzungsbericht und AVV. Parallel E-Mail an kisski-support@gwdg.de mit der Frage, ob das unter „Basis-Limits kostenfrei“ fällt. Nach Erhalt: echte Limits aus den Antwortköpfen ablesen. |
| 2 | **Anfrage beim Land (NLQ / Kultusministerium) wegen AIS.chat-API-Schlüssel** | gering bis mittel | wäre die offiziell „richtige“ Schul-Lösung | Kurze Anfrage über den AIS.chat-Support der Niedersächsischen Bildungscloud bzw. NLQ: „Gibt es für Schulen einen API-Zugang für eigene Anwendungen (z. B. Homepage-Assistent)? Wenn nein: ist das geplant?“ – mit Verweis darauf, dass die Software (`FWU-DE/ais-chat`) Schlüssel pro Projekt vorsieht. |
| 3 | **OVHcloud anonym als Rückfallebene behalten** | sicher (bereits möglich) | wenige Anfragen/Min., ohne Konto, EU | Nichts zu beantragen. Im Worker nur als letzter KI-Anbieter vor der Stichwortsuche; 429 sauber abfangen. |
| 4 | **GWDG bezahlt („Chat AI Flexible“ + Academic Cloud Basic)** – falls Rang 1 abgelehnt wird und doch ein kleines Budget möglich ist | hoch | praktisch unbegrenzt, ≈ 4–14 €/Monat (unverbindliche Preise) | Angebot anfordern bei support@gwdg.de / verkauf@gwdg.de mit den Angaben aus https://docs.ai.gwdg.de/en/procurement/index.html (Einrichtung, Ansprechperson, gewünschtes Produkt, Soft-/Hard-Limit z. B. 10/15 € monatlich). Kosten des Basic-Vertrags erfragen. |
| 5 | **Förderverein → Stifter-helfen → Azure- oder AWS-Guthaben** | gering | 2.000–5.000 $/Jahr Guthaben | Nur falls 1–2 scheitern: Förderverein fragt bei it-produkte@hausdesstiftens.org an, ob ein Schul-Förderverein für Microsoft-/AWS-Cloud-Guthaben zugelassen wird. Vorher mit Schulleitung und Datenschutzbeauftragter klären. |
| – | Einmalige Testguthaben (Scaleway 1 Mio. Token, Infomaniak 1 Mio. Credits/1 Monat, STACKIT 30 Tage, Public AI 2 $, Lyceum 20 $) | – | nur zum Ausprobieren von Modellen | Nicht in die Kette einbauen. |

**Nicht weiterverfolgen:** WestAI, hessian.AI, KI-Servicezentrum Berlin-Brandenburg, KI:connect.nrw, HAWKI/bwGPT/Hochschul-Proxys, LLMoin/F13/BayernKI, Google for Nonprofits, Google Cloud Education Credits, GitHub Education, Cloudflare Galileo/Cybersafe Schools, Hugging Face Academia Hub, Mistral Education, IONOS, T-Systems.

---

## 6. Nicht herausgefunden (offen)

- Ob die GWDG eine öffentliche Schule für den Dauerbetrieb eines öffentlichen Chatbots in der Gratis-Stufe zulässt (nur per Anfrage klärbar).
- Tatsächliche Gratis-Limits eines neuen GWDG-Schlüssels (Doku widersprüchlich).
- Preis des „Academic Cloud Basic“-Vertrags und ob Schulen ihn abschließen dürfen.
- Ob Niedersachsen AIS.chat-API-Schlüssel an Schulen ausgibt.
- F13, BayernKI, S.KI: keine belastbaren Angaben zu externem Zugang gefunden.
- ScaDS.AI-LLM-API (TU Dresden): Seite bis 04.01.2027 von außen nicht erreichbar.
- Förderkriterien von Stifter-helfen für Schul-Fördervereine (Seite blockierte den Abruf).
- Scaleway- und Infomaniak-Details nur aus Suchtreffer-Auszügen bzw. Preisseite; Bedingungen im Konto prüfen.
- Aleph Alpha/Cohere, Nebius, Exoscale: keine Gratis- oder Bildungsprogramme gefunden (kein Beleg, dass es keine gibt).
