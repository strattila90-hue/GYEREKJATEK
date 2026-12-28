// Állatkórház angol szövegei
GYJ_EN({
  "Állatkórház": "Animal Hospital",
  "Állatkórház: gyógyítsd meg a beteg állatkákat! Vatta és tapasz a karcolásra, hőmérő és takaró a lázra, lámpa és tea a fájó torokra. Nyugodt, pontozás nélkül.": "Animal Hospital: make the poorly animals better! Cotton wool and a plaster for a scratch, a thermometer and a blanket for a fever, a torch and tea for a sore throat. Calm, no scores.",
  "Gyógyítsd meg a beteg állatkákat!": "Make the poorly animals better!",
  "Rendelő": "Doctor's room", "Orvosi táska": "Doctor's bag",
  "Maci": "Bear", "Nyuszi": "Bunny", "Cica": "Kitty", "Malac": "Piglet", "Kutya": "Puppy",
  "vatta": "cotton wool", "tapasz": "plaster", "hőmérő": "thermometer", "takaró": "blanket", "tea": "tea", "lámpa": "torch", "csipesz": "tweezers", "sztetoszkóp": "stethoscope",
  "Szia, doktor!": "Hello, doctor!",
  "Megkarcolta a mancsát.": "It scratched its paw.", "Először tisztítsuk meg vattával!": "First let's clean it with cotton wool!",
  "Szálka ment a talpába.": "It has a splinter in its foot.", "Húzd ki a csipesszel!": "Pull it out with the tweezers!",
  "Nagyon melege van.": "It feels very hot.", "Mérjük meg a lázát a hőmérővel!": "Let's take its temperature with the thermometer!",
  "Fáj a torka.": "It has a sore throat.", "Nézzük meg a lámpával!": "Let's look with the torch!",
  "Ma csak vizsgálatra jött.": "It just came for a check-up today.", "Hallgassuk meg a szívét!": "Let's listen to its heart!",
  "Tiszta!": "Clean!", "Most jöhet a tapasz!": "Now the plaster!", "Kint van a szálka!": "The splinter is out!", "Rajta a tapasz.": "The plaster is on.",
  "Betakartuk.": "All tucked in.", "Így jó meleg.": "Nice and warm.", "Finom meleg tea.": "Lovely warm tea.",
  "Mondd: á!": "Say aah!", "Mondd:": "Say", "á!": "aah!", "Piros a torka.": "Its throat is red.", "Bumm-bumm, szépen dobog a szíve!": "Ba-boom, its heart is beating nicely!",
  "Tisztítsuk meg vattával!": "Let's clean it with cotton wool!", "Tegyünk rá tapaszt!": "Let's put a plaster on!",
  "Takarjuk be a takaróval!": "Let's tuck it in with the blanket!", "Igyon egy kis meleg teát!": "Let's give it some warm tea!",
  "Nézzük meg a torkát a lámpával!": "Let's look at its throat with the torch!", "Húzd ki a szálkát a csipesszel!": "Pull out the splinter with the tweezers!",
  "Lázas.": "It has a fever.", "Nincs láz.": "No fever.",
  "Meggyógyult!": "All better!", "Egészséges!": "Healthy!", "Köszönöm, doktor!": "Thank you, doctor!"
});
(function () {
  var A = { "maci": "bear", "nyuszi": "bunny", "cica": "kitty", "malac": "piglet", "kutya": "puppy" };
  GYJ_EN.re([
    [/^A (\S+) beteg\.$/, function (_, a) { return "The " + (A[a] || a) + " is poorly."; }],
    [/^Itt van a (\S+)\.$/, function (_, a) { return "Here is the " + (A[a] || a) + "."; }],
    [/^Hmm, a (.+) most nem kell\.$/, function (_, x) { return "Hmm, we don't need the " + GYJ_t(x) + " now."; }]
  ]);
})();
GYJ_EN({ "meleg párna": "warm cushion", "fogkefe": "toothbrush", "Fáj a pocija.": "It has a tummy ache.", "Tegyünk rá meleg párnát!": "Let's put a warm cushion on it!", "Tegyünk a pocijára meleg párnát!": "Let's put a warm cushion on its tummy!",
  "Fáj a foga.": "It has a toothache.", "Mossuk meg a fogát a fogkefével!": "Let's brush its teeth with the toothbrush!", "Jó meleg.": "Nice and warm.", "Már nem is korog a pocija.": "The tummy has stopped rumbling.", "Ragacsos a foga.": "Its teeth are sticky.", "Tiszta lett a foga!": "Its teeth are clean!" });
