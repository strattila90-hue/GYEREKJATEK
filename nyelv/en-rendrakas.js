// Rendrakás angol szövegei
GYJ_EN({
  "Rendrakás: tegyél rendet a napfényes gyerekszobában! A gyümölcs a kosárba, a játék a ládába, a ruha a fiókba kerül. Csoportosítás 3–7 éveseknek, pontozás nélkül.": "Tidy Up: tidy the sunny playroom! Fruit goes in the basket, toys in the chest, clothes in the drawer. Sorting for ages 3–7, with no scores.",
  "Rendrakás: tedd a tárgyakat a helyükre": "Tidy Up: put things where they belong", "Tárolók": "Storage", "Szétszórt tárgyak": "Scattered things",
  "gyümölcskosár": "fruit basket", "játékláda": "toy chest", "ruhásfiók": "clothes drawer", "könyvespolc": "bookshelf", "zöldségesláda": "vegetable crate", "szerszámosláda": "toolbox",
  "Ez egy könyv. Hová tesszük a könyveket?": "This is a book. Where do the books go?",
  "Rend van! Ragyog a szoba!": "All tidy! The room is sparkling!", "Ügyes vagy! Minden a helyére került.": "Well done! Everything is in its place.",
  "Hurrá! Tiszta a szoba, mindenki mosolyog!": "Hooray! The room is clean, everyone is smiling!", "Megint rendetlenség lett! Rakjunk rendet!": "It's messy again! Let's tidy up!",
  "Újabb kupac! Mi hová kerül?": "Another pile! What goes where?",
  "Rakjunk rendet! Minden tárgyat a helyére: a gyümölcsöt a kosárba, a játékot a ládába. Húzd vagy koppints!": "Let's tidy up! Everything in its place: fruit in the basket, toys in the chest. Drag or tap!",
  "Rakjunk rendet! Húzd a tárgyat a helyére! Koppinthatsz is: előbb a tárgyra, aztán a tárolóra.": "Let's tidy up! Drag each thing to its place! You can tap too: first the thing, then where it goes."
});
(function () {
  var IT = { alma: "apple", "körte": "pear", "banán": "banana", "szőlő": "grapes", eper: "strawberry", dinnye: "melon", labda: "ball", lufi: "balloon", "autó": "car", vonat: "train", maci: "teddy bear", roller: "scooter", "gitár": "guitar",
    "póló": "T-shirt", "nadrág": "trousers", zokni: "sock", sapka: "hat", "cipő": "shoe", "mesekönyv": "storybook", "képeskönyv": "picture book", "piros könyv": "red book", "kék könyv": "blue book",
    "répa": "carrot", brokkoli: "broccoli", paradicsom: "tomato", paprika: "pepper", "kalapács": "hammer", "csavarhúzó": "screwdriver", csavarkulcs: "spanner" };
  var CAT = { "gyümölcs": ["a fruit", "the fruit", "in the fruit basket"], "játék": ["a toy", "the toys", "in the toy chest"], ruha: ["clothing", "the clothes", "in the clothes drawer"], "könyv": ["a book", "the books", "on the bookshelf"], "zöldség": ["a vegetable", "the vegetables", "in the vegetable crate"], "szerszám": ["a tool", "the tools", "in the toolbox"] };
  var BIN = { "gyümölcskosár": "fruit basket", "játékláda": "toy chest", "ruhásfiók": "clothes drawer", "könyvespolc": "bookshelf", "zöldségesláda": "vegetable crate", "szerszámosláda": "toolbox" };
  var it = function (n) { return IT[n.toLowerCase()] || n; };
  var N = "(alma|körte|banán|szőlő|eper|dinnye|labda|lufi|autó|vonat|maci|roller|gitár|póló|nadrág|zokni|sapka|cipő|mesekönyv|képeskönyv|piros könyv|kék könyv|répa|brokkoli|paradicsom|paprika|kalapács|csavarhúzó|csavarkulcs)";
  var K = "(gyümölcs|játék|ruha|könyv|zöldség|szerszám)";
  GYJ_EN.re([
    [new RegExp("^Az? " + N + " a könyvespolcra megy, a többi könyv mellé!$", "i"), function (_, n) { return "The " + it(n) + " goes on the bookshelf, next to the other books!"; }],
    [new RegExp("^Az? " + N + " " + K + ", .+ megy!$", "i"), function (_, n, k) { return "The " + it(n) + " is " + CAT[k][0] + ", it goes " + CAT[k][2] + "!"; }],
    [new RegExp("^Az? " + N + " " + K + "\\. Hová tesszük .+\\?$", "i"), function (_, n, k) { return "The " + it(n) + " is " + CAT[k][0] + ". Where do " + CAT[k][1] + " go?"; }],
    [/^Ez a (.+)\.$/, function (_, b) { return BIN[b] ? "This is the " + BIN[b] + "." : _; }],
    [new RegExp("^Hová kerül az? " + N + "\\?$", "i"), function (_, n) { return "Where does the " + it(n) + " go?"; }]
  ]);
})();
GYJ_EN({ "póló": "T-shirt", "nadrág": "trousers", "könyv": "book", "cipő": "shoe", "képeskönyv": "picture book" });
(function () {
  var C = { piros: "red", "sárga": "yellow", "zöld": "green", "kék": "blue" }, IT = { alma: "apple", eper: "strawberry", paradicsom: "tomato", "könyv": "book", "banán": "banana", csillag: "star", paprika: "pepper", napocska: "sun", brokkoli: "broccoli", "béka": "frog", "cipő": "shoe", "képeskönyv": "picture book", "póló": "T-shirt", "nadrág": "trousers", "bálna": "whale" };
  var it = function (n) { return IT[n] || n; };
  GYJ_EN({ "Most szín szerint! Mindent az ugyanolyan színű kosárba!": "Now by colour! Everything goes into the basket of the same colour!" });
  GYJ_EN.re([
    [/^(piros|sárga|zöld|kék) kosár$/, function (_, c) { return C[c] + " basket"; }],
    [/^Ez a (piros|sárga|zöld|kék) kosár\.$/, function (_, c) { return "This is the " + C[c] + " basket."; }],
    [/^Az? (\S+) (piros|sárga|zöld|kék), a \S+ kosárba megy!$/i, function (_, n, c) { return "The " + it(n) + " is " + C[c] + ", it goes in the " + C[c] + " basket!"; }],
    [/^Az? (\S+) (piros|sárga|zöld|kék)\.( Hová tesszük .+)?$/i, function (_, n, c, r) { return "The " + it(n) + " is " + C[c] + "." + (r ? " Where do the " + C[c] + " things go?" : ""); }],
    [/^Hová tesszük a (piros|sárga|zöld|kék) dolgokat\?$/, function (_, c) { return "Where do the " + C[c] + " things go?"; }],
    [/^Hová kerül a (napocska|béka|bálna|csillag|könyv)\?$/i, function (_, n) { return "Where does the " + it(n) + " go?"; }]
  ]);
})();
