/* Matricaalbum és szülői összefoglaló – közös adatréteg, minden oldalon (a gyerekzar.js tölti be).
   - Játékidő: oldalanként (játékonként) méri, mennyi ideig volt látható ÉS használt a játék (90 mp tétlenség után nem számol).
   - Kör: a kör végén a játék jelez (window.GYJ_win()). A közös készletre épülő játékoknál ezt a „Tovább” gomb megjelenése
     magától jelzi, a régi játékok maguk hívják.
   - Matrica: körönként egy új matrica jár, de naponta legfeljebb 6, és legalább 45 mp-enként egy, hogy sokáig tartson a gyűjtés.
   Minden adat csak ezen a készüléken, a böngésző tárolójában van (gyj_stat, gyj_matrica). */
(function () {
  "use strict";
  var me = document.currentScript, base = new URL(".", me ? me.src : location.href).href;
  var PAGES = [
    ["erdo", "Erdő", { roka: "róka", mokus: "mókus", szarvas: "szarvas", suni: "süni", maci: "maci", bagoly: "bagoly", nyuszi: "nyuszi", beka: "béka", csiga: "csiga", sas: "sas", madar: "madár", hernyo: "hernyó" }],
    ["tanya", "Tanya", { tehen: "tehén", malac: "malac", barany: "bárány", kakas: "kakas", lo: "ló", kecske: "kecske", cica: "cica", kutya: "kutya", kacsa: "kacsa", csibe: "csibe", traktor: "traktor", haziko: "házikó" }],
    ["vadon", "Vadon és víz", { elefant: "elefánt", zsiraf: "zsiráf", teknos: "teknős", hal: "hal", balna: "bálna", dino: "dínó", pillango: "pillangó", meh: "méhecske", katica: "katica", saska: "sáska", palmafa: "pálmafa", hullam: "hullám" }],
    ["gyumolcs", "Gyümölcs", { alma: "alma", korte: "körte", banan: "banán", szolo: "szőlő", eper: "eper", repa: "répa", gomba: "gomba", brokkoli: "brokkoli", dinnye: "dinnye", afonya: "áfonya", mogyoro: "mogyoró", makk: "makk" }],
    ["kert", "Kert", { napraforgo: "napraforgó", tulipan: "tulipán", virag: "virág", margareta: "margaréta", level: "levél", zold_level: "zöld levél", csemete: "csemete", fa: "fa", fenyo: "fenyő", bokor: "bokor", csepp: "esőcsepp", kishaz: "kis ház" }],
    ["jarmu", "Járművek", { auto: "autó", bicikli: "bicikli", vonat: "vonat", vitorlas: "vitorlás", motorcsonak: "motorcsónak", helikopter: "helikopter", repulo: "repülő", roller: "roller", lufi: "lufi", vilagitotorony: "világítótorony", templom: "templom", sator: "sátor" }],
    ["eg", "Az ég", { nap: "nap", hold: "hold", csillag: "csillag", felho: "felhő", szivarvany: "szivárvány", napfelho: "nap és felhő", hopehely: "hópehely", villam: "villám", hullocsillag: "hullócsillag", napkelte: "napkelte", naplemente: "naplemente", hegy: "hegy" }],
    ["kincs", "Kincsek", { korona: "korona", kupa: "kupa", erem: "érem", kulcs: "kulcs", gitar: "gitár", labda: "labda", erme: "érme", doboz: "doboz", pajzs: "pajzs", sziv: "szív", lampas: "lámpás", ora: "óra" }],
  ];
  var ALL = []; PAGES.forEach(function (p) { Object.keys(p[2]).forEach(function (k) { ALL.push(k); }); });
  var DAY_MAX = 6, GAP_MS = 45000, KEEP_DAYS = 35;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : d; } catch (_) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function day(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  // melyik játék oldalán vagyunk (a kezdőlapon és az albumban nincs mit mérni)
  var rel = location.href.indexOf(base) === 0 ? location.href.slice(base.length) : "";
  var game = (rel.split(/[/?#]/)[0] || "").toLowerCase();
  if (game === "index.html" || game === "album") game = "";

  /* ---------- statisztika ---------- */
  function stat() { var s = load("gyj_stat", null); if (!s || !s.d) s = { v: 1, d: {} }; return s; }
  function bump(g, sec, wins) {
    if (!g) return; var s = stat(), k = day(), d = s.d[k] || (s.d[k] = {}), e = d[g] || (d[g] = [0, 0]);
    e[0] = Math.round((e[0] || 0) + sec); e[1] = (e[1] || 0) + wins;
    var keys = Object.keys(s.d).sort(); while (keys.length > KEEP_DAYS) delete s.d[keys.shift()];
    save("gyj_stat", s);
  }
  // játékidő: csak ha látszik az oldal és az utolsó érintés óta nem telt el 90 mp
  var lastIn = Date.now(), acc = 0, TICK = 5;
  if (game) {
    ["pointerdown", "keydown", "touchstart"].forEach(function (n) { addEventListener(n, function () { lastIn = Date.now(); }, { passive: true, capture: true }); });
    setInterval(function () {
      if (document.visibilityState !== "visible" || Date.now() - lastIn > 90000) return;
      acc += TICK; if (acc >= 15) { bump(game, acc, 0); acc = 0; }
    }, TICK * 1000);
    addEventListener("pagehide", function () { if (acc) { bump(game, acc, 0); acc = 0; } });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && acc) { bump(game, acc, 0); acc = 0; } });
  }

  /* ---------- matricák ---------- */
  function album() { var a = load("gyj_matrica", null); if (!a || !a.have) a = { have: {}, fresh: [], day: "", n: 0, last: 0 }; return a; }
  function award(force) {
    var a = album(), today = day(), now = Date.now();
    if (a.day !== today) { a.day = today; a.n = 0; }
    var free = ALL.filter(function (k) { return !a.have[k]; });
    if (!free.length) return null;
    if (!force && (a.n >= DAY_MAX || now - (a.last || 0) < GAP_MS)) return null;
    // az album oldalain sorban halad: előbb a már elkezdett oldalak telnek, így hamar lesz egy teljes oldal
    var started = PAGES.filter(function (p) { var ks = Object.keys(p[2]); return ks.some(function (k) { return a.have[k]; }) && ks.some(function (k) { return !a.have[k]; }); });
    var pool = started.length && Math.random() < 0.75 ? Object.keys(started[Math.floor(Math.random() * started.length)][2]).filter(function (k) { return !a.have[k]; }) : free;
    var k = pool[Math.floor(Math.random() * pool.length)];
    a.have[k] = today; a.n++; a.last = now; a.fresh = [k].concat((a.fresh || []).filter(function (x) { return x !== k; })).slice(0, 12);
    save("gyj_matrica", a); return k;
  }
  function nameOf(k) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i][2][k]) return PAGES[i][2][k]; return k; }

  // kis, nyugodt felugró kártya az új matricával (felül, középen, magától eltűnik)
  function needRajz(cb) {
    if (window.rajz) return cb();
    var s = document.querySelector('script[data-gyj-rajz]');
    if (!s) { s = document.createElement("script"); s.src = base + "rajz.js"; s.setAttribute("data-gyj-rajz", "1"); document.head.appendChild(s); }
    s.addEventListener("load", function () { cb(); });
  }
  var cssOn = false;
  function css() {
    if (cssOn) return; cssOn = true;
    var st = document.createElement("style");
    st.textContent = "#gyjStk{position:fixed;z-index:2147483000;left:50%;top:calc(env(safe-area-inset-top,0px) + 14px);transform:translate(-50%,-160%);display:flex;align-items:center;gap:14px;" +
      "padding:10px 22px 10px 12px;background:#fffdf7;border:2px solid #4a3b2f;border-radius:30px;box-shadow:0 3px 0 rgba(91,64,50,.38),0 9px 12px -3px rgba(66,48,30,.34),0 14px 30px -10px rgba(74,59,47,.45);" +
      "font:800 22px/1.1 Nunito,'Baloo 2',system-ui,sans-serif;color:#4a3b2f;pointer-events:none;transition:transform .55s cubic-bezier(.3,1.35,.5,1)}" +
      "#gyjStk.on{transform:translate(-50%,0)}#gyjStk .s{width:74px;height:74px;display:grid;place-items:center;background:#fff;border-radius:22px;border:3px solid #e7dcc7;" +
      "box-shadow:0 3px 0 rgba(74,59,47,.25);transform:rotate(-7deg)}#gyjStk .s svg{width:58px;height:58px}#gyjStk small{display:block;font-size:15px;font-weight:700;opacity:.75;margin-top:3px}" +
      "@media (prefers-reduced-motion:reduce){#gyjStk{transition:none}}";
    document.head.appendChild(st);
  }
  function chime() {
    try {
      if (window.GYJ_mute && window.GYJ_mute()) return;
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var ac = window.__gyjStkAc || (window.__gyjStkAc = new C()); if (ac.state === "suspended") ac.resume();
      [[784, 0], [1175, 0.13]].forEach(function (p) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + p[1];
        o.type = "sine"; o.frequency.value = p[0]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.75);
      });
    } catch (_) {}
  }
  function show(k) {
    needRajz(function () {
      css(); var old = document.getElementById("gyjStk"); if (old) old.remove();
      var e = document.createElement("div"); e.id = "gyjStk"; e.setAttribute("role", "status");
      e.innerHTML = '<span class="s">' + (window.rajz ? window.rajz(k) : "") + '</span><span>Új matrica!<small>' + nameOf(k) + "</small></span>";
      document.body.appendChild(e); chime();
      requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.add("on"); }); });
      setTimeout(function () { e.classList.remove("on"); setTimeout(function () { e.remove(); }, 700); }, 2800);
    });
  }

  // egy kör vége: statisztika + (ha jár) új matrica. quiet: csendben kerül az albumba (pl. esti játék végén)
  window.GYJ_win = function (opt) {
    opt = opt || {};
    bump(opt.game || game, 0, 1);
    var k = award(false);
    if (k && !opt.quiet) setTimeout(function () { show(k); }, opt.delay == null ? 900 : opt.delay);
    return k;
  };
  window.GYJ_STICKERS = { pages: PAGES, all: ALL, name: nameOf, album: album, day: day, stat: stat, award: award };

  // közös készletre épülő játékok: a „Tovább” gomb megjelenése = a kör vége
  function watchNext() {
    var n = document.getElementById("next"); if (!n || !window.KIT) return;
    var was = n.hidden;
    new MutationObserver(function () { var h = n.hidden; if (was && !h) window.GYJ_win(); was = h; }).observe(n, { attributes: true, attributeFilter: ["hidden"] });
  }
  if (game) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchNext); else watchNext(); }
})();
