/* KNAPLUFT (REN FEJL, UX-politiet runde 2, 23/12 på live 3939): Målsætningernes − og + stod 14 px fra hinanden (låsen 17/12: 12 px mellem knapper), (Arkivets chips på 7 px venter på Le Chef.)
   Spærre: på 390 og 1440 er luften mellem − og + 12 px (±0,5). Skriver SELE KNAPLUFT OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {}
    var luft = function (bs) { var ud = []; for (var i = 1; i < bs.length; i++) { var a = bs[i-1].getBoundingClientRect(), c = bs[i].getBoundingClientRect(); if (Math.abs(a.top - c.top) < 4) ud.push(c.left - a.right); } return ud; };
    tilpasAaben("maal"); await V(1800);
    var t = [].filter.call(document.querySelectorAll(".mb1-trin"), function (e) { return e.getClientRects().length; })[0];
    if (!t) fejl.push("Målsætninger: knapperne − og + findes ikke"); else { var l = luft([].slice.call(t.querySelectorAll("button"))); n++; if (!l.length || l.some(function (g) { return Math.abs(g - 12) > 0.5; })) fejl.push("Målsætninger: luften mellem − og + er " + l.map(Math.round).join("/") + " px (skal være 12)"); }
    console.log("SELE KNAPLUFT " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
  } catch (e) { console.log("SELE KNAPLUFT FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
