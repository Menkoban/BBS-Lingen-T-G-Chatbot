# Einbau des Chat-Assistenten „Tegel“ in www.bbs-lingen-tg.de

*Anleitung für die Betreuung der Schul-Website (WordPress) · Dauer: ca. 5 Minuten · Ansprechpartner: Andre Menke*

> 📋 **Code mit einem Klick kopieren:** https://tegel.bbs-lingen-tg.workers.dev/einbau.html
> (dieselbe Anleitung als Webseite mit „Code kopieren“-Knöpfen)

## Worum geht es?

**Tegel** (**T**echnik · **G**estaltung · **L**ingen) ist ein KI-Chat-Assistent für unsere Website. Er beantwortet Fragen
zu Ausbildungsberufen, Schulformen, Anmeldung, Bücherlisten, Ansprechpersonen und Schulleben – **mit Quellenangaben**
von unserer eigenen Website und **in der Sprache der Frage** (Deutsch, Englisch, Ukrainisch, Arabisch, Türkisch …).

- **Vorschau** (so sieht es auf unserer Seite aus): https://tegel.bbs-lingen-tg.workers.dev/vorschau.html
- **Aussehen:** Unten rechts erscheint ein rundes Symbol (KI-Funke im Blau-Grün unseres Logos). Ein Klick öffnet ein
  kleines Chatfenster **über der Seite** – kein neuer Tab, keine neue Seite. Auf dem Handy öffnet es sich im Vollbild.
- **Wissen:** Tegel liest jede Woche automatisch die öffentlichen Inhalte unserer Website (Seiten, Beiträge, PDFs)
  und täglich den Instagram-Feed der Startseite. **An WordPress muss dafür nie etwas geändert werden.**

## Was wird eingebaut – und was nicht?

- Eingebaut wird **eine einzige Code-Zeile** im Footer. **Kein** zusätzliches Plugin des Anbieters, **keine**
  Änderung an Theme, Inhalten oder Datenbank.
- Das Chatfenster ist technisch gekapselt (Shadow DOM) – es verändert **keine** Schriften, Farben oder Abstände der Website.
- **Keine Cookies**, kein Tracking. Chats werden **nicht gespeichert** (nur im geöffneten Browser-Tab).
- Der Assistent läuft auf einem **eigenen Server** (Cloudflare). Die Website wird dadurch nicht langsamer:
  Das Skript lädt erst nach der Seite (`defer`).

---

## Variante A – mit dem Plugin „WPCode“ (empfohlen)

1. WordPress-Backend → **Plugins → Installieren** → „**WPCode**“ suchen → **Jetzt installieren** → **Aktivieren**.
   *(Ist WPCode oder ein anderes Plugin für „Code-Snippets / Header & Footer“ schon vorhanden: das verwenden.)*
2. Links im Menü: **Code Snippets → + Snippet hinzufügen → Eigenen Code hinzufügen (Neues Snippet)**.
3. **Code-Typ:** „**HTML-Snippet**“ wählen.
4. **Titel:** `Chat-Assistent Tegel`
5. **Code** einfügen (genau so, zwei Zeilen):

   ```html
   <script src="https://tegel.bbs-lingen-tg.workers.dev/widget.js"
     data-api="https://tegel.bbs-lingen-tg.workers.dev/api/chat" defer></script>
   ```

6. Weiter unten bei **Einfügen**: **Automatisch einfügen** → Position **„Website-weiter Footer“**.
7. Oben rechts den Schalter auf **Aktiv** stellen → **Snippet speichern**.

## Variante B – ohne zusätzliches Plugin (Theme „BeTheme“)

1. **Betheme → Theme Options** → Bereich **„Custom CSS & JS“** (je nach Version: *Global → Custom JS*).
2. Ins Feld für **JavaScript** (Footer) folgenden Code einfügen:

   ```js
   (function () {
     var s = document.createElement('script');
     s.src = 'https://tegel.bbs-lingen-tg.workers.dev/widget.js';
     s.defer = true;
     s.dataset.api = 'https://tegel.bbs-lingen-tg.workers.dev/api/chat';
     document.body.appendChild(s);
   })();
   ```

   *(Gibt es stattdessen ein Feld für HTML im Footer, dort die zwei Zeilen aus Variante A einfügen.)*
