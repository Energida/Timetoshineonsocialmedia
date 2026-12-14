/* MENUSKIFTET HAKKER IKKE (Le Chef 14/12: »Del showTab op, så HAK bliver grøn for menuskiftene« — GitHubs HAK 1440 frøs 310–407 ms ved Idébanken og Hjem).
   MÅLT ubremset i rigtig tid: showTab 43–59 ms i én opgave (båndet på den skjulte side 10–18 ms, også via renderHome), skHoldSlip kørte luftVagt og skyggeVagt to gange,
   og Idébankens række (ibnMarkTegn) kørte 342 ms (CPU 8 gange ned) i en opgave lige efter visningen. Ved GitHubs fart må et sammenhængende stykke højst være ca. 25 ms.
   Prøven (strukturel, uafhængig af maskinens fart): mens holdet viser den gamle side, tegner showTab ikke båndet eller Hjems tilpasning i klikkets opgave;
   skHoldSlip kører luftVagt én gang og placerer Idébankens række, før siden vises (ingen kørsel til gode bagefter); siden kommer frem med båndets navn. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var org = {};
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(2500);
    tjek(!SK_HOLD, "holdet slap ikke efter skiftet til Kalenderen");
    var i = { st: 0, sl: 0 }, kald = {};
    var pak = function (nv, f) { org[nv] = window[nv]; window[nv] = function () { f(); return org[nv].apply(this, arguments); }; };
    var t = function (k) { kald[k] = (kald[k] || 0) + 1; };
    pak("mbCoverKnapperStil", function () { if (i.st) t("baand-i-showTab"); });
    pak("hfTilpas", function () { if (i.st) t("hfTilpas-i-showTab"); });
    pak("ibnMarkTegn", function () { if (i.st) t("ibnMarkTegn-i-showTab"); else if (i.sl) t("ibnMarkTegn-i-slip"); else if (!SK_HOLD && current === 2) t("ibnMarkTegn-efter"); });
    pak("luftVagt", function () { if (i.sl) t("luftVagt-i-slip"); });
    ["showTab", "skHoldSlip"].forEach(function (nv) { var o = window[nv]; org[nv] = o; var k = nv === "showTab" ? "st" : "sl"; window[nv] = function () { i[k]++; try { return o.apply(this, arguments); } finally { i[k]--; } }; });
    /* 1) Kalenderen → Idébanken */
    kald = {}; showTab(2);
    tjek(!!SK_HOLD, "1) Idébanken: intet hold — prøven måler ikke det, den skal");
    tjek(!kald["baand-i-showTab"], "1) Idébanken: båndet blev tegnet på den skjulte side i klikkets opgave (" + kald["baand-i-showTab"] + " gange)");
    var slipK = 0; await V(2500);
    tjek(!SK_HOLD, "1) Idébanken: holdet slap ikke inden 2,5 sek.");
    var s2 = document.getElementById("screen2");
    tjek(s2 && s2.classList.contains("active") && !s2.hasAttribute("data-bs-hold"), "1) Idébanken står ikke fremme");
    tjek((kald["luftVagt-i-slip"] || 0) <= 1, "1) Idébanken: skHoldSlip kørte luftVagt " + kald["luftVagt-i-slip"] + " gange (højst 1)");
    try { if (ibVaegPaa() && IB_VISNING === "ideer") { tjek((kald["ibnMarkTegn-i-slip"] || 0) >= 1, "1) Idébanken: rækken ved navnet blev ikke placeret, før siden blev vist"); tjek(!kald["ibnMarkTegn-efter"], "1) Idébanken: rækken blev placeret igen efter visningen (" + kald["ibnMarkTegn-efter"] + " gange)"); } } catch (e) {}
    var b2 = s2 && [].find.call(s2.children, function (e) { return e.classList && e.classList.contains("mb-baand"); });
    tjek(b2 && (b2.querySelector(".mb-navn").textContent || "").trim().length > 0, "1) Idébanken: båndet har intet navn efter visningen");
    /* 2) Idébanken → Hjem */
    kald = {}; window.__hfTilpasVent = true; showTab(3);
    tjek(!!SK_HOLD, "2) Hjem: intet hold — prøven måler ikke det, den skal");
    tjek(!kald["baand-i-showTab"], "2) Hjem: båndet blev tegnet på den skjulte side i klikkets opgave (" + kald["baand-i-showTab"] + " gange, fx via renderHome)");
    tjek(!kald["hfTilpas-i-showTab"], "2) Hjem: tilpasningen kørte i klikkets opgave");
    await V(2500);
    tjek(!SK_HOLD, "2) Hjem: holdet slap ikke inden 2,5 sek.");
    var s3 = document.getElementById("screen3");
    tjek(s3 && s3.classList.contains("active") && !s3.hasAttribute("data-bs-hold"), "2) Hjem står ikke fremme");
    tjek((kald["luftVagt-i-slip"] || 0) <= 1, "2) Hjem: skHoldSlip kørte luftVagt " + kald["luftVagt-i-slip"] + " gange (højst 1)");
    var b3 = s3 && [].find.call(s3.children, function (e) { return e.classList && e.classList.contains("mb-baand"); });
    if (b3 || innerWidth >= 900) tjek(b3 && (b3.querySelector(".mb-navn").textContent || "").trim().length > 0, "2) Hjem: båndet har intet navn efter visningen");   /* telefonens Hjem har sit eget foto-hero og intet bånd (låst 11/9) */
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  Object.keys(org).forEach(function (k) { window[k] = org[k]; });
  fejl.forEach(function (f) { console.log("SELE MENUHAK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE MENUHAK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE MENUHAK OK " + innerWidth + ": " + n + " tjek (klikket tegner ikke den skjulte side, visningen er én opgave)");
}, 3000);
