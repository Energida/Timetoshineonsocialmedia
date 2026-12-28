/* UGEBS (Idas »Ja, ud nu« 23/12 til at fjerne ugenummeret helt, via Le Chef; Le Chef: »Backstage-heroens › · Uge 52‹ væk og › Se alle‹ uden versaler«):
   Backstages Hjem (admin) — ingen datolinje med » · Uge N« nogen steder på siden, og hver synlig »Se alle« står uden versaler og spatiering (låsen 11/12 INGEN VERSALER).
   Kundens forside: rullemenuen i »Det skal gøres« siger kun datoerne i næste uge (»28. dec.–3. jan.«), ikke »Uge 53 · …«. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var synlige = function () { return [].filter.call(document.querySelectorAll("body *"), function (e) { if (!e.getClientRects().length) return false; var cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") return false; return [].some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); }); };
  var egen = function (e) { return [].map.call(e.childNodes, function (c) { return c.nodeType === 3 ? c.textContent : ""; }).join("").trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (!/selekode=/i.test(location.search)) {
      /* »Se alle« står kun ved flere end 5 to-dos — prøven giver Hjem 7 (i hukommelsen, intet gemmes) */
      var fake = function () { var b = { select: function () { return b; }, eq: function () { return b; }, order: function () { return b; }, limit: function () { return b; }, single: function () { return b; }, in: function () { return b; }, gte: function () { return b; }, lte: function () { return b; },
        update: function () { return b; }, insert: function () { return b; }, delete: function () { return b; }, upsert: function () { return b; }, then: function (r) { r({ data: [], error: null }); } }; return b; };
      window.sb = { from: fake, rpc: function () { return fake(); } }; try { sb = window.sb; } catch (e) {}
      window.mrRumHent = async function () {}; window.mrNoterHent = async function () {}; try { mrRumHent = window.mrRumHent; mrNoterHent = window.mrNoterHent; } catch (e) {}
      window.haengHent = async function () {}; window.dtHent = async function () {}; window.haengGemAlle = function () {}; try { haengHent = window.haengHent; haengGemAlle = window.haengGemAlle; } catch (e) {}
      try { MR_FELTER_KLAR = true; } catch (e) {}
      var iso = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
      try { HAENG = [0, 0, 0, 0, 0, 0, 0].map(function (d, i) { return { id: "ub" + i, t: "PRØVE to-do " + (i + 1), dato: iso(d), sfaere: "energida" }; }); window.__HAENG_HENTET = true; } catch (e) {}
      try { visDashSide("overblik"); } catch (e) {} await V(600); try { await dashForsideTegn(); } catch (e) {} await V(1800);
      var el = synlige(); n++;
      if (el.length < 15) fejl.push("kun " + el.length + " tekster på Backstages Hjem — prøven måler ikke siden");
      el.forEach(function (e) { var t = (e.textContent || "").replace(/\s+/g, " ").trim(); if (e.closest(".bs-eye-over, .bs-baand .mb-dato")) return;   /* UGEHERO (Ida 28/12 »Ja, sæt det tilbage«): »· Uge N« er kun tilladt i heroens datolinje (i coverbilledet: .bs-baand .mb-dato) */ if (/·\s*uge\s*\d+/i.test(egen(e)) || (/^(man|tirs|ons|tors|fre|lør|søn)/i.test(t) && /\buge\s*\d+/i.test(t) && t.length < 60)) { n++; fejl.push("Backstages Hjem har ugenummer i datolinjen: »" + t.slice(0, 60) + "« (" + e.className + ")"); } });
      var se = el.filter(function (e) { return /^se alle$/i.test(egen(e)); }); n++;
      if (!se.length) fejl.push("ingen synlig »Se alle« på Backstages Hjem — prøven måler ikke det, den skal");
      se.forEach(function (e) { n++; var cs = getComputedStyle(e); if (cs.textTransform === "uppercase" || parseFloat(cs.letterSpacing) > 0.3) fejl.push("»Se alle« står i versaler/spatieret (" + cs.textTransform + ", " + cs.letterSpacing + ", " + e.className + ")"); });
    } else {
      try { showTab(3); } catch (e) {} await V(800); try { HU_VALGT = null; huUge(1); } catch (e) {} await V(900);
      var ul = ""; try { ul = hfUgeLabel(); } catch (e) { fejl.push("hfUgeLabel findes ikke"); } n++;
      if (/\buge\s*\d+/i.test(ul)) fejl.push("rullemenuen i »Det skal gøres« siger »" + ul + "« i næste uge — ugenummeret skal væk");
      if (!/\d+\.\s*\S+.*\d+\./.test(ul)) fejl.push("rullemenuen i »Det skal gøres« viser ikke ugens datoer i næste uge (»" + ul + "«)");
      var hf = [].filter.call(document.querySelectorAll(".hf"), function (e) { return e.getClientRects().length; })[0];
      if (hf) [].forEach.call(hf.querySelectorAll("*"), function (e) { if (!e.getClientRects().length) return; var t = egen(e); if (t && /\buge\s*\d+/i.test(t)) { n++; fejl.push("forsiden viser »" + t.slice(0, 50) + "« i næste uge"); } });
      [].forEach.call(document.querySelectorAll("option"), function (o) { if (/\buge\s*\d+\s*·/i.test(o.textContent)) { n++; fejl.push("en rullemenu-mulighed siger »" + o.textContent.trim().slice(0, 50) + "«"); } });
      try { huUge(-1); } catch (e) {}
    }
    /* 1:1 23/12: startkortet (dagensKortVis) bar »ons. 23. december · Uge 52« i .dk-dato — både hos kunden og i Backstage */
    try { dagensKortVis({ midt: true, citat: true, citatTekst: false }); } catch (e) {} await V(900);
    var dk = [].filter.call(document.querySelectorAll(".dk-dato"), function (e) { return e.textContent.trim(); }); n++;
    if (!dk.length) fejl.push("startkortets dato (.dk-dato) blev ikke tegnet — prøven måler ikke startkortet");
    dk.forEach(function (e) { n++; if (/\buge\s*\d/i.test(e.textContent)) fejl.push("startkortet viser »" + e.textContent.trim().slice(0, 50) + "«"); });
    try { dagensKortLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE UGEBS " + (fejl.length ? "FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.slice(0, 8).join(" | ") : "OK " + W + " (" + n + " tjek)"));
}, 2500);
