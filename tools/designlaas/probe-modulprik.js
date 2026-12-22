/* MODULPRIK (REN FEJL, UX-politiet 23/12 på live 3938; Le Chef 23/12: ren fejl, lav prioritet): lektionens topbillede viste »Modul 0 ·« med en løs prik, når modulets navn ikke var hentet (MODUL_INFO tom).
   Spærre: uden modulnavn står ingen synlig tekst, der ender på »Modul N ·«, og med navnet står »Modul N · <navn>«. Måles på lektionen (topbillede, sti, sidebånd). Skriver SELE MODULPRIK OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {}
    var tekster = function () { var ud = []; [].forEach.call(document.querySelectorAll("body *"), function (el) { if (!el.getClientRects().length) return; var t = (el.innerText || "").trim(); if (t && t.length < 120 && el.children.length <= 3) ud.push(t.replace(/\s+/g, " ")); }); return ud; };
    var aabn = async function () { OB_SKEMA = true; showTab(12); visLektion(KURSUS_LEKTIONER[0].id); await V(1800); };
    var gem = MODUL_INFO; MODUL_INFO = {};
    await aabn();
    var los = tekster().filter(function (t) { return /Modul\s*\d+\s*·\s*$/.test(t) || /Modul\s*\d+\s*·\s*·/.test(t); });
    n++; if (los.length) fejl.push("uden modulnavn står »" + los[0] + "« med løs prik");
    var nr = modulNrFor(KURSUS_LEKTIONER[0].id); MODUL_INFO = {}; MODUL_INFO[String(nr)] = { nr: nr, titel: "Prøvenavn" };
    await aabn();
    n++; if (!tekster().some(function (t) { return t.indexOf("Modul " + modulVisNr(nr) + " · Prøvenavn") >= 0; })) fejl.push("med modulnavn står »Modul " + modulVisNr(nr) + " · Prøvenavn« ikke");
    n++; if (typeof modulMedNavn !== "function") fejl.push("hjælperen modulMedNavn findes ikke"); else { var d1 = modulMedNavn(0, modulVisNavn(0, "Modul 0")), d2 = modulMedNavn(0, modulVisNavn(0, "Modul 0 · ")), d3 = modulMedNavn(2, modulVisNavn(2, "Modul 2 · Strategi"));
    if (d1 !== "Modul 0" || d2 !== "Modul 0" || d3 !== "Modul " + modulVisNr(2) + " · Strategi") fejl.push("rå titel »Modul 0« giver »" + d1 + "«, »Modul 0 · « giver »" + d2 + "«, »Modul 2 · Strategi« giver »" + d3 + "«"); }
    MODUL_INFO = gem;
    console.log("SELE MODULPRIK " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
  } catch (e) { console.log("SELE MODULPRIK FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
