/* Les jeux des mots, de la journée, des formes et du chemin. Mêmes règles que games.js. */
const { WORDS, SNEAR, LETTERS, MOMENTS, DAY, EMO, ENEAR, STORY, SHAPES, LOOKS } = DATA;
const HARAKA = /[\u064b-\u0652\u0670]/g, wids = Object.keys(WORDS), wimg = k => img(WORDS[k][0]);
// Images trop proches pour être proposées ensemble
const WNEAR = [['roue', 'voiture'], ['roue', 'velo'], ['maison', 'ecole'], ['maison', 'chateau'], ['ecole', 'chateau'], ['poisson', 'dauphin'], ['soleil', 'etoile'], ['pain', 'gateau'], ['fleur', 'arbre'], ['loup', 'chien'], ['loup', 'renard']];
const pairIn = (list, a, b) => list.some(p => p.includes(a) && p.includes(b));
const arBase = k => WORDS[k][5].replace(HARAKA, '').replace('ٰ', '');
const sound1 = k => isAr() ? arBase(k)[0] : WORDS[k][2];
const soundNear = (a, b) => a === b || SNEAR[isAr() ? 'ar' : 'fr'].some(g => g.includes(a) && g.includes(b));
const syllables = k => isAr() ? (WORDS[k][5].match(/[\u064e-\u0650]/g) || []).length : WORDS[k][3].split('-').length;
// En français on ne garde que les mots sans « e » muet à la fin : le nombre de syllabes est le même pour tout le monde
const clapOk = k => isAr() || !(/[^é]e$/.test(WORDS[k][1]) || k === 'lion');
function rhyme(k) {
  if (!isAr()) return WORDS[k][4];
  const w = WORDS[k][5].replace(/ّ/g, ''), b = w.replace(HARAKA, ''), last = b.slice(-1), prev = b.slice(-2, -1);
  if (last === 'ة') return prev + 'ة'; if ('اوي'.includes(prev)) return (/َ[وي]ْ?.$/.test(w) ? 'َ' : '') + prev + last; const h = w.match(/[\u064e-\u0650](?=.$)/); return h ? h[0] + last : '';
}
const NASAL = ['on', 'in', 'an'];
const rhymeNear = (a, b) => a === b || (isAr() ? a.slice(-1) === b.slice(-1) || [a, b].every(x => /[نم]$/.test(x)) : (NASAL.includes(a) && NASAL.includes(b)) || pairIn([['a', 'ar']], a, b));
// n mots différents qui respectent ok(mot, déjà choisis)
const words = (n, ok, from = wids, start = []) => { const o = []; for (const k of shuffle(from)) if (o.length < n && !start.includes(k) && !o.concat(start).some(x => pairIn(WNEAR, x, k)) && ok(k, o)) o.push(k); return o; };
// Dit le nom de chaque image, l'une après l'autre
const names = (R, nodes, ids) => async (on = () => !R.lock && !R.dead) => { for (let i = 0; i < nodes.length; i++) { if (!on() || !nodes[i].isConnected) return; jump(nodes[i]); if (!await Snd.say(ids[i])) return; await wait(120); } };
const say1 = k => 'm_' + k;
const big = (h, cls = '') => el(`<div class="board refb ${cls}">${h}</div>`);
const word = (t, cls = '') => `<b class="wd ${cls}" dir="auto">${t}</b>`;
const written = k => isAr() ? WORDS[k][5] : WORDS[k][1];
const MAJ = s => s.toLocaleUpperCase('fr');

// ---- Horloge ----
function clock(h, m = 0, cls = '') {
  const P = (a, r) => [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)], nums = range(1, 12).map(i => { const [x, y] = P(i * 30, 35.5); return `<text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10.5" fill="#4a3f8f">${i}</text>`; }).join('');
  return `<svg class="clk ${cls}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#6b5bd6"/><circle cx="50" cy="50" r="43.5" fill="#fff"/>${range(0, 59).map(i => { const [a, b] = P(i * 6, 42), [c, d] = P(i * 6, i % 5 ? 41 : 39.8); return `<path d="M${a} ${b}L${c} ${d}" stroke="#b9b1ea" stroke-width="${i % 5 ? .5 : 1.2}"/>`; }).join('')}${nums}
    <g class="mn" style="transform:rotate(${m * 6}deg)"><path d="M50 53V23" stroke="#3fa2ff" stroke-width="3.4" stroke-linecap="round"/></g><g class="hr" style="transform:rotate(${h * 30 + m / 2}deg)"><path d="M50 53V33" stroke="#ff5a5f" stroke-width="5.6" stroke-linecap="round"/></g><circle cx="50" cy="50" r="4" fill="#ff5a5f"/></svg>`;
}
const digital = (h, m = 0) => `<b class="dgt">${h}:${m ? '30' : '00'}</b>`;

