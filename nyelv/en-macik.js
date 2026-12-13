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
  [/^((?:\S+ )?\S+) takarós ágy(, benne alszik a maci)?$/, function (_, c, s) { return c.split(" ").map(GYJ_t).join(" ") + " blanket bed" + (s ? ", a bear is sleeping in it" : ""); }],
  [/^((?:\S+ )?\S+) pizsamás maci$/, function (_, c) { return "bear in " + c.split(" ").map(GYJ_t).join(" ") + " pyjamas"; }]
]);
