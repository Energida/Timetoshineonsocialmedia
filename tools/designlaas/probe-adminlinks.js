/* HØJREKLIK › »ÅBN I NY FANE« I BACKSTAGE (Ida 13/12: »kan vi gøre sådan at jeg kan højreklikke på mit admin fx på en af chips genvejene øverst - og så kan jeg sige åben i ny fane?«).
   Prøven fastgør kunder og en side, tegner Hjem, menuen og CRM og måler:
   1 · chipsene på Hjem, menuens punkter (også underpunkterne) og kundenavnene i CRM (listen og genvejene øverst) er <a> med en adresse, der kan åbnes direkte;
   2 · et almindeligt klik gør det samme som før uden genindlæsning: linkets handling stoppes, adressen står uændret, siden skifter;
   3 · ctrl-/cmd-klik lader browseren åbne en ny fane og gør intet i den fane, man står i;
   4 · adresserne åbner det rigtige direkte, som en ny fane gør: menuens CRM, en fastgjort side, en kunde fra CRM (kundesiden) og et underpunkt;
   5 · adressen bærer aldrig kode (kun en nøgle), og en ukendt nøgle gør intet.
   Basen stubbes ikke: prøven skriver intet. Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var synlig = function () { var ud = ""; ["overblik", "crm", "klip", "kundeside", "energida", "maskinrum", "indbakke"].forEach(function (x) { var el = document.getElementById("dside-" + x); if (el && el.style.display !== "none" && el.getClientRects().length) ud = ud || x; }); return ud; };
  var adr = function (el) { return el ? String(el.getAttribute("href") || "") : ""; };
  var direkte = function (h) { return /^\/[^#]*#admin&[a-z]+=[^&]+(&[a-z]+=[^&]+)?$/i.test(h) || /^\/[^#]*#somkunde=[A-Z0-9%_-]+(&fane=\d+)?$/.test(h); };
  var klik = async function (el, mod) {   /* et klik som Idas: registrerer, om linkets egen handling blev stoppet, og stopper den selv bagefter, så prøven aldrig navigerer */
    var stoppet = null; var f = function (e) { stoppet = e.defaultPrevented; e.preventDefault(); };
    el.addEventListener("click", f);   /* efter linkets egen onclick på samme element */
    var vagt = function (e) { e.preventDefault(); }; document.addEventListener("click", vagt);
    el.dispatchEvent(new MouseEvent("click", Object.assign({ bubbles: true, cancelable: true, button: 0 }, mod || {})));
    el.removeEventListener("click", f); document.removeEventListener("click", vagt);
    await V(700); return stoppet;
  };
  var hash0 = location.hash;
  try {
    try { await kundePinsHent(); } catch (e) {}
    var koder = Object.keys(VIRKSOMHEDSKODER || {}).filter(function (k) { return VIRKSOMHEDSKODER[k] && VIRKSOMHEDSKODER[k].aktiv !== false; }).slice(0, 3);
    if (koder.length < 2) fejl.push("prøven har kun " + koder.length + " kunder at fastgøre — den måler ikke det, den skal");
    KUNDE_PINS.length = 0; koder.forEach(function (k) { KUNDE_PINS.push(k); });
    try { if (typeof SIDE_PINS !== "undefined") { SIDE_PINS.length = 0; SIDE_PINS.push({ id: "klip", navn: "Energida Studio" }); } } catch (e) {}
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    try { await dashForsideTegn(); } catch (e) {} await V(1200);
    try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {}
    /* 1 · chips, menu og CRM er rigtige links */
    var chips = [].slice.call(document.querySelectorAll("#dside-overblik .hj-gv-chip"));
    n++; if (chips.length < koder.length) fejl.push("kun " + chips.length + " chips på Hjem for " + koder.length + " fastgjorte kunder");
    chips.forEach(function (c) { n++; if (c.tagName !== "A" || !direkte(adr(c))) fejl.push("chippen »" + c.textContent.trim().slice(0, 24) + "« er " + c.tagName + " uden en adresse, der kan åbnes i en ny fane (" + adr(c).slice(0, 60) + ")"); });
    var kundeChip = chips.filter(function (c) { return /#somkunde=/.test(adr(c)); })[0];
    if (kundeChip && typeof kundeStudioAdr === "function") { n++; if (adr(kundeChip) !== kundeStudioAdr(koder[0])) fejl.push("chippen til " + koder[0] + " peger på » " + adr(kundeChip) + "«, ikke den samme genvej som et klik (" + kundeStudioAdr(koder[0]) + ")"); }
    var sideChip = chips.filter(function (c) { return /side=klip/.test(adr(c)); })[0];
    if (typeof SIDE_PINS !== "undefined") { n++; if (!sideChip) fejl.push("den fastgjorte side »Energida Studio« har ingen chip med adresse"); }
    try { dsbDoereTegn("overblik"); } catch (e) {}
    var menu = [].slice.call(document.querySelectorAll("#dsbDoere .dsb-doer")), under = [].slice.call(document.querySelectorAll("#dsbDoere .dsb-under"));
    n++; if (menu.length < 5) fejl.push("menuen har kun " + menu.length + " punkter");
    menu.concat(under).forEach(function (m) { n++; if (m.tagName !== "A" || !direkte(adr(m))) fejl.push("menupunktet »" + m.textContent.trim().slice(0, 24) + "« er " + m.tagName + " uden en adresse, der kan åbnes i en ny fane"); });
    /* 2 · et almindeligt klik på menuens CRM: samme fane, ingen genindlæsning, adressen uændret */
    var crmM = document.querySelector('#dsbDoere .dsb-doer[data-doer-m="kunder"]');
    if (!crmM) fejl.push("menuens CRM findes ikke");
    else {
      var foerH = location.href; var st = await klik(crmM); await V(1500); n++;
      if (crmM.tagName === "A" && st !== true) fejl.push("et almindeligt klik på CRM i menuen fulgte linket (genindlæsning) i stedet for at skifte side som før");
      n++; if (location.href !== foerH) fejl.push("et almindeligt klik ændrede adressen (" + location.hash + ")");
      n++; if (synlig() !== "crm") fejl.push("et almindeligt klik på CRM i menuen viste »" + synlig() + "«, ikke CRM");
    }
    for (var w = 0; w < 40 && !document.querySelector("#crmTabelBox .crm2-ra"); w++) await V(200);
    var navne = [].slice.call(document.querySelectorAll('#crmTabelBox .crm2-ra .crm2-c[data-k="kunde"]'));
    n++; if (!navne.length) fejl.push("CRM-listen blev ikke tegnet");
    navne.slice(0, 40).forEach(function (c) { var a = c.querySelector("a"); n++; if (!a || !direkte(adr(a))) fejl.push("kunden »" + c.textContent.trim().slice(0, 24) + "« i CRM-listen er ikke et link, der kan åbnes i en ny fane"); });
    [].slice.call(document.querySelectorAll("#crmPins .crm2-pin")).forEach(function (p) { var a = p.querySelector("a"); n++; if (!a || !direkte(adr(a))) fejl.push("genvejen »" + p.textContent.trim().slice(0, 24) + "« øverst i CRM er ikke et link, der kan åbnes i en ny fane"); });
    /* 3 · ctrl-/cmd-klik: browseren åbner en ny fane, og den fane, man står i, bliver stående */
    var ra = document.querySelector('#crmTabelBox .crm2-ra .crm2-c[data-k="kunde"] a');
    if (ra) {
      var stC = await klik(ra, { ctrlKey: true }); var stM = await klik(ra, { metaKey: true }); n++;
      if (stC !== false || stM !== false) fejl.push("ctrl-/cmd-klik på en kunde blev stoppet: browseren kan ikke åbne den i en ny fane");
      n++; if (synlig() !== "crm") fejl.push("ctrl-/cmd-klik på en kunde åbnede kunden i den fane, man står i (»" + synlig() + "«)");
      /* almindeligt klik på kundenavnet åbner kundekortet som før */
      var nKey = ra.closest(".crm2-ra").getAttribute("data-rk"); var r0 = CRM_RK[nKey];
      var stA = await klik(ra); await V(1200); n++;
      if (stA !== true) fejl.push("et almindeligt klik på kundenavnet fulgte linket i stedet for at åbne kundekortet som før");
      n++; if (r0 && r0.erKode && synlig() !== "kundeside") fejl.push("et almindeligt klik på kundenavnet viste »" + synlig() + "«, ikke kundesiden");
    }
    /* 4 · adresserne åbner det rigtige direkte (som en ny fane: adressen sættes, og appen tegnes forfra) */
    var aabn = async function (h, forvent, navn, tjek) {
      try { visDashSide("overblik"); } catch (e) {} await V(400);
      history.replaceState(null, "", h); try { route(); } catch (e) { fejl.push("route() fejlede for " + navn + ": " + e.message); }
      for (var i = 0; i < 40 && synlig() !== forvent; i++) await V(250);
      n++; if (synlig() !== forvent) fejl.push(navn + " (" + h.replace(/^[^#]*/, "") + ") åbnede »" + synlig() + "«, ikke »" + forvent + "«");
      n++; if (/#admin&/.test(location.hash)) fejl.push(navn + ": den dybe adresse blev stående efter åbningen");
      if (tjek) tjek();
    };
    if (crmM) await aabn(adr(crmM), "crm", "menuens CRM");
    if (sideChip) await aabn(adr(sideChip), "klip", "chippen til Energida Studio");
    var forste = navne[0] && navne[0].closest(".crm2-ra"); var fk = forste && CRM_RK[forste.getAttribute("data-rk")];
    var kundeLnk = navne.map(function (c) { return c.closest(".crm2-ra"); }).filter(function (x) { var r = CRM_RK[x.getAttribute("data-rk")]; return r && r.erKode; })[0];
    if (kundeLnk) { var kk = CRM_RK[kundeLnk.getAttribute("data-rk")]; await aabn(adr(kundeLnk.querySelector('.crm2-c[data-k="kunde"] a')), "kundeside", "kunden " + kk.kode + " fra CRM", function () { n++; if (BS_KUNDE !== kk.kode) fejl.push("kundeadressen åbnede " + BS_KUNDE + ", ikke " + kk.kode); }); }
    else fejl.push("CRM-listen havde ingen kunde med kode at åbne");
    var ul = under.filter(function (u) { return /under=/.test(adr(u)) && /menu=kunder/.test(adr(u)); })[0];
    if (ul) await aabn(adr(ul), "crm", "underpunktet »" + ul.textContent.trim() + "«");
    /* 5 · adressen bærer kun en nøgle: kode i adressen køres aldrig, en ukendt nøgle gør intet */
    window.__ADMINLINKS_KODE = 0;
    try { visDashSide("overblik"); } catch (e) {} await V(300);
    history.replaceState(null, "", location.pathname + location.search + "#admin&side=" + encodeURIComponent("crm');window.__ADMINLINKS_KODE=1;('")); try { route(); } catch (e) {} await V(1500);
    history.replaceState(null, "", location.pathname + location.search + "#admin&menu=" + encodeURIComponent("x\";window.__ADMINLINKS_KODE=1;//")); try { route(); } catch (e) {} await V(1500);
    n++; if (window.__ADMINLINKS_KODE) fejl.push("kode i adressen blev kørt");
    n++; if (synlig() !== "overblik") fejl.push("en ukendt nøgle i adressen flyttede siden til »" + synlig() + "«");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { try { history.replaceState(null, "", location.pathname + location.search + hash0); } catch (e) {} }
  fejl.slice(0, 14).forEach(function (f) { console.log("SELE ADMINLINKS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE ADMINLINKS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE ADMINLINKS OK " + innerWidth + ": " + n + " målinger — chips, menu og kunderne i CRM er links, der åbner direkte i en ny fane; et almindeligt klik virker som før uden genindlæsning");
}, 9000);
