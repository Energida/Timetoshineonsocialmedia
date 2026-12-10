/* EN STORY SPØRGES ALDRIG »ER DET POSTET?« (Ida 10/12: »stories skal ALDRIG komme op under er det postet!!!«).
   Som kunde på 390 og 1440: tre opslag med dato i går og status Planlagt — en Reel, en med typen Story og en i pladsen Story.
   Kun Reelen må stå under »Er det postet?« i Indbakken og i opslagPostetListe (som også tæller i Indbakkens tal). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [];
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var d = new Date(Date.now() - 864e5); var ig = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: 991001, titel: "SP reelen", status: "Planlagt", dato: ig, type: "Reel", soejle: "Produkt", kode: currentKode });
    IDEER.push({ id: 991002, titel: "SP storyen", status: "Planlagt", dato: ig, type: "Story", soejle: "Produkt", kode: currentKode });
    IDEER.push({ id: 991003, titel: "SP pladsstory", status: "Planlagt", dato: ig, type: "", soejle: "Story", kode: currentKode });
    var l = opslagPostetListe().map(function (x) { return x.titel; });
    if (l.indexOf("SP reelen") < 0) fejl.push("Reelen står ikke på listen (prøven ser intet)");
    if (l.indexOf("SP storyen") > -1) fejl.push("en story (typen Story) spørges »Er det postet?«");
    if (l.indexOf("SP pladsstory") > -1) fejl.push("en story (pladsen Story) spørges »Er det postet?«");
    indbakkenAaben(); await V(900);
    var t = (document.getElementById("indbakkenWrap") || {}).innerText || "";
    if (t.indexOf("SP reelen") < 0) fejl.push("Reelen står ikke under »Er det postet?« i Indbakken");
    if (/SP storyen|SP pladsstory/.test(t)) fejl.push("en story står i Indbakken under »Er det postet?«");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE STORYPOSTET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE STORYPOSTET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE STORYPOSTET OK " + innerWidth + ": kun opslaget spørges, aldrig en story (Indbakken og listen)");
}, 600);
