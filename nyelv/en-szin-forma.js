// Színes formák angol szövegei
GYJ_EN({
  "Húzd a formát a helyére! Ha megérinted, megmondja a nevét.": "Drag the shape into its place! Touch it and it says its name.",
  "Színes formák: húzd a formát a helyére": "Colourful Shapes: drag the shape into its place", "Húzd a formát a helyére!": "Drag the shape into its place!"
});
GYJ_EN({ "Melyik hová fér bele? Kicsi a kicsibe, nagy a nagyba!": "Which one fits where? Small into small, big into big!", "Csupa egyforma forma! Keresd meg a színét!": "All the same shape! Find the matching colour!" });
(function () { var M = { kicsi: "small", "közepes": "medium", nagy: "big" }; GYJ_EN.re([[/^(kicsi|közepes|nagy) (\S+ \S+)$/, function (_, m, r) { return M[m] + " " + window.GYJ_t(r); }]]); })();
