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
};
