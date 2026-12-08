/* v____ · HEALTH COACH ÅBNER ET DASHBOARD MED MAPPEN »KLIENTER« (Ida 8/12 med billede af Health Coach: »i Health coach skal jeg have en mappe der hedder Klienter - i stedet for at Ole
   ligger der - så at når jeg klikker på health coach kommer jeg ind på et dashboard og ikke kun klienter - så jeg kan oprette andre underrum på health coach!«).
   Prøven åbner Health Coach med én klient med en test og kræver: forsiden viser flisen »Klienter« og IKKE klienten, »Ny mappe« findes (bag plusset), et tryk på »Klienter«
   åbner mappen med klienten og stien Health Coach / Klienter, og siden bliver ikke bredere end skærmen. Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], W = window.innerWidth;
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== "none"; };
  var doere = function () { return [].filter.call(document.querySelectorAll("#hcHost .hc-doer"), syn).map(function (e) { return (e.textContent || "").trim(); }); };
  try {
    window.hcListeHent = async function () {}; try { window.hcMapperHent = async function () {}; } catch (e) {}
    try { CUSTOMERS = (CUSTOMERS || []).concat([{ id: "proevehc1", kunde: "Prøveklient Ole" }]); } catch (e) {}
    hcAabn(); HC.liste = [{ skema: "hc:proevehc1:2026-12-01" }]; HC.hentet = true; hcTegn(); await V(1200);
    var d = doere();
    if (d.indexOf("Klienter") < 0) fejl.push("flisen »Klienter« står ikke på Health Coachs forside (fliser: " + (d.join(", ") || "ingen") + ")");
    if (d.indexOf("Prøveklient Ole") > -1) fejl.push("klienten ligger direkte på Health Coachs forside");
    var ny = [].filter.call(document.querySelectorAll("#hcHost button"), function (b) { return (b.textContent || "").trim() === "Ny mappe"; })[0];
    if (!ny) fejl.push("»Ny mappe« findes ikke på forsiden");
    var kl = [].filter.call(document.querySelectorAll("#hcHost .hc-doer"), function (e) { return (e.textContent || "").trim() === "Klienter"; })[0];
    if (kl) {
      kl.click(); await V(1200); var d2 = doere(); var t = ((document.getElementById("hcTitel") || {}).textContent || "").trim();
      if (d2.indexOf("Prøveklient Ole") < 0) fejl.push("klienten står ikke inde i mappen Klienter (fliser: " + (d2.join(", ") || "ingen") + ")");
      if (t !== "Klienter") fejl.push("mappens overskrift er »" + t.slice(0, 30) + "«, ikke »Klienter«");
      var sti = ""; try { sti = hcSti().map(function (x) { return x.navn; }).join(" / "); } catch (e) {}
      if (sti !== "Hjem / Health Coach / Klienter") fejl.push("stien er »" + sti + "«");
      if ([].filter.call(document.querySelectorAll("#hcHost .hc-oversk"), syn).some(function (e) { return (e.textContent || "").trim() === "Klienter"; })) fejl.push("»Klienter« står to gange (overskrift over fliserne)");
    }
    if (document.documentElement.scrollWidth > W + 1) fejl.push("siden er bredere end skærmen (" + document.documentElement.scrollWidth + " mod " + W + ")");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 10).forEach(function (x) { console.log("SELE HCDASH FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE HCDASH FEJL " + W + ": " + fejl.length + " fund" : "SELE HCDASH OK " + W + ": dashboard med mappen »Klienter«, klienten inde i mappen, »Ny mappe« findes");
}, 3500);
