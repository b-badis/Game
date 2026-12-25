/* Atelier libre : verser, mélanger au doigt, découvrir. Chaque couleur trouvée reste dans le carnet et peut être rejouée. */
const LABPOTS = Object.keys(LAB.pots), labKey = d => d.slice().sort((a, b) => LABPOTS.indexOf(a) - LABPOTS.indexOf(b)).join('');
// Couleurs à découvrir, avec leur recette la plus courte
const LABGOALS = (() => { const o = {}; Object.keys(LAB.mix).sort((a, b) => a.length - b.length).forEach(k => { const c = LAB.mix[k]; if (!o[c] && !Object.values(LAB.pots).includes(c)) o[c] = k; }); return o; })();
const labFound = () => { const p = Store.p; return p.lab || (p.lab = {}); };
const labVoice = k => {
  const c = LAB.mix[k], src = [...new Set(k)].map(x => LAB.pots[x]);
  if (src.length === k.length && DATA.VOICE['r_l_' + k]) return 'r_l_' + k;
  if (k.length === 2 && src.length === 2 && MIXES.some(m => m[2] === c && src.includes(m[0]) && src.includes(m[1]))) return 'r_m_' + c;
  return 'c_' + c;
};
const labCard = w => { const n = Object.keys(labFound()).length, t = Object.keys(LABGOALS).length; return `<button class="gcard labo" style="--a:${w.a};--b:${w.b}"><div class="ga n1">${img('1f3a8', 'g0')}<i class="d1"></i><i class="d2"></i><i class="d3"></i></div><span class="dit" aria-label="Écouter">${Art.icon('speaker')}</span><b>${L('Mon atelier', 'مَرْسَمِي')}</b><div class="lv"><span><i style="width:${n / t * 100}%"></i></span><em>${n}</em></div></button>`; };

function labo() {
  if (overtime()) return;
  const goals = Object.keys(LABGOALS), found = labFound();
  const s = el(`<div class="game labs"><div class="top">${btn("back", "back", "Retour")}<span class="pill big cnt"></span><button class="ask">${Art.icon('speaker')}<span></span></button></div>
    <div class="lstage"><div class="recipe"></div><div class="lvat"></div><div class="carnet">${goals.map(c => `<button data-c="${c}"></button>`).join('')}</div></div>
    <div class="pots">${LABPOTS.map(k => `<button class="tile" data-k="${k}">${Art.jar(LAB.pots[k])}</button>`).join('')}<button class="btn again" aria-label="Recommencer">${Art.icon('again')}</button></div></div>`);
  const v = Vat(), pots = {}, rec = s.querySelector('.recipe'), ask = s.querySelector('.ask span'); s.querySelector('.lvat').append(v.node);
  let drops = [], done = false, busy = false, hand = null, dead = false, told = 0, tip, line = 'lab_go', run = 0;
  const tell = id => { line = id; ask.textContent = voiceText(id).replace(/ ([!?])/g, '\u00a0$1'); };
  const count = () => { s.querySelector('.cnt').innerHTML = `${img('1f3a8')}${Object.keys(found).length}/${goals.length}`; };
  const cell = c => { const b = s.querySelector(`.carnet [data-c=${c}]`); b.className = found[c] ? 'ok' : ''; b.innerHTML = found[c] ? Art.splash(paintOf(c)) : '?'; return b; };
  const recipe = () => { rec.innerHTML = !drops.length ? '<u>?</u><i>+</i><u>?</u>' : drops.map(k => Art.jar(LAB.pots[k])).join('<i>+</i>') + (done ? `<div class="res"><i>=</i>${Art.splash(paintOf(LAB.mix[labKey(drops)]))}</div>` : ''); };
  const dropHand = () => { if (hand) { hand.off(); hand = null; } clearTimeout(tip); pointAt(null); };
  const empty = () => { dropHand(); drops = []; done = false; v.clear(); recipe(); };
  const guide = () => { clearTimeout(tip); tip = setTimeout(() => { if (!dead && hand) { pointAt(v.node); tip = setTimeout(() => { if (!dead && hand) hand.auto(); }, 9000); } }, 5000); };
  async function add(k) {
    if (drops.length === 3 || (done && drops.length === 1 && drops[0] === k)) empty(); // bassine pleine : on repart à zéro
    dropHand(); busy = true; drops.push(k); done = false; recipe(); const me = ++run;
    await v.pour(LAB.pots[k], pots[k].firstChild); if (dead || me !== run) return; busy = false;
  }
  function ready() { // la peinture est versée : à l'enfant de mélanger
    const key = labKey(drops), c = LAB.mix[key], me = run;
    if (new Set(key).size === 1) { tell('c_' + c); Snd.say('c_' + c); done = drops.length > 1 || done; return; }
    hand = v.hand(paintOf(c), () => { if (!dead && me === run) mixed(key, c); }); tell('lab_stir'); if (told++ < 2) Snd.say('lab_stir'); guide();
  }
  async function mixed(key, c) {
    dropHand(); done = true; recipe(); Snd.play('good'); burst(v.node, 26, 34); const said = labVoice(key), isNew = c in LABGOALS && !found[c]; tell(said);
    if (isNew) { found[c] = key; Store.p.stars++; Store.save(); count(); const b = cell(c); b.classList.add('new'); jump(b); fly('2b50', v.node, b); }
    await Snd.say([said, isNew ? (goals.every(g => found[g]) ? 'lab_all' : 'lab_new') : null]);
    if (isNew && !dead && goals.every(g => found[g])) { Snd.play('win'); rain(); }
  }
  // Rejouer une recette du carnet, comme un petit film
  async function replay(c) {
    const key = found[c]; empty(); const me0 = run;
    for (const k of key) { if (dead || run !== me0 + drops.length) return; await add(k); if (dead) return; }
    busy = true; const me = run; tell(labVoice(key)); await v.stir(paintOf(c), 1700); if (dead || me !== run) return; busy = false; mixed(key, c);
  }
  LABPOTS.forEach(k => { pots[k] = s.querySelector(`[data-k=${k}]`); pots[k].addEventListener('click', async () => { if (busy) return; Snd.wake(); s.querySelectorAll('.pots .glow').forEach(x => x.classList.remove('glow')); const me = run + 1; await add(k); if (!dead && me === run && !busy) ready(); }); });
  goals.forEach(c => { cell(c); s.querySelector(`.carnet [data-c=${c}]`).addEventListener('click', () => {
    if (busy) return; Snd.wake(); if (found[c]) return void replay(c);
    // Pas encore trouvée : les pots à utiliser s'illuminent
    Snd.play('tap'); if (drops.length) empty(); Object.keys(pots).forEach(k => pots[k].classList.toggle('glow', LABGOALS[c].includes(k)));
  }); });
  tap(s.querySelector('.again'), () => { if (busy) return; run++; Snd.stop(); empty(); });
  tap(s.querySelector('.ask'), () => Snd.say(line), true); tap(s.querySelector('.back'), () => world('couleurs'));
  recipe(); count(); tell('lab_go'); show(s, { bg: 'couleurs', back: () => world('couleurs'), onLeave: () => { dead = true; clearTimeout(tip); } });
  Snd.say('lab_go').then(() => { if (!dead && !drops.length) pointAt(pots.R); });
}
