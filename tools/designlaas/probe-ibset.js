/* SET PÅ IDAS BESKED · KUNDEN (Ida 15/12: »jeg vil gerne have, at der står set, hvis de har set den, men bare ikke svarer«). YOU GOT THIS-prøvekunden (RINGKOBING2026); basen er en lille falsk række i hukommelsen.
   Tændt (IB2_OUTLOOK): når Indbakken med Idas besked er på skærmen, skrives set_af_kunde_at ÉN gang, kun på Idas besked og kun på kundens egen række; kundens egen besked får intet.
   Slukket: intet skrives. Ida, der kigger som kunden, skriver aldrig. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — A måles i probe-ibk.js */
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glSb = sb, glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk, glKig = window.somKundeKigger, skriv = [];
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    var RAEKKE = { kode: String(currentKode), navn: "config", skema: "beskeder", svar: { liste: [
      { id: "bSetIda1", t: "SETPROEVE fra Ida", af: "Ida", dato: datoDK() },
      { id: "kSetKunde1", t: "SETPROEVE fra kunden", af: "Heidi", fra: "kunde", dato: datoDK() } ] } };
    var falsk = function (t) { var q = { f: [], op: "select" }; var b = { select: function () { return b; }, eq: function (k, v) { q.f.push([k, v]); return b; }, maybeSingle: function () { q.en = 1; return b; }, single: function () { q.en = 1; return b; },
      update: function (p) { q.op = "update"; q.p = p; return b; }, insert: function (p) { q.op = "insert"; q.p = p; return b; }, order: function () { return b; }, limit: function () { return b; }, in: function () { return b; }, gte: function () { return b; }, like: function () { return b; },
      then: function (res) { var hit = (t === "skema_svar" && q.f.every(function (f) { return String(RAEKKE[f[0]]) === String(f[1]); })) ? [RAEKKE] : [];
        if (q.op === "update" && t === "skema_svar") { skriv.push({ f: q.f.slice(), p: JSON.parse(JSON.stringify(q.p)) }); if (hit.length) RAEKKE.svar = JSON.parse(JSON.stringify(q.p.svar)); }
        var d = JSON.parse(JSON.stringify(hit)); res({ data: q.en ? (d[0] || null) : d, error: null }); } }; return b; };
    sb = { from: falsk, auth: glSb.auth, storage: glSb.storage, functions: glSb.functions, channel: glSb.channel, rpc: glSb.rpc };
    KUNDE_BESKEDER = JSON.parse(JSON.stringify(RAEKKE.svar.liste));
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    tjek(typeof IB2_OUTLOOK !== "undefined" && typeof kundeBeskedSetGem === "function", "kontakten IB2_OUTLOOK eller kundeBeskedSetGem findes ikke");
    /* 1 · slukket */
    if (typeof IB2_OUTLOOK !== "undefined") IB2_OUTLOOK = false;
    indbakkenAaben(); await V(1500);
    tjek(skriv.length === 0, "slukket: der blev skrevet " + skriv.length + " gange");
    /* 2 · Ida kigger som kunden: intet skrives */
    if (typeof IB2_OUTLOOK !== "undefined") IB2_OUTLOOK = true;
    window.somKundeKigger = function () { return true; }; try { somKundeKigger = window.somKundeKigger; } catch (e) {}
    indbakkenAaben(); await V(1500);
    tjek(skriv.length === 0, "Ida som kunden: der blev skrevet set");
    window.somKundeKigger = glKig; try { somKundeKigger = glKig; } catch (e) {}
    /* 3 · tændt: én skrivning, kun Idas besked, kun egen række */
    indbakkenAaben(); await V(1500);
    tjek(skriv.length === 1, "tændt: set blev skrevet " + skriv.length + " gange (skal være 1)");
    var l = (skriv[0] && skriv[0].p.svar && skriv[0].p.svar.liste) || [];
    var ida = l.find(function (x) { return x.id === "bSetIda1"; }), kun = l.find(function (x) { return x.id === "kSetKunde1"; });
    tjek(ida && !isNaN(new Date(ida.set_af_kunde_at).getTime()), "tændt: Idas besked fik intet gyldigt set_af_kunde_at");
    tjek(kun && !("set_af_kunde_at" in kun), "tændt: kundens egen besked fik set_af_kunde_at");
    tjek(skriv[0] && skriv[0].f.some(function (f) { return f[0] === "kode" && String(f[1]) === String(currentKode); }), "tændt: skrivningen er ikke låst til kundens egen kode");
    tjek(ida && Object.keys(ida).sort().join() === "af,dato,id,set_af_kunde_at,t", "tændt: Idas besked blev ændret ud over set_af_kunde_at (" + JSON.stringify(ida) + ")");
    /* 4 · kun én gang */
    indbakkenAaben(); await V(1500);
    tjek(skriv.length === 1, "tændt: set blev skrevet igen (" + skriv.length + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { sb = glSb; window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; } catch (e) {}
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBSET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBSET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBSET OK " + innerWidth + ": " + n + " tjek (set skrives én gang, kun på Idas besked på kundens egen række)");
}, 3000);
