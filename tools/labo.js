// Atelier libre : essaie toutes les combinaisons, l'affichage sur 3 écrans, puis des touchers au hasard.
// Usage : (cd app/src/main/assets/www && python3 -m http.server 8123) & node tools/labo.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), open = async (w, h, lang, vite) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.bad = new Set(); p.on('pageerror', e => p.bad.add('ERREUR ' + e.message)); p.on('response', r => r.status() >= 400 && p.bad.add('404 ' + r.url()));
    await p.goto('http://localhost:8123/'); await p.evaluate(([l, vite]) => { setLang(l); Store.add('lion'); greeted = true; window.said = []; Snd.say = a => { said.push(...[].concat(a).filter(Boolean)); return Promise.resolve(true); }; if (vite) { const n = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window); performance.now = () => n() * 12; window.requestAnimationFrame = f => raf(t => f(t * 12)); window.setTimeout = (f, m) => st(f, m / 12); } labo(); }, [lang, vite]); await p.waitForTimeout(300); return p;
  };
  await Promise.all([
    ...['fr', 'ar'].map(async l => {
      const p = await open(800, 360, l, true), P = 'RJBWN'; let n = 0; const keys = []; for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) { keys.push(P[i] + P[j]); for (let k = j; k < 5; k++) keys.push(P[i] + P[j] + P[k]); }
      for (const key of keys) {
        await p.click('.pots .again'); await p.evaluate(() => { said.length = 0; });
        for (const k of key) { await p.click(`[data-k=${k}]`); await p.waitForTimeout(190); }
        const multi = new Set(key).size > 1; if (multi) { const [x, y] = await p.evaluate(() => centre(document.querySelector('.vat'))); await p.mouse.click(x, y); await p.waitForTimeout(230); }
        const r = await p.evaluate(([key, multi]) => { const c = LAB.mix[key], cv = document.querySelector('.vat canvas').getContext('2d').getImageData(44, 60, 1, 1).data, want = rgb(paintOf(c)[1]); const ok = [0, 1, 2].every(i => Math.abs(cv[i] - want[i]) < 4); return [ok, !multi || !!document.querySelector('.recipe .res'), said.every(v => DATA.VOICE[v] && DATA.AR.VOICE[v]), said.join(), [...cv].join()]; }, [key, multi]);
        n++; if (!r[0] || !r[1] || !r[2]) p.bad.add(`${key} → ${r}`);
      }
      const f = await p.evaluate(() => Object.keys(labFound()).length); console.log(l, n, 'combinaisons,', f, 'couleurs dans le carnet', [...p.bad].join('\n  ') || 'OK');
      if (l === 'fr') { await p.waitForTimeout(400); await p.screenshot({ path: (process.argv[2] || '/tmp') + '/labo.png' }); await p.click('.carnet [data-c=mauve]'); await p.waitForTimeout(900); console.log('rejoue mauve :', await p.evaluate(() => said.slice(-1)[0] + ' / ' + document.querySelectorAll('.recipe .jar').length + ' pots')); }
    }),
    ...[[640, 360], [800, 360], [1024, 768]].map(async ([w, h]) => {
      const p = await open(w, h, 'fr', false); const o = await p.evaluate(() => [...document.querySelectorAll('.pots .tile,.pots .btn,.vat,.carnet,.recipe,.top .pill,.ask')].filter(n => { const r = n.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight; }).map(n => n.className)); const hit = await p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(); return R('.vat').bottom + U > R('.pots').top || R('.ask').left < R('.cnt').right; });
      const t = Date.now(); let k = 0; while (Date.now() - t < 14000) { const [x, y] = await p.evaluate(() => { const n = pick([...document.querySelectorAll('.pots button,.vat,.vat,.carnet button')]); return n ? centre(n) : [9, 9]; }); await p.mouse.click(x, y); k++; await p.waitForTimeout(90 + (k % 7) * 130); }
      await p.waitForTimeout(2500); const left = await p.evaluate(() => document.querySelectorAll('.pot,.flow').length); await p.evaluate(() => home()); await p.waitForTimeout(600);
      console.log(w + '×' + h, k, 'touchers au hasard,', o.length ? 'déborde ' + o : 'affichage OK', hit ? 'CHEVAUCHE' : '', left ? 'pot oublié' : '', [...p.bad].join(' | '));
    })]);
  await b.close();
})();