// ---- Formes ----
const SHP = {
  rond: '<circle cx="50" cy="50" r="44"/>', carre: '<rect x="10" y="10" width="80" height="80" rx="3"/>', triangle: '<path d="M50 9 94 88H6Z"/>', rectangle: '<rect x="3" y="24" width="94" height="52" rx="3"/>',
  etoile: '<path d="M50 5 63 37 97 39 71 61 80 94 50 76 20 94 29 61 3 39 37 37Z"/>', coeur: '<path d="M50 90C8 62 4 40 9 27 17 9 40 9 50 29 60 9 83 9 91 27 96 40 92 62 50 90Z"/>', ovale: '<ellipse cx="50" cy="50" rx="46" ry="29"/>', losange: '<path d="M50 4 84 50 50 96 16 50Z"/>', hexagone: '<path d="M27 10H73L96 50 73 90H27L4 50Z"/>'
};
const TINT = ['#ff5a5f', '#ff9d3c', '#ffc52e', '#4fc86b', '#3fa2ff', '#a56bff', '#ff7fbd'];
const shp = (k, c = '#6b5bd6', r = 0) => `<svg class="shp" viewBox="-6 -6 112 112" style="transform:rotate(${r}deg)"><g fill="${c}" stroke="#0002" stroke-width="3" stroke-linejoin="round">${SHP[k]}</g></svg>`;
const SHNEAR = [['rond', 'ovale'], ['carre', 'rectangle'], ['rond', 'hexagone'], ['carre', 'losange']];
// Pièces du tableau de formes : [forme, x, y, largeur, hauteur] dans un cadre de 60 × 60
const PIECE = { r: '<rect width="100" height="100"/>', t: '<path d="M50 0 100 100H0Z"/>', o: '<ellipse cx="50" cy="50" rx="50" ry="50"/>', g: '<path d="M0 0V100H100Z"/>', d: '<path d="M100 0V100H0Z"/>', v: '<path d="M0 0H100L80 100H20Z"/>', b: '<path d="M50 100 100 0H0Z"/>' };
const FIGS = {
  maison: [['t', 8, 4, 44, 22], ['r', 12, 26, 36, 30]], glace: [['o', 15, 2, 30, 30], ['b', 17, 30, 26, 28]], sapin: [['t', 14, 2, 32, 20], ['t', 8, 20, 44, 26], ['r', 25, 46, 10, 13]],
  bateau: [['g', 31, 4, 22, 32], ['r', 26, 4, 4, 36], ['v', 4, 41, 52, 16]], fusee: [['t', 19, 1, 22, 18], ['r', 19, 19, 22, 30], ['d', 6, 35, 13, 18], ['g', 41, 35, 13, 18]],
  camion: [['r', 2, 14, 34, 30], ['r', 37, 24, 20, 20], ['o', 7, 42, 15, 15], ['o', 37, 42, 15, 15]], bonhomme: [['o', 19, 0, 22, 20], ['r', 18, 21, 24, 22], ['r', 6, 22, 11, 7], ['r', 43, 22, 11, 7], ['r', 19, 44, 9, 15], ['r', 32, 44, 9, 15]],
  chateau: [['t', 3, 6, 16, 14], ['t', 41, 6, 16, 14], ['r', 4, 20, 14, 36], ['r', 42, 20, 14, 36], ['r', 19, 32, 22, 24]], poisson: [['o', 3, 14, 38, 30], ['d', 40, 14, 17, 15], ['b', 14, 46, 14, 11], ['t', 14, 2, 16, 11]]
};
const pc = (k, c) => `<svg class="pce" viewBox="-2 -2 104 104" preserveAspectRatio="none"><g fill="${c}">${PIECE[k]}</g></svg>`;
/* Pièces à glisser à leur place. slots/pieces : { k, x, y, w, h, html } en unités ; deux places de même clé s'échangent. */
function fit(R, W, H, slots, cls = '') {
  const zone = el('<div class="fitz"></div>'), bd = el(`<div class="board fitb ${cls}" style="width:calc(var(--u)*${W});height:calc(var(--u)*${H})"></div>`), tray = el('<div class="fitt"></div>'), P = (s, k) => `calc(var(--u)*${s[k]})`;
  zone.append(bd, tray); R.stage.append(zone); let sel = null, left = slots.length;
  const holes = slots.map(s => { const n = el(`<div class="fith" style="left:${P(s, 'x')};top:${P(s, 'y')};width:${P(s, 'w')};height:${P(s, 'h')}">${s.ghost || ''}</div>`); bd.append(n); return n; });
  const put = (i, n, j) => {
    if (slots[i].k !== slots[j].k || holes[j].dataset.f) { R.bad(n, null, true); return false; }
    holes[j].dataset.f = 1; holes[j].innerHTML = slots[i].html; holes[j].classList.add('in1'); n.style.transform = ''; n.classList.add('used'); n.classList.remove('sel', 'glow'); sel = null; pointAt(null); burst(holes[j], 8, 14);
    if (--left) Snd.play('star', left % 4); else { bd.classList.add('fini'); R.ok(bd); } return true;
  };
  const nodes = shuffle(slots.map((s, i) => i)).sort((a, b) => cls === 'tan' ? slots[b].h - slots[a].h : 0).map(i => { // les grandes pièces sur la même ligne : tout tient à l'écran
    const s = slots[i], n = el(`<div class="fitp" style="width:${P(s, 'w')};height:${P(s, 'h')}">${s.html}</div>`); n.dataset.i = i; tray.append(n);
    drag(n, { can: () => !R.lock && !n.classList.contains('used'), onTap: () => { Snd.play('tap'); nodes.forEach(m => m.classList.toggle('sel', m === n)); sel = n; },
      onDrop: (x, y) => { let b = -1, bd2 = U * 13; holes.forEach((h, j) => { const [cx, cy] = centre(h), [px, py] = centre(n), d = Math.min(Math.hypot(cx - x, cy - y), Math.hypot(cx - px, cy - py)); if (!h.dataset.f && d < bd2 + (slots[j].k === s.k ? U * 3 : 0)) { bd2 = d; b = j; } }); return b >= 0 ? put(i, n, b) : false; } });
    return n;
  });
  holes.forEach((h, j) => h.addEventListener('click', () => { if (sel && !R.lock) put(+sel.dataset.i, sel, j); }));
  return () => { const n = nodes.find(m => !m.classList.contains('used')); if (!n) return null; nodes.forEach(m => m.classList.remove('sel')); n.classList.add('sel'); sel = n; const s = slots[n.dataset.i]; return holes.find((h, j) => slots[j].k === s.k && !h.dataset.f); };
}
const PICS = ['1f981', '1f418', '1f438', '1f43c', '1f42f', '1f697', '1f3e0', '1f680', '1f98b', '1f422', '1f984', '1f682', '1f3f0', '1f996'];
const crop = (e, c, r, C, Rw, z) => `<span class="crop"><img class="e" src="img/${e}.webp" alt="" draggable="false" style="width:calc(var(--u)*${z * C});height:calc(var(--u)*${z * Rw});left:calc(var(--u)*${-z * c});top:calc(var(--u)*${-z * r})"></span>`;

// ---- Marchand ----
const SHOP = ['1f34e', '1f34c', '1f353', '1f955', '1f950', '1f35e', '1f366', '1f9c0', '1f36d', '1f9f8', '26bd', '1f388', '1f4d6', '1f452', '1f339', '1f345'];
const coin = v => `<span class="coin c${v}"><b>${v}</b></span>`, price = (e, v) => `<span class="prix">${img(e)}<b>${v}</b></span>`;

