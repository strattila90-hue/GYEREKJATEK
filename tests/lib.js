// Közös segédek a tesztekhez: statikus szerver, böngészőkörnyezet, érintéses húzás.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = +(process.env.GYJ_PORT || 8765);
const BASE = `http://localhost:${PORT}/`;
const PAGES = ['', 'kutyus/', 'macik/', 'rendrakas/', 'piramis/', 'kirako/', 'kutyutabla/', 'cica/', 'hernyo/', 'feed-seed/', 'katica/', 'tukorto/', 'arnyek/', 'szamolo/', 'minta/', 'parkereso/', 'brekike/', 'jo-ejt/', 'konyha/', 'kigyo/', 'dalos-kert/', 'ugri-beka/', 'grimasz-baba/', 'szin-forma/', 'album/', 'ceruza/', 'furdes/', 'evszak/', 'zenekar/', 'korhaz/'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.mp3': 'audio/mpeg' };

// Kicsi statikus szerver a tároló gyökeréből (a GitHub Pages viselkedését utánozza: mappa -> index.html)
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    let f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    if (p.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise((ok, fail) => { srv.once('error', fail); srv.listen(PORT, () => ok(srv)); });
}

// Telefonszerű környezet a megadott korosztállyal; külső hálózat tiltva (offline-first ellenőrzés)
async function phone(browser, { age = 'kicsi', w = 412, h = 915, dpr = 1, lang = 'hu' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true });
  await ctx.addInitScript(a => { try { localStorage.setItem('gyj_kor', a); } catch (e) { } }, age);
  // nyelv: alapból magyar (így nem jön fel az első indítás nyelvválasztója); lang: null = nincs elmentve
  if (lang) await ctx.addInitScript(l => { try { localStorage.setItem('gyj_lang', l); } catch (e) { } }, lang);
  await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('ERR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text())) errs.push('CON ' + m.text()); });
  page.errs = errs;
  return page;
}

const center = async h => { const r = await h.boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };

// Valódi érintéses húzás (CDP), ahogy egy ujj csinálja
async function drag(page, from, to, steps = 8) {
  const cdp = await page.context().newCDPSession(page);
  const pt = (x, y) => [{ x, y, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(from.x, from.y) });
  for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// Determinisztikus „véletlen”, hogy egy hiba mindig ugyanúgy megismételhető legyen
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

const visible = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden; }, sel);

module.exports = { ROOT, BASE, PAGES, serve, phone, center, drag, rng, visible };
