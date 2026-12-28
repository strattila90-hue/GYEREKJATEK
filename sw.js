// Gyerekjáték – offline gyorsítótár az egész platformhoz
const CACHE = "gyerekjatek-v93";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png",
  "./katica/", "./katica/index.html", "./ugri-beka/", "./ugri-beka/index.html", "./grimasz-baba/", "./grimasz-baba/index.html", "./szin-forma/", "./szin-forma/index.html",
  "./brekike/", "./brekike/index.html",
  "./jo-ejt/", "./jo-ejt/index.html", "./kigyo/", "./kigyo/index.html", "./dalos-kert/", "./dalos-kert/index.html", "./konyha/", "./konyha/index.html", "./furdes/", "./furdes/index.html", "./evszak/", "./evszak/index.html", "./zenekar/", "./zenekar/index.html", "./korhaz/", "./korhaz/index.html", "./ceruza/", "./ceruza/index.html", "./kutyus/", "./kutyus/index.html", "./allat.js",
  "./arnyek/", "./arnyek/index.html", "./szamolo/", "./szamolo/index.html", "./minta/", "./minta/index.html", "./parkereso/", "./parkereso/index.html", "./tukorto/", "./tukorto/index.html", "./hernyo/", "./hernyo/index.html", "./cica/", "./cica/index.html", "./macik/", "./macik/index.html", "./rendrakas/", "./rendrakas/index.html", "./piramis/", "./piramis/index.html", "./kirako/", "./kirako/index.html", "./kutyutabla/", "./kutyutabla/index.html", "./feed-seed/", "./feed-seed/index.html", "./kit.js",
  "./jo-ejt/img/barany.jpg", "./jo-ejt/img/malac.jpg", "./jo-ejt/img/borju.jpg", "./jo-ejt/img/tyuk.jpg", "./jo-ejt/img/liba.jpg", "./jo-ejt/img/puli.jpg", "./jo-ejt/img/cica.jpg", "./jo-ejt/img/suni.jpg", "./jo-ejt/img/roka.jpg", "./jo-ejt/img/nyuszi.jpg", "./jo-ejt/img/ozike.jpg", "./jo-ejt/img/golya.jpg", "./jo-ejt/img/bagoly.jpg", "./jo-ejt/img/haz.jpg", "./jo-ejt/img/alvo-barany.jpg", "./jo-ejt/img/alvo-borju.jpg", "./jo-ejt/img/alvo-roka-suni.jpg", "./jo-ejt/img/csempe.jpg",
  "./vendor/qrcode.js", "./update.js", "./rajz.js", "./csempek.js", "./hatter/cs-arnyek.webp", "./hatter/cs-brekike.webp", "./hatter/cs-ceruza.webp", "./hatter/cs-cica.webp", "./hatter/cs-dalos-kert.webp", "./hatter/cs-evszak.webp", "./hatter/cs-feed-seed.webp", "./hatter/cs-furdes.webp", "./hatter/cs-grimasz-baba.webp", "./hatter/cs-hernyo.webp", "./hatter/cs-jo-ejt.webp", "./hatter/cs-katica.webp", "./hatter/cs-kigyo.webp", "./hatter/cs-kirako.webp", "./hatter/cs-konyha.webp", "./hatter/cs-korhaz.webp", "./hatter/cs-kutyus.webp", "./hatter/cs-kutyutabla.webp", "./hatter/cs-macik.webp", "./hatter/cs-minta.webp", "./hatter/cs-parkereso.webp", "./hatter/cs-piramis.webp", "./hatter/cs-rendrakas.webp", "./hatter/cs-szamolo.webp", "./hatter/cs-szin-forma.webp", "./hatter/cs-tukorto.webp", "./hatter/cs-ugri-beka.webp", "./hatter/cs-zenekar.webp", "./fonts/fonts.css", "./fonts/nunito-latin.woff2", "./fonts/nunito-latin-ext.woff2", "./gyerekzar.js", "./rutin.js", "./matrica.js", "./album/", "./album/index.html", "./qr-letoltes.png", "./qr-plakat.png", "./qr-web.svg", "./qr-apk.svg",
  "./nyelv.js", "./festo.js", "./hatter/ecset.webp", "./hatter/ret.webp", "./hatter/eg.webp", "./hatter/erdo.webp", "./hatter/to.webp", "./hatter/ej.webp", "./hatter/szoba.webp", "./hatter/szoba-ej.webp", "./hatter/furdo.webp", "./hatter/osz.webp", "./hatter/tel.webp", "./hatter/tavasz.webp", "./hatter/fold.webp", "./hatter/fal.webp", "./hatter/fal-ej.webp", "./hatter/fa-tavasz.webp", "./hatter/fa-nyar.webp", "./hatter/fa-osz.webp", "./hatter/fa-tel.webp", "./hatter/papir.webp", "./hatter/asztal.webp", "./hatter/viz.webp", "./manifest-en.webmanifest", "./nyelv/en.js", "./nyelv/en-hub.js", "./nyelv/en-ceruza.js", "./nyelv/en-album.js", "./nyelv/en-arnyek.js", "./nyelv/en-brekike.js", "./nyelv/en-cica.js", "./nyelv/en-dalos-kert.js", "./nyelv/en-feed-seed.js", "./nyelv/en-grimasz-baba.js", "./nyelv/en-hernyo.js", "./nyelv/en-jo-ejt.js", "./nyelv/en-katica.js", "./nyelv/en-kigyo.js", "./nyelv/en-kirako.js", "./nyelv/en-konyha.js", "./nyelv/en-kutyutabla.js", "./nyelv/en-macik.js", "./nyelv/en-minta.js", "./nyelv/en-parkereso.js", "./nyelv/en-piramis.js", "./nyelv/en-rendrakas.js", "./nyelv/en-szamolo.js", "./nyelv/en-szin-forma.js", "./nyelv/en-tukorto.js", "./nyelv/en-ugri-beka.js", "./nyelv/en-furdes.js", "./nyelv/en-evszak.js", "./nyelv/en-zenekar.js", "./nyelv/en-korhaz.js", "./nyelv/en-kutyus.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("gyerekjatek-")).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Hálózat először, böngésző-gyorsítótár nélkül (mindig a legfrissebb verzió); offline esetén a mentett példány
function fresh(req) {
  if (new URL(req.url).origin !== self.location.origin) return fetch(req);
  return fetch(req.url, { cache: "no-store", credentials: "same-origin" }).then((r) => {
    // átirányított válasz navigációhoz nem használható közvetlenül
    if (!r.redirected) return r;
    return r.blob().then((b) => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers }));
  });
}
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fresh(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
