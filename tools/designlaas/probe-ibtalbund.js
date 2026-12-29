/* IBTALBUND (ren fejl 29/12, Ny kunde-tråden på 4045): Indbakkens tal i Backstages bundmenu talte på den gamle måde — alle ventende rækker uden Indbakkens filter (to-dos, godkendelser, dem, Ida har lagt til side) og ingen
   samtaler: »3«, hvor der stod 1, og kundens svar gav intet tal på 390, men 1 på 1440. Ét tal (17/12): bundmenuen viser det samme som sidemenuen (ibTal / ib3Antal).
   Prøven lægger tre ventende rækker ind, hvoraf Indbakken kun viser én (en to-do og en godkendelse sorteres fra), og kræver, at bundmenuens tal er lig sidemenuens tal, også når tallet skifter.
   Basen røres ikke: rækkerne lægges kun i hukommelsen og fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var gl = null;
  var tal = function () { try { return (typeof ib3Til === "function" && ib3Til()) ? ib3Antal() : ibTal(); } catch (e) { return null; } };
  var bund = function () { var sel = innerWidth < 768 ? "#dashBundnav .bs3-badge" : "[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"; var g = [].filter.call(document.querySelectorAll(sel), function (q) { return q.getClientRects().length; })[0]; return g ? String(g.textContent).trim() : "0"; };   /* telefonen: bundmenuen; computeren: sidemenuen (bundmenuen er skjult dér) */
  try {
    await V(2500);
    for (var i = 0; i < 60 && tal() === null; i++) await V(500);
    n++; if (tal() === null) throw new Error("Indbakkens tal blev aldrig hentet i selen");
    gl = (window.__VENTER || []).slice();
    window.__VENTER = gl.concat([
      { slags: "svar", kode: "PROEVE", id: "proeve-ibtalbund-1", titel: "PRØVE IBTALBUND svar" },
      { slags: "todo", kode: "PROEVE", id: "proeve-ibtalbund-2", titel: "PRØVE IBTALBUND to-do" },
      { slags: "godkend", kode: "PROEVE", id: "proeve-ibtalbund-3", titel: "PRØVE IBTALBUND godkend" }
    ]);
    try { bsIndbakkeBadge(); } catch (e) {} try { dashBundnavTegn("overblik"); } catch (e) {} await V(400);
    var t1 = tal(); n++; if (bund() !== String(t1)) fejl.push("menuen siger " + bund() + ", Indbakken tæller " + t1 + " (tre ventende rækker, Indbakken viser én)");
    /* tallet skifter: én række mere, som Indbakken viser */
    window.__VENTER.push({ slags: "svar", kode: "PROEVE", id: "proeve-ibtalbund-4", titel: "PRØVE IBTALBUND svar to" });
    try { bsIndbakkeBadge(); } catch (e) {} await V(400);
    var t2 = tal(); n++; if (t2 !== t1 + 1) fejl.push("Indbakkens tal steg ikke med én (" + t1 + " → " + t2 + ")");
    n++; if (bund() !== String(t2)) fejl.push("efter en ny række siger bundmenuen " + bund() + ", Indbakken tæller " + t2);
    /* sidemenuens tal er det samme */
    var sm = document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge");
    n++; if (sm && String(sm.textContent).trim() !== String(t2)) fejl.push("sidemenuen siger " + String(sm.textContent).trim() + ", Indbakken tæller " + t2);
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { if (gl) window.__VENTER = gl; try { bsIndbakkeBadge(); } catch (e) {} try { dashBundnavTegn("overblik"); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE IBTALBUND FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBTALBUND FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBTALBUND OK " + innerWidth + ": bundmenuens Indbakke-tal er Indbakkens eget tal, også når det skifter (" + n + " tjek)");
})();
