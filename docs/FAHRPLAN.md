# Fahrplan bis zum Livegang – Tegel (BBS Lingen T&G)

Stand: 18.12.2026 · Fertig sind: Crawler, Wissensbasis, Suche, Mehrsprachigkeit, Widget (Name, Icon, Größen),
Vorschau auf allen Geräten. Dieser Fahrplan enthält alles, was noch fehlt.

---

## Teil A – Wie das Ganze technisch zusammenhängt

```mermaid
flowchart LR
  subgraph Schule["Website der Schule (WordPress, bleibt wie sie ist)"]
    WP[www.bbs-lingen-tg.de] -->|1 Zeile Code im Footer| W[Tegel-Icon + Chatfenster]
  end
  subgraph Server["Tegel-Server (Cloudflare Worker)"]
    API[/api/chat/] --> IDX[(Wissensbasis-Index)]
    API --> KI{KI-Kette}
  end
  subgraph GitHub["GitHub (privates Repository)"]
    CODE[Code + Wissensbasis] --> ACT[Automatische Abläufe:<br>Mo: alles neu einlesen<br>täglich: Instagram]
  end
  W -->|Frage| API
  ACT -->|liest öffentlich| WP
  ACT -->|veröffentlicht neue Version| Server
  ADM[Wissens-Manager /admin] -->|„Jetzt aktualisieren“, FAQ| ACT
  KI --> EU[OVHcloud / Hetzner – EU]
  KI --> CF[Workers AI – gratis]
  KI --> R[Groq / OpenRouter – Reserve]
```

### Wo steht der Server?
- **Empfehlung: Cloudflare Workers** (kostenloser Tarif reicht). Es gibt keinen eigenen Rechner, den jemand warten muss.
  Der Code läuft im Netz von Cloudflare und ist immer erreichbar. Adresse zuerst `https://tegel-bbs-lingen-tg.<konto>.workers.dev`,
  später optional `https://chat.bbs-lingen-tg.de`, sofern die Schul-IT einen DNS-Eintrag setzt.
- **Unabhängig von der Schul-Website:** Der Bot läuft **nicht** auf dem WordPress-Server. Fällt die Website aus,
  läuft Tegel weiter, und umgekehrt. WordPress lädt nur das kleine Widget-Skript nach.
- **Alternative für strengsten Datenschutz:** ein eigener kleiner Server in Deutschland, z. B. bei Hetzner (ca. 4–5 €/Monat).
  Der Code ist dafür schon fertig (`server.mjs`). Nachteil: Updates, Sicherheit und Neustarts muss dann jemand betreuen.
- Cloudflare ist ein US-Unternehmen mit Rechenzentren auch in Deutschland. Chats werden **nicht gespeichert**.
  Ob Cloudflare reicht oder ein deutscher Server nötig ist, klärt man mit der/dem Datenschutzbeauftragten (siehe Schritt 7).

### Wie kommt der Bot auf die WordPress-Seite?
- Die Website-Betreuung fügt **einmalig eine Zeile Code** in den Footer ein, per Plugin „WPCode“ oder im Theme
  BeTheme. Die Anleitung ist fertig: [`docs/EINBAU-ANLEITUNG.md`](EINBAU-ANLEITUNG.md).
- Danach muss **an WordPress nie wieder etwas geändert werden**. Alle Updates an Tegel (Wissen, Aussehen, KI)
  passieren auf dem Tegel-Server. Die Website lädt automatisch immer die aktuelle Version.
- Entfernen geht genauso einfach: Zeile löschen, fertig.

### Wie wird Tegel aktualisiert?
| Was | Wie | Wer |
|---|---|---|
| Inhalte der Website (Seiten, Beiträge, PDFs) | automatisch **jeden Montag** | niemand – läuft allein |
| Instagram-Beiträge | automatisch **täglich** | niemand |
| Sofort-Update („gerade neue Info online gestellt“) | Knopf „Jetzt aktualisieren“ im Wissens-Manager (bis dahin: GitHub → Actions → „Run workflow“) | du / Verantwortliche der Schule |
| Eigene Antworten (FAQ), z. B. Fristen, die nicht auf der Website stehen | im Wissens-Manager eintragen | du / Verantwortliche der Schule |
| Aussehen, Name, Farben | `config/schule.json` bzw. Einbau-Code | Claude / du |
| Fällt etwas aus (Website umgebaut, Quelle weg) | automatische Meldung als GitHub-Issue **per E-Mail** | du bekommst eine Mail |

---

## Teil B – Was noch aussteht (Reihenfolge zum Abarbeiten)

> **Aktueller Stand der Checkliste:** [`second-brain/OFFENE-SCHRITTE.md`](../second-brain/OFFENE-SCHRITTE.md) – dort wird abgehakt.
> Entschieden am 18.12.2026: **gratis** und **Cloudflare**.

