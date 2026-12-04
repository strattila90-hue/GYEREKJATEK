// Offline: a service worker telepítése után hálózat nélkül is minden oldal betölt, hibátlanul, ép képekkel.
const { BASE, PAGES, phone } = require('./lib');

module.exports = async function offline(browser, report) {
  const p = await phone(browser);
  await p.goto(BASE); await p.waitForTimeout(300);
  // az update.js csak https-en regisztrál, ezért itt kézzel
  const active = await p.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); const r = await navigator.serviceWorker.ready; return !!r.active; });
  await p.waitForFunction(async () => { const ks = await caches.keys(); if (!ks.length) return false; return (await (await caches.open(ks[0])).keys()).length > 40; }, null, { timeout: 20000, polling: 500 }).catch(() => { });
  const n = await p.evaluate(async () => { let t = 0; for (const k of await caches.keys()) t += (await (await caches.open(k)).keys()).length; return t; });
  report('offline', 'service worker aktív, gyorsítótár feltöltve', active && n > 40, n + ' elem');
  await p.context().setOffline(true);
  for (const pg of PAGES) {
    const before = p.errs.length; let st = null, err = '';
    try {
      await p.goto(BASE + pg, { waitUntil: 'load', timeout: 10000 }); await p.waitForTimeout(500);
      st = await p.evaluate(() => ({ gate: typeof window.GYJ_parent, broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src && !i.src.startsWith('data:')).map(i => i.src.split('/').pop()) }));
    } catch (e) { err = e.message.split('\n')[0]; }
    const newErrs = p.errs.slice(before);
    const ok = !err && st && st.gate === 'function' && st.broken.length === 0 && newErrs.length === 0;
    report('offline', (pg || 'hub') + ' hálózat nélkül', ok, [err, st && st.broken.length ? 'törött kép: ' + st.broken.join(',') : '', ...newErrs].filter(Boolean).join(' | '));
  }
  await p.context().close();
};
