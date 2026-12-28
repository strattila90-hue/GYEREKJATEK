// Állatzenekar angol szövegei
GYJ_EN({
  "Állatzenekar": "Animal Band",
  "Állatzenekar: öt állat, öt hangszer. Koppints rájuk, és együtt zenélnek; vagy találd ki fülre, melyik hangszer szól. Nyugodt, pontozás nélkül.": "Animal Band: five animals, five instruments. Tap them and they play together, or guess by ear which instrument is playing. Calm, no scores.",
  "Koppints az állatokra, és együtt zenélnek!": "Tap the animals and they'll play together!",
  "Zenészek": "Musicians", "Mód": "Mode", "Zenekar": "Band", "Még egyszer": "Play again", "Ki szól?": "Who's playing?",
  "A maci dobol!": "The bear plays the drum!", "A nyuszi csörget!": "The bunny shakes the maracas!", "A malac tubázik!": "The piglet plays the tuba!",
  "A cica hegedül!": "The kitty plays the violin!", "A kutya furulyázik!": "The puppy plays the flute!",
  "Az egész zenekar játszik!": "The whole band is playing!", "Bravó!": "Bravo!",
  "Koppints az állatokra, és beállnak a zenekarba!": "Tap the animals and they'll join the band!", "Koppints egy állatra!": "Tap an animal!",
  "Hallgasd, aztán koppints arra, aki játszott!": "Listen, then tap the one who played!", "Ki szól most?": "Who's playing now?",
  "Hallgasd még egyszer!": "Listen again!", "Igen!": "Yes!", "Ügyes fülű vagy!": "What good ears you have!"
});
(function () {
  var A = { "Maci": "Bear", "Nyuszi": "Bunny", "Cica": "Kitty", "Malac": "Piglet", "Kutya": "Puppy" };
  var I = { "dob": "drum", "csörgő": "maracas", "tuba": "tuba", "hegedű": "violin", "furulya": "flute" };
  GYJ_EN.re([
    [/^(Maci|Nyuszi|Cica|Malac|Kutya): (\S+)$/, function (_, a, i) { return A[a] + ": " + (I[i] || i); }],
    [/^Ez a (\S+)\.$/, function (_, i) { return "That's the " + (I[i] || i) + "."; }]
  ]);
})();
GYJ_EN({ "Zenélj utánunk!": "Play after us!", "Figyeld, ki játszik, aztán zenélj utánunk!": "Watch who plays, then play after us!", "Most te!": "Your turn!", "Ügyes!": "Well done!", "Még egy hang!": "One more note!", "Milyen szép dal lett!": "What a lovely tune!" });
