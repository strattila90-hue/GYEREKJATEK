// Gyerekjáték – a csempék és a játékok kezdőlapjának képe: előre megfestett hatter/cs-<játék>.webp (tests/festo/csempe-kepek.js készíti).
// Kész kép, nem futás közben rajzolt SVG: gyorsabban nyílik a kezdőlap, és alig kell memória.
(function () {
  var s = document.currentScript, root = s ? s.src.replace(/csempek\.js.*$/, "") : "../";
  window.CSEMPE = {};
  ("ceruza kutyus korhaz zenekar evszak furdes macik rendrakas piramis kirako kutyutabla cica hernyo katica feed-seed tukorto arnyek szamolo minta parkereso " +
    "brekike jo-ejt konyha kigyo dalos-kert ugri-beka grimasz-baba szin-forma").split(" ").forEach(function (k) {
    window.CSEMPE[k] = '<img src="' + root + "hatter/cs-" + k + '.webp" alt="" width="640" height="400" decoding="async" draggable="false">';
  });
})();
