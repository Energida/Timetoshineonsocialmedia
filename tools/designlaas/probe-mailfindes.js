/* MAILFINDESIKKE (Chef 1/1; Ny kunde målte ved 1200: nettet røg, da Ida åbnede en mail under »Sendte mails«, og appen skrev »Mailen findes ikke.« om en mail, der fandtes).
   Nettet er væk FØR og UNDER åbningen (basen svarer med fejl). Opdigtede data; intet sendes.
   1 · hentet, så fejler nettet: mailen står stadig, og listen er ikke tømt · 2 · aldrig hentet og nettet er væk: »Kunne ikke hentes. Prøv igen om lidt.«, aldrig »Mailen findes ikke.«
   3 · basen har svaret, og mailen er der ikke: »Mailen findes ikke.« · 4 · de afmeldte kan ikke hentes: ingen tælles som »får mailen«, Send er spærret; Prøv igen henter dem
   5 · nyhedsbrevet: kan de afmeldte ikke hentes, står de ikke på listen, og det hentede bliver stående */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, C: CUSTOMERS, D: MAILOUT_DATA, KLAR: MAILOUT_KLAR, N: typeof NYH_D !== "undefined" ? NYH_D : null };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    var net = true, afmNet = true;
    var M = [{ id: "m1", emne: "Nyhed til kunderne", tekst: "Hej", til: "udvalgte", sendt_at: "2026-12-30T07:03:00.000Z", antal: 1 }];
    var C = [{ id: "k1", kunde: "Blomsterbutikken", kontaktperson: "Anne Hansen", email: "anne@eksempel.dk", status: "Kunde" }, { id: "k2", kunde: "Skobutikken", kontaktperson: "Ole Pedersen", email: "ole@eksempel.dk", status: "Kunde" }];
    var tabel = function (t) {
      var k = { then: function (a, b) {
        var svar;
        if (t === "mail_afmeldt") svar = afmNet && net ? { data: [{ email: "ole@eksempel.dk" }], error: null } : { data: null, error: { message: "TypeError: Failed to fetch" } };
        else if (!net) svar = { data: null, error: { message: "TypeError: Failed to fetch" } };
        else if (t === "mail_outlook") svar = { data: JSON.parse(JSON.stringify(M)), error: null };
        else if (t === "mail_spor") svar = { data: [{ mail_id: "m1", kontakt_id: "k1", navn: "Anne Hansen", email: "anne@eksempel.dk", spores: true, sendt_at: "2026-12-30T07:03:00.000Z" }], error: null };
        else if (t === "contacts") svar = { data: JSON.parse(JSON.stringify(C)), error: null };
        else if (t === "nyhedsbrev_tilmelding") svar = { data: [{ email: "anne@eksempel.dk", navn: "Anne", bekraeftet: true }, { email: "ole@eksempel.dk", navn: "Ole", bekraeftet: true }], error: null };
        else svar = { data: [], error: null };
        return Promise.resolve(svar).then(a, b); } };
      ["select", "eq", "neq", "in", "gt", "gte", "lte", "order", "limit", "not", "is", "ilike", "like", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { return k; }; });
      return k; };
    sb = Object.assign({}, gl.sb || {}, { from: tabel, functions: { invoke: async function () { return { data: { ok: true, sendt: 1, sprunget: {} }, error: null }; } } });
    CUSTOMERS = C; MAILOUT_KLAR = true;
    var side = function () { return ren((document.getElementById("mailOutHost") || {}).textContent); };
    /* 1 · hentet, så fejler nettet */
    MAILOUT_DATA = null; try { window.__HENT && delete window.__HENT.mailout; } catch (e) {}
    await mailOutHent(); MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; mailsTegn(); await V(400);
    net = false; await mailOutHent(); mailOutAabn("m1"); await V(300);
    ok(!/Mailen findes ikke/.test(side()) && /Nyhed til kunderne|Hej/.test(side()), "1 · efter en fejlet hentning står »Mailen findes ikke.« om en mail, der blev hentet: " + side().slice(0, 120));
    ok(MAILOUT_DATA && MAILOUT_DATA.mails.length === 1 && MAILOUT_DATA.spor.length === 1, "1 · en fejlet hentning tømte det hentede: " + JSON.stringify(MAILOUT_DATA && [MAILOUT_DATA.mails.length, MAILOUT_DATA.spor.length]));
    MAILOUT_AABEN = ""; mailsTegn(); await V(400);
    ok(/Nyhed til kunderne/.test(side()), "1 · listen er tom efter en fejlet hentning");
    /* 2 · aldrig hentet, og nettet er væk før og under åbningen */
    MAILOUT_DATA = null; try { window.__HENT && delete window.__HENT.mailout; } catch (e) {}
    await mailOutHent(); mailOutAabn("m1"); await V(300);
    ok(!/Mailen findes ikke/.test(side()) && /Kunne ikke hentes\. Prøv igen om lidt\./.test(side()), "2 · uden net siger siden ikke »Kunne ikke hentes. Prøv igen om lidt.«: " + side().slice(0, 120));
    /* 3 · basen har svaret, og mailen findes ikke */
    net = true; M = []; await mailOutHent(); mailOutAabn("m1"); await V(300);
    ok(/Mailen findes ikke\./.test(side()), "3 · en mail, basen ikke har, står ikke som »Mailen findes ikke.«: " + side().slice(0, 120));
    MAILOUT_AABEN = ""; M = [{ id: "m1", emne: "Nyhed til kunderne", tekst: "Hej", til: "udvalgte", sendt_at: "2026-12-30T07:03:00.000Z", antal: 1 }];
    /* 4 · de afmeldte kan ikke hentes */
    if (typeof mailOutTilHtml === "function") {
      MAILOUT_CRMSEND = true; MAILOUT_TILFILTER = true; afmNet = false; MAILOUT_AFM = null;
      mailOutNyMed(["k1", "k2"], []); await V(1200);
      var hv = document.getElementById("mailoutHvem"), pl = document.querySelector("#arkSlor .mailout-ark .ark-send-pille");
      ok(hv && ren(hv.textContent) === "Kunne ikke hentes. Prøv igen om lidt.", "4 · uden de afmeldte står der stadig et tal: " + (hv ? ren(hv.textContent) : "ingen linje"));
      ok(pl && pl.disabled, "4 · Send kan trykkes, selv om de afmeldte ikke kunne hentes: " + (pl ? ren(pl.textContent) : "ingen knap"));
      afmNet = true; var pi = document.querySelector("#arkSlor .mailout-hentigen"); ok(!!pi, "4 · »Prøv igen« står ikke"); if (pi) pi.click(); await V(900);
      hv = document.getElementById("mailoutHvem");
      ok(hv && /^1 får mailen/.test(ren(hv.textContent)) && /1 får den ikke/.test(ren(hv.textContent)), "4 · efter Prøv igen er den afmeldte ikke »får den ikke«: " + (hv ? ren(hv.textContent) : "ingen"));
      try { arkLuk(true); } catch (e) {} MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false;
    } else ok(false, "4 · Til-feltet findes ikke i denne udgave");
    /* 5 · nyhedsbrevet */
    if (typeof nyhHent === "function") {
      NYH_D = { liste: [], mails: {}, hentet: false, fejl: false }; afmNet = true; await nyhHent();
      var n1 = (NYH_D.liste || []).length;
      afmNet = false; await nyhHent();
      ok(!NYH_D.liste.some(function (x) { return /ole@/.test(x.email); }), "5 · en afmeldt står på nyhedsbrevets liste, da de afmeldte ikke kunne hentes");
      ok(NYH_D.fejl === true && NYH_D.liste.length === n1 && n1 === 1, "5 · nyhedsbrevets liste blev tømt eller fejlen ikke sagt: " + JSON.stringify([n1, NYH_D.liste.length, NYH_D.fejl]));
    }
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { arkLuk(true); MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.C; MAILOUT_DATA = gl.D; MAILOUT_AABEN = ""; try { MAILOUT_KLAR = gl.KLAR; if (gl.N) NYH_D = gl.N; } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE MAILFINDES FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE MAILFINDES FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE MAILFINDES OK " + W + ": " + tjek + " tjek");
}, 2500);
