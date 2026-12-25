/* Écrans, déroulement des parties, récompenses, espace parents. */
const WORLDS = {
  mots: { name: 'Mots', ar: 'الْكَلِمَات', a: '#8fd0ff', b: '#2f86e8', art: ['1f4d6', '1f442', '1f981'], games: ['sons', 'lettres', 'langues'] },
  maths: { name: 'Nombres', ar: 'الْأَرْقَام', a: '#ffc56e', b: '#f58a1f', art: ['1f9ee', '1f34e', '1f682'], games: ['compte', 'compare', 'train', 'calcul', 'fois', 'trouvex'] },
  logique: { name: 'Énigmes', ar: 'الْأَلْغَاز', a: '#b79bff', b: '#7a55f0', art: ['1f9e9', '1f4a1', '1f50d'], games: ['suite', 'intrus', 'memo', 'formes', 'robot', 'sudoku'] },
  couleurs: { name: 'Couleurs', ar: 'الْأَلْوَان', a: '#ff9fcf', b: '#ee4f9c', art: ['1f3a8', '1f388', '1f308'], games: ['ballons', 'melange', 'tri', 'simon'], labo: true },
  animaux: { name: 'Animaux', ar: 'الْحَيَوَانَات', a: '#8fe08a', b: '#2fae5f', art: ['1f981', '1f418', '1f992'], games: ['ombre', 'cri', 'repas', 'maison'] },
  vie: { name: 'Ma journée', ar: 'يَوْمِي', a: '#ffa79b', b: '#e8513f', art: ['23f0', '1f604', '1f6d2'], games: ['emotions', 'horloge', 'marchand'] }
};
const gameName = g => L(...DATA.TITLES[g]), worldName = w => L(w.name, w.ar);
const AVATARS = ['lion', 'panda', 'lapin', 'chat', 'tigre', 'grenouille', 'chien', 'koala', 'singe', 'souris', 'ours', 'manchot'];
const starsHtml = (n, of = 3) => range(1, of).map(i => img('2b50', i <= n ? '' : 'dim')).join('');
const btn = (ic, cls = '', label = '') => `<button class="btn ${cls}" aria-label="${label}">${Art.icon(ic)}</button>`;
const X = `<button class="btn x" aria-label="Fermer">${Art.icon('close')}</button>`;
const animalsMax = Object.keys(ANIMALS).length;
let greeted = false;

// ---- Accueil / profils ----
// En arabe les lettres sont liées : on colore par mot, jamais lettre par lettre
const titleHtml = () => {
  const sp = (t, i) => `<span data-c="${t}" style="--i:${i};--c:${CONF[i % 7]}">${t}</span>`;
  return isAr() ? sp('سفاري', 2) + '<br>' + sp('الأذكياء', 0) : [...'Safari'].map(sp).join('') + '<br>' + [...'Malin'].map((c, i) => sp(c, i + 3)).join('');
};
const langHtml = () => `<div class="langs"><button data-l="fr" class="${isAr() ? '' : 'on'}">Français</button><button data-l="ar" class="${isAr() ? 'on' : ''}">العربية</button></div>`;
function splash() {
  const s = el(`<div class="center"><div class="title">${titleHtml()}</div>
    <div class="crew">${['1f418', '1f981', '1f98a', '1f43c', '1f992'].map((e, i) => img(e, 'c' + i)).join('')}</div>${btn('play', 'go huge', 'Jouer')}${langHtml()}</div>`);
  s.querySelectorAll('[data-l]').forEach(b => tap(b, () => { setLang(b.dataset.l); greeted = false; splash(); Snd.say('title'); }));
  tap(s.querySelector('.btn'), () => { Store.d.profiles.length === 1 ? home() : Store.d.profiles.length ? profiles() : newProfile(); });
  show(s, { bg: 'home' });
}
function profiles() {
  const s = el(`<div class="center"><div class="who"></div></div>`), w = s.firstChild;
  Store.d.profiles.forEach((p, i) => { const b = el(`<button class="avatar">${img(face(p.av))}<span class="pill">${img('2b50')}${p.stars}</span></button>`); tap(b, () => { Store.d.cur = i; Store.save(); home(); }); w.append(b); });
  if (Store.d.profiles.length < 4) w.append(tap(el(`<button class="avatar add">${Art.icon('plus')}</button>`), newProfile));
  show(s, { bg: 'home', back: splash }); Snd.say('who');
}
function newProfile() {
  const s = el(`<div class="center"><div class="avgrid"></div></div>`);
  AVATARS.forEach((a, i) => s.firstChild.append(tap(el(`<button class="tile" style="animation-delay:${i * .04}s">${img(face(a))}</button>`), async ev => {
    if (s.dataset.done) return; s.dataset.done = 1; ev.currentTarget.classList.add('good'); burst(ev.currentTarget); Snd.play('good'); Store.add(a);
    await Snd.say('a_' + a); if (s.isConnected) home();
  })));
  show(s, { bg: 'home', back: Store.d.profiles.length ? profiles : splash }); Snd.say('pick');
}
const gaugeHtml = () => { const p = Store.p, n = Store.need(); return `<div class="gauge"><div class="bar"><i style="width:${Math.min(100, p.gauge / n * 100)}%"></i>${range(1, n).map(i => img('2b50', i <= p.gauge ? '' : 'dim')).join('')}</div>${img('1f381', 'gift')}</div>`; };

