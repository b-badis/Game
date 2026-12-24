// Vérifie que la réponse attendue est juste, et qu'une seule réponse proposée l'est, en relisant ce qui est affiché.
// Usage : (cd app/src/main/assets/www && python3 -m http.server 8123) & node tools/juste.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message)); await p.goto('http://localhost:8123/');
  console.log(await p.evaluate(async () => {
    Store.add('lion'); Snd.say = () => Promise.resolve(true); const bad = {}, n = {}, no = (id, L, w) => { const k = `${id} niv ${L} : ${w}`; bad[k] = (bad[k] || 0) + 1; };
    const calc = s => { const [g, d] = s.split('=').map(t => Function('return ' + t.replace(/×/g, '*').replace(/−/g, '-'))()); return g === d; };
    for (const id of ['calcul', 'fois', 'trouvex', 'train', 'compte']) for (let L = 1; L <= LMAX; L++) for (let i = 0; i < 40; i++) {
      const R = { stage: el('<div></div>'), st: {}, i, lock: false, ok() {}, bad() {}, miss() {} }, q = GAMES[id].make(R, L), g = q.good(), tiles = [...R.stage.querySelectorAll('.choices .tile')], num = t => /^\d+$/.test(t.textContent.trim()) ? +t.textContent : null;
      n[id] = (n[id] || 0) + 1; if (!g) { no(id, L, 'sans réponse'); continue; }
      const nums = tiles.map(num); if (nums.length && nums[0] !== null && new Set(nums).size !== nums.length) no(id, L, 'choix en double');
      const v = num(g);
      if (id === 'trouvex') {
        const imgs = {}; for (const e of R.stage.querySelectorAll('.eq')) e.querySelectorAll('.im img').forEach(x => imgs[x.getAttribute('src')] = 1);
        const eqs = [...R.stage.querySelectorAll('.eq')], keys = Object.keys(imgs), good = x => {
          const T = env => eqs.every(e => calc([...e.children].map(c => c.classList.contains('box') || c.classList.contains('hole') ? x : c.classList.contains('im') ? env[c.querySelector('img').getAttribute('src')] : c.textContent).join(' ')));
          if (!keys.length) return T({}); const r = range(1, 20); return keys.length === 1 ? r.some(a => T({ [keys[0]]: a })) : r.some(a => r.some(z => T({ [keys[0]]: a, [keys[1]]: z })));
        };
        if (eqs.length) { if (!good(v)) no(id, L, 'réponse fausse'); if (nums.filter(good).length !== 1) no(id, L, 'plusieurs réponses justes'); }
        const pans = R.stage.querySelectorAll('.pan'); if (pans.length) { const c = x => x.querySelectorAll('.u').length; if (pans[0].querySelectorAll('.box').length * v + c(pans[0]) !== c(pans[1])) no(id, L, 'balance fausse'); }
      } else if (id === 'fois') {
        const e = R.stage.querySelector('.eq'); if (e && !calc([...e.children].map(c => c.classList.contains('hole') ? v : c.textContent).join(' '))) no(id, L, 'réponse fausse');
        const pl = [...R.stage.querySelectorAll('.board .plate')].map(x => x.children.length), lot = R.stage.querySelectorAll('.lot img').length, li = R.stage.querySelectorAll('.lignes img').length;
        if (lot) { if (v * pl.length !== lot) no(id, L, 'partage faux'); } else if (pl.length && (pl.reduce((a, b) => a + b) !== v || new Set(pl).size > 1)) no(id, L, 'assiettes fausses'); if (li && li !== v) no(id, L, 'lignes fausses');
        if (q.say[0].startsWith('q_t_')) { const [, , A, B] = q.say[0].split('_'), ok = t => { const r = [...t.querySelectorAll('.plate')].map(x => x.children.length); return r.length === +A && r.every(x => x === +B); }; if (!ok(g) || tiles.filter(ok).length !== 1) no(id, L, 'groupes faux'); }
      } else if (id === 'calcul' && v !== null) {
        const say = q.say.join(' '), m = say.match(/^q_([ps])_(\d+)_(\d+)/) || say.match(/^n(\d+) x_(plus|moins) n(\d+)/); if (m) { const s = /^[ps]$/.test(m[1]), a = +(s ? m[2] : m[1]), c = +m[3], minus = m[s ? 1 : 2][0] === (s ? 's' : 'm'); if ((minus ? a - c : a + c) !== v) no(id, L, 'réponse fausse ' + say + ' → ' + v); n.calculRelu = (n.calculRelu || 0) + 1; }
      } else if (id === 'compte' && v !== null && q.count) { const c = q.count().length; if (c && R.stage.querySelector('.count') && c !== v) no(id, L, 'compte faux'); n.compteRelu = (n.compteRelu || 0) + 1; }
      else if (id === 'train') { const w = [...R.stage.querySelectorAll('.wag')].map(x => x.textContent.trim()); const k = w.map((x, i) => /^\d+$/.test(x) ? [i, +x] : null).filter(Boolean); if (k.length > 1) { const s = (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]), h = w.indexOf('?'); if (h >= 0 && k[0][1] + s * (h - k[0][0]) !== v) no(id, L, 'réponse fausse'); if (h >= 0) n.trainRelu = (n.trainRelu || 0) + 1; } }
    }
    return { questions: n, fautes: bad };
  })); await b.close();
})();
