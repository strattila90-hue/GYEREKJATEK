// Statikus ellenőrzések böngésző nélkül: az offline gyorsítótár listája és az oldalak alapadatai.
const fs = require('fs');
const path = require('path');
const { ROOT, PAGES } = require('./lib');

module.exports = async function staticChecks(report) {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const core = JSON.parse('[' + sw.match(/const CORE = \[([\s\S]*?)\];/)[1] + ']');
  const coreSet = new Set(core.map(u => path.posix.normalize(u.replace(/^\.\//, '')) || '.'));

  // 1) Minden előre gyorsítótárazott fájl létezik (a telepítő a hiányzót csendben kihagyná)
  const missing = core.filter(u => { const f = path.join(ROOT, u); return !(fs.existsSync(f) || fs.existsSync(path.join(f, 'index.html'))); });
  report('static', 'sw.js: minden CORE fájl létezik', missing.length === 0, missing.join(', '));

  const ver = (fs.readFileSync(path.join(ROOT, 'update.js'), 'utf8').match(/VERSION = "([^"]+)"/) || [])[1];
  report('static', 'update.js VERSION és sw.js CACHE megvan', !!ver && /const CACHE = "gyerekjatek-v\d+"/.test(sw), 'VERSION=' + ver);

  for (const pg of PAGES) {
    const file = path.join(ROOT, pg, 'index.html'), html = fs.readFileSync(file, 'utf8'), name = pg || 'hub';
    const probs = [];
    if (!/<html lang="hu"/.test(html)) probs.push('lang');
    if (!/<title>[^<]+<\/title>/.test(html)) probs.push('title');
    if (!/<meta name="description" content="[^"]{20,}">/.test(html)) probs.push('description');
    if (!/<meta name="viewport"/.test(html)) probs.push('viewport');
    if (!/<main[\s>]/.test(html)) probs.push('<main> tájékozódási pont');
    if (!/gyerekzar\.js/.test(html)) probs.push('gyerekzar.js');
    // 2) Minden helyi hivatkozás létezik, és benne van az offline listában
    for (const m of html.matchAll(/\s(?:src|href)="([^"#:]+?)"/g)) {
      const ref = m[1]; if (!ref || ref.startsWith('//') || /['+\s$`{]/.test(ref)) continue; // JS-ben összerakott címek kihagyva
      const rel = path.posix.normalize(path.posix.join(pg, ref));
      const abs = path.join(ROOT, rel);
      if (!fs.existsSync(abs)) { probs.push('hiányzó fájl: ' + ref); continue; }
      const key = rel.replace(/\/$/, '') || '.';
      if (!coreSet.has(key) && !coreSet.has(key + '/') && !coreSet.has(path.posix.join(key, 'index.html'))) probs.push('nincs az offline listában: ' + rel);
    }
    report('static', name + ': alapadatok és hivatkozások', probs.length === 0, probs.join('; '));
  }
};
