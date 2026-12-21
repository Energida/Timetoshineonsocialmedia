/* PLUSTOMT — MODUL OG LEKTION STÅR TOMME UDEN FOR STUDIO (Ida 20/12, ordret: »hver gang jeg har valgt + på mit dashboard - så har den forvalgt modul 7?? det er pisse træls?«).
   Ida har stået i en lektion i Modul 3 i Energida Studio og går så til Hjem. Plusset på Hjem › »Idé til manus«, Tøm hovedet med »Idé til manus« og Flyt fra Indbakken åbner
   »Hvad skal tilføjes til manus?«. Dér skal Modul og Lektion stå TOMME. Kun i Studio må de være udfyldt ud fra, hvor Ida står (MISTUDIOPLUS, egen prøve).
   Prøven tjekker også, at et modul valgt i ét ark ikke hænger ved til det næste. Intet skrives i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glGem = window.manusIdeGemListe, glRode = window.rodebutikGem;
  var drop = function (id) { var w = document.getElementById(id); var b = w && w.querySelector(".bs3-drop"); return (w && w.getClientRects().length && b && !b.classList.contains("tom")) ? ren(b.querySelector("span").textContent) : ""; };
  var arkT = function () { var a = document.querySelector("#arkSlor .ark-t"); return a && a.getClientRects().length ? ren(a.textContent) : ""; };
  var tryk = async function (ord) { var m = document.getElementById("bsFlytMenu"); var b = m && [].find.call(m.querySelectorAll(".valg-flise"), function (x) { return ren(x.textContent) === ord; }); if (!b) return false; b.click(); await V(600); return true; };
  var tomt = function (hvor) { ok(arkT() === "Hvad skal tilføjes til manus?", hvor + ": arket »Hvad skal tilføjes til manus?« åbnede ikke (" + arkT() + ")");
    ok(!drop("nyIdeModul") && !drop("nyIdeLek") && !(BF3_DROP_VALG.nyIdeModul || "") && !(BF3_DROP_VALG.nyIdeLek || ""), hvor + ": Modul/Lektion er forvalgt (" + (drop("nyIdeModul") || BF3_DROP_VALG.nyIdeModul || "–") + " / " + (drop("nyIdeLek") || BF3_DROP_VALG.nyIdeLek || "–") + ") — skal stå tomme uden for Studio"); };
  var iStudio = async function () {   /* Ida står i lektion 3.1 i Modul 3 i Studio (som MISTUDIOPLUS) og bruger plusset dér */
    try { visDashSide("klip"); } catch (e) {} await V(900);
    BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler";
    bf3ModulAabn("Modul 3"); await V(600); window.__MS2_MOD = false; BF3_LEK_AABEN = "o3"; renderKlipperum(); await V(700);
    var b = document.querySelector("#bf3RumKnap button"); if (b) { b.click(); await V(400); }
    await tryk("Idé til manus");
    ok(drop("nyIdeModul") === studioModulEtiket("Modul 3"), "i Studio: Modul er ikke udfyldt med Modul 3 (" + drop("nyIdeModul") + ") — MISTUDIOPLUS skal stadig virke");
    try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} await V(300);
  };
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof MI_LEKVALG_TIL !== "undefined" && MI_LEKVALG_TIL === true && typeof MI_STUDIOPLUS_TIL !== "undefined" && MI_STUDIOPLUS_TIL === true, "MILEKVALG/MISTUDIOPLUS er ikke tændt");
    window.manusIdeGemListe = async function () { return true; }; window.rodebutikGem = function () { return true; };
    KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
    window.klipHent = async function () { return KLIP_OPGAVER; }; window.lekSkjultHent = async function () {}; window.lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
    window.modulerHent = async function () { return true; }; window.modulTitlerHent = async function () { return true; };
    ["bf3ProdHent", "prodHent"].forEach(function (f) { if (typeof window[f] === "function") window[f] = async function () { return true; }; });
    PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }, { id: "tts", navn: "TTS", sortering: 2 }];
    PROD_LEK = [{ id: "2-1", modul: "Modul 2", titel: "L1", sortering: 1 }, { id: "3-1", modul: "Modul 3", titel: "L2", sortering: 2 }];
    PROD_KOBL = new Set(["yougotthis|2-1", "yougotthis|3-1"]); MODUL_PRODUKT = { "Modul 2": "yougotthis", "Modul 3": "yougotthis" };
    MANUS_KURSER = ["YOU GOT THIS", "TTS"]; ONLINEKURSER_EGNE = ["tts"];
    KLIP_OPGAVER = [{ id: "o1", modul: "Modul 2 · Mennesket", titel: "2.1 · Hvem er du?", sort_nr: 1, status: "Godkendt", video_link: "x" },
      { id: "o3", modul: "Modul 3 · Energibanken", titel: "3.1 · Velkommen til banken", sort_nr: 1, status: "Godkendt", video_link: "x" }];
    KLIP_HAR_SORT = true; MODUL_INFO = { "2": { nr: 2, titel: "Mennesket" }, "3": { nr: 3, titel: "Energibanken" } }; MODUL_TITLER = {}; MODUL_EKSTRA = [];
    LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
    MANUS_IDEER = []; try { MANUS_IDEER_HENTET = true; } catch (e) {} window.__BF3_MANUS_HENT = 1; window.manusIdeHent = async function () { return MANUS_IDEER; };

    /* 1 · plusset på Hjem › »Idé til manus« efter Studio */
    await iStudio();
    try { visDashSide("overblik"); } catch (e) {} await V(900); try { renderKlipperum(); } catch (e) {} await V(500);   /* Studios data kommer sent, og Studio tegnes igen, mens Ida står på Hjem (sådan hang Modul 7 ved) */
    var pb = document.querySelector("#bf3RumKnap button"); ok(!!pb, "Hjem: plusset findes ikke");
    if (pb) { pb.click(); await V(500); }
    ok(await tryk("Idé til manus"), "Hjem: plusset tilbyder ikke »Idé til manus«");
    await V(600); tomt("Hjem › plusset");
    try { arkLuk(true); } catch (e) {}

    /* 2 · Tøm hovedet med »Idé til manus« efter Studio */
    await iStudio();
    try { visDashSide("overblik"); } catch (e) {} await V(700); try { renderKlipperum(); } catch (e) {} await V(400);
    bf3ToemArk("", ""); await V(500); bf3DropVaelg("bf3ArkDrop", "manus"); await V(600);
    tomt("Tøm hovedet");
    try { arkLuk(true); } catch (e) {}

    /* 3 · Flyt fra Indbakken efter Studio */
    await iStudio();
    try { visDashSide("overblik"); } catch (e) {} await V(700); try { renderKlipperum(); } catch (e) {} await V(400);
    RODEBUTIK = [{ id: "rn1", t: "En tanke", dato: datoDK() }];
    bf3FlytAabn("rn1"); await V(500); bf3DropVaelg("bf3ArkDrop", "manus"); await V(600);
    tomt("Indbakken › Flyt");
    /* 4 · et modul valgt i ét ark hænger ikke ved til det næste */
    if (drop("nyIdeKursus") !== "YOU GOT THIS") { bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300); }
    bf3DropVaelg("nyIdeModul", "Modul 2"); await V(300);
    try { arkLuk(true); } catch (e) {}
    pb = document.querySelector("#bf3RumKnap button"); if (pb) { pb.click(); await V(500); } await tryk("Idé til manus"); await V(600);
    tomt("Hjem › plusset efter et valgt modul i Flyt");
    try { arkLuk(true); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { window.manusIdeGemListe = glGem; window.rodebutikGem = glRode; try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE PLUSTOMT FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE PLUSTOMT FEJLET " + fejl.length + " " + W : "SELE PLUSTOMT OK " + W + ": " + tjek + " tjek — Modul og Lektion står tomme fra Hjem, Tøm hovedet og Indbakken; udfyldt kun i Studio");
}, 4000);
