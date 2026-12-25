/* Bassine de peinture animée : on verse, les couleurs restent séparées, puis tournent en spirale jusqu'à la couleur obtenue. */
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const paintOf = c => COLORS[c] || LAB.colors[c] || c; // nom de couleur ou [ , clair, foncé]
const Vat = (() => {
  const N = 88, H = N / 2, RAD = [], ANG = [], TAU = Math.PI * 2, WHITE = [226, 234, 247];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = (x + .5 - H) / H, b = (y + .5 - H) / H; RAD.push(Math.hypot(a, b)); ANG.push(Math.atan2(b, a) + Math.PI); }
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  return () => {
    const node = el(`<div class="vat"><canvas width="${N}" height="${N}"></canvas><i class="shine"></i><svg class="spoon" viewBox="0 0 40 120"><path d="M17 74h6l3-66q0-6-6-6t-6 6Z" fill="#c98a4b"/><ellipse cx="20" cy="92" rx="15" ry="22" fill="#dda362"/><ellipse cx="20" cy="93" rx="9.5" ry="15" fill="#c98a4b"/></svg></div>`);
    const cv = node.querySelector('canvas'), cx = cv.getContext('2d'), im = cx.createImageData(N, N), spoon = node.querySelector('.spoon');
    let lay = [], k = 0, goal = null, grow = 1, turn = 0, job = 0, finger = 0, stirring = false;
    // Couleur au point (rayon r, angle a) pour une liste de couches ; soft = flou des frontières
    const at = (list, a, soft) => {
      if (list.length === 1) return list[0].c;
      const W = list.reduce((t, l) => t + l.w, 0); let s = 0, R = 0, G = 0, B = 0, u = a / TAU % 1, from = 0; if (u < 0) u++;
      for (const l of list) { const half = l.w / W / 2; let d = Math.abs(u - from - half); if (d > .5) d = 1 - d; from += half * 2; const v = clamp((half - d) / soft + .5, 0, 1); s += v; R += l.c[0] * v; G += l.c[1] * v; B += l.c[2] * v; }
      return s ? [R / s, G / s, B / s] : list[0].c;
    };
    const draw = () => {
      const d = im.data, m = smooth((k - .4) / .6), tw = k * 13, soft = .02 + .5 * k * k, old = lay.slice(0, -1);
      let from = 0; const W = lay.reduce((t, l) => t + l.w, 0) || 1; old.forEach(l => { from += l.w / W; });
      const mid = (from + .5 * (lay.length ? lay[lay.length - 1].w : 0) / W) * TAU - Math.PI, one = lay.length < 2, px = one ? 0 : Math.cos(mid) * .5, py = one ? 0 : Math.sin(mid) * .5;
      for (let i = 0; i < N * N; i++) {
        const r = RAD[i], j = i * 4; if (r > 1) { d[j + 3] = 0; continue; }
        let c = WHITE; const a = ANG[i] + turn - tw * (1.1 - r);
        if (lay.length) {
          let inn = true;
          if (grow < 1) { const x = (i % N + .5 - H) / H - px, y = (Math.floor(i / N) + .5 - H) / H - py; inn = Math.hypot(x, y) + .06 * Math.sin(5 * Math.atan2(y, x)) < grow * 1.75; }
          c = inn ? at(lay, a, soft) : old.length ? at(old, a, soft) : WHITE;
          if (goal && m) c = [0, 1, 2].map(q => c[q] * (1 - m) + goal[q] * m);
        }
        const e = r > .9 ? 1 - (r - .9) * 1.6 : 1; d[j] = c[0] * e; d[j + 1] = c[1] * e; d[j + 2] = c[2] * e; d[j + 3] = r > .97 ? (1 - r) * 8500 : 255;
      }
      cx.putImageData(im, 0, 0);
    };
    const live = id => id === job && node.isConnected;
    // Fait avancer une animation ; s'arrête si l'écran change ou si une autre commence
    const run = (ms, fn) => new Promise(res => {
      const id = ++job, t0 = performance.now();
      const step = t => { if (!live(id)) return res(false); const p = clamp((t - t0) / ms, 0, 1); fn(p); draw(); p < 1 ? requestAnimationFrame(step) : res(true); };
      requestAnimationFrame(step);
    });
    const place = a => { spoon.style.transform = `translate(${Math.cos(a) * 62}%,${Math.sin(a) * 26}%) rotate(${Math.cos(a) * 14 + 24}deg)`; };
    const api = {
      node, get count() { return lay.length; }, get mixed() { return k >= 1; },
      set(cols, done) { job++; lay = cols.map(c => ({ c: rgb(paintOf(c)[1]), w: 1 })); k = done ? 1 : 0; goal = done ? lay[0].c : null; grow = 1; draw(); },
      clear() { job++; lay = []; k = 0; goal = null; grow = 1; spoon.classList.remove('on'); draw(); },
      // Le pot « jar » vient se pencher au-dessus de la bassine et la peinture coule
      async pour(c, jar) {
        const P = paintOf(c); if (k >= 1 && goal) { lay = [{ c: goal, w: lay.reduce((t, l) => t + l.w, 0) }]; } k = 0; goal = null; spoon.classList.remove('on');
        const add = () => { lay.push({ c: rgb(P[1]), w: 1 }); grow = 0; return run(620, p => { grow = p; }); };
        if (!jar || !jar.isConnected) { await add(); return; }
        const [x, y, w, h] = centre(jar), [X, Y] = centre(node), n = el(`<div class="pot">${Art.jar(c)}</div>`), top = Math.max(h * .5, Y - node.offsetHeight * .5 - h * .12); n.querySelector('rect').remove();
        n.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`; $fx.append(n); jar.style.opacity = .25;
        const T = `translate(${X - h * .4 - x}px,${top - y}px) rotate(72deg)`, a = n.animate([{ transform: 'none' }, { transform: T }], { duration: 380, easing: 'ease-in-out', fill: 'forwards' });
        const back = () => { jar.style.opacity = ''; n.remove(); };
        await wait(390); if (!node.isConnected) return back();
        const ly = top - h * .02, s = el('<i class="flow"></i>'); s.style.cssText = `left:${X - U * 1.3}px;top:${ly}px;width:${U * 2.6}px;height:${Math.max(U * 4, Y - ly)}px;background:${P[1]}`; $fx.append(s);
        s.animate([{ transform: 'scaleY(0)', transformOrigin: '50% 0' }, { transform: 'scaleY(1)', transformOrigin: '50% 0' }], { duration: 150, easing: 'ease-in' }); Snd.play('pour'); await wait(110);
        await add(); s.style.transformOrigin = '50% 100%'; const z = s.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 130, fill: 'forwards' }); setTimeout(() => s.remove(), 140);
        n.animate([{ transform: T }, { transform: 'none' }], { duration: 280, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(back, 290);
      },
      // Mélange tout seul en « ms » ; l'enfant peut aider avec le doigt
      async stir(c, ms = 1700) {
        const from = k; goal = rgb(paintOf(c)[1]); stirring = true; spoon.classList.add('on'); Snd.play('stir');
        const ok = await run(ms, p => { k = Math.max(k, from + (1 - from) * p); place(k * 19); });
        stirring = false; spoon.classList.remove('on'); if (ok) { k = 1; draw(); node.classList.remove('plop'); void node.offsetWidth; node.classList.add('plop'); } return ok;
      },
      // L'enfant mélange lui-même : environ trois tours de doigt ; un simple toucher lance la cuillère
      hand(c, end) {
        goal = rgb(paintOf(c)[1]); spoon.classList.add('on'); place(-1); let last = null, moved = 0, id = null, over = false, snd = 0;
        const off = () => { node.removeEventListener('pointerdown', down); node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); };
        const finish = auto => { if (over) return; over = true; off(); (auto ? api.stir(c, 1500) : Promise.resolve(true)).then(ok => { spoon.classList.remove('on'); if (ok) { k = 1; draw(); node.classList.remove('plop'); void node.offsetWidth; node.classList.add('plop'); end(); } }); };
        const ang = ev => { const [x, y] = centre(node); return Math.atan2(ev.clientY - y, ev.clientX - x); };
        const down = ev => { if (id !== null) return; Snd.wake(); id = ev.pointerId; last = ang(ev); moved = 0; pointAt(null); try { node.setPointerCapture(id); } catch (e) {} };
        const move = ev => { if (ev.pointerId !== id || over) return; const a = ang(ev); let d = a - last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; last = a; moved += Math.abs(d); k = Math.min(1, k + Math.abs(d) / (TAU * 3)); place(a); if (moved > snd) { snd = moved + 3; Snd.play('stir', 1); } draw(); if (k >= 1) finish(false); };
        const up = ev => { if (ev.pointerId !== id) return; id = null; if (moved < .25) finish(true); };
        node.addEventListener('pointerdown', down); node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
        return { auto: () => finish(true), off };
      }
    };
    draw(); return api;
  };
})();
