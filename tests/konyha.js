// Főzőcske (konyha): minden hely betölt mindkét tájolásban, és a fő mozdulatok valódi érintéssel működnek
// (pizza a deszkán és a sütőben, fagyi a tartóban és kanállal, tűzhely, mosogató).
const { BASE, phone } = require('./lib');

async function open(browser, hely, w, h) {
  const p = await phone(browser, { age: 'nagy', w, h });
  await p.addInitScript(x => { try { localStorage.setItem('konyha-hely', x); } catch (e) { } }, hely);
  await p.goto(BASE + 'konyha/'); await p.waitForTimeout(700);
  const cdp = await p.context().newCDPSession(p);
  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  // tárgy levétele a polcról (megfogva marad), a polc szükség esetén odagörget
  p.grab = async (k) => { await p.evaluate(k => window.__K.ST[window.__K.station].shelfPos(k), k); await p.waitForTimeout(450);
    const s0 = await p.evaluate(k => window.__K.ST[window.__K.station].shelfPos(k), k); await T('touchStart', s0.x, s0.y - 10); for (let i = 1; i <= 4; i++) await T('touchMove', s0.x, s0.y - 10 + i * 6); return s0; };
  p.tapShelf = async (k) => { await p.evaluate(k => window.__K.ST[window.__K.station].shelfPos(k), k); await p.waitForTimeout(450);
    const s0 = await p.evaluate(k => window.__K.ST[window.__K.station].shelfPos(k), k); await T('touchStart', s0.x, s0.y - 10); await T('touchEnd'); await p.waitForTimeout(400); };
  p.T = T; p.st = (fn, arg) => p.evaluate(fn, arg);
  return p;
}

