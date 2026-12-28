// Cicajelmez angol szövegei
GYJ_EN({
  "Miaú!": "Meow!", "A cicának öltözött gyerek": "The child dressed up as a kitty", "Cicapolc": "Kitty shelf", "vörös": "ginger", "csíkos": "stripy", "foltos": "patchy", "sima": "plain",
  "Most milyen cica vagyok?": "What kind of kitty am I now?",
  "Cicának öltöztem! Melyik cica ruháját vettem fel? Nézd meg a színét, a mintáját és a nyakörvét is!": "I dressed up as a kitty! Whose outfit am I wearing? Look at the colour, the pattern and the collar too!",
  "Cicának öltöztem! Melyik cica ruháját vettem fel? Koppints rá!": "I dressed up as a kitty! Whose outfit am I wearing? Tap it!"
});
(function () {
  var T = function (x) { return window.GYJ_t(x); };
  var C = { fekete: "black", "szürke": "grey", "vörös": "ginger", barna: "brown", "fehér": "white", "csíkos": "stripy", foltos: "patchy", piros: "red", "kék": "blue", "sárga": "yellow", "zöld": "green" };
  var c = function (w) { return C[w.toLowerCase()] || w; };
  // "fekete, csíkos cica, piros nyakörvvel" → "black, stripy kitty with a red collar"
  var desc = function (d) { var m = d.match(/^(.+?) cica(?:, (\S+) nyakörvvel)?$/i); if (!m) return d; return m[1].split(", ").map(c).join(", ") + " kitty" + (m[2] ? " with a " + c(m[2]) + " collar" : ""); };
  GYJ_EN.re([
    [/^Ez a cica (\S+)\. Az én ruhám (\S+)\.$/, function (_, a, b) { return "This kitty is " + c(a) + ". My outfit is " + c(b) + "."; }],
    [/^Ennek a cicának nincs mintája\. Az én ruhám (\S+)\.$/, function (_, b) { return "This kitty has no pattern. My outfit is " + c(b) + "."; }],
    [/^Ez a cica (\S+)\. Az én ruhámon nincs minta\.$/, function (_, a) { return "This kitty is " + c(a) + ". My outfit has no pattern."; }],
    [/^Ennek a cicának (\S+) a nyakörve\. Az enyém (\S+)\.$/, function (_, a, b) { return "This kitty's collar is " + c(a) + ". Mine is " + c(b) + "."; }],
    [/^Igen! (.+)! Miaú!$/, function (_, d) { var e = desc(d.toLowerCase()); return "Yes! " + e[0].toUpperCase() + e.slice(1) + "! Meow!"; }],
    [/^(.+? cica(?:, \S+ nyakörvvel)?)$/i, function (_, d) { return desc(d); }]
  ]);
})();
GYJ_EN({ "Cicajelmez: melyik cica ruháját vette fel a gyerek?": "Kitty Costume: whose outfit is the child wearing?" });
GYJ_EN({ "Nézd meg jól a ruhámat, mert elbújok!": "Take a good look at my outfit, because I'm going to hide!", "Emlékszel?": "Do you remember?", "Melyik cica voltam?": "Which kitty was I?" });
