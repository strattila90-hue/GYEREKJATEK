// Gyerekjáték – automatikus frissítés minden oldalon.
// 1) A service worker mindig a netről kéri a legfrissebb fájlokat (lásd sw.js), offline a mentett példányt adja.
// 2) Megnyitáskor, háttérből visszatéréskor és 5 percenként megnézi, van-e új verzió.
// 3) Új verziónál: a kezdőlap azonnal újratölt; játék közben megjelenik egy "Frissítés" gomb,
//    és ha 20 másodpercig senki nem érinti a képernyőt (vagy az app háttérből visszajön), magától frissít.
// 4) window.GYJ_forceUpdate(): kézi frissítés (törli a gyorsítótárat és újratölt) a szülői gombokhoz.
(function () {
  var VERSION = "2026.12.28.2";
  window.GYJ_VERSION = VERSION;
  var base = new URL(".", document.currentScript.src).href;

  window.GYJ_forceUpdate = function () {
    var go = function () { var u = new URL(location.href); u.searchParams.set("v", Date.now()); location.replace(u.href); };
    if (navigator.onLine === false) { location.reload(); return; }
    var jobs = [];
    try { if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("gyerekjatek-") === 0; }).map(function (k) { return caches.delete(k); })); })); } catch (e) {}
    try { if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () {}); })); })); } catch (e) {}
    Promise.all(jobs).catch(function () {}).then(go, go);
    setTimeout(go, 2500);
  };

  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  var reloading = false, pending = false, hadController = !!navigator.serviceWorker.controller, lastTouch = Date.now(), reg = null;
  ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { lastTouch = Date.now(); }, true); });
  function reload() { if (reloading) return; reloading = true; location.reload(); }
  function isHome() { return new URL(".", location.href).href === base; }

  function showButton() {
    if (document.getElementById("updBtn")) return;
    var b = document.createElement("button");
    b.id = "updBtn"; b.type = "button"; b.setAttribute("aria-label", "Frissítés: új verzió érkezett");
    b.style.cssText = "position:fixed;z-index:60;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);" +
      "display:flex;align-items:center;gap:8px;padding:8px 18px 8px 10px;border:2px solid #24331f;border-radius:999px;background:#e6c13f;color:#24331f;" +
      "font:800 18px 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;box-shadow:0 2px 0 rgba(91,64,50,.38),0 6px 8px -2px rgba(66,48,30,.34);cursor:pointer";
    b.innerHTML = '<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="#24331f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M38 22a14 14 0 1 1-4-9.5"/><path d="M35 5v9h-9"/></svg><span>Frissítés</span>';
    b.addEventListener("click", reload);
    document.body.appendChild(b);
  }
  function ready() {
    if (pending) return; pending = true;
    if (isHome()) { reload(); return; }
    showButton();
  }
  setInterval(function () { if (pending && document.visibilityState === "visible" && Date.now() - lastTouch > 20000) reload(); }, 3000);

  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!hadController) { hadController = true; return; } // első telepítés: nincs mit frissíteni
    ready();
  });

  var url = location.href.split("#")[0], tag = null;
  function getTag() {
    return fetch(url, { method: "HEAD", cache: "no-store" })
      .then(function (r) { return r.ok ? (r.headers.get("etag") || r.headers.get("last-modified")) : null; })
      .catch(function () { return null; });
  }
  function check() {
    if (reg) reg.update().catch(function () {});
    getTag().then(function (t) { if (t && tag && t !== tag) ready(); else if (t) tag = t; });
  }
  getTag().then(function (t) { tag = t; });

  navigator.serviceWorker.register(base + "sw.js", { updateViaCache: "none" }).then(function (r) {
    reg = r; r.update().catch(function () {});
    setInterval(function () { if (document.visibilityState === "visible") check(); }, 5 * 60 * 1000);
  }).catch(function () {});
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible") return;
    if (pending) { reload(); return; }
    check();
  });
})();
