/* MAILOUT2 — MAILS VIA OUTLOOK, DEL 1 FÆRDIG (Ida 21/12 kl. ~10, ordret uddrag: »jeg vil gerne sende en e-mail ud til 20 modtagere. Der skal systemet så kunne tage deres fornavn … intet sted skal man kunne se,
   at den er sendt ud til flere, eller den er automatisk. Og jeg skal kunne se, om de åbner mailen … vigtigst af alt … hvad de klikker på … om de kom ind på hjemmesiden«).
   Prøven (kun med MAILS_OUTLOOK_TIL, opdigtede kontakter, intet sendes, intet skrives):
   1 · listen: hver sendt mail viser modtagere · åbnet · klikket · svaret (åbnet/klikket kun sporede)
   2 · én mail: afdelingen »Klik på links« med hvert link og hvor mange der klikkede; »Hjemmesiden« ved links til energida.dk; modtageren viser, hvad den klikkede på
   3 · arket: CRM-tags og produkter som chips under »Udvalgte« (ét tryk vælger alle med tagget/produktet), »Indsæt fornavn« sætter {fornavn} ind,
       »Eksempel til <fornavn>« viser mailen flettet med den første modtagers fornavn, linjen siger hvor mange der mangler et fornavn,
       Send-knappen siger hvor mange den sendes til, og »Send en prøve til mig« kalder mail-outlook med art »proeve« og kun den første modtagers id.
   4 · Idas svar 21/12 via Le Chef (»Klik hos alle kunder«): klik og besøg på hjemmesiden måles hos ALLE modtagere; åbninger kun hos dem med flueben i »Må spores« (contacts.spor_ok).
       CRM-kortet har feltet »Må spores« (Ja/Nej, standard Nej), og et tryk gemmer spor_ok på kontakten. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var glSb = sb, glKunder = CUSTOMERS, glTags = (typeof CRM_TAGS !== "undefined") ? CRM_TAGS : null, kald = [];
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (typeof MAILS_OUTLOOK_TIL === "undefined") throw new Error("MAILOUTLOOK er ikke bygget");
    var GL = MAILS_OUTLOOK_TIL; MAILS_OUTLOOK_TIL = true;
    var d = "2026-12-21T09:12:00Z";
    CUSTOMERS = [
      { id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe", produkt: "YOU GOT THIS", spor_ok: true },
      { id: "k2", kunde: "Prøvecaféen", kontaktperson: "Bo Prøve", email: "bo@eksempel.dk", status: "Kunde", source: "Stripe", produkt: "YOU GOT THIS", spor_ok: true },
      { id: "k3", kunde: "Prøvesalonen", kontaktperson: "", email: "info@eksempel.dk", status: "Kunde", source: "Stripe", spor_ok: true },
      { id: "k4", kunde: "Prøveklinikken", kontaktperson: "Dan Prøve", email: "dan@eksempel.dk", status: "Kunde", source: "Stripe" }];
    try { CRM_TAGS = [{ id: "k3", tags: ["Workshop"] }, { id: "k4", tags: ["Workshop"] }]; } catch (e) {}
    window.__KODE_KONTAKT_SET = true;
    window.__MAILOUT_TEST = { mails: [{ id: "mo1", emne: "Prøvemail · december", tekst: "Hej {fornavn}\nSe mere her https://energida.dk/forloeb\nKh Ida", til: "udvalgte", sendt_at: d, antal: 4 }],
      spor: [{ mail_id: "mo1", kontakt_id: "k1", navn: "Anna", email: "anna@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d, klikket_at: d, links: ["https://energida.dk/forloeb", "https://calendly.com/ida"], klik: [{ i: 0, at: d }, { i: 1, at: d }] },
        { mail_id: "mo1", kontakt_id: "k2", navn: "Bo", email: "bo@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d, klikket_at: d, links: ["https://energida.dk/forloeb", "https://calendly.com/ida"], klik: [{ i: 0, at: d }] },
        { mail_id: "mo1", kontakt_id: "k3", navn: "", email: "info@eksempel.dk", spores: true, sendt_at: d, aabnet_at: d, links: ["https://energida.dk/forloeb", "https://calendly.com/ida"], klik: [] },
        { mail_id: "mo1", kontakt_id: "k4", navn: "Dan", email: "dan@eksempel.dk", spores: false, sendt_at: d, aabnet_at: d, klikket_at: d, svaret_at: d, links: ["https://energida.dk/forloeb", "https://calendly.com/ida"], klik: [{ i: 0, at: d }] }] };
    sb = Object.assign({}, glSb || {}, { functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return { data: { ok: true, sendt: 1 }, error: null }; } } });

    /* 1 · listen */
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    mailsSide("outlook"); await V(900);
    var fl = [].filter.call(document.querySelectorAll("#mailOutHost .mails-fl"), synlig);
    var st = fl[0] ? ren(fl[0].querySelector(".mailout-r-s").textContent) : "";
    ok(/4 modtagere/.test(st) && /3 åbnet/.test(st) && /3 klikket/.test(st) && /1 svaret/.test(st), "listen viser ikke modtagere · åbnet · klikket · svaret pr. mail (" + st + ")");

    /* 2 · én mail: klik pr. link */
    mailOutAabn("mo1"); await V(600);
    var afd = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-afd"), synlig).map(function (a) { return ren(a.querySelector(".mailout-afd-o").textContent); });
    ok(afd.join("|") === "Sådan gik det|Klik på links|Modtagere|Mailen", "mailen står ikke som Sådan gik det · Klik på links · Modtagere · Mailen (" + afd.join(" | ") + ")");
    var lk = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-links .mailout-r"), synlig).map(function (r) { return ren(r.textContent); });
    ok(lk.length === 2 && /energida\.dk\/forloeb/.test(lk[0]) && /3 klik/.test(lk[0]) && /Dan/.test(lk[0]) && /Hjemmesiden/.test(lk[0]) && /calendly\.com\/ida/.test(lk[1]) && /1 klik/.test(lk[1]) && !/Hjemmesiden/.test(lk[1]), "»Klik på links« viser ikke hvert link med antal klik og »Hjemmesiden« (" + lk.join(" | ") + ")");
    var anna = [].find.call(document.querySelectorAll("#mailOutHost .mailout-rk .mailout-r"), function (r) { return /Anna/.test(r.textContent); });
    ok(anna && /energida\.dk\/forloeb/.test(anna.textContent) && /calendly\.com\/ida/.test(anna.textContent), "modtageren viser ikke, hvad den klikkede på (" + (anna ? ren(anna.textContent) : "?") + ")");
    var dan = [].find.call(document.querySelectorAll("#mailOutHost .mailout-rk .mailout-r"), function (r) { return /Dan/.test(r.textContent); });
    ok(dan && /Klikket/.test(dan.textContent) && /energida\.dk\/forloeb/.test(dan.textContent) && !/Åbnet/.test(dan.textContent) && /Åbninger spores ikke/.test(dan.textContent), "klik hos alle, åbninger kun med »Må spores«: modtageren uden flueben står forkert (" + (dan ? ren(dan.textContent) : "?") + ")");
    var bred = [].filter.call(document.querySelectorAll("#mailOutHost *"), function (e) { var b = e.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    mailOutLuk(); await V(400);

    /* 3 · arket */
    mailsSide("outlook"); await V(700);
    var b = document.querySelector("#bf3RumKnap button"); if (b) b.click(); await V(500);
    var udv = document.querySelector('#arkChips .ark-chip[data-k="udvalgte"]'); if (udv) udv.click(); await V(300);
    var grp = [].filter.call(document.querySelectorAll("#arkSlor .mailout-grp"), synlig).map(function (c) { return ren(c.textContent); });
    ok(grp.indexOf("Workshop") >= 0 && grp.indexOf("YOU GOT THIS") >= 0, "CRM-tags og produkter står ikke som chips under »Udvalgte« (" + grp.join(" | ") + ")");
    var yg = [].find.call(document.querySelectorAll("#arkSlor .mailout-grp"), function (c) { return ren(c.textContent) === "YOU GOT THIS"; }); if (yg) yg.click(); await V(200);
    var ws = [].find.call(document.querySelectorAll("#arkSlor .mailout-grp"), function (c) { return ren(c.textContent) === "Workshop"; }); if (ws) ws.click(); await V(200);
    var valgte = [].map.call(document.querySelectorAll("#mailoutValgt .mailout-valgt"), function (c) { return ren(c.textContent); });
    ok(valgte.length === 4, "ét tryk på et tag/produkt vælger ikke alle med det (" + valgte.join(" | ") + ")");
    var hvem = document.querySelector("#arkSlor .mailout-hvem");
    ok(hvem && /^4 modtagere/.test(ren(hvem.textContent)) && /1 uden fornavn/.test(ren(hvem.textContent)), "linjen siger ikke, hvor mange der mangler et fornavn (" + (hvem ? ren(hvem.textContent) : "") + ")");
    var pil = document.querySelector("#arkSlor .ark-send-pille");
    ok(pil && ren(pil.textContent) === "Send til 4", "Send-knappen siger ikke, hvor mange den sendes til (" + (pil ? ren(pil.textContent) : "") + ")");
    var tx = document.getElementById("arkTekst"); tx.value = "Hej "; tx.focus(); try { tx.setSelectionRange(4, 4); } catch (e) {}
    var fn = document.querySelector("#arkSlor .mailout-fornavn"); ok(!!fn && ren(fn.textContent) === "Indsæt fornavn", "»Indsæt fornavn« mangler");
    if (fn) fn.click(); await V(200);
    ok(tx.value === "Hej {fornavn}", "»Indsæt fornavn« sætter ikke {fornavn} ind, hvor markøren står (" + tx.value + ")");
    tx.value = "Hej {fornavn}\nVi ses"; tx.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("arkTitel").value = "Prøve"; await V(300);
    var eks = document.querySelector("#arkSlor .mailout-eks");
    ok(eks && synlig(eks) && /Hej Anna/.test(ren(eks.textContent)) && !/\{fornavn\}/.test(eks.textContent) && !/Eksempel til/.test(eks.textContent), "eksemplet er ikke flettet med den første modtagers fornavn (" + (eks ? ren(eks.textContent) : "") + ")");
    /* Le Chef 21/12: arket i tre afdelinger, hver i sin hvide flise med etiketten over flisen, knapperne under flisene */
    var dele = [].filter.call(document.querySelectorAll("#arkSlor .mailout-del"), synlig);
    var navne = dele.map(function (s) { var o = s.querySelector(".mailout-del-o"); return o ? ren(o.textContent) : "?"; });
    ok(navne.join("|") === "Til|Mailen|Sådan ser den ud hos Anna", "arket står ikke i de tre afdelinger Til · Mailen · Sådan ser den ud hos Anna (" + navne.join(" | ") + ")");
    var flOk = dele.length === 3 && dele.every(function (s, i) { var o = s.querySelector(".mailout-del-o"), f = s.querySelector(".mailout-del-fl"); if (!o || !f) return false; var cs = getComputedStyle(f), ro = o.getBoundingClientRect(), rf = f.getBoundingClientRect(), nxt = dele[i + 1];
      return cs.backgroundColor === "rgb(255, 255, 255)" && cs.boxShadow !== "none" && !f.contains(o) && ro.bottom <= rf.top + 1 && (!nxt || rf.bottom <= nxt.getBoundingClientRect().top); });
    ok(flOk, "afdelingerne står ikke hver i sin hvide flise med skygge og etiketten over flisen, under hinanden");
    var iD = function (sel, kl) { var e = document.querySelector("#arkSlor " + sel); return !!(e && e.closest(".mailout-del." + kl)); };
    ok(iD("#arkChips", "mailout-del-til") && iD("#mailoutSoeg", "mailout-del-til") && iD(".mailout-grp", "mailout-del-til") && iD(".mailout-hvem", "mailout-del-til") && iD("#arkTitel", "mailout-del-mailen") && iD("#arkTekst", "mailout-del-mailen") && iD(".mailout-fornavn", "mailout-del-mailen") && iD("#mailoutEks", "mailout-del-eks"), "felterne står ikke i den rigtige afdeling");
    var sidste = dele[dele.length - 1] ? dele[dele.length - 1].getBoundingClientRect().bottom : 1e9, knp = [document.querySelector("#arkSlor .ark-send-pille"), document.querySelector("#arkSlor .mailout-proeve")];
    ok(knp.every(function (k) { return k && synlig(k) && k.getBoundingClientRect().top >= sidste && !k.closest(".mailout-del"); }), "knapperne står ikke under flisene");
    ok(!/spores/.test(ren((document.querySelector("#arkSlor .mailout-hvem") || {}).textContent)), "linjen om sporing følger ikke Idas valg (»Klik hos alle kunder«)");
    var udv2 = document.querySelector('#arkChips .ark-chip[data-k="alle"]'); if (udv2) udv2.click(); await V(300); var udv3 = document.querySelector('#arkChips .ark-chip[data-k="udvalgte"]'); if (udv3) udv3.click(); await V(300);
    ok(document.querySelectorAll("#arkSlor #mailoutHvem").length === 1 && document.querySelectorAll("#arkSlor #mailoutEks").length === 1 && document.querySelectorAll("#arkSlor .mailout-del").length === 3, "et skift af modtagere giver dobbelte felter i arket");
    var pr = document.querySelector("#arkSlor .mailout-proeve"); ok(pr && ren(pr.textContent) === "Send en prøve til mig", "»Send en prøve til mig« mangler");
    kald = []; if (pr) pr.click(); await V(400);
    ok(kald.length === 1 && kald[0].navn === "mail-outlook" && kald[0].body.art === "proeve" && JSON.stringify(kald[0].body.kontakter) === JSON.stringify(["k1"]) && kald[0].body.tekst === "Hej {fornavn}\nVi ses", "prøven sendes ikke kun til Ida med den første modtagers fornavn (" + JSON.stringify(kald) + ")");
    ok(document.getElementById("arkSlor"), "prøven lukkede arket");
    var bred2 = [].filter.call(document.querySelectorAll("#arkSlor .ark *"), function (e) { var r = e.getBoundingClientRect(); return synlig(e) && r.width && (r.right > document.documentElement.clientWidth + 1 || r.left < -1); });
    ok(!bred2.length, "noget i arket går ud over skærmkanten (" + (bred2[0] ? bred2[0].className : "") + ")");
    try { arkLuk(true); } catch (e) {}

    /* 4 · CRM-kortet: »Må spores« (standard Nej), et tryk gemmer spor_ok */
    var opd = []; sb = Object.assign({}, sb, { from: function (t) { return { update: function (v) { opd.push({ t: t, v: v }); return { eq: function () { return { select: async function () { return { data: [{ id: "k4" }], error: null }; } }; } }; } }; } });
    try { openModal("k4"); } catch (e) { fejl.push("kortet åbnede ikke: " + e.message); } await V(500);
    var ms = document.getElementById("kkSporOk"), msK = ms && ms.closest(".mfield") && ms.closest(".mfield").querySelector(".k");
    var on = ms ? [].map.call(ms.querySelectorAll(".ark-chip.on"), function (c) { return ren(c.textContent); }) : [];
    ok(ms && msK && ren(msK.textContent) === "Må spores" && on.join() === "Nej", "CRM-kortet har ikke »Må spores« med Nej som standard (" + (ms ? on.join() : "mangler") + ")");
    var ja = ms && [].find.call(ms.querySelectorAll(".ark-chip"), function (c) { return ren(c.textContent) === "Ja"; }); if (ja) ja.click(); await V(300);
    ok(opd.length === 1 && opd[0].t === "contacts" && JSON.stringify(opd[0].v) === '{"spor_ok":true}' && CUSTOMERS[3].spor_ok === true, "»Ja« i »Må spores« gemmer ikke spor_ok på kontakten (" + JSON.stringify(opd) + ")");
    MAILS_OUTLOOK_TIL = false; try { openModal("k4"); } catch (e) {} await V(300);
    ok(!document.getElementById("kkSporOk"), "»Må spores« står på kortet, mens Mails via Outlook er slukket");
    try { closeModal(); } catch (e) {} try { kontaktGem(); } catch (e) {}
    MAILS_OUTLOOK_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { sb = glSb; CUSTOMERS = glKunder; try { if (glTags) CRM_TAGS = glTags; } catch (e) {} window.__MAILOUT_TEST = null; try { arkLuk(true); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MAILOUT2 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILOUT2 FEJLET " + fejl.length + " " + W : "SELE MAILOUT2 OK " + W + ": " + tjek + " tjek — fornavn, eksempel, prøve til mig, CRM-grupper, klik hos alle, åbninger kun med »Må spores«");
}, 4000);
