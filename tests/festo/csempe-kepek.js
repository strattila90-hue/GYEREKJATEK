// A kezdőlap csempeképei: festett jelenetek, előre kisütve (hatter/cs-<játék>.webp).  Futtatás: node tests/festo/csempe-kepek.js [név ...]
// A figurák egyszerű alakzatokból állnak; az A() minden alakzatnak fényt, árnyékot és vékony, színes körvonalat ad.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
const kep = (n) => 'data:image/webp;base64,' + fs.readFileSync(path.join(ROOT, 'hatter', n + '.webp')).toString('base64');
let ID = 0; const f = (n) => Math.round(n * 10) / 10;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const dark = (c, t) => mix(c, '#3a2438', t), light = (c, t) => mix(c, '#fff6d2', t);

/* ---------- alakzatok ---------- */
const E = (x, y, rx, ry = rx, r = 0) => { const a = r * Math.PI / 180, c = Math.cos(a) * rx, s = Math.sin(a) * rx; return `M${f(x - c)} ${f(y - s)}A${f(rx)} ${f(ry)} ${r} 1 1 ${f(x + c)} ${f(y + s)}A${f(rx)} ${f(ry)} ${r} 1 1 ${f(x - c)} ${f(y - s)}Z`; };
const R = (x, y, w, h, r = 8) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
// végtag: vastagodó kapszula két pont között
const V = (x1, y1, x2, y2, w1, w2 = w1) => { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), c = Math.cos(a); return `M${f(x1 + s * w1)} ${f(y1 - c * w1)}L${f(x2 + s * w2)} ${f(y2 - c * w2)}A${w2} ${w2} 0 0 1 ${f(x2 - s * w2)} ${f(y2 + c * w2)}L${f(x1 - s * w1)} ${f(y1 + c * w1)}A${w1} ${w1} 0 0 1 ${f(x1 + s * w1)} ${f(y1 - c * w1)}Z`; };
// árnyékolt, festett alakzat
function A(d, c, o = {}) {
  const id = 'a' + ++ID, k = o.k || 1, w = o.w === undefined ? 2.2 : o.w;
  return `<g><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})" fill="none">` +
    `<path d="${d}" stroke="${dark(c, 0.55)}" stroke-width="${26 * k}" transform="translate(${-8 * k} ${-11 * k})" filter="url(#b${k < 0.6 ? 4 : 9})" opacity="${o.sh || 0.5}"/>` +
    `<path d="${d}" stroke="${light(c, 0.8)}" stroke-width="${15 * k}" transform="translate(${7 * k} ${9 * k})" filter="url(#b${k < 0.6 ? 3 : 7})" opacity="${o.hi || 0.62}"/>${o.in || ''}</g>` +
    (w ? `<path d="${d}" fill="none" stroke="${o.st || dark(c, 0.62)}" stroke-width="${w}" stroke-linejoin="round"/>` : '') + '</g>';
}
const T = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const arny = (x, y, rx, ry = rx * 0.24, o = 0.34) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#33402a" opacity="${o}" filter="url(#b6)"/>`;
const feny = (x, y, r, c = '#fff3c0', o = 0.8) => { const id = 'f' + ++ID; return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
const csillam = (l) => l.map(([x, y, r]) => feny(x, y, r * 3.2, '#fffbe0', 0.9) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffef4"/>`).join('');
const csillag = (x, y, r, n = 5, k = 0.48) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + f(x + Math.cos(a) * q) + ' ' + f(y + Math.sin(a) * q); } return d + 'Z'; };
const SH = '#4b2f2a';
const szem = (x, y, r, o = {}) => o.shut ? L(`M${x - r} ${y}q${r} ${o.shut === 2 ? -r * 1.1 : r * 0.9} ${r * 2} 0`, SH, Math.max(2, r * 0.42)) : o.big ? `<circle cx="${x}" cy="${y}" r="${r * 1.55}" fill="#fffdf6" stroke="#6b5148" stroke-width="1.6"/><circle cx="${x + (o.dx || 0)}" cy="${y + (o.dy || 0)}" r="${r}" fill="${SH}"/><circle cx="${x + (o.dx || 0) - r * 0.34}" cy="${y + (o.dy || 0) - r * 0.4}" r="${r * 0.36}" fill="#fff"/>`
  : `<ellipse cx="${x}" cy="${y}" rx="${r * 0.88}" ry="${r}" fill="${SH}"/><circle cx="${x - r * 0.28}" cy="${y - r * 0.36}" r="${r * 0.36}" fill="#fff"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.4}" r="${r * 0.17}" fill="#fff" opacity=".7"/>`;
