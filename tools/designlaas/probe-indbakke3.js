/* INDBAKKEN, SÅ IDA KAN ARBEJDE I DEN (Ida 13/12 via Le Chef: »jeg kan ikke slette - jeg kan ikke sende en besked til en kunde via inbakken som outlook«) — bygget SLUKKET bag IB3_TAENDT; proben tænder kontakten selv.
   Måler: tre afdelinger (Beskeder til kunder · Feedback på lektioner · Jeg skal bare lige have skrevet det ned), hver én hvid flise med 1 px #DEDEDE og dyb skygge og en overskrift som »I dag«;
   »Opgaver fra kunder« og »Mangler et produkt« er væk; hvert punkt har »Slet« direkte på punktet; noterne har »Mangler placering«, aldrig »Vælg«; feedbacken viser lektionens nummer og navn, stjernerne, kunden og teksten;
   samtalen åbner med beskederne i rækkefølge, en ny besked sendes og står nederst, en besked og en hel samtale (det annullerede møde) slettes, teamets interne besked bliver stående; feedback og noter slettes.
   Basen stubbes i hukommelsen (skema_svar · config · beskeder og Idas række dagens_tjek): intet skrives i basen, og ingen mail sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var DYB = /rgba\(26, 26, 26, 0\.05\) 0px 1px 2px.*rgba\(26, 26, 26, 0\.07\) 0px 10px 24px.*rgba\(26, 26, 26, 0\.07\) 0px 28px 56px/;
  var DB = { skema_svar: [
    { kode: "PRVKOB", navn: "config", skema: "beskeder", svar: { liste: [
      { id: "b1765500000001", t: "PRØVE hej Ida, hvor finder jeg lektion 2.3?", af: "Prøve", fra: "kunde", dato: "2026-12-10" },
      { id: "b1765500000002", t: "PRØVE den ligger under Modul 2.", af: "Ida", dato: "2026-12-11" },
      { id: "b1765500000003", t: "PRØVE tak, nu virker det.", af: "Prøve", fra: "kunde", dato: "2026-12-12" },
      { id: "b1765500000009", t: "PRØVE intern", af: "Prøve", fra: "team", til: "Lise", dato: "2026-12-12" } ] } },
    { kode: "PRVACO", navn: "config", skema: "beskeder", svar: { liste: [
      { id: "a17655000000010", t: "Mødet mandag 8. december kl. 10.00 er annulleret.", af: "Prøve", fra: "kunde", dato: "2026-12-13" },
      { id: "a17655000000020", t: "PRØVE intern ACO", af: "Prøve", fra: "team", til: "Bo", dato: "2026-12-13" } ] } } ] };
  var skrevet = [], log = { set: {}, skub: {}, tekster: {} };
  var fake = function (t) {
    var q = { op: "select", patch: null, f: [] };
    var b = { select: function () { return b; }, eq: function (k, v) { q.f.push([k, v]); return b; }, like: function () { return b; }, gte: function () { return b; }, order: function () { return b; }, limit: function () { return b; }, in: function () { return b; },
      single: function () { q.en = true; return b; }, maybeSingle: function () { q.en = true; return b; },
      update: function (p) { q.op = "update"; q.patch = p; return b; }, insert: function (p) { q.op = "insert"; q.patch = p; return b; }, upsert: function (p) { q.op = "insert"; q.patch = p; return b; }, delete: function () { q.op = "delete"; return b; },
      then: function (res, rej) { try {
        var tab = DB[t] || [], hit = tab.filter(function (r) { return q.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
        if (q.op !== "select") skrevet.push([t, q.op, JSON.parse(JSON.stringify(q.f))]);
        if (q.op === "update") hit.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(q.patch))); });
        if (q.op === "insert") { var r = Object.assign({}, q.patch); tab.push(r); DB[t] = tab; hit = [r]; }
        if (q.op === "delete") { DB[t] = tab.filter(function (r) { return hit.indexOf(r) < 0; }); }
        var d = JSON.parse(JSON.stringify(hit)); res({ data: q.en ? (d[0] || null) : d, error: null }); } catch (e) { rej(e); } } };
    return b;
  };
  var liste = function (k) { var r = DB.skema_svar.find(function (x) { return x.kode === k; }); return (r && r.svar.liste) || []; };
  var ib = function () { return document.getElementById("bsIndbakke"); };
  var knap = function (rod, tekst) { return [].filter.call(rod.querySelectorAll("button"), function (x) { return (x.textContent.trim() === tekst || x.getAttribute("aria-label") === tekst) && x.getClientRects().length;   /* »Slet« bliver husets skraldespand (bs-skrald, aria-label »Slet«) */ }); };
  try {
    try { IB3_TAENDT = true; IB2_TAENDT = true; } catch (e) {}
    window.sb = { from: fake, storage: { from: function () { return {}; } } }; try { sb = window.sb; } catch (e) {}
    var stub = function (nv, f) { window[nv] = f; try { eval(nv + " = window['" + nv + "']"); } catch (e) {} };
    stub("rodebutikHent", async function () {}); stub("rodebutikGem", function () {}); stub("bf3ProdSikr", async function () {}); stub("miSikrHentet", async function () {});
    stub("bf3SlHent", async function () {}); stub("dtHent", async function () {});
    stub("vaneRow", async function (k) { return k === "dagens_tjek" ? JSON.parse(JSON.stringify(log)) : null; });
    stub("vaneGemRow", async function (k, v) { if (k === "dagens_tjek") log = JSON.parse(JSON.stringify(v)); return true; });
    stub("bf3UdenProdListe", function () { return window.__ib3Uden || []; });
    window.__ib3Uden = [{ type: "ideer", et: "Idé", r: { id: "prv-ide1", t: "PRØVE idé uden placering", dato: "2026-12-12" } }];
    stub("arkSpoerg", function (o) { try { o.ja(); } catch (e) {} });
    stub("manusIdeSlet", function (id) { window.__ib3Uden = window.__ib3Uden.filter(function (u) { return u.r.id !== id; }); });
    RODEBUTIK = [{ id: "prv-note1", t: "PRØVE note der skal placeres", dato: "2026-12-12" }];
    try { DT.feedback = [{ kode: "PRVKOB", navn: "prv", skema: "lektion_feedback_2-3", svar: { stjerner: 3, kommentar: "PRØVE feedback på lektionen" }, created_at: "2026-12-12T09:00:00Z" }]; DT.hentet = Date.now(); DT.log = JSON.parse(JSON.stringify(log)); } catch (e) { fejl.push("DT kunne ikke sættes: " + e.message); }
    BF3_BESKEDER = null; IB3_TRAAD = "";
    try { document.getElementById("dagensKort") && document.getElementById("dagensKort").remove(); } catch (e) {}
    try { visDashSide("indbakke"); } catch (e) {} await V(800); try { await indbakkeTegn(); } catch (e) { fejl.push("Indbakken kunne ikke tegnes: " + e.message); } await V(600);
    var r = ib(); n++;
    if (!r || !r.querySelector(".ib3")) { fejl.push("den nye Indbakke blev ikke tegnet"); throw 0; }
    /* 1 · tre afdelinger, hver én hvid flise med dyb skygge, overskrift som »I dag« */
    var rammer = [].filter.call(r.querySelectorAll(".ib2-ramme"), function (a) { return a.getClientRects().length; });
    var navne = rammer.map(function (a) { var s = a.querySelector(".ib2-ovs > span"); return s ? s.textContent.trim() : ""; }); n++;
    if (navne.join("|") !== "Beskeder til kunder|Feedback på lektioner|Jeg skal bare lige have skrevet det ned") fejl.push("afdelingerne er ikke de tre: " + navne.join(" · "));
    n++; if (/Opgaver fra kunder|Mangler et produkt/.test(r.textContent)) fejl.push("»Opgaver fra kunder« eller »Mangler et produkt« står stadig i Indbakken");
    rammer.forEach(function (a) { var c = getComputedStyle(a), h = a.querySelector(".ib2-ovs"), hc = h && getComputedStyle(h); n++;
      if (c.backgroundColor !== "rgb(255, 255, 255)" || c.borderTopWidth !== "1px" || c.borderTopColor !== "rgb(222, 222, 222)" || !DYB.test(c.boxShadow)) fejl.push("afdelingen »" + (h ? h.textContent.trim().slice(0, 24) : "") + "« er ikke et hvidt afsnit med 1 px #DEDEDE og dyb skygge (" + c.backgroundColor + ", " + c.borderTopWidth + " " + c.borderTopColor + ")");
      if (!hc || hc.fontSize !== (W < 900 ? "24px" : "28px") || hc.fontWeight !== "400" || !/Poppins/.test(hc.fontFamily) || hc.textTransform === "uppercase" || hc.color !== "rgb(26, 26, 26)") fejl.push("overskriften »" + (h ? h.textContent.trim().slice(0, 24) : "") + "« står ikke som »I dag« (" + (hc ? hc.fontSize + " " + hc.fontWeight : "ingen") + ")");
      var ar = a.getBoundingClientRect(); if (h && h.getBoundingClientRect().top < ar.top + 12) fejl.push("overskriften står på kanten af afdelingen"); });
    /* 2 · hvert punkt har »Slet« direkte på punktet; noterne har »Mangler placering«; intet »Vælg« */
    var pkt = [].filter.call(r.querySelectorAll(".ib3-pkt"), function (p) { return p.getClientRects().length; }); n++;
    if (pkt.length < 5) fejl.push("kun " + pkt.length + " punkter i Indbakken");
    pkt.forEach(function (p) { if (bf3Tlf() ? !(p.getAttribute("data-slet") && p.parentElement.classList.contains("bs3-swipe")) : !knap(p, "Slet").length) fejl.push("punktet »" + p.textContent.trim().slice(0, 30) + "« kan ikke slettes direkte (" + (bf3Tlf() ? "swipe" : "»Slet«") + ")"); });
    [].forEach.call(r.querySelectorAll('[data-ib3="note"], [data-ib3="placering"]'), function (p) { n++; if (!knap(p, "Mangler placering").length) fejl.push("punktet »" + p.textContent.trim().slice(0, 30) + "« har ikke »Mangler placering«"); });
    n++; if (knap(r, "Vælg").length || /Vælg produkt/.test(r.textContent)) fejl.push("der står stadig »Vælg« eller »Vælg produkt« i Indbakken");
    [].forEach.call(r.querySelectorAll(".ib3-knap"), function (b) { if (!b.getClientRects().length || Number(getComputedStyle(b).opacity) < 0.05) return; try { b.scrollIntoView({ block: "center" }); } catch (e) {} var q = b.getBoundingClientRect(); if (q.height >= 44) return; n++;
      var op = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2 - 21), ned = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2 + 21); if (!(op && b.contains(op) && ned && b.contains(ned))) fejl.push("knappen »" + b.textContent.trim() + "« har ikke et trykfelt på 44"); });
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("siden ruller sidelæns (" + document.documentElement.scrollWidth + " > " + innerWidth + ")");
    /* 3 · feedback: lektionens nummer og navn, stjernerne, kunden og teksten */
    var fb = r.querySelector('[data-ib3="fb"]'); n++;
    var forv = lekVisNr("2-3"), ln = ib3LekNavn("2-3");
    if (!fb) fejl.push("feedbacken står ikke i »Feedback på lektioner«");
    else {
      var et = fb.querySelector(".bs3-et").textContent.trim();
      if (et.indexOf(forv) !== 0 || (ln && et.indexOf(ln) < 0)) fejl.push("feedbacken viser ikke lektionens nummer og navn (»" + et + "«, ventede »" + forv + " " + ln + "«)");
      if (fb.querySelectorAll(".bs3-stj").length !== 5 || fb.querySelectorAll(".bs3-stj.on").length !== 3) fejl.push("stjernerne står ikke som 3 af 5 stjerner");
      if (fb.textContent.indexOf(venterKundeNavn("PRVKOB")) < 0 || fb.textContent.indexOf("PRØVE feedback på lektionen") < 0) fejl.push("feedbacken viser ikke kunden og teksten");
      if (!knap(fb, "Svar").length) fejl.push("feedbacken har ikke »Svar«");
    }
    /* 4 · samtalerne: nyeste øverst, åbn, beskederne i rækkefølge, send */
    var sam = [].map.call(r.querySelectorAll('[data-ib3="samtale"]'), function (x) { return x.getAttribute("data-kode"); }); n++;
    if (sam.join("|") !== "PRVACO|PRVKOB") fejl.push("samtalerne står ikke med den nyeste øverst (" + sam.join(" · ") + ")");
    ib3Aabn("PRVKOB"); await V(700); r = ib();
    var tr = [].map.call(r.querySelectorAll('#ib3Traad [data-ib3="besked"] .bs3-n'), function (x) { return x.textContent.trim(); }); n++;
    if (tr.join("|") !== "PRØVE hej Ida, hvor finder jeg lektion 2.3?|PRØVE den ligger under Modul 2.|PRØVE tak, nu virker det.") fejl.push("samtalen viser ikke begges beskeder i rækkefølge (" + tr.join(" · ") + ")");
    n++; if (/PRØVE intern/.test(r.textContent)) fejl.push("teamets interne besked står i Backstage");
    var felt = document.getElementById("ib2Tekst"); n++;
    if (felt && (felt.getBoundingClientRect().height < 30 || !felt.getClientRects().length)) fejl.push("skrivefeltet i samtalen ses ikke (gemt bag plusset?)");
    [].forEach.call(r.querySelectorAll(".ib2-ovs"), function (h) { var a2 = h.querySelector(".ib2-antal"), t2 = h.firstElementChild; if (a2 && t2 && a2.getBoundingClientRect().top >= t2.getBoundingClientRect().bottom - 2) fejl.push("antallet ved »" + t2.textContent + "« står på sin egen linje"); });
    if (!felt || !/^Besked til .+ …$/.test(felt.getAttribute("placeholder") || "")) fejl.push("feltet til at skrive i samtalen mangler (" + (felt ? felt.getAttribute("placeholder") : "intet felt") + ")");
    if ((window.SpeechRecognition || window.webkitSpeechRecognition) && !(r.querySelector("#ib2Skriv .brief-mik"))) { n++; fejl.push("feltet har ikke den grå mikrofon"); }
    if (felt) { felt.value = "PRØVE svar fra Indbakken"; await ib2Send(); await V(700); r = ib(); }
    var l1 = liste("PRVKOB"); n++;
    if (l1.length !== 5 || l1[4].t !== "PRØVE svar fra Indbakken" || l1[4].fra === "kunde") fejl.push("beskeden blev ikke sendt til kunden (" + l1.length + " i listen)");
    tr = [].map.call(r.querySelectorAll('#ib3Traad [data-ib3="besked"] .bs3-n'), function (x) { return x.textContent.trim(); }); n++;
    if (tr[tr.length - 1] !== "PRØVE svar fra Indbakken") fejl.push("den sendte besked står ikke nederst i samtalen");
    /* sletning som Ida gør det (LÅST 13/12): swipe mod venstre på telefonen, »Slet« i flisen på computeren — og sletningen sker, når kvitteringen med »Fortryd« er væk */
    var swipe = async function (p) { var b = p.getBoundingClientRect(), y = b.top + Math.min(b.height / 2, 20), x0 = b.right - 24;
      var T = function (typ, x) { var tt = new Touch({ identifier: 7, target: p, clientX: x, clientY: y }); p.dispatchEvent(new TouchEvent(typ, { bubbles: true, cancelable: true, touches: typ === "touchend" ? [] : [tt], changedTouches: [tt] })); };
      T("touchstart", x0); await V(30); T("touchmove", x0 - 12); await V(30); T("touchmove", x0 - 120); await V(30); T("touchmove", x0 - 240); await V(30); T("touchend", x0 - 240); await V(400); };
    var slet = async function (p) { if (!p) return false; if (bf3Tlf()) await swipe(p); else { var k = knap(p, "Slet")[0] || [].filter.call(p.querySelectorAll("button"), function (x) { return x.getAttribute("aria-label") === "Slet" || x.textContent.trim() === "Slet"; })[0]; if (!k) return false; k.click(); } await V(6200); r = ib(); return true; };
    /* 5 · slet én besked og en hel samtale (det annullerede møde); teamets interne bliver stående */
    var forste = r.querySelector('#ib3Traad [data-ib3="besked"]'); n++;
    if (!(await slet(forste))) fejl.push("beskeden i samtalen kan ikke slettes");
    n++; if (liste("PRVKOB").some(function (b) { return b.id === "b1765500000001"; })) fejl.push("beskeden blev ikke slettet");
    n++; if (!liste("PRVKOB").some(function (b) { return b.fra === "team"; })) fejl.push("teamets interne besked blev slettet med");
    var aco = r.querySelector('[data-ib3="samtale"][data-kode="PRVACO"]'); n++;
    if (!(await slet(aco))) fejl.push("samtalen med det annullerede møde kan ikke slettes");
    var la = liste("PRVACO"); n++;
    if (la.some(function (b) { return /annulleret/.test(b.t); }) || la.length !== 1 || la[0].fra !== "team") fejl.push("det annullerede møde blev ikke slettet, eller teamets besked forsvandt (" + JSON.stringify(la.map(function (b) { return b.fra || "ida"; })) + ")");
    n++; if (r.querySelector('[data-ib3="samtale"][data-kode="PRVACO"]')) fejl.push("den slettede samtale står stadig");
    /* 6 · slet feedbacken og noterne */
    await slet(r.querySelector('[data-ib3="fb"]'));
    n++; if (!log.set["fb:PRVKOB:lektion_feedback_2-3:prv"] || r.querySelector('[data-ib3="fb"]')) fejl.push("feedbacken blev ikke slettet (huskes i dagens_tjek)");
    await slet(r.querySelector('[data-ib3="note"]'));
    n++; if ((RODEBUTIK || []).some(function (x) { return x.id === "prv-note1"; })) fejl.push("noten blev ikke slettet");
    await slet(r.querySelector('[data-ib3="placering"]'));
    n++; if (window.__ib3Uden.length) fejl.push("punktet uden placering blev ikke slettet");
    /* 7 · intet andet end beskeder og stubben blev skrevet */
    n++; var andet = skrevet.filter(function (s) { return s[0] !== "skema_svar"; }); if (andet.length) fejl.push("der blev skrevet i " + andet.map(function (s) { return s[0]; }).join(", "));
  } catch (e) { if (e) fejl.push("proben fejlede: " + (e.message || e)); }
  fejl.forEach(function (f) { console.log("SELE INDBAKKE3 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE INDBAKKE3 FEJL " + W + ": " + fejl.length + " fund" : "SELE INDBAKKE3 OK " + W + ": tre hvide afdelinger med dyb skygge og hvert punkt i sin flise; samtalen åbner, sender og står i rækkefølge; besked, samtale (annulleret møde), feedback og noter slettes direkte fra punktet; " + n + " målinger");
}, 3500);