function home() {
  if (overtime()) return;
  const p = Store.p;
  const s = el(`<div class="home"><div class="top"><button class="avatar mini">${img(face(p.av))}</button><span class="pill big">${img('2b50')}${p.stars}</span><span class="grow"></span><button class="btn soft" aria-label="Parents">${img('2699-fe0f')}<b>${L('Parents', 'الْوَالِدَان')}</b></button></div>
    <div class="isles"></div><div class="bottom"><button class="fox">${img('1f98a')}</button><button class="big3 defi${defiDone() ? ' fait' : ''}"><span class="cof">${img('1f3af')}${range(0, 2).map(i => img('2b50', defiDone() ? '' : 'dim')).join('')}</span><b>${L('Défi', 'التَّحَدِّي')}</b></button>${gaugeHtml()}<button class="big3 pk">${img('1f3de-fe0f')}<b>${L('Parc', 'الْحَدِيقَة')}</b></button><button class="big3 al">${img(face(p.owned[p.owned.length - 1]))}<b>${p.owned.length}/${animalsMax}</b></button></div></div>`);
  Object.keys(WORLDS).forEach((k, i) => {
    const w = WORLDS[k], n = w.games.reduce((t, g) => t + Store.game(g).lvl, 0), crown = w.games.every(g => Store.game(g).lvl >= 5);
    const b = el(`<button class="island" style="--i:${i}"><div class="ia">${w.art.map((e, j) => img(e, 'a' + j)).join('')}${crown ? img('1f451', 'crown') : ''}</div>${Art.island(w.a, w.b)}<span class="tag" style="--b:${w.b}">${worldName(w)}</span><span class="prog"><i style="width:${n / (w.games.length * LMAX) * 100}%"></i></span></button>`);
    s.querySelector('.isles').append(tap(b, () => world(k)));
  });
  tap(s.querySelector('.avatar'), profiles); tap(s.querySelector('.soft'), gate); tap(s.querySelector('.defi'), defi); tap(s.querySelector('.pk'), park); tap(s.querySelector('.al'), album);
  tap(s.querySelector('.fox'), ev => { jump(ev.currentTarget); Snd.say('hello3'); });
  show(s, { bg: 'home', back: () => 'exit' });
  if (!greeted) { Snd.say(p.stars ? 'hello2' : 'hello1'); greeted = true; }
}
function world(k) {
  if (overtime()) return;
  const w = WORLDS[k], s = el(`<div class="world"><div class="top">${btn('home', '', 'Accueil')}<span class="grow"></span><span class="pill big">${img('2b50')}${Store.p.stars}</span></div><div class="cards c${w.games.length + (w.labo ? 1 : 0)}"></div></div>`);
  if (w.labo) { const c = el(labCard(w)); s.querySelector('.cards').append(tap(c, labo)); hear(c, 'g_atelier'); }
  // Le jeu conseillé est le moins avancé de l'île : il brille doucement
  const tip = w.games.reduce((a, g) => Store.game(g).lvl < Store.game(a).lvl ? g : a);
  w.games.forEach((g, i) => {
    const G = GAMES[g], st = Store.game(g);
    const c = el(`<button class="gcard${g === tip ? ' tip' : ''}" data-g="${g}" style="--a:${w.a};--b:${w.b};animation-delay:${i * .08}s"><div class="ga ${G.row ? 'row' : 'n' + G.art.length}">${G.art.map((e, j) => e === 'ABC' ? `<b class="abcg">${L('A<i>a</i>', 'أ<i>ب</i>')}</b>` : img(e, 'g' + j + (G.sil ? ' sil' : ''))).join('')}${G.sil ? img(G.art[0], 'g9') : ''}</div><span class="dit" aria-label="Écouter">${Art.icon('speaker')}</span><b>${gameName(g)}</b><div class="lv"><span><i style="width:${(st.lvl - 1) / (LMAX - 1) * 100}%"></i></span><em>${st.lvl}</em></div></button>`);
    s.querySelector('.cards').append(tap(c, () => play(g))); hear(c, 'g_' + g);
  });
  tap(s.querySelector('.btn'), home); show(s, { bg: k, back: home }); Snd.say('w_' + k);
}
// Petit haut-parleur d'une carte : dit le nom du jeu sans l'ouvrir
const hear = (card, id) => card.querySelector('.dit').addEventListener('click', ev => { ev.stopPropagation(); Snd.wake(); jump(card.querySelector('.ga')); Snd.say(id); });

