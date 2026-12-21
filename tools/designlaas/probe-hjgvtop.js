/* HJGVTOP · DE FASTGJORTE CHIPS STÅR ØVERST PÅ BACKSTAGES HJEM (Ida 21/12 via Le Chef, live 3911: »mine genveje i admin er væk« og »når jeg klikker på
   genvejene, så skal jeg komme ind på kundens side og ikke siden i mit CRM«). Målt i Idas Chrome: kunde_pins var intakt, men chip-rækken stod ved top 1905,
   under hele det nye Hjem (#hjNy), så hun ikke så den. Låsen 9/12: chips på computer og telefon, så de fylder mindre og rykker resten op.
   Prøven fastgør tre kunder, tegner Hjem og måler: rækken findes med én chip pr. fastgjort, den står UDEN FOR og FØR #hjNy, lige under heroen/hilsenen,
   bunden er over #hjNy's top, og et klik på hver chip kalder kundeStudioAabn med kundens kode (kundens side), aldrig CRM-kundekortet. Køres på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], maalt = "";
  try {
    try { await kundePinsHent(); } catch (e) {}
    var koder = Object.keys(VIRKSOMHEDSKODER || {}).filter(function (k) { return VIRKSOMHEDSKODER[k] && VIRKSOMHEDSKODER[k].aktiv !== false; }).slice(0, 3);
    if (koder.length < 3) fejl.push("prøven har kun " + koder.length + " kunder at fastgøre");
    KUNDE_PINS.length = 0; koder.forEach(function (k) { KUNDE_PINS.push(k); });
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    try { await dashForsideTegn(); } catch (e) {} await V(2500);
    try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {}
    scrollTo(0, 0); await V(150);
    var rk = document.querySelector("#dside-overblik .hj-gv"), g = document.getElementById("hjNy");
    var chips = rk ? [].slice.call(rk.querySelectorAll(".hj-gv-chip")) : [];
    if (!rk || !rk.getClientRects().length) fejl.push("chip-rækken blev ikke tegnet på Hjem");
    else if (!g) fejl.push("det nye Hjem (#hjNy) blev ikke tegnet");
    else {
      if (chips.length !== koder.length) fejl.push(chips.length + " chips for " + koder.length + " fastgjorte");
      var q = rk.getBoundingClientRect(), gb = g.getBoundingClientRect();
      maalt = "række top " + Math.round(q.top + scrollY) + " · #hjNy top " + Math.round(gb.top + scrollY);
      if (g.contains(rk)) fejl.push("chip-rækken står inde i #hjNy (" + maalt + ") — den skal stå øverst, før det nye Hjem");
      else if (!(rk.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)) fejl.push("chip-rækken står efter #hjNy (" + maalt + ")");
      if (q.bottom > gb.top + 1) fejl.push("chip-rækken står ikke over det nye Hjem (" + maalt + ")");
      var over = [].slice.call(document.querySelectorAll("#dside-overblik .bs-hero, #dside-overblik .hj-hilsen")).filter(function (x) { return x.getClientRects().length; });
      over.forEach(function (x) { var b = x.getBoundingClientRect(); if (b.bottom > q.top + 1) fejl.push("chip-rækken står over eller i »" + x.className + "« — den skal stå lige under"); else if (q.top - b.bottom > 80) fejl.push("der er " + Math.round(q.top - b.bottom) + " px hul mellem »" + x.className + "« og chip-rækken"); });
      if (q.top + scrollY > 700) fejl.push("chip-rækken står for langt nede (" + maalt + ")");
      /* klikket: kundens side, aldrig CRM */
      var kald = [], crm = [], gem = {};
      gem.k = window.kundeStudioAabn; window.kundeStudioAabn = function (k) { kald.push(String(k)); };
      ["crmKortAabn", "crmKundeAabn", "crmAabnKunde", "kundeKortAabn", "crmVisKunde"].forEach(function (n) { if (typeof window[n] === "function") { gem[n] = window[n]; window[n] = function () { crm.push(n); }; } });
      chips.slice(0, koder.length).forEach(function (c) { c.click(); });
      window.kundeStudioAabn = gem.k; Object.keys(gem).forEach(function (n) { if (n !== "k") window[n] = gem[n]; });
      koder.forEach(function (k, i) { if (kald[i] !== String(k)) fejl.push("klik på chip " + (i + 1) + " kaldte kundeStudioAabn med »" + (kald[i] || "intet") + "«, ikke »" + k + "«"); });
      if (crm.length) fejl.push("klik på en chip åbnede CRM (" + crm.join(", ") + ")");
      chips.forEach(function (c) { var h = c.getAttribute("href") || ""; if (!/#somkunde=/.test(h)) fejl.push("chippen »" + c.textContent.trim().slice(0, 20) + "« peger på " + h + ", ikke kundens side"); });
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  console.log(fejl.length ? "SELE HJGVTOP FEJL " + innerWidth + ": " + fejl.join(" | ") : "SELE HJGVTOP OK " + innerWidth + ": " + maalt);
}, 1500);
