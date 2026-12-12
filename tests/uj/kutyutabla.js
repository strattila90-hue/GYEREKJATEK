// Kütyütábla: 3 tábla, minden kütyüt megérintünk / elhúzunk, és ellenőrizzük, hogy reagált (data-on / data-n változott);
// több ujj egyszerre két kütyün működik, egy kütyün egyszerre csak egy ujj számít, a tenyér nem zavar; semmi nem lóg ki.
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  const touch = async (p, pts) => {
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts });
    await p.waitForTimeout(60);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  };
  // körív mentén húzás (tekerő, óra)
  const arc = async (p, c, r, a0, a1, steps = 14) => {
    const cdp = await p.context().newCDPSession(p);
    const at = (a) => [{ x: c.x + r * Math.cos(a * Math.PI / 180), y: c.y + r * Math.sin(a * Math.PI / 180), id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(a0) });
    for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(a0 + (a1 - a0) * i / steps) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  };
  const st = (p, g) => p.$eval(`.gadget[data-g="${g}"]`, (e) => (e.dataset.on || '') + '|' + e.dataset.n + '|' + (e.dataset.s || ''));
  const box = async (p, g) => (await p.$(`.gadget[data-g="${g}"]`)).boundingBox();
  const DRAG = ['tekero', 'ora', 'cipzar', 'abakusz'];

  async function act(p, g, kind) {
    const b = await box(p, g), c = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    if (kind === 'tap') { await p.touchscreen.tap(c.x, c.y); return; }
    if (g === 'tekero' || g === 'ora') return arc(p, c, b.height * 0.33, -160, -20);
    if (g === 'cipzar') return drag(p, c, { x: c.x, y: c.y + b.height * 0.45 }, 10);
    if (g === 'abakusz') { const s = { x: b.x + b.width * 64 / 400, y: b.y + b.height * 56 / 200 }; return drag(p, s, { x: s.x + b.width * 0.3, y: s.y }, 10); }
    return drag(p, c, { x: c.x - b.width * 0.3, y: c.y }, 8); // retesz, kulcs, kormány, kapcsoló: elhúzás
  }

  for (const [age, w, h] of [['kicsi', 412, 915], ['nagy', 412, 915], ['nagy', 915, 412], ['kicsi', 640, 360]]) {
    const p = await phone(browser, { age, w, h, dpr: 1 }); await p.goto(BASE + 'kutyutabla/'); await p.tap('#play'); await p.waitForTimeout(500);
    const log = [], seen = new Set();
    for (let board = 0; board < 3; board++) {
      const bi = await p.$eval('#board', (b) => +b.dataset.b);
      if (bi !== board) { log.push(`${board}. tábla helyett ${bi}`); break; }
      const names = await p.$$eval('.gadget', (s) => s.map((x) => x.dataset.g));
      if (names.length < 6 || names.length > 9) log.push(`${board}. tábla: ${names.length} kütyü`);
      if (new Set(names).size !== names.length) log.push(`${board}. tábla: ismétlődő kütyü`);
      seen.add(names.join(','));
      // minden kütyü: először a fő mozdulat (húzás vagy koppintás), aztán a másik is
      for (const g of names) {
        for (const kind of DRAG.includes(g) ? ['drag', 'tap'] : ['tap', 'drag']) {
          if (g === 'gombok' && kind === 'drag') continue;
          const before = await st(p, g); await act(p, g, kind); await p.waitForTimeout(g === 'ajto' || g === 'cipzar' || g === 'zar' ? 900 : 350);
          const after = await st(p, g);
          if (before === after) log.push(`${board}. tábla ${g} (${kind}) nem reagált`);
        }
      }
      // több ujj: két kütyü egyszerre reagál; egy kütyün két ujj csak egyszer számít; a tenyér nem zavar
      if (board === 0) {
        const a = await box(p, 'csengo'), bb = await box(p, 'gombok');
        const pa = { x: a.x + a.width / 2, y: a.y + a.height / 2, id: 1 }, pb = { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, id: 2 };
        const n0 = [await st(p, 'csengo'), await st(p, 'gombok')];
        await touch(p, [pa, pb]); await p.waitForTimeout(300);
        if (await st(p, 'csengo') === n0[0] || await st(p, 'gombok') === n0[1]) log.push('két ujj két kütyün: nem reagált mindkettő');
        const g0 = +(await p.$eval('.gadget[data-g="gombok"]', (e) => e.dataset.n));
        await touch(p, [{ ...pb, id: 3 }, { x: pb.x + bb.width * 0.3, y: pb.y, id: 4 }]); await p.waitForTimeout(300);
        const g1 = +(await p.$eval('.gadget[data-g="gombok"]', (e) => e.dataset.n));
        if (g1 - g0 !== 1) log.push('egy kütyün két ujj: ' + (g1 - g0) + ' reakció');
        const c0 = await st(p, 'csengo');
        await touch(p, [{ ...pa, id: 5, radiusX: 70, radiusY: 70 }]); await p.waitForTimeout(300);
        if (await st(p, 'csengo') !== c0) log.push('a tenyér is működtette');
      }
      // semmi nem lóg ki, nem takarja a házikót/fogaskereket, a kütyük elég nagyok és nem fedik egymást
      const bad = await p.evaluate(() => {
        const out = [], B = document.getElementById('board').getBoundingClientRect(), W = innerWidth, H = innerHeight;
        if (B.left < 0 || B.top < 0 || B.right > W || B.bottom > H) out.push('a tábla kilóg');
        const top = [...document.querySelectorAll('.kit-top > *')].map((e) => e.getBoundingClientRect());
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        if (top.some((t) => hit(t, B))) out.push('a tábla alatt a házikó/fogaskerék');
        const nx = document.getElementById('next'), N = nx.getBoundingClientRect();
        if (nx.hidden || N.width < 60 || N.left < 0 || N.top < 0 || N.right > W || N.bottom > H) out.push('a lapozó gomb nem látszik');
        if (hit(N, B)) out.push('a lapozó gomb a táblán');
        const gs = [...document.querySelectorAll('.gadget')].map((e) => [e.dataset.g, e.getBoundingClientRect()]);
        gs.forEach(([g, r], i) => {
          if (r.left < B.left - 1 || r.top < B.top - 1 || r.right > B.right + 1 || r.bottom > B.bottom + 1) out.push(g + ' kilóg');
          if (Math.min(r.width, r.height) < 84) out.push(g + ' kicsi: ' + Math.round(r.height));
          gs.slice(i + 1).forEach(([g2, r2]) => { if (hit(r, r2)) out.push(g + '/' + g2 + ' átfed'); });
        });
        return out;
      });
      if (bad.length) log.push(`${board}. tábla: ` + bad.join(', '));
      await p.tap('#next'); await p.waitForTimeout(700);
    }
    if (seen.size !== 3) log.push('a táblák nem különbözők');
    if (await p.$eval('#board', (b) => +b.dataset.b) !== 0) log.push('a lapozó nem tér vissza az elsőre');
    R(`Kütyütábla ${age} ${w}×${h}`, log.length === 0, log.join('; '), p); await p.context().close();
  }
};
