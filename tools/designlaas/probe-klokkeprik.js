/* KLOKKEPRIK (Ny kunde-tråden 29/12 via Chef, nr. 7: kunde 390 — »efter læsning er tallet væk, men den røde prik på klokken bliver stående, også ved næste login«).
   YOU GOT THIS-prøvekunden (RINGKOBING2026); intet skrives i den rigtige base (selens stub tager enhedssynkroniseringen af »Set«). En besked fra Ida: ulæst = klokken har tallet 1 og ingen ekstra prik ved siden af;
   læst (Set) = intet tal OG ingen rød prik — både med det samme og efter Hjem tegnes forfra (som ved næste login). Et svar på et ønske tæller i prikken, til det er Set. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk, glOens = (typeof APP_OENSKER !== "undefined") ? APP_OENSKER : null;
  var synlig = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
  var prikker = function () { return [].filter.call(document.querySelectorAll(".hf-klokke > .hf-prik, .mb-klokke .hf-prik"), synlig).length; };
  var tal = function () { return [].filter.call(document.querySelectorAll(".ib-klokke-tal"), synlig).map(function (t) { return t.textContent.trim(); }); };
  var hjem = async function () { try { arkLuk(true); } catch (e) {} try { showTab(3); } catch (e) {} await V(700); try { renderHome(); } catch (e) {} try { if (typeof hjemFacitTegn === "function" && document.body.classList.contains("hjem-facit")) hjemFacitTegn(); } catch (e) {} try { markbaandTegn(3); } catch (e) {} try { ibBadgeTegn(); } catch (e) {} await V(400); };
  try {
    window.__SELE_SKRIV = [];
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); sessionStorage.removeItem(nsKey("ib_ringet")); } catch (e) {}
    try { APP_OENSKER = []; } catch (e) {}
    KUNDE_BESKEDER = [{ id: "bPrikIda1", t: "KLOKKEPRIK fra Ida", af: "Ida", dato: datoDK() }];
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    var r0 = indbakkeRegn() || {}, rest = (r0.handling || []).length + (r0.tildig || []).length + (r0.postet || []).length;
    tjek(rest === 0, "prøvekunden har " + rest + " andre ting i Indbakken — prøven kan ikke se prikken alene");
    /* 1 · ulæst: tallet 1, ingen ekstra prik */
    await hjem();
    var tl = tal(); tjek(tl.length >= 1 && tl.every(function (x) { return x === "1"; }), "ulæst: klokken viser ikke tallet 1 (" + (tl.join(",") || "intet tal") + ")");
    tjek(prikker() === 0, "ulæst: en rød prik står ved siden af tallet");
    /* 2 · læst med det samme */
    try { ibSetMark("besked:bPrikIda1"); ibBadgeTegn(); } catch (e) {} await V(400);
    tjek(tal().length === 0, "læst: klokken har stadig et tal");
    tjek(prikker() === 0, "læst: den røde prik står på klokken, lige efter beskeden er læst");
    /* 3 · læst, Hjem tegnet forfra (som næste login) */
    await hjem();
    tjek(tal().length === 0, "læst, Hjem forfra: klokken har et tal");
    tjek(prikker() === 0, "læst, Hjem forfra: den røde prik står stadig på klokken (som ved næste login)");
    /* 4 · et svar på et ønske tæller i prikken, til det er Set */
    try { APP_OENSKER = [{ id: "oPrik1", t: "et ønske", svar: { t: "Idas svar", af: "Ida", dato: datoDK() } }]; } catch (e) {}
    await hjem();
    if (innerWidth < 768) tjek(prikker() + tal().length > 0, "ønske-svar: klokken viser hverken prik eller tal, før svaret er set");   /* computerens klokke på coveret viser kun tallet (ibBadgeTegn) — uændret, ikke denne rettelse */
    try { ibSetMark("oenske:oPrik1"); ibBadgeTegn(); } catch (e) {} await V(300); await hjem();
    tjek(prikker() === 0 && tal().length === 0, "ønske-svar set: klokken har stadig prik eller tal");
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, "vandret rul");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {} if (glHent) window.kundeBeskederHent = glHent; if (glFrisk) window.kundeBeskederFrisk = glFrisk; try { APP_OENSKER = glOens; IBK_FORSLAG = glIbk; } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE KLOKKEPRIK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KLOKKEPRIK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE KLOKKEPRIK OK " + innerWidth + ": prikken går ud, når det sidste er læst — med det samme og efter Hjem forfra; ønske-svar tæller til Set (" + n + " tjek)");
}, 4000);
