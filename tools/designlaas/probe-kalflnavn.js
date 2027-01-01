/* KALFLNAVN (Chef 1/1 efter billederne af ugen ved 1024 og 1200): personens navn forsvandt ved 1024 (»OPSLAG · …«), og »kl. 17.30« kunne deles over to linjer (»Planlagt · kl.« / »17.30«).
   Chefs valg: under 80 px står typeordet alene øverst, og navnet står efter klokkeslættet; flisen må blive 14 px højere dér. Prøven tænder KALFLISER og lægger opslag med »Anna« kl. 17.30 i ugen (kun i hukommelsen) og kræver for hver synlig opslagsflise (1024, 1200, 1440):
   · typeordet (»Opslag«) kan læses helt i øverste linje
   · navnet kan læses helt ÉT sted — øverst (uden »…«) eller efter klokkeslættet — aldrig begge steder og aldrig ingen steder; fra 1200 og op står det øverst som før
   · »kl.« står aldrig sidst på en linje (også telefonens rækker ved 390)
   · fra 1200 og op er flisen ikke højere end på 4c116001; i »Mette · Sara« kan første navn læses
   Falder på 4c116001, består på rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, PC = W > 900, NAVN = "Anna", tal = [];
  var T = function (b, t) { n++; if (!b) fejl.push(t); return !!b; };
  /* navnet på egen linje under status er ::after fra data-hv (ikke i sidens tekst) — det læses, hvis det vises, og hvis ordet kan stå i linjens bredde */
  var efter = function (st, ord) { if (!st) return false; var c = getComputedStyle(st, "::after"), v = String(c.content || ""); if (c.display === "none" || v === "none" || v === "normal" || v.indexOf(ord) < 0) return false;
    var cv = efter.cv || (efter.cv = document.createElement("canvas").getContext("2d")); cv.font = c.fontStyle + " " + c.fontWeight + " " + c.fontSize + " " + c.fontFamily; var i = v.replace(/^"|"$/g, "").indexOf(ord), w = cv.measureText(v.replace(/^"|"$/g, "").slice(0, i + ord.length)).width; return w <= st.clientWidth + 0.5; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) {}
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var man = new Date(); man.setHours(12, 0, 0, 0); man.setDate(man.getDate() - ((man.getDay() + 6) % 7));
    var TIT = ["Tre gaver til hende", "Vinterjakken", "Sådan vælger du", "Nyt i butikken", "Weekendens tilbud", "Bag om Studio Nord", "Kundens favorit"];
    for (var i = 0; i < 14; i++) { var d = new Date(man); d.setDate(man.getDate() + (i % 7));
      IDEER.push({ id: "kfn-" + i, titel: TIT[i % 7], type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: iso(d), brief: { format: "Reel", hvemPerson: NAVN, tid: "17:30" } }); }
    showTab(8); await V(1500);
    if (PC) { try { calUgeStart = new Date(man); calUgeStart.setHours(0, 0, 0, 0); calVisning("uge"); } catch (e) {} await V(1200); }
    else { try { renderCalendar(); } catch (e) {} await V(1200); }
    await V(500);
    var fl = [].filter.call(document.querySelectorAll("#screen8 .uge-op.kalfl:not(.kalfl-story)"), function (e) { return e.getClientRects().length && /kfn-|Tre gaver|Vinterjakken|Sådan vælger|Nyt i butikken|Weekendens|Bag om|Kundens favorit/.test(e.textContent); });
    tal.push(fl.length + " fliser" + (fl[0] ? ", bredde " + Math.round(fl[0].getBoundingClientRect().width) + ", højde " + Math.round(fl[0].getBoundingClientRect().height) : ""));
 if (!PC) { var rk = [].filter.call(document.querySelectorAll("#screen8 .hf-rk.kalfl"), function (e) { return e.getClientRects().length; }); T(rk.length > 0, W + ": ingen rækker i kalenderen på telefonen"); var delt = [];
      rk.forEach(function (e) { var tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), tn; while ((tn = tw.nextNode())) { var v = tn.nodeValue, p = v.indexOf("kl."); if (p < 0) continue; var m = v.slice(p + 3).search(/\d/); if (m < 0) continue; var r1 = document.createRange(); r1.setStart(tn, p); r1.setEnd(tn, p + 1); var r2 = document.createRange(); r2.setStart(tn, p + 3 + m); r2.setEnd(tn, p + 4 + m); var a1 = r1.getClientRects()[0], a2 = r2.getClientRects()[0]; if (a1 && a2 && Math.abs(a1.top - a2.top) > 2) delt.push(v.slice(0, 30)); } });
      T(!delt.length, W + ": »kl.« står sidst på en linje i " + delt.length + " rækker (" + delt.slice(0, 2).join(" · ") + ")"); tal.push(rk.length + " rækker på telefonen, kun »kl.«-tjekket"); fl = []; }
    else
    if (PC) T(fl.length >= 3, W + ": kun " + fl.length + " opslagsfliser med prøvens opslag — prøven har intet at tjekke");
    var top = 0, bund = 0, ingen = [], begge = [], klDelt = [], ikkeTop = [], utype = [];
    fl.forEach(function (f) {
      var et = f.querySelector(".uge-et"), st = f.querySelector(".kalfl-st");
      var etTxt = et ? String(et.innerText || "") : "", stTxt = st ? String(st.innerText || "") : "";
      var iTop = etTxt.indexOf(NAVN) > -1 && et.scrollWidth <= et.clientWidth + 1, iBund = stTxt.indexOf(NAVN) > -1 || efter(st, NAVN);
      var tekst = (f.querySelector(".t") || {}).textContent || "?";
      if (iTop) top++; if (iBund) bund++;
      if (!iTop && !iBund) ingen.push(tekst + " (øverst »" + etTxt.slice(0, 30) + "« " + (et ? et.scrollWidth + "/" + et.clientWidth : "") + ")");
      if (iTop && iBund) begge.push(tekst);
      if (W >= 1200 && !iTop) ikkeTop.push(tekst);
      /* TYPEORDET (Chef 1/1): »Opslag« skal kunne læses helt i øverste linje — ellers kan man ikke se forskel på opslag og story */
      var tv = et && et.querySelector(".uge-et-v"), tq = tv && tv.getBoundingClientRect(), eq = et && et.getBoundingClientRect();
      if (!tv || !tq.width || tq.right > eq.right + 0.5 || getComputedStyle(tv).display === "none") utype.push(tekst + " (»" + etTxt.slice(0, 20) + "«)");
      /* »kl.« og tallet efter på samme linje */
      if (st) { var tw = document.createTreeWalker(st, NodeFilter.SHOW_TEXT), tn, tekster = []; while ((tn = tw.nextNode())) tekster.push(tn);
        var alt = tekster.map(function (x) { return x.nodeValue; }).join(""), p = alt.indexOf("kl."); if (p > -1) {
          var pos = function (idx) { var acc = 0; for (var k = 0; k < tekster.length; k++) { var L = tekster[k].nodeValue.length; if (idx < acc + L) return [tekster[k], idx - acc]; acc += L; } return null; };
          var rk = function (idx) { var q = pos(idx); if (!q) return null; var r = document.createRange(); r.setStart(q[0], q[1]); r.setEnd(q[0], q[1] + 1); var rr = [].filter.call(r.getClientRects(), function (z) { return z.width > 0; }); return rr[0] || null; };
          var m = alt.slice(p + 3).search(/\d/), a = rk(p), b = m > -1 ? rk(p + 3 + m) : null;
          if (a && b && Math.abs(a.top - b.top) > 2) klDelt.push(tekst + " (»" + alt.replace(/\s+/g, " ").slice(0, 40) + "«)"); } }
    });
    /* FLISEN ER IKKE HØJERE FRA 1200 (Chef 1/1): højden målt på 4c116001 med samme data — 1200: 96, 1440: 96; ved 1024 må den blive 14 px højere (Chefs valg) */
    var HOEJ = { 1200: 96, 1440: 96 }, hMax = 0; fl.forEach(function (f) { hMax = Math.max(hMax, Math.round(f.getBoundingClientRect().height)); });
    if (HOEJ[W]) T(hMax <= HOEJ[W], W + ": flisen er blevet højere — " + hMax + " px mod " + HOEJ[W] + " px på 4c116001");
    var st0 = fl[0] && fl[0].querySelector(".kalfl-st"); if (st0) { var lin = {}; var tw0 = document.createTreeWalker(st0, NodeFilter.SHOW_TEXT), t0; while ((t0 = tw0.nextNode())) { for (var c = 0; c < t0.nodeValue.length; c++) { var r0 = document.createRange(); r0.setStart(t0, c); r0.setEnd(t0, c + 1); var q0 = r0.getClientRects()[0]; if (q0) { var ky = Math.round(q0.top); lin[ky] = (lin[ky] || "") + t0.nodeValue[c]; } } } tal.push("statuslinjer: " + Object.keys(lin).sort(function (a, b) { return a - b; }).map(function (k) { return "»" + lin[k].trim() + "«"; }).join(" / ")); }
    T(!utype.length, W + ": typeordet kan ikke læses i øverste linje i " + utype.length + " fliser (" + utype.slice(0, 2).join(" · ") + ")");
    tal.push("navn øverst " + top + ", efter klokkeslættet " + bund);
    T(!ingen.length, W + ": navnet kan ikke læses i " + ingen.length + " fliser (" + ingen.slice(0, 2).join(" · ") + ")");
    T(!begge.length, W + ": navnet står to steder i " + begge.length + " fliser (" + begge.slice(0, 2).join(" · ") + ")");
    T(!ikkeTop.length, W + ": fra 1200 skal navnet stå i øverste linje som før — " + ikkeTop.length + " fliser har det ikke der (" + ikkeTop.slice(0, 2).join(" · ") + ")");
    T(!klDelt.length, W + ": »kl.« står sidst på en linje i " + klDelt.length + " fliser (" + klDelt.slice(0, 2).join(" · ") + ")");
    /* LANGT NAVN (Chef 1/1, valg D): »Mette · Sara« må klippes med »…«, men første navn skal kunne læses helt */
    if (PC) {
      var bA = fl[0] && [].filter.call(fl[0].querySelectorAll(".kalfl-hv-o, .kalfl-hv-n"), function (e) { return e.getClientRects().length; })[0]; tal.push("»" + NAVN + "« " + (bA ? Math.round(bA.getBoundingClientRect().width) : "?") + " px i " + (fl[0] ? fl[0].querySelector(".uge-et").clientWidth : "?") + " px");
      IDEER.forEach(function (x) { if (String(x.id || "").indexOf("kfn-") === 0) x.brief.hvemPerson = "Mette · Sara"; }); try { renderCalendar(); } catch (e) {} await V(900);
      var fl2 = [].filter.call(document.querySelectorAll("#screen8 .uge-op.kalfl:not(.kalfl-story)"), function (e) { return e.getClientRects().length && e.textContent.indexOf("Mette") > -1; }), ulaes = [], bL = 0;
      fl2.forEach(function (f) { var ok = efter(f.querySelector(".kalfl-st"), "Mette"); [f.querySelector(".uge-et"), f.querySelector(".kalfl-st")].forEach(function (el) { if (!el) return; var er = el.getBoundingClientRect(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), tn;
          while ((tn = tw.nextNode())) { var p = tn.nodeValue.indexOf("Mette"); if (p < 0) continue; var r = document.createRange(); r.setStart(tn, p); r.setEnd(tn, p + 5); var q = r.getBoundingClientRect(); if (q.width > 0 && q.right <= er.right + 0.5 && q.left >= er.left - 0.5) ok = true; } });
        var hv = [].filter.call(f.querySelectorAll(".kalfl-hv-o, .kalfl-hv-n"), function (e) { return e.getClientRects().length; })[0]; if (hv) bL = Math.round(hv.getBoundingClientRect().width); if (!ok) ulaes.push((f.querySelector(".t") || {}).textContent); });
      tal.push("»Mette · Sara« " + bL + " px, " + fl2.length + " fliser");
      T(fl2.length >= 3, W + ": det lange navn står ikke i fliserne (" + fl2.length + ")");
      T(!ulaes.length, W + ": første navn »Mette« kan ikke læses helt i " + ulaes.length + " fliser (" + ulaes.slice(0, 2).join(" · ") + ")");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  var ud = fejl.length ? "SELE KALFLNAVN FEJL " + W + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.slice(0, 6).join(" | ") : "SELE KALFLNAVN OK " + n + " " + W + ": tjek — " + tal.join(" · ");
  console.log("@@" + ud); console.log(ud + (fejl.length ? " || " + tal.join(" · ") : ""));
}, 2500);
