# Einbau des Chat-Assistenten in www.bbs-lingen-tg.de

*Anleitung für die Betreuung der Schul-Website (WordPress). Dauer: ca. 5 Minuten.*

> **Entwurf.** Die Adresse `https://<CHAT-ADRESSE>` wird eingesetzt, sobald der Assistent
> veröffentlicht ist. Name und Farben können sich bis dahin noch ändern.

## Was wird eingebaut?

Ein kleines rundes Chat-Symbol unten rechts. Ein Klick darauf öffnet ein Chatfenster, das über
der Seite liegt. Es öffnet sich kein neuer Tab und keine neue Seite. Ein zweiter Klick schließt das Fenster.

- Eingebaut wird **eine einzige Zeile**. Es kommt kein Plugin des Anbieters dazu, und weder Theme
  noch Datenbank werden verändert.
- Das Fenster ist gekapselt (Shadow DOM). Es verändert keine Schriften oder Farben der Website.
- Es werden **keine Cookies** gesetzt, und der Server speichert keine Chats.

## Variante A – mit dem Plugin „WPCode“ (empfohlen)

1. WordPress-Backend → **Plugins → Installieren** → „WPCode“ suchen → installieren → aktivieren.
2. **Code Snippets → + Snippet hinzufügen → Eigenen Code hinzufügen** → Typ **HTML-Snippet**.
3. Titel: `Chat-Assistent`. Code einfügen:

   ```html
   <script src="https://<CHAT-ADRESSE>/widget.js"
           data-api="https://<CHAT-ADRESSE>/api/chat" defer></script>
   ```

4. Unten bei **Einfügen**: *Automatisch einfügen* → Position **Website-weiter Footer**.
5. Schalter auf **Aktiv** → **Speichern**.

## Variante B – ohne zusätzliches Plugin (BeTheme)

1. **Betheme → Theme Options → Custom CSS & JS** (je nach Version auch *Global → Custom JS*).
2. Den Code von oben in das Feld für **JS/Code im Footer** einfügen. Steht dort „nur JavaScript“,
   bitte statt der `<script>`-Zeile Folgendes verwenden:

   ```js
   (function(){var s=document.createElement('script');s.src='https://<CHAT-ADRESSE>/widget.js';
   s.defer=true;s.dataset.api='https://<CHAT-ADRESSE>/api/chat';document.body.appendChild(s);})();
   ```

3. Speichern.

## Testen

1. www.bbs-lingen-tg.de in einem **privaten Fenster** öffnen. Unten rechts erscheint das Chat-Symbol.
2. Anklicken und z. B. „Wo ist das Sekretariat?“ fragen. Es kommt eine Antwort mit Quellen-Links.
3. Am Handy prüfen: Das Chatfenster füllt den Bildschirm, und das ✕ schließt es.
4. Falls ein **Cache-Plugin** aktiv ist (z. B. WP Rocket, W3 Total Cache), den Cache leeren.

## Datenschutzerklärung

Bitte den mitgelieferten Textbaustein `docs/DATENSCHUTZ-BAUSTEIN.md` in die Datenschutzerklärung
übernehmen. Er folgt, sobald der Datenschutz mit der Schulleitung abgestimmt ist.

## Wieder entfernen

Snippet in WPCode deaktivieren bzw. die Zeile in BeTheme löschen. Weitere Spuren bleiben nicht zurück.

## Rückfragen

Inhaltlich (Wissen, Antworten, Name): <Kontakt Projektverantwortliche/r>
