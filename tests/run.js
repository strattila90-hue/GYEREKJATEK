#!/usr/bin/env node
// Teljes automata tesztsor.  Futtatás:  node tests/run.js  [static|smoke|play|gate|offline|konyha|nyelv|rutin ...]
// Kilépési kód: 0 = minden rendben, 1 = volt hiba. A GitHub Actions minden pull requestnél lefuttatja.
const { chromium } = require('playwright');
const { serve } = require('./lib');

const SUITES = { static: require('./static'), gate: require('./gate'), play: require('./play'), offline: require('./offline'), smoke: require('./smoke'), konyha: require('./konyha'), nyelv: require('./nyelv'), rutin: require('./rutin') };

(async () => {
  const want = process.argv.slice(2).filter(a => SUITES[a]);
  const run = want.length ? want : Object.keys(SUITES);
  const fails = []; let n = 0;
  const report = (suite, name, ok, info) => {
    n++; console.log(`${ok ? '✓' : '✗'} [${suite}] ${name}${info && !ok ? '  — ' + info : ''}`);
    if (!ok) fails.push(`[${suite}] ${name}: ${info}`);
  };
  const srv = await serve(); const browser = await chromium.launch();
  try {
    for (const s of run) {
      const t = Date.now();
      try { await (s === 'static' ? SUITES[s](report) : SUITES[s](browser, report)); } catch (e) { report(s, 'a tesztsor összeomlott', false, e.stack); }
      console.log(`  ${s}: ${((Date.now() - t) / 1000).toFixed(0)} s`);
    }
  } finally { await browser.close(); srv.close(); }
  console.log(`\n${n - fails.length}/${n} rendben`);
  if (fails.length) { console.log('\nHIBÁK:\n' + fails.join('\n')); process.exit(1); }
})();
