/* Les jeux de logique, de nombres, de couleurs et d'animaux. make(R, L) construit une question dans R.stage pour le niveau L (1 à 20)
   et renvoie { say: [ids], good: () => élément à montrer en cas d'aide }.
   Chaque jeu a une table de 20 niveaux : nouvelles règles et nouveaux contenus arrivent peu à peu. */
const LMAX = 20;
const pool = () => pick(Object.values(CATS));
const byL = (L, arr) => arr[Math.min(L, arr.length) - 1];

/* Choisit une question qui n'a pas été posée récemment à cet enfant (mémoire gardée d'une partie à l'autre).
   Quand tout a été vu, on reprend parmi les plus anciennes. */
function fresh(R, arr, key = String) {
  const h = R.st || R, m = h.mem || (h.mem = []); let p = arr.filter(x => !m.includes(key(x)));
  if (!p.length) p = arr.slice().sort((a, b) => m.indexOf(key(a)) - m.indexOf(key(b))).slice(0, Math.ceil(arr.length / 3));
  const x = pick(p), k = key(x), i = m.indexOf(k); if (i >= 0) m.splice(i, 1); m.push(k); if (m.length > 80) m.shift(); return x;
}

// Rangée de réponses : tuiles à toucher
function choices(R, items, good, { cls = '', after = null, onBad = null, onGood = null, parent = R.stage } = {}) {
  const row = el(`<div class="choices ${cls}"></div>`);
  const nodes = items.map((h, i) => {
    const b = el(`<button class="tile" style="animation-delay:${i * .06}s">${h}</button>`);
    b.addEventListener('click', () => {
      if (R.lock || b.classList.contains('off')) return;
      Snd.wake();
      if (i === good) { b.classList.add('good'); if (onGood) onGood(b); R.ok(b, after); } else R.bad(b, onBad && onBad(i));
    });
    row.append(b); return b;
  });
  parent.append(row);
  return nodes;
}
// Dispose n images sans chevauchement dans une boîte (w × h en unités)
function scatter(n, w, h, max = 17) {
  let best = [1, n, 0];
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(w / c, h / r); if (s > best[2]) best = [c, r, s]; }
  const [c, r, s] = best, cw = w / c, ch = h / r, z = Math.min(s * .86, max);
  return range(0, n - 1).map(i => {
    const row = Math.floor(i / c), inRow = row === r - 1 ? n - c * (r - 1) : c, off = (w - inRow * cw) / 2;
    const jx = (Math.random() - .5) * Math.max(0, cw - z) * .7, jy = (Math.random() - .5) * Math.max(0, ch - z) * .7;
    return { x: off + (i % c) * cw + cw / 2 + jx, y: row * ch + ch / 2 + jy, z };
  });
}
const placed = (p, html, cls = '') => el(`<div class="pl ${cls}" style="left:calc(var(--u)*${p.x - p.z / 2});top:calc(var(--u)*${p.y - p.z / 2});width:calc(var(--u)*${p.z});height:calc(var(--u)*${p.z})">${html}</div>`);
const numChoices = (n, k, lo, hi) => {
  const near = range(Math.max(lo, n - 3), Math.min(hi, n + 3)).filter(x => x !== n);
  return [n, ...sample(near, k - 1)].sort((a, b) => a - b);
};
const pips = n => `<span class="pips">${'<i></i>'.repeat(n)}</span>`;

