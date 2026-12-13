/* v____ · HVERT AFSNIT PÅ BACKSTAGES HJEM STÅR I EN RAMME (spærre for fejlen 8/12: Hjem blev bygget før låsen 25/11 og aldrig fejet; Ida 7/12: »lav tydelige baggrundsfliser
   på mit admin dashboard så tingene der hænger sammen er rammet ind!«). Hver synlig flise på Hjem (hvid flade med runde hjørner og kant eller skygge) skal have en forælder,
   der er husets afsnitsramme: #F8F8F8, kant #DEDEDE, hjørne 20. Og feltet »Tilføj to-do« på Hjem har ingen mikrofon (Idas klik 8/12). Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], fliser = 0, rammer = [];
  try {
    var rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik");
    if (!rod || !rod.getClientRects().length) { try { visDashSide("overblik"); } catch (e) {} await V(1500); rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik"); }
    if (!rod || !rod.getClientRects().length) fejl.push("Backstages Hjem blev ikke tegnet");
    else {
      /* 11/12 (Ida: »jeg vil heller ikke have den grå baggrund her! følg manualen«): afsnittet er stadig rammen om fliserne, men uden grå flade og kant — etiket + hvide fliser direkte på siden (spærre HJEMLAAS) */
      var erRamme = function (e) { var c = getComputedStyle(e); return e.matches(".hj-ramme, .lv-foer, #bsNu, #bsNuRes, .lv-rest .lv-afd, #bsKap, #bsTabel, #bsInde, #bsTodoHjem") && (c.backgroundColor === "rgba(0, 0, 0, 0)" || c.backgroundColor === "transparent") && !(parseFloat(c.borderTopWidth) > 0); };
      var erFlise = function (e) { var c = getComputedStyle(e); if (c.backgroundColor !== "rgb(255, 255, 255)" || !(parseFloat(c.borderTopLeftRadius) >= 10)) return false; return c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0; };
      [].forEach.call(rod.querySelectorAll("*"), function (e) {
        if (!e.getClientRects().length) return; var q = e.getBoundingClientRect(); if (q.width < 60 || q.height < 30) return;
        if (!erFlise(e)) return; if (e.closest(".bs3-grid4")) return;   /* genvejene står ved coveret (4/10), ikke i et afsnit */
        fliser++; var r = null; for (var p = e.parentElement; p && p !== rod.parentElement; p = p.parentElement) { if (erRamme(p)) { r = p; break; } }
        if (!r) { if (fejl.length < 12) fejl.push("flisen »" + (e.textContent || "").trim().slice(0, 30) + "« (" + String(e.className).slice(0, 30) + ") står ikke i en afsnitsramme"); } else if (rammer.indexOf(r) < 0) rammer.push(r); });
      if (fliser < 3) fejl.push("kun " + fliser + " fliser fundet på Hjem — prøven måler ikke det, den skal");
      if (!fejl.length && rammer.length < 2) fejl.push("kun " + rammer.length + " afsnitsramme på Hjem");
      var felt = [].filter.call(rod.querySelectorAll("input, textarea"), function (i) { return /tilføj to-do/i.test(i.getAttribute("placeholder") || "") && i.getClientRects().length; })[0];
      if (!felt) fejl.push("feltet »Tilføj to-do« blev ikke fundet på Hjem");
      else { var vaert = felt.closest(".sendfelt, .hjt-fl") || felt.parentElement; var mik = [].filter.call(vaert.querySelectorAll("button, [role=button]"), function (b) { return b.getClientRects().length && /mik|tal i stedet/i.test((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + b.className); });
        if (mik.length) fejl.push("feltet »Tilføj to-do« på Hjem har en mikrofon"); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE HJEMRAMMER FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMRAMMER FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMRAMMER OK " + innerWidth + ": " + fliser + " fliser på Backstages Hjem står i " + rammer.length + " afsnitsrammer, og »Tilføj to-do« har ingen mikrofon");
}, 3500);