// ---- Défi du jour : trois questions prises dans trois îles différentes, surtout là où l'enfant réussit le moins ----
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const defiDone = () => Store.p.defi === dayKey();
function defiPlan() {
  const list = [].concat(...Object.keys(WORLDS).map(w => WORLDS[w].games.filter(g => !GAMES[g].rounds && g !== 'simon').map(g => { const st = Store.game(g); return { w, g, lv: Math.max(1, st.lvl - 1), n: st.played ? st.first / Math.max(1, st.total) + st.lvl / 40 + Math.random() * .15 : .75 + Math.random() * .3 }; })));
  const o = []; for (const x of list.sort((a, b) => a.n - b.n)) if (o.length < 3 && !o.some(y => y.w === x.w)) o.push(x); return shuffle(o).map(x => [x.g, x.lv]);
}
function defi() {
  if (defiDone()) { jump(document.querySelector('.defi')); return Snd.say('df_done'); }
  play('defi', defiPlan());
}
function defiEnd() {
  const p = Store.p; p.defi = dayKey(); const a = draw(); if (a) p.owned.push(a); else p.stars += 5; Store.save();
  if (a) gift(a, home, 'df_ok'); else { home(); rain(); Snd.play('win'); }
}

// ---- Une partie ----
function play(id, plan) { // plan (défi du jour) : [[jeu, niveau], …], une question chacun
  if (overtime()) return;
  let G = GAMES[plan ? plan[0][0] : id], st = Store.game(plan ? plan[0][0] : id); const L = st.lvl, total = plan ? plan.length : G.rounds ? G.rounds(L) : 5, quit = () => plan ? home() : world(G.w);
  const s = el(`<div class="game${plan ? ' ladefi' : ''}"><div class="top">${btn('back', '', 'Retour')}<div class="dots">${range(1, total).map(() => `<i>${img('2b50')}</i>`).join('')}</div><span class="lvb">${plan ? img('1f3af') : st.lvl}</span><button class="ask">${Art.icon('speaker')}<span></span></button></div><div class="stage"></div><button class="fox">${img('1f98a')}</button></div>`);
  const fox = s.querySelector('.fox'), dots = s.querySelector('.dots').children; let q, errs = 0, wrong = 0, first = 0, idle, idleN = 0, prev, praise = shuffle(range(1, 8));
  const R = {
    stage: s.querySelector('.stage'), st, i: 0, lock: true, dead: false,
    async ok(node, after) {
      if (R.lock) return; R.lock = true; clearTimeout(idle); pointAt(null);
      if (!errs) first++;
      Snd.play('good'); burst(node); jump(fox); s.classList.add('yes'); fly('2b50', node, dots[R.i]).then(() => { if (!R.dead) dots[R.i].classList.add('on'); });
      if (!praise.length) praise = shuffle(range(1, 8));
      const t = wait(1100); await wait(380); if (R.dead) return;
      await Snd.say([...(after || []), !after || R.i % 2 === 0 ? 'ok' + praise.pop() : null]); await t; await R.hold; R.hold = null; await wait(350);
      if (R.dead) return; s.classList.remove('yes');
      if (plan) { st.total++; st.first += errs ? 0 : 1; }
      if (++R.i < total) next(); else if (plan) defiEnd(); else finish(id, G, st, first, wrong, total);
    },
    miss() { errs++; wrong++; },
    // Erreur : jamais de punition, on encourage puis on montre la réponse
    async bad(node, extra, keep, quiet) {
      R.miss(); Snd.play('bad'); node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); if (!keep) node.classList.add('off');
      const help = errs >= 2 && !quiet, n = errs; arm();
      await Snd.say([...(extra || []), help ? 'hint' : 'no' + (1 + rnd(4))]);
      if (help && !R.dead && !R.lock && n === errs) hint();
    }
  };
  const hint = () => { const g = q.good(); if (g) { g.classList.add('glow'); pointAt(g); } };
  const ask = () => Snd.say(q.say);
  // Sans réponse : on répète la question, puis on aide
  const arm = () => { clearTimeout(idle); if (!q.noIdle) idle = setTimeout(() => { if (R.dead || R.lock || document.hidden) return; if (idleN++ % 2) hint(); else { jump(fox); ask(); } arm(); }, 14000); };
  // Mini-leçon : à la première rencontre d'une notion, le renard explique et fait un exemple, puis c'est à l'enfant
  let skip = null;
  async function lesson(lv) {
    const D = { stage: R.stage, st: {}, i: 0, lock: false, dead: false, demo: true, done: false, ok(n, after) { D.lock = D.done = true; pointAt(null); Snd.play('good'); burst(n); D.end = Promise.all([Snd.say(after || []), D.hold]); }, bad() {}, miss() {} };
    const on = () => !D.dead && !R.dead && D.stage.isConnected, stop = () => { D.dead = true; Snd.stop(); };
    R.stage.replaceChildren(); const e = GAMES[id].make(D, lv); s.classList.add('lesson'); R.k = D.k; skip = stop;
    s.querySelector('.ask span').textContent = voiceText('l_show');
    const line = `l_${id}_${D.k}`;
    await wait(300); jump(fox); await Snd.say(['l_show', ...e.say]);
    if (on() && DATA.VOICE[line]) { s.querySelector('.ask span').textContent = voiceText(line); jump(fox); await Snd.say([line]); }
    if (on() && e.auto) { await e.auto(on); if (on()) D.done = true; }
    else {
      if (on() && e.show) await e.show(on);
      if (on() && e.count) { let c = e.from || 1; for (const n of [...e.count()].slice(0, 20)) { if (!on()) break; if (e.clic) { n.click(); await wait(720); } else { jump(n); await Snd.say(['n' + c++]); } } }
      for (let k = 0; k < 14 && on() && !D.done; k++) { const g = e.good(); if (!g) { if (k > 11) break; await wait(500); continue; } pointAt(g); await wait(900); if (!on()) break; g.classList.contains('bwrap') ? g.dispatchEvent(new PointerEvent('pointerdown')) : g.click(); pointAt(null); await wait(650); }
    }
    if (on() && D.end) await D.end; pointAt(null); D.dead = true; skip = null; if (R.dead) return;
    const seen = st.seen || (st.seen = []); if (!seen.includes(D.k)) seen.push(D.k); Store.save();
    await wait(300); if (R.dead) return; s.querySelector('.ask span').textContent = voiceText('l_toi'); jump(fox); await Snd.say('l_toi'); s.classList.remove('lesson');
  }
  // Quelle notion ce niveau contient-il ? (question fabriquée à blanc)
  const notion = lv => { const T = { stage: el('<div></div>'), st: {}, i: 0, lock: true, ok() {}, bad() {}, miss() {} }; GAMES[id].make(T, lv); return T.k; };
  async function next() {
    clearTimeout(idle); R.lock = true;
    // Première question : petite révision du niveau d'avant
    const lv = plan ? plan[R.i][1] : R.i === 0 && L > 1 && total >= 5 ? L - 1 : L;
    if (plan) { id = plan[R.i][0]; G = GAMES[id]; st = R.st = Store.game(id); if ($bg.dataset.t !== G.w) { $bg.dataset.t = G.w; $bg.innerHTML = Art.bg(G.w); } if (!R.i) { await Snd.say('df_go'); if (R.dead) return; } }
    if ((plan || R.i < 2) && !(st.seen || []).includes(notion(lv))) { await lesson(lv); if (R.dead) return; }
    R.stage.replaceChildren(); errs = 0; idleN = 0; q = GAMES[id].make(R, lv); R.lock = false; arm();
    s.querySelector('.ask span').textContent = (q.text || voiceText(q.say[0])).replace(/ ([!?])/g, '\u00a0$1');
    const key = q.text || q.say[0], same = prev === key && R.i > 1 && !q.text && !plan; prev = key;
    const me = R.i; if (!same || q.always) await Snd.say(q.say); else if (q.short) await Snd.say(q.short); if (!R.dead && me === R.i && q.then) q.then();
  }
  R.stage.addEventListener('pointerdown', () => { if (!R.lock) { idleN = 0; pointAt(null); arm(); } });
  const again = () => { if (skip) return skip(); if (R.lock) return; jump(fox); ask().then(() => { if (!R.dead && q.then) q.then(); }); };
  s.addEventListener('click', ev => { if (skip && ev.isTrusted && !ev.target.closest('.btn')) skip(); }); // toucher l'écran passe la leçon
  tap(fox, again, true); tap(s.querySelector('.ask'), again, true); tap(s.querySelector('.btn'), quit);
  show(s, { bg: G.w, back: quit, onLeave: () => { R.dead = true; clearTimeout(idle); } });
  next();
}

