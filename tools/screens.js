// Captures des écrans hors jeux. Usage : node tools/screens.js <dossier> [largeur hauteur]
const { chromium } = require('playwright'); const [dir, w = 800, h = 360] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: +w, height: +h } })).newPage();
  p.on('pageerror', e => console.log('ERREUR', e.message)); p.setDefaultTimeout(8000); await p.goto('http://localhost:8123/');
  const lang = process.env.LANGUE || 'fr'; if (lang === 'ar') await p.click('[data-l=ar]', { force: true });
  const shot = async (n, ms = 900) => { await p.waitForTimeout(ms); await p.screenshot({ path: `${dir}/x-${n}-${w}.png` }); };
  await shot('titre', 1600); await p.click('.btn.huge', { force: true }); await shot('avatars'); await p.click('.avgrid .tile:nth-child(2)', { force: true }); await p.waitForSelector('.home', { timeout: 8000 }); 
  await p.evaluate(() => { const q = Store.p; q.stars = 47; q.gauge = 2; q.owned.push('lion', 'elephant', 'vache', 'licorne', 'dauphin', 'perroquet', 'trex'); ['suite', 'memo', 'intrus', 'sudoku'].forEach(g => Store.game(g).lvl = 6); q.park = [{ a: 'lion', x: .2, y: .75 }, { a: 'elephant', x: .45, y: .85 }, { a: 'vache', x: .33, y: .55 }, { e: '1f333', x: .1, y: .5 }, { e: '1f3f0', x: .6, y: .47 }, { a: 'dauphin', x: .72, y: .72 }]; home(); });
  await shot('accueil'); await p.evaluate(() => world('animaux')); await shot('monde'); await p.evaluate(() => album()); await shot('album'); await p.click('[data-a=elephant]', { force: true }); await shot('fiche');
  await p.evaluate(() => park()); await shot('parc');
  const t = await p.$('.ti[data-a=licorne] img'), r = await t.boundingBox(); await p.mouse.move(r.x + 20, r.y + 20); await p.mouse.down(); await p.mouse.move(r.x + 30, +h * .6, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
  console.log('dépôt dans le parc', await p.evaluate(() => Store.p.park.length === 7 && document.querySelectorAll('.pk-i').length === 7));
  await p.evaluate(() => { finish('compte', GAMES.compte, Store.game('compte'), 4, 1, 5); }); await shot('fin', 3000); await p.waitForSelector('.present', { timeout: 15000 }); await shot('cadeau');
  for (let i = 0; i < 3; i++) { await p.click('.present', { force: true }); await p.waitForTimeout(350); } await shot('ouvert', 1800);
  await p.click('.okb', { force: true }); await p.waitForSelector('.world'); await p.evaluate(() => { home(); gate(); }); await shot('code');
  const [x, y] = (await p.textContent('.calcq')).match(/\d+/g).map(Number); for (const c of String(x * y)) await p.click(`.keys button:text-is("${c}")`, { force: true }); await shot('parents');
  await p.evaluate(() => { Store.d.limit = 10; Store.today().sec = 700; home(); }); await shot('pause'); console.log('sommeil', !!await p.$('.sleepy')); await b.close();
})();
