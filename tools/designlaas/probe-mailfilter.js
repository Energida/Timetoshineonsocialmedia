/* MAILFILTER · modtagerne i Ny mail filtreres med CRM's egen filterdel (Ida 30/12 via Chef: »hvis jeg for eksempel gerne ville sende til alle bychefer i Nordjylland,
   så har jeg ingen chance for det via mails«) + FORNAVNSTOP + DOBBELT. Kun med MAILOUT_CRMSEND tændt i prøven; opdigtede kontakter; intet gemmes, intet sendes.
   1 · »alle bychefer i Nordjylland« på fire tryk (Bychefer i Til, + Filtrér, Region, Nordjylland) → 22 får mailen; listen viser navn, forening, region og mail; 3 uden mail står for sig
   2 · samme kode som CRM: »Eller« ved to regioner (FILTERELLER), CRM's visninger gemmes ikke, CRM's aktive visning er uændret, og kilden slippes, når boksen lukkes
   3 · hendes visninger kan vælges i Til · 4 · Syddanmark med {fornavn}: 10 mangler fornavn → der kan ikke sendes (heller ikke prøven); navnet skrives dér eller de tages ud
   5 · uden {fornavn} stopper intet · 6 · dobbelt: samme mail på to kort (der sendes én), samme fulde navn med to adresser (é/e, store/små), samme fornavn alene er ikke dobbelt,
       én fik mailen i går → valgt fra · 7 · et fornavn, der ikke ligner et navn, vises, men stopper ikke · 8 · en modtager kan tages ud af listen
   9–13 · v8-vejen (MAILOUT_PORTION slukket): Enter, dobbelttryk, navn slettet imens, over 40 før tryk, afbrudt efter 5 af 22 vælger de 5 fra
   14 · friske kontakter, når siden kommer frem igen, uden at det valgte forsvinder · 15 · skabelontekst uden mellemrumsforskelle = valgt fra; kun samme emne = vist */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var klik = async function (el) { if (!el) return false; var q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 };
    var mal = document.elementFromPoint(x, y) || el; mal.dispatchEvent(new PointerEvent("pointerdown", o)); mal.dispatchEvent(new MouseEvent("mousedown", o)); await V(40); mal.dispatchEvent(new PointerEvent("pointerup", o)); mal.dispatchEvent(new MouseEvent("mouseup", o)); mal.dispatchEvent(new MouseEvent("click", o)); return true; };
  var gl = { sb: sb, C: CUSTOMERS, KLAR: MAILOUT_KLAR, D: MAILOUT_DATA, TL: CRM_TAGS_LOFTE, T: CRM_TAGS, E: JSON.stringify(CRM_EGNE_FELTER || {}), K: JSON.stringify(CRM_KOLCFG || {}), VIS: CRM_VISNINGER, CHIP: BS_KUNDE_CHIP, G: window.vaneGemRow };
  var kald = [], opd = [], gemt = null, tryk = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    if (typeof mailOutFilterNy !== "function") throw new Error("filteret er ikke bygget i Ny mail");
    window.vaneGemRow = async function (sk, val) { if (sk === "crm_visninger") gemt = JSON.stringify(val); return true; }; try { vaneGemRow = window.vaneGemRow; } catch (e) {}
    try { (window.VANE_LAEST = window.VANE_LAEST || {}).crm_visninger = true; } catch (e) {}
    var REG = [["Nordjylland", 25, 3, 0], ["Midtjylland", 12, 0, 0], ["Syddanmark", 31, 0, 10]], C = [], TG = [], nr = 0, NAVNE = ["Mette Bach", "Lars Holm", "Sanne Krog", "Jens Lund", "Pia Dahl", "Henrik Bo", "Louise Ry", "Søren Vad", "Camilla Ask", "Morten Ege"];
    CRM_KOLCFG.egne = (CRM_KOLCFG.egne || []).filter(function (e) { return e.k !== "x_bregion"; }).concat([{ k: "x_bregion", n: "Region" }]);
    REG.forEach(function (R) { for (var i = 0; i < R[1]; i++) { var id = "mf" + (nr++), udenMail = i < R[2], udenNavn = i >= R[1] - R[3];
      C.push({ id: id, kunde: "Handelsforeningen " + R[0] + " " + i, kontaktperson: udenNavn ? "" : NAVNE[nr % 10] + " " + nr, email: udenMail ? "" : id + "@eksempel.invalid", status: "Ikke kontaktet", source: "Bychefer", mail_ok: true });
      CRM_EGNE_FELTER["c:" + id] = { x_bregion: R[0] }; TG.push({ id: id, tags: ["Bychefer"] }); } });
    for (var j = 0; j < 5; j++) { var id5 = "mfk" + j; C.push({ id: id5, kunde: "Butik Nord " + j, kontaktperson: "Anne Nord " + j, email: id5 + "@eksempel.invalid", status: "Kunde", source: "Stripe" }); CRM_EGNE_FELTER["c:" + id5] = { x_bregion: "Nordjylland" }; }
    CUSTOMERS = C; CRM_TAGS = TG; CRM_TAGS_LOFTE = Promise.resolve(); MAILOUT_KLAR = true; MAILOUT_TILFILTER = true; CRM_RK = {};
    var visFoer = crmVisAktiv().id;
    CRM_VISNINGER = { gemt: true, liste: JSON.parse(JSON.stringify(crmVisListe())).filter(function (x) { return x.id !== "mf_vis"; }).concat([{ id: "mf_vis", navn: "Nordjyske bychefer", regler: [{ felt: "tags", op: "er", vaerdi: "Bychefer" }, { felt: "x_bregion", op: "er", vaerdi: "Nordjylland" }], kolonner: crmVis().kolonner.slice() }]) };
    var visJson = JSON.stringify(CRM_VISNINGER);
    var kaede = function (t) { var q = { _op: "sel", _v: null }; ["select", "eq", "in", "order", "limit", "not", "gte", "is", "ilike", "maybeSingle"].forEach(function (m) { q[m] = function () { return q; }; });
      q.update = function (x) { q._op = "upd"; q._v = x; opd.push({ t: t, v: x }); return q; }; q.insert = function (x) { q._op = "ins"; return q; };
      q.then = function (a, b) { return Promise.resolve({ data: q._op === "upd" ? [{ id: "x" }] : [], error: null }).then(a, b); }; return q; };
    sb = Object.assign({}, gl.sb || {}, { from: kaede, functions: { invoke: async function (n, o) { kald.push((o && o.body) || {}); return { data: { ok: true, mail_id: "x", i_alt: 0, sendt: 0, venter: 0, fejl: 0, uvis: [] }, error: null }; } } });
    /* FRISKSTUB (Chef 31/12): basen svarer med prøvens egne kontakter og crm_tags — appen læser et tomt svar med en kopi som »Kunne ikke hentes« (HENTFEJL); skrivninger og andre skemaer går til prøvens egen stub */
    (function () { var fra0 = sb.from; sb.from = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra0.apply(sb, arguments); var kald0 = [], f = {};
      var k = { then: function (a, b) { var skriv = kald0.some(function (x) { return /^(update|insert|upsert|delete)$/.test(x[0]); });
          var d = skriv ? undefined : (t === "contacts" ? JSON.parse(JSON.stringify((typeof CUSTOMERS !== "undefined" && CUSTOMERS) || [])) : (f.skema === "crm_tags" ? [{ svar: JSON.parse(JSON.stringify((typeof CRM_TAGS !== "undefined" && CRM_TAGS) || [])) }] : undefined));
          if (d !== undefined) return Promise.resolve({ data: d, error: null }).then(a, b);
          var c = fra0.call(sb, t); kald0.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "eq", "in", "order", "limit", "not", "gte", "lte", "is", "ilike", "neq", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { kald0.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; });
      return k; }; })();
    MAILOUT_DATA = { mails: [], spor: [], sig: [] };
    mailOutNyArk(); await V(900);
    var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst");
    ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses i januar."; tx.dispatchEvent(new Event("input", { bubbles: true }));
    var hvem = function () { return ren((document.getElementById("mailoutHvem") || {}).textContent); };
    var pille = function () { return document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); };
    /* 1 · fire tryk */
    var inp = document.getElementById("mailoutSoeg"); inp.focus(); inp.value = "bych"; inp.dispatchEvent(new Event("input", { bubbles: true })); await V(250);
    var fs = [].filter.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (b) { return /^Bychefer/.test(ren(b.textContent)); })[0];
    ok(!!fs, "1 · »Bychefer« står ikke i forslagene"); await klik(fs); tryk++; await V(300);
    await klik(document.querySelector("#mailoutFl .crm2-plusf")); tryk++; await V(700);
    var felt = [].filter.call(document.querySelectorAll("#crmPop .crm2-it-tekst"), function (b) { return ren(b.textContent) === "Region"; })[0];
    ok(!!felt, "1 · feltlisten med »Region« åbnede ikke ved »+ Filtrér«"); await klik(felt); tryk++; await V(400);
    var vv = document.querySelector('#crmPop .crm2-it[data-v="Nordjylland"]'); ok(!!vv, "1 · »Nordjylland« står ikke blandt værdierne"); await klik(vv); tryk++; await V(500);
    ok(tryk === 4 && /^22 får mailen · 3 får den ikke$/.test(hvem()), "1 · »alle bychefer i Nordjylland« på " + tryk + " tryk gav: " + hvem());
    MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(200); var um1 = [].filter.call(document.querySelectorAll("#mailoutIkke .mailout-crm-fl .bs3-s"), function (e) { return ren(e.textContent) === "Mangler en mail"; }).length; MAILOUT_DETALJE = false; mailOutUdvTegn(); await V(200);
    ok(um1 === 3, "1 · de 3 uden mail står ikke for sig med »Mangler en mail«: " + um1);
    var mr = document.querySelectorAll("#mailoutModt .mailout-modt-fl"); ok(mr.length === 22 && [].every.call(mr, function (r) { return /Nordjylland/.test(r.textContent) && /@eksempel\.invalid/.test(r.textContent); }), "1 · listen viser ikke 22 med region og mail: " + mr.length);
    ok(ren((pille() || {}).textContent) === "Send til 22" && !pille().disabled, "1 · knappen: " + ren((pille() || {}).textContent));
    /* 2 · samme kode: Eller, intet gemt, CRM uændret */
    await klik(document.querySelector("#crmPop .crm2-til")); await V(400);
    var f2 = [].filter.call(document.querySelectorAll("#crmPop .crm2-it-tekst"), function (b) { return ren(b.textContent) === "Region"; })[0]; if (f2) { await klik(f2); await V(300); }
    var v2 = document.querySelector('#crmPop .crm2-it[data-v="Midtjylland"]'); if (v2) { await klik(v2); await V(400); }
    var hv = [].map.call(document.querySelectorAll("#crmPop .crm2-hv"), function (e) { return ren(e.textContent); });
    ok(hv.join(",") === "Hvor,Eller" && /^34 får mailen/.test(hvem()), "2 · to regioner er ikke »Eller« (FILTERELLER): " + hv.join(",") + " · " + hvem());
    crmPopLuk(); await V(200);
    ok(CRM_REGEL_KILDE === null && crmVisAktiv().id === visFoer && JSON.stringify(CRM_VISNINGER) === visJson && gemt === null, "2 · CRM's visninger blev ændret eller gemt, eller kilden blev hængende");
    /* 3 · visning i Til */
    mailOutNyArk(); await V(800); ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst"); ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true }));
    inp = document.getElementById("mailoutSoeg"); inp.focus(); inp.value = "nordj"; inp.dispatchEvent(new Event("input", { bubbles: true })); await V(250);
    var fv = [].filter.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (b) { return /Nordjyske bychefer/.test(b.textContent); })[0];
    ok(!!fv && /Visning i CRM/.test(fv.textContent), "3 · visningen står ikke i forslagene"); if (fv) { await klik(fv); await V(300); }
    ok(/^22 får mailen/.test(hvem()) && !!document.querySelector("#mailoutFl .mailout-vis-tok"), "3 · visningen gav ikke 22: " + hvem());
    /* 4 · Syddanmark stopper */
    mailOutVisVaelg("mf_vis"); MAILOUT_FILTER.regler = [{ felt: "tags", op: "er", vaerdi: "Bychefer" }, { felt: "x_bregion", op: "er", vaerdi: "Syddanmark" }]; MAILOUT_FILTER_ID = null; mailOutTilSync(); mailOutUdvTegn(); mailOutFilterTegn(); await V(300);
    ok(/^21 får mailen · 10 mangler fornavn/.test(hvem()) && pille().disabled && ren(pille().textContent) === "10 mangler fornavn", "4 · Syddanmark stoppede ikke: " + hvem() + " / " + ren(pille().textContent));
    var nf = document.querySelectorAll("#mailoutCrm .mailout-navn-fl"), va4 = document.querySelector("#mailoutCrm .mailout-navn-alle");   /* H1 (NAVNERÆKKER, Chef 31/12): 5 ad gangen + »Vis alle 10« */
    ok(!document.getElementById("mailoutCrm").hidden && nf.length === 5 && !!va4 && ren(va4.textContent) === "Vis alle 10", "4 · navnene står ikke fremme (5 + »Vis alle 10«): " + nf.length + " / " + ren((va4 || {}).textContent));
    if (va4) { va4.click(); await V(250); } ok(document.querySelectorAll("#mailoutCrm .mailout-navn-fl").length === 10, "4 · »Vis alle« viste ikke alle 10: " + document.querySelectorAll("#mailoutCrm .mailout-navn-fl").length);
    var k0 = kald.length; pille().disabled = false; pille().click(); await V(500); ok(!kald.some(function (b, i) { return i >= k0 && (b.art === "forbered" || b.art === "portion" || (!b.art && b.kontakter)); }), "4 · der blev sendt med manglende fornavne");
    try { arkLuk(true); } catch (e) {} await V(300); mailOutNyArk(); await V(800); ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst"); ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true }));
    MAILOUT_FILTER.regler = [{ felt: "tags", op: "er", vaerdi: "Bychefer" }, { felt: "x_bregion", op: "er", vaerdi: "Syddanmark" }]; mailOutTilSync(); mailOutUdvTegn(); await V(200);
    k0 = kald.length; try { await mailOutProeve(); } catch (e) {} ok(kald.length === k0 && /10 mangler fornavn/.test(ren((document.getElementById("arkKvit") || {}).textContent)), "4 · prøvemailen blev ikke stoppet");
    var f1 = document.querySelector("#mailoutCrm .mailout-navn-fl .mailout-navn-felt"); f1.value = "Birgitte"; f1.nextElementSibling.click(); await V(400);
    ok(opd.some(function (x) { return x.t === "contacts" && x.v.kontaktperson === "Birgitte"; }) && /9 mangler fornavn/.test(hvem()), "4 · navnet blev ikke gemt på kontakten: " + hvem());
    document.querySelector("#mailoutCrm .mailout-navn-fl .mailout-tagud").click(); await V(300); ok(/8 mangler fornavn/.test(hvem()), "4 · »Tag ud« virkede ikke: " + hvem());
    /* 5 · uden {fornavn} */
    tx.value = "Hej alle,\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true })); mailOutUdvTegn(); await V(200); ok(!pille().disabled && !/mangler fornavn/.test(hvem()), "5 · uden {fornavn} stoppede den alligevel: " + hvem());
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 6 + 7 · dobbelt og navne at tjekke */
    var D2 = [{ id: "d1", kunde: "Forening A", kontaktperson: "René Holm", email: "rene@a.invalid", status: "Kunde" }, { id: "d2", kunde: "Forening B", kontaktperson: "rene  HOLM", email: "rh@b.invalid", status: "Kunde" },
      { id: "d3", kunde: "Forening C", kontaktperson: "Thomas Berg", email: "fael@c.invalid", status: "Kunde" }, { id: "d4", kunde: "Forening C2", kontaktperson: "Ulla Berg", email: "FAEL@c.invalid ", status: "Kunde" },
      { id: "d5", kunde: "Forening D", kontaktperson: "Thomas", email: "t1@d.invalid", status: "Kunde" }, { id: "d6", kunde: "Forening E", kontaktperson: "Thomas", email: "t2@e.invalid", status: "Kunde" },
      { id: "d7", kunde: "Forening F", kontaktperson: "Kim Ry", email: "kim@f.invalid", status: "Kunde" }, { id: "d8", kunde: "Forening G", kontaktperson: "Info", email: "info@g.invalid", status: "Kunde" }];
    CUSTOMERS = C.concat(D2); CRM_RK = {};
    var igaar = new Date(Date.now() - 864e5).toISOString();
    MAILOUT_DATA = { sig: [], mails: [{ id: "g1", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nVi ses.", sendt_at: igaar }], spor: [{ mail_id: "g1", email: "kim@f.invalid", status: "sendt", sendt_at: igaar }] };
    mailOutNyArk(); await V(800); MAILOUT_DATA = { sig: [], mails: [{ id: "g1", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nVi ses.", sendt_at: igaar }], spor: [{ mail_id: "g1", email: "kim@f.invalid", status: "sendt", sendt_at: igaar }] };
    ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst"); ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true }));
    MAILOUT_TOK = [{ a: "crm", ids: D2.map(function (c) { return c.id; }) }]; mailOutTilSync(); mailOutUdvTegn(); await V(300);
    ok(hvem() === "6 får mailen · 2 får den ikke", "6 · linjen (SUMMEN: hver person ét sted): " + hvem());
    MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(200);
    var crm = ren((document.getElementById("mailoutCrm") || {}).textContent), mo = ren((document.getElementById("mailoutModt") || {}).textContent);
    var dobR = [].filter.call(document.querySelectorAll("#mailoutModt .mailout-modt-note"), function (e) { return /Står dobbelt/.test(e.textContent); }).map(function (e) { return ren(e.textContent); });
    ok(/Samme mail som Thomas Berg · Thomas Bergs kort bruges/.test(crm) && !/t1@d\.invalid/.test(crm) && dobR.length === 2 && dobR.some(function (x) { return /rene@a\.invalid/.test(x); }) && dobR.some(function (x) { return /rh@b\.invalid/.test(x); }), "6 · dobbelt-listen er forkert: " + crm.slice(0, 200) + " | " + JSON.stringify(dobR));
    ok(/Fik den/.test(crm) && !mailOutVurder(mailOutKontakter("udvalgte")).faar.some(function (c) { return c.id === "d7"; }), "6 · den, der fik mailen i går, er ikke valgt fra");
    ok(/»Info« ligner ikke et fornavn/.test(mo) && !pille().disabled, "7 · »Info« vises ikke ved personen, eller stopper mailen");
    /* 8 · tag én ud af listen */
    var x8 = document.querySelector("#mailoutModt .mailout-modt-x"); ok(!!x8, "8 · listen har intet kryds"); if (x8) { x8.click(); await V(300); } ok(/^5 får mailen/.test(hvem()), "8 · en kunne ikke tages ud: " + hvem());
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 9–13 · INGEN VEJ UDEN OM KNAPPEN (Chef 30/12: »Uden v9 er stoppet kun i appen«) — v8's afsendelse: ét kald uden »art« */
    CUSTOMERS = C; CRM_RK = {}; MAILOUT_DATA = { mails: [], spor: [], sig: [] };
    var v8 = function () { return kald.filter(function (b) { return !b.art && !b.proev && b.kontakter; }); };
    var nyNord = async function (tekst) { try { arkLuk(true); } catch (e) {} await V(250); mailOutNyArk(); await V(800);
      document.getElementById("arkTitel").value = "Godt nytår"; var t2 = document.getElementById("arkTekst"); t2.value = tekst; t2.dispatchEvent(new Event("input", { bubbles: true }));
      MAILOUT_FILTER.regler = [{ felt: "tags", op: "er", vaerdi: "Bychefer" }, { felt: "x_bregion", op: "er", vaerdi: "Nordjylland" }]; mailOutTilSync(); mailOutUdvTegn(); await V(250); };
    /* 9 · Enter i felterne sender ikke, mens stoppet står */
    await nyNord("Hej {fornavn},\n\nVi ses."); MAILOUT_FILTER.regler[1].vaerdi = "Syddanmark"; mailOutTilSync(); mailOutUdvTegn(); await V(200);
    var k9 = v8().length; ["arkTitel", "arkTekst", "mailoutSoeg"].forEach(function (id) { var el = document.getElementById(id); if (el) { el.focus(); el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); } }); await V(400);
    try { await arkSend(); } catch (e) {} await V(400);
    ok(v8().length === k9, "9 · Enter eller et direkte arkSend sendte trods »mangler fornavn«");
    /* 10 · dobbelttryk = én afsendelse */
    await nyNord("Hej {fornavn},\n\nVi ses."); var k10 = v8().length;
    var invFoer = sb.functions.invoke; sb.functions.invoke = async function (n, o) { kald.push((o && o.body) || {}); await V(600); return { data: { ok: true, sendt: 22, sprunget: {} }, error: null }; };
    var p10 = pille(); p10.click(); p10.click(); await V(60); try { await arkSend(); } catch (e) {} await V(1200);
    ok(v8().length - k10 === 1, "10 · dobbelttryk sendte " + (v8().length - k10) + " gange (skal være 1)");
    ok(v8().length && v8()[v8().length - 1].kontakter.length === 22, "10 · v8-kaldet havde ikke de 22");
    /* 11 · et navn slettet på et andet kort imens: listen regnes om lige før afsendelsen */
    await nyNord("Hej {fornavn},\n\nVi ses."); var k11 = v8().length;
    var c11 = CUSTOMERS.filter(function (c) { return c.email && /Nordjylland/.test(c.kunde); })[4];   /* H1: den friske hentning (MAILOUT_FRISK) lægger en ny kontaktliste — navnet slettes dér, hvor appen læser */ var gl11 = c11.kontaktperson; c11.kontaktperson = "";
    try { await arkSend(); } catch (e) {} await V(400);
    ok(v8().length === k11 && /1 mangler fornavn/.test(ren((document.getElementById("arkKvit") || {}).textContent)), "11 · et navn slettet imens blev ikke fanget før afsendelsen: " + ren((document.getElementById("arkKvit") || {}).textContent));
    c11.kontaktperson = gl11;
    /* 12 · over 40: siges på knappen før tryk, og intet sendes */
    await nyNord("Hej alle,\n\nVi ses."); MAILOUT_FILTER.regler = [{ felt: "tags", op: "er", vaerdi: "Bychefer" }]; mailOutTilSync(); mailOutUdvTegn(); await V(250);
    var k12 = v8().length; ok(pille().disabled && /^Højst 40 ad gangen · 65 valgt$/.test(ren(pille().textContent)), "12 · knappen siger ikke »Højst 40 ad gangen · 65 valgt«: " + ren(pille().textContent));
    try { await arkSend(); } catch (e) {} await V(300); ok(v8().length === k12, "12 · over 40 blev sendt alligevel");
    /* 13 · afbrudt efter 5 af 22: det sendte hentes (mail_spor.sendt_at), og et nyt forsøg vælger de 5 fra */
    await nyNord("Hej {fornavn},\n\nVi ses i januar.");
    var T13 = { mails: [], spor: [], sig: [] }; window.__MAILOUT_TEST = T13; await mailOutHent();
    sb.functions.invoke = async function (n, o) { var b = (o && o.body) || {}; kald.push(b); if (!b.art && b.kontakter) { var nu = new Date().toISOString();
        T13.mails.push({ id: "afb", emne: b.emne, tekst: b.tekst, til: "udvalgte", sendt_at: nu, antal: b.kontakter.length });
        b.kontakter.slice(0, 5).forEach(function (id, i) { var c = C.filter(function (x) { return x.id === id; })[0]; T13.spor.push({ mail_id: "afb", kontakt_id: id, navn: c.kontaktperson, email: c.email, sendt_at: nu }); });
        b.kontakter.slice(5).forEach(function (id) { var c = C.filter(function (x) { return x.id === id; })[0]; T13.spor.push({ mail_id: "afb", kontakt_id: id, navn: c.kontaktperson, email: c.email, sendt_at: null }); });
        return { data: null, error: { message: "Funktionen stoppede" } }; } return { data: { ok: true }, error: null }; };
    try { await arkSend(); } catch (e) {} await V(600);
    var kv13 = ren((document.getElementById("arkKvit") || {}).textContent);
    ok(/5 har fået den og er valgt fra/.test(kv13), "13 · beskeden efter afbrydelsen siger ikke, at 5 er valgt fra: " + kv13);
    var ik13 = mailOutIkkeL(mailOutVurder(mailOutKontakter("udvalgte"))).filter(function (x) { return x.foer; });   /* H1 (SUMMEN): de 5 tælles i »får den ikke« (5 + 3 uden mail) med grunden »Fik den …« ved personen */
    ok(/^17 får mailen · 8 får den ikke$/.test(hvem()) && ren(pille().textContent) === "Send til 17" && ik13.length === 5 && ik13.every(function (x) { return /^Fik den /.test(x.grund); }), "13 · et nyt forsøg vælger ikke de 5 fra: " + hvem() + " / " + ren(pille().textContent) + " / " + ik13.length);
    var forste5 = T13.spor.filter(function (r) { return r.sendt_at; }).map(function (r) { return r.kontakt_id; }), k13 = v8().length;
    sb.functions.invoke = async function (n, o) { kald.push((o && o.body) || {}); return { data: { ok: true, sendt: 17, sprunget: {} }, error: null }; };
    try { await arkSend(); } catch (e) {} await V(500);
    var anden = v8()[v8().length - 1]; ok(v8().length === k13 + 1 && anden.kontakter.length === 17 && !anden.kontakter.some(function (id) { return forste5.indexOf(id) >= 0; }), "13 · andet forsøg sendte igen til nogen af de 5");
    window.__MAILOUT_TEST = undefined; delete window.__MAILOUT_TEST; sb.functions.invoke = invFoer;
    /* 14 · FRISKE KONTAKTER (»hverken krista eller maja kommer frem ved søgning?«): rettet mens Mails stod åben → hentes friskt, når siden kommer frem igen; emne, Til, filter og fravalgte bliver stående */
    var fcFoer = window.fetchCustomers, C14 = JSON.parse(JSON.stringify(C)), nord14 = C14.filter(function (c) { return c.email && /Nordjylland/.test(c.kunde); });
    await nyNord("Hej {fornavn},\n\nVi ses."); document.getElementById("arkTitel").value = "Fra prøve 14"; mailOutTagUd(nord14[0].id); await V(200);
    nord14[1].kontaktperson = "Krista Holm"; C14.push({ id: "mfMaja", kunde: "Handelsforeningen Nordjylland ny", kontaktperson: "Maja Ny", email: "maja.ny@eksempel.invalid", status: "Ikke kontaktet", source: "Bychefer", mail_ok: true });
    CRM_EGNE_FELTER["c:mfMaja"] = { x_bregion: "Nordjylland" }; CRM_TAGS = CRM_TAGS.concat([{ id: "mfMaja", tags: ["Bychefer"] }]);
    window.fetchCustomers = async function () { return JSON.parse(JSON.stringify(C14)); }; try { fetchCustomers = window.fetchCustomers; } catch (e) {}
    document.dispatchEvent(new Event("visibilitychange")); await V(700);
    var i14 = document.getElementById("mailoutSoeg"); i14.focus(); i14.value = "krista"; i14.dispatchEvent(new Event("input", { bubbles: true })); await V(250);
    var f14 = [].some.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (b) { return /Krista Holm/.test(b.textContent); });
    i14.value = "maja"; i14.dispatchEvent(new Event("input", { bubbles: true })); await V(250);
    var m14 = [].some.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (b) { return /Maja Ny/.test(b.textContent); }); i14.value = ""; i14.dispatchEvent(new Event("input", { bubbles: true }));
    ok(f14 && m14, "14 · de rettede kontakter findes ikke ved søgning efter genindlæsning (krista " + f14 + ", maja " + m14 + ")");
    ok(document.getElementById("arkTitel").value === "Fra prøve 14" && MAILOUT_TIL_UDE[String(nord14[0].id)] && /^22 får mailen/.test(hvem()), "14 · det, hun havde skrevet og valgt, forsvandt: " + hvem());
    window.fetchCustomers = fcFoer; try { fetchCustomers = fcFoer; } catch (e) {} CUSTOMERS = C; CRM_RK = {}; CRM_TAGS = CRM_TAGS.filter(function (x) { return x.id !== "mfMaja"; });
    /* 15 · samme skabelontekst (mellemrum og linjer snyder ikke) = valgt fra; kun samme emne = vist, ikke valgt fra */
    await nyNord("Hej {fornavn},\n\nVi ses."); var n15 = C.filter(function (c) { return c.email && /Nordjylland/.test(c.kunde); }), t15 = new Date(Date.now() - 864e5 * 3).toISOString();
    window.__MAILOUT_TEST = { sig: [], mails: [{ id: "g15", emne: " Godt  nytår", tekst: "Hej {fornavn},\n\n\n Vi  ses. ", sendt_at: t15 }, { id: "e15", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nNoget helt andet.", sendt_at: t15 }],
      spor: [{ mail_id: "g15", email: n15[0].email, sendt_at: t15 }, { mail_id: "g15", email: n15[1].email, sendt_at: t15 }, { mail_id: "e15", email: n15[2].email, sendt_at: t15 }] };
    await mailOutHent(); mailOutUdvTegn(); await V(200);
    var v15 = mailOutVurder(mailOutKontakter("udvalgte"));
    var no15 = mailOutNoter(v15), fo15 = (v15.foer || []).map(function (x) { return x.c && x.c.id; });   /* H1 (SUMMEN): de 2 står i »får den ikke« (2 + 3 uden mail); samme emne står som besked ved personen, der stadig får mailen */
    ok(/^20 får mailen · 5 får den ikke$/.test(hvem()) && fo15.length === 2 && fo15.indexOf(n15[0].id) >= 0 && fo15.indexOf(n15[1].id) >= 0 && v15.faar.some(function (c) { return c.id === n15[2].id; }) && /^Fik en mail med samme emne/.test(no15[String(n15[2].id)] || ""), "15 · skabelonteksten eller samme emne regnes forkert: " + hvem() + " / " + JSON.stringify(fo15) + " / " + (no15[String(n15[2].id)] || ""));
    delete window.__MAILOUT_TEST; MAILOUT_DATA = { mails: [], spor: [], sig: [] };
    /* 16 · BRUG IGEN: emne og tekst præcis som sendt (med {fornavn}), Til tom · 17 · SVARHENT: svar spørges for de seneste 14 dage, højst 8, aldrig »mig«; slukket = intet kald */
    try { arkLuk(true); } catch (e) {} await V(200); MAILOUT_BRUGIGEN = true; var tk16 = "Hej {fornavn},\n\nVi glæder os til at se butikkerne i din by :)\n\nKærlig hilsen";
    MAILOUT_DATA = { sig: [], mails: [{ id: "b16", emne: "Bychefer Nordjylland", tekst: tk16, til: "udvalgte", sendt_at: new Date().toISOString(), antal: 22 }], spor: [] };
    var h16 = document.createElement("div"); document.body.appendChild(h16); h16.innerHTML = mailOutMailHtml("b16"); var bk16 = h16.querySelector(".mailout-brugigen");
    ok(!!bk16 && ren(bk16.textContent) === "Brug igen", "16 · »Brug igen« står ikke på den sendte mail"); if (bk16) bk16.click(); await V(900);
    ok((document.getElementById("arkTitel") || {}).value === "Bychefer Nordjylland" && (document.getElementById("arkTekst") || {}).value === tk16, "16 · teksten blev ikke taget præcis med: " + JSON.stringify((document.getElementById("arkTekst") || {}).value));
    ok(!MAILOUT_TOK.length, "16 · Til blev fyldt af sig selv"); h16.remove(); try { arkLuk(true); } catch (e) {} MAILOUT_BRUGIGEN = false;
    h16 = document.createElement("div"); document.body.appendChild(h16); h16.innerHTML = mailOutMailHtml("b16"); ok(!h16.querySelector(".mailout-brugigen"), "16 · slukket viste »Brug igen«"); h16.remove();
    var kald17 = [], inv17 = sb.functions.invoke; sb.functions = Object.assign({}, sb.functions, { invoke: async function (n, o) { kald17.push((o && o.body) || {}); return { data: { nye: (o.body.mail_id === "s1" ? 1 : 0) }, error: null }; } });
    var d17 = function (dg) { return new Date(Date.now() - dg * 864e5).toISOString(); };
    MAILOUT_DATA = { sig: [], spor: [], mails: [{ id: "s1", sendt_at: d17(0), til: "udvalgte" }, { id: "mig", sendt_at: d17(0), til: "mig" }, { id: "gl", sendt_at: d17(20), til: "udvalgte" }].concat([2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return { id: "s" + i, sendt_at: d17(i / 10), til: "udvalgte" }; })) };
    MAILOUT_SVARHENT = false; window.__MAILOUT_TEST = { svar: true, sig: [], mails: MAILOUT_DATA.mails, spor: [] }; MAILOUT_SVAR_SIDST = 0; await mailOutSvarHent(); ok(!kald17.length, "17 · slukket spurgte serveren");
    MAILOUT_SVARHENT = true; MAILOUT_SVAR_SIDST = 0; var n17 = await mailOutSvarHent(); var ids17 = kald17.map(function (b) { return b.mail_id; });
    ok(kald17.length === 8 && kald17.every(function (b) { return b.art === "svar"; }) && ids17.indexOf("mig") < 0 && ids17.indexOf("gl") < 0 && ids17[0] === "s1" && n17 === 1, "17 · svar blev ikke spurgt rigtigt: " + JSON.stringify(ids17) + " nye " + n17);
    kald17 = []; await mailOutSvarHent(); ok(!kald17.length, "17 · spurgte igen inden for et minut");
    /* 18 · FIRMANAVN (Chef 30/12): navn = kundens navn afvises kun, når det ligner et firma */
    var n18 = [["Anna Holm", "Anna Holm", "CRM", "Anna"], ["Anna Holm", "Anna", "CRM", "Anna"], ["Jens Peter Møller", "Jens Peter Møller", "", "Jens"], ["Holbæk Byforum", "Holbæk Byforum", "CRM", ""], ["Butiksliv", "Butiksliv", "CRM", ""], ["Anna Holm", "Anna Holm", "Bychefer", ""], ["?", "Kunde", "", ""], ["Maja", "Maja Hansen", "", "Maja"], ["Handelsstandsforeningen Nord", "Handelsstandsforeningen Nord", "", ""]];
    var f18 = n18.filter(function (x) { return mailNavnAf(x[0], x[1], x[2]) !== x[3]; }); ok(!f18.length, "18 · fornavnsreglen svarer forkert: " + JSON.stringify(f18.map(function (x) { return [x[0], x[1], x[2], mailNavnAf(x[0], x[1], x[2])]; })));
    /* 19 · KATEGORIER (Ida 30/12 11.48): klik i tomt Til = kun CRM's faner (samme navne og rækkefølge) + »Kun mig«; så »Alle« + regionerne; flere efter hinanden; tilbage; Escape; tastatur; skriv = søg som før */
    if (!crmVisListe().some(function (v) { return v.navn === "Bychefer"; })) CRM_VISNINGER.liste.push({ id: "mf_bych", navn: "Bychefer", regler: [{ felt: "tags", op: "er", vaerdi: "Bychefer" }], kolonner: crmVis().kolonner.slice() });
    try { arkLuk(true); } catch (e) {} await V(250); mailOutNyArk(); await V(900);
    var i19 = document.getElementById("mailoutSoeg"), fs19 = function () { return [].map.call(document.querySelectorAll("#mailoutForslag:not([hidden]) .mailout-fs"), function (b) { return [ren((b.querySelector(".bs3-n") || {}).textContent), ren((b.querySelector(".bs3-s") || {}).textContent)]; }); };
    ok(!fs19().length, "19 · boksen åbnede af sig selv, før hun klikkede");
    CRM_VISNINGER.liste.push({ id: "mf_tom", navn: "Tom fane", regler: [{ felt: "tags", op: "er", vaerdi: "Findes ikke" }], kolonner: crmVis().kolonner.slice() }, { id: "mf_dub", navn: "Bychefer", regler: [{ felt: "tags", op: "er", vaerdi: "Bychefer" }], kolonner: crmVis().kolonner.slice() });
    i19.click(); await V(400); var t19 = fs19(), fan19 = crmFaneListe().map(function (x) { return x[1].replace(/ · tidligere$/, ""); }).filter(function (x) { return x !== "Alle"; }), pos19 = -1;
    var t19a = t19.filter(function (x) { return x[0] !== "Alle"; }); ok(t19.length >= 3 && (!t19.some(function (x) { return x[0] === "Alle"; }) || t19[t19.length - 1][0] === "Alle") && t19a[t19a.length - 1][0] === "Kun mig" && t19a.slice(0, -1).every(function (x) { var p = fan19.indexOf(x[0], pos19 + 1); if (p < 0) return false; pos19 = p; return /^[1-9]\d* personer?$/.test(x[1]); }), "19 · klik i tomt Til viser ikke kun CRM's faner i CRM's rækkefølge med antal + Kun mig: " + JSON.stringify(t19).slice(0, 300));
    ok(t19.some(function (x) { return x[0] === "Nordjyske bychefer"; }) && t19.filter(function (x) { return x[0] === "Bychefer"; }).length === 1 && !t19.some(function (x) { return x[0] === "Tom fane"; }), "19 · en tom fane eller en dublet blev vist: " + JSON.stringify(t19).slice(0, 300));
    var bi = t19.findIndex(function (x) { return x[0] === "Bychefer"; }); document.querySelectorAll("#mailoutForslag .mailout-fs")[bi].click(); await V(300); var t19b = fs19();
    ok(JSON.stringify(t19b) === JSON.stringify([["Tilbage", "Bychefer"], ["Midtjylland", "12 personer"], ["Nordjylland", "25 personer"], ["Syddanmark", "31 personer"], ["Alle", "68 personer"]]), "19 · Bychefer deles ikke på regionerne: " + JSON.stringify(t19b));
    var klik19 = function (navn) { var b = [].find.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (x) { return ren((x.querySelector(".bs3-n") || {}).textContent) === navn; }); if (b) b.click(); return !!b; };
    klik19("Nordjylland"); await V(300); klik19("Syddanmark"); await V(400);
    ok(JSON.stringify(MAILOUT_TOK.map(function (t) { return t.v; })) === '["Bychefer Nordjylland","Bychefer Syddanmark"]' && JSON.stringify(fs19().map(function (x) { return x[0]; })) === '["Tilbage","Midtjylland","Alle"]', "19 · to regioner efter hinanden virker ikke: " + JSON.stringify([MAILOUT_TOK.map(function (t) { return t.v; }), fs19()]));
    var v19 = mailOutVurder(mailOutKontakter("udvalgte")), reg19 = function (c) { return (CRM_EGNE_FELTER["c:" + c.id] || {}).x_bregion; };
    ok(v19.faar.length > 0 && v19.faar.every(function (c) { return /Nordjylland|Syddanmark/.test(reg19(c)) && /^mf\d/.test(c.id); }) && v19.faar.some(function (c) { return reg19(c) === "Syddanmark"; }) && hvem().indexOf(v19.faar.length + " får mailen") === 0, "19 · Til giver ikke bychefer fra de to regioner: " + hvem());
    i19 = document.getElementById("mailoutSoeg"); i19.focus(); i19.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await V(200); ok(fs19()[0] && fs19()[0][0] === t19[0][0] && JSON.stringify(fs19()) === JSON.stringify(t19), "19 · Escape gik ikke ét trin tilbage: " + JSON.stringify(fs19().slice(0, 2)));   /* H1: tilbage til de viste faner (tomme faner vises ikke, Ida 30/12) */   /* H1: feltet tegnes forfra ved hvert valg — det friske felt læses, før der trykkes */
    i19 = document.getElementById("mailoutSoeg"); i19.focus(); i19.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await V(200); ok(!fs19().length && document.querySelector("#arkSlor .ark.mailout-ark"), "19 · Escape lukkede ikke boksen (eller lukkede mailen)");
    i19 = document.getElementById("mailoutSoeg"); i19.focus(); i19.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await V(300); ok(JSON.stringify(fs19()) === JSON.stringify(t19), "19 · pil ned åbner ikke kategorierne: " + fs19().length + " af " + t19.length);
    MAILOUT_TOK = []; mailOutTilSync(); MAILOUT_KAT_AABEN = true; MAILOUT_KAT = null; var kl19 = mailOutKatForslag(), uden19 = kl19.findIndex(function (x) { return x.a === "kat" && x.ids.length && !mailOutKatDel(mailOutKatIds(crmVisListe().find(function (v) { return v.id === x.id; }))).length; });
    if (uden19 >= 0) { mailOutForslagTegn(); document.querySelectorAll("#mailoutForslag .mailout-fs")[uden19].click(); await V(300); ok(MAILOUT_TOK.length === 1 && MAILOUT_TOK[0].v === kl19[uden19].v && !fs19().length, "19 · en fane uden noget at dele på var ikke færdig efter ét klik: " + JSON.stringify(MAILOUT_TOK)); }
    MAILOUT_TOK = []; mailOutTilSync(); i19 = document.getElementById("mailoutSoeg"); i19.value = "bych"; i19.dispatchEvent(new Event("input", { bubbles: true })); await V(300); var s19 = fs19();
    ok(s19.length && !s19.some(function (x) { return x[0] === "Tilbage" || x[0] === "Alle"; }) && s19.some(function (x) { return /Bychefer/.test(x[0]); }), "19 · at skrive søger ikke som før: " + JSON.stringify(s19).slice(0, 200));
    i19.value = ""; i19.dispatchEvent(new Event("input", { bubbles: true })); try { arkLuk(true); } catch (e) {} CRM_VISNINGER.liste = CRM_VISNINGER.liste.filter(function (v) { return ["mf_bych", "mf_tom", "mf_dub"].indexOf(v.id) < 0; });
    /* 20 · FORTRYD »TAG UD« (Chef 30/12): en person, hun har taget ud, kommer med igen, når hun vælger personen igen */
    try { arkLuk(true); } catch (e) {} await V(250); mailOutNyArk(); await V(900);
    var i20, vaelg20 = async function () { i20 = document.getElementById("mailoutSoeg"); i20.focus(); i20.value = "Pia Dahl 4"; i20.dispatchEvent(new Event("input", { bubbles: true })); await V(300);
      var b = [].find.call(document.querySelectorAll("#mailoutForslag .mailout-fs"), function (x) { return ren((x.querySelector(".bs3-n") || {}).textContent) === "Pia Dahl 4"; }); if (b) b.click(); await V(400); return !!b; };
    ok(await vaelg20() && MAILOUT_UDV.indexOf("mf3") > -1, "20 · Pia Dahl 4 kunne ikke vælges: " + JSON.stringify(MAILOUT_UDV));
    mailOutTagUd("mf3"); await V(300); ok(MAILOUT_UDV.indexOf("mf3") < 0, "20 · »Tag ud« tog hende ikke ud");
    ok(await vaelg20() && MAILOUT_UDV.indexOf("mf3") > -1 && document.querySelectorAll("#mailoutModt .mailout-modt-fl").length === 1, "20 · valgt igen efter »Tag ud«, men hun er stadig ude: " + JSON.stringify(MAILOUT_UDV));
    try { arkLuk(true); } catch (e) {}
    /* 21 · BYDIREKTE (Chef 2/1, MÅLT ved 390 og 1200: går Ida DIREKTE til Mails, var »By« kun »Tom«): ingen CRM-besøg først — adresser og kundeinfo er ikke hentet; By, Postnummer og hendes Region har værdier */
    var vr21 = window.vaneRow, ADR21 = [{ id: "mf3", postnr: "9000", by: "Aalborg" }, { id: "mf4", postnr: "9800", by: "Hjørring" }, { id: "mf5", postnr: "9000", by: "Aalborg" }];
    window.vaneRow = async function (sk) { if (sk === "crm_adresse") return JSON.parse(JSON.stringify(ADR21)); return vr21 ? vr21.apply(this, arguments) : null; }; try { vaneRow = window.vaneRow; } catch (e) {}
    CRM_ADR_LOFTE = null; CRM_ADR = {}; CRM_INFO_LOFTE = null; CRM_RK = {}; CUSTOMERS = C;
    try { arkLuk(true); } catch (e) {} await V(250); mailOutNyArk(); await V(900);
    var vaerdier21 = async function (navn) { try { crmPopLuk(); } catch (e) {} await V(150); await mailOutFilterNy(document.querySelector("#mailoutFl .crm2-plusf")); await V(600);
      var f = [].find.call(document.querySelectorAll("#crmPop .crm2-it-tekst"), function (b) { return ren(b.textContent) === navn; }); if (!f) return ["(intet felt " + navn + ": " + [].map.call(document.querySelectorAll("#crmPop .crm2-it-tekst"), function (b) { return ren(b.textContent); }).join("|") + ")"]; try { f.scrollIntoView({ block: "nearest" }); } catch (e) {} await V(150); await klik(f); await V(500);   /* som Ida: listen rulles, til feltet kan ses (ved 390 ligger »Postnummer« under listens synlige del) */
      var l = [].map.call(document.querySelectorAll("#crmPop .crm2-it[data-v]"), function (e) { return e.getAttribute("data-v"); });
      if (!l.length) l.push("(boksen: " + ren((document.getElementById("crmPop") || {}).textContent || "ingen").slice(0, 160) + " · rækker: " + Object.keys(CRM_RK || {}).filter(function (k) { return /mf[345]$/.test(k); }).map(function (k) { return k + "=" + CRM_RK[k].postnr + "/" + CRM_RK[k].by; }).join(",") + ")");
      return l; };
    var by21 = await vaerdier21("By"), pn21 = await vaerdier21("Postnummer"), rg21 = await vaerdier21("Region");
    ok(by21 && by21.indexOf("Aalborg") >= 0 && by21.indexOf("Hjørring") >= 0, "21 · »By« har ingen byer, når Ida går direkte til Mails: " + JSON.stringify(by21));
    ok(pn21 && pn21.indexOf("9000") >= 0 && pn21.indexOf("9800") >= 0, "21 · »Postnummer« har ingen postnumre direkte fra Mails: " + JSON.stringify(pn21));
    ok(rg21 && ["Nordjylland", "Midtjylland", "Syddanmark"].every(function (x) { return rg21.indexOf(x) >= 0; }), "21 · hendes egen kolonne »Region« har ikke regionerne direkte fra Mails: " + JSON.stringify(rg21));
    try { crmPopLuk(); arkLuk(true); } catch (e) {} window.vaneRow = vr21; try { vaneRow = vr21; } catch (e) {} CRM_ADR_LOFTE = null;
    MAILOUT_SVARHENT = false; sb.functions = Object.assign({}, sb.functions, { invoke: inv17 }); delete window.__MAILOUT_TEST; MAILOUT_DATA = { mails: [], spor: [], sig: [] };
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { crmPopLuk(); arkLuk(true); } catch (e) {} try { delete window.__MAILOUT_TEST; } catch (e) {}
  MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; MAILOUT_BRUGIGEN = false; MAILOUT_SVARHENT = false; sb = gl.sb; CUSTOMERS = gl.C; MAILOUT_KLAR = gl.KLAR; MAILOUT_DATA = gl.D; CRM_TAGS_LOFTE = gl.TL; CRM_TAGS = gl.T; CRM_VISNINGER = gl.VIS; BS_KUNDE_CHIP = gl.CHIP; window.vaneGemRow = gl.G;
  try { CRM_EGNE_FELTER = JSON.parse(gl.E); CRM_KOLCFG = JSON.parse(gl.K); } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE MAILFILTER FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE MAILFILTER FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE MAILFILTER OK " + W + ": " + tjek + " tjek");
}, 2500);
