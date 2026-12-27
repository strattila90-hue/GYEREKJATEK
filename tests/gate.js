// Szülői zár: csak a folyamatos, egyujjas 3 másodperces nyomás nyitja; koppintás, püfölés, két ujj nem.
const { BASE, phone } = require('./lib');

const touch = (cdp, type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
const CASES = [
  ['dupla koppintás', false, async (cdp, x, y, p) => { for (const id of [1, 2]) { await touch(cdp, 'touchStart', [{ x, y, id }]); await p.waitForTimeout(80); await touch(cdp, 'touchEnd', []); await p.waitForTimeout(80); } }],
  ['gyors püfölés 5×', false, async (cdp, x, y, p) => { for (let id = 1; id <= 5; id++) { await touch(cdp, 'touchStart', [{ x, y, id }]); await p.waitForTimeout(40); await touch(cdp, 'touchEnd', []); await p.waitForTimeout(150); } }],
  ['2 mp nyomás', false, async (cdp, x, y, p) => { await touch(cdp, 'touchStart', [{ x, y, id: 1 }]); await p.waitForTimeout(2000); await touch(cdp, 'touchEnd', []); }],
  ['két ujj 3,5 mp', false, async (cdp, x, y, p) => { await touch(cdp, 'touchStart', [{ x, y, id: 1 }]); await p.waitForTimeout(100); await touch(cdp, 'touchStart', [{ x, y, id: 1 }, { x: x + 20, y: y + 10, id: 2 }]); await p.waitForTimeout(3500); await touch(cdp, 'touchEnd', []); }],
  ['3,3 mp egyujjas nyomás', true, async (cdp, x, y, p) => { await touch(cdp, 'touchStart', [{ x, y, id: 1 }]); await p.waitForTimeout(3300); await touch(cdp, 'touchEnd', []); }],
];

module.exports = async function gate(browser, report) {
  for (const [name, want, fn] of CASES) {
    const p = await phone(browser); await p.goto(BASE + 'arnyek/'); await p.waitForTimeout(400);
    await p.click('.kit-gear'); await p.waitForTimeout(300);
    const r = await (await p.$('#gyjGate .hold')).boundingBox(); const cdp = await p.context().newCDPSession(p);
    await fn(cdp, r.x + r.width / 2, r.y + r.height / 2, p); await p.waitForTimeout(3600);
    const opened = await p.evaluate(() => !!document.querySelector('.kit-sheet'));
    report('gate', `${name} → ${want ? 'nyílik' : 'zárva marad'}`, opened === want && p.errs.length === 0, (opened ? 'megnyílt' : 'zárva') + ' ' + p.errs.join(' | '));
    await p.context().close();
  }
  // Magból erdő: a menü Frissítés gombja koppintásra nem tölt újra (csak a kapu jön fel), 3 mp nyomásra igen
  const p = await phone(browser, { w: 915, h: 412, dpr: 2 }); await p.goto(BASE + 'feed-seed/'); await p.waitForTimeout(500);
  await p.tap('#upd'); await p.waitForTimeout(800);
  const h = await p.$('#gyjGate .hold'), stay = !new URL(p.url()).search;
  let done = false;
  if (h && stay) {
    const r = await h.boundingBox(), cdp = await p.context().newCDPSession(p);
    await touch(cdp, 'touchStart', [{ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 }]);
    done = await p.waitForURL(/\?v=\d+/, { timeout: 8000 }).then(() => true, () => false);
  }
  report('gate', 'Magból erdő: a Frissítés csak a szülői kapun át tölt újra', !!h && stay && done && p.errs.length === 0, JSON.stringify({ kapu: !!h, maradt: stay, frissult: done }) + ' ' + p.errs.join(' | '));
  await p.context().close();
};
