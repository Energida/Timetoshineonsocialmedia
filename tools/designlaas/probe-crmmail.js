/* CRMMAIL · H1 (Ida 30/12 via Chef: »ville det give bedre mening at sende mails via crm? … hvordan sikrer jeg at de ryger ud individuelt og bruger navnene? så de for alt i verden ikke bare ser HEJ?«).
   Kun med MAILOUT_CRMSEND tændt i prøven; opdigtede kontakter; intet sendes (functions.invoke er en stub), intet skrives (contacts.update er en stub).
   1 · slukket: ingen »Send mail« i linjen »N valgt« eller på kundekortet
   2 · tændt: »Send mail« (husets brevsymbol) i »N valgt« åbner Ny mail med de markerede; en kunde med kode tages via sin købskontakt
   3 · »Mangler navn (2)« med felt; »Får den ikke (6)« med navn og årsag: mangler mail · samme mail · afmeldt · nej · lead uden ja · ingen købskontakt
   4 · knappen siger »Send til 2«; et gemt navn flytter personen over (»Send til 3«) og gemmes på kontakten; et ugyldigt navn gemmes ikke
   5 · en udeladt kan tages af listen; uden {fornavn} kræves intet navn
   6 · Send sender KUN id'erne på dem, der får den; kundekortet har »Send mail«; intet over kanten, ingen sidefejl */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, CUSTOMERS: CUSTOMERS, RK: CRM_RK, VALGT: CRM_VALGT, KLAR: typeof MAILOUT_KLAR === "undefined" ? undefined : MAILOUT_KLAR, kvit: window.husKvit, besked: window.husBesked };
  var kald = [], gemt = [];
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (typeof MAILOUT_CRMSEND === "undefined" || typeof crmValgtMail !== "function") throw new Error("H1 (CRMMAIL) er ikke bygget");
    ok(MAILOUT_TILFILTER === true && MAILOUT_PLAN === true && MAILOUT_CRMSEND === true && MAILSLET_TIL === false && MAILOUT_PORTION === false && MAILOUT_RETUR === false && MAILOUT_SKAB === false && MAILOUT_SVARHENT === false && MAILOUT_BRUGIGEN === false, "1 · kontakterne står ikke som i 4083 (Til-feltet, tidspunkt og Send mail fra CRM tændt; slet, portioner, retur, skabeloner, svarhentning og Brug igen slukket): " + JSON.stringify([MAILOUT_TILFILTER, MAILOUT_PLAN, MAILOUT_CRMSEND, MAILSLET_TIL, MAILOUT_PORTION, MAILOUT_RETUR, MAILOUT_SKAB, MAILOUT_SVARHENT, MAILOUT_BRUGIGEN]));   /* 4083 (Chef 2/1): netop de tre kontakter tændt, resten slukket — én forkert værdi vælter prøven */
    CUSTOMERS = [
      { id: "c1", kunde: "Butik A", kontaktperson: "Anne Hansen", email: "anne@eksempel.dk", status: "Kunde" },
      { id: "c2", kunde: "Butik B", kontaktperson: "?", email: "b@eksempel.dk", status: "Kunde" },
      { id: "c3", kunde: "Bycheferne", kontaktperson: "Bycheferne", email: "by@eksempel.dk", status: "Ikke kontaktet", mail_ok: true },
      { id: "c4", kunde: "Butik D", kontaktperson: "Ole", email: "", status: "Kunde" },
      { id: "c5", kunde: "Butik E", kontaktperson: "Pia", email: "pia@eksempel.dk", status: "Kunde", mail_ok: false },
      { id: "c6", kunde: "Butik F", kontaktperson: "Kim", email: "kim@eksempel.dk", status: "Ikke kontaktet", mail_ok: null },
      { id: "c7", kunde: "Butik A", kontaktperson: "Lis", email: " Anne@eksempel.dk", status: "Kunde" },
      { id: "c8", kunde: "Butik H", kontaktperson: "Eva", email: "eva@eksempel.dk", status: "Kunde" },
      { id: "c9", kunde: "Kodebutikken", kontaktperson: "Jens", email: "jens@eksempel.dk", status: "Kunde", kommentar: "Jens · jens@eksempel.dk · Kode: KODE2" }];
    VIRKSOMHEDSKODER.KODE2 = { virksomhed: "Kodebutikken" }; VIRKSOMHEDSKODER.UDENKONTAKT = { virksomhed: "Butikken uden kontakt" };   /* konstant: nøgler lægges til og fjernes igen */
    MAILOUT_KLAR = true; var glSig = MAILOUT_SIGVIS; MAILOUT_SIGVIS = true;
    var kaede = function (t) { var k = { _u: null, then: function (a, b) { var d = t === "mail_afmeldt" ? [{ email: "eva@eksempel.dk" }] : (k._u ? [{ id: k._id }] : []); return Promise.resolve({ data: d, error: null }).then(a, b); } };
      ["select", "in", "order", "limit", "not", "gte", "is", "ilike"].forEach(function (m) { k[m] = function () { return k; }; });
      k.update = function (v) { k._u = v; gemt.push({ t: t, v: v }); return k; }; k.eq = function (c, v) { if (c === "id") k._id = v; return k; }; return k; };
    sb = Object.assign({}, gl.sb || {}, { from: kaede, functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return { data: { ok: true, sendt: (o && o.body && o.body.kontakter || []).length, sprunget: {} }, error: null }; } } });
    /* FRISKSTUB (Chef 31/12): basen svarer med prøvens egne kontakter og crm_tags — appen læser et tomt svar med en kopi som »Kunne ikke hentes« (HENTFEJL); skrivninger og andre skemaer går til prøvens egen stub */
    (function () { var fra0 = sb.from; sb.from = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra0.apply(sb, arguments); var kald0 = [], f = {};
      var k = { then: function (a, b) { var skriv = kald0.some(function (x) { return /^(update|insert|upsert|delete)$/.test(x[0]); });
          var d = skriv ? undefined : (t === "contacts" ? JSON.parse(JSON.stringify((typeof CUSTOMERS !== "undefined" && CUSTOMERS) || [])) : (f.skema === "crm_tags" ? [{ svar: JSON.parse(JSON.stringify((typeof CRM_TAGS !== "undefined" && CRM_TAGS) || [])) }] : undefined));
          if (d !== undefined) return Promise.resolve({ data: d, error: null }).then(a, b);
          var c = fra0.call(sb, t); kald0.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "eq", "in", "order", "limit", "not", "gte", "lte", "is", "ilike", "neq", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { kald0.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; });
      return k; }; })();
    var bs = []; window.husBesked = function (t) { bs.push(t); }; window.husKvit = function () {};
    CRM_RK = {}; ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"].forEach(function (id) { CRM_RK["c:" + id] = { key: "c:" + id, id: id }; });
    CRM_RK["k:KODE2"] = { key: "k:KODE2", erKode: true, kode: "KODE2" }; CRM_RK["k:UDENKONTAKT"] = { key: "k:UDENKONTAKT", erKode: true, kode: "UDENKONTAKT" };
    CRM_VALGT = {}; Object.keys(CRM_RK).forEach(function (k) { CRM_VALGT[k] = true; });
    /* 1 · slukket */ MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PLAN = false;   /* 4083 er tændt i koden; den slukkede vej prøves stadig */
    ok(!/crm2-mail/.test(crmValgtHtml()), "1 · »Send mail« står i »N valgt«, selv om H1 er slukket");
    /* 1 · SLUKKET SOM I DAG (Chef 31/12): med filteret slukket er Ny mail ord for ord som på live 4066 — linjen over mailen med live's egen regel, ingen lister, ingen fornavnsstop, dobbelte under »Får den ikke« */
    MAILOUT_TILFILTER = false; MAILOUT_CRMSEND = false; mailOutNyMed(["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"], []); await V(900);
    var tx0 = document.getElementById("arkTekst"); if (tx0) { tx0.value = "Hej {fornavn},\n\nVi ses i januar."; tx0.dispatchEvent(new Event("input", { bubbles: true })); } await V(400);
    var live = function () { var l = mailOutKontakter("udvalgte"), u = l.filter(function (c) { return !(String((c && c.kontaktperson) || "").trim().split(/\s+/)[0] || ""); }).length; return l.length + (l.length === 1 ? " modtager" : " modtagere") + (u ? " · " + u + " uden fornavn" : ""); };
    var hv0 = document.getElementById("mailoutHvem"), p0s = document.querySelector("#arkSlor .mailout-ark .ark-send-pille");
    ok(hv0 && ren(hv0.textContent) === live() && ren(hv0.textContent) === "8 modtagere", "1 · slukket: linjen over mailen er ikke som på live (8: Ole har ingen mail, og live viser kun dem med mail): " + (hv0 ? ren(hv0.textContent) : "ingen") + " / live: " + live());
    ok(!document.querySelector("#mailoutCrm .mailout-crm-o") && !document.querySelector("#mailoutToks") && document.querySelectorAll("#mailoutValgt .mailout-valgt").length === 8, "1 · slukket: Ny mail har filterets lister eller Til-felt i stedet for live's otte valgte med mail");
    ok(p0s && !/mangler fornavn/.test(ren(p0s.textContent)) && !p0s.disabled, "1 · slukket: fornavnsstoppet virker, selv om filteret er slukket: " + (p0s ? ren(p0s.textContent) : ""));
    var v0 = mailOutVurder(mailOutKontakter("udvalgte"));
    ok(!(v0.dob || []).length && v0.ude.some(function (x) { return x.hvem === "Lis" && x.grund === "Samme mail som Anne Hansen"; }), "1 · slukket: en dobbelt står ikke under »Får den ikke« med live's ord");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 2 · tændt */
    MAILOUT_CRMSEND = true; MAILOUT_TILFILTER = true;
    var bar = crmValgtHtml();
    ok(/class="crm2-plusf crm2-mail"[^>]*>Send mail<\/button>/.test(bar), "2 · »Send mail« står ikke som tekstknap i »N valgt« (samme som UX-trådens linje)");
    crmValgtMail(); await V(900);
    var ark = document.querySelector("#arkSlor .ark.mailout-ark");
    ok(!!ark, "2 · Ny mail åbnede ikke");
    var tx = document.getElementById("arkTekst"), ti = document.getElementById("arkTitel");
    ok(tx && /^Hej \{fornavn\},/.test(tx.value), "2 · Ny mail begynder ikke med »Hej {fornavn},«: " + JSON.stringify(tx && tx.value));
    if (ti) { ti.value = "Nyt fra Energida"; ti.dispatchEvent(new Event("input", { bubbles: true })); }
    if (tx) { tx.value = "Hej {fornavn},\n\nVi ses i januar."; tx.dispatchEvent(new Event("input", { bubbles: true })); }
    await V(400);
    var valgte = (typeof MAILOUT_UDV !== "undefined" ? MAILOUT_UDV : []).slice().sort();
    ok(JSON.stringify(valgte) === JSON.stringify(["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]), "2 · de markerede kom ikke med (kode via købskontakt): " + JSON.stringify(valgte));
    /* 3 · listerne */
    ok(!document.getElementById("mailoutIkke"), "3 · »får den ikke« er ikke foldet (SUMMEN)");
    MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(300);
    var o = [].map.call(document.querySelectorAll("#mailoutCrm .mailout-crm-o"), function (e) { return ren(e.textContent); });
    ok(JSON.stringify(o) === JSON.stringify(["Mangler fornavn (2)"]), "3 · etiketterne: " + JSON.stringify(o));   /* filterudgaven: dobbelte står for sig */
    var ude = [].map.call(document.querySelectorAll("#mailoutCrm .mailout-ude-fl"), function (e) { return ren(e.querySelector(".bs3-n").textContent) + " · " + ren(e.querySelector(".bs3-s").textContent); }).sort();
    ok(JSON.stringify(ude) === JSON.stringify(["Butikken uden kontakt · Ingen købskontakt med mail", "Eva · Har afmeldt mails", "Kim · Lead uden ja til mails", "Ole · Mangler en mail", "Pia · Har sagt nej til mails"]), "3 · »Får den ikke« med årsag: " + JSON.stringify(ude));
    var dob = [].map.call(document.querySelectorAll("#mailoutCrm .mailout-dob-fl"), function (e) { return ren(e.textContent); });
    ok(dob.length === 1 && /^Lis/.test(dob[0]) && /Samme mail som Anne Hansen/.test(dob[0]), "3 · Lis står ikke under »Står dobbelt« med årsagen: " + JSON.stringify(dob));
    var navnFl = [].map.call(document.querySelectorAll("#mailoutCrm .mailout-navn-fl"), function (e) { return e.getAttribute("data-id"); }).sort();
    ok(JSON.stringify(navnFl) === JSON.stringify(["c2", "c3"]), "3 · »Mangler navn«: " + JSON.stringify(navnFl));
    var fliser = [].slice.call(document.querySelectorAll("#mailoutCrm .mailout-crm-fl")), fs = fliser[0] && getComputedStyle(fliser[0]);
    ok(fliser.length === 8 && fs && fs.borderTopColor === "rgb(222, 222, 222)" && fs.boxShadow !== "none" && fs.backgroundColor === "rgb(255, 255, 255)", "3 · hver person står ikke i sin egen hvide flise med grå ramme og skygge");
    /* 4 · antal og navn */
    var pille = function () { var p = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); return p ? ren(p.textContent) : ""; };
    var pilleEl = function () { return document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); };
    ok(pille() === "2 mangler fornavn" && pilleEl().disabled, "4 · fornavnsstoppet: knappen siger ikke »2 mangler fornavn« og er ikke slået fra: " + pille());
    var hv = document.getElementById("mailoutHvem"); ok(hv && ren(hv.textContent) === "2 får mailen · 2 mangler fornavn · 6 får den ikke", "4 · linjen over mailen siger ikke det samme tal som knappen: " + (hv ? ren(hv.textContent) : "ingen linje"));
    var skjult = function (id) { var e = document.getElementById(id); return !e || !e.getClientRects().length; };
    ok(skjult("arkChips") && skjult("mailoutGrp"), "4 · fra CRM står Alle kunder, Leads, Bychefer … stadig som valg");
    /* filterudgaven: de ni står som ét mærke i Til-feltet (aldrig en mur af chips), og et tryk på linjen over mailen folder listerne ud og ind */
    var toks = [].map.call(document.querySelectorAll("#mailoutToks .mailout-tok-t"), function (e) { return ren(e.textContent); });
    ok(JSON.stringify(toks) === '["Valgt i CRM · 9"]' && !document.querySelector("#mailoutValgt .mailout-valgt"), "1 · modtagerne står ikke som ét mærke i Til-feltet: " + JSON.stringify(toks));
    var crmTekst = ren((document.getElementById("mailoutCrm") || {}).textContent || "");
    ok(!/(^|\s)\?(\s|$)/.test(crmTekst) && !toks.some(function (t) { return /\?/.test(t); }) && /Butik B/.test(crmTekst) && /Bycheferne/.test(crmTekst), "3 · »?« står som et navn i modtagerne: " + crmTekst.slice(0, 200));
    var hk = document.getElementById("mailoutHvemK"), crmEl = function () { return document.getElementById("mailoutCrm"); };
    var ikEl = function () { return document.getElementById("mailoutIkke"); }; MAILOUT_DETALJE = false; mailOutUdvTegn(); await V(200);
    var luk0 = !ikEl() && crmEl() && !crmEl().hidden; if (hk) { hk.click(); await V(200); }
    ok(hk && !hk.hidden && luk0 && ikEl() && hk.getAttribute("aria-expanded") === "true", "1 · et tryk på linjen over mailen åbnede ikke »får den ikke« (eller navnene stod ikke fremme)");
    if (hk) { hk.click(); await V(200); }
    ok(!ikEl() && crmEl() && !crmEl().hidden, "1 · et tryk mere foldede ikke »får den ikke« sammen");
    if (hk) { hk.click(); await V(200); }
    var fr = document.querySelector("#mailoutEks .mailout-eks-fra");
    var frT = fr ? ren([].map.call(fr.childNodes, function (x) { return x.textContent; }).join(" ")) : ""; ok(fr && /^Ida Jessen - Energida Til: \S+@\S+$/.test(frT), "6 · »Sådan ser den ud« viser ikke afsenderen som i Outlook: " + (fr ? frT : "intet"));
    var em = document.querySelector("#mailoutEks .mailout-eks-emne"); ok(em && ren(em.textContent) === "Nyt fra Energida", "6 · emnet i »Sådan ser den ud«: " + (em ? em.textContent : ""));
    ok([].every.call(document.querySelectorAll("#mailoutCrm .mailout-navn-felt"), function (f) { return f.value === ""; }), "3 · navnefeltet er udfyldt med noget, der ikke er et navn");
    var felt = document.querySelector('#mailoutCrm .mailout-navn-fl[data-id="c2"] .mailout-navn-felt');
    if (felt) { felt.value = "info@b.dk"; felt.nextElementSibling.click(); await V(300); }
    ok(!gemt.length && bs.some(function (t) { return /fornavn/.test(t); }), "4 · et ugyldigt navn (en mail) blev gemt eller ikke afvist");
    felt = document.querySelector('#mailoutCrm .mailout-navn-fl[data-id="c2"] .mailout-navn-felt');
    if (felt) { felt.value = "maria"; felt.nextElementSibling.click(); await V(400); }
    ok(gemt.length === 1 && gemt[0].t === "contacts" && gemt[0].v.kontaktperson === "maria", "4 · navnet blev ikke gemt på kontakten: " + JSON.stringify(gemt));
    ok(pille() === "1 mangler fornavn" && !document.querySelector('#mailoutCrm .mailout-navn-fl[data-id="c2"]') && /^3 får mailen/.test(ren(document.getElementById("mailoutHvem").textContent)), "4 · personen med det nye navn flyttede ikke over: " + pille());
    var eks = document.getElementById("mailoutEks");
    /* 5 · tag en af, og uden {fornavn} */
    var x = document.querySelector("#mailoutCrm .mailout-ude-x"); if (x) { x.click(); await V(300); }
    ok(document.querySelectorAll("#mailoutCrm .mailout-ude-fl").length === 4, "5 · en udeladt kunne ikke tages af listen");
    tx.value = "Kære alle,\n\nVi ses i januar."; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(400);
    ok(pille() === "Send til 4" && !document.querySelector("#mailoutCrm .mailout-navn-fl"), "5 · uden {fornavn} kræves stadig et navn: " + pille());
    tx.value = "Hej {fornavn},\n\nVi ses i januar."; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(400);
    /* fornavnsstoppet: med {fornavn} sendes intet, før Bycheferne har et navn eller er taget ud */
    var p0 = pilleEl(); if (p0) { p0.click(); await V(600); }
    ok(!kald.some(function (k) { return k.navn === "mail-outlook" && k.body && !k.body.proev; }), "6 · Send sendte, selv om én manglede fornavn");
    var tu = document.querySelector('#mailoutCrm .mailout-navn-fl[data-id="c3"] .mailout-tagud'); if (tu) { tu.click(); await V(400); }
    ok(!!tu && pille() === "Send til 3" && !pilleEl().disabled, "6 · »Tag ud« ved den, der mangler fornavn, gjorde ikke mailen klar: " + pille());
    /* 6 · send */
    var bred = [].filter.call(document.querySelectorAll("#arkSlor .ark.mailout-ark *"), function (e) { var q = e.getBoundingClientRect(); return q.width > 0 && (q.right > W + 1 || q.left < -1); });
    ok(!bred.length, "6 · noget i Ny mail går ud over skærmkanten (" + (bred[0] ? bred[0].className || bred[0].tagName : "") + ")");
    var foerSend = pille(), tal = (/^Send til (\d+)$/.exec(foerSend) || [])[1];
    var p = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); if (p) { p.click(); await V(900); }
    /* filterudgaven (MAILOUT_PORTION slukket): Send går ad v8's vej — ét kald uden »art«, kun dem der får den, intet forbered/portion */
    var sendt = kald.filter(function (k) { return k.navn === "mail-outlook" && k.body && !k.body.art && !k.body.proev; });
    ok(sendt.length === 1 && !kald.some(function (k) { return k.body && (k.body.art === "forbered" || k.body.art === "portion"); }), "6 · Send gik ikke ad v8's vej (ét kald, intet forbered/portion): " + sendt.length);
    ok(sendt.length === 1 && JSON.stringify((sendt[0].body.kontakter || []).slice().sort()) === JSON.stringify(["c1", "c2", "c9"]), "6 · Send sendte ikke kun dem, der får den: " + JSON.stringify(sendt.map(function (k) { return k.body.kontakter; })));
    /* IDAS TRE (Chef 31/12), hver sin måling på det, der faktisk blev sendt */
    var ud = sendt.length === 1 ? (sendt[0].body.kontakter || []).map(function (id) { return CUSTOMERS.find(function (c) { return String(c.id) === String(id); }); }) : [];
    ok(ud.length > 0 && ud.every(function (c) { return c && mailNavnAf(c.kontaktperson, c.kunde, c.source); }), "NAVN · en fik mailen uden fornavn: " + JSON.stringify(ud.map(function (c) { return c && c.kontaktperson; })));
    var em = ud.map(function (c) { return String((c && c.email) || "").trim().toLowerCase(); });
    ok(ud.length > 0 && em.every(function (e, i) { return e && em.indexOf(e) === i; }), "DOBBELT · samme mailadresse fik den to gange: " + JSON.stringify(em));
    ok(!!tal && sendt.length === 1 && Number(tal) === (sendt[0].body.kontakter || []).length, "ANTAL · knappen sagde »" + foerSend + "«, men der blev sendt til " + (sendt.length === 1 ? (sendt[0].body.kontakter || []).length : "?"));
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 5 · alle har navn og får den: ingen af de to afsnit */
    CRM_VALGT = { "c:c1": true }; crmValgtMail(); await V(900);
    ok(!document.querySelector("#mailoutCrm .mailout-crm-o") && document.querySelector("#mailoutCrm") && !ren(document.getElementById("mailoutCrm").textContent), "5 · afsnittene står, selv om ingen mangler navn og alle får den");
    var hv1 = document.getElementById("mailoutHvem"); ok(hv1 && ren(hv1.textContent) === "1 får mailen", "5 · linjen med én modtager: " + (hv1 ? ren(hv1.textContent) : ""));
    try { arkLuk(true); } catch (e) {} await V(300);
    openModal("c1"); await V(400);
    var km = document.querySelector("#modalBack .kk-mail");
    ok(km && /Send mail/.test(km.textContent) && km.querySelector("svg"), "6 · kundekortet har ikke »Send mail«");
    try { closeModal(); } catch (e) {}
    MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; openModal("c1"); await V(300);
    ok(!document.querySelector("#modalBack .kk-mail"), "1 · kundekortet har »Send mail«, selv om H1 er slukket");
    try { closeModal(); } catch (e) {}
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; arkLuk(true); } catch (e) {} try { if (typeof glSig !== "undefined") MAILOUT_SIGVIS = glSig; else MAILOUT_SIGVIS = false; } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.CUSTOMERS; CRM_RK = gl.RK; CRM_VALGT = gl.VALGT; delete VIRKSOMHEDSKODER.KODE2; delete VIRKSOMHEDSKODER.UDENKONTAKT; try { MAILOUT_KLAR = gl.KLAR; } catch (e) {} window.husKvit = gl.kvit; window.husBesked = gl.besked;
  ok(!sidefejl.length, "6 · sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (f) { console.log("SELE CRMMAIL FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE CRMMAIL FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE CRMMAIL OK " + W + ": " + tjek + " tjek");
}, 2500);
