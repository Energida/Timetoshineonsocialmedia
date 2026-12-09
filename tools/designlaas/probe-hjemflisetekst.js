/* v____ · INGEN TEKST UD OVER SIN FLISE PÅ BACKSTAGES HJEM (spærre for fejlen rettet i 3527: underteksten i talfliserne gik op til 79 px ud over flisen på computer,
   fordi knappen arvede »ingen ombrydning«, og fliserne aldrig var set på 1024 og 1280). Ida 8/12: »hver eneste gang vi finder en fejl … sørger for, at vores
   sikkerhedskontrol … bliver opdateret, sådan at vi ikke laver de samme fejl igen«.
   En flise = et element på Hjem med runde hjørner (mindst 10 px) og kant eller skygge. For hver synlig tekst på Hjem findes den nærmeste flise, og tekstens egne
   bokse (Range, altså det, øjet ser — ikke elementets boks) må højst gå 1 px ud over flisens kant. Tekst, der klippes af en forælder med skjult overløb, ses ikke
   uden for flisen og tælles ikke her. Prøven sår lange ord i talflisernes undertekst, så fejlen fra 3527 ville falde igen. Køres af koer.sh på 390, 1024, 1280 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], antal = 0, fliser = 0;
  try {
    var rod = document.getElementById("dside-overblik"); if (!rod || !rod.getClientRects().length) { try { visDashSide("overblik"); } catch (e) {} await V(1500); rod = document.getElementById("dside-overblik"); }
    if (!rod || !rod.getClientRects().length) fejl.push("Backstages Hjem blev ikke tegnet");
    else {
      /* den lange undertekst fra 3527: hver talflises undertekst får en rigtig lang linje, som i den levende app */
      [].forEach.call(rod.querySelectorAll(".dt-tal"), function (f) { var u = f.lastElementChild; if (u && u.children.length === 0 && u !== f.firstElementChild) u.textContent = "3 afventer adgangskode · 2 uden første lektion endnu"; });
      await V(300);
      var erFlise = function (e) { var c = getComputedStyle(e); if (!(parseFloat(c.borderTopLeftRadius) >= 10)) return false; return c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0; };
      var set = [];
      var tw = document.createTreeWalker(rod, NodeFilter.SHOW_TEXT, null), nd;
      while ((nd = tw.nextNode())) {
        if (!nd.textContent.trim()) continue; var p = nd.parentElement; if (!p || !p.getClientRects().length) continue;
        var pc = getComputedStyle(p); if (pc.visibility === "hidden" || parseFloat(pc.opacity) === 0) continue;
        var fl = null, klippet = false;
        for (var e = p; e && e !== rod; e = e.parentElement) { if (erFlise(e)) { fl = e; break; } var o = getComputedStyle(e); if (o.overflowX !== "visible" || o.overflowY !== "visible") klippet = true; }
        if (!fl) continue; if (set.indexOf(fl) < 0) set.push(fl);
        if (klippet) continue;
        var fc = getComputedStyle(fl); if (fc.overflowX !== "visible" && fc.overflowY !== "visible") continue;   /* flisen klipper selv: teksten ses ikke udenfor */
        var fq = fl.getBoundingClientRect(); var rg = document.createRange(); rg.selectNodeContents(nd);
        var bokse = rg.getClientRects(); antal++;
        for (var i = 0; i < bokse.length; i++) { var b = bokse[i]; if (b.width < 1 || b.height < 1) continue;
          if (b.bottom <= fq.top + 1 || b.top >= fq.bottom - 1 || b.right <= fq.left + 1 || b.left >= fq.right - 1) continue;   /* MÅLT 8/12: flisens overskrift (»Køb i dag«) står med vilje HELT uden for flisen, 25 px over — fejlen er tekst, der KRYDSER kanten */
          var ud = Math.max(fq.left - b.left, b.right - fq.right, fq.top - b.top, b.bottom - fq.bottom);
          if (ud > 1) { fejl.push("»" + nd.textContent.trim().slice(0, 40) + "« går " + Math.round(ud) + " px ud over sin flise (" + String(fl.className).slice(0, 40) + ", flise " + Math.round(fq.width) + " bred)"); break; } }
      }
      fliser = set.length;
      if (fliser < 3) fejl.push("kun " + fliser + " fliser fundet på Hjem — prøven måler ikke det, den skal");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE HJEMFLISETEKST FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMFLISETEKST FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMFLISETEKST OK " + innerWidth + ": " + antal + " tekster i " + fliser + " fliser på Backstages Hjem bliver inden for flisens kant");
}, 3500);