async function finish(id, G, st, first, wrong, total) {
  const stars = wrong <= 1 ? 3 : wrong <= total ? 2 : 1, p = Store.p, up = (stars === 3 || (stars === 2 && st.near)) && st.lvl < LMAX; // niveau suivant : très bien réussi, ou bien réussi deux fois
  st.played++; st.stars += stars; st.first += first; st.total += total; st.near = !up && stars === 2; if (up) st.lvl++; else if (stars === 1 && st.lvl > 1) st.lvl--;
  const before = p.gauge, need = Store.need(); p.stars += stars; p.gauge += stars; let prize = null;
  if (p.gauge >= need) { p.gauge -= need; prize = draw(); if (prize) p.owned.push(prize); }
  Store.save();
  const s = el(`<div class="center end"><div class="three">${range(0, 2).map(i => `<span class="slot s${i}">${img('2b50', 'dim')}</span>`).join('')}</div><div class="eg"><div class="fox2">${img('1f98a')}</div><div class="gauge"><div class="bar"><i style="width:${before / need * 100}%"></i>${range(1, need).map(i => img('2b50', i <= before ? '' : 'dim')).join('')}</div>${img('1f381', 'gift')}</div></div><div class="lvup">${up ? `<b>${st.lvl - 1}</b><i></i>` : ''}<b class="now">${st.lvl}</b></div><div class="acts hid">${btn('home', '', 'Accueil')}${btn('play', 'go', 'Rejouer')}</div></div>`);
  let dead = false; show(s, { bg: G.w, back: () => world(G.w), onLeave: () => { dead = true; } });
  Snd.play('win'); rain(); await wait(500);
  for (let i = 0; i < stars; i++) { if (dead) return; const x = s.querySelector('.s' + i); x.innerHTML = img('2b50', 'got'); Snd.play('star', i); burst(x, 14, 20); await wait(420); }
  if (dead) return; const talk = Snd.say(['end' + stars, up ? 'level' : null]);
  const gs = s.querySelectorAll('.bar img');
  for (let i = 0; i < stars && before + i < need; i++) { await fly('2b50', s.querySelector('.s' + i), gs[before + i], 500); if (dead) return; gs[before + i].classList.remove('dim'); s.querySelector('.bar i').style.width = (before + i + 1) / need * 100 + '%'; Snd.play('star', i); }
  await talk; if (dead) return;
  if (prize) return gift(prize, () => done(id, G)); 
  s.querySelector('.acts').classList.remove('hid'); const b = s.querySelectorAll('.btn'); tap(b[0], () => world(G.w)); tap(b[1], () => play(id));
}
function done(id, G) { overtime() || world(G.w); }
// Tirage d'un nouvel animal ; les légendaires arrivent plus tard
function draw() {
  const own = Store.p.owned, left = Object.keys(ANIMALS).filter(a => !own.includes(a)); if (!left.length) return null;
  const common = left.filter(a => !LEGEND.includes(a)), leg = left.filter(a => LEGEND.includes(a));
  return leg.length && (!common.length || (own.length >= 12 && Math.random() < .15)) ? pick(leg) : pick(common);
}
function gift(a, then, line = 'gift') {
  const s = el(`<div class="center giftbox"><div class="rays"></div><button class="present">${img('1f381')}</button></div>`), b = s.querySelector('.present'); let dead = false, n = 0;
  show(s, { bg: 'nuit', back: () => { then(); }, onLeave: () => { dead = true; } }); Snd.say(line);
  const point = setTimeout(() => { if (!dead && !n) pointAt(b); }, 3500);
  b.addEventListener('click', async () => {
    if (n >= 3) return; n++; Snd.wake(); pointAt(null); clearTimeout(point);
    if (n < 3) { Snd.play('shake'); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg) scale(1.05)' }, { transform: 'rotate(10deg) scale(1.1)' }, { transform: 'rotate(0)' }], { duration: 320 }); burst(b, 6, 24); return; }
    Snd.play('open'); burst(b, 50, 50); rain(); s.classList.add('opened'); b.innerHTML = img(face(a));
    await Snd.say(['newa', 'a_' + a, 'f_' + a, Store.p.owned.length === animalsMax ? 'all' : null]); if (dead) return;
  });
  const c = tap(el(btn('check', 'go okb', 'Continuer')), () => then()); s.append(c);
}

