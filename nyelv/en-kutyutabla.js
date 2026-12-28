// Kütyütábla angol szövegei
GYJ_EN({
  "Kütyütábla: fa tábla kapcsolóval, csengővel, tekerővel, cipzárral, kis ajtóval és lámpával. Szabad, nyugodt ok-okozat játék 1–4 éveseknek, pontozás nélkül.": "Busy Board: a wooden board with a switch, a bell, a crank, a zip, a little door and a light. Free, calm cause-and-effect play for ages 1–4, with no scores.",
  "Kütyütábla: nyomkodd, húzd és tekerd a kütyüket": "Busy Board: press, pull and turn the gadgets", "Következő tábla": "Next board", "Ház": "House", "Autó": "Car", "Állatok": "Animals",
  "Villanykapcsoló és lámpa": "Light switch and lamp", "Kapcsold fel a lámpát!": "Switch on the light!", "Világos!": "Light!", "Sötét!": "Dark!",
  "Csengő": "Bell", "Csengess!": "Ring the bell!", "Tekerő gomb színes koronggal": "Crank with a colourful disc", "Tekerd körbe!": "Turn it round!", "Körbe!": "Round and round!",
  "Kis ajtó retesszel": "Little door with a latch", "Húzd el a reteszt!": "Slide the latch!", "Kukucs!": "Peekaboo!", "Cipzár": "Zip", "Húzd le a cipzárt!": "Pull the zip down!",
  "Kukucs! Egy csillag!": "Peekaboo! A star!", "Csillag!": "A star!", "Golyós számoló": "Abacus", "Húzd át a golyókat!": "Slide the beads across!",
  "Színes nyomógombok": "Colourful push buttons", "Nyomd meg a gombokat!": "Press the buttons!", "Kormány dudával": "Steering wheel with a horn", "Dudálj egyet!": "Honk the horn!", "Tütü!": "Beep beep!",
  "Lakat kulccsal": "Padlock with a key", "Fordítsd el a kulcsot!": "Turn the key!", "Kinyílt!": "It's open!", "Bezárva!": "Locked!",
  "Óra mutatóval": "Clock with a hand", "Forgasd a mutatót!": "Turn the hand!", "Közlekedési lámpa": "Traffic light", "Melyik lámpa világítson?": "Which light should shine?",
  "Mindent kipróbáltál! Lapozz, ott is vannak kütyük!": "You've tried everything! Turn the page, there are more gadgets!", "Mindent kipróbáltál! Ügyes vagy!": "You've tried everything! Well done!",
  "Kütyütábla! Nyomd meg, húzd el, tekerd körbe! Mit csinálnak a kütyük?": "Busy board! Press, pull, turn! What do the gadgets do?", "Kütyütábla! Nyomd meg, húzd el, tekerd!": "Busy board! Press, pull, turn!"
});
GYJ_EN.re([
  [/^(Tizenkettő|Egy|Kettő|Három|Négy|Öt|Hat|Hét|Nyolc|Kilenc|Tíz|Tizenegy) óra\.$/, function (_, h) { var n = { "Tizenkettő": "Twelve", "Egy": "One", "Kettő": "Two", "Három": "Three", "Négy": "Four", "Öt": "Five", "Hat": "Six", "Hét": "Seven", "Nyolc": "Eight", "Kilenc": "Nine", "Tíz": "Ten", "Tizenegy": "Eleven" }; return n[h] + " o'clock."; }],
  [/^Zöld, mehetünk!$/, "Green, let's go!"], [/^Piros, állj!$/, "Red, stop!"], [/^Sárga!$/, "Yellow!"]
]);
(function () {
  var M = { "a lámpa kapcsolója": "the light switch", "a csengő": "the bell", "a tekerő": "the crank", "a kis ajtó": "the little door", "a cipzár": "the zip", "a golyós számoló": "the abacus", "a színes gombok": "the colourful buttons", "a kormány": "the steering wheel", "a lakat": "the padlock", "az óra": "the clock", "a közlekedési lámpa": "the traffic light" };
  GYJ_EN({ "Megvan!": "Found it!", "Mindet megtaláltad!": "You found them all!", "Ügyes vagy!": "Well done!", "Ügyes!": "Well done!" });
  GYJ_EN.re([[/^Hol van (.+)\?$/, function (_, x) { return "Where " + (/gombok/.test(x) ? "are " : "is ") + (M[x] || x) + "?"; }]]);
})();
