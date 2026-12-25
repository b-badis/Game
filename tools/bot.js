// Joue réellement chaque jeu du début à la fin (touchers, glissers) et fait des captures.
// Usage : node tools/bot.js <dossier captures> [largeur hauteur niveau]
const { chromium } = require('playwright');
const [dir, w = 800, h = 360, lvl = 1] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ids = process.env.JEUX ? process.env.JEUX.split(',') : ['suite', 'intrus', 'memo', 'sudoku', 'compte', 'compare', 'calcul', 'train', 'fois', 'trouvex', 'ballons', 'melange', 'tri', 'simon', 'ombre', 'cri', 'repas', 'maison', 'sons', 'lettres', 'langues', 'emotions', 'horloge', 'marchand', 'formes', 'robot'];
  const one = async id => {
    const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: true }), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => /manquant/.test(m.text()) && errs.push(m.text()));
    await p.goto('http://localhost:8123/'); if (process.env.LANGUE === 'ar') await p.evaluate(() => setLang('ar'));
    await p.evaluate(([id, lvl]) => {
      Store.add('lion'); Store.game(id).lvl = +lvl; Snd.say = () => wait(60); greeted = true;
      const mk = GAMES[id].make; GAMES[id].make = (R, L) => { window.R = R; window.S = []; return window.Q = mk(R, L); };
      const pl = Snd.play; Snd.play = (n, a) => { if (n === 'tone') window.S.push(a); pl(n, a); }; play(id);
    }, [id, lvl]);
    await p.waitForTimeout(900); await p.screenshot({ path: `${dir}/${id}-${w}-${lvl}.png` });
    let ok = false; const t0 = Date.now();
    let vu = 0, fini = 0; // mini-leçons : vues, et menées jusqu'à la bonne réponse
    while (Date.now() - t0 < 80000) {
      const l = await p.evaluate(() => window.R && R.demo ? [1, R.done || (R.stage.querySelector('.memo') ? !!R.stage.querySelector('.won') : false)] : null); if (l) { vu = 1; fini = fini || l[1]; await p.waitForTimeout(40); continue; }
      if (await p.$('.lesson')) { await p.waitForTimeout(40); continue; }
      if (await p.$('.acts:not(.hid), .present')) { ok = true; break; }
      if (!await p.evaluate(() => window.R && !R.lock && !R.dead)) { await p.waitForTimeout(60); continue; }
      if (id === 'memo') {
        const pt = await p.evaluate(() => { const cs = [...document.querySelectorAll('.card:not(.open)')], o = [...document.querySelectorAll('.card.open:not(.won)')]; if (o.length === 1) return [cs.find(x => x.dataset.c === o[0].dataset.c)].map(n => centre(n).slice(0, 2)); const a = cs[0]; if (!a || o.length) return []; return [a, cs.find(x => x !== a && x.dataset.c === a.dataset.c)].map(n => centre(n).slice(0, 2)); });
        for (const q of pt) await p.mouse.click(...q); await p.waitForTimeout(620);
      } else if (id === 'simon') {
        const n = await p.evaluate(() => document.querySelector('.simon').classList.contains('demo') ? 0 : S.length); if (!n) { await p.waitForTimeout(80); continue; }
        const seq = await p.evaluate(() => document.querySelector('.simon').dataset.rev ? S.slice().reverse() : S.slice()); for (const i of seq) { const q = await p.evaluate(i => centre(document.querySelectorAll('.pad')[i]).slice(0, 2), i); await p.mouse.click(...q); await p.waitForTimeout(90); }
        await p.waitForTimeout(700);
      } else if (id === 'tri') {
        const q = await p.evaluate(() => { const g = Q.good(); if (!g) return null; return [centre(document.querySelector('.obj.sel')), centre(g)]; }); if (!q) continue;
        await p.waitForTimeout(400); await p.mouse.move(q[0][0], q[0][1]); await p.mouse.down(); await p.mouse.move(q[1][0], q[1][1], { steps: 5 }); await p.mouse.up();
      } else {
        await p.waitForTimeout(350); const q = await p.evaluate(() => { const g = R.lock ? null : Q.good(); return g && centre(g).slice(0, 2); }); if (q) await p.mouse.click(...q);
      }
      await p.waitForTimeout(80);
    }
    const r = await p.evaluate(id => [Store.game(id), Store.p.stars, Store.p.owned.length], id);
    console.log(ok && !errs.length && r[1] === 3 && r[2] === 2 ? 'OK   ' : 'ECHEC', id, JSON.stringify(r), vu ? fini ? 'leçon ok' : 'LEÇON INCOMPLÈTE' : 'sans leçon', errs.join('|')); await c.close();
  };
  const q = ids.slice(); await Promise.all(Array.from({ length: +process.env.PAR || 4 }, async () => { while (q.length) await one(q.shift()); }));
  await b.close();
})();
