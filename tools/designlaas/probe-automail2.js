/* AUTOMAIL2 — EMAILFLOWETS KLADDER I MAILS (Idas tekster godkendt 8/12 »Ja, godkendt«; forloeb-mail lagt op slukket 21/12, AUTOMAIL1).
   1 · de seks forløbsmails står i Automatiske mails med Idas emne og tekst, slukket, og kan tændes (afsenderen findes)
   2 · »24 timer uden adgangskode« er uændret og låst (ejes af profil-mail) · der er INGEN ny velkomst (den venter på mail-send; ellers to velkomster)
   3 · forhåndsvisningen erstatter {lektion} og viser »Tekst under knappen« i samme flise som knappen. Prøvedata, intet sendes, intet skrives. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var glGemt = MAILS_GEMT, glHentet = MAILS_HENTET, glNy = MAILS_NY_TIL, glO = MAILS_OUTLOOK_TIL;
  var FL = ["7d", "modul0", "til11", "fortsaet"];   /* FAERDIGUD 26/12: »Hvad tager du med dig?« er fjernet (Ida: »slet mail 5 af 5«) */
  try {
    try { dagensKortLuk(); } catch (e) {}
    MAILS_OUTLOOK_TIL = false; MAILS_NY_TIL = true; window.__MAILOUT_TEST = { mails: [], spor: [] };
    MAILS_GEMT = { velkomst: { aktiv: true } }; MAILS_HENTET = true;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(700);
    var rk = {}; [].forEach.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (r) { if (synlig(r)) rk[ren((r.querySelector(".mailout-r-n") || {}).textContent)] = { s: ren((r.querySelector(".mailsny-st") || {}).textContent), k: r.querySelector(".mails-kontakt") }; });
    FL.forEach(function (id) { var m = mailsFind(id);
      ok(m && String(m.emne || "").trim() && mailsHarTekst(m), "1 · " + id + " har ikke Idas emne og tekst");
      var r = m && rk[m.navn]; ok(r && r.s === "Slukket" && r.k && !r.k.disabled, "1 · »" + (m ? m.navn : id) + "« står ikke som Slukket med en kontakt, der kan bruges (" + (r ? r.s : "ingen række") + ")"); });
    var m48 = mailsFind("48t"), r48 = m48 && rk[m48.navn];
    ok(m48 && m48.navn === "24 timer uden adgangskode" && r48 && r48.s === (typeof MAILSSLET_TIL !== "undefined" && MAILSSLET_TIL ? "Ikke bygget endnu" : "Kan ikke sende endnu") && r48.k.disabled, "2 · »24 timer uden adgangskode« er ændret eller kan tændes (" + (r48 ? r48.s : "") + ")");
    ok(!mailsFind("velkomst_ny") && MAILS_STD.filter(function (m) { return /velkomst/i.test(m.id); }).length === 1, "2 · der er kommet en ny velkomst — kunden ville få to");
    /* 3 · forhåndsvisningen */
    var h = mailsHtml(mailsFind("fortsaet"), { marker: false, navn: "Mette", kollegakode: "YGT-EKSEMPEL", lektion: "Hvem er du?" });
    ok(h.indexOf("{lektion}") < 0 && h.indexOf("Hvem er du?") >= 0, "3 · {lektion} erstattes ikke i mailen");
    var u = mailsHtml({ fliser: [{ et: "", tekst: "Hej", knap: "Gå videre", under: "Kærlig hilsen Ida" }] }, { marker: false, navn: "Mette" });
    ok(u.indexOf("Kærlig hilsen Ida") > u.indexOf("Gå videre") && u.indexOf("Gå videre") > 0, "3 · teksten under knappen står ikke under knappen");
    MAILS_SIDE = "";
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { MAILS_GEMT = glGemt; MAILS_HENTET = glHentet; MAILS_NY_TIL = glNy; MAILS_OUTLOOK_TIL = glO; window.__MAILOUT_TEST = null; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE AUTOMAIL2 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE AUTOMAIL2 FEJLET " + fejl.length + " " + W : "SELE AUTOMAIL2 OK " + W + ": " + tjek + " tjek — flowets fire kladder slukket og klar, 48 timer låst, ingen dobbelt velkomst, {lektion} og tekst under knappen");
}, 4000);
