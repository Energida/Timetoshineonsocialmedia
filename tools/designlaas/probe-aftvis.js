/* AFTVIS · KUNDENS ORD ER KUNDENS (ren fejl 24/12, Le Chef: »En aftale, kunden selv har navngivet, må aldrig få et andet navn i visningen (kundens ord er kundens).«).
   aftVisTitel omdøbte enhver aftale, hvis titel INDEHOLDT »contentplanl« eller »planlægningsdag«, til »Ugens contentmøde«. Nu omdøbes kun appens egne, præcise mødetitler.
   1) HJÆLPEREN: »Planlægningsdag med Mette« og »Contentplanlægning Q1« kommer uændret ud; »Ugentlig contentplanlægning«, »Det ugentlige contentmøde« og »Ugens møde« bliver »Ugens contentmøde«.
   2) DET VISTE: to kundeaftaler med de titler + mødet med den gemte systemtitel i prøvedata. Kundens forside, Kalenderen (telefonens dag; computerens kalender viser ikke aftaler) og (Backstage) Hjem, aftalelisten og kundekortets aftaleliste
      viser kundens to titler ordret, og mødet står som »Ugens contentmøde« — aldrig som den gemte titel. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, dash = typeof AFTVIS_DASH !== "undefined" && AFTVIS_DASH;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var KUNDENS = ["Planlægningsdag med Mette", "Contentplanlægning Q1"];
  var syn = function () { return [].filter.call(document.querySelectorAll("body *"), function (e) { if (!e.childNodes.length || e.closest("script,style")) return false; var tx = [].filter.call(e.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(" "); if (!tx.trim()) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && c.display !== "none" && c.opacity !== "0"; }).map(function (e) { return [].filter.call(e.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(" ").replace(/\s+/g, " ").trim(); }).join(" | "); };
  var tjekSide = function (navn, kraevMoede, kraevKunde) {
    var t = syn();
    if (kraevKunde !== false) KUNDENS.forEach(function (k) { T(t.indexOf(k) > -1, W + ": " + navn + " viser ikke kundens egen titel »" + k + "« (" + ((t.match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || ["intet"]).slice(0, 4).join(" ¦ ")) + ")"); });
    T(!/Ugentlig contentplanlægning/.test(t), W + ": " + navn + " viser den gemte systemtitel »Ugentlig contentplanlægning« i stedet for »Ugens contentmøde«");
    if (kraevMoede) T(/Ugens contentmøde/.test(t), W + ": " + navn + " viser ikke mødet som »Ugens contentmøde«");
  };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    /* 1 · hjælperen */
    T(typeof aftVisTitel === "function", W + ": aftVisTitel findes ikke");
    if (typeof aftVisTitel === "function") {
      KUNDENS.concat(["  Planlægningsdag med Mette ", "Ugentlig contentplanlægning med Mette", "Personalebriefing", "Månedsplanlægning"]).forEach(function (k) { var v = aftVisTitel(k); T(v === k.trim(), W + ": aftVisTitel(»" + k + "«) gav »" + v + "« — kundens titel skal stå uændret"); });
      ["Ugentlig contentplanlægning", " Ugentlig contentplanlægning ", "Det ugentlige contentmøde", "Ugens møde"].forEach(function (k) { var v = aftVisTitel(k); T(v === "Ugens contentmøde", W + ": aftVisTitel(»" + k + "«) gav »" + v + "« — appens gemte mødetitel skal vises som »Ugens contentmøde«"); });
      T(aftVisTitel("", "Aftale") === "Aftale", W + ": aftVisTitel uden titel giver ikke reserveordet");
    }
    /* 2 · det viste */
    var d = function (p) { var x = new Date(); x.setDate(x.getDate() + p); return x.toLocaleDateString("sv-SE"); };
    var kode = (typeof currentKode !== "undefined" && currentKode) || "HINGES2026";
    var aft = [
      { id: "aftvis-a", kode: kode, titel: KUNDENS[0], dato: d(0), tid: "21:00", tid_slut: "21:30" },
      { id: "aftvis-b", kode: kode, titel: KUNDENS[1], dato: d(0), tid: "22:00", tid_slut: "22:30" },
      { id: "aftvis-m", kode: kode, titel: "Ugentlig contentplanlægning", dato: d(0), tid: "23:00", tid_slut: "23:50" },
      { id: "aftvis-c", kode: kode, titel: KUNDENS[0], dato: d(1), tid: "09:00", tid_slut: "09:30" },
      { id: "aftvis-d", kode: kode, titel: KUNDENS[1], dato: d(1), tid: "12:00", tid_slut: "12:30" }
    ];
    if (!dash) {
      ["__kundeAftaler", "__kundeAftalerAlle"].forEach(function (k) { try { Object.defineProperty(window, k, { configurable: true, get: function () { return aft; }, set: function () {} }); } catch (e) { window[k] = aft; } });
      try { showTab(3); } catch (e) {} await V(800); try { hjemUgeTegn(); } catch (e) {} try { renderHome(); } catch (e) {} await V(1500); tjekSide("forsiden", true);
      try { console.log("SELE AFTVIS INFO " + W + " forsiden: " + (syn().match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || []).join(" ¦ ").slice(0, 600)); } catch (e) {}
      try { showTab(8); } catch (e) {} await V(1200); try { hjemUgeTegn(); } catch (e) {} await V(1500); tjekSide("Kalenderen", W < 1100, W < 1100);   /* computerens kalender viser kun indholdet, ikke aftalerne; telefonens dag viser aftalerne med titel */
      try { console.log("SELE AFTVIS INFO " + W + " Kalenderen: " + (syn().match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || []).join(" ¦ ").slice(0, 600)); } catch (e) {}
    } else {
      try { VIRKSOMHEDSKODER.ACORNS2026 = VIRKSOMHEDSKODER.ACORNS2026 || { virksomhed: "ACORNS.dk", type: "contentplanner", aktiv: true }; } catch (e) {}
      var mine = aft.map(function (a) { return { id: a.id, kode: "ACORNS2026", titel: a.titel, dato: a.dato, tid: a.tid, tid_slut: a.tid_slut }; });
      var ir = null; try { ir = await sb.from("kunde_aftaler").insert(mine); } catch (e) { ir = { error: e }; } console.log("SELE AFTVIS INFO indsæt: " + JSON.stringify(ir && ir.error ? String(ir.error.message || ir.error) : "ok"));
      try { await refreshKundeAftaler(); } catch (e) {} try { CRM_AFTALER = (CRM_AFTALER || []).filter(function (a) { return !/^aftvis-/.test(String(a.id)); }).concat(mine); } catch (e) {}
      try { renderNaesteAktiviteter(); } catch (e) {} try { await dashForsideTegn(); } catch (e) {} await V(1800); tjekSide("Backstage Hjem", true);
      try { console.log("SELE AFTVIS INFO " + W + " Backstage Hjem: " + (syn().match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || []).join(" ¦ ").slice(0, 600)); } catch (e) {}
      try { renderNaesteAktiviteter(); } catch (e) {} await V(600); tjekSide("Backstage aftalerne", false);
      try { kundeSideVis("ACORNS2026"); } catch (e) {} await V(2500); tjekSide("kundesiden i Backstage", false, false);   /* kundesiden viser næste contentmøde med dato, ikke aftalernes titler */
      try { CRM_AFTALER = (CRM_AFTALER || []).filter(function (a) { return !/^aftvis-/.test(String(a.id)); }).concat(mine); var kk = document.createElement("div"); kk.innerHTML = kkAftaleSektion("ACORNS2026"); var kt = (kk.textContent || "").replace(/\s+/g, " ");   /* kundekortets aftaleliste (kkAftaleSektion) tegnes for sig: dens tekst læses direkte */
        KUNDENS.forEach(function (k) { T(kt.indexOf(k) > -1, W + ": aftalelisten på kundekortet viser ikke kundens egen titel »" + k + "« (" + kt.slice(0, 200) + ")"); });
        T(/Ugens contentmøde/.test(kt) && !/Ugentlig contentplanlægning/.test(kt), W + ": aftalelisten på kundekortet viser ikke mødet som »Ugens contentmøde« (" + kt.slice(0, 200) + ")"); } catch (e) { T(false, W + ": aftalelisten på kundekortet (kkAftaleSektion) kunne ikke tegnes: " + e.message); }
      try { console.log("SELE AFTVIS INFO " + W + " kundesiden: " + (syn().match(/[^|]{0,30}(contentm|planl)[^|]{0,20}/gi) || []).join(" ¦ ").slice(0, 600)); } catch (e) {}
    }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE AFTVIS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE AFTVIS FEJLET " + fejl.length + " " + W : "SELE AFTVIS OK " + W + ": " + n + " tjek (" + (dash ? "Backstage" : "kunde") + ") — kundens egne titler står uændret, kun appens mødetitel hedder »Ugens contentmøde«");
})();
