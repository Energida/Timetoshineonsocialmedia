/* HVER BESKED I SIN EGEN FLISE · SWIPE FOR AT SLETTE PÅ TELEFONEN · MINDRE SPILDPLADS (LÅST 13/12, Ida via Le Chef: »ALT af sådan noget her med forskellige beskeder skal have deres egen flise … slettes ved at swipe fra højre mod venstre på telefonen - så skraldespanden skal slettes … mindre spildplads«).
   Måler i Indbakken (tændt af proben): hver besked, samtale, feedback og note er sin egen hvide flise med 1 px #DEDEDE og den dybe skygge og luft imellem, ingen flise i en flise, ingen streg i punktet;
   knapperne står på datoens linje med trykfelt 44, og der er ingen tom luft under teksten. Telefonen: ingen skraldespand eller »Slet« på fliserne, swipe mod venstre fjerner flisen, »Fortryd« bringer den tilbage, og først når
   kvitteringen er væk, slettes den. Computeren: »Slet« står kun frem ved hover/fokus, med »Fortryd«. Basen stubbes i hukommelsen: intet skrives i basen. Køres af koer.sh på 390 og 1440. */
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
    ib3Aabn("PRVKOB"); await V(800); r = ib();
    var synl = function (e) { var c = getComputedStyle(e), q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && c.visibility !== "hidden" && Number(c.opacity) > 0.05; };
    var pkt = [].filter.call(r.querySelectorAll(".ib3-pkt"), function (p) { return p.getClientRects().length; });
    n++; if (pkt.length < 7) fejl.push("kun " + pkt.length + " punkter i Indbakken — prøven måler ikke det, den skal");
    var arter = {}; pkt.forEach(function (p) { arter[p.getAttribute("data-ib3")] = 1; });
    n++; ["besked", "samtale", "fb", "note", "placering"].forEach(function (a) { if (!arter[a]) fejl.push("ingen flise af slagsen »" + a + "« at måle"); });
    /* 1 · hvert punkt er sin egen hvide flise med 1 px #DEDEDE og den dybe skygge; ingen flise inde i en anden flise */
    pkt.forEach(function (p) { var c = getComputedStyle(p), t = p.textContent.trim().slice(0, 26); n++;
      if (c.backgroundColor !== "rgb(255, 255, 255)" || ["Top", "Right", "Bottom", "Left"].some(function (s) { return c["border" + s + "Width"] !== "1px" || c["border" + s + "Color"] !== "rgb(222, 222, 222)"; }) && p.getAttribute("data-aaben") !== "1" || !DYB.test(c.boxShadow) || parseFloat(c.borderTopLeftRadius) < 12)
        fejl.push("punktet »" + t + "« er ikke sin egen hvide flise med 1 px #DEDEDE og dyb skygge (" + c.backgroundColor + " · " + c.borderTopWidth + " " + c.borderTopColor + " · " + (DYB.test(c.boxShadow) ? "skygge" : "ingen dyb skygge") + ")");
      var ydre = p.parentElement && p.parentElement.closest(".ib3-pkt"); if (ydre) fejl.push("punktet »" + t + "« står inde i et andet punkts flise");   /* afsnittet om fliserne er en ramme (9/12), ikke et punkts flise */
      [].forEach.call(p.querySelectorAll(".bs3-n, .ib3-top, .bs3-s"), function (x) { var xc = getComputedStyle(x); if (xc.borderTopWidth !== "0px" && xc.borderTopStyle !== "none") fejl.push("der står en streg inde i punktet »" + t + "«"); });
    });
    /* luft mellem fliserne */
    for (var i = 1; i < pkt.length; i++) { var a1 = pkt[i - 1].getBoundingClientRect(), b1 = pkt[i].getBoundingClientRect();
      if (Math.abs(a1.left - b1.left) < 2 && b1.top > a1.top) { n++; if (b1.top - a1.bottom < 8) fejl.push("ingen luft mellem »" + pkt[i - 1].textContent.trim().slice(0, 18) + "« og »" + pkt[i].textContent.trim().slice(0, 18) + "« (" + Math.round(b1.top - a1.bottom) + " px)"); } }
    /* 3 · mindre spildplads: knapperne står på datoens linje, ingen tom luft under teksten */
    pkt.forEach(function (p) { var t = p.textContent.trim().slice(0, 26), et = p.querySelector(".bs3-et"), kn = p.querySelector(".ib3-knapper"); var pr = p.getBoundingClientRect();
      if (et && kn && kn.getClientRects().length) { n++; var e1 = et.getBoundingClientRect(), k1 = kn.getBoundingClientRect(); if (Math.abs((e1.top + e1.bottom) / 2 - (k1.top + k1.bottom) / 2) > 10) fejl.push("knapperne i »" + t + "« står ikke på linje med datoen"); }
      var sidst = [].filter.call(p.children, function (x) { return x.getClientRects().length; }).pop(); if (sidst) { n++; var luft = pr.bottom - sidst.getBoundingClientRect().bottom; if (luft > 18) fejl.push("der er " + Math.round(luft) + " px tom luft under teksten i »" + t + "«"); } });
    [].forEach.call(r.querySelectorAll(".ib3-knap"), function (b) { if (!synl(b)) return; try { b.scrollIntoView({ block: "center" }); } catch (e) {} var q = b.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; if (q.height >= 44) return; n++;
      var op = document.elementFromPoint(cx, cy - 21), ned = document.elementFromPoint(cx, cy + 21); if (!(op && b.contains(op) && ned && b.contains(ned))) fejl.push("knappen »" + b.textContent.trim() + "« har ikke et trykfelt på 44"); });
    /* 2 · slet: ingen skraldespand på telefonen, swipe mod venstre sletter med Fortryd; på computeren står »Slet« kun frem ved hover/fokus */
    var sletSynlig = function (p) { return [].filter.call(p.querySelectorAll("button"), function (x) { return (x.textContent.trim() === "Slet" || x.getAttribute("aria-label") === "Slet" || x.classList.contains("bs-skrald")) && synl(x); }); };
    var kvitFortryd = function () { var k = document.getElementById("husKvit"); return k && k.classList.contains("on") && k.querySelector(".hus-kvit-fortryd"); };
    var swipe = async function (p) { var b = p.getBoundingClientRect(), y = b.top + Math.min(b.height / 2, 20), x0 = b.right - 24;
      var T = function (typ, x) { var t = new Touch({ identifier: 7, target: p, clientX: x, clientY: y }); p.dispatchEvent(new TouchEvent(typ, { bubbles: true, cancelable: true, touches: typ === "touchend" ? [] : [t], changedTouches: [t] })); };
      T("touchstart", x0); await V(30); T("touchmove", x0 - 12); await V(30); T("touchmove", x0 - 120); await V(30); T("touchmove", x0 - 240); await V(30); T("touchend", x0 - 240); await V(500); };
    var note = function () { return r.querySelector('[data-ib3="note"]'); };
    if (bf3Tlf()) {
      pkt.forEach(function (p) { n++; if (sletSynlig(p).length) fejl.push("der står en skraldespand eller »Slet« på flisen »" + p.textContent.trim().slice(0, 24) + "« på telefonen");
        if (!p.getAttribute("data-slet") || !p.parentElement.classList.contains("bs3-swipe")) fejl.push("flisen »" + p.textContent.trim().slice(0, 24) + "« kan ikke swipes væk"); });
      var no = note(); if (!no) fejl.push("ingen note at swipe");
      else {
        await swipe(no); r = ib(); n++;
        if (note()) fejl.push("swipe mod venstre fjernede ikke noten");
        n++; var fo = kvitFortryd(); if (!fo) fejl.push("kvitteringen efter swipe har ikke »Fortryd«");
        n++; if (!(RODEBUTIK || []).some(function (x) { return x.id === "prv-note1"; })) fejl.push("noten blev slettet, før »Fortryd« kunne nås");
        if (fo) { fo.click(); await V(6000); r = ib(); n++; if (!note() || !(RODEBUTIK || []).some(function (x) { return x.id === "prv-note1"; })) fejl.push("»Fortryd« bragte ikke noten tilbage"); }
        if (note()) { await swipe(note()); await V(6000); r = ib(); n++; if ((RODEBUTIK || []).some(function (x) { return x.id === "prv-note1"; }) || note()) fejl.push("noten blev ikke slettet efter swipe, da kvitteringen var væk"); }
      }
    } else {
      pkt.forEach(function (p) { n++; if (sletSynlig(p).length) fejl.push("»Slet« står fast på flisen »" + p.textContent.trim().slice(0, 24) + "« uden hover"); });
      var no2 = note(), mp = no2 && no2.querySelector(".ib3-knap"); if (mp) { for (var fi = 0; fi < 4 && !sletSynlig(no2).length; fi++) { mp.focus(); await V(300); try { document.getAnimations().forEach(function (x) { try { x.finish(); } catch (e) {} }); } catch (e) {} if (document.activeElement !== mp) mp.focus(); }   /* siden kan tage fokus efter tegningen; overgangen er 120 ms */ n++; if (!sletSynlig(no2).length) fejl.push("»Slet« kommer ikke frem, når flisen har fokus"); }
      var sk = no2 && [].filter.call(no2.querySelectorAll("button"), function (x) { return x.textContent.trim() === "Slet" || x.getAttribute("aria-label") === "Slet"; })[0];
      if (!sk) fejl.push("noten har ingen »Slet« i flisen");
      else { sk.click(); await V(500); r = ib(); n++; if (note()) fejl.push("»Slet« fjernede ikke noten"); n++; var fo2 = kvitFortryd(); if (!fo2) fejl.push("kvitteringen har ikke »Fortryd«");
        n++; if (!(RODEBUTIK || []).some(function (x) { return x.id === "prv-note1"; })) fejl.push("noten blev slettet, før »Fortryd« kunne nås");
        if (fo2) { fo2.click(); await V(6000); r = ib(); n++; if (!note()) fejl.push("»Fortryd« bragte ikke noten tilbage"); } }
    }
    n++; var andet = skrevet.filter(function (s) { return s[0] !== "skema_svar"; }); if (andet.length) fejl.push("der blev skrevet i " + andet.map(function (s) { return s[0]; }).join(", "));
  } catch (e) { if (e) fejl.push("proben fejlede: " + (e.message || e)); }
  fejl.slice(0, 16).forEach(function (f) { console.log("SELE EGENFLISE FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE EGENFLISE FEJL " + W + ": " + fejl.length + " fund" : "SELE EGENFLISE OK " + W + ": " + n + " målinger — hvert punkt i sin egen hvide flise med skygge og kant og luft imellem, knapperne på datoens linje, " + (W < 1000 ? "ingen skraldespand, swipe mod venstre sletter med Fortryd" : "»Slet« kun ved hover/fokus, med Fortryd"));
}, 3500);