// ---- Chemin ----
const DIRS = { u: [0, -1, 0], d: [0, 1, 180], l: [-1, 0, 270], r: [1, 0, 90] };
const arrow = k => `<svg class="arw" viewBox="0 0 100 100" style="transform:rotate(${DIRS[k][2]}deg)"><path d="M50 8 90 52H66V92H34V52H10Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
function route(W, H, wall, a, b) { // plus court chemin de a à b
  const from = { [a]: null }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) { const o = []; let x = c; while (from[x]) { o.unshift(from[x][1]); x = from[x][0]; } return o; } for (const k in DIRS) { const x = c % W + DIRS[k][0], y = Math.floor(c / W) + DIRS[k][1], n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || wall.includes(n) || n in from) continue; from[n] = [c, k]; q.push(n); } } return null;
}

Object.assign(GAMES, {
  // ===== MOTS =====
  sons: {
    w: 'mots', art: ['1f442', '1f981', '1f319'], make(R, L) {
      const [m, n, near] = byL(L, [['comme', 2], ['comme', 3], ['syll', 2], ['comme', 3], ['tri', 2, 4], ['syll', 3], ['comme', 4], ['int', 3], ['rime', 2], ['tri', 2, 6], ['int', 4], ['comme', 4, 1], ['rime', 3], ['syll', 4], ['tri', 3, 6], ['int', 5], ['rime', 4], ['comme', 5, 1], ['tri', 3, 8], [pick(['comme', 'rime', 'int']), 5, 1]]);
      R.k = m; const ok = wids.filter(k => sound1(k)), of = s => ok.filter(k => sound1(k) === s), all = [...new Set(ok.map(sound1))];
      if (m === 'syll') {
        const max = Math.max(...wids.filter(clapOk).map(syllables)), top = Math.min(n, max), v = fresh(R, range(1, top), x => 'v' + x), k = fresh(R, wids.filter(x => clapOk(x) && syllables(x) === v)), o = range(1, top), g = v - 1;
        const b = big(`<div class="pic1">${wimg(k)}</div><div class="claps"></div>`), cl = b.querySelector('.claps'); R.stage.append(b);
        const t = choices(R, o.map(x => `<b>${x}</b><span class="hands">${img('1f44f').repeat(x)}</span>`), g, { cls: 'num clap', after: [say1(k)], onGood: () => { if (!isAr()) cl.innerHTML = WORDS[k][3].split('-').map((s, i) => `<b style="animation-delay:${i * .18}s">${s}</b>`).join(''); } });
        const clap = async (on = () => !R.lock && !R.dead) => { cl.innerHTML = ''; for (let i = 0; i < v; i++) { await wait(i ? 420 : 200); if (!on()) return; cl.append(el(`<i>${img('1f44f')}</i>`)); Snd.play('pop'); } };
        return { say: ['q_syl', say1(k)], short: [say1(k)], good: () => t[g], show: clap };
      }
      if (m === 'tri') {
        const c = []; for (const s of shuffle(all.filter(s => of(s).length >= near / n + 1))) if (c.length < n && !c.some(x => soundNear(x, s))) c.push(s);
        const heads = c.map(s => pick(of(s))), objs = shuffle([].concat(...c.map((s, i) => words(near / n, k => k !== heads[i], of(s)).map(k => ({ k: s, w: k, v: say1(k), h: wimg(k) })))));
        const good = sorter(R, c.map((s, i) => ({ k: s, h: `<span class="ani">${wimg(heads[i])}</span>` })), objs, 'zoo'), bk = [...R.stage.querySelectorAll('.basket')];
        const go = names(R, [...bk, ...objs.map(o => o.n)], [...heads, ...objs.map(o => o.w)].map(say1)); return { say: ['q_sontri'], good, then: go, show: names(R, bk, heads.map(say1)) };
      }
      if (m === 'rime') {
        const rs = wids.filter(rhyme).map(rhyme).filter((r, i, l) => l.indexOf(r) !== i && l.indexOf(r) === l.lastIndexOf(r, i - 1)), r = fresh(R, [...new Set(rs)], x => 'r' + x), a = fresh(R, wids.filter(k => rhyme(k) === r)), b = words(1, k => rhyme(k) === r, wids, [a])[0];
        return versus(R, 'q_rime', a, b, words(n - 1, k => !rhymeNear(rhyme(k), r) && !(r === 'é' && k === 'lait') && !(r === 'eil' && k === 'oeil') && !(r === 'a' && ['cheval', 'ananas'].includes(k)), wids, [a, b]));
      }
      if (m === 'int') {
        const s = fresh(R, all.filter(x => of(x).length >= n), x => 's' + x), l = words(n - 1, () => true, of(s)), x = words(1, k => !soundNear(sound1(k), s), ok, l)[0], o = shuffle([...l, x]), g = o.indexOf(x);
        const t = choices(R, o.map(wimg), g, { cls: 'big n' + n, after: [say1(x)], onBad: i => [say1(o[i])] }), go = names(R, t, o.map(say1)); return { say: ['q_sonint'], always: true, good: () => t[g], then: go, show: go };
      }
      const s = fresh(R, all.filter(x => of(x).length > 1), x => 's' + x), a = fresh(R, of(s)), b = words(1, () => true, of(s), [a])[0];
      const close = near ? words(1, k => sound1(k) !== s && soundNear(sound1(k), s), ok, [a, b]) : [];
      return versus(R, 'q_comme', a, b, [...close, ...words(n - 1 - close.length, k => !soundNear(sound1(k), s), ok, [a, b, ...close])]);
    }
  },
  lettres: {
    w: 'mots', art: ['ABC'], make(R, L) {
      const [m, n] = byL(L, [['let', 3], ['let', 4], ['par', 2], ['par', 3], ['quelle', 3], ['quelle', 4], ['debut', 3], ['let', 6], ['ass', 2], ['par', 4], ['ass', 2], ['mot', 2], ['debut', 4], ['mot', 3], ['ass', 3], ['lire', 2], ['mot', 4], ['lire', 3], ['ass', 4], ['lire', 4]]), ar = isAr(), AL = LETTERS[ar ? 'ar' : 'fr'];
      R.k = m === 'ass' ? 'ass' : m === 'mot' || m === 'lire' ? 'mot' : 'lettre';
      const first = k => ar ? arBase(k)[0] : MAJ(WORDS[k][1])[0], lid = l => 'let_' + AL.indexOf(l), LN = ar ? SNEAR.ar : ['CSKQÇ', 'GJ', 'EÉÈ', 'BPD', 'MNW', 'VFU', 'IL', 'OQ'], ln = (a, b) => a === b || LN.some(g => g.includes(a) && g.includes(b));
      const use = wids.filter(k => AL.includes(first(k)) && !(L < 9 && first(k) === 'É') && (ar || !(WORDS[k][2] === 'ch' || k === 'girafe' || k === 'citron' || first(k) === 'Œ'))), far = (l, c, from) => { const o = []; for (const x of shuffle(from)) if (o.length < c && ![l, ...o].some(y => ln(x, y))) o.push(x); return o; };
      const used = [...new Set(use.map(first))], lt = l => `<b class="ltr">${l}</b>`;
      if (m === 'let') {
        const l = fresh(R, used, x => 'l' + x), o = shuffle([l, ...far(l, n - 1, used)]), g = o.indexOf(l), k = pick(use.filter(x => first(x) === l));
        const t = choices(R, o.map(lt), g, { cls: 'big abc n' + o.length, after: [lid(l), say1(k)], onBad: i => [lid(o[i])], onGood: b => { b.append(el(`<span class="mim">${wimg(k)}</span>`)); } });
        return { say: ['q_let', lid(l)], text: voiceText(lid(l)), good: () => t[g] };
      }
      if (m === 'par') {
        const l = fresh(R, used, x => 'p' + x), a = fresh(R, use.filter(k => first(k) === l)), o = shuffle([a, ...words(n - 1, k => !ln(first(k), l) && !soundNear(sound1(k), sound1(a)), use, [a])]), g = o.indexOf(a); R.stage.append(big(lt(l), 'let1'));
        const t = choices(R, o.map(wimg), g, { cls: n < 4 ? 'big' : '', after: [lid(l), say1(a)], onBad: i => [say1(o[i])] }), go = names(R, t, o.map(say1)); return { say: ['q_par', lid(l)], short: [lid(l)], good: () => t[g], then: go, show: go };
      }
      if (m === 'quelle' || m === 'debut') {
        const k = fresh(R, m === 'debut' ? use.filter(x => (ar ? arBase(x) : WORDS[x][1]).length > 2) : use), l = first(k), o = shuffle([l, ...far(l, n - 1, used)]), g = o.indexOf(l), rest = ar ? ('أادذرزو'.includes(l) ? '' : 'ـ') + arBase(k).slice(1) : MAJ(WORDS[k][1]).slice(1);
        const b = big(`<div class="pic1">${wimg(k)}</div>${m === 'debut' ? `<div class="wline${ar ? ' rtl' : ''}"><span class="hole ltr1">?</span>${word(rest)}</div>` : ''}`, 'duo'); R.stage.append(b);
        const t = choices(R, o.map(lt), g, { cls: 'abc', after: [lid(l), say1(k)], onBad: i => [lid(o[i])], onGood: () => { const w = b.querySelector('.wline'); if (w) { w.innerHTML = word(ar ? arBase(k) : MAJ(WORDS[k][1]), 'done'); jump(w.firstChild); } } });
        return { say: [m === 'debut' ? 'q_debut' : 'q_quelle', say1(k)], short: [say1(k)], good: () => t[g] };
      }
      if (m === 'ass') {
        const parts = k => ar ? [...arBase(k)] : n > 3 ? [...MAJ(WORDS[k][1])] : MAJ(WORDS[k][3]).split('-'), k = fresh(R, wids.filter(x => { const p = parts(x); return new Set(p).size === p.length && (ar ? p.length === (L < 11 ? 3 : L < 19 ? 4 : 5) : n > 3 ? p.length > 2 && p.length < 6 : p.length === n); })), p = parts(k);
        const b = big(`<div class="pic1">${wimg(k)}</div><div class="wline${ar ? ' rtl' : ''}">${p.map(() => '<span class="hole wait sy"></span>').join('')}</div>`, 'duo'); R.stage.append(b);
        const line = b.querySelector('.wline'), ord = shuffle(range(0, p.length - 1)), order = p.map((_, i) => ord.indexOf(i)); if (p.length > 1 && order.every((x, i) => x === i)) { ord.reverse(); order.forEach((_, i) => { order[i] = ord.indexOf(i); }); }
        let c = 0; const fill = i => { const h = line.children[c++]; h.textContent = p[ord[i]]; h.classList.remove('wait'); h.classList.add('full'); };
        const good = inOrder(R, ord.map(i => `<b class="ltr${p[i].length > 2 ? ' lg' : ''}">${p[i]}</b>`), order, { cls: 'abc syl', onStep: fill, after: [say1(k)] }), last = R.stage.querySelectorAll('.syl .tile')[order[p.length - 1]];
        last.addEventListener('click', () => { if (last.dataset.n && c < p.length) { fill(order[p.length - 1]); line.innerHTML = word(ar ? WORDS[k][5] : MAJ(WORDS[k][1]), 'done'); jump(line.firstChild); } });
        return { say: ['q_ass', say1(k)], short: [say1(k)], good };
      }
      const pool1 = wids.filter(k => (ar ? arBase(k) : WORDS[k][1]).length <= (L < 15 ? 5 : 7)), k = fresh(R, pool1), near = L > 13, f0 = first(k), o = shuffle([k, ...words(n - 1, x => near || first(x) !== f0, pool1, [k])]), g = o.indexOf(k);
      if (m === 'mot') { R.stage.append(big(`<div class="pic1">${wimg(k)}</div>`)); const t = choices(R, o.map(x => word(written(x))), g, { cls: 'mots' + (n > 3 ? ' m4' : ''), after: [say1(k)], onBad: i => [say1(o[i])] }); return { say: ['q_mot', say1(k)], short: [say1(k)], good: () => t[g] }; }
      R.stage.append(big(word(written(k), 'xl'), 'lu')); const t = choices(R, o.map(wimg), g, { cls: n < 4 ? 'big' : '', after: [say1(k)], onBad: i => [say1(o[i])] }); return { say: ['q_lire'], always: true, good: () => t[g] };
    }
  },
  langues: {
    w: 'mots', art: ['1f5e3-fe0f', '1f30d'], make(R, L) {
      const A = 'animal', F = 'manger', O = 'objet nature', X = 'animal manger objet nature route corps', [m, n, th] = byL(L, [['ec', 2, A], ['ec', 3, A], ['ec', 3, F], ['parle', 2, A], ['ec', 4, A + F], ['ec', 3, O], ['parle', 2, F], ['ec', 4, O], ['ecrit', 2, A], ['ec', 5, 'route corps nature'], ['parle', 3, O], ['ecrit', 3, F], ['ec', 6, X], ['parle', 3, X], ['ecrit', 3, O], ['ec', 6, X], ['parle', 4, X], ['ecrit', 4, X], ['ec', 8, X], [pick(['ec', 'ecrit']), 6, X]]);
      R.k = 'ec'; const from = wids.filter(k => th.includes(WORDS[k][6])), k = fresh(R, from), o = shuffle([k, ...words(n - 1, () => true, from, [k])]), g = o.indexOf(k), other = '@m_' + k, text = isAr() ? WORDS[k][1] : WORDS[k][5];
      const both = async on => { const N = R.stage.querySelectorAll('.tile'); for (let i = 0; i < Math.min(3, N.length); i++) { if (!on()) return; jump(N[i]); if (!await Snd.say([say1(o[i]), '@m_' + o[i]])) return; await wait(200); } if (on()) await Snd.say(other); };
      if (m === 'parle') { // on voit l'image, les haut-parleurs disent chacun un mot de l'autre langue
        R.stage.append(big(`<div class="pic1">${wimg(k)}</div>`)); const t = choices(R, o.map(() => `<span class="hp">${Art.icon('speaker')}</span>`), g, { cls: 'num hps', after: [say1(k), other], onBad: i => ['@m_' + o[i]] }), go = names(R, t, o.map(x => '@m_' + x)); return { say: ['q_parle', say1(k)], always: true, good: () => t[g], then: go, show: go };
      }
      if (m === 'ecrit') R.stage.append(big(word(text, 'xl'), 'lu'));
      const t = choices(R, o.map(wimg), g, { cls: (m === 'ec' ? 'big ' : '') + (n === 4 && m === 'ec' ? '' : 'n' + n), after: [say1(k), other], onBad: i => [say1(o[i]), '@m_' + o[i]], onGood: b => { if (m === 'ec') b.append(el(`<span class="sous">${word(text)}</span>`)); } });
      return { say: [m === 'ec' ? 'q_lang' : 'q_ecrit', other], short: [other], good: () => t[g], show: both };
    }
  },
  // ===== LA JOURNÉE =====
  emotions: {
    w: 'vie', art: ['1f604', '1f622', '1f621'], make(R, L) {
      const E3 = 'content triste colere', E5 = E3 + ' peur surpris', E7 = E5 + ' fatigue malade', [m, n, set] = byL(L, [['qui', 2, 'content triste'], ['qui', 2, E3], ['qui', 3, E3 + ' peur'], ['meme', 2, E3], ['sent', 2, E3], ['qui', 3, E5], ['meme', 3, E3 + ' peur'], ['sent', 3, E5], ['int', 3, E3], ['qui', 4, E7], ['meme', 3, E5], ['sent', 3, E7], ['int', 4, E3 + ' peur'], ['meme', 4, E5], ['sent', 4, E7], ['qui', 5, E7], ['int', 4, E3 + ' peur'], ['sent', 4, E7], ['meme', 4, E5], [pick(['sent', 'int']), 4, m0(E7)]]);
      R.k = m === 'sent' ? 'sit' : m; const S = set.split(' '), others = (e, c) => { const o = []; for (const x of shuffle(Object.keys(EMO))) if (o.length < c && S.concat(c > S.length - 1 ? Object.keys(EMO) : []).includes(x) && x !== e && ![e, ...o].some(y => pairIn(ENEAR, x, y))) o.push(x); return o; };
      const f = (e, i = -1) => img(i < 0 ? pick(EMO[e][0]) : i < EMO[e][0].length ? EMO[e][0][i] : EMO[e][1]), all = e => EMO[e][0].concat(EMO[e][1] || []);
      if (m === 'int') { const e = fresh(R, S.filter(x => all(x).length >= n - 1), x => 'i' + x), x = others(e, 1)[0], l = sample(all(e), n - 1).map(q => img(q)), g = rnd(n); l.splice(g, 0, f(x)); const t = choices(R, l, g, { cls: 'big n' + n, after: ['em_' + x] }); return { say: ['q_emi'], good: () => t[g] }; }
      if (m === 'sent') {
        const s = fresh(R, Object.keys(STORY).filter(q => S.includes(STORY[q][1])), x => 't' + x), e = STORY[s][1], o = shuffle([e, ...others(e, n - 1)]), g = o.indexOf(e); R.stage.append(big(`<div class="pic1 duo2">${img('1f9d2')}${img(STORY[s][0])}</div>`));
        const t = choices(R, o.map(x => f(x, 0)), g, { after: ['em_' + e], onBad: i => ['em_' + o[i]] }); return { say: ['st_' + s, 'q_sent'], text: voiceText('st_' + s) + ' ' + voiceText('q_sent'), good: () => t[g] };
      }
      const e = fresh(R, S.filter(x => m !== 'meme' || all(x).length > 1), x => m[0] + x), o = shuffle([e, ...others(e, n - 1)]), g = o.indexOf(e); let a = all(e);
      if (m === 'meme') { a = shuffle(a); R.stage.append(big(`<div class="pic1">${img(a[0])}</div>`)); }
      const t = choices(R, o.map(x => x === e && m === 'meme' ? img(a[1]) : f(x)), g, { cls: m === 'qui' || n < 4 ? 'big n' + n : '', after: ['em_' + e], onBad: i => ['em_' + o[i]] });
      return { say: [m === 'meme' ? 'q_meme' : 'q_em_' + e], good: () => t[g] };
    }
  },
  horloge: {
    w: 'vie', art: ['23f0', '2600-fe0f', '1f319'], make(R, L) {
      const [m, n, half] = byL(L, [['quand', 2], ['quand', 3], ['jour', 3], ['lire', 3], ['horl', 2], ['jour', 4], ['lire', 4], ['horl', 3], ['regle'], ['jour', 5], ['lire', 3, 1], ['horl', 3, 1], ['regle'], ['lire', 4, 1], ['jour', 7], ['1h', 3], ['horl', 4, 1], ['lire', 5, 2], ['1h', 4], [pick(['lire', 'horl', '1h']), 4, 2]]);
      R.k = m === 'horl' || m === 'lire' || m === 'regle' ? (half ? 'demie' : 'lire') : m;
      if (m === 'quand') {
        const M = n < 3 ? ['matin', 'nuit'] : Object.keys(MOMENTS), k = fresh(R, Object.keys(DAY).filter(x => M.includes(DAY[x][1]))), g = M.indexOf(DAY[k][1]); R.stage.append(big(`<div class="pic1">${img(DAY[k][0])}</div>`));
        const t = choices(R, M.map(x => img(MOMENTS[x][0])), g, { cls: 'big n' + n, after: ['da_' + k, 'mo_' + DAY[k][1]], onBad: i => ['mo_' + M[i]] }), go = names(R, t, M.map(x => 'mo_' + x)); return { say: ['da_' + k, 'q_quand'], text: voiceText('da_' + k) + ' ' + voiceText('q_quand'), good: () => t[g], then: R.i ? null : go, show: go };
      }
      if (m === 'jour') { // dans l'ordre, du réveil au coucher
        const all = Object.keys(DAY), s = n < 7 ? fresh(R, range(1, 12).map(() => sample(range(1, 5), n - 1 - (n < 5)).concat(n < 5 ? [0, 6] : [6]).sort((a, b) => a - b).slice(0, n)), String) : range(0, 6), o = shuffle(s), good = inOrder(R, o.map(i => img(DAY[all[i]][0])), s.map(i => o.indexOf(i)), { cls: n > 5 ? 'j7' : 'big n' + n, onStep: i => Snd.say('da_' + all[o[i]]), after: ['da_' + all[s[s.length - 1]]] }), t = [...R.stage.querySelectorAll('.tile')], go = names(R, t, o.map(i => 'da_' + all[i])); return { say: ['q_jour'], good, then: go, show: go };
      }
      const times = [].concat(...range(1, 12).map(h => half ? (half > 1 ? [[h, 0], [h, 30]] : [[h, 30], ...(h % 3 ? [] : [[h, 0]])]) : [[h, 0]])), T = fresh(R, m === '1h' ? times.filter(t => !t[1] && (n > 3 || t[0] < 12)) : times, t => m[0] + t), v = t => (t[1] ? 'hd_' : 'h_') + t[0];
      if (m === 'regle') {
        const wrap = el('<div class="side regle"></div>'), h0 = (T[0] + 3 + rnd(6)) % 12 || 12, b = el(`<div class="setc">${clock(h0)}</div>`), hr = b.querySelector('.hr'); wrap.append(big(digital(T[0]), 'dgb'), b); R.stage.append(wrap); let cur = h0;
        const N = range(1, 12).map(i => { const q = el(`<button class="hn" style="left:${50 + 35.5 * Math.sin(i * Math.PI / 6)}%;top:${50 - 35.5 * Math.cos(i * Math.PI / 6)}%" aria-label="${i}"></button>`); q.addEventListener('click', () => { if (R.lock) return; Snd.wake(); cur += ((i - cur % 12) + 18) % 12 - 6; hr.style.transform = `rotate(${cur * 30}deg)`; if (i === T[0]) R.ok(b, [v(T)]); else R.bad(b, ['h_' + i], true); }); b.append(q); return q; });
        return { say: ['q_regle', v(T)], short: [v(T)], good: () => N[T[0] - 1] };
      }
      const A = m === '1h' ? [T[0] % 12 + 1, 0] : T, o = [A]; if (m === '1h') o.push(T); while (o.length < n) { const t = pick(m === '1h' ? times.filter(x => !x[1]) : times); if (!o.some(x => String(x) === String(t))) o.push(t); } const s = m === 'horl' ? shuffle(o) : o.sort((a, b) => a[0] - b[0] || a[1] - b[1]), g = s.indexOf(A);
      if (m === 'horl') { const t = choices(R, s.map(x => clock(...x)), g, { cls: 'big clks n' + n, after: [v(T)], onBad: i => [v(s[i])] }); return { say: ['q_horl', v(T)], text: voiceText(v(T)), good: () => t[g] }; }
      const c = el(`<div class="bigc">${clock(...T)}</div>`); R.stage.append(c);
      const t = choices(R, s.map(x => digital(...x)), g, { cls: 'num hrs', after: [v(A)], onBad: i => [v(s[i])], onGood: () => { if (m === '1h') c.querySelector('.hr').style.transform = `rotate(${T[0] * 30 + 30}deg)`; } });
      return { say: m === '1h' ? [v(T), 'q_1h'] : ['q_heure'], text: m === '1h' ? voiceText(v(T)) + ' ' + voiceText('q_1h') : null, good: () => t[g] };
    }
  },
  marchand: {
    w: 'vie', art: ['1f6d2', '1f34e', '1fa99'], make(R, L) {
      const [m, a, b, c] = byL(L, [['paye', 1, 3, [1]], ['paye', 2, 5, [1]], ['piece', 3], ['cher', 2, 9], ['paye', 3, 6, [1, 2]], ['piece', 4], ['achat', 2, 6], ['paye', 5, 10, [1, 5]], ['cher', 3, 15], ['tot', 2, 6], ['paye', 6, 10, [1, 2, 5]], ['achat', 3, 10], ['rend', 2, 5], ['paye', 11, 15, [1, 2, 5, 10]], ['tot', 5, 10], ['rend', 5, 10], ['cher', 4, 30], ['paye', 14, 20, [1, 2, 5, 10]], ['tot', 8, 15], ['rend', 10, 20]]);
      R.k = m; const item = fresh(R, SHOP);
      if (m === 'piece') { const C = [1, 2, 5, 10].slice(0, a), v = fresh(R, C, x => 'c' + x), o = shuffle(C), g = o.indexOf(v), t = choices(R, o.map(coin), g, { cls: 'big coins', after: ['n' + v], onBad: i => ['n' + o[i]] }); return { say: ['sh_piece', 'n' + v], text: voiceText('sh_piece') + ' ' + v, good: () => t[g] }; }
      if (m === 'cher') { const o = []; while (o.length < a) { const v = 1 + rnd(b); if (!o.some(x => Math.abs(x - v) < (a < 4 ? 2 : 1))) o.push(v); if (a > 3 && o.length === 1 && o[0] < 12) o.pop(); } const g = o.indexOf(Math.max(...o)), it = sample(SHOP, a), t = choices(R, o.map((v, i) => price(it[i], v)), g, { cls: 'big shop n' + a, after: ['n' + o[g]], onBad: i => ['n' + o[i]] }); return { say: ['sh_cher'], good: () => t[g] }; }
      if (m === 'achat') { const v = fresh(R, range(2, b), x => 'a' + x), n = a, o = [1 + rnd(v)]; while (o.length < n) { const q = v + 1 + rnd(5); if (!o.includes(q)) o.push(q); } const s = shuffle(o), g = s.indexOf(o[0]), it = sample(SHOP, n); R.stage.append(big(`<div class="purse">${coins(v)}</div><b class="tot">${v}</b>`, 'pay')); const t = choices(R, s.map((q, i) => price(it[i], q)), g, { cls: 'shop', after: ['n' + o[0], 'sh_merci'], onBad: i => ['n' + s[i]] }); return { say: ['sh_as', 'n' + v, 'sh_achat'], text: voiceText('sh_achat'), always: true, good: () => t[g] }; }
      if (m === 'tot') { const T = fresh(R, range(a, b), x => 't' + x), p = 1 + rnd(T - 1), it = [item, pick(SHOP.filter(x => x !== item))], o = numChoices(T, 4, 2, b + 2), g = o.indexOf(T); R.stage.append(big(`${price(it[0], p)}<i class="op">+</i>${price(it[1], T - p)}`, 'pay')); const t = choices(R, o.map(v => `<b>${v}</b>`), g, { cls: 'num', after: ['n' + T, 'sh_merci'], onBad: i => ['n' + o[i]] }); return { say: ['sh_tot'], good: () => t[g] }; }
      if (m === 'rend') {
        const G = b <= 5 ? 5 : b <= 10 ? pick([5, 10]) : 20, p = fresh(R, range(Math.max(1, G - (b <= 5 ? 4 : 6)), G - 1).map(x => [x, G]))[0], r = G - p, o = numChoices(r, 4, 1, 9), g = o.indexOf(r); R.stage.append(big(`${price(item, p)}<i class="op">→</i><div class="purse">${G === 20 ? coin(10) + coin(10) : coin(G)}</div>`, 'pay'));
        const line = el(`<div class="steps">${range(p, G).map(x => `<b class="${x === p ? 'on' : ''}">${x}</b>`).join('')}</div>`); R.stage.append(line); if (!R.demo && b > 5) line.classList.add('hid');
        const t = choices(R, o.map(v => `<b>${v}</b>`), g, { cls: 'num', after: ['n' + r], onBad: i => { line.classList.remove('hid'); return ['n' + o[i]]; }, onGood: () => line.classList.remove('hid') });
        return { say: ['sh_cout', 'n' + p, 'sh_donne', 'n' + G, 'sh_rend'], text: voiceText('sh_rend'), always: true, good: () => t[g], show: async on => { for (const x of [...line.children].slice(1)) { if (!on()) return; x.classList.add('on'); Snd.play('pop'); jump(x); await wait(550); } } };
      }
      // Payer : on touche les pièces du porte-monnaie, elles s'ajoutent sur le comptoir jusqu'au prix
      const v = fresh(R, range(a, b), x => 'v' + x), bd = big(`${price(item, v)}<i class="op">→</i><div class="purse cpt"></div><b class="tot">0</b>`, 'pay'), tr = bd.querySelector('.cpt'), tt = bd.querySelector('.tot'), row = el('<div class="choices big coins"></div>'); R.stage.append(bd, row); let s = 0;
      const N = c.map(q => { const t = el(`<button class="tile">${coin(q)}</button>`); row.append(t); t.addEventListener('click', () => { if (R.lock) return; Snd.wake(); if (s + q > v) return R.bad(t, null, true); s += q; const k = el(coin(q)); tr.append(k); tr.classList.toggle('many', tr.children.length > 6); const F = centre(t), C = centre(k); k.animate([{ transform: `translate(${F[0] - C[0]}px,${F[1] - C[1]}px) scale(1.6)` }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); tt.textContent = s; jump(tt); pointAt(null); N.forEach(x => x.classList.remove('glow')); if (s === v) { tt.classList.add('ok1'); R.ok(bd, ['n' + v, 'sh_merci']); } else { Snd.play('star', s % 4); if (!R.demo) Snd.say('n' + s); } }); return t; });
      return { say: ['sh_cout', 'n' + v, 'sh_paye'], text: voiceText('sh_paye'), always: true, good: () => { const q = c.slice().reverse().find(x => s + x <= v); return N[c.indexOf(q)]; } };
    }
  },
  // ===== FORMES ET CHEMIN =====
  formes: {
    w: 'logique', art: ['1f4d0', '1f536', '1f535'], make(R, L) {
      const [m, n, x] = byL(L, [['fo', 3], ['tan', 0], ['foo', 3], ['moi', 2], ['puz', 2, 1], ['fo', 4, 1], ['tan', 1], ['moi', 3], ['puz', 2, 2], ['cof', 5], ['pie', 3], ['tan', 2], ['tou', 3], ['fo', 6, 1], ['puz', 3, 2], ['cof', 8], ['moi', 4], ['tou', 4], ['tan', 3], ['puz', 3, 3]]);
      R.k = m; const K = Object.keys(SHAPES), easy = K.slice(0, 6), far = (k, c, from) => { const o = []; for (const q of shuffle(from)) if (o.length < c && q !== k && (L > 5 || ![k, ...o].some(y => pairIn(SHNEAR, q, y)))) o.push(q); return o; };
      if (m === 'fo') { const S = x ? K : easy, k = fresh(R, S), o = shuffle([k, ...far(k, n - 1, S)]), g = o.indexOf(k), col = shuffle(TINT), t = choices(R, o.map((q, i) => shp(q, col[i])), g, { cls: 'big n' + n, after: ['fo_' + k], onBad: i => ['fo_' + o[i]] }); return { say: ['q_fo', 'fo_' + k], short: ['fo_' + k], always: false, text: voiceText('fo_' + k), good: () => t[g] }; }
      if (m === 'foo') { const S = Object.keys(LOOKS), k = fresh(R, S), o = shuffle([k, ...far(k, n - 1, S)]), g = o.indexOf(k); R.stage.append(big(`<div class="pic1">${shp(k)}</div>`)); const t = choices(R, o.map(q => img(pick(LOOKS[q]))), g, { after: ['fo_' + k] }); return { say: ['q_foo', 'fo_' + k], short: ['fo_' + k], good: () => t[g] }; }
      if (m === 'cof') {
        const S = ['rond', 'carre', 'triangle', 'etoile', 'coeur'], k = fresh(R, S), v = fresh(R, range(2, n), q => 'n' + q), rest = sample(S.filter(q => q !== k), L > 12 ? 3 : 2), list = shuffle([...Array(v).fill(k), ...range(1, L > 12 ? 8 : 5).map(i => rest[i % rest.length])]), bd = el('<div class="board area"></div>'), hit = [];
        scatter(list.length, 116, 40, 17).forEach((p, i) => { const e = placed(p, shp(list[i], pick(TINT), L > 12 && list[i] !== 'rond' ? rnd(4) * 12 : 0)); bd.append(e); if (list[i] === k) hit.push(e); }); const wrap = el('<div class="side cofs"></div>'); wrap.append(big(shp(k), 'refs')); R.stage.append(bd); const o = numChoices(v, 4, 1, n + 1), g = o.indexOf(v), t = choices(R, o.map(q => `<b>${q}</b>`), g, { cls: 'num', after: ['n' + v], onBad: i => ['n' + o[i]], parent: wrap }); R.stage.append(wrap);
        return { say: ['fo_' + k, 'q_cof'], text: voiceText('q_cof'), always: true, good: () => t[g], count: () => hit };
      }
      if (m === 'tou') { // petites figures en carrés : la même tournée, contre d'autres figures (jamais le simple reflet)
        const F = ['11,10,10', '11,11,10', '10,11,01', '111,010', '1111', '111,100', '110,011,001', '101,111', '010,111,010'], turn = s => { const a = s.split(','); return range(0, a[0].length - 1).map(c => a.map(r => r[c]).reverse().join('')).join(','); }, flip = s => s.split(',').map(r => [...r].reverse().join('')).join(','), all = s => { const o = [s]; for (let i = 0; i < 3; i++) o.push(turn(o[i])); return o; };
        const cells = (s, c) => { const a = s.split(','), w = a[0].length, h = a.length, z = 88 / Math.max(w, h, 3); return `<svg class="shp" viewBox="0 0 100 100"><g transform="translate(${50 - w * z / 2} ${50 - h * z / 2})">${a.map((r, y) => [...r].map((v, q) => +v ? `<rect x="${q * z + 1}" y="${y * z + 1}" width="${z - 2}" height="${z - 2}" rx="4" fill="${c}"/>` : '').join('')).join('')}</g></svg>`; };
        const s = fresh(R, F.slice(0, -1).filter(q => q !== '1111')), c = pick(TINT), good = turn(turn(turn(s))) === s ? turn(s) : pick(all(s).slice(1).filter(q => q !== s)), o = []; for (const q of shuffle(F)) if (o.length < n - 1 && !all(s).includes(q) && !all(flip(s)).includes(q) && !o.some(y => all(y).includes(q))) o.push(q); const l = shuffle([good, ...o]), g = l.indexOf(good); R.stage.append(big(`<div class="pic1">${cells(s, c)}</div>`)); const t = choices(R, l.map(q => cells(q, c)), g, {}); return { say: ['q_tou'], good: () => t[g] };
      }
      if (m === 'moi' || m === 'pie') {
        const e = fresh(R, PICS), o = shuffle([e, ...sample(PICS.filter(q => q !== e), n - 1)]), h = m === 'moi'; let g = o.indexOf(e), r = rnd(2), q = rnd(2);
        const bd = big(h ? `<div class="half">${crop(e, 0, 0, 2, 1, 19).replace('width:calc(var(--u)*38);height:calc(var(--u)*19)', 'width:calc(var(--u)*38);height:calc(var(--u)*38)')}</div><div class="half hole">?</div>` : range(0, 3).map(i => i === r * 2 + q ? '<div class="qrt hole">?</div>' : `<div class="qrt">${crop(e, i % 2, i >> 1, 2, 2, 19)}</div>`).join(''), h ? 'halves' : 'qrts'); R.stage.append(bd);
        const P = h ? o.map(z => `<div class="half">${crop(z, 1, 0, 2, 1, 19).replace('width:calc(var(--u)*38);height:calc(var(--u)*19)', 'width:calc(var(--u)*38);height:calc(var(--u)*38)')}</div>`) : shuffle(range(0, 3)).sort((a, b) => (b === r * 2 + q) - (a === r * 2 + q)).slice(0, n).map(i => [i, `<div class="qrt">${crop(e, i % 2, i >> 1, 2, 2, 19)}</div>`]);
        let html = P; if (!h) { const s = shuffle(P); g = s.findIndex(z => z[0] === r * 2 + q); html = s.map(z => z[1]); }
        const t = choices(R, html, g, { cls: h ? 'hv' : 'qv', onGood: () => { const H = bd.querySelector('.hole'); H.outerHTML = html[g]; bd.classList.add('fini'); } }); return { say: [h ? 'q_moi' : 'q_pie'], good: () => t[g] };
      }
      if (m === 'puz') { const e = fresh(R, PICS), z = Math.min(56 / x, 60 / n, 28), g = fit(R, z * n, z * x, range(0, n * x - 1).map(i => ({ k: i, x: i % n * z, y: Math.floor(i / n) * z, w: z, h: z, html: crop(e, i % n, Math.floor(i / n), n, x, z) })), 'puz'); const b = R.stage.querySelector('.fitb'); b.prepend(el(`<div class="ghost">${`<img class="e" src="img/${e}.webp" alt="">`}</div>`)); return { say: ['q_puz'], good: g }; }
      const f = fresh(R, [['maison', 'glace'], ['maison', 'glace', 'sapin', 'bateau'], ['bateau', 'fusee', 'camion', 'poisson'], ['camion', 'chateau', 'bonhomme', 'fusee', 'poisson']][n]), kinds = [...new Set(FIGS[f].map(p => p[0] + p[3] + p[4]))], cs = shuffle(TINT);
      return { say: ['q_tan'], good: fit(R, 60, 60, FIGS[f].map(p => { const k = p[0] + p[3] + p[4]; return { k, x: p[1], y: p[2], w: p[3], h: p[4], ghost: pc(p[0], '#dcd7f7'), html: pc(p[0], cs[kinds.indexOf(k) % cs.length]) }; }), 'tan') };
    }
  },
  robot: {
    w: 'logique', art: ['1f98a', '1f353', '27a1-fe0f'], rounds: L => L < 9 ? 5 : 4, make(R, L) {
      const [m, W, H, nb, star, lo, hi] = byL(L, [['pas', 4, 1, 0, 0, 2, 3], ['pas', 4, 2, 0, 0, 2, 3], ['pas', 4, 3, 2, 0, 3, 4], ['prog', 4, 1, 0, 0, 2, 3], ['prog', 4, 2, 0, 0, 3, 4], ['pas', 5, 3, 4, 0, 4, 6], ['prog', 4, 3, 2, 0, 3, 4], ['pas', 5, 3, 3, 1, 4, 7], ['prog', 5, 3, 3, 0, 4, 5], ['prog', 5, 3, 5, 0, 5, 6], ['pas', 6, 4, 8, 1, 6, 9], ['prog', 5, 3, 3, 1, 4, 6], ['prog', 5, 4, 6, 0, 5, 7], ['prog', 5, 4, 7, 1, 5, 7], ['pas', 7, 4, 11, 1, 8, 12], ['prog', 6, 4, 8, 0, 6, 8], ['prog', 6, 4, 8, 1, 6, 9], ['prog', 6, 4, 10, 0, 7, 9], ['prog', 7, 4, 10, 1, 7, 10], ['prog', 7, 4, 12, 1, 8, 10]]);
      R.k = m; const N = W * H, prog = m === 'prog'; let st, end, sg, wall, len, tries = 0;
      const total = (p, got) => got || sg < 0 ? route(W, H, wall, p, end) : (() => { const a = route(W, H, wall.concat(end), p, sg), b = route(W, H, wall, sg, end); return a && b && a.concat(b); })();
      do { const s = sample(range(0, N - 1), nb + 3); st = s[0]; end = s[1]; sg = star ? s[2] : -1; wall = s.slice(3); const r = total(st, !star); len = r ? r.length : 0; } while (++tries < 4000 && (len < lo || len > hi || (L < 6 && DIRS.r[0] && st % W > end % W)));
      const z = Math.min((prog ? 51 : 58) / H, 82 / W, 20), wrap = el('<div class="side rob"></div>'), bd = el(`<div class="board rgrid" style="--z:${z};grid-template-columns:repeat(${W},auto)">${range(0, N - 1).map(i => `<div class="rc${wall.includes(i) ? ' w' : ''}">${wall.includes(i) ? img(i % 3 ? '1f332' : '1faa8') : i === end ? img('1f353') : i === sg ? img('2b50') : ''}</div>`).join('')}</div>`), fx = el(`<div class="walk">${img('1f98a')}</div>`);
      bd.append(fx); const side = el('<div class="cmd"></div>'), list = prog ? el('<div class="prg"></div>') : null, pad = el('<div class="dpad"></div>'); side.append(pad); const lft = el('<div class="cmd"></div>'); if (list) lft.append(list); lft.append(bd); wrap.append(lft, side); R.stage.append(wrap);
      let pos = st, got = !star, run = false, P = []; const cells = [...bd.querySelectorAll('.rc')];
      const place = (p, anim = true) => { fx.style.transition = anim ? '' : 'none'; fx.style.transform = `translate(calc(var(--u)*${(p % W) * (z + 1)}),calc(var(--u)*${Math.floor(p / W) * (z + 1)}))`; }; place(st, false);
      const next = (p, k) => { const x = p % W + DIRS[k][0], y = Math.floor(p / W) + DIRS[k][1], q = y * W + x; return x < 0 || y < 0 || x >= W || y >= H || wall.includes(q) ? -1 : q; };
      const land = () => { cells[pos].classList.add('vu'); if (pos === sg && !got) { got = true; const s = cells[sg].querySelector('img'); if (s) s.style.opacity = 0; burst(cells[sg], 10, 16); Snd.play('star', 2); } else Snd.play('tap'); return pos === end && got; };
      const home0 = () => { pos = st; got = !star; place(st); cells.forEach(c => c.classList.remove('vu')); if (star) cells[sg].querySelector('img').style.opacity = ''; };
      const bump = k => { const [dx, dy] = DIRS[k]; fx.firstChild.animate([{ transform: 'none' }, { transform: `translate(${dx * 30}%,${dy * 30}%)` }, { transform: 'none' }], { duration: 300 }); };
      const draw = () => { if (list) list.innerHTML = range(0, Math.max(hi, P.length) - 1).map(i => `<i class="${P[i] ? 'on' : ''}">${P[i] ? arrow(P[i]) : ''}</i>`).join(''); };
      const done1 = () => { cells[end].querySelector('img').style.opacity = 0; R.ok(cells[end]); };
      const B = {}; for (const k of ['u', 'l', 'r', 'd']) {
        const b = B[k] = el(`<button class="fle a-${k}">${arrow(k)}</button>`); pad.append(b); b.addEventListener('click', () => {
          if (R.lock || run) return; Snd.wake(); pointAt(null); Object.values(B).forEach(x => x.classList.remove('glow'));
          if (prog) { if (P.length >= hi + 2) return Snd.play('bad'); P.push(k); Snd.play('pop'); draw(); return; }
          const q = next(pos, k); if (q < 0) { bump(k); return R.bad(b, ['ro_bum'], true); } pos = q; place(pos); if (land()) done1();
        });
      }
      if (prog) {
        B.go = el(btn('play', 'go rgo', 'Démarrer')); B.un = el(btn('back', 'run', 'Effacer')); pad.append(B.go); pad.append(B.un); draw();
        B.un.addEventListener('click', () => { if (R.lock || run) return; Snd.wake(); B.un.classList.remove('glow'); P.pop(); Snd.play('tap'); draw(); });
        B.go.addEventListener('click', async () => {
          if (R.lock || run || !P.length) return; Snd.wake(); run = true; pointAt(null); B.go.classList.remove('glow'); home0(); let won = false, hit = false; const I = list.children;
          for (let i = 0; i < P.length; i++) { await wait(430); if (R.dead || !bd.isConnected) return; I[i].classList.add('now'); const q = next(pos, P[i]); if (q < 0) { bump(P[i]); hit = true; await wait(350); break; } pos = q; place(pos); if (land()) { won = true; break; } }
          await wait(380); if (R.dead || !bd.isConnected) return; run = false; if (won) return done1(); R.bad(bd, hit ? ['ro_bum'] : null, true); P = []; draw(); home0();
        });
      }
      const good = () => {
        if (!prog) return B[total(pos, got)[0]]; if (run) return null; let p = st, g2 = !star; for (const k of P) { p = next(p, k); if (p < 0) return B.un; if (p === sg) g2 = true; if (p === end && g2) return B.go; } const r = total(p, g2); return !r || P.length + r.length > hi + 2 ? B.un : r.length ? B[r[0]] : B.go;
      };
      return { say: [star ? 'ro_star' : 'ro_go', prog ? 'ro_prog' : null].filter(Boolean), short: null, good };
    }
  }
});
// Un mot modèle en haut, plusieurs images en bas : laquelle commence (ou finit) pareil ?
function versus(R, q, a, b, rest) {
  const o = shuffle([b, ...rest]), g = o.indexOf(b), r = big(`<div class="pic1">${wimg(a)}</div>`); R.stage.append(r); r.addEventListener('click', () => { if (!R.lock) { jump(r); Snd.say(say1(a)); } });
  const t = choices(R, o.map(wimg), g, { cls: o.length < 4 ? 'big' : 'n' + o.length, after: [say1(a), say1(b)], onBad: i => [say1(o[i])] }), go = names(R, t, o.map(say1)); return { say: [q, say1(a)], short: [say1(a)], good: () => t[g], then: go, show: go };
}
// Une somme en pièces, les plus grosses d'abord
const coins = v => { let h = ''; for (const c of [10, 5, 2, 1]) while (v >= c) { h += coin(c); v -= c; } return h; };
const m0 = x => x;
