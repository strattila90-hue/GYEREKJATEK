// Tekergő angol szövegei
GYJ_EN({
  "Kicsiknek": "For little ones", "az ujjad után kúszik": "it follows your finger", "Nagyoknak": "For big kids", "színes feladatok": "colourful tasks", "Régi telefon": "Old phone", "a klasszikus kígyó": "the classic snake",
  "Tekergő gyümölcsöt eszik, és minden gyümölcs színe csíkként a testén marad. Kicsiknek: húzd az ujjad, és utánad kúszik. Nagyoknak: húzással kanyarodik, és a kért színű gyümölcsöt kell megenni. Régi telefon: nyilakkal vagy húzással, ahogy régen.": "Wiggle Snake eats fruit, and each fruit's colour stays on its body as a stripe. Little ones: move your finger and it crawls after you. Big kids: swipe to turn and eat the fruit of the colour asked for. Old phone: arrows or swipes, just like the old days.",
  "Szép volt!": "Nicely done!", "Másik játék": "Another game", "Tekergő: a kígyó gyümölcsöt eszik, kimondja a színét és nevét, és számol. Büntetés nélkül.": "Wiggle Snake: the snake eats fruit, says its colour and name, and counts. No penalties.",
  "Tekergő, a kígyó": "Wiggle the snake", "Hang be vagy ki": "Sound on or off", "Fel": "Up", "Balra": "Left", "Jobbra": "Right", "Le": "Down",
  "Virágos kert": "Flower garden", "Homokos part": "Sandy beach", "Őszi erdő": "Autumn forest", "Havas rét": "Snowy meadow",
  "Szia, én Tekergő vagyok! Húzd az ujjad, és utánad kúszom. Etess meg gyümölccsel!": "Hi, I'm Wiggle! Move your finger and I'll crawl after you. Feed me some fruit!",
  "Húzd az ujjad arra, amerre menjen!": "Move your finger where it should go!", "Bumm! Vigyázz a kőre!": "Bump! Watch out for the stone!", "Jaj, egy kő! Kerüld ki!": "Oh, a stone! Go around it!",
  "Jaj, megharaptad a farkad!": "Oops, you bit your tail!", "Ügyes vagy! Jóllaktam! Nézd, milyen színes lettem!": "Well done! I'm full! Look how colourful I am!",
  "Hurrá! Minden feladat kész! Jöhet a következő kert!": "Hooray! All tasks done! On to the next garden!", "Régi telefon! Nyilakkal vagy húzással irányíts. Ne harapd meg a farkad!": "Old phone! Steer with arrows or swipes. Don't bite your tail!",
  "Új rekord!": "New record!", "narancs": "orange", "szilva": "plum", "málna": "raspberry"
});
(function () {
  var T = function (x) { return window.GYJ_t(x); };
  var COL = "(piros|narancssárga|sárga|zöld|kék|lila|rózsaszín)", FR = "(alma|narancs|banán|körte|szilva|szőlő|málna)";
  var FRE = { alma: "apple", narancs: "orange", "banán": "banana", "körte": "pear", szilva: "plum", "szőlő": "grapes", "málna": "raspberry" };
  var pre = function (p) { return p ? T(p + "!") + " " : ""; };
  GYJ_EN.re([
    [new RegExp("^" + COL + " " + FR + "! (\\S+)\\.$", "i"), function (_, c, f, n) { return T(c) + " " + FRE[f.toLowerCase()] + "! " + T(n) + "."; }],
    [new RegExp("^" + COL + "! (\\S+)\\.$", "i"), function (_, c, n) { return T(c) + "! " + T(n) + "."; }],
    [/^(?:(.+?)! )?Egyél (\S+) gyümölcsöt!$/, function (_, p, n) { return pre(p) + "Eat " + T(n) + " pieces of fruit!"; }],
    [new RegExp("^(?:(.+?)! )?Egyél (\\S+) " + COL + " gyümölcsöt!$"), function (_, p, n, c) { return pre(p) + "Eat " + T(n) + " " + T(c) + " fruit!"; }],
    [new RegExp("^Ez " + COL + "! Most " + COL + " kell\\.$"), function (_, a, b) { return "That's " + T(a) + "! Now we need " + T(b) + "."; }],
    [/^Pont: (\d+)\s+·\s+Rekord: (\d+)$/, "Points: $1  ·  Record: $2"],
    [/^Új rekord! (\d+) pont!$/, "New record! $1 points!"], [/^(\d+) pont!$/, "$1 points!"]
  ]);
})();
GYJ_EN.re([[/^PONT (\d+)$/, "SCORE $1"], [/^REKORD (\d+)$/, "BEST $1"]]);
GYJ_EN({ "Varázscsillag! A gyümölcsök odagurulnak hozzád!": "A magic star! The fruit comes rolling to you!" });
(function () { var T = function (x) { return window.GYJ_t(x); }, C = "(piros|narancssárga|sárga|zöld|kék|lila|rózsaszín)";
  GYJ_EN.re([
    [new RegExp("^(?:(.+?)! )?Először egyél (\\S+) " + C + ", aztán (\\S+) " + C + " gyümölcsöt!$"), function (_, p, n, c, m, d) { return (p ? T(p + "!") + " " : "") + "First eat " + T(n) + " " + T(c) + " fruit, then " + T(m) + " " + T(d) + "!"; }],
    [new RegExp("^Szuper! Most jön: (\\S+) " + C + "!$"), function (_, n, c) { return "Super! Next: " + T(n) + " " + T(c) + "!"; }]
  ]); })();
