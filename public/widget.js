/*!
 * Tegel – Chat-Widget der BBS Lingen – Technik und Gestaltung (Pop-up, schwebt über der Seite)
 *
 * Einbindung (eine Zeile, z. B. in WordPress über „Code-Snippet“ / Footer):
 *   <script src="https://IHR-HOST/widget.js" data-api="https://IHR-HOST/api/chat" defer></script>
 *
 * Ohne data-api läuft das Widget komplett im Browser („statischer Modus“, z. B. GitHub Pages):
 * Suche im mitgelieferten Index + kostenloses Sprachmodell ohne Schlüssel.
 *
 * Optionale Attribute: data-title, data-subtitle, data-contact, data-color, data-greeting,
 *                      data-privacy-url, data-open="true"
 */
(function () {
  'use strict';
  if (window.__tegelAssistent) return;
  window.__tegelAssistent = true;

  const script = document.currentScript || document.querySelector('script[src*="widget.js"]');
  const ds = (script && script.dataset) || {};
  const BASE = script ? new URL('.', script.src).href : './';
  const CFG = {
    // „auto“ (Web-App app.html auf dem Server): den Server nehmen, von dem die Seite kommt – sonst würde die Web-App
    // auf iPhone/Mac nur die langsamen Gratis-Modelle direkt vom Gerät fragen statt der ganzen Ausweichkette
    api: ds.api === 'auto' ? (/^https?:$/.test(location.protocol) ? new URL('api/chat', location.href).href : '') : (ds.api || ''),
    // Standardwerte = config/schule.json (BBS Lingen T&G); per data-Attribut im Einbau-Code überschreibbar
    title: ds.title || 'Tegel',
    // Hervorgehobene Buchstaben im Namen: T(echnik) · g(estaltung) · L(ingen) → Positionen 0, 2, 4 in „Tegel“
    highlight: (ds.highlight || '0,2,4').split(',').map(Number).filter((n) => n >= 0),
    subtitle: ds.subtitle || 'Assistent der BBS Lingen T&G',
    contact: ds.contact || 'buero@bbs-lingen-tg.eu',
    color: ds.color || '#1e73be',
    color2: ds.color2 || '#0095eb',
    privacyUrl: ds.privacyUrl || 'https://www.bbs-lingen-tg.de/datenschutz/',
    greeting: ds.greeting || 'Hallo! 👋 Ich bin Tegel, der digitale Assistent der BBS Lingen – Technik und Gestaltung. Frag mich alles zu Ausbildungsberufen, Schulformen, Anmeldung, Ansprechpartnern oder zum Schulleben – mit Quellen von unserer Website. Du kannst mir auch in deiner Sprache schreiben. 🌍',
    open: ds.open === 'true',
    // Datenschutz (Schule, Minderjährige): Fragt das GERÄT bei Server-Ausfall/-Überlastung selbst KI-Anbieter an, sieht der
    // Anbieter die IP-Adresse des Besuchers. Deshalb standardmäßig AUS – nur mit data-device-fallback="true" erlaubt.
    deviceFallback: ds.deviceFallback === 'true',
    // App-Modus: Vollbild ohne Pop-up-Button, Einstellungen (Server-Adresse) im Kopfbereich
    fullscreen: ds.fullscreen === 'true',
    settings: ds.settings === 'true',
    // Installationshinweis (Web-App auf iPhone/iPad/Mac/PC), nur im Vollbild-Modus im Browser
    installHint: ds.installHint === 'true',
  };
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const API_KEY_STORE = 'tegel-assistent-api';
  const storage = CFG.fullscreen ? window.localStorage : window.sessionStorage;
  /** Wirksame Server-Adresse: in den Einstellungen gespeichert > data-api > keine (statisch) */
  function apiUrl() {
    try { return localStorage.getItem(API_KEY_STORE) || CFG.api; } catch (_) { return CFG.api; }
  }
  const SUGGESTIONS = [
    'Welche Schulform passt zu mir?',
    'Wie melde ich mich an?',
    'Wann ist das Büro geöffnet?',
    'Welche Ausbildungsberufe gibt es?',
    'Wo finde ich die Bücherlisten?',
  ];
  const STORE = 'tegel-assistent-chat-v1';

  // ---------------------------------------------------------------- Zustand
  let messages = [];
  try { messages = JSON.parse(storage.getItem(STORE) || '[]'); } catch (_) { messages = []; }
  const persist = () => { try { storage.setItem(STORE, JSON.stringify(messages.slice(-30))); } catch (_) { /* privat */ } };
  let busy = false;

  // ---------------------------------------------------------------- Icons
  const I = {
    // Tegel-Zeichen: KI-Funke (weiß) mit kleinem grünen Funken – auf dem Blau-Grün-Verlauf des Launchers
    chat: '<svg viewBox="6 6 36 36" aria-hidden="true"><path d="M22 10c1 6.5 4.5 10 11 11-6.5 1-10 4.5-11 11-1-6.5-4.5-10-11-11 6.5-1 10-4.5 11-11z" fill="#fff"/><path d="M34 28c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5z" fill="#d9f7a6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15 12 3.4 13.9z"/></svg>',
    reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></g></svg>',
    doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 3h8l4 4v14H6zM14 3v4h4"/></svg>',
  };
  // Avatar: Blau-Grün-Verlauf (Farben des BBS-Logos) mit KI-Funke
  const SIGNET = '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="tg-g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#1874b8"/><stop offset=".55" stop-color="#3f8fa6"/><stop offset="1" stop-color="#86bd4b"/></linearGradient></defs><circle cx="24" cy="24" r="24" fill="url(#tg-g)"/><path d="M22 10c1 6.5 4.5 10 11 11-6.5 1-10 4.5-11 11-1-6.5-4.5-10-11-11 6.5-1 10-4.5 11-11z" fill="#fff"/><path d="M34 28c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5z" fill="#d9f7a6"/></svg>';

  // ---------------------------------------------------------------- Styles
  const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; }
  .sa { --sa-red: ${CFG.color}; --sa-red-dark: color-mix(in srgb, var(--sa-red) 82%, #000);
        --sa-red-soft: color-mix(in srgb, var(--sa-red) 8%, #fff);
        --sa-ink: #2b2b2b; --sa-muted: #676767; --sa-line: #e3e3e1; --sa-panel: #f4f4f3; --sa-bg: #fff;
        font: 15px/1.5 Arial, Helvetica, sans-serif; color: var(--sa-ink);
        position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; }
  button { font: inherit; cursor: pointer; }
  svg { width: 100%; height: 100%; display: block; }

  /* Name im Kopf: T · g · l hervorgehoben */
  .brand { letter-spacing: .6px; font-size: 19px !important; line-height: 1.15; }
  .brand .hl-0 { font-weight: 500; color: var(--sa-ink); }
  .brand .hl-1 { font-weight: 800; color: var(--sa-red); }      /* T – Technik (Schulblau) */
  .brand .hl-2 { font-weight: 800; color: #5fa82a; }             /* g – Gestaltung (Grün aus dem Schullogo) */
  .brand .hl-3 { font-weight: 800; color: ${CFG.color2}; }       /* l – Lingen (Hellblau) */

  /* Launcher */
  .launcher { width: 60px; height: 60px; border-radius: 50%; border: 0; color: #fff;
    background: linear-gradient(160deg, #1874b8 0%, #3f8fa6 55%, #86bd4b 100%);
    box-shadow: 0 8px 24px rgba(24,116,184,.42), 0 2px 6px rgba(0,0,0,.12); display: grid; place-items: center;
    transition: transform .2s ease, filter .2s ease; position: relative; animation: sa-float 3.2s ease-in-out infinite; }
  .launcher:hover { transform: translateY(-3px) scale(1.05); filter: brightness(1.08); animation-play-state: paused; }
  .sa.open .launcher { animation: none; }
  @keyframes sa-float { 50% { transform: translateY(-5px); } }
  @media (prefers-reduced-motion: reduce) { .launcher { animation: none; } }
  .launcher:focus-visible, .icon-btn:focus-visible, .chip:focus-visible, .send:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
  .launcher .ic { width: 38px; height: 38px; transition: transform .25s ease, opacity .2s ease; position: absolute; }
  .launcher .ic-close { width: 24px; height: 24px; opacity: 0; transform: rotate(-90deg); }
  .sa.open .launcher .ic-chat { opacity: 0; transform: rotate(90deg); }
  .sa.open .launcher .ic-close { opacity: 1; transform: none; }
  .badge { position: absolute; top: 2px; right: 2px; width: 14px; height: 14px; border-radius: 50%; background: #2ecc71; border: 2px solid #fff; }
  .sa.open .badge, .sa.seen .badge { display: none; }

  .teaser { position: absolute; right: 70px; bottom: 10px; width: max-content; max-width: 240px; background: #fff; color: var(--sa-ink);
    padding: 10px 30px 10px 14px; border-radius: 14px 14px 4px 14px; box-shadow: 0 6px 24px rgba(0,0,0,.16); font-size: 14px;
    animation: pop .35s ease both; border: 1px solid var(--sa-line); }
  .teaser b { color: var(--sa-red); }
  .teaser .x { position: absolute; top: 6px; right: 6px; width: 20px; height: 20px; border: 0; background: none; color: var(--sa-muted); padding: 3px; border-radius: 50%; }
  .sa.open .teaser { display: none; }

  /* Panel */
  /* Größe nach Branchen-Üblichem (12/2026): Intercom 400, Zendesk 380, HubSpot 376, Tidio ~370 px breit; Höhe ~600–700 px,
     auf kleinen Bildschirmen Fensterhöhe minus Abstand. Launcher 60–64 px, 16–20 px vom Rand. */
  .panel { position: absolute; right: 0; bottom: 76px; width: 380px; height: min(620px, calc(100vh - 120px));
    background: var(--sa-bg); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column;
    box-shadow: 0 18px 50px rgba(0,0,0,.25), 0 4px 12px rgba(0,0,0,.1); border: 1px solid var(--sa-line);
    transform-origin: bottom right; transform: scale(.92) translateY(10px); opacity: 0; visibility: hidden;
    transition: transform .22s ease, opacity .22s ease, visibility 0s linear .22s; }
  .sa.open .panel { transform: none; opacity: 1; visibility: visible; transition: transform .22s ease, opacity .22s ease; }

  header { display: flex; align-items: center; gap: 12px; padding: 14px 12px 12px 16px; border-top: 4px solid var(--sa-red);
    border-bottom: 1px solid var(--sa-line); background: #fff; }
  header .logo { width: 40px; height: 40px; flex: none; }
  header .t { flex: 1; min-width: 0; }
  header h2 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: .2px; }
  header p { margin: 1px 0 0; font-size: 12.5px; color: var(--sa-muted); display: flex; align-items: center; gap: 6px; }
  header p .dot { width: 8px; height: 8px; border-radius: 50%; background: #23a455; display: inline-block; }
  .icon-btn { width: 34px; height: 34px; border-radius: 8px; border: 0; background: none; color: var(--sa-muted); padding: 7px; }
  .icon-btn:hover { background: var(--sa-panel); color: var(--sa-red); }

  .log { position: relative; flex: 1; overflow-y: auto; padding: 18px 14px 8px; background: #fff; scroll-behavior: smooth; }
  .log::-webkit-scrollbar { width: 8px; } .log::-webkit-scrollbar-thumb { background: #d8d8d6; border-radius: 4px; }
  .row { display: flex; gap: 8px; margin-bottom: 14px; align-items: flex-end; animation: pop .25s ease both; }
  .row.user { justify-content: flex-end; }
  .av { width: 28px; height: 28px; flex: none; }
  .bubble { max-width: 84%; padding: 10px 13px; border-radius: 14px; word-wrap: break-word; overflow-wrap: anywhere; }
  .bot .bubble { background: var(--sa-panel); border-bottom-left-radius: 4px; }
  .user .bubble { background: var(--sa-red); color: #fff; border-bottom-right-radius: 4px; white-space: pre-wrap; }
  .bubble p { margin: 0 0 8px; } .bubble p:last-child { margin-bottom: 0; }
  .bubble ul, .bubble ol { margin: 4px 0 8px; padding-left: 20px; } .bubble li { margin: 2px 0; }
  .bubble a { color: var(--sa-red); text-decoration: underline; text-underline-offset: 2px; }
  .bubble strong { font-weight: 700; }
  .cite { display: inline-block; min-width: 17px; height: 17px; padding: 0 4px; margin: 0 1px; border-radius: 9px; background: #fff;
    border: 1px solid var(--sa-line); color: var(--sa-red); font-size: 11px; line-height: 15px; text-align: center; vertical-align: 2px; font-weight: 700; }
  a.cite { text-decoration: none; cursor: pointer; }
  a.cite:hover, a.cite:focus-visible { background: var(--sa-red); color: #fff; border-color: var(--sa-red); outline: none; }

  .sources { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #d4d4d2; display: flex; flex-direction: column; gap: 5px; }
  .sources .lbl { font-size: 11.5px; text-transform: uppercase; letter-spacing: .6px; color: var(--sa-muted); font-weight: 700; }
  .src { display: flex; align-items: center; gap: 7px; font-size: 13px; color: var(--sa-ink) !important; text-decoration: none !important;
    background: #fff; border: 1px solid var(--sa-line); border-radius: 8px; padding: 5px 8px; transition: border-color .15s; }
  .src:hover { border-color: var(--sa-red); color: var(--sa-red) !important; }
  .src .n { color: var(--sa-red); font-weight: 700; font-size: 12px; flex: none; }
  .src .ti { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .src .ic { width: 14px; height: 14px; flex: none; color: var(--sa-muted); }
  .meta { margin-top: 6px; font-size: 11.5px; color: var(--sa-muted); }
  .meta.warn { color: #9a5b00; }

  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 2px 0 14px 36px; }
  .chip { border: 1px solid color-mix(in srgb, var(--sa-red) 45%, #fff); background: #fff; color: var(--sa-red); border-radius: 999px;
    padding: 6px 12px; font-size: 13px; text-align: left; transition: background .15s, color .15s; }
  .chip:hover { background: var(--sa-red); color: #fff; }

  .typing { display: inline-flex; gap: 4px; padding: 4px 2px; }
  .typing i { width: 7px; height: 7px; border-radius: 50%; background: #9b9b99; animation: blink 1.2s infinite ease-in-out; }
  .typing i:nth-child(2) { animation-delay: .15s; } .typing i:nth-child(3) { animation-delay: .3s; }
  .caret { display: inline-block; width: 7px; height: 1em; margin-left: 2px; vertical-align: -2px; background: var(--sa-red); opacity: .6; animation: caret 1s steps(2) infinite; }
  @keyframes caret { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .caret { animation: none; } }

  footer { border-top: 1px solid var(--sa-line); padding: 10px 12px 8px; background: #fff; }
  .inputrow { display: flex; gap: 8px; align-items: flex-end; background: var(--sa-panel); border: 1px solid var(--sa-line);
    border-radius: 12px; padding: 6px 6px 6px 12px; transition: border-color .15s, box-shadow .15s; }
  .inputrow:focus-within { border-color: var(--sa-red); box-shadow: 0 0 0 3px var(--sa-red-soft); background: #fff; }
  textarea { flex: 1; border: 0; outline: 0; resize: none; background: transparent; font: inherit; color: var(--sa-ink);
    max-height: 120px; min-height: 24px; padding: 5px 0; line-height: 1.4; }
  textarea::placeholder { color: #8a8a88; }
  .send { width: 38px; height: 38px; flex: none; border-radius: 10px; border: 0; background: var(--sa-red); color: #fff; padding: 9px; transition: background .15s, opacity .15s; }
  .send:hover { background: var(--sa-red-dark); }
  .send:disabled { opacity: .4; cursor: default; }
  .note { margin: 7px 2px 0; font-size: 11px; color: var(--sa-muted); text-align: center; line-height: 1.35; }
  .note a { color: var(--sa-muted); }

  /* App-Modus (Vollbild) */
  .sa.fs { inset: 0; right: 0; bottom: 0; }
  .sa.fs .panel { position: fixed; inset: 0; width: 100%; height: 100%; border-radius: 0; border: 0; box-shadow: none;
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
  .sa.fs .launcher, .sa.fs .teaser, .sa.fs .close { display: none; }
  .sa.fs header { border-top-width: 0; box-shadow: inset 0 4px 0 var(--sa-red); padding-top: 18px; }

  /* Einstellungen */
  .settings { position: absolute; inset: 0; background: rgba(24,25,29,.45); display: flex; align-items: flex-end; z-index: 5; }
  .settings[hidden] { display: none; }
  .settings .sheet { background: #fff; width: 100%; border-radius: 16px 16px 0 0; padding: 18px 18px calc(18px + env(safe-area-inset-bottom));
    animation: pop .2s ease both; max-height: 90%; overflow-y: auto; }
  .settings h3 { margin: 0 0 4px; font-size: 17px; }
  .settings p { margin: 0 0 12px; font-size: 13.5px; color: var(--sa-muted); }
  .settings label { display: block; font-size: 13px; font-weight: 700; margin: 10px 0 4px; }
  .settings input { width: 100%; font: inherit; padding: 10px 12px; border: 1px solid var(--sa-line); border-radius: 10px; }
  .settings input:focus { outline: 0; border-color: var(--sa-red); box-shadow: 0 0 0 3px var(--sa-red-soft); }
  .settings .btns { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
  .settings .btn { border: 0; border-radius: 10px; padding: 10px 14px; background: var(--sa-red); color: #fff; font-weight: 700; }
  .settings .btn.sec { background: var(--sa-panel); color: var(--sa-ink); }
  .settings .status { font-size: 13px; margin-top: 10px; min-height: 18px; }
  .settings .status.ok { color: #1b7f3b; } .settings .status.err { color: #b3261e; }
  /* Installationshinweis (Web-App) */
  .install { display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px; background: var(--sa-red-soft);
    border-bottom: 1px solid var(--sa-line); font-size: 13.5px; line-height: 1.4; }
  .install[hidden] { display: none; }
  .install .txt { flex: 1; }
  .install b { color: var(--sa-red); }
  .install .inst { border: 0; border-radius: 8px; background: var(--sa-red); color: #fff; padding: 6px 10px; font-weight: 700; margin-top: 6px; }
  .install .x { width: 26px; height: 26px; border: 0; background: none; color: var(--sa-muted); padding: 4px; flex: none; }
  .settings .info { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--sa-line); font-size: 12.5px; color: var(--sa-muted); }

  @keyframes pop { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes blink { 0%, 80%, 100% { opacity: .3; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }

  /* Smartphone: wie bei Intercom, Zendesk, HubSpot, Tidio u. a. – Chat im Vollbild, Launcher 56 px, 16 px vom Rand */
  @media (max-width: 480px) {
    .sa { right: 16px; bottom: 16px; }
    .launcher { width: 56px; height: 56px; }
    .launcher .ic { width: 36px; height: 36px; }
    .panel { position: fixed; inset: 0; width: 100vw; height: 100dvh; border-radius: 0; border: 0; }
    .sa.open .launcher { display: none; }
    .teaser { max-width: 200px; right: 66px; }
  }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
  `;

  // ---------------------------------------------------------------- Markdown (sicher)
  /** Name mit farbig hervorgehobenen Anfangsbuchstaben (Tegel: T = Technik, g = Gestaltung, l = Lingen) */
  function brandName(name) {
    const cls = ['hl-1', 'hl-2', 'hl-3'];
    return [...name].map((ch, i) => {
      const k = CFG.highlight.indexOf(i);
      return k >= 0 ? `<span class="${cls[k] || 'hl-1'}" aria-hidden="true">${esc(ch)}</span>` : `<span class="hl-0" aria-hidden="true">${esc(ch)}</span>`;
    }).join('');
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function inline(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`)
      .replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
      .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi, '$1<a href="mailto:$2">$2</a>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')
      .replace(/\[(\d{1,2})\]/g, '<span class="cite">$1</span>');
  }
  /** Nur http(s)-Links zulassen (Quellen kommen vom Server – trotzdem kein „javascript:“ o. Ä. ausführen) */
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : '#'; }
  function md(text) {
    const lines = String(text).replace(/\r/g, '').split('\n');
    let html = '';
    let list = null;
    let para = [];
    const flushPara = () => { if (para.length) { html += `<p>${para.map(inline).join('<br>')}</p>`; para = []; } };
    const closeList = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const ul = line.match(/^\s*[-*•]\s+(.*)$/);
      const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
      const h = line.match(/^#{1,4}\s+(.*)$/);
      if (ul || ol) {
        flushPara();
        const type = ul ? 'ul' : 'ol';
        if (list !== type) { closeList(); html += `<${type}>`; list = type; }
        html += `<li>${inline((ul || ol)[1])}</li>`;
      } else if (!line.trim()) {
        flushPara(); closeList();
      } else if (h) {
        flushPara(); closeList(); html += `<p><strong>${inline(h[1])}</strong></p>`;
      } else {
        closeList(); para.push(line);
      }
    }
    flushPara(); closeList();
    return html;
  }

  // ---------------------------------------------------------------- DOM
  const host = document.createElement('div');
  host.id = 'tegel-assistent';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style>
  <div class="sa" part="widget">
    <section class="panel" role="dialog" aria-modal="false" aria-label="${esc(CFG.title)} – Chat">
      <header>
        <div class="logo">${SIGNET}</div>
        <div class="t"><h2 class="brand" aria-label="${esc(CFG.title)}">${brandName(CFG.title)}</h2><p><span class="dot"></span>${esc(CFG.subtitle)}</p></div>
        <button class="icon-btn reset" title="Neues Gespräch" aria-label="Neues Gespräch beginnen">${I.reset}</button>
        ${CFG.settings ? `<button class="icon-btn gear" title="Einstellungen" aria-label="Einstellungen">${I.gear}</button>` : ''}
        <button class="icon-btn close" title="Schließen" aria-label="Chat schließen">${I.close}</button>
      </header>
      ${CFG.installHint ? `<div class="install" hidden role="note"><div class="txt"></div><button class="x" aria-label="Hinweis schließen">${I.close}</button></div>` : ''}
      <div class="log" aria-live="polite" aria-relevant="additions"></div>
      <footer>
        <form class="inputrow">
          <textarea rows="1" maxlength="800" placeholder="Deine Frage – gern in jeder Sprache …" aria-label="Deine Frage"></textarea>
          <button class="send" type="submit" aria-label="Senden" disabled>${I.send}</button>
        </form>
        <p class="note">KI-generierte Antworten – bitte Quellen prüfen. Keine persönlichen Daten eingeben. · <a href="${esc(CFG.privacyUrl)}" target="_blank" rel="noopener">Datenschutz</a></p>
      </footer>
      <div class="settings" hidden role="dialog" aria-label="Einstellungen">
        <form class="sheet">
          <h3>Einstellungen</h3>
          <p>Ohne Server-Adresse sucht die App offline in der eingebauten Wissensbasis und nutzt ein kostenloses KI-Modell ohne Anmeldung (langsamer, ca. 1 Antwort pro 45 Sekunden).</p>
          <label for="sa-api">Server-Adresse (optional)</label>
          <input id="sa-api" type="url" inputmode="url" placeholder="https://chat.….workers.dev/api/chat" autocomplete="off">
          <div class="btns">
            <button class="btn" type="submit">Speichern</button>
            <button class="btn sec test" type="button">Verbindung testen</button>
            <button class="btn sec cancel" type="button">Schließen</button>
          </div>
          <div class="status" aria-live="polite"></div>
          <div class="info">Wissensbasis-Stand: <span class="kb">–</span><br>Version 1.0 · Inhalte: bbs-lingen-tg.de</div>
        </form>
      </div>
    </section>
    <div class="teaser" role="status" hidden><button class="x" aria-label="Hinweis schließen">${I.close}</button><b>Fragen zur BBS?</b><br>Ich bin Tegel – frag mich einfach!</div>
    <button class="launcher" aria-label="Chat mit dem ${esc(CFG.title)} öffnen" aria-expanded="false">
      <span class="ic ic-chat">${I.chat}</span><span class="ic ic-close">${I.close}</span><span class="badge"></span>
    </button>
  </div>`;
  (document.body || document.documentElement).appendChild(host);

  const $ = (s) => root.querySelector(s);
  const sa = $('.sa');
  const log = $('.log');
  const form = $('form.inputrow');
  const input = $('textarea');
  const sendBtn = $('.send');
  const launcher = $('.launcher');
  const teaser = $('.teaser');

  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function renderMessage(m) {
    const row = document.createElement('div');
    row.className = `row ${m.role === 'user' ? 'user' : 'bot'}`;
    if (m.role === 'user') {
      row.innerHTML = `<div class="bubble">${esc(m.content)}</div>`;
    } else {
      const sources = (m.sources || []).map((s) => `
        <a class="src" href="${esc(safeUrl(s.href || s.url))}" target="_blank" rel="noopener" title="${esc(s.title)} – zur Fundstelle">
          <span class="n">${s.n ? s.n.map((n) => `[${n}]`).join('') : '↗'}</span>
          <span class="ti">${esc(s.title)}</span>
          <span class="ic">${/PDF/.test(s.type || '') ? I.doc : I.link}</span>
        </a>`).join('');
      const meta = m.mode === 'search'
        ? '<div class="meta warn">Suchmodus – die KI war gerade nicht erreichbar.</div>'
        : m.error ? `<div class="meta warn">${esc(m.error)}</div>` : '';
      // Zitatnummern im Text klickbar: führen direkt zur Fundstelle (Textanker bzw. PDF-Seite)
      const links = {};
      for (const s of m.sources || []) for (const [n, href] of Object.entries(s.links || {})) links[n] = { href, title: s.title };
      const body = md(m.content).replace(/<span class="cite">(\d{1,2})<\/span>/g, (x, n) => (links[n]
        ? `<a class="cite" href="${esc(safeUrl(links[n].href))}" target="_blank" rel="noopener" title="${esc(links[n].title)} – zur Fundstelle">${n}</a>` : x));
      row.innerHTML = `<div class="av">${SIGNET}</div><div class="bubble">${body}${
        sources ? `<div class="sources"><span class="lbl">Quellen</span>${sources}</div>` : ''}${meta}</div>`;
    }
    log.appendChild(row);
    return row;
  }

  function renderChips() {
    const wrap = document.createElement('div');
    wrap.className = 'chips';
    wrap.innerHTML = SUGGESTIONS.map((s) => `<button class="chip" type="button">${esc(s)}</button>`).join('');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (b) { wrap.remove(); ask(b.textContent); }
    });
    log.appendChild(wrap);
  }

  function renderAll() {
    log.innerHTML = '';
    renderMessage({ role: 'assistant', content: CFG.greeting });
    if (!messages.length) renderChips();
    messages.forEach(renderMessage);
    scrollDown();
  }

  function showTyping() {
    const row = document.createElement('div');
    row.className = 'row bot typing-row';
    row.innerHTML = `<div class="av">${SIGNET}</div><div class="bubble" aria-label="Antwort wird erstellt"><span class="typing"><i></i><i></i><i></i></span><div class="meta wait" hidden></div></div>`;
    log.appendChild(row);
    scrollDown();
    // Bei kostenlosen Modellen kann es dauern – Zwischenstand anzeigen
    const wait = row.querySelector('.wait');
    // Bei Andrang antwortet ein gründlicheres, aber langsameres Modell (15–20 s) – Wartetexte zeigen, dass gearbeitet wird
    const steps = [
      [4000, 'Ich durchsuche die Website der Schule …'],
      [9000, 'Ich prüfe die Fundstellen gründlich und formuliere eine ausführliche Antwort …'],
      [18000, 'Gerade fragen viele gleichzeitig – die Antwort kommt gleich …'],
    ];
    const timers = steps.map(([ms, text], i) => setTimeout(() => {
      wait.textContent = text;
      if (i === 0) { wait.hidden = false; scrollDown(); }
    }, ms));
    row.stop = () => { timers.forEach(clearTimeout); row.remove(); };
    // Wort für Wort: entstehenden Text anzeigen (ohne Quellennummern – die kommen mit der fertigen Antwort)
    const bubble = row.querySelector('.bubble');
    const dots = bubble.innerHTML;
    let text = '';
    let queued = false;
    const paint = () => {
      queued = false;
      const vis = text.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/【[^】]*】?/g, '')
        .replace(/\s*\[\d{1,2}(?:\s*[,;–-]\s*\d{1,2})*\]?/g, '')
        .replace(/(^|\n)\s*([-*•]|\d+[.)])?\s*$/, ''); // halb angekommenen Listenpunkt noch nicht zeigen
      const caret = '<span class="caret" aria-hidden="true"></span>';
      const html = md(vis);
      // Cursor ans Ende des letzten Absatzes/Listenpunkts statt in eine eigene Zeile
      const at = Math.max(html.lastIndexOf('</p>'), html.lastIndexOf('</li>'));
      bubble.innerHTML = at >= 0 && at === html.length - (html.endsWith('</li></ul>') || html.endsWith('</li></ol>') ? 10 : 4)
        ? `${html.slice(0, at)}${caret}${html.slice(at)}` : `${html}${caret}`;
    };
    row.delta = (t) => {
      if (!text) {
        timers.forEach(clearTimeout);
        bubble.setAttribute('aria-busy', 'true');
        log.scrollTop = Math.max(0, row.offsetTop - 80); // Frage und Antwortanfang im Blick
      }
      text += t;
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    };
    row.reset = () => { text = ''; bubble.innerHTML = dots; bubble.removeAttribute('aria-busy'); };
    row.streaming = () => text.length > 0;
    return row;
  }

  // ---------------------------------------------------------------- Backend
  let staticEngine;
  async function getStaticEngine() {
    if (!staticEngine) {
      staticEngine = Promise.all([
        import(`${BASE}core/rag.js`),
        import(`${BASE}core/chat.js`),
        fetch(`${BASE}data/index.json`).then((r) => r.json()),
      ]).then(([rag, chat, raw]) => ({ index: rag.createIndex(raw), answer: chat.answer }));
      staticEngine.catch(() => { staticEngine = null; });
    }
    return staticEngine;
  }

  /** In der Android-App: Anfragen nativ senden (kein CORS, kein Browser-"Origin", eigenes Limit pro Gerät). */
  async function nativeFetch(url, init = {}) {
    const http = window.Capacitor.Plugins.CapacitorHttp;
    const r = await http.request({
      url, method: init.method || 'GET', headers: init.headers || {},
      data: init.body ? JSON.parse(init.body) : undefined,
      connectTimeout: 20000, readTimeout: 60000,
    });
    const body = typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
    return { ok: r.status >= 200 && r.status < 300, status: r.status, text: async () => body, json: async () => JSON.parse(body) };
  }
  const doFetch = NATIVE ? nativeFetch : (...a) => fetch(...a);

  /** Direkt vom Gerät: Suche im mitgelieferten Index + Gratis-Modelle ohne Schlüssel (OVH = EU, dann Pollinations) */
  async function direct(question, history) {
    const eng = await getStaticEngine();
    // Zeitbudget: lieber nach 25 s die Fundstellen zeigen als eine Minute warten lassen
    const env = { LLM_CHAIN: 'ovh,pollinations', LLM_DEADLINE_MS: '25000' };
    if (NATIVE) env.FETCH = nativeFetch;
    return eng.answer({ question, history, index: eng.index, env, contactEmail: CFG.contact });
  }

  /**
   * Wort für Wort vom Server (Server-Sent Events). Gibt die fertige Antwort zurück; null, wenn der Server (oder das
   * Netz) kein Streaming kann – dann fragt backend() wie bisher in einem Stück.
   */
  async function streamFromServer(api, question, history, ui) {
    if (typeof ReadableStream === 'undefined' || !window.TextDecoder) return null;
    const res = await fetch(api, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ question, history, stream: true }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error || `Serverfehler (${res.status})`);
    }
    if (!/event-stream/.test(res.headers.get('content-type') || '') || !res.body) return res.json(); // älterer Server
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    let done = null;
    for (;;) {
      const { value, done: end } = await reader.read();
      if (end) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const block = buf.slice(0, i);
        buf = buf.slice(i + 2);
        const ev = (block.match(/^event: *(.+)$/m) || [])[1];
        const raw = (block.match(/^data: *(.*)$/m) || [])[1];
        let data;
        try { data = JSON.parse(raw); } catch (_) { continue; }
        if (ev === 'delta') ui?.delta(data.t);
        else if (ev === 'reset') ui?.reset();
        else if (ev === 'done') done = data;
      }
    }
    if (!done) throw new Error('Verbindung abgebrochen');
    if (done.error) throw new Error(done.error);
    return done;
  }

  async function backend(question, history, ui) {
    const api = apiUrl();
    if (!api) return direct(question, history);
    let data;
    try {
      // Erst Wort für Wort versuchen (normales fetch – geht auch in der App, der Server erlaubt CORS) …
      try { data = await streamFromServer(api, question, history, ui); } catch (e) { if (ui?.streaming()) throw e; data = null; }
      // … sonst wie bisher in einem Stück (z. B. ältere Browser, Netz blockiert Streaming)
      if (!data) {
        ui?.reset();
        const res = await doFetch(api, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, history }),
        });
        data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Serverfehler (${res.status})`);
      }
    } catch (err) {
      ui?.reset();
      // Ausweichweg 1 (nur wenn erlaubt): Server nicht erreichbar → das Gerät fragt selbst an
      if (!CFG.deviceFallback) throw err;
      try { return { ...(await direct(question, history)), viaDevice: true }; } catch (_) { throw err; }
    }
    if (data.mode === 'search' && CFG.deviceFallback) {
      // Ausweichweg 2: Server-KI gerade ausgelastet → Gerät versucht es über die eigene Internetverbindung
      // (eigenes Gratis-Limit pro Internetadresse). Klappt das nicht, bleibt die Server-Antwort (Fundstellen).
      try {
        const own = await direct(question, history);
        if (own.mode === 'llm') return { ...own, viaDevice: true };
      } catch (_) { /* Server-Antwort behalten */ }
    }
    return data;
  }

  async function ask(text) {
    const question = String(text || '').trim();
    if (!question || busy) return;
    busy = true;
    sendBtn.disabled = true;
    const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));
    const userMsg = { role: 'user', content: question };
    messages.push(userMsg);
    const userRow = renderMessage(userMsg);
    root.querySelector('.chips')?.remove();
    const typing = showTyping();
    let reply;
    try {
      const data = await backend(question, history, typing);
      reply = { role: 'assistant', content: data.answer, sources: data.sources, mode: data.mode };
    } catch (err) {
      reply = { role: 'assistant', content: `Entschuldigung, das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal oder schreib an ${CFG.contact}.`, error: err.message, transient: true };
    }
    typing.stop();
    if (!reply.transient) messages.push(reply); else messages.pop();
    persist();
    renderMessage(reply);
    // Lange Antworten von Anfang an lesbar: Frage oben im Fenster, Antwort darunter
    log.scrollTop = Math.min(log.scrollHeight, Math.max(0, userRow.offsetTop - 12));
    busy = false;
    sendBtn.disabled = !input.value.trim();
    input.focus();
  }

  // ---------------------------------------------------------------- Interaktion
  function setOpen(open) {
    sa.classList.toggle('open', open);
    sa.classList.add('seen');
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Chat schließen' : `Chat mit dem ${CFG.title} öffnen`);
    teaser.hidden = true;
    if (open) {
      if (!log.childElementCount) renderAll();
      if (!CFG.fullscreen) setTimeout(() => input.focus(), 50);
      if (!apiUrl()) getStaticEngine().catch(() => {}); // Index schon vorladen
    }
    try { sessionStorage.setItem(`${STORE}-seen`, '1'); } catch (_) { /* egal */ }
  }

  launcher.addEventListener('click', () => setOpen(!sa.classList.contains('open')));
  $('.close').addEventListener('click', () => { setOpen(false); launcher.focus(); });
  $('.reset').addEventListener('click', () => { messages = []; persist(); renderAll(); input.focus(); });
  teaser.addEventListener('click', (e) => { if (e.target.closest('.x')) teaser.hidden = true; else setOpen(true); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sa.classList.contains('open')) { setOpen(false); launcher.focus(); } });

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    sendBtn.disabled = busy || !input.value.trim();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return; // Eingabe behalten, bis die laufende Antwort da ist
    const v = input.value;
    input.value = '';
    input.style.height = 'auto';
    ask(v);
  });

  if (CFG.settings) {
    const sheet = $('.settings');
    const field = $('#sa-api');
    const status = $('.settings .status');
    const say = (t, cls) => { status.textContent = t; status.className = `status ${cls || ''}`; };
    const healthUrl = (u) => u.replace(/\/api\/chat\/?$/, '') + '/api/health';
    $('.gear').addEventListener('click', () => {
      try { field.value = localStorage.getItem(API_KEY_STORE) || ''; } catch (_) { field.value = ''; }
      say('');
      sheet.hidden = false;
      fetch(`${BASE}data/index.json`).then((r) => r.json())
        .then((d) => { $('.settings .kb').textContent = `${d.docs.length} Dokumente, ${new Date(d.built).toLocaleDateString('de-DE')}`; })
        .catch(() => {});
    });
    $('.settings .cancel').addEventListener('click', () => { sheet.hidden = true; });
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.hidden = true; });
    $('.settings .test').addEventListener('click', async () => {
      const u = field.value.trim();
      if (!u) return say('Kein Server eingetragen – die App arbeitet im Offline-/Gratis-Modus.', 'ok');
      say('Teste Verbindung …');
      try {
        const r = await doFetch(healthUrl(u));
        const d = await r.json();
        say(r.ok && d.ok ? `Verbunden ✓ (${d.chunks} Textabschnitte)` : `Server antwortet nicht korrekt (${r.status}).`, r.ok && d.ok ? 'ok' : 'err');
      } catch (err) { say(`Keine Verbindung: ${err.message || err}`, 'err'); }
    });
    sheet.querySelector('form, .sheet').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = field.value.trim();
      if (u && !/^https:\/\//.test(u)) return say('Bitte eine https://-Adresse eingeben.', 'err');
      try { if (u) localStorage.setItem(API_KEY_STORE, u); else localStorage.removeItem(API_KEY_STORE); } catch (_) { /* egal */ }
      say(u ? 'Gespeichert – Antworten kommen jetzt vom Server.' : 'Gespeichert – Offline-/Gratis-Modus aktiv.', 'ok');
      setTimeout(() => { sheet.hidden = true; }, 900);
    });
  }

  // Hinweis „Als App installieren“ – passend zum Gerät (iPhone/iPad, Mac, PC/Android-Browser)
  if (CFG.installHint && !NATIVE) {
    const box = $('.install');
    const HINT_KEY = 'tegel-assistent-install-hint-weg';
    const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    let dismissed = false;
    try { dismissed = !!localStorage.getItem(HINT_KEY); } catch (_) { /* egal */ }
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const isMacSafari = /Macintosh/.test(ua) && !isIOS && /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua);
    const show = (html) => { if (standalone || dismissed) return; box.querySelector('.txt').innerHTML = html; box.hidden = false; };
    if (isIOS) {
      show('📲 <b>Als App installieren:</b> unten bzw. oben auf <b>Teilen</b> (Quadrat mit Pfeil) tippen → <b>„Zum Home-Bildschirm“</b>.');
    } else if (isMacSafari) {
      show('💻 <b>Als App auf dem Mac:</b> in der Menüleiste <b>Ablage → „Zum Dock hinzufügen“</b> (macOS 14 Sonoma oder neuer).');
    }
    // Chrome/Edge (PC, Mac, Android): Browser meldet, dass die Web-App installierbar ist → eigener Knopf
    window.addEventListener('beforeinstallprompt', (ev) => {
      ev.preventDefault();
      show('🖥️ <b>Als App installieren:</b> eigenes Fenster und Symbol, funktioniert auch offline.<br><button class="inst" type="button">App installieren</button>');
      const btn = box.querySelector('.inst');
      if (btn) btn.addEventListener('click', async () => { ev.prompt(); try { await ev.userChoice; } catch (_) { /* egal */ } box.hidden = true; });
    });
    window.addEventListener('appinstalled', () => { box.hidden = true; });
    box.querySelector('.x').addEventListener('click', () => {
      box.hidden = true;
      try { localStorage.setItem(HINT_KEY, '1'); } catch (_) { /* egal */ }
    });
  }

  if (CFG.fullscreen) {
    sa.classList.add('fs', 'seen');
    setOpen(true);
    input.blur();
    window.Tegel = { open: () => {}, close: () => {}, ask: (q) => ask(q) };
    return;
  }

  let seen = false;
  try { seen = !!sessionStorage.getItem(`${STORE}-seen`); } catch (_) { /* egal */ }
  if (seen) sa.classList.add('seen');
  if (CFG.open) setOpen(true);
  else if (!seen) setTimeout(() => { if (!sa.classList.contains('open')) teaser.hidden = false; }, 2500);

  // Öffentliche Mini-API, z. B. für einen Button „Chat öffnen“ auf der Seite
  window.Tegel = { open: () => setOpen(true), close: () => setOpen(false), ask: (q) => { setOpen(true); ask(q); } };
  window.TeGi = window.Tegel; // alter Name (Entwurf) – bleibt als Alias
})();
