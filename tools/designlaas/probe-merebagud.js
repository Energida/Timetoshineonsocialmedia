/* TILBAGE TIL BACKSTAGE OGSÅ PÅ TELEFONEN (Ida 10/12: »Når jeg står på en kunde … så kan jeg ikke komme tilbage til min admin«).
   Spærre: som kunde (SOM_KUNDE sat) åbnes Mere; »Tilbage til Backstage« skal stå synligt og kalde somKundeLuk. Uden SOM_KUNDE må den ikke stå der. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var find = function () { return [].filter.call(document.querySelectorAll("#burgerMenu .burger-item"), function (b) { return String(b.textContent || "").trim() === "Tilbage til Backstage" && b.getClientRects().length; })[0]; };
    var aabn = async function () { var m = document.getElementById("burgerMenu"); if (m.classList.contains("open")) toggleBurger(); await V(200); toggleBurger(); await V(500); };
    n++; SOM_KUNDE = "HINGES2026"; await aabn(); var b = find();
    if (!b) fejl.push("»Tilbage til Backstage« står ikke i Mere, når man er på en kunde"); else {
      if (!/somKundeLuk\(\)/.test(b.getAttribute("onclick") || "")) fejl.push("knappen kalder ikke somKundeLuk");
      var r = b.getBoundingClientRect(); if (r.width < 40 || r.height < 30) fejl.push("knappen er for lille (" + Math.round(r.width) + "×" + Math.round(r.height) + ")");
      if (getComputedStyle(b).color !== "rgb(252, 36, 4)") fejl.push("knappen er ikke rød (" + getComputedStyle(b).color + ")"); }
    n++; SOM_KUNDE = ""; await aabn(); if (find()) fejl.push("»Tilbage til Backstage« står i Mere, selvom man ikke er på en kunde");
    toggleBurger();
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE MEREBAGUD " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
