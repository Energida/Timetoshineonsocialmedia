/* KUNDENS INDBAKKE · A · TO SPALTER (Idas valg 15/12 via Le Chef: »A · To spalter«; slukket IBK_FORSLAG). Prøven lægger beskeder i KUNDE_BESKEDER og måler på 390 og 1440:
   den tomme indbakke · en læst og en ulæst besked fra Ida · kundens svar · »Ny besked til Ida« · fanerne Indbakke · Sendt med »Set …« og »Ikke set endnu« ·
   hver besked i sin egen flise med grå kant og skygge (aldrig rød ramme, Ida 15/12 »ikke røde rammer«) · ingen skillestreger, versaler, sorte eller lyseblå flader · mikrofonen i hvert skrivefelt ·
   en åbnet besked bliver stående og mister prikken · brede knapper · intet uden for skærmen.
   SKRIVEVEJENE (basen stubbes, intet skrives): kundens tekst går kun gennem Hurtigsporets kundeBeskedSend (svarPaa ved svar) · »set af kunden« kun på den åbnede besked (kundeBeskedSetGem) ·
   Backstage gemmer set_af_ida_at på kundens egne beskeder, når Ida åbner samtalen — kun med A tændt, aldrig når Ida kigger som kunden, aldrig på Idas egne beskeder. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk, glSet = window.ibkSetGem, glSend = window.kundeBeskedSend;
  var W = innerWidth, tlf = W < 1000;
  var nu = new Date(), iGaar = new Date(nu.getTime() - 864e5);
  var DATA = function () { return [
    { id: "bIbkIda1", t: "IBKPRØVE Velkommen til You got this! Jeg glæder mig til at følge dig de næste uger.\nSkriv endelig, hvis du sidder fast.", af: "Ida", dato: iGaar.toLocaleDateString("sv-SE"), set_af_kunde_at: iGaar.toISOString() },
    { id: "kIbkSvar1", t: "IBKPRØVE Tak! Jeg er gået i gang med Modul 1.", af: "Hanne Prøve", fra: "kunde", dato: iGaar.toLocaleDateString("sv-SE"), svarPaa: "bIbkIda1", set_af_ida_at: nu.toISOString() },
    { id: "bIbkIda2", t: "IBKPRØVE Husk vores fælles live på torsdag kl. 19.00. Linket kommer her i Indbakken.", af: "Ida", dato: datoDK() },
    { id: "kIbkNy1", t: "IBKPRØVE Kan jeg se optagelsen bagefter?", af: "Hanne Prøve", fra: "kunde", dato: datoDK() } ]; };
  var blok = function () { return document.querySelector("#indbakkenWrap .ibk-blok"); };
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var husRegler = function (hv) {
    var b = blok(); if (!b) { tjek(false, hv + "forslaget står ikke i Indbakken"); return; }
    var alle = b.querySelectorAll("*");
    for (var i = 0; i < alle.length; i++) { var e = alle[i], cs = getComputedStyle(e); if (!synlig(e)) continue;
      if (cs.textTransform === "uppercase") { tjek(false, hv + "versaler i " + e.className); break; }
      var bg = cs.backgroundColor, m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(bg);
      if (m && (m[4] === undefined || +m[4] > 0.5)) { var r = +m[1], g = +m[2], bl = +m[3];
        if (r < 60 && g < 60 && bl < 60) { tjek(false, hv + "sort flade: " + e.className); break; }
        if (bl > r + 8 && bl > 200 && r > 200) { tjek(false, hv + "lyseblå flade: " + e.className + " " + bg); break; } }
      var bt = parseFloat(cs.borderTopWidth), bb = parseFloat(cs.borderBottomWidth), bL = parseFloat(cs.borderLeftWidth);
      if ((bt > 0 || bb > 0) && bL === 0 && e.tagName !== "BUTTON" && !/sendfelt/.test(e.className)) { tjek(false, hv + "skillestreg: " + e.tagName + "." + e.className); break; }
      if (e.tagName === "HR") { tjek(false, hv + "skillestreg (hr)"); break; } }
    tjek(!b.querySelector("hr"), hv + "hr i forslaget");
    [].forEach.call(b.querySelectorAll(".ib3-pkt, .ibk-indre"), function (p) { if (!synlig(p)) return; var cs = getComputedStyle(p);
      tjek(parseFloat(cs.borderTopWidth) >= 1 && /222, 222, 222/.test(cs.borderTopColor), hv + "flisen har ikke grå kant: " + p.textContent.slice(0, 30));
      /* Ida 15/12 »ikke røde rammer«: ingen rød ramme om en flise eller noget andet i forslaget (kun den røde knap og prikken må være røde) */
      [].forEach.call(document.querySelectorAll("#indbakkenWrap .ibk-blok *"), function (e) { if (e.matches("button, .dbtn, .ibk-prik, .bs3-fane, .bs3-fane *")) return; var c = getComputedStyle(e); ["Top", "Right", "Bottom", "Left"].forEach(function (k) { if (parseFloat(c["border" + k + "Width"]) > 0 && c["border" + k + "Style"] !== "none" && /252, 36, 4|rgb\(2[0-5][0-9], [0-9]{1,2}, [0-9]{1,2}\)/.test(c["border" + k + "Color"])) tjek(false, hv + "rød ramme om " + (e.className || e.tagName) + ": " + e.textContent.slice(0, 30)); }); });
      tjek(cs.boxShadow && cs.boxShadow !== "none", hv + "flisen har ingen skygge: " + p.textContent.slice(0, 30));
      var q = p.getBoundingClientRect(); tjek(q.left >= 0 && q.right <= W + 0.5, hv + "flisen går ud over skærmen: " + p.textContent.slice(0, 30)); });
    tjek(document.documentElement.scrollWidth <= W, hv + "vandret rul (" + document.documentElement.scrollWidth + ")");
    [].forEach.call(b.querySelectorAll(".sendfelt"), function (f) { tjek(!!f.querySelector(".brief-mik"), hv + "skrivefeltet har ingen mikrofon"); tjek(!!f.querySelector("textarea"), hv + "skrivefeltet er ikke et tekstfelt"); });
    /* fliserne i samme liste overlapper ikke */
    var ps = [].filter.call(b.querySelectorAll(".ib3-pkt"), synlig).map(function (p) { return p.getBoundingClientRect(); });
    for (var a = 0; a < ps.length; a++) for (var c = a + 1; c < ps.length; c++) { var x = ps[a], y = ps[c]; if (x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1) { tjek(false, hv + "to fliser ligger oven i hinanden"); a = ps.length; break; } }
  };
  var tekst = function () { var b = blok(); return (b && b.textContent) || ""; };
  var pkt = function (id) { var b = blok(); return b && b.querySelector('.ib3-pkt[data-id="' + id + '"]'); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    var gemt = []; window.ibkSetGem = async function (ids) { (ids || []).forEach(function (id) { IBK_SET_LOKAL[String(id)] = 1; gemt.push(String(id)); }); return 0; };   /* intet skrives i basen */
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    tjek(typeof IBK_FORSLAG !== "undefined" && IBK_FORSLAG === "a", "kontakten IBK_FORSLAG står ikke tændt på A (Idas »Ja, læg det ud« 15/12)");
    IBK_FORSLAG = "";   /* slukket-grenen måles stadig: uden A er Indbakken som før */
    /* slukket: Indbakken er som i dag */
    KUNDE_BESKEDER = DATA(); indbakkenAaben(); await V(500);
    tjek(!blok(), "slukket: forslaget står i Indbakken");
    var stoerste = 0;
    for (var fi = 0; fi < 1; fi++) { var F = "a", hv = "A · ";
      IBK_FORSLAG = F; IBK_FANE = "ind"; IBK_AABEN = ""; IBK_NY = false; for (var k in IBK_SET_LOKAL) delete IBK_SET_LOKAL[k]; try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
      /* 1 · den tomme indbakke */
      KUNDE_BESKEDER = []; indbakkenAaben(); await V(400);
      tjek(/Intet nyt\./.test(tekst()), hv + "tom: »Intet nyt.« står der ikke");
      tjek(!!blok() && !!blok().querySelector(".bs3-faner .bs3-fane.on"), hv + "tom: fanerne Indbakke · Sendt mangler");
      tjek(!!blok().querySelector(".ibk-nyknap"), hv + "tom: »Ny besked til Ida« mangler");
      husRegler(hv + "tom: ");
      /* 2 · beskeder: læst + ulæst fra Ida, kundens svar */
      KUNDE_BESKEDER = DATA(); IBK_AABEN = ""; indbakkenAaben(); await V(400);
      var t2 = tekst();
      tjek(/Velkommen til You got this/.test(t2) && /fælles live på torsdag/.test(t2), hv + "Idas to beskeder står der ikke");
      var p1 = pkt("bIbkIda1"), p2 = pkt("bIbkIda2");
      tjek(!!p1 && !!p2, hv + "Idas beskeder er ikke hver sin flise");
      if (F === "a" && !tlf) { tjek(!!p2 && p2.getAttribute("data-aaben") === "1", hv + "computeren: den nyeste besked står ikke åben"); tjek(!!blok().querySelector('[data-ibk="laes"]'), hv + "computeren: læsefeltet mangler"); }
      else { tjek(!!p2 && !!p2.querySelector(".ibk-prik"), hv + "den ulæste besked har ingen rød prik"); }
      tjek(!!p1 && !p1.querySelector(".ibk-prik"), hv + "den læste besked har en rød prik");
      husRegler(hv + "beskeder: ");
      /* 3 · åbn den ulæste: den bliver stående og mister prikken */
      if (F === "a") { ibkAabn("bIbkIda2"); await V(400); var l = blok().querySelector('[data-ibk="laes"]'); tjek(!!l && /fælles live/.test(l.textContent), hv + "den åbnede besked står ikke i læsefeltet");
        tjek(!!blok().querySelector("#ibkSvar"), hv + "svarfeltet mangler under den åbne besked");
        if (tlf) { tjek(/Tilbage/.test(tekst()), hv + "telefonen: Tilbage mangler"); ibkTilbage(); await V(300); }
        ibkAabn("bIbkIda1"); await V(300); var l1 = blok().querySelector('[data-ibk="laes"]'); tjek(!!l1 && /Velkommen/.test(l1.textContent), hv + "den læste besked kan ikke åbnes");
        tjek(/Tak! Jeg er gået i gang/.test(tekst()), hv + "kundens svar står ikke under Idas besked"); husRegler(hv + "åben: "); if (tlf) { ibkTilbage(); await V(300); } }
      tjek(gemt.indexOf("bIbkIda2") > -1, hv + "den åbnede besked gemmes ikke som set");
      indbakkenAaben(); await V(300);
      var p2b = pkt("bIbkIda2"); tjek(!!p2b, hv + "den åbnede besked forsvandt fra Indbakken");
      tjek(!!p2b && !p2b.querySelector(".ibk-prik"), hv + "den åbnede besked har stadig den røde prik");
      /* 4 · en ny besked */
      if (F === "a") { ibkNyAabn(); await V(300); }
      var felt = document.getElementById("ibkNy");
      tjek(!!felt && synlig(felt), hv + "feltet til en ny besked ses ikke");
      if (felt) { felt.value = "IBKPRØVE ny besked, der er så lang, at den skal stå på to eller tre linjer i feltet, også på telefonen"; felt.dispatchEvent(new Event("input", { bubbles: true })); await V(100); tjek(felt.scrollHeight <= felt.clientHeight + 2, hv + "skrivefeltet vokser ikke med teksten (" + felt.scrollHeight + " > " + felt.clientHeight + ")"); tjek(!!felt.closest(".sendfelt").querySelector(".brief-mik"), hv + "feltet til en ny besked har ingen mikrofon"); var q = felt.getBoundingClientRect(); tjek(q.right <= W && q.left >= 0, hv + "feltet går ud over skærmen"); felt.value = ""; }
      if (F === "a") { tjek(/Ny besked til Ida/.test(tekst()), hv + "»Ny besked til Ida« står ikke over feltet"); husRegler(hv + "ny besked: "); if (tlf) { ibkTilbage(); await V(300); }
        var nk = blok().querySelector(".ibk-nyknap"), li = blok().querySelector(".ibk-liste"); if (nk && li) tjek(Math.abs(nk.getBoundingClientRect().width - li.getBoundingClientRect().width) < 2, hv + "»Ny besked til Ida« er ikke så bred som listen"); }
      /* 5 · Sendt */
      ibkFane("sendt"); await V(400);
      var s1 = pkt("kIbkSvar1"), s2 = pkt("kIbkNy1");
      tjek(!!s1 && !!s2, hv + "Sendt: kundens to beskeder står der ikke");
      tjek(!!s1 && /Set /.test(s1.textContent), hv + "Sendt: »Set …« står ikke ved beskeden, Ida har set");
      tjek(!!s2 && /Ikke set endnu/.test(s2.textContent), hv + "Sendt: »Ikke set endnu« står ikke ved den nye besked");
      tjek(!pkt("bIbkIda1"), hv + "Sendt: Idas besked står under Sendt");
      tjek(!!s2 && !!s1 && s2.getBoundingClientRect().top < s1.getBoundingClientRect().top, hv + "Sendt: den nyeste står ikke øverst");
      husRegler(hv + "Sendt: ");
      KUNDE_BESKEDER = []; indbakkenAaben(); await V(300); tjek(/Intet sendt endnu\./.test(tekst()), hv + "Sendt tom: »Intet sendt endnu.« står der ikke");
      ibkFane("ind"); await V(200);
      /* 6 · slet: swipe på telefonen, »Slet« ved musen på computeren — kun i kundens visning */
      KUNDE_BESKEDER = DATA(); IBK_AABEN = ""; indbakkenAaben(); await V(300);
      var ps = pkt("bIbkIda1");
      if (tlf) tjek(!!ps && /ibkSlet/.test(ps.getAttribute("data-slet") || "") && !ps.querySelector(".ibk-slet"), hv + "telefonen: swipe-slet mangler, eller der står en Slet-knap");
      else tjek(!!ps && !!ps.querySelector(".ibk-slet") && !ps.getAttribute("data-slet"), hv + "computeren: »Slet« ved musen mangler");
      ibkSlet("bIbkIda1"); await V(300); tjek(!pkt("bIbkIda1") && !!pkt("bIbkIda2"), hv + "slet fjerner ikke netop den besked");
      try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
      stoerste = Math.max(stoerste, n);
    }
    /* skrivevejen: findes Hurtigsporets kundeBeskedSend, sender forslaget med den (ny besked uden svarPaa, svar med svarPaa) */
    var kald = []; window.kundeBeskedSend = async function (t, sp) { kald.push([t, sp]); return true; };
    IBK_FORSLAG = "a"; KUNDE_BESKEDER = DATA(); IBK_AABEN = "bIbkIda1"; IBK_NY = false; indbakkenAaben(); await V(300);
    var sf = document.getElementById("ibkSvar"); if (sf) { sf.value = "IBKPRØVE svar"; await ibkSend("ibkSvar", "bIbkIda1"); }
    ibkNyAabn(); await V(200); var nf = document.getElementById("ibkNy"); if (nf) { nf.value = "IBKPRØVE ny"; await ibkSend("ibkNy", ""); }
    tjek(kald.length === 2 && kald[0][1] === "bIbkIda1" && kald[1][1] === "", "forslaget sender ikke med kundeBeskedSend (svar med svarPaa, ny uden): " + JSON.stringify(kald));
    window.kundeBeskedSend = glSend;
    tjek(String(ibkSend).indexOf('.from("skema_svar")') < 0, "forslaget har sin egen skrivevej ved siden af kundeBeskedSend");
    /* SET-skrivevejene med stubbet base: kun den åbnede besked (kunden) · kun kundens beskeder og kun med A tændt (Backstage) */
    var raekke = null, skrevet = [], glSb = sb, glKig = window.somKundeKigger, glKode = currentKode;
    var kaede = function () { var o = { select: function () { return o; }, eq: function () { return o; }, maybeSingle: function () { return Promise.resolve({ data: raekke ? { svar: { liste: raekke } } : null, error: null }); },
      update: function (v) { skrevet.push(JSON.parse(JSON.stringify(v.svar.liste))); raekke = v.svar.liste; return { eq: function () { return this; }, select: function () { return Promise.resolve({ data: [{}], error: null }); } }; } }; return o; };
    sb = { from: function () { return kaede(); } }; currentKode = "IBKPRØVE"; window.somKundeKigger = function () { return false; }; window.ibkSetGem = glSet;
    raekke = DATA().concat([{ id: "bIbkIda3", t: "IBKPRØVE tredje", af: "Ida", dato: datoDK() }]); KUNDE_BESKEDER = JSON.parse(JSON.stringify(raekke)); IBK_FORSLAG = "a"; for (var k2 in IBK_SET_LOKAL) delete IBK_SET_LOKAL[k2];
    indbakkenAaben(); await V(300); skrevet = []; await ibkSetGem(["bIbkIda2"]);
    var sk = skrevet[skrevet.length - 1] || [], fb = function (l, id) { return l.find(function (x) { return x.id === id; }) || {}; };
    tjek(skrevet.length === 1 && !!fb(sk, "bIbkIda2").set_af_kunde_at && !fb(sk, "bIbkIda3").set_af_kunde_at && !fb(sk, "kIbkNy1").set_af_kunde_at, "kunden: »set« gemmes ikke kun på den åbnede besked (" + skrevet.length + " skrivninger)");
    raekke = DATA().concat([{ id: "kIbkNy2", t: "IBKPRØVE endnu en", fra: "kunde", af: "Hanne Prøve", dato: datoDK() }]); var foer = fb(raekke, "kIbkSvar1").set_af_ida_at;
    IBK_FORSLAG = ""; skrevet = []; await idaSetGem("IBKPRØVE"); tjek(!skrevet.length, "Backstage: set_af_ida_at skrives, mens A er slukket");
    IBK_FORSLAG = "a"; window.somKundeKigger = function () { return true; }; skrevet = []; await idaSetGem("IBKPRØVE"); tjek(!skrevet.length, "Backstage: set_af_ida_at skrives, når Ida kigger som kunden");
    window.somKundeKigger = function () { return false; }; skrevet = []; await idaSetGem("IBKPRØVE"); var bs = skrevet[0] || [];
    tjek(skrevet.length === 1 && !!fb(bs, "kIbkNy1").set_af_ida_at && !!fb(bs, "kIbkNy2").set_af_ida_at, "Backstage: set_af_ida_at gemmes ikke på kundens nye beskeder");
    tjek(fb(bs, "kIbkSvar1").set_af_ida_at === foer, "Backstage: et gammelt »set« overskrives");
    tjek(!fb(bs, "bIbkIda1").set_af_ida_at && !fb(bs, "bIbkIda2").set_af_ida_at, "Backstage: set_af_ida_at står på Idas egne beskeder");
    skrevet = []; await idaSetGem("IBKPRØVE"); tjek(!skrevet.length, "Backstage: skriver igen, selv om alt er set");
    sb = glSb; currentKode = glKode; window.somKundeKigger = glKig;
    /* IBBESKEDLAEST-KRAVET MED A TÆNDT (byggetråden 16/12; Ida 15/12: »jeg klikkede på den - og så forsvandt den bare!«): én besked fra Ida, menuen tæller 1;
       listen → et rigtigt tryk på flisen → beskeden åbner; på telefonen Tilbage → flisen står der stadig, uden rød prik (læst); menuens tal er 0; Slet fjerner den stadig */
    IBK_FORSLAG = "a"; IBK_FANE = "ind"; IBK_AABEN = ""; IBK_NY = false; for (var k4 in IBK_SET_LOKAL) delete IBK_SET_LOKAL[k4]; try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    var glSG4 = window.kundeBeskedSetGem; window.kundeBeskedSetGem = async function () { return 0; }; window.ibkSetGem = glSet;   /* den rigtige ibkSetGem, men intet skrives i basen */
    KUNDE_BESKEDER = [{ id: "bLaestIdaA", t: "LAESTPROEVE A fra Ida", af: "Ida", dato: datoDK() }];
    var mtal = function () { return (indbakkeRegn().orientering || []).filter(function (r) { return r.fraIda && !r.laest; }).length; };
    tjek(mtal() === 1, "læst-kravet: før tryk tæller menuen " + mtal() + " (skal være 1)");
    indbakkenAaben(); await V(500);
    var fA = pkt("bLaestIdaA"); tjek(!!fA && synlig(fA), "læst-kravet: beskeden fra Ida står ikke i listen");
    if (tlf) tjek(!!fA && !!fA.querySelector(".ibk-prik"), "læst-kravet: den ulæste besked har ingen rød prik");   /* på computeren står den nyeste besked åben fra start (A), så den er læst med det samme */
    if (fA) { fA.click(); await V(600); }
    var lA = blok() && blok().querySelector('[data-ibk="laes"]'); tjek(!!lA && synlig(lA) && /LAESTPROEVE A fra Ida/.test(lA.textContent), "læst-kravet: et tryk på flisen åbner ikke beskeden");
    if (tlf) { tjek(/Tilbage/.test(tekst()), "læst-kravet: telefonen har ingen Tilbage"); try { ibkTilbage(); } catch (e) {} await V(400); }
    indbakkenAaben(); await V(400);
    var fB = pkt("bLaestIdaA"); tjek(!!fB && synlig(fB), "læst-kravet: beskeden fra Ida forsvandt, da der blev trykket på den");
    tjek(!!fB && !fB.querySelector(".ibk-prik"), "læst-kravet: beskeden står ikke som læst (den røde prik er der stadig)");
    tjek(mtal() === 0, "læst-kravet: efter tryk tæller menuen stadig " + mtal() + " (en læst besked skal ikke tælle)");
    if (fB) { var knA = fB.querySelector(".ibk-slet"), slA = knA ? "" : (fB.getAttribute("data-slet") || ""); tjek(!!(knA || slA), "læst-kravet: den læste besked kan ikke slettes"); if (knA || slA) { if (knA) knA.click(); else { try { new Function(slA)(); } catch (e) {} } await V(500); try { var bek = [].find.call(document.querySelectorAll("button, .dbtn"), function (x) { return synlig(x) && /^\s*Slet\s*$/.test(x.textContent) && !x.closest(".ibk-pkt"); }); if (bek) { bek.click(); await V(500); } } catch (e) {} indbakkenAaben(); await V(300); tjek(!pkt("bLaestIdaA"), "læst-kravet: Slet fjerner ikke den læste besked"); } }
    window.kundeBeskedSetGem = glSG4; try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    /* klokkens tal med A tændt: én ulæst besked fra Ida = 1; åbnet = intet tal (Hurtigsporets ibBadgeTegn) */
    if (typeof ibBadgeTegn === "function") { IBK_FORSLAG = "a"; try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {} for (var k3 in IBK_SET_LOKAL) delete IBK_SET_LOKAL[k3]; window.ibkSetGem = glSet;
      var glSG = window.kundeBeskedSetGem; window.kundeBeskedSetGem = async function () { return 0; };
      /* IBKSTILLE (Le Chef 19/12: IBK faldt én gang ud af tre på 390 — tidsfølsom): klokken læses først, når siden står stille (ingen ændringer i 300 ms, højst 4 sek.), ikke efter en fast pause. Kravet er det samme. */
      var stille = function () { return new Promise(function (ok) { var t0 = Date.now(), sidst = Date.now(), mo = new MutationObserver(function () { sidst = Date.now(); }); mo.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true }); (function se() { if (Date.now() - sidst >= 300 || Date.now() - t0 > 4000) { mo.disconnect(); ok(); } else setTimeout(se, 50); })(); }); };
      KUNDE_BESKEDER = DATA(); try { showTab(3); } catch (e) {} await stille(); try { ibBadgeTegn(); } catch (e) {} await stille();
      var tal = function () { var t = [].find.call(document.querySelectorAll(".ib-klokke-tal"), function (e) { return synlig(e); }); return t ? t.textContent.trim() : ""; };
      tjek(tal() === "1", "klokken viser ikke 1 ved én ulæst besked med A tændt (" + tal() + ")");
      indbakkenAaben(); await stille(); ibkAabn("bIbkIda2"); await stille(); try { showTab(3); } catch (e) {} await stille(); try { ibBadgeTegn(); } catch (e) {} await stille();
      tjek(tal() === "" || tal() === "0", "klokken tæller stadig beskeden, efter at kunden har åbnet den i A (" + tal() + ")");
      window.kundeBeskedSetGem = glSG; }
    /* klokken: åbner Indbakken med forslaget */
    IBK_FORSLAG = "a"; KUNDE_BESKEDER = DATA(); var kl = [].find.call(document.querySelectorAll(".hf-klokke"), synlig);
    if (kl) { kl.click(); await V(600); tjek(!!blok(), "klokken åbner ikke Indbakken med forslaget"); }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IBK_FORSLAG = "a"; KUNDE_BESKEDER = null; window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; window.ibkSetGem = glSet; localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBK OK " + innerWidth + ": " + n + " tjek (kundens indbakke A · to spalter, skrivevejene og »set«)");
}, 3000);