const pir = (x, y, r = 9) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="#ee7f6b" opacity=".5" filter="url(#b3)"/>`;
const mosoly = (x, y, w, open) => open ? `<path d="M${x - w} ${y}Q${x} ${y + w * 0.35} ${x + w} ${y}Q${x + w * 0.7} ${y + w * 1.35} ${x} ${y + w * 1.35}Q${x - w * 0.7} ${y + w * 1.35} ${x - w} ${y}Z" fill="#8d3a38" stroke="${SH}" stroke-width="2"/><ellipse cx="${x}" cy="${y + w}" rx="${w * 0.5}" ry="${w * 0.3}" fill="#ee8d84"/>` : L(`M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`, SH, 2.6);

/* ---------- figurák: 200 egység magas, talppont (0,0) ---------- */
const FAJ = {
  mackó: { c: '#bd8149', b: '#efd2a0', ear: (c) => [-1, 1].map((s) => A(E(s * 39, -181, 17), c, { k: 0.6 }) + P(E(s * 39, -180, 9), '#e5b08a')).join('') },
  nyuszi: { c: '#e9e0d5', b: '#fffaf0', ear: (c) => A(E(-20, -212, 13, 42, -8), c, { k: 0.6 }) + P(E(-20, -208, 6, 30, -8), '#f0b9b2') + A(E(24, -208, 13, 42, 16), c, { k: 0.6 }) + P(E(24, -204, 6, 30, 16), '#f0b9b2') },
  cica: { c: '#e59a4f', b: '#fdeccb', ear: (c) => [-1, 1].map((s) => A(`M${s * 50} -150L${s * 46} -204Q${s * 24} -200 ${s * 12} -184Z`, c, { k: 0.6 }) + P(`M${s * 43} -168L${s * 41} -193Q${s * 30} -190 ${s * 23} -182Z`, '#f3b39b')).join('') },
  malac: { c: '#efb0a8', b: '#fbdcd2', ear: (c) => [-1, 1].map((s) => A(`M${s * 50} -158Q${s * 60} -196 ${s * 42} -200Q${s * 22} -194 ${s * 18} -180Z`, c, { k: 0.6 })).join('') },
  kutya: { c: '#cf9a62', b: '#f7e4c4', ear: () => '', fl: (c) => [-1, 1].map((s) => A(`M${s * 34} -190Q${s * 72} -186 ${s * 66} -130Q${s * 52} -112 ${s * 44} -138Z`, dark(c, 0.3), { k: 0.6 })).join('') },
  róka: { c: '#e08243', b: '#fff1dc', ear: (c) => [-1, 1].map((s) => A(`M${s * 52} -152L${s * 52} -212Q${s * 24} -204 ${s * 10} -184Z`, c, { k: 0.6 }) + P(`M${s * 46} -174L${s * 46} -200Q${s * 34} -196 ${s * 27} -188Z`, '#6a4238')).join('') },
};
// o: {c, shut, open, l:[kéz], r:[kéz], cloth, sit, hat, noBody, tail}
function allat(faj, o = {}) {
  const q = FAJ[faj], c = o.c || q.c, b = o.b || q.b, l = o.l || [-52, -52], r = o.r || [52, -52], test = o.cloth || c;
  let s = '';
  if (o.tail) s += o.tail;
  if (!o.noBody) {
    s += [-1, 1].map((k) => A(o.sit ? E(k * 34, -14, 27, 17, k * -14) : V(k * 20, -36, k * 23, -10, 16, 17), o.sit ? c : test, { k: 0.7 }) + (o.sit ? P(E(k * 44, -14, 10, 9), b) : '')).join('');
    s += A('M-38 -100Q-56 -20 -30 -14Q0 -4 30 -14Q56 -20 38 -100Z', test, { in: o.cloth ? (o.minta || '') : P(E(0, -46, 27, 38), b, 'filter="url(#b3)"') });
    s += A(V(-30, -88, l[0], l[1], 13, 14), test, { k: 0.7 }) + A(V(30, -88, r[0], r[1], 13, 14), test, { k: 0.7 });
    if (o.cloth) s += A(E(l[0], l[1], 13), c, { k: 0.5 }) + A(E(r[0], r[1], 13), c, { k: 0.5 });
  }
  s += (o.behind || '') + q.ear(c) + A('M-60 -146Q-62 -198 0 -199Q62 -198 60 -146Q58 -100 0 -98Q-58 -100 -60 -146Z', c, { in: (o.fej || '') + (faj === 'róka' ? P('M-62 -140Q-30 -150 -8 -128Q0 -120 8 -128Q30 -150 62 -140V-90H-62Z', b) : faj === 'malac' ? '' : P(E(0, -122, 27, 21), b, 'filter="url(#b2)"')) });
  if (q.fl) s += q.fl(c);
  const e = { shut: o.shut };
  s += szem(-26, -148, 7.5, e) + szem(26, -148, 7.5, e) + pir(-40, -128, 11) + pir(40, -128, 11);
  if (faj === 'malac') s += A(E(0, -130, 17, 12), '#e79a94', { k: 0.5 }) + P(E(-6, -130, 2.6, 4), '#8a4d4a') + P(E(6, -130, 2.6, 4), '#8a4d4a') + mosoly(0, -114, 8, o.open);
  else s += P(E(0, -133, 8, 5.6), faj === 'nyuszi' ? '#d98484' : SH) + `<ellipse cx="-2" cy="-135" rx="2.6" ry="1.4" fill="#fff" opacity=".6"/>` + (o.open ? mosoly(0, -122, 9, 1) : L('M0 -128V-122M-10 -121Q-5 -114 0 -121Q5 -114 10 -121', SH, 2.4));
  if (faj === 'cica') s += L('M-40 -130l-26 -5M-40 -124l-26 4M40 -130l26 -5M40 -124l26 4', '#6b4a3c', 1.4, 'opacity=".55"');
  return s + (o.hat || '');
}
const csikok = P('M-10 -200h20l-4 26h-12zM-30 -197l10 2 2 20-8-2zM30 -197l-10 2-2 20 8-2zM-64 -150l18 4v7l-18-1zM64 -150l-18 4v7l18-1z', '#a8602c', 'opacity=".75"');
const korona = (x, y, s) => T(x, y, s, A('M-26 0L-32 -34L-14 -16L0 -40L14 -16L32 -34L26 0Q0 7 -26 0Z', '#efc14b', { k: 0.5 }) + ['#d9604f', '#6aa6d6', '#d9604f'].map((c, i) => `<circle cx="${(i - 1) * 14}" cy="-6" r="3.6" fill="${c}"/>`).join(''));
const sapka = (c) => A('M-46 -178Q-30 -236 34 -222Q74 -206 78 -166Q52 -188 44 -178Q0 -196 -46 -178Z', c, { k: 0.7 }) + A(E(79, -160, 12), '#fffaf0', { k: 0.5 }) + A('M-54 -170Q0 -196 54 -170L50 -184Q0 -210 -50 -184Z', '#fffaf0', { k: 0.5 });
const beka = (o = {}) => { const c = o.c || '#83bd55', b = '#e9efb6'; return A(E(-56, -18, 40, 21, -10), c) + A(E(56, -18, 40, 21, 10), c) + A('M-50 -96Q-76 -14 -36 -8Q0 0 36 -8Q76 -14 50 -96Z', c, { in: P(E(0, -42, 34, 40), b, 'filter="url(#b3)"') }) +
  A(E(-34, -10, 17, 11), c, { k: 0.5 }) + A(E(34, -10, 17, 11), c, { k: 0.5 }) + A(E(-36, -160, 25), c, { k: 0.8 }) + A(E(36, -160, 25), c, { k: 0.8 }) + A('M-74 -118Q-74 -160 0 -160Q74 -160 74 -118Q70 -76 0 -76Q-70 -76 -74 -118Z', c, { in: P(E(0, -84, 52, 16), b, 'opacity=".55" filter="url(#b3)"') }) +
  szem(-36, -160, 11, { big: !o.shut, shut: o.shut, dx: o.dx }) + szem(36, -160, 11, { big: !o.shut, shut: o.shut, dx: o.dx }) + pir(-54, -112, 12) + pir(54, -112, 12) + mosoly(0, -114, 24, o.open) + `<circle cx="-7" cy="-132" r="1.8" fill="${dark(c, 0.6)}"/><circle cx="7" cy="-132" r="1.8" fill="${dark(c, 0.6)}"/>`; };
const viragfej = (c, arc) => { let s = ''; for (let i = 0; i < 9; i++) s += T(0, 0, 1, A(E(0, -34, 13, 24), c, { k: 0.45 }), i * 40); return s + A(E(0, 0, 25), '#f6d785', { k: 0.6 }) + (arc ? szem(-9, -4, 4) + szem(9, -4, 4) + pir(-15, 5, 5) + pir(15, 5, 5) + mosoly(0, 5, 7, arc === 2) : ''); };
const virag = (x, y, s, c, h = 60) => L(`M${x} ${y}Q${x - 5} ${y - h / 2} ${x} ${y - h}`, '#5d8a3f', 5 * s + 1) + A(E(x + 13 * s, y - h * 0.4, 14 * s, 6 * s, -30), '#83b455', { k: 0.3 }) + T(x, y - h, s * 0.5, viragfej(c));
const fu = (y, n, seed, c = ['#4d7a35', '#6c9c43', '#89b752'], h = 40) => { let s = '', r = seed; const q = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = q() * 680 - 20, k = h * (0.5 + q()), b = (q() - 0.5) * 26; s += `<path d="M${f(x)} ${y}Q${f(x + b * 0.2)} ${f(y - k * 0.6)} ${f(x + b)} ${f(y - k)}Q${f(x + b * 0.4 + 5)} ${f(y - k * 0.5)} ${f(x + 7)} ${y}Z" fill="${c[Math.floor(q() * c.length)]}"/>`; } return s; };
const szirmok = (c, n, seed) => { let s = '', r = seed; const q = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) s += `<ellipse cx="${f(q() * 640)}" cy="${f(q() * 380)}" rx="${f(3 + q() * 3)}" ry="${f(1.6 + q() * 1.6)}" transform="rotate(${f(q() * 180)} ${f(q() * 640)} 200)" fill="${c}" opacity="${f(0.5 + q() * 0.4)}"/>`; return s; };
const makk = (x, y, s, r = 0) => T(x, y, s, A('M-15 -4Q-16 20 0 28Q16 20 15 -4Z', '#cf8c45', { k: 0.4 }) + A('M-19 -3Q-20 -19 0 -20Q20 -19 19 -3Q0 4 -19 -3Z', '#8a5a36', { k: 0.4 }) + L('M0 -20q1 -7 5 -9', '#6d472c', 4), r);
const gomb = (x, y, s) => T(x, y, s, A(V(0, 0, 0, -26, 11, 8), '#f7ead0', { k: 0.4 }) + A('M-34 -24Q-30 -62 0 -62Q30 -62 34 -24Q0 -14 -34 -24Z', '#d9614a', { k: 0.6, in: [[-14, -40, 6], [8, -48, 5], [20, -32, 5], [-2, -28, 4]].map((g) => P(E(...g), '#fff5e2')).join('') }));
const alma = (x, y, s, c = '#d9543f') => T(x, y, s, A('M0 -20Q26 -34 30 -6Q30 26 8 28Q0 25 -8 28Q-30 26 -30 -6Q-26 -34 0 -20Z', c, { k: 0.5 }) + L('M0 -20q1 -12 7 -15', '#7a5234', 4) + A(E(15, -33, 11, 5, -20), '#83b455', { k: 0.3 }));

/* ---------- háttér ---------- */
const B = (n, x = 0, y = -110, w = 640, extra = '') => `<image href="${kep(n)}" x="${x}" y="${y}" width="${w}" height="${w}" ${extra}/>`;
const szoba = (n = 'szoba') => B(n, -20, -150, 680);
const ablak = (x, y, w, h, n, o = {}) => { const id = 'w' + ++ID; return A(R(x - 10, y - 10, w + 20, h + 20, 8), '#a9764a', { k: 0.5 }) + `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${B(n, x - 20, y - (o.dy || 60), w + 60)}${o.in || ''}</g>` + L(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, '#a9764a', 7) + L(`M${x + w / 2 - 2} ${y}v${h}M${x} ${y + h / 2 - 2}h${w}`, '#d6a474', 2); };
const hold = (x, y, r) => feny(x, y, r * 3.6, '#fff3c4', 0.6) + `<path d="M${x - r * 0.1} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.3}A${r * 0.82} ${r * 0.82} 0 0 1 ${x - r * 0.1} ${y - r}Z" fill="#fdeeb4"/>`;
const buborek = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff3f5" opacity=".38"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85"/><path d="M${x - r * 0.6} ${y - r * 0.2}a${r * 0.65} ${r * 0.65} 0 0 1 ${r * 0.5} ${-r * 0.45}" stroke="#fff" stroke-width="${r * 0.16}" fill="none" stroke-linecap="round"/>`;

