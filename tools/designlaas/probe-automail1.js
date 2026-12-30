/* AUTOMAIL1 — DE AUTOMATISKE FORLØBSMAILS KAN TÆNDES (Idas »Ja, læg dem op slukket« 21/12 via Le Chef).
   forloeb-mail + uret er lagt op slukket på serveren. Appen skal vide det, ellers står »7 dage uden første lektion« som »Kan ikke sende endnu«,
   og en tænding uden tidspunkt (mail_tekster.<id>.taendt) får aldrig forloeb-mail til at sende.
   1 · »7 dage uden første lektion« uden tekst: »Slukket«, kontakten kan bruges · med tekst og tændt: »Kører«
   2 · »24 timer uden adgangskode« kan stadig ikke tændes (profil-mail kræver den nye login-indgang)
   3 · tænd gemmer aktiv + tidspunktet; sluk gemmer aktiv false · kvitteringen lover ikke, at der ikke sendes
   4 · Automatiske mails (dashboardet) tæller en tændt forløbsmail som kørende med samme regel. Prøvedata, intet sendes, intet skrives. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var glGemt = MAILS_GEMT, glHentet = MAILS_HENTET, glNy = MAILS_NY_TIL, glO = MAILS_OUTLOOK_TIL, glVG = window.vaneGemRow, glVR = window.vaneRow, glK = window.husKvit;
  var raekke = function (navn) { var r = [].find.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (x) { return synlig(x) && ren((x.querySelector(".mailout-r-n") || {}).textContent) === navn; });
    return r ? { s: ren((r.querySelector(".mailsny-st") || {}).textContent), k: r.querySelector(".mails-kontakt") } : null; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof mailsSenderNu === "function" && MAILS_AFSENDER["7d"] && MAILS_AFSENDER["7d"].forloeb, "AUTOMAIL1 er ikke bygget (forloeb-mail står ikke som afsender)");
    var n7 = (MAILS_STD.find(function (m) { return m.id === "7d"; }) || {}).navn, n48 = (MAILS_STD.find(function (m) { return m.id === "48t"; }) || {}).navn;
    MAILS_OUTLOOK_TIL = false; MAILS_NY_TIL = true; window.__MAILOUT_TEST = { mails: [], spor: [] };
    MAILS_GEMT = { velkomst: { aktiv: true }, "7d": { aktiv: false } }; MAILS_HENTET = true;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(700);
    var r7 = raekke(n7), r48 = raekke(n48);
    ok(r7 && r7.s === "Slukket" && r7.k && !r7.k.disabled, "1 · »" + n7 + "« står ikke som Slukket med en kontakt, der kan bruges (" + (r7 ? r7.s : "ingen række") + ")");
    ok(r48 && r48.s === (typeof MAILSSLET_TIL !== "undefined" && MAILSSLET_TIL ? "Ikke bygget endnu" : "Kan ikke sende endnu") && r48.k && r48.k.disabled, "2 · »" + n48 + "« kan tændes, selv om profil-mail kræver den nye login-indgang (" + (r48 ? r48.s : "ingen række") + ")");
    MAILS_GEMT["7d"] = { aktiv: true, taendt: "2026-12-21T20:00:00Z", emne: "Her starter du", fliser: [{ et: "", tekst: "Hej {navn}" }] };
    await mailsTegn(); await V(600); r7 = raekke(n7);
    ok(r7 && r7.s === "Kører" && r7.k.getAttribute("aria-checked") === "true", "1 · en tændt »" + n7 + "« står ikke som Kører (" + (r7 ? r7.s : "") + ")");
    ok(/næste hele time/.test(mailsStatus(mailsFind("7d")).s), "1 · status for den tændte forløbsmail siger ikke, hvornår den sendes");
    /* 3 · tænd og sluk */
    var gemt = []; window.vaneGemRow = async function (k, v) { gemt.push(JSON.parse(JSON.stringify(v))); return true; };
    /* MAILVAERN: appen læser rækken frisk fra basen lige før hvert gem — basen er her prøvens MAILS_GEMT */
    window.vaneRow = async function (k) { return k === "mail_tekster" ? JSON.parse(JSON.stringify(MAILS_GEMT || {})) : glVR.apply(this, arguments); };
    var t0 = Date.now(); await mailsAktivGem("7d", true);
    var g1 = gemt[0] && gemt[0]["7d"];
    ok(g1 && g1.aktiv === true && Date.parse(g1.taendt) >= t0 - 1000 && Date.parse(g1.taendt) <= Date.now() + 1000, "3 · tænd gemmer ikke tidspunktet (" + JSON.stringify(g1) + ")");
    ok(g1 && g1.emne === "Her starter du" && Array.isArray(g1.fliser), "3 · tænd sletter mailens tekst");
    await mailsAktivGem("7d", false); var g2 = gemt[1] && gemt[1]["7d"];
    ok(g2 && g2.aktiv === false, "3 · sluk gemmer ikke aktiv = false");
    var kv = ""; window.husKvit = function (t) { kv = t; }; MAILS_GEMT["7d"].aktiv = false;
    await mailsAktivSkift("7d"); await V(300);
    ok(/næste hele time/.test(kv) && !/sendes ikke/.test(kv), "3 · kvitteringen ved tænd siger ikke, hvornår den sendes (" + kv + ")");
    window.husKvit = glK;
    /* 4 · dashboardet: samme regel */
    MAILS_GEMT["7d"] = { aktiv: true, taendt: "2026-12-21T20:00:00Z", emne: "Her starter du", fliser: [{ et: "", tekst: "Hej {navn}" }] };
    MAILS_NY_TIL = false; mailsSide("auto"); await V(800);
    var tr = [].find.call(document.querySelectorAll("#mailsDash .md-tr"), function (r) { return r.textContent.indexOf(n7) >= 0; });
    ok(tr && !/mangler/i.test(tr.textContent) && tr.querySelector('.mails-kontakt[aria-checked="true"]'), "4 · Automatiske mails viser ikke den tændte forløbsmail som kørende (" + (tr ? ren(tr.textContent) : "ingen række") + ")");
    var liste = mailsListe(), forv = liste.filter(function (m) { return m.kilde === "supabase" || (MAILS_AFSENDER[m.id] && !MAILS_AFSENDER[m.id].laast && mailsErTaendt(m)); }).length;
    ok(liste.filter(mailsSenderNu).length === forv && forv >= 2, "4 · tallet for mails, der kører, følger ikke afsenderne");
    MAILS_SIDE = "";
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { MAILS_GEMT = glGemt; MAILS_HENTET = glHentet; MAILS_NY_TIL = glNy; MAILS_OUTLOOK_TIL = glO; window.vaneGemRow = glVG; window.vaneRow = glVR; window.husKvit = glK; window.__MAILOUT_TEST = null; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE AUTOMAIL1 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE AUTOMAIL1 FEJLET " + fejl.length + " " + W : "SELE AUTOMAIL1 OK " + W + ": " + tjek + " tjek — forløbsmailene kan tændes, tidspunktet gemmes, 48 timer er låst, samme regel på begge sider");
}, 4000);
