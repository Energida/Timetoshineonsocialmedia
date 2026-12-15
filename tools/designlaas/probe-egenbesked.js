/* KUNDENS EGEN BESKED ER IKKE »BESKED FRA IDA« (fejltråden 15/12 for Le Chef, fundet ved Heidis besked): kundens egen besked til Ida (fra: kunde) ligger på samme række som Idas beskeder,
   og Indbakken viste den under »Besked fra Ida« med »Fra {kundens navn}«, som om Ida havde skrevet den. Prøven lægger én besked fra Ida og én fra kunden i KUNDE_BESKEDER (intet skrives i basen),
   åbner Indbakken og tjekker: Idas besked står under »Besked fra Ida«; kundens egen står ingen steder i Indbakken; menuens tal tæller kun Idas besked. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — A måles i probe-ibk.js */
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk;
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    KUNDE_BESKEDER = [{ id: "bEgenIda1", t: "EGENPROEVE fra Ida", af: "Ida", dato: datoDK() }, { id: "kEgenKunde1", t: "EGENPROEVE fra kunden", af: "Hanne Prøve", fra: "kunde", dato: datoDK() }];
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    var ib = indbakkeRegn();
    var ida = (ib.orientering || []).filter(function (r) { return r.fraIda; }).map(function (r) { return String(r.t); });
    tjek(ida.some(function (t) { return /EGENPROEVE fra Ida/.test(t); }), "Idas besked står ikke under »Besked fra Ida«");
    tjek(!ida.some(function (t) { return /EGENPROEVE fra kunden/.test(t); }), "kundens egen besked står under »Besked fra Ida«");
    indbakkenAaben(); await V(900);
    var w = document.getElementById("indbakkenWrap"), tx = (w && w.textContent) || "";
    tjek(/EGENPROEVE fra Ida/.test(tx), "Idas besked ses ikke i Indbakken");
    tjek(!/EGENPROEVE fra kunden/.test(tx), "kundens egen besked ses i Indbakken (som om den var fra Ida)");
    tjek(!/Fra Hanne Prøve/.test(tx), "Indbakken skriver »Fra Hanne Prøve« under »Besked fra Ida«");
    var tal = (ib.orientering || []).filter(function (r) { return r.fraIda; }).length;
    tjek(tal === 1, "menuens tal tæller " + tal + " beskeder fra Ida (skal være 1)");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; } catch (e) {}
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE EGENBESKED FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE EGENBESKED FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE EGENBESKED OK " + innerWidth + ": " + n + " tjek (kun Idas beskeder står under »Besked fra Ida«)");
}, 3000);
