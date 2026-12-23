/* VERSALUGE (ren fejl 22/12, regel 6; fundet af byggetrådens uafhængige designkontrol på live 3925): på kundens forside stod ugen over datostriben som »UGE 52« i versaler
   med spatiering. Låsen 11/12 INGEN VERSALER gælder alle steder (»alle steder hvor vi bruger versaler nu bliver ændret til poppins som på b2b dashbordet«), men VERSALHJEM målte kun
   Backstages Hjem. Prøven tegner kundens forside (denne uge og næste uge, så ugen over datostriben står der) og måler hver synlig tekst: ingen text-transform:uppercase, ingen
   spatiering over 0,3 px og ingen tekst skrevet i store bogstaver (kun kendte forkortelser som CRM og SMS er tilladt). Den åbner også Opgave 1's røde forside: titlen står i Didot uden
   versaler; kun »Opgave N« må stå i versaler (låsen 14/12: »Poppins 500, VERSALER (Ida har givet lov på netop denne linje)«). Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var maal = function (rod, hvor, undtag) {
    [].forEach.call(rod.querySelectorAll("*"), function (e) {
      if (!e.getClientRects().length || (undtag && e.matches(undtag))) return;
      var tx = [].map.call(e.childNodes, function (x) { return x.nodeType === 3 ? x.textContent : ""; }).join("").trim(); if (!tx || !/[A-Za-zÆØÅæøå]{2,}/.test(tx)) return; n++;
      var c = getComputedStyle(e), hvad = "";
      if (c.textTransform === "uppercase") hvad = "står i versaler"; else if (parseFloat(c.letterSpacing) > 0.3) hvad = "har spatiering " + c.letterSpacing; else if (/[A-ZÆØÅ]{3,}/.test(tx.replace(/\b(CRM|CTA|SMS|PDF|URL|ROI|KPI|SEO|DM|TV)\b/g, "")) && tx === tx.toUpperCase()) hvad = "er skrevet med store bogstaver";   /* skærpet efter 1:1 22/12: fra 3 bogstaver (»UGE 52«), kendte forkortelser undtaget */
      if (hvad && fejl.length < 12) fejl.push(hvor + ": »" + tx.slice(0, 32) + "« (" + String(e.className).slice(0, 24) + ") " + hvad);
    });
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true; window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {};
    try { showTab(3); } catch (e) {} await V(800); try { HU_VALGT = null; hjemUgeTegn(); } catch (e) {} await V(800);
    var hjF = function () { return [].filter.call(document.querySelectorAll(".hf"), function (e) { return e.getClientRects().length; })[0] || null; }, hj = hjF(); if (hj) maal(hj, "forsiden, denne uge"); 
    try { huUge(1); } catch (e) {} await V(800);
    hj = hjF(); if (W > 899 && !(hj && hj.querySelector(".hf-uge-rk .hf-pile"))) fejl.push("pilene over datostriben står ikke på forsiden i næste uge — prøven måler ikke det, den skal");
    /* VERSALUGE 2 (Idas »Ja, ud nu« 23/12, via Le Chef): ugenummeret er helt væk — ingen »Uge N« i forsidens datolinje, over forsidens datostribe eller i kalenderens ugelinje */
    window.__vsUge = function (hvor) { [].forEach.call(document.querySelectorAll(".hf-uge-rk, .hf-hero-dato, .mb-navn .mb-dato, #homeName .hjem-dato, .kn-ugetop, #kalUgeTlf .hf-sek"), function (e) { if (!e.getClientRects().length) return; n++; var t = e.textContent.trim(); if (/\buge\s*\d+/i.test(t)) fejl.push(hvor + ": ugenummeret står stadig (»" + t.slice(0, 40) + "«)"); }); };
    window.__vsUge("forsiden, næste uge");
    if (hj) maal(hj, "forsiden, næste uge");
    try { huUge(-1); } catch (e) {} await V(300);
    window.__vsUge("forsiden, denne uge");
    if (n < 20) fejl.push("kun " + n + " tekster fundet — prøven måler ikke forsiden");
    /* VERSALUGE 2 (Le Chef 23/12 efter UX-politiet på live 3943): forsidens dato (telefon .hf-hero-dato, computer .mb-dato), kalenderens »Uge N · periode« (telefon),
       ugedagene og måneden (»Man 21 Dec«) og kalendertitlen (computer) — uden versaler, spatiering og tekst skrevet med store bogstaver */
    var n0 = n, dts = [].filter.call(document.querySelectorAll(".hf-hero-dato, .mb-navn .mb-dato"), function (e) { return e.getClientRects().length && e.textContent.trim(); });
    if (!dts.length) fejl.push("forsidens dato står ikke synligt — prøven måler ikke det, den skal");
    dts.forEach(function (e) { maal(e.parentNode, "forsidens dato"); });
    try { showTab(8); } catch (e) {} await V(1800);
    var kal = [].filter.call(document.querySelectorAll(W > 899 ? "#screen8 .uge-top, #calTitle" : "#kalUgeTlf .hf-sek"), function (e) { return e.getClientRects().length && e.textContent.trim(); });
    if (W > 899 ? kal.length < 8 : !kal.length) fejl.push("kalenderens " + (W > 899 ? "ugedage og titel" : "»Uge N · periode«") + " står ikke synligt (" + kal.length + ") — prøven måler ikke det, den skal");
    kal.forEach(function (e) { maal(e.parentNode, "kalenderen"); });
    window.__vsUge("kalenderen"); var kut = document.querySelector(W > 899 ? "#screen8 .kn-ugetop .hf-sek" : "#kalUgeTlf .hf-sek"); if (kut && kut.getClientRects().length && !/^\d+\.\s?([a-zæøå]+\.?\s?)?[–-]\s?\d+\. [a-zæøå]+\.?$/.test(kut.textContent.trim())) fejl.push("kalenderens ugelinje står ikke som »21.–27. dec.« (»" + kut.textContent.trim().slice(0, 30) + "«)");
    if (W > 899) { var dn = document.querySelector("#screen8 .uge-top .uge-dn"); if (dn && !/^[A-ZÆØÅ][a-zæøå]{2}$/.test(dn.textContent.trim())) fejl.push("kalenderens ugedag står ikke som »Man« (" + dn.textContent.trim() + ")"); n++; [].forEach.call(document.querySelectorAll("#screen8 .uge-top > div.uge-dn"), function (e) { if (!e.getClientRects().length) return; n++; var c = getComputedStyle(e), rd = /252, 36, 4/.test(c.color), fs = parseFloat(c.fontSize); if (rd ? fs !== 11 : (fs !== 10 || c.color !== "rgb(104, 104, 104)")) fejl.push("kalenderens »" + e.textContent.trim() + "« har ikke størrelsen og farven som før (" + fs + " px " + c.color + "; før 10 px #686868, i dag 11 px rød)"); });   /* skærpet efter 1:1 23/12: ugedagene faldt til 9,5 px */ }
    if (W > 899) { var kfs = [].filter.call(document.querySelectorAll("#screen8 .kfs-hoved > .kfs-eye, #screen8 .kfs-afsnit > .kfs-sek > span"), function (e) { return e.getClientRects().length && e.textContent.trim(); });
      if (kfs.length < 4) fejl.push("kalenderens »Sådan fordeler indholdet sig« og afsnittene står ikke synligt (" + kfs.length + ") — prøven måler ikke det, den skal");
      kfs.forEach(function (e) { maal(e.parentNode, "kalenderens fordeling"); var c = getComputedStyle(e); n++; if (parseFloat(c.fontSize) !== 12 || c.color !== "rgb(104, 104, 104)") fejl.push("»" + e.textContent.trim() + "« har ikke FUND 21's 12 px #686868 (" + c.fontSize + " " + c.color + ")"); }); }   /* udvidet 23/12 (Le Chef) */
    if (n - n0 < 3) fejl.push("kun " + (n - n0) + " tekster målt i forsidens dato og kalenderen");
    try { showTab(3); } catch (e) {} await V(600);
    var l1 = KURSUS_LEKTIONER.find(function (x) { try { return Array.isArray(x.ovelse) && x.ovelse.length && String(opgNr(x.id)) === "1"; } catch (e) { return false; } });
    if (!l1) fejl.push("Opgave 1 findes ikke"); else {
      l1.video = l1.video || "x"; visLektion(l1.id); await V(400); LEK_OEV = { id: l1.id, trin: "spm", startet: true, forbi: false }; try { startOvelse(l1.id); OVELSE.i = 0; } catch (e) {} try { renderLektionVis(); } catch (e) {} await V(700);
      var fs = document.querySelector("#lekVis .lk-opg-forside"), nv = fs && fs.querySelector(".lof-navn");
      if (!fs || !nv) fejl.push("Opgave 1's røde forside kom ikke frem"); else {
        var c = getComputedStyle(nv), t = nv.textContent.trim(); n++;
        if (c.textTransform === "uppercase" || (/[A-ZÆØÅ]{4,}/.test(t) && t === t.toUpperCase())) fejl.push("Opgave 1: titlen »" + t.slice(0, 30) + "« står i versaler");
        if (!/Didot|Bodoni/.test(c.fontFamily)) fejl.push("Opgave 1: titlen står ikke i Didot (" + c.fontFamily.slice(0, 30) + ")");
        maal(fs, "Opgave 1's forside", ".lof-nr");
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE VERSALUGE " + (fejl.length ? "FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.slice(0, 8).join(" | ") : "OK " + W + " (" + n + " tjek)"));
}, 3000);
