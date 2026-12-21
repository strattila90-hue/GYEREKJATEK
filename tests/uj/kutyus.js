// Hol táncol a kutyus?: 4 kör 4 képernyőn; a kutyus a képen belül van, nem takarja a felső gomb, elég nagy, és tényleg táncol;
// a kutyustól távoli koppintás nem fejezi be a kört (kicsiknél három tévesztés után segítő kör jön), a kutyusra koppintva megvan, és #next látszik.
module.exports = async (browser, R, { BASE, phone }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'kutyus/'); await p.tap('#play');
    const log = [];
    for (let round = 0; round < 4; round++) {
      if (!await p.waitForSelector('#world.on #dog', { timeout: 8000 }).then(() => true, () => false)) { log.push(round + '. kör: nincs kép vagy kutyus'); break; }
      const st = await p.evaluate(() => {
        const d = document.getElementById('dog').getBoundingClientRect(), s = document.getElementById('scene').getBoundingClientRect();
        const btns = [...document.querySelectorAll('.kit-top .kit-btn')].map(b => b.getBoundingClientRect());
        const hit = btns.some(b => d.left < b.right && d.right > b.left && d.top < b.bottom && d.bottom > b.top);
        const cv = document.getElementById('back'), c = cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data;
        return { d: { x: d.left + d.width / 2, y: d.top + d.height / 2, w: d.width, h: d.height }, inside: d.left >= s.left - 1 && d.right <= s.right + 1 && d.top >= s.top - 1 && d.bottom <= s.bottom + 1, hit, painted: c[3] > 0, head: document.querySelector('#dog [data-p="head"]').getAttribute('transform') };
      });
      const nd = await p.$$eval('.dog.dec', x => x.length); if (age === 'nagy' && nd < 3) log.push(round + '. kör: kevés csali kutya (' + nd + ')');
      if (!st.painted) log.push(round + '. kör: üres a festett kép');
      if (!st.inside) log.push(round + '. kör: a kutyus kilóg');
      if (st.hit) log.push(round + '. kör: a kutyust takarja egy gomb');
      if (st.d.h < 44) log.push(round + '. kör: túl kicsi kutyus (' + Math.round(st.d.h) + ' px)');
      await p.waitForTimeout(260);
      if (await p.$eval('#dog [data-p="head"]', e => e.getAttribute('transform')) === st.head) log.push(round + '. kör: a kutyus nem mozog');
      // három koppintás messze a kutyustól: nem ér véget a kör
      const s = await p.$eval('#scene', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
      const far = { x: st.d.x > s.l + s.w / 2 ? s.l + s.w * 0.12 : s.l + s.w * 0.88, y: st.d.y > s.t + s.h / 2 ? s.t + s.h * 0.15 : s.t + s.h * 0.85 };
      for (let i = 0; i < 3; i++) { await p.touchscreen.tap(far.x, far.y + i * 8); await p.waitForTimeout(250); }
      if (!await p.$eval('#next', n => n.hidden)) log.push('rossz koppintásra véget ért');
      if (age === 'kicsi' && !await p.$eval('#hint', e => e.classList.contains('on'))) log.push(round + '. kör: nem jött segítő kör');
      await p.touchscreen.tap(st.d.x, st.d.y);
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (!await p.$eval('#spot', e => e.classList.contains('on'))) log.push('nincs reflektor a megtalált kutyuson');
      await p.tap('#next'); await p.waitForTimeout(300);
    }
    R(`Kutyus ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
