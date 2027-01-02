/* TILFELT · H1 (Ida 30/12 på 4064: »dette er meget uoverskueligt«). Ét Til-felt som i Outlook. Kun med MAILOUT_CRMSEND tændt i prøven; opdigtede kontakter; basen er en stub; intet sendes.
   1 · slukket: det gamle Til · 2 · tændt: kun feltet og »Vælg i CRM«, ingen grupper eller chips, før hun skriver
   3 · hver liste én gang (kilde + tag »Bychefer«, gruppe + tag »Gammel kunde«), tomme lister ikke · 4 · tastatur: pil, Enter, Escape, Backspace
   5 · én linje under feltet; et tryk viser hvem med feltet til navnet · 6 · »Kun mig« og Send til mig · 7 · »Vælg i CRM« og tilbage med kladden
   8 · 178 Bychefer = én brik, langt navn inden for feltet, intet over kanten; på computeren står mailen og »Sådan ser den ud« side om side
   9 · HENTFEJL: fejlet hentning siger »Kunne ikke hentes.« + »Prøv igen«; aldrig til flere fra en gammel kopi (heller ikke efter et tomt svar); slettede og dem, der er taget ud af en liste, falder ud; selv valgte bliver */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, C: CUSTOMERS, T: CRM_TAGS, TL: CRM_TAGS_LOFTE, RK: CRM_RK, VA: CRM_VALGT, KLAR: MAILOUT_KLAR }, kald = [];
  var skriv = function (t) { var i = document.getElementById("mailoutSoeg"); i.focus(); i.value = t; i.dispatchEvent(new Event("input", { bubbles: true })); };
  var tast = function (k) { document.getElementById("mailoutSoeg").dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); };
  var forslag = function () { var b = document.getElementById("mailoutForslag"); return b && !b.hidden ? [].map.call(b.querySelectorAll(".mailout-fs"), function (e) { var d = e.querySelectorAll(".bs3-n, .bs3-s"); return ren(d.length ? [].map.call(d, function (x) { return x.textContent; }).join(" ") : e.textContent); }) : []; };
  var toks = function () { return [].map.call(document.querySelectorAll("#mailoutToks .mailout-tok-t"), function (e) { return ren(e.textContent); }); };
  var talAf = function (v) { return typeof mailOutTalV === "function" ? mailOutTalV(v) : { faar: v.faar.length, navn: v.udenNavn.length, ikke: v.ude.length + (v.dob || []).length + (v.foer || []).length }; };   /* virker også på koden før SUMMEN, så kontrollen viser det præcise fald */
  var synlig = function (sel) { var e = document.querySelector(sel); return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    if (typeof mailOutTilHtml !== "function") throw new Error("Til-feltet (TILFELT) er ikke bygget");
    ok(MAILOUT_TILFILTER === true && MAILOUT_PLAN === true && MAILOUT_CRMSEND === true && MAILSLET_TIL === false && MAILOUT_PORTION === false && MAILOUT_RETUR === false && MAILOUT_SKAB === false && MAILOUT_SVARHENT === false && MAILOUT_BRUGIGEN === false, "1 · kontakterne står ikke som i 4083 (Til-feltet, tidspunkt og Send mail fra CRM tændt; slet, portioner, retur, skabeloner, svarhentning og Brug igen slukket): " + JSON.stringify([MAILOUT_TILFILTER, MAILOUT_PLAN, MAILOUT_CRMSEND, MAILSLET_TIL, MAILOUT_PORTION, MAILOUT_RETUR, MAILOUT_SKAB, MAILOUT_SVARHENT, MAILOUT_BRUGIGEN]));   /* 4083 (Chef 2/1): netop de tre kontakter tændt, resten slukket — én forkert værdi vælter prøven */
    var C = [
      { id: "a1", kunde: "Blomsterbutikken", kontaktperson: "Anne Hansen", email: "anne@eksempel.dk", status: "Kunde" },
      { id: "a2", kunde: "Caféen ved Torvet", kontaktperson: "?", email: "cafe@eksempel.dk", status: "Kunde" },
      { id: "a3", kunde: "Skobutikken", kontaktperson: "Ole Virum Pedersen", email: "ole@eksempel.dk", status: "Kunde", source: "Gamle kunder" },
      { id: "a4", kunde: "Uden mail", kontaktperson: "Tom Tom", email: "", status: "Kunde" },
      { id: "a5", kunde: "Marie-Louise Christiansen-Vestergaards Blomster og Gaveartikler ApS", kontaktperson: "Marie-Louise Christiansen-Vestergaard Østergaard", email: "marie-louise.christiansen-vestergaard@meget-langt-domaene-eksempel.dk", status: "Kunde", produkt: "Content HUB, Succesfuld Detaildrift" }];
    for (var i = 0; i < 178; i++) C.push({ id: "b" + i, kunde: "Bycentret " + i, kontaktperson: i % 40 === 0 ? "" : "Bychef " + i, email: "by" + (i % 152) + "@eksempel.dk", status: "Ikke kontaktet", source: "Bychefer", mail_ok: i % 30 !== 0 });
    CUSTOMERS = C;
    CRM_TAGS_LOFTE = Promise.resolve(); CRM_TAGS = [{ id: "a1", tags: ["Bychefer"] }, { id: "a3", tags: ["Gammel kunde"] }, { id: "a4", tags: ["Tomt tag"] }];
    MAILOUT_KLAR = true;
    var kaede = function (t) { var k = { then: function (a, b) { return Promise.resolve({ data: [], error: null }).then(a, b); } }; ["select", "in", "order", "limit", "not", "gte", "is", "ilike", "eq", "update"].forEach(function (m) { k[m] = function () { return k; }; }); return k; };
    sb = Object.assign({}, gl.sb || {}, { from: kaede, functions: { invoke: async function (navn, o) { kald.push({ navn: navn, body: o && o.body }); return { data: { ok: true, sendt: 1, sprunget: {} }, error: null }; } } });
    /* FRISKSTUB (Chef 31/12): basen svarer med prøvens egne kontakter og crm_tags — appen læser et tomt svar med en kopi som »Kunne ikke hentes« (HENTFEJL); skrivninger og andre skemaer går til prøvens egen stub */
    (function () { var fra0 = sb.from; sb.from = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra0.apply(sb, arguments); var kald0 = [], f = {};
      var k = { then: function (a, b) { var skriv = kald0.some(function (x) { return /^(update|insert|upsert|delete)$/.test(x[0]); });
          var d = skriv ? undefined : (t === "contacts" ? JSON.parse(JSON.stringify((typeof CUSTOMERS !== "undefined" && CUSTOMERS) || [])) : (f.skema === "crm_tags" ? [{ svar: JSON.parse(JSON.stringify((typeof CRM_TAGS !== "undefined" && CRM_TAGS) || [])) }] : undefined));
          if (d !== undefined) return Promise.resolve({ data: d, error: null }).then(a, b);
          var c = fra0.call(sb, t); kald0.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "eq", "in", "order", "limit", "not", "gte", "lte", "is", "ilike", "neq", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { kald0.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; });
      return k; }; })();
    /* 1 · slukket */ MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PLAN = false;   /* 4083 er tændt i koden; den slukkede vej prøves stadig */
    mailOutNyArk(); await V(700);
    ok(!document.getElementById("mailoutSoeg") || !document.querySelector(".mailout-tilfelt"), "1 · Til-feltet står, selv om H1 er slukket");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 2 · tændt */
    /* H1ÅBEN (31/12): arket skal stå som Til-felt, også når kontakterne ikke kan hentes (før: de gamle hvem-knapper og et smalt ark, indtil hentningen lykkedes) */
    var fcGl = window.fetchCustomers; window.fetchCustomers = async function () { return []; };
    MAILOUT_CRMSEND = true; MAILOUT_TILFILTER = true; mailOutNyArk(); await V(900);
    var akH = document.querySelector("#arkSlor .ark.mailout-ark");
    ok(!!akH && akH.classList.contains("mailout-h1") && !synlig("#arkChips"), "2 · H1ÅBEN: arket åbner med de gamle hvem-knapper (eller smalt), når kontakterne ikke kan hentes");
    window.fetchCustomers = fcGl; try { arkLuk(true); } catch (e) {} await V(300);
    mailOutNyArk(); await V(900);
    ok(synlig(".mailout-tilfelt") && synlig(".mailout-vaelgcrm") && ren(document.querySelector(".mailout-vaelgcrm").textContent) === "Vælg i CRM", "2 · feltet og »Vælg i CRM« står ikke");
    ok(!synlig("#arkChips") && !document.querySelector("#arkSlor .mailout-grp") && !forslag().length && !synlig("#mailoutHvemK"), "2 · grupper, chips, forslag eller linjen står, før hun skriver");
    /* 3 · hver liste én gang */
    skriv("by"); await V(150);
    var f = forslag(); ok(f.filter(function (x) { return /^Bychefer /.test(x); }).length === 1 && /^Bychefer 179 personer$/.test(f.filter(function (x) { return /^Bychefer /.test(x); })[0] || ""), "3 · »Bychefer« står ikke én gang med kilde og tag samlet: " + JSON.stringify(f));
    skriv("gammel"); await V(150); f = forslag();
    ok(f.filter(function (x) { return /^Gammel kunde /.test(x); }).length === 1 && /^Gammel kunde 1 person$/.test(f[0] || ""), "3 · »Gammel kunde« står ikke én gang: " + JSON.stringify(f));
    skriv("tomt"); await V(150); ok(!forslag().some(function (x) { return /Tomt tag/.test(x); }), "3 · en tom liste vises");
    skriv("content"); await V(150); f = forslag(); ok(f.some(function (x) { return /^Content HUB 1 person$/.test(x); }) && !f.some(function (x) { return /,/.test(x.split(" ")[0]); }), "3 · produktet med komma blev ikke delt: " + JSON.stringify(f));
    ok(f.filter(function (x, j) { return f.indexOf(x) !== j; }).length === 0, "3 · VISDUBLET: et forslag står to gange: " + JSON.stringify(f));   /* VISDUBLET (Chef 1/1) */
    var dv = [{ id: "t_d1", navn: "Dobbelt visning", regler: [{ felt: "produkt", op: "er", vaerdi: "Content HUB" }], kolonner: crmVis().kolonner.slice() }, { id: "t_d2", navn: "Dobbelt visning", regler: [{ felt: "produkt", op: "er", vaerdi: "" }], kolonner: crmVis().kolonner.slice() }]; dv.forEach(function (x) { crmVisListe().push(x); });   /* VISDUBLET (Chef 1/1): samme navn, forskellige regler = begge med antal */
    skriv("dobbelt visning"); await V(150); var fd = forslag().filter(function (x) { return /^Dobbelt visning/.test(x); });
    ok(fd.length === 2 && fd.every(function (x) { return /\d+ i CRM$/.test(x); }) && fd[0] !== fd[1], "3 · VISDUBLET: to visninger med samme navn og forskellige regler står ikke begge med antal: " + JSON.stringify(fd));
    dv.forEach(function (x) { var j = crmVisListe().indexOf(x); if (j >= 0) crmVisListe().splice(j, 1); });
    skriv("content"); await V(150); f = forslag();
    /* 4 · tastatur */
    skriv("ole"); await V(150); f = forslag(); ok(f.length >= 1 && /^Ole Virum Pedersen ole@eksempel\.dk$/.test(f[0]), "4 · personen står ikke med mail i forslagene: " + JSON.stringify(f));
    tast("Enter"); await V(150); ok(JSON.stringify(toks()) === JSON.stringify(["Ole Virum Pedersen"]) && document.activeElement === document.getElementById("mailoutSoeg") && document.getElementById("mailoutSoeg").value === "", "4 · Enter lagde ikke personen i feltet: " + JSON.stringify(toks()));
    skriv("b"); await V(150); var f0 = forslag(); tast("ArrowDown"); await V(80); var on = document.querySelector("#mailoutForslag .mailout-fs.on");
    var onT = function (e) { var d = e ? e.querySelectorAll(".bs3-n, .bs3-s") : []; return e ? ren(d.length ? [].map.call(d, function (x) { return x.textContent; }).join(" ") : e.textContent) : ""; };   /* PILTEKST (Chef 1/1): teksten læses som i forslag() — før »Content HUB1 person« mod »Content HUB 1 person«, så tjekket faldt, selv om pilen flyttede rigtigt (set med rigtige tryk i Chrome for Testing) */
    ok(f0.length > 1 && on && onT(on) === f0[1] && document.getElementById("mailoutSoeg").getAttribute("aria-activedescendant") === on.id, "4 · pil ned flyttede ikke markeringen");
    tast("Escape"); await V(80); ok(document.getElementById("mailoutSoeg").value === "" && !forslag().length && !!document.querySelector("#arkSlor .ark.mailout-ark"), "4 · Escape tømte ikke feltet (eller lukkede arket)");
    tast("Backspace"); await V(150); ok(!toks().length, "4 · Backspace i det tomme felt fjernede ikke den sidste");
    /* 8 · 178 = én brik */
    skriv("bych"); await V(150); tast("Enter"); await V(300);
    ok(JSON.stringify(toks()) === JSON.stringify(["Bychefer · 179"]), "8 · listen står ikke som én brik: " + JSON.stringify(toks()));
    /* 5 · én linje */
    var hk = document.getElementById("mailoutHvemK"), vu = mailOutVurder(mailOutKontakter("udvalgte")), tu = talAf(vu);
    ok(hk && !hk.hidden && ren(hk.textContent) === tu.faar + " får mailen" + (tu.navn ? " · " + tu.navn + " mangler fornavn" : "") + (tu.ikke ? " · " + tu.ikke + " får den ikke" : ""), "5 · linjen under feltet: " + (hk ? ren(hk.textContent) : "ingen"));
    ok(tu.faar + tu.navn + tu.ikke === 179 && (vu.dob || []).concat(vu.ude).some(function (x) { return /Samme mail som/.test(x.grund); }), "5 · tallene går ikke op (SUMMEN), eller samme mail tælles to gange: " + JSON.stringify(tu));
    ok(!synlig("#mailoutIkke"), "5 · »får den ikke« står, før hun trykker");
    hk.click(); await V(200); ok(synlig("#mailoutIkke") && hk.getAttribute("aria-expanded") === "true", "5 · et tryk viste ikke, hvem der ikke får den");
    hk.click(); await V(200); ok(!synlig("#mailoutIkke"), "5 · et nyt tryk skjulte dem ikke");
    var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst");
    ti.value = "Godt nytår"; ti.dispatchEvent(new Event("input", { bubbles: true })); tx.value = "Hej {fornavn},\n\nVi ses i januar."; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(400);
    /* 8 · kanten og spalterne */
    skriv("mar"); await V(150); tast("Enter"); await V(300);
    var lt = [].filter.call(document.querySelectorAll("#mailoutToks .mailout-tok"), function (e) { return /Marie-Louise/.test(e.textContent); })[0], fq = document.querySelector(".mailout-tilfelt").getBoundingClientRect();
    ok(lt && lt.getBoundingClientRect().right <= fq.right + 1 && lt.getBoundingClientRect().left >= fq.left - 1, "8 · det lange navn går ud over feltet");
    var bred = [].filter.call(document.querySelectorAll("#arkSlor .ark.mailout-ark *"), function (e) { var q = e.getBoundingClientRect(); return q.width > 0 && (q.right > W + 1 || q.left < -1); });
    ok(!bred.length, "8 · noget går ud over skærmkanten (" + (bred[0] ? bred[0].className || bred[0].tagName : "") + ")");
    var s1 = document.querySelector(".mailout-del-mailen"), s2 = document.querySelector(".mailout-del-eks");
    var sp2f = [].filter.call((document.querySelector(".mailout-sp2") || { children: [] }).children, function (e) { return !e.hidden && e.getClientRects().length; })[0];   /* FLUGTSPALTE (Chef 1/1): højre spalte har »Modtagere« over »Sådan ser den ud« (FLUGT) — spaltens første synlige del flugter med »Til«, og »Sådan ser den ud« står i højre spalte */
    if (W >= 1100) ok(s1 && s2 && sp2f && s2.closest(".mailout-sp2") && s2.getBoundingClientRect().left >= s1.getBoundingClientRect().right && Math.abs(sp2f.getBoundingClientRect().top - document.querySelector(".mailout-del-til").getBoundingClientRect().top) < 2, "8 · mailen og »Sådan ser den ud« står ikke side om side på computeren");
    else ok(s1 && s2 && s2.getBoundingClientRect().top >= s1.getBoundingClientRect().bottom, "8 · på telefonen står »Sådan ser den ud« ikke under mailen");
    /* 6 · Kun mig */
    skriv("kun"); await V(150); f = forslag(); ok(/^Kun mig/.test(f[0] || ""), "6 · »Kun mig« står ikke som forslag: " + JSON.stringify(f));
    tast("Enter"); await V(300); ok(JSON.stringify(toks()) === JSON.stringify(["Kun mig"]), "6 · »Kun mig« erstattede ikke modtagerne: " + JSON.stringify(toks()));
    var pil = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); ok(pil && ren(pil.textContent) === "Send til mig", "6 · knappen siger ikke »Send til mig«");
    ok(!!document.querySelector("#arkSlor .mailout-proeve"), "6 · »Send en prøve til mig« mangler");
    pil.click(); await V(900); var sendt = kald.filter(function (k) { return k.navn === "mail-outlook" && k.body && !k.body.art; });
    ok(sendt.length === 1 && sendt[0].body.til === "mig" && !(sendt[0].body.kontakter || []).length, "6 · »Kun mig« sendte ikke kun til mig: " + JSON.stringify(sendt.map(function (k) { return k.body.til; })));
    /* 7 · Vælg i CRM og tilbage */
    try { arkLuk(true); } catch (e) {} await V(300); mailOutNyArk(); await V(900);
    skriv("ole"); await V(150); tast("Enter"); await V(200);
    ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst"); ti.value = "Kladden"; tx.value = "Hej {fornavn},\n\nTeksten."; tx.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector(".mailout-vaelgcrm").click(); await V(900);
    ok(!document.querySelector("#arkSlor .ark.mailout-ark"), "7 · »Vælg i CRM« lukkede ikke arket");
    CRM_RK = {}; ["a1", "a2", "b1"].forEach(function (id) { CRM_RK["c:" + id] = { key: "c:" + id, id: id }; }); CRM_VALGT = { "c:a1": true, "c:a2": true, "c:b1": true };
    crmValgtMail(); await V(1200);
    ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst");
    ok(ti && ti.value === "Kladden" && tx && /Teksten\./.test(tx.value), "7 · kladden kom ikke tilbage: " + JSON.stringify(ti && ti.value));
    ok(JSON.stringify(toks()) === JSON.stringify(["Ole Virum Pedersen", "Anne Hansen", "Caféen ved Torvet", "Bychef 1"]), "7 · modtagerne fra før og fra CRM: " + JSON.stringify(toks()));
    try { arkLuk(true); } catch (e) {}
    /* 9 · HENTFEJL (Chef 31/12): aldrig til flere fra en gammel kopi; »Kunne ikke hentes.« og »Prøv igen« (husets ord fra FORSIDETOM); stub, intet rigtigt sendes */
    var fc9 = window.fetchCustomers, C9 = CUSTOMERS, T9 = CRM_TAGS, kontaktSvar = null, tagSvar = null, fra = sb.from;
    var kaede9 = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra(t); var f = {}, kk = [];
      var k = { then: function (a, b) { if (t === "contacts" && kontaktSvar) return Promise.resolve(kontaktSvar).then(a, b);
          if (t === "skema_svar" && f.skema === "crm_tags" && tagSvar) return Promise.resolve({ data: [{ svar: JSON.parse(JSON.stringify(tagSvar)) }], error: null }).then(a, b);
          var c = fra(t); kk.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "order", "eq", "in", "limit"].forEach(function (m) { k[m] = function () { kk.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; }); return k; };
    sb.from = kaede9;
    var hf = function () { return synlig("#mailoutHentFejl") ? ren(document.getElementById("mailoutHentFejl").textContent) : ""; };
    var knap = function () { return document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); };
    var fyld = function () { var a = document.getElementById("arkTitel"), b = document.getElementById("arkTekst"); a.value = "Nyhed"; b.value = "Hej alle,\n\nTeksten."; b.dispatchEvent(new Event("input", { bubbles: true })); };
    var vaelg = function (tok) { MAILOUT_TOK = tok; mailOutTilSync(); mailOutUdvTegn(); };
    var modt = function () { return mailOutModtagere().map(function (c) { return String(c.id); }).sort().join(","); };
    var sendtNu = function (n0) { return kald.slice(n0).filter(function (k) { return k.navn === "mail-outlook" && k.body && !k.body.art; }); };
    var X = function (id, navn) { return { id: id, kunde: "Butik " + id, kontaktperson: navn, email: id + "@eksempel.dk", status: "Kunde", created_at: "2026-12-01" }; };
    var tre = function () { return [X("x1", "Anna Lund"), X("x2", "Bo Hansen"), X("x3", "Carl Holm")]; };
    var fejlSvar = { data: null, error: { message: "netværksfejl" } };
    /* (a) kaldet fejler, ingen kontakter */
    window.fetchCustomers = async function () { throw new Error("intet net"); };
    CUSTOMERS = []; mailOutNyArk(); await V(900);
    ok(/^Kunne ikke hentes\. ?Prøv igen$/.test(hf()), "9a · kaldet fejlede, ingen kontakter: arket siger ikke »Kunne ikke hentes.« med »Prøv igen«: " + JSON.stringify(hf()));
    try { arkLuk(true); } catch (e) {} await V(300); window.fetchCustomers = fc9;
    /* (b) basen svarer med fejl, gammel kopi med en slettet person, flere valgt: Send sender intet; én modtager må sendes */
    CUSTOMERS = tre(); kontaktSvar = fejlSvar;
    mailOutNyArk(); await V(900); fyld(); vaelg([{ a: "liste", v: "Testliste", ids: ["x1", "x2", "x3"] }]); await V(300);
    var n0 = kald.length; ok(knap() && knap().disabled && ren(knap().textContent) === "Kunne ikke hentes", "9b · Send er ikke slået fra med »Kunne ikke hentes«: " + JSON.stringify(knap() && knap().textContent));
    ok(/^Kunne ikke hentes/.test(hf()), "9b · linjen »Kunne ikke hentes.« mangler ved den gamle kopi");
    try { knap().disabled = false; knap().click(); } catch (e) {} await V(900);
    ok(!sendtNu(n0).length, "9b · der blev sendt til flere fra en gammel kopi");
    vaelg([{ a: "person", id: "x1" }]); await V(300); ok(knap() && !knap().disabled && ren(knap().textContent) === "Send til 1", "9b · til én modtager skal Send virke: " + JSON.stringify(knap() && knap().textContent));
    /* (c) »Prøv igen« lykkes: den slettede (x2) er væk, antallet er rigtigt, og Send går til de to */
    vaelg([{ a: "liste", v: "Testliste", ids: ["x1", "x2", "x3"] }]); await V(200);
    kontaktSvar = { data: [X("x1", "Anna Lund"), X("x3", "Carl Holm")], error: null };
    var pi = document.querySelector("#mailoutHentFejl .mailout-hentigen"); ok(!!pi, "9c · »Prøv igen« mangler"); if (pi) pi.click(); await V(900);
    ok(!hf(), "9c · »Kunne ikke hentes.« står stadig, efter at hentningen lykkedes");
    ok(knap() && !knap().disabled && ren(knap().textContent) === "Send til 2", "9c · knappen siger ikke »Send til 2«: " + JSON.stringify(knap() && knap().textContent));
    ok(modt() === "x1,x3", "9c · den slettede er ikke ude af valget: " + modt());
    n0 = kald.length; knap().click(); await V(900); var s9 = sendtNu(n0);
    ok(s9.length === 1 && JSON.stringify((s9[0].body.kontakter || []).map(String).sort()) === JSON.stringify(["x1", "x3"]), "9c · Send gik ikke til de to: " + JSON.stringify(s9.map(function (k) { return k.body.kontakter; })));
    try { arkLuk(true); } catch (e) {} await V(300);
    /* (d) tom, men vellykket, og kopien er også tom: ingen fejlbesked */
    CUSTOMERS = []; kontaktSvar = { data: [], error: null }; mailOutNyArk(); await V(900);
    ok(!hf(), "9d · en tom hentning med en tom kopi gav en fejlbesked: " + JSON.stringify(hf()));
    try { arkLuk(true); } catch (e) {} await V(300);
    /* (e) tomt svar med en gammel kopi (udløbet login: adgangsreglerne skjuler rækkerne uden fejl): »Kunne ikke hentes«, Send sender intet */
    CUSTOMERS = tre(); kontaktSvar = { data: [], error: null }; mailOutNyArk(); await V(900); fyld(); vaelg([{ a: "liste", v: "Testliste", ids: ["x1", "x2", "x3"] }]); await V(300);
    ok(/^Kunne ikke hentes/.test(hf()) && knap() && knap().disabled, "9e · et tomt svar med en gammel kopi talte som frisk: " + JSON.stringify([hf(), knap() && knap().textContent]));
    n0 = kald.length; try { knap().disabled = false; knap().click(); } catch (e) {} await V(900); ok(!sendtNu(n0).length, "9e · der blev sendt til flere efter et tomt svar med en gammel kopi");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* (f) et tag fjernet i en anden fane: personen er ude af listen og tallet · (g) selv valgt person bliver */
    CUSTOMERS = tre(); CRM_TAGS = [{ id: "x2", tags: ["Testtag"] }, { id: "x3", tags: ["Testtag"] }]; kontaktSvar = fejlSvar; tagSvar = null;
    mailOutNyArk(); await V(900); fyld(); vaelg([{ a: "liste", v: "Testtag", ids: ["x2", "x3"], r: { l: "Testtag" } }, { a: "person", id: "x1" }]); await V(300);
    ok(modt() === "x1,x2,x3", "9f · forudsætningen: tre valgt fra den gamle kopi: " + modt());
    kontaktSvar = { data: tre(), error: null }; tagSvar = [{ id: "x2", tags: ["Testtag"] }];
    pi = document.querySelector("#mailoutHentFejl .mailout-hentigen"); if (pi) pi.click(); await V(900);
    ok(modt() === "x1,x2", "9f · x3 er ikke ude, efter at tagget blev fjernet i en anden fane (eller x1, som hun selv valgte, røg ud): " + modt());
    ok(knap() && !knap().disabled && ren(knap().textContent) === "Send til 2", "9f · tallet på knappen fulgte ikke med: " + JSON.stringify(knap() && knap().textContent));
    ok(JSON.stringify(toks()) === JSON.stringify(["Testtag · 1", "Anna Lund"]), "9g · listen og den selv valgte: " + JSON.stringify(toks()));
    try { arkLuk(true); } catch (e) {}
    sb.from = fra; window.fetchCustomers = fc9; CUSTOMERS = C9; CRM_TAGS = T9; kontaktSvar = null; tagSvar = null;
    /* 10 · BILLEDFUND (billedet til Chef 31/12, 1200): linjen under Til bliver i sin spalte · et navn uden fornavn deles aldrig midt i et ord · 0 får mailen = Send er slået fra */
    var lang = [{ id: "h1", kunde: "Handelsstandsforeningen Sønderborg 13", kontaktperson: "", email: "bychef.soenderborg13@eksempel.dk", status: "Kunde" }, { id: "h2", kunde: "Handelsstandsforeningen Fredericia 14", kontaktperson: "", email: "bychef.fredericia14@eksempel.dk", status: "Kunde" }];
    CUSTOMERS = C9.concat(lang); mailOutNyArk(); await V(900); fyld();
    vaelg([{ a: "liste", v: "Alle her", ids: CUSTOMERS.map(function (c) { return String(c.id); }) }]); MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(400);
    var tilFl = document.querySelector(".mailout-del-til"), hk10 = document.getElementById("mailoutHvemK");
    ok(tilFl && hk10 && hk10.getBoundingClientRect().right <= tilFl.getBoundingClientRect().right + 1, "10 · linjen under Til løber ud af sin spalte: " + (hk10 ? Math.round(hk10.getBoundingClientRect().right) : "?") + " > " + (tilFl ? Math.round(tilFl.getBoundingClientRect().right) : "?"));
    var delt = []; [].forEach.call(document.querySelectorAll(".mailout-navn-fl .bs3-n"), function (e) { var tn = e.firstChild; if (!tn || tn.nodeType !== 3) return; var re = /\S+/g, m; while ((m = re.exec(tn.textContent))) { var r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); var ys = {}; [].forEach.call(r.getClientRects(), function (q) { if (q.width > 1) ys[Math.round(q.top)] = 1; }); if (Object.keys(ys).length > 1) delt.push(m[0]); } });
    ok(!delt.length, "10 · et navn er delt midt i et ord: " + delt.slice(0, 3).join(", "));
    vaelg([{ a: "person", id: "a4" }]); await V(300); ok(knap() && knap().disabled, "10 · 0 får mailen, men Send er ikke slået fra: " + JSON.stringify(knap() && knap().textContent));
    try { arkLuk(true); } catch (e) {} MAILOUT_DETALJE = false; CUSTOMERS = C9;
    /* 11 · CHEFS OTTE (billederne ved 1200, 31/12): Enter i tomt felt vælger 0, »Alle« nederst · summen går op · tre linjer · navnerækker ≤ 56 px, 5 + »Vis alle«, Enter går videre · ingen versaler · »Til« flugter med højre spalte · ingen tom linje under brikkerne · ved 0 intet eksempel · Send ses ved 1200 × 800 */
    var P11 = function (id, kunde, kp, mail, x) { var c = { id: id, kunde: kunde, kontaktperson: kp, email: mail, status: "Kunde" }; for (var k in (x || {})) c[k] = x[k]; return c; };
    var C11 = ["Handelsstandsforeningen Sønderborg 13", "Handelsstandsforeningen Fredericia 14", "Byforeningen Ribe", "Handel i Vejle", "Kolding City", "Aabenraa Handel", "Tønder Erhverv"].map(function (k, i) { return P11("n" + (i + 1), k, "", "bychef.lang.adresse.n" + (i + 1) + "@handelsstandsforening-eksempel.dk", { by: ["Sønderborg", "Fredericia", "Ribe", "Vejle", "Kolding", "Aabenraa", "Tønder"][i] }); })
      .concat([P11("f1", "Butik F1", "Anna Lund", "f1@eksempel.dk"), P11("f2", "Butik F2", "Bo Hansen", "f2@eksempel.dk"), P11("d1", "Butik D1", "Lise Lund", "f1@eksempel.dk"), P11("u1", "Butik U1", "Ulla Berg", ""), P11("j1", "Butik J1", "Jens Kold", "j1@eksempel.dk", { mail_ok: false })]);
    var alleV = { id: "t11_alle", navn: "Alle", regler: [], kolonner: crmVis().kolonner.slice() }; crmVisListe().push(alleV);   /* VISLISTE (Chef 1/1): uden gemte visninger er CRM_VISNINGER null — appen bruger da sin egen liste (crmVisListe) */
    CUSTOMERS = C11; mailOutNyArk(); await V(900);
    var p11 = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"), eo11 = document.querySelector("#arkSlor .mailout-del-eks"), eh11 = eo11 && eo11.querySelector(".mailout-del-o");
    ok(p11 && p11.disabled, "11.0 · SENDTOM: Send er ikke slået fra, før der er valgt nogen: " + (p11 ? ren(p11.textContent) + " disabled=" + p11.disabled : "ingen knap"));
    ok(eo11 && !eo11.hidden && eo11.getBoundingClientRect().height > 20 && eh11 && ren(eh11.textContent) === "Sådan ser den ud hos Ida", "11.0 · TOMHØJRE: mailen står ikke til højre som hos Ida, før der er valgt nogen: " + (eh11 ? ren(eh11.textContent) : "") + (eo11 && eo11.hidden ? " (skjult)" : ""));
    var i11 = document.getElementById("mailoutSoeg"); i11.focus(); i11.click(); await V(400);
    var f11 = forslag(), on11 = document.querySelectorAll('#mailoutForslag .mailout-fs.on, #mailoutForslag .mailout-fs[aria-selected="true"]').length;
    ok(f11.length > 1 && !on11 && !i11.getAttribute("aria-activedescendant"), "11.1 · et forslag er markeret i det tomme felt: " + on11 + " / " + JSON.stringify(f11).slice(0, 200));
    ok(f11.length > 1 && /^Alle /.test(f11[f11.length - 1]) && f11.filter(function (x) { return /^Alle /.test(x); }).length === 1, "11.1 · »Alle« står ikke nederst: " + JSON.stringify(f11).slice(0, 300));
    tast("Enter"); await V(300); ok(!MAILOUT_TOK.length && !toks().length, "11.1 · Enter i det tomme felt valgte: " + JSON.stringify(toks()));
    tast("ArrowDown"); await V(100); ok(document.querySelectorAll("#mailoutForslag .mailout-fs.on").length === 1, "11.1 · pil ned markerer ikke det første forslag");
    document.getElementById("mailoutSoeg").focus(); tast("Escape"); await V(300); ok(!!document.querySelector("#arkSlor .mailout-ark") && !document.querySelectorAll("#mailoutForslag .mailout-fs").length, "11.1 · Escape i Til lukkede ikke kun forslagene");   /* rigtige tryk 1/1: Escape lukker forslagene, arket bliver */
    var tx11 = document.getElementById("arkTekst"), ti11 = document.getElementById("arkTitel"); ti11.value = "Nyhed"; tx11.value = "Hej {fornavn},\n\nTeksten."; tx11.dispatchEvent(new Event("input", { bubbles: true }));
    vaelg([{ a: "liste", v: "Liste A", ids: ["n1", "n2", "n3", "n4", "n5", "n6", "n7", "f1"] }, { a: "liste", v: "Liste B", ids: ["f2", "d1", "u1", "j1"] }]); MAILOUT_DETALJE = false; mailOutUdvTegn(); await V(400);
    var v11 = mailOutVurder(mailOutKontakter("udvalgte")), t11 = talAf(v11), hk11 = document.getElementById("mailoutHvemK");
    ok(t11.faar + t11.navn + t11.ikke === 12 && ren(hk11.textContent) === "2 får mailen · 7 mangler fornavn · 3 får den ikke", "11.2 · summen går ikke op: " + JSON.stringify(t11) + " / " + ren(hk11.textContent));
    var mo11 = document.getElementById("mailoutModt"), ml11 = mo11 && mo11.querySelector(".mailout-modt-l"), mr11 = [].slice.call(document.querySelectorAll("#mailoutModt .mailout-modt-fl")), nr11 = [].slice.call(document.querySelectorAll("#mailoutCrm .mailout-navn-fl"));
    ok(mo11 && mr11.length === 2 && !/får mailen/.test(ren(mo11.textContent)), "11.5 · »får mailen« står også under »Modtagere«: " + (mo11 ? ren(mo11.textContent).slice(0, 80) : "ingen liste"));
    var stil = function (e) { var c = getComputedStyle(e); return [c.borderTopLeftRadius, c.borderTopWidth + " " + c.borderTopColor, c.boxShadow].join(" | "); };
    ok(mr11.length && nr11.length && mr11.every(function (e) { return stil(e) === stil(nr11[0]); }), "11.5 · ÉN FLISE: rækkerne under »Modtagere« ser ikke ud som under »Mangler fornavn«: " + (mr11[0] ? stil(mr11[0]) : "") + " ≠ " + (nr11[0] ? stil(nr11[0]) : ""));
    if (ml11 && mr11[0]) { var lr = ml11.getBoundingClientRect(), rr = mr11[0].getBoundingClientRect(), rl = mr11[mr11.length - 1].getBoundingClientRect(), bx11 = ml11.closest(".mailout-del-fl"), br = bx11 ? bx11.getBoundingClientRect() : null, bk = bx11 ? parseFloat(getComputedStyle(bx11).borderTopWidth) || 0 : 0;
      ok(rr.left - lr.left >= 16 && lr.right - rr.right >= 16 && lr.bottom - rl.bottom >= 16 && rr.top - lr.top >= 8, "11.5 · SKYGGELUFT: rullelisten skærer skyggen af (venstre " + Math.round(rr.left - lr.left) + ", højre " + Math.round(lr.right - rr.right) + ", under " + Math.round(lr.bottom - rl.bottom) + ", over " + Math.round(rr.top - lr.top) + " px)");
      /* INDE I BOKSEN (Chef 1/1): listens kasse, og dermed rullebjælken, ligger inden for boksens ramme */
      ok(br && lr.left >= br.left + bk - 0.5 && lr.right <= br.right - bk + 0.5 && lr.top >= br.top + bk - 0.5 && lr.bottom <= br.bottom - bk + 0.5, "11.5 · INDE I BOKSEN: rullelisten stikker ud over boksens ramme (venstre " + (br ? Math.round(lr.left - br.left) : "?") + ", højre " + (br ? Math.round(br.right - lr.right) : "?") + ", over " + (br ? Math.round(lr.top - br.top) : "?") + ", under " + (br ? Math.round(br.bottom - lr.bottom) : "?") + " px)");
      /* HELT FREM: med en lav liste, så den skal rulles, kan den nederste række rulles helt frem inden for listens synlige kasse */
      ml11.style.maxHeight = "90px"; await V(100); ml11.scrollTop = ml11.scrollHeight; await V(150);
      var lr2 = ml11.getBoundingClientRect(), rl2 = mr11[mr11.length - 1].getBoundingClientRect(), rul = ml11.scrollHeight > ml11.clientHeight + 1;
      ok(rul && rl2.bottom <= lr2.bottom - 8 && rl2.top >= lr2.top && Math.abs(ml11.scrollHeight - ml11.clientHeight - ml11.scrollTop) <= 1, "11.5 · HELT FREM: den nederste række kan ikke rulles helt frem (ruller " + rul + ", række-bund " + Math.round(rl2.bottom) + ", liste-bund " + Math.round(lr2.bottom) + ")");
      ml11.style.maxHeight = ""; ml11.scrollTop = 0; await V(100); }
    if (W >= 600) { var kol = function (sel) { var x = nr11.map(function (e) { var q = e.querySelector(sel); return q ? Math.round(q.getBoundingClientRect().left) : -1; }); return Math.max.apply(null, x) - Math.min.apply(null, x); }; ok(nr11.length === 5 && kol(".mailout-navn-felt") <= 1 && kol(".mailout-navn-gem") <= 1, "11.5 · FASTE KOLONNER: »Fornavn« og »Gem« starter ikke samme sted (" + kol(".mailout-navn-felt") + " / " + kol(".mailout-navn-gem") + " px)"); }
    var lF = hk11.querySelector(".mailout-tal-faar"), lN = hk11.querySelector(".mailout-tal-navn"), lI = hk11.querySelector(".mailout-tal-ikke"), cs = function (e) { return e ? getComputedStyle(e) : {}; }, rod = "rgb(252, 36, 4)";
    ok(lF && lN && lI && parseFloat(cs(lF).fontSize) > parseFloat(cs(lN).fontSize) && parseFloat(cs(lF).fontSize) > parseFloat(cs(lI).fontSize) && cs(lN).color === rod && cs(lF).color !== rod && cs(lI).color !== rod && lN.getBoundingClientRect().top >= lF.getBoundingClientRect().bottom - 1 && lI.getBoundingClientRect().top >= lN.getBoundingClientRect().bottom - 1, "11.3 · ikke tre linjer med »får mailen« størst og kun »mangler fornavn« rød");
    ok(!synlig("#mailoutIkke"), "11.3 · »får den ikke« er ikke foldet");
    lI.click(); await V(300); var ik11 = [].map.call(document.querySelectorAll("#mailoutIkke .mailout-crm-fl .bs3-s"), function (e) { return ren(e.textContent); });
    ok(ik11.length === 3 && ik11.some(function (x) { return /Samme mail som Anna Lund/.test(x); }) && ik11.some(function (x) { return /Mangler en mail/.test(x); }) && ik11.some(function (x) { return /Har sagt nej til mails/.test(x); }), "11.3 · »får den ikke« viser ikke grunden ved hver: " + JSON.stringify(ik11));
    var nr = document.querySelectorAll("#mailoutCrm .mailout-navn-fl"), va = document.querySelector("#mailoutCrm .mailout-navn-alle");
    ok(nr.length === 5 && va && ren(va.textContent) === "Vis alle 7", "11.4 · ikke 5 navne og »Vis alle 7«: " + nr.length + " / " + (va ? ren(va.textContent) : "ingen"));
    if (W >= 1100) { var hoej = [].map.call(nr, function (e) { return Math.round(e.getBoundingClientRect().height); }); ok(hoej.every(function (h) { return h <= 56; }), "11.4 · en navnerække er over 56 px: " + JSON.stringify(hoej)); }
    var byer = [].map.call(nr, function (e) { var b = e.querySelector(".mailout-navn-by"), q = b && b.getBoundingClientRect(), r = e.getBoundingClientRect(); return !!b && b.scrollWidth <= b.clientWidth + 1 && q.width > 0 && q.right <= r.right; });
    var crmB = document.getElementById("mailoutCrm"), crmR = crmB ? crmB.getBoundingClientRect().right : 0, ud = [].filter.call(document.querySelectorAll("#mailoutCrm .mailout-navn-fl, #mailoutCrm .mailout-navn-fl *"), function (e) { var r = e.getBoundingClientRect(); return r.width && r.right > crmR + 1; }); ok(crmB && !ud.length, "11.4 · en navnerække (felt, Gem eller ✕) går ud over Til-boksen ind i højre spalte: " + (ud[0] ? (ud[0].className || ud[0].tagName) + " " + Math.round(ud[0].getBoundingClientRect().right) + " > " + Math.round(crmR) : ""));
    var mx = [].map.call(document.querySelectorAll("#mailoutModt .mailout-modt-fl"), function (r) { var x = r.querySelector(".mailout-modt-x"); return x ? Math.round(r.getBoundingClientRect().right - x.getBoundingClientRect().right) : -1; }); ok(mx.length && mx.every(function (d) { return d >= 0 && d <= 24; }), "11.4 · ✕ under »Modtagere« står ikke ude ved højre kant i hver række: " + JSON.stringify(mx));
    ok(byer.length === 5 && byer.every(Boolean), "11.4 · byen står ikke hel i navnerækken: " + JSON.stringify(byer));
    var vers = [].filter.call(document.querySelectorAll("#mailoutCrm .mailout-crm-o, #arkSlor .mailout-ark .mailout-del-o"), function (e) { var c = getComputedStyle(e); return c.textTransform === "uppercase" || (c.letterSpacing !== "normal" && parseFloat(c.letterSpacing) > 0.2); });
    ok(!vers.length, "11.5 · etiketter i versaler: " + vers.map(function (e) { return ren(e.textContent); }).join(", "));
    var sb11 = sb; sb = null; var nf = document.querySelector('#mailoutCrm .mailout-navn-fl[data-id="n1"] .mailout-navn-felt'); nf.focus(); nf.value = "Maria"; nf.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); await V(400); sb = sb11;
    var ae = document.activeElement, aeR = ae && ae.closest ? ae.closest(".mailout-navn-fl") : null;
    var n1c = (CUSTOMERS || []).filter(function (c) { return String(c.id) === "n1"; })[0] || {};   /* den friske hentning lægger en ny liste i CUSTOMERS */
    ok(n1c.kontaktperson === "Maria" && ae && ae.classList.contains("mailout-navn-felt") && aeR && aeR.getAttribute("data-id") === "n2", "11.4 · Enter gemte ikke og gik ikke til næste felt: " + JSON.stringify(n1c.kontaktperson) + " / " + (aeR ? aeR.getAttribute("data-id") : (ae && ae.tagName)));
    ok(ren(hk11.textContent) === "3 får mailen · 6 mangler fornavn · 3 får den ikke", "11.2 · tallene fulgte ikke med navnet: " + ren(hk11.textContent));
    if (W >= 1100) {
      var o1 = document.querySelector(".mailout-del-til .mailout-del-o"), o2 = [].filter.call(document.querySelectorAll(".mailout-sp2 > .mailout-del"), function (e) { return !e.hidden; })[0], o2o = o2 && o2.querySelector(".mailout-del-o");
      ok(o1 && o2o && Math.abs(o1.getBoundingClientRect().top - o2o.getBoundingClientRect().top) < 1 && Math.abs(o1.parentNode.querySelector(".mailout-del-fl").getBoundingClientRect().top - o2.querySelector(".mailout-del-fl").getBoundingClientRect().top) < 1, "11.6 · »Til« og højre spalte flugter ikke: " + (o1 && o2o ? Math.round(o1.getBoundingClientRect().top) + " / " + Math.round(o2o.getBoundingClientRect().top) : "?"));
      var ak11 = document.querySelector("#arkSlor .ark.mailout-ark"); ak11.scrollTop = 0; await V(200);
      var sy = function (e) { if (!e) return false; var q = e.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return q.top >= 0 && q.bottom <= innerHeight && !!h && (h === e || e.contains(h)); };
      ok(sy(knap()) && sy(document.querySelector("#arkSlor .mailout-ark .mailout-proeve")), "11.9 · Send og »Send en prøve til mig« ses ikke uden at rulle ved " + W + " × " + innerHeight);
    }
    var tk = document.querySelectorAll("#mailoutToks .mailout-tok-t"), tkl = tk.length && tk[tk.length - 1].parentNode.getBoundingClientRect(), iq = document.getElementById("mailoutSoeg").getBoundingClientRect();
    ok(tk.length === 2 && Math.abs((iq.top + iq.height / 2) - (tkl.top + tkl.height / 2)) < 8, "11.7 · tom linje under brikkerne: feltet står på en ny linje");
    vaelg([{ a: "person", id: "u1" }]); await V(400);
    ok(!synlig("#mailoutEks") && !document.querySelector("#arkSlor .mailout-del-eks:not([hidden])"), "11.8 · ved 0, der får mailen, står »Sådan ser den ud hos …« stadig");
    try { arkLuk(true); } catch (e) {} MAILOUT_DETALJE = false; MAILOUT_NAVN_ALLE = false; CUSTOMERS = C9; var ai = crmVisListe().indexOf(alleV); if (ai >= 0) crmVisListe().splice(ai, 1);
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; arkLuk(true); } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.C; CRM_TAGS = gl.T; CRM_TAGS_LOFTE = gl.TL; CRM_RK = gl.RK; CRM_VALGT = gl.VA; try { MAILOUT_KLAR = gl.KLAR; MAILOUT_KLADDE = null; } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE TILFELT FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE TILFELT FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE TILFELT OK " + W + ": " + tjek + " tjek");
}, 2500);
