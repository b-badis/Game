// Mots, heures, prix, émotions, chemins : relit ce qui est affiché et vérifie qu'une seule réponse est juste.
// Usage : (cd app/src/main/assets/www && python3 -m http.server 8123) & node tools/juste2.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const run = async lg => { const p = await b.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message)); await p.goto('http://localhost:8123/');
    console.log(lg, JSON.stringify(await p.evaluate(async lg => {
      Store.add('lion'); setLang(lg); Snd.say = () => Promise.resolve(true); const bad = {}, n = {}; const st = {};
      const byImg = {}; for (const k in WORDS) byImg[WORDS[k][0]] = k; const src = x => x.getAttribute('src').slice(4, -5), wk = x => byImg[src(x.matches('img') ? x : x.querySelector('img'))];
      const emo = {}; for (const k in EMO) [...EMO[k][0], EMO[k][1]].forEach(e => { if (e) emo[e] = k; });
      const T = t => +t.textContent.split(':')[0] + (/:30/.test(t.textContent) ? .5 : 0), C = s => { const d = q => +s.querySelector(q).style.transform.match(/([\d.]+)deg/)[1]; const m = d('.mn') / 6, h = d('.hr') / 30 - m / 60; return Math.round((h || 12) * 2) / 2 + m / 60; };
      for (const id of ['sons', 'lettres', 'langues', 'emotions', 'horloge', 'marchand', 'formes', 'robot']) for (let L = 1; L <= LMAX; L++) for (let i = 0; i < 40; i++) {
        const no = w => { const k = `${id} niv ${L} : ${w}`; bad[k] = (bad[k] || 0) + 1; }, R = { stage: el('<div></div>'), st: st[id] || (st[id] = {}), i, lock: false, ok() { R.fin = true; }, bad() { R.faux = true; }, miss() {} };
        document.body.append(R.stage); const q = GAMES[id].make(R, L), say = q.say, tiles = [...R.stage.querySelectorAll('.choices .tile')]; let g = q.good(), ok = null; n[id] = (n[id] || 0) + 1; if (!g) no('sans réponse');
        const one = f => { const r = tiles.filter(f); if (r.length !== 1) no(r.length + ' réponses justes'); else if (r[0] !== g) no('réponse fausse'); };
        if (tiles.length && new Set(tiles.map(t => t.innerHTML)).size !== tiles.length && id !== 'langues' && !say.includes('q_sontri')) no('choix en double');
        if (id === 'sons' && say[0] === 'q_comme') { const a = say[1].slice(2); one(t => sound1(wk(t)) === sound1(a)); if (tiles.some(t => wk(t) === a)) no('mot répété'); }
        else if (id === 'sons' && say[0] === 'q_rime') { const a = say[1].slice(2); one(t => rhyme(wk(t)) === rhyme(a)); }
        else if (id === 'sons' && say[0] === 'q_sonint') one(t => tiles.filter(x => sound1(wk(x)) === sound1(wk(t))).length === 1);
        else if (id === 'sons' && say[0] === 'q_syl') one(t => +t.querySelector('b').textContent === syllables(say[1].slice(2)));
        else if (id === 'lettres' && say[0] === 'q_par') { const l = LETTERS[lg][say[1].slice(4)]; one(t => (lg === 'ar' ? arBase(wk(t)) : MAJ(WORDS[wk(t)][1]))[0] === l); }
        else if (id === 'lettres' && /q_quelle|q_debut/.test(say[0])) { const w = say[1].slice(2); one(t => t.textContent === (lg === 'ar' ? arBase(w) : MAJ(WORDS[w][1]))[0]); }
        else if (id === 'lettres' && say[0] === 'q_let') one(t => t.textContent === LETTERS[lg][say[1].slice(4)]);
        else if (id === 'lettres' && say[0] === 'q_mot') one(t => t.textContent === written(say[1].slice(2)));
        else if (id === 'lettres' && say[0] === 'q_lire') one(t => written(wk(t)) === R.stage.querySelector('.wd').textContent);
        else if (id === 'lettres' && say[0] === 'q_ass') { const w = say[1].slice(2); let r = '', k = 0; while (!R.fin && k++ < 9) { g = q.good(); r += g.querySelector('.ltr').textContent; g.click(); } if (r !== (lg === 'ar' ? arBase(w) : MAJ(WORDS[w][1]))) no('mot mal écrit ' + r); if (R.faux) no('ordre faux'); if (R.stage.querySelector('.wline').textContent !== (lg === 'ar' ? WORDS[w][5] : MAJ(WORDS[w][1]))) no('mot final'); }
        else if (id === 'langues') { const w = say[1].replace('@', '').slice(2); if (say[0] !== 'q_parle') one(t => wk(t) === w); if (say[0] === 'q_ecrit' && R.stage.querySelector('.wd').textContent !== WORDS[w][lg === 'ar' ? 1 : 5]) no('mot écrit'); }
        else if (id === 'emotions') { const E = t => emo[src(t.querySelector('img'))]; if (/^q_em_/.test(say[0])) one(t => E(t) === say[0].slice(5)); else if (say[0] === 'q_emi') one(t => tiles.filter(x => E(x) === E(t)).length === 1); else if (say[0] === 'q_meme') one(t => E(t) === E(R.stage.querySelector('.refb'))); else one(t => E(t) === STORY[say[0].slice(3)][1]); }
        else if (id === 'horloge') {
          const h = v => +v.split('_')[1] + (v.startsWith('hd') ? .5 : 0); if (say[0] === 'q_heure') one(t => T(t) === C(R.stage.querySelector('.clk'))); else if (say[0] === 'q_horl') one(t => C(t.querySelector('.clk')) === h(say[1])); else if (say[1] === 'q_1h') one(t => T(t) === h(say[0]) % 12 + 1);
          else if (say[1] === 'q_quand') { const m = Object.entries(MOMENTS).find(x => x[1][0] === src(g.querySelector('img')))[0]; if (DAY[say[0].slice(3)][1] !== m) no('moment faux'); } else if (say[0] === 'q_regle') { if (+g.getAttribute('aria-label') !== h(say[1])) no('aiguille'); }
          else { const K = Object.keys(DAY), r = []; let k = 0; while (!R.fin && k++ < 9) { g = q.good(); r.push(K.findIndex(x => DAY[x][0] === src(g.querySelector('img')))); g.click(); } if (R.faux || r.some((x, i) => i && x <= r[i - 1])) no('ordre faux'); }
        } else if (id === 'marchand') {
          const P = t => +(t.querySelector('.prix b') || t.querySelector('b')).textContent, S = x => [...x.querySelectorAll('.coin b')].reduce((a, c) => a + +c.textContent, 0), v = x => +x.slice(1), pr = [...R.stage.querySelectorAll('.pay .prix')].map(P);
          if (say[0] === 'sh_piece') one(t => P(t) === v(say[1])); else if (say[0] === 'sh_cher') one(t => P(t) === Math.max(...tiles.map(P))); else if (say[0] === 'sh_as') { if (S(R.stage.querySelector('.pay')) !== v(say[1])) no('pièces'); one(t => P(t) <= v(say[1])); }
          else if (say[0] === 'sh_tot') one(t => P(t) === pr[0] + pr[1]); else if (say[2] === 'sh_donne') { if (S(R.stage.querySelector('.pay')) !== v(say[3])) no('pièces'); one(t => P(t) === v(say[3]) - v(say[1])); }
          else { let k = 0; while (!R.fin && k++ < 25) q.good().click(); if (R.faux || S(R.stage.querySelector('.cpt')) !== pr[0]) no('paiement faux'); }
        } else if (id === 'formes' && say[1] === 'q_cof') { if (q.count().length !== +g.textContent) no('compte faux'); }
        else if (id === 'formes' && /q_puz|q_tan/.test(say[0])) { let k = 0; while (!R.fin && k++ < 12) q.good().click(); if (!R.fin || R.faux) no('puzzle'); }
        else if (id === 'robot') { let k = 0; while (!R.fin && k++ < 20 && !g.classList.contains('rgo')) { g.click(); if (!R.fin) g = q.good(); } if (!R.fin && !(g && g.classList.contains('rgo'))) no('chemin'); if (R.faux) no('mur'); }
        R.stage.remove(); if (i % 10 === 0) await new Promise(r => setTimeout(r));
      }
      return { questions: n, fautes: bad };
    }, lg), null, 1)); };
  await Promise.all(['fr', 'ar'].map(run)); await b.close();
})();
