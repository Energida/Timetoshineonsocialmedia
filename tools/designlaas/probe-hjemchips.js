/* v____ · DE FASTGJORTE CHIPS PÅ BACKSTAGES HJEM STÅR PÅ ÉN RÆKKE MED SWIPE (Ida 9/12 med billede fra telefonen: »Mine fastgjorte chips skal stå på en række så jeg
   kan swipe mellem dem så de kun fylder 1 række«). Vælter »ombrudt på flere linjer« fra 23/11 (v3445) og følger låsen 25/10 (chips på én linje, swipe sidelæns).
   Prøven fastgør otte kunder (flere, end skærmen kan rumme), tegner Hjem og måler på telefonen: alle chips på samme linje, rækken ruller sidelæns, siden selv
   ruller ikke sidelæns, den sidste chip kan swipes helt ind, chippen er 32 høj med trykfelt 44 inde i rækken, og et tryk rammer chippen.
   COMPUTEREN HAR SAMME CHIP-RÆKKE (Ida 9/12: »Vil du ikke også gøre de fastgjorte chips genveje mindre på computeren, så det også bare er almindelige chips på
   computeren, så de fylder mindre og rykker resten af siden op«): ingen fliser med nål på Hjem på nogen bredde. Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], maalt = "";
  try {
    try { await kundePinsHent(); } catch (e) {}
    var koder = Object.keys(VIRKSOMHEDSKODER || {}).filter(function (k) { return VIRKSOMHEDSKODER[k] && VIRKSOMHEDSKODER[k].aktiv !== false; }).slice(0, 8);
    if (koder.length < 5) fejl.push("prøven har kun " + koder.length + " kunder at fastgøre — den måler ikke det, den skal");
    KUNDE_PINS.length = 0; koder.forEach(function (k) { KUNDE_PINS.push(k); });
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    try { await dashForsideTegn(); } catch (e) {} await V(1500);
    try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {}   /* dagens kort (hilsenen ved åbning) ligger over hele skærmen de første sekunder og lukker selv; her måles Hjem under det */
    var rk = document.querySelector("#dside-overblik .hj-gv"); var chips = rk ? [].slice.call(rk.querySelectorAll(".hj-gv-chip")) : [];
    var naale = document.querySelectorAll("#dside-overblik #bsForside .bs3-doer.lav .bs3-naal").length;
    if (naale) fejl.push(naale + " fastgjorte står stadig som fliser med nål på Hjem — de skal være chips på alle bredder");
    if (!rk || !rk.getClientRects().length) fejl.push("chip-rækken blev ikke tegnet på Hjem");
    else {
      if (chips.length !== koder.length) fejl.push(chips.length + " chips for " + koder.length + " fastgjorte");
      rk.scrollLeft = 0; await V(100);
      var q = rk.getBoundingClientRect(); var toppe = {};
      chips.forEach(function (c) { var b = c.getBoundingClientRect(); toppe[Math.round(b.top)] = 1; if (Math.abs(b.height - 32) > 0.6) fejl.push("chippen »" + c.textContent.trim().slice(0, 20) + "« er " + Math.round(b.height) + " høj, ikke 32");
        if (b.top - q.top < 5.5 || q.bottom - b.bottom < 5.5) fejl.push("trykfeltet på 44 om »" + c.textContent.trim().slice(0, 20) + "« klippes af rækken (" + Math.round(b.top - q.top) + " over, " + Math.round(q.bottom - b.bottom) + " under)"); });
      var linjer = Object.keys(toppe).length;
      if (linjer !== 1) fejl.push("de fastgjorte chips står på " + linjer + " linjer, ikke én");
      if (q.height > 46) fejl.push("rækken er " + Math.round(q.height) + " høj — den fylder mere end én linje");
      if (innerWidth < 900 && !(rk.scrollWidth > rk.clientWidth + 20)) fejl.push("rækken kan ikke swipes: indholdet er " + rk.scrollWidth + " bredt i en række på " + rk.clientWidth);
      var ox = getComputedStyle(rk).overflowX; if (ox !== "auto" && ox !== "scroll") fejl.push("rækken ruller ikke sidelæns (overflow-x er " + ox + ")");
      if (q.left < -0.5 || q.right > innerWidth + 0.5) fejl.push("rækken går ud over skærmen (" + Math.round(q.left) + " til " + Math.round(q.right) + " af " + innerWidth + ")");
      var de = document.documentElement; var sx0 = scrollX; scrollTo(200, scrollY); await V(80);
      if (scrollX > 1 || de.scrollWidth > innerWidth + 1) fejl.push("hele siden ruller sidelæns (" + de.scrollWidth + " bred på " + innerWidth + ")"); scrollTo(sx0, scrollY);
      var foerste = chips[0], sidste = chips[chips.length - 1];
      if (foerste) { foerste.scrollIntoView({ block: "center" }); await V(150); q = rk.getBoundingClientRect(); var fb = foerste.getBoundingClientRect(); var ramt = document.elementFromPoint(fb.left + fb.width / 2, fb.top + fb.height / 2);
        if (ramt !== foerste) fejl.push("et tryk midt på den første chip rammer " + (ramt ? (ramt.tagName + "." + String(ramt.className).slice(0, 30)) : "intet")); }
      if (sidste) { var sb0 = sidste.getBoundingClientRect(); if (innerWidth < 900 && sb0.left < q.right - 1 && chips.length >= 6) fejl.push("alle chips kan ses uden swipe — prøven fik ikke fyldt rækken");
        rk.scrollLeft = rk.scrollWidth; await V(200); var sb = sidste.getBoundingClientRect(); q = rk.getBoundingClientRect();
        if (sb.right > q.right + 1 || sb.left < q.left - 1) fejl.push("den sidste chip kan ikke swipes helt ind (" + Math.round(sb.left) + "–" + Math.round(sb.right) + " i rækken " + Math.round(q.left) + "–" + Math.round(q.right) + ")");
        var ramt2 = document.elementFromPoint(sb.left + sb.width / 2, sb.top + sb.height / 2); if (ramt2 !== sidste) fejl.push("et tryk midt på den sidste chip efter swipe rammer " + (ramt2 ? (ramt2.tagName + "." + String(ramt2.className).slice(0, 30)) : "intet")); }
      maalt = chips.length + " chips på én linje, rækken " + Math.round(q.height) + " høj og " + rk.clientWidth + " bred med " + rk.scrollWidth + " at swipe i; siden ruller ikke sidelæns";
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE HJEMCHIPS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMCHIPS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMCHIPS OK " + innerWidth + ": " + maalt);
}, 3500);
