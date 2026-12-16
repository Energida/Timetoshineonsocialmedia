/* MØDESIDEN: DEN GAMLE SIDE STÅR STILLE, TIL MØDESIDEN VISES (fejltråden 16/12 for Le Chef — MELLEMTILSTANDE 390 »Mødesiden: åbn«: Kalenderen ændrede sig i første billede,
   og mødesiden kom først 375 ms efter. Gammel fejl, målt på 3712, 3729 og 3733. Årsag: Kalenderens body-klasser (content-facit, kal-ny-tlf, kal-uden-mark) blev taget af i samme
   øjeblik som skiftet, mens holdet stadig viste Kalenderen; html:has(body.kal-ny-tlf) skifter sidens baggrund, som frysningen ikke holder fast).
   Prøven (strukturel, telefonen): Kalenderen står fremme med sine klasser; mødesiden åbnes.
   1) så længe holdet viser Kalenderen, har body de samme klasser, og html og body har samme baggrund;
   2) mens mødesiden forberedes (skjult), er Kalenderens klasser taget af, så den måles, som den vises;
   3) når holdet slipper, er Kalenderens klasser væk, og mødesiden står fremme;
   4) en dataopdatering under holdet (hjemUgeTegn, som refreshOpgaver kalder — målt 570–740 ms inde i holdet ved CPU 8x) skriver ikke Kalenderens uge (#kalUgeTlf) om, mens holdet viser
      Kalenderen; omskrivningen kommer, når Kalenderen er skjult. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var KL = ["content-facit", "kal-ny-tlf", "kal-uden-mark"], glPh = window.phPlads, glForb = window.skHoldForbered, iF = 0;
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(2500);
    var foer = KL.filter(function (k) { return document.body.classList.contains(k); });
    tjek(foer.length > 0, "Kalenderen har ingen af klasserne " + KL.join(", ") + " — prøven måler ikke det, den skal");
    var bg = function () { return getComputedStyle(document.documentElement).backgroundColor + " / " + getComputedStyle(document.body).backgroundColor; }, bg0 = bg();
    var iForb = [];
    window.skHoldForbered = function () { iF++; try { return glForb.apply(this, arguments); } finally { iF--; } };
    window.phPlads = function () { if (iF) iForb.push(foer.filter(function (k) { return document.body.classList.contains(k); })); return glPh.apply(this, arguments); };
    var s8 = document.getElementById("screen8"), brud = null, set = 0;
    var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none"; };
    var se = function (hvor) { if (!SK_HOLD || !vis(s8)) return; set++; var mangler = foer.filter(function (k) { return !document.body.classList.contains(k); }); if (!brud && mangler.length) brud = hvor + ": " + mangler.join(", ") + " taget af"; var b = bg(); if (!brud && b !== bg0) brud = hvor + ": baggrunden skiftede (" + bg0 + " → " + b + ")"; };
    var k8 = document.getElementById("kalUgeTlf"), skrevI = 0, skrevEfter = 0;
    tjek(!!k8, "Kalenderens uge (#kalUgeTlf) findes ikke — prøven måler ikke det, den skal");
    var mo = new MutationObserver(function () { if (SK_HOLD && vis(s8)) skrevI++; else skrevEfter++; }); if (k8) mo.observe(k8, { childList: true });
    moedeSideAaben(); se("i klikkets egen opgave");
    try { hjemUgeTegn(); } catch (e) {}   /* dataopdateringen lander under holdet */
    tjek(!!SK_HOLD, "intet hold ved mødesiden — prøven måler ikke det, den skal");
    for (var i = 0; i < 300 && SK_HOLD; i++) { await V(5); se("efter " + (i * 5) + " ms"); }
    tjek(set > 1, "Kalenderen blev aldrig set under holdet — prøven måler ikke det, den skal");
    tjek(!brud, "1: Kalenderen ændrede sig, mens holdet viste den (" + brud + ")");
    tjek(iForb.length > 0, "2: mødesiden blev ikke forberedt (phPlads kørte ikke)");
    tjek(iForb.every(function (l) { return !l.length; }), "2: mødesiden blev målt med Kalenderens klasser på (" + iForb.map(function (l) { return l.join("+") || "ingen"; }).join(" · ") + ")");
    tjek(!SK_HOLD, "3: holdet slap ikke inden 1,5 sek.");
    await V(200); mo.takeRecords().forEach(function () { skrevEfter++; }); mo.disconnect();
    tjek(!skrevI, "4: Kalenderens uge blev skrevet om " + skrevI + " gang(e), mens holdet viste Kalenderen");
    tjek(skrevEfter > 0, "4: Kalenderens uge blev aldrig skrevet om efter skiftet — opdateringen gik tabt");
    var tilbage = KL.filter(function (k) { return document.body.classList.contains(k); });
    tjek(!tilbage.length, "3: Kalenderens klasser står stadig, efter mødesiden er vist (" + tilbage.join(", ") + ")");
    var s24 = document.getElementById("screen24"); tjek(s24 && s24.classList.contains("active") && vis(s24) && !vis(s8), "3: mødesiden står ikke fremme");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  window.phPlads = glPh; window.skHoldForbered = glForb;
  fejl.forEach(function (f) { console.log("SELE MOEDEHOLD FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE MOEDEHOLD FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE MOEDEHOLD OK " + innerWidth + ": " + n + " tjek (Kalenderen står stille under holdet, mødesiden måles og vises uden dens klasser, ugen skrives om efter skiftet)");
}, 3000);
