/* »MARKÉR SOM FÆRDIG« BLINKER, NÅR DEN ER KLAR (Ida 10/12: »det ville være så vanvittigt sejt at kunne gøre, at den knap der, den blinker«).
   Spærre: i en lektion med video, der ikke er set, blinker knappen ikke. Når videoen er set til ende (lekVideoSlut), har den røde knap animationen lkFaerdigBlink. Prøvedata fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length > 1; }), l = m.lektioner[1], l0 = m.lektioner[0];
    var gl = { video: l.video, set: KURSUS_SET[l.id], set0: KURSUS_SET[l0.id] };
    l.video = 'lektion.mp4'; KURSUS_SET[l0.id] = true; delete KURSUS_SET[l.id]; try { var s0 = lekSlutHent(); delete s0[String(l.id)]; localStorage.setItem('lek_slut_' + (currentKode || 'X'), JSON.stringify(s0)); } catch (e) {}
    visLektion(l.id); await V(1300);
    var knap = function () { return document.querySelector('#lekMain .lk-faerdig') || document.querySelector('#lekVis .lk-faerdig'); };
    /* testens Chrome har »reducér bevægelse« slået til, så animationen måles ikke på den beregnede stil, men på om blinkereglen findes og rammer knappen */
    var regel = null; [].forEach.call(document.styleSheets, function (ss) { var r = []; try { r = ss.cssRules || []; } catch (e) {} [].forEach.call(r, function (x) { if (x.selectorText && x.style && x.style.animationName === "lkFaerdigBlink") regel = x; }); });
    var anim = function (k) { if (!k) return "ingen knap"; if (!regel) return "ingen blinkeregel"; return k.matches(regel.selectorText) ? "lkFaerdigBlink" : "none"; };
    n++; if (anim(knap()) === "lkFaerdigBlink") fejl.push("knappen blinker, før videoen er set");
    n++; try { lekVideoSlut(); } catch (e) { fejl.push("lekVideoSlut: " + e.message); } await V(800);
    if (anim(knap()) !== "lkFaerdigBlink") fejl.push("den klare røde knap blinker ikke (" + anim(knap()) + ")");
    l.video = gl.video; if (gl.set) KURSUS_SET[l.id] = gl.set; else delete KURSUS_SET[l.id]; if (gl.set0) KURSUS_SET[l0.id] = gl.set0; else delete KURSUS_SET[l0.id];
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE FAERDIGBLINK " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
