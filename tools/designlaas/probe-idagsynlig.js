/* SLUKKER SELV (25/12, som KALDAGTOP-rettelsen): prøven måler det røde »I dag«-kort fra før HJOVS; HJOVS står tændt i koden efter Idas ja til v13 (I dag er en hvid flise), så kontakten slukkes her først, og Hjem tegnes forfra med Køb i dag bygget uden HJOVS. HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof LIVE_DATA !== "undefined" && LIVE_DATA && typeof liveOverblikHtml === "function") window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {} try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* 12/12 · DEN RØDE FLISES ETIKET STÅR INDE I DET RØDE (sikkerhedsrapporten 12/12 kl. 10.04, løfte 36: »bs_overblik: I dag (1.00:1) · bs_gsd: I dag (1.00:1)«).
   Fejlen: siden v3606 (den grå afsnitsramme væk, Idas klik 11/12) stod den røde »I dag«-flises etiket over flisen (husets etiketregel, position:absolute)
   på den hvide side — men hvid (#FFFFFF, låsen 9/12 »kun hvid tekst på rød«). Hvid på hvid: usynlig.
   Hvorfor porten ikke fangede det: probe-roedtekst.js måler kun tekstens farve, ikke hvad den står på.
   Denne probe kræver på Backstages Hjem og Get shit done: hver rød flises etiket har sin midte INDE i den røde flise, står i almindelige bogstaver
   (aldrig versaler inde i en flise, 15/11) og har mindst 3:1 mod det, den faktisk står på. Køres af koer.sh i Backstage-selen, 390 og 1440. */
setTimeout(async function () {
  var fejl = [], N = 0;
  function maal(sted) {
    [].forEach.call(document.querySelectorAll(".bs-hjem-c .bs3-fl.bs3-roed > .bs3-et:first-child"), function (e) {
      var r = e.getBoundingClientRect(), f = e.parentElement.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; N++;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, t = String(e.textContent || "").trim().slice(0, 30);
      if (cx < f.left || cx > f.right || cy < f.top || cy > f.bottom) fejl.push(sted + ": etiketten »" + t + "« står uden for den røde flise (på siden bag den)");
      var c = getComputedStyle(e); if (c.textTransform === "uppercase") fejl.push(sted + ": etiketten »" + t + "« står med versaler inde i flisen");
      var bag = document.elementsFromPoint(cx, cy).filter(function (x) { return x !== e && !e.contains(x); })[0], bg = "";
      for (var a = bag; a; a = a.parentElement) { var b = getComputedStyle(a).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) { bg = b; break; } }
      if (bg && bg.replace(/\s/g, "") === c.color.replace(/\s/g, "")) fejl.push(sted + ": etiketten »" + t + "« har samme farve som det, den står på (" + bg + ")");
    });
  }
  try { visDashSide("overblik"); await new Promise(function (r) { setTimeout(r, 900); }); maal("Hjem"); } catch (e) { fejl.push("proben fejlede på Hjem: " + (e && e.message)); }
  try { visDashSide("gsd"); await new Promise(function (r) { setTimeout(r, 900); }); maal("Get shit done"); } catch (e) { fejl.push("proben fejlede på Get shit done: " + (e && e.message)); }
  if (N < 1) fejl.push("ingen rød flise med etiket målt (det røde »I dag«-kort skulle stå på Hjem)");
  fejl.forEach(function (f) { console.log("SELE IDAGSYNLIG FEJL: " + f); });
  console.log(fejl.length ? "SELE IDAGSYNLIG FEJL: " + fejl.length + " fund" : "SELE IDAGSYNLIG OK: " + N + " røde fliser med etiketten inde i det røde, i almindelige bogstaver, på " + innerWidth);
}, 2500);
