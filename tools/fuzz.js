// Génère chaque jeu à chaque niveau et vérifie : pas d'erreur, tout tient à l'écran, aucune image manquante.
// Usage : (cd app/src/main/assets/www && python3 -m http.server 8123) & node tools/fuzz.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  await Promise.all([['phone', 800, 360], ['tablette', 1024, 768], ['large', 1280, 720]].map(async ([n, w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), bad = new Set();
    p.on('pageerror', e => bad.add('ERREUR ' + e.message)); p.on('response', r => r.status() >= 400 && bad.add('404 ' + r.url()));
    p.on('console', m => /manquant/.test(m.text()) && bad.add(m.text()));
    await p.goto('http://localhost:8123/');
    const out = await p.evaluate(async ([LG, only]) => {
      Store.add('lion'); setLang(LG); Snd.say = () => Promise.resolve(true); const out = new Set(); let count = 0;
      document.head.append(el('<style>*{animation:none!important;transition:none!important}</style>'));
      for (const id in GAMES) if (!only || only.split(',').includes(id)) for (let L = 1; L <= LMAX; L++) {
        const s = el('<div class="game"><div class="stage"></div><button class="fox"></button></div>'); show(s, { bg: GAMES[id].w });
        const R = { stage: s.firstChild, i: 0, lock: true, ok() {}, bad() {}, miss() {} };
        for (let k = 0; k < 5; k++) {
          R.i = k; R.stage.replaceChildren(); const q = GAMES[id].make(R, L); count++;
          q.say.concat(q.short || []).forEach(v => { v = v.replace('@', ''); if (!v.startsWith('snd:') && (!DATA.VOICE[v] || !DATA.AR.VOICE[v])) out.add('voix inconnue ' + v); });
          const g = q.good(); if (!g && !['memo', 'simon'].includes(id)) out.add('pas de réponse ' + id);
          const top = R.stage.getBoundingClientRect().top - U * 2;
          for (const n of R.stage.querySelectorAll('.tile,.board,.card,.pad,.basket,.obj,.bwrap,.wag,.loco,.speaker,.eat,.fitp,.fle,.rgo,.run,.prg,.refb,.bigc,.setc,.steps')) {
            const r = n.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || r.top < top || r.bottom > innerHeight + 1) out.add(`déborde ${id} niv ${L} ${n.className} ${[r.left, r.top, r.right, r.bottom].map(x => Math.round(x / U))} écran ${Math.round(innerWidth / U)}x${Math.round(innerHeight / U)}`);
          }
          const f = s.querySelector('.fox').getBoundingClientRect();
          for (const n of R.stage.querySelectorAll('.tile,.card,.basket,.pad,.fitp,.fitb,.rgrid')) { const r = n.getBoundingClientRect(); if (r.left < f.right - U && r.bottom > f.top + U) out.add(`sous le renard ${id} niv ${L}`); }
          await new Promise(r => setTimeout(r));
        }
      }
      return [count, ...out];
    }, [process.env.LANGUE || 'fr', process.env.JEUX || '']);
    await p.waitForTimeout(500);
    console.log(n, 'questions :', out[0], '\n ', [...out.slice(1), ...bad].slice(0, 25).join('\n  ') || 'OK'); await c.close();
  }));
  await b.close();
})();
