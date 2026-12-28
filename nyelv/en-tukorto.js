// Tükörtó angol szövegei
GYJ_EN({
  "A tó elfelejtette a tükörképeket. Add vissza neki!": "The lake forgot its reflections. Give them back!",
  "Tükörtó: add vissza a tónak a tükörképeket! Saját, nyugodt térlátás-fejlesztő játék.": "Mirror Lake: give the lake back its reflections! A calm game for spatial thinking.",
  "Tükörtó: add vissza a tónak a tükörképeket": "Mirror Lake: give the lake back its reflections", "Tópart": "Lakeside", "Tó": "Lake", "Tükörképek": "Reflections",
  "falu": "village", "kikötő": "harbour", "hegyek": "mountains", "este": "evening", "kert": "garden", "napocska": "little sun",
  "Hová kerül a tükörkép? Pont alá, ugyanolyan messze a víztől!": "Where does the reflection go? Right underneath, just as far from the water!",
  "Add vissza a tónak a tükörképeket!": "Give the lake back its reflections!", "Ez nincs a parton!": "That's not on the shore!",
  "Ügyes! Tükörsima lett a tó.": "Well done! The lake is as smooth as a mirror.", "Nézd, a tó újra mindent lát!": "Look, the lake can see everything again!",
  "Köszönöm! Most már a tó is tudja, mi van a parton.": "Thank you! Now the lake knows what's on the shore too."
});
GYJ_EN.re([
  [/^(.+) tükörképe helye$/, function (_, n) { return "place for the " + window.GYJ_t(n) + "'s reflection"; }],
  [/^(.+) tükörképe$/, function (_, n) { return "the " + window.GYJ_t(n) + "'s reflection"; }]
]);
GYJ_EN({ "A tó összekevert valamit! Melyik tükörkép nem jó?": "The lake has mixed something up! Which reflection is wrong?", "Megtaláltad! Melyik való oda?": "You found it! Which one belongs there?" });
