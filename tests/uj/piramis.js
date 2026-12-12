// Gyűrűpiramis: 3 kör 4 képernyőn. A rossz gyűrűt (húzva és koppintva) nem fogadja el, a jó sorrendet
// (rúdon: data-i 0,1,2…; polcon: a legkisebbtől, data-i n-1…0) húzás és koppintás felváltva játssza;
// a kör végén a fej felkerül, és megjelenik a #next. Semmi nem lóghat ki és nem takarhatja a felső gombokat.
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'piramis/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [];
    const placed = () => p.$$eval('.ring.on', s => s.length);
    for (let round = 0; round < 3; round++) {
      const n = await p.$$eval('.ring', s => s.length), pole = !!(await p.$('#pole'));
      if (age === 'kicsi' && n !== 3) log.push(round + '. kör: kicsiknél ' + n + ' gyűrű');
      if (age === 'nagy' && round < 2 && n < 5) log.push(round + '. kör: nagyoknál csak ' + n + ' gyűrű');
      const order = [...Array(n).keys()]; if (!pole) order.reverse();
      const target = async (i) => center(await p.$(pole ? '#pole' : `.slot[data-i="${i}"]`));
      // kilógás és a felső gombok takarása
      const off = await p.evaluate(() => {
        const land = innerWidth > innerHeight * 1.1, bad = [];
        document.querySelectorAll('.ring,#head,#pole,.slot,.stand,.shelf').forEach(e => {
          const r = e.getBoundingClientRect();
          if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(e.className || e.id);
          else if (land ? (r.top < 90 && (r.left < 96 || r.right > innerWidth - 96)) : r.top < 92) bad.push((e.className || e.id) + ' a gombok alatt');
        });
        return bad;
      });
      if (off.length) log.push(round + '. kör kilóg: ' + off.join(','));
      const small = await p.$$eval('.ring', s => s.filter(x => { const r = x.getBoundingClientRect(); return Math.max(r.width, r.height) < 56; }).length);
      if (small) log.push(round + '. kör: ' + small + ' túl kicsi gyűrű');
      // rossz lépés: a sorban utolsó gyűrű (húzva), majd a második (koppintva)
      await drag(p, await center(await p.$(`.ring[data-i="${order[n - 1]}"]`)), await target(order[0]));
      await p.waitForTimeout(2500);
      if (await placed()) log.push(round + '. kör: rossz gyűrűt (húzva) elfogadta');
      await (await p.$(`.ring[data-i="${order[1]}"]`)).tap(); await p.waitForTimeout(2500);
      if (await placed()) log.push(round + '. kör: rossz gyűrűt (koppintva) elfogadta');
      // a fej a gyűrűk előtt nem mehet fel
      if (pole) { await (await p.$('#head')).tap(); await p.waitForTimeout(300); if (await p.$eval('#head', x => x.classList.contains('on'))) log.push('a fej túl korán felkerült'); }
      // helyes sorrend, húzás és koppintás felváltva
      for (let k = 0; k < n; k++) {
        const i = order[k], ring = await p.$(`.ring[data-i="${i}"]`);
        if ((k + round) % 2) await drag(p, await center(ring), await target(i)); else await ring.tap();
        await p.waitForTimeout(1300);
        if (await placed() !== k + 1) { log.push(round + '. kör: a(z) ' + i + '. gyűrűt nem fogadta el'); break; }
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 9000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (pole && !await p.$eval('#head', x => x.classList.contains('on') && x.classList.contains('happy'))) log.push(round + '. kör: a fej nem került fel');
      // a kész torony gyűrűi tényleg alulról felfelé csökkennek (rúd), ill. balról jobbra nőnek (polc)
      const geo = await p.$$eval('.ring.on', s => s.map(x => { const r = x.getBoundingClientRect(); return { i: +x.dataset.i, w: r.width, x: r.left, y: r.top }; }));
      geo.sort((a, b) => a.i - b.i);
      for (let k = 1; k < geo.length; k++) {
        if (!(geo[k].w < geo[k - 1].w)) log.push(round + '. kör: a méretek nem csökkennek');
        if (pole ? !(geo[k].y < geo[k - 1].y) : !(geo[k].x < geo[k - 1].x)) { log.push(round + '. kör: rossz sorrend a kész toronyban'); break; }
      }
      await p.tap('#next'); await p.waitForTimeout(500);
    }
    if (p.errs.length) log.push(p.errs.slice(0, 3).join(' | '));
    R(`Gyűrűpiramis ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
