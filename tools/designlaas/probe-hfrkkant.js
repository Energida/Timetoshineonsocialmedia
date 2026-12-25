/* HFRKKANT (byggetråden 22/12 kl. 14.10 på live 3922; Le Chef: ren fejl, regel 6): på kundens forside på telefonen stod den grå linje over titlen (status, fx »Planlagt«)
   2 px OVER rækkens kant, når titlen fyldte tre linjer — rækken havde fast højde 80. Prøven lægger et opslag i dag med en titel på tre linjer og et med en kort titel,
   og kræver på 390 og 1440: titlen står højst på to linjer (låsen 2/12), al tekst og symbolet i hver række i »I dag« står mindst 6 px inde i rækken, og en række med kort titel er stadig 80 høj (rækkerne er uændrede).
   Intet gemmes: opslagene ligger kun i hukommelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var idag = huIso(new Date());
    var PR = [{ id: "proeve-rkkant-lang", titel: "PRØVE Sådan bygger du en hverdag med mere energi, når kalenderen er fuld og børnene skal hentes hver eneste dag kl. 15", type: "Opslag", status: "Planlagt", dato: idag, hvem: "", brief: {} },
              { id: "proeve-rkkant-kort", titel: "PRØVE kort", type: "Opslag", status: "Planlagt", dato: idag, hvem: "", brief: {} }];
    try { showTab(3); } catch (e) {} await V(800);
    for (var g = 0; g < 3; g++) {   /* appen kan hente IDEER igen fra basen: prøvens opslag lægges i igen før hver tegning */
      PR.forEach(function (p) { if (!IDEER.some(function (x) { return x && x.id === p.id; })) IDEER.push(Object.assign({}, p)); });
      try { HU_VALGT = null; } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await V(700);
      if (document.querySelector(".hf-idag") && document.querySelector(".hf-idag").textContent.indexOf("PRØVE kort") > -1) break;
    }
    var rk = [].filter.call(document.querySelectorAll(".hf-idag .hf-rk"), function (r) { return r.getClientRects().length; });
    var lang = rk.filter(function (r) { return r.textContent.indexOf("PRØVE Sådan") > -1; })[0], kort = rk.filter(function (r) { return r.textContent.indexOf("PRØVE kort") > -1; })[0];
    T(!!lang && !!kort, "prøvens to opslag står ikke i »I dag«");
    /* HJOVK (Ida 25/12 via Le Chef: »Ja, følg billedet«): titlen står på én linje med »…« (Ida 23/12) — her måles vandret klipning: prøvens lange titel skal faktisk være klippet, og den står på præcis én linje (20 px). Slukket måles som før. */
    var HJO = typeof hjovkTil === "function" && hjovkTil();
    if (lang && HJO) { var lh = lang.querySelector(".hf-rt b"); T(lh && lh.scrollWidth > lh.clientWidth + 4, W + ": HJOVK: prøvens lange titel er ikke klippet vandret (" + (lh ? lh.scrollWidth + "/" + lh.clientWidth : 0) + ") — prøven måler ikke det, den skal"); T(lh && Math.round(lh.getBoundingClientRect().height) <= 21 && getComputedStyle(lh).textOverflow === "ellipsis", W + ": HJOVK: den lange titel står ikke på én linje med »…« (" + (lh ? Math.round(lh.getBoundingClientRect().height) + " px, " + getComputedStyle(lh).textOverflow : "") + ")"); }
    if (lang && !HJO) { var lb = lang.querySelector(".hf-rt b"); T(lb && lb.scrollHeight > lb.clientHeight + 4, W + ": prøvens lange titel er ikke længere end rækken viser (" + (lb ? lb.scrollHeight + "/" + lb.clientHeight : 0) + ") — prøven måler ikke det, den skal"); T(lb && lb.getBoundingClientRect().height <= 41, W + ": den lange titel står på mere end to linjer (" + (lb ? Math.round(lb.getBoundingClientRect().height) : 0) + " px; låsen 2/12: højst to linjer)"); }
    rk.forEach(function (r) {
      var R = r.getBoundingClientRect(), navn = (r.querySelector(".hf-rt b") || r).textContent.trim().slice(0, 30);
      [].forEach.call(r.querySelectorAll(".hf-sto, .hf-rt b, .hf-sym, .hf-dato, .hf-sttl"), function (e) {
        if (!e.getClientRects().length || getComputedStyle(e).display === "none") return; var b = e.getBoundingClientRect(); if (!b.height) return;
        T(b.top - R.top >= 6, W + " »" + navn + "«: " + (e.className || e.tagName) + " står " + Math.round(b.top - R.top) + " px fra rækkens øverste kant (mindst 6)");
        T(R.bottom - b.bottom >= 6, W + " »" + navn + "«: " + (e.className || e.tagName) + " står " + Math.round(R.bottom - b.bottom) + " px fra rækkens nederste kant (mindst 6)");
      });
    });
    if (kort) T(Math.round(kort.getBoundingClientRect().height) === 80, W + ": en række med kort titel er " + Math.round(kort.getBoundingClientRect().height) + " høj, ikke 80 som før");
  } catch (e) { fejl.push("prøven: " + e.message); }
  console.log("SELE HFRKKANT " + (fejl.length ? "FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.slice(0, 6).join(" | ") : "OK " + W + " (" + n + " tjek)"));
})();
