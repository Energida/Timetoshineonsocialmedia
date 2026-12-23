/* MAILSIDESTATUS (REN FEJL 23/12, Idas »hvorfor kan jeg ikke … arbejde ordentlig i mails?« via Le Chef): mailens egen side viser samme status som listen under
   Automatiske mails. En mail uden afsender (»Klar til post«) står som »Kan ikke sende endnu« med en låst kontakt — også når emne og tekst er skrevet; en tændt mail
   med afsender (»Ugens modul er åbent«) siger, hvornår den sendes, og aldrig »Der sendes ikke noget til kunder endnu«. Opdigtede data i hukommelsen, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var LAGER = {}, glG = vaneGemRow, glR = vaneRow;
  vaneGemRow = async function (s, v) { LAGER[s] = JSON.parse(JSON.stringify(v)); return true; };
  vaneRow = async function (s) { return LAGER[s] ? JSON.parse(JSON.stringify(LAGER[s])) : null; };
  var side = async function (id) { MAILS_GEMT = null; MAILS_HENTET = false; await mailsAabn(id); await V(500); var s = document.querySelector("#mailsHost .mails-side .mails-tid"); return s; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    var t = await side("klarpost"); ok(!!t, "mailens side for »Klar til post« åbnede ikke");
    var k = t && t.querySelector(".mails-kontakt");
    ok(t && ren(t.querySelector(".bs3-n").textContent) === "Kan ikke sende endnu", "»Klar til post« siger ikke »Kan ikke sende endnu« på sin side (" + (t ? ren(t.querySelector(".bs3-n").textContent) : "") + ")");
    ok(k && k.disabled, "kontakten på »Klar til post« kan trykkes, selv om mailen ikke kan sendes");
    ok(t && !/kan ikke tændes, før/.test(t.textContent), "»Klar til post« lover stadig, at den kan tændes med emne og tekst");
    LAGER.mail_tekster = { klarpost: { emne: "Dit opslag er klar", fliser: [{ et: "", tekst: "Hej {navn}" }] } };
    t = await side("klarpost"); k = t && t.querySelector(".mails-kontakt");
    ok(t && ren(t.querySelector(".bs3-n").textContent) === "Kan ikke sende endnu" && k && k.disabled, "»Klar til post« med emne og tekst ser ud til at kunne tændes");
    MAILS_SIDE = ""; await mailsTegn(); await V(500);
    var r = [].filter.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (x) { return /Klar til post/.test(x.textContent); })[0];
    ok(r && /Kan ikke sende endnu/.test(r.textContent), "listen og mailens side siger ikke det samme om »Klar til post«");
    LAGER.mail_tekster = { modul: { emne: "Nyt modul", aktiv: true, fliser: [{ et: "", tekst: "Hej {navn}" }] } };
    t = await side("modul");
    ok(t && ren(t.querySelector(".bs3-n").textContent) === "Kører", "»Ugens modul er åbent« står ikke som Kører (samme ord som listen)");
    ok(t && ren(t.querySelector(".bs3-s").textContent) === MAILS_AFSENDER.modul.naar, "den tændte modulmail siger ikke, hvornår den sendes (" + (t ? ren(t.querySelector(".bs3-s").textContent) : "") + ")");
    ok(t && !/Der sendes ikke noget til kunder/.test(t.textContent), "den tændte modulmail siger stadig »Der sendes ikke noget til kunder endnu«");
    LAGER.mail_tekster = {};
    t = await side("modul"); k = t && t.querySelector(".mails-kontakt");
    ok(t && /kan ikke tændes, før den har et emne og en tekst/.test(t.textContent) && k && !k.disabled, "den tomme modulmail siger ikke længere, at den mangler emne og tekst");
    var dw = document.documentElement.clientWidth;
    var bred = [].filter.call(document.querySelectorAll("#mailsHost *"), function (e) { var b = e.getBoundingClientRect(); return e.getClientRects().length && b.width && (b.right > dw + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { vaneGemRow = glG; vaneRow = glR; MAILS_GEMT = null; MAILS_HENTET = false; removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSIDESTATUS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSIDESTATUS FEJLET " + fejl.length + " " + W : "SELE MAILSIDESTATUS OK " + W + ": " + tjek + " tjek — mailens side siger det samme som listen");
}, 4000);
