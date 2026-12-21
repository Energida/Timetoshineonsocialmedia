/* HJEMPLUS2 — PLUSSET PÅ HJEM BEHOLDER HJEMS EGNE VALG (Ida 20/12, ordret: »hvor er nu - jeg skal bare have skrevet det ned?«; Le Chef: Tøm hovedet tilbage, plus-låsen 12/12: ét plus pr. side med sidens egne ting).
   Fejlen: efter Studio hang Studios plus (»Ny lektion« / »Idé til manus«) ved på Hjem, fordi Studio blev tegnet igen bag Hjem (renderKlipperum → bf3BaandKnapVis("moduler")) og MISTUDIOPLUS satte plussets handling.
   Prøven: Ida står i en lektion i Studio, går til Hjem, Studio tegnes igen bag Hjem. Plusset på Hjem skal give »Aftale«, »Jeg skal bare have skrevet det ned« og »Idé til manus« (Idas rækkefølge 17/12),
   og »Jeg skal bare have skrevet det ned« åbner Tøm hovedet. I Studio giver plusset stadig »Ny lektion« og »Idé til manus«. Intet skrives i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glNy = window.klipNyArk, nyLek = 0;
  var valgFliser = function () { var m = document.getElementById("bsFlytMenu"); return m && m.style.display !== "none" ? [].map.call(m.querySelectorAll(".valg-flise .valg-ord"), function (e) { return ren(e.textContent); }) : []; };
  var tryk = async function (ord) { var m = document.getElementById("bsFlytMenu"); var b = m && [].find.call(m.querySelectorAll(".valg-flise"), function (x) { return ren(x.textContent) === ord; }); if (!b) return false; b.click(); await V(600); return true; };
  var arkT = function () { var a = document.querySelector("#arkSlor .ark-t"); return a && a.getClientRects().length ? ren(a.textContent) : ""; };
  var plus = async function () { var b = document.querySelector("#bf3RumKnap button"); if (!b) return false; b.click(); await V(500); return true; };
  var iStudio = async function () {   /* Ida står i lektion 3.1 i Modul 3 i Studio (som MISTUDIOPLUS) og bruger plusset dér */
    try { visDashSide("klip"); } catch (e) {} await V(900);
    BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler";
    bf3ModulAabn("Modul 3"); await V(600); window.__MS2_MOD = false; BF3_LEK_AABEN = "o3"; renderKlipperum(); await V(700);
  };
  var HJEM = ["Aftale", "Jeg skal bare have skrevet det ned", "Idé til manus"];   /* Idas godkendte rækkefølge 17/12 (HJEMPLUS) */
  try {
    try { dagensKortLuk(); } catch (e) {}
    window.klipNyArk = function () { nyLek++; };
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
    /* 1 · Hjem uden Studio først */
    try { visDashSide("overblik"); } catch (e) {} await V(900);
    await plus(); ok(JSON.stringify(valgFliser()) === JSON.stringify(HJEM), "Hjem (før Studio): plusset giver ikke " + HJEM.join(" | ") + " (" + valgFliser().join(" | ") + ")");
    try { bsFlytLuk(); } catch (e) {}
    /* 2 · Studio: lektion i Modul 3 — plusset er Studios */
    await iStudio();
    await plus(); ok(JSON.stringify(valgFliser()) === JSON.stringify(["Ny lektion", "Idé til manus"]), "Studio: plusset giver ikke »Ny lektion« og »Idé til manus« (" + valgFliser().join(" | ") + ")");
    try { bsFlytLuk(); } catch (e) {}
    /* 3 · tilbage til Hjem, og Studio tegnes igen bag Hjem */
    try { visDashSide("overblik"); } catch (e) {} await V(900); try { renderKlipperum(); } catch (e) {} await V(500);
    await plus(); ok(JSON.stringify(valgFliser()) === JSON.stringify(HJEM), "Hjem (efter Studio): plusset giver Studios valg i stedet for Hjems (" + valgFliser().join(" | ") + ")");
    ok(await tryk("Jeg skal bare have skrevet det ned"), "Hjem: »Jeg skal bare have skrevet det ned« kan ikke trykkes");
    ok(arkT() === "Tøm hovedet", "Hjem: »Jeg skal bare have skrevet det ned« åbner ikke Tøm hovedet (" + arkT() + ")");
    try { arkLuk(true); } catch (e) {}
    ok(document.querySelectorAll("#bf3RumKnap").length === 1, "Hjem: der er ikke præcis ét plus");
    /* 4 · Studio igen: stadig Studios plus */
    await iStudio();
    await plus(); ok(JSON.stringify(valgFliser()) === JSON.stringify(["Ny lektion", "Idé til manus"]), "Studio (igen): plusset giver ikke »Ny lektion« og »Idé til manus« (" + valgFliser().join(" | ") + ")");
    try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { window.klipNyArk = glNy; try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE HJEMPLUS2 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE HJEMPLUS2 FEJLET " + fejl.length + " " + W : "SELE HJEMPLUS2 OK " + W + ": " + tjek + " tjek — plusset på Hjem giver Hjems egne valg med »Jeg skal bare have skrevet det ned«, også efter Studio; Studios plus er uændret");
}, 4000);
