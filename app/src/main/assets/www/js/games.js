/* Les 16 mini-jeux. make(R, L) construit une question dans R.stage pour le niveau L (1 à 10)
   et renvoie { say: [ids], good: () => élément à montrer en cas d'aide }. */
const pool = () => pick(Object.values(CATS));
const byL = (L, arr) => arr[Math.min(L, arr.length) - 1];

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

const GAMES = {
  // ===== LOGIQUE =====
  suite: {
    w: 'logique', art: ['1f353', '1f34c', '1f353'], row: true, make(R, L) {
      const pat = pick(byL(L, [[[0, 1]], [[0, 1]], [[0, 1, 2]], [[0, 0, 1]], [[0, 1, 1]], [[0, 0, 1, 1], [0, 1, 2]], [[0, 1, 0, 2]], [[0, 0, 1, 2]], [[0, 1, 2, 3]], [[0, 1, 2, 1], [0, 0, 1, 2], [0, 1, 1, 2]]]));
      const k = Math.max(...pat) + 1, tok = sample(pool(), k + 1), len = pat.length * 2 + 1 + rnd(pat.length);
      const hole = L >= 5 && rnd(2) ? 1 + rnd(len - 2) : len - 1, z = Math.min(17, 138 / len);
      const row = el(`<div class="board seq" style="--z:${z}">${range(0, len - 1).map(i => i === hole ? '<div class="cell hole">?</div>' : `<div class="cell" style="animation-delay:${i * .07}s">${img(tok[pat[i % pat.length]])}</div>`).join('')}</div>`);
      R.stage.append(row);
      const ans = tok[pat[hole % pat.length]], opts = shuffle([ans, ...sample(tok.filter(t => t !== ans), L < 2 ? 1 : Math.min(k, 3))]);
      const n = choices(R, opts.map(o => img(o)), opts.indexOf(ans), { onGood: () => { const h = row.querySelector('.hole'); h.innerHTML = img(ans); h.classList.add('full'); } });
      return { say: [hole === len - 1 ? 'q_suite' : 'q_trou'], good: () => n[opts.indexOf(ans)] };
    }
  },
  intrus: {
    w: 'logique', art: ['1f50d', '1f34e', '1f697'], make(R, L) {
      const n = byL(L, [3, 4, 4, 4, 5, 6, 6, 6, 8, 8]);
      if (L >= 6 && rnd(2)) {
        const a = pick(['1f418', '1f992', '1f993', '1f986', '1f40c', '1f415', '1f408', '1f404', '1f98f', '1f422', '1f697', '1f69c']), g = rnd(n), flip = rnd(2);
        const t = choices(R, range(0, n - 1).map(i => img(a, (i === g) !== !!flip ? 'mir' : '')), g, { cls: 'big n' + n });
        return { say: ['q_miroir'], good: () => t[g] };
      }
      const A = pick(Object.keys(CATS).filter(k => CATS[k].length >= n - 1)), B = pick(Object.keys(CATS).filter(k => k !== A)), same = pick(CATS[A]);
      const items = L <= 2 ? Array(n - 1).fill(same) : sample(CATS[A], n - 1), odd = pick(CATS[B]);
      const g = rnd(n); items.splice(g, 0, odd);
      const t = choices(R, items.map(i => img(i)), g, { cls: 'big n' + n });
      return { say: ['q_intrus'], good: () => t[g] };
    }
  },
  memo: {
    w: 'logique', art: ['1f43c', '1f43c'], row: true, rounds: L => L < 4 ? 3 : L < 7 ? 2 : 1, make(R, L) {
      const pairs = byL(L, [2, 3, 3, 4, 5, 6, 6, 8, 8, 10]), n = pairs * 2, cols = { 4: 4, 6: 3, 8: 4, 10: 5, 12: 6, 16: 8, 20: 7 }[n], rows = Math.ceil(n / cols);
      const cards = shuffle(sample(pool().length >= pairs && L < 8 ? pick(Object.values(CATS).filter(c => c.length >= pairs)) : CATS.animaux.concat(CATS.fruits), pairs).flatMap(x => [x, x]));
      const z = Math.min(26, 138 / cols - 2.5, 68 / rows - 2.5);
      const grid = el(`<div class="memo" style="--z:${z};grid-template-columns:repeat(${cols},auto)">${cards.map((c, i) => `<button class="card" data-c="${c}" style="animation-delay:${i * .04}s"><span class="in"><span class="bk">${img('1f43e')}</span><span class="fr">${img(c)}</span></span></button>`).join('')}</div>`);
      R.stage.append(grid);
      let open = [], left = pairs, busy = false; const seen = new Set(), all = [...grid.children];
      all.forEach((b, i) => b.addEventListener('click', async () => {
        if (busy || R.lock || b.classList.contains('open')) return;
        Snd.play('tap'); b.classList.add('open'); open.push(i);
        if (open.length < 2) return;
        const [p, q] = open; open = []; busy = true; await wait(520); if (R.dead) return;
        if (cards[p] === cards[q]) {
          [all[p], all[q]].forEach(x => { x.classList.add('won'); burst(x, 8, 14); });
          if (--left) Snd.play('star', left % 4); else R.ok(all[q]);
        } else { // une erreur ne compte que si les deux cartes avaient déjà été vues
          if (seen.has(p) && seen.has(q)) R.miss();
          await wait(620); all[p].classList.remove('open'); all[q].classList.remove('open');
        }
        seen.add(p); seen.add(q); busy = false;
      }));
      return { say: ['q_memo'], good: () => null };
    }
  },
  sudoku: {
    w: 'logique', art: ['1f9e9'], make(R, L) {
      const N = L >= 7 ? 4 : 3, tok = sample(pool(), N), rs = shuffle(range(0, N - 1)), cs = shuffle(range(0, N - 1)), blanks = byL(L, [1, 1, 2, 2, 3, 4, 2, 4, 5, 6]);
      const sol = i => (rs[Math.floor(i / N)] + cs[i % N]) % N, all = range(0, N * N - 1);
      const cand = (i, hid) => { const s = new Set(); all.forEach(j => { if (j !== i && !hid.includes(j) && (j % N === i % N || Math.floor(j / N) === Math.floor(i / N))) s.add(sol(j)); }); return N - s.size; };
      let order; // on ne garde qu'une grille résoluble case par case
      do { let hid = sample(all, blanks); order = []; let g; while (hid.length && (g = hid.find(i => cand(i, hid) === 1)) !== undefined) { order.push(g); hid = hid.filter(x => x !== g); } } while (order.length < blanks);
      const wrap = el('<div class="side"></div>'), grid = el(`<div class="board grid" style="--z:${N === 3 ? 19 : 14.5};grid-template-columns:repeat(${N},auto)">${all.map(i => `<div class="cell${order.includes(i) ? ' hole wait' : ''}">${order.includes(i) ? '' : img(tok[sol(i)])}</div>`).join('')}</div>`);
      wrap.append(grid); R.stage.append(wrap);
      let step = 0; const box = el('<div class="choices col"></div>'); wrap.append(box);
      const focus = () => { const c = grid.children[order[step]]; c.classList.remove('wait'); c.textContent = '?'; };
      const nodes = tok.map((t, k) => {
        const b = el(`<button class="tile">${img(t)}</button>`); box.append(b);
        b.addEventListener('click', () => {
          if (R.lock || b.classList.contains('off')) return;
          if (k !== sol(order[step])) return R.bad(b);
          const c = grid.children[order[step]]; c.innerHTML = img(t); c.classList.add('full'); nodes.forEach(x => x.classList.remove('off', 'glow')); pointAt(null);
          if (++step < blanks) { Snd.play('star', step % 4); burst(c, 8, 14); focus(); } else R.ok(c);
        }); return b;
      });
      focus();
      return { say: ['q_sudoku'], good: () => nodes[sol(order[step])] };
    }
  },

  // ===== MATHS =====
  compte: {
    w: 'maths', art: ['1f9ee', '1f34e'], make(R, L) {
      const hi = byL(L, [3, 5, 6, 8, 10, 10, 12, 13, 15, 15]), lo = byL(L, [1, 1, 2, 3, 4, 5, 6, 7, 8, 10]);
      let n; do n = lo + rnd(hi - lo + 1); while (n === R.last && hi > lo); R.last = n;
      const id = pick(Object.keys(COUNT)), bd = el('<div class="board area"></div>'); let c = 0;
      scatter(n, 116, 40, n <= 4 ? 25 : 18).forEach((p, i) => {
        const x = placed(p, img(COUNT[id][0]), 'count'); x.style.animationDelay = i * .05 + 's'; bd.append(x);
        x.addEventListener('click', () => { if (R.lock || x.dataset.n) return; x.dataset.n = ++c; x.append(el(`<b class="badge">${c}</b>`)); jump(x.firstChild); Snd.play('tap'); Snd.say('n' + c); });
      });
      R.stage.append(bd);
      const o = numChoices(n, L < 2 ? 3 : 4, 1, Math.max(hi, 4)), t = choices(R, o.map(v => `<b>${v}</b>${L <= 3 ? pips(v) : ''}`), o.indexOf(n), { cls: 'num', after: ['n' + n], onBad: i => ['n' + o[i]] });
      return { say: ['q_c_' + id], good: () => t[o.indexOf(n)] };
    }
  },
  compare: {
    w: 'maths', art: ['1f353', '1f353', '1f353'], make(R, L) {
      const k = L >= 4 ? 3 : 2, less = L >= 3 && rnd(2), dig = L >= 7 && rnd(3), hi = dig ? byL(L, [10, 10, 10, 10, 10, 10, 12, 20, 30, 30]) : byL(L, [5, 6, 7, 8, 9, 10, 10, 12, 12, 12]), gap = L < 3 ? 2 : 1;
      let v; do v = range(1, k).map(() => 1 + rnd(hi)); while (v.some((a, i) => v.some((b, j) => i !== j && Math.abs(a - b) < gap)));
      const g = v.indexOf(less ? Math.min(...v) : Math.max(...v)), em = COUNT[pick(Object.keys(COUNT))][0], w = k === 2 ? 56 : 42;
      const html = v.map(n => dig ? `<b class="dig">${n}</b>` : `<div class="area" style="width:calc(var(--u)*${w});height:calc(var(--u)*46)">${scatter(n, w, 46, hi <= 7 ? 18 : 14).map(p => placed(p, img(em)).outerHTML).join('')}</div>`);
      const t = choices(R, html, g, { cls: 'groups', after: ['n' + v[g]] });
      return { say: [dig ? (less ? 'q_petit' : 'q_grand') : less ? 'q_moins' : 'q_plus'], good: () => t[g] };
    }
  },
  calcul: {
    w: 'maths', art: ['1f34e', '1f522'], make(R, L) {
      const hi = byL(L, [3, 4, 5, 5, 6, 7, 8, 9, 10, 10]), em = COUNT[pick(Object.keys(COUNT))][0], sub = L >= 4 && rnd(2); let a, b;
      do { a = sub ? 2 + rnd(hi - 1) : 1 + rnd(hi - 1); b = sub ? 1 + rnd(a - 1) : 1 + rnd(hi - a); } while (R.last === a + '_' + b); R.last = a + '_' + b;
      const r = sub ? a - b : a + b;
      const grp = (n, x = 0) => `<div class="grp"><div class="gi" style="--z:${n > 6 ? 8 : n > 4 ? 10.5 : n > 2 ? 12.5 : 18}">${range(1, n).map(i => `<span class="${i > n - x ? 'gone' : ''}">${img(em)}</span>`).join('')}</div>`;
      R.stage.append(el(`<div class="board calc">${grp(a, sub ? b : 0)}<b>${a}</b></div><i class="op">${sub ? '−' : '+'}</i>${sub ? `<div class="grp solo"><b>${b}</b></div>` : grp(b) + `<b>${b}</b></div>`}<i class="op">=</i><div class="cell hole">?</div></div>`));
      const o = numChoices(r, L < 2 ? 3 : 4, sub ? 0 : 1, Math.max(hi, 4)), g = o.indexOf(r);
      const t = choices(R, o.map(v => `<b>${v}</b>${L <= 3 ? pips(v) : ''}`), g, { cls: 'num', after: ['n' + r], onBad: i => ['n' + o[i]], onGood: () => { const h = R.stage.querySelector('.hole'); h.textContent = r; h.classList.add('full'); } });
      return { say: [`q_${sub ? 's' : 'p'}_${a}_${b}`], good: () => t[g] };
    }
  },
  train: {
    w: 'maths', art: ['1f682'], make(R, L) {
      const n = L < 2 ? 4 : 5, max = byL(L, [4, 5, 8, 10, 15, 20, 10, 20, 20, 30]), step = L >= 8 ? 2 : 1, down = L === 7 || (L > 8 && rnd(2));
      const s = 1 + rnd(max - (n - 1) * step); let seq = range(0, n - 1).map(i => s + i * step); if (down) seq.reverse();
      const h = L < 3 ? 1 + rnd(n - 1) : rnd(n), v = seq[h];
      const tr = el(`<div class="train">${img('1f682', 'loco')}${seq.map((x, i) => `<div class="wag" style="--c:${CONF[i % CONF.length]}"><span class="${i === h ? 'hole' : ''}">${i === h ? '?' : x}</span><i></i><i></i></div>`).join('')}</div>`);
      R.stage.append(tr);
      const o = numChoices(v, L < 2 ? 3 : 4, 1, 30), g = o.indexOf(v);
      const t = choices(R, o.map(x => `<b>${x}</b>`), g, { cls: 'num', after: ['n' + v], onBad: i => ['n' + o[i]], onGood: () => { const q = tr.querySelector('.hole'); q.textContent = v; q.className = 'full'; tr.classList.add('go'); } });
      return { say: ['q_train'], good: () => t[g] };
    }
  },

  // ===== COULEURS =====
  ballons: {
    w: 'couleurs', art: ['1f388'], rounds: () => 4, make(R, L) {
      const cols = ['rouge', 'bleu', 'jaune', 'vert', 'orange', 'violet', 'rose', 'marron'].slice(0, byL(L, [3, 4, 4, 5, 6, 6, 7, 8]));
      let c; do c = pick(cols); while (c === R.last); R.last = c;
      const n = byL(L, [5, 6, 8, 9, 10, 11, 12, 13, 14, 14]), k = Math.min(2 + rnd(byL(L, [1, 2, 2, 3, 3, 4])), n - 2); let left = k;
      const list = shuffle([...Array(k).fill(c), ...range(1, n - k).map(() => pick(cols.filter(x => x !== c)))]), box = el('<div class="area sky"></div>'); R.stage.append(box);
      const nodes = scatter(n, 140, 70, 24).map((p, i) => {
        const [, a, b] = COLORS[list[i]], x = placed(p, `<div class="bal" style="--a:${a};--b:${b};animation-delay:-${(i * .7) % 3}s"><i></i></div>`, 'bwrap'); box.append(x);
        x.addEventListener('pointerdown', () => {
          if (R.lock || x.classList.contains('gone')) return; Snd.wake();
          if (list[i] !== c) return R.bad(x, ['c_' + list[i]], true);
          x.classList.add('gone'); Snd.play('pop'); burst(x, 10, 14); pointAt(null); left--;
          if (left) Snd.say('n' + (k - left)); else R.ok(x, ['c_' + c]);
        }); return x;
      });
      return { say: ['q_b_' + c], good: () => nodes.find((x, i) => list[i] === c && !x.classList.contains('gone')) };
    }
  },
  melange: {
    w: 'couleurs', art: ['1f3a8'], make(R, L) {
      let m; do m = pick(MIXES.slice(0, byL(L, [3, 3, 4, 5, 6]))); while (m === R.last); R.last = m;
      const [a, b, c] = m;
      if (L >= 5 && rnd(2)) { // retrouver les deux couleurs de départ
        const o = shuffle([m, ...sample(MIXES.filter(x => x !== m), 2)]), g = o.indexOf(m);
        R.stage.append(el(`<div class="board mixb"><span class="solo">${Art.splash(c)}</span></div>`));
        const t = choices(R, o.map(x => `<div class="duo">${Art.jar(x[0])}<i>+</i>${Art.jar(x[1])}</div>`), g, { cls: 'duos', after: ['r_m_' + c] });
        return { say: ['q_f_' + c], good: () => t[g] };
      }
      const bd = el(`<div class="board mixb">${Art.jar(a)}<i class="op">+</i>${Art.jar(b)}<i class="op">=</i><div class="bw">${Art.bowl(c)}<b>?</b></div></div>`); R.stage.append(bd);
      const o = shuffle([c, ...sample(['orange', 'vert', 'violet', 'rose', 'gris', 'marron'].filter(x => x !== c), L < 3 ? 2 : 3)]), g = o.indexOf(c);
      const t = choices(R, o.map(x => Art.splash(x)), g, { after: ['r_m_' + c], onGood: () => bd.classList.add('done') });
      return { say: ['q_m_' + c], good: () => t[g] };
    }
  },
  tri: {
    w: 'couleurs', art: ['1f9fa', '1f34e', '1f34c'], rounds: () => 3, make(R, L) {
      const nb = byL(L, [2, 2, 3, 3, 3, 4, 4, 4]), per = byL(L, [2, 2, 2, 2, 3, 2, 2, 3]), cols = sample(Object.keys(SORT), nb), objs = shuffle(cols.flatMap(c => sample(SORT[c], per).map(e => ({ c, e }))));
      let left = objs.length, sel = null; const zone = el('<div class="tri"></div>'), row = el(`<div class="objs" style="--z:${objs.length > 6 ? 14.5 : objs.length > 4 ? 18 : 23}"></div>`), bk = el('<div class="baskets"></div>'); zone.append(row, bk); R.stage.append(zone);
      const baskets = cols.map(c => { const b = el(`<div class="basket"><div class="got"></div>${Art.basket(c)}</div>`); b.dataset.c = c; bk.append(b); return b; });
      const put = (o, n, b) => {
        if (b.dataset.c !== o.c) { R.bad(b, null, true); return false; }
        n.classList.add('used'); n.style.transform = ''; b.querySelector('.got').append(el(img(o.e))); burst(b, 8, 16); pointAt(null); sel = null;
        if (--left) Snd.play('star', left % 4); else R.ok(b); return true;
      };
      const nodes = objs.map((o, i) => {
        const n = el(`<div class="obj" style="animation-delay:${i * .06}s">${img(o.e)}</div>`); row.append(n); o.n = n;
        drag(n, {
          can: () => !R.lock && !n.classList.contains('used'),
          onMove: x => { if (x != null) nodes.forEach(m => m.classList.remove('sel')); },
          onTap: () => { Snd.play('tap'); nodes.forEach(m => m.classList.toggle('sel', m === n)); sel = o; },
          onDrop: (x, y) => { const b = baskets.find(q => inside(q, x, y, U * 4)); return b ? put(o, n, b) : false; }
        }); return n;
      });
      baskets.forEach(b => b.addEventListener('click', () => { if (sel && !R.lock) put(sel, sel.n, b); }));
      return { say: ['q_tri'], good: () => { const o = objs.find(q => !q.n.classList.contains('used')); if (!o) return null; o.n.classList.add('sel'); sel = o; return baskets.find(b => b.dataset.c === o.c); } };
    }
  },
  simon: {
    w: 'couleurs', art: ['1f3b6', '1f3b9'], rounds: () => 4, make(R, L) {
      const P = L >= 7 ? 6 : 4, cols = ['rouge', 'bleu', 'jaune', 'vert', 'violet', 'orange'].slice(0, P), len = Math.min(2 + Math.floor((L - 1) / 2) + (R.i >= 2 ? 1 : 0), 7);
      const seq = []; while (seq.length < len) { const x = rnd(P); if (x !== seq[seq.length - 1]) seq.push(x); }
      const box = el(`<div class="simon p${P}">${cols.map(c => `<button class="pad" style="--a:${COLORS[c][1]};--b:${COLORS[c][2]}"></button>`).join('')}</div>`); R.stage.append(box);
      const pads = [...box.children]; let pos = 0, ready = false;
      const flash = async (i, ms) => { pads[i].classList.add('lit'); Snd.play('tone', i); await wait(ms); pads[i].classList.remove('lit'); };
      let run = 0;
      const demo = async () => {
        const me = ++run; ready = false; pos = 0; box.classList.add('demo'); await wait(450);
        for (const s of seq) { if (R.dead || me !== run) return; await flash(s, 480); await wait(180); }
        if (R.dead || me !== run) return; box.classList.remove('demo'); ready = true; Snd.say('simon_go');
      };
      pads.forEach((p, i) => p.addEventListener('pointerdown', async () => {
        if (!ready || R.lock) return; Snd.wake(); Snd.stop(); flash(i, 260);
        if (i !== seq[pos]) { ready = false; await R.bad(p, null, true, true); await wait(1500); if (!R.dead) demo(); return; }
        if (++pos === seq.length) { ready = false; await wait(350); if (!R.dead) R.ok(p); }
      }));
      return { say: ['q_simon'], good: () => null, then: demo, always: R.i === 0, noIdle: true };
    }
  },

  // ===== ANIMAUX =====
  ombre: {
    w: 'animaux', art: ['1f408'], sil: true, make(R, L) {
      const groups = [['lion', 'tigre', 'ours', 'panda', 'koala', 'souris', 'chien', 'chat', 'loup', 'renard'], ['poule', 'canard', 'poussin', 'aigle', 'perroquet', 'flamant', 'hibou', 'manchot'], ['poisson', 'dauphin', 'baleine', 'requin', 'phoque', 'crocodile'], ['cheval', 'zebre', 'girafe', 'cerf', 'dromadaire', 'chevre', 'mouton', 'kangourou']];
      const n = byL(L, [2, 3, 3, 4, 4, 5, 5, 6]), src = L >= 5 ? pick(groups) : Object.keys(ANIMALS).filter(a => !LEGEND.includes(a) && a !== 'ourspolaire'), o = sample(src, n); let g = rnd(n);
      if (o[g] === R.last) g = (g + 1) % n; const a = o[g]; R.last = a; const inv = L >= 3 && rnd(2), f = L >= 5 ? face : body;
      const bd = el(`<div class="board shade">${img(f(a), inv ? '' : 'sil')}</div>`); R.stage.append(bd);
      const t = choices(R, o.map(x => img(f(x), inv ? 'sil' : '')), g, { cls: 'n' + n, after: ['a_' + a], onGood: b => { bd.firstChild.classList.remove('sil'); b.firstChild.classList.remove('sil'); } });
      return { say: [inv ? 'q_ombre2' : 'q_ombre'], good: () => t[g] };
    }
  },
  cri: {
    w: 'animaux', art: ['1f42e', '1f3b5'], make(R, L) {
      const ids = Object.keys(CRIES), n = byL(L, [2, 3, 3, 4, 4, 5, 5, 6]); let o, g;
      do { o = sample(ids, n); g = rnd(n); } while ((R.used || (R.used = [])).includes(o[g])); R.used.push(o[g]); const s = 'snd:' + CRIES[o[g]];
      const sp = el(`<button class="speaker">${Art.icon('speaker')}<i></i><i></i></button>`); sp.addEventListener('click', () => { if (!R.lock) { Snd.wake(); jump(sp); Snd.say(s); } }); R.stage.append(sp);
      const t = choices(R, o.map(x => img(face(x))), g, { cls: 'n' + n, after: ['a_' + o[g]], onBad: i => ['a_' + o[i]] });
      return { say: ['q_cri', s], short: [s], good: () => t[g] };
    }
  },
  repas: {
    w: 'animaux', art: ['1f430', '1f955'], make(R, L) {
      const k = Object.keys(MEALS); let a; do a = pick(k); while ((R.used || (R.used = [])).includes(a)); R.used.push(a);
      const [f, also] = MEALS[a], bad = Object.keys(FOODS).filter(x => x !== f && !also.split(' ').includes(x)), n = Math.min(byL(L, [2, 3, 3, 4, 4, 5]), bad.length + 1);
      const o = shuffle([f, ...sample(bad, n - 1)]), g = o.indexOf(f), bd = el(`<div class="eat">${img(face(a), 'big')}<div class="bubble">?</div></div>`); R.stage.append(bd);
      const t = choices(R, o.map(x => img(FOODS[x][0])), g, { cls: 'n' + n, after: ['r_r_' + a], onGood: b => { fly(FOODS[f][0], b, bd.firstChild, 600).then(() => { Snd.play('munch'); jump(bd.firstChild); }); bd.querySelector('.bubble').innerHTML = img('2764-fe0f'); } });
      return { say: ['q_r_' + a], good: () => t[g] };
    }
  },
  maison: {
    w: 'animaux', art: ['1f3e1', '1f42e'], make(R, L) {
      const H = Object.keys(HABITATS); let h, a; do { h = pick(H); a = pick(HABITATS[h][1].split(' ')); } while ((R.used || (R.used = [])).includes(a)); R.used.push(a);
      const n = byL(L, [2, 2, 3, 3, 4, 4, 5]), o = shuffle([h, ...sample(H.filter(x => x !== h), n - 1)]), g = o.indexOf(h), bd = el(`<div class="eat">${img(body(a), 'big')}</div>`); R.stage.append(bd);
      const t = choices(R, o.map(x => Art.hab(x)), g, { cls: 'habs n' + n, after: ['h_' + h], onGood: b => { b.append(el(img(body(a), 'inh'))); bd.style.opacity = 0; } });
      return { say: ['q_h_' + a], good: () => t[g] };
    }
  }
};
