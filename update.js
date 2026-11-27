// Gyerekjáték – kikényszerített frissítés minden oldalon.
// 1) A service worker minden megnyitáskor a netről kéri a legfrissebb fájlokat (lásd sw.js).
// 2) Ha új service worker érkezik, az oldal egyszer újratölt.
// 3) Ha az app a háttérből visszajön, megnézi, változott-e az oldal, és ha igen, újratölt.
(function () {
  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  var base = new URL(".", document.currentScript.src).href;
  var reloading = false, hadController = !!navigator.serviceWorker.controller;
  function reload() { if (reloading) return; reloading = true; location.reload(); }

  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!hadController) { hadController = true; return; } // első telepítés: nincs mit frissíteni
    reload();
  });

  var url = location.href.split("#")[0], tag = null;
  function getTag() {
    return fetch(url, { method: "HEAD", cache: "no-store" })
      .then(function (r) { return r.ok ? (r.headers.get("etag") || r.headers.get("last-modified")) : null; })
      .catch(function () { return null; });
  }
  getTag().then(function (t) { tag = t; });

  navigator.serviceWorker.register(base + "sw.js", { updateViaCache: "none" }).then(function (reg) {
    reg.update().catch(function () {});
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState !== "visible") return;
      reg.update().catch(function () {});
      getTag().then(function (t) { if (t && tag && t !== tag) reload(); else if (t) tag = t; });
    });
  }).catch(function () {});
})();
