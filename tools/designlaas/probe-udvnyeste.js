/* UDVNYESTE (Ida 23/12 via Le Chef, kortet »To-do bliver som nu. Kun Udvikling får nyeste øverst.« · Ida: »Nej, overskredne øverst« om To-do): i fanen Udvikling på Backstages Hjem
   står punkter med frist først efter frist (som før), og punkter uden frist med det NYESTE øverst — et punkt, der lige er tilføjet, står øverst blandt dem uden frist.
   To-do er uændret (v2705: overskredne først). Prøven, Backstages Hjem på 390 og 1440, med prøvedata (en fastgjort liste »Udvikling« fra Get shit done). */
setTimeout(async function () {
  var fejl = [], N = 0, B = innerWidth;
  function tjek(b, t) { N++; if (!b) fejl.push(t); }
  function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  try {
    var idag = new Date(), iso = function (d) { return d.toISOString().slice(0, 10); }, om = function (n) { var d = new Date(idag); d.setDate(d.getDate() + n); return iso(d); };
    MR_RUM = [{ id: "unr", navn: "Udvikling", aktiv: true, felter: { hjem: { tid: "2026-12-12T10:00" }, frister: { un5: { dato: om(3) }, un1: { dato: om(1) } } } }]; MR_RUM_HENTET = true; MR_FELTER_KLAR = true;
    var P = function (id, t, op) { return { id: id, rum_id: "unr", slags: "tjekliste", tekst: t, oprettet: op }; };
    /* basen leverer nyeste først (order oprettet desc) — her blandet, så prøven ikke hviler på rækkefølgen */
    MR_NOTER = [P("un2", "UN Ældst uden frist", "2026-12-01T09:00:00Z"), P("un4", "UN Nyest uden frist", "2026-12-20T09:00:00Z"), P("un5", "UN Frist om tre dage", "2026-12-21T09:00:00Z"),
      P("un3", "UN Midt uden frist", "2026-12-10T09:00:00Z"), P("un1", "UN Frist i morgen", "2026-11-30T09:00:00Z")]; MR_NOTER_HENTET = true; MR_NOTER_KLAR = true;
    visDashSide("overblik"); await vent(800); try { await dashForsideTegn(); } catch (e) {} await vent(2500); try { hjFanerSaml(); } catch (e) {} await vent(300);
    try { hjFaneVaelg("gsd-unr"); } catch (e) {} await vent(300);
    var raekke = function () { var g = document.querySelector('.hj-gsd[data-doer="gsd-unr"]'); return g ? [].map.call(g.querySelectorAll('.hjt-rk[data-gsd]'), function (x) { return x.getAttribute('data-gsd'); }) : []; };
    var r1 = raekke();
    tjek(r1.length === 5, "Udvikling viser ikke de fem punkter (" + r1.join(",") + ") — prøven måler ikke det, den skal");
    tjek(r1.join(",") === "un1,un5,un4,un3,un2", "rækkefølgen er " + r1.join(",") + " (skal være frist i morgen, frist om tre dage, så nyeste uden frist øverst: un1,un5,un4,un3,un2)");
    /* et nyt punkt (lagt øverst i MR_NOTER som gsdPunktNy gør) står øverst blandt dem uden frist */
    MR_NOTER = [P("un6", "UN Lige tilføjet", new Date().toISOString())].concat(MR_NOTER);
    try { gsdHjemTegnEt("unr"); } catch (e) {} await vent(300);
    var r2 = raekke();
    tjek(r2.indexOf("un6") === 2, "et lige tilføjet punkt står som nr. " + (r2.indexOf("un6") + 1) + " (skal stå øverst under punkterne med frist: " + r2.join(",") + ")");
    /* uden oprettet (fx et punkt, der ikke har fået tiden fra basen) bevarer listen basens rækkefølge */
    MR_NOTER = [P("un7", "UN Uden tid A", ""), P("un8", "UN Uden tid B", "")].concat(MR_NOTER.filter(function (n) { return n.id === "un1"; }));
    try { gsdHjemTegnEt("unr"); } catch (e) {} await vent(300);
    var r3 = raekke();
    tjek(r3.join(",") === "un1,un7,un8", "punkter uden tid står ikke i basens rækkefølge efter fristen (" + r3.join(",") + ")");
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE UDVNYESTE " + (fejl.length ? "FEJL " + B + ": " + fejl.join(" ## ") : "OK " + N + " " + B + ": Udvikling viser frister først og ellers det nyeste øverst"));
}, 3000);
