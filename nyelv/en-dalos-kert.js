// Dalos Kert angol szövegei
GYJ_EN({
  "Zenélj!": "Make music!", "Utánozd!": "Copy it!", "Dalok": "Songs", "Dalos Kert: nyolc éneklő virág, mint egy xilofon: szabad zenélés, dallamutánzás és dalok.": "Singing Garden: eight singing flowers, like a xylophone: free play, copying tunes and songs.",
  "Dalos Kert: éneklő virágok": "Singing Garden: singing flowers", "Szabad zenélés": "Free play", "Ismételd meg": "Repeat it", "Hangszer váltása": "Change instrument",
  "János bácsi": "Frère Jacques", "Kis csillag": "Twinkle, Twinkle", "Örömóda": "Ode to Joy", "Kisbárány": "Mary Had a Little Lamb", "Xilofon": "Xylophone", "Furulya": "Recorder", "Csengő": "Bells",
  "Figyelj, mit énekelnek a virágok! Utána játszd el te is!": "Listen to what the flowers sing! Then play it yourself!", "Most te jössz!": "Your turn!", "Szép volt!": "Nicely done!",
  "Pontosan így!": "Exactly right!", "Most hosszabb jön!": "Now a longer one!", "Majdnem! Hallgasd meg újra!": "Almost! Listen again!",
  "Még egyszer? Koppints a ragyogó virágra!": "Once more? Tap the glowing flower!", "Zenélj! Koppints a virágokra, akár több ujjal is!": "Make music! Tap the flowers, even with several fingers!",
  "Szia! Ezek éneklő virágok. Koppints rájuk!": "Hi! These are singing flowers. Tap them!"
});
GYJ_EN.re([
  [/^(.+)! Koppints a ragyogó virágra!$/, function (_, n) { return window.GYJ_t(n) + "! Tap the glowing flower!"; }],
  [/^Eljátszottad a dalt: (.+)! Most meghallgatjuk!$/, function (_, n) { return "You played the song: " + window.GYJ_t(n) + "! Now let's listen!"; }]
]);
