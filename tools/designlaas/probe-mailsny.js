/* MAILSNY — ÉT OVERBLIK PÅ MAILS (Ida 21/12: »Jeg har brug for et fuldstændig nyt design på mails … moderne, helt enkelt, overskueligt i hierarki … jeg kan stole på det« ·
   »når jeg klikker på automatiske mails, så er der nogen, hvor der står aktiveret, og så er der nogen, hvor jeg skal lave sådan skyder. Alt er forskelligt«).
   Kun med MAILS_NY_TIL. Prøvedata, intet sendes, intet skrives.
   1 · slukket: Mails er som i dag (dørene).
   2 · tændt: én side med Sendte mails · Automatiske mails · Mere; overskriften står uden for fliserne, og hver række er sin egen hvide flise (MAILSLISTE 23/12, LÅST 22/12 23.10 + 13/12).
   3 · Automatiske mails: hver række har samme form — navn, hvornår, ét statusord (Kører · Slukket · Kan ikke sende endnu) og den samme kontakt.
       Statusordet følger serveren: login og velkomst kører; »Ugens modul er åbent« kører, når den er tændt (modul-mail findes); mails uden afsender kan ikke tændes.
   4 · Sendte mails viser åbnet/klikket/svaret pr. mail og åbner mailen; plusset skriver en Outlook-mail. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var glSb = sb, glKunder = CUSTOMERS, glGemt = MAILS_GEMT, glHentet = MAILS_HENTET;
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(typeof MAILS_NY_TIL !== "undefined", "MAILSNY er ikke bygget (MAILS_NY_TIL findes ikke)");
    if (typeof MAILS_NY_TIL === "undefined") throw new Error("ikke bygget");
    var GL = MAILS_NY_TIL, GLO = MAILS_OUTLOOK_TIL; MAILS_OUTLOOK_TIL = false;
    var d = "2026-12-21T09:12:00Z";
    CUSTOMERS = [{ id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: true }];
    window.__KODE_KONTAKT_SET = true;
    window.__MAILOUT_TEST = { mails: [{ id: "mo1", emne: "Prøvemail · december", tekst: "Hej {fornavn}", til: "udvalgte", sendt_at: d, antal: 1 }],
      spor: [{ mail_id: "mo1", kontakt_id: "k1", navn: "Anna", email: "anna@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d, klikket_at: d, links: ["https://energida.dk"], klik: [{ i: 0, at: d }] }] };
    MAILS_GEMT = { modul: { aktiv: true, emne: "Nyt modul", fliser: [{ et: "", tekst: "Hej {navn}" }] }, velkomst: { aktiv: true } }; MAILS_HENTET = true;
    sb = Object.assign({}, glSb || {}, { functions: { invoke: async function () { return { data: { ok: true }, error: null }; } } });

    /* 1 · slukket */
    MAILS_NY_TIL = false;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(600);
    ok(!document.querySelector("#mailsHost .mailsny") && [].some.call(document.querySelectorAll("#mailsHost .bs3-doer"), synlig), "slukket: Mails er ikke som i dag");
    /* FEJLEN PÅ LIVE (også slukket): en tændt modulmail sender fra næste hele time (modul-mail + uret), men siden sagde »afsendelsen mangler«, og kvitteringen »Der sendes ikke noget til kunder nu« */
    mailsSide("auto"); await V(700);
    var mrk = [].find.call(document.querySelectorAll("#mailsDash .md-tr"), function (r) { return /Ugens modul er åbent/.test(r.textContent); });
    ok(mrk && !/mangler/i.test(mrk.textContent) && mrk.querySelector('.mails-kontakt[aria-checked="true"]'), "slukket: en tændt modulmail står ikke som tændt uden »Afsendelsen mangler« på Automatiske mails (" + (mrk ? ren(mrk.textContent) : "?") + ")");
    ok(/sendes fra næste hele time/.test(mailsStatus(mailsFind("modul")).s), "slukket: modulmailens status siger ikke, at den sendes");
    var glK = window.husKvit, glG = window.mailsAktivGem, kv = ""; window.husKvit = function (t) { kv = t; }; window.mailsAktivGem = async function () { return true; };
    MAILS_GEMT.modul.aktiv = false; try { await mailsAktivSkift("modul"); } finally { window.husKvit = glK; window.mailsAktivGem = glG; MAILS_GEMT.modul.aktiv = true; }
    ok(/næste hele time/.test(kv) && !/sendes ikke/.test(kv), "slukket: kvitteringen ved tænd lover, at der ikke sendes noget, selv om modul-mail sender (" + kv + ")");
    MAILS_SIDE = "";

    /* 2 · tændt */
    MAILS_NY_TIL = true; MAILS_SIDE = ""; await mailsTegn(); await V(900);
    var afd = [].filter.call(document.querySelectorAll("#mailsHost .mailsny .mailout-afd"), synlig);
    var o = afd.map(function (a) { return ren(a.querySelector(".mailout-afd-o").textContent); });
    ok(o.join("|") === "Sendte mails|Automatiske mails|Mere", "siden står ikke som Sendte mails · Automatiske mails · Mere (" + o.join(" | ") + ")");
    ok(![].some.call(document.querySelectorAll("#mailsHost .bs3-doer"), synlig), "dørene står der stadig — der skal være ét overblik");
    afd.forEach(function (a) { var cs = getComputedStyle(a), h = a.querySelector(".mailout-afd-o"), ar = a.getBoundingClientRect(), hr = h.getBoundingClientRect();
      /* MAILSLISTE 23/12: overskriften står UDEN FOR fliserne, lige over dem (LÅST 22/12 23.10 vælter »overskriften inde i flisen« fra 21/12); hver række er selv en hvid flise med skygge */
      var r0 = a.querySelector(".mailout-r"), rc = r0 && getComputedStyle(r0);
      ok(cs.boxShadow === "none" && rc && rc.backgroundColor === "rgb(255, 255, 255)" && rc.boxShadow !== "none" && r0.getBoundingClientRect().top >= hr.bottom && getComputedStyle(h).textTransform !== "uppercase", "»" + ren(h.textContent) + "« står ikke uden for fliserne med hver række som hvid flise under sig"); });

    /* 3 · automatiske: samme form */
    var rk = [].filter.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), synlig);
    ok(rk.length === MAILS_STD.length, "ikke én række pr. automatisk mail (" + rk.length + " mod " + MAILS_STD.length + ")");
    var st = {}; rk.forEach(function (r) { var n = ren(r.querySelector(".mailout-r-n").textContent); st[n] = { s: ren((r.querySelector(".mailsny-st") || {}).textContent), k: r.querySelector(".mails-kontakt"), u: r.querySelector(".mailout-r-s") }; });
    ok(rk.every(function (r) { return r.querySelector(".mailout-r-n") && r.querySelector(".mailout-r-s") && r.querySelector(".mailsny-st") && r.querySelector(".mails-kontakt"); }), "rækkerne har ikke samme form (navn · hvornår · status · kontakt)");
    ok(rk.every(function (r) { return /^(Kører|Slukket|Kan ikke sende endnu|Ikke bygget endnu)$/.test(ren(r.querySelector(".mailsny-st").textContent)); }), "statusordet er ikke ét af Kører · Slukket · Kan ikke sende endnu");
    ok(st["Dit login"] && st["Dit login"].s === "Kører" && st["Dit login"].k.getAttribute("aria-checked") === "true" && st["Dit login"].k.disabled, "»Dit login« står ikke som Kører med en låst, tændt kontakt");
    ok(st["Velkomst efter profil"] && st["Velkomst efter profil"].s === "Kører" && !st["Velkomst efter profil"].k.disabled, "velkomsten står ikke som Kører");
    ok(st["Ugens modul er åbent"] && st["Ugens modul er åbent"].s === "Kører" && st["Ugens modul er åbent"].k.getAttribute("aria-checked") === "true", "modulmailen står ikke som Kører, når den er tændt (modul-mail findes på serveren)");
    ok(st["24 timer uden adgangskode"] && st["24 timer uden adgangskode"].s === (typeof MAILSSLET_TIL !== "undefined" && MAILSSLET_TIL ? "Ikke bygget endnu" : "Kan ikke sende endnu") && st["24 timer uden adgangskode"].k.disabled, "24 timer uden adgangskode kan tændes, selv om afsenderen mangler");
    ok(st["Klar til post"] && st["Klar til post"].s === (typeof MAILSSLET_TIL !== "undefined" && MAILSSLET_TIL ? "Ikke bygget endnu" : "Kan ikke sende endnu") && st["Klar til post"].k.disabled, "Klar til post kan tændes, selv om afsenderen mangler");
    var sw = [].map.call(document.querySelectorAll("#mailsHost .mailsny-auto .mails-kontakt"), function (k) { var b = k.getBoundingClientRect(); return Math.round(b.width) + "x" + Math.round(b.height); });
    ok(sw.every(function (x) { return x === sw[0]; }), "kontakterne er ikke ens (" + sw.join(",") + ")");
    /* Le Chef 21/12: grøn er ikke i farvemanualen — husets kontakt (rød, når den er tændt), og »Dit login« står ikke bleg */
    var tilK = [].filter.call(document.querySelectorAll('#mailsHost .mailsny-auto .mails-kontakt[aria-checked="true"]'), function (k) { return k.getClientRects().length; });
    var farve = tilK.map(function (k) { var sw2 = k.querySelector(".mails-sw"), kn = sw2 && sw2.querySelector("i"); return sw2 && kn ? getComputedStyle(sw2).borderTopColor + "/" + getComputedStyle(kn).backgroundColor : "?"; });
    ok(tilK.length >= 2 && farve.every(function (f) { return f === "rgb(252, 36, 4)/rgb(252, 36, 4)"; }), "de tændte kontakter er ikke husets røde (" + farve.join(" · ") + ")");
    var lg = st["Dit login"] && st["Dit login"].k, lgRk = lg && lg.closest(".mailout-r"), blegt = function (e) { for (var x = e; x && x !== document.body; x = x.parentElement) if (parseFloat(getComputedStyle(x).opacity) < 1) return true; return false; };
    ok(lg && !blegt(lg) && !blegt(lgRk.querySelector(".mailout-r-n")), "»Dit login« står bleg");
    var vers = [].filter.call(document.querySelectorAll("#mailsHost .mailsny *"), function (e) { return synlig(e) && e.childElementCount === 0 && ren(e.textContent) && getComputedStyle(e).textTransform === "uppercase"; });
    ok(!vers.length, "versaler på siden");
    var bred = [].filter.call(document.querySelectorAll("#mailsHost .mailsny *"), function (e) { var b = e.getBoundingClientRect(); return synlig(e) && b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");

    /* 4 · sendte mails og plusset */
    var s1 = [].filter.call(document.querySelectorAll("#mailsHost .mailsny-sendt .mailout-r"), synlig)[0];
    ok(s1 && /Prøvemail/.test(s1.textContent) && /1 åbnet/.test(s1.textContent) && /1 klikket/.test(s1.textContent), "Sendte mails viser ikke mailen med åbnet og klikket (" + (s1 ? ren(s1.textContent) : "") + ")");
    if (s1) s1.click(); await V(700);
    ok(document.querySelector("#mailOutHost .mailout-links"), "et tryk på en sendt mail åbner den ikke");
    MAILS_SIDE = ""; await mailsTegn(); await V(600);
    var plus = [].filter.call(document.querySelectorAll("#bf3RumKnap button"), synlig);
    ok(plus.length <= 1, "der er mere end ét plus");
    var b = document.querySelector("#bf3RumKnap button"); if (b) b.click(); await V(500);
    ok(document.querySelector("#arkSlor .mailout-ark"), "plusset på Mails skriver ikke en Outlook-mail");
    try { arkLuk(true); } catch (e) {}
    MAILS_NY_TIL = GL; MAILS_OUTLOOK_TIL = GLO;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = glSb; CUSTOMERS = glKunder; MAILS_GEMT = glGemt; MAILS_HENTET = glHentet; window.__MAILOUT_TEST = null; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MAILSNY FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSNY FEJLET " + fejl.length + " " + W : "SELE MAILSNY OK " + W + ": " + tjek + " tjek — ét overblik: Sendte mails · Automatiske mails · Mere, samme form og kontakt, status fra serveren, husets kontakt");
}, 4000);
