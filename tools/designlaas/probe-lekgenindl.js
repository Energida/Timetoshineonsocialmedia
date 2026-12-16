/* LEKGENINDL · EN GENINDLÆSNING BLIVER I LEKTIONEN (Le Chef 16/12, beslutning 7 · Birgit og Hans/Mette på 3758: »En genindlæsning midt i en lektion sender kunden til Forsiden«).
   Som ny YOU GOT THIS-kunde på 390 og 1440, midt i lektionssidens rundvisning (trin 2):
   1) Den åbne lektion huskes i fanens sessionStorage; lukkes lektionen, glemmes den.
   2) Starter appen forfra (alt nulstilles som ved en genindlæsning, og lektionerne hentes igen med kursusHent), står kunden i samme lektion — ikke på Forsiden.
   3) Lektionssidens rundvisning fortsætter på det trin, kunden var på.
   4) Er lektionen lukket før genindlæsningen, åbnes den ikke igen.
   Den rigtige genindlæsning måles af forløbstjekket (rvflow/flow.js, GEN_L) på begge bredder. Intet gemmes (kursusgem er slået fra i proben). Faldt på 3758, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var aaben = function () { var lv = document.getElementById("lekVis"); return !!(lv && lv.classList.contains("on")); };
  var bar = function () { var b = document.querySelector("#ftFlow .tfl-bar-l"); return b ? (b.textContent || "").replace(/\s+/g, " ").trim() : ""; };
  var genstart = async function () {   /* som en genindlæsning: lektionen er lukket i hukommelsen, intet lag står, og lektionerne hentes igen */
    LEK_AABEN = null; var lv = document.getElementById("lekVis"); if (lv) lv.classList.remove("on"); document.body.classList.remove("lek-open");
    try { ftLagVaek(); } catch (e) {} try { if (typeof FT_I !== "undefined") FT_I = 0; } catch (e) {}
    window.__LEK_GENAABNET = 0; try { showTab(3); } catch (e) {}
    try { await kursusHent(); } catch (e) { T(false, "kursusHent kastede: " + e.message); }
    for (var w = 0; w < 60 && !aaben(); w++) await V(100); await V(1200);
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.pubErPubliceret = function () { return true; }; window.lekHarVideo = function () { return true; }; window.kursusAdgang = function () { return null; };   /* testkopiens lektioner er hverken publiceret eller har video: proben ser dem som en kunde med adgang */
    window.kursusGemLocal = function () {}; window.kursusBlobGem = function () {}; window.ovelseGensend = async function () {};
    if (typeof FORLOEB_TUR_TIL !== "undefined") FORLOEB_TUR_TIL = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    var L1 = (function () { try { return kursusLektionerAktive()[0].id; } catch (e) { return (KURSUS_LEKTIONER[0] || {}).id; } })();
    T(!!L1, "ingen lektion at åbne (proben kan ikke måle)");
    if (L1) {
      try { ftTrinGem(0); } catch (e) {} try { ftKlarMarker(); } catch (e) {}   /* Forsidens rundvisning er set: lektionssidens rundvisning står klar, som hos en ny kunde */
      visLektion(L1); for (var a = 0; a < 30 && !document.getElementById("ftFlow"); a++) await V(100); await V(600);
      T(aaben(), "lektionen åbnede ikke (" + L1 + ")");
      var harTur = !!document.getElementById("ftFlow");
      if (harTur) { try { ftGaa(1); } catch (e) {} await V(600); }
      var bar0 = harTur ? bar() : "";
      /* 2 + 3 · genindlæsning midt i lektionen */
      await genstart();
      T(aaben() && String(LEK_AABEN) === String(L1), "efter en genindlæsning midt i lektionen står kunden ikke i lektionen (" + (aaben() ? "lektion " + LEK_AABEN : "lektionen er lukket, skærm " + ((document.querySelector(".screen.active") || {}).id || "?")) + ")");
      if (harTur) { for (var b = 0; b < 30 && bar() !== bar0; b++) await V(100);
        T(bar() === bar0, "lektionens rundvisning fortsætter ikke på trinnet efter genindlæsningen (»" + (bar() || "intet") + "«, var »" + bar0 + "«)"); }
      else T(false, "lektionssidens rundvisning kom ikke i den første lektion");
      /* 1 + 4 · lukket lektion glemmes */
      try { ftLagVaek(); } catch (e) {} try { lukLektion(); } catch (e) {} await V(300);
      await genstart();
      T(!aaben(), "en lukket lektion åbnes igen efter genindlæsning (" + LEK_AABEN + ")");
      try { lukLektion(); } catch (e) {} try { ftTrinGem(0); } catch (e) {}
    }
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  console.log(fejl.length ? "SELE LEKGENINDL FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE LEKGENINDL OK " + W + " (" + n + " tjek)");
}, 2500);
