/* BYCHEFER (Idas valg 22/12 via Le Chef: »Det er Bychefer« · »Gør listen Bychefer valgbar i Mails via Outlook. Ændr ikke Må få mail på nogen kontakt.«).
   Prøven (opdigtede kontakter, intet sendes, intet skrives):
   1 · en ny mail i Mails via Outlook starter med »Hej {fornavn},«
   2 · under »Udvalgte« står »Bychefer« som chip; ét tryk vælger alle Bychefer med mail og ingen andre
   3 · Send kalder kun mail-outlook med Bychefernes id'er; »Må få mail« ændres ikke, og ingen kontakt opdateres
   4 · svarer mail-outlook »sendt 0« (alle sprunget over), siger arket det ærligt og ikke »Mailen er sendt.« */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var glSb = sb, glKunder = CUSTOMERS, glTags = (typeof CRM_TAGS !== "undefined") ? CRM_TAGS : null, kald = [], opd = [], svarNu = null;
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (typeof MAILS_OUTLOOK_TIL === "undefined") throw new Error("MAILOUTLOOK er ikke bygget");
    var GL = MAILS_OUTLOOK_TIL; MAILS_OUTLOOK_TIL = true;
    CUSTOMERS = [
      { id: "b1", kunde: "Prøveby Handel", kontaktperson: "Søren Prøve", email: "soeren@eksempel.dk", status: "Ikke kontaktet", source: "Bychefer", mail_ok: false },
      { id: "b2", kunde: "Prøvestad Erhverv", kontaktperson: "", email: "info@eksempel.dk", status: "Ikke kontaktet", source: "Bychefer", mail_ok: false },
      { id: "b3", kunde: "Prøvehavn By", kontaktperson: "Mette Prøve", email: "", status: "Ikke kontaktet", source: "Bychefer", mail_ok: false },
      { id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe" }];
    try { CRM_TAGS = []; } catch (e) {}
    window.__KODE_KONTAKT_SET = true;
    window.__MAILOUT_TEST = { mails: [], spor: [], sig: [] };
    var fra = function (t) { return { update: function (v) { opd.push({ t: t, v: v }); return { eq: function () { return { select: async function () { return { data: [], error: null }; } }; } }; },
      select: function () { var q = { order: function () { return q; }, limit: async function () { return { data: [], error: null }; }, in: async function () { return { data: [], error: null }; }, eq: function () { return q; }, then: function (r) { return Promise.resolve({ data: [], error: null }).then(r); } }; return q; } }; };
    sb = Object.assign({}, glSb || {}, { from: fra, functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return svarNu; } } });

    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    mailsSide("outlook"); await V(900);
    var b = document.querySelector("#bf3RumKnap button"); if (b) b.click(); await V(600);
    var tx = document.getElementById("arkTekst");
    ok(tx && tx.value === "Hej {fornavn},\n\n", "en ny mail starter ikke med »Hej {fornavn},« (" + (tx ? JSON.stringify(tx.value) : "intet felt") + ")");

    var udv = document.querySelector('#arkChips .ark-chip[data-k="udvalgte"]'); if (udv) udv.click(); await V(400);
    var grp = [].filter.call(document.querySelectorAll("#arkSlor .mailout-grp"), synlig).map(function (c) { return ren(c.textContent); });
    ok(grp.indexOf("Bychefer") >= 0, "»Bychefer« står ikke som chip under »Udvalgte« (" + grp.join(" | ") + ")");
    var bc = [].find.call(document.querySelectorAll("#arkSlor .mailout-grp"), function (c) { return ren(c.textContent) === "Bychefer"; }); if (bc) bc.click(); await V(300);
    var valgte = [].map.call(document.querySelectorAll("#mailoutValgt .mailout-valgt"), function (c) { return ren(c.textContent); });
    ok(valgte.length === 2 && valgte.join("|").indexOf("Anna") < 0, "ét tryk på »Bychefer« vælger ikke netop de to Bychefer med mail (" + valgte.join(" | ") + ")");

    document.getElementById("arkTitel").value = "Prøve til Bychefer";
    tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(300);
    svarNu = { data: { ok: true, sendt: 0, sprunget: { udenMail: 0, afmeldt: 0, ikkeJa: 2 }, fejl: 0 }, error: null };
    await arkSend(); await V(400);
    var kv = document.getElementById("arkKvit"), kvt = kv ? ren(kv.textContent) : "";
    var k0 = kald.filter(function (x) { return x.navn === "mail-outlook"; })[0];
    ok(k0 && k0.body && k0.body.til === "udvalgte" && JSON.stringify((k0.body.kontakter || []).slice().sort()) === '["b1","b2"]', "Send kaldte ikke mail-outlook med kun Bychefernes id'er (" + JSON.stringify(k0 && k0.body) + ")");
    ok(/Ingen fik mailen/.test(kvt) && /2 har ikke sagt ja/.test(kvt) && !/Mailen er sendt/.test(kvt), "når ingen fik mailen, siger arket det ikke ærligt (" + kvt + ")");
    ok(!opd.length && CUSTOMERS.every(function (c) { return c.source !== "Bychefer" || c.mail_ok === false; }), "»Må få mail« blev ændret på en kontakt (" + JSON.stringify(opd) + ")");

    svarNu = { data: { ok: true, sendt: 1, sprunget: { udenMail: 0, afmeldt: 0, ikkeJa: 1 }, fejl: 0 }, error: null };
    var vt = ""; try { vt = await ARK.gem("Hej {fornavn},\n\nVi ses.", "udvalgte"); } catch (e) { vt = "kast: " + e.message; }
    ok(vt === "Mailen er sendt.", "én sendt mail giver ikke »Mailen er sendt.« (" + vt + ")");
    var bred = [].filter.call(document.querySelectorAll("#arkSlor .ark *"), function (e) { var r = e.getBoundingClientRect(); return synlig(e) && r.width && (r.right > document.documentElement.clientWidth + 1 || r.left < -1); });
    ok(!bred.length, "noget i arket går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    MAILS_OUTLOOK_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = glSb; CUSTOMERS = glKunder; try { if (glTags) CRM_TAGS = glTags; } catch (e) {} window.__MAILOUT_TEST = null; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE BYCHEFER FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BYCHEFER FEJLET " + fejl.length + " " + W : "SELE BYCHEFER OK " + W + ": " + tjek + " tjek — Bychefer som chip, start »Hej {fornavn},«, kun Bychefernes id'er, »Må få mail« uændret, ærlig kvittering ved 0 sendt");
}, 4000);
