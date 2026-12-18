/* MILEKVALG — MODUL OG LEKTION I SAMME BOKS (Ida 18/12 via Le Chef, ordret: »hvorfor kan jeg ikke vælge modul her?«).
   Backstage › Indbakken › Flyt › »Hvad skal tilføjes til manus?« (Gem i: Idé til manus · Kursus: YOU GOT THIS). Under »Kursus« står »Modul« og »Lektion« i samme rullemenu-række (bs3-drop med etiket).
   Modulerne er Studios egne for kursets produkt (studioModulListe: Studios navn og nummer — aldrig opgavernes gamle modultekst); lektionerne er Studios opgaver i modulet i Studios rækkefølge (sort_nr)
   med Studios titel (studieTitelVis). Skiftes kurset, følger modullisten med (TTS uden moduler: rækkerne skjules og valget nulstilles); skiftes modulet, følger lektionerne med.
   »Flyt« gemmer idéen med lekModul + lek + lekNavn, og kvitteringen nævner modul og lektion. Uden modul gemmes som i dag. Tøm hovedet (nyIdeAabn) har samme rækker. Intet skrives i basen (gemningen fanges). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glGem = window.manusIdeGemListe, glKlip = window.klipHent, glRode = window.rodebutikGem;
  var LANG = "Energibanken — når hverdagen vælter, og du alligevel skal holde fast i det, du har besluttet dig for";
  var drop = function (id) { var w = document.getElementById(id); return w && w.getClientRects().length ? w : null; };
  var valg = function (id) { var w = document.getElementById(id); return w ? [].map.call(w.querySelectorAll(".bs3-liste button"), function (b) { return ren(b.dataset.vis || b.textContent); }) : []; };
  var etiket = function (id) { var w = document.getElementById(id), b = w && w.querySelector(".bs3-drop"); return b ? b.getAttribute("data-etiket") : null; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    ok(typeof MI_LEKVALG_TIL !== "undefined", "modul og lektion er ikke bygget (MI_LEKVALG_TIL findes ikke)");
    ok(typeof MI_LEKVALG_TIL !== "undefined" && MI_LEKVALG_TIL === true, "MI_LEKVALG_TIL er ikke tændt (Le Chef 18/12: kun Backstage, ingen kundeport)");
    window.manusIdeGemListe = async function () { return true; };
    window.rodebutikGem = function () { return true; };
    window.klipHent = async function () { return KLIP_OPGAVER; };
    PROD_LISTE = [["yougotthis", "YOU GOT THIS"], ["tts", "TTS"]].map(function (x, i) { return { id: x[0], navn: x[1], sortering: i + 1 }; });
    PROD_LEK = [{ id: "l1", modul: "Modul 1", titel: "L1", sortering: 1 }, { id: "l2", modul: "Modul 2", titel: "L2", sortering: 2 }, { id: "l3", modul: "Modul 3", titel: "L3", sortering: 3 }];
    PROD_KOBL = new Set(["yougotthis|l1", "yougotthis|l2", "yougotthis|l3"]);
    try { MODUL_PRODUKT = {}; MODUL_TITLER = {}; MODUL_EKSTRA = []; } catch (e) {}
    MANUS_KURSER = ["YOU GOT THIS", "TTS"]; ONLINEKURSER_EGNE = ["tts"];
    KLIP_OPGAVER = [{ id: "o1", modul: "Modul 1 · Mindset, motivation & retning", titel: "1.2 · Velkommen", sort_nr: 2 }, { id: "o2", modul: "Modul 2 · Energiregnskabet", titel: "2.1 · Kontoudtoget", sort_nr: 1 },
      { id: "o3", modul: "Modul 3 · Hvorfor er du, som du er", titel: "3.1 · Lang", sort_nr: 1 }, { id: "o4", modul: "Modul 1 · Mindset, motivation & retning", titel: "1.1 · Forstå forløbet", sort_nr: 1 }];
    MODUL_INFO = { "1": { nr: 1, titel: "Introduktion til forløbet" }, "2": { nr: 2, titel: "Mennesket" }, "3": { nr: 3, titel: LANG } };
    window.__MODUL_INFO_HENTET = 1; window.modulerHent = async function () { return true; }; window.modulTitlerHent = async function () { return true; };
    ["bf3ProdHent", "prodHent"].forEach(function (f) { if (typeof window[f] === "function") window[f] = async function () { return true; }; });
    MANUS_IDEER = [{ id: "mvA", t: "Eksisterende idé", produkt: "yougotthis", lekModul: "Modul 2" }]; try { MANUS_IDEER_HENTET = true; } catch (e) {}
    var foer = JSON.stringify(MANUS_IDEER[0]);
    var STUDIO = (typeof studioModulListe === "function") ? studioModulListe("yougotthis").map(function (m) { return m.n; }) : [];
    ok(STUDIO.length === 3 && STUDIO.every(function (n) { return !/Mindset|Energiregnskabet|Hvorfor er du/.test(n); }), "prøvens Studio-moduler er ikke Studios egne navne (" + STUDIO.join(" | ") + ")");

    var flyt = async function (tekst) {
      RODEBUTIK = [{ id: "rn1", t: tekst, dato: datoDK() }];
      bf3FlytAabn("rn1"); await V(500);
      bf3DropVaelg("bf3ArkDrop", "manus"); await V(200);
      var at = document.querySelector("#arkSlor .ark-t"); ok(at && ren(at.textContent) === "Hvad skal tilføjes til manus?", "Flyt: overskriften er ikke »Hvad skal tilføjes til manus?«");
    };
    /* 1 · Flyt: kurset vælges → Modul står med Studios moduler; Lektion venter på modulet */
    await flyt("Idé om energiregnskabet");
    ok(!drop("nyIdeModul"), "Flyt: »Modul« står, før kurset er valgt");
    bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300);
    ok(!!drop("nyIdeModul"), "Flyt: »Modul« står ikke under »Kursus«, når YOU GOT THIS er valgt");
    ok(etiket("nyIdeModul") === "Modul", "Flyt: modulrækken er ikke samme rullemenu-række med etiketten »Modul« (" + etiket("nyIdeModul") + ")");
    ok(JSON.stringify(valg("nyIdeModul")) === JSON.stringify(STUDIO), "Flyt: modulerne er ikke Studios navne i Studios rækkefølge (" + valg("nyIdeModul").join(" | ") + ") — skal være " + STUDIO.join(" | "));
    ok(!drop("nyIdeLek"), "Flyt: »Lektion« står, før modulet er valgt");
    /* 2 · modulet vælges → lektionerne i Studios rækkefølge med Studios titler */
    bf3DropVaelg("nyIdeModul", "Modul 1"); await V(300);
    ok(!!drop("nyIdeLek") && etiket("nyIdeLek") === "Lektion", "Flyt: »Lektion« står ikke som rullemenu-række med etiketten »Lektion«, når modulet er valgt");
    var forvL = [KLIP_OPGAVER[3], KLIP_OPGAVER[0]].map(function (o) { return ren(studieTitelVis(o)); });
    ok(JSON.stringify(valg("nyIdeLek")) === JSON.stringify(forvL), "Flyt: lektionerne er ikke Studios i Studios rækkefølge (" + valg("nyIdeLek").join(" | ") + ") — skal være " + forvL.join(" | "));
    /* 3 · modulet skiftes → lektionen nulstilles og listen følger med */
    bf3DropVaelg("nyIdeLek", "o1"); await V(200);
    bf3DropVaelg("nyIdeModul", "Modul 2"); await V(300);
    ok(!BF3_DROP_VALG.nyIdeLek && JSON.stringify(valg("nyIdeLek")) === JSON.stringify([ren(studieTitelVis(KLIP_OPGAVER[1]))]), "Flyt: lektionerne følger ikke modulet, eller den gamle lektion blev stående (" + valg("nyIdeLek").join(" | ") + ")");
    /* 4 · kurset skiftes → modullisten følger med */
    bf3DropVaelg("nyIdeKursus", "TTS"); await V(300);
    ok(!drop("nyIdeModul") && !drop("nyIdeLek") && !BF3_DROP_VALG.nyIdeModul, "Flyt: TTS har ingen moduler, men modul eller lektion står stadig (eller valget blev hængende)");
    bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300);
    ok(!!drop("nyIdeModul") && !BF3_DROP_VALG.nyIdeModul, "Flyt: tilbage til YOU GOT THIS står modulrækken ikke igen, eller det gamle modul er stadig valgt");
    /* 5 · Flyt gemmer modul og lektion */
    bf3DropVaelg("nyIdeModul", "Modul 1"); await V(200); bf3DropVaelg("nyIdeLek", "o4"); await V(200);
    var kv = ""; var glK = window.husKvit; window.husKvit = function (t) { kv = String(t || ""); };
    await arkSend(); await V(500); window.husKvit = glK;
    var ny = MANUS_IDEER[0];
    ok(ny && ny.t === "Idé om energiregnskabet" && ny.lekModul === "Modul 1" && ny.lek === "o4" && ny.lekNavn === "1.1 · Forstå forløbet" && ny.produkt === "yougotthis", "Flyt: idéen er ikke gemt med modul og lektion (" + JSON.stringify(ny) + ")");
    var kvS = kv || ren((document.querySelector(".hus-kvit") || {}).textContent);
    ok(kvS.indexOf(STUDIO[0]) > -1, "Flyt: kvitteringen nævner ikke modulet (" + kvS + ")");
    ok(!RODEBUTIK.length, "Flyt: noten står stadig i Indbakken efter Flyt");
    /* 6 · uden modul: som i dag */
    await flyt("Idé uden modul"); bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300);
    await arkSend(); await V(500);
    ny = MANUS_IDEER[0]; ok(ny && ny.t === "Idé uden modul" && !ny.lekModul && !ny.lek && ny.produkt === "yougotthis", "uden modul: idéen er ikke gemt som i dag (" + JSON.stringify(ny) + ")");
    /* 7 · Tøm hovedet har de samme rækker */
    try { bf3ToemArk("Fra Tøm hovedet", "manus"); } catch (e) {} await V(400);
    bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300);
    ok(!!drop("nyIdeModul") && JSON.stringify(valg("nyIdeModul")) === JSON.stringify(STUDIO), "Tøm hovedet: »Modul« står ikke med Studios moduler under »Kursus«");
    try { arkLuk(true); } catch (e) {} await V(200);
    try { nyIdeAabn("manus"); } catch (e) {} await V(400);
    if (document.getElementById("nyIdeKursus")) { bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300); ok(!!drop("nyIdeModul"), "Tøm hovedet (typerne): »Modul« står ikke under »Kursus«"); }
    try { arkLuk(true); } catch (e) {}
    /* 8 · slukket: som i dag */
    MI_LEKVALG_TIL = false; await flyt("Slukket"); bf3DropVaelg("nyIdeKursus", "YOU GOT THIS"); await V(300);
    ok(!document.getElementById("nyIdeModul"), "slukket: »Modul« står alligevel");
    try { arkLuk(true); } catch (e) {} MI_LEKVALG_TIL = true;
    ok(JSON.stringify(MANUS_IDEER.find(function (r) { return r.id === "mvA"; })) === foer, "en eksisterende idé blev ændret");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { window.manusIdeGemListe = glGem; window.klipHent = glKlip; window.rodebutikGem = glRode; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MILEKVALG FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MILEKVALG FEJLET " + fejl.length + " " + W : "SELE MILEKVALG OK " + W + ": " + tjek + " tjek — modul og lektion vælges i samme boks, følger kurset og Studio, gemmes som Studios modul og lektion");
}, 4000);
