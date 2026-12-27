/* IBGODK · KUNDENS INDBAKKE UDEN »AFVENTER DIN GODKENDELSE« (Ida 21/12 via Le Chef, ordret: »kundernes indbakkedesign spiller heler ikke... alt det der med afventer godkendelse har vi aftalt skulle fjernes«).
   Aftalen: DESIGNLÅS 9/12 »GODKEND« SENDES IKKE TIL INDBAKKEN (»Rækker af slagsen »godkend« (status »Klar til godkendelse«) står ikke i Indbakken. Godkendelsen er fjernet (Idas »Ja, fjern det« 16/11)«).
   Prøven lægger tre opslag med status »Klar til godkendelse« og sendt til kunden i IDEER (kun i hukommelsen, intet skrives i basen) og måler på kundens side:
   Indbakken har hverken afsnittet »Afventer din godkendelse« eller rækker »… venter på din godkendelse« · indbakkeRegn giver ingen godkendelsesrækker (badgen, klokken og forsidens kort tæller dem ikke) ·
   »Til orientering« står der stadig · opslagene er urørte (status og godk-felt som før — kun visningen er væk). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glIdeer = IDEER, glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk;
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    KUNDE_BESKEDER = [];
    var mig = ""; try { mig = (typeof godkMig === "function") ? godkMig() : ""; } catch (e) {}
    var kode = (typeof currentKode !== "undefined" && currentKode) || "HINGES2026";
    var titler = ["IBGODK Tøj vs. Energi", "IBGODK Striktrøjer i virkeligheden", "IBGODK 3 generationer · Soft Rebels"];
    var proeve = titler.map(function (t, i) { return { id: "ibgodk" + i, kode: kode, titel: t, status: "Klar til godkendelse", dato: "", brief: { godk: { til: mig || "", fra: "Prøvemodtager", sendt: new Date().toISOString() } } }; });
    var foer = JSON.stringify(proeve);
    IDEER = (Array.isArray(glIdeer) ? glIdeer.slice() : []).concat(proeve);
    indbakkenAaben(); await V(700);
    var w = document.getElementById("indbakkenWrap"), tx = (w && w.textContent) || "";
    tjek(!!w && tx.length > 0, "Indbakken blev ikke tegnet");
    tjek(!/afventer din godkendelse/i.test(tx), "Indbakken viser stadig afsnittet »Afventer din godkendelse«");
    tjek(!/venter på din godkendelse/i.test(tx), "Indbakken viser stadig rækker »… venter på din godkendelse« (" + (tx.match(/IBGODK[^·]{0,30}/g) || []).length + " af prøvens opslag)");
    tjek(!/IBGODK/.test(tx), "prøvens opslag står i Indbakken");
    var ib = indbakkeRegn();
    tjek(!(ib.handling || []).length, "indbakkeRegn giver stadig " + (ib.handling || []).length + " godkendelsesrækker (tælles i badgen, klokken og forsidens kort)");
    tjek(/til orientering/i.test(tx), "»Til orientering« står ikke længere i Indbakken");
    tjek(JSON.stringify(proeve) === foer, "opslagene blev ændret — kun visningen må fjernes");
    tjek(document.documentElement.scrollWidth <= innerWidth, "vandret rul (" + document.documentElement.scrollWidth + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IDEER = glIdeer; window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; KUNDE_BESKEDER = null; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBGODK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBGODK FEJLET " + fejl.length + " " + innerWidth : "SELE IBGODK OK " + innerWidth + ": " + n + " tjek — kundens Indbakke uden »Afventer din godkendelse«, opslagene urørte");
}, 3000);