const K = require('./csempe-jelenetek')({ A, B, E, R, V, T, L, P, arny, feny, csillam, csillag, szem, pir, mosoly, allat, csikok, korona, sapka, beka, viragfej, virag, fu, szirmok, makk, gomb, alma, szoba, ablak, hold, buborek, mix, dark, light, SH, FAJ, id: () => 'x' + ++ID });
const lap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400"><defs>${[2, 3, 4, 6, 7, 9, 14].map((n) => `<filter id="b${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('')}
<filter id="ecset" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".035 .4" numOctaves="3" seed="9" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.6 0 0 0 -.62" result="t"/><feComposite in="t" in2="d" operator="in" result="tt"/><feBlend in="tt" in2="d" mode="soft-light"/></filter>
<radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".62" stop-color="#2d2338" stop-opacity="0"/><stop offset="1" stop-color="#2d2338" stop-opacity=".3"/></radialGradient></defs>
<g filter="url(#ecset)">${body}</g><rect width="640" height="400" fill="url(#vig)"/></svg>`;

(async () => {
  const want = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 400 } });
  for (const n of Object.keys(K)) {
    if (want.length && !want.includes(n)) continue;
    await p.setContent(`<style>body{margin:0}svg{display:block}</style>${lap(K[n]())}`); await p.waitForTimeout(120);
    const png = (await p.screenshot()).toString('base64');
    const url = await p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 640; c.height = 400; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.8); }, png);
    fs.writeFileSync(path.join(ROOT, 'hatter', `cs-${n}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
