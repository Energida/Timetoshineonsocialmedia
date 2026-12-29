/* KASSEFRI (REN FEJL, Fejltrådens nr. 11, Chef 29/12): med »Captionen er allerede skrevet« stod en tom grå kasse i fuld bredde under captionen på Handle.
   Det var det skjulte datafelt bf_hashtags: med kundens egen caption står det direkte i #briefWrap, og trinopdelingen (el.style.display = "") tog dets display:none.
   Nu: de skjulte datafelter (bf_hashtags, bf_caption) står aldrig synligt på noget trin — med captionen skrevet, med den tom og uden genvejen. Selens data. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var str = function (e) { var r = e.getBoundingClientRect(); return Math.round(r.width) + "x" + Math.round(r.height); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); }; window.saveBrief = function () { return Promise.resolve(true); };
    var opslag = [["kf1", { egenCaption: true, captionEgen: "Bag hver låge i vores julekalender gemmer der sig en lille overraskelse.\nKig forbi.", hashtags: "#julekalender" }, "captionen skrevet"],
                  ["kf2", { egenCaption: true, captionEgen: "" }, "captionen tom"],
                  ["kf3", { hashtags: "#julekalender" }, "uden genvejen"]];
    opslag.forEach(function (o) { IDEER.push({ id: o[0], titel: "Sådan bruger du vores nye julekalender", soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: Object.assign({ format: "Reel", platform: ["Instagram"], beskrivelse: "Julekalenderen i butikken" }, o[1]) }); });
    BRIEF_GENVEJ_TIL = true;
    for (var i = 0; i < opslag.length; i++) {
      var tb = document.querySelector("#screen7 .mb-baand > .cover-tilbage"); if (i && tb && tb.getClientRects().length) { tb.click(); await V(1500); }
      openBriefSide(opslag[i][0]); await V(3500);
      for (var s = 0; s <= 3; s++) {
        try { b3Vaelg("skriv"); } catch (e) {} await V(400);
        BRIEF_SIDE_AKTIV = s; BRIEF_TRIN_AKTIV = 0; try { briefMbVis("skriv", undefined, true); } catch (e) {} await V(1300);
        ["bf_hashtags", "bf_caption"].forEach(function (id) { var e = document.getElementById(id); if (!e) return; tjek(!vis(e), opslag[i][2] + ", trin " + s + ": det skjulte datafelt " + id + " står som tom kasse (" + str(e) + ")"); });
      }
    }
    tjek(n >= 12, "prøven nåede kun " + n + " tjek — den måler ikke det, den skal");
  } catch (e) { fejl.push("prøven stoppede: " + e.message); }
  if (fejl.length) { fejl.forEach(function (f) { console.log("SELE KASSEFRI FEJL " + W + ": " + f); }); console.log("SELE KASSEFRI FEJL " + W + ": " + fejl.length + " fund af " + n); }
  else console.log("SELE KASSEFRI OK " + n + " " + W + ": de skjulte datafelter står aldrig som tom kasse i briefen");
})();
