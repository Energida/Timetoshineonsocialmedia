/* KALFLDATO · DATOFLISEN UNDER »KOMMENDE OPSLAG« PÅ KUNDENS FORSIDE (Chef 30/12: »brug datoFlise(), men kun med KALFLISER-kontakten tændt … Flisen på 56 står midt i den samme kolonne på 64,
   så teksten står på samme lodrette linje som under »I dag«. Datostriben øverst røres ikke.«). Telefon (390) og computer (1440). Prøvedata kun i hukommelsen: et opslag i dag og et om to dage.
   1) slukket (som i dag): »Kommende opslag« har den gamle datobrik (.hf-dato) og ingen .dato-flise;
   2) tændt: rækken har datoFlise() — 56 × 56, »Tor · 31 · dec.« (ugedag · dato · måned) — midt i en kolonne på 64 (4 px hver vej, ±0,5), ingen .hf-dato i »Kommende opslag«,
      og teksten (.hf-rt) står på samme lodrette linje som under »I dag« (±0,5);
   2b) tændt: bogstavboksen (ugedagens og månedens linje) står mindst 3 px fra flisens kant foroven og forneden, ens ±1 (Chef 30/12: »Tor« og »dec.« stødte mod kanten med 16+22+16; faldt på 24f58488);
   3) begge: datostriben øverst har ingen .dato-flise, og Backstages kontakt (datoFliseTil) er slukket på kundens Forside.
   Falder på a48935e4 (den gamle brik også tændt), består på grenen kalfliser-4063 efter rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
  var DAG = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"], MDR = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  var isoD = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var nu = new Date(), om2 = new Date(); om2.setDate(om2.getDate() + 2);
  var hjemTegn = async function () { try { HU_OFF = 0; HU_VALGT = null; } catch (e) {} try { document.body.classList.remove("hjem-facit"); showTab(3); renderHome(); hjemUgeTegn(); } catch (e) {} await V(1300); };
  var raekke = function (sek, tit) { return [].filter.call(document.querySelectorAll("#screen3 " + sek + " .hf-rk"), function (r) { var b = r.querySelector(".hf-rt > b"); return synlig(r) && b && ren(b.getAttribute("data-hel") || b.textContent) === tit; })[0]; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    IDEER.push({ id: "kfd-1", titel: "Datoprøve i dag", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: isoD(nu), brief: { format: "Reel", hvemPerson: "Ida" } });
    IDEER.push({ id: "kfd-2", titel: "Datoprøve kommende", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: isoD(om2), brief: { format: "Reel", hvemPerson: "Ida" } });
    var stribe = function (hv) { var s = document.querySelector("#screen3 .hf-strib"); tjek(!!s, hv + ": datostriben øverst (.hf-strib) findes ikke"); tjek(!s || !s.querySelector(".dato-flise"), hv + ": datostriben øverst har fået en datoflise"); tjek(typeof datoFliseTil !== "function" || !datoFliseTil(), hv + ": Backstages datoflise (datoFliseTil) er tændt på kundens Forside"); };
    /* 1) slukket */
    try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
    await hjemTegn();
    var r0 = raekke(".hf-kop", "Datoprøve kommende");
    tjek(!!r0, W + " slukket: »Datoprøve kommende« står ikke under »Kommende opslag«");
    if (r0) { tjek(!!r0.querySelector(".hf-dato") && !r0.querySelector(".dato-flise"), W + " slukket: »Kommende opslag« er ikke som i dag (skal have den gamle datobrik, ingen datoflise)"); }
    stribe(W + " slukket");
    /* 2) tændt */
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    await hjemTegn();
    var r = raekke(".hf-kop", "Datoprøve kommende"), ri = raekke(".hf-idag", "Datoprøve i dag");
    tjek(!!r, W + " tændt: »Datoprøve kommende« står ikke under »Kommende opslag«"); tjek(!!ri, W + " tændt: »Datoprøve i dag« står ikke under »I dag«");
    tjek(![].some.call(document.querySelectorAll("#screen3 .hf-kop .hf-dato"), synlig), W + " tændt: »Kommende opslag« har stadig den gamle datobrik (.hf-dato)");
    if (r) {
      var f = r.querySelector(".dato-flise");
      tjek(!!f && synlig(f), W + " tændt: rækken har ingen datoFlise()");
      if (f) {
        var q = f.getBoundingClientRect(), fm = getComputedStyle(f), kq = { left: q.left - parseFloat(fm.marginLeft), right: q.right + parseFloat(fm.marginRight), top: q.top - parseFloat(fm.marginTop), bottom: q.bottom + parseFloat(fm.marginBottom) }; kq.width = kq.right - kq.left; kq.height = kq.bottom - kq.top;
        tjek(f.parentElement === r, W + " tændt: datoflisen står i en indpakning (billedværktøjet ser den så som en datobrik)");
        tjek(Math.abs(q.width - 56) < 0.6 && Math.abs(q.height - 56) < 0.6, W + " tændt: datoflisen er " + Math.round(q.width) + " × " + Math.round(q.height) + " (skal 56 × 56)");
        var em = f.querySelector("em"), b = f.querySelector("b"), i = f.querySelector("i");
        var tx = (em ? ren(em.textContent) : "") + "|" + (b ? ren(b.textContent) : "") + "|" + (i ? ren(i.textContent) : "");
        tjek(tx === DAG[om2.getDay()] + "|" + om2.getDate() + "|" + MDR[om2.getMonth()], W + " tændt: datoflisen viser »" + tx + "« (skal »" + DAG[om2.getDay()] + "|" + om2.getDate() + "|" + MDR[om2.getMonth()] + "«)");
        tjek(Math.abs(kq.width - 64) < 0.6 && Math.abs(kq.height - 64) < 0.6, W + " tændt: datoflisens kolonne er " + Math.round(kq.width) + " × " + Math.round(kq.height) + " (skal 64 × 64)");
        tjek(Math.abs((q.left - kq.left) - 4) < 0.6 && Math.abs((kq.right - q.right) - 4) < 0.6, W + " tændt: datoflisen står ikke midt i kolonnen på 64 (venstre " + (q.left - kq.left).toFixed(1) + ", højre " + (kq.right - q.right).toFixed(1) + ")");
        if (em && i) { var eq = em.getBoundingClientRect(), iq = i.getBoundingClientRect(), op = eq.top - q.top, ned = q.bottom - iq.bottom;
          tjek(op >= 3 - 0.01 && ned >= 3 - 0.01 && Math.abs(op - ned) <= 1, W + " tændt: bogstavboksen står " + op.toFixed(1) + " px fra kanten foroven og " + ned.toFixed(1) + " px forneden (skal mindst 3 begge steder, ens ±1)"); }
        var cf = getComputedStyle(f);
        tjek(cf.borderTopWidth === "1px" && /222, 222, 222/.test(cf.borderTopColor) && /255, 255, 255/.test(cf.backgroundColor), W + " tændt: datoflisen har ikke husets grå kant og hvide flade (" + cf.borderTopWidth + " " + cf.borderTopColor + ", " + cf.backgroundColor + ")");
      }
      var t = r.querySelector(".hf-rt"), ti = ri && ri.querySelector(".hf-rt");
      if (t && ti) { var d = t.getBoundingClientRect().left - ti.getBoundingClientRect().left; tjek(Math.abs(d) < 0.6, W + " tændt: teksten under »Kommende opslag« står " + d.toFixed(1) + " px fra teksten under »I dag«"); }
      else tjek(false, W + " tændt: teksten (.hf-rt) mangler i en af rækkerne");
    }
    stribe(W + " tændt");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IDEER = IDEER.filter(function (x) { return !/^kfd-/.test(String(x && x.id)); }); } catch (e) {}
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALFLDATO FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALFLDATO FEJLET " + fejl.length + " " + innerWidth : "SELE KALFLDATO OK " + innerWidth + ": " + n + " tjek — slukket som i dag; tændt datoFlise() 56 × 56 midt i kolonnen på 64, teksten på linje med »I dag«, datostriben urørt");
}, 3000);
