// Gyerekjáték – közös „festő”: minden rajz kézzel festett rajzfilm hangulatot kap (puha nyári fény, gouache-szerű
// átmenetek, vékony, színes körvonal, festett tájak a háttérben). A játékok rajzai változatlan SVG-k és vásznak maradnak:
//  - SVG: a sima kitöltésből fény–árnyék átmenet lesz, a vastag sötét körvonal elvékonyodik, és a folt színéhez igazodik;
//  - vászon (FESTO.vaszon = true): a sötét körvonal ugyanígy vékonyabb és melegebb;
//  - háttér: hatter/*.webp (tests/festo/festo-kepek.js festi), játékonként a HATTER táblázat szerint;
//  - ecsettextúra: halvány, áttetsző réteg az egész képernyőn (nem fog meg érintést).
// A szabályok :where()-ben vannak (0 fajsúly), így a játékok saját CSS-e (árnyékképek, kész állapot) mindig erősebb.
(function () {
  "use strict";
  var F = (window.FESTO = {}), D = document, sc = D.currentScript, ROOT = sc ? sc.src.replace(/festo\.js.*$/, "") : "../";
  F.url = function (n) { return ROOT + "hatter/" + n + ".webp"; };
  var KEY = F.key = (location.pathname.match(/([^\/]+)\/(?:index\.html)?$/) || [])[1] || "";

  var HEX = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i;
  /* ---------- színek ---------- */
  var INK = { "#4a3b2f": 1, "#3a2a1d": 1, "#24331f": 1, "#22304a": 1, "#2b2118": 1, "#1d3a2a": 1, "#3b2a1c": 1, "#3a2c22": 1, "#5b4032": 1, "#4a2e14": 1 };
  F.INK = INK;
  function rgb(h) { if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(a) { return "#" + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // „tus”: a sötét körvonalszínek (a listán kívüliek is, pl. mélyzöld, mélykék)
  function tus(s) { if (INK[s] === undefined) INK[s] = HEX.test(s) && lum(rgb(s)) < 0.27 ? 1 : 0; return INK[s]; }
  function lum(c) { return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; }
  F.mix = function (a, b, t) { return hex(mix(rgb(a), rgb(b), t)); };
  var SUN = [255, 244, 205], SHADE = [70, 72, 120], BARK = [84, 56, 42];
  // a körvonal a folt sötétebb, melegbarnába hajló árnyalata
  F.line = function (h) { var c = rgb(h), k = lum(c); return hex(mix(mix(c, [0, 0, 0], 0.42), BARK, k > 0.8 ? 0.62 : 0.45)); };

  /* ---------- stílus ---------- */
  var st = D.createElement("style"), rules = {}, sheet;
  st.textContent = "#festo-ecset{position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:url(" + F.url("ecset") + ") 0 0/384px 384px}" +
    "#festo-hatter{position:fixed;inset:0;z-index:-1;pointer-events:none;background:#dfe9d2 center/cover no-repeat}html body.festo-hatterrel{background:transparent}" +
    "@media print{#festo-ecset{display:none}}";
  (D.head || D.documentElement).appendChild(st); sheet = st.sheet;
  function rule(sel, body) { if (rules[sel]) return; rules[sel] = 1; try { sheet.insertRule(sel + "{" + body + "}", sheet.cssRules.length); } catch (_) {} }
  var defs = null, made = {}, NS = "http://www.w3.org/2000/svg";
  function grad(h) {
    if (made[h] !== undefined) return made[h];
    var c = rgb(h), k = lum(c); if (k < 0.24) return (made[h] = 0); // a szem, orr, sötét rész sima marad
    if (!defs) { var s = D.createElementNS(NS, "svg"); s.setAttribute("width", 0); s.setAttribute("height", 0); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; defs = D.createElementNS(NS, "defs"); s.appendChild(defs); (D.body || D.documentElement).appendChild(s); }
    var id = "fs-" + h.slice(1), g = D.createElementNS(NS, "linearGradient"), soft = k > 0.9 ? 0.55 : 1;
    g.id = id; g.setAttribute("x1", 0.2); g.setAttribute("y1", 0); g.setAttribute("x2", 0.72); g.setAttribute("y2", 1);
    [[0, mix(c, SUN, 0.38)], [0.42, c], [1, mix(c, SHADE, 0.25 * soft)]].forEach(function (q) { var o = D.createElementNS(NS, "stop"); o.setAttribute("offset", q[0]); o.setAttribute("stop-color", hex(q[1])); g.appendChild(o); });
    defs.appendChild(g); rule(':where([fill="' + h + '"])', "fill:url(#" + id + ") " + h);
    return (made[h] = 1);
  }

  /* ---------- SVG-k átfestése ---------- */
  var SHAPES = { path: 1, circle: 1, ellipse: 1, rect: 1, polygon: 1, polyline: 1, line: 1, g: 1 };
  function up(el, a) { for (var e = el; e && e.getAttribute; e = e.parentNode) { var v = e.getAttribute(a); if (v !== null) return v; if (e.nodeName === "svg") break; } return null; }
  function paint(el) {
    var tag = el.nodeName; if (SHAPES[tag] !== 1) return;
    var f = el.getAttribute("fill"), s = el.getAttribute("stroke"), w = el.getAttribute("stroke-width");
    if (f && HEX.test(f)) grad(f);
    if (tag === "g" || (s === null && w === null && f === null)) { if (tag !== "g" || s === null) return; }
    var es = s === null ? up(el, "stroke") : s; if (!es || tus(es.toLowerCase()) !== 1) return;
    var ef = f === null ? up(el, "fill") : f, line = ef === "none" || tag === "line" || tag === "polyline";
    var ew = w === null ? up(el, "stroke-width") : w;
    if (tag !== "g") {
      var n = parseFloat(ew); if (n > 0) { var sv = el.ownerSVGElement, vb = sv && sv.viewBox && sv.viewBox.baseVal, small = vb && vb.width > 0 && vb.width <= 48; n = Math.round(n * (small ? 0.85 : line ? 0.72 : 0.52) * 100) / 100; el.setAttribute("data-fw", n); rule(':where([data-fw="' + n + '"])', "stroke-width:" + n + "px"); }
      var col = !line && ef && HEX.test(ef) && lum(rgb(ef)) > 0.24 ? F.line(ef) : "#5b4032"; el.setAttribute("data-fo", col); rule(':where([data-fo="' + col + '"])', "stroke:" + col);
    }
  }
  function scan(n) { if (n.nodeType !== 1 || (defs && n.contains(defs))) { if (n.nodeType !== 1) return; } if (n.namespaceURI === NS) paint(n); var l = n.getElementsByTagNameNS(NS, "*"); for (var i = 0; i < l.length; i++) paint(l[i]); }
  F.scan = scan;
  if (window.MutationObserver) new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.type === "attributes") paint(m.target); else for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]); }
  }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["fill", "stroke"] });

  /* ---------- vászon: vékonyabb, melegebb körvonal ---------- */
  F.vaszon = false;
  try {
    var P = CanvasRenderingContext2D.prototype, S0 = P.stroke;
    P.stroke = function (p) {
      var s = this.strokeStyle;
      if (!F.vaszon || typeof s !== "string" || tus(s) !== 1) return p ? S0.call(this, p) : S0.call(this);
      var w = this.lineWidth; this.lineWidth = Math.max(w * 0.6, Math.min(w, 1)); this.strokeStyle = "#5b4032";
      if (p) S0.call(this, p); else S0.call(this);
      this.lineWidth = w; this.strokeStyle = s;
    };
  } catch (_) {}

  /* ---------- takarékos rajzolás ---------- */
  // FESTO.dpr(max): a vászon felbontása; FESTO.kor(fn, atmeretez): a játék főciklusa. Legfeljebb 60 kép/mp (120 Hz-es kijelzőn is);
  // ha a készülék tartósan nem bírja, előbb kisebb felbontás, végül egyenletes 30 kép/mp – így a mozgás nem akadozik.
  F.q = 1;
  F.dpr = function (max) { var d = Math.min(window.devicePixelRatio || 1, max || 2); return Math.max(d * F.q, Math.min(1, d)); };
  F.kor = function (fn, atmeretez) {
    var last = 0, prev = 0, sum = 0, n = 0, lassu = 0, fel = false, var0 = performance.now() + 2500;
    function tick(now) {
      requestAnimationFrame(tick);
      var d = now - prev; prev = now;
      if (!fel && d < 250 && now > var0) { sum += d; n++;
        if (n >= 60) { lassu = sum / n > 23 ? lassu + 1 : 0; sum = n = 0;
          if (lassu >= 2) { lassu = 0; var0 = now + 1200; if (atmeretez && F.q > 0.7 && (window.devicePixelRatio || 1) > 1) { F.q = F.q > 0.9 ? 0.8 : 0.65; atmeretez(); } else fel = true; } } }
      if (now - last < (fel ? 28 : 10)) return;
      last = now; fn(now);
    }
    requestAnimationFrame(tick);
  };
  // egyszer megrajzolt, többször kitett kép: f(g) a (0,0) köré rajzol, w × h egységnyi helyre, k képpont/egység élességgel
  var kesz = {}, keszN = 0;
  F.sprite = function (kulcs, w, h, k, f) {
    var s = kesz[kulcs]; if (s) return s;
    if (++keszN > 400) { kesz = {}; keszN = 1; }
    s = D.createElement("canvas"); s.width = Math.max(1, Math.ceil(w * k)); s.height = Math.max(1, Math.ceil(h * k));
    var g = s.getContext("2d"); g.setTransform(k, 0, 0, k, s.width / 2, s.height / 2); f(g); s.w = s.width / k; s.h = s.height / k; return (kesz[kulcs] = s);
  };
  F.rak = function (c, s, x, y) { c.drawImage(s, x - s.w / 2, y - s.h / 2, s.w, s.h); };

  /* ---------- hátterek ---------- */
  // [kezdőlap, játék közben]
  var HATTER = F.HATTER = {
    "": ["ret"], album: ["papir"], arnyek: ["erdo", "erdo"], cica: ["szoba", "szoba"], hernyo: ["ret", "fold"], kirako: ["szoba", "asztal"], kutyutabla: ["szoba", "szoba"],
    macik: ["szoba-ej", "szoba-ej"], minta: ["ret", "ret"], parkereso: ["erdo", "erdo"], piramis: ["szoba", "szoba"], furdes: ["furdo", "furdo"], evszak: ["tavasz", "tavasz"],
    zenekar: ["ret", "ret", 0.32], korhaz: ["szoba", "szoba"], ceruza: ["tavasz", "papir"], rendrakas: ["szoba", "szoba"], szamolo: ["osz", "osz"], tukorto: ["to", "to"], kutyus: ["eg", "papir"],
    "szin-forma": ["ret", "asztal"], "ugri-beka": ["to"], kigyo: ["ret"]
  };
  F.kep = function (n, extra) { return "url(" + F.url(n) + ") center/cover no-repeat" + (extra || ""); };
  // rögzített háttérkép a lap mögött (külön rétegen, mert a telefonok egy része a „background-attachment: fixed”-et nem tudja)
  var tapet = null;
  F.hatter = function (n) {
    if (!tapet) { tapet = D.createElement("div"); tapet.id = "festo-hatter"; tapet.setAttribute("aria-hidden", "true"); D.body.insertBefore(tapet, D.body.firstChild); D.body.classList.add("festo-hatterrel"); }
    tapet.style.backgroundImage = "url(" + F.url(n) + ")"; return tapet;
  };
  // a tájképek horizontja a kép 62%-ánál van: a képet úgy méretezi, hogy az elemet kitöltse, és a horizont hy magasságba essen
  F.HOR = 0.62;
  function illeszt(w, h, hy) { var s = Math.max(w, hy / F.HOR, (h - hy) / (1 - F.HOR)); return { s: s, x: (w - s) / 2, y: hy - s * F.HOR }; }
  F.taj = function (el, n, w, h, hy) { var q = illeszt(w, h, hy); el.style.backgroundImage = "url(" + F.url(n) + ")"; el.style.backgroundRepeat = "no-repeat"; el.style.backgroundSize = q.s + "px"; el.style.backgroundPosition = q.x + "px " + q.y + "px"; };
  // vászonra: F.rajzol(c, név, x, y, w, h[, hy]) – igaz, ha a kép már betöltött; a betöltéskor a kesz() újrarajzolást kérhet
  var kepek = {};
  F.img = function (n, kesz) { var k = kepek[n]; if (!k) { k = kepek[n] = new Image(); k.src = F.url(n); } if (kesz && !(k.complete && k.naturalWidth)) k.addEventListener("load", kesz, { once: true }); return k; };
  F.rajzol = function (c, n, x, y, w, h, hy) {
    var k = F.img(n); if (!k.complete || !k.naturalWidth) return false;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (hy == null) { var s = Math.max(w, h); c.drawImage(k, x + (w - s) / 2, y + (h - s) / 2, s, s); } else { var q = illeszt(w, h, hy); c.drawImage(k, x + q.x, y + q.y, q.s, q.s); }
    c.restore(); return true;
  };
  function ready() {
    // a végig mozgó, teljes képernyős vásznaknál a fölé tett áttetsző réteg minden képkockát drágítana
    if (!/^(feed-seed|brekike|dalos-kert|grimasz-baba|hernyo|katica|kigyo|konyha|kutyus|szin-forma|ugri-beka)$/.test(KEY)) { var o = D.createElement("div"); o.id = "festo-ecset"; o.setAttribute("aria-hidden", "true"); D.body.appendChild(o); }
    var h = HATTER[KEY] || (sc && sc.hasAttribute("data-hub") ? HATTER[""] : null); if (h && (h[1] || h[0]) && KEY !== "ugri-beka" && KEY !== "kigyo") {
      F.hatter(h[1] || h[0]);
      if (h[2]) { var fit = function () { F.taj(tapet, h[1], innerWidth, innerHeight, innerHeight * h[2]); }; fit(); addEventListener("resize", fit); } // adott magasságú horizont
    }
    scan(D.documentElement);
  }
  if (D.body) ready(); else D.addEventListener("DOMContentLoaded", ready);
})();
