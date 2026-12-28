/* BRIEFTIP (REN FEJL 27/12, Idas regel 6): den lyseblå tip-flise (#briefTipTlf) skal stå ved første åbning af briefen — før kom den først efter et trinskift,
   fordi briefRest satte BRIEF_MB_VIS uden om briefMbVis, så briefProcesTegn aldrig kørte ved landingen.
   Måles som en kunde UDEN briefProcesTrin(0) ved landingen, på 390 og 1440:
   · landingen har præcis én #briefTipTlf i #briefWrap, med trinnets tekst, og den står (eller er skjult) præcis som efter et trinskift (1440 viser den som live: skjult, fordi computeren har tippet i #briefHjaelp);
   · på 390 er den synlig på Fakta ved landingen;
   · efter et trinskift (Idéen → Fakta) står den der præcis ÉN gang, aldrig to, og samme sted. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var tips = function () { return document.querySelectorAll("#briefTipTlf"); };
  var tilstand = function () { var t = tips()[0]; if (!t) return null; var c = getComputedStyle(t), q = t.getBoundingClientRect(); return { syn: q.width > 0 && q.height > 0 && c.display !== "none" && c.visibility !== "hidden" && !t.hidden, top: Math.round(q.top + ((document.querySelector(".content") || {}).scrollTop || 0) + scrollY), h: Math.round(q.height), far: t.parentElement && t.parentElement.id, tekst: String(t.innerText || "").replace(/\s+/g, " ").trim() }; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); };
    IDEER.push({ id: "btip1", titel: "Prøvedata · Sådan vælger du den rigtige egetræsplanke", soejle: "Produkt", type: "Karrusel", status: "Brief i gang", dato: "2026-12-28",
      brief: { format: "Karrusel", platform: ["Instagram"], beskrivelse: "Prøvedata · Vi viser tre planker side om side.", maal: "At kunden tør vælge selv", slides: [] } });
    openBriefSide("btip1"); await V(3500);
    var trin = BRIEF_SIDE_AKTIV + ":" + BRIEF_TRIN_AKTIV;
    tjek(BRIEF_MB_VIS === "skriv" && BRIEF_SIDE_AKTIV === 0, W + ": briefen landede ikke på skrivesidens første trin (" + BRIEF_MB_VIS + " " + trin + ")");
    var a = tilstand();
    tjek(tips().length === 1, W + ": ved første åbning står tip-flisen " + tips().length + " gange (skal 1)");
    if (a) {
      tjek(a.far === "briefWrap", W + ": tip-flisen står ikke i #briefWrap ved første åbning (" + a.far + ")");
      tjek(/1A · Produkt/.test(a.tekst), W + ": tip-flisen har ikke trinnets tekst ved første åbning (»" + a.tekst.slice(0, 40) + "«)");
      if (W < 900 && document.body.classList.contains("bmn-paa")) tjek(!a.syn || a.h === 0, W + ": tip-flisen står i den nye mobilbrief (BRIEFMOBIL-NY: ingen tip-flise på telefonen)"); else /* BRIEFMOBIL-NY tændt */
      if (W < 900) tjek(a.syn && a.h > 20, W + ": tip-flisen er ikke synlig på Fakta ved første åbning (højde " + a.h + ")");
    }
    try { briefProcesTrin(1); } catch (e) {} await V(1500);
    try { briefProcesTrin(0); } catch (e) {} await V(1500);
    var b = tilstand();
    tjek(tips().length === 1, W + ": efter et trinskift står tip-flisen " + tips().length + " gange (skal præcis 1)");
    if (a && b) {
      tjek(a.syn === b.syn, W + ": tip-flisen er " + (a.syn ? "synlig" : "skjult") + " ved første åbning, men " + (b.syn ? "synlig" : "skjult") + " efter et trinskift");
      if (b.syn) tjek(Math.abs(a.top - b.top) <= 1 && Math.abs(a.h - b.h) <= 1, W + ": tip-flisen står et andet sted ved første åbning (y" + a.top + ", " + a.h + " høj) end efter et trinskift (y" + b.top + ", " + b.h + " høj)");
      tjek(a.tekst === b.tekst, W + ": tip-flisen har en anden tekst ved første åbning end efter et trinskift");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE BRIEFTIP FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFTIP FEJL " + W + ": " + fejl.length + " fund af " + n : "SELE BRIEFTIP OK " + W + ": tip-flisen står ved første åbning, præcis én gang og som efter et trinskift (" + n + " tjek)");
})();
