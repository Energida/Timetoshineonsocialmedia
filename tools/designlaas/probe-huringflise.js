/* HURINGFLISE (Fejltråden 26/12 — GitHubs rigtig-tid-1 på graab-hs2: mellemtilstandene 1440 »Rundvisningen: forsiden med velkomsten« div.hu-ring.mb-flise »kommer først til efter
   første billede«, 239–251 ms). Med GRÅLÅSEN VEJ B har forsidens ringflise 1 px #DEDEDE, så husets ensretter genkender den som hvid flise og satte .mb-flise på først bagefter.
   Rettelsen: ensretteren rører ikke .hu-ring. Prøven tegner forsiden og ser efter 2 sek., at ingen ring har fået .mb-flise, og at klassen intet ville ændre på ringen
   (kant, skygge, polstring, hjørner, baggrund, størrelse), så undtagelsen ikke ændrer det, Ida har godkendt. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ud = function (t) { console.log(t); };
  try {
    /* en YOU GOT THIS-kunde, så forsiden har ringfliser (samme opsætning som probe-ygtring.js) */
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var L = function (m, k) { var a = []; for (var i = 1; i <= k; i++) a.push({ id: m + "-" + i, titel: "Lektion " + m + "." + i, video: "x.mp4" }); return a; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    var M = [["Modul 0 · Introduktion til forløbet", L(1, 5)], ["Modul 1 · Mennesket", L(2, 6)], ["Modul 2 · Energibanken", L(3, 4)], ["Modul 3 · Hvorfor er du, som du er", L(4, 7)]];
    KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(M.map(function (m) { return { titel: m[0], lektioner: m[1] }; })));
    window.pubErPubliceret = function () { return true; };
    YGT_START = datoDK(); Object.keys(YGT_DATO).forEach(function (k) { delete YGT_DATO[k]; }); Object.keys(YGT_EFTER).forEach(function (k) { delete YGT_EFTER[k]; }); Object.assign(YGT_DAG, YGT_DAG_STD);
    KURSUS_SET = {}; OB_SKEMA = false;
    var B = document.documentElement.classList.contains("graaramme-b");
    showTab(3); for (var i = 0; i < 80 && !document.querySelector("#screen3 .hu-ring"); i++) await V(100);
    if (typeof hjemUgeTegn === "function") hjemUgeTegn();
    await V(2000);
    var r = [].slice.call(document.querySelectorAll("#screen3 .hu-ring"));
    if (!r.length) return ud("SELE HURINGFLISE FEJL " + innerWidth + ": ingen ringflise på forsiden");
    var P = ["borderTopWidth", "borderTopColor", "borderTopStyle", "boxShadow", "paddingTop", "paddingLeft", "borderTopLeftRadius", "backgroundColor", "width", "height", "marginTop"];
    var sat = 0, forskel = [];
    r.forEach(function (e) {
      if (e.classList.contains("mb-flise")) { sat++; return; }
      var cs = getComputedStyle(e), a1 = P.map(function (k) { return cs[k]; }).join("|");
      e.classList.add("mb-flise"); var cs2 = getComputedStyle(e), a2 = P.map(function (k) { return cs2[k]; }).join("|"); e.classList.remove("mb-flise");
      if (a1 !== a2) forskel.push(e.parentElement ? e.parentElement.className : "?");
    });
    if (sat) return ud("SELE HURINGFLISE FEJL " + innerWidth + ": " + sat + " af " + r.length + " ringfliser får .mb-flise af ensretteren efter første billede (B " + (B ? "tændt" : "slukket") + ") — mellemtilstand på forsiden");
    if (forskel.length) return ud("SELE HURINGFLISE FEJL " + innerWidth + ": .mb-flise ville ændre ringfliserne i " + forskel.join(", ") + " — undtagelsen i ensretteren er ikke længere neutral");
    ud("SELE HURINGFLISE OK " + innerWidth + ": " + r.length + " ringfliser røres ikke af ensretteren, og .mb-flise ville intet ændre (B " + (B ? "tændt" : "slukket") + ")");
  } catch (e) { ud("SELE HURINGFLISE FEJL " + innerWidth + ": " + e.message); }
})();
