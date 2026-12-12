// Kirakó: 3 kör 4 képernyőn; rossz helyre húzott és rossz helyre koppintott darab nem fogadható el,
// húzás és koppintás felváltva; a darabok és a tábla nem lógnak ki és nem takarják a felső gombokat; a végén #next látszik.
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'kirako/'); await p.tap('#play');
    const log = [], counts = [];
    for (let round = 0; round < 3; round++) {
      // a bevezető (a kép szétesik) után a darabok mozdíthatók
      await p.waitForFunction(() => document.querySelectorAll('.piece').length && ![...document.querySelectorAll('.piece')].some(e => e.dataset.lock === '1'), null, { timeout: 6000 }).catch(() => log.push(round + '. kör: a darabok nem szabadultak fel'));
      const n = await p.$$eval('.piece', x => x.length); counts.push(n);
      if (await p.$$eval('.hole', x => x.length) !== n) log.push(round + '. kör: a helyek száma nem egyezik');
      // semmi nem lóg ki, és nem fedi a felső gombokat
      const bad = await p.evaluate(() => {
        const out = []; const land = innerWidth > innerHeight * 1.1;
        const btns = [...document.querySelectorAll('.kit-top .kit-btn')].map(b => b.getBoundingClientRect());
        const hit = (r) => btns.some(b => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
        const els = [...document.querySelectorAll('.piece .hit'), document.getElementById('board'), document.getElementById('tray')];
        els.forEach(e => { const r = e.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push('kilóg: ' + (e.id || 'darab')); if (hit(r)) out.push('gombot takar: ' + (e.id || 'darab')); });
        const sm = [...document.querySelectorAll('.piece .hit')].filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 48; }).length; if (sm) out.push(sm + ' túl kicsi darab');
        return out; });
      if (bad.length) log.push(round + '. kör: ' + [...new Set(bad)].join(', '));
      // rossz hely húzással: nem fogadja el, a darab visszarugózik
      if (n > 1) {
        const a = await p.$('.piece[data-i="0"]'), before = await center(a);
        await drag(p, before, await center(await p.$('.hole[data-i="1"]'))); await p.waitForTimeout(800);
        if (await p.$eval('.hole[data-i="1"]', s => s.classList.contains('done')) || await p.$eval('.piece[data-i="0"]', s => s.classList.contains('placed'))) log.push('rossz helyre húzva elfogadta');
        const after = await center(a); if (Math.hypot(after.x - before.x, after.y - before.y) > 3) log.push('nem rugózott vissza');
        // rossz hely koppintással
        await (await p.$('.piece[data-i="1"] .hit')).tap(); await p.waitForTimeout(200);
        await (await p.$('.hole[data-i="0"]')).tap(); await p.waitForTimeout(500);
        if (await p.$$eval('.piece.placed', x => x.length)) log.push('rossz helyre koppintva elfogadta');
        await (await p.$('.piece[data-i="1"] .hit')).tap(); await p.waitForTimeout(250); // kijelölés megszüntetése
      }
      const order = [...Array(n).keys()].reverse();
      for (const [k, i] of order.entries()) {
        const pc = await p.$(`.piece[data-i="${i}"]`), hole = await p.$(`.hole[data-i="${i}"]`);
        if ((k + round) % 2) { await drag(p, await center(pc), await center(hole)); await p.waitForTimeout(550); }
        else { await (await p.$(`.piece[data-i="${i}"] .hit`)).tap(); await p.waitForTimeout(200); await hole.tap(); await p.waitForTimeout(650); }
        if (!await p.$eval(`.piece[data-i="${i}"]`, e => e.classList.contains('placed'))) log.push(`${round}. kör: a(z) ${i}. darab nem került a helyére`);
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (!await p.$eval('#board', b => b.classList.contains('alive'))) log.push('a kép nem kelt életre');
      await p.tap('#next'); await p.waitForTimeout(300);
    }
    if (age === 'nagy' && Math.max(...counts) < 9) log.push('nagyoknál nem nehezedik: ' + counts);
    if (age === 'kicsi' && Math.max(...counts) > 4) log.push('kicsiknél túl sok darab: ' + counts);
    R(`Kirakó ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