// ---- Collection ----
function album() {
  const own = Store.p.owned, s = el(`<div class="album"><div class="top">${btn('home', '', 'Accueil')}<span class="grow"></span><span class="pill big">${img('1f43e')}${own.length}/${animalsMax}</span></div><div class="shelf">${Object.keys(ANIMALS).map(a => `<button class="stk ${own.includes(a) ? (LEGEND.includes(a) ? 'leg' : '') : 'no'}" data-a="${a}">${img(face(a), own.includes(a) ? '' : 'sil')}</button>`).join('')}</div></div>`);
  s.querySelectorAll('.stk').forEach(b => tap(b, () => { jump(b.firstChild); own.includes(b.dataset.a) ? sheet(b.dataset.a) : Snd.say('locked'); }));
  tap(s.querySelector('.btn'), home); show(s, { bg: 'animaux', back: home }); Snd.say('album');
}
function sheet(a) {
  const m = el(`<div class="modal"><div class="sheet">${X}<div class="pic">${img(face(a))}</div><div class="txt"><h2>${animalText(a)[0]}</h2><p>${animalText(a)[1]}</p><button class="btn go">${Art.icon('speaker')}</button></div></div></div>`), say = () => { jump(m.querySelector('img')); Snd.say(['a_' + a, CRIES[a] ? 'snd:' + CRIES[a] : null, 'f_' + a]); };
  const old = backAction, close = () => { m.remove(); backAction = old; Snd.stop(); }; backAction = close;
  m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('.x')) close(); }); tap(m.querySelector('.btn'), say, true); $app.firstChild.append(m); say();
}

