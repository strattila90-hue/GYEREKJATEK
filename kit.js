// Gyerekjáték – közös játékkészlet az új játékokhoz (Árnyékkereső, Számoló Mókus, Mintasor, Párkereső).
// Alapelvek: nyugodt, kiszámítható jelenetek; nincs büntetés, nincs időzítő, nincs pontgyűjtés;
// meleg pasztell színek; legalább 80 px-es célpontok; mágneses ráhúzás; egyszerre csak egy ujj húz (a tenyér nem zavar);
// marimbaszerű, halk hangok; a beállítások (korosztály, hang, zene) csak szülői kapu mögött.
//
// Használat: <script src="../kit.js"></script>, majd KIT.init({ title, onAge }) és KIT.drag(el, {...}).
(function () {
  "use strict";
  var KIT = (window.KIT = {});
  var reduced = false;
  try { reduced = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) {}
  KIT.reduced = reduced;

  /* ---------- tárolás ---------- */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  KIT.store = store;
  KIT.age = function () { return store("gyj_kor") === "nagy" ? "nagy" : "kicsi"; };
  KIT.setAge = function (a) { store("gyj_kor", a === "nagy" ? "nagy" : "kicsi"); };
  var sndOn = store("gyj_hang") !== "off", musicOn = store("gyj_zene") === "on";
  window.GYJ_mute = function () { return !sndOn; };
  window.GYJ_ownTap = true; // a készlet maga ad hangot a gombokra

  /* ---------- véletlen, segédek ---------- */
  KIT.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  KIT.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  // Láthatatlan, alkalmazkodó nehézség (pontszám és kijelzés nélkül). Játékonként és korosztályonként külön szint (0..max),
  // a készüléken tárolva. A játék a kör végén megmondja, hogyan ment: "great" (hibátlan, segítség nélkül), "ok", "hard" (sok hiba / segítség).
  // Két egymás utáni hibátlan kör után egy fokkal nehezebb, egy nehéz kör után egy fokkal könnyebb. Kíméletes: soha nem ugrik nagyot.
  KIT.adapt = function (game, max) {
    var key = function () { return "gyj_ad_" + game + "_" + KIT.age(); };
    var load = function () { try { var v = JSON.parse(localStorage.getItem(key())); if (v && typeof v.lv === "number") return v; } catch (_) {} return { lv: 0, s: 0 }; };
    var save = function (v) { try { localStorage.setItem(key(), JSON.stringify(v)); } catch (_) {} };
    var miss = 0, help = 0;
    return {
      level: function () { return Math.max(0, Math.min(max, load().lv)); },
      start: function () { miss = 0; help = 0; },
      miss: function () { miss++; },
      help: function () { help++; },
      misses: function () { return miss; },
      // grade: a játék saját értékelése; ha nincs, a hibák és a segítségek számából: 0 hiba és 0 segítség = great, 3+ hiba vagy segítség mellett 2+ hiba = hard
      done: function (grade) {
        var v = load(); grade = grade || (miss === 0 && help === 0 ? "great" : miss >= 3 || (help > 0 && miss >= 2) ? "hard" : "ok");
        if (grade === "great") { v.s = (v.s || 0) + 1; if (v.s >= 2) { v.lv = Math.min(max, v.lv + 1); v.s = 0; } }
        else if (grade === "hard") { v.lv = Math.max(0, v.lv - 1); v.s = 0; }
        else v.s = 0;
        save(v); return v.lv;
      },
    };
  };
  KIT.$ = function (id) { return document.getElementById(id); };
  KIT.el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  KIT.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- hang: marimba / xilofon jellegű, halk ---------- */
  var AC = null, master = null, musicBus = null;
  function audio() {
    if (!AC) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      AC = new A(); master = AC.createGain(); master.gain.value = 0.55;
      // lágyító szűrő: elveszi az éles felhangokat
      var lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4200;
      master.connect(lp); lp.connect(AC.destination);
      musicBus = AC.createGain(); musicBus.gain.value = 0.18; musicBus.connect(master);
    }
    if (AC.state === "suspended") AC.resume().catch(function () {});
    return AC;
  }
  KIT.audio = audio;
  document.addEventListener("visibilitychange", function () { if (!AC) return; if (document.hidden) AC.suspend(); else AC.resume(); });
  // marimbahang: alaphang + 4× felhang gyors lecsengéssel
  function note(f, at, dur, vol, bus) {
    var a = audio(); if (!a || !sndOn) return;
    var t = a.currentTime + (at || 0), d = dur || 0.5, v = vol || 0.22;
    [[1, v], [3.98, v * 0.22], [9.9, v * 0.05]].forEach(function (p, i) {
      var o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[1], t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (i ? d * 0.35 : d));
      o.connect(g); g.connect(bus || master); o.start(t); o.stop(t + d + 0.05);
    });
  }
  KIT.note = note;
  // C-dúr pentaton: mindig harmonikus
  var PENTA = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];
  KIT.PENTA = PENTA;
  KIT.sfx = {
    tap: function () { note(587, 0, 0.25, 0.12); },
    pick: function () { note(523, 0, 0.3, 0.14); note(784, 0.05, 0.3, 0.08); },
    // jó helyre került: emelkedő hármashangzat
    snap: function (i) { var b = (i || 0) % 3; note(PENTA[3 + b], 0, 0.5, 0.18); note(PENTA[5 + b], 0.09, 0.5, 0.15); note(PENTA[7 + b], 0.18, 0.7, 0.13); },
    // nem oda való: semleges, kérdő „hmm?” (nem bántó, nem ereszkedő)
    hmm: function () { note(392, 0, 0.35, 0.1); note(440, 0.16, 0.45, 0.1); },
    // visszacsúszás a helyére
    back: function () { note(330, 0, 0.3, 0.08); },
    pop: function () { note(659, 0, 0.3, 0.12); },
    count: function (n) { note(PENTA[Math.min(PENTA.length - 1, 2 + n)], 0, 0.45, 0.16); },
    win: function () { [0, 2, 4, 5, 7].forEach(function (k, i) { note(PENTA[k + 2], i * 0.14, 0.7, 0.14); }); note(PENTA[9], 0.75, 1.2, 0.1); },
    flip: function () { note(440, 0, 0.2, 0.08); note(660, 0.04, 0.2, 0.05); },
  };
  // halk háttérzene (alapból kikapcsolva): lassú, véletlen pentaton dallam
  var musicT = 0;
  function musicTick() {
    clearTimeout(musicT);
    if (!musicOn || !sndOn || document.hidden) { musicT = setTimeout(musicTick, 2000); return; }
    if (AC) { var n = PENTA[Math.floor(Math.random() * 6)]; note(n / 2, 0, 1.6, 0.16, musicBus); if (Math.random() < 0.5) note(n, 0.6, 1.4, 0.08, musicBus); }
    musicT = setTimeout(musicTick, 1800 + Math.random() * 1600);
  }
  musicTick();

  /* ---------- beszéd (magyar hang, ha van a készüléken) ---------- */
  var huVoice = null;
  function pickVoice() { try { var vs = speechSynthesis.getVoices(); huVoice = vs.filter(function (v) { return /^hu(-|_|$)/i.test(v.lang); })[0] || null; } catch (_) { huVoice = null; } }
  try { pickVoice(); speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (_) {}
  KIT.say = function (text, must) {
    if (!sndOn) return; if (!huVoice) pickVoice(); if (!huVoice) return;
    try { var u = new SpeechSynthesisUtterance(text); u.gyjMust = !!must; u.voice = huVoice; u.lang = huVoice.lang; u.pitch = 1.15; u.rate = 0.82; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (_) {}
  };
  KIT.NUM = ["nulla", "egy", "kettő", "három", "négy", "öt", "hat", "hét", "nyolc", "kilenc", "tíz"];

  /* ---------- stílus ---------- */
  var css = [
    ":root{--cream:#fbf6ec;--paper:#fffdf7;--ink:#4a3b2f;--ink2:#7a6655;--sage:#a2be97;--sage-d:#6c8966;--ochre:#e7be65;--terra:#d9956c;--sky:#a9cce3;--sky-d:#6f9cbc;--lav:#c3b4d9;--rose:#e8b0a3;",
    "--font:'Nunito','Arial Rounded MT Bold',system-ui,sans-serif;color-scheme:light}",
    "html,body{margin:0;height:100%;overflow:hidden;background:var(--cream);color:var(--ink);font-family:var(--font)}",
    // finom papírtextúra (SVG zaj), nagyon halványan
    "body{background-image:radial-gradient(rgba(122,102,85,.06) 1px,transparent 1.2px),radial-gradient(rgba(122,102,85,.04) 1px,transparent 1.2px);background-size:22px 22px,13px 13px;background-position:0 0,7px 9px}",
    "[hidden]{display:none!important}",
    ".kit-top{position:fixed;z-index:50;top:calc(env(safe-area-inset-top,0px) + 12px);left:calc(env(safe-area-inset-left,0px) + 12px);right:calc(env(safe-area-inset-right,0px) + 12px);display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}",
    ".kit-top>*{pointer-events:auto}",
    ".kit-btn{appearance:none;border:2px solid var(--ink);background:var(--paper);color:var(--ink);border-radius:999px;font:800 20px var(--font);cursor:pointer;box-shadow:0 2px 0 rgba(91,64,50,.38),0 6px 8px -2px rgba(66,48,30,.34);transition:transform .12s ease,box-shadow .12s ease;touch-action:manipulation;min-width:72px;min-height:72px;display:inline-grid;place-items:center;padding:0 18px}",
    ".kit-btn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(91,64,50,.38),0 3px 4px -1px rgba(66,48,30,.34)}",
    ".kit-btn:focus-visible{outline:4px solid var(--sky-d);outline-offset:3px}",
    ".kit-round{width:72px;height:72px;padding:0;border-radius:50%}",
    ".kit-round svg{width:38px;height:38px}",
    ".kit-gear{background:#efe6d6;opacity:.85}",
    // szülői panel
    ".kit-sheet{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;background:rgba(60,45,30,.4)}",
    ".kit-panel{background:var(--paper);border:2px solid var(--ink);border-radius:32px;box-shadow:0 4px 0 rgba(91,64,50,.38),0 12px 16px -4px rgba(66,48,30,.34);padding:20px 22px 22px;max-width:440px;width:100%;box-sizing:border-box;max-height:calc(100% - 20px);overflow:auto}",
    ".kit-panel h2{margin:0 0 12px;font-size:26px}",
    ".kit-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:2px dashed #e4d8c4;font-weight:700;font-size:18px}",
    ".kit-seg{display:flex;gap:8px}",
    ".kit-seg button{appearance:none;border:2px solid var(--ink);background:#fff;border-radius:18px;padding:8px 12px;min-height:56px;min-width:64px;font:800 16px var(--font);color:var(--ink);cursor:pointer;line-height:1.1}",
    ".kit-seg button small{display:block;font-weight:600;font-size:12px;color:var(--ink2)}",
    ".kit-seg button[aria-pressed=true]{background:var(--sage)}",
    ".kit-close{margin-top:14px;width:100%;background:var(--sage)}",
    ".kit-note{font-size:14px;line-height:1.4;color:var(--ink2);margin:10px 0 0}",
    // mikroanimációk
    "@keyframes kit-squish{0%{transform:scale(1,1)}30%{transform:scale(1.14,.86)}55%{transform:scale(.92,1.08)}80%{transform:scale(1.03,.97)}100%{transform:scale(1,1)}}",
    ".kit-squish{animation:kit-squish .45s ease}",
    "@keyframes kit-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}",
    ".kit-wiggle{animation:kit-wiggle .5s ease 2}",
    "@keyframes kit-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}",
    ".kit-hint{animation:kit-breathe 1.6s ease-in-out infinite}",
    ".kit-drag{touch-action:none;cursor:grab;will-change:transform}",
    ".kit-lift{z-index:40!important;cursor:grabbing;filter:drop-shadow(0 12px 10px rgba(74,59,47,.25))}",
    // ünneplés: lassan felszálló csillagok és szívecskék
    ".kit-float{position:fixed;z-index:60;pointer-events:none;font-size:42px;animation:kit-rise 2.6s ease-out forwards}",
    "@keyframes kit-rise{0%{opacity:0;transform:translateY(0) scale(.6)}15%{opacity:1}100%{opacity:0;transform:translateY(-38vh) scale(1.1)}}",
    "@media (prefers-reduced-motion:reduce){.kit-squish,.kit-wiggle,.kit-hint{animation:none}.kit-float{animation-duration:1.2s}}",
    // alacsony (fekvő) képernyőn a kezdőlap is férjen ki
    "@media (max-height:430px){#start h1{font-size:34px!important}#start .demo{font-size:44px!important}#start .card,#start .c{gap:10px!important;padding:8px!important}#play{width:112px!important;height:112px!important}#play svg{width:58px!important;height:58px!important}}",
    // nagyon alacsony telefonon (pl. iPhone SE fekvőn) kisebb gomb és minta, és görgethető, ha mégsem férne el
    "@media (max-height:400px){#start{overflow-y:auto!important}#start h1{font-size:30px!important}#start .demo{height:100px!important}#start .card,#start .c{gap:8px!important}#play{width:88px!important;height:88px!important}#play svg{width:46px!important;height:46px!important}}",
    "@media (min-width:768px) and (min-height:600px){.kit-btn{min-width:84px;min-height:84px}.kit-round{width:84px;height:84px}.kit-round svg{width:44px;height:44px}}",
    // teljes képernyős kezdőlap: nagy, saját rajzolt kép a játékról (a kezdőlap csempéje), nagy cím és nagy Játék gomb;
    // álló kijelzőn egymás alatt, fekvőn kép balra, a többi jobbra. A kép állókép (nincs figyelemelvonó mozgás).
    "#start.kit-full:not([hidden]){display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:clamp(14px,2.6vh,28px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;background:var(--kit-kep,none) center/cover no-repeat,linear-gradient(170deg,var(--kit-s1,#fbf6ec),var(--kit-s2,#f1e7d6))!important;padding:calc(env(safe-area-inset-top,0px) + 98px) max(18px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 26px) max(18px,env(safe-area-inset-left,0px))}",
    "#start.kit-full>:first-child{margin-top:auto}#start.kit-full>:last-child{margin-bottom:auto}",
    ".kit-hero{flex:none;width:clamp(230px,calc((100dvh - 480px) * 1.6),min(100%,620px));aspect-ratio:16/10;border:2px solid var(--ink);border-radius:34px;overflow:hidden;background:#f3e9d6;box-shadow:0 4px 0 rgba(91,64,50,.38),0 12px 16px -4px rgba(66,48,30,.34),0 24px 36px -18px rgba(60,45,30,.55)}",
    ".kit-hero img{display:block;width:100%;height:100%;object-fit:cover}",
    "#start.kit-full .card,#start.kit-full .c{flex:none;width:min(100%,620px);max-width:none!important;background:rgba(255,251,238,.84)!important;border:0!important;box-shadow:0 12px 34px -10px rgba(50,60,40,.45)!important;border-radius:34px!important;padding:clamp(12px,2.2vh,24px) 16px!important;box-sizing:border-box;gap:clamp(12px,2.2vh,22px)!important}",
    "#start.kit-full h1{font-size:clamp(46px,11.5vw,88px)!important;line-height:1!important;letter-spacing:-.01em}",
    "#start.kit-full p{font-size:clamp(18px,4.6vw,23px)!important;max-width:520px!important;line-height:1.35}",
    "#start.kit-full #play{width:clamp(124px,34vw,168px)!important;height:clamp(124px,34vw,168px)!important;border-width:5px!important;background:radial-gradient(circle at 34% 28%,#bde2a8 0 18%,#8ec079 46%,#6b995b 100%)!important;box-shadow:0 3px 0 rgba(91,64,50,.38),0 9px 12px -3px rgba(66,48,30,.34),inset 0 -9px 0 rgba(40,70,30,.18),inset 0 6px 0 rgba(255,255,255,.35)!important}",
    "#start.kit-full #play svg{width:48%!important;height:48%!important;margin-left:9%}",
    "#start.kit-full #play:active{transform:translateY(5px);box-shadow:0 1px 0 rgba(91,64,50,.38),0 3px 4px -1px rgba(66,48,30,.34)!important}",
    "#start.kit-dark .card,#start.kit-dark .c{background:rgba(38,36,78,.72)!important}#start.kit-dark h1,#start.kit-dark p,#start.kit-dark .cont{color:#fff7e6!important}",
    "@media (orientation:landscape) and (min-aspect-ratio:5/4){#start.kit-full:not([hidden]){flex-direction:row;justify-content:center;gap:calc((100vw - 208px) * .04);padding:calc(env(safe-area-inset-top,0px) + 14px) max(104px,calc(env(safe-area-inset-right,0px) + 96px)) calc(env(safe-area-inset-bottom,0px) + 14px) max(104px,calc(env(safe-area-inset-left,0px) + 96px))}",
    "#start.kit-full>:first-child,#start.kit-full>:last-child{margin:0}",
    ".kit-hero{width:min(calc((100vw - 208px) * .56),calc((100dvh - 44px) * 1.6),680px)}",
    "#start.kit-full .card,#start.kit-full .c{width:min(calc((100vw - 208px) * .4),560px)}",
    "#start.kit-full h1{font-size:clamp(26px,min(10vh,3.7vw),80px)!important}",
    "#start.kit-full #play{width:clamp(92px,24vh,164px)!important;height:clamp(92px,24vh,164px)!important}}",
    "#start.kit-full .demo{max-width:100%}#start.kit-full .demo svg{max-width:100%}",
    // alacsonyabb álló telefonon (pl. 360×640) minden elfér görgetés nélkül
    "@media (orientation:portrait) and (max-height:760px){#start.kit-full:not([hidden]){padding-top:calc(env(safe-area-inset-top,0px) + 92px);gap:12px}.kit-hero{width:clamp(190px,calc((100dvh - 430px) * 1.6),min(100%,620px))}#start.kit-full h1{font-size:clamp(38px,10.5vw,60px)!important}#start.kit-full p{display:none}#start.kit-full .demo{zoom:.78}#start.kit-full #play{width:112px!important;height:112px!important}#start.kit-full .card,#start.kit-full .c{gap:12px!important}}",
    "@media (orientation:landscape) and (max-height:440px){#start.kit-full p{display:none}#start.kit-full .card,#start.kit-full .c{gap:10px!important}}",
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  // saját tárolású betű (fonts/fonts.css): nem kér semmit külső szervertől, és offline is megvan
  if (!document.querySelector('link[href*="fonts.css"]')) {
    var lk = document.createElement("link"); lk.rel = "stylesheet"; lk.href = "../fonts/fonts.css"; document.head.appendChild(lk);
  }

  KIT.squish = function (el) { if (!el) return; el.classList.remove("kit-squish"); void el.offsetWidth; el.classList.add("kit-squish"); };
  KIT.wiggle = function (el) { if (!el) return; el.classList.remove("kit-wiggle"); void el.offsetWidth; el.classList.add("kit-wiggle"); };
  KIT.celebrate = function (x, y, items) {
    var list = items || ["csillag", "sziv_sarga", "margareta", "csillag", "buborek", "sziv_zold"], W = innerWidth;
    x = x == null ? W / 2 : x; y = y == null ? innerHeight * 0.55 : y;
    list.forEach(function (ch, i) {
      var e = KIT.el("div", "kit-float", (window.rajz && rajz(ch)) || ch);
      e.style.left = Math.max(10, Math.min(W - 60, x - 21 + (i - list.length / 2) * 46 + (Math.random() - 0.5) * 30)) + "px";
      e.style.top = (y + (Math.random() - 0.5) * 40) + "px"; e.style.animationDelay = (i * 0.12) + "s";
      document.body.appendChild(e); setTimeout(function () { e.remove(); }, 3400 + i * 120);
    });
  };

  /* ---------- felső sáv: házikó (kilépés) és fogaskerék (szülői beállítások) ---------- */
  var ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a3b2f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>';
  var ICON_GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a3b2f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/></svg>';
  var opts = {};
  KIT.init = function (o) {
    opts = o || {};
    var top = KIT.el("nav", "kit-top"); top.setAttribute("aria-label", "Menü");
    var home = KIT.el("a", "kit-btn kit-round", ICON_HOME); home.href = "../"; home.setAttribute("aria-label", "Vissza a játékokhoz"); home.setAttribute("data-gyj-home", "");
    var gear = KIT.el("button", "kit-btn kit-round kit-gear gyj-tool", ICON_GEAR); gear.type = "button"; gear.setAttribute("aria-label", "Szülői beállítások (3 mp nyomva tartás)");
    gear.addEventListener("click", function () {
      audio();
      if (window.GYJ_parent) window.GYJ_parent(openSettings, "Beállítások", "Csak szülőknek: tartsd nyomva a sárga gombot 3 másodpercig.");
      else openSettings();
    });
    top.appendChild(home); top.appendChild(gear); document.body.appendChild(top);
    fullStart();
    // biztonsági háló: ha egy gombon tiszta koppintás (le+fel, alig mozdulva) történt, de a böngésző
    // nem küldött click-et (pl. húzás után közvetlenül), 350 ms múlva mi adjuk ki – így nem nyel el koppintást
    var pend = null;
    document.addEventListener("pointerdown", function (e) {
      var b = e.target.closest && e.target.closest("button");
      pend = b && !b.closest("#gyjGate") ? { b: b, id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    }, true);
    document.addEventListener("pointerup", function (e) {
      var q = pend; pend = null;
      if (!q || q.id !== e.pointerId || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 24) return;
      if (!(e.target.closest && e.target.closest("button") === q.b)) return;
      var got = false, h = function () { got = true; };
      q.b.addEventListener("click", h, true);
      setTimeout(function () {
        q.b.removeEventListener("click", h, true);
        if (!got && !q.b.disabled && !q.b.hidden && document.contains(q.b)) q.b.click();
      }, 350);
    }, true);
    // első érintéskor a hang elindul (böngésző-szabály)
    addEventListener("pointerdown", function () { audio(); }, { once: true, capture: true });
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest && e.target.closest("button,.kit-btn"); if (b && !b.closest("[data-gyj-home]") && !b.closest("#gyjGate") && !b.closest("[data-kit-nosnd]")) KIT.sfx.tap();
    }, true);
  };

  // Teljes képernyős kezdőlap minden kit-es játékhoz: a játék saját csempeképe (csempek.js) kerül a cím fölé,
  // a háttér a játék színeiből lágy átmenet (sötét játéknál sötét, hogy a játékba lépés ne legyen éles váltás).
  var START_BG = {
    arnyek: ["#f4f8fa", "#dfeacf"], cica: ["#fdf3d6", "#f5dfa6"], hernyo: ["#f1f9e8", "#d5ecbf"], kirako: ["#f8eddb", "#ebd3ad"],
    kutyutabla: ["#f3eef9", "#e2d6ef"], macik: ["#4a4588", "#2f2b5c", 1], minta: ["#f8eff8", "#e9dcef"], parkereso: ["#f1f6ea", "#dbe8cf"],
    piramis: ["#eef6fc", "#f5e9f1"], furdes: ["#e6f2f6", "#cfe4ec"], evszak: ["#e3f1f7", "#d5ead0"], zenekar: ["#f6eedf", "#ead9bb"], korhaz: ["#e9f4ef", "#d3e6dd"], ceruza: ["#f8f2e6", "#ecdfc6"], rendrakas: ["#fef3e2", "#f6dfc0"], szamolo: ["#fcf1dc", "#f0d9b0"], tukorto: ["#e8f2f9", "#c9deed"], kutyus: ["#fdf0dc", "#f3d9b0"],
  };
  function fullStart() {
    var st = document.getElementById("start"); if (!st || st.classList.contains("kit-full")) return;
    var card = st.querySelector(".card,.c"); if (!card || card.parentNode !== st) return;
    var key = (location.pathname.match(/([^\/]+)\/(?:index\.html)?$/) || [])[1] || "", th = START_BG[key] || ["#fbf6ec", "#f1e7d6"];
    st.classList.add("kit-full"); if (th[2]) st.classList.add("kit-dark");
    if (window.FESTO && FESTO.HATTER[key]) st.style.setProperty("--kit-kep", "url(" + FESTO.url(FESTO.HATTER[key][0]) + ")"); st.style.setProperty("--kit-s1", th[0]); st.style.setProperty("--kit-s2", th[1]);
    var hero = KIT.el("div", "kit-hero"); hero.setAttribute("aria-hidden", "true"); st.insertBefore(hero, card);
    var put = function () { var c = window.CSEMPE && window.CSEMPE[key]; if (c) hero.innerHTML = c; else hero.remove(); };
    if (window.CSEMPE) put();
    else { var sc = document.createElement("script"); sc.src = "../csempek.js"; sc.onload = put; sc.onerror = function () { hero.remove(); }; document.head.appendChild(sc); }
  }

  function openSettings() {
    var sh = KIT.el("div", "kit-sheet"); sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", "Szülői beállítások");
    var age = KIT.age();
    sh.innerHTML = '<div class="kit-panel"><h2>Beállítások</h2>' +
      '<div class="kit-row"><span>Korosztály</span><div class="kit-seg" data-k="kor">' +
      '<button type="button" data-v="kicsi">Kicsi<small>2–4 év</small></button><button type="button" data-v="nagy">Nagy<small>5–7 év</small></button></div></div>' +
      '<div class="kit-row"><span>Hangok és beszéd</span><div class="kit-seg" data-k="hang"><button type="button" data-v="on">Be</button><button type="button" data-v="off">Ki</button></div></div>' +
      '<div class="kit-row"><span>Halk háttérzene</span><div class="kit-seg" data-k="zene"><button type="button" data-v="on">Be</button><button type="button" data-v="off">Ki</button></div></div>' +
      (opts.note ? '<p class="kit-note"></p>' : "") +
      '<p class="kit-note">A korosztály minden új játékban érvényes. A nehézség ezen belül magától, láthatatlanul igazodik a gyerekhez: ha könnyen megy, lassan nehezedik, ha elakad, könnyebb lesz. Nincs időzítő, nincs pontszám, nincs reklám, és semmilyen adat nem hagyja el a készüléket.</p>' +
      '<button type="button" class="kit-btn kit-close">Kész</button></div>';
    if (opts.note) sh.querySelector(".kit-note").textContent = opts.note;
    function mark() {
      sh.querySelectorAll(".kit-seg").forEach(function (g) {
        var cur = g.dataset.k === "kor" ? KIT.age() : g.dataset.k === "hang" ? (sndOn ? "on" : "off") : (musicOn ? "on" : "off");
        g.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === cur)); });
      });
    }
    sh.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".kit-seg button");
      if (b) {
        var k = b.parentNode.dataset.k, v = b.dataset.v;
        if (k === "kor") KIT.setAge(v);
        if (k === "hang") { sndOn = v === "on"; store("gyj_hang", v); if (!sndOn) try { speechSynthesis.cancel(); } catch (_) {} }
        if (k === "zene") { musicOn = v === "on"; store("gyj_zene", v); musicTick(); }
        mark(); return;
      }
      if (e.target === sh || (e.target.closest && e.target.closest(".kit-close"))) {
        sh.remove(); if (KIT.age() !== age && opts.onAge) opts.onAge(KIT.age());
      }
    });
    mark(); document.body.appendChild(sh);
  }

  /* ---------- húzás mágneses ráhúzással ----------
     KIT.drag(el, {
       targets: () => [elemek],          // lehetséges célok
       accept: (target) => bool,         // jó-e ez a cél
       onDrop: (target) => {},           // a ráhúzó animáció után
       onMiss: (target|null) => {},      // rossz helyre vagy sehova: az elem visszarugózik
       onTap: () => {},                  // csak megérintette (nem húzta)
       snap: 44                          // ennyi px-en belül „mágnesként” a helyére ugrik
     })
     Egyszerre csak egy ujj húzhat; a további érintéseket (pl. tenyér a képernyő szélén) figyelmen kívül hagyja. */
  var active = null;
  KIT.busy = function () { return !!active; };
  function center(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  KIT.drag = function (el, o) {
    el.classList.add("kit-drag");
    var sx = 0, sy = 0, moved = false, base = "";
    function release(e, cancel) {
      if (!active || active.el !== el || (e && e.pointerId !== active.id)) return;
      active = null; el.classList.remove("kit-lift");
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      var dx = e ? e.clientX - sx : 0, dy = e ? e.clientY - sy : 0;
      if (!moved && !cancel) { el.style.transition = "transform .25s ease"; el.style.transform = base; if (o.onTap) o.onTap(); return; }
      var c = center(el.getBoundingClientRect()), best = null, bd = 1e9, snap = o.snap == null ? 44 : o.snap;
      if (!cancel) (o.targets ? o.targets() : []).forEach(function (t) {
        var r = t.getBoundingClientRect(), tc = center(r), d = Math.hypot(c.x - tc.x, c.y - tc.y);
        // a cél téglalapja a „mágnes” sugárral megnövelve
        var inside = c.x > r.left - snap && c.x < r.right + snap && c.y > r.top - snap && c.y < r.bottom + snap;
        if (inside && d < bd) { bd = d; best = t; }
      });
      if (best && (!o.accept || o.accept(best))) {
        var tc = center(best.getBoundingClientRect());
        el.style.transition = reduced ? "none" : "transform .3s cubic-bezier(.3,1.35,.5,1)";
        el.style.transform = "translate(" + (dx + tc.x - c.x) + "px," + (dy + tc.y - c.y) + "px)";
        var done = false, fin = function () { if (done) return; done = true; el.style.transition = "none"; el.style.transform = base; if (o.onDrop) o.onDrop(best); };
        el.addEventListener("transitionend", fin, { once: true }); setTimeout(fin, reduced ? 0 : 380);
      } else {
        // lágy, rugalmas visszacsúszás a kiinduló helyre
        el.style.transition = reduced ? "none" : "transform .55s cubic-bezier(.25,1.45,.45,1)";
        el.style.transform = base;
        if (o.onMiss) o.onMiss(best); else KIT.sfx.back();
      }
    }
    el.addEventListener("pointerdown", function (e) {
      if (active && !document.contains(active.el)) active = null; // a húzott elem közben eltűnt: nem ragadunk be
    if (active || el.dataset.lock === "1" || (e.button && e.button > 0)) return;
      e.preventDefault(); audio();
      active = { id: e.pointerId, el: el, release: release }; sx = e.clientX; sy = e.clientY; moved = false; base = "";
      // a figyelmeztető animációk (rázás, ugrálás) a transformot írnák felül: húzáskor leállítjuk őket
      el.classList.remove("kit-wiggle", "kit-squish", "kit-hint");
      el.style.transition = "none"; el.classList.add("kit-lift");
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      if (o.onPick) o.onPick(); else KIT.sfx.pick();
    });
    el.addEventListener("pointermove", function (e) {
      if (!active || active.el !== el || e.pointerId !== active.id) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 9) moved = true;
      el.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.1)";
    });
    el.addEventListener("pointerup", function (e) { release(e, false); });
    el.addEventListener("pointercancel", function (e) { release(e, true); });
    el.addEventListener("lostpointercapture", function (e) { if (active && active.el === el && e.pointerId === active.id) release(e, !moved); });
  };
  // biztonsági háló: ha az ujj felengedése nem az elemhez érkezik (pl. elveszett pointer capture, eltávolított elem),
  // akkor is elengedjük, különben minden további húzás beragadna
  function lostUp(e) {
    if (!active || e.pointerId !== active.id) return;
    if (document.contains(active.el)) active.release(e, e.type === "pointercancel");
    else { active.el.classList.remove("kit-lift"); active = null; }
  }
  addEventListener("pointerup", lostUp); addEventListener("pointercancel", lostUp);
  // ha az app háttérbe kerül húzás közben, az elem visszamegy
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && active) { var el = active.el; active = null; el.classList.remove("kit-lift"); el.style.transition = "transform .3s ease"; el.style.transform = ""; }
  });

  /* ---------- tétlenségi segítség: ha a gyerek egy ideig nem csinál semmit, finoman megmutatjuk ---------- */
  var idleT = 0, idleFn = null, idleMs = 9000;
  function poke() { clearTimeout(idleT); if (idleFn) idleT = setTimeout(function () { if (idleFn && !active) idleFn(); poke(); }, idleMs); }
  KIT.onIdle = function (fn, ms) { idleFn = fn; idleMs = ms || 9000; poke(); };
  addEventListener("pointerdown", poke, true);
})();

