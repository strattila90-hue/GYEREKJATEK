// Rendrakás: 3 kör 4 képernyőn; rossz tárolóba (húzással és koppintással) nem kerülhet tárgy,
// a jó tárolóba húzás és koppintás (tárgy, aztán tároló) is működik; a tárgyak nem fedik egymást, semmi nem lóg ki
// és nem takarja a felső gombokat; a kör végén megjelenik a #next.
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'rendrakas/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [];
    for (let round = 0; round < 3; round++) {
      const st = await p.evaluate(() => {
        const items = [...document.querySelectorAll('.item')], bins = [...document.querySelectorAll('.bin')];
        const btns = [...document.querySelectorAll('.kit-top .kit-btn')].map(b => b.getBoundingClientRect());
        const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const rs = [...items, ...bins].map(e => e.getBoundingClientRect());
        const ir = items.map(e => e.getBoundingClientRect()), br = bins.map(e => e.getBoundingClientRect());
        let overlap = 0; for (let i = 0; i < ir.length; i++) for (let j = i + 1; j < ir.length; j++) if (hit(ir[i], ir[j])) overlap++;
        for (const a of ir) for (const b of br) if (hit(a, b)) overlap++;
        return {
          n: items.length, nb: bins.length, cats: [...new Set(items.map(e => e.dataset.k))], binCats: bins.map(b => b.dataset.k),
          off: rs.filter(r => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).length,
          onBtn: rs.filter(r => btns.some(b => hit(r, b))).length, overlap,
          small: Math.min(...ir.map(r => r.width), ...br.map(r => r.width)),
        };
      });
      if (st.off) log.push(round + '. kör: ' + st.off + ' elem kilóg');
      if (st.onBtn) log.push(round + '. kör: ' + st.onBtn + ' elem a felső gombokon');
      if (st.overlap) log.push(round + '. kör: ' + st.overlap + ' átfedés');
      if (st.small < 72) log.push(round + '. kör: túl kicsi célpont (' + Math.round(st.small) + ' px)');
      if (st.cats.some(k => !st.binCats.includes(k))) log.push(round + '. kör: tárgy, aminek nincs tárolója');
      const want = age === 'nagy' ? [3, 7] : [2, 4];
      if (st.nb < want[0] || st.n < want[1]) log.push(round + '. kör: kevés tároló/tárgy ' + st.nb + '/' + st.n);
      if (age === 'kicsi' && (st.nb !== 2 || st.n > 5)) log.push(round + '. kör: kicsiknek túl sok');

      // rossz tároló húzással, majd koppintással
      const first = await p.$('.item:not(.gone)'), fk = await first.getAttribute('data-k');
      const wrongK = st.binCats.find(k => k !== fk);
      await drag(p, await center(first), await center(await p.$(`.bin[data-k="${wrongK}"]`))); await p.waitForTimeout(900);
      await first.tap(); await p.waitForTimeout(150); await (await p.$(`.bin[data-k="${wrongK}"]`)).tap(); await p.waitForTimeout(800);
      const bad = await p.evaluate(([el, k]) => ({ gone: el.classList.contains('gone'), mini: document.querySelector(`.bin[data-k="${k}"] .mini`) !== null, next: !document.getElementById('next').hidden }), [first, wrongK]);
      if (bad.gone || bad.mini || bad.next) log.push(round + '. kör: rossz tárolót elfogadta ' + JSON.stringify(bad));
      // ha valami ki van jelölve a koppintás után, oldjuk fel (újra koppintás a kijelölt tárgyra)
      if (await p.$('.item.sel')) { await (await p.$('.item.sel')).tap(); await p.waitForTimeout(150); }

      // jó tárolók: húzás és koppintás felváltva
      const items = await p.$$('.item');
      for (let i = 0; i < items.length; i++) {
        const it = items[i], k = await it.getAttribute('data-k'), bin = await p.$(`.bin[data-k="${k}"]`);
        if ((i + round) % 2) { await drag(p, await center(it), await center(bin)); await p.waitForTimeout(650); }
        else { await it.tap(); await p.waitForTimeout(150); await bin.tap(); await p.waitForTimeout(650); }
        if (!await it.evaluate(e => e.classList.contains('gone'))) log.push(round + '. kör: a(z) ' + (await it.getAttribute('data-n')) + ' nem került a tárolóba');
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      const cnt = await p.evaluate(() => [...document.querySelectorAll('.bin')].every(b => b.querySelectorAll('.mini').length === document.querySelectorAll(`.item[data-k="${b.dataset.k}"]`).length));
      if (!cnt) log.push(round + '. kör: a tárolók tartalma nem stimmel');
      if (!await p.$eval('#room', r => r.classList.contains('shine'))) log.push(round + '. kör: a szoba nem ragyog');
      await p.tap('#next'); await p.waitForTimeout(500);
    }
    R(`Rendrakás ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
