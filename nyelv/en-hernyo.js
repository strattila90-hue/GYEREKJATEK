// Hernyókert angol szövegei
GYJ_EN({
  "Hibátlan!": "Perfect!", "Tovább": "Next", "Koppints a hernyóra! Arra mászik ki, amerre néz, és pillangó lesz belőle.": "Tap a caterpillar! It crawls out the way it's facing and turns into a butterfly.",
  "Hernyókert: koppints a hernyókra, hogy kimásszanak a kertből": "Caterpillar Garden: tap the caterpillars so they crawl out of the garden",
  "Kert hernyókkal. Koppints egy hernyóra: arra mászik, amerre a feje néz. Két ujjal nagyíthatsz és görgethetsz. Billentyűzettel: nyilak a hernyók között, Enter a mászás, plusz és mínusz a nagyítás.": "A garden with caterpillars. Tap a caterpillar: it crawls the way its head points. Use two fingers to zoom and scroll. Keyboard: arrows move between caterpillars, Enter crawls, plus and minus zoom.",
  "Súgó: melyik hernyó tud kimászni?": "Hint: which caterpillar can crawl out?", "Az egész kert látszódjon": "Show the whole garden", "Következő kert": "Next garden",
  "Koppints a hernyókra! Arra másznak, amerre néznek. Kit engedsz ki először?": "Tap the caterpillars! They crawl the way they're facing. Who will you let out first?",
  "Koppints egy hernyóra! Arra mászik ki, amerre néz.": "Tap a caterpillar! It crawls out the way it's facing.",
  "Új kert!": "A new garden!", "Itt is vannak hernyók!": "There are caterpillars here too!", "Segíts nekik kimászni!": "Help them crawl out!",
  "Két ujjal nagyíthatod a kertet!": "You can zoom the garden with two fingers!", "Nagyíts két ujjal!": "Zoom with two fingers!", "Már a felénél jársz!": "You're halfway there!",
  "Félúton vagy, ügyes!": "Halfway, well done!", "Már csak három!": "Only three left!", "Hoppá! Valaki útban van.": "Oops! Someone's in the way.", "Ott egy másik hernyó!": "There's another caterpillar there!",
  "Előbb a másiknak kell kimásznia.": "The other one has to crawl out first.", "Hibátlan! Minden hernyóból pillangó lett!": "Perfect! Every caterpillar became a butterfly!",
  "Hurrá! Egyszer sem koccantak össze!": "Hooray! They never bumped into each other!", "Tökéletes! Három csillag!": "Perfect! Three stars!", "Ügyes! Kiürült a kert!": "Well done! The garden is empty!",
  "Szép munka! Nézd, mennyi pillangó!": "Nice work! Look at all the butterflies!", "Megcsináltad!": "You did it!", "Szép munka!": "Nice work!", "Pillangók": "Butterflies", "Idő": "Time",
  "Mai kertek": "Gardens today", "Összes csillag": "Total stars", "Hibátlan sorozat": "Perfect streak"
});
GYJ_EN.re([
  [/^(\d+)\. kert: ez egy óriáskert!$/, "Garden $1: this is a giant garden!"],
  [/^(\d+)\. kert!?$/, "Garden $1"],
  [/^(.*)Kupa: (\d+) kert!$/, "$1Trophy: $2 gardens!"],
  [/^(.*)Új jelvény: (\d+)\. kert!$/, "$1New badge: garden $2!"],
  [/^Még (\d+) kert a következő jelvényig!$/, function (_, n) { return n + " more garden" + (n === "1" ? "" : "s") + " to the next badge!"; }],
  [/^Folytatás: (\d+)\. kert$/, "Continue: garden $1"]
]);
GYJ_EN({ "kert": "garden" });
