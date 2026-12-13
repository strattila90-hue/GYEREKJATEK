// Gyerekjáték – Esti rutin: a szülő összeállít egy esti sort (játékok és képernyő nélküli lépések, pl. fogmosás),
// az app lépésről lépésre végigvezeti a gyereket, a végén elsötétül és jó éjszakát kíván.
// - A kezdőlap mindig betölti (szerkesztő + indítás); a játékokban a gyerekzar.js csak futó rutinnál tölti be.
// - Játéklépésnél a szülő által megadott idő után (a gyerek nem lát visszaszámlálást) lágyan feljön a „Most jön…” lap.
// - A házikó gomb a játékból a következő lépésre visz; kilépni a rutinból csak szülői kapuval lehet.
// - localStorage: gyj_rutin (a sor), gyj_rutin_on (futó állapot: lépés, kezdés ideje).
(function () {
  if (window.GYJ_rutin) return;
  var me = document.currentScript, base = me ? new URL(".", me.src).href : new URL("./", location.href).href;
  var rel = location.href.slice(0, base.length) === base ? location.href.slice(base.length) : "";
  var fm = rel.match(/^([^/?#]+)\//), folder = fm ? fm[1] : "";
  var INK = "#4a3b2f";
  function S(d, vb) { return '<svg viewBox="' + (vb || "0 0 48 48") + '" aria-hidden="true" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + d + "</svg>"; }
  var IC = {
    moon: S('<path d="M27 29.5A13 13 0 0 1 17.5 6a13.5 13.5 0 1 0 16 16.8 13 13 0 0 1-6.5 6.7z" fill="#f8d65c"/><path d="M30 6l1.2 2.8L34 10l-2.8 1.2L30 14l-1.2-2.8L26 10l2.8-1.2z" fill="#fffdf7" stroke-width="2"/>', "0 0 40 40"),
    bear: S('<circle cx="13" cy="14" r="6" fill="#c98a55"/><circle cx="35" cy="14" r="6" fill="#c98a55"/><circle cx="24" cy="26" r="15" fill="#d9a06a"/><ellipse cx="24" cy="31" rx="7" ry="5.5" fill="#f3d3a8"/><circle cx="18.5" cy="23" r="1.8" fill="' + INK + '" stroke="none"/><circle cx="29.5" cy="23" r="1.8" fill="' + INK + '" stroke="none"/><path d="M22 29.5h4l-2 2.2z" fill="' + INK + '"/><path d="M7 20c2-10 8-14 17-14s15 4 17 14" stroke="#7b8fd6" stroke-width="3.2"/><circle cx="40" cy="8" r="3" fill="#fffdf7" stroke-width="2.2"/>'),
    flower: S('<path d="M24 30v12" stroke="#5a9c4a"/><path d="M24 38c-5 0-8-3-9-6 4 0 8 2 9 6zM24 36c4-1 7-4 7-7-4 0-7 3-7 7z" fill="#8fd16f" stroke-width="2.4"/><circle cx="24" cy="10" r="6" fill="#ff9ab8"/><circle cx="15" cy="17" r="6" fill="#ff9ab8"/><circle cx="33" cy="17" r="6" fill="#ff9ab8"/><circle cx="18" cy="26" r="6" fill="#ff9ab8"/><circle cx="30" cy="26" r="6" fill="#ff9ab8"/><circle cx="24" cy="19" r="6" fill="#ffd166"/>'),
    frog: S('<circle cx="15" cy="15" r="7" fill="#8fd16f"/><circle cx="33" cy="15" r="7" fill="#8fd16f"/><ellipse cx="24" cy="29" rx="18" ry="13" fill="#8fd16f"/><circle cx="15" cy="14" r="3" fill="#fffdf7" stroke-width="2"/><circle cx="33" cy="14" r="3" fill="#fffdf7" stroke-width="2"/><circle cx="15.5" cy="14.5" r="1.3" fill="' + INK + '" stroke="none"/><circle cx="33.5" cy="14.5" r="1.3" fill="' + INK + '" stroke="none"/><path d="M15 31c5 5 13 5 18 0"/><circle cx="11" cy="27" r="2.4" fill="#ff9ab8" stroke="none"/><circle cx="37" cy="27" r="2.4" fill="#ff9ab8" stroke="none"/>'),
    bath: S('<path d="M10 24V11a5 5 0 0 1 10 0" stroke-width="3"/><path d="M5 24h38v4a12 12 0 0 1-12 12H17A12 12 0 0 1 5 28z" fill="#9fd4f5"/><circle cx="16" cy="19" r="4" fill="#fffdf7" stroke-width="2.2"/><circle cx="25" cy="17" r="5" fill="#fffdf7" stroke-width="2.2"/><circle cx="34" cy="19.5" r="3.6" fill="#fffdf7" stroke-width="2.2"/><path d="M13 40l-2 4M35 40l2 4"/>'),
    brush: S('<rect x="6" y="28" width="28" height="9" rx="4.5" transform="rotate(-35 20 32)" fill="#7fc8ff"/><rect x="27" y="10" width="13" height="9" rx="2.5" transform="rotate(-35 33 14)" fill="#fffdf7"/><path d="M29 6.5l1.6 3.4M33 4.2l1.6 3.4M37 2l1.6 3.4" stroke-width="2.4" transform="translate(0 3)"/><circle cx="12" cy="10" r="3" fill="#fffdf7" stroke-width="2"/><circle cx="7" cy="17" r="2" fill="#fffdf7" stroke-width="2"/>'),
    pj: S('<path d="M17 6l-11 7 4 8 5-3v24h18V18l5 3 4-8-11-7c-1 3-4 5-7 5s-6-2-7-5z" fill="#b9a3f5"/><circle cx="20" cy="22" r="1.8" fill="#fffdf7" stroke-width="1.8"/><circle cx="27" cy="29" r="1.8" fill="#fffdf7" stroke-width="1.8"/><circle cx="20" cy="35" r="1.8" fill="#fffdf7" stroke-width="1.8"/><path d="M30 16l1 2.2 2.3.4-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.4z" fill="#ffd166" stroke-width="1.6"/>'),
    wc: S('<path d="M11 7h14v15H11z" fill="#fffdf7"/><path d="M8 22h22c0 8-4 12-11 12S8 30 8 22z" fill="#fffdf7"/><path d="M14 34l-2 8h14l-2-8"/><path d="M38 14c0 0-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" fill="#7fc8ff"/>'),
    book: S('<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2z" fill="#fffdf7"/><path d="M24 12v28"/><path d="M10 17c3-1 7-1 9 0M10 23c3-1 7-1 9 0M29 17c3-1 7-1 9 0M29 23c3-1 7-1 9 0" stroke-width="2.2"/><path d="M36 4l1 2.3 2.4.4-1.7 1.7.4 2.4-2.1-1.1-2.1 1.1.4-2.4-1.7-1.7 2.4-.4z" fill="#ffd166" stroke-width="1.6"/>'),
    next: S('<path d="M16 10l16 14-16 14" stroke="#fffdf7" stroke-width="6"/>'),
    check: S('<path d="M11 25l9 9 17-19" stroke="#fffdf7" stroke-width="6"/>'),
    star: S('<path d="M24 5l5.5 11.6 12.5 1.6-9.2 8.7 2.4 12.5L24 33.3 12.8 39.4l2.4-12.5L6 18.2l12.5-1.6z" fill="#ffd166"/>'),
    x: S('<path d="M15 15l18 18M33 15L15 33" stroke-width="4"/>'),
    up: S('<path d="M14 28l10-10 10 10" stroke-width="4"/>'),
    plus: S('<path d="M24 12v24M12 24h24" stroke-width="4"/>')
  };
  // lehetséges lépések; g = játék (mappa), a többi képernyő nélküli tennivaló
  var CAT = {
    "jo-ejt": { n: "Jó éjt, állatok!", g: 1, ic: "moon" },
    "macik": { n: "Álmos macik", g: 1, ic: "bear" },
    "furdes": { n: "Fürdetés", g: 1, ic: "bath" },
    "dalos-kert": { n: "Dalos Kert", g: 1, ic: "flower" },
    "brekike": { n: "Brekike", g: 1, ic: "frog" },
    "pisi": { n: "Pisi és kézmosás", ic: "wc", say: "Most pisilj, aztán moss kezet szappannal!" },
    "fogmosas": { n: "Fogmosás", ic: "brush", say: "Most moss fogat! Fent is, lent is, körbe-körbe." },
    "pizsama": { n: "Pizsama", ic: "pj", say: "Vedd fel a pizsamádat!" },
    "mese": { n: "Esti mese", ic: "book", say: "Válassz egy mesekönyvet, és olvassatok együtt!" }
  };
  var DEF = [{ k: "jo-ejt", m: 5 }, { k: "pisi" }, { k: "fogmosas" }, { k: "pizsama" }, { k: "macik", m: 5 }, { k: "mese" }];
  var MAXN = 7, MINS = [3, 5, 10];
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function exists(k) { return !!CAT[k] && (!CAT[k].g || !CAT[k].off); }
  function list() { var r = lsGet("gyj_rutin", null); if (!Array.isArray(r)) r = DEF; r = r.filter(function (s) { return s && exists(s.k); }).slice(0, MAXN); return r.length ? r : DEF.slice(); }
  function save(r) { lsSet("gyj_rutin", r); }
  function state() { var s = lsGet("gyj_rutin_on", null); if (!s || typeof s.i !== "number") return null; if (Date.now() - (s.t0 || 0) > 4 * 3600e3) { lsSet("gyj_rutin_on", null); return null; } return s; }
  function url(k) { return CAT[k] && CAT[k].g ? base + k + "/" : base + "?rutin"; }

  /* ---------- hang ---------- */
  function say(t) {
    try { var ss = speechSynthesis; var v = ss.getVoices().filter(function (x) { return /^hu(-|_|$)/i.test(x.lang); })[0];
      var u = new SpeechSynthesisUtterance(t); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "hu-HU"; u.rate = 0.82; u.pitch = 1.08; u.gyjMust = true; ss.cancel(); ss.speak(u); } catch (_) {}
  }
  function soundOn() { try { return localStorage.getItem("gyj_hang") !== "off"; } catch (_) { return true; } }
  var AC = null;
  function tone(f, t0, d, g) { if (!AC) return; var o = AC.createOscillator(), a = AC.createGain(); o.type = "sine"; o.frequency.value = f; a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g, t0 + 0.06); a.gain.exponentialRampToValueAtTime(0.0008, t0 + d); o.connect(a); a.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.05); }
  function chime() { if (!soundOn()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime + 0.05; [659, 784, 988].forEach(function (f, i) { tone(f, t + i * 0.18, 1.2, 0.07); }); } catch (_) {} }
  function lullaby() { // halk, lassú altató (Brahms-szerű, saját dallam), háromszor, egyre halkabban
    if (!soundOn()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var N = [392, 392, 466, 392, 392, 466, 392, 466, 622, 587, 523, 523, 466, 349, 392, 415, 349, 349, 392, 415, 349, 415, 587, 523, 466, 523, 587];
      var D = [.5, .5, 1.5, .5, .5, 1.5, .5, .5, 1, 1.5, .5, 1, 1, .5, .5, 1, 1, .5, .5, 1.5, .5, .5, .5, .5, 1, 1, 2];
      var t = AC.currentTime + 0.4; for (var r = 0; r < 3; r++) { for (var i = 0; i < N.length; i++) { var d = D[i] * 0.62; tone(N[i], t, d * 1.6, 0.045 * (1 - r * 0.3)); tone(N[i] / 2, t, d * 1.8, 0.02 * (1 - r * 0.3)); t += d; } t += 1.2; } } catch (_) {}
  }

  /* ---------- megjelenés ---------- */
  var CSS = "#gyjRut{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:max(18px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom));font-family:Nunito,system-ui,sans-serif;color:#fff8e8;opacity:0;transition:opacity 1.4s ease;" +
    "background:radial-gradient(circle at 78% 18%,rgba(255,240,190,.28) 0 48px,rgba(255,240,190,0) 49px),radial-gradient(circle at 20% 30%,rgba(255,250,230,.8) 0 2px,transparent 3px),radial-gradient(circle at 64% 70%,rgba(255,250,230,.7) 0 2px,transparent 3px),radial-gradient(circle at 36% 82%,rgba(255,250,230,.6) 0 1.5px,transparent 2.5px),radial-gradient(circle at 88% 52%,rgba(255,250,230,.6) 0 1.5px,transparent 2.5px),linear-gradient(170deg,#3b3772,#2a2850 60%,#211f3f)}" +
    "#gyjRut.on{opacity:1}#gyjRut .grbox{width:min(560px,100%);text-align:center;display:grid;justify-items:center;gap:14px}" +
    "#gyjRut .grbig{width:min(46vw,46vh,200px);height:min(46vw,46vh,200px);border-radius:50%;background:#fffdf7;border:4px solid #4a3b2f;box-shadow:0 7px 0 #1b1934,0 0 0 10px rgba(255,240,190,.16);display:grid;place-items:center;animation:gyjRutB 3.2s ease-in-out infinite}" +
    "#gyjRut .grbig svg{width:68%;height:68%}@keyframes gyjRutB{50%{transform:translateY(-6px)}}" +
    "#gyjRut .grk{color:#fff8e8;font-size:clamp(.95rem,3.6vw,1.15rem);font-weight:800;opacity:.85;margin:0}#gyjRut h2{margin:0;color:#fff8e8;font-family:Nunito,system-ui,sans-serif;text-shadow:none;letter-spacing:0;font-size:clamp(1.8rem,7.5vw,2.6rem);font-weight:900;line-height:1.05}" +
    "#gyjRut .grgo{appearance:none;width:104px;height:104px;border-radius:50%;border:4px solid #4a3b2f;background:#7cc46a;box-shadow:0 7px 0 #1b1934;display:grid;place-items:center;cursor:pointer;margin-top:4px}" +
    "#gyjRut .grgo svg{width:58%;height:58%}#gyjRut .grgo:active{transform:translateY(5px);box-shadow:0 2px 0 #1b1934}" +
    "#gyjRut .grpath{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}#gyjRut .grpath i{width:44px;height:44px;border-radius:50%;background:rgba(255,253,247,.16);border:2.5px solid rgba(255,253,247,.35);display:grid;place-items:center;opacity:.55}" +
    "#gyjRut .grpath i svg{width:72%;height:72%}#gyjRut .grpath i.d{opacity:.9;background:rgba(124,196,106,.5)}#gyjRut .grpath i.c{opacity:1;background:#fffdf7;border-color:#fffdf7;transform:scale(1.18)}" +
    "#gyjRut .grout{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));appearance:none;min-height:48px;padding:8px 14px;border-radius:16px;border:2px solid rgba(255,253,247,.3);background:transparent;color:rgba(255,248,232,.55);font:700 .85rem Nunito,system-ui,sans-serif;cursor:pointer}" +
    "#gyjRut::before{content:\"\";position:absolute;inset:0;background:#0b0a18;opacity:0;transition:opacity 22s ease;pointer-events:none}#gyjRut.grnight::before{opacity:.9}#gyjRut .grbox{position:relative;z-index:1;transition:opacity 24s ease}#gyjRut.grnight .grbox{opacity:.3}#gyjRut .grout{z-index:2}" +
    "@media (orientation:landscape) and (max-height:520px){#gyjRut .grbox{grid-template-columns:auto 1fr;text-align:left;justify-items:start;column-gap:26px;align-items:center}#gyjRut .grbig{grid-row:span 4;width:min(40vh,170px);height:min(40vh,170px)}#gyjRut .grpath{justify-content:flex-start}}" +
    "@media (prefers-reduced-motion:reduce){#gyjRut .grbig{animation:none}}";
  var root = null;
  function ensure() {
    if (root) return root;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div"); root.id = "gyjRut"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Esti rutin");
    document.body.appendChild(root); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("on"); }); });
    ["pointerdown", "touchstart", "keydown"].forEach(function (ev) { root.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    return root;
  }
  function pathHtml(r, i) { return '<div class="grpath" aria-hidden="true">' + r.map(function (s, j) { return '<i class="' + (j < i ? "d" : j === i ? "c" : "") + '">' + IC[CAT[s.k].ic] + "</i>"; }).join("") + '<i class="' + (i >= r.length ? "c" : "") + '">' + IC.moon + "</i></div>"; }
  function outBtn() { return '<button type="button" class="grout" id="gyjRutOut">Szülőknek: kilépés a rutinból</button>'; }
  function wireOut() { var b = document.getElementById("gyjRutOut"); if (b) b.onclick = function () { var go = function () { stop(); if (root) { root.remove(); root = null; } if (folder) location.href = base; }; if (window.GYJ_parent) GYJ_parent(go, "Esti rutin", "Kilépés a rutinból: tartsd nyomva a sárga gombot 3 másodpercig."); else go(); }; }

  // egy lépés lapja: képernyő nélküli tennivaló (Kész gomb), vagy a következő játék (indulás gomb)
  function card(i, kind) {
    var r = list(); if (i >= r.length) return night();
    var s = r[i], c = CAT[s.k], el = ensure(); el.classList.remove("grnight");
    var top = kind === "next" ? "Ügyes voltál! Most jön:" : i === 0 ? "Esti rutin" : "Most jön:";
    el.innerHTML = '<div class="grbox"><div class="grbig">' + IC[c.ic] + '</div><p class="grk">' + top + "</p><h2>" + c.n + "</h2>" + pathHtml(r, i) +
      '<button type="button" class="grgo" id="gyjRutGo" aria-label="' + (c.g ? "Indulás" : "Kész") + '">' + (c.g ? IC.next : IC.check) + "</button></div>" + outBtn();
    wireOut();
    document.getElementById("gyjRutGo").onclick = function () {
      if (c.g) { lsSet("gyj_rutin_on", { i: i, t0: Date.now(), g: 1 }); location.href = url(s.k); }
      else { chime(); advance(i + 1); }
    };
    setTimeout(function () { say(c.g ? ((/:$/.test(top) ? top : top + ".") + " " + c.n) : c.say); }, kind === "next" ? 900 : 500);
  }
  function advance(i) {
    var r = list();
    if (i >= r.length) { lsSet("gyj_rutin_on", null); return night(); }
    lsSet("gyj_rutin_on", { i: i, t0: Date.now() });
    var c = CAT[r[i].k];
    if (!c.g && folder) { location.href = url(r[i].k); return; } // képernyő nélküli lépés a kezdőlapon
    card(i);
  }
  // vége: jó éjszakát, a képernyő lassan elsötétül
  function night() {
    var el = ensure(), r = list();
    el.innerHTML = '<div class="grbox"><div class="grbig">' + IC.moon + '</div><p class="grk">Esti rutin vége</p><h2>Jó éjszakát!</h2>' + pathHtml(r, r.length) + "</div>" + outBtn();
    wireOut(); setTimeout(function () { el.classList.add("grnight"); }, 2500);
    setTimeout(function () { say("Jó éjszakát! Aludj jól, szép álmokat!"); }, 700); setTimeout(lullaby, 3200);
    try { if (window.AndroidLock && AndroidLock.dim) AndroidLock.dim(); } catch (_) {}
  }
  function stop() { lsSet("gyj_rutin_on", null); }
  function start() { lsSet("gyj_rutin_on", { i: 0, t0: Date.now() }); if (folder) location.href = base + "?rutin"; else card(0); }

  /* ---------- futás közben ---------- */
  function run() {
    var s = state(); if (!s) return;
    var r = list(); if (s.i >= r.length) { stop(); return; }
    var step = r[s.i], c = CAT[step.k];
    if (c.g && folder === step.k) { // a játék ideje alatt nincs semmi a képernyőn; utána lágyan feljön a következő lépés
      var left = Math.max(8000, (step.m || 5) * 60000 - (Date.now() - s.t0));
      // a házikó gomb a következő lépésre visz
      setTimeout(function () { chime(); if (s.i + 1 >= r.length) { stop(); night(); } else { lsSet("gyj_rutin_on", { i: s.i + 1, t0: Date.now() }); card(s.i + 1, "next"); } }, left);
      return;
    }
    if (!folder) { // kezdőlap: ha játékból jött haza, a játék lépése kész
      if (c.g && s.g) { if (s.i + 1 >= r.length) { stop(); return night(); } lsSet("gyj_rutin_on", { i: s.i + 1, t0: Date.now() }); return card(s.i + 1, "next"); }
      return card(s.i);
    }
    // másik játékba tévedt: visszaterelés
    setTimeout(function () { card(s.i); }, 1200);
  }

  /* ---------- szerkesztő (kezdőlap, szülői rész) ---------- */
  function editor(box) {
    if (!box) return;
    function draw() {
      var r = list(), h = '<ol class="rutList">';
      r.forEach(function (s, i) {
        var c = CAT[s.k];
        h += '<li><span class="ri">' + IC[c.ic] + '</span><span class="rn">' + c.n + (c.g ? "" : "<small>képernyő nélkül</small>") + "</span>" +
          (c.g ? '<span class="rm" role="group" aria-label="Játékidő">' + MINS.map(function (m) { return '<button type="button" data-a="m" data-i="' + i + '" data-m="' + m + '" aria-pressed="' + ((s.m || 5) === m) + '">' + m + " perc</button>"; }).join("") + "</span>" : "") +
          '<span class="rb">' + (i ? '<button type="button" data-a="up" data-i="' + i + '" aria-label="Előrébb">' + IC.up + "</button>" : "") +
          '<button type="button" data-a="del" data-i="' + i + '" aria-label="Törlés">' + IC.x + "</button></span></li>";
      });
      h += '<li class="rend"><span class="ri">' + IC.moon + '</span><span class="rn">Jó éjszakát!<small>elsötétül, halk altató</small></span></li></ol>';
      if (r.length < MAXN) { h += '<p class="rutAddT">Hozzáadás:</p><div class="rutAdd">'; Object.keys(CAT).forEach(function (k) { if (!exists(k)) return; h += '<button type="button" data-a="add" data-k="' + k + '">' + IC[CAT[k].ic] + "<span>" + CAT[k].n + "</span></button>"; }); h += "</div>"; }
      h += '<div class="actions"><button type="button" class="btn primary" data-a="start">Esti rutin indítása</button><button type="button" class="btn" data-a="reset">Alap sorrend</button></div>';
      box.innerHTML = h;
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var a = b.dataset.a, i = +b.dataset.i, r = list();
      if (a === "m") r[i].m = +b.dataset.m;
      else if (a === "up" && i > 0) { var t = r[i - 1]; r[i - 1] = r[i]; r[i] = t; }
      else if (a === "del") { r.splice(i, 1); if (!r.length) r = DEF.slice(); }
      else if (a === "add") { if (r.length < MAXN) r.push(CAT[b.dataset.k].g ? { k: b.dataset.k, m: 5 } : { k: b.dataset.k }); }
      else if (a === "reset") r = DEF.slice();
      else if (a === "start") return start();
      else return;
      save(r); draw();
    });
    draw();
  }
  var EDCSS = ".rutList{list-style:none;margin:6px 0 10px;padding:0;display:grid;gap:8px}.rutList li{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border:3px solid #4a3b2f;border-radius:18px;background:var(--card,#fffdf7)}" +
    ".rutList .ri svg{width:42px;height:42px;display:block}.rutList .rn{flex:1 1 120px;font:800 1rem var(--font-display,Nunito,system-ui);line-height:1.15}.rutList .rn small{display:block;font-weight:600;font-size:.78rem;color:var(--muted,#7a6655)}" +
    ".rutList .rm{display:flex;gap:6px}.rutList .rm button,.rutList .rb button{appearance:none;min-height:44px;min-width:44px;border:2.5px solid #4a3b2f;border-radius:14px;background:#fbf6ec;color:#4a3b2f;font:800 .85rem var(--font-display,Nunito,system-ui);cursor:pointer;padding:4px 8px}" +
    ".rutList .rm button[aria-pressed=true]{background:var(--leaf,#9fd38a)}.rutList .rb{display:flex;gap:6px;margin-left:auto}.rutList .rb svg{width:22px;height:22px;display:block}.rutList .rend{opacity:.8;border-style:dashed}" +
    ".rutAddT{margin:4px 0 6px;font-weight:800}.rutAdd{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.rutAdd button{appearance:none;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:6px 12px 6px 8px;border:2.5px solid #4a3b2f;border-radius:16px;background:#fbf6ec;color:#4a3b2f;font:800 .92rem var(--font-display,Nunito,system-ui);cursor:pointer}.rutAdd svg{width:34px;height:34px}";
  function editorCss() { if (document.getElementById("gyjRutEdCss")) return; var st = document.createElement("style"); st.id = "gyjRutEdCss"; st.textContent = EDCSS; document.head.appendChild(st); }

  window.GYJ_rutin = {
    list: list, start: start, stop: stop, state: state, icons: function () { return list().map(function (s) { return IC[CAT[s.k].ic]; }); },
    editor: function (box) { editorCss(); editor(box); },
    disable: function (k) { if (CAT[k]) CAT[k].off = 1; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
