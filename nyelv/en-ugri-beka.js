// Ugri Béka angol szövegei
GYJ_EN({
  "Kicsiknek": "For little ones", "Nagyoknak": "For big kids", "Koppints a levélre, és a béka odaugrik!": "Tap a lily pad and the frog hops there!", "Küldd el!": "Send it!",
  "Olvasd be a QR kódot egy másik telefonnal vagy tablettel. Mentéshez nyomd hosszan a képet, vagy használd a Letöltés gombot.": "Scan the QR code with another phone or tablet. To save it, press and hold the image or use the Download button.",
  "Link másolása": "Copy link", "QR letöltése": "Download QR", "Megosztás": "Share",
  "Ugri Béka: ugrálj tavirózsáról tavirózsára, gyűjtsd a legyeket. Kicsiknek és nagyoknak.": "Hoppy Frog: hop from lily pad to lily pad and catch the flies. For little and big kids.",
  "Ugri Béka játék": "Hoppy Frog game", "Pálya": "Level", "Megosztás QR kóddal": "Share with a QR code", "Válassz békát": "Choose a frog", "Pályaválasztó": "Level select", "Nehézség": "Difficulty",
  "Következő pálya": "Next level", "Előző pálya": "Previous level", "10 pályával vissza": "Back 10 levels", "10 pályával előre": "Forward 10 levels", "QR kód a játék linkjével": "QR code with the game's link",
  "Zöldi, a tavi béka": "Greenie, the pond frog", "Kéki király": "King Bluey", "Levi, a piros szemű": "Levi, the red-eyed one", "Sárgi, a csíkos": "Sunny, the stripy one", "Rózsi masnival": "Rosie with a bow", "Brumi, a varangy": "Bruno, the toad",
  "Napos tó": "Sunny pond", "Virágos hullámok": "Flowery waves", "Teknős-sziget": "Turtle island", "Őszi patak": "Autumn stream", "Kacsa-öböl": "Duck bay", "Esti tó": "Evening pond",
  "A QR kód most nem tölthető be. Másold ki a linket, és küldd el.": "The QR code can't load right now. Copy the link and send it.", "Olvasd be, és ugráljunk!": "Scan it and let's hop!",
  "Kimásolva!": "Copied!", "Jelöld ki és másold": "Select and copy it", "Ha nem indult el a letöltés, nyomd hosszan a QR képet, és válaszd a Kép mentése lehetőséget.": "If the download didn't start, press and hold the QR image and choose Save image.",
  "Ugrálós békás játék kicsiknek": "A hopping frog game for little ones"
});
GYJ_EN.re([[/^(\d+)\. pálya$/, "Level $1"]]);
GYJ_EN.re([[/^(.+) \((\d+) \/ (\d+)\)$/, function (_, n, a, b) { return (window.GYJ_t ? GYJ_t(n) : n) + " (" + a + " / " + b + ")"; }]]);
