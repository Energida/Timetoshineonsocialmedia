/* MAILSTAEND — DET NYE MAILS ER TÆNDT (Ida 21/12 via Le Chef: »Ja, læg det ud« på billedsiden 1797849632-8732: det nye overblik, Ny mail med fornavn og »Send en prøve til mig«,
   en sendt mail med åbnet, klik og svar). Kontakterne MAILS_NY_TIL og MAILS_OUTLOOK_TIL står TÆNDT i selve koden — prøven rører dem ikke.
   Le Chef 21/12: »Afsendelse via Outlook virker først, når serverdelen og Idas Entra er klar. Så længe det ikke er klar, skal skærmen sige det ærligt og ikke fejle.«
   Prøven (opdigtede data, intet sendes, intet skrives):
   1 · kontakterne er tændt; Backstage › Mails viser det nye overblik (Sendte mails · Automatiske mails · Mere), og plusset åbner »Ny mail«
   2 · serveren er ikke lagt op (tabellen mail_outlook findes ikke, mail-outlook svarer 404): Sendte mails siger ærligt, at afsendelsen ikke er klar; Send og
       »Send en prøve til mig« siger »Afsendelsen via Outlook er ikke klar endnu. Intet er sendt.« — aldrig »Prøv igen«, arket bliver stående, intet fejler
   3 · »Må spores« står kun på CRM-kortet, når kolonnen contacts.spor_ok findes (ellers ville et tryk fejle) */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var glSb = sb, glKunder = CUSTOMERS, kald = [];
  var IKKE = "Afsendelsen via Outlook er ikke klar endnu.";
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof MAILS_NY_TIL !== "undefined" && MAILS_NY_TIL === true, "det nye overblik er ikke tændt (MAILS_NY_TIL)");
    ok(typeof MAILS_OUTLOOK_TIL !== "undefined" && MAILS_OUTLOOK_TIL === true, "Ny mail via Outlook er ikke tændt (MAILS_OUTLOOK_TIL)");
    if (typeof MAILS_NY_TIL === "undefined" || typeof MAILS_OUTLOOK_TIL === "undefined") throw new Error("ikke bygget");
    CUSTOMERS = [
      { id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe" },
      { id: "k2", kunde: "Prøvecaféen", kontaktperson: "Bo Prøve", email: "bo@eksempel.dk", status: "Kunde", source: "Stripe" }];
    window.__KODE_KONTAKT_SET = true; window.__MAILOUT_TEST = null; MAILOUT_DATA = null;
    /* serveren er ikke lagt op: tabellerne findes ikke (PostgREST PGRST205), funktionen svarer 404 */
    var kaede = function () { var r = { data: null, error: { code: "PGRST205", message: "Could not find the table 'public.mail_outlook' in the schema cache" } };
      var c = { then: function (a, b) { return Promise.resolve(r).then(a, b); } }; ["select", "order", "limit", "in", "eq", "insert", "update", "delete", "single", "maybeSingle"].forEach(function (m) { c[m] = function () { return c; }; }); return c; };
    sb = Object.assign({}, glSb || {}, { from: function (t) { return /^mail_(outlook|spor|signatur)$/.test(t) ? kaede() : (glSb && glSb.from ? glSb.from(t) : kaede()); },
      functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return { data: null, error: { name: "FunctionsHttpError", message: "Edge Function returned a non-2xx status code", context: new Response("Not Found", { status: 404 }) } }; } } });

    /* 1 · overblikket og plusset */
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    MAILS_SIDE = ""; try { await mailsTegn(); } catch (e) {} await V(1200);
    var afd = [].filter.call(document.querySelectorAll("#mailsHost .mailsny .mailout-afd-o"), synlig).map(function (h) { return ren(h.textContent); });
    ok(afd.join("|") === "Sendte mails|Automatiske mails|Mere", "Backstage › Mails viser ikke det nye overblik (" + afd.join(" | ") + ")");

    /* 2 · ærligt, når serveren ikke er klar */
    var sendt = document.getElementById("mailsNySendt");
    ok(sendt && ren(sendt.textContent).indexOf(IKKE) >= 0 && !/Ingen mails endnu/.test(sendt.textContent), "Sendte mails siger ikke ærligt, at afsendelsen ikke er klar (" + (sendt ? ren(sendt.textContent) : "mangler") + ")");
    var b = document.querySelector("#bf3RumKnap button"); if (b) b.click(); await V(600);
    ok(!!document.querySelector("#arkSlor .ark.mailout-ark"), "plusset åbner ikke »Ny mail«");
    var udv = document.querySelector('#arkChips .ark-chip[data-k="udvalgte"]'); if (udv) udv.click(); await V(300);
    var soeg = document.getElementById("mailoutSoeg"); if (soeg) { soeg.value = "anna"; soeg.dispatchEvent(new Event("input", { bubbles: true })); await V(200); var f = document.querySelector("#mailoutFund .mailout-fund"); if (f) f.click(); await V(200); }
    document.getElementById("arkTitel").value = "Prøve"; var tx = document.getElementById("arkTekst"); tx.value = "Hej {fornavn}"; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(300);
    kald = []; var pr = document.querySelector("#arkSlor .mailout-proeve"); if (pr) pr.click(); await V(700);
    var kv = ren((document.getElementById("arkKvit") || {}).textContent);
    ok(kv.indexOf(IKKE) >= 0 && /Intet er sendt/.test(kv) && !/Prøv igen/.test(kv), "»Send en prøve til mig« siger ikke ærligt, at afsendelsen ikke er klar (" + kv + ")");
    var pil = document.querySelector("#arkSlor .ark-send-pille"); if (pil) pil.click(); await V(900);
    kv = ren((document.getElementById("arkKvit") || {}).textContent);
    ok(kv.indexOf(IKKE) >= 0 && /Intet er sendt/.test(kv) && !/Prøv igen/.test(kv), "Send siger ikke ærligt, at afsendelsen ikke er klar (" + kv + ")");
    ok(!!document.querySelector("#arkSlor .ark.mailout-ark") && document.getElementById("arkTekst") && document.getElementById("arkTekst").value === "Hej {fornavn}", "arket lukkede, eller teksten gik tabt, da afsendelsen ikke var klar");
    ok(!kald.some(function (k) { return k.navn !== "mail-outlook"; }), "der blev kaldt noget andet end mail-outlook (" + JSON.stringify(kald) + ")");
    try { arkLuk(true); } catch (e) {} await V(300);

    /* 3 · »Må spores« kun, når kolonnen findes */
    try { openModal("k1"); } catch (e) { fejl.push("kortet åbnede ikke: " + e.message); } await V(500);
    ok(!document.getElementById("kkSporOk"), "»Må spores« står på kortet, selv om kolonnen spor_ok ikke findes endnu");
    try { closeModal(); } catch (e) {} try { kontaktGem(); } catch (e) {} await V(200);
    CUSTOMERS[0].spor_ok = false; CUSTOMERS[1].spor_ok = false;
    try { openModal("k1"); } catch (e) {} await V(500);
    ok(!!document.getElementById("kkSporOk"), "»Må spores« mangler på kortet, når kolonnen findes");
    try { closeModal(); } catch (e) {} try { kontaktGem(); } catch (e) {}

    var bred = [].filter.call(document.querySelectorAll("#mailsHost *"), function (e) { var r = e.getBoundingClientRect(); return synlig(e) && r.width && (r.right > document.documentElement.clientWidth + 1 || r.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = glSb; CUSTOMERS = glKunder; MAILOUT_DATA = null; try { arkLuk(true); } catch (e) {} removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSTAEND FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSTAEND FEJLET " + fejl.length + " " + W : "SELE MAILSTAEND OK " + W + ": " + tjek + " tjek — det nye Mails er tændt og siger ærligt, når afsendelsen ikke er klar");
}, 4000);
