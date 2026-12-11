/* IDA SOM TESTER · INTET STÅR FÆRDIGT (Ida 11/12: »det er stadig ikke rette at jeg som tester ikke har alt markeret som done?« · klik »Intet skal stå færdigt«).
   Når Ida ser som kunden, gemte appen »set« på hendes enhed og læste det igen, så testprofilen stod med alt færdigt. Måles: med SOM_KUNDE læses enhedens »set« og »gjort« ikke;
   uden SOM_KUNDE (kundens egen enhed) læses de stadig. Prøvedata i localStorage ryddes bagefter, intet sendes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(3500);
  var glSK = SOM_KUNDE, nk = null, gl = null;
  try {
    nk = kursusLocalKey(); gl = localStorage.getItem(nk);
    var lag = { set: { "zz-1": true, "zz-2": true }, gjort: { "zz-1": true }, svar: {}, noter: {}, pref: {}, udsat: {}, svarGl: {} };
    localStorage.setItem(nk, JSON.stringify(lag)); SOM_KUNDE = String(currentKode || "").toUpperCase();
    await kursusHent();
    if (KURSUS_SET["zz-1"] || KURSUS_SET["zz-2"]) fejl.push("Ida ser som kunden, men enhedens »set« tæller: " + Object.keys(KURSUS_SET).join(","));
    if (KURSUS_GJORT["zz-1"]) fejl.push("Ida ser som kunden, men enhedens »gjort« tæller");
    localStorage.setItem(nk, JSON.stringify(lag)); SOM_KUNDE = "";
    await kursusHent();
    if (!KURSUS_SET["zz-1"]) fejl.push("kundens egen enhed mister sit »set« (skal stadig læses)");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { SOM_KUNDE = glSK; try { if (nk) { if (gl === null) localStorage.removeItem(nk); else localStorage.setItem(nk, gl); } } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE TESTERFAERDIG FEJL " + innerWidth + ": " + f); });
  console.log("SELE TESTERFAERDIG " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + innerWidth);
})();