// ---- Parc : bac à sable avec les animaux gagnés ----
function park() {
  if (overtime()) return;
  const p = Store.p, s = el(`<div class="park"><div class="field"></div><div class="top">${btn('home', '', 'Accueil')}</div><div class="tray">${p.owned.slice().reverse().map(a => `<div class="ti" data-a="${a}">${img(body(a))}</div>`).join('')}${DECOR.map(e => `<div class="ti" data-e="${e}">${img(e)}</div>`).join('')}</div></div>`);
  const field = s.querySelector('.field'), tray = s.querySelector('.tray');
  const put = (it, isNew) => {
    const n = el(`<div class="pk-i">${img(it.a ? body(it.a) : it.e)}</div>`), lay = () => { const k = (it.e && /1f333|1f332|1f334|1f3e1|1f3f0|1f308/.test(it.e) ? 1.6 : 1) * (.65 + it.y * .75); n.style.cssText = `left:${it.x * 100}%;top:${it.y * 100}%;--k:${k};z-index:${Math.round(it.y * 1000)}`; };
    lay(); field.append(n); if (isNew) { burst(n, 10, 16); Snd.play('pop'); }
    drag(n, {
      onTap: () => { jump(n.firstChild); if (it.a) Snd.say(['a_' + it.a, CRIES[it.a] ? 'snd:' + CRIES[it.a] : null]); else Snd.play('pop'); },
      onMove: (x, y) => tray.classList.toggle('bin', x != null && inside(tray, x, y)),
      onDrop: (x, y) => {
        if (inside(tray, x, y)) { p.park.splice(p.park.indexOf(it), 1); Store.save(); Snd.play('whoosh'); n.remove(); return true; }
        const [cx, cy] = centre(n), r = field.getBoundingClientRect(); it.x = clamp((cx - r.left) / r.width, .03, .97); it.y = clamp((cy - r.top) / r.height, .42, .95); n.style.transform = ''; lay(); Store.save(); Snd.play('tap'); return true;
      }
    });
  };
  const add = (t, x, y) => { if (p.park.length >= 40) return Snd.play('bad'); const it = { x, y }; if (t.dataset.a) it.a = t.dataset.a; else it.e = t.dataset.e; p.park.push(it); Store.save(); put(it, true); if (it.a) Snd.say('a_' + it.a); };
  tray.querySelectorAll('.ti').forEach(t => {
    const im = t.firstChild; let ghost = null;
    drag(im, { onTap: () => add(t, .15 + Math.random() * .7, .5 + Math.random() * .3), onMove: (x, y) => { // la barre défile et coupe ses images : on déplace une copie au-dessus de tout
        if (x == null) { if (ghost) ghost.remove(); ghost = null; im.style.opacity = ''; return; }
        if (!ghost) { ghost = el(img(t.dataset.a ? body(t.dataset.a) : t.dataset.e, 'conf')); ghost.style.cssText = `width:${U * 20}px;height:${U * 20}px`; $fx.append(ghost); im.style.opacity = .25; }
        ghost.style.left = x - U * 10 + 'px'; ghost.style.top = y - U * 12 + 'px'; },
      onDrop: (x, y) => { if (inside(tray, x, y)) return false; const r = field.getBoundingClientRect(); im.style.transform = ''; add(t, clamp((x - r.left) / r.width, .03, .97), clamp((y - r.top) / r.height, .42, .95)); return true; } });
  });
  show(s, { bg: 'parc', back: home }); p.park.forEach(i => put(i)); tap(s.querySelector('.btn'), home);
  Snd.say(p.owned.length > 1 ? 'park' : ['park', 'parkempty']);
}

