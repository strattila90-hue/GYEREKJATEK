// Gyerekjáték – közös réteg minden oldalon:
// 1) Natív app érzet: nincs nagyítás (csípés, dupla koppintás, Ctrl+görgő), nincs szövegkijelölés, hosszú nyomásra felugró menü,
//    képhúzás, "visszapattanó" görgetés. A beviteli mezők (pl. név) továbbra is szerkeszthetők.
// 2) Kilépés: a játékok nagy házikó gombja ([data-gyj-home] vagy a kezdőlapra mutató link) a gyerekeknek is működik,
//    egy koppintással hazavisz. Ha a szülő a kezdőlapon bekapcsolja a gyerekzárat, akkor szülői kapu jön (3 mp nyomva tartás).
// 3) Android app: a Vissza gomb ugyanígy viselkedik (gyerekzár nélkül hazavisz, a kezdőlapon kilép).
// - window.GYJ_gate(): a kapu kézi megnyitása; window.GYJ_home(): hazamenés a beállítás szerint; window.GYJ_locked(): be van-e kapcsolva a zár.
// 4) Narrátor: alapból csak a feltétlenül szükséges beszéd szól (számolás, feladat, amit a gyerek kifejezetten meghallgat);
//    a játékok ezt az utterance.gyjMust = true jelöléssel kérik. A szülő a kezdőlapon bekapcsolhatja a teljes narrációt.
(function () {
  try {
    window.GYJ_voiceAll = function () { try { return localStorage.getItem("gyj_narr") === "all"; } catch (_) { return false; } };
    window.GYJ_setVoiceAll = function (on) { try { localStorage.setItem("gyj_narr", on ? "all" : "need"); } catch (_) {} };
    var ss = window.speechSynthesis;
    if (ss && !ss.__gyj) { var orig = ss.speak.bind(ss); ss.__gyj = 1; ss.speak = function (u) { if ((u && u.gyjMust) || window.GYJ_voiceAll()) return orig(u); }; }
  } catch (_) {}
})();
(function () {
  var base = new URL(".", document.currentScript.src).href;
  var isHub = new URL(".", location.href).href === base;
  // esti rutin: futó rutinnál a játékokban is betöltődik (a kezdőlap mindig betölti)
  try { if (!isHub && !window.GYJ_rutin && localStorage.getItem("gyj_rutin_on")) { var rs = document.createElement("script"); rs.src = base + "rutin.js"; document.head.appendChild(rs); } } catch (_) {}
  var app = !!window.AndroidLock;
  var HOLD = 3000, allow = false, pushed = false, el = null;
  function locked() { try { return localStorage.getItem("gyj_lock") === "1"; } catch (_) { return false; } }
  window.GYJ_locked = locked;
  window.GYJ_setLock = function (on) { try { localStorage.setItem("gyj_lock", on ? "1" : "0"); } catch (_) {} };

  /* ---------- 1) Natív érzet ---------- */
  var vp = document.querySelector('meta[name="viewport"]');
  if (!vp) { vp = document.createElement("meta"); vp.name = "viewport"; document.head.appendChild(vp); }
  vp.content = "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
  var nat = "html{-webkit-text-size-adjust:100%;text-size-adjust:100%;touch-action:" + (isHub ? "pan-y" : "manipulation") + "}" +
    "html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}" +
    "img,svg,canvas{-webkit-user-drag:none;user-drag:none}" +
    "input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}" +
    "a,button,[role=button]{-webkit-touch-callout:none;touch-action:manipulation}" +
    // a nagy házikó gomb (a játékok kilépőgombja)
    "[data-gyj-home]{width:72px!important;height:72px!important;min-width:72px;border-radius:50%!important;background:#f2cf7e!important;border:2px solid #4a3b2f!important;" +
    "box-shadow:0 2px 0 rgba(91,64,50,.38),0 6px 8px -2px rgba(66,48,30,.34),0 0 0 5px rgba(255,250,240,.6)!important;display:grid!important;place-items:center!important;padding:0!important;color:#4a3b2f!important;cursor:pointer;opacity:1!important;transition:transform .12s ease}" +
    "[data-gyj-home]:active{transform:translateY(3px) scale(.96)!important;box-shadow:0 1px 0 rgba(91,64,50,.38),0 3px 4px -1px rgba(66,48,30,.34)!important}" +
    "[data-gyj-home]>svg{width:60%!important;height:60%!important;stroke:#4a3b2f!important}" +
    "[data-gyj-home]>svg path,[data-gyj-home]>svg rect{stroke:#4a3b2f!important}" +
    "@media (min-width:700px) and (min-height:520px){[data-gyj-home]{width:80px!important;height:80px!important}}";
  // eszköz szerinti méret: telefon fekvőn kisebb, tableten nagyobb házikó
  nat += "html.gyj-phone.gyj-landscape [data-gyj-home]{width:64px!important;height:64px!important;min-width:64px}" +
    "html.gyj-tablet [data-gyj-home]{width:84px!important;height:84px!important}";
  // egységes kerek eszközgombok (hang, zene, album, szülő, mód) minden játékban: krémszínű, vastag körvonal, fényes lenyomódás;
  // a méret a házikó gombhoz igazodik (a játék a --gyj-tool változóval kisebbre veheti, ha szűk a hely)
  nat += ".gyj-tool{width:var(--gyj-tool,72px)!important;height:var(--gyj-tool,72px)!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%!important;" +
    "background:radial-gradient(circle at 35% 28%,#ffffff 0 22%,#fffdf7 50%,#f3ead8 100%)!important;border:2px solid #4a3b2f!important;box-shadow:0 2px 0 rgba(91,64,50,.38),0 6px 8px -2px rgba(66,48,30,.34),inset 0 -5px 0 rgba(74,59,47,.08)!important;" +
    "display:grid!important;place-items:center!important;color:#4a3b2f!important;cursor:pointer;transition:transform .12s ease,box-shadow .12s ease}" +
    ".gyj-tool:active{transform:translateY(4px)!important;box-shadow:0 1px 0 rgba(91,64,50,.38),0 3px 4px -1px rgba(66,48,30,.34)!important}" +
    ".gyj-tool>svg:not(.holdring){width:52%!important;height:52%!important}" +
    ".gyj-tool.on,.gyj-tool[aria-pressed=true]{background:radial-gradient(circle at 35% 28%,#fff6d6 0 20%,#f7d98a 55%,#e7bc5c 100%)!important}" +
    "html.gyj-phone.gyj-landscape .gyj-tool{width:min(var(--gyj-tool,72px),60px)!important;height:min(var(--gyj-tool,72px),60px)!important}" +
    "@media (max-width:370px){.gyj-tool{width:min(var(--gyj-tool,72px),62px)!important;height:min(var(--gyj-tool,72px),62px)!important}}" +
    "html.gyj-tablet .gyj-tool{width:calc(var(--gyj-tool,72px) + 8px)!important;height:calc(var(--gyj-tool,72px) + 8px)!important}";
  var st = document.createElement("style"); st.id = "gyjNative"; st.textContent = nat; document.head.appendChild(st);
  // saját tárolású betű (fonts/fonts.css) minden oldalon: nem kér semmit külső szervertől, offline is megvan
  // matricaalbum és szülői összefoglaló (játékidő, körök, matricák) – közös adatréteg minden oldalon
  if (!window.GYJ_STICKERS && !document.querySelector('script[src*="matrica.js"]')) { var ms = document.createElement("script"); ms.src = base + "matrica.js"; document.head.appendChild(ms); }
  if (!document.querySelector('link[href*="fonts.css"]')) { var fl = document.createElement("link"); fl.rel = "stylesheet"; fl.href = base + "fonts/fonts.css"; document.head.appendChild(fl); }


  /* ---------- Eszköz és tájolás felismerése ----------
     A <html> elem osztályt kap: gyj-phone / gyj-tablet és gyj-portrait / gyj-landscape, valamint window.GYJ_device.
     Elforgatáskor (és ha a böngésző címsora megjelenik/eltűnik) a játékok "resize" eseményt kapnak, akkor is,
     ha a böngésző maga nem küldené el (egyes Android WebView-k és iOS Safari elforgatás után késve frissítenek). */
  function device() {
    var w = window.innerWidth, h = window.innerHeight, sw = Math.min(screen.width || w, screen.height || h);
    var short = Math.min(w, h), tablet = short >= 600 && sw >= 600, portrait = h >= w;
    var d = { tablet: tablet, phone: !tablet, portrait: portrait, landscape: !portrait, w: w, h: h, touch: ("ontouchstart" in window) || navigator.maxTouchPoints > 0 };
    var cl = document.documentElement.classList;
    cl.toggle("gyj-tablet", tablet); cl.toggle("gyj-phone", !tablet); cl.toggle("gyj-portrait", portrait); cl.toggle("gyj-landscape", !portrait); cl.toggle("gyj-touch", d.touch);
    var changed = !window.GYJ_device || window.GYJ_device.portrait !== portrait || window.GYJ_device.tablet !== tablet;
    window.GYJ_device = d;
    return changed;
  }
  device();
  var rt = 0, lastWH = window.innerWidth + "x" + window.innerHeight;
  function settle() {
    // elforgatás után néhányszor megnézzük a méretet, és ha változott, szólunk a játéknak
    clearTimeout(rt); var n = 0;
    (function chk() {
      var wh = window.innerWidth + "x" + window.innerHeight;
      if (wh !== lastWH) { lastWH = wh; device(); try { window.dispatchEvent(new Event("resize")); } catch (_) {} }
      if (++n < 8) rt = setTimeout(chk, 120);
    })();
  }
  window.addEventListener("resize", function () { lastWH = window.innerWidth + "x" + window.innerHeight; device(); });
  window.addEventListener("orientationchange", settle);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", settle);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", settle);
  var editable = function (t) { return t && t.closest && t.closest("input,textarea,select,[contenteditable]"); };
  // iOS Safari csípéses nagyítás
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  // két ujjas nagyítás (Android Chrome régebbi verziók, ahol a user-scalable=no nem elég)
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // dupla koppintásos nagyítás: a viewport (user-scalable=no) és a touch-action:manipulation tiltja; a gyors koppintásokat nem nyeljük el
  document.addEventListener("dblclick", function (e) { if (!editable(e.target)) e.preventDefault(); }, { passive: false });
  // Ctrl/Cmd + görgő vagy + / - billentyű
  addEventListener("wheel", function (e) { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
  addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && /^(\+|-|=|0)$/.test(e.key)) e.preventDefault(); });
  // hosszú nyomás menü, kijelölés, képhúzás
  document.addEventListener("contextmenu", function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener("selectstart", function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (!editable(e.target)) e.preventDefault(); });

  /* ---------- hangok: koppanás minden gombra, kis dallam a kilépéshez ---------- */
  // A saját hangot adó játékok beállítják: window.GYJ_ownTap = true; a némítást a játék jelzi: window.GYJ_mute = function () { return true/false; }
  var ac = null;
  function muted() { try { return !!(window.GYJ_mute && window.GYJ_mute()); } catch (_) { return false; } }
  function tapSnd() {
    if (window.GYJ_ownTap || muted()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      var t = ac.currentTime + 0.005;
      [[587, 0.07], [2348, 0.012]].forEach(function (p) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[1], t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (_) {}
  }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest("button,a[href],summary,label"); if (!b || b.closest("[data-gyj-home]") || b.closest("#gyjGate") || b.closest("[data-gyj-nosnd]")) return;
    tapSnd();
  }, true);
  function bye() {
    if (muted()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime + 0.01;
      [784, 659, 523].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.11); g.gain.exponentialRampToValueAtTime(0.09, t + i * 0.11 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.11 + 0.35);
        o.connect(g); g.connect(ac.destination); o.start(t + i * 0.11); o.stop(t + i * 0.11 + 0.4);
      });
    } catch (_) {}
  }

  /* ---------- 2) Szülői kapu ---------- */
  // A sárga gomb háromszoros méretű (336 px), a töltődő gyűrű kívül, vastagon fut körbe, így a hüvelykujj mellett is látszik.
  var css = "#gyjGate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:10px;" +
    "background:rgba(60,45,30,.45);font-family:'Nunito','Arial Rounded MT Bold',system-ui,sans-serif;-webkit-user-select:none;user-select:none;touch-action:none}" +
    "#gyjGate .box{background:#fbf6ec;color:#4a3b2f;border:2px solid #4a3b2f;border-radius:32px;box-shadow:0 4px 0 rgba(91,64,50,.38),0 12px 16px -4px rgba(66,48,30,.34);padding:16px 14px 18px;max-width:460px;width:100%;max-height:calc(100% - 8px);overflow:hidden;text-align:center;display:flex;flex-direction:column;align-items:center}" +
    "#gyjGate h2{margin:0 0 4px;font-size:24px;line-height:1.1}#gyjGate p{margin:0 0 6px;font:600 15px/1.35 system-ui,sans-serif;color:#6b5a4a}" +
    "#gyjGate .hold{--hs:min(336px,calc(100vw - 108px),calc(100vh - 270px));position:relative;flex:none;width:var(--hs);height:var(--hs);min-width:150px;min-height:150px;margin:28px auto 30px;border-radius:50%;border:2px solid #4a3b2f;background:radial-gradient(circle at 38% 32%,#fbe3a4,#f2cf7e 55%,#e3b85f);box-shadow:inset 0 -8px 0 rgba(74,59,47,.12);display:grid;place-items:center;cursor:pointer;touch-action:none}" +
    "#gyjGate .hold svg.r{position:absolute;inset:-26px;width:calc(100% + 52px);height:calc(100% + 52px);transform:rotate(-90deg);pointer-events:none;overflow:visible}" +
    "#gyjGate .hold svg.r circle{fill:none;stroke-width:8;stroke-linecap:round}" +
    "#gyjGate .hold svg.r .bg{stroke:rgba(74,59,47,.16)}" +
    "#gyjGate .hold svg.r .fg{stroke:#609454;stroke-dasharray:327;stroke-dashoffset:327}" +
    "#gyjGate .hold.on svg.r .fg{transition:stroke-dashoffset " + HOLD / 1000 + "s linear;stroke-dashoffset:0}" +
    "#gyjGate .hold svg.i{width:34%;height:34%}" +
    "#gyjGate .no{appearance:none;border:2px solid #4a3b2f;background:#fff;color:#4a3b2f;border-radius:999px;padding:10px 22px 8px;min-height:52px;font:800 17px 'Nunito',system-ui,sans-serif;cursor:pointer}" +
    // fekvő telefon: a gomb balra, a szöveg és a Maradok jobbra
    "@media (orientation:landscape) and (max-height:620px){#gyjGate .box{max-width:min(760px,100%);display:grid;grid-template-columns:auto 1fr;grid-template-rows:1fr auto auto 1fr;column-gap:18px;text-align:left;align-items:center;padding:12px 22px 12px 14px}" +
    "#gyjGate .hold{--hs:min(336px,calc(100vh - 124px),calc(100vw - 420px));grid-column:1;grid-row:1/5;margin:26px}#gyjGate h2{grid-column:2;grid-row:2}#gyjGate p{grid-column:2;grid-row:3}#gyjGate .no{grid-column:2;grid-row:4;justify-self:start;align-self:start}}";
  function addCss() { if (document.getElementById("gyjCss")) return; var s = document.createElement("style"); s.id = "gyjCss"; s.textContent = css; document.head.appendChild(s); }

  function close() { if (el) { el.remove(); el = null; } }
  // Kapu: 3 mp nyomva tartás után lefut a "done"; bármi más bezárja (10 mp után magától is)
  function gate(done, title, text) {
    addCss(); close();
    el = document.createElement("div"); el.id = "gyjGate"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
    el.innerHTML = '<div class="box"><h2></h2><p></p>' +
      '<div class="hold" role="button" aria-label="Tartsd nyomva 3 másodpercig"><svg class="r" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52"/></svg>' +
      '<svg class="i" viewBox="0 0 48 48" fill="none" stroke="#4a3b2f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="21" width="26" height="20" rx="5"/><path d="M16 21v-5a8 8 0 0 1 16 0v5"/></svg></div>' +
      '<button class="no" type="button">Maradok</button></div>';
    el.querySelector("h2").textContent = title; el.querySelector("p").textContent = text;
    var h = el.querySelector(".hold"), t = 0, auto = setTimeout(close, 10000);
    // csak egyetlen, folyamatos nyomás számít: második ujj vagy újabb koppintás újraindítja (nem marad „árva” időzítő)
    var pid = null;
    var stop = function () { clearTimeout(t); t = 0; pid = null; h.classList.remove("on"); };
    h.addEventListener("pointerdown", function (e) {
      e.preventDefault(); clearTimeout(auto);
      if (pid !== null) { stop(); return; } // két ujj egyszerre: nem ér
      stop(); pid = e.pointerId; void h.offsetWidth; h.classList.add("on");
      try { h.setPointerCapture(e.pointerId); } catch (_) {}
      t = setTimeout(function () { if (pid === null) return; stop(); close(); done(); }, HOLD);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { h.addEventListener(n, function (e) { if (pid === null || e.pointerId === pid) stop(); }); });
    el.querySelector(".no").addEventListener("click", close);
    el.addEventListener("pointerdown", function (e) { if (e.target === el) close(); });
    document.body.appendChild(el);
  }
  function toHub() { allow = true; bye(); setTimeout(function () { location.href = base; }, 120); }
  function exitApp() { try { window.AndroidLock.exit(); } catch (_) {} }
  // Bármilyen szülői beállításhoz: window.GYJ_parent(fn, cím, szöveg) – 3 mp nyomva tartás után fut le fn
  window.GYJ_parent = function (done, title, text) {
    gate(done, title || "Szülőknek", text || "Csak szülőknek: tartsd nyomva a sárga gombot 3 másodpercig.");
  };
  // Közös korosztály-beállítás: "kicsi" (2–4 év) vagy "nagy" (5–7 év); az új játékok ehhez igazítják a nehézséget
  window.GYJ_age = function () { try { return localStorage.getItem("gyj_kor") === "nagy" ? "nagy" : "kicsi"; } catch (_) { return "kicsi"; } };
  window.GYJ_setAge = function (a) { try { localStorage.setItem("gyj_kor", a === "nagy" ? "nagy" : "kicsi"); } catch (_) {} };
  window.GYJ_gate = function () {
    if (isHub && app) gate(exitApp, "Kilépés az alkalmazásból", "Csak szülőknek: tartsd nyomva a sárga gombot 3 másodpercig.");
    else if (!isHub) gate(toHub, "Vissza a játékokhoz", "Gyerekzár: tartsd nyomva a sárga gombot 3 másodpercig.");
  };
  window.GYJ_home = function () {
    if (isHub) return;
    if (locked()) window.GYJ_gate(); else toHub();
  };

  // A játékok házikó gombjai és a kezdőlapra mutató linkek
  document.addEventListener("click", function (e) {
    if (isHub || allow) return;
    var t = e.target; if (!t || !t.closest) return;
    var h = t.closest("[data-gyj-home]");
    if (h) { e.preventDefault(); e.stopPropagation(); window.GYJ_home(); return; }
    var a = t.closest("a[href]"); if (!a || a.closest("[data-gyj-free]")) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href).href.split("#")[0].split("?")[0]; } catch (_) { return; }
    if (u === base || u === base + "index.html") { e.preventDefault(); e.stopPropagation(); window.GYJ_home(); }
  }, true);

  // Android Vissza gomb (az app a weboldalnak szól, nem lép ki magától)
  window.GYJ_back = function () {
    if (el) { close(); return; }
    if (isHub) { if (locked()) window.GYJ_gate(); else exitApp(); return; }
    window.GYJ_home();
  };

  // Böngészőben a Vissza gomb/gesztus: gyerekzárnál visszafogjuk, és a kaput nyitjuk
  if (!isHub && !app) {
    var arm = function () { if (pushed || !locked()) return; pushed = true; try { history.pushState({ gyj: 1 }, ""); } catch (_) {} };
    addEventListener("pointerdown", arm, { capture: true });
    addEventListener("popstate", function () { if (allow || !locked()) return; pushed = false; arm(); window.GYJ_gate(); });
  }
})();
