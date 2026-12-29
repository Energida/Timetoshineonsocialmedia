/* UGETAELSTORY (ren fejl 29/12, Ny kunde-tråden på 4045, 390 = 1440): et nyt opslag laver med vilje storyen »Opbygning til deling« samme dag (delingStoryOpret), men Planlægningens gennemgang
   talte storyen som et af ugens opslag: »Ugen er fuld · 3 opslag« med to opslag og en story, og det sidste forslag blev ikke vist. Tilbageblikket (»N opslag fra sidste uge«) talte den også.
   Prøven: ugemålet 3, to opslag og en delings-story i den uge, der planlægges → »Start med det, ugen mangler«, ét forslag, »Ligger allerede« viser 2; tilbageblikket med to opslag og en story = 2.
   Basen røres ikke: rækkerne lægges kun i hukommelsen og fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glPR = null;
  var ryd = function () { for (var j = IDEER.length - 1; j >= 0; j--) if (/^proeve-ugetael-/.test(String(IDEER[j].id))) IDEER.splice(j, 1); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { glPR = typeof PR !== "undefined" ? PR : null; } catch (e) {}
    try { planRitStart(true); } catch (e) { fejl.push("Planlægningen åbnede ikke: " + e.message); } await V(900);
    var dage = planRitUgeDage(PR.uge), d1 = dage[1], d2 = dage[3];
    IDEER.push({ id: "proeve-ugetael-1", titel: "PRØVE UGETAEL opslag et", type: "Reel", soejle: "", status: "Planlagt", dato: d1, brief: {} });
    IDEER.push({ id: "proeve-ugetael-2", titel: "PRØVE UGETAEL opslag to", type: "Reel", soejle: "", status: "Planlagt", dato: d2, brief: {} });
    IDEER.push({ id: "proeve-ugetael-3", titel: "PRØVE UGETAEL opslag to", type: "Story", soejle: "Story", status: "Planlagt", dato: d2, brief: { format: "Story", storytype: "Opbygning til deling", forOpslag: "proeve-ugetael-2" } });
    var foer = (IDEER || []).filter(function (x) { return x && x.dato && dage.indexOf(x.dato) > -1 && ["Idé", "Arkiveret"].indexOf(String(x.status || "")) === -1 && String(x.type || "") !== "Story"; }).length;   /* ugens øvrige opslag i kundens data */
    PR.trin = 3; PR.t2 = null; var t = prT2(); t.antal = Math.min(7, foer + 1); t.skaerm = "raekke"; t.forslag = null;
    try { planRitTegn(); } catch (e) { fejl.push("gennemgangen tegnede ikke: " + e.message); } await V(900);
    var rod = document.getElementById("planRit"), h1 = rod ? [].map.call(rod.querySelectorAll(".pr-h1"), function (q) { return ren(q.textContent); }).join(" / ") : "", sub = rod ? [].map.call(rod.querySelectorAll(".pr-sub"), function (q) { return ren(q.textContent); }).join(" / ") : "";
    n++; if (!/Start med det, ugen mangler/.test(h1)) fejl.push("ugemål " + t.antal + " med " + foer + " opslag og en delings-story: overskriften siger »" + h1 + "« (" + sub + ")");
    n++; if (!t.forslag || t.forslag.length !== 1) fejl.push("ugemål " + t.antal + ": " + (t.forslag ? t.forslag.length : "ingen") + " forslag, skal være 1 (storyen tæller ikke som opslag)");
    n++; if ((t.eksisterende || []).length !== foer) fejl.push("»Ligger allerede« viser " + (t.eksisterende || []).length + " rækker, skal være " + foer + " (uden storyen)");
    n++; if ((t.eksisterende || []).some(function (x) { return String(x.type || "") === "Story"; })) fejl.push("storyen står blandt ugens opslag");
    /* tilbageblikket: to opslag og en story i den forgangne uge */
    var ig = new Date(); ig.setDate(ig.getDate() - 1); var igIso = prIso(ig);
    var foerSU = planRitSidsteUge().length;
    IDEER.push({ id: "proeve-ugetael-4", titel: "PRØVE UGETAEL sidst et", type: "Reel", soejle: "", status: "Postet", dato: igIso, brief: {} });
    IDEER.push({ id: "proeve-ugetael-5", titel: "PRØVE UGETAEL sidst to", type: "Reel", soejle: "", status: "Postet", dato: igIso, brief: {} });
    IDEER.push({ id: "proeve-ugetael-6", titel: "PRØVE UGETAEL sidst to", type: "Story", soejle: "Story", status: "Postet", dato: igIso, brief: { format: "Story", storytype: "Opbygning til deling", forOpslag: "proeve-ugetael-5" } });
    var nuSU = planRitSidsteUge().length;
    n++; if (nuSU - foerSU !== 2) fejl.push("tilbageblikket talte " + (nuSU - foerSU) + " for to opslag og en story, skal være 2");
    /* målgruppefordelingen (prMgFordeling) tæller kun rækker med målgruppe; delings-storyen har ingen */
    var mg0 = prMgFordeling().sum; n++; if (mg0 < 0) fejl.push("målgruppefordelingen kunne ikke tælles");
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { ryd(); try { planRitLuk(); } catch (e) {} try { if (glPR !== null) PR = glPR; } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE UGETAELSTORY FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE UGETAELSTORY FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE UGETAELSTORY OK " + innerWidth + ": storyen »Opbygning til deling« tæller ikke som et af ugens opslag — forslaget vises, »Ligger allerede« og tilbageblikket tæller kun opslag (" + n + " tjek)");
})();
