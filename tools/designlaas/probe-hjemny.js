/* SLUKKER SELV (24/12, som KALDAGTOP-rettelsen): prøven måler Hjem 2, som det var før HJOVS; HJOVS står tændt i koden efter Idas ja til v13, så kontakten slukkes her først. Køb i dag (window.__LIVE_HTML) bygges forfra uden HJOVS, ellers mangler »You got this lige nu« (#bsNu) fra første tegning (25/12). HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof LIVE_DATA !== "undefined" && LIVE_DATA && typeof liveOverblikHtml === "function") window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {} try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* DET NYE HJEM I BACKSTAGE (Ida 12/12 via Le Chef) — bygget SLUKKET bag HJ_NY_TIL; proben tænder kontakten selv.
   Rækkefølgen: I dag (rød) · To-do · Aktive kunder · genveje · fastgjorte lister fra Get shit done · Kommende aftaler, og tallene under. Hver afdeling er én hvid flise med kant #DEDEDE og dyb skygge.
   Rummets bånd har »Fastgør til Hjem« (nålen ved navnet; ⋯ er kun Omdøb · Flyt · Slet) · listen »Udvikling« står som egen flise med tilføj (grå mikrofon) · et punkt kan klares (basen: klaret + tid) og ses under »Lavet« · en frist lægger punktet i »Kommende aftaler« ·
   hold og træk flytter en flise, og rækkefølgen gemmes (doer_orden, side »hjem«). Basen stubbes i hukommelsen; intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var gl = { sb: window.sb, mrRumHent: window.mrRumHent, mrNoterHent: window.mrNoterHent, vane: window.vaneGemRow, rum: MR_RUM, noter: MR_NOTER, ark: window.bf3ValgArk, haengHent: window.haengHent, haeng: HAENG, dtHent: window.dtHent };
  var DB = { mr_rum: [], mr_rum_noter: [] }, gemtOrden = null, arkValg = null;
  var fake = function (t) {
    var q = { op: "select", patch: null, f: [] };
    var b = { select: function () { return b; }, eq: function (k, v) { q.f.push([k, v]); return b; }, order: function () { return b; }, limit: function () { return b; }, single: function () { return b; },
      update: function (p) { q.op = "update"; q.patch = p; return b; }, insert: function (p) { q.op = "insert"; q.patch = p; return b; }, delete: function () { q.op = "delete"; return b; },
      then: function (res, rej) { try {
        var tab = DB[t] || [], hit = tab.filter(function (r) { return q.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
        if (q.op === "update") hit.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(q.patch))); });
        if (q.op === "insert") { var r = Object.assign({ id: "ny" + Date.now(), oprettet: new Date().toISOString(), klaret: false }, q.patch); tab.push(r); hit = [r]; }
        res({ data: JSON.parse(JSON.stringify(hit)), error: null }); } catch (e) { rej(e); } } };
    return b;
  };
  try {
    try { HJ_NY_TIL = true; } catch (e) {}
    window.sb = { from: fake }; try { sb = window.sb; } catch (e) {}
    window.mrRumHent = async function () {}; window.mrNoterHent = async function () {}; try { mrRumHent = window.mrRumHent; mrNoterHent = window.mrNoterHent; } catch (e) {}
    window.vaneGemRow = function (k, v) { if (k === "doer_orden") gemtOrden = JSON.parse(JSON.stringify(v)); }; try { vaneGemRow = window.vaneGemRow; } catch (e) {}
    window.haengHent = async function () {}; window.dtHent = async function () {}; window.haengGemAlle = function () {};
    var iso = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
    HAENG = [{ id: "pt1", t: "PRØVE to-do", dato: iso(0), sfaere: "energida" }, { id: "pt2", t: "PRØVE senere", dato: iso(2), sfaere: "energida" }]; window.__HAENG_HENTET = true;
    DB.mr_rum = [{ id: "prv-udv", navn: "Udvikling", aktiv: true, felter: {} }, { id: "prv-rum2", navn: "Prøverummet", aktiv: true, felter: {} }];
    DB.mr_rum_noter = ["Energida på Facebook", "Medlemsportalen", "Nyhedsbreve hver måned", "Time to Shine som ét menupunkt"].map(function (t, i) { return { id: "prv-p" + i, rum_id: "prv-udv", tekst: t, slags: "tjekliste", klaret: false, oprettet: "2026-12-12T08:0" + i + ":00Z" }; });
    try { DT.kunder = ["Prøve Blomster", "Prøve Optik", "Prøve Smykker", "Prøve Sko"].map(function (f, i) { return { k: "PRV" + i, firma: f, navn: f, status: "spor", aabne: 20, setAabne: 10 - i, uge7: 2, sidstDage: 0, laengst: "2." + (6 - i), laengstN: 2006 - i, laengstP: 0.5 - i / 10 }; }); DT.hentet = Date.now(); } catch (e) {}
    MR_FELTER_KLAR = true; MR_RUM = JSON.parse(JSON.stringify(DB.mr_rum)); MR_NOTER = JSON.parse(JSON.stringify(DB.mr_rum_noter));
    /* 1 · »Fastgør til Hjem« i rummets BÅND (Le Chef 13/12: låsen 9/12 »en side fastgøres i sidens bånd«; ⋯ har kun Omdøb · Flyt · Slet — STUDIOENS)
       Et rum (ikke Udvikling, som udvFroe fastgør af sig selv) åbnes som Ida åbner det, nålen ved rummets navn i båndet trykkes, og skrivningen i rummets felter måles. Fejler, hvis rummet ikke kan fastgøres. */
    try { await mrRumAaben("prv-rum2"); } catch (e) { fejl.push("rummet kunne ikke åbnes: " + e.message); } await V(1500); try { bsBaandTegn(); } catch (e) {} await V(300);
    var naal = document.querySelector("#dashMain > .bs-baand .bs-side-naal"); n++;
    if (!naal || !naal.getClientRects().length) fejl.push("rummets bånd har ingen synlig nål til »Fastgør til Hjem«");
    else {
      if ((naal.getAttribute("aria-label") || "") !== "Fastgør til Hjem") fejl.push("nålen i rummets bånd siger »" + naal.getAttribute("aria-label") + "«, ikke »Fastgør til Hjem«");
      naal.click(); await V(900); n++;
      if (!DB.mr_rum[1].felter.hjem) fejl.push("nålen i rummets bånd gemte ikke »Fastgør til Hjem« i rummets felter");
      var naal2 = document.querySelector("#dashMain > .bs-baand .bs-side-naal"); n++;
      if (!naal2 || !naal2.classList.contains("on") || naal2.getAttribute("aria-label") !== "Fjern fra Hjem") fejl.push("nålen i rummets bånd er ikke fyldt (»Fjern fra Hjem«) efter tryk");
      else { naal2.click(); await V(900); n++; if (DB.mr_rum[1].felter.hjem) fejl.push("nålen i rummets bånd fjernede ikke rummet fra Hjem igen"); }
    }
    if (!DB.mr_rum[0].felter.hjem) await gsdHjemSaet("prv-udv", true);   /* resten af prøven måler Hjem med listen fastgjort */
    /* 2 · Hjem i den nye rækkefølge */
    try { visDashSide("overblik"); } catch (e) {} await V(600); try { await dashForsideTegn(); } catch (e) {} await V(1500);
    var g = document.getElementById("hjNy"); n++;
    if (!g) fejl.push("det nye Hjem er ikke tegnet (#hjNy mangler)"); else {
      /* FANERNE (Idas klik 15/12 »Ja, læg det ud«): To-do og Udvikling er faner i ÉN flise (data-doer hjafd-todo), og computeren har to faste spalter: venstre I dag · Køb i dag · Kapløbet, højre Aktive kunder · fanerne · genveje · Kommende aftaler */
      var FAN = typeof hjFanerTil === "function" && hjFanerTil(), boks = document.getElementById("hjFaner");
      var boern = FAN && W >= 900 ? [].concat([].slice.call((document.getElementById("hjKolV") || {}).children || []), [].slice.call((document.getElementById("hjKolH") || {}).children || [])) : [].slice.call(g.children);
      var orden = boern.map(function (x) { return x.dataset.doer || ""; }).filter(function (k) { var e = g.querySelector('[data-doer="' + k + '"]'); return e && e.getClientRects().length; });
      var TLF = W < 900;
      var forv = FAN ? (TLF ? ["hjafd-idag", "hjafd-todo", "hjafd-inde", "hjafd-kap", "hjafd-genveje", "hjafd-ygt", "hjafd-aftaler", "hjafd-forr"] : ["hjafd-idag", "hjafd-inde", "hjafd-todo", "hjafd-genveje", "hjafd-aftaler"])
        : TLF ? ["hjafd-idag", "hjafd-todo", "hjafd-inde", "hjafd-kap", "hjafd-genveje", "gsd-prv-udv", "hjafd-ygt", "hjafd-aftaler", "hjafd-forr"] : ["hjafd-idag", "hjafd-todo", "hjafd-inde", "hjafd-genveje", "hjafd-aftaler", "gsd-prv-udv"];
      if (FAN) { n++; if (!boks || !boks.querySelector(':scope > [data-doer="gsd-prv-udv"]') || !boks.querySelector(":scope > #bsTodoHjem")) fejl.push("To-do og Udvikling står ikke som faner i den ene flise"); }
      forv = forv.filter(function (k) { if (k === "hjafd-ygt") { var y = document.getElementById("bsNuRes"), y2 = document.getElementById("bsNu"); return !!((y && y.textContent.trim()) || (y2 && y2.textContent.trim())); } return k !== "hjafd-genveje" || (typeof KUNDE_PINS !== "undefined" && KUNDE_PINS.length); });
      var ix = forv.map(function (k) { return orden.indexOf(k); }); n++;
      if (ix.some(function (i) { return i < 0; }) || ix.some(function (i, j) { return j && i < ix[j - 1]; })) fejl.push("rækkefølgen er ikke " + forv.join(" · ") + " (" + orden.join(" ") + ")");
      var t2 = document.getElementById("hjNyTal"); n++;
      /* GODDAGHILSEN (Ida 23/12: »HVAD SATAN er dette goddag ida??? Det skal fjernes NU!!! Det har jeg ALDRIG godkendt!!«): ingen »Goddag, Ida« (.hj-hilsen) på Hjem — heller ikke på telefonen */
      var hl = document.querySelector(".hj-hilsen"); n++;
      if (hl) fejl.push("»" + hl.textContent.trim().slice(0, 30) + "« (.hj-hilsen) står stadig på Hjem — Ida har aldrig godkendt den");
      n++; [].forEach.call(document.querySelectorAll("#dside-overblik *"), function (e) { if (e.children.length === 0 && e.getClientRects().length && /^God(morgen|dag|aften), Ida$/.test(e.textContent.trim())) fejl.push("»" + e.textContent.trim() + "« står på Hjem"); });
      [].forEach.call(document.querySelectorAll("#dside-overblik .bs-hero"), function (h) { var q = h.getBoundingClientRect(); if (q.height > 0 && q.width > 0 && parseFloat(getComputedStyle(h).fontSize) >= 30) fejl.push("en stor hero står under båndet på Hjem (" + h.className + ")"); });
      var tv = document.getElementById("hjtVer"), tr = [].filter.call(document.querySelectorAll("#bsTodoHjem .hjt-rk"), function (x) { return x.getClientRects().length; }).length; n++;
      if (tv && tr && !new RegExp("To-do · " + tr + "(\\D|$)").test(tv.textContent)) fejl.push("tallet ved To-do (" + tv.textContent.trim() + ") følger ikke rullemenuen (" + tr + " vist)");
      if (TLF) { n++; if (!/Se alle/.test((document.querySelector("#bsKap .kap-alle") || {}).textContent || "") || !document.querySelector("#bsKap .kap-alle").getClientRects().length) fejl.push("Kapløbet har ikke »Se alle« under de 3"); }
      var yv = document.querySelector("#bsNu > .bs3-ver"); n++; if (yv && yv.getClientRects().length) { var ys = yv.firstElementChild; if (!ys || ys.textContent.trim() !== "You got this lige nu" || ys.getClientRects().length !== 1) fejl.push("»You got this lige nu« står ikke på én linje med antallet som etiket (" + yv.textContent.trim() + ")"); }
      if (TLF) { if ((t2 && t2.getClientRects().length) || (document.getElementById("bsTabel") && document.getElementById("bsTabel").getClientRects().length)) fejl.push("Køb i dag / rabatkode / Vejen / tabellen står på telefonens Hjem (kun computer)");
        var kb = [].filter.call(document.querySelectorAll("#bsKap .kap-bane"), function (x) { return x.getClientRects().length; }); n++;
        if (kb.length !== 3) fejl.push("den lille Kapløbet viser " + kb.length + " rækker, ikke 3");
        if ([].some.call(document.querySelectorAll("#bsKap :is(.kap-spor, .kap-uge)"), function (x) { return x.getClientRects().length; })) fejl.push("den lille Kapløbet har stadig spor eller ugetekst"); }
      else if (!t2 || g.compareDocumentPosition(t2) & 2) fejl.push("tallene står ikke under det, hun skal gøre");
      /* 3 · hver afdeling er én hvid flise */
      [].forEach.call(document.querySelectorAll("#hjNy > [data-doer]:not(.hj-gv):not(#bsLive), #hjNy > .hj-kol > [data-doer]:not(.hj-gv):not(#bsLive), #hjNyTal > [data-doer]:not(#bsLive), #bsLive .lv-foer, #bsLive .lv-rest .lv-afd"), function (a) { if (!a.getClientRects().length || !a.textContent.trim()) return; var cs = getComputedStyle(a); n++;
        var roedR = !!a.querySelector(":scope > .bs3-roed");
        if (!a.dataset.doer) a.dataset.doer = a.className.split(" ")[0];
        if ((!roedR && cs.backgroundColor !== "rgb(255, 255, 255)") || cs.borderTopWidth !== "1px" || (!roedR && cs.borderTopColor !== "rgb(222, 222, 222)") || !/0px 28px 56px/.test(cs.boxShadow)) fejl.push("afdelingen " + a.dataset.doer + " er ikke én hvid flise med kant og dyb skygge (" + cs.backgroundColor + ", " + cs.borderTopWidth + " " + cs.borderTopColor + ")"); });
      /* 4 · Udvikling-flisen */
      if (FAN) { hjFaneVaelg("gsd-prv-udv"); await V(150); }
      var u = g.querySelector('[data-doer="gsd-prv-udv"]'); n++;
      if (!u) fejl.push("listen »Udvikling« står ikke på Hjem"); else {
        var ver = u.querySelector(".bs3-ver"); n++; if (!ver || ver.textContent.trim().indexOf("Udvikling") !== 0) fejl.push("flisens overskrift er ikke rummets navn (" + (ver ? ver.textContent.trim() : "ingen") + ")");
        var synl = [].filter.call(u.querySelectorAll(".hjt-rk"), function (x) { return x.getClientRects().length; }).length; n++;
        if (u.querySelectorAll(".hjt-rk").length !== 4 || synl !== 3) fejl.push("flisen viser ikke rummets punkter rigtigt (" + u.querySelectorAll(".hjt-rk").length + " i alt, " + synl + " synlige)");
        n++; var sa = u.querySelector(".gsd-alle-k"); if (!sa || !sa.getClientRects().length || !/Se alle/.test(sa.textContent)) fejl.push("Udvikling har ikke »Se alle« under de 3 punkter (Le Chef 13/12: højst 3 på alle bredder)");
        var r0 = u.querySelector(".hjt-rk"), rc = r0 && getComputedStyle(r0); n++; if (rc && (rc.boxShadow === "none" || rc.borderTopWidth !== "1px" || rc.borderTopColor !== "rgb(222, 222, 222)")) fejl.push("punkterne står ikke som hver sin hvide flise med kant og skygge (låsen 13/12: hver besked i egen flise)");
        n++; if (!u.querySelector(".brief-mik")) fejl.push("tilføj-feltet har ikke den grå mikrofon");
        var rk0 = u.querySelector(".hjt-rk"), rr = rk0 && rk0.getBoundingClientRect(), ur = (u.closest("#hjFaner") || u).getBoundingClientRect(); n++;
        if (rr && (rr.left < ur.left + 12 || rr.right > ur.right - 12)) fejl.push("punkterne står ikke inde i flisen");
        /* tilføj */
        var f = document.getElementById("gsdNy_prv-udv"); f.value = "PRØVE nyt punkt"; await gsdPunktNy("prv-udv"); await V(200); n++;
        if (!DB.mr_rum_noter.some(function (x) { return x.tekst === "PRØVE nyt punkt" && x.rum_id === "prv-udv"; })) fejl.push("et nyt punkt blev ikke gemt i rummet");
        /* frist → Kommende aftaler */
        await gsdFelterGem("prv-udv", function (ff) { ff.frister = { "prv-p1": { dato: iso(4), tid: "09:00" } }; }); gsdHjemTegnEt("prv-udv"); await V(200);
        var aft = g.querySelector('[data-doer="hjafd-aftaler"]'); n++;
        if (aft && /Medlemsportalen/.test(aft.textContent)) fejl.push("punktet med frist står to steder (også under »Kommende aftaler«)");
        n++; if (!/kl\. 09\.00/.test(g.querySelector('[data-doer="gsd-prv-udv"]').textContent)) fejl.push("fristen står ikke ved punktet");
        /* klaret → basen + Lavet */
        await gsdPunktKlar("prv-udv", "prv-p0", true); await V(600); n++;
        var p0 = DB.mr_rum_noter.find(function (x) { return x.id === "prv-p0"; });
        if (!p0.klaret || !(DB.mr_rum[0].felter.klaret || {})["prv-p0"]) fejl.push("klaret blev ikke gemt i basen med tidspunkt");
        n++; var kv = document.getElementById("husKvit"); if (!kv || !kv.querySelector(".hus-kvit-fortryd")) fejl.push("kvitteringen »Markeret som lavet.« har ingen Fortryd");
        gsdRulVaelg("prv-udv", "lavet"); await V(150); n++;
        if (!/Energida på Facebook/.test(g.querySelector('[data-doer="gsd-prv-udv"]').textContent)) fejl.push("det klarede punkt står ikke under »Lavet«");
        GSD_FILTER = {}; gsdHjemTegnEt("prv-udv");
        if (FAN) { hjFaneVaelg("todo"); await V(150); }
      }
      /* 5 · hold og træk: To-do flyttes efter Aktive kunder, og rækkefølgen gemmes */
      var todo = g.querySelector('[data-doer="hjafd-todo"]'), inde = g.querySelector('[data-doer="hjafd-inde"]');
      /* FANERNE på computeren (15/12): fanerne står allerede efter Aktive kunder i højre spalte, så her trækkes Aktive kunder ned efter fanerne — samme træk, samme gem (doer_orden.hjemh) */
      if (FAN && !TLF && todo && inde) { var bytte = todo; todo = inde; inde = bytte; }
      if (todo && inde) {
        try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {} window.scrollTo(0, todo.getBoundingClientRect().top + scrollY - 10); await V(150);
        var a = (FAN && todo.querySelector(":scope > .hj-faner-chips")) || todo.querySelector(".bs3-ver") || todo, ra = a.getBoundingClientRect(), x0 = ra.left + 8, y0 = ra.top + ra.height / 2;
        var ev = function (typ, x, y, tg) { (tg || a).dispatchEvent(new PointerEvent(typ, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0 })); };
        ev("pointerdown", x0, y0); await V(550);
        var ri = inde.getBoundingClientRect(), x1 = ri.left + ri.width / 2, y1 = ri.top + ri.height * 0.7;
        var gg = todo.parentElement; ev("pointermove", x0 + 2, y0 + 12, gg); await V(40); ev("pointermove", x1, y1, gg); await V(60); ev("pointerup", x1, y1, gg); await V(400);
        var efter = [].map.call(todo.parentElement.children, function (x) { return x.dataset.doer || ""; }); n++;
        var kF = todo.dataset.doer, kM = inde.dataset.doer;
        if (efter.indexOf(kF) < efter.indexOf(kM)) fejl.push("hold og træk flyttede ikke To-do efter Aktive kunder (" + efter.join(" ") + " · a " + Math.round(y0) + " inde " + Math.round(y1) + " vh " + innerHeight + " under " + ((document.elementFromPoint(x1, y1) || {}).className || "") + ")");
        var ok = gemtOrden && gemtOrden[TLF ? "hjemtlf" : (FAN ? "hjemh" : "hjem")]; n++; if (!ok || ok.indexOf(kF) < ok.indexOf(kM)) fejl.push("den nye rækkefølge blev ikke gemt pr. bruger (doer_orden.hjem)");
      }
      /* 7 · Idas udviklingsliste (Le Chef 13/12): de otte punkter lægges ind én gang i »Udvikling« uden frister, et punkt der står der i forvejen lægges ikke ind igen, og anden gang sker intet */
      var vr = window.vaneRow, vg = window.vaneGemRow, maerke = null;
      window.vaneRow = async function (k) { return k === "udvikling_lagt_ind" ? maerke : null; }; window.vaneGemRow = async function (k, v) { if (k === "udvikling_lagt_ind") maerke = JSON.parse(JSON.stringify(v)); return true; };
      try { vaneRow = window.vaneRow; vaneGemRow = window.vaneGemRow; } catch (e) {}
      for (var w = 0; w < 40 && typeof UDV_FROE_KOERER !== "undefined" && UDV_FROE_KOERER; w++) await V(250);   /* appens egen kørsel ved sidestart skal være færdig */
      var LST0 = ["Biblioteket som komplet vidensbank", "Find opskrifterne fra Notion", "Time to Shine som ét menupunkt", "YGT-videoerne til Time to Shine", "Nyhedsbreve", "Energida på Facebook", "Medlemsportalen", "Færdiggøre kostvejlederuddannelsen"];
      var stod = DB.mr_rum_noter.filter(function (x) { return x.rum_id === "prv-udv" && LST0.indexOf(x.tekst) > -1; }).length;   /* prøvens rum har allerede to af punkterne: de lægges ikke ind igen */
      var foer = DB.mr_rum_noter.length, r1 = false, r2 = true; try { r1 = await udvFroe(); r2 = await udvFroe(); } catch (e) { fejl.push("udviklingslisten kunne ikke lægges ind: " + e.message); } n++;
      var iUdv = DB.mr_rum_noter.filter(function (x) { return x.rum_id === "prv-udv"; }).map(function (x) { return x.tekst; });
      var LST = ["Biblioteket som komplet vidensbank", "Find opskrifterne fra Notion", "Time to Shine som ét menupunkt", "YGT-videoerne til Time to Shine", "Nyhedsbreve", "Energida på Facebook", "Medlemsportalen", "Færdiggøre kostvejlederuddannelsen"];
      var mangler = LST.filter(function (x) { return iUdv.filter(function (y) { return y === x; }).length !== 1; });
      if (!r1 || mangler.length || DB.mr_rum_noter.length - foer !== 8 - stod || !stod || r2) fejl.push("udviklingslisten blev ikke lagt ind én gang i »Udvikling« (mangler eller dobbelt: " + mangler.join(", ") + "; nye " + (DB.mr_rum_noter.length - foer) + ")");
      n++; var fr = (DB.mr_rum[0].felter || {}).frister || {}; if (DB.mr_rum_noter.some(function (x) { return x.rum_id === "prv-udv" && /^ny/.test(String(x.id)) && fr[x.id]; })) fejl.push("udviklingslistens punkter fik en frist");
      window.vaneRow = vr; window.vaneGemRow = vg; try { vaneRow = vr; vaneGemRow = vg; } catch (e) {}
      /* 6 · ingen versaler, intet vandret rul */
      [].forEach.call(document.querySelectorAll("#hjNy *, #hjNyTal *"), function (e) { if (!e.getClientRects().length || !e.childNodes.length) return; var tx = [].filter.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }).length; if (!tx) return; var cs = getComputedStyle(e); if (cs.textTransform === "uppercase" && fejl.length < 20) fejl.push("»" + e.textContent.trim().slice(0, 20) + "« står i versaler"); });
      n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally {
    window.sb = gl.sb; try { sb = gl.sb; } catch (e) {} window.mrRumHent = gl.mrRumHent; window.mrNoterHent = gl.mrNoterHent; try { mrRumHent = gl.mrRumHent; mrNoterHent = gl.mrNoterHent; } catch (e) {}
    window.vaneGemRow = gl.vane; try { vaneGemRow = gl.vane; } catch (e) {} MR_RUM = gl.rum; MR_NOTER = gl.noter; HAENG = gl.haeng; window.haengHent = gl.haengHent; window.dtHent = gl.dtHent;
    try { delete BS_ORDEN.hjem; delete BS_ORDEN.hjemtlf; } catch (e) {} try { HJ_NY_TIL = false; } catch (e) {}
  }
  fejl.forEach(function (f) { console.log("SELE HJEMNY FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE HJEMNY FEJL " + W + ": " + fejl.length + " fund" : "SELE HJEMNY OK " + W + ": det nye Hjem står i handle-rækkefølgen med hvide fliser; Udvikling fastgøres, tilføjes, får frist ved punktet, klares til »Lavet«, telefonen følger UX-analysen, og fliserne flyttes og huskes (" + n + " tjek)");
}, 2500);
