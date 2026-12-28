// A különleges körök végigjátszása (minden játék egy-egy új köre): magyarul álló, angolul fekvő telefonon.
// A ?kor=N a megadott körrel indít. Ellenőrzi, hogy a kör végigvihető, a rossz lépést nem fogadja el,
// nincs JS-hiba, és angolul nem marad lefordítatlan mondat. Egy játék: GYJ_UJ=kigyo node tests/run.js play
const wait = (p, f, a, t = 9000) => p.waitForFunction(f, a, { timeout: t, polling: 100 }).then(() => true, () => false);
const tap = async (p, sel) => { const r = await p.evaluate((s) => { const e = typeof s === 'string' && document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel); if (!r) return false; await p.touchscreen.tap(r.x, r.y); return true; };
const kesz = () => !document.getElementById('next').hidden;
// képes kérdés (KIT.kerdes): előbb egy rossz, aztán a jó válasz
async function kerdesre(p, log) {
  await p.waitForTimeout(300); await tap(p, '.kit-q button:not([data-jo])'); await p.waitForTimeout(500); if (await p.$('.kit-q .jo')) log.push('rossz választ elfogadott');
  if (await p.evaluate(() => { const r = document.querySelector('.kit-q').getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight; })) log.push('a kérdés kilóg');
  await tap(p, '.kit-q [data-jo]'); if (!await wait(p, () => !document.querySelector('.kit-q') || !document.querySelector('.kit-q .kit-btn:not(.jo):not(.nem)') || !!document.querySelector('.kit-q .jo'), null, 3000)) log.push('a jó választ nem fogadta el');
  await p.waitForTimeout(1200);
}
const J = {
  'szin-forma': { q: '?kor=2&debug', play: '#playBtn', async f(p, log, { drag, W, H }) {
    for (let r = 0; r < 2; r++) {
      await p.waitForTimeout(1500); let s = await p.evaluate(() => window.__forma.state()); const no = s.roundNo;
      if (new Set(s.pieces.map((q) => q.shape)).size !== 1) log.push('nem egyforma formák');
      const a = s.pieces[0], b = s.pieces[1]; await drag(p, a, { x: b.hx, y: b.hy }); await p.waitForTimeout(700);
      s = await p.evaluate(() => window.__forma.state()); if (s.pieces.some((q) => q.state === 'placed')) log.push('rossz helyre is befért');
      for (let k = 0; k < s.n; k++) { const q = (await p.evaluate(() => window.__forma.state())).pieces.find((x) => x.state !== 'placed'); if (!q) break; await drag(p, q, { x: q.hx, y: q.hy }); await p.waitForTimeout(600); }
      if (!await wait(p, (n) => window.__forma.state().roundNo > n, no)) { log.push('a kör nem ért véget'); return; }
      if (!r) { await p.goto(p.url().replace('kor=2', 'kor=5')); await p.tap('#playBtn'); }
    }
  } },
  'kigyo': { q: '?mod=1', async f(p, log) {
    let volt = false, var_ = false; await p.mouse.move(100, 300); await p.mouse.down();
    for (let i = 0; i < 260 && !(volt && var_); i++) { const s = await p.evaluate(() => ({ ...window.__kigyo(), v: window.__s().varazs || 0 })); if (s.v > 0) var_ = true; const cs = s.fruits.find((q) => q.id === 'csillag'); if (cs) volt = true; const t = cs || s.fruits[0]; if (t) await p.mouse.move(t.x, t.y); await p.waitForTimeout(90); }
    await p.mouse.up(); if (!volt) log.push('nem jött varázscsillag'); if (!var_) log.push('a varázscsillag nem hatott');
    // nagyoknak: kétlépéses feladat
    await p.evaluate(() => localStorage.setItem('kigyo-szint2', '1')); await p.goto(p.url().replace('mod=1', 'mod=2')); await p.waitForTimeout(500);
    let ket = false, masodik = false, cel = ''; await p.mouse.move(100, 300); await p.mouse.down();
    for (let i = 0; i < 420 && !masodik; i++) { const s = await p.evaluate(() => { const s = window.__s(), k = window.__kigyo(); return { ...k, sx: s.x, sy: s.y }; });
      if (s.task.utana) { ket = true; cel = s.task.utana; } else if (ket && s.task.cn === cel) masodik = true;
      const t = s.fruits.filter((q) => q.cn === s.task.cn).sort((a, b) => Math.hypot(a.x - s.sx, a.y - s.sy) - Math.hypot(b.x - s.sx, b.y - s.sy))[0];
      if (t) { await p.mouse.up(); await p.mouse.move(t.x, t.y); await p.mouse.down(); } await p.waitForTimeout(110); }
    await p.mouse.up(); if (!ket) log.push('nem jött kétlépéses feladat'); else if (!masodik) log.push('a második szín nem következett');
    // kövek: bármerről megy neki (fal mellett is, akkor is, ha az ujj végig a kő felé tartja), nem kerül bele, és mindig továbbjut
    for (const sz of [2, 5, 9]) { await p.evaluate((n) => localStorage.setItem('kigyo-szint2', n), sz); await p.reload(); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const Q = window.__kigyoT, s = window.__s(), m = Q.meret(), ko = Q.kovek(), bad = new Set();
        for (let i = 0; i < ko.length; i++) { const a = ko[i]; if (Math.min(a.x, m.W - a.x, a.y, m.H - a.y) - a.r < m.fej * 2.2 || ko.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r < m.fej * 2.2)) bad.add('szűk rés a kőnél'); }
        if (!ko.length) bad.add('nincs kő');
        const benne = () => ko.some((k) => Math.hypot(k.x - s.x, k.y - s.y) < k.r + m.fej * 0.6), fal = () => s.x < m.fej - 1 || s.y < m.fej - 1 || s.x > m.W - m.fej + 1 || s.y > m.H - m.fej + 1;
        for (const k of ko) for (let i = 0; i < 16; i++) for (const tart of [0, 1]) { const a = i / 16 * Math.PI * 2, d = k.r + m.fej * 1.6; s.x = k.x - Math.cos(a) * d; s.y = k.y - Math.sin(a) * d; if (benne() || fal()) continue; s.a = a; s.dizzy = 0; Q.irany(a);
          const x0 = s.x, y0 = s.y; let ut = 0; for (let t = 0; t < 240; t++) { if (tart) Q.irany(Math.atan2(k.y - s.y, k.x - s.x)); const x = s.x, y = s.y; Q.lep(1); ut += Math.hypot(s.x - x, s.y - y); if (benne()) bad.add('a kőbe került'); if (fal()) bad.add('kiment a falon'); }
          if (ut < 200 * m.U) bad.add('elakadt a kőnél: ' + Math.round(ut)); }
        return [...bad]; }); log.push(...r); }
    // elforgatva sem marad semmi a képernyőn kívül
    const vs = p.viewportSize(); await p.setViewportSize({ width: vs.height, height: vs.width }); await p.waitForTimeout(400);
    const kint = await p.evaluate(() => { const Q = window.__kigyoT, m = Q.meret(), s = window.__s(), ki = (o) => !(o.x > 0 && o.y > 0 && o.x < m.W && o.y < m.H); return (m.W !== innerWidth ? 'nem méreteződött át ' : '') + (ki(s) ? 'kígyó ' : '') + (Q.kovek().some(ki) ? 'kő ' : '') + (window.__kigyo().fruits.some(ki) ? 'gyümölcs ' : '') + (Q.kovek().some((k) => Math.hypot(k.x - s.x, k.y - s.y) < k.r) ? 'kőben' : ''); }); if (kint) log.push('elforgatás után kint maradt: ' + kint); await p.setViewportSize(vs);
  } },
  'dalos-kert': { q: '', async f(p, log, { W, H }) {
    await p.tap('#modes [data-m=own]'); await p.waitForTimeout(400);
    if (!await p.$eval('#songs [data-o=play]', (b) => b.disabled)) log.push('üres dalt is lejátszana');
    for (const k of 'dgh') { await p.keyboard.press(k); await p.waitForTimeout(260); }
    const n = await p.evaluate(() => JSON.parse(localStorage.getItem('dalos-sajat')).length); if (n !== 3) log.push('nem jegyezte meg a dalt: ' + n);
    if (await p.evaluate(() => [...document.querySelectorAll('#songs .btn,#modes .btn')].some((b) => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }))) log.push('kilóg egy gomb');
    await p.tap('#songs [data-o=play]'); if (!await wait(p, () => /zeneszerző|composer/.test(document.getElementById('say').textContent))) log.push('nem játszotta vissza');
    await p.tap('#songs [data-o=new]'); if (await p.evaluate(() => localStorage.getItem('dalos-sajat')) !== 'null') log.push('nem kezd új dalt');
    await p.tap('#modes [data-m=song]'); if (await p.$$eval('#songs [data-id]', (b) => b.length) < 4) log.push('eltűntek a dalok');
  } },
  'ugri-beka': { q: '?debug', play: '#playBtn', async f(p, log) {
    await p.waitForTimeout(500);
    const jump = async (i) => { const t = await p.evaluate((i) => { const s = window.__ugri.state(), q = s.pads[i]; return { x: q.x * s.scale + s.offX, y: (q.y - s.camY) * s.scale }; }, i); await p.touchscreen.tap(t.x, t.y); await p.waitForTimeout(1500); return p.evaluate(() => window.__ugri.state().frog.pad); };
    const fl = await p.evaluate(() => window.__ugri.state().pads.findIndex((q) => q.flower)); if (await p.evaluate(() => window.__ugri.maxj()) > 200) log.push('sima levélről is szuperugrás');
    for (let i = 1; i <= fl; i++) await jump(i);
    if (await p.evaluate(() => window.__ugri.maxj()) < 250) log.push('a virágos levél nem ad szuperugrást'); else if (await jump(fl + 2) !== fl + 2) log.push('a szuperugrás nem ért két levéllel odébb');
  } },
  'katica': { q: '', play: '#play', async f(p, log, { W, H }) {
    await p.waitForTimeout(500); await p.evaluate(() => window.KT.jump(60)); await p.mouse.move(W / 2, H * 0.3); await p.mouse.down(); let s;
    for (let i = 0; i < 330; i++) { s = await p.evaluate(() => ({ ...window.KT.s, W: innerWidth })); if (s.buborek) break; const t = s.tetvek.filter((q) => q[1] > s.dist - 2).sort((a, b) => a[1] - b[1])[0]; if (t) await p.mouse.move(W / 2 + t[0] * (W / 2) / s.hw, H * 0.3); await p.waitForTimeout(100); }
    await p.mouse.up(); if (!s.buborek) { log.push('nem lett buborék (' + s.falat + ' levéltetű)'); return; }
    await p.evaluate(() => window.KT.hitNow()); s = await p.evaluate(() => window.KT.s); if (s.st !== 'walk' || s.buborek) log.push('a buborék nem védte meg');
    await p.evaluate(() => window.KT.hitNow()); if (await p.evaluate(() => window.KT.s.st) !== 'flip') log.push('buborék nélkül nem borult fel');
  } },
  'hernyo': { q: '', ls: { gyj_hernyo2_kicsi: '4', gyj_hernyo2_nagy: '4', gyj_hernyo_zoom: '1' }, play: '#play', async f(p, log) {
    await p.waitForTimeout(3500); const a = await p.evaluate(() => window.__hernyo.alvo()); if (!a) { log.push('nincs alvó hernyó'); return; }
    await p.touchscreen.tap(a.x, a.y); await p.waitForTimeout(500); const b = await p.evaluate(() => window.__hernyo.alvo()); if (b && Math.hypot(a.x - b.x, a.y - b.y) < 2) log.push('nem ébredt fel');
    for (let i = 0; i < 160 && await p.evaluate(() => window.__hernyo.left()) > 0; i++) { const h = await p.evaluate(() => window.__hernyo.freeHead()); if (h) await p.touchscreen.tap(h.x, h.y); await p.waitForTimeout(150); }
    if (await p.evaluate(() => window.__hernyo.left()) > 0) log.push('nem fejezhető be a kert');
  } },
  'kutyus': { q: '', play: '#play', async f(p, log) {
    await p.waitForSelector('#world.on #dog2', { timeout: 8000 }); await p.waitForTimeout(400);
    for (const i of [2, 1, 0]) { const c = await p.$eval('#dog' + i, (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(400); }
    if (!await wait(p, () => !!document.querySelector('.labda'))) { log.push('nem gurult elő a labda'); return; }
    if (!await wait(p, () => !document.getElementById('next').hidden, null, 2000)) log.push('a labda elállja a továbblépést');
    await tap(p, '.labda'); if (!await wait(p, () => !!document.querySelector('.labda.meg'), null, 1500)) log.push('a labda nem fogható meg');
  } },
  'grimasz-baba': { q: '?debug', async f(p, log) {
    await p.evaluate(() => window.__gb.setAge(2)); await p.tap('#lock'); await p.waitForTimeout(1400);
    await p.evaluate(() => window.__gb.setAge(2)); const c = await p.evaluate(() => window.__gb.hol('orr')); await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(100);
    const a = await p.evaluate(() => window.__gb.act_()); if (a !== 'parts:orr') log.push('az orrára koppintva: ' + a);
    await p.waitForTimeout(1200);
  } },
  'jo-ejt': { q: '?jelenet=cica', async f(p, log) {
    await p.waitForTimeout(2500); const n = await p.$$eval('.fly', (s) => s.length); if (n < 5) log.push('kevés szentjánosbogár: ' + n);
    for (let i = 0; i < 2; i++) { const c = await p.evaluate(() => { for (const g of document.querySelectorAll('.fly:not(.meg) circle')) { const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (document.elementFromPoint(x, y) === g) return { x, y }; } return null; }); if (!c) { log.push('nem érhető el bogár'); break; } await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(500); }
    if (await p.$$eval('.fly.meg', (s) => s.length) !== 2) log.push('nem fogta meg a bogarakat'); await p.waitForTimeout(1500); if (!await p.$('#uveg.on svg')) log.push('nincs üveg');
  } },
  'konyha': { q: '', ls: { 'konyha-hely': 'asztal' }, async f(p, log) {
    await p.waitForTimeout(900); if (!await p.evaluate(() => window.__K.kiv)) log.push('Macinak nincs kívánsága');
    await p.evaluate(() => { const K = window.__K; K.kiv = 'pizza'; const t = K.mk('tanyer', 0, 0); t.data.food.push({ k: 'pizza', d: { flat: 1, sauce: [], cheese: [], tops: [], bake: 1, cuts: 0, bites: [] } }); K.serve(t, K.ST.asztal); }); await p.waitForTimeout(500);
    if (!/kérte Maci|asked for/.test(await p.$eval('#say', (e) => e.textContent))) log.push('tálaláskor nem ismerte fel');
    await p.evaluate(() => { const K = window.__K, A = K.ST.asztal; A.feed(A.items[A.items.length - 1]); }); await p.waitForTimeout(1300);
    if (await p.evaluate(() => window.__K.kiv)) log.push('nem teljesült a kívánság'); if (!/Juhé|Yay/.test(await p.$eval('#say', (e) => e.textContent))) log.push('nem örült: ' + await p.$eval('#say', (e) => e.textContent));
    for (const k of ['fagyi', 'leves', 'pattogatott', 'tukortojas', 'palacsinta', 'pizza']) { await p.evaluate((k) => { window.__K.kiv = k; }, k); await p.waitForTimeout(150); }
    // folyadékok: a sugár a pohárba talál és összefüggő, a fagyi folyamatosan nő, elengedve elszakad és csúcsot kap; a karok nem ragadnak be
    const r = await p.evaluate(async () => { const K = window.__K, bad = [], vr = (ms) => new Promise((q) => setTimeout(q, ms));
      K.go('kave'); const kv = K.ST.kave, cup = K.mk('kehely', 0, 0); cup.zone = 'spout'; kv.items.push(cup); kv.start('csoki'); await vr(1500);
      const ns = K.fx().filter((q) => q.sk === 'kave').map((q) => q.n); if (ns.length < 3 || ns.some((n, i) => i && n !== ns[i - 1] + 1)) bad.push('szakadozik az italsugár: ' + ns); await vr(3400);
      if (!(cup.data.liq.csoki > 0.5)) bad.push('nem telt meg a kehely'); if (Math.abs(cup.q.lv - cup.data.liq.csoki) > 0.05) bad.push('nem követi a szint');
      K.go('fagyi'); const f = K.ST.fagyi, ice = (o) => o.data.ice.reduce((a, l) => a + l.amt, 0), t = K.mk('tolcser', 0, 0); t.zone = 'n0'; f.items.push(t);
      f.ctl[0].down({ x: 0, y: 0 }); await vr(260); if (ice(t) > 0.01) bad.push('a fagyi azonnal ott volt'); await vr(1200); const i1 = ice(t); if (i1 < 0.15) bad.push('nyomva tartva nem jön fagyi: ' + i1); if (t.data.tip > 0.1) bad.push('öntés közben is csúcsos');
      f.ctl[0].up(); await vr(700); const i2 = ice(t); await vr(400); if (Math.abs(ice(t) - i2) > 0.001 || f.szal[0].length) bad.push('elengedve is folyik'); if (t.data.tip < 0.9) bad.push('nincs csúcsa');
      for (const c of [0, 1]) { f.ctl[c].down({ x: 0, y: 0 }); f.ctl[c].up(); } await vr(2100); if (f.m.lev.some((v) => v > 0)) bad.push('beragadt a kar: ' + f.m.lev);
      // üres csap alá tett tál, benne NaN nélkül
      const tl = K.mk('tal', f.noz[2].x, f.TY - 20); f.items.push(tl); K.fx().push({ t: 'blob', x: tl.x, y: tl.y - 60, sy: tl.y - 60, vx: 0, vy: 50, life: 3, max: 3, r: 5, col: '#ffa8c5' }); await vr(600); if (Object.values(tl.data.liq).some((v) => !(v >= 0))) bad.push('hibás mennyiség a tálban');
      K.go('tuzhely'); const tz = K.ST.tuzhely, pot = K.mk('labas', 0, 0, { liq: { viz: 0.8 } }); pot.zone = 'b2'; tz.items.push(pot); await vr(200); const x0 = pot.data.liq.viz; for (let i = 0; i < 20; i++) K.addLiq(pot, 'viz', 0.02); await vr(250); if (!K.fx().some((q) => q.sk && q.sk[0] === 't')) bad.push('nem csorog ki a teli lábasból');
      if (Object.values(pot.data.liq).reduce((a, b) => a + b, 0) > 1.001) bad.push('több van benne, mint amennyi belefér');
      return bad; }); log.push(...r);
  } },
  'feed-seed': { q: '', play: '#go', async f(p, log, { W, H }) {
    await p.waitForTimeout(500); await p.touchscreen.tap(W / 2, H * 0.4); if (!await wait(p, () => !document.getElementById('kiv').classList.contains('hide'), null, 20000)) { log.push('nincs kívánság'); return; }
    const o = await p.evaluate(() => { const r = document.getElementById('kiv').getBoundingClientRect(); return r.right > innerWidth || r.bottom > innerHeight || r.height < 40; }); if (o) log.push('a kívánság kilóg');
    await p.tap('#kiv'); await p.waitForTimeout(300); if (!await p.$('#toast.on')) log.push('nem mondja el, mit kell tenni');
  } },
  'brekike': { q: '', ls: { 'brekike-v1': JSON.stringify({ stage: 5, care: 3, coins: 15, day: new Date().toISOString().slice(0, 10) }) }, async f(p, log) {
    await p.waitForTimeout(800); for (const s of ['#playBtn', '#start button', '.nav[data-room=jatek]']) if (await p.$(s)) await p.tap(s, { timeout: 1500 }).catch(() => {}); await p.waitForTimeout(600);
    await p.click('[data-id=g_buj]', { timeout: 3000 }); let rossz = 0;
    for (let k = 0; k < 3; k++) { if (!await wait(p, () => /Melyik|Which/.test(document.body.innerText), null, 14000)) { log.push('nem kérdezett'); return; }
      await p.waitForTimeout(150); if (!k) { await tap(p, '.bujl:not(.van)'); await p.waitForTimeout(1300); if (await p.$$eval('#hDots .on', (s) => s.length)) log.push('üres levelet is elfogadott'); }
      await tap(p, '.bujl.van'); if (!await wait(p, (n) => document.querySelectorAll('#hDots .on').length === n, k + 1, 1500)) log.push('a jó levelet nem fogadta el'); if (k < 2) await p.waitForTimeout(2800); }
    if (!await wait(p, () => !!document.getElementById('winOk'))) log.push('nem ért véget');
  } },
  'szamolo': { kor: 1, q: '?kor=2', play: '#play', async f(p, log, { center, nagy }) {
    const megy = async () => { await p.waitForTimeout(500); const c = await p.evaluate(() => target); for (let i = 0; i < c; i++) { const b = await center(await p.$('#ground .acorn')); await p.touchscreen.tap(b.x, b.y); await p.waitForTimeout(550); } if (await p.isVisible('#give')) await p.tap('#give'); return c; };
    await megy(); if (!await wait(p, () => KIT.vanKerdes(), null, 20000)) { log.push('nem kérdezte meg, mennyi maradt'); return; }
    const m = await p.evaluate(() => [document.querySelectorAll('#basket .acorn').length, document.querySelector('.kit-q [data-jo]').textContent]); if (String(m[0]) !== m[1]) log.push('rossz válasz számít jónak: ' + m);
    await kerdesre(p, log);
    if (nagy) { await p.evaluate(() => { for (let i = 0; i < 12; i++) { AD.nagy.start(); AD.nagy.done(); } let n = 0; do { round = 3; newRound(); } while (!minusz && ++n < 300); }); const q = await p.evaluate(() => minusz && [parts[0] - parts[1], target]); if (!q || q[0] !== q[1]) log.push('kivonás: ' + q); else await megy(); }
    if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'minta': { kor: 1, q: '?kor=2', play: '#play', async f(p, log) {
    await p.waitForTimeout(700); const h = await p.evaluate(() => hibas); if (h < 0) { log.push('nincs rossz gyöngy'); return; }
    await tap(p, `#row .b:nth-child(${h ? 1 : 2})`); await p.waitForTimeout(300); if (await p.$('#row .gap')) log.push('jó gyöngyre is elengedte');
    await tap(p, `#row .b:nth-child(${h + 1})`); await p.waitForTimeout(1200); const n = await p.$$eval('#tray .choice', (s) => s.length);
    for (let i = 1; i <= n && await p.$('#row .gap'); i++) { await tap(p, `#tray .choice:nth-child(${i})`); await p.waitForTimeout(900); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'parkereso': { kor: 1, q: '?kor=2', play: '#play', async f(p, log) {
    await p.waitForTimeout(6000); const k = await p.$$eval('.card', (s) => s.map((x) => [x.dataset.k, x.classList.contains('arny')])); if (k.filter((x) => x[1]).length * 2 !== k.length) log.push('nem fele árnyék');
    for (const a of new Set(k.map((x) => x[0]))) { for (const i of k.map((x, i) => x[0] === a ? i : -1).filter((i) => i >= 0)) { await (await p.$$('.card'))[i].tap(); await p.waitForTimeout(450); } await p.waitForTimeout(900); }
    if (!await wait(p, kesz)) log.push('nem ért véget'); if (await p.$('.card.arny')) log.push('a megtalált pár árnyék maradt');
  } },
  'arnyek': { kor: 1, q: '?kor=2', play: '#play', async f(p, log) {
    await p.waitForTimeout(700); const r = await p.$$eval('.slot .sh', (s) => s.map((x) => x.style.rotate)); if (r.some((x) => !x || x === '0deg')) log.push('nem fordult el: ' + r);
    for (const k of await p.$$eval('.slot', (s) => s.map((x) => x.dataset.k))) { await tap(p, `#tray [data-k="${k}"],.obj[data-k="${k}"],.tile[data-k="${k}"]`); await p.waitForTimeout(250); await tap(p, `.slot[data-k="${k}"]`); await p.waitForTimeout(900); }
    if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'cica': { kor: 1, q: '?kor=2', play: '#play', async f(p, log) {
    if (!await wait(p, () => document.getElementById('kid').classList.contains('bujik'))) log.push('nem bújt el'); await p.waitForTimeout(600);
    await tap(p, '#kid'); await p.waitForTimeout(200); if (await p.$('#kid.bujik')) log.push('koppintásra nem kukkant ki'); if (!await wait(p, () => document.getElementById('kid').classList.contains('bujik'))) log.push('nem bújt vissza');
    const w = await p.$eval('#kid', (k) => k.dataset.k); await tap(p, `.cub[data-k="${w}"]`); if (!await wait(p, kesz)) log.push('nem ért véget'); if (await p.$('#kid.bujik')) log.push('a végén is rejtve maradt');
  } },
  'macik': { kor: 1, q: '?kor=3', play: '#play', async f(p, log) {
    await p.waitForTimeout(700); const k = await p.$$eval('.bear.mer', (s) => s.map((x) => x.dataset.k)); if (k.length < 3) { log.push('nem méretes kör'); return; }
    const m = await p.$$eval('.bear.mer svg', (s) => s.map((x) => Math.round(x.getBoundingClientRect().width))); if (new Set(m).size !== 3) log.push('nem három méret: ' + m);
    await tap(p, `.bear[data-k="${k[0]}"]`); await p.waitForTimeout(200); await tap(p, `.bed[data-k="${k[1]}"]`); await p.waitForTimeout(800); if (await p.$('.bed.full')) log.push('rossz ágyat elfogadott');
    for (const a of k) { if (!await p.$(`.bear.sel[data-k="${a}"]`)) await tap(p, `.bear[data-k="${a}"]`); await p.waitForTimeout(200); await tap(p, `.bed[data-k="${a}"]`); await p.waitForTimeout(900); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'furdes': { kor: 1, q: '?kor=1', play: '#play', async f(p, log, { drag }) {
    const lep = (s) => wait(p, (s) => cur() === s && !busy, s, 12000);
    const dorzs = async (fy) => { const r = await p.evaluate(() => { const r = pet.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); for (let i = 0; i < 9 && await p.evaluate(() => !!rub); i++) await drag(p, { x: r.x + r.w * 0.3, y: r.y + r.h * fy }, { x: r.x + r.w * 0.7, y: r.y + r.h * (fy + 0.05) }, 14); };
    await p.waitForTimeout(600); await tap(p, '#tap');
    for (const s of await p.evaluate(() => steps.slice(1))) { if (!await lep(s)) { log.push('elakadt itt: ' + s); return; } await p.waitForTimeout(300);
      if (s === 'be') { const r = await p.evaluate(() => { const r = pet.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); }
      else if (s === 'kacsa') for (let i = 0, n = await p.evaluate(() => ducksNeed); i < n; i++) { await tap(p, '.duck[data-in="0"]'); await p.waitForTimeout(300); }
      else { await tap(p, `.tool[data-t="${s}"]`); await p.waitForTimeout(700); if (s === 'szappan') await dorzs(0.5); if (s === 'sampon') await dorzs(0.12); if (s === 'fogkefe') { if (!await p.$('.kefe')) log.push('nincs fogkefe a kézben'); await dorzs(0.42); } } }
    if (!await wait(p, kesz, null, 12000)) log.push('nem ért véget');
  } },
  'evszak': { kor: 1, q: '', play: '#play', async f(p, log, { nagy }) {
    await p.evaluate(() => { setTimeout(() => setSeason(3), 300); }); await p.waitForTimeout(900);
    for (let k = 0; k < 3; k++) { const c = await p.evaluate((k) => { const r = items.find((x) => x.size === k).el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, k); await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(800); }
    if (nagy) { if (!await wait(p, () => !document.getElementById('quiz').hidden)) log.push('nincs évszakkérdés'); const i = await p.evaluate(() => [...document.querySelectorAll('#quiz .ch button')].findIndex((b) => b.getAttribute('aria-label') === (window.GYJ_t || String)(SNAME[(qs + 1) % 4]) || b.getAttribute('aria-label') === SNAME[(qs + 1) % 4])); await tap(p, `#quiz .ch button:nth-child(${i + 1})`); }
    for (let k = 0; k < (nagy ? 2 : 1); k++) { if (!await wait(p, () => KIT.vanKerdes() && !document.querySelector('.kit-q .jo'))) { log.push('nem kérdezte, mi illik hozzá'); return; } await kerdesre(p, log); await p.waitForTimeout(300); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'korhaz': { kor: 1, q: '?kor=5', play: '#play', async f(p, log) {
    for (const b of ['has', 'fog']) { await p.waitForTimeout(700); if (await p.evaluate(() => ill) !== b) log.push('nem ez a baja: ' + b);
      for (const s of await p.evaluate(() => steps.slice())) { if (!await wait(p, (s) => cur() === s && !busy, s, 9000)) { log.push('elakadt: ' + s); return; } await p.waitForTimeout(150); await tap(p, `.tool[data-t="${s}"]`); } if (!await wait(p, kesz, null, 12000)) { log.push(b + ' nem ért véget'); return; } if (b === 'has') await tap(p, '#next'); }
  } },
  'zenekar': { kor: 1, q: '', play: '#play', async f(p, log) {
    await p.waitForTimeout(600); await tap(p, '#mEcho'); let hossz = 0, rossz = false;
    for (let k = 0; k < 9; k++) { if (!await wait(p, () => !busy || !document.getElementById('next').hidden, null, 15000)) { log.push('nem adta át a szót'); return; } if (await p.evaluate(kesz)) break;
      const d = await p.evaluate(() => dal.slice()); if (k && !rossz && d.length !== hossz + 1) log.push('nem nőtt a dallam'); hossz = d.length;
      if (!rossz) { rossz = true; const x = await p.evaluate(() => shown.find((i) => i !== dal[0])); await tap(p, `.mus:nth-child(${x + 1})`); await p.waitForTimeout(300); if (!await wait(p, () => !busy, null, 15000)) log.push('hiba után nem játszotta újra'); hossz--; }
      for (const i of d) { await tap(p, `.mus:nth-child(${i + 1})`); await p.waitForTimeout(350); } hossz = d.length; rossz = 2; await p.waitForTimeout(1300); }
    if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'tukorto': { kor: 1, q: '?kor=3', play: '#play', async f(p, log) {
    await p.waitForTimeout(800); const h = await p.evaluate(() => hibas && [hibas.e, items.find((i) => i !== hibas).e]); if (!h) { log.push('nincs rossz tükörkép'); return; }
    await tap(p, `.slot[data-k="${h[1]}"]`); await p.waitForTimeout(500); if (!await p.evaluate(() => hibas)) log.push('jó képre is elfogadta'); await tap(p, `.slot[data-k="${h[0]}"]`); await p.waitForTimeout(1500);
    await tap(p, `.tile[data-k="${h[0]}"]`); await p.waitForTimeout(250); await tap(p, `.slot[data-k="${h[0]}"]`); if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'kirako': { kor: 1, q: '?kor=4', play: '#play', async f(p, log) {
    await wait(p, () => document.querySelectorAll('.piece').length && ![...document.querySelectorAll('.piece')].some((e) => e.dataset.lock === '1')); await p.waitForTimeout(300);
    const f = await p.evaluate(() => cur.pieces.filter((q) => q.fej).map((q) => q.i)); if (!f.length) log.push('nincs fejjel lefelé álló darab');
    for (const i of f) { await tap(p, `.piece[data-i="${i}"] .hit`); await p.waitForTimeout(350); } if (await p.evaluate(() => cur.pieces.some((q) => q.fej))) log.push('koppintásra nem fordult meg');
    for (let i = await p.$$eval('.piece', (s) => s.length) - 1; i >= 0; i--) { await tap(p, `.piece[data-i="${i}"] .hit`); await p.waitForTimeout(200); await tap(p, `.hole[data-i="${i}"]`); await p.waitForTimeout(550); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'kutyutabla': { kor: 1, q: '', play: '#play', async f(p, log) {
    await p.waitForTimeout(500); await p.evaluate(() => kerdez());
    for (let k = 1; k <= 3; k++) { if (!await wait(p, (k) => keres && volt.length === k, k)) { log.push('nem kérdezett: ' + k); return; } const g = await p.evaluate(() => keres.dataset.g); await p.waitForTimeout(400); await tap(p, `.gadget[data-g="${g}"]`); if (!await wait(p, () => !keres, null, 2500)) log.push('nem ismerte fel: ' + g); }
    await p.waitForTimeout(1200);
  } },
  'ceruza': { kor: 1, q: '', play: '#play', async f(p, log, { center }) {
    const cdp = await p.context().newCDPSession(p), t = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y, id: 1 }] : [] });
    for (const k of ['cica', 'korona', 'gyemant']) { await p.evaluate((k) => window.__ceruza.load(k), k); await p.waitForTimeout(200);
      const q = await p.evaluate(() => { const l = window.__ceruza.plan(), s = document.getElementById('pic'), m = s.getScreenCTM(); let at = l.from; return [at].concat(l.edges.map((i) => at = l.e[i][0] === at ? l.e[i][1] : l.e[i][0])).map((i) => { const z = s.createSVGPoint(); z.x = l.pts[i][0]; z.y = l.pts[i][1]; const r = z.matrixTransform(m); return { x: r.x, y: r.y }; }); });
      await t('touchStart', q[0]); for (let i = 1; i < q.length; i++) for (let s = 1; s <= 6; s++) await t('touchMove', { x: q[i - 1].x + (q[i].x - q[i - 1].x) * s / 6, y: q[i - 1].y + (q[i].y - q[i - 1].y) * s / 6 }); await t('touchEnd');
      if (!await wait(p, kesz)) { log.push(k + ' nem lett kész'); return; } await p.waitForTimeout(300);
      const b = await center(await p.$('#fill polygon')); await p.touchscreen.tap(b.x, b.y + 4); await p.waitForTimeout(350); if (!await p.$('#fill [data-sz]')) log.push(k + ': nem színezhető'); }
  } },
  'rendrakas': { kor: 1, q: '?kor=3', play: '#play', async f(p, log) {
    await p.waitForTimeout(700); const it = await p.$$eval('.item', (s) => s.map((x) => x.dataset.k)); if (it.some((k) => !['piros', 'sarga', 'zold', 'kek'].includes(k))) log.push('nem színes kör: ' + it);
    for (const k of it) { await tap(p, `.item[data-k="${k}"]:not(.gone)`); await p.waitForTimeout(150); await tap(p, `.bin[data-k="${k}"]`); await p.waitForTimeout(750); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
  'piramis': { kor: 1, q: '?kor=3', play: '#play', async f(p, log) {
    await p.waitForTimeout(800); if (!await p.$('#recept')) { log.push('nincs minta'); return; } const n = await p.$$eval('.ring', (s) => s.length);
    if (await p.evaluate(() => { const a = document.getElementById('recept').getBoundingClientRect(); return a.left < 0 || a.top < 0 || a.bottom > innerHeight || [...document.querySelectorAll('.ring,.kit-top .kit-btn')].some((e) => { const b = e.getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }); })) log.push('a minta kilóg vagy takar');
    await tap(p, `.ring[data-i="${n - 1}"]`); await p.waitForTimeout(2700); if (await p.$('.ring.on')) log.push('rossz színt elfogadott');
    for (let i = 0; i < n; i++) { await tap(p, `.ring[data-i="${i}"]`); await p.waitForTimeout(1300); } if (!await wait(p, kesz)) log.push('nem ért véget');
  } },
};
module.exports = async (browser, R, { BASE, phone, center, drag }) => {
  const csak = process.env.GYJ_UJ, L = [];
  for (const g of Object.keys(J)) if (!csak || csak.split(',').includes(g.split('|')[0])) for (const [lang, w, h] of [['hu', 412, 915], ['en', 915, 412]]) L.push([g, lang, w, h]);
  const egy = async ([g, lang, w, h]) => {
    const t = J[g], log = [], p = await phone(browser, { age: t.age || (lang === 'hu' ? 'kicsi' : 'nagy'), w, h, lang });
    if (t.ls) await p.addInitScript((o) => { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, o[k]); }, t.ls);
    // a játékok változói zártak: a teszt a kiszolgált oldal végére tesz egy ablakot (__ev), hogy a kör állását lássa
    if (t.kor) {
      await p.route((u) => u.pathname.endsWith('/' + g + '/'), async (r) => { const v = await r.fetch(), b = await v.text(), i = b.lastIndexOf('})();'); await r.fulfill({ response: v, body: i < 0 ? b : b.slice(0, i) + ';window.__ev=(s)=>eval(s);' + b.slice(i) }); });
      const ev = p.evaluate.bind(p), wf = p.waitForFunction.bind(p), F = ([s, a]) => window.__ev('(' + s + ')')(a);
      p.evaluate = (f, a) => ev(F, [f.toString(), a]); p.waitForFunction = (f, a, o) => wf(F, [f.toString(), a], o);
    }
    try {
      await p.goto(BASE + g.split('|')[0] + '/' + (t.q || '')); await p.waitForTimeout(500); if (t.play) await p.tap(t.play);
      await t.f(p, log, { center, drag, W: w, H: h, nagy: lang === 'en', tap: (s) => tap(p, s), wait: (f, a, ms) => wait(p, f, a, ms) });
      if (lang === 'en') { const m = await p.evaluate(() => [...(window.GYJ_missing || [])]); if (m.length) log.push('lefordítatlan: ' + m.join(' / ')); }
    } catch (e) { log.push(e.message.split('\n')[0]); }
    if (p.errs.length) log.push(p.errs.slice(0, 3).join(' | '));
    R(`Különleges kör: ${g} ${lang} ${w}×${h}`, log.length === 0, log.join('; '), p); if (process.env.GYJ_KEP) await p.screenshot({ path: process.env.GYJ_KEP + '/uk-' + g.replace('|', '-') + '-' + lang + '.png' }); await p.context().close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) await egy(L.shift()); }));
};
