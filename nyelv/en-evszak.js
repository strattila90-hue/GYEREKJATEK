// Évszakfa angol szövegei
GYJ_EN({
  "Évszakfa": "Season Tree",
  "Évszakfa: egy fa egy éve. Tavasszal kivirágzik, nyáron almát szedünk, ősszel levelet gyűjtünk, télen hóembert építünk. Nyugodt, pontozás nélkül.": "Season Tree: one tree through the year. It blossoms in spring, we pick apples in summer, rake leaves in autumn and build a snowman in winter. Calm, no scores.",
  "Egy fa egy éve: virág, alma, levél és hó.": "A tree's year: blossom, apples, leaves and snow.",
  "Fa": "Tree", "Kérdés": "Question", "rügy": "bud", "alma": "apple", "falevél": "leaf",
  "nagy hógolyó": "big snowball", "közepes hógolyó": "medium snowball", "kicsi hógolyó": "small snowball",
  "tavasz": "spring", "nyár": "summer", "ősz": "autumn", "tél": "winter",
  "Tavasz van!": "It's spring!", "Koppints a rügyekre, és kivirágzik a fa!": "Tap the buds and the tree will blossom!", "Koppints a rügyekre!": "Tap the buds!",
  "Kivirágzott a fa!": "The tree is in bloom!",
  "Nyár van!": "It's summer!", "Szedd le az almákat a kosárba!": "Pick the apples into the basket!", "Tedd az almákat a kosárba!": "Put the apples in the basket!",
  "Tele a kosár!": "The basket is full!",
  "Ősz van!": "It's autumn!", "Lehullanak a levelek.": "The leaves are falling.", "Gyűjtsd kupacba a leveleket!": "Rake the leaves into a pile!",
  "Nézd!": "Look!", "Egy sün bújt a levelek alá.": "A hedgehog crept under the leaves.", "Ott alszik majd télen.": "It will sleep there all winter.",
  "Tél van!": "It's winter!", "Építsünk hóembert!": "Let's build a snowman!", "Kezdd a legnagyobb hógolyóval!": "Start with the biggest snowball!",
  "Most a közepeset!": "Now the medium one!", "És a legkisebbet a tetejére!": "And the smallest on top!", "Előbb a legnagyobbat!": "The biggest one first!",
  "Kész a hóember!": "The snowman is ready!", "Répa az orra.": "He has a carrot nose.",
  "Hmm.": "Hmm.", "Nézd meg a kereket!": "Look at the wheel!", "Igen!": "Yes!",
  "Körbeért az év!": "The year has come full circle!", "Ügyes voltál!": "Well done!"
});
(function () {
  var N = { "két": "two", "három": "three", "négy": "four", "öt": "five" };
  var S = { "tavasz": "spring", "nyár": "summer", "ősz": "autumn", "tél": "winter" };
  GYJ_EN.re([
    [/^Szedj (\S+) almát a kosárba!$/, function (_, n) { return "Pick " + (N[n] || n) + " apples into the basket!"; }],
    [/^Pont (\S+) alma van a kosárban!$/, function (_, n) { return "Exactly " + (N[n] || n) + " apples in the basket!"; }],
    [/^Mi jön az? (\S+) után\?$/, function (_, s) { return "What comes after " + (S[s] || s) + "?"; }],
    [/^Az? (\S+) után az? (\S+) jön\.$/, function (_, a, b) { return "After " + (S[a] || a) + " comes " + (S[b] || b) + "."; }]
  ]);
})();
GYJ_EN({ "tulipán": "tulip", "csibe": "chick", "napszemüveg": "sunglasses", "dinnye": "watermelon", "eper": "strawberry", "makk": "acorn", "gomba": "mushroom", "hópehely": "snowflake", "meleg sapka": "warm hat",
  "Tulipán.": "Tulip.", "Csibe.": "Chick.", "Napszemüveg.": "Sunglasses.", "Dinnye.": "Watermelon.", "Eper.": "Strawberry.", "Falevél.": "Leaf.", "Makk.": "Acorn.", "Gomba.": "Mushroom.", "Hópehely.": "Snowflake.", "Meleg sapka.": "Warm hat." });
GYJ_EN.re([[/^Mi illik ehhez: (.+)\?$/, function (_, s) { return "What goes with " + window.GYJ_t(s) + "?"; }]]);
