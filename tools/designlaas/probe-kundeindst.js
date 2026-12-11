/* v____ · KUNDENS SIDE SOM OVERBLIK (Idas klik 8/12 »Ja, sådan« på det byggede; spærre for fejlene samme dag).
   Idas ord: »jeg har været inde MANGE gange!!! så hvorfor siger den der ikke har været nogle logins??!« · »igen pop up når jeg klikker frem for hurtig drop down funktion« ·
   »hvorfor er det at det skal ligge under indstillinger og ikke på forsiden … tjek for alle dubletter« · »den øverste lyseblå flise der, den bruger jeg overhovedet ikke. Og sidst aktiv er jo dobbelt« ·
   »næste content møde ikke sat. Det må jo aldrig være på You Got This kunder« · »baggrundsinddeling af fliser« · »Slet-knappen nede i højre hjørne virker også helt åndssvag«.
   Prøven sår en YOU GOT THIS-kunde (brugt i dag, ingen logins, fire bedømmelser, to kommentarer) og en forløbskunde, åbner kundens FORSIDE og kræver:
   tallene i hver sin flise øverst, ingen dubletter, intet contentmøde hos YOU GOT THIS, rullemenu ved rækken (ikke arket), afsnitsrammer, og »Slet kunden« kun bag de tre prikker.
   Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], W = window.innerWidth;
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== "none"; };
  var antal = function (t, ord) { return t.split(ord).length - 1; };
  var F = function (x) { if (fejl.length < 14) fejl.push(x); };
  /* siden skal stå helt stille, før der trykkes: to tegnede billeder efter rullet, så rullehændelsen er afleveret (8/12: prøven faldt 3 af 5 gange på 390, fordi den kom efter trykket) */
  var ro = function () { return new Promise(function (x) { var n = 0, f = function () { if (++n >= 3) x(); else requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(x, 1500); }); };
  try {
    var gl = ksYgtHent;
    ksYgtHent = async function (kk) { var D = await gl(kk); try { if (kk === "PROEVEINDST1") {
      D.sidst = datoDK(); D.logins = []; D.login = true;
      D.publ = ["1-1", "1-2", "1-3", "1-4", "2-1", "2-2", "2-3", "2-4"]; D.titler = D.titler || {}; D.sete = {}; ["1-1", "1-2", "1-3"].forEach(function (id) { D.sete[id] = new Date().toISOString(); }); D.set = 3;
      D.feedback = [{ id: "1-1", stjerner: 5, kommentar: "Den gav mig noget at arbejde med." }, { id: "1-2", stjerner: 4, kommentar: "" }, { id: "1-3", stjerner: 5, kommentar: "" }, { id: "1-4", stjerner: 3, kommentar: "Lidt lang." }];
      D.opgaver = [{}, {}];
    } } catch (e) {} return D; };
    VIRKSOMHEDSKODER["PROEVEINDST1"] = { virksomhed: "Overbliksprøven", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    kundeSideVis("PROEVEINDST1"); await V(4000);
    var side = document.querySelector("#ksYgt .ks2");
    if (!(KSY_DATA && KSY_DATA.k === "PROEVEINDST1") || !syn(side)) F("kundens side hentede ikke sine data — prøven måler ikke det, den skal");
    else if (!side.classList.contains("ks2-ny")) F("kundens forside er ikke overblikket (.ks2-ny mangler) — indstillingerne står ikke på forsiden");
    else {
      var t = side.textContent || "";
      /* 1 · tallene øverst, hvert i sin egen flise, lige brede */
      var tf = [].filter.call(side.querySelectorAll(".ks2-talrk > .ks2-tal"), syn);
      var navne = tf.map(function (e) { return ((e.querySelector(".ks2-te") || {}).textContent || "").trim(); });
      ["Stjerner i snit", "Feedback", "Lektioner færdige", "Sidst i appen", "Opgaver udført"].forEach(function (n) { if (navne.indexOf(n) < 0) F("talflisen »" + n + "« mangler øverst (" + navne.join(" · ") + ")"); });
      /* fliser i samme række er lige brede, og hver række er fyldt helt ud (ingen flise alene med et hul ved siden af) */
      var rkr = {}; tf.forEach(function (e) { var r = e.getBoundingClientRect(); var y = Math.round(r.top); (rkr[y] = rkr[y] || []).push(r); });
      var ydre = tf.length ? tf[0].parentNode.getBoundingClientRect() : null;
      Object.keys(rkr).forEach(function (y) { var a = rkr[y], b = a.map(function (r) { return Math.round(r.width); });
        if (Math.max.apply(null, b) - Math.min.apply(null, b) > 1) F("talfliserne i samme række er ikke lige brede (" + b.join(" · ") + ")");
        var h = Math.max.apply(null, a.map(function (r) { return r.right; })); if (ydre && ydre.right - h > 2) F("en række talfliser er ikke fyldt ud (" + a.length + " fliser, " + Math.round(ydre.right - h) + " px hul til højre)"); });
      var tv = function (n) { var i = navne.indexOf(n); return i < 0 ? "" : ((tf[i].querySelector(".ks2-tv") || {}).textContent || "").trim(); };
      if (tv("Stjerner i snit") !== "4,3") F("»Stjerner i snit« viser »" + tv("Stjerner i snit") + "« — fire bedømmelser på 5, 4, 5 og 3 giver 4,3");
      if (tv("Feedback") !== "2") F("»Feedback« viser »" + tv("Feedback") + "« — to lektioner har en kommentar");
      if (!/^3 af \d+$/.test(tv("Lektioner færdige"))) F("»Lektioner færdige« viser »" + tv("Lektioner færdige") + "« — tre lektioner er set");
      if (tv("Sidst i appen") !== "I dag") F("»Sidst i appen« viser »" + tv("Sidst i appen") + "« på en kode, der er brugt i dag");
      var top0 = tf[0] ? tf[0].getBoundingClientRect().top : 0;
      [].forEach.call(side.querySelectorAll(".ks2-ramme"), function (e) { if (syn(e) && e.getBoundingClientRect().top < top0) F("en ramme står over talfliserne"); });
      /* 2 · ingen dubletter, og intet der ikke hører til en YOU GOT THIS-kunde */
      if (t.indexOf("Ingen logins på koden endnu") > -1) F("»Ingen logins på koden endnu« står på en kode, der er brugt i dag");
      [["Sidst i appen", 1], ["Sidst aktiv", 0], ["Kunden er på sporet", 0], ["Kundetype", 1], ["Produkt", 0], ["Antal ansatte", 0], ["Slags forretning", 0], ["Lektioner færdige", 1], ["Slet kunden", 0], ["Indstillinger", 0]].forEach(function (x) {
        var n = antal(t, x[0]); if (n > x[1]) F("»" + x[0] + "« står " + n + " gange på forsiden (højst " + x[1] + ")"); });
      if (/contentmøde/i.test(t)) F("»contentmøde« står på en YOU GOT THIS-kundes side");
      var lyse = [].filter.call(side.querySelectorAll("*"), function (e) { return syn(e) && getComputedStyle(e).backgroundColor === "rgb(244, 247, 250)" && e.getBoundingClientRect().height > 60; });
      if (lyse.length) F("der står en lyseblå flise på forsiden (" + (lyse[0].className || lyse[0].tagName) + ")");
      /* 3 · afsnitsrammerne: grå flade, navn øverst, hvide fliser uden skygge */
      var rammer = [].filter.call(side.querySelectorAll(".ks2-ramme"), syn);
      var rn = rammer.map(function (e) { return ((e.querySelector(".ks2-rn") || {}).textContent || "").trim(); });
      ["Kunden", "Adgang", "Lektionerne", "Køb", "Stjerner og feedback", "Mails"].forEach(function (n) { if (rn.indexOf(n) < 0) F("rammen »" + n + "« mangler (" + rn.join(" · ") + ")"); });
      rn.forEach(function (n, i) { if (rn.indexOf(n) !== i) F("rammen »" + n + "« står to gange"); });
      /* 11/12 (Ida: »jeg vil heller ikke have den grå baggrund her! følg manualen« · »tilbage som før«): rammen har ingen grå flade — navnet + hvide fliser med husets skygge direkte på siden (spærre HJEMLAAS) */
      rammer.forEach(function (e) { var cs = getComputedStyle(e); if (!(cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent")) F("rammen »" + ((e.querySelector(".ks2-rn") || {}).textContent || "") + "« har fladen " + cs.backgroundColor + " (skal være uden flade)");
        [].forEach.call(e.querySelectorAll(":scope > .ks2-fl"), function (f) { var c = getComputedStyle(f); if (c.backgroundColor !== "rgb(255, 255, 255)") F("en flise i rammen er ikke hvid (" + c.backgroundColor + ")"); if (!/px [1-9]\d*px/.test(c.boxShadow)) F("en flise i rammen mangler husets skygge (" + c.boxShadow.slice(0, 50) + ")"); }); });
      if (W >= 1200) { var kol = [].filter.call(side.querySelectorAll(".ks2-grid > .ks2-kol"), syn); var kb = kol.map(function (e) { return Math.round(e.getBoundingClientRect().width); });
        if (kol.length !== 3) F("forsiden har " + kol.length + " kolonner på computeren (skal være 3)"); else if (Math.max.apply(null, kb) - Math.min.apply(null, kb) > 1) F("kolonnerne er ikke lige brede (" + kb.join(" · ") + ")"); }
      if (document.documentElement.scrollWidth > window.innerWidth + 1) F("siden kan rulles sidelæns (" + document.documentElement.scrollWidth + " mod " + window.innerWidth + ")");
      [].forEach.call(side.querySelectorAll("*"), function (e) { if (!syn(e)) return; var r = e.getBoundingClientRect(); if (r.right > window.innerWidth + 1 || r.left < -1) F("»" + (e.textContent || "").trim().slice(0, 24) + "« rager ud over skærmen (" + Math.round(r.left) + "–" + Math.round(r.right) + ")"); });
      /* 4 · rullemenu ved rækken, ikke arket */
      var rk = [].filter.call(side.querySelectorAll(".ks2-rk[role=button]"), function (e) { return /^Alt åbent/.test((e.textContent || "").trim()); })[0];
      if (!rk) F("rækken »Alt åbent« står ikke på forsiden");
      else {
        rk.scrollIntoView({ block: "center" }); await V(900); await ro(); rk.click(); await V(400);   /* rullet færdig, før der trykkes — menuen lukker sig, når siden ruller */
        var menu = document.getElementById("bsPrikMenu"), ark = document.querySelector("#bsFlytMenu .bs-valg-ark");
        if (!syn(menu)) F("et tryk på »Alt åbent« åbnede ikke rullemenuen");
        else {
          var mt = menu.textContent || ""; if (mt.indexOf("Ja, alt er åbent") < 0 || mt.indexOf("Nej, som hos en kunde") < 0) F("rullemenuen mangler valgene (" + mt.slice(0, 60) + ")");
          var mr = menu.getBoundingClientRect(), rr = rk.getBoundingClientRect();
          if (mr.left < 0 || mr.right > window.innerWidth + 1 || mr.bottom > window.innerHeight + 1 || mr.top < 0) F("rullemenuen står uden for skærmen (" + Math.round(mr.left) + "–" + Math.round(mr.right) + " × " + Math.round(mr.top) + "–" + Math.round(mr.bottom) + ")");
          if (Math.abs(mr.top - rr.bottom) > 80 && Math.abs(rr.top - mr.bottom) > 80) F("rullemenuen står ikke ved rækken (række " + Math.round(rr.top) + "–" + Math.round(rr.bottom) + ", menu " + Math.round(mr.top) + "–" + Math.round(mr.bottom) + ")");
          /* SPÆRRE (fejl 8/12): en rullehændelse, uden at siden har flyttet sig, lukker ikke menuen — men et rigtigt rul gør */
          document.dispatchEvent(new Event("scroll")); window.dispatchEvent(new Event("scroll")); await V(100);
          if (!syn(document.getElementById("bsPrikMenu"))) F("rullemenuen lukker af en rullehændelse, selv om siden står stille (den forsvinder ved første tryk på telefonen)");
          else { var y0 = window.scrollY; window.scrollBy(0, y0 > 80 ? -60 : 60); await ro();
            /* rullehændelsen kan komme et øjeblik efter, at siden står det nye sted (målt 8/12 med logning på 390: menuen lukkede i samme tik, som prøven kiggede) — eller helt udeblive (målt på 1440: siden rullede 547 → 487, ingen hændelse i 3,5 s).
               Appen ser derfor selv efter, om siden har flyttet sig, mens menuen er åben. Prøven venter på, at menuen lukker, højst 2 sekunder */
            for (var vi = 0; vi < 20 && document.getElementById("bsPrikMenu"); vi++) await V(100);
            if (Math.abs(window.scrollY - y0) <= 2) F("prøven kunne ikke rulle siden, mens rullemenuen var åben (" + Math.round(y0) + " → " + Math.round(window.scrollY) + ")");
            else if (document.getElementById("bsPrikMenu")) F("rullemenuen bliver hængende, når siden rulles (2 sekunder efter rullet står den der stadig)"); }
        }
        if (syn(ark)) F("arket (popuppen) åbnede også");
        try { bsPrikMenuLuk(); } catch (e) {}
      }
      /* 5 · »Slet kunden« kun bag de tre prikker */
      var prik = side.querySelector(".ks2-hdl .ks2-prik");
      if (!syn(prik)) F("knappen med de tre prikker mangler øverst");
      else {
        var pr = prik.getBoundingClientRect(); if (pr.width < 43.5 || pr.height < 43.5) F("knappen med de tre prikker er " + Math.round(pr.width) + " × " + Math.round(pr.height) + " (under 44)");
        prik.scrollIntoView({ block: "center" }); await V(900); await ro(); prik.click(); await V(400);
        var m2 = document.getElementById("bsPrikMenu");
        if (!syn(m2) || (m2.textContent || "").indexOf("Slet kunden") < 0) F("de tre prikker åbner ikke en menu med »Slet kunden«");
        else { var q = m2.getBoundingClientRect(); if (q.left < 0 || q.right > window.innerWidth + 1 || q.top < 0 || q.bottom > window.innerHeight + 1) F("menuen bag de tre prikker står uden for skærmen (" + Math.round(q.left) + "–" + Math.round(q.right) + ")"); }
        try { bsPrikMenuLuk(); } catch (e) {}
      }
      [].forEach.call(side.querySelectorAll(".ks2-rk[role=button], .ks2-hdl .ks2-kn"), function (e) { var r = e.getBoundingClientRect(); if (W < 900 && syn(e) && r.height < 43.5) F("»" + (e.textContent || "").trim().slice(0, 24) + "« er " + Math.round(r.height) + " px høj på telefonen (under 44)"); });
    }
    /* 6 · forløbskunden: contentmødet står øverst med sin knap — også når det ikke er sat */
    VIRKSOMHEDSKODER["PROEVEINDST2"] = { virksomhed: "Forløbsprøven", type: "forloeb", pakke: "igotyou", aktiv: true };
    kundeSideVis("PROEVEINDST2"); await V(4000);
    var s2 = document.querySelector("#ksYgt .ks2");
    if (!(KSY_DATA && KSY_DATA.k === "PROEVEINDST2") || !syn(s2) || !s2.classList.contains("ks2-ny")) F("forløbskundens forside er ikke overblikket");
    else {
      var mf = [].filter.call(s2.querySelectorAll(".ks2-talrk > .ks2-tal"), function (e) { return ((e.querySelector(".ks2-te") || {}).textContent || "").trim() === "Næste contentmøde"; })[0];
      if (!syn(mf)) F("forløbskunden har ingen flise »Næste contentmøde« øverst");
      else if (!mf.querySelector("button")) F("flisen »Næste contentmøde« har ingen knap til at sætte eller flytte mødet");
      var t2 = s2.textContent || "";
      [["Sidst i appen", 1], ["Sidst aktiv", 0], ["Slet kunden", 0], ["Stjerner i snit", 0]].forEach(function (x) { var n = antal(t2, x[0]); if (n > x[1]) F("forløbskunden: »" + x[0] + "« står " + n + " gange (højst " + x[1] + ")"); });
      if (document.documentElement.scrollWidth > window.innerWidth + 1) F("forløbskundens side kan rulles sidelæns");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (x) { console.log("SELE KUNDEINDST FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE KUNDEINDST FEJL " + W + ": " + fejl.length + " fund" : "SELE KUNDEINDST OK " + W + ": tal øverst i hver sin flise, ingen dubletter, rammer, rullemenu ved rækken, Slet bag de tre prikker" + (W >= 1200 ? ", tre lige brede kolonner" : ""));
}, 3500);
