/* HJEMSTORY · KALFLISER RØRER KUN CONTENTKALENDEREN (Chef 29/12: »Med kontakten slukket skal kunden se præcis det samme som i dag«; KALFLISER gælder kalenderfliserne, ikke Hjem).
   Prøvedata kun i hukommelsen (et opslag, en story med 3 slides og et forslag i dag). Telefon (390) og computer (1440):
   1) kontakten findes (kalflTil) og er slukket som standard (KALFLISER_TAENDT = false);
   2) slukket: Kalenderen har ingen KALFLISER-klasser (.kalfl), og storyen står med sin egen titel og status som i dag (»Ikke startet · 3 stories«);
   3) Hjem (forsiden) er tegn for tegn den samme med kontakten tændt som slukket: samme tekster, samme rækker, samme symboler — ingen .kalfl på Hjem.
   Faldt på live 98562304 (udgave 4046: kontakten findes ikke), består på grenen kalfliser. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900;
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { localStorage.removeItem("kalfliser"); } catch (e) {}
    tjek(typeof kalflTil === "function", "kontakten KALFLISER (kalflTil) findes ikke");
    tjek(typeof KALFLISER_TAENDT !== "undefined" && KALFLISER_TAENDT === false && typeof kalflTil === "function" && kalflTil() === false, "kontakten KALFLISER er ikke slukket som standard");
    var d = new Date(), D = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "hst-1", titel: "Bag kulissen i køkkenet", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    IDEER.push({ id: "hst-2", titel: "Story 1", type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: [{ t: "Tekst", q: "Hvad tror du?" }, { t: "", q: "Se resultatet" }, { t: "", q: "", s: ["Ja", "Nej"] }, { t: "", q: "", s: ["", ""], m: "" }] } });
    IDEER.push({ id: "hst-3", titel: "Sådan arbejder vi med farver", type: "Reel", format: "Reel", status: "Klar til godkendelse", soejle: "2A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    /* 2) Kalenderen slukket */
    showTab(8); await V(1200);
    if (PC) { try { calUgeStart = (function () { var m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); m.setHours(0, 0, 0, 0); return m; })(); calVisning("uge"); } catch (e) {} }
    else { try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} }
    await V(1000);
    var kalRod = document.getElementById(PC ? "screen8" : "kalUgeTlf");
    tjek(!!kalRod && !kalRod.querySelector(".kalfl, .kalfl-grid"), "slukket: Kalenderen har KALFLISER-klasser");
    var kt = kalRod ? ren(kalRod.textContent) : "";
    tjek(kt.indexOf("Story 1") > -1 && kt.indexOf("Ikke startet · 3 stories") > -1, "slukket: storyen står ikke med sin egen titel og »Ikke startet · 3 stories« som i dag");
    /* 3) Hjem tændt = slukket */
    var hjem = async function () { try { HU_OFF = 0; HU_VALGT = null; } catch (e) {} try { document.body.classList.remove("hjem-facit"); showTab(3); renderHome(); hjemUgeTegn(); } catch (e) {} await V(1300);
      var r = [].filter.call(document.querySelectorAll("#screen3 .hf"), function (x) { return x.getClientRects().length && x.getBoundingClientRect().height > 20; })[0];
      if (!r) return { tekst: "", html: "", kalfl: 0 };
      var rk = [].map.call(r.querySelectorAll(".hf-rk"), function (x) { var s = x.querySelector(".hf-sym svg"); return ren(x.textContent) + " | " + (s ? s.innerHTML.replace(/\s+/g, "") : "") + " | " + String(x.className); }).join(" ## ");
      return { tekst: ren(r.textContent), html: rk, kalfl: r.querySelectorAll(".kalfl").length }; };
    var a = await hjem();
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var b = await hjem();
    tjek(a.tekst.length > 20 && a.tekst.indexOf("Bag kulissen i køkkenet") > -1, "Hjem viser ikke prøvens opslag (" + a.tekst.slice(0, 80) + ")");
    tjek(a.tekst === b.tekst, "Hjem skifter tekst, når KALFLISER tændes (slukket »" + a.tekst.slice(0, 120) + "« · tændt »" + b.tekst.slice(0, 120) + "«)");
    tjek(a.html === b.html, "Hjems rækker (klasser eller symboler) skifter, når KALFLISER tændes");
    tjek(b.kalfl === 0, "Hjem har " + b.kalfl + " KALFLISER-elementer med kontakten tændt");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE HJEMSTORY FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMSTORY FEJLET " + fejl.length + " " + innerWidth : "SELE HJEMSTORY OK " + innerWidth + ": " + n + " tjek — KALFLISER er slukket som standard, Kalenderen slukket er som i dag, og Hjem er den samme tændt og slukket");
}, 400);
