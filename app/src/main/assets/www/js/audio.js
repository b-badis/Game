/* Son : voix enregistrées, bruitages et musique synthétisés (Web Audio). */
const Snd = (() => {
  let dir = 'voice/', other = 'voice/ar/', ac, voice, sfx, music, musicOn = true, token = 0, cur = null;
  const cache = new Map();

  function init() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    const bus = v => { const g = ac.createGain(); g.gain.value = v; g.connect(comp); return g; };
    voice = bus(1.25); sfx = bus(.5); music = bus(0);
    level();
  }
  function wake() { init(); if (ac.state !== 'running') ac.resume().catch(() => {}); if (!timer) startMusic(); }
  function pause() { if (ac) ac.suspend().catch(() => {}); }
  const talking = () => cur !== null;
  function level() { if (ac) music.gain.setTargetAtTime(!musicOn ? 0 : talking() ? .05 : .16, ac.currentTime, .15); }
  function setMusic(on) { musicOn = on; level(); }

  // ---- Voix ----
  function load(id) {
    if (cache.has(id)) { const p = cache.get(id); cache.delete(id); cache.set(id, p); return p; }
    const url = id.startsWith('snd:') ? `snd/${id.slice(4)}.ogg` : id[0] === '@' ? `${other}${id.slice(1)}.ogg` : `${dir}${id}.ogg`;
    const p = fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((ok, ko) => ac.decodeAudioData(b, ok, ko)))
      .catch(() => { cache.delete(id); console.warn('son manquant', id); return null; });
    cache.set(id, p);
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    return p;
  }
  function stop() { token++; const c = cur; cur = null; if (c) { try { c.src.stop(); } catch (e) {} c.done(); } level(); }
  function playBuf(buf, t) {
    return new Promise(res => {
      const src = ac.createBufferSource(); src.buffer = buf; src.connect(voice);
      let over = false;
      const done = () => { if (over) return; over = true; res(); };
      cur = { src, done, t }; level();
      src.onended = done; src.start();
      if (ac.state !== 'running') setTimeout(done, buf.duration * 1000 + 400);
    });
  }
  // Dit une suite de phrases ; renvoie true si elle est allée au bout.
  async function say(ids) {
    init(); stop(); const t = token;
    const bufs = [].concat(ids).filter(Boolean).map(load);
    for (const p of bufs) {
      const b = await p;
      if (t !== token) return false;
      if (b) await playBuf(b, t);
      if (t !== token) return false;
    }
    cur = null; level(); return true;
  }

  // Langue des voix : 'fr' ou 'ar'
  function setLang(l) { stop(); [dir, other] = l === 'ar' ? ['voice/ar/', 'voice/'] : ['voice/', 'voice/ar/']; cache.clear(); }

  // ---- Bruitages ----
  function note(f, at, dur, { type = 'sine', vol = .5, to = f, out = sfx, att = .005 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  }
  function noise(at, dur, freq, vol) {
    const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(sfx); s.start(ac.currentTime + at);
  }
  const bell = (f, at, v = .45) => { note(f, at, .5, { vol: v }); note(f * 2, at, .3, { vol: v * .35 }); note(f * 3.01, at, .15, { vol: v * .15 }); };
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const FX = {
    tap: () => note(420, 0, .09, { to: 720, vol: .4 }),
    pop: () => { note(300, 0, .1, { to: 1100, vol: .5 }); noise(0, .08, 1800, .6); },
    good: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * .08)),
    bad: () => { note(260, 0, .16, { to: 220, type: 'triangle', vol: .45 }); note(210, .15, .22, { to: 170, type: 'triangle', vol: .4 }); },
    star: i => { bell(SCALE[2 + (i || 0)], 0, .5); bell(SCALE[2 + (i || 0)] * 1.5, .09, .4); },
    win: () => [523.25, 523.25, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, [0, .12, .24, .36, .5, .64, .76, .9][i], .45)),
    whoosh: () => noise(0, .3, 900, .5),
    shake: () => { for (let i = 0; i < 4; i++) noise(i * .09, .06, 2600, .5); },
    open: () => { noise(0, .35, 1500, .6); [659, 784, 988, 1175, 1318, 1568].forEach((f, i) => bell(f, i * .06, .35)); },
    munch: () => { for (let i = 0; i < 3; i++) noise(i * .16, .09, 700, 1); },
    pour: () => { for (let i = 0; i < 7; i++) note(240 + (i % 2) * 90 + i * 28, i * .085, .1, { to: 420 + i * 45, vol: .28 }); noise(0, .6, 700, .25); },
    stir: s => { for (let i = 0; i < (s ? 1 : 4); i++) { noise(i * .4, .34, 520, .5); note(180, i * .4, .3, { to: 300, vol: .16 }); } },
    tone: i => bell(SCALE[i], 0, .7)
  };
  const play = (n, a) => { init(); FX[n](a); };

  // ---- Musique : petite boucle de marimba ----
  let timer = null, step = 0, nextT = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12), BEAT = .3;
  const CH = [[48, 64, 67], [43, 62, 67], [45, 60, 64], [41, 60, 65], [48, 64, 67], [41, 60, 65], [43, 59, 62], [48, 60, 64]];
  const MEL = [76, 0, 79, 0, 84, 0, 79, 76, 74, 0, 79, 0, 83, 0, 79, 0, 72, 0, 76, 0, 81, 0, 79, 76, 77, 0, 76, 0, 72, 0, 0, 0,
    79, 0, 76, 79, 84, 0, 88, 0, 81, 0, 77, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 79, 84, 0, 0, 79, 84, 0, 0, 0];
  function startMusic() {
    nextT = ac.currentTime + .2; level();
    timer = setInterval(() => {
      if (ac.state !== 'running') return;
      if (nextT < ac.currentTime) nextT = ac.currentTime + .1;
      while (nextT < ac.currentTime + .5) {
        const at = nextT - ac.currentTime, s = step % 64, c = CH[s >> 3], v = Math.floor(step / 64) % 3;
        if (s % 8 === 0) note(hz(c[0]), at, 1.3, { type: 'triangle', vol: .6, out: music });
        if (s % 8 === 4) note(hz(c[0] + 12), at, .5, { type: 'triangle', vol: .35, out: music });
        if (s % 2 === 1) note(hz(c[1 + (s >> 1) % 2]), at, .3, { vol: .3, out: music });
        const m = MEL[s];
        if (m && !(v === 2 && s % 4)) { note(hz(m - (v === 1 ? 12 : 0)), at, .55, { vol: .5, out: music }); note(hz(m + 12), at, .12, { vol: .12, out: music }); }
        nextT += BEAT; step++;
      }
    }, 120);
  }
  return { init, wake, pause, say, stop, play, setMusic, setLang, preload: id => { init(); load(id); }, get state() { return ac && ac.state; } };
})();
