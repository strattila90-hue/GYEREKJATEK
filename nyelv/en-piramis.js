// Gyűrűpiramis angol szövegei
GYJ_EN({
  "Gyűrűpiramis: fűzd fel a színes gyűrűket a rúdra a legnagyobbtól a legkisebbig. Méret szerinti sorba rendezés 2–7 éveseknek, pontozás nélkül.": "Ring Stack: put the colourful rings on the pole from the biggest to the smallest. Ordering by size for ages 2–7, with no scores.",
  "Gyűrűpiramis: fűzd fel a gyűrűket a legnagyobbtól a legkisebbig": "Ring Stack: stack the rings from the biggest to the smallest",
  "A piramis rúdja": "The pyramid pole", "gyűrű": "ring",
  "Most fordítva! Rakd sorba a polcon a gyűrűket: a legkisebbtől a legnagyobbig!": "Now the other way round! Line up the rings on the shelf, from the smallest to the biggest!",
  "Most minden gyűrű egyforma színű. Csak a méretük segít! Kezdd a legnagyobbal!": "Now all the rings are the same colour. Only their size helps! Start with the biggest!",
  "Építsünk piramist! Alulra a legnagyobb gyűrű kerül.": "Let's build a pyramid! The biggest ring goes at the bottom.",
  "Építsünk piramist! Először a legnagyobb gyűrű kell. Húzd a rúdra, vagy koppints rá!": "Let's build a pyramid! First we need the biggest ring. Drag it onto the pole, or tap it!",
  "Ez túl kicsi még. Keressük a legnagyobbat!": "That one's too small for now. Let's find the biggest!",
  "Ez nagyobb, mint ami már fent van. Nem fér rá!": "That's bigger than the one already on. It won't fit!",
  "Ez túl nagy még. Keressük a legkisebbet!": "That one's too big for now. Let's find the smallest!",
  "Most jöhet a fejecske! Tedd a tetejére!": "Now the little head! Put it on top!",
  "Én a végén jövök! Előbb a gyűrűk. Melyik a legnagyobb?": "I come last! Rings first. Which one is the biggest?",
  "Kész a piramis! Ügyes vagy!": "The pyramid is finished! Well done!", "Hurrá, kész a torony! Szép munka!": "Hooray, the tower is finished! Nice work!",
  "Nagyon szép piramis! Ügyes vagy!": "A really lovely pyramid! Well done!", "Ügyes vagy! A legkisebbtől a legnagyobbig, szép sorban!": "Well done! From the smallest to the biggest, all in order!",
  "Tedd fel a fejecskét a tetejére!": "Put the little head on top!", "Melyik a legkisebb gyűrű?": "Which ring is the smallest?",
  "Melyik a következő? A legnagyobb, ami még lent van.": "Which one is next? The biggest one still down there.", "Melyik a legnagyobb gyűrű?": "Which ring is the biggest?"
});
(function () {
  var C = { piros: "red", "sárga": "yellow", "zöld": "green", "türkiz": "turquoise", "kék": "blue", lila: "purple", "narancssárga": "orange" };
  GYJ_EN({ "kis minta": "little model", "Rakd fel a gyűrűket úgy, mint a kis képen! Alulról kezdd!": "Stack the rings just like in the little picture! Start from the bottom!", "Nézd meg a kis képet! Melyik szín jön?": "Look at the little picture! Which colour comes next?", "Én a végén jövök! Előbb a gyűrűk.": "I come last! Rings first." });
  GYJ_EN.re([[/^Nézd meg a kis képet! Most a (\S+) jön\.$/, function (_, c) { return "Look at the little picture! Now comes the " + (C[c] || c) + " one."; }], [/^Most a (\S+) jön\.$/, function (_, c) { return "Now comes the " + (C[c] || c) + " one."; }]]);
})();
