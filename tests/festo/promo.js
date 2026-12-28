// Promóképek (docs/bemutato/*.jpg) a játékok mai kinézetével.  Futtatás:  node tests/festo/promo.js [kepernyok|osszes|katica]
// A játékok nevét, számát és csempéit a kezdőlapról olvassa, a katicát és a helyszíneit magából a játékból rajzolja.
const { chromium } = require('playwright'), path = require('path');
const { serve, phone, BASE, ROOT } = require('../lib');
const OUT = path.join(ROOT, 'docs/bemutato/'), jpg = (p, n) => p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 86 });

const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#5b4032" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  racs: ico('<rect x="4" y="4" width="7" height="7" rx="2" fill="#e8a08a"/><rect x="13" y="4" width="7" height="7" rx="2" fill="#a9cfe0"/><rect x="4" y="13" width="7" height="7" rx="2" fill="#a9c98a"/><rect x="13" y="13" width="7" height="7" rx="2" fill="#ecc763"/>'),
  net: ico('<path d="M3 9.5a13 13 0 0 1 18 0M6.3 13a8.400 8.400 0 0 1 11.400 0M9.500 16.300a4 4 0 0 1 5 0"/><path d="M5 4l14 16" stroke="#d2694f"/><circle cx="12" cy="19" r=".8"/>'),
  pajzs: ico('<path d="M12 3l7.500 2.500v5.500c0 5-3.200 8-7.500 10-4.300-2-7.500-5-7.500-10V5.500z" fill="#c4dba6"/><path d="M8.500 12l2.500 2.500 4.500-5"/>'),
  zar: ico('<path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="9.500" rx="2.500" fill="#ecc763"/><circle cx="12" cy="15.500" r="1.200"/>'),
  csillag: ico('<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="#ecc763"/>'),
  gep: ico('<rect x="3" y="5" width="13" height="10" rx="1.500" fill="#a9cfe0"/><path d="M6 19h7"/><rect x="15" y="9" width="6" height="11" rx="1.500" fill="#fffaf0"/>'),
  hely: ico('<path d="M12 21c4.500-5 7-8 7-11.500a7 7 0 0 0-14 0C5 13 7.500 16 12 21z" fill="#e8a08a"/><circle cx="12" cy="9.500" r="2.500" fill="#fffaf0"/>'),
  ujj: ico('<path d="M9 12V5a1.700 1.700 0 0 1 3.400 0v5l5 1.200a2 2 0 0 1 1.600 2.200l-.7 4.600a3 3 0 0 1-3 2.500h-3.500a3 3 0 0 1-2.500-1.300L5.500 14a1.500 1.500 0 0 1 2.300-1.900z" fill="#f6d9bd"/>'),
  szarny: ico('<path d="M11 11C7 5 2 6 3 9.500 4 12.500 8 13 11 11zM13 11c4-6 9-5 8-1.500-1 3-5 3.500-8 1.500z" fill="#eaf2ee"/><ellipse cx="12" cy="14.500" rx="2.600" ry="4" fill="#d2694f"/>'),
};
const CSS = `*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;font-family:Nunito;color:#4a3527}
body{display:flex;background-size:cover}h1{margin:0;font-weight:900;line-height:1.02;letter-spacing:-.01em}
.lap{background:rgba(255,251,238,.88);border-radius:var(--r,40px);box-shadow:0 18px 44px -14px rgba(50,60,40,.5)}
.sor{display:flex;align-items:center;font-weight:800}.sor svg{flex:none}
.cs{background:#fffdf7;border:2.5px solid #5b4032;border-radius:20px;overflow:hidden;box-shadow:0 8px 16px -5px rgba(50,45,30,.5);display:flex;flex-direction:column;min-width:0}
.cs i{display:block;flex:1;min-height:0;overflow:hidden}.cs i img{object-fit:cover;display:block;width:100%;height:100%}
.cs b{font-weight:800;text-align:center;white-space:nowrap;line-height:1;padding:.5em 0 .55em}
.meg{align-items:center;justify-content:center;background:#f6dc94;text-align:center}.meg b{white-space:normal;line-height:1.1}
.ik{border-radius:23%;box-shadow:0 8px 18px -5px rgba(50,45,30,.55)}`;

