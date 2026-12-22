// Hol táncol a kutyus?: 4 kör 4 képernyőn. Három táncoló kutyus van (nagy, közepes, nagyon kicsi), mind a képen belül,
// nem takarja őket gomb vagy a számláló, mindegyik táncol. A távoli koppintás nem fejezi be a kört (kicsiknél három tévesztés
// után segítő kör jön); egy-két kutyus megtalálása után sem ér véget, csak ha mind a hármat megtalálta: akkor #next látszik.
// 12 pályából hányadik (fent látszik, körönként nő, megmarad); a kutyusok három különböző helyen, köztük táncoló emberek;
module.exports = async (browser, R, { BASE, phone }) => {
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'kutyus/'); await p.tap('#play');
    const log = [], hely = new Set();
    for (let round = 0; round < 4; round++) {
      if (!await p.waitForSelector('#world.on #dog2', { timeout: 8000 }).then(() => true, () => false)) { log.push(round + '. kör: nincs kép vagy kutyus'); break; }
      const st = await p.evaluate(() => {
        const s = document.getElementById('scene').getBoundingClientRect();
        const btns = [...document.querySelectorAll('.kit-top .kit-btn'), document.getElementById('cnt')].map(b => b.getBoundingClientRect());
        const cv = document.getElementById('back'), c = cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data;
        const dogs = [...document.querySelectorAll('#world .dog')].sort((a, b) => a.id < b.id ? -1 : 1).map(e => {
          const d = e.getBoundingClientRect();
          return { id: e.id, x: d.left + d.width / 2, y: d.top + d.height / 2, h: d.height, inside: d.left >= s.left - 1 && d.right <= s.right + 1 && d.top >= s.top - 1 && d.bottom <= s.bottom + 1,
            hit: btns.some(b => d.left < b.right && d.right > b.left && d.top < b.bottom && d.bottom > b.top), head: e.querySelector('[data-p="head"]').getAttribute('transform') };
        });
        return { dogs, painted: c[3] > 0, cnt: document.querySelectorAll('#cnt i').length, pal: document.querySelector('#pal span').textContent,
          hely: [...document.querySelectorAll('#world .dog')].map(e => e.dataset.hely), folk: document.querySelectorAll('#world .folk').length, fh: (document.querySelector('#world .folk [data-p="armL"]') || document.body).getAttribute('transform') };
      });
      const D = st.dogs, s0 = await p.$eval('#scene', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
      if (D.length !== 3) log.push(round + '. kör: ' + D.length + ' kutyus');
      if (st.cnt !== 3) log.push(round + '. kör: a számláló ' + st.cnt);
      if (st.pal !== (round + 1) + ' / 12') log.push(round + '. kör: pályajelző: ' + st.pal);
      if (st.folk < 3) log.push(round + '. kör: kevés táncoló ember (' + st.folk + ')');
      st.hely.forEach(x => hely.add(x));
      if (!st.painted) log.push(round + '. kör: üres a festett kép');
      D.forEach((d) => { if (!d.inside) log.push(round + '. kör: ' + d.id + ' kilóg'); if (d.hit) log.push(round + '. kör: ' + d.id + '-t takarja egy gomb'); });
      if (!(D[0].h > D[1].h && D[1].h > D[2].h)) log.push(round + '. kör: nem nagy > közepes > pici: ' + D.map(d => Math.round(d.h)));
      if (D[0].h < (age === 'nagy' ? 34 : 44)) log.push(round + '. kör: túl kicsi a nagy kutyus (' + Math.round(D[0].h) + ' px)');
      // a kutyusok soha nem kerülnek egymásra
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = D[i], b = D[j]; if (Math.abs(a.x - b.x) < (a.h + b.h) * 0.31 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) log.push(round + '. kör: ' + a.id + ' és ' + b.id + ' egymáson'); }
      // nagyítás (görgővel) és vissza: a kép nagyobb lesz, aztán visszaáll
      if (round === 0) {
        const c = { x: s0.l + s0.w / 2, y: s0.t + s0.h / 2 }; await p.mouse.move(c.x, c.y);
        for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -100);
        await p.waitForTimeout(150);
        if (!/scale\(/.test(await p.$eval('#world', e => e.style.transform))) log.push('nem nagyít');
        for (let i = 0; i < 12; i++) await p.mouse.wheel(0, 100);
        await p.waitForTimeout(150);
        if (await p.$eval('#world', e => e.style.transform)) log.push('nem áll vissza a nagyítás');
      }
      if (D[2].h < 16) log.push(round + '. kör: láthatatlanul pici (' + Math.round(D[2].h) + ' px)');
      if (age === 'nagy' && D[2].h > 40) log.push(round + '. kör: nagyoknál túl nagy a pici kutyus (' + Math.round(D[2].h) + ' px)');
      await p.waitForTimeout(260);
      if (await p.$eval('#world .folk [data-p="armL"]', e => e.getAttribute('transform')) === st.fh) log.push(round + '. kör: az emberek nem táncolnak');
      for (const d of D) if (await p.$eval('#' + d.id + ' [data-p="head"]', e => e.getAttribute('transform')) === d.head) log.push(round + '. kör: ' + d.id + ' nem táncol');
      // három koppintás messze minden kutyustól: nem ér véget a kör
      const s = await p.$eval('#scene', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
      let far = null;
      for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.1, 0.5, 0.9]) { const q = { x: s.l + s.w * fx, y: s.t + s.h * fy }; if (!far && D.every(d => Math.hypot(d.x - q.x, d.y - q.y) > 90)) far = q; }
      if (far) {
        for (let i = 0; i < 3; i++) { await p.touchscreen.tap(far.x, far.y + i * 8); await p.waitForTimeout(250); }
        if (age === 'kicsi' && !await p.$eval('#hint', e => e.classList.contains('on'))) log.push(round + '. kör: nem jött segítő kör');
      }
      // sorban mindre rákoppint (a picitől a nagyig); az utolsó előtt még nem lehet vége
      for (const [k, d] of [D[2], D[1], D[0]].entries()) {
        await p.touchscreen.tap(d.x, d.y); await p.waitForTimeout(450);
        const st2 = await p.evaluate((id) => ({ got: document.getElementById(id).classList.contains('found'), on: document.querySelectorAll('#cnt i.on').length, next: !document.getElementById('next').hidden }), d.id);
        if (!st2.got) log.push(round + '. kör: ' + d.id + ' nem lett meg');
        if (st2.on !== k + 1) log.push(round + '. kör: számláló ' + st2.on + ' (' + (k + 1) + ' helyett)');
        if (k < 2 && st2.next) log.push(round + '. kör: ' + (k + 1) + ' kutyus után véget ért');
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (!await p.$eval('#spot', e => e.classList.contains('on'))) log.push('nincs reflektor a végén');
      await p.tap('#next'); await p.waitForTimeout(300);
    }
    if (hely.size < 3) log.push('csak ezeken a helyeken volt kutyus: ' + [...hely]);
    // újratöltve ott folytatja; a 12. pálya után az elsővel kezdi újra
    await p.reload(); if (await p.$eval('#dots .now', e => e.textContent) !== '5' || await p.$$eval('#dots li', e => e.length) !== 12) log.push('a kezdőlap nem az 5. pályát jelöli a 12-ből');
    await p.evaluate(a => localStorage.setItem('gyj_kutyus_palya_' + a, '12'), age); await p.reload(); await p.tap('#play'); await p.waitForSelector('#world.on #dog2');
    if (await p.$eval('#pal span', e => e.textContent) !== '12 / 12') log.push('nem a 12. pálya jött');
    for (const id of ['dog2', 'dog1', 'dog0']) await p.focus('#' + id).then(() => p.keyboard.press('Enter'));
    if (await p.evaluate(a => localStorage.getItem('gyj_kutyus_palya_' + a), age) !== '1') log.push('a 12. pálya után nem az 1. jön');
    R(`Kutyus ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
