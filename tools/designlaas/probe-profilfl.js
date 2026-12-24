/* PROFILFL (Le Chef 23/12 efter billedet af FEJNING · PROFIL): Profil læst som Ida ville læse den mod låsene 20/11, 13/12 og 23/12.
   1) Ingen grå »Lander i …«-linjer under Dine knapper (Ida 20/11: ingen forklaringslinjer).
   2) Mere: hvert punkt er sin egen hvide flise med 1 px #DEDEDE, skygge og pil, 12 px imellem (lås 13/12 og FLISER: hvert punkt i sin egen flise, mindre spildplads).
   3) Et tomt Brandkit (»Åbn Brandkit«) er én rækkeflise, højst 64 px høj — ikke en stor tom flise.
   4) Hver hvid flise på Profil har synlig grå ramme #DEDEDE (lås 13/12 og 23/12 kl. 13.10).
   4b) Overskriften står 8 ± 1 px over flisen. 5) På computeren flyder spalterne hver for sig: mellem to afsnit under hinanden er der højst 40 px (ingen døde huller).
   Prøvedata, intet gemmes. Faldt på kæde v2 (35dd8c24), består med FEJNING · PROFIL 2. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, bred = W >= 900, N = 0;
  var vent = async function (fn, ms) { var t = Date.now(); while (Date.now() - t < (ms || 8000)) { try { if (fn()) return true; } catch (e) {} await V(150); } return false; };
  var rgb = function (s) { return String(s || "").replace(/\s+/g, ""); };
  var ramme = function (el) { var c = getComputedStyle(el); if (parseFloat(c.borderTopWidth) >= 1 && rgb(c.borderTopColor) === "rgb(222,222,222)") return true; return /rgb\(222,222,222\)0px0px0px1px/.test(rgb(c.boxShadow)); };
  try {
    await vent(function () { return typeof minProfilAaben === "function" && document.body.classList.contains("app-klar"); }, 15000);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    await minProfilAaben(); await vent(function () { return document.querySelector("#tilpasSideIndhold .prof-blok"); }, 8000); await V(1500);
    var rod = document.getElementById("tilpasSideIndhold");
    /* 1 */
    [].forEach.call(rod.querySelectorAll("div, span"), function (e) { if (!e.children.length && /^Lander (i|under) /.test((e.textContent || "").trim()) && e.getClientRects().length) fejl.push("grå hjælpelinje »" + e.textContent.trim() + "« under Dine knapper"); });
    /* 2 */
    var mere = rod.querySelector(".prof-k-mere");
    if (!mere) fejl.push("intet Mere-afsnit"); else {
      var rk = [].filter.call(mere.querySelectorAll(".prof-rk"), function (r) { return r.getClientRects().length; });
      if (rk.length < 2) fejl.push("Mere har " + rk.length + " rækker");
      rk.forEach(function (r, i) { N++; var c = getComputedStyle(r), t = r.textContent.trim().slice(0, 24);
        if (rgb(c.backgroundColor) !== "rgb(255,255,255)") fejl.push("Mere »" + t + "« er ikke sin egen hvide flise");
        if (!ramme(r)) fejl.push("Mere »" + t + "« har ingen grå ramme");
        if (!c.boxShadow || c.boxShadow === "none") fejl.push("Mere »" + t + "« har ingen skygge");
        var pil = getComputedStyle(r, "::after"); if (!pil || pil.content === "none" || pil.content === "normal") fejl.push("Mere »" + t + "« har ingen pil");
        if (i) { var g = Math.round(r.getBoundingClientRect().top - rk[i - 1].getBoundingClientRect().bottom); if (g !== 12) fejl.push("Mere: " + g + " px mellem »" + rk[i - 1].textContent.trim().slice(0, 20) + "« og »" + t + "« (skal være 12)"); }
      });
    }
    /* 3 */
    var bt = rod.querySelector(".prof-k-brand .bk-tom");
    if (bt && bt.getClientRects().length) { var h = Math.round(bt.closest(".prof-fl").getBoundingClientRect().height); N++; if (h > 64) fejl.push("Brandkit er en stor tom flise (" + h + " px) med én linje — skal være en rækkeflise"); }
    /* 4 */
    [].forEach.call(rod.querySelectorAll(".prof-blok > .prof-fl"), function (f) { if (!f.getClientRects().length) return; if (rgb(getComputedStyle(f).backgroundColor) !== "rgb(255,255,255)") return; N++;
      if (!ramme(f)) fejl.push("»" + ((f.previousElementSibling || {}).textContent || "?") + "«: flisen har ingen synlig grå ramme #DEDEDE"); });
    /* 4b · overskriften står 8 ± 1 px over sin flise (FLISER; faldt 24/12, da spalterne gjorde afsnittet til blok uden mellemrum) */
    [].forEach.call(rod.querySelectorAll(".prof-blok > .prof-e"), function (e) { var f = e.nextElementSibling; if (!e.getClientRects().length || !f || !f.getClientRects().length) return; N++;
      var g = Math.round(f.getBoundingClientRect().top - e.getBoundingClientRect().bottom); if (Math.abs(g - 8) > 1) fejl.push("»" + e.textContent.trim() + "«: " + g + " px fra overskrift til flise (skal være 8)"); });
    /* 5 */
    if (bred) {
      var bl = [].filter.call(rod.querySelectorAll(".prof-grid > .prof-blok"), function (b) { return b.getClientRects().length; }).map(function (b) { return { n: (b.querySelector(".prof-e") || {}).textContent, r: b.getBoundingClientRect() }; });
      bl.forEach(function (a) { var under = bl.filter(function (b) { return b !== a && Math.abs(b.r.left - a.r.left) < 4 && b.r.top > a.r.top; }).sort(function (x, y) { return x.r.top - y.r.top; })[0];
        if (under) { N++; var g = Math.round(under.r.top - a.r.bottom); if (g > 40) fejl.push("hul på " + g + " px under »" + a.n + "« (spalterne skal flyde hver for sig)"); } });
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE PROFILFL FEJL " + W + ": " + f); });
  console.log("SELE PROFILFL " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + W + " (" + N + " målinger)");
})();
