/* MAILSSLET (slukket, Le Chef 23/12 på Idas »hvorfor kan jeg ikke slette og arbejde ordentlig i mails?«). Opdigtede data i hukommelsen, intet gemmes, intet sendes.
   SLUKKET: alt som før (»Kan ikke sende endnu«, ingen Slet på automatiske mails, ingen Slettede).
   TÆNDT (sat i prøven): 1 · en automatisk mail har den grå Slet nederst på computeren og ingen på telefonen; login-mailen kan aldrig slettes
   2 · Slet → »Slet mailen?« → Slet: mailen er skjult OG slukket i mail_tekster og væk fra Automatiske mails; Mere viser »Slettede · 1 mail«
   3 · telefonen: rækken kan swipes (data-slet), uden skraldespand på flisen · 4 · Gendan: tilbage på listen, stadig slukket
   5 · statusord Kører · Slukket · Ikke bygget endnu, ingen grå hjælpelinje på mailens side eller i »Ret mailen« · 6 · etiketterne uden versaler og spatiering
   7 · forhåndsvisningen på hvid flade med skygge · intet over skærmkanten, ingen sidefejl. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, tlf = W < 900, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var LAGER = {}, glG = vaneGemRow, glR = vaneRow, glT = typeof MAILSSLET_TIL !== "undefined" ? MAILSSLET_TIL : undefined;
  vaneGemRow = async function (s, v) { LAGER[s] = JSON.parse(JSON.stringify(v)); return true; };
  vaneRow = async function (s) { return LAGER[s] ? JSON.parse(JSON.stringify(LAGER[s])) : null; };
  var glL = laesTilbageEns; laesTilbageEns = async function (t, n, f) { return t === "skema_svar" && JSON.stringify(LAGER[n.skema]) === JSON.stringify(f.svar); };   /* rækken læses tilbage fra lageret i hukommelsen */
  var lagerGem = vaneGemRow, glHK = window.husKvit, glHB = window.husBesked;
  var nul = function () { MAILS_GEMT = null; MAILS_HENTET = false; };
  var rk = function (navn) { return [].filter.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (x) { return ren((x.querySelector(".mailout-r-n") || {}).textContent) === navn; })[0]; };
  var sletKnap = function () { return [].filter.call(document.querySelectorAll("#mailsHost .mails-side button"), function (b) { return synlig(b) && ren(b.textContent) === "Slet"; })[0]; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (typeof MAILSSLET_TIL === "undefined") throw new Error("MAILSSLET er ikke bygget");
    ok(MAILSSLET_TIL === true, "MAILSSLET er ikke tændt i koden (Idas »Ja, læg det ud« 24/12)");
    MAILSSLET_TIL = false;   /* slukket-tilstanden måles stadig, så kontakten kan slukkes igen uden spor */
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    /* SLUKKET: som før */
    nul(); MAILS_SIDE = ""; await mailsTegn(); await V(500);
    ok(rk("Klar til post") && /Kan ikke sende endnu/.test(rk("Klar til post").textContent), "slukket: statusordet er ændret");
    nul(); await mailsAabn("klarpost"); await V(400); ok(!sletKnap(), "slukket: en automatisk mail har fået Slet");
    /* TÆNDT */
    MAILSSLET_TIL = true;
    nul(); MAILS_SIDE = ""; await mailsTegn(); await V(500);
    ok(rk("Klar til post") && /Ikke bygget endnu/.test(rk("Klar til post").textContent), "»Klar til post« står ikke som »Ikke bygget endnu« på listen");
    ok(rk("Nice- og need-to-know til dit forløb") && /Ikke bygget endnu/.test(rk("Nice- og need-to-know til dit forløb").textContent), "»Nice- og need-to-know« står ikke som »Ikke bygget endnu«");
    var r7 = rk("48 timer uden første lektion"); ok(r7 && /Slukket/.test(r7.textContent), "en slukket forløbsmail står ikke som »Slukket«");
    var rl = [].filter.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (x) { return /Kører/.test(x.textContent); })[0];
    ok(rl && !rl.hasAttribute("data-slet") && !(rl.parentNode && rl.parentNode.classList.contains("bs3-swipe") && /Login/i.test(rl.textContent)), "login-mailen kan swipes væk");
    if (tlf) {
      var r12 = rk("Klar til post"); ok(r12 && r12.hasAttribute("data-slet") && r12.parentNode.classList.contains("bs3-swipe"), "telefonen: »Klar til post« kan ikke swipes væk");
      ok(![].some.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r .mails-slet-knap"), synlig), "telefonen: der står en Slet på flisen");
      nul(); await mailsAabn("klarpost"); await V(400); ok(!sletKnap(), "telefonen: mailens side har en Slet (låsen 13/12: kun swipe)");
      nul(); MAILS_SIDE = ""; await mailsTegn(); await V(400); mailsAutoSlet("klarpost", true); await V(900);
    } else {
      nul(); await mailsAabn("klarpost"); await V(500);
      var sk = sletKnap(); ok(!!sk, "computeren: »Klar til post« har ingen Slet nederst");
      var kn = [].filter.call(document.querySelectorAll("#mailsHost .mails-fakta > button"), synlig); ok(kn.length && kn[kn.length - 1] === sk, "computeren: Slet står ikke nederst");
      if (sk) { sk.click(); await V(400); var ja = document.querySelector("#bsFlytMenu .ark-ja-slet"); ok(!!ja && /Slet mailen\?/.test(document.getElementById("bsFlytMenu").textContent), "Slet spørger ikke »Slet mailen?«"); if (ja) ja.click(); await V(1000); }
      nul(); await mailsAabn("login"); await V(400); ok(!sletKnap(), "login-mailen har fået Slet");
    }
    var g = (LAGER.mail_tekster || {}).klarpost || {};
    ok(g.skjult === true && g.aktiv === false, "mailen er ikke gemt som skjult og slukket (" + JSON.stringify(g) + ")");
    nul(); MAILS_SIDE = ""; await mailsTegn(); await V(500);
    ok(!rk("Klar til post"), "den slettede mail står stadig under Automatiske mails");
    var flL = [].filter.call(document.querySelectorAll("#mailsHost .mailout-r"), synlig).filter(function (e) { var c = getComputedStyle(e); return !(c.borderTopWidth === "1px" && c.borderTopColor === "rgb(222, 222, 222)"); });
    ok(!flL.length, "listen: flise uden grå ramme 1 px #DEDEDE (" + flL.length + ")");
    var mere = ren((document.querySelector("#mailsHost .mailsny-mere") || {}).textContent); ok(/Slettede\s*1 mail/.test(mere), "Mere viser ikke »Slettede · 1 mail« (" + mere + ")");
    /* Gendan */
    MAILS_SIDE = "slettede"; await mailsTegn(); await V(500);
    var gd = [].filter.call(document.querySelectorAll("#mailsHost .mails-gendan"), synlig); ok(gd.length === 1 && /Klar til post/.test(gd[0].closest(".mailout-r").textContent), "Slettede viser ikke »Klar til post« med Gendan");
    gd.forEach(function (k) { var rr = k.closest(".mailout-r"), tx = rr && rr.querySelector(".mailout-r-ind"), a = k.getBoundingClientRect(), t = tx && tx.getBoundingClientRect();
      ok(t && (a.top >= t.bottom - 1 || a.left >= t.right - 1), "Gendan ligger oven på mailens navn"); ok(t && t.width > 120, "mailens navn er klemt sammen ved Gendan (" + (t ? Math.round(t.width) : 0) + " px)"); });
    if (gd[0]) { gd[0].click(); await V(1000); }
    g = (LAGER.mail_tekster || {}).klarpost || {}; ok(g.skjult === false && g.aktiv === false, "Gendan: mailen er ikke tilbage og slukket (" + JSON.stringify(g) + ")");
    ok(!!rk("Klar til post"), "Gendan: mailen er ikke tilbage på listen");
    /* KVITBEVIS: »Slettet.« og »Gendannet.« kun, når rækken er læst tilbage; en base, der svarer ja uden at gemme, siger det og flytter intet */
    var bud = []; window.husKvit = function (t) { bud.push("kvit:" + t); }; window.husBesked = function (t) { bud.push("besked:" + t); };
    try {
      nul(); MAILS_SIDE = ""; await mailsTegn(); await V(300); mailsAutoSlet("klarpost", true); await V(900);
      ok(bud.indexOf("kvit:Slettet.") > -1, "base der gemmer: ingen »Slettet.« (" + JSON.stringify(bud) + ")");
      bud = []; nul(); await mailsGendan("klarpost"); await V(300);
      ok(bud.indexOf("kvit:Gendannet. Mailen er slukket.") > -1, "base der gemmer: ingen »Gendannet.« (" + JSON.stringify(bud) + ")");
      vaneGemRow = async function () { return true; };   /* svarer ja, men gemmer intet */
      bud = []; nul(); MAILS_SIDE = ""; await mailsTegn(); await V(300); mailsAutoSlet("klarpost", true); await V(900);
      ok(bud.indexOf("kvit:Slettet.") < 0 && bud.some(function (b) { return /^besked:Mailen kunne ikke slettes/.test(b); }), "base der ikke gemmer: Slet kvitterer uden bevis (" + JSON.stringify(bud) + ")");
      nul(); MAILS_SIDE = ""; await mailsTegn(); await V(300); ok(!!rk("Klar til post"), "base der ikke gemmer: mailen forsvandt fra listen");
      LAGER.mail_tekster.klarpost = Object.assign({}, LAGER.mail_tekster.klarpost, { skjult: true });
      bud = []; nul(); await mailsGendan("klarpost"); await V(300);
      ok(!bud.some(function (b) { return /^kvit:Gendannet/.test(b); }) && bud.some(function (b) { return /^besked:Mailen kunne ikke gendannes/.test(b); }), "base der ikke gemmer: Gendan kvitterer uden bevis (" + JSON.stringify(bud) + ")");
    } finally { vaneGemRow = lagerGem; window.husKvit = glHK; window.husBesked = glHB; }
    /* ingen hjælpelinjer · ingen versaler · hvid forhåndsvisning */
    LAGER.mail_tekster = { modul: { emne: "Nyt modul", aktiv: true, fliser: [{ et: "", tekst: "Hej {navn}" }] } };
    for (var id of ["klarpost", "modul", "velkomst"]) {
      nul(); await mailsAabn(id); await V(500);
      var t = document.querySelector("#mailsHost .mails-tid");
      ok(t && ![].some.call(t.querySelectorAll(".bs3-s"), synlig), id + ": grå hjælpelinje på mailens side (" + (t ? ren(t.textContent).slice(0, 80) : "") + ")");
      ok(t && /^(Kører|Slukket|Ikke bygget endnu)$/.test(ren((t.querySelector(".bs3-n") || {}).textContent)), id + ": statusordet er ikke Kører · Slukket · Ikke bygget endnu (" + (t ? ren((t.querySelector(".bs3-n") || {}).textContent) : "") + ")");
      var vs = [].filter.call(document.querySelectorAll("#mailsHost .mails-e"), function (e) { var c = getComputedStyle(e); return synlig(e) && (c.textTransform === "uppercase" || parseFloat(c.letterSpacing) > 0); });
      ok(!vs.length, id + ": etiketter med versaler eller spatiering (" + vs.map(function (e) { return ren(e.textContent); }).join(", ") + ")");
      var fl = [].filter.call(document.querySelectorAll("#mailsHost .bs3-fl, #mailsHost .mailout-r"), synlig).filter(function (e) { var c = getComputedStyle(e); return !(c.borderTopWidth === "1px" && c.borderTopColor === "rgb(222, 222, 222)" && c.boxShadow !== "none"); });
      ok(!fl.length, id + ": flise uden grå ramme 1 px #DEDEDE og skygge (" + fl.length + ")");
      var fh = document.querySelector("#mailsHost .mails-forh"); var fc = fh && getComputedStyle(fh);
      ok(fc && fc.backgroundColor === "rgb(255, 255, 255)" && fc.boxShadow !== "none", id + ": forhåndsvisningen står ikke på hvid flade med skygge");
    }
    ok(mailsFind("modul") && ren(document.querySelector("#mailsHost .mails-tid .bs3-n").textContent) !== "", "modulmailen mangler status");
    nul(); await mailsAabn("klarpost"); await V(300); mailsRetVis("klarpost"); await V(600);
    ok(![].some.call(document.querySelectorAll("#mailsHost .mrd-hj"), synlig), "»Ret mailen« har stadig den grå hjælpelinje");
    var vs2 = [].filter.call(document.querySelectorAll("#mailsHost .mails-e"), function (e) { var c = getComputedStyle(e); return synlig(e) && (c.textTransform === "uppercase" || parseFloat(c.letterSpacing) > 0); });
    ok(!vs2.length, "»Ret mailen«: etiketter med versaler (" + vs2.map(function (e) { return ren(e.textContent); }).join(", ") + ")");
    var dw = document.documentElement.clientWidth;
    var bred = [].filter.call(document.querySelectorAll("#mailsHost *"), function (e) { var b = e.getBoundingClientRect(); return synlig(e) && b.width && (b.right > dw + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { if (glT !== undefined) MAILSSLET_TIL = glT; vaneGemRow = glG; vaneRow = glR; laesTilbageEns = glL; window.husKvit = glHK; window.husBesked = glHB; MAILS_GEMT = null; MAILS_HENTET = false; try { bsFlytLuk(); } catch (e) {} removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSSLET FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSSLET FEJLET " + fejl.length + " " + W : "SELE MAILSSLET OK " + W + ": " + tjek + " tjek — automatiske mails kan slettes og gendannes (tændt 24/12; slukket måles også)");
}, 4000);
