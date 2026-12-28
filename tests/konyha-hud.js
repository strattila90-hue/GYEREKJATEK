// Főzőcske felső eszköztára: a szivacs kihúzható és takarít, a kukába ejtett tárgy eltűnik, a tipp gomb beszél,
// hosszan nyomva a hang ki/be kapcsol; a csempepolc alul van, a helyek felül.
const { BASE, phone } = require('./lib');
module.exports = async function konyhaHud(browser, report) {
  for (const [w, h] of [[412, 915], [915, 412]]) {
    const p = await phone(browser, { age: 'nagy', w, h }); const log = [];
    await p.addInitScript(() => { try { localStorage.setItem('konyha-hely', 'kave'); } catch (e) { } });
    await p.goto(BASE + 'konyha/'); await p.waitForTimeout(800);
    const cdp = await p.context().newCDPSession(p);
    const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const L = await p.evaluate(() => window.__K.L);
    const nav = await p.evaluate(() => document.getElementById('nav').getBoundingClientRect().bottom);
    if (nav > L.TOPH + 2) log.push('a helysor nem felül van');
    if (L.SB > L.H * 0.85 || L.SB < L.H * 0.7) log.push('a polc nem alul van: SB=' + L.SB);
    // szivacs húzása az eszköztárból a pultra
    const sb = await p.evaluate(() => { const r = document.getElementById('sponge').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    const cy = await p.evaluate(() => window.__K.ST.kave.cy);
    await T('touchStart', sb.x, sb.y); for (let i = 1; i <= 8; i++) await T('touchMove', sb.x - i * 15, sb.y + (cy - 40 - sb.y) * i / 8); await T('touchEnd'); await p.waitForTimeout(400);
    if (!await p.evaluate(() => window.__K.ST.kave.items.some(o => o.k === 'szivacs'))) log.push('a szivacs nem került a konyhába');
    // a szivacs a kukába
    const it = await p.evaluate(() => { const o = window.__K.ST.kave.items.find(q => q.k === 'szivacs'); return { x: o.x, y: o.y }; });
    const bin = await p.evaluate(() => { const r = document.getElementById('bin').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await T('touchStart', it.x, it.y); for (let i = 1; i <= 10; i++) await T('touchMove', it.x + (bin.x - it.x) * i / 10, it.y + (bin.y - it.y) * i / 10); await p.waitForTimeout(60);
    if (!await p.evaluate(() => document.getElementById('bin').classList.contains('hot'))) log.push('a kuka nem jelez, amikor fölé ér');
    await T('touchEnd'); await p.waitForTimeout(300);
    if (await p.evaluate(() => window.__K.ST.kave.items.some(o => o.k === 'szivacs'))) log.push('a kukába ejtett tárgy megmaradt');
    // tipp: koppintás -> buborék; hosszú nyomás -> hang ki
    await p.tap('#tip'); await p.waitForTimeout(300);
    if (!await p.evaluate(() => document.getElementById('say').classList.contains('on'))) log.push('a tipp nem jelent meg');
    const tb = await p.evaluate(() => { const r = document.getElementById('tip').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.mouse.move(tb.x, tb.y); await p.mouse.down(); await p.waitForTimeout(1400); await p.mouse.up(); await p.waitForTimeout(200);
    if (!await p.evaluate(() => document.documentElement.classList.contains('k-mute'))) log.push('hosszú nyomásra nem némult el');
    // villany
    await p.tap('#lamp'); await p.waitForTimeout(200);
    if (!await p.evaluate(() => document.getElementById('lamp').classList.contains('off'))) log.push('a villanygomb nem kapcsol');
    report('konyha', `Eszköztár: szivacs, kuka, tipp, hang, villany ${w}×${h}`, log.length === 0 && p.errs.length === 0, [log.join('; '), ...p.errs].filter(Boolean).join(' | '));
    // 2. modul: tűzhely fülei, élő helyjelző pötty, a pizza aktuális lépésének csempéje
    const l2 = [];
    await p.evaluate(() => window.__K.go('tuzhely')); await p.waitForTimeout(400);
    if (await p.evaluate(() => document.getElementById('tabs').hidden || document.querySelectorAll('#tabs .tab').length !== 4)) l2.push('nincs 4 fül a tűzhelynél');
    await p.tap('.tab[data-t="zoldseg"]'); await p.waitForTimeout(200);
    const sh = await p.evaluate(() => { const st = window.__K.ST.tuzhely; return { ks: st.sh.slots.map(q => q.e.k), rail: st.rail.slots.map(q => q.e.k) }; });
    if (!sh.ks.includes('repa') || sh.ks.includes('labas')) l2.push('a Zöldségek fül nem a zöldségeket mutatja: ' + sh.ks);
    if (!sh.rail.includes('fakanal')) l2.push('az eszközök eltűntek a fülváltáskor');
    if (await p.evaluate(() => { const st = window.__K.ST.tuzhely; st.shelfPos('tojas'); return st.tab; }) !== 'alap') l2.push('kérésre nem vált a tojás fülére');
    await p.tap('.tab[data-t="zoldseg"]'); await p.waitForTimeout(6500);
    if (await p.evaluate(() => window.__K.ST.tuzhely.tab) !== 'zoldseg') l2.push('a súgó-kéz átváltotta a gyerek fülét');
    await p.evaluate(() => { window.__K.ST.tuzhely.m.b[0] = 2; window.__K.go('kave'); }); await p.waitForTimeout(700);
    if (!await p.evaluate(() => document.querySelector('.nav[data-st="tuzhely"] i b').classList.contains('hot'))) l2.push('a tűzhely ikonján nincs jelzőpötty, pedig ég a láng');
    await p.evaluate(() => { window.__K.ST.tuzhely.m.b[0] = 0; window.__K.go('pizza'); }); await p.waitForTimeout(300);
    if (!await p.evaluate(() => (window.__K.ST.pizza.glowKeys() || []).includes('pizza'))) l2.push('a pizzánál nem a tészta csempéje világít');
    if (!await p.evaluate(() => document.getElementById('tabs').hidden)) l2.push('a fülek a pizzánál is látszanak');
    report('konyha', `Tűzhely fülei, helyjelző pötty, pizza-lépés fény ${w}×${h}`, l2.length === 0 && p.errs.length === 0, [l2.join('; '), ...p.errs].filter(Boolean).join(' | '));
    // 3. modul: célzóna húzás közben, bepattanáskor lapulás, a díszrészecskék száma korlátos
    const l3 = [];
    await p.evaluate(() => window.__K.go('kave')); await p.waitForTimeout(300);
    const cup = await p.evaluate(() => { const K = window.__K, st = K.ST.kave; st.items.length = 0; const c = K.mk('bogre', K.L.W * 0.15, 0); c.y = st.cy - c.h / 2; st.items.push(c); return { x: c.x, y: c.y, tx: st.spout.x, ty: st.tray.y - c.h / 2 }; });
    await T('touchStart', cup.x, cup.y); for (let i = 1; i <= 10; i++) await T('touchMove', cup.x + (cup.tx - cup.x) * i / 10, cup.y + (cup.ty - cup.y) * i / 10 - 20 * Math.sin(Math.PI * i / 10)); await p.waitForTimeout(120);
    const zs = await p.evaluate(() => { const st = window.__K.ST.kave, it = st.items.find(o => o.k === 'bogre'); return window.__K.juice.targets(st, it).map(z => [Math.round(z.x), Math.round(z.y)]); });
    const want = await p.evaluate(() => { const st = window.__K.ST.kave; return [Math.round(st.spout.x), Math.round(st.tray.y)]; });
    if (!zs.some(z => Math.abs(z[0] - want[0]) < 2 && Math.abs(z[1] - want[1]) < 2)) l3.push('húzás közben nincs célzóna a kifolyó alatt: ' + JSON.stringify(zs));
    await T('touchEnd'); await p.waitForTimeout(60);
    const cs = await p.evaluate(() => { const o = window.__K.ST.kave.items.find(q => q.k === 'bogre'); return { zone: o.zone, sq: o.sq || 0, deco: window.__K.juice.deco().length }; });
    if (cs.zone !== 'spout') l3.push('a bögre nem pattant a helyére');
    if (!(cs.sq > 0)) l3.push('bepattanáskor nincs lapulás');
    if (!(cs.deco > 0)) l3.push('bepattanáskor nincs gyűrű');
    await p.waitForTimeout(700);
    if (await p.evaluate(() => window.__K.ST.kave.items.find(q => q.k === 'bogre').sq) > 0) l3.push('a lapulás nem cseng le');
    const n = await p.evaluate(() => { for (let i = 0; i < 30; i++) window.__K.juice.decoSpark(100, 100, 5); return window.__K.juice.deco().length; });
    if (n > 35) l3.push('túl sok díszrészecske: ' + n);
    report('konyha', `Game juice: célzóna, lapulás, részecske-korlát ${w}×${h}`, l3.length === 0 && p.errs.length === 0, [l3.join('; '), ...p.errs].filter(Boolean).join(' | '));
    await p.context().close();
  }
  // „Asztali nézet” telefonon (980 px széles elrendezés, 412 px-es képernyő): a gombok a valódi képernyőhöz nagyulnak
  {
    const ctx = await browser.newContext({ viewport: { width: 980, height: 2121 }, screen: { width: 412, height: 892 }, hasTouch: true });
    await ctx.addInitScript(() => { try { localStorage.setItem('gyj_lang', 'hu'); } catch (e) { } });
    const q = await ctx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message));
    await q.goto(BASE + '/konyha/'); await q.waitForTimeout(900); const l = [];
    const m = await q.evaluate(() => { const r = (el) => el.getBoundingClientRect(); window.__K.go('asztal'); return { home: r(document.getElementById('home')).width, nav: r(document.querySelector('.nav i')).height, bin: r(document.getElementById('bin')).width }; });
    if (!(m.home > 130)) l.push('a házikó kicsi: ' + Math.round(m.home));
    if (!(m.nav > 110)) l.push('a helyek gombjai kicsik: ' + Math.round(m.nav));
    if (!(m.bin > 120)) l.push('az eszközgombok kicsik: ' + Math.round(m.bin));
    report('konyha', 'Asztali nézet telefonon: nagy gombok (980×2121, 412 px képernyő)', l.length === 0 && errs.length === 0, [l.join('; '), ...errs].filter(Boolean).join(' | '));
    await ctx.close();
  }
};
