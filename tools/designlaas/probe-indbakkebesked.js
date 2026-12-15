/* probe-indbakkebesked.js (Ida 12/12: »en besked jeg skriver til en kunde via indbakken skal blot lande i kundens indbakke og … give kunden en synlig notifikation
   … via den der klokke oppe i Hjørnet og et notifikation ud fra indbakken ovre i menuen«). Som kunde: en besked fra Ida ligger i basen, FØR kunden kommer ind
   (skema_svar config/beskeder svares af en stub — der skrives intet i basen). Uden at kunden åbner noget skal: klokken på Hjem have prikken (390),
   menuens Indbakke have tallet (390 i Mere-menuen, 1440 i sidemenuen), beskeden stå i Indbakken, og prik og tal forsvinde, når kunden trykker Set. */
(function () {
  var FEJL = [], B = innerWidth;
  var F = function (s) { FEJL.push(s); console.log("SELE INDBESKED FEJL " + B + ": " + s); };
  var BESKED = { id: "bSELEPROVE", t: "Prøvebesked fra Ida", af: "Ida", dato: "2026-12-12" };
  try { localStorage.removeItem(Object.keys(localStorage).filter(function (k) { return /ib_set/.test(k); })[0] || "__"); } catch (e) {}
  var stub = function () {
    try { if (typeof sb === "undefined" || !sb || sb.__indStub) return !!(typeof sb !== "undefined" && sb && sb.__indStub); } catch (e) { return false; }
    var orig = sb.from.bind(sb);
    sb.from = function (tab) {
      if (tab !== "skema_svar") return orig(tab);
      var skridt = [], er = false;
      var q = new Proxy({}, { get: function (_, navn) {
        if (navn === "then") return undefined;
        return function () { var a = [].slice.call(arguments); skridt.push([navn, a]); if (navn === "eq" && a[0] === "skema" && a[1] === "beskeder") er = true;
          if (navn === "maybeSingle" || navn === "single") { if (er && skridt[0][0] === "select") return Promise.resolve({ data: { svar: { liste: [BESKED] } }, error: null });
            var r = orig(tab); skridt.forEach(function (s) { r = r[s[0]].apply(r, s[1]); }); return r; }
          if (navn === "update" || navn === "insert" || navn === "upsert" || navn === "delete") { if (!er) { var r2 = orig(tab); skridt.forEach(function (s) { r2 = r2[s[0]].apply(r2, s[1]); }); return r2; } }
          return q; };
      } });
      /* alt andet end beskederne går uændret til basen: kæden afspilles på den rigtige forespørgsel, når den afventes */
      var aegte = function () { var r = orig(tab); skridt.forEach(function (s) { r = r[s[0]].apply(r, s[1]); }); return r; };
      return new Proxy(q, { get: function (m, navn) { if (navn === "then") return function (a, b) { if (er && skridt[0] && skridt[0][0] === "select") return Promise.resolve({ data: [{ svar: { liste: [BESKED] } }], error: null }).then(a, b); return aegte().then(a, b); }; return m[navn]; } });
    };
    sb.__indStub = true; return true;
  };
  var st = setInterval(function () { if (stub()) clearInterval(st); }, 5);
  setTimeout(async function () {
    var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { turLuk(); } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    for (var w = 0; w < 40 && !stub(); w++) await V(100);
    /* kunden har appen i baggrunden, Ida skriver, kunden åbner appen igen */
    try { document.dispatchEvent(new Event("visibilitychange")); } catch (e) {}
    await V(3000);
    var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
    /* KLOKKEN MED TAL (Idas klik 15/12 »Ja, læg det ud«, IB_KLOKKE_TIL): på Hjem står husets røde tal på klokken i stedet for prikken (prikken skjules, når tallet står der).
       Mærket på klokken er derfor prikken ELLER tallet — og tallet skal være antallet af ulæste beskeder (fejltråden 15/12: prøven kendte kun prikken og faldt på 390, selv om klokken viste »1«). */
    var klokker = function () { return [].filter.call(document.querySelectorAll("#screen3 .hf-klokke:not(.hf-mappe):not(.hf-fejl), #screen3 > .mb-baand > .mb-klokke"), synlig); };
    var kTal = function () { var t = klokker().map(function (k) { return k.querySelector(":scope > .ib-klokke-tal"); }).filter(synlig)[0]; return t ? String(t.textContent).trim() : ""; };
    var prik = function () { return klokker().filter(function (k) { var p = k.querySelector(".hf-prik"); return synlig(p) || synlig(k.querySelector(":scope > .ib-klokke-tal")); }).length; };
    var tal = function () { var b = document.getElementById(B < 900 ? "burgerIndbakBadge" : "snIndbakBadge"); return b && b.style.display !== "none" ? String(b.textContent).trim() : ""; };
    if (!prik()) F("klokken på Hjem har hverken prik eller tal, selv om Ida har skrevet en besked");
    if (document.documentElement.classList.contains("ib-klokke-til") && !(parseInt(kTal(), 10) >= 1)) F("klokken på Hjem har intet tal (»" + kTal() + "«), selv om Ida har skrevet en besked");
    var t1 = parseInt(tal(), 10) || 0;
    if (!(t1 >= 1)) F("Indbakken i " + (B < 900 ? "Mere-menuen" : "sidemenuen") + " har intet tal (»" + tal() + "«)");
    if (B >= 900) { var sn = document.getElementById("snIndbakBadge"); if (!synlig(sn)) F("tallet ved Indbakken i sidemenuen kan ikke ses"); }
    try { indbakkenAaben(); } catch (e) {} await V(700);
    if (document.body.innerText.indexOf(BESKED.t) < 0) F("beskeden står ikke i kundens Indbakke");
    try { ibSetMark("besked:" + BESKED.id); } catch (e) { F("Set kunne ikke trykkes: " + e.message); }
    await V(500); try { hjemFacitTegn(); } catch (e) {} await V(300);
    var rest = 0; try { var r = indbakkeRegn() || {}; rest = (r.handling || []).concat(r.tildig || [], r.postet || [], r.orientering || []).length; } catch (e) {}
    if (prik() && !rest) F("prikken eller tallet på klokken står stadig, efter beskeden er læst (»" + kTal() + "«)");
    var t2 = parseInt(tal(), 10) || 0;
    if (t1 >= 1 && t1 - t2 !== 1) F("tallet i menuen faldt ikke med én, da beskeden blev læst (" + t1 + " → " + t2 + ")");
    try { Object.keys(localStorage).filter(function (k) { return /ib_set/.test(k); }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    console.log(FEJL.length ? "SELE INDBESKED FEJL " + B + ": " + FEJL.length + " fund" : "SELE INDBESKED OK " + B + ": Idas besked giver prik og tal, står i Indbakken og forsvinder ved Set");
  }, 300);
})();