// Tuiles à toucher dans un ordre précis : order = indices dans le bon ordre
function inOrder(R, items, order, { cls = '', parent = R.stage, onStep = null, after = null } = {}) {
  const row = el(`<div class="choices ${cls}"></div>`); let step = 0;
  const nodes = items.map((h, i) => {
    const b = el(`<button class="tile" style="animation-delay:${i * .06}s">${h}</button>`);
    b.addEventListener('click', () => {
      if (R.lock || b.dataset.n) return; Snd.wake();
      if (i !== order[step]) return R.bad(b, null, true);
      b.dataset.n = ++step; b.classList.add('good'); b.append(el(`<b class="badge">${step}</b>`)); pointAt(null); nodes.forEach(x => x.classList.remove('glow'));
      if (step === order.length) R.ok(b, after); else { Snd.play('star', step % 4); burst(b, 8, 14); if (onStep) onStep(i); }
    });
    row.append(b); return b;
  });
  parent.append(row); return () => nodes[order[step]];
}
// Objets à glisser dans le bon panier. bks : [{ k, h }], objs : [{ k, h }]
function sorter(R, bks, objs, cls = '') {
  let left = objs.length, sel = null; const zone = el('<div class="tri"></div>'), row = el(`<div class="objs" style="--z:${objs.length > 8 ? 11.5 : objs.length > 6 ? 14.5 : objs.length > 4 ? 18 : 23}"></div>`), bk = el(`<div class="baskets b${bks.length} ${cls}"></div>`); zone.append(row, bk); R.stage.append(zone);
  const baskets = bks.map(c => { const b = el(`<div class="basket"><div class="got"></div>${c.h}</div>`); b.dataset.c = c.k; bk.append(b); return b; });
  const put = (o, n, b) => {
    if (b.dataset.c !== o.k) { R.bad(b, null, true); return false; }
    const got = el(o.h), F = centre(n); n.classList.add('used'); n.style.transform = ''; b.querySelector('.got').append(got); burst(b, 8, 16); { const T = centre(got); got.animate([{ transform: `translate(${F[0] - T[0]}px,${F[1] - T[1]}px) scale(1.8)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)' }); jump(b); } pointAt(null); sel = null;
    if (--left) Snd.play('star', left % 4); else R.ok(b); return true;
  };
  const nodes = objs.map((o, i) => {
    const n = el(`<div class="obj" style="animation-delay:${i * .06}s">${o.h}</div>`); row.append(n); o.n = n;
    drag(n, {
      can: () => !R.lock && !n.classList.contains('used'),
      onMove: x => { if (x != null) nodes.forEach(m => m.classList.remove('sel')); },
      onTap: () => { o.v ? (jump(n), Snd.say(o.v)) : Snd.play('tap'); nodes.forEach(m => m.classList.toggle('sel', m === n)); sel = o; },
      onDrop: (x, y) => { const b = baskets.find(q => inside(q, x, y, U * 4)); return b ? put(o, n, b) : false; }
    }); return n;
  });
  baskets.forEach(b => b.addEventListener('click', () => { if (sel && !R.lock) put(sel, sel.n, b); }));
  return () => { const o = objs.find(q => !q.n.classList.contains('used')); if (!o) return null; o.n.classList.add('sel'); sel = o; return baskets.find(b => b.dataset.c === o.k); };
}
// Images qui ont un sens (regardent à gauche ou à droite)
const SIDED = ['1f418', '1f992', '1f993', '1f986', '1f40c', '1f415', '1f408', '1f404', '1f98f', '1f422', '1f697', '1f69c'];
const near = (a, b) => NEAR.some(p => p.includes(a) && p.includes(b));
// n couleurs parmi arr, différentes de c et jamais trop ressemblantes entre elles
const farColors = (c, arr, n) => { const o = []; for (const x of shuffle(arr)) if (o.length < n && x !== c && !near(x, c) && !o.some(y => near(x, y))) o.push(x); return o; };
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
// Dégradé de n teintes d'une même couleur, de la plus claire à la plus foncée
const shades = (c, n) => range(0, n - 1).map(i => { const t = i / (n - 1) * 1.7 - .8, h = COLORS[c][1], f = x => t < 0 ? mixHex(x, '#ffffff', -t) : mixHex(x, '#101020', t * .8); return [c, f(h), f(COLORS[c][2])]; });
const ten = n => `<div class="tens">${range(0, Math.ceil(n / 10) - 1).map(r => `<div>${range(1, 10).map(i => `<i class="${r * 10 + i <= n ? 'on' : ''}"></i>`).join('')}</div>`).join('')}</div>`;

const GAMES = {
  // ===== LOGIQUE =====
  suite: {
    // k : ce qui change (img, taille, sens, couleur, nombre, les deux) ; t : trous ; h : trou n'importe où
    w: 'logique', art: ['1f353', '1f34c', '1f353'], row: true, make(R, L) {
      const o = byL(L, [{ p: '01', n: 2 }, { p: '01', n: 3 }, { p: '012', n: 3 }, { p: '001', n: 3 }, { p: '01', k: 'taille', n: 2 }, { p: '011', n: 3, h: 1 }, { p: '012', k: 'couleur', n: 4 }, { p: '0011', n: 3 }, { p: '01', k: 'sens', n: 2, h: 1 }, { p: '0102', n: 4 },
        { p: '1', k: 'nombre', n: 3 }, { p: '012', n: 4, t: 2 }, { p: '0012', n: 4, h: 1 }, { p: '0123', k: 'couleur', n: 4, h: 1 }, { p: '012', k: 'deux', n: 4 }, { p: '0121', n: 4, h: 1 }, { p: '0123', n: 4, t: 2 }, { p: '2', k: 'nombre', n: 4, h: 1 }, { p: '01122', n: 4, h: 1 }, { p: pick(['0123', '0120', '0112']), k: pick(['deux', 'couleur']), n: 4, t: 2 }]);
      const k = R.k = o.k || 'img', count = k === 'nombre'; let tok, seq;
      if (count) { const e = COUNT[fresh(R, Object.keys(COUNT))][0], st = +o.p, a = 1 + rnd(st === 1 ? 2 : 1); tok = range(0, 9).map(i => `<span class="multi m${Math.ceil(Math.sqrt(i))}">${range(1, i).map(() => img(e)).join('')}</span>`); seq = range(0, st === 1 ? 4 : 3).map(i => a + i * st); }
      else {
        const pat = [...o.p].map(Number), need = Math.max(...pat) + 1, one = () => fresh(R, pool());
        if (k === 'taille') { const e = one(); tok = [img(e), img(e, 'sm')]; }
        else if (k === 'sens') { const e = fresh(R, SIDED); tok = [img(e), img(e, 'mir')]; }
        else if (k === 'couleur') tok = sample(['rouge', 'bleu', 'jaune', 'vert', 'violet', 'rose', 'noir'], 5).map(c => Art.splash(c));
        else if (k === 'deux') { const a = one(); let b; do b = pick(pool()); while (b === a); tok = [img(a), img(b, 'sm'), img(a, 'sm'), img(b)]; }
        else { const a = one(), c = Object.values(CATS).find(x => x.includes(a)); tok = [a, ...sample((c.length >= 5 ? c : CATS.fruits.concat(CATS.vehicules)).filter(x => x !== a), 4)].map(e => img(e)); }
        const len = Math.min(9, Math.max(5, pat.length * 2 + (need > 3 ? 0 : 1))); seq = range(0, len - 1).map(i => pat[i % pat.length]);
      }
      const len = seq.length, holes = o.t ? sample(range(2, len - 1), 2).sort((a, b) => a - b) : [o.h ? 1 + rnd(len - 1) : len - 1], z = Math.min(k === 'nombre' ? 21 : 17, 138 / len);
      const row = el(`<div class="board seq" style="--z:${z}">${seq.map((v, i) => holes.includes(i) ? `<div class="cell hole${i === holes[0] ? '' : ' wait'}">${i === holes[0] ? '?' : ''}</div>` : `<div class="cell" style="animation-delay:${i * .07}s">${tok[v]}</div>`).join('')}</div>`); R.stage.append(row);
      const used = [...new Set(seq)], ans = holes.map(h => seq[h]), rest = range(0, tok.length - 1).filter(v => !ans.includes(v) && (count ? v > 0 && Math.abs(v - ans[0]) < 3 : true));
      const opts = [...new Set([...ans, ...shuffle(rest.filter(v => used.includes(v))), ...shuffle(rest.filter(v => !used.includes(v)))])].slice(0, Math.max(o.n, new Set(ans).size)), sh = count ? opts.sort((a, b) => a - b) : shuffle(opts);
      let step = 0; const box = el('<div class="choices"></div>'); R.stage.append(box);
      const nodes = sh.map((v, i) => {
        const b = el(`<button class="tile" style="animation-delay:${i * .06}s">${tok[v]}</button>`); box.append(b);
        b.addEventListener('click', () => {
          if (R.lock || b.classList.contains('off')) return; Snd.wake(); if (v !== ans[step]) return R.bad(b);
          const c = row.children[holes[step]]; c.innerHTML = tok[v]; c.classList.remove('wait'); c.classList.add('full'); pointAt(null); nodes.forEach(x => x.classList.remove('off', 'glow'));
          if (++step === holes.length) { b.classList.add('good'); R.ok(b); } else { Snd.play('star', 1); burst(c, 8, 14); const q = row.children[holes[step]]; q.classList.remove('wait'); q.textContent = '?'; }
        }); return b;
      });
      return { say: [!o.t && holes[0] === len - 1 ? 'q_suite' : 'q_trou'], good: () => nodes[sh.indexOf(ans[step])] };
    }
  },
  intrus: {
    w: 'logique', art: ['1f50d', '1f34e', '1f697'], make(R, L) {
      const [m, n] = byL(L, [['id', 3], ['id', 4], ['cat', 3], ['cat', 4], ['taille', 4], ['sens', 4], ['cat', 5], ['nb', 4], ['id', 8], ['sens', 6], ['cat', 6], ['kin', 4], ['teinte', 4], ['nb', 6], ['taille', 8], ['kin', 5], ['sens', 8], ['teinte', 6], ['cat', 8], [pick(['kin', 'nb', 'sens', 'teinte']), 6]]), g = rnd(n);
      R.k = m === 'kin' ? 'cat' : m; let a, b, say = 'q_intrus';
      if (m === 'id') { const x = fresh(R, [].concat(...Object.values(CATS))); let y; do y = pick(pool()); while (y === x); a = () => img(x); b = img(y); }
      else if (m === 'taille') { const x = fresh(R, [].concat(...Object.values(CATS))), f = rnd(2); a = () => img(x, f ? 'sm' : ''); b = img(x, f ? '' : 'sm'); }
      else if (m === 'sens') { const x = fresh(R, SIDED), f = rnd(2); a = () => img(x, f ? 'mir' : ''); b = img(x, f ? '' : 'mir'); say = 'q_miroir'; }
      else if (m === 'nb') { const e = COUNT[fresh(R, Object.keys(COUNT))][0], v = 2 + rnd(3), w = v + (rnd(2) || v === 1 ? 1 : -1), h = x => `<span class="multi m${Math.ceil(Math.sqrt(x))}">${range(1, x).map(() => img(e)).join('')}</span>`; a = () => h(v); b = h(w); }
      else if (m === 'teinte') { const s = shades(fresh(R, ['rouge', 'bleu', 'vert', 'violet', 'orange', 'rose']), 5), f = rnd(2); a = () => Art.splash(s[f ? 1 : 3]); b = Art.splash(s[f ? 3 : 1]); }
      else {
        const K = m === 'kin' ? pick(KIN) : CATS, A = pick(Object.keys(K).filter(k => K[k].length >= n - 1)), B = pick(Object.keys(K).filter(k => k !== A)), l = sample(K[A], n - 1);
        a = i => img(l[i]); b = img(fresh(R, K[B]));
      }
      let c = 0; const t = choices(R, range(0, n - 1).map(i => i === g ? b : a(c++)), g, { cls: 'big n' + n });
      return { say: [say], good: () => t[g] };
    }
  },
  memo: {
    w: 'logique', art: ['1f43c', '1f43c'], row: true, rounds: L => L < 4 ? 3 : L < 11 ? 2 : 1, make(R, L) {
      const [pairs, kind] = byL(L, [[2], [3], [4], [3, 'ombre'], [4, 'nb'], [5], [4, 'ombre'], [6], [5, 'nb'], [6, 'ombre'], [8], [6, 'nb'], [8, 'ombre'], [10], [8, 'nb'], [10, 'ombre'], [10, 'nb'], [10], [10, 'ombre'], [10, pick(['nb', 'ombre'])]]);
      R.k = kind || 'img'; const n = pairs * 2, cols = { 4: 4, 6: 3, 8: 4, 10: 5, 12: 6, 16: 8, 20: 7 }[n], rows = Math.ceil(n / cols); let faces;
      if (kind === 'nb') faces = sample(range(1, Math.max(6, pairs)), pairs).map(v => [`<b class="cn">${v}</b>`, `<span class="cd">${'<i></i>'.repeat(v)}</span>`]);
      else if (kind === 'ombre') faces = sample(Object.keys(ANIMALS).filter(a => !['ourspolaire', 'licorne'].includes(a)), pairs).map(a => [img(body(a)), img(body(a), 'sil')]);
      else { const c = pairs > 6 ? CATS.animaux.concat(CATS.fruits) : pick(Object.values(CATS).filter(x => x.length >= pairs)); faces = range(1, pairs).reduce(l => { l.push(fresh(R, c.filter(x => !l.includes(x)))); return l; }, []).map(x => [img(x), img(x)]); }
      const cards = shuffle([].concat(...faces.map((f, k) => f.map(h => ({ k, h }))))), z = Math.min(26, 138 / cols - 2.5, 68 / rows - 2.5);
      const grid = el(`<div class="memo" style="--z:${z};grid-template-columns:repeat(${cols},auto)">${cards.map((c, i) => `<button class="card" data-c="${c.k}" style="animation-delay:${i * .04}s"><span class="in"><span class="bk">${img('1f43e')}</span><span class="fr">${c.h}</span></span></button>`).join('')}</div>`);
      R.stage.append(grid);
      let open = [], left = pairs, busy = false; const seen = new Set(), all = [...grid.children];
      all.forEach((b, i) => b.addEventListener('click', async () => {
        if (busy || R.lock || b.classList.contains('open')) return;
        Snd.play('tap'); b.classList.add('open'); open.push(i);
        if (open.length < 2) return;
        const [p, q] = open; open = []; busy = true; await wait(520); if (R.dead) return;
        if (cards[p].k === cards[q].k) {
          [all[p], all[q]].forEach(x => { x.classList.add('won'); burst(x, 8, 14); });
          if (--left) Snd.play('star', left % 4); else R.ok(all[q]);
        } else { // une erreur ne compte que si les deux cartes avaient déjà été vues
          if (seen.has(p) && seen.has(q)) R.miss();
          await wait(kind ? 900 : 620); all[p].classList.remove('open'); all[q].classList.remove('open');
        }
        seen.add(p); seen.add(q); busy = false;
      }));
      return { say: [kind === 'nb' ? 'q_memo3' : kind ? 'q_memo2' : 'q_memo'], good: () => null,
        auto: async on => { for (const k of [0, 1]) for (const b of all.filter(x => x.dataset.c === String(k))) { if (!on()) return; pointAt(b); await wait(700); b.click(); await wait(700); } } };
    }
  },
  sudoku: {
    w: 'logique', art: ['1f9e9'], rounds: L => L < 5 ? 4 : 3, make(R, L) {
      const [N, blanks, kind] = byL(L, [[3, 1], [3, 2], [3, 3], [3, 3, 'col'], [3, 4], [4, 2], [4, 3], [3, 4, 'nb'], [4, 4, 'col'], [4, 4], [4, 5, 'nb'], [4, 5], [4, 6, 'col'], [4, 6], [4, 6, 'nb'], [4, 7], [4, 7, 'col'], [4, 8], [4, 8, 'nb'], [4, 9, pick([, 'col', 'nb'])]]);
      R.k = 'grille'; const base = kind ? null : [fresh(R, pool())], tok = kind === 'col' ? sample(['rouge', 'bleu', 'jaune', 'vert', 'violet', 'rose'], N).map(c => Art.splash(c)) : kind === 'nb' ? range(1, N).map(v => `<b class="cn">${v}</b>`) : [base[0], ...sample(Object.values(CATS).find(c => c.includes(base[0])).filter(x => x !== base[0]), N - 1)].map(e => img(e));
      const rs = shuffle(range(0, N - 1)), cs = shuffle(range(0, N - 1)), sol = i => (rs[Math.floor(i / N)] + cs[i % N]) % N, all = range(0, N * N - 1);
      const cand = (i, hid) => { const s = new Set(); all.forEach(j => { if (j !== i && !hid.includes(j) && (j % N === i % N || Math.floor(j / N) === Math.floor(i / N))) s.add(sol(j)); }); return N - s.size; };
      let order; // on ne garde qu'une grille résoluble case par case
      do { let hid = sample(all, blanks); order = []; let g; while (hid.length && (g = hid.find(i => cand(i, hid) === 1)) !== undefined) { order.push(g); hid = hid.filter(x => x !== g); } } while (order.length < blanks);
      const wrap = el('<div class="side"></div>'), grid = el(`<div class="board grid" style="--z:${N === 3 ? 19 : 14.5};grid-template-columns:repeat(${N},auto)">${all.map(i => `<div class="cell${order.includes(i) ? ' hole wait' : ''}">${order.includes(i) ? '' : tok[sol(i)]}</div>`).join('')}</div>`);
      wrap.append(grid); R.stage.append(wrap);
      let step = 0; const box = el('<div class="choices col"></div>'); wrap.append(box);
      const focus = () => { const c = grid.children[order[step]]; c.classList.remove('wait'); c.textContent = '?'; };
      const nodes = tok.map((t, k) => {
        const b = el(`<button class="tile">${t}</button>`); box.append(b);
        b.addEventListener('click', () => {
          if (R.lock || b.classList.contains('off')) return;
          if (k !== sol(order[step])) return R.bad(b);
          const c = grid.children[order[step]]; c.innerHTML = t; c.classList.add('full'); nodes.forEach(x => x.classList.remove('off', 'glow')); pointAt(null);
          if (++step < blanks) { Snd.play('star', step % 4); burst(c, 8, 14); focus(); } else R.ok(c);
        }); return b;
      });
      focus();
      return { say: ['q_sudoku'], good: () => nodes[sol(order[step])] };
    }
  },

  // ===== MATHS =====
  compte: {
    // seul : tout compter ; tri : compter une seule sorte ; groupe : trouver le groupe de N ; dix : rangées de dix
    w: 'maths', art: ['1f9ee', '1f34e'], make(R, L) {
      const [m, lo, hi, x] = byL(L, [['seul', 1, 3], ['seul', 1, 5], ['groupe', 2, 5, 2], ['seul', 3, 7], ['tri', 2, 5, 2], ['groupe', 2, 6, 3], ['seul', 5, 10], ['tri', 3, 7, 2], ['groupe', 4, 9, 3], ['seul', 8, 13], ['tri', 3, 7, 3], ['dix', 11, 16], ['groupe', 6, 12, 3], ['seul', 11, 16], ['dix', 15, 20], ['tri', 5, 9, 3], ['groupe', 7, 12, 4], ['dix', 21, 30], ['tri', 7, 11, 3], ['dix', 25, 40]]);
      R.k = m; const ids = Object.keys(COUNT), id = fresh(R, ids), v = fresh(R, range(lo, hi), n => 'n' + n), e = COUNT[id][0];
      if (m === 'groupe') {
        const o = [v]; while (o.length < x) { const q = lo + rnd(hi - lo + 1); if (!o.includes(q)) o.push(q); } const s = shuffle(o), g = s.indexOf(v), w = x > 3 ? 30 : x === 3 ? 42 : 56;
        const t = choices(R, s.map(n => `<div class="area" style="width:calc(var(--u)*${w});height:calc(var(--u)*46)">${scatter(n, w, 46, 16).map(p => placed(p, img(e)).outerHTML).join('')}</div>`), g, { cls: 'groups' + (x > 3 ? ' four' : ''), after: ['n' + v] });
        return { say: ['q_g_' + v], good: () => t[g] };
      }
      const bd = el(`<div class="board ${m === 'dix' ? '' : 'area'}"></div>`); let c = 0;
      if (m === 'dix') bd.append(el(ten(v)));
      else {
        const list = shuffle([...Array(v).fill(id), ...(m === 'tri' ? [].concat(...sample(ids.filter(q => q !== id), x - 1).map(q => Array(Math.min(x === 3 ? 4 : 5, 2 + rnd(v))).fill(q))) : [])]);
        scatter(list.length, 116, 40, list.length <= 4 ? 25 : 18).forEach((p, i) => {
          const q = placed(p, img(COUNT[list[i]][0]), 'count'); q.style.animationDelay = i * .05 + 's'; bd.append(q);
          q.addEventListener('click', () => { if (R.lock || q.dataset.n) return; if (list[i] !== id) { q.classList.remove('shake'); void q.offsetWidth; q.classList.add('shake'); return; } q.dataset.n = ++c; q.append(el(`<b class="badge">${c}</b>`)); jump(q.firstChild); Snd.play('tap'); Snd.say('n' + c); });
        });
      }
      R.stage.append(bd);
      const o = numChoices(v, L < 2 ? 3 : 4, 1, Math.max(hi, 4)), t = choices(R, o.map(q => `<b>${q}</b>${L <= 4 ? pips(q) : ''}`), o.indexOf(v), { cls: 'num', after: ['n' + v], onBad: i => ['n' + o[i]] });
      return { say: [m === 'dix' ? 'x_fait' : 'q_c_' + id], good: () => t[o.indexOf(v)], count: () => m === 'dix' ? [...bd.querySelectorAll('.on')].slice(9) : [...bd.querySelectorAll('.count')].filter(x => x.innerHTML.includes(e + '.webp')), from: m === 'dix' ? 10 : 1, clic: m !== 'dix' };
    }
  },
  compare: {
    // k : nombre de réponses ; hi : plus grand nombre ; gap : écart minimum
    w: 'maths', art: ['1f353', '1f353', '1f353'], make(R, L) {
      const [m, k, hi, gap] = byL(L, [['plus', 2, 6, 3], ['plus', 2, 8, 2], ['moins', 2, 8, 2], ['choix', 3, 8, 1], ['autant', 3, 5, 1], ['chiffre', 2, 9, 2], ['ordre', 3, 5, 1], ['choix', 3, 11, 1], ['autant', 3, 8, 1], ['chiffre', 3, 12, 1], ['ordre', 4, 10, 1], ['chiffre', 3, 20, 1], ['ordre2', 3, 10, 1], ['autant', 3, 11, 1], ['chiffre', 4, 30, 1], ['ordre', 4, 20, 1], ['ordre2', 4, 20, 1], ['chiffre', 4, 49, 1], ['ordre', 5, 30, 1], [pick(['ordre', 'ordre2']), 5, 49, 1]]);
      R.k = m === 'choix' ? 'plus' : m; const e = COUNT[fresh(R, Object.keys(COUNT))][0], w = k === 2 ? 56 : 42, dig = !['plus', 'moins', 'choix', 'autant'].includes(m);
      let v, tries = 0; do { const c = dig && hi > 12 && rnd(2) ? 1 + rnd(hi - 9) : 1, top = c > 1 ? c + 9 : hi; v = range(1, k).map(() => c + rnd(top - c + 1)); } while (tries++ < 900 && v.some((a, i) => v.some((b, j) => i !== j && Math.abs(a - b) < gap)));
      const area = (n, W, H) => `<div class="area" style="width:calc(var(--u)*${W});height:calc(var(--u)*${H})">${scatter(n, W, H, 15).map(p => placed(p, img(e)).outerHTML).join('')}</div>`;
      if (m.startsWith('ordre')) {
        const s = v.map((x, i) => i).sort((a, b) => m === 'ordre' ? v[a] - v[b] : v[b] - v[a]), good = inOrder(R, v.map(n => `<b class="dig">${n}</b>`), s, { cls: 'num ord', onStep: i => Snd.say('n' + v[i]), after: ['n' + v[s[k - 1]]] });
        return { say: [m === 'ordre' ? 'q_ordre' : 'q_ordre2'], good };
      }
      if (m === 'autant') {
        const g = rnd(k), e2 = COUNT[pick(Object.keys(COUNT).filter(x => COUNT[x][0] !== e))][0]; R.stage.append(el(`<div class="board">${area(v[g], 60, 24)}</div>`));
        const t = choices(R, v.map(n => area(n, 40, 30).split(e + '.webp').join(e2 + '.webp')), g, { cls: 'groups low', after: ['n' + v[g]] }); return { say: ['q_autant'], good: () => t[g] };
      }
      const less = m === 'moins' || (m !== 'plus' && rnd(2)), g = v.indexOf(less ? Math.min(...v) : Math.max(...v));
      const t = choices(R, v.map(n => dig ? `<b class="dig">${n}</b>` : area(n, w, 46)), g, { cls: 'groups' + (k > 3 ? ' four' : ''), after: ['n' + v[g]] });
      return { say: [dig ? (less ? 'q_petit' : 'q_grand') : less ? 'q_moins' : 'q_plus'], good: () => t[g] };
    }
  },
  calcul: {
    // manque : 3 + ? = 5 ; nu : sans images ; double : 4 + 4
    w: 'maths', art: ['1f34e', '1f522'], make(R, L) {
      const [m, lo, hi, nu] = byL(L, [['p', 2, 4], ['p', 3, 5], ['s', 2, 4], ['p', 4, 7], ['s', 3, 6], ['manque', 2, 5], ['p', 6, 10], ['s', 5, 10], ['double', 2, 12], ['manque', 4, 8], ['p', 4, 10, 1], ['s', 4, 10, 1], ['dix', 11, 20, 1], ['manque', 6, 10, 1], ['double', 10, 20, 1], ['p', 11, 15, 1], ['s', 11, 15, 1], ['p', 13, 20, 1], ['s', 13, 20, 1], [pick(['p', 's', 'manque']), 11, 20, 1]]);
      R.k = nu && 'ps'.includes(m) ? 'nu' : m; const sub = m === 's', all = [];
      for (let t = lo; t <= hi; t++) for (let b = 1; b < t; b++) {
        if (m === 'double' && t !== 2 * b) continue; if (m === 'dix' && b !== 10 && t - b !== 10) continue; if (hi > 10 && m !== 'dix' && m !== 'double' && b > 10) continue;
        all.push(sub ? [t, b, t - b] : [t - b, b, t]);
      }
      const [a, b, c] = fresh(R, all, x => (sub ? 's' : 'p') + x[0] + '_' + x[1]), miss = m === 'manque', r = miss ? b : c, e = COUNT[pick(Object.keys(COUNT))][0], solo = n => `<div class="grp solo"><b>${n}</b></div>`;
      const grp = (n, x = 0) => nu ? solo(n) : `<div class="grp"><div class="gi" style="--z:${n > 6 ? 8 : n > 4 ? 10.5 : n > 2 ? 12.5 : 18}">${range(1, n).map(i => `<span class="${i > n - x ? 'gone' : ''}">${img(e)}</span>`).join('')}</div><b>${n}</b></div>`;
      const hole = '<div class="cell hole">?</div>';
      R.stage.append(el(`<div class="board calc ${nu ? 'nu' : ''}">${grp(a, sub ? b : 0)}<i class="op">${sub ? '−' : '+'}</i>${miss ? hole : sub ? solo(b) : grp(b)}<i class="op">=</i>${miss ? grp(c) : hole}</div>`));
      const o = numChoices(r, L < 2 ? 3 : 4, sub ? 0 : 1, Math.max(hi, 4)), g = o.indexOf(r);
      const t = choices(R, o.map(v => `<b>${v}</b>${L <= 3 ? pips(v) : ''}`), g, { cls: 'num', after: ['n' + r], onBad: i => ['n' + o[i]], onGood: () => { const h = R.stage.querySelector('.hole'); h.textContent = r; h.classList.add('full'); } });
      const id = `q_${sub ? 's' : 'p'}_${a}_${b}`, say = miss ? ['q_ajoute'] : DATA.VOICE[id] ? [id] : ['n' + a, sub ? 'x_moins' : 'x_plus', 'n' + b, sub ? 'x_reste' : 'x_fait'];
      return { say, text: miss || DATA.VOICE[id] ? null : voiceText(sub ? 'x_reste' : 'x_fait'), good: () => t[g],
        count: nu ? null : () => miss ? [...R.stage.querySelectorAll('.grp')].pop().querySelectorAll('.gi span') : R.stage.querySelectorAll('.gi span:not(.gone)') };
    }
  },
  train: {
    // n wagons, nombre maximum, pas, sens (-1 à l'envers), nombre de trous
    w: 'maths', art: ['1f682'], make(R, L) {
      const [n, max, step, dir = 1, holes = 1, min = 1] = byL(L, [[4, 5, 1], [5, 7, 1], [5, 10, 1], [5, 6, 1, -1], [5, 15, 1, 1, 1, 6], [5, 10, 1, 1, 2], [5, 20, 1, 1, 1, 10], [5, 10, 1, -1], [5, 10, 2], [5, 20, 1, 1, 2, 8], [5, 30, 1, 1, 1, 16], [5, 20, 2, 1, 1, 6], [5, 100, 10], [5, 20, 1, -1, 1, 8], [5, 45, 5], [5, 30, 2, 1, 2, 10], [5, 49, 1, 1, 1, 26], [5, 20, 2, -1], [5, 45, 5, -1], [5, pick([49, 45]), pick([1, 2]), pick([1, -1]), 2, 20]]);
      R.k = holes > 1 ? 'trous' : dir < 0 ? 'moins' : 'pas' + step; const starts = step >= 5 ? range(1, max / step - n + 1).map(i => i * step) : range(min, max - (n - 1) * step).filter(x => step === 1 || L > 14 || x % 2 === 0);
      const cand = []; starts.forEach(s => range(L < 3 ? 1 : 0, n - 1).forEach(h => cand.push([s, h]))); const [s, h0] = fresh(R, cand, x => step + '/' + dir + '/' + x);
      let seq = range(0, n - 1).map(i => s + i * step); if (dir < 0) seq.reverse(); const hs = holes === 1 ? [h0] : [h0, pick(range(0, n - 1).filter(x => x !== h0))].sort((a, b) => a - b);
      const tr = el(`<div class="train">${img('1f682', 'loco')}${seq.map((x, i) => `<div class="wag" style="--c:${CONF[i % CONF.length]}"><span class="${hs.includes(i) ? 'hole' + (i === hs[0] ? '' : ' wait') : ''}">${i === hs[0] ? '?' : hs.includes(i) ? '' : x}</span><i></i><i></i></div>`).join('')}</div>`); R.stage.append(tr);
      const vals = hs.map(i => seq[i]), near = [...new Set(vals.concat([].concat(...vals.map(v => [v - step, v + step, v - 1, v + 1, ...range(2, 5).map(q => v + q * step), v - 2 * step]))))].filter(v => v > 0 && v <= 100 && DATA.VOICE['n' + v] && !vals.includes(v) && !seq.includes(v)), o = vals.concat(sample(near, (L < 2 ? 3 : 4) - vals.length)).sort((a, b) => a - b);
      let k = 0; const box = el('<div class="choices num"></div>'); R.stage.append(box);
      const nodes = o.map((v, i) => {
        const b = el(`<button class="tile" style="animation-delay:${i * .06}s"><b>${v}</b></button>`); box.append(b);
        b.addEventListener('click', () => {
          if (R.lock || b.classList.contains('off')) return; Snd.wake(); if (v !== vals[k]) return R.bad(b, ['n' + v]);
          const q = tr.querySelectorAll('.wag span')[hs[k]]; q.textContent = v; q.className = 'full'; pointAt(null); nodes.forEach(x => x.classList.remove('off', 'glow')); b.classList.add('good');
          if (++k === hs.length) { tr.classList.add('go'); R.ok(b, ['n' + v]); } else { Snd.play('star', 1); Snd.say('n' + v); const w = tr.querySelectorAll('.wag span')[hs[k]]; w.classList.remove('wait'); w.textContent = '?'; }
        }); return b;
      });
      return { say: [holes > 1 ? 'q_trains' : 'q_train'], good: () => nodes[o.indexOf(vals[k])] };
    }
  },

  fois: {
    // Multiplication pas à pas : paquets égaux → addition répétée → lignes → signe × → tables → partage → nombre manquant
    w: 'maths', art: ['1f36a', '1f36a', '1f36a', '1f36a'], row: true, make(R, L) {
      const P = (A, B, max = 99) => { const o = []; A.forEach(a => B.forEach(b => a * b <= max && o.push([a, b]))); return o; };
      const [m, set, nu] = byL(L, [['paq', P([2], [1, 2, 3, 4])], ['paq', P([2, 3], [1, 2, 3])], ['trouve', P([2, 3], [2, 3, 4])], ['paq', P([2, 3, 4], [2, 3], 12)], ['add', P([2, 3], [2, 3, 4], 10)], ['lig', P([2, 3], [2, 3, 4, 5], 12)], ['fois', P([2, 3, 4], [2], 8).concat(P([2], [3, 4]))], ['part', P([2], [2, 3, 4])], ['fois', P([2, 3, 4, 5], [2, 3], 12)], ['lig', P([2, 3, 4], [3, 4, 5], 20)], ['dix', P([1, 2, 3, 4, 5], [10])], ['part', P([2, 3], [2, 3, 4], 12)], ['fois', P([1, 2, 3, 4, 5], [5])], ['fois', P([2, 3, 4], [3, 4], 16)], ['man', P([2, 3, 4, 5], [2, 5])], ['nu', P([2, 3, 4, 5, 6, 7, 8, 9], [2]).concat(P([2, 3, 4, 5], [10])), 1], ['part', P([2, 3, 4], [3, 4, 5], 20)], ['nu', P([2, 3, 4, 5, 6], [3, 5], 30), 1], ['man', P([2, 3, 4, 5], [3, 4, 5], 25)], ['nu', P([2, 3, 4, 5, 6, 7, 8, 9, 10], [2, 3, 4, 5], 50), 1]]);
      R.k = m; const [a, b] = R.demo && m === 'fois' && set.some(x => x + '' === '3,2') ? [3, 2] : fresh(R, set, x => m + x), n = a * b, ob = ['pommes', 'fraises', 'gateaux', 'fleurs', 'etoiles', 'poussins'], e = COUNT[pick(ob)][0];
      const plate = (k, w) => `<span class="plate" style="--w:${w}">${range(1, k).map(() => img(e)).join('')}</span>`, plates = (x, y, w = x > 4 ? 22 : 26) => `<div class="plates">${range(1, x).map(() => plate(y, w)).join('')}</div>`;
      const eq = `<div class="calc nu eq"><b>${a}</b><i class="op">×</i>${m === 'man' ? '<div class="cell hole">?</div>' : `<b>${b}</b>`}<i class="op">=</i>${m === 'man' ? `<b>${n}</b>` : '<div class="cell hole">?</div>'}</div>`;
      if (m === 'trouve') {
        const o = shuffle([[a, b], ...sample(P([2, 3, 4], [1, 2, 3, 4, 5]).filter(x => x + '' !== [a, b] + '' && x[0] * x[1] !== n && (x[0] === a || x[1] === b)), 2)]), g = o.findIndex(x => x[0] === a && x[1] === b);
        const t = choices(R, o.map(x => plates(x[0], x[1], 17)), g, { cls: 'groups packs', after: ['n' + n] }); return { say: [`q_t_${a}_${b}`], good: () => t[g] };
      }
      const bd = el(`<div class="board col2 ${m}"></div>`); R.stage.append(bd); let res = n, ex = [], say = ['q_tout'], text = null;
      if (m === 'part') { // a amis se partagent n objets
        const amis = sample(['1f430', '1f43b', '1f438', '1f431', '1f43c'], a); res = b; say = ['q_part'];
        bd.append(el(`<div class="lot">${range(1, n).map(() => img(e)).join('')}</div>`), el(`<div class="plates">${amis.map(x => `<span class="ami">${img(x)}<span class="plate" style="--w:${a > 3 ? 21 : 26}"></span></span>`).join('')}</div>`));
      } else if (m === 'lig') bd.append(el(`<div class="lignes" style="grid-template-columns:repeat(${b},auto)">${range(1, n).map(() => img(e)).join('')}</div>`), el(eq));
      else if (m === 'dix') bd.append(el(ten(n)), el(eq));
      else if (m === 'add') bd.append(el(plates(a, b)), el(`<div class="calc nu eq">${range(1, a).map(() => `<b>${b}</b>`).join('<i class="op">+</i>')}<i class="op">=</i><div class="cell hole">?</div></div>`));
      else if (m === 'paq') bd.append(el(plates(a, b)));
      else { if (!nu && m !== 'man') bd.append(el(plates(a, b))); bd.append(el(eq)); }
      if (['fois', 'nu', 'dix', 'lig'].includes(m)) { say = ['n' + a, 'x_fois', 'n' + b, 'x_fait']; text = voiceText('x_fait'); }
      if (m === 'man') { res = b; say = ['q_man']; }
      const near = m === 'dix' ? shuffle([10, 20, 30, 40, 50].filter(x => x !== n)) : [...new Set([a + b, res + 1, res - 1, n - b, n + b, res + 2, res + a, res - 2])].filter(x => x > 0 && x !== res && DATA.VOICE['n' + x]), o = [res, ...near.filter(x => m !== 'part' && m !== 'man' || x < 9).slice(0, L < 3 ? 2 : 3)].sort((x, y) => x - y), g = o.indexOf(res);
      // Partage : on donne un objet à chacun, à tour de rôle
      const share = async () => { const lot = [...bd.querySelectorAll('.lot img')], pl = bd.querySelectorAll('.ami .plate'); for (let i = 0; i < lot.length; i++) { if (R.dead) return; const F = centre(lot[i]), c = el(img(e)); pl[i % a].append(c); const T = centre(c); lot[i].style.opacity = 0; c.animate([{ transform: `translate(${F[0] - T[0]}px,${F[1] - T[1]}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); Snd.play('star', i % a); await wait(230); } };
      if (m === 'part') { const lot = bd.querySelector('.lot'); let used = false; lot.addEventListener('click', () => { if (!used && !R.lock) { used = true; share(); } }); ex = share; }
      const t = choices(R, o.map(v => `<b>${v}</b>`), g, { cls: 'num', after: ['n' + res], onBad: i => ['n' + o[i]], onGood: () => { const h = bd.querySelector('.hole'); if (h) { h.textContent = res; h.classList.add('full'); } bd.querySelectorAll('.plate').forEach((x, i) => setTimeout(() => jump(x), i * 130)); } });
      return { say, text, good: () => t[g], show: m === 'part' ? ex : null, count: ['paq', 'add', 'fois', 'lig'].includes(m) ? () => bd.querySelectorAll('.plate img,.lignes img') : null };
    }
  },

  trouvex: {
    // Équations pas à pas : balance et boîte mystère → égalités → images → lettre x → deux étapes
    w: 'maths', art: ['1f381', '1f34e', '1f381', '1f34e'], row: true, make(R, L) {
      const pairs = (X, A, ok) => { const o = []; X.forEach(x => A.forEach(a => ok(x, a) && o.push([x, a]))); return o; }, r = (a, b) => range(a, b);
      const sum = (lo, hi, a = 5) => pairs(r(1, 9), r(1, a), (x, a) => x + a >= lo && x + a <= hi);
      // [mode, notion, questions [x, a], x écrit en lettre, sans images]
      const [m, k, set, X, nu] = byL(L, [['bal', 'bal', sum(2, 4, 2)], ['bal', 'bal', sum(4, 6, 3)], ['bal', 'bal', sum(5, 8, 4)], ['plus', 'plus', sum(3, 6, 4)], ['moins', 'moins', pairs(r(2, 6), r(1, 3), (x, a) => x > a)], ['img', 'img', r(1, 5).map(x => [x, x])], ['moins2', 'moins2', pairs(r(1, 4), r(1, 4), (x, a) => x + a <= 7)], ['par', 'par', r(1, 5).map(x => [x, 0])], ['deux', 'deux', pairs(r(1, 4), r(1, 4), (x, a) => x !== a)],
        ['bal', 'lettre', sum(3, 8, 4), 1], ['plus', 'plus', sum(4, 10, 6), 1], ['moins', 'moins', pairs(r(3, 9), r(1, 4), (x, a) => x > a), 1], ['moins2', 'moins2', pairs(r(1, 6), r(1, 6), (x, a) => x + a <= 10), 1], ['par', 'par', r(1, 5).map(x => [x, 0]), 1], ['mul', 'mul', r(1, 6).map(x => [x, 2]).concat([[2, 3], [3, 3], [2, 4]]), 1], ['deux', 'deux', pairs(r(2, 6), r(1, 6), (x, a) => x !== a), 1], ['mul', 'mul', pairs(r(2, 5), [3, 4, 5], (x, a) => x * a <= 25), 1, 1], ['plus', 'plus', pairs(r(2, 9), r(6, 12), (x, a) => x + a <= 20), 1, 1], ['pas2', 'pas2', pairs(r(1, 4), r(1, 3), (x, a) => 2 * x + a <= 10), 1], ['pas2n', 'pas2', pairs(r(2, 8), r(1, 5), (x, a) => 2 * x + a <= 20), 1, 1]]);
      R.k = k; const [x, a] = fresh(R, set, v => m + v), e = COUNT[pick(['pommes', 'fraises', 'gateaux', 'fleurs', 'etoiles', 'poussins'])][0], n = { bal: x + a, plus: x + a, moins: x - a, img: 2 * x, moins2: a, par: 2 * x, deux: x + a, mul: x * a, pas2: 2 * x + a, pas2n: 2 * x + a }[m];
      const box = `<span class="box${X ? ' let' : ''}">${X ? '<b>x</b>' : img('1f381') + '<b>?</b>'}</span>`, many = (n, c = '') => range(1, n).map(() => `<span class="u ${c}">${img(e)}</span>`).join(''), N = v => `<b>${v}</b>`, op = o => `<i class="op">${o}</i>`, line = (...p) => `<div class="calc nu eq">${p.join('')}</div>`;
      const bd = el('<div class="board col2 tx"></div>'); let say = X ? ['q_x'] : ['q_box'], show = null, tilt = false; R.stage.append(bd);
      const $ = s => [...bd.querySelectorAll(s)], read = (...p) => X ? [...p, 'q_x'] : say, off = u => { u.classList.add('off'); };
      if (['bal', 'par', 'pas2'].includes(m)) {
        tilt = true; const two = m !== 'bal';
        bd.append(el(`<div class="balance"><div class="beam"><div class="pan">${box}${two ? box : ''}${a ? `<span class="tas">${many(a)}</span>` : ''}</div><div class="pan"><span class="tas big">${many(n)}</span></div></div><i class="pied"></i></div>`));
        show = async on => { // enlever autant des deux côtés, puis partager s'il y a deux boîtes
          const l = $('.pan:first-child .u'), g = $('.pan:last-child .u');
          for (let i = 0; i < a; i++) { if (!on()) return; off(l[i]); off(g[n - 1 - i]); Snd.play('star', i % 5); await wait(900); }
          if (two) { for (let i = 0; i < x * 2; i++) g[i].classList.add(i < x ? 'p1' : 'p2'); await wait(1100); }
        };
        if (X) say = two ? a ? ['n2', 'x_fois', 'x_x', 'x_plus', 'n' + a, 'x_egal', 'n' + n, 'q_x'] : ['x_x', 'x_plus', 'x_x', 'x_egal', 'n' + n, 'q_x'] : ['x_x', 'x_plus', 'n' + a, 'x_egal', 'n' + n, 'q_x'];
        if (X) bd.append(el(m === 'bal' ? line(box, op('+'), N(a), op('='), N(n)) : a ? line(N(2), op('×'), box, op('+'), N(a), op('='), N(n)) : line(box, op('+'), box, op('='), N(n))));
      } else if (m === 'plus') {
        if (!nu) bd.append(el(`<div class="rang">${many(a)}${many(x, 'q')}</div>`)); bd.append(el(line(box, op('+'), N(a), op('='), N(n)))); say = read('x_x', 'x_plus', 'n' + a, 'x_egal', 'n' + n); show = async on => { for (const u of $('.u:not(.q)')) { if (!on()) return; u.classList.add('gh'); await wait(350); } await wait(400); };
      } else if (m === 'moins') { // x − a = n : on remet ce qui a été enlevé
        bd.append(el(`<div class="rang">${many(n)}${many(a, 'gh')}</div>`), el(line(box, op('−'), N(a), op('='), N(n)))); say = read('x_x', 'x_moins', 'n' + a, 'x_egal', 'n' + n);
        show = async on => { for (const u of $('.gh')) { if (!on()) return; u.classList.remove('gh'); jump(u); Snd.play('star', 2); await wait(600); } };
      } else if (m === 'moins2') { // (x + a) − x = a
        bd.append(el(`<div class="rang">${many(a)}${many(x, 'gh')}</div>`), el(line(N(x + a), op('−'), box, op('='), N(a)))); say = read('n' + (x + a), 'x_moins', 'x_x', 'x_egal', 'n' + a);
      } else if (m === 'mul') {
        if (!nu) bd.append(el(`<div class="rang">${range(1, a).map(() => `<span class="lotx">${many(x)}</span>`).join('')}</div>`)); bd.append(el(line(N(a), op('×'), box, op('='), N(n)))); say = read('n' + a, 'x_fois', 'x_x', 'x_egal', 'n' + n);
      } else if (m === 'pas2n') { bd.append(el(line(N(2), op('×'), box, op('+'), N(a), op('='), N(n)))); say = read('n2', 'x_fois', 'x_x', 'x_plus', 'n' + a, 'x_egal', 'n' + n); }
      else { // images qui valent un nombre
        const [A, B] = sample(['1f34e', '1f34c', '1f353', '1f955', '1f436', '1f431', '1f43b', '1f438'], 2), I = f => `<span class="im">${img(f)}</span>`, H = '<div class="cell hole">?</div>';
        if (m === 'img') bd.append(el(line(I(A), op('+'), I(A), op('='), N(n))), el(line(I(A), op('='), H)));
        else bd.append(el(line(I(A), op('+'), I(A), op('='), N(2 * a))), el(line(I(A), op('+'), X ? box : I(B), op('='), N(n))), ...(X ? [] : [el(line(I(B), op('='), H))]));
        say = m === 'deux' && X ? ['q_x'] : ['q_img'];
        show = async on => { if (m === 'img') return; for (const p of $('.eq')[0].querySelectorAll('.im')) { if (!on()) return; p.classList.add('val'); p.innerHTML = N(a); jump(p); await wait(500); } const p = $('.eq')[1].querySelector('.im'); p.classList.add('val'); p.innerHTML = N(a); jump(p); await wait(900); };
      }
      const o = [x, ...shuffle([x + 1, x - 1, x + 2, x - 2, x + 3].filter(v => v > 0 && v !== x)).slice(0, L < 3 ? 2 : 3)].sort((p, q) => p - q), g = o.indexOf(x), beam = bd.querySelector('.beam');
      const t = choices(R, o.map(v => `<b>${v}</b>`), g, { cls: 'num', after: X ? ['x_x', 'x_egal', 'n' + x] : ['n' + x],
        onBad: i => { if (tilt) { beam.className = 'beam ' + (o[i] > x ? 'gauche' : 'droite'); setTimeout(() => { beam.className = 'beam'; }, 1100); } return ['n' + o[i]]; }, // trop lourd ou trop léger : la balance penche
        onGood: () => { $('.box').forEach(b => { b.classList.add('ouvert'); b.innerHTML = N(x); jump(b); }); const h = bd.querySelector('.hole'); if (h) { h.textContent = x; h.classList.add('full'); } } });
      // Exemple : compter à voix haute ce qui reste
      const cnt = { bal: () => $('.pan:last-child .u:not(.off)'), pas2: () => $('.pan:last-child .p1'), par: () => $('.pan:last-child .p1'), plus: () => nu ? [] : $('.u.q'), moins: () => $('.u'), moins2: () => $('.gh'), mul: () => nu ? [] : bd.querySelector('.lotx').children }[m];
      return { say, text: X ? voiceText('q_x') : null, good: () => t[g], show, count: cnt || null };
    }
  },

  // ===== COULEURS =====
  ballons: {
    // une couleur ; sauf : toutes les autres ; deux couleurs à la fois ; clair/foncé
    w: 'couleurs', art: ['1f388'], rounds: () => 4, make(R, L) {
      const [m, nc, n, move] = byL(L, [['une', 3, 5], ['une', 4, 7], ['une', 6, 8], ['sauf', 2, 6], ['une', 8, 10], ['deux', 4, 8], ['ton', 2, 7], ['sauf', 3, 8], ['une', 8, 11, 1], ['deux', 6, 10], ['ton', 4, 9], ['sauf', 5, 9], ['deux', 6, 10, 1], ['une', 8, 14, 1], ['ton', 4, 12], ['sauf', 6, 11, 1], ['deux', 8, 13], ['ton', 4, 12, 1], ['sauf', 8, 13, 1], [pick(['sauf', 'deux', 'ton']), 8, 14, 1]]);
      R.k = m; const base = ['rouge', 'bleu', 'jaune', 'vert', 'orange', 'violet', 'rose', 'marron'], ton = ['bleuclair', 'bleufonce', 'vertclair', 'vertfonce'];
      const c = fresh(R, m === 'ton' ? ton : base.slice(0, Math.max(nc, L < 3 ? 3 : 6))), others = m === 'ton' ? (nc === 2 ? ton.filter(x => x.slice(0, 4) === c.slice(0, 4)) : ton).filter(x => x !== c) : sample(base.filter(x => x !== c), nc - 1), d = m === 'deux' ? others[0] : null;
      const sauf = m === 'sauf', ok = x => sauf ? x !== c : x === c || x === d, k = sauf ? n - 2 - rnd(2) : Math.min((d ? 4 : 2) + rnd(Math.ceil(n / 3)), n - 2);
      const list = shuffle(sauf ? [...Array(n - k).fill(c), ...range(1, k).map(i => others[i % others.length])] : [...range(1, k).map(i => d && i % 2 ? d : c), ...range(1, n - k).map(i => { const o = others.filter(x => x !== d); return o[i % o.length]; })]);
      let left = list.filter(ok).length; const total = left, box = el(`<div class="area sky${move ? ' move' : ''}"></div>`); R.stage.append(box);
      const nodes = scatter(n, 140, 70, 24).map((p, i) => {
        const [, a, b] = COLORS[list[i]], x = placed(p, `<div class="bal" style="--a:${a};--b:${b};animation-delay:-${(i * .7) % 3}s"><i></i></div>`, 'bwrap'); box.append(x);
        x.addEventListener('pointerdown', () => {
          if (R.lock || x.classList.contains('gone')) return; Snd.wake();
          if (!ok(list[i])) return R.bad(x, ['c_' + list[i]], true);
          x.classList.add('gone'); Snd.play('pop'); burst(x, 10, 14); pointAt(null); left--;
          if (left) Snd.say('n' + (total - left)); else R.ok(x, sauf || d ? null : ['c_' + c]);
        }); return x;
      });
      return { say: sauf ? ['q_x_' + c] : d ? ['q_b_' + c, 'q_e_' + d] : ['q_b_' + c], text: d ? voiceText('q_b_' + c) + ' ' + voiceText('q_e_' + d) : null, good: () => nodes.find((x, i) => ok(list[i]) && !x.classList.contains('gone')) };
    }
  },
  melange: {
    // donne : A + B = ? ; manque : A + ? = C ; recette : quel duo ? ; verse : choisir deux pots ; clair : du clair au foncé ; trois : A + B + C = ?
    // a, z : tranche de MIXES utilisée ; n : nombre de réponses
    w: 'couleurs', art: ['1f3a8'], rounds: L => L < 3 ? 3 : 5, make(R, L) {
      const [m, a0, z0, n] = byL(L, [['donne', 0, 3, 2], ['donne', 3, 6, 3], ['clair', 0, 0, 3], ['manque', 0, 6, 2], ['verse', 0, 6, 3], ['recette', 0, 6, 3], ['donne', 3, 9, 4], ['clair', 0, 0, 4], ['manque', 3, 9, 3], ['verse', 0, 9, 4], ['donne', 6, 12, 4], ['recette', 3, 12, 3], ['trois', 0, 0, 3], ['manque', 6, 15, 4], ['clair', 0, 0, 5], ['verse', 3, 12, 5], ['donne', 9, 15, 4], ['trois', 0, 0, 4], ['recette', 6, 15, 3], ['verse', 6, 15, 6]]);
      R.k = m; const keys = Object.keys(COLORS), has = (x, y) => MIXES.find(q => (q[0] === x && q[1] === y) || (q[0] === y && q[1] === x));
      if (m === 'clair') {
        const c = fresh(R, ['rouge', 'bleu', 'vert', 'violet', 'orange', 'rose', 'marron', 'turquoise'], x => 'clair' + x), s = shades(c, n), p = shuffle(range(0, n - 1));
        return { say: ['q_clair'], good: inOrder(R, p.map(i => Art.splash(s[i])), range(0, n - 1).map(i => p.indexOf(i)), { cls: 'big n' + n }) };
      }
      // Bassine animée : B.pours verse les pots, B.mix les mélange (une seule fois), B.essai montre une autre combinaison puis revient
      const bassin = () => {
        const v = Vat(), alive = () => v.node.isConnected && !R.dead; let mixing = null, essai = 0;
        const B = {
          v, ready: Promise.resolve(),
          pours(list) { B.ready = (async () => { await wait(450); for (const [q, jar] of list()) { if (!alive()) return; await v.pour(q, jar); } })(); return B.ready; },
          mix(c) { essai++; if (!mixing) mixing = (async () => { await B.ready; if (alive()) await v.stir(c); await wait(500); })(); return mixing; },
          async essai(p, q, back) { const n = ++essai, r = has(p, q); v.set([p, q]); await wait(350); const A = COLORS[p], Z = COLORS[q]; if (n === essai && alive()) await v.stir(r ? r[2] : ['', mixHex(A[1], Z[1], .5), mixHex(A[2], Z[2], .5)], 1200); await wait(1100); if (n === essai && alive()) v.set([back], true); }
        }; return B;
      };
      if (m === 'trois' || m === 'donne') {
        const q = fresh(R, m === 'trois' ? TRIPLES : MIXES.slice(a0, z0), q => m + q), c = q[q.length - 1], src = q.slice(0, -1), B = bassin();
        const bd = el(`<div class="board mixb${m === 'trois' ? ' trio' : ''}">${src.map(x => Art.jar(x)).join('<i class="op">+</i>')}<i class="op">=</i><div class="bw"><b>?</b></div></div>`); bd.querySelector('.bw').prepend(B.v.node); R.stage.append(bd);
        const all = m === 'trois' ? keys.filter(x => !src.includes(x)) : MIXES.slice(0, Math.max(6, z0)).map(x => x[2]).filter(x => !src.includes(x));
        const o = shuffle([c, ...farColors(c, all, n - 1)]), g = o.indexOf(c), mixIt = () => { bd.classList.add('done'); return B.mix(c); };
        const key = Object.keys(LAB.pots).filter(k => src.includes(LAB.pots[k])).join(''), told = m === 'donne' ? 'r_m_' + c : key.length === 3 && LAB.mix[key] === c ? 'r_l_' + key : 'c_' + c;
        // Erreur : la peinture se mélange sous ses yeux, il n'a plus qu'à retrouver la couleur
        const t = choices(R, o.map(x => Art.splash(x)), g, { after: [told], onGood: () => { R.hold = mixIt(); }, onBad: () => { mixIt(); return null; } });
        if (R.stage.isConnected) B.pours(() => src.map((x, i) => [x, bd.querySelectorAll('.jar')[i]]));
        return { say: [m === 'trois' ? 'q_tripl' : 'q_m_' + c], good: () => t[g], show: mixIt };
      }
      const M = MIXES.slice(a0, z0), mx = fresh(R, M, q => m + q[2]), [a, b, c] = mx, B = bassin();
      if (m === 'recette') { // retrouver les deux couleurs de départ
        const o = shuffle([mx, ...sample(MIXES.slice(0, Math.max(6, z0)).filter(x => x !== mx && !near(x[2], c)), n - 1)]), g = o.indexOf(mx);
        const bd = el('<div class="board mixb petit"><div class="bw"></div></div>'); bd.firstChild.append(B.v.node); B.v.set([c], true); R.stage.append(bd);
        const t = choices(R, o.map(x => `<div class="duo">${Art.jar(x[0])}<i>+</i>${Art.jar(x[1])}</div>`), g, { cls: 'duos', after: ['r_m_' + c],
          onGood: () => { B.v.clear(); B.pours(() => [[a, t[g].querySelectorAll('.jar')[0]], [b, t[g].querySelectorAll('.jar')[1]]]); R.hold = B.mix(c); }, onBad: i => { B.essai(o[i][0], o[i][1], c); return ['c_' + o[i][2]]; } });
        return { say: ['q_f_' + c], good: () => t[g] };
      }
      if (m === 'manque') {
        const f = rnd(2), x = f ? a : b, y = f ? b : a; // on donne x, on cherche y
        const bd = el(`<div class="board mixb">${Art.jar(x)}<i class="op">+</i><div class="cell hole big">?</div><i class="op">=</i><div class="bw"></div></div>`); bd.querySelector('.bw').append(B.v.node); B.v.set([c], true); R.stage.append(bd);
        const o = shuffle([y, ...farColors(y, ['rouge', 'bleu', 'jaune', 'vert', 'blanc', 'noir', 'violet', 'marron', 'orange'].filter(q => q !== x && q !== c && !(has(x, q) && near(has(x, q)[2], c))), n - 1)]), g = o.indexOf(y);
        const t = choices(R, o.map(q => Art.jar(q)), g, { after: ['r_m_' + c], onBad: i => { const q = has(x, o[i]); B.essai(x, o[i], c); return q ? ['c_' + q[2]] : null; },
          onGood: () => { const h = bd.querySelector('.hole'); h.innerHTML = Art.jar(y); h.classList.add('full'); B.v.clear(); B.pours(() => [[x, bd.querySelector('.jar')], [y, h.querySelector('.jar')]]); R.hold = B.mix(c); } });
        return { say: ['q_melm'], good: () => t[g] };
      }
      // verse : vrai atelier, l'enfant verse deux pots et voit le résultat
      const need = [a, b], pots = shuffle([...need, ...sample(['rouge', 'bleu', 'jaune', 'blanc', 'noir', 'vert', 'violet', 'orange', 'marron'].filter(q => !need.includes(q)), n - 2)]); let sel = [], busy = false;
      const bd = el(`<div class="board mixb"><span class="solo">${Art.splash(c)}</span><i class="op">=</i><div class="bw"></div></div>`), v = B.v, row = el(`<div class="choices jars n${n}"></div>`); bd.querySelector('.bw').append(v.node); R.stage.append(bd, row);
      const clear = () => { sel = []; nodes.forEach(x => x.classList.remove('good')); v.clear(); };
      const nodes = pots.map(q => {
        const t = el(`<button class="tile">${Art.jar(q)}</button>`); row.append(t);
        t.addEventListener('click', async () => {
          if (R.lock || busy) return; Snd.wake(); if (sel.includes(q)) return clear(); busy = true; sel.push(q); t.classList.add('good'); t.classList.remove('glow'); pointAt(null);
          await v.pour(q, t.firstChild); if (R.dead) return; if (sel.length < 2) { busy = false; return; }
          const r = has(...sel), A = COLORS[sel[0]], Z = COLORS[sel[1]]; await v.stir(r ? r[2] : ['', mixHex(A[1], Z[1], .5), mixHex(A[2], Z[2], .5)]); if (R.dead) return;
          if (r && r[2] === c) return R.ok(bd.querySelector('.bw'), ['r_m_' + c]);
          await Promise.all([R.bad(bd.querySelector('.bw'), r ? ['c_' + r[2]] : null, true), wait(1300)]); busy = false; if (!R.dead && !R.lock) clear();
        }); return t;
      });
      return { say: ['q_v_' + c], good: () => busy ? null : nodes[pots.indexOf(need.find(q => !sel.includes(q)))] };
    }
  },
  tri: {
    w: 'couleurs', art: ['1f9fa', '1f34e', '1f34c'], rounds: () => 3, make(R, L) {
      const [m, nb, per] = byL(L, [['c', 2, 2], ['c', 2, 3], ['c', 3, 2], ['f', 2, 3], ['c', 3, 3], ['f', 3, 2], ['c', 4, 2], ['t', 2, 3], ['f', 3, 3], ['c', 4, 2], ['f', 4, 2], ['c', 5, 2], ['t', 3, 2], ['k', 3, 2], ['c', 4, 3], ['k', 3, 3], ['c', 6, 2], ['f', 4, 3], ['t', 4, 2], [pick(['c', 'k']), pick([3, 4]), 3]]);
      R.k = 'cT'.includes(m) || m === 't' ? 'c' : 'f'; if (m === 'c') { const cols = range(1, nb).reduce(l => { l.push(fresh(R, Object.keys(SORT).filter(x => !l.includes(x) && !l.some(y => near(x, y))))); return l; }, []); return { say: ['q_tri'], good: sorter(R, cols.map(k => ({ k, h: Art.basket(k) })), shuffle([].concat(...cols.map(k => sample(SORT[k], per).map(e => ({ k, h: img(e) })))))) }; }
      if (m === 't') { const cols = nb === 2 ? pick([['bleuclair', 'bleufonce'], ['vertclair', 'vertfonce'], ['rose', 'rouge']]) : sample(['bleuclair', 'bleufonce', 'vertclair', 'vertfonce', 'rouge', 'rose'], nb); return { say: ['q_tri'], good: sorter(R, cols.map(k => ({ k, h: Art.basket(k) })), shuffle([].concat(...cols.map(k => range(1, per).map(() => ({ k, h: Art.splash(k) })))))) }; }
      let K = CATS; if (m === 'k') { do K = pick(KIN); while (Object.keys(K).filter(k => K[k].length > per).length < nb); } // familles
      const cols = sample(Object.keys(K).filter(k => K[k].length > per), nb), BC = shuffle(['rouge', 'bleu', 'jaune', 'vert', 'violet', 'orange']);
      const parts = cols.map((k, i) => { const l = sample(K[k], per + 1); return { k, h: Art.basket(BC[i]) + img(l[0], 'lab'), o: l.slice(1).map(e => ({ k, h: img(e) })) }; });
      return { say: ['q_famille'], good: sorter(R, parts, shuffle([].concat(...parts.map(p => p.o)))) };
    }
  },
  simon: {
    // pastilles, longueur, vitesse (ms), à l'envers
    w: 'couleurs', art: ['1f3b6', '1f3b9'], rounds: () => 4, make(R, L) {
      const [P, l0, ms, rev] = byL(L, [[4, 2, 520], [4, 3, 520], [4, 3, 400], [6, 3, 480], [4, 4, 480], [6, 4, 480], [4, 2, 520, 1], [6, 4, 350], [4, 5, 450], [6, 5, 450], [4, 3, 480, 1], [6, 5, 330], [4, 6, 430], [6, 6, 430], [6, 3, 450, 1], [6, 6, 320], [4, 4, 430, 1], [6, 7, 400], [6, 7, 300], [6, 4, 380, 1]]);
      R.k = rev ? 'rev' : 'sim'; const cols = ['rouge', 'bleu', 'jaune', 'vert', 'violet', 'orange'].slice(0, P), len = l0 + (R.i >= 2 && !rev && L > 1 ? 1 : 0);
      const seq = []; while (seq.length < len) { const x = rnd(P); if (x !== seq[seq.length - 1]) seq.push(x); } const want = rev ? seq.slice().reverse() : seq;
      const box = el(`<div class="simon p${P}">${cols.map(c => `<button class="pad" style="--a:${COLORS[c][1]};--b:${COLORS[c][2]}"></button>`).join('')}</div>`); R.stage.append(box);
      const pads = [...box.children]; let pos = 0, ready = false; if (rev) box.dataset.rev = 1;
      const flash = async (i, t) => { pads[i].classList.add('lit'); Snd.play('tone', i); await wait(t); pads[i].classList.remove('lit'); };
      let run = 0;
      const demo = async () => {
        const me = ++run; ready = false; pos = 0; box.classList.add('demo'); await wait(450);
        for (const s of seq) { if (R.dead || me !== run) return; await flash(s, ms); await wait(ms * .38); }
        if (R.dead || me !== run) return; box.classList.remove('demo'); ready = true; Snd.say('simon_go');
      };
      pads.forEach((p, i) => p.addEventListener('pointerdown', async () => {
        if (!ready || R.lock) return; Snd.wake(); Snd.stop(); flash(i, 260);
        if (i !== want[pos]) { ready = false; await R.bad(p, null, true, true); await wait(1500); if (!R.dead) demo(); return; }
        if (++pos === want.length) { ready = false; await wait(350); if (!R.dead) R.ok(p); }
      }));
      return { say: [rev ? 'q_simonr' : 'q_simon'], good: () => null, then: demo, always: R.i === 0, noIdle: true,
        auto: async on => { await demo(); await wait(500); for (const i of want) { if (!on()) return; pointAt(pads[i]); await wait(450); await flash(i, 420); } } };
    }
  },

  // ===== ANIMAUX =====
  ombre: {
    // sil : ombre → animal ; inv : animal → ombre ; cache : on ne voit qu'un petit morceau. f : animaux qui se ressemblent
    w: 'animaux', art: ['1f408'], sil: true, make(R, L) {
      const groups = [['lion', 'tigre', 'ours', 'panda', 'koala', 'souris', 'chien', 'chat', 'loup', 'renard'], ['poule', 'canard', 'poussin', 'aigle', 'perroquet', 'flamant', 'hibou', 'manchot'], ['poisson', 'dauphin', 'baleine', 'requin', 'phoque', 'crocodile'], ['cheval', 'zebre', 'girafe', 'cerf', 'dromadaire', 'chevre', 'mouton', 'kangourou']];
      const [m, n, f, zoom = 2] = byL(L, [['sil', 2], ['sil', 3], ['inv', 3], ['cache', 3, 0, 1.7], ['sil', 4], ['inv', 4], ['cache', 4, 0, 2.2], ['sil', 3, 1], ['inv', 4, 1], ['cache', 4, 1, 2], ['sil', 5, 1], ['mir', 3, 1], ['cache', 5, 0, 2.8], ['inv', 5, 1], ['mir', 4, 1], ['cache', 5, 1, 2.6], ['sil', 6, 1], ['inv', 6, 1], ['cache', 6, 1, 3.2], [pick(['mir', 'cache', 'inv']), 6, 1, 3]]);
      R.k = m; const all = Object.keys(ANIMALS).filter(a => !LEGEND.includes(a) && a !== 'ourspolaire'), G = groups.filter(g => g.length >= n), a = fresh(R, f ? [].concat(...G) : all), src = f ? G.find(g => g.includes(a)) : all, o = shuffle([a, ...sample(src.filter(x => x !== a), n - 1)]), g = o.indexOf(a), pic = f ? face : body, inv = m === 'inv';
      const bd = m === 'cache' ? el(`<div class="board shade peep"><div>${img(pic(a))}</div></div>`) : el(`<div class="board shade">${img(pic(a), inv ? '' : 'sil' + (m === 'mir' ? ' mir' : ''))}</div>`); R.stage.append(bd);
      const pi = bd.querySelector('img'); if (m === 'cache') pi.style.transform = `scale(${zoom}) translate(${(rnd(2) ? 1 : -1) * (4 + rnd(8))}%,${(rnd(2) ? 1 : -1) * (4 + rnd(8))}%)`;
      const t = choices(R, o.map(x => img(pic(x), inv ? 'sil' : '')), g, { cls: 'n' + n, after: ['a_' + a], onGood: b => { pi.classList.remove('sil'); pi.style.transform = ''; b.firstChild.classList.remove('sil'); } });
      return { say: [m === 'cache' ? 'q_cache' : inv ? 'q_ombre2' : 'q_ombre'], good: () => t[g] };
    }
  },
  cri: {
    // un : qui fait ce bruit ? ; ordre : toucher dans l'ordre entendu ; muet : qui n'a rien dit ?
    w: 'animaux', art: ['1f42e', '1f3b5'], make(R, L) {
      const ids = Object.keys(CRIES), [m, n, k] = byL(L, [['un', 2], ['un', 3], ['un', 4], ['ordre', 2, 2], ['un', 5], ['ordre', 3, 2], ['muet', 3, 2], ['un', 6], ['ordre', 4, 2], ['muet', 4, 3], ['ordre', 3, 3], ['ordre', 5, 2], ['muet', 4, 3], ['ordre', 4, 3], ['ordre', 5, 3], ['muet', 5, 4], ['ordre', 6, 3], ['ordre', 4, 4], ['ordre', 5, 4], ['ordre', 6, 4]]);
      R.k = m; const a = fresh(R, ids), sp = el(`<button class="speaker">${Art.icon('speaker')}<i></i><i></i></button>`), snd = x => 'snd:' + CRIES[x], o = shuffle([a, ...sample(ids.filter(x => x !== a && !(['poule', 'coq'].includes(a) && ['poule', 'coq'].includes(x) && L < 6)), n - 1)]); let s;
      if (m === 'un') s = [a]; else if (m === 'muet') s = shuffle(o.filter(x => x !== a)); else s = shuffle([a, ...sample(o.filter(x => x !== a), k - 1)]);
      const S = s.map(snd); sp.addEventListener('click', () => { if (!R.lock) { Snd.wake(); jump(sp); Snd.say(S); } }); R.stage.append(sp);
      const ask = m === 'un' ? 'q_cri' : m === 'muet' ? 'q_crin' : 'q_crio';
      if (m === 'ordre') return { say: [ask, ...S], short: S, good: inOrder(R, o.map(x => img(face(x))), s.map(x => o.indexOf(x)), { cls: 'n' + n }) };
      const g = o.indexOf(a), t = choices(R, o.map(x => img(face(x))), g, { cls: 'n' + n, after: ['a_' + a], onBad: i => ['a_' + o[i]] });
      return { say: [ask, ...S], short: S, good: () => t[g] };
    }
  },
  repas: {
    // quoi : que mange… ; qui : qui mange… ; servir : donner à chacun son repas
    w: 'animaux', art: ['1f430', '1f955'], rounds: L => byL(L, [5, 5, 5, 3, 5, 5, 3, 5, 5, 3, 5, 5, 3, 5, 3, 5, 5, 3, 5, 3]), make(R, L) {
      const [m, n] = byL(L, [['quoi', 2], ['quoi', 3], ['qui', 2], ['servir', 2], ['quoi', 4], ['qui', 3], ['servir', 3], ['quoi', 5], ['qui', 4], ['servir', 3], ['quoi', 6], ['qui', 5], ['servir', 4], ['quoi', 7], ['servir', 4], ['qui', 6], ['quoi', 8], ['servir', 4], ['qui', 6], ['servir', 4]]);
      R.k = m; const E = a => [MEALS[a][0], ...MEALS[a][1].split(' ')], k = Object.keys(MEALS).filter(a => L > 5 || !['requin', 'dauphin', 'tortue', 'loup', 'tigre'].includes(a));
      if (m === 'servir') {
        const s = []; while (s.length < n) { const c = k.filter(a => !s.includes(a) && s.every(b => !E(b).includes(MEALS[a][0]) && !E(a).includes(MEALS[b][0]))); if (!c.length) { s.length = 0; continue; } s.push(s.length ? pick(c) : fresh(R, c)); }
        return { say: ['q_servir'], good: sorter(R, s.map(a => ({ k: a, h: img(face(a), 'ani') })), shuffle(s.map(a => ({ k: a, h: img(FOODS[MEALS[a][0]][0]) }))), 'zoo') };
      }
      const a = fresh(R, k), f = MEALS[a][0];
      if (m === 'qui') {
        const o = shuffle([a, ...sample(k.filter(x => !E(x).includes(f)), n - 1)]), g = o.indexOf(a), bd = el(`<div class="eat">${img(FOODS[f][0], 'big')}</div>`); R.stage.append(bd);
        const t = choices(R, o.map(x => img(face(x))), g, { cls: 'n' + o.length, after: ['r_r_' + a], onGood: b => { fly(FOODS[f][0], bd, b, 600).then(() => { Snd.play('munch'); jump(b.firstChild); }); } });
        return { say: ['q_q_' + f], good: () => t[g] };
      }
      const bad = Object.keys(FOODS).filter(x => !E(a).includes(x)), o = shuffle([f, ...sample(bad, n - 1)]), g = o.indexOf(f), bd = el(`<div class="eat">${img(face(a), 'big')}<div class="bubble">?</div></div>`); R.stage.append(bd);
      const t = choices(R, o.map(x => img(FOODS[x][0])), g, { cls: 'n' + o.length, after: ['r_r_' + a], onGood: b => { fly(FOODS[f][0], b, bd.firstChild, 600).then(() => { Snd.play('munch'); jump(bd.firstChild); }); bd.querySelector('.bubble').innerHTML = img('2764-fe0f'); } });
      return { say: ['q_r_' + a], good: () => t[g] };
    }
  },
  maison: {
    // ou : où habite… ; qui : qui habite… ; pas : qui n'habite pas… ; tri : ramener chacun chez lui
    w: 'animaux', art: ['1f3e1', '1f42e'], rounds: L => byL(L, [5, 5, 5, 3, 5, 5, 3, 5, 5, 3, 5, 5, 3, 5, 3, 5, 5, 5, 3, 3]), make(R, L) {
      const [m, n, per] = byL(L, [['ou', 2], ['ou', 3], ['qui', 2], ['tri', 2, 2], ['ou', 4], ['qui', 3], ['tri', 2, 3], ['pas', 3], ['ou', 5], ['tri', 3, 2], ['qui', 4], ['pas', 4], ['tri', 3, 3], ['qui', 5], ['tri', 4, 2], ['pas', 5], ['pas', 6], ['qui', 6], ['tri', 3, 4], ['tri', 4, 3]]);
      R.k = m; const all = Object.keys(HABITATS), H = L < 5 ? all.filter(h => !['jungle', 'mare'].includes(h)) : all, of = h => HABITATS[h][1].split(' '), far = (a, b) => !(HNEAR[a] || '').split(' ').includes(b) && !(HNEAR[b] || '').split(' ').includes(a);
      const some = (h0, k, ok = () => true) => { let l; do { l = [h0]; for (const x of shuffle(H)) if (l.length < k && x !== h0 && ok(x) && l.every(y => far(x, y))) l.push(x); } while (l.length < k && --tries); return l; }; let tries = 60;
      if (m === 'tri') {
        const ok = x => of(x).length >= per; let hs; do hs = some(fresh(R, H.filter(ok), h => 'h' + h), n, ok); while (hs.length < n && (tries = 60)); hs = shuffle(hs);
        return { say: ['q_rentre'], good: sorter(R, hs.map(k => ({ k, h: Art.hab(k) })), shuffle([].concat(...hs.map(k => sample(of(k), per).map(a => ({ k, h: img(body(a)) }))))), 'homes') };
      }
      const a = fresh(R, [].concat(...H.map(of))), h = H.find(x => of(x).includes(a));
      if (m === 'ou') {
        const o = shuffle(some(h, n)), g = o.indexOf(h), bd = el(`<div class="eat">${img(body(a), 'big')}</div>`); R.stage.append(bd);
        const t = choices(R, o.map(x => Art.hab(x)), g, { cls: 'habs n' + o.length, after: ['h_' + h], onGood: b => { b.append(el(img(body(a), 'inh'))); bd.style.opacity = 0; } });
        return { say: ['q_h_' + a], good: () => t[g] };
      }
      const out = [].concat(...H.filter(x => x !== h && far(x, h)).map(of)); let q = h, o;
      if (m === 'qui') o = [a, ...sample(out, n - 1)];
      else { q = pick(H.filter(x => x !== h && far(x, h) && of(x).length >= n - 1)); o = [a, ...sample(of(q), n - 1)]; }
      o = shuffle(o); const g = o.indexOf(a); R.stage.append(el(`<div class="eat lieu">${Art.hab(q)}</div>`));
      const t = choices(R, o.map(x => img(body(x))), g, { cls: 'n' + n, after: m === 'qui' ? ['h_' + h] : ['a_' + a, 'h_' + h] });
      return { say: [(m === 'qui' ? 'q_w_' : 'q_wn_') + q], good: () => t[g] };
    }
  }
};
