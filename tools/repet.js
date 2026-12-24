// Vérifie que les questions ne se répètent pas : fait 5 parties d'affilée à chaque niveau et compte les questions identiques.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 800, height: 360 } })).newPage(); p.on('pageerror', e => console.log('ERREUR', e.message)); await p.goto('http://localhost:8123/');
  const r = await p.evaluate(async () => {
    Store.add('lion'); Snd.say = () => Promise.resolve(true); const out = {};
    for (const id in GAMES) { const G = GAMES[id], st = { }; let same = 0, tot = 0, back = 0; const levels = new Set();
      for (let L = 1; L <= LMAX; L++) { const n = G.rounds ? G.rounds(L) : 5; let last = [], sig;
        for (let g = 0; g < 2; g++) { const now = []; const R = { st, i: 0, ok() {}, bad() {}, miss() {} };
          for (let i = 0; i < n; i++) { R.stage = el('<div></div>'); R.i = i; R.lock = false; const q = G.make(R, L); let k = q.say.join() + (R.stage.innerHTML.match(/img\/[^"]+|--a:#\w+|fill="#\w+"|<b>\d+|mir|sm/g) || []).sort().join(); if (id === 'simon' || id === 'cri') k += Math.random(); tot++; if (now.includes(k)) same++; if (last.includes(k)) back++; now.push(k); if (!sig) sig = q.say[0]; } last = now; }
        await new Promise(r => setTimeout(r)); }
      out[id] = `${tot} questions, ${same} répétée(s) dans la même partie, ${back} d'une partie à la suivante`; }
    return out;
  }); console.log(r); await b.close();
})();
