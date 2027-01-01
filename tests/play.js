// Végigjátszás: a közös készletre (kit.js) épülő játékokat egy gyerek módjára végigjátsszuk,
// a korábban talált hibák (gyors koppintás, dupla kitöltés, elnyelt gombnyomás, rázás közbeni húzás) ellen is.
const { BASE, phone, center, drag, visible } = require('./lib');

module.exports = async function play(browser, report) {
  const R = (name, ok, info, p) => report('play', name, ok && p.errs.length === 0, [info, ...p.errs].filter(Boolean).join(' | '));
  // GYJ_PART=1: csak a régi játékok, GYJ_PART=2: a tests/uj/ játékok, GYJ_PART=3: tests/uj/ujkorok.js (a GitHub Actions három részre bontja, hogy egyik se lépje át a 20 perces korlátot)
  const part = process.env.GYJ_PART || '';
  if (!part || part === '1') {

  // Számoló, kicsi: gyors koppintás minden makkra -> a kosár pontosan megtelik, nincs beragadt makk
  for (let k = 0; k < 2; k++) {
    const p = await phone(browser, { age: 'kicsi' }); await p.goto(BASE + 'szamolo/'); await p.tap('#play'); await p.waitForTimeout(400);
    for (const a of await p.$$('#ground .acorn')) { const c = await center(a); await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(60); }
    await p.waitForTimeout(2600);
    const st = await p.evaluate(() => ({ inB: document.querySelectorAll('#basket .acorn').length, cells: document.querySelectorAll('#basket .cell').length, stuck: [...document.querySelectorAll('#ground .acorn')].filter(a => a.dataset.lock === '1').length, next: !document.getElementById('next').hidden }));
    R('Számoló kicsi: gyors koppintás #' + (k + 1), st.inB === st.cells && st.stuck === 0 && st.next, JSON.stringify(st), p); await p.context().close();
  }
  // Számoló, nagy: húzás, aztán átadás gomb (a húzás utáni elnyelt kattintás ellen)
  {
    const p = await phone(browser, { age: 'nagy' }); await p.goto(BASE + 'szamolo/'); await p.tap('#play'); await p.waitForTimeout(400);
    const t = await p.evaluate(() => [...document.querySelectorAll('#card .num')].map(e => +e.textContent).reduce((a, b) => a + b, 0));
    for (let i = 0; i < t; i++) { const a = await p.$('#ground .acorn'); await drag(p, await center(a), await center(await p.$('#basket'))); await p.waitForTimeout(450); }
    await p.tap('#give');
    const ok = await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 650 * t + 6000 }).then(() => true, () => false);
    R('Számoló nagy: húzás + átadás', ok, 'cél=' + t, p); await p.context().close();
  }
  // Mintasor: kitöltés dupla koppintással -> egy gyöngy sem kerül kétszer a helyére
  for (const age of ['kicsi', 'nagy']) {
    const p = await phone(browser, { age }); await p.goto(BASE + 'minta/'); await p.tap('#play'); await p.waitForTimeout(400);
    for (let guard = 0; guard < 8; guard++) {
      if (!await p.$('#row .gap')) break; let ok = false;
      for (const c of await p.$$('#tray .choice')) {
        const before = await p.$$eval('#row .gap', x => x.length); const cc = await center(c);
        await p.touchscreen.tap(cc.x, cc.y); await p.touchscreen.tap(cc.x, cc.y); await p.waitForTimeout(500);
        if (await p.$$eval('#row .gap', x => x.length) < before) { ok = true; break; }
      }
      if (!ok) break;
    }
    const fin = await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 8000 }).then(() => true, () => false);
    const st = await p.evaluate(() => ({ dupla: [...document.querySelectorAll('#row .b')].filter(b => b.querySelectorAll('.g').length > 1).length, ures: [...document.querySelectorAll('#row .b')].filter(b => !b.querySelector('.g')).length }));
    R('Mintasor ' + age, fin && st.dupla === 0 && st.ures === 0, JSON.stringify(st), p); await p.context().close();
  }
  // Párkereső: egy rossz pár, aztán a teljes megoldás
  for (const age of ['kicsi', 'nagy']) {
    const p = await phone(browser, { age }); await p.goto(BASE + 'parkereso/'); await p.tap('#play'); await p.waitForTimeout(age === 'kicsi' ? 4300 : 3300);
    const keys = await p.$$eval('.card', cs => cs.map(c => c.dataset.k)); const pos = {};
    keys.forEach((k, i) => (pos[k] = pos[k] || []).push(i));
    const cards = await p.$$('.card'), pairs = Object.values(pos);
    await cards[pairs[0][0]].tap(); await p.waitForTimeout(100); await cards[pairs[1][0]].tap(); await p.waitForTimeout(2200);
    for (const [i, j] of pairs) { await cards[i].tap(); await p.waitForTimeout(80); await cards[j].tap(); await p.waitForTimeout(650); }
    const fin = await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false);
    R('Párkereső ' + age, fin, 'pár=' + pairs.length, p); await p.context().close();
  }
  // Árnyékkereső: minden kép a saját árnyékára, rázás (figyelemfelhívó animáció) közben megfogva
  for (const age of ['kicsi', 'nagy']) {
    const p = await phone(browser, { age }); await p.goto(BASE + 'arnyek/'); await p.tap('#play'); await p.waitForTimeout(500);
    const objs = await p.$$('#grass .obj');
    for (const o of objs) {
      const k = await o.getAttribute('data-k'); await o.evaluate(e => e.classList.add('kit-wiggle'));
      await drag(p, await center(o), await center(await p.$(`#wall .slot[data-k="${k}"]`))); await p.waitForTimeout(500);
    }
    const fin = await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false);
    R('Árnyékkereső ' + age + ' (rázás közben húzva)', fin, 'kép=' + objs.length, p); await p.context().close();
  }
  // Árnyékkereső koppintós mód: kép, majd az árnyéka
  {
    const p = await phone(browser, { age: 'kicsi' }); await p.goto(BASE + 'arnyek/'); await p.tap('#play'); await p.waitForTimeout(500);
    for (const o of await p.$$('#grass .obj')) {
      const k = await o.getAttribute('data-k'); await o.tap(); await p.waitForTimeout(200);
      await (await p.$(`#wall .slot[data-k="${k}"]`)).tap(); await p.waitForTimeout(700);
    }
    const fin = await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false);
    R('Árnyékkereső koppintással', fin, '', p); await p.context().close();
  }
  // kit.js: ha a húzott elem húzás közben eltűnik, utána is lehessen húzni
  {
    const p = await phone(browser, { age: 'nagy' }); await p.goto(BASE + 'arnyek/'); await p.tap('#play'); await p.waitForTimeout(500);
    const cdp = await p.context().newCDPSession(p); const o = await p.$('#grass .obj'); const c = await center(o);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c.x + 30, y: c.y - 40, id: 1 }] });
    await o.evaluate(e => e.parentNode.removeChild(e));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300);
    const o2 = await p.$('#grass .obj'); const k = await o2.getAttribute('data-k');
    await drag(p, await center(o2), await center(await p.$(`#wall .slot[data-k="${k}"]`))); await p.waitForTimeout(600);
    R('kit: eltávolított elem után is húzható', await p.$$eval('.slot.done', x => x.length) === 1, '', p); await p.context().close();
  }
  // Ugri Béka: az első pálya végigugrálása koppintásokkal (a vászonra rajzolás teljesítmény-átírása után is)
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await phone(browser, { age: 'kicsi', w, h, dpr: 2 });
    await p.addInitScript(() => { localStorage.setItem('ugri-beka-szint', '0'); });
    await p.goto(BASE + 'ugri-beka/?debug'); await p.waitForTimeout(500); await p.tap('#playBtn'); await p.waitForTimeout(600);
    let jumps = 0, won = false;
    for (let i = 0; i < 40 && !won; i++) {
      const s = await p.evaluate(() => window.__ugri.state());
      const cur = s.frog.pad; const nx = cur == null ? null : s.pads[cur + 1];
      if (s.frog.state === 'idle' && nx) {
        await p.touchscreen.tap(s.offX + nx.x * s.scale, (nx.y - s.camY) * s.scale); await p.waitForTimeout(1100);
        const after = await p.evaluate(() => window.__ugri.state().frog.pad); if (after === cur + 1) jumps++;
      } else await p.waitForTimeout(400);
      won = await visible(p, '#winScreen');
    }
    R(`Ugri Béka 1. pálya ${w}×${h}`, won, 'ugrás=' + jumps, p); await p.context().close();
  }
  // Hernyókert: a generátor 1–500. szintig mindig megoldható kertet ad (nagyoknál mindegyikben van különleges hernyó); elakadt hernyó odamászik és visszajön; 3 kert végigjátszása, a szint mentődik
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412]]) {
    const p = await phone(browser, { age, w, h }); await p.goto(BASE + 'hernyo/'); const log = [];
    // a generátor ellenőrzése korosztályonként egyszer (a nagy kertek lassabbak: ott 1–500 egy képaránnyal, 1–100 a másik kettővel)
    const bad = w !== 412 || h !== 915 ? [] : await p.evaluate((nagy) => {
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], fails = [];
      for (let n = 1; n <= 500; n++) for (const asp of nagy && n > 100 ? [1] : [2.2, 1, 0.4]) {
        const L = window.__hernyo.make(n, nagy, asp), occ = L.occ.slice(), alive = new Set(L.arrows.map(a => a.id)); let prog = true;
        const free = a => { let [x, y] = a.cells[0]; const [dx, dy] = D[a.di]; for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= L.cols || y >= L.rows) return true; const o = occ[y * L.cols + x]; if (o >= 0 && o !== a.id) return false; } };
        while (alive.size && prog) { prog = false; for (const id of [...alive]) { const a = L.arrows[id]; if (free(a)) { alive.delete(id); a.cells.forEach(([x, y]) => { occ[y * L.cols + x] = -1; }); prog = true; } } }
        if (alive.size || L.arrows.length < 2 || (nagy && L.arrows.filter(a => a.sp).length < 3)) fails.push(n + '@' + asp);
      }
      return fails.slice(0, 5);
    }, age === 'nagy');
    if (bad.length) log.push('megoldhatatlan: ' + bad.join(','));
    await p.tap('#play'); await p.waitForTimeout(900);
    const bh = await p.evaluate(() => window.__hernyo.blockedHead());
    if (bh) { const n0 = await p.evaluate(() => window.__hernyo.left()); await p.touchscreen.tap(bh.x, bh.y); await p.waitForTimeout(2200); if (await p.evaluate(() => window.__hernyo.left()) !== n0) log.push('útban lévő hernyó mégis kiment'); }
    // a barna hernyó (nagyoknál minden kertben van) akkor is kijut, ha el van zárva
    const br = age === 'nagy' && await p.evaluate(() => window.__hernyo.special('barna'));
    if (br) { const n0 = await p.evaluate(() => window.__hernyo.left()); await p.touchscreen.tap(br.x, br.y); await p.waitForTimeout(3500); if (await p.evaluate(() => window.__hernyo.left()) !== n0 - 1) log.push('a barna hernyó nem jutott ki'); }
    else if (age === 'nagy') log.push('nincs barna hernyó');
    for (let k = 0; k < 3; k++) {
      const lv = await p.evaluate(() => window.__hernyo.level());
      for (let g = 0; g < 400 && await p.evaluate(() => window.__hernyo.left()) > 0; g++) {
        const fh = await p.evaluate(() => window.__hernyo.freeHead()); if (fh) await p.touchscreen.tap(fh.x, fh.y); await p.waitForTimeout(fh ? 90 : 250);
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 8000 }).then(() => true, () => false)) { log.push(lv + '. kert nem ért véget'); break; }
      await p.tap('#next'); await p.waitForTimeout(400);
      if (await p.evaluate(() => window.__hernyo.level()) !== lv + 1) log.push('nem lépett szintet');
    }
    if (await p.evaluate(a => localStorage.getItem('gyj_hernyo2_' + a), age) !== '4') log.push('a szint nem mentődött');
    R(`Hernyókert ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
  // Tükörtó: 3 kör; rossz hely és csaló kép nem fogadható el, húzás és koppintás felváltva, semmi nem lóg ki
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'tukorto/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [];
    for (let round = 0; round < 3; round++) {
      const keys = await p.$$eval('.slot', s => s.map(x => x.dataset.k));
      if (keys.length > 1) {
        await drag(p, await center(await p.$(`.tile[data-k="${keys[0]}"]`)), await center(await p.$(`.slot[data-k="${keys[1]}"]`))); await p.waitForTimeout(700);
        if (await p.$eval(`.slot[data-k="${keys[1]}"]`, s => s.classList.contains('done'))) log.push('rossz helyre elfogadta');
      }
      const extra = await p.$('.tile[data-extra="1"]');
      if (extra) { await drag(p, await center(extra), await center(await p.$('.slot'))); await p.waitForTimeout(700); if (await p.$$eval('.slot.done', x => x.length)) log.push('csaló képet elfogadta'); }
      for (let i = 0; i < keys.length; i++) {
        const tile = await p.$(`.tile[data-k="${keys[i]}"]`), slot = await p.$(`.slot[data-k="${keys[i]}"]`);
        if ((i + round) % 2) { await drag(p, await center(tile), await center(slot)); await p.waitForTimeout(600); }
        else { await tile.tap(); await p.waitForTimeout(200); await slot.tap(); await p.waitForTimeout(800); }
      }
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 8000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      const off = await p.evaluate(() => [...document.querySelectorAll('.obj,.slot,.tile')].filter(e => { const r = e.getBoundingClientRect(), s = document.getElementById('scene').getBoundingClientRect(); return e.classList.contains('tile') ? (r.bottom > innerHeight || r.right > innerWidth) : (r.left < s.left - 2 || r.right > s.right + 2 || r.top < s.top - 2 || r.bottom > s.bottom + 2); }).length);
      if (off) log.push(round + '. kör: ' + off + ' elem kilóg');
      await p.tap('#next'); await p.waitForTimeout(500);
    }
    R(`Tükörtó ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }

  // Cicajelmez: 5 kör; a rossz cica nem fogadható el (és nem ér véget a kör), a jó cica a kosárba ugrik; semmi nem lóg ki
  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360], ['nagy', 1024, 768]]) {
    const p = await phone(browser, { age, w, h, dpr: 2 }); await p.goto(BASE + 'cica/'); await p.tap('#play'); await p.waitForTimeout(400);
    const log = [];
    for (let round = 0; round < 5; round++) {
      const want = await p.$eval('#kid', k => k.dataset.k), keys = await p.$$eval('.cub:not(.fill)', s => s.map(x => x.dataset.k));
      if (new Set(keys).size !== keys.length) log.push(round + '. kör: két egyforma cica');
      if (keys.filter(k => k === want).length !== 1) { log.push(round + '. kör: nincs pontosan egy jó cica'); break; }
      const wrong = keys.find(k => k !== want);
      await (await p.$(`.cub[data-k="${wrong}"]`)).tap(); await p.waitForTimeout(500);
      if (!await p.$eval('#next', n => n.hidden) || await p.$eval('#pal', x => x.classList.contains('on'))) log.push('rossz cicát elfogadta');
      const off = await p.evaluate(() => [...document.querySelectorAll('.cub,#kid,#basket')].filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).length);
      if (off) log.push(round + '. kör: ' + off + ' elem kilóg');
      const small = await p.$$eval('.cub', s => s.filter(x => x.getBoundingClientRect().width < 64).length); if (small) log.push(round + '. kör: túl kicsi rekesz');
      await (await p.$(`.cub[data-k="${want}"]`)).tap();
      if (!await p.waitForFunction(() => !document.getElementById('next').hidden, null, { timeout: 6000 }).then(() => true, () => false)) { log.push(round + '. kör nem ért véget'); break; }
      if (!await p.$eval('#pal', x => x.classList.contains('on'))) log.push('a cica nem ugrott a kosárba');
      await p.tap('#next'); await p.waitForTimeout(400);
    }
    if (age === 'nagy' && await p.$$eval('.cub:not(.fill)', s => s.length) < 5) log.push('nagyoknál nem nehezedik');
    R(`Cicajelmez ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }

  // Feed&Seed: nem lehet a végtelenségig jobbra-balra menni; a bejárható terület a kerttel arányos
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await phone(browser, { w, h }); await p.goto(BASE + 'feed-seed/'); await p.waitForTimeout(500); await p.tap('#go'); await p.waitForTimeout(700); const log = [];
    const st = () => p.evaluate(() => ({ cam: cam, lim: camLim() }));
    const swipe = async (dir, n) => { for (let k = 0; k < n; k++) { await drag(p, { x: w * (dir > 0 ? 0.8 : 0.2), y: h * 0.4 }, { x: w * (dir > 0 ? 0.2 : 0.8), y: h * 0.4 }, 10); await p.waitForTimeout(60); } await p.waitForTimeout(1300); };
    await swipe(1, 15); let q = await st(); if (q.cam > q.lim[1] + 1) log.push('jobbra túlment: ' + Math.round(q.cam) + ' > ' + Math.round(q.lim[1]));
    await swipe(-1, 30); q = await st(); if (q.cam < q.lim[0] - 1) log.push('balra túlment: ' + Math.round(q.cam) + ' < ' + Math.round(q.lim[0]));
    const W0 = await p.evaluate(() => W); if (q.lim[1] - q.lim[0] > W0 * 1.01) log.push('üres kertnél túl nagy a terület');
    await p.evaluate(() => S.trees.push({ wx: 1500, sp: 0, seed: 7, g: 1 })); await swipe(1, 40); q = await st();
    if (Math.abs(q.cam - q.lim[1]) > 2 || q.lim[1] < 1500) log.push('a nagyobb kertnél nem lehet a széléig menni: ' + Math.round(q.cam) + ' / ' + Math.round(q.lim[1]));
    await p.evaluate(() => S.trees.pop()); await p.waitForTimeout(1500); q = await st(); if (q.cam > q.lim[1] + 1) log.push('a kert szűkülésekor nem tért vissza');
    R(`Feed&Seed: arányos görgetési határ ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }

  // Feed&Seed: minden fa- és bokorfajból 3 elfér; a kert szélén túl nem lehet ültetni; a tornádó fokozatosan oszlik fel; viharban dőlnek a fák és gallyak hullanak
  {
    const p = await phone(browser, { w: 915, h: 412 }); await p.goto(BASE + 'feed-seed/'); await p.waitForTimeout(500); await p.tap('#go'); await p.waitForTimeout(700); const log = [];
    const cap = await p.evaluate(() => { window.toast = () => {}; S.pl = 1; mkRoots(); S.trees = []; S.dec = [];
      const order = SP.map((q, i) => i).sort((a, b) => (SP[b].sz > 1.5) - (SP[a].sz > 1.5) || (SP[a].bush || 0) - (SP[b].bush || 0)); let placed = 0, need = 0;
      for (const i of order) for (let k = 0; k < 3; k++) { need++; S.inv.s[i] = 99; sel = { t: 's', i }; for (let wx = -WORLD; wx <= WORLD; wx += 2) { const n0 = S.trees.length; cam = 0; plant(wx + CX); if (S.trees.length > n0) { placed++; break; } } }
      const n0 = S.trees.length; S.inv.s[0] = 9; sel = { t: 's', i: 0 }; cam = 0; plant(WORLD + 40 + CX); return { need, placed, outside: S.trees.length - n0 }; });
    if (cap.placed !== cap.need) log.push(`nem fér el minden fajból 3: ${cap.placed}/${cap.need}`);
    if (cap.outside) log.push('a kert szélén túl is lehetett ültetni');
    await p.evaluate(() => { S.trees = [{ wx: -120, sp: 0, g: 1, seed: 3 }, { wx: 120, sp: 6, g: 1, seed: 9 }]; cam = 0; parts = []; dzCool = 0; dz = null; startDz('storm'); }); await p.waitForTimeout(6500);
    const st = await p.evaluate(() => ({ lean: stLean(S.trees[0]), dir: WX.dir, tw: parts.filter(q => q.k == 'tw').length }));
    if (!(Math.abs(st.lean) > 0.08) || Math.sign(st.lean) !== Math.sign(st.dir)) log.push('viharban nem dőlnek a fák a szél irányába: ' + JSON.stringify(st));
    if (!(st.tw > 0)) log.push('viharban nem hullanak gallyak, levelek');
    await p.evaluate(() => { dz = null; dzCool = 0; startDz('tornado'); tn.age = 6; tn.x = tn.b + tn.dir * W * 0.31; }); await p.waitForTimeout(1500);
    const t1 = await p.evaluate(() => tn && { out: tn.out || 0 }); if (!t1 || !(t1.out > 0.5)) log.push('a tornádó nem kezd el feloszlani, vagy egy csapásra eltűnt: ' + JSON.stringify(t1));
    await p.waitForTimeout(4500); if (await p.evaluate(() => !!tn)) log.push('a tornádó nem oszlik fel');
    R('Feed&Seed: 3× minden faj, kerítés, vihar, tornádó feloszlása', log.length === 0, log.join('; '), p); await p.context().close();
  }
  // Baktat a kis katica: követi az ujjat, ütközésre felborul és felkel, az erdő végén felszáll, a végén hazaér
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await phone(browser, { w, h }); await p.goto(BASE + 'katica/'); await p.waitForTimeout(600); await p.tap('#play'); await p.waitForTimeout(900); const log = [];
    const st = () => p.evaluate(() => KT.s);
    // indulás után áll, és a segítő animáció mutatja, hogy nyomni kell
    { await p.waitForTimeout(900); const q0 = await st(); if (!(q0.hint > 0.5)) log.push('nem jelenik meg a segítő animáció: ' + q0.hint); if (q0.dist > 1) log.push('nyomás nélkül is elindul: ' + q0.dist); }
    await p.touchscreen.tap(w * 0.85, h * 0.5); await p.mouse.move(w * 0.85, h * 0.6); await p.mouse.down(); await p.waitForTimeout(1200); await p.mouse.up();
    let q = await st(); if (!(q.bx > q.hw * 0.3)) log.push('nem megy az ujj felé: ' + q.bx); if (!(q.dist > 5)) log.push('nyomva nem halad: ' + q.dist); if (q.hint > 0.3) log.push('nyomás közben is látszik a segítség');
    { await p.waitForTimeout(1000); const a = (await st()).dist; await p.waitForTimeout(1000); const c = (await st()).dist; if (c - a > 0.5) log.push('elengedve nem áll meg: ' + (c - a)); }
    await p.evaluate(() => KT.hitNow()); await p.waitForTimeout(300); q = await st(); if (q.st !== 'flip') log.push('ütközéskor nem borul fel: ' + q.st);
    await p.waitForTimeout(2200); q = await st(); if (q.st !== 'walk') log.push('nem kel fel: ' + q.st);
    await p.evaluate(() => { KT.go(true); KT.jump(KT.s.ST0[KT.s.FLY0] - 15); }); await p.waitForTimeout(6500); await p.evaluate(() => KT.go(false)); q = await st(); if (!q.flying || q.stI !== q.FLY0) log.push('az erdő végén nem száll fel: ' + JSON.stringify(q));
    await p.evaluate(() => KT.hitNow()); await p.waitForTimeout(400); q = await st(); if (q.st !== 'fall') log.push('repülés közben nem zuhan le: ' + q.st);
    await p.waitForTimeout(3800); q = await st(); if (q.st !== 'fly') log.push('zuhanás után nem repül tovább: ' + q.st);
    // a hosszú út helyszínen belül is mentődik: kilépés és újra Játék után onnan folytatja
    await p.evaluate(() => KT.jump(KT.s.ST0[3] + 5000)); await p.waitForTimeout(5200); const d0 = (await st()).dist;
    await p.tap('#pauseB'); await p.waitForTimeout(300); await p.tap('#toMenu'); await p.waitForTimeout(500); await p.tap('#play'); await p.waitForTimeout(800); q = await st();
    if (q.stI !== 3 || !q.flying || Math.abs(q.dist - d0) > 250) log.push('nem onnan folytatja, ahol abbahagyta: ' + JSON.stringify({ d0, d: q.dist, stI: q.stI }));
    await p.evaluate(() => { KT.go(true); KT.jump(KT.s.TOTAL - 160); }); await p.waitForTimeout(9000); q = await st();
    if (!q.ended || !(await p.isVisible('#end'))) log.push('nem ér haza: ' + JSON.stringify(q));
    R(`Katica: nyomva halad, elengedve áll, felborulás, felszállás, folytatás, hazaérés ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
  }
  // Az új játékok (Álmos macik, Rendrakás, Gyűrűpiramis, Kirakó, Kütyütábla, Hol táncol a kutyus?, Varázsceruza): saját végigjátszásuk a tests/uj/ mappában, 4 kijelzőméreten
  if (part !== '1') for (const g of ['macik', 'rendrakas', 'piramis', 'kirako', 'kutyutabla', 'kutyus', 'ceruza', 'ujkorok'].filter(g => !part || (g === 'ujkorok') === (part === '3'))) await require('./uj/' + g)(browser, R, { BASE, phone, center, drag });
};
