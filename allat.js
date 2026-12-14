// Gyerekjáték – közös, saját rajzolású állatfigurák (Állatkórház, Fürdetés, Állatzenekar).
// ALLAT.svg(faj, hangulat, extra) → SVG szöveg (viewBox 0 0 200 230). A fej középpontja (100,84), a test (100,182).
// faj: maci, nyuszi, cica, malac, kutya; hangulat: happy, ok, sad, ah (nyitott száj), sleep, oo (csodálkozó);
// extra: { hot: lázas pirosság + verejték, body: false (csak fej), cls: plusz osztály }.
(function () {
  var INK = "#4a3b2f";
  var K = {
    maci: { n: "Maci", c: "#c98a55", c2: "#f0cfa2", in: "#e7a77a" },
    nyuszi: { n: "Nyuszi", c: "#ece4da", c2: "#fffaf3", in: "#f4b6bf" },
    cica: { n: "Cica", c: "#f2a35b", c2: "#fde3c4", in: "#f4b6bf" },
    malac: { n: "Malac", c: "#f5b3bf", c2: "#fbd7dd", in: "#e98c9c" },
    kutya: { n: "Kutya", c: "#e5c08f", c2: "#fbeedb", in: "#c58f5c" }
  };
  function ears(k, p) {
    var s = ' stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    switch (k) {
      case "nyuszi": return '<path d="M62 52C48 10 56-8 70-6c14 2 18 26 14 52z" fill="' + p.c + '"' + s + '/><path d="M138 52c14-42 6-60-8-58-14 2-18 26-14 52z" fill="' + p.c + '"' + s + '/><path d="M68 44c-8-26-4-38 2-38s8 16 6 38z" fill="' + p.in + '"/><path d="M132 44c8-26 4-38-2-38s-8 16-6 38z" fill="' + p.in + '"/>';
      case "cica": return '<path d="M48 56L54 12 92 38z" fill="' + p.c + '"' + s + '/><path d="M152 56l-6-44-38 26z" fill="' + p.c + '"' + s + '/><path d="M58 44l3-20 18 13z" fill="' + p.in + '"/><path d="M142 44l-3-20-18 13z" fill="' + p.in + '"/>';
      case "malac": return '<path d="M52 52L50 18 86 34z" fill="' + p.c + '"' + s + '/><path d="M148 52l2-34-36 16z" fill="' + p.c + '"' + s + '/>';
      case "kutya": return '<path d="M52 42c-22 4-28 40-14 62 8 10 18 4 20-8l6-46z" fill="#b98652"' + s + '/><path d="M148 42c22 4 28 40 14 62-8 10-18 4-20-8l-6-46z" fill="#b98652"' + s + '/>';
      default: return '<circle cx="54" cy="40" r="20" fill="' + p.c + '"' + s + '/><circle cx="146" cy="40" r="20" fill="' + p.c + '"' + s + '/><circle cx="54" cy="40" r="10" fill="' + p.in + '"/><circle cx="146" cy="40" r="10" fill="' + p.in + '"/>';
    }
  }
  function face(k, m, p, hot) {
    var h = "";
    // szemek
    if (m === "sleep") h += '<path d="M66 80q10 8 20 0M114 80q10 8 20 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    else if (m === "happy") h += '<path d="M66 82q10-12 20 0M114 82q10-12 20 0" fill="none" stroke="' + INK + '" stroke-width="5.5" stroke-linecap="round"/>';
    else { var ey = m === "oo" ? 9 : 8; h += '<ellipse cx="76" cy="80" rx="7.5" ry="' + ey + '" fill="' + INK + '"/><ellipse cx="124" cy="80" rx="7.5" ry="' + ey + '" fill="' + INK + '"/><circle cx="79" cy="77" r="2.6" fill="#fff"/><circle cx="127" cy="77" r="2.6" fill="#fff"/>'; }
    if (m === "sad") h += '<path d="M62 70l18-6M138 70l-18-6" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    // pofi
    var ck = hot ? "#ff7a72" : "#f59b9b", co = hot ? 0.85 : 0.45;
    h += '<ellipse cx="58" cy="100" rx="12" ry="8" fill="' + ck + '" opacity="' + co + '"/><ellipse cx="142" cy="100" rx="12" ry="8" fill="' + ck + '" opacity="' + co + '"/>';
    // orr / ormány
    if (k === "malac") h += '<ellipse cx="100" cy="100" rx="20" ry="14" fill="' + p.in + '" stroke="' + INK + '" stroke-width="4.5"/><ellipse cx="93" cy="100" rx="3.5" ry="5" fill="' + INK + '"/><ellipse cx="107" cy="100" rx="3.5" ry="5" fill="' + INK + '"/>';
    else { h += '<ellipse cx="100" cy="102" rx="26" ry="19" fill="' + p.c2 + '"/><path d="M92 94h16l-8 8z" fill="' + INK + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'; }
    if (k === "cica") h += '<path d="M60 102l-26-4M60 108l-24 4M140 102l26-4M140 108l24 4" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    // száj
    var my = k === "malac" ? 120 : 110;
    if (m === "ah") h += '<ellipse cx="100" cy="' + (my + 8) + '" rx="13" ry="15" fill="#8a3b3b" stroke="' + INK + '" stroke-width="4.5"/><ellipse cx="100" cy="' + (my + 15) + '" rx="7" ry="5" fill="#ff8f8f"/>';
    else if (m === "sad") h += '<path d="M86 ' + (my + 10) + 'q14-12 28 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    else if (m === "oo") h += '<ellipse cx="100" cy="' + (my + 6) + '" rx="6" ry="7" fill="#8a3b3b" stroke="' + INK + '" stroke-width="4"/>';
    else if (m === "happy") h += '<path d="M84 ' + my + 'q16 18 32 0" fill="#8a3b3b" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M92 ' + (my + 7) + 'q8 5 16 0" fill="#ff8f8f"/>';
    else h += '<path d="M88 ' + my + 'q6 7 12 0q6 7 12 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    if (hot) h += '<path d="M150 46c0 0-8 10-8 15a8 8 0 0 0 16 0c0-5-8-15-8-15z" fill="#9fd4f5" stroke="' + INK + '" stroke-width="3"/>';
    if (m === "sad") h += '<path d="M66 92c0 0-5 7-5 10a5 5 0 0 0 10 0c0-3-5-10-5-10z" fill="#9fd4f5" stroke="' + INK + '" stroke-width="2.5"/>';
    return h;
  }
  function body(k, p) {
    var s = ' stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    return '<ellipse cx="100" cy="186" rx="60" ry="44" fill="' + p.c + '"' + s + '/><ellipse cx="100" cy="194" rx="34" ry="28" fill="' + p.c2 + '"/>' +
      '<ellipse cx="46" cy="176" rx="16" ry="24" transform="rotate(25 46 176)" fill="' + p.c + '"' + s + '/><ellipse cx="154" cy="176" rx="16" ry="24" transform="rotate(-25 154 176)" fill="' + p.c + '"' + s + '/>' +
      '<ellipse cx="70" cy="222" rx="22" ry="12" fill="' + p.c + '"' + s + '/><ellipse cx="130" cy="222" rx="22" ry="12" fill="' + p.c + '"' + s + '/>' +
      (k === "malac" ? '<path d="M158 200q14-4 10 8t8 4" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' : "") +
      (k === "nyuszi" ? '<circle cx="152" cy="212" r="10" fill="#fffaf3"' + s + '/>' : "");
  }
  function svg(k, m, x) {
    x = x || {}; var p = K[k] || K.maci;
    var head = ears(k, p) + '<ellipse cx="100" cy="86" rx="62" ry="56" fill="' + p.c + '" stroke="' + INK + '" stroke-width="5"/>' + (k === "kutya" ? '<ellipse cx="130" cy="66" rx="16" ry="13" fill="#b98652" opacity=".75"/>' : "") + face(k, m || "ok", p, x.hot);
    return '<svg viewBox="0 -8 200 246" class="allat ' + (x.cls || "") + '" aria-hidden="true">' + (x.body === false ? "" : '<g class="a-body">' + body(k, p) + "</g>") + '<g class="a-head">' + head + "</g></svg>";
  }
  window.ALLAT = { svg: svg, kinds: Object.keys(K), name: function (k) { return (K[k] || K.maci).n; } };
})();
