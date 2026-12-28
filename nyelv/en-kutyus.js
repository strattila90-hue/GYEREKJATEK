// Hol táncol a kutyus? angol szövegei
GYJ_EN({
  "Hol táncol a kutyus?": "Where's the Dancing Dog?",
  "Hol táncol a kutyus? Kézzel festett városban és tájban kell megtalálni a schrammli zenére táncoló három kutyust: egy nagyot, egy közepeset és egy nagyon kicsit.": "Where's the Dancing Dog? Find the three dogs dancing to cheerful Viennese folk music in a hand-painted town or landscape: a big one, a middle-sized one and a very small one.",
  "Hol táncol a kutyus? Keresd meg a táncoló kutyust": "Where's the Dancing Dog? Find the dancing dog",
  "A képen három kutyus táncol: egy nagy, egy közepes és egy egészen pici. Keresd meg mindet!": "Three dogs are dancing in the picture: a big one, a middle-sized one and a tiny one. Find them all!",
  "Hol táncol a kutyus? Keresd meg mind a három táncoló kutyust": "Where's the Dancing Dog? Find all three dancing dogs",
  "Festett kép": "Painted picture", "Festett kép sok mindennel": "A painted picture full of things", "Táncoló kutyus": "Dancing dog", "Következő kép": "Next picture",
  "város": "town", "falu": "village", "park": "park", "hegyek": "mountains",
  "Hol táncol a kutyus? Figyeld, melyik mozog! Hallgasd, honnan szól a zene!": "Where is the dog dancing? Watch which one moves! Listen to where the music comes from!",
  "Hol táncol a kutyus? Keresd meg!": "Where is the dog dancing? Find it!", "Hol táncol most a kutyus?": "Where is the dog dancing now?",
  "Itt valahol táncol egy!": "One is dancing somewhere around here!", "Nézd meg itt jobban!": "Look closer here!",
  "Három kutyus táncol a képen: egy nagy, egy közepes és egy egészen pici. Keresd meg mindet!": "Three dogs are dancing in the picture: a big one, a middle-sized one and a tiny one. Find them all!",
  "pálya": "level", "12 pálya van": "There are 12 levels", "Hurrá! Végigjártad mind a 12 pályát!": "Hooray! You finished all 12 levels!",
  "Hol táncolnak most a kutyusok?": "Where are the dogs dancing now?",
  "Megvan a nagy kutyus! Még kettő táncol valahol.": "You found the big dog! Two more are dancing somewhere.", "Megvan a közepes kutyus! Még kettő táncol valahol.": "You found the middle-sized dog! Two more are dancing somewhere.", "Megvan a pici kutyus! Még kettő táncol valahol.": "You found the tiny dog! Two more are dancing somewhere.",
  "Megvan a nagy kutyus! Már csak egy van hátra!": "You found the big dog! Just one more to go!", "Megvan a közepes kutyus! Már csak egy van hátra!": "You found the middle-sized dog! Just one more to go!", "Megvan a pici kutyus! Már csak egy van hátra!": "You found the tiny dog! Just one more to go!",
  "Két ujjal nagyíthatod a képet!": "You can zoom in on the picture with two fingers!", "Hurrá! Megtaláltad mind a három táncoló kutyust!": "Hooray! You found all three dancing dogs!", "Ügyes! Megvan mind a három kutyus!": "Well done! You found all three dogs!"
});
GYJ_EN.re([
  [/^(\d+)\. pálya\. Hol táncolnak most a kutyusok\?$/, "Level $1. Where are the dogs dancing now?"],
  [/^Festett kép: (.+)$/, function (_, n) { return "Painted picture: " + window.GYJ_t(n); }]
]);
GYJ_EN({ "És hová gurult a labdánk? Azt is megtalálod?": "And where did our ball roll? Can you find that too?", "Megvan a labda! Köszönik a kutyusok!": "You found the ball! The doggies say thank you!" });
