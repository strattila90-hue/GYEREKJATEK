// Matricaalbum angol szövegei
GYJ_EN({
  "Játssz! Minden ügyes kör után egy új matrica kerül ide.": "Play! After every round a new sticker comes here.",
  "Oldalak": "Pages", "még hiányzó matrica": "sticker still missing", "Matricaalbum": "Sticker album"
});
GYJ_EN.re([[/^(.+): (\d+) matrica a (\d+)-ból$/, function (_, p, n, t) { return window.GYJ_t(p) + ": " + n + " of " + t + " stickers"; }]]);
