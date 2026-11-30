// Gyerekjáték – gyerekzár: a játékokból (és az Android appból) csak a szülő tud kilépni.
// - A játékok "vissza a játékokhoz" gombjai és a böngésző/telefon Vissza gombja egy szülői kaput nyitnak:
//   a nagy gombot 3 másodpercig nyomva kell tartani. Egy koppintásra nem lép ki.
// - Android appban a kezdőlapon a Vissza gomb sem lép ki magától az appból; a kapuval lehet kilépni.
// - window.GYJ_gate(): a kapu kézi megnyitása (pl. a játékok saját kilépőgombjáról).
(function () {
  var base = new URL(".", document.currentScript.src).href;
  var isHub = new URL(".", location.href).href === base;
  var app = !!window.AndroidLock;
  var HOLD = 3000, allow = false, pushed = false, el = null;

  var css = "#gyjGate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;" +
    "background:rgba(10,14,40,.62);font-family:'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;-webkit-user-select:none;user-select:none;touch-action:none}" +
    "#gyjGate .box{background:#fffaf0;color:#1b1f45;border:5px solid #1b1f45;border-radius:32px;box-shadow:0 8px 0 #1b1f45;padding:18px 22px 20px;max-width:360px;width:100%;text-align:center}" +
    "#gyjGate h2{margin:0 0 4px;font-size:24px;line-height:1.1}#gyjGate p{margin:0 0 14px;font:600 15px/1.35 system-ui,sans-serif;color:#4a4f6a}" +
    "#gyjGate .hold{position:relative;width:112px;height:112px;margin:0 auto 12px;border-radius:50%;border:5px solid #1b1f45;background:#ffcf26;display:grid;place-items:center;cursor:pointer;touch-action:none}" +
    "#gyjGate .hold svg.r{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px);transform:rotate(-90deg);pointer-events:none}" +
    "#gyjGate .hold svg.r circle{fill:none;stroke:#3fbf5a;stroke-width:7;stroke-linecap:round;stroke-dasharray:314;stroke-dashoffset:314}" +
    "#gyjGate .hold.on svg.r circle{transition:stroke-dashoffset " + HOLD / 1000 + "s linear;stroke-dashoffset:0}" +
    "#gyjGate .hold svg.i{width:48px;height:48px}" +
    "#gyjGate .no{appearance:none;border:3px solid #1b1f45;background:#fff;color:#1b1f45;border-radius:999px;padding:6px 18px 4px;font:800 17px 'Baloo 2',system-ui,sans-serif;cursor:pointer}";
  function addCss() { if (document.getElementById("gyjCss")) return; var s = document.createElement("style"); s.id = "gyjCss"; s.textContent = css; document.head.appendChild(s); }

  function close() { if (el) { el.remove(); el = null; } }
  // Kapu: 3 mp nyomva tartás után lefut a "done"; bármi más bezárja (10 mp után magától is)
  function gate(done, title, text) {
    addCss(); close();
    el = document.createElement("div"); el.id = "gyjGate"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
    el.innerHTML = '<div class="box"><h2></h2><p></p>' +
      '<div class="hold" role="button" aria-label="Tartsd nyomva 3 másodpercig"><svg class="r" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/></svg>' +
      '<svg class="i" viewBox="0 0 48 48" fill="none" stroke="#1b1f45" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="21" width="26" height="20" rx="5"/><path d="M16 21v-5a8 8 0 0 1 16 0v5"/></svg></div>' +
      '<button class="no" type="button">Maradok</button></div>';
    el.querySelector("h2").textContent = title; el.querySelector("p").textContent = text;
    var h = el.querySelector(".hold"), t = 0, auto = setTimeout(close, 10000);
    var stop = function () { clearTimeout(t); h.classList.remove("on"); };
    h.addEventListener("pointerdown", function (e) { e.preventDefault(); clearTimeout(auto); h.classList.add("on"); try { h.setPointerCapture(e.pointerId); } catch (_) {} t = setTimeout(function () { close(); done(); }, HOLD); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { h.addEventListener(n, stop); });
    h.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    el.querySelector(".no").addEventListener("click", close);
    el.addEventListener("pointerdown", function (e) { if (e.target === el) close(); });
    document.body.appendChild(el);
  }
  function toHub() { allow = true; location.href = base; }
  function exitApp() { try { window.AndroidLock.exit(); } catch (_) {} }
  window.GYJ_gate = function () {
    if (isHub && app) gate(exitApp, "Kilépés az alkalmazásból", "Csak szülőknek: tartsd nyomva a sárga gombot 3 másodpercig.");
    else if (!isHub) gate(toHub, "Vissza a játékokhoz", "Csak szülőknek: tartsd nyomva a sárga gombot 3 másodpercig.");
  };

  // A játékok "vissza" hivatkozásai a kezdőlapra: csak a kapun át
  document.addEventListener("click", function (e) {
    if (isHub || allow) return;
    var a = e.target && e.target.closest && e.target.closest("a[href]"); if (!a || a.closest("[data-gyj-free]")) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href).href.split("#")[0]; } catch (_) { return; }
    if (u === base || u === base + "index.html") { e.preventDefault(); e.stopPropagation(); window.GYJ_gate(); }
  }, true);

  // Android Vissza gomb (az app a weboldalnak szól, nem lép ki magától)
  window.GYJ_back = function () { if (el) { close(); return; } window.GYJ_gate(); };

  // Böngészőben a Vissza gomb/gesztus: az első érintés után beteszünk egy előzmény-bejegyzést, és visszafogjuk
  if (!isHub && !app) {
    var arm = function () { if (pushed) return; pushed = true; try { history.pushState({ gyj: 1 }, ""); } catch (_) {} };
    addEventListener("pointerdown", arm, { capture: true, once: true });
    addEventListener("popstate", function () { if (allow) return; pushed = false; arm(); window.GYJ_gate(); });
  }
})();
