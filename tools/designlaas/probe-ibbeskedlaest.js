/* EN BESKED FRA IDA FORSVINDER IKKE, NÅR KUNDEN KLIKKER PÅ DEN (Ida 15/12, set via Se som kunde: »jeg klikkede i hendes indbakke og så beskeden fra mig - jeg klikkede på den - og så forsvandt den bare!«).
   Fejlen: flisen bar »Set«, og et klik skjulte beskeden for altid (ibSetMark + filter). Prøven lægger én besked fra Ida i KUNDE_BESKEDER (intet skrives i basen), åbner Indbakken,
   klikker på flisen og tjekker: beskeden står der stadig under »Besked fra Ida«, markeret »Læst«; menuens tal falder fra 1 til 0; Slet fjerner den stadig. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — samme krav med A tændt måles i probe-ibk.js (»læst-kravet«) */
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk;
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    KUNDE_BESKEDER = [{ id: "bLaestIda1", t: "LAESTPROEVE fra Ida", af: "Ida", dato: datoDK() }];
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    var tal = function () { return (indbakkeRegn().orientering || []).filter(function (r) { return r.fraIda && !r.laest; }).length; };
    tjek(tal() === 1, "før klik tæller menuen " + tal() + " (skal være 1)");
    indbakkenAaben(); await V(900);
    var fl = function () { return [].filter.call(document.querySelectorAll("#indbakkenWrap div[data-slet], #indbakkenWrap div[onclick], #indbakkenWrap div[style]"), function (x) { return /LAESTPROEVE fra Ida/.test(x.textContent) && !x.querySelector("div"); }).pop(); };
    var f0 = fl(); tjek(!!f0, "beskeden fra Ida står ikke i Indbakken");
    if (f0) { f0.click(); await V(900); }
    var f1 = fl(); tjek(!!f1, "beskeden fra Ida forsvandt, da der blev klikket på den");
    tjek(!!f1 && /Læst/.test(f1.textContent), "beskeden er ikke markeret »Læst« efter klikket");
    var w = document.getElementById("indbakkenWrap"); tjek(/Besked fra Ida/.test((w && w.textContent) || ""), "»Besked fra Ida« står der ikke længere");
    tjek(tal() === 0, "efter klik tæller menuen stadig " + tal() + " (en læst besked skal ikke tælle)");
    if (f1) { var sl = f1.getAttribute("data-slet") || (f1.closest("[data-slet]") && f1.closest("[data-slet]").getAttribute("data-slet")); tjek(!!sl, "den læste besked kan ikke slettes"); if (sl) { try { new Function(sl)(); } catch (e) {} await V(900); tjek(!fl(), "Slet fjerner ikke den læste besked"); } }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBBESKEDLAEST FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBBESKEDLAEST FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBBESKEDLAEST OK " + innerWidth + ": " + n + " tjek (beskeden fra Ida bliver stående som læst og kan stadig slettes)");
}, 3000);
