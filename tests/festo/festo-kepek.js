// A festett hátterek (hatter/*.webp) előállítása: ecsetvonásokból, saját kóddal festett, eredeti tájak
// (gomolyfelhős nyári ég, rét, erdő, tó, szoba, éjszaka, évszakok). Nem kell a játékhoz, csak ha új háttér készül:
//   node tests/festo/festo-kepek.js [név ...]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '../../hatter');

function painter(name, S) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  let seed = 7; for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const R = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const U = (a, b) => a + (b - a) * R(), P = a => a[Math.floor(R() * a.length)], N = () => (R() + R() + R()) / 1.5 - 1;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const ramp = (cs, t) => { t = Math.max(0, Math.min(0.9999, t)) * (cs.length - 1); const i = Math.floor(t); return mix(cs[i], cs[i + 1], t - i); };
  const jit = (h, d) => '#' + rgb(h).map(v => Math.max(0, Math.min(255, Math.round(v + N() * d))).toString(16).padStart(2, '0')).join('');
  // szőrös ecset: pár párhuzamos, vékony csík
  function stroke(x, y, len, w, a, col, al) {
    g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; const n = Math.max(3, Math.round(w / 3));
    for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * w, k = Math.sqrt(1 - Math.pow(o / w * 1.9, 2) || 0); g.globalAlpha = al * U(0.45, 1); g.strokeStyle = jit(col, 7); g.lineWidth = w / n * U(1, 2.1); g.beginPath(); g.moveTo(-len / 2 * k * U(0.7, 1), o); g.quadraticCurveTo(0, o + N() * w * 0.12, len / 2 * k * U(0.7, 1), o); g.stroke(); }
    g.restore(); g.globalAlpha = 1;
  }
  function dab(x, y, r, col, al, sq = 0.7, a = U(0, 3.14)) { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * sq, a, 0, 6.3); g.fill(); g.globalAlpha = 1; }
  // szabálytalan szélű folt
  function blob(x, y, r, col, al, sq = 1) { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); const n = 11, ph = R() * 6; for (let i = 0; i <= n; i++) { const a = i / n * 6.283 + ph, q = r * (i === n ? 1 : U(0.82, 1.14)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * sq); } g.fill(); g.globalAlpha = 1; }
  function sky(cs, h) {
    const gr = g.createLinearGradient(0, 0, 0, h); cs.forEach((k, i) => gr.addColorStop(i / (cs.length - 1), k)); g.fillStyle = gr; g.fillRect(0, 0, S, h + 4);
    for (let i = 0; i < 420; i++) { const y = U(0, h); stroke(U(0, S), y, U(120, 380), U(14, 44), N() * 0.12, ramp(cs, y / h + N() * 0.07), 0.16); }
  }
  // tornyosuló gomolyfelhő: árnyék → középtónus → napfényes gombócok (a fény bal felülről jön)
  function cloud(cx, by, w, h, pal = ['#8fb2d2', '#b9d0e2', '#e3edf0', '#fffaee'], al = 1) {
    const puffs = []; const peaks = [[N() * 0.15, 1, 0.36], [-0.27 + N() * 0.07, U(0.5, 0.75), 0.25], [0.29 + N() * 0.07, U(0.45, 0.7), 0.25], [-0.46, 0.25, 0.2], [0.47, 0.22, 0.2]];
    const env = u => peaks.reduce((m, p) => Math.max(m, p[1] * Math.sqrt(Math.max(0, 1 - Math.pow((u - p[0]) / p[2], 2)))), 0.05);
    const n = Math.round(w / 5) + (h < S * 0.14 ? 60 : 34);
    for (let i = 0; i < n; i++) { const u = U(-0.54, 0.54), e = env(u), v = Math.pow(R(), 0.65) * e; puffs.push({ x: cx + u * w, y: by - v * h, r: h * U(0.07, 0.15) * (1.15 - v * 0.35) * (h < S * 0.14 ? 2.1 : 1), v }); }
    puffs.sort((a, b) => b.v - a.v);
    for (const p of puffs) blob(p.x, p.y, p.r * 1.1, mix(pal[1], pal[2], p.v), al, 0.9);
    for (const p of puffs) {
      const q = 0.35 + p.v * 0.65, m = Math.round(9 + p.r / 3.2);
      for (let k = 0; k < m; k++) { const a = U(0, 6.28), d = Math.sqrt(R()) * p.r, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * 0.88; const lit = (-Math.cos(a) * 0.5 - Math.sin(a) * 0.86) * d / p.r; dab(x, y, p.r * U(0.12, 0.34), jit(ramp(pal, 0.16 + q * 0.42 + lit * 0.44), 5), al * 0.5, 0.75, U(-0.6, 0.6)); }
      for (let k = 0; k < 5; k++) { const a = U(-2.9, -1.0); dab(p.x + Math.cos(a) * p.r * 0.72, p.y + Math.sin(a) * p.r * 0.68, p.r * U(0.16, 0.32), pal[3], al * (0.25 + q * 0.5), 0.6, a + 1.57); }
    }
    for (let i = 0; i < w / 14; i++) stroke(cx + U(-0.52, 0.52) * w, by + U(-0.05, 0.07) * h, U(50, 150), U(8, 22), 0, pal[P([0, 1, 1])], al * 0.17);
  }
  const ridge = (y, amp, f, ph) => x => y + Math.sin(x / S * f + ph) * amp + Math.sin(x / S * f * 2.7 + ph * 2) * amp * 0.4 + Math.sin(x / S * f * 7 + ph) * amp * 0.1;
  function hill(fn, cs, h, tex = 260) {
    g.fillStyle = cs[0]; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 8) g.lineTo(x, fn(x)); g.lineTo(S, S); g.fill();
    g.save(); g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 8) g.lineTo(x, fn(x) - 1); g.lineTo(S, S); g.clip();
    for (let i = 0; i < tex; i++) { const x = U(0, S), t = R(), sl = (fn(x + 20) - fn(x - 20)) / 40; stroke(x, fn(x) + t * h, U(40, 150), U(8, 26), sl + N() * 0.15, ramp(cs, t + N() * 0.18), 0.3); } g.restore();
  }
  // lombkorona levélfoltokból
  function crown(x, y, r, cs, sq = 0.85, n = 1) {
    const cl = []; const m = Math.round(12 * n); for (let i = 0; i < m; i++) { const a = U(0, 6.28), d = Math.sqrt(R()) * r * 0.72; cl.push([x + Math.cos(a) * d, y + Math.sin(a) * d * sq, r * U(0.28, 0.44)]); }
    cl.push([x, y, r * 0.6]); cl.sort((a, b) => a[1] - b[1]);
    for (const q of cl) blob(q[0], q[1], q[2] * 1.05, cs[0], 1, 0.9);
    const lf = Math.max(1.6, r * 0.05);
    for (const q of cl) for (let k = 0; k < 74 * n; k++) { const a = U(0, 6.28), d = Math.pow(R(), 0.55) * q[2] * 1.14, px = q[0] + Math.cos(a) * d, py = q[1] + Math.sin(a) * d * 0.9; const lit = ((-(px - q[0]) * 0.45 - (py - q[1])) / q[2]) * 0.36 + ((-(px - x) * 0.4 - (py - y)) / r) * 0.26 + 0.42 + N() * 0.15; dab(px, py, lf * U(0.7, 1.7), jit(ramp(cs, lit), 7), 0.8, 0.5); }
  }
  function tree(x, by, h, cs, bark = ['#4a3a2c', '#8a6b4c']) {
    const w = h * 0.075; g.fillStyle = bark[0]; g.beginPath(); g.moveTo(x - w, by); g.quadraticCurveTo(x - w * 0.4, by - h * 0.25, x - w * 0.5, by - h * 0.6); g.lineTo(x + w * 0.5, by - h * 0.6); g.quadraticCurveTo(x + w * 0.4, by - h * 0.25, x + w * 1.1, by); g.fill();
    for (let i = 0; i < 14; i++) stroke(x + U(-0.55, 0.2) * w, by - U(0.03, 0.5) * h, h * 0.13, w * 0.25, 1.57 + N() * 0.1, bark[1], 0.4);
    crown(x, by - h * 0.7, h * 0.36, cs, 0.86, 1.3); tufts.push([x, by, w]);
  }
  const tufts = [];
  function treeline(fn, r, cs, step = 0.8) { for (let x = -r; x < S + r; x += r * step * U(0.7, 1.3)) crown(x, fn(x) - r * U(0.2, 0.55), r * U(0.7, 1.25), cs, 0.9, 0.7); }
  function grass(y0, y1, cs, n, L) { for (const [x, y, w] of tufts) for (let i = 0; i < 150; i++) { const q = x + N() * w * 4.5, l = U(16, 38) * (1 - Math.abs(q - x) / w / 6); g.globalAlpha = 0.85; g.strokeStyle = jit(ramp(cs, U(0, 0.75)), 8); g.lineWidth = 2.6; g.beginPath(); g.moveTo(q, y + 9); g.quadraticCurveTo(q, y - l * 0.4, q + N() * 12, y - l + 8); g.stroke(); } for (let i = 0; i < n; i++) { const t = Math.pow(i / n, 0.8), y = y0 + (y1 - y0) * t, x = U(-10, S + 10), l = L * (0.25 + 0.75 * t) * U(0.6, 1.3), b = N() * l * 0.5 + l * 0.12; g.globalAlpha = 0.72; g.strokeStyle = jit(ramp(cs, U(0, 1)), 8); g.lineWidth = Math.max(1, l * 0.06); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + l * 0.3); g.quadraticCurveTo(x + b * 0.2, y - l * 0.4, x + b, y - l * 0.8); g.stroke(); } g.globalAlpha = 1; }
  function flowers(y0, y1, cols, n, r) { for (let i = 0; i < n; i++) { const t = R(), y = y0 + (y1 - y0) * t, x = U(0, S), q = r * (0.3 + 0.7 * t), k = P(cols), a0 = R() * 6; for (let j = 0; j < 5; j++) dab(x + Math.cos(a0 + j * 1.257) * q * 0.75, y + Math.sin(a0 + j * 1.257) * q * 0.55, q * 0.55, jit(k, 10), 0.92, 0.7, a0 + j * 1.257); dab(x, y, q * 0.34, k === '#f6cf4c' ? '#c98a2c' : '#f3c64b', 1, 0.8); } }
  function light(x, y, r, col, al) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); g.globalAlpha = al; g.fillStyle = q; g.fillRect(0, 0, S, S); g.globalAlpha = 1; }
  const LEAF = ['#1f4a3a', '#2f6b3f', '#56913f', '#93bc4c', '#d3dc78'], MEAD = ['#8fc053', '#74ad48', '#5a9742', '#3f7a3a'], GR = ['#3f7c38', '#6aa544', '#9fca5a', '#d2e07c'];
  const SUM = ['#2f7fc4', '#4d9bd6', '#84bfe4', '#bfe0ec', '#e9f3e6'];
  const H = S * 0.6;
  function summer() { sky(SUM, H + 30); cloud(S * 0.68, H * 0.93, S * 0.62, S * 0.4); cloud(S * 0.16, H * 0.97, S * 0.46, S * 0.24); cloud(S * 0.4, H * 0.36, S * 0.22, S * 0.06, undefined, 0.75); cloud(S * 0.9, H * 0.2, S * 0.2, S * 0.05, undefined, 0.6); }
  function planks(y0, cs, rows) { let y = y0, h = (S - y0) / rows / 1.9; const gr = g.createLinearGradient(0, y0, 0, S); gr.addColorStop(0, cs[1]); gr.addColorStop(1, cs[2]); g.fillStyle = gr; g.fillRect(0, y0, S, S + 40); while (y < S) { for (let i = 0; i < 46; i++) stroke(U(0, S), y + R() * h, U(120, 420), U(4, 12), N() * 0.01, jit(P(cs), 9), 0.23); g.globalAlpha = 0.5; g.fillStyle = cs[0]; g.fillRect(0, y, S, 2.5); for (let x = U(0, 200); x < S; x += U(240, 480)) g.fillRect(x, y, 2.5, h); g.globalAlpha = 1; y += h; h *= 1.17; } }
  function room(wall, floor, night) {
    const fy = S * 0.64; const gr = g.createLinearGradient(0, 0, S, fy); wall.forEach((k, i) => gr.addColorStop(i / (wall.length - 1), k)); g.fillStyle = gr; g.fillRect(0, 0, S, fy);
    for (let i = 0; i < 700; i++) { const x = U(0, S), y = U(0, fy); stroke(x, y, U(60, 200), U(14, 40), U(-0.7, 0.5), ramp(wall, (x + y) / (S + fy) + N() * 0.12), 0.13); }
    // fa gerendák és lambéria
    const wood = night ? ['#2c2a4e', '#3f3a63', '#544a72'] : ['#8a5f3c', '#b58452', '#d3a56c']; const beam = (x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = wood[1]; g.fillRect(x, y, w, h); for (let i = 0; i < (w * h) / 900 + 20; i++) w > h ? stroke(U(x, x + w), U(y, y + h), U(80, 300), U(3, 9), 0, P(wood), 0.32) : stroke(U(x, x + w), U(y, y + h), U(80, 300), U(3, 9), 1.57, P(wood), 0.32); g.globalAlpha = 0.45; g.fillStyle = wood[0]; w > h ? g.fillRect(x, y + h - 4, w, 4) : g.fillRect(x + w - 4, y, 4, h); g.restore(); g.globalAlpha = 1; };
    beam(0, S * 0.03, S, S * 0.045); [0.02, 0.96].forEach(x => beam(S * x, S * 0.05, S * 0.035, fy)); beam(0, fy - S * 0.03, S, S * 0.03);
    planks(fy, night ? ['#24203f', '#3d355c', '#4d4168', '#5c4d72'] : ['#8d5c36', '#bd8650', '#d29d62', '#e2b57b'], 7);
    // ablakfény a falon és a padlón
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = night ? '#a9c0ff' : '#fff0b8'; g.filter = 'blur(10px)'; for (const [x, y, k] of [[0.3, 0.2, 1], [0.44, 0.2, 1], [0.3, 0.38, 1], [0.44, 0.38, 1]]) { g.globalAlpha = night ? 0.35 : 0.6; g.beginPath(); g.moveTo(S * x, S * y); g.lineTo(S * (x + 0.12), S * (y - 0.03)); g.lineTo(S * (x + 0.14), S * (y + 0.12)); g.lineTo(S * (x + 0.02), S * (y + 0.15)); g.fill(); } g.beginPath(); g.moveTo(S * 0.3, S * 0.72); g.lineTo(S * 0.62, S * 0.69); g.lineTo(S * 0.78, S * 0.9); g.lineTo(S * 0.36, S * 0.95); g.fill(); g.restore();
  }
  const SC = {
    ret() { summer(); hill(ridge(H * 0.98, 20, 6, 1), ['#8db8bd', '#7eb0a4', '#6da583'], 90, 150); hill(ridge(H * 1.03, 16, 5, 3), ['#6fa877', '#5f9f5a', '#5a9742'], 90, 150); treeline(ridge(H * 1.075, 10, 7, 2), 24, ['#2c5f4c', '#3d7a4c', '#6a9f50', '#a4c062']); hill(ridge(H * 1.09, 14, 4, 0.4), MEAD, S * 0.36, 900); tree(S * 0.9, H * 1.2, S * 0.34, LEAF); treeline(x => H * 1.12 + (x < S * 0.2 ? 0 : 999), 40, LEAF); grass(H * 1.12, S * 1.02, GR, 5200, 46); flowers(H * 1.18, S, ['#fdfaf0', '#fdfaf0', '#f6cf4c', '#e98a94', '#9d8fd0'], 230, 11); light(0, 0, S, '#fff3c0', 0.22); },
    eg() { sky(['#2f7fc4', '#4796d3', '#74b4e0', '#a4d2ea', '#cfe7ee'], S); cloud(S * 0.65, S * 0.97, S * 0.8, S * 0.5); cloud(S * 0.12, S * 0.99, S * 0.5, S * 0.3); cloud(S * 0.3, S * 0.34, S * 0.4, S * 0.13); cloud(S * 0.82, S * 0.22, S * 0.3, S * 0.08, undefined, 0.8); cloud(S * 0.42, S * 0.6, S * 0.26, S * 0.07, undefined, 0.7); },
    erdo() {
      const D = ['#143a34', '#1f5240', '#3a7547', '#6ca04e', '#b6cb68']; sky(['#5d9b7c', '#8dbf8c', '#cfe3a4', '#eef0c0'], H + 40); light(S * 0.46, S * 0.4, S * 0.5, '#fffbd0', 0.8);
      treeline(ridge(H * 0.95, 20, 5, 1), 80, ['#6b9f80', '#83b387', '#a5c88c', '#c9dc9c']); for (const x of [0.12, 0.27, 0.62, 0.78]) { g.fillStyle = '#5f8468'; g.beginPath(); g.moveTo(S * x, 0); g.quadraticCurveTo(S * (x + 0.004), H * 0.8, S * (x - 0.012), H * 1.1); g.lineTo(S * (x + 0.036), H * 1.1); g.quadraticCurveTo(S * (x + 0.02), H * 0.8, S * (x + 0.022), 0); g.fill(); for (let i = 0; i < 26; i++) stroke(S * (x + U(0.003, 0.018)), U(0, H), U(40, 120), 7, 1.57, P(['#7d9f78', '#4c6f59', '#93b083']), 0.35); }
      treeline(ridge(H * 1.02, 16, 7, 4), 52, ['#386b4c', '#4f8752', '#7ba95a', '#b4ca72']); hill(ridge(H * 1.05, 16, 4, 2), ['#9dbd5c', '#6f9f4a', '#4c823f', '#2f5f36'], S * 0.36, 900);
      const trunk = (x, w) => { g.fillStyle = '#3f3a2e'; g.beginPath(); g.moveTo(x - w * 0.5, 0); g.quadraticCurveTo(x - w * 0.42, H, x - w * 1.3, H * 1.28); g.lineTo(x + w * 1.4, H * 1.28); g.quadraticCurveTo(x + w * 0.45, H, x + w * 0.5, 0); g.fill(); for (let i = 0; i < 90; i++) stroke(x + U(-0.42, 0.42) * w, U(0, H * 1.1), U(50, 150), U(5, 14), 1.57 + N() * 0.07, P(['#5a4d3a', '#7c6a4c', '#6f8a4c', '#33352b']), 0.42); for (let i = 0; i < 120; i++) dab(x + U(-0.6, 0.25) * w, U(H * 0.6, H * 1.25), U(3, 9), P(['#6d9a46', '#8fb556', '#4c7a3c']), 0.7); };
      trunk(S * 0.07, S * 0.085); trunk(S * 0.93, S * 0.1); tufts.push([S * 0.075, H * 1.28, S * 0.045], [S * 0.935, H * 1.28, S * 0.05]); for (let i = 0; i < 9; i++) crown(S * (i / 8) + N() * 30, S * U(-0.02, 0.07), S * U(0.1, 0.15), D, 0.8, 1.3);
      grass(H * 1.1, S * 1.02, ['#2f6638', '#55923f', '#8bb950', '#c3d570'], 4600, 44); for (let i = 0; i < 26; i++) { const x = U(0, S), y = U(H * 1.2, S), n = 9; for (let j = 0; j < n; j++) { const a = -1.57 + (j / (n - 1) - 0.5) * 2.4; for (let k = 1; k < 9; k++) dab(x + Math.cos(a) * k * 7, y + Math.sin(a) * k * 7 + k * k * 0.5, 6.2 - k * 0.4, jit(ramp(['#3f7a3c', '#a9cb5c'], k / 9), 8), 0.85, 0.45, a + 1); } } flowers(H * 1.18, S, ['#fdfaf0', '#c9b9ea', '#f6cf4c'], 90, 9);
      g.save(); g.globalCompositeOperation = 'soft-light'; g.filter = 'blur(14px)'; for (let i = 0; i < 7; i++) { const x = S * U(0.25, 0.85); g.globalAlpha = U(0.25, 0.55); g.fillStyle = '#fff6bf'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + S * 0.05, 0); g.lineTo(x - S * 0.2, S * 0.95); g.lineTo(x - S * 0.33, S * 0.95); g.fill(); } g.restore();
    },
    to() {
      summer(); hill(ridge(H * 0.92, 40, 5, 1), ['#86abc4', '#7fa9b0', '#7dad9b'], 100, 200); hill(ridge(H * 0.98, 14, 6, 4), ['#5f9b74', '#5b9760', '#5a9150'], 60, 160); treeline(ridge(H * 1.0, 6, 7, 2), 22, ['#2c5f4c', '#3d7a4c', '#6a9f50', '#a4c062']);
      const wy = H * 1.02; g.save(); g.beginPath(); g.rect(0, wy, S, S); g.clip(); g.translate(0, wy * 2); g.scale(1, -1); g.drawImage(c, 0, 0); g.restore(); const q = g.createLinearGradient(0, wy, 0, S); q.addColorStop(0, '#4f93b455'); q.addColorStop(0.5, '#3f86b0aa'); q.addColorStop(1, '#2b6c9ce0'); g.fillStyle = q; g.fillRect(0, wy, S, S);
      for (let i = 0; i < 620; i++) { const t = R(), y = wy + 3 + t * t * (S - wy); stroke(U(0, S), y, U(40, 130) * (0.4 + t), 2 + t * 7, 0, P(['#8cc3dc', '#5fa3c8', '#2f719f', '#d5ecee', '#6fb0a8']), 0.3); }
      for (let i = 0; i < 24; i++) { const x = P([U(0, S * 0.24), U(S * 0.76, S)]), y = U(S * 0.86, S); dab(x, y, U(20, 40), '#3f7f4a', 1, 0.36, 0); dab(x - 3, y - 2, U(14, 26), '#74ad55', 0.8, 0.34, 0); } for (const x0 of [0, S]) for (let i = 0; i < 130; i++) { const x = x0 + N() * S * 0.12, l = U(60, 170); g.strokeStyle = jit(ramp(GR, R()), 8); g.lineWidth = 4; g.beginPath(); g.moveTo(x, S); g.quadraticCurveTo(x, S - l * 0.6, x + N() * 40, S - l); g.stroke(); }
    },
    ej(o) {
      sky(['#141d4c', '#1e2f6b', '#33508f', '#5578ac', '#8aa3c0'], H + 30); for (let i = 0; i < 420; i++) dab(U(0, S), Math.pow(R(), 1.4) * H * 0.95, P([1, 1, 1.4, 2.3]), P(['#fff8dc', '#dfe9ff']), U(0.4, 1), 1);
      light(S * 0.66, S * 0.2, S * 0.24, '#fff2c0', 0.55); dab(S * 0.66, S * 0.2, S * 0.05, '#fff4cf', 1, 1); for (let i = 0; i < 12; i++) dab(S * 0.66 + N() * S * 0.035, S * 0.2 + N() * S * 0.035, U(5, 12), '#ecd9a6', 0.35);
      const NC = ['#33467f', '#4a629a', '#7a90bb', '#b9c5da']; cloud(S * 0.2, H * 0.95, S * 0.5, S * 0.22, NC); cloud(S * 0.8, H * 0.98, S * 0.5, S * 0.18, NC); cloud(S * 0.35, H * 0.38, S * 0.3, S * 0.06, NC, 0.7);
      hill(ridge(H * 1.0, 18, 5, 1), ['#27457a', '#234268', '#1f3d58'], 90, 150); treeline(ridge(H * 1.06, 10, 6, 2), 34, ['#12273f', '#1b3a4b', '#2b5558', '#4b7a70']); hill(ridge(H * 1.08, 12, 4, 0.5), ['#2f6060', '#265253', '#1d4247', '#15323c'], S * 0.36, 800); tree(S * 0.1, H * 1.2, S * 0.36, ['#0f2338', '#193847', '#2b5558', '#557f76'], ['#1a1c33', '#3a3f58']); grass(H * 1.12, S, ['#1b4048', '#2b5c58', '#46806c', '#76a487'], 4200, 42); flowers(H * 1.18, S, ['#c9d6ee', '#a9a0d8', '#dfe0b8'], 110, 9); for (let i = 0; i < 26; i++) { const x = U(0, S), y = U(H, S * 0.97); light(x, y, 20, '#f6ea8c', 0.6); dab(x, y, 2.6, '#fffbd0', 1, 1); }
    },
    szoba() { room(['#fbeecb', '#f6e2b4', '#efd3a0'], 0); },
    'szoba-ej'() { room(['#5a5f9c', '#4a4c86', '#3b3a6e'], 0, 1); },
    furdo() {
      const fy = S * 0.64; g.fillStyle = '#d5e9e6'; g.fillRect(0, 0, S, S); const t = S / 15; for (let y = 0; y * t < fy; y++) for (let x = 0; x < 15; x++) { const low = y * t > S * 0.3, b = low ? P(['#a9d3cf', '#b8dcd5', '#9fcac9']) : P(['#eef4ea', '#e6f0e6', '#f4f4e6']); g.fillStyle = b; g.fillRect(x * t + 2, y * t + 2, t - 4, t - 4); for (let i = 0; i < 5; i++) stroke(x * t + U(0.25, 0.75) * t, y * t + U(0.2, 0.8) * t, t * 0.6, 14, N() * 0.5, mix(b, P(['#ffffff', '#86b8bb']), 0.35), 0.22); g.globalAlpha = 0.7; g.fillStyle = '#ffffff'; g.fillRect(x * t + 6, y * t + 5, t * 0.5, 3); g.globalAlpha = 1; }
      planks(fy, ['#8d6a48', '#b9905f', '#cda873', '#dfc08d'], 7); light(S * 0.2, 0, S * 0.9, '#fff3c8', 0.4);
    },
    osz() { const A = ['#6e2f22', '#a5482a', '#d77a2f', '#efae45', '#f9dc8a']; sky(['#5a93bf', '#8ab7d0', '#c3d9d6', '#f4e8c6'], H + 30); cloud(S * 0.6, H * 0.9, S * 0.55, S * 0.26, ['#9aa9bd', '#c4c9cc', '#ece2cc', '#fff6de']); hill(ridge(H * 0.98, 24, 5, 1), ['#9b9fa5', '#a8958a', '#b48a66'], 80, 150); treeline(ridge(H * 1.05, 14, 7, 2), 42, ['#7d3f2a', '#b0592f', '#d98d3c', '#f0c05c']); hill(ridge(H * 1.08, 12, 4, 0.4), ['#d5b457', '#bf9b48', '#a07f3e', '#7f6534'], S * 0.36, 900); tree(S * 0.9, H * 1.22, S * 0.38, A); tree(S * 0.06, H * 1.16, S * 0.3, ['#6b4a1c', '#a4762a', '#d9a636', '#f3d160', '#fbeb9c']); grass(H * 1.12, S, ['#8b6d34', '#b08f42', '#d2b458', '#ecd98a'], 4200, 40); for (let i = 0; i < 520; i++) dab(U(0, S), U(H * 1.12, S), U(4, 9), jit(ramp(A, U(0.2, 1)), 10), 0.9, 0.55); },
    tel() { const W = ['#8fa9c9', '#b7cbe0', '#e0eaf1', '#fdfcf6']; sky(['#6f9cc6', '#9dbfd9', '#cfdfe6', '#f6ebdc'], H + 30); cloud(S * 0.35, H * 0.9, S * 0.6, S * 0.22, ['#a3b4cd', '#c3d0de', '#e6eaec', '#fff9ee']); hill(ridge(H * 0.96, 34, 5, 1), ['#c3d3e4', '#b3c8dd', '#a9c0d8'], 90, 200); treeline(ridge(H * 1.05, 12, 7, 2), 36, ['#5d7c94', '#8aa6bb', '#c4d5e1', '#fbfcf8']); hill(ridge(H * 1.08, 14, 4, 0.4), ['#fbfaf4', '#e9f0f3', '#d3e1ec', '#b9cee1'], S * 0.36, 900); tree(S * 0.9, H * 1.2, S * 0.34, W, ['#4d4a55', '#7d7680']); for (let i = 0; i < 260; i++) dab(U(0, S), U(0, S), U(2, 6), '#ffffff', U(0.5, 0.95), 1); },
    tavasz() { const V = ['#b8637f', '#dd8ba2', '#f1b3bf', '#fbd9da', '#fff4ee']; sky(['#5aa3d6', '#8cc3e3', '#c4e2ea', '#f3f3e2'], H + 30); cloud(S * 0.4, H * 0.92, S * 0.55, S * 0.27); hill(ridge(H * 0.98, 22, 6, 1), ['#9dc3bd', '#92c09c', '#8cbd80'], 90, 150); treeline(ridge(H * 1.05, 12, 7, 2), 36, ['#6f9a52', '#95bb5c', '#bcd672', '#e2eca0']); hill(ridge(H * 1.08, 14, 4, 0.4), ['#b9d96c', '#9bc858', '#7bb14c', '#5a9742'], S * 0.36, 900); tree(S * 0.9, H * 1.2, S * 0.37, V); tree(S * 0.07, H * 1.14, S * 0.27, V); grass(H * 1.12, S * 1.02, ['#579a40', '#82bb4c', '#b3d765', '#e0eb96'], 5000, 42); flowers(H * 1.16, S, ['#fdfaf0', '#f6cf4c', '#ef8fa3', '#a898dc'], 270, 11); for (let i = 0; i < 120; i++) dab(U(0, S), U(0, S), U(3, 6), '#fbd3d8', 0.85, 0.6); },
    fold() { // felülnézeti fű: nyugodt játékfelület
      g.fillStyle = '#86b552'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) stroke(U(0, S), U(0, S), U(40, 150), U(10, 34), U(-0.5, 0.5), P(['#7bad4c', '#92bf5a', '#a3cb66', '#70a347', '#88b653']), 0.3); for (let i = 0; i < 2600; i++) { const x = U(0, S), y = U(0, S), l = U(8, 22); g.globalAlpha = 0.5; g.strokeStyle = P(['#5f9640', '#b6d676', '#74a849']); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - l * 0.6, x + N() * 9, y - l); g.stroke(); } g.globalAlpha = 1; flowers(0, S, ['#fdfaf0', '#f6cf4c'], 90, 7); },
    fal() { const w = ['#fdf3d6', '#f8e6bd', '#f1d8a8']; const gr = g.createLinearGradient(0, 0, S, S); w.forEach((k, i) => gr.addColorStop(i / 2, k)); g.fillStyle = gr; g.fillRect(0, 0, S, S); for (let i = 0; i < 1000; i++) { const x = U(0, S), y = U(0, S); stroke(x, y, U(60, 200), U(14, 40), U(-0.7, 0.5), ramp(w, (x + y) / S / 2 + N() * 0.14), 0.14); } light(S * 0.2, 0, S, '#fffbe6', 0.5); },
    'fal-ej'() { const w = ['#6f73b0', '#585a99', '#42417a']; const gr = g.createLinearGradient(0, 0, S, S); w.forEach((k, i) => gr.addColorStop(i / 2, k)); g.fillStyle = gr; g.fillRect(0, 0, S, S); for (let i = 0; i < 1000; i++) { const x = U(0, S), y = U(0, S); stroke(x, y, U(60, 200), U(14, 40), U(-0.7, 0.5), ramp(w, (x + y) / S / 2 + N() * 0.16), 0.16); } light(S * 0.5, S * 0.4, S * 0.6, '#c3cbff', 0.25); },
    papir() { g.fillStyle = '#f8efdc'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) stroke(U(0, S), U(0, S), U(80, 260), U(16, 50), N() * 0.6, P(['#fbf4e4', '#f5e9d1', '#fdf8ec', '#f2e4ca', '#f3ead8']), 0.2); for (let i = 0; i < 1600; i++) dab(U(0, S), U(0, S), U(0.6, 1.6), '#b99c74', 0.2, 1); },
    asztal() { planks(-10, ['#a06f42', '#c99a62', '#d8ac74', '#e4bf8a'], 8); light(S * 0.2, 0, S, '#fff3c8', 0.35); },
    viz() { sky(['#79c1cf', '#4fa5c2', '#3b8eb5', '#2f7ba8'], S); for (let i = 0; i < 1500; i++) stroke(U(0, S), U(0, S), U(40, 160), U(5, 20), N() * 0.2, P(['#5fb0c8', '#86cdd6', '#3f92b8', '#2f7ba8', '#6fbfae']), 0.25); for (let i = 0; i < 120; i++) stroke(U(0, S), U(0, S), U(30, 90), 4, N() * 0.1, '#eaf8f2', 0.4); },
  };
  if (name.startsWith('fa-')) { // Évszakfa: átlátszó hátterű fa (a játék 200×200-as rajzkoordinátáiban), évszakonként más lombbal
    const k = S / 200, bark = name === 'fa-tel' ? ['#54474a', '#7c6c68', '#a3928a'] : ['#5b4031', '#8a6245', '#b98a5e'];
    const tr = () => { g.beginPath(); g.moveTo(80 * k, 199 * k); g.quadraticCurveTo(93 * k, 170 * k, 91 * k, 112 * k); g.lineTo(109 * k, 112 * k); g.quadraticCurveTo(107 * k, 170 * k, 121 * k, 199 * k); g.closePath(); }; tr(); g.fillStyle = bark[1]; g.fill();
    const br = new Path2D('M100 132L60 90M100 126L142 86M100 124V56M80 111L48 108M118 109L154 106M68 98L57 68M134 94L147 64M100 84L84 52M100 76L117 48M57 90L42 78M146 86L160 76'); g.lineCap = 'round'; g.save(); g.scale(k, k); g.strokeStyle = bark[0]; g.lineWidth = 8.5; g.stroke(br); g.strokeStyle = bark[1]; g.lineWidth = 6; g.stroke(br); g.translate(-1, -1.2); g.strokeStyle = bark[2]; g.lineWidth = 1.6; g.globalAlpha = 0.6; g.stroke(br); g.restore();
    g.save(); tr(); g.clip(); for (let i = 0; i < 90; i++) stroke(U(84, 116) * k, U(112, 200) * k, U(14, 40) * k, U(1, 3) * k, 1.57 + N() * 0.08, P(bark), 0.45); const sh = g.createLinearGradient(84 * k, 0, 118 * k, 0); sh.addColorStop(0, '#ffe9b833'); sh.addColorStop(1, '#2a1c3a66'); g.fillStyle = sh; g.fillRect(0, 0, S, S); g.restore();
    const L = { 'fa-tavasz': ['#4f8a45', '#79b152', '#a7cf6a', '#d3e88f', '#f2f7c4'], 'fa-nyar': LEAF, 'fa-osz': ['#8a3a22', '#c4622b', '#e59a3c', '#f4c45c', '#fdeaa4'] }[name];
    if (L) for (const q of [[100, 104, 32], [62, 92, 36], [138, 92, 36], [100, 72, 46], [76, 54, 32], [124, 54, 32]]) crown(q[0] * k, q[1] * k, q[2] * 1.02 * k, L, 0.95, 1.1);
    else for (const [x, y] of [[60, 88], [142, 84], [100, 54], [48, 106], [154, 104], [57, 66], [147, 62], [84, 50], [117, 46], [42, 76], [160, 74], [78, 104], [122, 104], [80, 108], [100, 80]]) for (let i = 0; i < 26; i++) dab((x + N() * 9) * k, (y - 2 + N() * 2.4) * k, U(1.4, 3.4) * k, P(['#ffffff', '#eef4f8', '#cfdcea']), 0.9, 0.6);
    return c;
  }
  if (name === 'ecset') { // áttetsző ecset- és papírtextúra az egész képernyő fölé
    for (let i = 0; i < 900; i++) { const x = U(0, S), y = U(0, S), l = U(60, 220), w = U(10, 34), a = U(-0.9, 0.5), k = P(['#ffffff', '#fff3d0', '#4a3f2a', '#2f4a5a']), al = k[1] === 'f' ? 0.007 : 0.0035; const s0 = seed; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -l || x + dx > S + l || y + dy < -l || y + dy > S + l) continue; seed = s0; stroke(x + dx, y + dy, l, w, a, k, al); } }
    for (let i = 0; i < 9000; i++) dab(U(2, S - 2), U(2, S - 2), U(0.4, 1.1), P(['#ffffff', '#5a4630']), 0.05, 1); return c;
  }
  SC[name](); return c;
}
const ALL = ['ret', 'eg', 'erdo', 'to', 'ej', 'szoba', 'szoba-ej', 'furdo', 'osz', 'tel', 'tavasz', 'fold', 'fal', 'fal-ej', 'fa-tavasz', 'fa-nyar', 'fa-osz', 'fa-tel', 'papir', 'asztal', 'viz', 'ecset'];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); const want = process.argv.slice(2); const list = want.length ? want : ALL;
  await Promise.all(list.map(async n => {
    const p = await b.newPage(); p.on('pageerror', e => console.log(n, e.message)); const S = n === 'ecset' ? 384 : n.startsWith('fa-') ? 640 : n.startsWith('fal') ? 900 : 1200;
    const url = await p.evaluate(`(()=>{${painter};const c=painter(${JSON.stringify(n)},${S});return c.toDataURL('image/webp',${n === 'ecset' ? 0.25 : 0.62})})()`);
    fs.writeFileSync(path.join(OUT, n + '.webp'), Buffer.from(url.split(',')[1], 'base64')); await p.close();
  })); await b.close();
})();
