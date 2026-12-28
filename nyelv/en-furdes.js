// Fürdetés angol szövegei
GYJ_EN({
  "Fürdetés: esti fürdetős játék. Engedj vizet, szappanozd be az állatkát, öblítsd le, és töröld szárazra. Nyugodt, pontozás nélkül.": "Bath Time: a bedtime bath game. Run the water, soap up the little animal, rinse it and towel it dry. Calm, no scores.",
  "Fürdőszoba": "Bathroom", "Kád": "Bathtub", "Csap": "Tap", "Fürdőpolc": "Bath shelf", "gumikacsa": "rubber duck",
  "Szappan": "Soap", "Sampon": "Shampoo", "Zuhany": "Shower", "Törölköző": "Towel",
  "szappan": "soap", "sampon": "shampoo", "zuhany": "shower", "törölköző": "towel",
  "Maci": "Bear", "Nyuszi": "Bunny", "Cica": "Kitty", "Malac": "Piglet", "Kutya": "Puppy",
  "Engedj vizet, szappanozd be, öblítsd le, és töröld szárazra!": "Run the water, soap up, rinse and towel dry!",
  "Engedjünk vizet a kádba!": "Let's run the bath!", "Koppints a csapra!": "Tap the tap!",
  "Előbb engedjünk vizet!": "First let's run the water!",
  "Kész a fürdővíz.": "The bath is ready.", "Jó meleg!": "Nice and warm!",
  "Szappanozd be!": "Soap it up!", "Koppints a szappanra, és dörzsöld az ujjaddal!": "Tap the soap and rub with your finger!",
  "Dörzsöld az ujjaddal!": "Rub with your finger!", "Dörzsöld meg a fejét!": "Rub its head!",
  "De habos!": "So foamy!", "Hihi, csiklandoz!": "Hee hee, that tickles!", "Habos a feje!": "Foamy head!", "Hihi!": "Hee hee!",
  "Most a haját mossuk!": "Now let's wash its hair!", "Koppints a samponra!": "Tap the shampoo!",
  "Öblítsük le!": "Let's rinse!", "Koppints a zuhanyra!": "Tap the shower!", "Lemostuk a habot!": "All the foam is gone!",
  "Szárítsuk meg!": "Let's dry off!", "Koppints a törölközőre!": "Tap the towel!",
  "Tiszta és illatos!": "Clean and sweet-smelling!", "Köszönöm!": "Thank you!"
});
(function () {
  var ACC = { "a macit": "the bear", "a nyuszit": "the bunny", "a cicát": "the kitty", "a malacot": "the piglet", "a kutyát": "the puppy" };
  var N = { "két": "two", "kettő": "two", "három": "three", "négy": "four", "öt": "five" };
  GYJ_EN.re([
    [/^Fürdessük meg (a \S+)! (.+)$/, function (_, a, r) { return "Let's give " + (ACC[a] || a) + " a bath! " + GYJ_t(r); }],
    [/^Tedd (a \S+) a kádba!$/, function (_, a) { return "Put " + (ACC[a] || a) + " in the tub!"; }],
    [/^Tegyél (\S+) kacsát a vízbe!$/, function (_, n) { return "Put " + (N[n] || n) + " ducks in the water!"; }],
    [/^Pont (\S+) kacsa úszik!$/, function (_, n) { return "Exactly " + (N[n] || n) + " ducks are swimming!"; }],
    [/^Előbb: (.+)\.$/, function (_, x) { return "First: the " + GYJ_t(x) + "."; }]
  ]);
})();
GYJ_EN({ "Fogkefe": "Toothbrush", "fogkefe": "toothbrush", "Most a fogmosás jön!": "Now it's time to brush teeth!", "Koppints a fogkefére!": "Tap the toothbrush!", "Nagyra nyitja a száját!": "Mouth wide open!", "Fel-le, fel-le!": "Up and down, up and down!", "Csillog-villog a foga!": "Sparkling clean teeth!" });
