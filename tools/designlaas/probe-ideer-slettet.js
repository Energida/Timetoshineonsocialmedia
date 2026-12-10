/* SLETTET ER SLETTET · IDÉER TIL MANUS (Ida 10/12 med billede af Idéer til manus: »igår slettede jeg disse - hvorfor er de kommet tilbage??«).
   Fejlen: manusIdeHent flettede browserens egen kopi (localStorage vane_manus_ideer) med basens liste. En browser eller telefon med en gammel kopi
   lagde derfor de slettede idéer ind igen og gemte dem i basen. Prøven spiller to browsere med den huskende base:
   1) basen og browseren har A, B, C · 2) C slettes med manusIdeSlet · 3) en gammel kopi (A, B, C) åbner siden · 4) basen har allerede fået C tilbage af en gammel kopi.
   C må ikke stå i listen eller i basen efter 3) og 4), og A og B skal blive. Køres af koer.sh på 390 og 1440 med husk-stub.js. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [];
  var db = function () { try { return JSON.parse(localStorage.getItem("SELE_DB") || "{}"); } catch (e) { return {}; } };
  var raekke = function (skema) { return (db().skema_svar || []).filter(function (r) { return r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === skema; })[0]; };
  var saet = function (skema, svar) { var d = db(); d.skema_svar = (d.skema_svar || []).filter(function (r) { return !(r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === skema); }); d.skema_svar.push({ kode: "ENERGIDA", navn: "Ida", skema: skema, svar: svar }); localStorage.setItem("SELE_DB", JSON.stringify(d)); };
  var ids = function (l) { return (Array.isArray(l) ? l : []).map(function (x) { return x && x.id; }).sort().join(","); };
  var A = { id: "miA", t: "Idé A", dato: "2026-12-01" }, B = { id: "miB", t: "Idé B", dato: "2026-12-02" }, C = { id: "miC", t: "Idé C der blev slettet", dato: "2026-12-03" };
  var hent = async function () { MANUS_IDEER_HENTET = false; window.VANE_LAEST = {}; await manusIdeHent(); await V(600); };
  try {
    saet("manus_ideer", [A, B, C]); saet("manus_ideer_fjernet", []); localStorage.setItem("vane_manus_ideer", JSON.stringify([A, B, C]));
    await hent();
    if (ids(MANUS_IDEER) !== "miA,miB,miC") fejl.push("start: listen er " + ids(MANUS_IDEER) + ", ikke A, B, C");
    manusIdeSlet("miC"); await V(1200);
    if (ids(MANUS_IDEER) !== "miA,miB") fejl.push("efter slet: listen er " + ids(MANUS_IDEER));
    if (ids((raekke("manus_ideer") || {}).svar) !== "miA,miB") fejl.push("efter slet: basen har " + ids((raekke("manus_ideer") || {}).svar));
    /* 3) en gammel kopi i en anden browser åbner siden */
    localStorage.setItem("vane_manus_ideer", JSON.stringify([A, B, C]));
    await hent();
    if (ids(MANUS_IDEER) !== "miA,miB") fejl.push("gammel kopi: den slettede idé kom tilbage på skærmen (" + ids(MANUS_IDEER) + ")");
    if (ids((raekke("manus_ideer") || {}).svar) !== "miA,miB") fejl.push("gammel kopi: den slettede idé blev gemt i basen igen (" + ids((raekke("manus_ideer") || {}).svar) + ")");
    /* 4) basen har allerede fået den tilbage (før rettelsen) */
    saet("manus_ideer", [A, B, C]); localStorage.setItem("vane_manus_ideer", JSON.stringify([A, B, C]));
    await hent();
    if (ids(MANUS_IDEER) !== "miA,miB") fejl.push("lagt tilbage i basen: den slettede idé står stadig på skærmen (" + ids(MANUS_IDEER) + ")");
    if (ids((raekke("manus_ideer") || {}).svar) !== "miA,miB") fejl.push("lagt tilbage i basen: basen blev ikke renset (" + ids((raekke("manus_ideer") || {}).svar) + ")");
    /* en ny idé, der kun ligger i browseren, må ikke gå tabt */
    var D = { id: "miD", t: "Ny idé kun i browseren", dato: "2026-12-10" };
    localStorage.setItem("vane_manus_ideer", JSON.stringify([A, B, D]));
    await hent();
    if (ids((raekke("manus_ideer") || {}).svar) !== "miA,miB,miD") fejl.push("en ny idé fra browseren nåede ikke basen (" + ids((raekke("manus_ideer") || {}).svar) + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE IDEERSLETTET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IDEERSLETTET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IDEERSLETTET OK " + innerWidth + ": en slettet idé til manus kommer ikke tilbage fra en gammel kopi, og nye idéer bevares");
}, 1500);
