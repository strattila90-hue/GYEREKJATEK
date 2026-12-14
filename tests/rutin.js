// Esti rutin: indítás a kezdőlapról, játéklépés (idő letelte után jön a következő), képernyő nélküli lépések,
// házikó gomb = a játék kész, a végén „Jó éjszakát!” és a rutin állapota törlődik.
const { BASE, phone } = require('./lib');

module.exports = async function rutin(browser, report) {
  const p = await phone(browser, { w: 412, h: 915 }); const probs = [];
  try {
    await p.addInitScript(() => { localStorage.setItem('gyj_rutin', JSON.stringify([{ k: 'jo-ejt', m: 3 }, { k: 'fogmosas' }, { k: 'macik', m: 3 }, { k: 'mese' }])); });
    const h2 = async () => (await p.textContent('#gyjRut h2').catch(() => '')).trim();
    await p.goto(BASE, { waitUntil: 'load' }); await p.waitForTimeout(500);
    await p.evaluate(() => GYJ_rutin.start()); await p.waitForTimeout(900);
    if (await h2() !== 'Jó éjt, állatok!') probs.push('1. lépés: ' + await h2());
    await Promise.all([p.waitForNavigation(), p.click('#gyjRutGo')]); await p.waitForTimeout(600);
    if (!/\/jo-ejt\/$/.test(p.url())) probs.push('nem a játék nyílt meg: ' + p.url());
    if (await p.$('#gyjRut')) probs.push('játék közben van takarás');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('gyj_rutin_on')); s.t0 -= 3 * 60000; localStorage.setItem('gyj_rutin_on', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(9500);
    if (await h2() !== 'Fogmosás') probs.push('idő után: ' + await h2());
    await p.click('#gyjRutGo'); await p.waitForTimeout(900); // fogmosás kész → helyben jön a következő játék: macik
    if (await h2() !== 'Álmos macik') probs.push('fogmosás után: ' + await h2());
    await Promise.all([p.waitForNavigation(), p.click('#gyjRutGo')]); await p.waitForTimeout(800);
    await Promise.all([p.waitForNavigation(), p.evaluate(() => { location.href = '../'; })]); await p.waitForTimeout(900); // házikó
    if (await h2() !== 'Esti mese') probs.push('házikó után: ' + await h2());
    await p.click('#gyjRutGo'); await p.waitForTimeout(700);
    if (await h2() !== 'Jó éjszakát!') probs.push('vége: ' + await h2());
    if (await p.evaluate(() => localStorage.getItem('gyj_rutin_on'))) probs.push('a rutin állapota megmaradt');
  } catch (e) { probs.push(e.message); }
  probs.push(...p.errs);
  report('rutin', 'esti rutin végig: játék, idő, fogmosás, házikó, jó éjszakát', probs.length === 0, probs.join('; '));
  await p.context().close();
};
