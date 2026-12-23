/* SS12 (ren fejl 22/12, regel 6; uafhængig 1:1 af SF12): i storyens redigering stod toppen (.ss-top), »Tekst 1 / + Tekst« (.ss-chips) og tekstfeltet med skraldespanden (.ss-felt-rk)
   med 8 px mellem knapperne. Låsen 17/12: »12 px mellem knapper«. Prøven åbner en story-brief med to tekster, åbner Tekst og kræver 12 px mellem synlige naboer i hver af de tre rækker,
   og at storyen ikke springer i bredden. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, maalt = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"); };
  var raekke = function (l, navn) {
    if (!syn(l)) return;
    var k = [].filter.call(l.children, function (c) { return syn(c) && getComputedStyle(c).position !== "absolute"; });
    if (k.length < 2) return; maalt.push(navn);
    for (var i = 1; i < k.length; i++) { var a = k[i - 1].getBoundingClientRect(), b = k[i].getBoundingClientRect(); if (Math.abs(a.top - b.top) > a.height) continue; var g = Math.round((b.left - a.right) * 10) / 10; T(Math.abs(g - 12) <= 0.5, W + " " + navn + ": " + g + " px mellem »" + (k[i - 1].textContent.trim() || k[i - 1].className) + "« og »" + (k[i].textContent.trim() || k[i].className) + "« (skal være 12)"); }
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    try { briefAutosavePlan = function () {}; } catch (e) {} window.kursusBlobGem = function () {};
    IDEER.push({ id: "ss12", titel: "PRØVE Story", soejle: "Story", type: "Story", status: "Planlagt", dato: "2026-12-22", brief: { format: "Story", storytype: "Opbygning til deling",
      storyserie: [{ t: "Tekst", tOn: true, q: "Hvad gør du først mandag morgen?", s: ["", ""], m: "" }] } });
    try { openBriefSide("ss12"); } catch (e) { fejl.push("briefen: " + e.message); }
    for (var w = 0; w < 30 && !document.querySelector("#storySerie .ss-el"); w++) await V(250);
    await V(800);
    var el = document.querySelector("#storySerie .ss-el.sf-ny") || document.querySelector("#storySerie .ss-el"), b0 = el ? Math.round(el.getBoundingClientRect().width) : 0;
    var vk = function () { return document.querySelector('#storySerie .ss-el .sf-vk[data-vk="tekst"]'); };
    if (vk() && !syn(document.querySelector("#storySerie textarea.ss-tx"))) { vk().click(); await V(700); }
    if (vk() && !syn(document.querySelector("#storySerie textarea.ss-tx"))) { vk().click(); await V(700); }
    [].forEach.call(document.querySelectorAll("#storySerie .ss-top"), function (l) { raekke(l, "toppen"); });
    [].forEach.call(document.querySelectorAll("#storySerie .ss-chips"), function (l) { raekke(l, "chips (" + l.textContent.trim().slice(0, 20) + ")"); });
    [].forEach.call(document.querySelectorAll("#storySerie .ss-felt-rk"), function (l) { raekke(l, "feltet med skraldespanden"); });
    T(maalt.some(function (x) { return /^chips/.test(x); }) && maalt.indexOf("feltet med skraldespanden") > -1, W + ": prøven nåede ikke rækkerne (målt: " + maalt.join(", ") + ")");
    el = document.querySelector("#storySerie .ss-el.sf-ny") || document.querySelector("#storySerie .ss-el"); var b1 = el ? Math.round(el.getBoundingClientRect().width) : 0;
    if (!document.body.classList.contains("sf-rum-paa")) T(Math.abs(b1 - b0) <= 1, W + " storyen springer i bredden ved Tekst: " + b0 + " → " + b1);   /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12, REDRUM_TAENDT): når rummet er åbent, måles rummets udgave af kravet; billedets faste størrelse måles af REDRUM C */
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE SS12 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE SS12 FEJLET " + fejl.length + " " + W : "SELE SS12 OK " + W + " (" + n + " tjek: " + maalt.join(", ") + ")");
}, 400);