module.exports = async function konyha(browser, report) {
  const R = (name, ok, info, p) => report('konyha', name, ok && p.errs.length === 0, [info, ...p.errs].filter(Boolean).join(' | '));

  // 1) Minden hely kirajzolódik álló és fekvő telefonon, hiba nélkül
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await open(browser, 'kave', w, h); const bad = [];
    for (const id of ['kave', 'mikro', 'pizza', 'tuzhely', 'fagyi', 'mosogato', 'asztal']) {
      await p.evaluate(id => window.__K.go(id), id); await p.waitForTimeout(350);
      if (await p.evaluate(() => !window.__K.ST[window.__K.station].sh)) bad.push(id);
    }
    R(`Minden hely betölt ${w}×${h}`, bad.length === 0, bad.join(','), p); await p.context().close();
  }

  for (const [w, h] of [[412, 915], [915, 412]]) {
    // 2) Pizza: koppintásra a deszkára kerül, sodrófa, szósz pontosan a pizzára, feltét, sütő közelről
    {
      const p = await open(browser, 'pizza', w, h), log = [];
      await p.tapShelf('pizza');
      const B = await p.st(() => window.__K.ST.pizza.B);
      if (await p.st(() => (window.__K.ST.pizza.items.find(o => o.k === 'pizza') || {}).zone) !== 'board') log.push('a tészta nem a deszkára került');
      await p.grab('sodrofa'); for (let r = 0; r < 14; r++) for (let i = 0; i <= 6; i++) { await p.T('touchMove', B.x + (r % 2 ? 60 - i * 20 : -60 + i * 20), B.y); await p.waitForTimeout(16); } await p.T('touchEnd'); await p.waitForTimeout(250);
      await p.grab('szosz'); for (let i = 0; i < 70; i++) { await p.T('touchMove', B.x + Math.cos(i / 6) * B.R * 0.35, B.y - 50 + Math.sin(i / 6) * B.R * 0.25); await p.waitForTimeout(30); } await p.T('touchEnd'); await p.waitForTimeout(300);
      // a szósz és a sajt az ujj alá kerül (a pizza felső felére is), nem csak lejjebb
      const sv = await p.st(() => { const d = window.__K.ST.pizza.items.find(o => o.k === 'pizza').data; return { top: d.sauce.filter(q => q.v < -0.2).length, out: d.sauce.filter(q => q.u * q.u + q.v * q.v > 1.01).length }; });
      if (sv.top < 5 || sv.out) log.push('a szósz nem az ujj alá kerül: ' + JSON.stringify(sv));
      await p.grab('sajt'); for (let i = 0; i < 40; i++) { await p.T('touchMove', B.x + Math.cos(i / 5) * B.R * 0.3, B.y + Math.sin(i / 5) * B.R * 0.3); await p.waitForTimeout(30); } await p.T('touchEnd'); await p.waitForTimeout(300);
      const ch = await p.st(() => { const st = window.__K.ST.pizza, z = st.items.find(o => o.k === 'pizza'), sj = st.items.find(o => o.k === 'sajt'); return { n: z.data.cheese.length, onPz: !!sj && Math.hypot(sj.x - st.B.x, sj.y + sj.h * 0.3 - st.B.y) < st.B.R }; });
      if (ch.n < 20) log.push('kevés sajt: ' + ch.n); if (ch.onPz) log.push('a sajt a pizzán maradt (eltakarja)');
      await p.grab('szalami'); await p.T('touchMove', B.x + 10, B.y + 5); await p.waitForTimeout(50); await p.T('touchEnd'); await p.waitForTimeout(250);
      const d = await p.st(() => { const z = window.__K.ST.pizza.items.find(o => o.k === 'pizza'); return { flat: z.data.flat, sauce: z.data.sauce.length, tops: z.data.tops.length }; });
      if (d.flat < 1) log.push('nem nyúlt ki'); if (d.sauce < 10) log.push('kevés szósz: ' + d.sauce); if (d.tops < 1) log.push('nincs feltét');
      // sütőbe, ajtó be -> közeli nézet; a „Kinyit” gomb kinyitja
      await p.st(() => { const st = window.__K.ST.pizza, z = st.items.find(o => o.k === 'pizza'); st.m.openT = 1; z.zone = 'oven'; st.toggleDoor(); });
      await p.waitForTimeout(500);
      if (!await p.st(() => window.__K.ST.pizza.m.zoom)) log.push('nem nyílt meg a közeli nézet');
      const k = await p.st(() => { const c = window.__K.ST.pizza.zctl[0]; return { x: c.x, y: c.y }; });
      for (let i = 0; i < 3; i++) { await p.touchscreen.tap(k.x, k.y); await p.waitForTimeout(150); }
      if (await p.st(() => window.__K.ST.pizza.m.temp) !== 3) log.push('a hőfok tekerő nem állítható');
      const ob = await p.st(() => { const c = window.__K.ST.pizza.zctl[3]; return { x: c.x, y: c.y }; });
      await p.touchscreen.tap(ob.x, ob.y); await p.waitForTimeout(400);
      const st2 = await p.st(() => ({ z: window.__K.ST.pizza.m.zoom, o: window.__K.ST.pizza.m.openT }));
      if (st2.z || !st2.o) log.push('a Kinyit gomb nem működik');
      R(`Pizza: deszka, szósz, sütő közelről ${w}×${h}`, log.length === 0, log.join('; ') + ' ' + JSON.stringify(d), p); await p.context().close();
    }
    // 3) Fagyi: tölcsér a tartóba, kar -> fagyi; kanál a vitrinben -> gombóc a tölcsérbe
    {
      const p = await open(browser, 'fagyi', w, h), log = [];
      const n0 = await p.st(() => { const st = window.__K.ST.fagyi; return { x: st.noz[0].x, y: st.RY }; });
      await p.grab('tolcser'); await p.T('touchMove', n0.x, n0.y - 20); await p.waitForTimeout(60); await p.T('touchEnd'); await p.waitForTimeout(300);
      if (await p.st(() => (window.__K.ST.fagyi.items.find(o => o.k === 'tolcser') || {}).zone) !== 'n0') log.push('a tölcsér nem került a tartóba');
      const lv = await p.st(() => { const c = window.__K.ST.fagyi.ctl[0]; return { x: c.x, y: c.y + c.len * 0.5 }; });
      await p.touchscreen.tap(lv.x, lv.y); await p.waitForTimeout(1600);
      const ice1 = await p.st(() => window.__K.ST.fagyi.items.find(o => o.k === 'tolcser').data.ice.reduce((a, b) => a + b.amt, 0));
      if (ice1 < 0.2) log.push('nem jött fagyi: ' + ice1.toFixed(2));
      const tub = await p.st(() => { const t = window.__K.ST.fagyi.tubs[2]; return { x: t.x + t.w / 2, y: t.y + t.h * 0.3 }; });
      const off = await p.st(() => { const k = window.__K.K.fagyiskanal, s = window.__K.s; return { dx: k.w * s * 0.16, dy: k.h * s * 0.3 }; });
      await p.grab('fagyiskanal');
      for (let i = 0; i < 40; i++) { await p.T('touchMove', tub.x + off.dx + (i % 2 ? 18 : -18), tub.y - off.dy + (i % 3) * 4); await p.waitForTimeout(30); }
      const ball = await p.st(() => { const it = window.__K.ST.fagyi.items.find(o => o.k === 'fagyiskanal'); return !!(it && it.data.ball); });
      if (!ball) log.push('a kanál nem szedett gombócot');
      const cone = await p.st(() => { const o = window.__K.ST.fagyi.items.find(q => q.k === 'tolcser'); return { x: o.x, y: o.y - o.h * 0.6 }; });
      for (let i = 0; i < 6; i++) { await p.T('touchMove', cone.x + off.dx, cone.y - off.dy - 30 + i * 6); await p.waitForTimeout(40); } await p.T('touchEnd'); await p.waitForTimeout(300);
      const balls = await p.st(() => window.__K.ST.fagyi.items.find(o => o.k === 'tolcser').data.ice.filter(l => l.ball).length);
      if (balls < 1) log.push('a gombóc nem került a tölcsérbe');
      R(`Fagyi: tartó, kar, kanalazott gombóc ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
    }
    // 4) Tűzhely: lábas az égőre, gomb -> láng; 5) Mosogató: csap -> víz a medencében
    {
      const p = await open(browser, 'tuzhely', w, h), log = [];
      const b = await p.st(() => { const st = window.__K.ST.tuzhely, b = st.burn[2]; return { x: b.x, y: b.y }; });
      await p.grab('labas'); const hh = await p.st(() => window.__K.K.labas.h * window.__K.s * 0.5);
      await p.T('touchMove', b.x, b.y - hh); await p.waitForTimeout(60); await p.T('touchEnd'); await p.waitForTimeout(300);
      if (await p.st(() => (window.__K.ST.tuzhely.items.find(o => o.k === 'labas') || {}).zone) !== 'b2') log.push('a lábas nem került az égőre');
      const k = await p.st(() => { const c = window.__K.ST.tuzhely.ctl[2]; return { x: c.x, y: c.y }; });
      await p.touchscreen.tap(k.x, k.y); await p.waitForTimeout(300);
      if (!await p.st(() => window.__K.ST.tuzhely.m.b[2])) log.push('nem gyulladt be');
      R(`Tűzhely: égő és gomb ${w}×${h}`, log.length === 0, log.join('; '), p);
      // Eszközök: a merőkanál és a fakanál a polc rögzített jobb szélén, nem a hozzávalók között; fakanállal kevergetni lehet, és visszatehető a helyére
      {
        const log2 = [];
        const r = await p.st(() => { const st = window.__K.ST.tuzhely; return { rail: st.rail ? st.rail.slots.map(q => q.e.k) : [], shelf: st.sh.slots.map(q => q.e.k) }; });
        for (const k of ['merokanal', 'fakanal']) { if (!r.rail.includes(k)) log2.push(k + ' nincs az eszközök között'); if (r.shelf.includes(k)) log2.push(k + ' a hozzávalók között is ott van'); }
        if (r.shelf.includes('szivacs') || r.rail.includes('szivacs')) log2.push('a szivacs a polcon van (az eszköztárban kell lennie)');
        await p.st(() => { const st = window.__K.ST.tuzhely, pot = st.items.find(o => o.k === 'labas'); pot.data.ing.push({ k: 'repa', u: 0.6, v: 0, a: 0, cook: 0 }); });
        const pot = await p.st(() => { const o = window.__K.ST.tuzhely.items.find(q => q.k === 'labas'); return { x: o.x, y: o.y }; });
        const fh = await p.st(() => window.__K.K.fakanal.h * window.__K.s * 0.3 * 1.0);
        await p.grab('fakanal');
        for (let i = 0; i < 40; i++) { await p.T('touchMove', pot.x + Math.cos(i / 3) * 30, pot.y - fh - 10 + Math.sin(i / 3) * 10); await p.waitForTimeout(25); }
        const u = await p.st(() => window.__K.ST.tuzhely.items.find(q => q.k === 'labas').data.ing.slice(-1)[0]);
        if (Math.abs(u.u - 0.6) < 0.02 && Math.abs(u.v) < 0.02) log2.push('a fakanál nem keveri a levest');
        const rp = await p.st(() => window.__K.ST.tuzhely.shelfPos('fakanal'));
        for (let i = 1; i <= 8; i++) { await p.T('touchMove', pot.x + (rp.x - pot.x) * i / 8, pot.y + (rp.y - pot.y) * i / 8); await p.waitForTimeout(30); }
        await p.waitForTimeout(150); await p.T('touchEnd'); await p.waitForTimeout(250);
        if (await p.st(() => window.__K.ST.tuzhely.items.some(q => q.k === 'fakanal'))) log2.push('a fakanál nem akasztható vissza');
        R(`Eszközök a polcon, fakanál ${w}×${h}`, log2.length === 0, log2.join('; ') + ' ' + JSON.stringify(r.rail), p);
      }
      await p.evaluate(() => window.__K.go('mosogato')); await p.waitForTimeout(400);
      const lev = await p.st(() => { const c = window.__K.ST.mosogato.ctl[0]; return { x: c.x, y: c.y }; });
      await p.touchscreen.tap(lev.x, lev.y); await p.waitForTimeout(3500);
      const water = await p.st(() => window.__K.ST.mosogato.m.water);
      R(`Mosogató: csap, víz a medencében ${w}×${h}`, water > 0.05, 'víz=' + water.toFixed(2), p); await p.context().close();
    }
  }

  // 6) Pizza lépésjelző és nyilak: kész feltét -> „Sütőbe!” nyíl a sütőbe visz; megsülve „Tálalás” nyíl az asztalhoz
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await open(browser, 'pizza', w, h), log = [];
    await p.st(() => { const K = window.__K, st = K.ST.pizza, z = K.mk('pizza', st.B.x, st.B.y); z.zone = 'board'; z.data.flat = 1;
      for (let i = 0; i < 20; i++) z.data.sauce.push({ u: 0.3 * Math.cos(i), v: 0.3 * Math.sin(i), r: 0.15 }); for (let i = 0; i < 10; i++) z.data.cheese.push({ u: 0.2 * Math.cos(i), v: 0.2 * Math.sin(i), a: i });
      z.data.tops.push({ k: 'szalami', u: 0.2, v: 0.1, a: 0 }, { k: 'gomba', u: -0.2, v: 0, a: 0 }); st.items.push(z); });
    await p.waitForTimeout(500);
    const ui = await p.st(() => { const el = document.getElementById('steps'), now = el.querySelector('.stp.now'); return { vis: !el.hidden, now: now ? +now.dataset.i : -1, done: el.querySelectorAll('.stp.done').length, arrow: !!window.__K.ST.pizza.arrow }; });
    if (!ui.vis) log.push('nem látszik a lépésjelző'); if (ui.now !== 5 || ui.done !== 5) log.push('rossz lépés: ' + JSON.stringify(ui)); if (!ui.arrow) log.push('nincs nyíl a sütőhöz');
    const g = await p.st(() => { const b = window.__K.ST.pizza.goBtn; return { x: b.x, y: b.y }; });
    await p.touchscreen.tap(g.x, g.y); await p.waitForTimeout(1400);
    const o = await p.st(() => { const st = window.__K.ST.pizza, z = st.items.find(q => q.k === 'pizza'); return { zone: z && z.zone, zoom: st.m.zoom, temp: st.m.temp }; });
    if (o.zone !== 'oven' || !o.zoom || !o.temp) log.push('a nyíl nem tette a sütőbe: ' + JSON.stringify(o));
    await p.st(() => { const st = window.__K.ST.pizza; st.items.find(q => q.k === 'pizza').data.bake = 1.1; st.m.zoom = 0; }); await p.waitForTimeout(600);
    const g2 = await p.st(() => { const st = window.__K.ST.pizza, b = st.goBtn; return { x: b.x, y: b.y, act: st.arrow && st.arrow.act }; });
    if (g2.act !== 'serve') log.push('nincs tálalás nyíl');
    await p.touchscreen.tap(g2.x, g2.y); await p.waitForTimeout(1200);
    const f = await p.st(() => ({ left: window.__K.ST.pizza.items.some(q => q.k === 'pizza'), table: window.__K.ST.asztal.items.length, done: document.querySelectorAll('#steps .stp.done').length }));
    if (f.left || f.table < 1 || f.done !== 7) log.push('nem tálalta fel: ' + JSON.stringify(f));
    R(`Pizza: lépésjelző és nyilak ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }

  // 7) Túlcsordulás: teli tálba csorgó víz -> a kifolyó cseppek nem eshetnek vissza ugyanabba az edénybe
  //    (különben az öntés után is magától fennmarad a csepp- és buborékáradat, és akadozik a kép)
  {
    const p = await open(browser, 'mosogato', 412, 915);
    const n = await p.st(async () => { const K = window.__K, st = K.ST.mosogato, s = K.s, t = K.mk('tal', st.B.x0 + s * 1.5, st.B.y1 - s); t.data.liq = { viz: 1 }; st.items.push(t);
      await new Promise(r => setTimeout(r, 600)); const end = performance.now() + 2000;
      while (performance.now() < end) { for (let i = 0; i < 3; i++) K.fx().push({ t: 'liq', liq: 'viz', x: t.x + (Math.random() - 0.5) * t.w * 0.3, y: t.y - t.h * 1.2, sy: t.y - t.h * 1.2, vx: 0, vy: 60, life: 4, max: 4, r: s * 0.075, col: '#9fd8ff', amt: 0.022 }); await new Promise(r => requestAnimationFrame(r)); }
      await new Promise(r => setTimeout(r, 3000)); return K.fx().length; });
    R('Túlcsordulás: nincs önfenntartó csepp-áradat', n < 60, 'részecskék 3 mp-cel az öntés után: ' + n, p); await p.context().close();
  }
  // 8) Valósághű hőmérséklet: a gépből forró kávé jön, kint kihűl, a mackó előbb megfújja a forró italt
  {
    const p = await open(browser, 'asztal', 412, 915);
    const r = await p.st(async () => { const K = window.__K, kv = K.ST.kave; const cup = K.mk('bogre', 100, 100); cup.zone = 'spout'; kv.items.push(cup); const t0 = cup.temp;
      kv.start('kave'); await new Promise(r => setTimeout(r, 7000)); const hot = cup.temp; K.serve(cup, kv);
      const liq0 = JSON.stringify(cup.data.liq); K.eat(cup, cup.x, cup.y); const blown = JSON.stringify(cup.data.liq) === liq0 && cup.temp < hot;
      const m = K.mk('bogre', 0, 0); m.temp = 80; K.ST.asztal.items.push(m); m.data.liq = { tej: 0.5 }; await new Promise(r => setTimeout(r, 4000));
      return { t0, hot, blown, cooled: m.temp }; });
    R('Forró ital: kihűl, előbb megfújja', r.t0 === 20 && r.hot > 66 && r.blown && r.cooled < 78 && r.cooled > 40, JSON.stringify(r), p); await p.context().close();
  }
  // 9) Felső eszköztár (szivacs, kuka, tipp, hang, villany)
  await require('./konyha-hud')(browser, report);
};
