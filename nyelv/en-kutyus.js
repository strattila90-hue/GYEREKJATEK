// Hol táncol a kutyus? angol szövegei
GYJ_EN({
  "Hol táncol a kutyus?": "Where's the Dancing Dog?",
  "Hol táncol a kutyus? Kézzel festett városban és tájban kell megtalálni a schrammli zenére táncoló kutyust.": "Where's the Dancing Dog? Find the dog dancing to cheerful Viennese folk music in a hand-painted town or landscape.",
  "Hol táncol a kutyus? Keresd meg a táncoló kutyust": "Where's the Dancing Dog? Find the dancing dog",
  "Valahol a képen egy kutyus táncol a zenére. Keresd meg, és koppints rá!": "Somewhere in the picture a dog is dancing to the music. Find it and tap it!",
  "Festett kép": "Painted picture", "Festett kép sok mindennel": "A painted picture full of things", "Táncoló kutyus": "Dancing dog", "Következő kép": "Next picture",
  "város": "town", "falu": "village", "park": "park", "hegyek": "mountains",
  "Hol táncol a kutyus? Figyeld, melyik mozog! Hallgasd, honnan szól a zene!": "Where is the dog dancing? Watch which one moves! Listen to where the music comes from!",
  "Hol táncol a kutyus? Keresd meg!": "Where is the dog dancing? Find it!", "Hol táncol most a kutyus?": "Where is the dog dancing now?",
  "Zzz…": "Zzz…", "Ez nem táncol!": "Not dancing!",
  "Ez a kutyus alszik. Keresd azt, amelyik táncol!": "This dog is asleep. Look for the one that is dancing!",
  "Ez a kutyus csak nézelődik. Keresd azt, amelyik táncol!": "This dog is just looking around. Look for the one that is dancing!",
  "Itt valahol táncol!": "It's dancing somewhere around here!", "Nézd meg itt jobban!": "Look closer here!",
  "Megvan! Itt táncol a kutyus!": "Found it! Here's the dancing dog!", "Ügyes! Megtaláltad a táncoló kutyust!": "Well done! You found the dancing dog!", "Hurrá! Megvan a kutyus!": "Hooray! You found the dog!"
});
GYJ_EN.re([
  [/^Festett kép: (.+)$/, function (_, n) { return "Painted picture: " + window.GYJ_t(n); }]
]);
