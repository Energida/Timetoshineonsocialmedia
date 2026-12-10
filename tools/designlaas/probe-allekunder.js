/* ALLE KUNDER FÅR KUNDEMAILS (Ida 10/12: »hvorfor bliver nye kunder ikke tilmeldt nyhedsbrev?«): en kunde, Ida selv har oprettet (kode + mail på kundekortet, ingen Stripe-kontakt),
   skal stå på »Alle kunder« i Mails. Kontakten oprettes som »Kunde med kode« med »Kode: X«, så CRM viser én række, og den tælles ikke som et køb.
   Backstage 1440: basen er stubbet (intet skrives), og samtykke-reglen tjekkes: kunden kommer IKKE på »Hvad skal jeg poste?«. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, skrevet = [];
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    var K = "PROEVEALLE1", mail = "proeve.alle@eksempel.dk";
    VIRKSOMHEDSKODER[K] = { virksomhed: "Prøvebutikken", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    var gl = sb;
    sb = Object.assign({}, sb || {}, { from: function (t) {
      var o = { _t: t, _ins: null };
      o.select = function () { return o; }; o.eq = function () { return o; }; o.in = function () { return o; }; o.order = function () { return o; }; o.limit = function () { return o; };
      o.insert = function (r) { o._ins = r; return o; };
      o.then = function (res, rej) {
        var data = [];
        if (t === "skema_svar") data = [{ kode: K, svar: { mail: mail, kontakt: "Prøve Person" } }];
        if (t === "contacts" && o._ins) { (Array.isArray(o._ins) ? o._ins : [o._ins]).forEach(function (r) { var x = Object.assign({ id: "00000000-0000-4000-8000-" + String(100000000000 + skrevet.length), created_at: new Date().toISOString() }, r); skrevet.push(x); }); data = skrevet.slice(-1); }
        if (t === "contacts" && !o._ins) data = (CUSTOMERS || []).concat(skrevet.filter(function (x) { return CUSTOMERS.indexOf(x) < 0; }));
        return Promise.resolve({ data: data, error: null }).then(res, rej);
      };
      return o;
    } });
    var glF = window.fetchCustomers; window.fetchCustomers = async function () { skrevet.forEach(function (x) { if (CUSTOMERS.indexOf(x) < 0) CUSTOMERS.push(x); }); return CUSTOMERS; };
    if (!Array.isArray(window.CUSTOMERS)) CUSTOMERS = [];
    var foer = mailsModtagerIds("alle").length;
    if (typeof kodeKontakterSikr === "function") await kodeKontakterSikr(); else if (typeof mailsUdsendKald === "function") { try { await mailsUdsendKald({ til: "alle", id: "x", emne: "", proev: true }, true); } catch (e) {} } await V(200);
    tjek(skrevet.length === 1, "kunden med kode fik " + skrevet.length + " kontakter (forventet 1)");
    var c = skrevet[0] || {};
    tjek(c.source === "Kunde med kode" && c.status === "Kunde" && /Kode: PROEVEALLE1/.test(c.kommentar || ""), "kontakten har ikke status Kunde, kilden »Kunde med kode« og »Kode: X«");
    var ids = mailsModtagerIds("alle");
    tjek(ids.indexOf(String(c.id)) > -1 && ids.length === foer + 1, "kunden står ikke på »Alle kunder« i Mails");
    tjek(mailsModtagerIds("nyhedsbrev").indexOf(String(c.id)) < 0, "kunden kom på nyhedsbrevet uden eget ja");
    tjek(!overblikKilde(c.source), "kontakten tælles som et køb i live-overblikket");
    if (typeof kodeKontakterSikrNu === "function") await kodeKontakterSikrNu(); tjek(skrevet.length === 1, "kunden fik en kontakt mere ved anden kørsel (dobbelt)");
    sb = gl; window.fetchCustomers = glF; CUSTOMERS = CUSTOMERS.filter(function (x) { return skrevet.indexOf(x) < 0; }); delete VIRKSOMHEDSKODER[K];
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE ALLEKUNDER FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE ALLEKUNDER FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE ALLEKUNDER OK " + innerWidth + ": kunder med kode står på »Alle kunder«, ikke på nyhedsbrevet, og tælles ikke som køb (" + n + " tjek)");
}, 3500);