Legende: 👤 = du · 🤖 = Claude · 🏫 = Schule (Schulleitung, Website-Betreuung, Datenschutz)

### Schritt 1 – Entscheidungen (👤, 10 Min.)
- [ ] **Betrieb:** gratis (Gratis-Kette, ohne Garantie) **oder** ca. 5–8 €/Monat für einen EU-Anbieter (stabil, datenschutzfreundlich)?
      Wer zahlt (Schule, Förderverein, privat)?
- [ ] **Server:** Cloudflare (Empfehlung) oder eigener deutscher Server (Hetzner)?
- [ ] **Konten-Inhaber:** Wer soll die Konten langfristig besitzen? Empfehlung: Funktions-E-Mail der Schule,
      damit es nicht an einer Person hängt.

### Schritt 2 – Konten anlegen (👤 mit Anleitung von 🤖, ca. 30–45 Min.)
- [ ] Funktions-E-Mail anlegen (z. B. `chatbot@…`)
- [ ] **Cloudflare**-Konto (gratis) → API-Token + Account-ID als GitHub-Secrets
- [ ] KI-Konten: **OVHcloud AI Endpoints** oder **Hetzner** (bezahlt, EU), dazu **Groq** und **OpenRouter** (gratis, Reserve)
- [ ] Schlüssel als GitHub-Secrets eintragen (🤖 erklärt jeden Klick)

### Schritt 3 – Antwortqualität (🤖, du prüfst)
- [ ] FOS-Gestaltung-Frage verbessern (Aufnahmevoraussetzungen aus „Anmeldungen2026“-PDF sicher finden)
- [ ] abgelaufene Fristen deutlich kennzeichnen
- [ ] **40–60 Testfragen** (Anmeldung, jede Schulform, Bücherlisten, Kontakt, Termine, Englisch/Ukrainisch/Arabisch …)
      mit echten Schlüsseln durchlaufen lassen → Testbericht
- [ ] du liest 10–15 Antworten gegen und markierst Fehler

### Schritt 4 – Extras (🤖)
- [ ] **Bildungsgang-Finder:** Klick-Dialog „Welche Schulform passt zu mir?“ (Abschluss → Interesse → Ausbildung ja/nein → Empfehlung mit Link)
- [ ] **Vorschläge passend zur Seite:** auf der FOS-Seite FOS-Fragen, bei der Technikerschule Techniker-Fragen usw.

### Schritt 5 – Online schalten (🤖, nach Schritt 2)
- [ ] Server veröffentlichen (GitHub-Ablauf „Server aktualisieren“)
- [ ] **Demo-Link** zum Ausprobieren auf Handy, Tablet und PC (noch **ohne** Einbau in die Schul-Website)
- [ ] QR-Code für Infotag / Schulleitung

### Schritt 6 – Wissens-Manager (🤖)
- [ ] passwortgeschützte Seite `/admin`: „Jetzt aktualisieren“, Quellen ein- und ausschließen, eigene FAQ, Testfrage,
      Rückmeldungen („Daumen runter“), Dokumente hochladen

### Schritt 7 – Abstimmung mit der Schule (👤 + 🏫, 🤖 liefert Unterlagen)
- [ ] Vorstellung bei der Schulleitung (Demo-Link + Kurzpräsentation)
- [ ] Datenschutz: Abstimmung mit der/dem Datenschutzbeauftragten; 🤖 liefert einen **Textbaustein für die
      Datenschutzerklärung** und eine **Kurzbeschreibung der Datenflüsse**
- [ ] ggf. Auftragsverarbeitungsverträge (AVV) mit den Anbietern abschließen

### Schritt 8 – Einbau auf der Website (🏫 Website-Betreuung, 5 Min.)
- [ ] Einbau-Anleitung mit fertiger Server-Adresse an die Website-Betreuung schicken
- [ ] gemeinsam testen (privates Browserfenster, Handy)
- [ ] Erlaubte Domain im Server auf `bbs-lingen-tg.de` begrenzen (🤖)

### Schritt 9 – Nach dem Start (laufend)
- [ ] erste 2 Wochen: Rückmeldungen auswerten, fehlende Infos als FAQ ergänzen
- [ ] Übergabe: kurze Anleitung „Wissens-Manager benutzen“ für die Verantwortlichen der Schule

---

## Kosten im Überblick
| Posten | gratis-Variante | empfohlene Variante |
|---|---|---|
| Server (Cloudflare) | 0 € | 0 € |
| GitHub (privates Repo + Actions) | 0 € | 0 € |
| KI | 0 € (ohne Garantie) | ca. 5–8 €/Monat (EU-Anbieter) |
| eigene Subdomain `chat.bbs-lingen-tg.de` | 0 € (Schul-IT setzt DNS) | 0 € |
| **Summe** | **0 €** | **ca. 5–8 €/Monat** |