// ---- Espace parents ----
function gate(ok) {
  const a = 6 + rnd(4), b = 6 + rnd(4), then = typeof ok === 'function' ? ok : parents, old = backAction; let v = '';
  const m = el(`<div class="modal"><div class="sheet code">${X}<h2>${L('Espace parents', 'رُكْنُ الْوَالِدَيْن')}</h2><p class="calcq">${a} × ${b} = <b>?</b></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button>${n}</button>`).join('')}</div></div></div>`), out = m.querySelector('.calcq b');
  const close = () => { m.remove(); backAction = old; }; backAction = close; m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('.x')) close(); });
  m.querySelectorAll('.keys button').forEach(k => tap(k, () => { v += k.textContent; out.textContent = v; if (v.length < 2) return; if (+v === a * b) { m.remove(); backAction = old; then(); } else { v = ''; out.textContent = '?'; Snd.play('bad'); } }));
  $app.firstChild.append(m); Snd.say('parents');
}
// Mise à jour : le téléphone cherche, télécharge et vérifie (Updater.java) ; ici on affiche où il en est
const maj = { etat: '', pc: 0, v: null };
const majText = () => ({
  cherche: L('Recherche d’une mise à jour…', 'جارٍ البحث عن تحديث…'), rien: L('Vous avez la dernière version.', 'لديكم أحدث إصدار.'),
  trouve: maj.v ? L(`Nouvelle version ${maj.v.name} : ${(maj.v.notes || {}).fr || ''}`, `الإصدار الجديد ${maj.v.name}: ${(maj.v.notes || {}).ar || ''}`) : '', charge: L(`Téléchargement : ${maj.pc} %`, `جارٍ التنزيل: ${maj.pc}٪`).replace('٪', '%'),
  permission: L('Autorisez « Safari Malin » à installer des applications, puis revenez ici.', 'اسمحوا للتطبيق بتثبيت التطبيقات، ثم عودوا إلى هنا.'), pret: L('Touchez « Mettre à jour » dans la fenêtre d’Android.', 'اضغطوا على «تحديث» في نافذة أندرويد.'),
  reseau: L('Pas de connexion à Internet. Réessayez plus tard.', 'لا يوجد اتصال بالإنترنت. حاولوا لاحقًا.'), abime: L('Le fichier reçu est incomplet. Réessayez dans quelques minutes.', 'الملف غير مكتمل. حاولوا بعد بضع دقائق.')
}[maj.etat] || '');
const esc = t => t.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const majInner = () => `<p>${L('Version installée', 'الإصدار الحالي')} : <b>${esc(window.Maj.version())}</b></p><p class="majt">${esc(majText())}</p>${maj.etat === 'charge' ? `<div class="majb"><i style="width:${maj.pc}%"></i></div>` : ''}`;
const majHtml = () => window.Maj ? `<h2>${L('Mise à jour', 'التحديث')}</h2><div class="maj ${maj.etat}"><div class="majx">${majInner()}</div><button class="majgo" data-maj>${majBtn()}</button></div>` : '';
const majBtn = () => ['trouve', 'permission', 'pret'].includes(maj.etat) ? L('Installer la mise à jour', 'تثبيت التحديث') : L('Chercher une mise à jour', 'البحث عن تحديث');
window.onMaj = (etat, x) => {
  maj.etat = etat; if (etat === 'trouve') maj.v = x; maj.pc = etat === 'charge' ? +x || 0 : 0;
  const n = document.querySelector('.maj'); if (n) { n.className = 'maj ' + etat; n.querySelector('.majx').innerHTML = majInner(); n.querySelector('.majgo').textContent = majBtn(); }
};
function parents() {
  const d = Store.d, t = Store.today(), s = el('<div class="parents"></div>');
  const draw = () => {
    const p = Store.p; s.innerHTML = `<div class="top">${btn('home', '', 'Accueil')}<h1>${L('Espace parents', 'رُكْنُ الْوَالِدَيْن')}</h1></div><div class="pbody">
      <section>${majHtml()}<h2>${L('Réglages', 'الإعدادات')}</h2><label>${L('Langue', 'اللغة')}${langHtml()}</label><label>${L('Musique de fond', 'الموسيقى')}<button class="sw ${d.music ? 'on' : ''}" data-m></button></label>
      <div class="opt"><span>${L('Temps de jeu par jour', 'مدة اللعب في اليوم')}</span><div class="seg">${[0, 10, 15, 20, 30, 45].map(m => `<button data-t="${m}" class="${d.limit === m ? 'on' : ''}">${m ? m + L(' min', ' د') : L('Libre', 'حرّة')}</button>`).join('')}</div></div>
      <p>${L("Temps joué aujourd'hui", 'مدة اللعب اليوم')} : <b>${Math.round(t.sec / 60)} ${L('min', 'د')}</b></p>
      <h2>${L('Joueurs', 'اللاعبون')}</h2><div class="pl-row">${d.profiles.map((q, i) => `<button class="avatar mini ${i === d.cur ? 'on' : ''}" data-p="${i}">${img(face(q.av))}</button>`).join('')}</div>
      <button class="danger" data-del>${L('Supprimer ce joueur', 'حذف هذا اللاعب')}</button></section>
      <section class="wide"><h2>${L('Progression', 'التقدّم')}</h2><table><tr><th>${L('Jeu', 'اللعبة')}</th><th>${L('Niveau', 'المستوى')}</th><th>${L('Parties', 'المرات')}</th><th>${L('Réussi du premier coup', 'صحيح من أول مرة')}</th></tr>${Object.values(WORLDS).map(w => `<tr class="wr"><td colspan="4" style="color:${w.b}">${worldName(w)}</td></tr>` + w.games.map(g => { const x = Store.game(g); return `<tr><td>${gameName(g)}</td><td><div class="seg nv"><button data-g="${g}" data-v="-1">−</button><b>${x.lvl}</b><button data-g="${g}" data-v="1">+</button></div></td><td>${x.played}</td><td>${x.total ? Math.round(x.first / x.total * 100) + ' %' : '–'}</td></tr>`; }).join('')).join('')}</table>
      <p class="cred">${L('Le jeu fonctionne sans Internet, sans publicité et sans collecte de données. Internet sert seulement à chercher les mises à jour, ici.', 'تعمل اللعبة بدون إنترنت وبدون إعلانات وبدون جمع للبيانات. يُستخدم الإنترنت هنا فقط للبحث عن التحديثات.')}<br>Images : Fluent Emoji (Microsoft, MIT). Polices : Fredoka, Baloo Bhaijaan 2 (OFL). Cris : enregistrements Freesound (CC0 / CC-BY), voir CREDITS.md dans le projet.</p></section></div>`;
    const keep = f => ev => { const y = s.querySelector('.wide').scrollTop; f(ev); Store.save(); draw(); s.querySelector('.wide').scrollTop = y; };
    tap(s.querySelector('.btn'), () => Store.p ? home() : splash());
    const mj = s.querySelector('[data-maj]'); if (mj) tap(mj, () => { const go = maj.etat === 'trouve' || maj.etat === 'permission' || maj.etat === 'pret'; onMaj(go ? 'charge' : 'cherche', 0); go ? window.Maj.install() : window.Maj.check(); });
    tap(s.querySelector('[data-m]'), keep(() => { d.music = !d.music; Snd.setMusic(d.music); }));
    s.querySelectorAll('[data-l]').forEach(b => tap(b, keep(() => setLang(b.dataset.l))));
    s.querySelectorAll('[data-t]').forEach(b => tap(b, keep(() => { d.limit = +b.dataset.t; t.extra = 0; })));
    s.querySelectorAll('[data-p]').forEach(b => tap(b, keep(() => { d.cur = +b.dataset.p; })));
    s.querySelectorAll('[data-g]').forEach(b => tap(b, keep(() => { const g = Store.game(b.dataset.g); g.lvl = clamp(g.lvl + +b.dataset.v, 1, LMAX); })));
    const del = s.querySelector('[data-del]'); tap(del, () => { if (!del.dataset.ok) { del.dataset.ok = 1; del.textContent = L('Toucher encore pour tout effacer', 'اضغط مرة أخرى للحذف'); return; } d.profiles.splice(d.cur, 1); d.cur = 0; Store.save(); d.profiles.length ? draw() : splash(); });
  };
  draw(); show(s, { bg: 'home', back: home });
  if (window.Maj && !['charge', 'trouve', 'permission', 'pret'].includes(maj.etat)) { onMaj('cherche'); window.Maj.check(); }
}
// Limite de temps quotidienne : vérifiée entre deux activités, jamais au milieu d'une partie
function overtime() {
  const t = Store.today(), l = Store.d.limit; if (!l || t.sec < (l + t.extra) * 60) return false;
  const s = el(`<div class="center sleepy">${img('1f98a')}<button class="btn soft corner" aria-label="Parents">${img('2699-fe0f')}<b>${L('Parents', 'الْوَالِدَان')}</b></button></div>`);
  tap(s.querySelector('.btn'), () => gate(() => { t.extra = Math.ceil(t.sec / 60) - l + 10; Store.save(); home(); }));
  show(s, { bg: 'nuit', back: () => 'exit' }); Snd.say('pause'); return true;
}
setInterval(() => { if (document.hidden || !Store.p) return; const t = Store.today(); t.sec++; if (t.sec % 10 === 0) Store.save(); }, 1000);

// ---- Liens avec Android ----
window.onAndroidBack = () => (backAction ? backAction() : 'exit') === 'exit' ? 'exit' : 'ok';
window.onAndroidPause = () => { Store.save(); Snd.pause(); };
window.onAndroidResume = () => { if (Snd.state) Snd.wake(); };
document.addEventListener('visibilitychange', () => document.hidden ? window.onAndroidPause() : window.onAndroidResume());
document.addEventListener('contextmenu', e => e.preventDefault());
Snd.setMusic(Store.d.music); if (!Store.d.lang) Store.d.lang = /^ar/i.test(navigator.language) ? 'ar' : 'fr';
applyLang();
splash();
