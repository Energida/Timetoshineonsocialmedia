/* v3467 · DE LANGE VALG I »NYT OPSLAG« STÅR 12 FRA HINANDEN (Ida 24/11: »Ja, 12 som knapperne« — undtagelsen fra 12-låsen er fjernet).
   Formatvalget i »Nyt opslag« (Reel · Kort reel · Karrusel …) er stablede valg, én under hinanden: afstanden er 12 px på computer og telefon. Køres af koer.sh som kunde på 390 og 1440. */
/* KALDAGTOP (Idas ja 20/12): på computeren spørger »+ Ny« først »Hvornår skal det postes?«. Prøven vælger en dag som en kunde (i dag + 3) og går videre; derefter måles som før. */
var hvornaarVidere = async function (V) { var vis = function (b) { var r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; var dt = [].find.call(document.querySelectorAll("#bsFlytMenu .ftf-dt"), vis); if (!dt) return false;
  var md = new Date(); md.setDate(md.getDate() + 3); var iso = md.getFullYear() + "-" + String(md.getMonth() + 1).padStart(2, "0") + "-" + String(md.getDate()).padStart(2, "0");
  var pl = [].find.call(dt.querySelectorAll("button, [onclick]"), vis); if (pl) { pl.click(); await V(1200); }
  /* DATOSKIFT (29/12): i dag + 3 kan ligge i næste måned (29/12 → 1/1). Arket viser én måned ad gangen, så prøven bladrer frem med pilen som en kunde, til dagen står der. Findes dagen ikke, er det en fejl. */
  var dagKnap = function () { return [].find.call(document.querySelectorAll("[onclick]"), function (x) { return vis(x) && (x.getAttribute("onclick") || "").indexOf("datoArkVaelg('" + iso + "')") > -1; }); };
  var dg = dagKnap(); for (var mf = 0; !dg && mf < 2; mf++) { var frem = [].find.call(document.querySelectorAll("[onclick]"), function (x) { return vis(x) && /datoArkSkift\(\s*1\s*\)/.test(x.getAttribute("onclick") || ""); }); if (!frem) break; frem.click(); await V(600); dg = dagKnap(); }
  if (dg) { dg.click(); await V(1500); } else if (pl) { window.__CHIPS_DAG = "dagen " + iso + " stod ikke i datoarket"; }
  var nx = [].find.call(document.querySelectorAll("#bsFlytMenu button"), function (b) { return vis(b) && /^Næste$/.test((b.innerText || "").trim()); }); if (nx) { nx.click(); await V(1800); }
  return true; };

(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} await V(600);
    try { opretOpslag(); } catch (e) { fejl.push("opretOpslag fejlede: " + e.message); } await V(1500);
    await hvornaarVidere(V);
    var ch = [].filter.call(document.querySelectorAll("#bsFlytMenu .sa-chips .ark-chip.sa-lang"), function (e) { var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; });
    if (window.__CHIPS_DAG) T(false, window.__CHIPS_DAG);
    T(ch.length >= 3, "fandt ikke de lange valg i »Nyt opslag« (" + ch.length + ")");
    for (var i = 1; i < ch.length; i++) { var a = ch[i - 1].getBoundingClientRect(), b = ch[i].getBoundingClientRect(); var g = Math.round((b.top - a.bottom) * 10) / 10; T(Math.abs(g - 12) <= 0.5, "»" + (ch[i - 1].innerText || "").trim().split("\n")[0].slice(0, 24) + "« → »" + (ch[i].innerText || "").trim().split("\n")[0].slice(0, 24) + "« står " + g + " px fra hinanden (skal 12)"); }
    T(document.documentElement.scrollWidth <= innerWidth, "vandret rulning: " + document.documentElement.scrollWidth + "/" + innerWidth);
    try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE CHIPS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE CHIPS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE CHIPS OK " + innerWidth + ": " + n + " målinger — de lange valg i »Nyt opslag« står 12 px fra hinanden");
})();