3. **Speichern**.

---

## Testen (2 Minuten)

1. www.bbs-lingen-tg.de in einem **privaten Browserfenster** öffnen (damit kein Zwischenspeicher stört).
2. Unten rechts erscheint das runde Tegel-Symbol. Anklicken.
3. Fragen, z. B. „**Wann ist das Büro geöffnet?**“ → Antwort mit Quellen-Links erscheint.
4. Am **Handy** prüfen: Chat öffnet im Vollbild, das ✕ oben rechts schließt ihn.
5. Ist ein **Cache-Plugin** aktiv (z. B. WP Rocket, W3 Total Cache, LiteSpeed Cache): einmal **Cache leeren**.

**Erscheint kein Symbol?** Snippet aktiv? Cache geleert? Läuft ein Plugin, das JavaScript zusammenfasst/verzögert
(„Defer/Delay JS“, „Combine JS“): `tegel.bbs-lingen-tg.workers.dev` dort als Ausnahme eintragen.

## Datenschutzerklärung

Bitte den Textbaustein aus **`DATENSCHUTZ-BAUSTEIN.md`** (liegt dieser Anleitung bei) in die Datenschutzerklärung
der Website übernehmen – nach Abstimmung mit der/dem Datenschutzbeauftragten.

## Betrieb & Kontingent – welche KI antwortet, wie viele Fragen gehen?

Tegel läuft **kostenlos**. Jede Frage geht der Reihe nach an diese Dienste, bis einer antwortet:

| Reihenfolge | Dienst / Modell | Gratis pro Tag (gemessen 20.12.2026) |
|---|---|---|
| 1 | **Groq** – Qwen 3.8 und gpt-oss-120b (Hauptmodelle, ~1 Sek.) | zusammen ca. 80 Antworten (Grenze: 200.000 Tokens je Modell und Tag) |
| 2 | **OpenRouter** – wechselnde Gratis-Modelle (Reserve) | 50 Anfragen (ohne Einzahlung) |
| 3 | **Cloudflare Workers AI** – Llama 3.3 (letzte Reserve; teilt sich das Kontingent mit der Bedeutungs-Suche) | ca. 70–100 Anfragen |
| 4 | **Suchmodus** – zeigt die passenden Fundstellen ohne KI | unbegrenzt |

**Zusammen ca. 200 KI-Antworten pro Tag** (gemessen am 20.12.2026). Gleiche Fragen innerhalb von 24 Stunden kommen aus dem Speicher und
zählen nicht. Ist alles aufgebraucht, zeigt Tegel die Fundstellen – der Chat fällt nie aus.
Aktueller Stand live: https://tegel.bbs-lingen-tg.workers.dev/api/kontingent

**Erweitern, falls es nicht reicht** (z. B. Anmeldephase):

| Option | Bezahlart | Kosten | Wirkung |
|---|---|---|---|
| **OpenRouter-Guthaben** | **einmalig** | 10 $ (ca. 9 €), Guthaben wird **nicht** verbraucht | 50 → **1.000** Gratis-Anfragen/Tag – dauerhaft |
| **OVHcloud-Schlüssel** (EU, Frankreich) | **laufend nach Verbrauch**, monatliche Rechnung – **kein** Einmalbetrag | ca. 1 €/Monat (wenig Betrieb) bis 5–8 €/Monat (300 Fragen/Tag); Ausgabenlimit einstellbar | **kein Tageslimit**, EU-Datenschutz, kein Training |

Beides ist in wenigen Minuten erledigt (Schlüssel/Guthaben beim Anbieter → bei GitHub eintragen → „Server aktualisieren“);
am Einbau auf der Website ändert sich dadurch **nichts**. Ansprechpartner: Andre Menke.

## Wieder entfernen

Snippet in WPCode **deaktivieren/löschen** bzw. den Code in BeTheme entfernen → speichern. Es bleiben keine Spuren zurück.

## Wartung

Keine. Updates an Tegel (Wissen, Aussehen, KI) passieren auf dem Tegel-Server; die Website lädt automatisch
immer die aktuelle Version. Rückfragen und Wünsche: **Andre Menke** (menke@bbs-lingen-tg.eu).
