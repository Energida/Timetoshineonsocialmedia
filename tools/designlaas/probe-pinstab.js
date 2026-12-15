/* PINSTAB (Ida 15/12 kl. ca. 10.30: »mine genveje er fjernet fra forsiden??« · hendes klik: »Fastgjorte på Backstage«).
   Fejlen: kundePinsHent og sidePinsHent huskede ALT, de fik. Svarede basen ikke (ingen forbindelse endnu, fejl, for langsom), blev svaret
   »browserens kopi eller en tom liste« husket, og Backstages Hjem stod uden de fastgjorte kunder og sider, til siden blev genindlæst.
   Prøven, Backstage paa 390 og 1440 med den huskende base (Idas raekker kunde_pins og side_pins i skema_svar), en ny enhed uden lokal kopi:
   A · basen er der ikke endnu (sb = null), kommer et sekund efter → genvejene staar der af sig selv, og igen naar Hjem tegnes paa ny
   B · basen er langsom og svarer med fejl (2 s) én gang → genvejene staar der bagefter
   C · basen svarer ikke, og Ida trykker fastgør → INTET skrives i skema_svar, og listen i appen er uaendret
   D · basen svarer, og Ida fastgør en kunde → raekken i basen har de gamle punkter OG det nye */
setTimeout(async function () {
  var fejl = [], N = 0, B = innerWidth;
  function tjek(b, t) { N++; if (!b) fejl.push(t); }
  function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function chips() { return [].filter.call(document.querySelectorAll("#bsForside .hj-gv-chip"), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }).map(function (e) { return e.textContent.trim(); }); }
  var ægte = sb, fra = ægte.from.bind(ægte);
  try {
    var koder = Object.keys(VIRKSOMHEDSKODER).filter(function (k) { return VIRKSOMHEDSKODER[k] && VIRKSOMHEDSKODER[k].aktiv !== false && erRigtigKunde(k); });
    tjek(koder.length >= 2, "selen har ikke to aktive kunder at fastgøre"); if (koder.length < 2) throw new Error("ingen kunder");
    var K1 = koder[0], K2 = koder[1], navn1 = venterKundeNavn(K1);
    var d = {}; try { d = JSON.parse(localStorage.getItem("SELE_DB") || "{}"); } catch (e) {}
    d.skema_svar = (d.skema_svar || []).filter(function (r) { return !(r.kode === "ENERGIDA" && r.navn === "Ida" && /^(kunde|side)_pins$/.test(r.skema)); });
    d.skema_svar.push({ id: "pinstab-k", kode: "ENERGIDA", navn: "Ida", skema: "kunde_pins", svar: [K1] }, { id: "pinstab-s", kode: "ENERGIDA", navn: "Ida", skema: "side_pins", svar: [{ id: "crm", navn: "Kunder" }] });
    localStorage.setItem("SELE_DB", JSON.stringify(d));
    function nyEnhed() {   /* som en frisk fane paa en ny enhed: intet hentet, ingen lokal kopi */
      try { localStorage.removeItem("vane_kunde_pins"); localStorage.removeItem("vane_side_pins"); } catch (e) {}
      try { delete (window.VANE_LAEST || {}).kunde_pins; delete (window.VANE_LAEST || {}).side_pins; } catch (e) {}
      KUNDE_PINS = []; SIDE_PINS = []; KUNDE_PINS_LOFTE = null; SIDE_PINS_LOFTE = null; try { pinsIgen.n = {}; } catch (e) {}
    }
    function harBegge(hvor) { var c = chips(); tjek(c.indexOf(navn1) > -1 && c.indexOf("Kunder") > -1, hvor + ": de fastgjorte genveje mangler paa Hjem (synlige chips: " + (c.join(" / ") || "ingen") + ", ventede »" + navn1 + "« og »Kunder«)"); }
    visDashSide("overblik"); await vent(600);

    /* A · basen er der ikke endnu */
    nyEnhed(); sb = null;
    try { await dashForsideTegn(); } catch (e) {}
    await vent(1000); sb = ægte;
    await vent(9000);
    harBegge("A (basen kom et sekund for sent)");
    try { await dashForsideTegn(); } catch (e) {} await vent(800);
    harBegge("A (Hjem tegnet igen)");

    /* B · langsom base, der svarer med fejl én gang */
    nyEnhed(); var gange = 0;
    ægte.from = function (t) { var q = fra(t); if (t !== "skema_svar" || gange > 1) return q; gange++;
      return { select: function () { var o = { eq: function () { return o; }, limit: function () { return new Promise(function (r) { setTimeout(function () { r({ data: null, error: { message: "timeout (sele)" } }); }, 2000); }); } }; return o; } }; };
    try { await dashForsideTegn(); } catch (e) {}
    ægte.from = fra;
    await vent(10000);
    harBegge("B (basen var langsom og svarede med fejl)");

    /* C · basen svarer ikke, og Ida trykker fastgør */
    nyEnhed(); KUNDE_PINS = [K1]; SIDE_PINS = [{ id: "crm", navn: "Kunder" }];
    ægte.from = function (t) { var q = fra(t); if (t !== "skema_svar") return q;
      var o = { select: function () { return o; }, eq: function () { return o; }, limit: function () { return Promise.resolve({ data: null, error: { message: "ingen forbindelse (sele)" } }); }, maybeSingle: function () { return Promise.resolve({ data: null, error: { message: "ingen forbindelse (sele)" } }); },
        upsert: function () { (window.__PINSTAB_SKREV = window.__PINSTAB_SKREV || []).push("upsert"); return q.upsert.apply(q, arguments); },
        update: function () { (window.__PINSTAB_SKREV = window.__PINSTAB_SKREV || []).push("update"); return q.update.apply(q, arguments); },
        insert: function () { (window.__PINSTAB_SKREV = window.__PINSTAB_SKREV || []).push("insert"); return q.insert.apply(q, arguments); } };
      return o; };
    window.__PINSTAB_SKREV = [];
    try { await kundePinSkift(K2); } catch (e) {}
    try { await sidePinSkift("klip", "Energida Studio"); } catch (e) {}
    ægte.from = fra;
    tjek(window.__PINSTAB_SKREV.length === 0, "C: et fastgør-klik skrev i skema_svar (" + window.__PINSTAB_SKREV.join(", ") + "), før listen var hentet fra basen");
    tjek(KUNDE_PINS.length === 1 && KUNDE_PINS[0] === K1, "C: listen i appen blev ændret, selv om basen ikke svarede (" + JSON.stringify(KUNDE_PINS) + ")");
    tjek(SIDE_PINS.length === 1 && SIDE_PINS[0].id === "crm", "C: sidelisten i appen blev ændret, selv om basen ikke svarede (" + JSON.stringify(SIDE_PINS) + ")");
    var d2 = JSON.parse(localStorage.getItem("SELE_DB") || "{}"), rk = (d2.skema_svar || []).filter(function (r) { return r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === "kunde_pins"; });
    tjek(rk.length === 1 && JSON.stringify(rk[0].svar) === JSON.stringify([K1]), "C: raekken kunde_pins i basen er ændret (" + JSON.stringify(rk.map(function (r) { return r.svar; })) + ")");

    /* D · basen svarer, og Ida fastgør en kunde */
    nyEnhed();
    try { await kundePinSkift(K2); } catch (e) {}
    await vent(400);
    var d3 = JSON.parse(localStorage.getItem("SELE_DB") || "{}"), rk3 = (d3.skema_svar || []).filter(function (r) { return r.kode === "ENERGIDA" && r.navn === "Ida" && r.skema === "kunde_pins"; });
    var sv = rk3.length ? rk3[0].svar : [];
    tjek(Array.isArray(sv) && sv.indexOf(K1) > -1 && sv.indexOf(K2) > -1, "D: efter fastgør i basen staar " + JSON.stringify(sv) + " — de gamle punkter skal blive staaende ved siden af det nye");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = ægte; try { ægte.from = fra; } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE PINSTAB FEJL " + B + ": " + f); });
  console.log(fejl.length ? "SELE PINSTAB FEJL " + B + ": " + fejl.length + " fund" : "SELE PINSTAB OK " + B + ": " + N + " tjek — de fastgjorte genveje kommer igen, naar basen svarer for sent eller med fejl, og et fastgør-klik skriver aldrig, før listen er hentet");
}, 3000);
