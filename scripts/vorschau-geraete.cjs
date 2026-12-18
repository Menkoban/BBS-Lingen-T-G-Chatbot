// Vorschau auf 5 Geräten: Widget LOKAL auf der echten Schul-Website einblenden (geschlossen + offen mit Antwort)
// und messen, wie viel Fläche das Chatfenster einnimmt. Aufruf: PORT=8799 npm run dev, dann node scripts/vorschau-geraete.cjs
const { chromium, devices } = require('playwright');
const path = require('path');
const OUT = path.resolve(process.argv[2] || 'docs/geraete');
const SITE = 'https://www.bbs-lingen-tg.de/';
const GERAETE = [
  ['1-smartphone', devices['iPhone 13']],
  ['2-tablet-hochkant', devices['iPad (gen 7)']],
  ['3-tablet-quer', devices['iPad (gen 7) landscape']],
  ['4-laptop', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }],
  ['5-pc', { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }],
];
const inject = async (p) => {
  await p.evaluate(() => { const s = document.createElement('script'); s.src = 'http://localhost:8799/widget.js';
    s.dataset.api = 'http://localhost:8799/api/chat'; document.body.appendChild(s); });
  await p.waitForFunction(() => window.Tegel, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
};
(async () => {
  const b = await chromium.launch();
  let verlauf = null; const mass = [];
  for (const [name, dev] of GERAETE) {
    const ctx = await b.newContext({ ...dev });
    if (verlauf) await ctx.addInitScript((v) => sessionStorage.setItem('tegel-assistent-chat-v1', v), verlauf);
    const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2500);
    await inject(p);
    await p.screenshot({ path: `${OUT}/${name}-geschlossen.png` });
    await p.evaluate(() => Tegel.open()); await p.waitForTimeout(900);
    if (!verlauf) { // einmal echt fragen, den Verlauf dann auf allen Geräten zeigen
      await p.evaluate(() => Tegel.ask('Was brauche ich für die Fachoberschule Gestaltung?'));
      await p.waitForFunction(() => { const v = sessionStorage.getItem('tegel-assistent-chat-v1'); return v && JSON.parse(v).some((m) => m.role === 'assistant' && !m.transient); }, null, { timeout: 90000 }).catch(() => {});
      await p.waitForTimeout(1500);
      verlauf = await p.evaluate(() => sessionStorage.getItem('tegel-assistent-chat-v1'));
    }
    await p.screenshot({ path: `${OUT}/${name}-offen.png` });
    const m = await p.evaluate(() => {
      const panel = document.querySelector('#tegel-assistent').shadowRoot.querySelector('.panel').getBoundingClientRect();
      const fab = document.querySelector('#tegel-assistent').shadowRoot.querySelector('.launcher').getBoundingClientRect();
      return { vw: innerWidth, vh: innerHeight, pw: Math.round(panel.width), ph: Math.round(panel.height), fab: Math.round(fab.width),
        anteil: Math.round(100 * panel.width * panel.height / (innerWidth * innerHeight)) };
    });
    mass.push({ geraet: name, ...m });
    await ctx.close();
  }
  console.table(mass);
  require('fs').writeFileSync(`${OUT}/masse.json`, JSON.stringify(mass, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
