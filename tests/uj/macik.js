// Álmos macik: 3 kör; a rossz ágyat (húzással és koppintással sem) nem fogadja el, a jó párokat húzással és
// koppintással felváltva lefekteti; a kör végén a lámpa lekapcsol és megjelenik a #next; semmi nem lóg ki, és nem takarja a felső gombokat.
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'macik/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [];
    for (let round = 0; round < 3; round++) {
      const keys = await p.$$eval('.bear', s => s.map(x => x.dataset.k)), beds = await p.$$eval('.bed', s => s.map(x => x.dataset.k));
      if (new Set(keys).size !== keys.length || [...keys].sort().join() !== [...beds].sort().join()) { log.push(round + '. kör: a macik és az ágyak nem párban vannak'); break; }
      if (age === 'kicsi' && (keys.length < 2 || keys.length > 3)) log.push(round + '. kör: kicsiknél ' + keys.length + ' maci');
      if (age === 'nagy' && (keys.length < 4 || keys.length > 5)) log.push(round + '. kör: nagyoknál ' + keys.length + ' maci');
      if (age === 'kicsi' && keys.some(k => !k.endsWith('-sima'))) log.push(round + '. kör: kicsiknél mintás pizsama');
      // kilógás és a felső gombok takarása
      const off = await p.evaluate(() => {
        const btns = [...document.querySelectorAll('.kit-top > *')].map(b => b.getBoundingClientRect());
        return [...document.querySelectorAll('.bear,.bed')].filter(e => {
          const r = e.getBoundingClientRect();
          if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return true;
          return btns.some(b => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
        }).length;
      });
      if (off) log.push(round + '. kör: ' + off + ' elem kilóg vagy gombot takar');
      const small = await p.$$eval('.bear,.bed', s => s.filter(x => Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height) < 72).length);
      if (small) log.push(round + '. kör: ' + small + ' túl kicsi célpont');
      // rossz ágy: lehetőleg ugyanolyan színű, de más mintájú (nagyoknál), különben bármelyik másik
      const k0 = keys[0], col = k0.split('-')[0];
      const wrong = beds.find(k => k !== k0 && k.startsWith(col + '-')) || beds.find(k => k !== k0);
      await drag(p, await center(await p.$(`.bear[data-k="${k0}"]`)), await center(await p.$(`.bed[data-k="${wrong}"]`))); await p.waitForTimeout(800);
      if (await p.$eval(`.bed[data-k="${wrong}"]`, d => d.classList.contains('full')) || await p.$eval(`.bear[data-k="${k0}"]`, b => b.classList.contains('gone'))) log.push(round + '. kör: rossz ágyat elfogadta (húzás)');
      await (await p.$(`.bear[data-k="${k0}"]`)).tap(); await p.waitForTimeout(200); await (await p.$(`.bed[data-k="${wrong}"]`)).tap(); await p.waitForTimeout(700);
      if (await p.$$eval('.bed.full', x => x.length)) log.push(round + '. kör: rossz ágyat elfogadta (koppintás)');
      if (await p.evaluate(() => !document.getElementById('next').hidden)) log.push(round + '. kör: idő előtt jött a #next');
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i], bear = await p.$(`.bear[data-k="${k}"]`), bed = await p.$(`.bed[data-k="${k}"]`);
        if ((i + round) % 2) { await drag(p, await center(bear), await center(bed)); await p.waitForTimeout(700); }
        else { if (!await bear.evaluate(b => b.classList.contains('sel'))) { await bear.tap(); await p.waitForTimeout(200); } await bed.tap(); await p.waitForTimeout(800); }
        if (!await bed.evaluate(d => d.classList.contains('full'))) log.push(round + '. kör: a(z) ' + k + ' maci nem feküdt le');
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 9000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (!await p.evaluate(() => document.body.classList.contains('night'))) log.push(round + '. kör: a lámpa nem kapcsolt le');
      const nb = await p.$eval('#next', n => { const r = n.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
      if (!nb) log.push(round + '. kör: a #next kilóg');
      await p.tap('#next'); await p.waitForTimeout(600);
    }
    if (age === 'nagy' && !(await p.$$eval('.bear', s => s.map(x => x.dataset.k.split('-')[0])).then(c => new Set(c).size < c.length))) log.push('nagyoknál a 3. körben nincs azonos színű, eltérő mintájú pár');
    if (p.errs.length) log.push(p.errs.join(' | '));
    R(`Álmos macik ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
