/* FORSIDETOM (REN FEJL 31/12, Ny kunde via Chef: på et langsomt net sagde kundens forside »Intet planlagt i dag« og »Hvad skal der ske de næste dage?«, før dagens aftale og opslag var hentet).
   Hinges Studio (HINGES2026); intet skrives i den rigtige base — selens stub erstattes her af en, der svarer efter 3 sek. med en aftale, et opslag og en opgave i dag, og bagefter af en, der fejler.
   Som ved login: alle tre hentes, og forsiden tegnes med det samme. Mens svaret er på vej, må forsiden ikke sige, at der intet er (»Intet planlagt«, »Hvad skal der ske de næste dage?«,
   »Hvad skal ud i næste uge?«, »Intet at gøre lige nu.«), men skal sige »Henter …«. Når svaret er her, står aftalen og opslaget. Fejler kaldet, må den heller ikke sige, at der intet er. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var sb0 = sb, glIdeer = IDEER, glOpg = OPGAVER, glAft = window.__kundeAftaler, glAftA = window.__kundeAftalerAlle, glHent = window.__HENT;
  var TOMME = ["Intet planlagt", "Hvad skal der ske de næste dage?", "Hvad skal ud i næste uge?", "Intet at gøre lige nu."];
  var idag = datoDK();
  var RAEKKER = {
    content_ideer: [{ id: "ftIde1", kode: currentKode, titel: "FORSIDETOM opslaget", type: "Reel", status: "Planlagt", soejle: "Produkt", dato: idag, brief: {} }],
    kunde_aftaler: [{ id: "ftAft1", kode: currentKode, titel: "FORSIDETOM aftalen", dato: idag, tid: "23:50:00" }],
    kunde_opgaver: [{ id: "ftOpg1", kode: currentKode, titel: "FORSIDETOM opgaven", aktiv: true, deadline: idag }]
  };
  var lavSb = function (ms, fejler) {
    var bygger = function (tab) {
      var o = {}; ["select", "eq", "neq", "in", "is", "gte", "lte", "order", "limit", "range", "not", "or", "ilike", "like", "contains", "filter", "match", "maybeSingle", "single"].forEach(function (f) { o[f] = function () { return o; }; });
      o.then = function (a, b) { return V(ms).then(function () { if (fejler) return { data: null, error: { message: "FORSIDETOM: kaldet fejler" } }; return { data: JSON.parse(JSON.stringify(RAEKKER[tab] || [])), error: null }; }).then(a, b); };
      ["insert", "update", "upsert", "delete"].forEach(function (f) { o[f] = function () { return o; }; });
      return o;
    };
    return Object.assign({}, sb0, { from: bygger });
  };
  var forsideTekst = function () { var e = document.querySelector(".hf"); return e ? (e.innerText || "").replace(/\s+/g, " ") : ""; };
  var login = async function (ms, fejler) {
    sb = lavSb(ms, fejler);
    IDEER = []; OPGAVER = []; window.__kundeAftaler = []; window.__kundeAftalerAlle = [];
    try { localStorage.removeItem(nsKey("ideer_cache")); } catch (e) {}
    /* samme start som applyCustomerView ved login (på live findes den ikke og gør ingen forskel). Ur, appen sætter i starten, spoles frem:
       et ur på 20 sek. eller mere kører efter 0,2 sek., så »svaret kom aldrig« ses, mens svaret stadig er på vej (Ny kunde 31/12: 37 sek. på langsomt net) */
    var st0 = window.setTimeout;
    window.setTimeout = function (f, ms) { var a = [].slice.call(arguments); if (+ms >= 20000) a[1] = 200; return st0.apply(window, a); };
    try { if (typeof hentLoginStart === "function") hentLoginStart(); else window.__HENT = { ideer: 0, aft: 0, opg: 0 };
      try { refreshIdeer(); } catch (e) {} try { renderAftaler(); } catch (e) {} try { refreshOpgaver(); } catch (e) {}
    } finally { window.setTimeout = st0; }
    try { showTab(3); } catch (e) {} try { renderHome(); } catch (e) {} try { hjemUgeTegn(); } catch (e) {}
  };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    tjek(!!document.querySelector(".hf"), "kundens forside (.hf) er ikke tegnet");
    /* 1 · langsomt net: 3 sek. svartid */
    await login(3000, false); await V(900);
    var t1 = forsideTekst();
    TOMME.forEach(function (o) { tjek(t1.indexOf(o) < 0, "3 sek. svartid, 0,9 sek. inde: forsiden siger »" + o + "«, før svaret er hentet"); });
    tjek(/Henter …/.test(t1), "3 sek. svartid: forsiden siger ikke »Henter …«, mens svaret er på vej");
    tjek(!/Kunne ikke hentes/.test(t1), "3 sek. svartid, uret spolet forbi 30 sek.: forsiden siger »Kunne ikke hentes«, mens svaret stadig er på vej");
    await V(3400); try { hjemUgeTegn(); } catch (e) {} await V(700);
    var t2 = forsideTekst();
    tjek(t2.indexOf("FORSIDETOM aftalen") > -1, "svaret er hentet: dagens aftale står ikke på forsiden");
    tjek(t2.indexOf("FORSIDETOM opslaget") > -1, "svaret er hentet: dagens opslag står ikke på forsiden");
    tjek(t2.indexOf("Intet planlagt i dag") < 0, "svaret er hentet med en aftale og et opslag i dag: forsiden siger »Intet planlagt i dag«");
    tjek(!/Henter …/.test(t2), "svaret er hentet: forsiden siger stadig »Henter …«");
    /* 2 · kaldet fejler */
    await login(300, true); await V(1500); try { hjemUgeTegn(); } catch (e) {} await V(500);
    var t3 = forsideTekst();
    TOMME.forEach(function (o) { tjek(t3.indexOf(o) < 0, "kaldet fejler: forsiden siger »" + o + "«, selv om svaret ikke kunne hentes"); });
    tjek(/Kunne ikke hentes/.test(t3), "kaldet fejler: forsiden siger ikke, at det ikke kunne hentes");
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, "vandret rul");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally {
    sb = sb0; IDEER = glIdeer; OPGAVER = glOpg; window.__kundeAftaler = glAft; window.__kundeAftalerAlle = glAftA; window.__HENT = glHent;
    try { localStorage.removeItem(nsKey("ideer_cache")); } catch (e) {}
  }
  fejl.forEach(function (f) { console.log("SELE FORSIDETOM FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE FORSIDETOM FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE FORSIDETOM OK " + n + " " + innerWidth + ": forsiden siger aldrig, at der intet er, før svaret er hentet — »Henter …« på langsomt net, aftalen og opslaget bagefter, og intet »Intet planlagt«, når kaldet fejler");
}, 4000);
