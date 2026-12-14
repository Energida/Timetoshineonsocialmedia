/* EN GAMMEL FANE SKRIVER ALDRIG EN NYERE PLACERING VÆK · IDÉER TIL MANUS (Ida 14/12 kl. 21.50: »nu har jeg lige flyttet en ide til manus til modul 4 og den kommer ikke frem under modul 4???«).
   Idéen stod rigtigt i basen. Hele listen er ÉN række: en fane, der var åben fra før, havde idéen uden modul, hentede aldrig listen igen og skrev ved sit næste gem hele listen tilbage.
   Prøven spiller to faner med den huskende base: denne fane er den gamle, og basen ændres som af den anden fane.
   1) den anden fane flytter idéen til Modul 4 · den gamle gemmer en ny idé: flytningen skal blive, og den nye idé skal med
   2) den anden fane flytter den igen: Energida Studio henter listen igen og viser den nye placering
   3) den gamle fane flytter selv: dens egen nyeste flytning vinder
   4) en idé slettet i den anden fane kommer ikke tilbage, og en ny idé fra den anden fane bevares. Køres af koer.sh på 390 og 1440 med husk-stub.js. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var db = function () { try { return JSON.parse(localStorage.getItem("SELE_DB") || "{}"); } catch (e) { return {}; } };
  var raekke = function (skema) { return (db().skema_svar || []).filter(function (r) { return r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === skema; })[0]; };
  var saet = function (skema, svar) { var d = db(); d.skema_svar = (d.skema_svar || []).filter(function (r) { return !(r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === skema); }); d.skema_svar.push({ kode: "ENERGIDA", navn: "Ida", skema: skema, svar: svar }); localStorage.setItem("SELE_DB", JSON.stringify(d)); };
  var basen = function () { return ((raekke("manus_ideer") || {}).svar) || []; };
  var i = function (l, id) { return (l || []).filter(function (x) { return x && x.id === id; })[0] || null; };
  var M4 = "Modul 4 · Aflæs din konto", M1 = "Modul 1 · Kom i gang", M2 = "Modul 2 · Energi";
  var X = { id: "miX", t: "For mere energi — udtryk og sæt ord på det", dato: "2026-12-10" }, W = { id: "miW", t: "Packs no go", dato: "2026-11-23" };
  var kopi = function (o, ekstra) { return Object.assign(JSON.parse(JSON.stringify(o)), ekstra || {}); };
  try {
    saet("manus_ideer", [X, W]); saet("manus_ideer_fjernet", []); localStorage.setItem("vane_manus_ideer", JSON.stringify([X, W]));
    MANUS_IDEER_HENTET = false; window.VANE_LAEST = {}; await manusIdeHent(); await V(500);
    tjek(!!i(MANUS_IDEER, "miX") && !i(MANUS_IDEER, "miX").lekModul, "start: fanen har ikke idéen uden modul");
    /* 1) den anden fane flytter idéen til Modul 4 */
    saet("manus_ideer", [kopi(X, { lekModul: M4, lek: "", produkt: "yougotthis", rt: Date.now() }), W]);
    await manusIdeGem("Ny idé fra den gamle fane"); await V(800);
    var bx = i(basen(), "miX");
    tjek(bx && bx.lekModul === M4, "1) den gamle fane skrev flytningen til Modul 4 væk (basen siger »" + (bx && bx.lekModul) + "«)");
    tjek(basen().some(function (x) { return x.t === "Ny idé fra den gamle fane"; }), "1) den nye idé fra den gamle fane nåede ikke basen");
    tjek(!!i(basen(), "miW"), "1) en anden idé forsvandt fra basen");
    tjek(i(MANUS_IDEER, "miX") && i(MANUS_IDEER, "miX").lekModul === M4, "1) den gamle fane viser stadig idéen uden Modul 4 efter sit eget gem");
    /* 2) den anden fane flytter den igen — Studio henter listen igen */
    await V(200); var b2 = basen().map(function (x) { return x.id === "miX" ? kopi(x, { lekModul: M1, rt: Date.now() + 5 }) : x; }); saet("manus_ideer", b2);
    try { KLIP_ER_IDA = true; } catch (e) {} try { window.MI_HENTET_TID = 0; MI_HENTET_TID = 0; } catch (e) {}
    try { renderKlipperum(); } catch (e) {} await V(1200);
    tjek(i(MANUS_IDEER, "miX") && i(MANUS_IDEER, "miX").lekModul === M1, "2) Energida Studio hentede ikke listen igen: fanen viser »" + (i(MANUS_IDEER, "miX") || {}).lekModul + "«, basen siger »" + M1 + "«");
    /* 3) den gamle fane flytter selv — dens egen nyeste flytning vinder */
    await V(30); var r = i(MANUS_IDEER, "miX"); if (r) { r.lekModul = M2; r.lek = ""; } await manusIdeGemListe(); await V(300);
    tjek((i(basen(), "miX") || {}).lekModul === M2, "3) fanens egen flytning til Modul 2 blev ikke gemt (basen siger »" + (i(basen(), "miX") || {}).lekModul + "«)");
    /* 4) slettet i den anden fane · ny fra den anden fane */
    var Z = { id: "miZ", t: "Ny idé fra telefonen", dato: "2026-12-14", rt: Date.now() };
    saet("manus_ideer", basen().filter(function (x) { return x.id !== "miW"; }).concat([Z])); saet("manus_ideer_fjernet", ["miW"]);
    await manusIdeGem("Endnu en idé fra den gamle fane"); await V(800);
    tjek(!i(basen(), "miW"), "4) en idé, der var slettet i den anden fane, kom tilbage i basen");
    tjek(!!i(basen(), "miZ"), "4) en ny idé fra den anden fane forsvandt fra basen");
    tjek((i(basen(), "miX") || {}).lekModul === M2, "4) placeringen ændrede sig ved et gem af noget andet");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE MANUSFLET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE MANUSFLET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE MANUSFLET OK " + innerWidth + ": " + n + " tjek (en gammel fane skriver aldrig en nyere placering væk, og Studio henter listen igen)");
}, 1500);
