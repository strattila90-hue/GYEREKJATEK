// Számoló Mókus angol szövegei
GYJ_EN({
  "Számoló Mókus: tegyél annyi makkot a kosárba, amennyit a mókus kér. Számolás játékosan.": "Counting Squirrel: put as many acorns in the basket as the squirrel asks for. Counting through play.",
  "Odaadom a mókusnak": "Give it to the squirrel", "kosár": "basket", "Tele van a kosár.": "The basket is full.", "Még üres a kosár.": "The basket is still empty."
});
(function () {
  var N = { egy: 1, "kettő": 2, "két": 2, "három": 3, "négy": 4, "öt": 5, hat: 6, "hét": 7, nyolc: 8, kilenc: 9, "tíz": 10 };
  var W = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  var F = { makkot: ["acorn", "acorns"], "gombát": ["mushroom", "mushrooms"], "almát": ["apple", "apples"], "áfonyát": ["blueberry", "blueberries"], "mogyorót": ["hazelnut", "hazelnuts"], "körtét": ["pear", "pears"], "szőlőt": ["grape", "grapes"], "répát": ["carrot", "carrots"], "banánt": ["banana", "bananas"] };
  var n = function (w) { var v = N[w.toLowerCase()]; return v == null ? w : W[v]; };
  var tail = function (rest) { return rest ? " " + window.GYJ_t(rest.trim()) : ""; };
  GYJ_EN.re([
    [/^Kérek (\S+) (\S+)!$/, function (_, a, f) { var v = N[a.toLowerCase()], x = F[f] || [f, f]; return "I'd like " + n(a) + " " + (v === 1 ? x[0] : x[1]) + "!"; }],
    [/^(\S+) meg (\S+)\. Tegyél annyit a kosárba!$/, function (_, a, b) { var s = n(a) + " and " + n(b); return s[0].toUpperCase() + s.slice(1) + ". Put that many in the basket!"; }],
    [/^Köszönöm! Pont (\S+)! Nyam!$/, function (_, a) { return "Thank you! Exactly " + n(a) + "! Yum!"; }],
    [/^Még üres a kosár\. (.+)$/, function (_, r) { return "The basket is still empty." + tail(r); }],
    [/^Ez (\S+)\. Kérek még!$/, function (_, a) { return "That's " + n(a) + ". I'd like more!"; }],
    [/^Ez (\S+)\. Kicsit sok\. Vegyél ki!$/, function (_, a) { return "That's " + n(a) + ". A bit too many. Take some out!"; }]
  ]);
})();
GYJ_EN({ "Megeszek belőle!": "I'll eat some!", "Hány maradt a kosárban?": "How many are left in the basket?" });
GYJ_EN.re([[/^(\S+) mínusz (\S+)\. Tegyél annyit a kosárba!$/, function (_, a, b) { var s = window.GYJ_t(a) + " minus " + window.GYJ_t(b); return s[0].toUpperCase() + s.slice(1) + ". Put that many in the basket!"; }]]);
