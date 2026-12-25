/* Outils communs : DOM, hasard, sauvegarde, effets, glisser-déposer. */
const { LAB, ANIMALS, EXTRA, LEGEND, COLORS, MIXES, TRIPLES, NEAR, COUNT, FOODS, MEALS, HABITATS, HNEAR, CRIES, SORT, CATS, KIN, DECOR } = DATA;
const $app = document.getElementById('app'), $bg = document.getElementById('bg'), $fx = document.getElementById('fx');
// Anciennes versions du moteur web d'Android (avant 2020)
if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function (...n) { this.textContent = ''; this.append(...n); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const img = (e, cls = '') => `<img class="e ${cls}" src="img/${e}.webp" alt="" draggable="false">`;
const face = id => (ANIMALS[id] || EXTRA[id])[0];
const body = id => ANIMALS[id][3] || ANIMALS[id][0];

// ---- Unité d'affichage : --u = 1/90 de la hauteur ou 1/160 de la largeur ----
let U = 4;
function resize() {
  const s = getComputedStyle(document.documentElement), sl = parseFloat(s.getPropertyValue('--sl')) || 0, sr = parseFloat(s.getPropertyValue('--sr')) || 0;
  U = Math.min((innerWidth - sl - sr) / 160, innerHeight / 90);
  document.documentElement.style.setProperty('--u', U + 'px');
  // Écran 16:9 : on réserve une colonne au renard pour qu'il ne couvre pas les réponses
  document.documentElement.classList.toggle('tight', (innerWidth - sl - sr) / U < 184 && innerHeight / U < 108);
}
addEventListener('resize', resize); resize();
// Appelé par Android : marges de l'encoche, en pixels CSS
window.setInsets = (l, r) => { const d = document.documentElement.style; d.setProperty('--sl', l + 'px'); d.setProperty('--sr', r + 'px'); resize(); };

// ---- Sauvegarde ----
const Store = (() => {
  const KEY = 'safari-malin';
  let d;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!d || !Array.isArray(d.profiles)) d = { profiles: [], cur: 0, music: true, limit: 0, day: {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  return {
    d, save,
    get p() { return d.profiles[d.cur]; },
    add(av) { d.profiles.push({ av, stars: 0, gauge: 0, owned: [av], park: [], games: {} }); d.cur = d.profiles.length - 1; save(); },
    game(id, p = d.profiles[d.cur]) { return p.games[id] || (p.games[id] = { lvl: 1, stars: 0, played: 0, first: 0, total: 0 }); },
    need(p = d.profiles[d.cur]) { return p.owned.length < 5 ? 3 : p.owned.length < 16 ? 5 : 6; },
    today() { const k = new Date().toDateString(); if (d.day.k !== k) d.day = { k, sec: 0, extra: 0 }; return d.day; }
  };
})();

// ---- Langue : L('texte français', 'texte arabe') ----
const isAr = () => Store.d.lang === 'ar';
const L = (fr, ar) => isAr() ? ar : fr;
const voiceText = id => (isAr() ? DATA.AR.VOICE : DATA.VOICE)[id];
const animalText = a => isAr() ? DATA.AR.ANIMALS[a] : ANIMALS[a].slice(1, 3);
function setLang(l) { Store.d.lang = l; Store.save(); applyLang(); }
function applyLang() { document.documentElement.lang = isAr() ? 'ar' : 'fr'; document.documentElement.classList.toggle('ar', isAr()); Snd.setLang(isAr() ? 'ar' : 'fr'); }

// ---- Écrans ----
let cleanup = null, backAction = null;
function show(node, { bg, back = null, onLeave = null } = {}) {
  if (cleanup) { const c = cleanup; cleanup = null; c(); }
  Snd.stop(); $fx.innerHTML = '';
  if (bg && $bg.dataset.t !== bg) { $bg.dataset.t = bg; $bg.innerHTML = Art.bg(bg); }
  node.classList.add('screen'); $app.replaceChildren(node);
  cleanup = onLeave; backAction = back;
}
// Bouton : réagit au toucher, avec son
function tap(node, fn, silent) {
  node.addEventListener('click', ev => { Snd.wake(); if (!silent) Snd.play('tap'); fn(ev); });
  return node;
}

// ---- Effets ----
const centre = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
const CONF = ['#ff5a5f', '#ffd93b', '#3fa2ff', '#4fd06b', '#a56bff', '#ff94c9', '#ff9d3c'];
function burst(node, n = 22, spread = 28) {
  const [x, y] = Array.isArray(node) ? node : centre(node);
  for (let i = 0; i < n; i++) {
    const star = i % 5 === 0, s = U * (star ? 5 : 1.4 + Math.random() * 1.6), a = Math.random() * 6.28, d = U * spread * (.35 + Math.random() * .75);
    const p = el(star ? img('2b50') : '<i></i>');
    p.className = 'conf'; p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${star ? s : s * (Math.random() < .5 ? 1 : .6)}px;` + (star ? '' : `background:${pick(CONF)};border-radius:${Math.random() < .5 ? '50%' : '20%'}`);
    $fx.append(p);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rnd(400)}deg)`, opacity: 1, offset: .55, easing: 'ease-in' },
      { transform: `translate(${dx * 1.15}px,${dy + U * 24}px) rotate(${rnd(700)}deg)`, opacity: 0 }], { duration: 900 + rnd(500), easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => p.remove();
  }
}
function rain() {
  for (let i = 0; i < 46; i++) {
    const p = el('<i class="conf"></i>'), s = U * (1.6 + Math.random() * 1.6);
    p.style.cssText = `left:${Math.random() * 100}%;top:-5%;width:${s}px;height:${s * .7}px;background:${pick(CONF)}`; $fx.append(p);
    p.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 40 * U}px,${innerHeight * 1.15}px) rotate(${rnd(1400)}deg)` }],
      { duration: 1800 + rnd(1700), delay: rnd(900), easing: 'linear', fill: 'backwards' }).onfinish = () => p.remove();
  }
}
// Fait voler une image d'un élément vers un autre
function fly(e, from, to, dur = 650) {
  const [x, y] = centre(from), [X, Y] = centre(to), s = U * 9, n = el(img(e, 'conf'));
  n.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px`; $fx.append(n);
  const a = n.animate([{ transform: 'scale(.3)' }, { transform: `translate(${(X - x) * .4}px,${(Y - y) * .5 - U * 14}px) scale(1.4)`, offset: .5 }, { transform: `translate(${X - x}px,${Y - y}px) scale(.6)` }], { duration: dur, easing: 'ease-in-out' });
  return new Promise(r => { a.onfinish = () => { n.remove(); r(); }; });
}
function pointAt(node) {
  document.querySelectorAll('.hand').forEach(h => h.remove());
  if (!node || !node.isConnected) return;
  const [x, y, , h] = centre(node), n = el(img('1f446', 'hand'));
  n.style.left = x - U * 5 + 'px'; n.style.top = Math.min(y + h * .22, innerHeight - U * 13) + 'px'; $fx.append(n);
}
const jump = n => n && n.animate([{ transform: 'none' }, { transform: 'translateY(-18%) scale(1.08,1.1)', offset: .35 }, { transform: 'scale(1.1,.88)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });

// ---- Glisser-déposer. onDrop(x, y) renvoie true si le dépôt est accepté. ----
function drag(node, { can = () => true, onDrop, onTap, onMove }) {
  let id = null, sx, sy, moved, ok;
  const end = ev => {
    if (ev.pointerId !== id) return; id = null; node.classList.remove('drag');
    if (!ok) return;
    if (ev.type === 'pointercancel') { node.style.transform = ''; if (onMove) onMove(null); return; }
    if (!moved) { node.style.transform = ''; if (onTap) onTap(); return; }
    if (!onDrop(ev.clientX, ev.clientY)) {
      const from = node.style.transform; node.style.transform = '';
      node.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }
    if (onMove) onMove(null);
  };
  node.addEventListener('pointerdown', ev => {
    if (id !== null) return; Snd.wake(); id = ev.pointerId; sx = ev.clientX; sy = ev.clientY; moved = false; ok = can();
    if (ok) try { node.setPointerCapture(id); } catch (e) {}
  });
  node.addEventListener('pointermove', ev => {
    if (ev.pointerId !== id || !ok) return; const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < U * 2) return;
    if (!moved) { moved = true; node.classList.add('drag'); try { node.setPointerCapture(id); } catch (e) {} }
    node.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`; if (onMove) onMove(ev.clientX, ev.clientY);
  });
  node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
}
const inside = (n, x, y, m = 0) => { const r = n.getBoundingClientRect(); return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
