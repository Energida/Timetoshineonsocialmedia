/* KLOKKEN PÅ COVERET RINGER + NY BESKED TIL IDA (Ida 15/12 via Le Chef: »Jeg mangler klokken i højre hjørne på coverbilledet som skal stå og ringe med notifikationer når hun logger ind hvis der er beskeder i indbakken!! og hun skal kunne svare mig og skrive ny besked til mig!«).
   YOU GOT THIS-prøvekunden (RINGKOBING2026); intet skrives i den rigtige base (selens stub logger skrivninger i __SELE_SKRIV).
   Slukket: ingen klokke på coveret, intet tal på Hjems klokke, ingen »Ny besked til Ida«; plusset er uden »Besked til Ida« i begge tilstande (Ida 29/9).
   Tændt: computeren har en hvid klokke i coverets øverste højre hjørne på Hjem (44 px), telefonen Hjems egen klokke; begge med husets røde tal = det ulæste; klokken ringer én gang pr. login;
   en læst besked tæller ikke; »Ny besked til Ida« står øverst under »Besked fra Ida«, åbner husets ark »Besked til Ida« med mikrofon og skriver én gang på kundens egen beskedrække (fra: kunde, uden svarPaa). */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — A måles i probe-ibk.js */
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk, bred = innerWidth >= 900;
  var klokke = function () { return bred ? document.querySelector("#screen3 > .mb-baand > .mb-klokke") : document.querySelector(".hf-hero .hf-ikoner .hf-klokke:not(.hf-mappe):not(.hf-fejl)"); };
  var sek = function () { return [].find.call(document.querySelectorAll("#indbakkenWrap div"), function (d) { return d.style.marginBottom === "18px" && /Besked fra Ida/.test(d.textContent) && d.getBoundingClientRect().height > 0; }); };
  var hjem = async function () { try { arkLuk(true); } catch (e) {} try { showTab(3); } catch (e) {} await V(700); try { renderHome(); } catch (e) {} try { if (typeof hjemFacitTegn === "function" && document.body.classList.contains("hjem-facit")) hjemFacitTegn(); } catch (e) {} try { markbaandTegn(3); } catch (e) {} try { ibBadgeTegn(); } catch (e) {} await V(400); };
  try {
    window.__SELE_SKRIV = [];
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); sessionStorage.removeItem(nsKey("ib_ringet")); } catch (e) {}
    tjek(!!(CURRENT_DEF && CURRENT_DEF.type === "kursus"), "prøvekunden er ikke en YOU GOT THIS-kunde — prøven måler ikke det, den skal");
    KUNDE_BESKEDER = [{ id: "bKlokIda1", t: "KLOKKEPROEVE fra Ida", af: "Ida", dato: datoDK() }];
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    /* 0 · udgaven: klokken er tændt for alle, »Ny besked til Ida« er slukket (Idas ja 15/12 gælder KUN klokken) */
    tjek(IB_KLOKKE_TIL === true, "klokken er ikke tændt (IB_KLOKKE_TIL = " + IB_KLOKKE_TIL + ") — Ida sagde »Ja, læg det ud« til klokken");
    tjek(typeof IB_NYBESKED_TIL !== "undefined" && IB_NYBESKED_TIL === false, "»Ny besked til Ida« er ikke slukket for sig selv (IB_NYBESKED_TIL) — den er ikke godkendt");
    /* 1 · slukket */
    var gl = IB_KLOKKE_TIL, glNy = (typeof IB_NYBESKED_TIL !== "undefined") ? IB_NYBESKED_TIL : false; IB_KLOKKE_TIL = false;
    await hjem();
    tjek(!document.querySelector(".mb-klokke"), "slukket: der står en klokke på coveret");
    tjek(!document.querySelector(".ib-klokke-tal"), "slukket: klokken har et tal");
    indbakkenAaben(); await V(800);
    tjek(!/Ny besked til Ida/.test((document.getElementById("indbakkenWrap") || {}).textContent || ""), "slukket: »Ny besked til Ida« står i Indbakken");
    tjek(kundeArkChips().every(function (c) { return c.k !== "besked"; }), "slukket: plusset har »Besked til Ida« hos YOU GOT THIS");
    /* 2 · tændt: klokken med tal og ring */
    IB_KLOKKE_TIL = true;
    await hjem();
    var k = klokke(); tjek(!!k && k.getClientRects().length > 0, "tændt: ingen klokke " + (bred ? "på coveret" : "på Hjem"));
    if (k) {
      var kr = k.getBoundingClientRect(), cov = (k.closest(".mb-baand, .hf-hero") || document.body).getBoundingClientRect();
      tjek(kr.width >= 44 && kr.height >= 44, "tændt: klokkens trykfelt er under 44 px (" + Math.round(kr.width) + "×" + Math.round(kr.height) + ")");
      tjek(cov.right - kr.right <= 60 && kr.top - cov.top <= 60 && kr.top >= cov.top - 1, "tændt: klokken står ikke i coverets øverste højre hjørne (" + Math.round(cov.right - kr.right) + " px fra højre, " + Math.round(kr.top - cov.top) + " px fra toppen)");
      tjek(getComputedStyle(k).color === "rgb(255, 255, 255)", "tændt: klokken er ikke hvid på coveret (" + getComputedStyle(k).color + ")");
      var t = k.querySelector(".ib-klokke-tal"); tjek(!!t && t.textContent.trim() === "1", "tændt: klokken viser ikke tallet 1 (" + (t ? t.textContent : "intet tal") + ")");
      if (t) { var tc = getComputedStyle(t); tjek(tc.backgroundColor === "rgb(252, 36, 4)" && tc.color === "rgb(255, 255, 255)" && /Poppins/.test(tc.fontFamily), "tændt: tallet er ikke husets røde tal (" + tc.backgroundColor + ")"); }
      tjek(k.classList.contains("ib-ringer"), "tændt: klokken ringer ikke ved login, når der er en ulæst besked");
      var an = getComputedStyle(k.querySelector("svg")).animationName, rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (rolig) { var rg = []; for (var ss of document.styleSheets) { try { for (var r of ss.cssRules) { if (r.cssText && /ibRing/.test(r.cssText)) rg.push(r.cssText); } } catch (e) {} }
        tjek(an === "none" && rg.some(function (x) { return /^\.ib-ringer > svg/.test(x) && /ibRing/.test(x); }) && rg.some(function (x) { return /^@keyframes ibRing/.test(x); }), "tændt: ringet findes ikke som regel, eller det kører trods »reducér bevægelse« (" + an + ", " + rg.length + " regler)"); }   /* måle-Chromen kører med »reducér bevægelse«: ringet skal da stå stille, men reglen skal findes */
      else tjek(an === "ibRing", "tændt: klokkens ring-bevægelse kører ikke (" + an + ")");
      tjek(!(k.querySelector(".hf-prik") && k.querySelector(".hf-prik").getClientRects().length), "tændt: den gamle prik står ved siden af tallet");
      await V(2800); try { ibBadgeTegn(); } catch (e) {} await V(200);
      tjek(!k.classList.contains("ib-ringer"), "tændt: klokken ringer igen inden for samme login");
    }
    /* 3 · læst tæller ikke */
    try { ibSetMark("besked:bKlokIda1"); ibBadgeTegn(); } catch (e) {} await V(300);
    tjek(!document.querySelector(".ib-klokke-tal"), "tændt: en læst besked tæller stadig på klokken");
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    /* 4a · klokken tændt, Ny besked slukket: rækken står ikke */
    indbakkenAaben(); await V(800);
    tjek(!/Ny besked til Ida/.test((document.getElementById("indbakkenWrap") || {}).textContent || ""), "klokken tændt: »Ny besked til Ida« står i Indbakken, selv om den er slukket");
    /* 4 · Ny besked til Ida (tændt i prøven) */
    try { IB_NYBESKED_TIL = true; } catch (e) {}
    try { arkLuk(true); } catch (e) {} indbakkenAaben(); await V(800);
    var s = sek(), rk = s && [].find.call(s.querySelectorAll("div[onclick]"), function (d) { return /Ny besked til Ida/.test(d.textContent); });
    tjek(!!rk, "tændt: »Ny besked til Ida« står ikke under »Besked fra Ida«");
    if (rk) {
      var alle = [].filter.call(s.querySelectorAll("div[onclick]"), function (d) { return !d.querySelector("div[onclick]"); }); tjek(alle[0] === rk, "tændt: »Ny besked til Ida« står ikke øverst");
      tjek(kundeArkChips().every(function (c) { return c.k !== "besked"; }), "tændt: plusset har »Besked til Ida« (Ida 29/9: »Besked til Ida skal ikke stå nogen steder« — den nye besked skrives fra Indbakken)");
      rk.click(); await V(700);
      var ark = document.getElementById("arkTekst"), titel = [].find.call(document.querySelectorAll(".ark-t, .ark-titel"), function (e) { return e.getBoundingClientRect().height > 0; });
      tjek(!!ark && ark.getBoundingClientRect().height > 0, "tændt: »Ny besked til Ida« åbner intet skrivefelt");
      tjek(!!titel && /Besked til Ida/.test(titel.textContent), "tændt: arket hedder ikke »Besked til Ida« (" + (titel ? titel.textContent : "ingen titel") + ")");
      tjek(!!document.getElementById("taleKnap_arkTekst") || !(window.SpeechRecognition || window.webkitSpeechRecognition), "tændt: beskedfeltet har ingen mikrofon");
      if (ark) {
        ark.value = "NYBESKEDPROEVE fra kunden"; ark.dispatchEvent(new Event("input", { bubbles: true }));
        var send = [].find.call(document.querySelectorAll("button"), function (e) { return /^Send$/.test(e.textContent.trim()) && e.getBoundingClientRect().height > 0; });
        tjek(!!send, "tændt: arket har ingen »Send«"); if (send) { send.click(); await V(1500); }
        var sidst = (KUNDE_BESKEDER || [])[(KUNDE_BESKEDER || []).length - 1] || {};
        tjek(sidst.t === "NYBESKEDPROEVE fra kunden" && sidst.fra === "kunde" && !sidst.svarPaa, "tændt: den nye besked blev ikke gemt som kundens egen besked (" + JSON.stringify(sidst) + ")");
        var sk = (window.__SELE_SKRIV || []).filter(function (x) { return /NYBESKEDPROEVE fra kunden/.test(x); });
        tjek(sk.length === 1 && sk[0].indexOf('"kode":"' + currentKode + '"') > -1 && /"navn":"config"/.test(sk[0]) && /"skema":"beskeder"/.test(sk[0]), "tændt: beskeden blev ikke skrevet én gang på kundens egen beskedrække (" + JSON.stringify(sk).slice(0, 300) + ")");
      }
    }
    IB_KLOKKE_TIL = gl; try { IB_NYBESKED_TIL = glNy; } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBKLOKKE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBKLOKKE FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBKLOKKE OK " + innerWidth + ": " + n + " tjek (slukket: intet; tændt: klokken på coveret med tal ringer én gang, læst tæller ikke, Ny besked til Ida skriver på kundens egen række)");
}, 3000);
