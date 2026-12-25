/* SLUKKER SELV (24/12, som KALDAGTOP-rettelsen): prøven måler Hjem, som det var før HJOVS; HJOVS står tændt i koden efter Idas ja til v13, så kontakten slukkes her først. HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* 13/12 · FØLGER KONTAKTEN HJ_NY_TIL (byggetrådens spærre: alle overblik-prøver grønne slukket OG tændt): slukket måles Hjem som 3654 (første gren, uændret),
   tændt måles Hjem 2 efter DEN STØRSTE REGEL (anden gren). */
if (!(typeof hjNyTil === "function" && hjNyTil())) {
/* v____ · HVERT AFSNIT PÅ BACKSTAGES HJEM STÅR I EN RAMME (spærre for fejlen 8/12: Hjem blev bygget før låsen 25/11 og aldrig fejet; Ida 7/12: »lav tydelige baggrundsfliser
   på mit admin dashboard så tingene der hænger sammen er rammet ind!«). Hver synlig flise på Hjem (hvid flade med runde hjørner og kant eller skygge) skal have en forælder,
   der er husets afsnitsramme: #F8F8F8, kant #DEDEDE, hjørne 20. Og feltet »Tilføj to-do« på Hjem har ingen mikrofon (Idas klik 8/12). Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], fliser = 0, rammer = [];
  try {
    var rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik");
    if (!rod || !rod.getClientRects().length) { try { visDashSide("overblik"); } catch (e) {} await V(1500); rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik"); }
    if (!rod || !rod.getClientRects().length) fejl.push("Backstages Hjem blev ikke tegnet");
    else {
      /* 11/12 (Ida: »jeg vil heller ikke have den grå baggrund her! følg manualen«): afsnittet er stadig rammen om fliserne, men uden grå flade og kant — etiket + hvide fliser direkte på siden (spærre HJEMLAAS) */
      var erRamme = function (e) { var c = getComputedStyle(e); return e.matches(".hj-ramme, .lv-foer, #bsNu, #bsNuRes, .lv-rest .lv-afd, #bsKap, #bsTabel, #bsInde, #bsTodoHjem") && (c.backgroundColor === "rgba(0, 0, 0, 0)" || c.backgroundColor === "transparent") && !(parseFloat(c.borderTopWidth) > 0); };
      var erFlise = function (e) { var c = getComputedStyle(e); if (c.backgroundColor !== "rgb(255, 255, 255)" || !(parseFloat(c.borderTopLeftRadius) >= 10)) return false; return c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0; };
      [].forEach.call(rod.querySelectorAll("*"), function (e) {
        if (!e.getClientRects().length) return; var q = e.getBoundingClientRect(); if (q.width < 60 || q.height < 30) return;
        if (!erFlise(e)) return; if (e.closest(".bs3-grid4")) return;   /* genvejene står ved coveret (4/10), ikke i et afsnit */
        fliser++; var r = null; for (var p = e.parentElement; p && p !== rod.parentElement; p = p.parentElement) { if (erRamme(p)) { r = p; break; } }
        if (!r) { if (fejl.length < 12) fejl.push("flisen »" + (e.textContent || "").trim().slice(0, 30) + "« (" + String(e.className).slice(0, 30) + ") står ikke i en afsnitsramme"); } else if (rammer.indexOf(r) < 0) rammer.push(r); });
      if (fliser < 3) fejl.push("kun " + fliser + " fliser fundet på Hjem — prøven måler ikke det, den skal");
      if (!fejl.length && rammer.length < 2) fejl.push("kun " + rammer.length + " afsnitsramme på Hjem");
      var felt = [].filter.call(rod.querySelectorAll("input, textarea"), function (i) { return /tilføj to-do/i.test(i.getAttribute("placeholder") || "") && i.getClientRects().length; })[0];
      if (!felt) fejl.push("feltet »Tilføj to-do« blev ikke fundet på Hjem");
      else { var vaert = felt.closest(".sendfelt, .hjt-fl") || felt.parentElement; var mik = [].filter.call(vaert.querySelectorAll("button, [role=button]"), function (b) { return b.getClientRects().length && /mik|tal i stedet/i.test((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + b.className); });
        if (mik.length) fejl.push("feltet »Tilføj to-do« på Hjem har en mikrofon"); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE HJEMRAMMER FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMRAMMER FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMRAMMER OK " + innerWidth + ": " + fliser + " fliser på Backstages Hjem står i " + rammer.length + " afsnitsrammer, og »Tilføj to-do« har ingen mikrofon");
}, 3500);
} else {
/* v____ · HVERT AFSNIT PÅ BACKSTAGES HJEM STÅR I EN RAMME (spærre for fejlen 8/12: Hjem blev bygget før låsen 25/11 og aldrig fejet; Ida 7/12: »lav tydelige baggrundsfliser
   på mit admin dashboard så tingene der hænger sammen er rammet ind!«). Hver synlig flise på Hjem (hvid flade med runde hjørner og kant eller skygge) skal have en forælder,
   der er husets afsnitsramme: #F8F8F8, kant #DEDEDE, hjørne 20. Og feltet »Tilføj to-do« på Hjem har ingen mikrofon (Idas klik 8/12). Køres af koer.sh på 390 og 1440. */
/* 13/12: rækkerne i Kapløbet, to-do og de fastgjorte lister er hver sin flise inde i afdelingen (låsen »hver besked i egen flise«) — EGENFLISE måler dem; alt andet må stadig ikke have egen skygge i en afdeling */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], fliser = 0, rammer = [];
  try {
    /* med kunder i Hjems tal (én er gået i stå), så den røde talflise også måles (fundet 12/12) */
    try { visDashSide("overblik"); } catch (e) {} await V(600); window.dtHent = async function () {}; try { await dashForsideTegn(); } catch (e) {}
    try { var nu0 = new Date().toISOString(); DT.kunder = ["PRVA", "PRVB"].map(function (k, i) { VIRKSOMHEDSKODER[k] = { virksomhed: i ? "Prøve Smykker" : "Prøve Blomster", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true }; var r = dtRaekke(k, { koeb: { tid: Date.now() - 864e6, navn: i ? "Anne Keilberg" : "Line Holm", rabat: "" }, login: true, sidst: datoDK(), set: 1, publ: ["1-1", "1-2"], sete: { "1-1": nu0 }, oev: {}, feedback: [] }); r.status = i ? "staa" : "spor"; return r; }); DT.hentet = Date.now(); await dashForsideTegn(); } catch (e) {} await V(1500);
    try { var nb = document.getElementById("bsNu"); if (!nb) { nb = document.createElement("div"); nb.id = "bsNu"; nb.className = "bs3-blok"; var hh = document.querySelector("#dside-overblik .hj-hoved"); if (hh) hh.insertBefore(nb, hh.firstChild); } nb.innerHTML = dtNuHtml(); var rs = document.getElementById("bsNuRes"); if (rs) rs.innerHTML = ""; } catch (e) {} await V(300);   /* »You got this lige nu« står kun med live-tal; prøven tegner den med prøvekunderne */
    var rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik");
    if (!rod || !rod.getClientRects().length) { try { visDashSide("overblik"); } catch (e) {} await V(1500); rod = document.querySelector("#dside-overblik .bs-hjem-c") || document.getElementById("dside-overblik"); }
    if (!rod || !rod.getClientRects().length) fejl.push("Backstages Hjem blev ikke tegnet");
    else {
      /* 11/12 (Ida: »jeg vil heller ikke have den grå baggrund her! følg manualen«): afsnittet er stadig rammen om fliserne, men uden grå flade og kant — etiket + hvide fliser direkte på siden (spærre HJEMLAAS) */
      /* 12/12 · DEN STØRSTE REGEL (Ida 11/12, står over alt andet): hver afdeling er ÉN hvid flise på den hvide side med 1 px #DEDEDE og den dybe skygge, navnet inde i flisen, ingen grå flade (Ida 11/12) og ingen versaler. Vælter 11/12's »etiket + løse fliser direkte på siden« (v3606), der gjorde Hjem uden synlige afdelinger, mens denne spærre talte klasser. */
      var DYB = /rgba\(26, 26, 26, 0\.05\) 0px 1px 2px.*rgba\(26, 26, 26, 0\.07\) 0px 10px 24px.*rgba\(26, 26, 26, 0\.07\) 0px 28px 56px/;
      var erRamme = function (e) { var c = getComputedStyle(e); return e.matches(".hj-ramme, .lv-foer, #bsNu, #bsNuRes, .lv-rest .lv-afd, #bsKap, #bsTabel, #bsInde, #bsTodoHjem") && c.backgroundColor === "rgb(255, 255, 255)" && c.borderTopWidth === "1px" && (c.borderTopColor === "rgb(222, 222, 222)" || (e.matches(".hj-ramme:has(> .bs3-roed:first-child)") && c.borderTopColor === "rgb(255, 36, 0)")) && DYB.test(c.boxShadow) && parseFloat(c.borderTopLeftRadius) >= 16; };
      [].forEach.call(rod.querySelectorAll(".hj-ramme, .lv-foer, #bsNu:not(:empty), #bsNuRes:not(:empty), .lv-rest .lv-afd, #bsKap:not(:empty), #bsTabel:not(:empty), #bsInde:not(:empty), #bsTodoHjem:not(:empty)"), function (a) {
        if (!a.getClientRects().length || a.getBoundingClientRect().height < 20) return; rammer.push(a);
        if (a.matches(".hj-fane-rude") && a.closest("#hjFaner")) return;   /* FANERNE (Idas klik 15/12): To-do og Udvikling er faner i ÉN flise (#hjFaner), der selv måles her; at fanerne ikke har egen ramme, måler HJFANER */
        var rod1 = a.querySelector(":scope > .bs3-fl.bs3-roed:first-child"); if (rod1) return;   /* den røde »I dag« er selv afdelingen */
        if (!erRamme(a)) { if (fejl.length < 12) fejl.push("afdelingen " + (a.id || a.className).slice(0, 24) + " er ikke én hvid flise med kant #DEDEDE og dyb skygge (" + getComputedStyle(a).backgroundColor + ", " + getComputedStyle(a).borderTopWidth + ")"); return; }
        var ar = a.getBoundingClientRect(); [].forEach.call(a.querySelectorAll(".bs3-ver, .lv-ver, .bs3-et"), function (v) { if (!v.getClientRects().length || !v.textContent.trim()) return; var vr = v.getBoundingClientRect(); if (vr.top < ar.top + 12) fejl.push("navnet »" + v.textContent.trim().slice(0, 24) + "« står ikke inde i afdelingen (" + Math.round(vr.top - ar.top) + " px fra kanten)"); if (getComputedStyle(v).textTransform === "uppercase") fejl.push("navnet »" + v.textContent.trim().slice(0, 24) + "« står i versaler"); });
      });
      /* 12/12 (Ida »Nej, ret først« til den lette skygge): hver talflise inde i afdelingen (I går, Sidste 7 dage, På sporet …) har også den DYBE skygge — den lette (.06/.08) eller ingen afvises */
      [].forEach.call(rod.querySelectorAll(".dt-tal, .lv-tre > *"), function (t) { if (!t.getClientRects().length) return; if (!DYB.test(getComputedStyle(t).boxShadow) && fejl.length < 12) fejl.push("talflisen »" + t.textContent.trim().slice(0, 20) + "« har ikke den dybe skygge (" + getComputedStyle(t).boxShadow.slice(0, 50) + ")"); });
      /* 12/12 (Le Chef for Ida): afdelingernes overskrifter som »I dag« på b2b-forsiden (Poppins 400, #1A1A1A, 24/32 · 28/36), og en tom »I dag« er hvid, ikke rød */
      [].forEach.call(rod.querySelectorAll(".hj-ramme, .lv-foer, #bsNu, #bsNuRes, .lv-rest .lv-afd, #bsKap, #bsTabel, #bsInde, #bsTodoHjem"), function (a) { [].forEach.call(a.querySelectorAll(":is(.bs3-ver, .bs3-et):not(.lv-kol > *)"), function (h) { if (!h.getClientRects().length || h.closest(".bs3-roed:has(> :not(.bs3-et):not(.bs3-n))")) return; var c = getComputedStyle(h.firstElementChild || h), st = innerWidth >= 900 ? "28px" : "24px"; if ((c.fontSize !== st || c.fontWeight !== "400" || c.color !== "rgb(26, 26, 26)" || !/Poppins/.test(c.fontFamily)) && fejl.length < 12) fejl.push("overskriften »" + h.textContent.trim().slice(0, 24) + "« er ikke som »I dag« (" + c.fontSize + " " + c.fontWeight + " " + c.color + ")"); }); });
      [].forEach.call(rod.querySelectorAll(".hj-ramme > .bs3-roed"), function (r) { if (!r.getClientRects().length) return; if (!r.querySelector(":scope > :not(.bs3-et):not(.bs3-n)") && getComputedStyle(r.parentElement).backgroundColor !== "rgb(255, 255, 255)" || (!r.querySelector(":scope > :not(.bs3-et):not(.bs3-n)") && getComputedStyle(r).backgroundColor !== "rgba(0, 0, 0, 0)")) { if (fejl.length < 12) fejl.push("den tomme »I dag« står stadig som rød bjælke"); } });
      /* den røde talflise beholder sin røde flade, så den hvide tekst kan ses (fundet 12/12: »Gået i stå« stod hvid på hvid) */
      [].forEach.call(rod.querySelectorAll(".dt-tal.dt-tal-roed, .dt-tal.on"), function (t) { if (t.getClientRects().length && getComputedStyle(t).backgroundColor !== "rgb(252, 36, 4)" && fejl.length < 12) fejl.push("den røde talflise »" + t.textContent.trim().slice(0, 20) + "« er ikke rød (" + getComputedStyle(t).backgroundColor + ")"); });
      [].forEach.call(rod.querySelectorAll(".dt-th"), function (t) { if (t.getClientRects().length && getComputedStyle(t).textTransform === "uppercase" && fejl.length < 12) fejl.push("tabellens kolonne »" + t.textContent.trim().slice(0, 16) + "« står i versaler"); });
      var erFlise = function (e) { var c = getComputedStyle(e); if (c.backgroundColor !== "rgb(255, 255, 255)" || !(parseFloat(c.borderTopLeftRadius) >= 10)) return false; return c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0; };
      [].forEach.call(rod.querySelectorAll("*"), function (e) {
        if (!e.getClientRects().length) return; var q = e.getBoundingClientRect(); if (q.width < 60 || q.height < 30) return;
        if (!erFlise(e) || erRamme(e)) return; if (e.closest(".bs3-grid4")) return;   /* genvejene står ved coveret (4/10), ikke i et afsnit */
        fliser++; var r = null; for (var p = e.parentElement; p && p !== rod.parentElement; p = p.parentElement) { if (erRamme(p)) { r = p; break; } }
        if (!r) { if (fejl.length < 12) fejl.push("flisen »" + (e.textContent || "").trim().slice(0, 30) + "« (" + String(e.className).slice(0, 30) + ") står ikke i en afsnitsramme"); } else { if (rammer.indexOf(r) < 0) rammer.push(r); if (getComputedStyle(e).boxShadow !== "none" && !e.matches(".dt-tal, .lv-tre > *, .kap-bane, .hjt-rk") && fejl.length < 12) fejl.push("flisen »" + (e.textContent || "").trim().slice(0, 30) + "« har egen skygge inde i afdelingen (flise i flise)"); } });
      if (fliser < 3) fejl.push("kun " + fliser + " fliser fundet på Hjem — prøven måler ikke det, den skal");
      if (!fejl.length && rammer.length < 2) fejl.push("kun " + rammer.length + " afsnitsramme på Hjem");
      var felt = [].filter.call(rod.querySelectorAll("input, textarea"), function (i) { return /tilføj to-do/i.test(i.getAttribute("placeholder") || "") && i.getClientRects().length; })[0];
      if (!felt) fejl.push("feltet »Tilføj to-do« blev ikke fundet på Hjem");
      else { var vaert = felt.closest(".sendfelt, .hjt-fl") || felt.parentElement; var mik = [].filter.call(vaert.querySelectorAll("button, [role=button]"), function (b) { return b.getClientRects().length && /mik|tal i stedet/i.test((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + b.className); });
        if (mik.length) fejl.push("feltet »Tilføj to-do« på Hjem har en mikrofon"); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE HJEMRAMMER FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMRAMMER FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMRAMMER OK " + innerWidth + ": " + fliser + " fliser på Backstages Hjem står i " + rammer.length + " afsnitsrammer, og »Tilføj to-do« har ingen mikrofon");
}, 3500);
}