(async () => {
  const want = process.argv.slice(2), kell = (n) => !want.length || want.includes(n);
  const srv = await serve(), b = await chromium.launch(), hibak = [];
  // saját üres lap a kiszolgáló gyökerében, hogy a csempék és a betűk útja jó legyen
  const lap = async (w, h, body, css) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => hibak.push(e.message));
    await p.route('**/promo.html', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!DOCTYPE html><html lang="hu"><link rel="stylesheet" href="fonts/fonts.css"><script src="festo.js"></script><script src="csempek.js"></script><style>${CSS}${css}</style><body>${body}</body></html>` }));
    await p.goto(BASE + 'promo.html');
    await p.evaluate(async () => { document.querySelectorAll('[data-cs]').forEach((e) => { e.innerHTML = CSEMPE[e.dataset.cs]; }); await document.fonts.ready; await new Promise((r) => setTimeout(r, 900)); });
    return p;
  };
  try {
    if (kell('kepernyok')) await Promise.all([['1-fooldal', ''], ['2-brekike', 'brekike/'], ['3-fozocske', 'konyha/'], ['4-dalos-kert', 'dalos-kert/'], ['5-jo-ejt', 'jo-ejt/']].map(async ([n, u]) => {
      const p = await phone(b, { age: 'nagy' }); await p.clock.setSystemTime(new Date(2026, 4, 9, 10, 0)); await p.goto(BASE + u); // délelőtt: ne az esti kezdőlap látsszon
      await p.waitForTimeout(u === 'dalos-kert/' ? 9000 : 2500); await jpg(p, n); hibak.push(...p.errs); await p.context().close();
    }));

    if (kell('osszes')) {
      const p0 = await phone(b); await p0.goto(BASE); await p0.waitForTimeout(500);
      const J = await p0.$$eval('.games .tile', (t) => t.map((e) => ({ n: e.querySelector('h2').textContent.trim(), k: e.querySelector('[data-cs]').dataset.cs }))); await p0.context().close();
      const elol = ['Dalos Kert', 'Brekike', 'Évszakfa', 'Jó éjt, állatok!', 'Ugri Béka', 'Állatzenekar', 'Magból erdő', 'Tükörtó', 'Főzőcske', 'Számoló Mókus', 'Hernyókert'];
      const G = [...elol.map((n) => J.find((g) => g.n === n)), ...J.filter((g) => !elol.includes(g.n))];
      const cs = (g) => `<div class="cs"><i data-cs="${g.k}"></i><b>${g.n}</b></div>`, sor = (i, t) => `<div class="sor">${I[i]}<span>${t}</span></div>`;
      const fej = '<img class="ik" src="icon-512.png"><h1>Gyerekjáték</h1><p>Nyugodt játékok 2–7 éveseknek</p>', bg = 'body{background-image:url(hatter/ret.webp);background-position:center}p{margin:0;font-weight:800;color:#7a5d48}';
      const N = G.length;
      const V = [
        ['1920x1080', 1920, 1080, `<div class="lap f">${fej}${sor('racs', N + ' játék egy helyen')}${sor('net', 'Internet nélkül is játszható')}${sor('pajzs', 'Reklám nélkül')}${sor('zar', 'Szülői zár')}${sor('csillag', 'Matricaalbum')}${sor('gep', 'Telefonon, tableten, gépen')}</div><div class="g">${G.map(cs).join('')}</div>`,
          'body{padding:44px;gap:40px}.f{width:660px;flex:none;padding:40px 44px;display:flex;flex-direction:column;justify-content:space-between}.f .ik{width:150px}h1{font-size:100px}p{font-size:36px}.sor{font-size:36px;gap:20px}.sor svg{width:58px}.g{flex:1;display:flex;flex-wrap:wrap;justify-content:center;align-content:space-between;column-gap:18px}.cs{width:206px;height:155px}.cs b{font-size:20px}'],
        ['1080x1920', 1080, 1920, `<div class="lap f"><div class="t">${fej.replace('<h1>', '<div><h1>')}</div></div><div class="s">${sor('racs', N + ' játék')}${sor('net', 'Internet nélkül is')}${sor('pajzs', 'Reklám nélkül')}${sor('zar', 'Szülői zár')}</div></div><div class="g">${G.map(cs).join('')}</div>`,
          'body{flex-direction:column;padding:44px;gap:32px}.f{padding:34px 40px}.t{display:flex;align-items:center;gap:32px}.t .ik{width:180px}h1{font-size:112px}p{font-size:40px}.s{display:grid;grid-template-columns:1fr 1.25fr;gap:16px 30px;margin-top:28px}.sor{font-size:38px;gap:18px}.sor svg{width:56px}.g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:18px}.cs b{font-size:22px}'],
        ['1080x1080', 1080, 1080, `<div class="lap f"><div class="t">${fej.replace('<h1>', '<div><h1>')}</div></div><div class="s">${sor('net', 'Internet nélkül is')}${sor('pajzs', 'Reklám nélkül')}${sor('zar', 'Szülői zár')}</div></div><div class="g">${G.slice(0, 11).map(cs).join('')}<div class="cs meg"><b>és még<br>${N - 11} játék</b></div></div>`,
          'body{flex-direction:column;padding:36px;gap:26px}.f{padding:26px 34px}.t{display:flex;align-items:center;gap:30px}.t .ik{width:150px}h1{font-size:108px}p{font-size:38px}.s{display:flex;justify-content:space-between;margin-top:20px}.sor{font-size:31px;gap:12px}.sor svg{width:46px}.g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:18px}.cs b{font-size:25px}.meg b{font-size:36px;font-weight:900}'],
        ['1024x500', 1024, 500, `<div class="lap f"><div class="t">${fej.replace(/<p>.*/, '')}</div><p>Nyugodt játékok 2–7 éveseknek</p>${sor('racs', N + ' játék egy helyen')}${sor('net', 'Internet nélkül is játszható')}${sor('pajzs', 'Reklám nélkül')}</div><div class="g">${G.slice(0, 9).map(cs).join('')}</div>`,
          'body{padding:26px;gap:22px;--r:28px}.f{width:426px;flex:none;padding:24px 26px;display:flex;flex-direction:column;justify-content:space-between}.t{display:flex;align-items:center;gap:16px}.t .ik{width:84px}h1{font-size:50px}p{font-size:23px}.sor{font-size:23px;gap:14px}.sor svg{width:40px}.g{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:12px;min-height:0}.cs{border-radius:14px;border-width:2px}.cs b{font-size:15px}'],
      ];
      for (const [n, w, h, body, css] of V) { const p = await lap(w, h, body, bg + css); await jpg(p, 'gyerekjatek-' + n); await p.close(); }
    }

    if (kell('katica')) {
      // helyszínképek és a nagy katica a játék saját rajzolójából
      const p0 = await phone(b, { age: 'nagy', w: 600, h: 700 }); await p0.addInitScript(() => localStorage.setItem('katica-cp', '10')); await p0.goto(BASE + 'katica/'); await p0.waitForTimeout(800);
      const bogar = await p0.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 1200; const g = c.getContext('2d'); g.translate(600, 580); g.scale(112, 112); drawBugTop(g, { ph: 0.6, open: 0, wing: 0, tuck: 0, t: 0 }); return c.toDataURL(); });
      await p0.evaluate(() => { drawBugAt = drawHint = drawHud = () => {}; }); await p0.tap('#play');
      const kepek = [];
      for (const k of ['kert', 'mezo', 'patak', 'mocsar']) {
        await p0.evaluate((k) => { const i = ST.findIndex((s) => s.k === k); startAt(i, ST0[i] + 3500); }, k); await p0.waitForTimeout(2500);
        kepek.push(await p0.evaluate(() => { const v = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], n = Math.min(v.width, v.height) * 0.62, c = document.createElement('canvas'); c.width = c.height = 420; c.getContext('2d').drawImage(v, (v.width - n) / 2, v.height * 0.2, n, n, 0, 0, 420, 420); return c.toDataURL('image/jpeg', 0.9); }));
      }
      hibak.push(...p0.errs); await p0.context().close();
      const level = '<svg class="lev" viewBox="0 0 1000 1000"><defs><linearGradient id="l1" x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#b9d97c"/><stop offset=".5" stop-color="#7fb350"/><stop offset="1" stop-color="#4b8440"/></linearGradient></defs>' +
        '<path d="M60 900C-20 520 220 90 960 40C1010 640 700 980 60 900Z" fill="url(#l1)" stroke="#3f6a35" stroke-width="6"/><path d="M60 900C300 640 600 330 960 40" fill="none" stroke="#dcebaa" stroke-width="12" stroke-linecap="round"/>' +
        '<g fill="none" stroke="#dcebaa" stroke-width="6" stroke-linecap="round" opacity=".75"><path d="M200 755C170 640 180 560 210 480M340 610C310 480 340 370 390 290M490 458C480 340 530 240 590 170M640 312C640 230 690 160 750 105M200 755C320 800 420 800 520 780M340 610C480 660 610 640 710 600M490 458C620 500 740 470 840 410M640 312C750 340 850 300 930 240"/></g>' +
        '<path d="M150 640C200 420 380 210 700 120" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" opacity=".13"/></svg>';
      const fo = `<div class="ho">${level}<img src="${bogar}"></div>`, cim = '<h1>Baktat a<br>kis katica</h1><p>Nagy kirándulás a kertből a mocsárig</p>';
      const cimke = `<div class="cimkek">${[['hely', '11 helyszín'], ['ujj', 'Nyomva halad'], ['szarny', 'Repül is']].map(([i, t]) => `<div class="sor">${I[i]}<span>${t}</span></div>`).join('')}</div>`;
      const ut = `<div class="ut">${['Kert', 'Mező', 'Patak', 'Mocsár'].map((n, i) => `<div class="cs"><i style="background:url(${kepek[i]}) center/cover"></i><b>${n}</b></div>`).join('<u></u>')}</div>`;
      const kcss = 'body{background-image:url(hatter/ret.webp);background-position:center 60%;position:relative}p{margin:0;font-weight:800;color:#a5442c}.ho{position:absolute}.lev{position:absolute;width:100%;height:100%;filter:drop-shadow(0 26px 26px rgba(40,60,20,.45))}.ho img{position:absolute;left:14%;top:12%;width:76%;transform:rotate(24deg);filter:drop-shadow(14px 24px 14px rgba(25,45,10,.5))}.lap{position:absolute}.cimkek{display:flex;white-space:nowrap}.cimkek .sor{background:#f7e6b8;border-radius:99px}.ut{display:flex;align-items:center;justify-content:space-between}.ut u{flex:1;border-top:6px dotted #a98a63;margin:0 8px;text-decoration:none}';
      const V = [
        ['1920x1080', 1920, 1080, `${fo}<div class="lap">${cim}${cimke}${ut}</div>`, '.ho{width:960px;height:960px;right:-30px;top:60px}.lap{left:70px;top:70px;bottom:70px;width:960px;padding:56px 60px;display:flex;flex-direction:column;justify-content:space-between}h1{font-size:150px}p{font-size:46px}.cimkek{justify-content:space-between}.sor{font-size:32px;gap:10px;padding:12px 22px 12px 14px}.sor svg{width:48px}.cs{width:180px;height:220px}.cs b{font-size:30px}'],
        ['1080x1920', 1080, 1920, `${fo}<div class="lap a">${cim}</div><div class="lap c">${cimke}${ut}</div>`, '.lap{left:54px;right:54px;padding:40px;text-align:center}.a{top:60px}.c{bottom:60px}.ho{width:900px;height:900px;left:90px;top:500px}h1{font-size:158px}p{font-size:46px;margin-top:20px}.cimkek{justify-content:space-between;margin-bottom:34px}.sor{font-size:32px;gap:10px;padding:12px 20px 12px 14px}.sor svg{width:46px}.cs{width:190px;height:220px}.cs b{font-size:31px}'],
        ['1080x1080', 1080, 1080, `${fo}<div class="lap a">${cim}</div><div class="lap c">${cimke}</div>`, '.lap{left:44px;right:44px;padding:26px 30px;text-align:center}.a{top:44px}.c{bottom:44px}.ho{width:590px;height:590px;left:245px;top:385px}h1{font-size:118px}p{font-size:41px;margin-top:12px}.cimkek{justify-content:space-between}.sor{font-size:32px;gap:10px;padding:10px 20px 10px 14px}.sor svg{width:44px}'],
        ['1024x500', 1024, 500, `${fo}<div class="lap">${cim}${cimke}</div>`, '.ho{width:470px;height:470px;right:0;top:20px}.lap{left:32px;top:50px;bottom:50px;width:540px;--r:28px;padding:30px 32px;display:flex;flex-direction:column;justify-content:space-between}h1{font-size:82px}p{font-size:25px}.cimkek{gap:8px;justify-content:space-between}.sor{font-size:17px;gap:6px;padding:7px 12px 7px 8px}.sor svg{width:27px}'],
      ];
      for (const [n, w, h, body, css] of V) { const p = await lap(w, h, body, kcss + css); await jpg(p, 'katica-' + n); await p.close(); }
    }
  } finally { await b.close(); srv.close(); }
  if (hibak.length) { console.error(hibak.join('\n')); process.exit(1); }
})();
