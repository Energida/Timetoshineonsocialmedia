/* MISTUDIOPLUS — IDÉ TIL MANUS PÅ PRODUKTET, MODULET OG LEKTIONEN I ENERGIDA STUDIO (Ida 18/12 via Le Chef, ordret: »kan det passe jeg ikke kan oprette ideer til manus på selve produktet i energida studio«).
   Sidens ene plus (#bf3RumKnap) på produktets side, modulsiden og en åben lektion giver husets valgfliser »Tilføj« med »Ny lektion« og »Idé til manus«. »Idé til manus« åbner samme ark som MILEKVALG,
   »Hvad skal tilføjes til manus?«, med Kursus = produktet, Modul = modulet (Studios navn) og Lektion = lektionen udfyldt ud fra, hvor Ida står. »Gem« lægger idéen samme sted som MILEKVALG
   (produkt + lekModul + lek). Lektionens »Tilføj idé til manus« og ⋯ › Idéer til manus åbner samme ark. Der er stadig kun ét plus. Tændt (Idas »Ja, læg det ud« 18/12); prøven kræver kontakten tændt. Slukket: plusset er som i dag. Intet skrives i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glGem = window.manusIdeGemListe, glNy = window.klipNyArk, glNyM = window.modulNyArk, nyLek = 0, nyMod = 0;
  var drop = function (id) { var w = document.getElementById(id); var b = w && w.querySelector(".bs3-drop"); return (w && w.getClientRects().length && b && !b.classList.contains("tom")) ? ren(b.querySelector("span").textContent) : ""; };
  var plusser = function () { return document.querySelectorAll("#bf3RumKnap").length; };   /* på telefonen trykkes det via bundmenuens plus */
  var valgFliser = function () { var m = document.getElementById("bsFlytMenu"); return m && m.style.display !== "none" ? [].map.call(m.querySelectorAll(".valg-flise .valg-ord"), function (e) { return ren(e.textContent); }) : []; };
  var tryk = async function (ord) { var m = document.getElementById("bsFlytMenu"); var b = m && [].find.call(m.querySelectorAll(".valg-flise"), function (x) { return ren(x.textContent) === ord; }); if (!b) return false; b.click(); await V(500); return true; };
  var arkT = function () { var a = document.querySelector("#arkSlor .ark-t"); return a && a.getClientRects().length ? ren(a.textContent) : ""; };
  var plusKlik = async function () { var b = document.querySelector("#bf3RumKnap button"); if (!b) return false; b.click(); await V(400); return true; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof MI_STUDIOPLUS_TIL !== "undefined", "MISTUDIOPLUS er ikke bygget (MI_STUDIOPLUS_TIL findes ikke)");
    ok(typeof MI_LEKVALG_TIL !== "undefined" && MI_LEKVALG_TIL === true, "MILEKVALG mangler — MISTUDIOPLUS bygger på samme ark");
    var GL = (typeof MI_STUDIOPLUS_TIL !== "undefined") ? MI_STUDIOPLUS_TIL : null;
    ok(GL === true, "MISTUDIOPLUS er ikke tændt (Idas »Ja, læg det ud« 18/12)");
    window.manusIdeGemListe = async function () { return true; };
    window.klipNyArk = function () { nyLek++; }; window.modulNyArk = function () { nyMod++; };
    KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
    try { visDashSide("klip"); } catch (e) {} await V(1500);
    window.klipHent = async function () { return KLIP_OPGAVER; }; window.lekSkjultHent = async function () {}; window.lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
    window.modulerHent = async function () { return true; }; window.modulTitlerHent = async function () { return true; };
    PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }, { id: "tts", navn: "TTS", sortering: 2 }];
    PROD_LEK = [{ id: "2-1", modul: "Modul 2", titel: "L1", sortering: 1 }, { id: "3-1", modul: "Modul 3", titel: "L2", sortering: 2 }];
    PROD_KOBL = new Set(["yougotthis|2-1", "yougotthis|3-1"]); MODUL_PRODUKT = { "Modul 2": "yougotthis", "Modul 3": "yougotthis" };
    MANUS_KURSER = ["YOU GOT THIS", "TTS"]; ONLINEKURSER_EGNE = ["tts"];
    KLIP_OPGAVER = [{ id: "o1", modul: "Modul 2 · Mennesket", titel: "2.1 · Hvem er du?", sort_nr: 1, status: "Godkendt", video_link: "x" }, { id: "o2", modul: "Modul 2 · Mennesket", titel: "2.2 · Dine værdier", sort_nr: 2, status: "Godkendt", video_link: "x" },
      { id: "o3", modul: "Modul 3 · Energibanken", titel: "3.1 · Velkommen til banken", sort_nr: 1, status: "Godkendt", video_link: "x" }];
    KLIP_HAR_SORT = true; MODUL_INFO = { "2": { nr: 2, titel: "Mennesket" }, "3": { nr: 3, titel: "Energibanken" } }; MODUL_TITLER = {}; MODUL_EKSTRA = [];
    LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
    MANUS_IDEER = []; try { MANUS_IDEER_HENTET = true; } catch (e) {} window.__BF3_MANUS_HENT = 1; window.manusIdeHent = async function () { return MANUS_IDEER; };
    BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler"; BF3_LEK_AABEN = null; BF3_MODUL_AABEN = false; KLIP_MODUL_CHIP = null;
    var M2 = studioModulEtiket("Modul 2");

    /* 1 · slukket: plusset er »Ny lektion« som i dag */
    if (GL !== null) MI_STUDIOPLUS_TIL = false;
    renderKlipperum(); await V(900);
    nyMod = 0; await plusKlik();
    ok(nyMod === 1 && !valgFliser().length, "slukket: plusset på produktet er ikke »Nyt modul« som i dag");
    try { bsFlytLuk(); } catch (e) {}
    if (GL === null) throw new Error("ikke bygget");
    MI_STUDIOPLUS_TIL = true;

    /* 2 · produktets side */
    renderKlipperum(); await V(900);
    ok(plusser() === 1, "produktet: der er " + plusser() + " plus på siden (skal være ét)");
    await plusKlik();
    ok(JSON.stringify(valgFliser()) === JSON.stringify(["Nyt modul", "Idé til manus"]), "produktet: plusset giver ikke »Nyt modul« og »Idé til manus« (" + valgFliser().join(" | ") + ")");
    ok(await tryk("Idé til manus"), "produktet: »Idé til manus« kan ikke trykkes");
    ok(arkT() === "Hvad skal tilføjes til manus?", "produktet: arket hedder ikke »Hvad skal tilføjes til manus?« (" + arkT() + ")");
    ok(drop("nyIdeKursus") === "YOU GOT THIS" && !drop("nyIdeModul"), "produktet: Kursus er ikke YOU GOT THIS, eller et modul er valgt (" + drop("nyIdeKursus") + " / " + drop("nyIdeModul") + ")");
    ok(!document.getElementById("bf3ArkDrop"), "produktet: arket har »Gem i« — det skal kun have Kursus, Modul og Lektion");
    document.getElementById("arkTekst").value = "Idé på produktet"; await arkSend(); await V(500);
    var r = MANUS_IDEER[0] || {}; ok(r.t === "Idé på produktet" && r.produkt === "yougotthis" && !r.lekModul && !r.lek, "produktet: idéen er ikke gemt på produktet (" + JSON.stringify(r) + ")");
    try { arkLuk(true); } catch (e) {}
    /* plusset tilbyder stadig »Nyt modul« */
    nyMod = 0; await plusKlik(); await tryk("Nyt modul"); ok(nyMod === 1, "produktet: »Nyt modul« åbner ikke Nyt modul");

    /* 3 · modulsiden (»Om modulet«: ingen lektion åben) */
    bf3ModulAabn("Modul 2"); await V(900); BF3_LEK_AABEN = null; window.__MS2_MOD = true; renderKlipperum(); await V(700);
    ok(plusser() === 1, "modulet: der er " + plusser() + " plus på siden (skal være ét)");
    await plusKlik();
    ok(JSON.stringify(valgFliser()) === JSON.stringify(["Ny lektion", "Idé til manus"]), "modulet: plusset giver ikke »Ny lektion« og »Idé til manus« (" + valgFliser().join(" | ") + ")");
    await tryk("Idé til manus");
    ok(drop("nyIdeKursus") === "YOU GOT THIS" && drop("nyIdeModul") === M2 && !drop("nyIdeLek"), "modulet: Kursus/Modul er ikke udfyldt (" + drop("nyIdeKursus") + " / " + drop("nyIdeModul") + " / " + drop("nyIdeLek") + ") — skal være YOU GOT THIS / " + M2);
    document.getElementById("arkTekst").value = "Idé på modulet"; await arkSend(); await V(500);
    r = MANUS_IDEER[0] || {}; ok(r.t === "Idé på modulet" && r.produkt === "yougotthis" && r.lekModul === "Modul 2" && !r.lek, "modulet: idéen er ikke gemt på modulet (" + JSON.stringify(r) + ")");
    try { arkLuk(true); } catch (e) {}

    /* 4 · en åben lektion */
    window.__MS2_MOD = false; BF3_LEK_AABEN = "o2"; renderKlipperum(); await V(900);
    await plusKlik(); await tryk("Idé til manus");
    var L2 = ren(studieTitelVis(KLIP_OPGAVER[1]));
    ok(drop("nyIdeModul") === M2 && drop("nyIdeLek") === L2, "lektionen: Modul/Lektion er ikke udfyldt (" + drop("nyIdeModul") + " / " + drop("nyIdeLek") + ") — skal være " + M2 + " / " + L2);
    document.getElementById("arkTekst").value = "Idé på lektionen"; await arkSend(); await V(500);
    r = MANUS_IDEER[0] || {}; ok(r.t === "Idé på lektionen" && r.lekModul === "Modul 2" && r.lek === "o2" && r.produkt === "yougotthis", "lektionen: idéen er ikke gemt på lektionen (" + JSON.stringify(r) + ")");
    try { arkLuk(true); } catch (e) {}
    /* lektionens egen knap */
    try { kbLekIdeNy("o3"); } catch (e) {} await V(500);
    ok(arkT() === "Hvad skal tilføjes til manus?" && drop("nyIdeLek") === ren(studieTitelVis(KLIP_OPGAVER[2])), "lektionens »Tilføj idé til manus« åbner ikke samme ark med lektionen udfyldt (" + arkT() + " / " + drop("nyIdeLek") + ")");
    try { arkLuk(true); } catch (e) {}
    /* 5 · Ida kan rette det udfyldte */
    bf3ModulAabn("Modul 2"); await V(700); BF3_LEK_AABEN = null; window.__MS2_MOD = true; renderKlipperum(); await V(600); await plusKlik(); await tryk("Idé til manus");
    bf3DropVaelg("nyIdeModul", "Modul 3"); await V(300);
    ok(drop("nyIdeModul") === studioModulEtiket("Modul 3") && !drop("nyIdeLek"), "modulet kan ikke rettes i arket");
    try { arkLuk(true); } catch (e) {}
    MI_STUDIOPLUS_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { window.manusIdeGemListe = glGem; window.klipNyArk = glNy; window.modulNyArk = glNyM; try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MISTUDIOPLUS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MISTUDIOPLUS FEJLET " + fejl.length + " " + W : "SELE MISTUDIOPLUS OK " + W + ": " + tjek + " tjek — idé til manus fra sidens ene plus på produkt, modul og lektion, udfyldt og gemt som MILEKVALG");
}, 4000);
