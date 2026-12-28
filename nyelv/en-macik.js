// Álmos macik angol szövegei
GYJ_EN({
  "Álmos macik: esti színpárosítás 2–7 éveseknek. Vidd a pizsamás macit az ugyanolyan színű ágyba, és kapcsold le a lámpát! Pontozás nélkül.": "Sleepy Bears: bedtime colour matching for ages 2–7. Take each bear in pyjamas to the bed of the same colour, then switch off the light! No scores.",
  "Álmos macik: vidd a macit az ugyanolyan színű ágyba!": "Sleepy Bears: take the bear to the bed of the same colour!",
  "Ágyak": "Beds", "Macik": "Bears", "pöttyös": "spotty", "csíkos": "stripy", "sima": "plain", "takarós ágy": "bed with a blanket", "pizsamás maci": "bear in pyjamas", "ágy": "bed",
  "takarós ágy, benne alszik a maci": "bed with a blanket, the bear is asleep in it", "Igen!": "Yes!", "Pont jó!": "Just right!", "Jó éjt, macik!": "Good night, bears!",
  "Itt az újabb álmos macik!": "Here come more sleepy bears!",
  "Lefekvés ideje! Vidd mindegyik macit az ugyanolyan takarós ágyba! Figyeld a mintát is!": "Bedtime! Take each bear to the bed with the same blanket! Watch the pattern too!",
  "Lefekvés ideje! Vidd a macit az ugyanolyan színű ágyba!": "Bedtime! Take the bear to the bed of the same colour!"
});
(function () {
  var T = function (x) { return window.GYJ_t(x); };
  var D = function (d) { return d.split(", ").map(T).join(", "); }; // "piros, pöttyös" → "red, spotty"
  GYJ_EN.re([
    [/^Ez a takaró (.+)\. A maci pizsamája (.+)\.$/, function (_, a, b) { return "This blanket is " + D(a) + ". The bear's pyjamas are " + D(b) + "."; }],
    [/^(Igen!|Ügyes!|Pont jó!) (.+) takaró, (.+) pizsama\.$/, function (_, p, a, b) { return T(p) + " " + D(a) + " blanket, " + D(b) + " pyjamas."; }],
    [/^Melyik ágyba bújik a (.+) pizsamás maci\?$/, function (_, a) { return "Which bed does the bear in " + D(a) + " pyjamas go to?"; }]
  ]);
})();
GYJ_EN.re([
  [/^((?:[^\s,]+ )?\S+) takarós ágy(, benne alszik a maci)?$/, function (_, c, s) { return c.split(" ").map(GYJ_t).join(" ") + " blanket bed" + (s ? ", a bear is sleeping in it" : ""); }],
  [/^((?:[^\s,]+ )?\S+) pizsamás maci$/, function (_, c) { return "bear in " + c.split(" ").map(GYJ_t).join(" ") + " pyjamas"; }]
]);
(function () {
  var M = { kicsi: "small", "közepes": "medium", nagy: "big" }, T = function (x) { return window.GYJ_t(x); };
  GYJ_EN({ "Ebbe az ágyba nem fér bele.": "It doesn't fit in this bed.", "Keressünk nagyobbat!": "Let's find a bigger one!", "Ez az ágy túl nagy neki.": "This bed is too big for it.", "Keressünk kisebbet!": "Let's find a smaller one!",
    "Pont akkora ágy, amekkora a maci.": "The bed is just the bear's size.", "Minden maci akkora ágyat kér, amekkora ő maga!": "Every bear wants a bed that's its own size!" });
  GYJ_EN.re([
    [/^(kicsi|közepes|nagy), (\S+)( takarós ágy, benne alszik a maci| takarós ágy| pizsamás maci| pizsama| ágy)$/i, function (_, m, c, r) {
      var a = M[m.toLowerCase()] + " ", k = T(c); return /benne/.test(r) ? a + k + " blanket bed, a bear is sleeping in it" : /takar/.test(r) ? a + k + " blanket bed" : /maci/.test(r) ? a + "bear in " + k + " pyjamas" : /pizs/.test(r) ? a + "bear, " + k + " pyjamas" : a + k + " bed"; }],
    [/^Melyik ágyba bújik a (kicsi|közepes|nagy), (\S+) pizsamás maci\?$/, function (_, m, c) { return "Which bed does the " + M[m] + " bear in " + T(c) + " pyjamas go to?"; }]
  ]);
})();