/* ---------- különleges körök közös elemei ----------
   KIT.kezdo: tesztekhez és kipróbáláshoz a kezdő kör sorszáma (?kor=2)
   KIT.sugo(szöveg): fontos feladatmondat: kimondja, és fent, rövid buborékban ki is írja (a szülő felolvashatja)
   KIT.kerdes({ kep, valaszok: [{ html, nev, jo }], miss, kesz }): egyetlen kérdés nagy, képes gombokkal; rossz válasznál
     csak halványodik a gomb és felragyog a jó, a jó válasz után bezárul és hívja a kesz()-t. */
(function () {
  "use strict";
  var KIT = window.KIT, kor = /[?&]kor=(\d+)/.exec(location.search);
  KIT.kezdo = kor ? +kor[1] : 0;
  var st = document.createElement("style");
  st.textContent = [
    ".kit-sugo{position:fixed;z-index:45;top:calc(env(safe-area-inset-top,0px) + 14px);left:50%;transform:translateX(-50%);max-width:calc(100vw - 196px);width:max-content;box-sizing:border-box;pointer-events:none;background:var(--paper);color:var(--ink);border:2px solid var(--ink);border-radius:22px;padding:8px 16px;font:800 clamp(15px,4.1vw,21px)/1.2 var(--font);text-align:center;box-shadow:0 2px 0 rgba(91,64,50,.38),0 6px 8px -2px rgba(66,48,30,.34);animation:kit-be .3s ease;transition:opacity .4s ease}",
    ".kit-sugo.ki{opacity:0}@keyframes kit-be{from{opacity:0}}",
    ".kit-q{position:fixed;z-index:48;left:50%;top:50%;transform:translate(-50%,-50%);box-sizing:border-box;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);background:rgba(255,251,238,.97);border:2px solid var(--ink);border-radius:36px;padding:16px;box-shadow:0 4px 0 rgba(91,64,50,.38),0 14px 26px -6px rgba(66,48,30,.5);display:flex;flex-direction:column;align-items:center;gap:14px;animation:kit-be .3s ease}",
    ".kit-q .kep{display:flex;align-items:center;justify-content:center;gap:10px;font-size:min(22vw,16vh,110px);line-height:1}",
    ".kit-q .kep svg,.kit-q .kep img{display:block}",
    ".kit-q .val{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}",
    ".kit-q .val button{width:clamp(84px,25vw,128px);height:clamp(84px,25vw,128px);max-height:34vh;border-radius:28px;padding:6px;font-size:clamp(52px,14vw,76px);line-height:1;display:grid;place-items:center;transition:opacity .3s ease}",
    ".kit-q .val button svg{display:block}",
    ".kit-q .val button.nem{opacity:.35}",
    ".kit-q .val button.jo{background:#cfe6bf}",
    "html.land .kit-q .kep{font-size:min(20vh,90px)}@media (max-height:430px){.kit-q{padding:12px;gap:8px}.kit-q .val button{width:96px;height:96px;font-size:58px}}",
  ].join("\n");
  document.head.appendChild(st);
  var bub = null, bubT = 0;
  KIT.sugo = function (t, ms) {
    KIT.say(t, true); if (bub) bub.remove(); clearTimeout(bubT);
    var b = bub = KIT.el("div", "kit-sugo"); b.setAttribute("role", "status"); b.textContent = t; document.body.appendChild(b);
    bubT = setTimeout(function () { b.classList.add("ki"); setTimeout(function () { b.remove(); if (bub === b) bub = null; }, 450); }, ms || 5200);
  };
  var q = null, qT = 0;
  KIT.kerdesZar = function () { clearTimeout(qT); if (q) { q.remove(); q = null; } };
  KIT.vanKerdes = function () { return !!q; };
  KIT.kerdes = function (o) {
    KIT.kerdesZar(); var kesz = false, rossz = 0, box = q = KIT.el("div", "kit-q"); box.setAttribute("role", "group"); box.setAttribute("aria-label", o.nev || "Kérdés");
    if (o.kep) box.appendChild(KIT.el("div", "kep", o.kep));
    var sor = KIT.el("div", "val"), jo = null; box.appendChild(sor);
    var mutat = function () { if (q === box && !kesz && jo) jo.classList.add("kit-hint"); };
    o.valaszok.forEach(function (v) {
      var b = KIT.el("button", "kit-btn", v.html); b.type = "button"; b.setAttribute("aria-label", v.nev || ""); b.setAttribute("data-kit-nosnd", ""); if (v.jo) { b.dataset.jo = "1"; jo = b; }
      b.addEventListener("click", function () {
        if (kesz || q !== box) return;
        if (!v.jo) { rossz++; if (b.classList.contains("nem")) return; b.classList.add("nem"); KIT.sfx.hmm(); KIT.wiggle(b); if (o.miss) o.miss(v); if (KIT.age() !== "nagy" || rossz >= 2) mutat(); return; }
        kesz = true; clearTimeout(qT); b.classList.remove("kit-hint"); b.classList.add("jo"); KIT.squish(b); KIT.sfx.snap(2); if (o.jo) o.jo(v);
        setTimeout(function () { if (q !== box) return; KIT.kerdesZar(); if (o.kesz) o.kesz(rossz); }, o.var || 1100);
      });
      sor.appendChild(b);
    });
    document.body.appendChild(box); qT = setTimeout(mutat, 11000);
  };
})();
