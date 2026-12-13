// Gyerekjáték – nyelvválasztás (magyar / angol), minden oldal <head>-jének elején töltődik be.
// - A választás a gyj_lang kulcson él ("hu" vagy "en"); ha még nincs, a böngésző nyelve dönt (magyar böngészőn magyar, máshol angol).
// - Angolul a nyelv/en.js (közös szövegek) és a nyelv/en-<mappa>.js (az adott játék szövegei) töltődik be.
// - A fordítás a játékok kódjához nem nyúl: a szövegcsomópontokat, a címkéket (aria-label, title, alt, placeholder),
//   a vásznon rajzolt szöveget (fillText) és a narrátor beszédét fordítja le, a szótárban pontos egyezéssel vagy mintával.
// - Angolul a narrátor angol hangot kap; amihez nincs fordítás, azt nem mondja ki magyarul.
// - window.GYJ_lang(): "hu" | "en"; GYJ_setLang(l): elmenti és újratölt; GYJ_langPicker(): nagy, kétgombos nyelvválasztó.
(function () {
  "use strict";
  var KEY = "gyj_lang";
  function stored() { try { var v = localStorage.getItem(KEY); return v === "hu" || v === "en" ? v : null; } catch (_) { return null; } }
  function detect() { var n = ((navigator.languages && navigator.languages[0]) || navigator.language || "hu") + ""; return /^hu\b/i.test(n) ? "hu" : "en"; }
  var LANG = stored() || detect();
  var me = document.currentScript, base = me ? new URL(".", me.src).href : new URL("./", location.href).href;
  var folder = (function () { var rel = location.href.slice(0, base.length) === base ? location.href.slice(base.length) : ""; var m = rel.match(/^([^/?#]+)\//); return m ? m[1] : "hub"; })();
  window.GYJ_lang = function () { return LANG; };
  window.GYJ_langStored = function () { return !!stored(); };
  window.GYJ_setLang = function (l, noReload) { try { localStorage.setItem(KEY, l === "en" ? "en" : "hu"); } catch (_) {} if (!noReload) location.reload(); };
  window.GYJ_t = function (s) { return s; };
  document.documentElement.lang = LANG;

  /* ---------- nyelvválasztó (rajzolt zászlókkal) ---------- */
  var FLAG = {
    hu: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#cd2a3e"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#436f4d"/></svg>',
    en: '<svg viewBox="0 0 60 40" aria-hidden="true"><clipPath id="gyjuk"><rect width="60" height="40"/></clipPath><g clip-path="url(#gyjuk)"><rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="7"/></g></svg>'
  };
  window.GYJ_flag = function (l) { return FLAG[l === "en" ? "en" : "hu"]; };
  window.GYJ_langPicker = function (opts) {
    opts = opts || {};
    if (document.getElementById("gyjLangPick")) return;
    var st = document.createElement("style");
    st.textContent = "#gyjLangPick{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(58,50,69,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif}" +
      "#gyjLangPick .box{background:#fffdf7;color:#4a3b2f;border:3.5px solid #4a3b2f;border-radius:30px;box-shadow:0 6px 0 #4a3b2f,0 22px 40px -16px rgba(0,0,0,.5);padding:26px 24px 24px;width:min(520px,100%);text-align:center}" +
      "#gyjLangPick h2{margin:0 0 4px;font-size:clamp(1.4rem,5vw,1.9rem);font-weight:900;line-height:1.1}#gyjLangPick p{margin:0 0 18px;color:#7a6655;font-weight:700}" +
      "#gyjLangPick .row{display:grid;grid-template-columns:1fr 1fr;gap:14px}#gyjLangPick button{font:inherit;font-weight:900;font-size:clamp(1.1rem,4.4vw,1.4rem);color:#4a3b2f;background:#fbf6ec;border:3px solid #4a3b2f;border-radius:24px;box-shadow:0 5px 0 #4a3b2f;min-height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:pointer;padding:14px 8px}" +
      "#gyjLangPick button svg{width:76px;height:auto;border-radius:9px;border:2.5px solid #4a3b2f;display:block}#gyjLangPick button.on{background:#ffe7a8}#gyjLangPick button:active{transform:translateY(4px);box-shadow:0 1px 0 #4a3b2f}" +
      "#gyjLangPick .x{margin-top:16px;min-height:56px;font-size:1rem;flex-direction:row;width:100%;background:transparent;box-shadow:none;border-width:2.5px}";
    var d = document.createElement("div"); d.id = "gyjLangPick"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Nyelv / Language");
    d.innerHTML = '<div class="box"><h2>Nyelv · Language</h2><p>Válassz nyelvet · Choose a language</p><div class="row">' +
      '<button type="button" data-l="hu" lang="hu"' + (LANG === "hu" ? ' class="on"' : "") + '>' + FLAG.hu + '<span data-gyj-keep>Magyar</span></button>' +
      '<button type="button" data-l="en" lang="en"' + (LANG === "en" ? ' class="on"' : "") + '>' + FLAG.en + '<span data-gyj-keep>English</span></button></div>' +
      (opts.first ? "" : '<button type="button" class="x" data-l="">' + '<span data-gyj-keep>' + (LANG === "en" ? "Cancel" : "Mégse") + '</span></button>') + "</div>";
    d.setAttribute("data-gyj-keep", "");
    (document.head || document.documentElement).appendChild(st); document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
      var l = b.getAttribute("data-l");
      if (!l) { d.remove(); st.remove(); return; }
      if (l === LANG) { window.GYJ_setLang(l, true); d.remove(); st.remove(); if (opts.done) opts.done(l); return; }
      window.GYJ_setLang(l);
    });
    var first = d.querySelector('button[data-l="' + LANG + '"]'); if (first) try { first.focus({ preventScroll: true }); } catch (_) {}
  };

  /* ---------- felolvasó hangja (a szülő választja; mindkét nyelven) ---------- */
  // A játékok az első magyar (angolul: az angol) hangot választják; a kiválasztott hang ezért a lista elejére kerül.
  function vpref(l) { try { return localStorage.getItem("gyj_hang_" + l) || ""; } catch (_) { return ""; } }
  var isL = function (l) { return function (v) { return new RegExp("^" + l + "(-|_|$)", "i").test(v.lang); }; };
  function bestEn(vs) {
    var en = vs.filter(isL("en")), p = vpref("en"), m = p && en.filter(function (v) { return v.voiceURI === p; })[0];
    return m || en.filter(function (v) { return /en[-_]GB/i.test(v.lang) && /female|libby|sonia|hazel|serena|kate|google uk english female/i.test(v.name); })[0] || en.filter(function (v) { return /en[-_](GB|US)/i.test(v.lang); })[0] || en[0] || null;
  }
  var SS = window.speechSynthesis, RAWGV = null;
  try { if (SS && SS.getVoices) { RAWGV = SS.getVoices.bind(SS);
    SS.getVoices = function () { var vs = RAWGV(), p = vpref("hu"); if (!p) return vs; var m = vs.filter(function (v) { return v.voiceURI === p && isL("hu")(v); }); return m.length ? m.concat(vs.filter(function (v) { return v !== m[0]; })) : vs; };
  } } catch (_) {}
  window.GYJ_voices = function (l) { try { return (RAWGV ? RAWGV() : []).filter(isL(l)).map(function (v) { return { name: v.name, uri: v.voiceURI, lang: v.lang }; }); } catch (_) { return []; } };
  window.GYJ_voiceGet = function (l) { var p = vpref(l), vs = RAWGV ? RAWGV() : []; if (l === "en") { var b = bestEn(vs); return b ? b.voiceURI : ""; } var h = vs.filter(isL("hu")); return (p && h.some(function (v) { return v.voiceURI === p; })) ? p : (h[0] ? h[0].voiceURI : ""); };
  window.GYJ_setVoice = function (l, uri) { try { localStorage.setItem("gyj_hang_" + l, uri || ""); } catch (_) {} };
  window.GYJ_voiceTest = function (l, uri, text) { try { var v = (RAWGV ? RAWGV() : []).filter(function (x) { return x.voiceURI === uri; })[0]; var u = new SpeechSynthesisUtterance(text); u.__real = 1; if (v) { u.voice = v; u.lang = v.lang; } u.rate = 0.85; u.pitch = 1.1; u.gyjMust = true; u.__bi = 1; SS.cancel(); (SS.__gyjRaw || SS.speak).call(SS, u); } catch (_) {} };

  /* ---------- kétnyelvű szótanulás (magyar felület, a rövid szavak angolul is) ---------- */
  function biStored() { try { return localStorage.getItem("gyj_ket") === "on"; } catch (_) { return false; } }
  window.GYJ_bilingual = biStored;
  window.GYJ_setBilingual = function (on) { try { localStorage.setItem("gyj_ket", on ? "on" : "off"); } catch (_) {} };
  var BI = LANG === "hu" && biStored();
  if (LANG !== "en" && !BI) return; // magyarul (szótanulás nélkül) semmi más dolga nincs

  /* ---------- szótár ---------- */
  var MAP = new Map(), RX = [], MISS = new Set(), DONE = new Set();
  window.GYJ_missing = MISS;
  // GYJ_EN({ "magyar": "English" }) és GYJ_EN.re([[/minta/, "csere"]])
  window.GYJ_EN = function (o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) MAP.set(norm(k), o[k]); };
  window.GYJ_EN.re = function (list) { for (var i = 0; i < list.length; i++) RX.push(list[i]); };
  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  var HU = /[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]|\b(és|egy|nem|vagy|ha|kész|már|még|meg|ide|oda|az|ez)\b/;
  function one(k) {
    var v = MAP.get(k);
    if (v === undefined) { for (var i = 0; i < RX.length; i++) if (RX[i][0].test(k)) { v = k.replace(RX[i][0], RX[i][1]); break; } }
    if (v === undefined) { var pm = k.match(/^(.+?)([!?.…:]+)$/); if (pm) { var b = MAP.get(pm[1]); if (b !== undefined) v = b + pm[2]; } } // "alma!" → "apple!"
    if (v === undefined && DONE.has(k)) v = k; // már angol
    return v;
  }
  function tr(s, kind) {
    if (s == null) return s; s = String(s); var k = norm(s); if (!k) return s;
    var v = one(k);
    if (v === undefined) { // összefűzött mondatok: mondatonként ("Pocak: Tele a pocakja." → "Tummy: Full.")
      var parts = k.replace(/([.!?:…])\s+/g, "$1\u0001").split("\u0001");
      if (parts.length > 1) { var out = []; for (var j = 0; j < parts.length; j++) { var w = one(parts[j]); if (w === undefined) { out = null; break; } out.push(w); } if (out) v = out.join(" ").replace(/\s+/g, " ").trim(); }
    }
    if (v === undefined) { if (!DONE.has(k) && HU.test(k) && MISS.size < 400) MISS.add((kind || "") + k); return null; }
    if (DONE.size < 5000) DONE.add(norm(v));
    var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    return lead + v + tail;
  }
  window.GYJ_t = function (s) { var r = tr(s); return r == null ? s : r; };
  function look(s) { var k = norm(s), v = one(k); if (v === undefined) { var parts = k.replace(/([.!?:…])\s+/g, "$1\u0001").split("\u0001"); if (parts.length > 1) { var out = []; for (var j = 0; j < parts.length; j++) { var w = one(parts[j]); if (w === undefined) return undefined; out.push(w); } v = out.join(" ").replace(/\s+/g, " ").trim(); } } return v; }

  // a szótárak: közös + az oldalé (szinkron, a többi szkript előtt)
  try {
    document.write('<script src="' + base + 'nyelv/en.js"><\/script>');
    if (folder !== "hub") document.write('<script src="' + base + "nyelv/en-" + folder + '.js"><\/script>');
    else document.write('<script src="' + base + 'nyelv/en-hub.js"><\/script>');
  } catch (_) {}

  if (LANG !== "en") { // kétnyelvű mód: a magyar mondat után a rövid szó vagy kifejezés angolul is elhangzik
    try {
      var U0 = window.SpeechSynthesisUtterance, raw = SS.speak.bind(SS); SS.__gyjRaw = raw;
      SS.speak = function (u) {
        raw(u);
        try {
          if (!u || u.__bi || !u.text) return; var k = norm(u.text); if (!k || k.split(" ").length > 4) return;
          var en = look(k); if (!en || norm(en).toLowerCase() === k.toLowerCase()) return;
          var v = bestEn(RAWGV ? RAWGV() : []); if (!v) return;
          var e = new U0(en); e.__bi = 1; e.voice = v; e.lang = v.lang; e.rate = Math.min(u.rate || 1, 0.85); e.pitch = u.pitch || 1; e.volume = u.volume == null ? 1 : u.volume;
          raw(e);
        } catch (_) {}
      };
    } catch (_) {}
    return;
  }

  /* ---------- DOM fordítása ---------- */
  var ATTR = ["aria-label", "title", "alt", "placeholder", "aria-description", "data-tip"];
  function keep(n) { for (var e = n.nodeType === 1 ? n : n.parentNode; e && e.nodeType === 1; e = e.parentNode) { if (e.hasAttribute("data-gyj-keep")) return true; var t = e.tagName; if (t === "SCRIPT" || t === "STYLE" || t === "TEXTAREA") return true; } return false; }
  function doText(t) { var r = tr(t.nodeValue, ""); if (r != null && r !== t.nodeValue) t.nodeValue = r; }
  function doEl(e) {
    for (var i = 0; i < ATTR.length; i++) { var a = e.getAttribute(ATTR[i]); if (a) { var r = tr(a, "@"); if (r != null && r !== a) e.setAttribute(ATTR[i], r); } }
    if (e.tagName === "INPUT" && (e.type === "button" || e.type === "submit") && e.value) { var r2 = tr(e.value, "@"); if (r2 != null && r2 !== e.value) e.value = r2; }
    if (e.tagName === "META" && e.name === "description" && e.content) { var r3 = tr(e.content, "@"); if (r3 != null && r3 !== e.content) e.content = r3; }
    if (e.tagName === "LINK" && e.rel === "manifest") { var h = e.getAttribute("href") || ""; if (h.indexOf("manifest.webmanifest") >= 0) e.setAttribute("href", h.replace("manifest.webmanifest", "manifest-en.webmanifest")); }
  }
  function walk(n) {
    if (keep(n)) return;
    if (n.nodeType === 3) { doText(n); return; }
    if (n.nodeType !== 1) return;
    doEl(n);
    var w = document.createTreeWalker(n, 5, null), x;
    while ((x = w.nextNode())) { if (x.nodeType === 3) { if (x.parentNode && !keep(x)) doText(x); } else if (!keep(x)) doEl(x); }
  }
  var busy = false;
  var mo = new MutationObserver(function (recs) {
    if (busy) return; busy = true;
    try {
      for (var i = 0; i < recs.length; i++) { var r = recs[i];
        if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]); }
        else if (r.type === "characterData") { if (!keep(r.target)) doText(r.target); }
        else if (r.type === "attributes") { if (!keep(r.target)) doEl(r.target); } }
    } finally { busy = false; }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR.concat(["value", "content", "href"]) });
  document.addEventListener("DOMContentLoaded", function () { walk(document.documentElement); if (document.title) { var r = tr(document.title, "title:"); if (r) document.title = r; } });

  // dialógusok
  ["alert", "confirm", "prompt"].forEach(function (f) { var o = window[f]; if (typeof o === "function") window[f] = function (m) { var a = [].slice.call(arguments); a[0] = window.GYJ_t(m); return o.apply(window, a); }; });

  /* ---------- vásznon rajzolt szöveg ---------- */
  try {
    var P = CanvasRenderingContext2D.prototype;
    ["fillText", "strokeText", "measureText"].forEach(function (f) { var o = P[f]; P[f] = function (t) { var a = arguments; if (typeof t === "string" && t.length > 1) { var r = tr(t, "canvas:"); if (r != null) { a = [].slice.call(arguments); a[0] = r; } } return o.apply(this, a); }; });
    if (window.OffscreenCanvasRenderingContext2D) { var P2 = OffscreenCanvasRenderingContext2D.prototype; ["fillText", "strokeText", "measureText"].forEach(function (f) { var o = P2[f]; P2[f] = function (t) { var a = arguments; if (typeof t === "string" && t.length > 1) { var r = tr(t, "canvas:"); if (r != null) { a = [].slice.call(arguments); a[0] = r; } } return o.apply(this, a); }; }); }
  } catch (_) {}

  /* ---------- narrátor: angol hang ---------- */
  // A játékok magyar hangot keresnek (lang = hu…). Angolul a hanglistában egy angol hang „magyarnak látszó” párja áll elöl,
  // amit az utterance.voice beállítása visszafordít a valódi angol hangra; így minden játék kódváltoztatás nélkül angolul beszél.
  try {
    var ss = window.speechSynthesis, U = window.SpeechSynthesisUtterance;
    if (ss && U) {
      var enV = null;
      var pick = function () { try { enV = bestEn(RAWGV ? RAWGV() : ss.getVoices()); } catch (_) { enV = null; } };
      var gv = RAWGV || ss.getVoices.bind(ss); ss.__gyjGV = gv;
      ss.getVoices = function () { var vs = gv(); pick(); if (!enV) return vs; var fake = { lang: "hu-HU", name: enV.name, voiceURI: enV.voiceURI, localService: enV.localService, "default": false, __real: enV }; return [fake].concat(vs.filter(function (v) { return !/^hu(-|_|$)/i.test(v.lang); })); };
      var dv = Object.getOwnPropertyDescriptor(U.prototype, "voice"), dl = Object.getOwnPropertyDescriptor(U.prototype, "lang");
      if (dv && dv.set) Object.defineProperty(U.prototype, "voice", { configurable: true, get: dv.get, set: function (v) { try { dv.set.call(this, v && v.__real ? v.__real : v); } catch (_) {} } });
      if (dl && dl.set) Object.defineProperty(U.prototype, "lang", { configurable: true, get: dl.get, set: function (l) { dl.set.call(this, /^hu/i.test(l || "") ? ((enV && enV.lang) || "en-GB") : l); } });
      var sp = ss.speak.bind(ss); ss.__gyjRaw = sp;
      ss.speak = function (u) {
        if (!u) return; if (u.__real) return sp(u); var r = tr(u.text, "say:"); if (r == null) return; // fordítás nélkül nem szól magyarul
        try { u.text = r; } catch (_) {}
        if (!enV) pick(); try { if (enV) dv.set.call(u, enV); dl.set.call(u, (enV && enV.lang) || "en-GB"); } catch (_) {}
        return sp(u);
      };
    }
  } catch (_) {}
})();
