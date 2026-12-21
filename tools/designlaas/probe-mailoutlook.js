/* MAILOUTLOOK — MAILS VIA OUTLOOK MED SPORING (Ida 19/12 via Le Chef, ordret: »den største drøm for mig er faktisk at mails bliver funktionelt for mig, så jeg kan sende en mail via mails i systemet og så tracke på dem! Men hvor kunden oplever at det er en almindelig outlook!!«).
   Backstage › Mails › »Mails via Outlook« (kun med MAILS_OUTLOOK_TIL): plusset skriver en mail (emne + tekst med mikrofon, modtagere fra CRM-grupperne), og arket siger, hvor mange af modtagerne der spores (»3 af 5 spores«).
   »Send« kalder KUN »mail-outlook« og sender kun kontakt-id'er, aldrig adresser, og aldrig gennem Brevo (mail-udsend). Pr. mail: Sendt · Svaret · Åbnet · Klikket hver i sin flise, »X af N spores« og hver modtager i sin flise.
   Idas svar 21/12 via Le Chef (»Klik hos alle kunder«, vælter den strenge læsning fra 19/12): klik vises hos alle; åbnet KUN for modtagere med spor_ok === true — for andre står »Åbninger spores ikke«, også hvis data skulle have et tidspunkt.
   Slukket: ingen flise og ingen side — Mails er som i dag. Intet skrives i basen, og intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var doere = function () { return [].filter.call(document.querySelectorAll("#mailsHost .bs3-doer"), synlig).map(function (e) { return ren(e.textContent); }); };
  var glSb = sb, glKunder = CUSTOMERS, kald = [];
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof MAILS_OUTLOOK_TIL !== "undefined", "MAILOUTLOOK er ikke bygget (MAILS_OUTLOOK_TIL findes ikke)");
    var GL = (typeof MAILS_OUTLOOK_TIL !== "undefined") ? MAILS_OUTLOOK_TIL : null;
    /* MAILSTAEND 21/12: det nye overblik (MAILS_NY_TIL) er tændt; denne prøve måler Outlook-siden selv, så overblikket slås fra imens og sættes tilbage bagefter (overblikket måles af MAILSNY og MAILSTAEND) */
    var GLNY = (typeof MAILS_NY_TIL !== "undefined") ? MAILS_NY_TIL : null; if (GLNY !== null) MAILS_NY_TIL = false;
    var d = "2026-12-19T09:12:00Z";
    CUSTOMERS = [
      { id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: true },
      { id: "k2", kunde: "Prøvecaféen", kontaktperson: "Bo Prøve", email: "bo@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: true },
      { id: "k3", kunde: "Prøvesalonen", kontaktperson: "Cille Prøve", email: "cille@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: true },
      { id: "k4", kunde: "Prøveklinikken", kontaktperson: "Dan Prøve", email: "dan@eksempel.dk", status: "Kunde", source: "Stripe" },
      { id: "k5", kunde: "Prøvebageren", kontaktperson: "Eva Prøve", email: "eva@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: false },
      { id: "k6", kunde: "Prøvelead", kontaktperson: "Finn Lead", email: "finn@eksempel.dk", status: "Lead", source: "Hjemmeside", spor_ok: true }];
    window.__KODE_KONTAKT_SET = true;
    window.__MAILOUT_TEST = { mails: [{ id: "mo1", emne: "Prøvemail · velkommen til december", tekst: "Hej\nDet her er en prøve.\nKh Ida", til: "alle", sendt_at: d, antal: 5 }],
      spor: [{ mail_id: "mo1", kontakt_id: "k1", navn: "Anna Prøve", email: "anna@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d, klikket_at: d, svaret_at: d },
        { mail_id: "mo1", kontakt_id: "k2", navn: "Bo Prøve", email: "bo@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d },
        { mail_id: "mo1", kontakt_id: "k3", navn: "Cille Prøve", email: "cille@eksempel.dk", spores: true, sendt_at: d },
        { mail_id: "mo1", kontakt_id: "k4", navn: "Dan Prøve", email: "dan@eksempel.dk", spores: false, sendt_at: d, aabnet_at: d, klikket_at: d },
        { mail_id: "mo1", kontakt_id: "k5", navn: "Eva Prøve", email: "eva@eksempel.dk", spores: false, sendt_at: d, svaret_at: d }] };
    var svarOk = true;
    sb = Object.assign({}, glSb || {}, { functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return svarOk ? { data: { ok: true }, error: null } : { data: null, error: { message: "nede" } }; } } });

    /* 1 · slukket: Mails som i dag */
    if (GL !== null) MAILS_OUTLOOK_TIL = false;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(700);
    ok(doere().indexOf("Mails via Outlook") < 0, "slukket: »Mails via Outlook« står på Mails");
    if (GL === null) throw new Error("ikke bygget");
    MAILS_OUTLOOK_TIL = true;

    /* 2 · tændt: flisen og listen */
    MAILS_SIDE = ""; await mailsTegn(); await V(700);
    ok(doere().indexOf("Mails via Outlook") >= 0, "tændt: »Mails via Outlook« står ikke på Mails (" + doere().join(" | ") + ")");
    mailsSide("outlook"); await V(900);
    var sAfd = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-afd"), synlig);
    ok(sAfd.length === 2 && ren(sAfd[0].querySelector(".mailout-afd-o").textContent) === "Sendte mails" && ren(sAfd[1].querySelector(".mailout-afd-o").textContent) === "Signatur" && /lør\.|man\.|tir\.|ons\.|tor\.|fre\.|søn\./.test(sAfd[0].querySelector(".mailout-r").textContent), "siden står ikke som én baggrundsflise »Sendte mails« med datoen i rækken");
    afdTjek("siden");
    ok([].every.call(document.querySelectorAll("#mailOutHost .mailout-r"), function (r) { var n = r.querySelector(".mailout-r-n"), u = r.querySelector(".mailout-r-s"); return n && u && u.getBoundingClientRect().top >= n.getBoundingClientRect().bottom - 1; }), "emne og dato står ikke under hinanden i rækken");
    var fl = [].filter.call(document.querySelectorAll("#mailOutHost .mails-fl"), synlig);
    ok(fl.length === 1 && /Prøvemail/.test(fl[0].textContent) && /5 modtagere/.test(fl[0].textContent), "listen viser ikke prøvemailen med 5 modtagere (" + fl.map(function (e) { return ren(e.textContent); }).join(" | ") + ")");

    /* 3 · én mail: tallene hver i sin flise, »3 af 5 spores«, hver modtager i sin flise, GDPR */
    mailOutAabn("mo1"); await V(600);
    var tal = {}; [].forEach.call(document.querySelectorAll("#mailOutHost .mailout-tal .mailout-talfl"), function (b) { tal[ren(b.querySelector(".mailout-tal-e").textContent)] = ren(b.querySelector(".mailout-tal-n").textContent); });
    ok(tal.Afsendt === "5" && tal.Svaret === "2" && tal["Åbnet"] === "2" && tal.Klikket === "2", "tallene er forkerte (åbnet kun hos sporede, klikket hos alle): " + JSON.stringify(tal));
    ok(document.querySelectorAll("#mailOutHost .mailout-tal .mailout-talfl").length === 4, "tallene står ikke hver i sin lille flise (Afsendt · Svaret · Åbnet · Klikket)");
    /* Le Chef 21/12: den grå hjælpelinje »Spores på åbninger og klik · åbninger er usikre« fjernes */
    var gik = document.querySelector("#mailOutHost .mailout-gik");
    ok(!document.querySelector("#mailOutHost .mailout-spor") && gik && !/usikre|spores på|af 5 spores/i.test(gik.textContent), "den grå hjælpelinje om sporing står stadig på mailen (" + (gik ? ren(gik.textContent) : "") + ")");
    /* AFDELINGERNE (låsen 5/12 + 11/12 · Ida 19/12: »hvor er bagrrundsflisen der binder det sammen? tjek det står i designlåsen for det misser hver gang!«):
       det, der hører sammen, står i ÉN hvid baggrundsflise med overskriften INDE i flisen; aldrig en løs etiket over en stak af enkeltfliser; ingen versaler */
    function afdTjek(hvor) {
      var afd = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-afd"), synlig);
      afd.forEach(function (a) { var cs = getComputedStyle(a), o = a.querySelector(":scope > .mailout-afd-o"), ar = a.getBoundingClientRect(), or = o ? o.getBoundingClientRect() : null, oc = o ? getComputedStyle(o) : null;
        ok(cs.backgroundColor === "rgb(255, 255, 255)" && cs.boxShadow !== "none" && /28px 56px/.test(cs.boxShadow) && parseFloat(cs.borderTopLeftRadius) >= 18, hvor + ": afdelingen »" + (o ? ren(o.textContent) : "?") + "« er ikke en hvid baggrundsflise med den dybe skygge");
        ok(or && or.top >= ar.top + 8 && or.left >= ar.left + 8, hvor + ": overskriften står ikke inde i baggrundsflisen");
        ok(oc && oc.textTransform !== "uppercase" && parseFloat(oc.letterSpacing || 0) <= 0.5 && parseFloat(oc.fontSize) >= 24, hvor + ": overskriften »" + (o ? ren(o.textContent) : "?") + "« er en versal-etiket eller under 24 px");
      });
      var loese = [].filter.call(document.querySelectorAll("#mailOutHost .bs3-ver, #mailOutHost .mails-e, #mailOutHost .bs3-et"), synlig);
      ok(!loese.length, hvor + ": der står en løs etiket over fliser (" + loese.map(function (e) { return ren(e.textContent); }).join(" | ") + ")");
      var stak = [].filter.call(document.querySelectorAll("#mailOutHost .bs3-fl, #mailOutHost .mails-blok"), synlig);
      ok(!stak.length, hvor + ": der står løse enkeltfliser uden baggrundsflise (" + stak.length + ")");
      var vers = [].filter.call(document.querySelectorAll("#mailOutHost *"), function (e) { return synlig(e) && e.childElementCount === 0 && ren(e.textContent) && getComputedStyle(e).textTransform === "uppercase"; });
      ok(!vers.length, hvor + ": versaler (" + vers.map(function (e) { return ren(e.textContent); }).slice(0, 3).join(" | ") + ")");
      return afd;
    };
    var afdM = afdTjek("mailen").map(function (a) { return ren(a.querySelector(".mailout-afd-o").textContent); });
    ok(afdM.join("|") === "Sådan gik det|Modtagere|Mailen", "mailen står ikke i de tre afdelinger Sådan gik det · Modtagere · Mailen (MAILOUT2 21/12: modtagerne før selve mailen) (" + afdM.join(" | ") + ")");
    var rk = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-rk .mailout-r"), synlig);
    ok(rk.length && rk.every(function (r) { var n = r.querySelector(".mailout-r-n"), u = r.querySelector(".mailout-r-s"); return n && u && u.getBoundingClientRect().top >= n.getBoundingClientRect().bottom - 1; }), "navn og status står ikke under hinanden i modtagerrækkerne");
    ok(rk.length === 5 && rk.slice(1).every(function (r) { return getComputedStyle(r).borderTopStyle === "solid"; }) && rk.every(function (r) { return getComputedStyle(r).boxShadow === "none"; }), "modtagerne står ikke som rækker med streg imellem i én flise (" + rk.length + ")");
    var dan = rk.find(function (r) { return /Dan Prøve/.test(r.textContent); }), eva = rk.find(function (r) { return /Eva Prøve/.test(r.textContent); }), anna = rk.find(function (r) { return /Anna Prøve/.test(r.textContent); });
    ok(dan && !/Åbnet/.test(dan.textContent) && /Klikket/.test(dan.textContent) && /Åbninger spores ikke/.test(dan.textContent), "Ida 21/12 »Klik hos alle kunder«: åbnet vises uden »Må spores«, eller klikket mangler (" + (dan ? ren(dan.textContent) : "?") + ")");
    ok(eva && /Svaret/.test(eva.textContent), "svaret vises ikke for en modtager uden sporing (svar må altid ses)");
    ok(anna && /Afsendt/.test(anna.textContent) && /Åbnet/.test(anna.textContent) && /Klikket/.test(anna.textContent) && /Svaret/.test(anna.textContent), "en sporet modtager viser ikke Afsendt · Åbnet · Klikket · Svaret");
    var bred = [].filter.call(document.querySelectorAll("#mailOutHost *"), function (e) { var b = e.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    /* AFMELD (Le Chef 19/12): grå knap kun på modtagere, der har svaret; sætter mail_ok=false og viser »Afmeldt« */
    var afmK = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-rk .mailout-r"), function (r) { return r.querySelector(".mailout-knap"); });
    ok(afmK.length === 2 && afmK.every(function (r) { return /Svaret/.test(r.textContent) && ren(r.querySelector(".mailout-knap").textContent) === "Afmeld"; }), "»Afmeld« står ikke (kun) på de to, der har svaret (" + afmK.length + ")");
    ok(afmK.every(function (r) { var k = r.querySelector(".mailout-knap"), cs = getComputedStyle(k); return k.classList.contains("hu-graa") && !/rgb\(2[0-9]{2}, [0-9]{1,2}, [0-9]{1,2}\)/.test(cs.backgroundColor.replace("rgb(255, 255, 255)", "")); }), "»Afmeld« er ikke husets grå knap");
    var glSkriv = window.skrivBevist, skrevet = []; window.skrivBevist = async function (t, n, f) { skrevet.push([t, n, f]); return true; };
    try { if (afmK[0]) afmK[0].querySelector(".mailout-knap").click(); await V(300); } finally { window.skrivBevist = glSkriv; }
    ok(skrevet.length === 1 && skrevet[0][0] === "contacts" && skrevet[0][2].mail_ok === false, "»Afmeld« sætter ikke contacts.mail_ok = false (" + JSON.stringify(skrevet) + ")");
    var anna2 = [].find.call(document.querySelectorAll("#mailOutHost .mailout-rk .mailout-r"), function (r) { return /Anna Prøve/.test(r.textContent); });
    ok(anna2 && /Afmeldt/.test(anna2.textContent) && !anna2.querySelector(".mailout-knap"), "efter »Afmeld« står der ikke »Afmeldt«, eller knappen står der stadig");
    mailOutLuk(); await V(500);
    /* SIGNATUREN (Ida 19/12: »signaturen skal være ens«): fem felter, ét pr. billede, med status */
    var sigR = [].map.call(document.querySelectorAll("#mailOutHost .mailout-sig .mailout-r"), function (r) { return ren(r.querySelector(".mailout-r-n").textContent) + ":" + ren(r.querySelector(".mailout-r-s").textContent); });
    ok(sigR.join("|") === "Foto:Mangler|Telefon-ikon:Mangler|Mail-ikon:Mangler|Web-ikon:Mangler|Logo:Mangler", "Signatur har ikke de fem billedfelter med status (" + sigR.join(" | ") + ")");
    ok(document.querySelectorAll('#mailOutHost .mailout-sig input[type="file"][accept="image/png,image/jpeg"]').length === 5, "Signatur har ikke ét billedvalg pr. billede");

    /* 4 · plusset skriver en mail */
    mailsSide("outlook"); await V(700);
    var b = document.querySelector("#bf3RumKnap button"); ok(!!b, "der er intet plus på »Mails via Outlook«");
    if (b) b.click(); await V(500);
    var at = document.querySelector("#arkSlor .ark-t");
    ok(at && ren(at.textContent) === "Ny mail" && document.getElementById("arkTitel") && document.getElementById("arkTekst"), "plusset åbner ikke arket »Ny mail« med emne og tekst");
    if (window.SpeechRecognition || window.webkitSpeechRecognition) ok(!!document.getElementById("taleKnap_arkTekst"), "mikrofonen mangler i mailens felt");
    var chips = [].map.call(document.querySelectorAll("#arkChips .ark-chip"), function (c) { return c.dataset.k; });
    ok(chips.indexOf("alle") >= 0 && chips.indexOf("leads") >= 0 && chips.indexOf("udvalgte") >= 0, "modtagerne er ikke CRM-grupperne med »Udvalgte« (" + chips.join(",") + ")");
    var alle = document.querySelector('#arkChips .ark-chip[data-k="alle"]'); if (alle) alle.click(); await V(300);
    var hvem = document.querySelector("#arkSlor .mailout-hvem");
    ok(hvem && /5 modtagere/.test(hvem.textContent) && !/spores/.test(hvem.textContent), "arket siger ikke »5 modtagere« uden sporingslinje for Alle kunder (" + (hvem ? ren(hvem.textContent) : "") + ")");
    /* »Udvalgte«: søg i CRM, vælg tre, chips med ×, linjen følger valget, og kun de valgte sendes */
    var udv = document.querySelector('#arkChips .ark-chip[data-k="udvalgte"]'); if (udv) udv.click(); await V(300);
    var soeg = document.getElementById("mailoutSoeg");
    ok(!!soeg, "»Udvalgte« giver intet søgefelt");
    if ((window.SpeechRecognition || window.webkitSpeechRecognition) && soeg) { await V(300); ok(!!document.getElementById("taleKnap_mailoutSoeg"), "mikrofonen mangler i søgefeltet"); }
    var vaelg = async function (q) { soeg.value = q; soeg.dispatchEvent(new Event("input", { bubbles: true })); await V(150); var f = document.querySelector("#mailoutFund .mailout-fund"); if (f) f.click(); await V(150); return !!f; };
    if (soeg) { ok(await vaelg("anna") && await vaelg("prøveklinik") && await vaelg("eva@"), "søgningen finder ikke personerne i CRM"); }
    var vc = [].slice.call(document.querySelectorAll("#mailoutValgt .mailout-valgt")), valgte = vc.map(function (c) { return ren(c.textContent); });
    ok(vc.length === 3 && vc.every(function (c) { var x = c.querySelector(".mailout-x"); return x && x.getBoundingClientRect().width > 0; }), "de valgte står ikke som tre chips med × (" + valgte.join(" | ") + ")");
    /* Le Chef 19/12: hvem → emne → tekst → linjen → Send; søgefeltet som »Emne«; de valgte hvide med mørk tekst (rød kun til gruppen og Send) */
    var R = function (e) { return e ? e.getBoundingClientRect() : { top: 0, bottom: 0, height: 0 }; }, ti = document.getElementById("arkTitel"), tf = (document.getElementById("arkTekst") || {}).closest ? document.getElementById("arkTekst").closest(".ark-felt") : null;
    ok(R(document.getElementById("arkChips")).bottom <= R(soeg).top && R(soeg).bottom <= R(document.querySelector("#arkSlor .mailout-hvem")).top && R(document.querySelector("#arkSlor .mailout-hvem")).bottom <= R(ti).top && R(tf).bottom <= R(document.querySelector("#arkSlor .ark-send-pille")).top, "rækkefølgen er ikke Til (hvem · linjen) → Mailen (emne · tekst) → linjen → Send");
    var vR = R(document.getElementById("mailoutValgt")), gr = R(document.getElementById("arkChips"));
    ok(R(soeg).top - vR.bottom >= 8 && vR.top - gr.bottom <= 24, "de valgte står klistret op ad søgefeltet eller langt fra gruppechipsene (" + Math.round(R(soeg).top - vR.bottom) + " / " + Math.round(vR.top - gr.bottom) + " px)");
    ok(soeg && soeg.tagName === "INPUT" && Math.abs(R(soeg).height - R(ti).height) <= 1 && getComputedStyle(soeg).borderRadius === getComputedStyle(ti).borderRadius, "søgefeltet har ikke samme højde og form som »Emne« (" + Math.round(R(soeg).height) + " mod " + Math.round(R(ti).height) + ")");
    var mk = document.getElementById("taleKnap_mailoutSoeg"); if (mk) { var mr = R(mk), sr = R(soeg); ok(Math.abs((mr.top + mr.bottom) / 2 - (sr.top + sr.bottom) / 2) <= 2 && mr.right <= sr.right && mr.left > sr.left + sr.width / 2, "mikrofonen står ikke midt i søgefeltet til højre"); }
    ok(vc.every(function (c) { var cs = getComputedStyle(c); return cs.backgroundColor === "rgb(255, 255, 255)" && cs.boxShadow !== "none" && !/rgb\(2[0-9]{2}, [0-9]{1,2}, /.test(cs.color); }), "de valgte er ikke hvide chips med skygge og mørk tekst");
    hvem = document.querySelector("#arkSlor .mailout-hvem");
    ok(hvem && /^3 modtagere$/.test(ren(hvem.textContent)), "linjen følger ikke valget (" + (hvem ? ren(hvem.textContent) : "") + ")");
    var x = document.querySelector("#mailoutValgt .mailout-valgt"); if (x) x.click(); await V(150);
    hvem = document.querySelector("#arkSlor .mailout-hvem");
    ok(document.querySelectorAll("#mailoutValgt .mailout-valgt").length === 2 && hvem && /^2 modtagere$/.test(ren(hvem.textContent)), "× fjerner ikke personen, eller linjen følger ikke med (" + (hvem ? ren(hvem.textContent) : "") + ")");
    document.getElementById("arkTitel").value = "Prøve"; document.getElementById("arkTekst").value = "Hej"; svarOk = true; kald = [];
    await arkSend(); await V(400);
    ok(kald.length === 1 && JSON.stringify(kald[0].body.kontakter) === JSON.stringify(["k4", "k5"]) && kald[0].body.til === "udvalgte", "»Udvalgte« sender ikke kun de valgte (" + JSON.stringify(kald[0] ? kald[0].body : null) + ")");
    try { arkLuk(true); } catch (e) {} await V(300);
    mailsSide("outlook"); await V(500); b = document.querySelector("#bf3RumKnap button"); if (b) b.click(); await V(500);
    ok(!document.getElementById("mailoutValgt") || !document.querySelectorAll("#mailoutValgt .mailout-valgt").length, "et nyt ark husker de valgte fra sidst");
    alle = document.querySelector('#arkChips .ark-chip[data-k="alle"]'); if (alle) alle.click(); await V(300);
    /* fejl ved afsendelse: intet »sendt« */
    document.getElementById("arkTitel").value = "Prøve"; document.getElementById("arkTekst").value = "Hej"; svarOk = false;
    await arkSend(); await V(400);
    ok(!/sendt/i.test(ren((document.getElementById("arkKvit") || {}).textContent)) && document.getElementById("arkSlor"), "en fejlet afsendelse sagde »sendt« eller lukkede arket");
    svarOk = true; kald = [];
    await arkSend(); await V(400);
    ok(kald.length === 1 && kald[0].navn === "mail-outlook", "»Send« kalder ikke kun mail-outlook (" + kald.map(function (k) { return k.navn; }).join(",") + ")");
    var body = kald[0] ? kald[0].body : {};
    ok(body && JSON.stringify(body.kontakter) === JSON.stringify(["k1", "k2", "k3", "k4", "k5"]) && body.emne === "Prøve" && body.tekst === "Hej", "»Send« sender ikke de rigtige kontakt-id'er, emne og tekst (" + JSON.stringify(body) + ")");
    ok(!/@/.test(JSON.stringify(body)), "»Send« sender e-mailadresser — kun kontakt-id'er må sendes");
    try { arkLuk(true); } catch (e) {}
    MAILS_OUTLOOK_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = glSb; CUSTOMERS = glKunder; window.__MAILOUT_TEST = null; try { if (GLNY !== null) MAILS_NY_TIL = GLNY; } catch (e) {} try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MAILOUTLOOK FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILOUTLOOK FEJLET " + fejl.length + " " + W : "SELE MAILOUTLOOK OK " + W + ": " + tjek + " tjek — Mails via Outlook: skriv, modtagere fra CRM, tal og modtagere hver i sin flise, klik hos alle, åbnet kun med »Må spores«; slukket som i dag");
}, 4000);
