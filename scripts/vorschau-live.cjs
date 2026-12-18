// Vorschau: blendet das Widget LOKAL (nur in diesem Test-Browser) auf der echten Schul-Website ein und macht Screenshots.
// Aufruf: npm run dev (Port 8799: PORT=8799 npm run dev) und dann: node scripts/vorschau-live.cjs docs/vorschau
const { chromium, devices } = require('playwright');
const OUT = require('path').resolve(process.argv[2] || 'docs/vorschau');
const inject = async (p) => {
  await p.evaluate(() => {
    const s = document.createElement('script');
    s.src = 'http://localhost:8799/widget.js';
    s.dataset.api = 'http://localhost:8799/api/chat';
    document.body.appendChild(s);
  });
  await p.waitForFunction(() => window.Tegel, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 820 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('https://www.bbs-lingen-tg.de/', { waitUntil: 'load', timeout: 90000 }); await new Promise(r => setTimeout(r, 2500));
  await inject(p);
  await p.screenshot({ path: `${OUT}/1-startseite-geschlossen.png` });
  await p.evaluate(() => Tegel.open()); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/2-startseite-geoeffnet.png` });
  await p.evaluate(() => Tegel.ask('Wann ist das Büro geöffnet?'));
  await p.waitForTimeout(25000);
  await p.screenshot({ path: `${OUT}/3-startseite-antwort.png` });
  // Navigieren: Unterseite, Chatverlauf bleibt erhalten (gleicher Tab)
  await p.goto('https://www.bbs-lingen-tg.de/bildungsangebote/vz-fos/', { waitUntil: 'load', timeout: 90000 }); await new Promise(r => setTimeout(r, 2500));
  await inject(p);
  await p.screenshot({ path: `${OUT}/4-unterseite-fos-geschlossen.png` });
  await p.evaluate(() => Tegel.open()); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/5-unterseite-fos-verlauf.png` });
  // Handy
  const m = await b.newContext({ ...devices['iPhone 13'] });
  const mp = await m.newPage();
  await mp.goto('https://www.bbs-lingen-tg.de/', { waitUntil: 'load', timeout: 90000 }); await new Promise(r => setTimeout(r, 2500));
  await inject(mp);
  await mp.screenshot({ path: `${OUT}/6-handy-geschlossen.png` });
  await mp.evaluate(() => Tegel.open()); await mp.waitForTimeout(900);
  await mp.screenshot({ path: `${OUT}/7-handy-geoeffnet.png` });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
