/* UGENSCM2 · »UGENS CONTENTMØDE« I HELE APPEN (Idas egen rettelse 23/12, UGENSCM: »Ugens møde« skal hedde »Ugens contentmøde«; Le Chef 24/12: »Ugens contentmøde« overalt — vinder over klikket 31/10).
   1) KILDEN: ingen tekststreng i appens script siger »Det ugentlige contentmøde«, »Ugentlig contentplanlægning« eller lignende — undtagen titlen, der GEMMES i kunde_aftaler (titel: »Ugentlig contentplanlægning«), som oversættes, når den vises (aftVisTitel).
   2) DET VISTE: med et møde i kalenderen (gemt titel »Ugentlig contentplanlægning«) gennemgås kundens forside, Kalenderen, mødesiden, Planlægning, Tøm hovedet og plusset — og i Backstage Hjem, kundesiden og aftalerne:
      ingen synlig tekst siger det gamle navn, og »Ugens contentmøde« står, hvor mødet vises. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, dash = typeof UCM2_DASH !== "undefined" && UCM2_DASH;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var GL = /Det ugentlige contentmøde|ugentlige contentmøde|Ugentlig contentplanlægning|ugentlige contentplanlægning|ugentlig contentmøde|Contentplanlægning/i;
  var syn = function () { return [].filter.call(document.querySelectorAll("body *"), function (e) { if (!e.childNodes.length || e.closest("script,style")) return false; var tx = [].filter.call(e.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(" "); if (!tx.trim()) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && c.display !== "none" && c.opacity !== "0"; }).map(function (e) { return [].filter.call(e.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(" ").replace(/\s+/g, " ").trim(); }).join(" | "); };
  var tjekSide = function (navn, kraev) { var t = syn(), m = t.match(new RegExp("[^|]{0,40}(" + GL.source + ")[^|]{0,30}", "i")); T(!m, W + ": " + navn + " viser det gamle navn (" + (m ? m[0].trim() : "") + ")"); if (kraev) T(/Ugens contentmøde/.test(t), W + ": " + navn + " viser ikke »Ugens contentmøde« (" + ((t.match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || ["intet møde"]).slice(0, 3).join(" ¦ ")) + ")"); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    /* 1 · kilden */
    var src = [].map.call(document.querySelectorAll("script"), function (s) { return s.textContent || ""; }).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
    var lit = src.match(/"[^"\n]*"|'[^'\n]*'/g) || [], slem = [];
    lit.forEach(function (l, i) { if (!GL.test(l)) return; if (/^["']Ugentlig contentplanlægning["']$/.test(l)) return; slem.push(l.slice(0, 70)); });
    var gemte = (src.match(/titel: (erMd \? "Månedsplanlægning" : )?"Ugentlig contentplanlægning"/g) || []).length, alleUCP = (src.match(/["']Ugentlig contentplanlægning["']/g) || []).length;
    T(!slem.length, W + ": " + slem.length + " tekst(er) i appen siger det gamle navn: " + slem.slice(0, 6).join(" · "));
    T(alleUCP === gemte, W + ": »Ugentlig contentplanlægning« står " + (alleUCP - gemte) + " sted(er), der ikke er den gemte titel");
    T(typeof aftVisTitel === "function" && aftVisTitel("Ugentlig contentplanlægning") === "Ugens contentmøde" && aftVisTitel("Det ugentlige contentmøde") === "Ugens contentmøde" && aftVisTitel("Månedsplanlægning") === "Månedsplanlægning" && aftVisTitel("Personalebriefing") === "Personalebriefing", W + ": den fælles hjælper aftVisTitel oversætter ikke gemte titler rigtigt");
    /* 2 · det viste */
    var d = function (p) { var x = new Date(); x.setDate(x.getDate() + p); return x.toLocaleDateString("sv-SE"); };
    var kode = (typeof currentKode !== "undefined" && currentKode) || "HINGES2026";
    var aft = [{ id: "ucm2-m", kode: kode, titel: "Ugentlig contentplanlægning", dato: d(1), tid: "10:00", tid_slut: "11:00", type: "moede" }, { id: "ucm2-i", kode: kode, titel: "Ugentlig contentplanlægning", dato: d(0), tid: "23:00", tid_slut: "23:50", type: "moede" }];
    if (!dash) {
      ["__kundeAftaler", "__kundeAftalerAlle"].forEach(function (k) { try { Object.defineProperty(window, k, { configurable: true, get: function () { return aft; }, set: function () {} }); } catch (e) { window[k] = aft; } });
      var luk = async function () { try { arkLuk(); } catch (e) {} try { toemFotoLuk(); } catch (e) {} try { planRitLuk(); } catch (e) {} try { tilpasSideLuk(); } catch (e) {} await V(500); };
      try { showTab(3); } catch (e) {} await V(800); try { hjemUgeTegn(); } catch (e) {} try { renderHome(); } catch (e) {} await V(1500); tjekSide("forsiden", false);
      try { showTab(8); } catch (e) {} await V(1200); try { hjemUgeTegn(); } catch (e) {} await V(1200); tjekSide("Kalenderen", W < 1100);   /* computerens uge viser aftalerne i gitteret uden titel; telefonens dag viser mødet */
      try { moedeSideAaben(); } catch (e) {} await V(1800); tjekSide("mødesiden", true); await luk();
      try { planRitStart(true); } catch (e) {} await V(1800); tjekSide("Planlægning", false); await luk();
      try { showTab(3); } catch (e) {} await V(800);
      try { toemFotoAabn(); } catch (e) {} await V(1200); tjekSide("Tøm hovedet", true); await luk();
      try { hjemPlusArk(); } catch (e) {} await V(1200); tjekSide("plusset", false); try { bsFlytLuk(); } catch (e) {} await luk();
      try { planMoedeTidArk(); } catch (e) {} await V(1200); tjekSide("møde-arket", false); await luk();
    } else {
      try { VIRKSOMHEDSKODER.ACORNS2026 = VIRKSOMHEDSKODER.ACORNS2026 || { virksomhed: "ACORNS.dk", type: "contentplanner", aktiv: true }; } catch (e) {}
      var ir = null; try { ir = await sb.from("kunde_aftaler").insert(aft.map(function (a) { return { id: a.id, kode: "ACORNS2026", titel: a.titel, dato: a.dato, tid: a.tid, tid_slut: a.tid_slut, type: "moede" }; })); } catch (e) { ir = { error: e }; } console.log("SELE UGENSCM2 INFO indsæt: " + JSON.stringify(ir && ir.error ? String(ir.error.message || ir.error) : "ok"));
      try { await refreshKundeAftaler(); } catch (e) {} try { var mine = aft.map(function (a) { return { id: a.id, kode: "ACORNS2026", titel: a.titel, dato: a.dato, tid: a.tid, tid_slut: a.tid_slut, type: "moede" }; }); CRM_AFTALER = (CRM_AFTALER || []).filter(function (a) { return !/^ucm2-/.test(String(a.id)); }).concat(mine); } catch (e) {} try { renderNaesteAktiviteter(); } catch (e) {} try { await dashForsideTegn(); } catch (e) {} await V(1800); tjekSide("Backstage Hjem", true); try { var bf = document.getElementById("bsForside"); console.log("SELE UGENSCM2 INFO " + W + ": " + (bf ? bf.innerText.replace(/\s+/g, " ").slice(0, 900) : "intet bsForside")); } catch (e) {}
      try { renderNaesteAktiviteter(); } catch (e) {} await V(600); tjekSide("Backstage aftalerne", false);
      try { kundeSideVis("ACORNS2026"); } catch (e) {} await V(2500); tjekSide("kundesiden i Backstage", false);
      try { toemFotoAabn("bs"); } catch (e) {} await V(1200); tjekSide("Tøm hovedet i Backstage", false); try { toemFotoLuk(); } catch (e) {} try { arkLuk(); } catch (e) {}
    }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE UGENSCM2 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE UGENSCM2 FEJLET " + fejl.length + " " + W : "SELE UGENSCM2 OK " + W + ": " + n + " tjek (" + (dash ? "Backstage" : "kunde") + ") — »Ugens contentmøde« overalt, det gamle navn står kun som gemt titel");
})();
