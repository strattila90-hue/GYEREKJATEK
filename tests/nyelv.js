// Nyelvválasztás: első indításkor kérdez, angolra vált (app neve, manifest, felolvasó), minden oldal angolul hibátlan.
const { BASE, PAGES, phone } = require('./lib');

module.exports = async function nyelv(browser, report) {
  // 1) első indítás: nincs elmentett nyelv → a kezdőlap megkérdezi; English → angol felület
  {
    const p = await phone(browser, { lang: null }); const probs = [];
    try {
      await p.goto(BASE, { waitUntil: 'load' }); await p.waitForTimeout(900);
      const pick = await p.$('#gyjLangPick');
      if (!pick || !await pick.isVisible()) probs.push('nem jött fel a nyelvválasztó');
      else {
        if (await p.$('#gyjLangPick .x')) probs.push('első indításkor van Mégse gomb');
        // a böngésző nyelve (itt en-US) van kijelölve; a másikat választva újratölt magyarul
        const cur = await p.evaluate(() => GYJ_lang()), other = cur === 'en' ? 'hu' : 'en';
        if (!await p.$('#gyjLangPick button.on[data-l="' + cur + '"]')) probs.push('nincs kijelölve a felismert nyelv');
        await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.click('#gyjLangPick button[data-l="' + other + '"]')]); await p.waitForTimeout(500);
        if (await p.evaluate(() => GYJ_lang() + localStorage.getItem('gyj_lang')) !== other + other) probs.push('nem váltott: ' + other);
        if (other === 'hu') await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.evaluate(() => GYJ_setLang('en'))]);
        await p.waitForTimeout(700);
        const st = await p.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, man: (document.querySelector('link[rel=manifest]') || {}).href || '', stored: localStorage.getItem('gyj_lang'), pick: !!document.getElementById('gyjLangPick'), fs: document.body.innerText.includes('Feed&Seed'), miss: Array.from(window.GYJ_missing || []) }));
        if (st.lang !== 'en') probs.push('html lang=' + st.lang);
        if (!/Kids' Games/.test(st.title)) probs.push('cím: ' + st.title);
        if (!/manifest-en\.webmanifest$/.test(st.man)) probs.push('manifest: ' + st.man);
        if (st.stored !== 'en') probs.push('nincs elmentve');
        if (st.pick) probs.push('újra feljött a választó');
        if (!st.fs) probs.push('nincs Feed&Seed angolul');
        if (st.miss.length) probs.push('hiányzó fordítás: ' + st.miss.slice(0, 5).join(' | '));
      }
    } catch (e) { probs.push(e.message); }
    probs.push(...p.errs);
    report('nyelv', 'első indítás: nyelvválasztó, angolra váltás', probs.length === 0, probs.join('; '));
    await p.context().close();
  }
  // 2) magyarul: Magból erdő, nincs választó
  {
    const p = await phone(browser, { lang: 'hu' }); const probs = [];
    try {
      await p.goto(BASE, { waitUntil: 'load' }); await p.waitForTimeout(700);
      const st = await p.evaluate(() => ({ lang: document.documentElement.lang, pick: !!document.getElementById('gyjLangPick'), me: document.body.innerText.includes('Magból erdő') }));
      if (st.lang !== 'hu') probs.push('html lang=' + st.lang);
      if (st.pick) probs.push('elmentett nyelvnél is feljött a választó');
      if (!st.me) probs.push('nincs „Magból erdő” csempe');
    } catch (e) { probs.push(e.message); }
    probs.push(...p.errs);
    report('nyelv', 'magyarul: Magból erdő, nincs választó', probs.length === 0, probs.join('; '));
    await p.context().close();
  }
  // 2b) kétnyelvű szótanulás: magyar felület, a rövid szó után angolul is; a kiválasztott hang kerül előre
  {
    const p = await phone(browser, { lang: 'hu' }); const probs = [];
    try {
      await p.addInitScript(() => {
        localStorage.setItem('gyj_ket', 'on'); localStorage.setItem('gyj_hang_hu', 'hu2');
        const V = [{ name: 'A', lang: 'hu-HU', voiceURI: 'hu1' }, { name: 'B', lang: 'hu-HU', voiceURI: 'hu2' }, { name: 'C', lang: 'en-GB', voiceURI: 'en1' }];
        window.__said = []; speechSynthesis.getVoices = () => V.slice(); speechSynthesis.speak = (u) => window.__said.push((u.voice ? u.voice.voiceURI : '-') + ':' + u.text);
        Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { configurable: true, get() { return this.__v || null; }, set(v) { this.__v = v; } });
      });
      await p.goto(BASE + 'szin-forma/', { waitUntil: 'load' }); await p.waitForTimeout(600);
      const r = await p.evaluate(() => ['Piros kör!', 'Húzd a formát a helyére! Ha megérinted, megmondja a nevét.'].map((t) => { window.__said = []; const u = new SpeechSynthesisUtterance(t); u.voice = speechSynthesis.getVoices().filter((v) => /^hu/.test(v.lang))[0]; u.gyjMust = true; speechSynthesis.speak(u); return window.__said.join(' | '); }));
      if (r[0] !== 'hu2:Piros kör! | en1:Red circle!') probs.push('rövid szó: ' + r[0]);
      if (r[1] !== 'hu2:Húzd a formát a helyére! Ha megérinted, megmondja a nevét.') probs.push('hosszú mondat: ' + r[1]);
      if (await p.evaluate(() => document.documentElement.lang) !== 'hu') probs.push('nem magyar a felület');
    } catch (e) { probs.push(e.message); }
    probs.push(...p.errs);
    report('nyelv', 'kétnyelvű szótanulás és hangválasztás', probs.length === 0, probs.join('; '));
    await p.context().close();
  }
  // 3) minden oldal angolul: betölt, nincs hiba, a kezdőképernyőn nincs fordítatlan szöveg
  for (const pg of PAGES) {
    const p = await phone(browser, { lang: 'en' }); const probs = [];
    try {
      await p.goto(BASE + pg, { waitUntil: 'load' }); await p.waitForTimeout(900);
      const st = await p.evaluate(() => ({ lang: document.documentElement.lang, miss: Array.from(window.GYJ_missing || []) }));
      if (st.lang !== 'en') probs.push('html lang=' + st.lang);
      if (st.miss.length) probs.push('hiányzó fordítás: ' + st.miss.slice(0, 6).join(' | '));
    } catch (e) { probs.push(e.message); }
    probs.push(...p.errs);
    report('nyelv', (pg || 'hub') + ' angolul', probs.length === 0, probs.join('; '));
    await p.context().close();
  }
};
