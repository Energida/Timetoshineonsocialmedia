/* DAGENS KOLONNE I CONTENTKALENDERENS UGE HAR LIGE HJØRNER SOM DE ANDRE (Ida 11/12: »der er en fejl på den dag man står på? der er hjørnet rundt?«).
   Måles på computeren: i ugevisningen har dagens kolonne samme hjørner som de andre dage. Telefonen viser ikke ugegitteret. Prøvedata, intet gemmes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(4000); try { dagensKortLuk(); } catch (e) {}
  if (innerWidth < 900) { console.log("SELE IDAGHJOERNE OK " + innerWidth + " (ugegitteret står kun på computeren)"); return; }
  try {
    var cg = document.getElementById("calGrid"), scr = cg && cg.closest(".screen"); showTab(parseInt(String(scr.id).replace("screen", ""), 10)); await V(800);
    renderKalUge(); await V(1500);
    var d = [].filter.call(document.querySelectorAll("#calGrid .uge-dag"), function (e) { return e.offsetParent; }), t = d.filter(function (e) { return e.classList.contains("idag"); })[0], a = d.filter(function (e) { return !e.classList.contains("idag"); })[1];
    if (!t || !a) fejl.push("fandt ikke " + (!t ? "dagens kolonne" : "en anden dag") + " i ugen (" + d.length + " dage)");
    else { var ct = getComputedStyle(t), ca = getComputedStyle(a);
      ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius"].forEach(function (k) { if (ct[k] !== ca[k]) fejl.push("dagens kolonne har " + k + " " + ct[k] + ", de andre dage " + ca[k]); }); }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE IDAGHJOERNE FEJL " + innerWidth + ": " + f); });
  console.log("SELE IDAGHJOERNE " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + innerWidth);
})();
