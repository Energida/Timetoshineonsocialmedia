/* OPSLAG ELLER STORY FØRST FRA KALENDERENS PLUS (Ida 10/12: »når man klikker på plus på en dag i kalenderen skal trin 1 være: Opslag eller story - så det kun er de 2 ting der skal vælges mellem«).
   Spærre: plus på en dag → trin 1 har præcis to valg, Opslag og Story. Story → næste trin er storytypen. Opslag → næste trin er formatet, og Story står ikke dér. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof PLUS_OPSTORY !== "undefined") PLUS_OPSTORY = true;
    var d = new Date(Date.now() + 2 * 864e5); var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    try { showTab(8); } catch (e) {} await V(1200);
    var ark = function () { return document.querySelector("#bsFlytMenu"); };
    var titel = function () { var a = ark(); var t = a && a.querySelector(".ark-t"); return t ? String(t.textContent || "").trim() : ""; };
    var valg = function () { var a = ark(); return a ? [].map.call(a.querySelectorAll(".ark-chip"), function (c) { return String((c.childNodes[0] && c.childNodes[0].textContent) || c.textContent || "").trim(); }) : []; };
    var tryk = function (navn) { var a = ark(); var c = a && [].filter.call(a.querySelectorAll(".ark-chip"), function (c) { return String((c.childNodes[0] && c.childNodes[0].textContent) || "").trim() === navn; })[0]; if (c) c.click(); return !!c; };
    var start = async function () { try { bsFlytLuk(); } catch (e) {} await V(400); kalOpret(iso); await V(2500); };
    n++; await start(); var v1 = valg();
    if (v1.join("|") !== "Opslag|Story") fejl.push("trin 1 har ikke kun Opslag og Story (" + (titel() || "intet ark") + ": " + v1.join(", ") + ")");
    n++; if (!tryk("Story")) fejl.push("Story kan ikke trykkes"); else { await V(1200); if (titel() !== "Story") fejl.push("efter Story kom »" + titel() + "«, ikke storytypen"); }
    n++; await start(); if (!tryk("Opslag")) fejl.push("Opslag kan ikke trykkes"); else { await V(1200); if (titel() !== "Vælg format") fejl.push("efter Opslag kom »" + titel() + "«, ikke formatet"); if (valg().indexOf("Story") > -1) fejl.push("Story står stadig under formatet efter Opslag"); }
    try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE PLUSOPSTORY " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
