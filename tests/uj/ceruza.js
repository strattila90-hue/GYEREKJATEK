// Varázsceruza: mind a 14 képet és három véletlen kört egy vonallal végigrajzol (a játék saját megoldójának útján, érintéssel, közben egyszer felemelt ujjal),
// a kör végén megjelenik a #next. Egy rossz kezdés elakad, és a rajz magától újraindul. A rajzlap nem lóg ki és nem takarja a gombokat.
module.exports = async (browser, R, { BASE, phone }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h }); await p.goto(BASE + 'ceruza/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [], cdp = await p.context().newCDPSession(p);
    const touch = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y, id: 1 }] : [] });
    const scr = (pt) => p.evaluate(([x, y]) => { const s = document.getElementById('pic'), m = s.getScreenCTM(), q = s.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(m); return { x: r.x, y: r.y }; }, pt);
    // egy pontsor végigrajzolása; lift: ennyi lépés után felemeli és újra leteszi az ujját
    async function stroke(pts, lift = -1) {
      let a = await scr(pts[0]); await touch('touchStart', a);
      for (let k = 1; k < pts.length; k++) {
        const b = await scr(pts[k]);
        for (let s = 1; s <= 6; s++) { await touch('touchMove', { x: a.x + (b.x - a.x) * s / 6, y: a.y + (b.y - a.y) * s / 6 }); }
        a = b;
        if (k === lift) { await touch('touchEnd'); await p.waitForTimeout(150); await touch('touchStart', a); }
      }
      await touch('touchEnd');
    }
    for (let round = 0; round < 3; round++) {
      const plan = await p.evaluate(() => window.__ceruza.plan());
      // kilógás, a felső gombok takarása, túl kicsi rajzlap
      const lay = await p.evaluate(() => { const r = document.getElementById('pic').getBoundingClientRect(), a = document.getElementById('again').getBoundingClientRect();
        return { r: [r.left, r.top, r.right, r.bottom], ok: r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && a.bottom <= innerHeight + 1, size: Math.min(r.width, r.height) }; });
      if (!lay.ok) log.push(round + '. kör kilóg: ' + lay.r.map(Math.round));
      if (lay.size < 200) log.push(round + '. kör: kicsi a rajzlap ' + Math.round(lay.size));
      if (!plan || !plan.edges) { log.push(round + '. kör: nincs megoldás (' + (plan && plan.key) + ')'); break; }
      // rossz kezdés (csak ha van kötelező kezdőpont): egy nem kezdőpontról indulva elakad, majd újraindul
      const deg = plan.pts.map(() => 0); plan.e.forEach(([a, b]) => { deg[a]++; deg[b]++; });
      const odd = deg.map((d, i) => d % 2 ? i : -1).filter(i => i >= 0);
      if (age === 'nagy' && round === 0 && odd.length) {
        const s = deg.findIndex((d, i) => d % 2 === 0), pts = [plan.pts[s]]; let at = s; const u = new Set();
        for (let g = 0; g < 40; g++) { const k = plan.e.findIndex(([a, b], i) => !u.has(i) && (a === at || b === at)); if (k < 0) break; u.add(k); at = plan.e[k][0] === at ? plan.e[k][1] : plan.e[k][0]; pts.push(plan.pts[at]); }
        await stroke(pts); await p.waitForTimeout(2300);
        const st = await p.evaluate(() => ({ done: document.querySelectorAll('#done g').length, glow: document.querySelectorAll('#hint .glow').length, next: !document.getElementById('next').hidden }));
        if (st.next) log.push('rossz kezdéssel is kész lett');
        if (st.done !== 0 || st.glow === 0) log.push('elakadás után nem indult újra: ' + JSON.stringify(st));
      }
      const plan2 = await p.evaluate(() => window.__ceruza.plan());
      const seq = [plan2.pts[plan2.from]]; let at = plan2.from;
      for (const i of plan2.edges) { const [a, b] = plan2.e[i]; at = a === at ? b : a; seq.push(plan2.pts[at]); }
      await stroke(seq, Math.min(2, seq.length - 2));
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 5000 }).then(() => true, () => false)) {
        const n = await p.evaluate(() => document.querySelectorAll('#done g').length); log.push(round + '. kör (' + plan2.key + ') nem lett kész: ' + n + '/' + plan2.e.length); break;
      }
      await p.tap('#next'); await p.waitForTimeout(400);
    }
    // mind a 14 kép (a legnehezebbek is) egyszer végigrajzolva
    if (w === 412 && age === 'nagy') for (const k of await p.evaluate(() => window.__ceruza.keys())) {
      await p.evaluate((k) => window.__ceruza.load(k), k); await p.waitForTimeout(150);
      const pl = await p.evaluate(() => window.__ceruza.plan());
      const seq = [pl.pts[pl.from]]; let at = pl.from;
      for (const i of pl.edges) { const [a, b] = pl.e[i]; at = a === at ? b : a; seq.push(pl.pts[at]); }
      await stroke(seq);
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 5000 }).then(() => true, () => false))
        log.push(k + ' nem lett kész: ' + await p.evaluate(() => document.querySelectorAll('#done g').length) + '/' + pl.e.length);
    }
    R('Varázsceruza ' + age + ' ' + w + '×' + h, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
