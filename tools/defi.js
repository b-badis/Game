// Joue le défi du jour en entier dans les deux langues : trois îles différentes, un cadeau, une seule fois par jour.
// Usage : (cd app/src/main/assets/www && python3 -m http.server 8123) & node tools/defi.js [dossier captures]
const { chromium } = require('playwright'); const dir = process.argv[2];
(async () => {
  const b = await chromium.launch();
  await Promise.all(['fr', 'ar'].map(async lg => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 360 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8123/');
    const tirages = await p.evaluate(lg => { Store.add('lion'); setLang(lg); Snd.say = v => { (window.dits = window.dits || []).push(...[].concat(v)); return wait(40); }; let ko = 0; for (let i = 0; i < 500; i++) { const q = defiPlan(); if (q.length !== 3 || new Set(q.map(x => GAMES[x[0]].w)).size !== 3) ko++; } for (const g in GAMES) { const mk = GAMES[g].make; GAMES[g].make = (R, L) => { const q = mk(R, L); if (R.lvlOk !== 0) { window.R = R; window.Q = q; } return q; }; } home(); return ko; }, lg);
    await p.$eval('.defi', n => n.click()); const vus = new Set(), t0 = Date.now(); let shot = 0;
    while (Date.now() - t0 < 70000 && !await p.$('.present')) {
      const w = await p.evaluate(() => { if (!window.R || !Q || document.querySelector('.lesson') || R.lock || R.dead || R.demo || !R.stage.isConnected) return 0; const g = Q.good(); if (g) g.classList.contains('bwrap') ? g.dispatchEvent(new PointerEvent('pointerdown')) : g.click(); return document.getElementById('bg').dataset.t; }); if (w) vus.add(w);
      if (dir && !shot && w) { shot = 1; await p.screenshot({ path: `${dir}/defi-${lg}.png` }); } await p.waitForTimeout(150);
    }
    const cadeau = !!await p.$('.present'); for (let i = 0; i < 3 && cadeau; i++) { await p.$eval('.present', n => n.click()); await p.waitForTimeout(350); } if (cadeau) { await p.waitForTimeout(500); await p.$eval('.okb', n => n.click()); } await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const o = Store.p.owned.length; dits = []; document.querySelector('.defi').click(); return [o, defiDone(), !!document.querySelector('.fait'), dits.join(), !!document.querySelector('.home')]; });
    console.log(lg, !tirages && cadeau && vus.size === 3 && r[0] === 2 && r[1] && r[2] && r[3] === 'df_done' && r[4] && !errs.length ? 'OK' : 'ECHEC', JSON.stringify([tirages, cadeau, [...vus], r]), errs.join('|')); if (dir) await p.screenshot({ path: `${dir}/fait-${lg}.png` });
  })); await b.close();
})();
