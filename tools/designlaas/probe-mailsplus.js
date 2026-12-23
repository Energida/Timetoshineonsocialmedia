/* MAILSPLUS (REN FEJL 23/12, kontrollen af 3970): på telefonen skriver bundmenuens røde plus en Outlook-mail på Mails (»Ny mail«), som computerens plus gør —
   før åbnede det Tøm hovedet, fordi »Ny mail« ikke stod i listen over sidens plusser. Velkomstmailens side siger aldrig »Tændt« (statusordet er Kører · Slukket, MAILSORD).
   Intet gemmes, intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var LAGER = { mail_tekster: { velkomst: { emne: "Velkommen", aktiv: false, fliser: [{ et: "", tekst: "Hej {navn}" }] } } }, glG = vaneGemRow, glR = vaneRow;
  vaneGemRow = async function (s, v) { LAGER[s] = JSON.parse(JSON.stringify(v)); return true; };
  vaneRow = async function (s) { return LAGER[s] ? JSON.parse(JSON.stringify(LAGER[s])) : null; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    MAILS_SIDE = ""; MAILS_GEMT = null; MAILS_HENTET = false; await mailsTegn(); await V(1200);
    if (W < 900) {
      var b = document.querySelector("#dashBundnav .bn-plus"); ok(b && b.getClientRects().length, "bundmenuens plus ses ikke på Mails");
      if (b) { b.click(); await V(900); var ark = document.querySelector("#arkSlor .ark");
        ok(ark && /Ny mail/.test(ark.textContent) && !!document.querySelector("#arkSlor .mailout-ark, #arkSlor.mailout-ark, .ark.mailout-ark"), "bundmenuens plus åbner ikke »Ny mail« på Mails (" + (ark ? ren(ark.textContent).slice(0, 40) : ren((document.querySelector("#dashBundnav") || {}).textContent).slice(0, 0) + "intet ark") + ")");
        try { arkLuk(true); } catch (e) {} try { bf3ToemLuk && bf3ToemLuk(); } catch (e) {} await V(400); }
    }
    MAILS_GEMT = null; MAILS_HENTET = false; await mailsAabn("velkomst"); await V(600);
    var t = document.querySelector("#mailsHost .mails-side .mails-tid");
    ok(t && !/Tændt/.test(t.textContent), "velkomstmailens side siger stadig »Tændt« (" + (t ? ren(t.textContent).slice(0, 120) : "ingen side") + ")");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { vaneGemRow = glG; vaneRow = glR; MAILS_GEMT = null; MAILS_HENTET = false; try { arkLuk(true); } catch (e) {} removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSPLUS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSPLUS FEJLET " + fejl.length + " " + W : "SELE MAILSPLUS OK " + W + ": " + tjek + " tjek — bundmenuens plus skriver »Ny mail« på Mails, velkomsten siger aldrig »Tændt«");
}, 4000);
