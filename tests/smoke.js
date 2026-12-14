// Füstteszt: minden oldal × 3 képernyő × 2 korosztály. Indítás, véletlenszerű koppintások és húzások
// (kisgyerek-szimuláció), közben nem lehet JavaScript-hiba és vízszintes kilógás.
const { BASE, PAGES, phone, rng } = require('./lib');
const VIEWS = [{ n: 'telefon álló', w: 412, h: 915, dpr: 2 }, { n: 'telefon fekvő', w: 915, h: 412, dpr: 2 }, { n: 'tablet', w: 820, h: 1180, dpr: 1 }];

// GYJ_VIEW=0|1|2 csak az adott képernyőméretet futtatja (a GitHub Actions párhuzamos részekre bontja)
module.exports = async function smoke(browser, report) {
  const only = process.env.GYJ_VIEW; const views = only != null && only !== '' ? [VIEWS[+only]] : VIEWS;
  for (const v of views) for (const pg of PAGES) for (const age of ['kicsi', 'nagy']) {
    if (pg === '' && age === 'nagy') continue;
    const p = await phone(browser, { age, w: v.w, h: v.h, dpr: v.dpr }); const r = rng(pg.length * 31 + v.w + (age === 'nagy' ? 7 : 0));
    try {
      await p.goto(BASE + pg, { waitUntil: 'load' }); await p.waitForTimeout(500);
      if (pg !== '') {
        for (const sel of ['#play', '#playBtn', '#start button', '#startBtn', '.start']) {
          const el = await p.$(sel); if (el && await el.isVisible().catch(() => false)) { await el.tap().catch(() => { }); break; }
        }
        await p.waitForTimeout(1200);
        for (let i = 0; i < 20; i++) { await p.touchscreen.tap(30 + r() * (v.w - 60), 120 + r() * (v.h - 160)).catch(() => { }); await p.waitForTimeout(70); }
        for (let i = 0; i < 5; i++) {
          const x = 50 + r() * (v.w - 100), y = 150 + r() * (v.h - 200);
          await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 80, y - 120, { steps: 6 }); await p.mouse.up();
        }
        await p.waitForTimeout(600);
      }
      // ha egy koppintás elnavigált (pl. kezdőlapra), az nem hiba; a kilógást az aktuális oldalon mérjük
      const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: innerWidth }));
      if (ov.sw > ov.cw + 2) p.errs.push('vízszintes kilógás ' + ov.sw + '>' + ov.cw);
    } catch (e) { p.errs.push('NAV ' + e.message.split('\n')[0]); }
    const u = [...new Set(p.errs)];
    report('smoke', `${pg || 'hub'} ${age} (${v.n})`, u.length === 0, u.slice(0, 3).join(' | '));
    await p.context().close();
  }
};
