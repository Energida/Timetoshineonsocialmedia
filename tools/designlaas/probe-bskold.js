/* v____ · BACKSTAGE STÅR STILLE VED FRISK INDLÆSNING (spærre for fejlen 8/12, Ida: alle fliserne i Content Studio flytter sig).
   Målt på live 3531 og i testkopien: Backstage kunne bruges, mens browseren stadig læste dokumentet. Stilarkene efter skriptet (#csStil m.fl.) var ikke læst endnu,
   så fliserne blev tegnet uden stil (114 × 118 i stedet for 255 × 96) og hoppede på plads 0,2–0,4 s senere; på telefonen rykkede de 81 px.
   Prøven kræver: (1) låsen findes — mens <html> har klassen bs-laeser, er #dashMain skjult, og uden klassen er den synlig; (2) klassen er væk, når siden er læst;
   (3) siden indlæses en gang til i en ramme, og bliver Backstage klar, mens dokumentet stadig læses, skal #dashMain være skjult i det øjeblik og synlig bagefter.
   Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], W = window.innerWidth, fanget = "ikke fanget under læsningen";
  try {
    var H = document.documentElement, dm = document.getElementById("dashMain");
    if (!document.getElementById("bsLaeserStil")) fejl.push("stilarket #bsLaeserStil mangler");
    if (H.classList.contains("bs-laeser")) fejl.push("<html> har stadig klassen bs-laeser, efter at siden er læst");
    if (!dm || !document.body.classList.contains("dash-mode")) fejl.push("Backstage står ikke fremme");
    else {
      if (getComputedStyle(dm).visibility === "hidden") fejl.push("#dashMain er skjult på den færdige side");
      H.classList.add("bs-laeser"); var skjult = getComputedStyle(dm).visibility; H.classList.remove("bs-laeser");
      if (skjult !== "hidden") fejl.push("#dashMain er ikke skjult, mens dokumentet læses (visibility " + skjult + ")");
      if (getComputedStyle(dm).visibility === "hidden") fejl.push("#dashMain blev ikke synlig igen");
    }
    var hs = document.head ? document.head.querySelectorAll("script") : []; var foerst = -1;
    for (var i = 0; i < hs.length; i++) { if (/bs-laeser/.test(hs[i].textContent || "")) { foerst = i; break; } }
    if (foerst < 0) fejl.push("skriptet, der sætter bs-laeser, står ikke i <head>");
    /* (3) frisk indlæsning i en ramme */
    var fr = document.createElement("iframe"); fr.setAttribute("aria-hidden", "true"); fr.style.cssText = "position:fixed;left:-9999px;top:0;width:" + W + "px;height:800px;border:0;";
    fr.src = location.href.split("#")[0] + (location.href.indexOf("?") < 0 ? "?" : "&") + "kold=1#admin"; document.body.appendChild(fr);
    var set = false;
    for (var n = 0; n < 3000 && !set; n++) {
      await V(4);
      try {
        var d = fr.contentDocument; if (!d || !d.body || d.URL === "about:blank") continue;
        if (!d.body.classList.contains("dash-mode")) { if (d.readyState === "complete" && n > 2500) break; continue; }
        set = true; var m = d.getElementById("dashMain");
        if (d.readyState === "loading") {
          var v = m ? fr.contentWindow.getComputedStyle(m).visibility : "?";
          fanget = "fanget under læsningen, #dashMain " + v;
          if (v !== "hidden") fejl.push("frisk indlæsning: Backstage er klar, mens dokumentet læses, og #dashMain er synlig (visibility " + v + ")");
        }
      } catch (e) {}
    }
    if (set) {
      for (var k = 0; k < 1500; k++) { await V(10); try { if (fr.contentDocument.readyState !== "loading") break; } catch (e) { break; } }
      await V(150);
      try { var m2 = fr.contentDocument.getElementById("dashMain"); if (m2 && fr.contentWindow.getComputedStyle(m2).visibility === "hidden") fejl.push("frisk indlæsning: #dashMain er stadig skjult, efter at dokumentet er læst"); } catch (e) {}
    }
    try { fr.remove(); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 10).forEach(function (x) { console.log("SELE BSKOLD FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE BSKOLD FEJL " + W + ": " + fejl.length + " fund" : "SELE BSKOLD OK " + W + ": Backstage er skjult, til dokumentet er læst (" + fanget + ")");
}, 3500);
