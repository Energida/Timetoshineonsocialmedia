/* MANUSIDEER (Ida 17/12 via Le Chef, ordret: »… og ideer til manus ikke bliver gemt under de 3 prikker når jeg står på modulet eller forsiden af produktet?«).
   Studio › YOU GOT THIS › et modul (to spalter): modulets idéer til manus står direkte på modulsiden, også på telefonen, hvor kun listen ses, til en lektion åbnes
   (fejlen 17/12: på 390 stod de kun i den skjulte højre spalte). På computeren står de, hvor de stod (under den åbne lektion), og aldrig to gange. Intet skrives i basen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(2500);
  try { dagensKortLuk(); } catch (e) {}
  var W = innerWidth, fejl = [], N = 0, ok = function (b, t) { N++; if (!b) fejl.push(t); };
  try {
    KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
    window.manusIdeGemListe = async function () { return true; }; window.vaneGemRow = async function () { return true; }; window.manusIdeHent = async function () { return MANUS_IDEER; };
    try { visDashSide("klip"); } catch (e) {}
    await V(1500);
    klipHent = async function () {}; lekSkjultHent = async function () {}; lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
    var M = "Modul 4";
    KLIP_OPGAVER = [
      { id: "mi1", titel: "4.1 · Shinemanageren", modul: M + " · Aflæs din konto", status: "Manus ikke godkendt", sort_nr: 1, manus_tekst: "Hej.", beskrivelse: "", video_link: "" },
      { id: "mi2", titel: "4.2 · Rykker 1, 2 & Inkasso", modul: M + " · Aflæs din konto", status: "Manus ikke godkendt", sort_nr: 2, manus_tekst: "Hej.", beskrivelse: "", video_link: "" }
    ];
    KLIP_HAR_SORT = true; LEK_PUB = {}; LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
    MODUL_TITLER = { "Modul 4": "Aflæs din konto" }; MODUL_EKSTRA = []; MODUL_PRODUKT = { "Modul 4": "yougotthis" };
    PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }]; PROD_LEK = []; PROD_KOBL = new Set();
    var MOD = "For mere energi: udtryk og sæt ord på det, der tynger", LEK = "Ugen der gik, som idé til lektionen";
    MANUS_IDEER = [{ id: "mm1", t: MOD, produkt: "yougotthis", lekModul: "Modul 4 · Aflæs din konto", lek: "" }, { id: "mm2", t: LEK, produkt: "yougotthis", lekModul: "Modul 4 · Aflæs din konto", lek: "mi2" }];
    MANUS_IDEER_HENTET = true;
    BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler";
    bf3ModulAabn(M); await V(1500); renderKlipperum(); await V(600);
    var syn = function (e) { if (!e || !e.getClientRects().length) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
    var vist = function (t) { return [].filter.call(document.querySelectorAll("#klipPageList .bs3-fl"), function (e) { return syn(e) && e.innerText.indexOf(t.slice(0, 20)) > -1; }); };
    var ovs = function () { return [].filter.call(document.querySelectorAll("#klipPageList *"), function (e) { return e.children.length === 0 && e.textContent.trim() === "Idéer til manus" && syn(e); }); };
    var ms2 = document.querySelector(".bs3-modside.ms2");
    ok(!!ms2, "modulsiden i to spalter (.ms2) blev ikke tegnet");
    /* listen (telefonen: ingen lektion åben) */
    ok(ovs().length === 1, "»Idéer til manus« står " + ovs().length + " gange på modulsiden (skal være 1) — på telefonen lå de kun i den skjulte højre spalte");
    ok(vist(MOD).length === 1, "modulets idé står " + vist(MOD).length + " gange på modulsiden (skal være 1)");
    ok(vist(LEK).length === 1, "lektionens idé står " + vist(LEK).length + " gange på modulsiden (skal være 1)");
    vist(MOD).forEach(function (e) { var r = e.getBoundingClientRect(); ok(r.left >= 0 && r.right <= W + 0.5, "OVERKANT: idéens flise går ud over skærmen (" + Math.round(r.left) + "–" + Math.round(r.right) + ")"); });
    ok(!document.getElementById("klipPrintDd"), "⋯-menuen stod åben");
    /* telefonen: en lektion åbnes — idéerne står stadig én gang */
    if (W < 1000) {
      try { bf3Ms2Lek("mi1"); } catch (e) {} await V(900);
      ok(ovs().length === 1 && vist(MOD).length === 1, "med en lektion åben på telefonen står idéerne " + vist(MOD).length + " gange (skal være 1)");
      try { bf3TospTilbage(); } catch (e) {} await V(600);
      ok(vist(MOD).length === 1, "efter Tilbage på telefonen står idéen " + vist(MOD).length + " gange (skal være 1)");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE MANUSIDEER FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MANUSIDEER FEJLET " + fejl.length + " " + W : "SELE MANUSIDEER OK " + W + ": " + N + " tjek — modulets idéer til manus står direkte på modulsiden, også på telefonen, og aldrig to gange");
})();
