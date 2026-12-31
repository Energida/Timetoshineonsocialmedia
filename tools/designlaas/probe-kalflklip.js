/* KALFLKLIPN (Chef 30/12; fejlen: fart-rettelsen planlagde klippet i requestAnimationFrame alene, og i virtuel tid kørte det planlagte rAF ikke på 2100 ms — KALDIAG3 —
   så nye titler i #screen8 stod uklippede: KALUDGAVE1 rød på 0b50779a, set i virtuel tid som på GitHub; kf0a/kf0b1 målte farten i rigtig tid, hvor rAF kører).
   Prøven tænder KALFLISER, lægger 200 opslag med lange titler i ugen (kun i hukommelsen) og tæller kalflKlip (__KALFL_KLIP_N):
   · i ro: intet klip, når intet ændres (ingen vagt, der kører ved hver tegning)
   · hver ændring (tegn kalenderen igen; på computeren også skift til fjorten dage og tilbage til uge): PRÆCIS ét klip, og inden 300 ms står hver synlig titel klippet ved et helt tegn
   Køres i virtuel tid (koer.sh, som GitHub) og i rigtig tid (realtid.mjs). Falder på 0b50779a (rAF alene), består med reserven (rAF + 50 ms, den første aflyser den anden). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, PC = W > 900;
  var T = function (b, t) { n++; if (!b) fejl.push(t); return !!b; };
  var N = function () { return window.__KALFL_KLIP_N || 0; };
  var uklippede = function () { var ud = []; try { [].forEach.call(document.querySelectorAll("#screen8 " + KALFL_KLIP_SEL.split(",").join(", #screen8 ")), function (e) { if (!e.getClientRects().length) return; if (e.scrollWidth > e.clientWidth + 1) ud.push("»" + String(e.getAttribute("data-hel") || e.textContent).slice(0, 24) + "« " + e.scrollWidth + "/" + e.clientWidth); }); } catch (x) { ud.push("kunne ikke læse titlerne: " + x.message); } return ud; };
  var antalSynlige = function () { try { return [].filter.call(document.querySelectorAll("#screen8 " + KALFL_KLIP_SEL.split(",").join(", #screen8 ")), function (e) { return e.getClientRects().length; }).length; } catch (x) { return 0; } };
  var aendring = async function (navn, gor) { var n0 = N(); gor(); await V(300); var d = N() - n0, uk = uklippede();
    T(d === 1, W + " · " + navn + ": " + d + " klip — skal være præcis ét pr. ændring");
    T(!uk.length, W + " · " + navn + ": " + uk.length + " titler står uklippede efter 300 ms (" + uk.slice(0, 3).join(" · ") + ")"); return d; };
  var tal = [];
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    T(typeof kalflTil === "function" && kalflTil() === true, W + ": kontakten KALFLISER tænder ikke");
    T(typeof KALFL_KLIP_SEL === "string" && KALFL_KLIP_SEL.length > 0, W + ": KALFL_KLIP_SEL findes ikke");
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var man = new Date(); man.setHours(12, 0, 0, 0); man.setDate(man.getDate() - ((man.getDay() + 6) % 7));
    for (var i = 0; i < 200; i++) { var d = new Date(man); d.setDate(man.getDate() + (i % 7));
      IDEER.push({ id: "kfk-" + i, titel: "Prøveopslag nummer " + (i + 1) + " med en meget lang titel, der aldrig kan stå på én linje i en flise", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: iso(d), brief: { format: "Reel", hvemPerson: "Annette" } }); }
    showTab(8); await V(1500);
    if (PC) { try { calUgeStart = new Date(man); calUgeStart.setHours(0, 0, 0, 0); calVisning("uge"); } catch (e) {} await V(1200); }
    else { try { renderCalendar(); } catch (e) {} await V(1200); }
    var syn = antalSynlige(); tal.push(syn + " synlige titler");
    T(syn >= (PC ? 7 : 3), W + ": kun " + syn + " synlige titler i kalenderen — prøven har intet at tælle");
    var nRo = N(); await V(800); T(N() === nRo, W + ": " + (N() - nRo) + " klip i ro uden ændring — skal være 0");
    tal.push("tegn igen " + await aendring("tegn kalenderen igen", function () { renderCalendar(); }));
    if (PC) {
      tal.push("fjorten dage " + await aendring("skift til fjorten dage", function () { calVisning("fjorten"); }));
      tal.push("uge " + await aendring("skift tilbage til uge", function () { calVisning("uge"); }));
    }
    /* FEJLINDGREB (Chef 30/12): requestAnimationFrame kører aldrig (baggrundsfane, udsultet billede, virtuel tid som i KALDIAG3) — klippet skal stadig komme præcis én gang inden 300 ms */
    var oRaf = window.requestAnimationFrame; window.requestAnimationFrame = function () { return 0; };
    try { tal.push("uden rAF " + await aendring("tegn igen, mens rAF aldrig kører", function () { renderCalendar(); })); } finally { window.requestAnimationFrame = oRaf; }
    var nRo2 = N(); await V(800); T(N() === nRo2, W + ": " + (N() - nRo2) + " klip i ro efter ændringerne — skal være 0");
    /* TITEL ÆNDRET, MENS SKÆRMEN VAR SKJULT (Chef 31/12): klippet rører kun den viste skærm. Ændres titler på Forsiden, mens Kalenderen står fremme, skal de stå klippet i det FØRSTE billede, når Forsiden vises. */
    showTab(8); await V(800);
    var idagIso = iso(new Date()), nyT = 0;
    IDEER.forEach(function (x) { if (String(x.id || "").indexOf("kfk-") === 0 && x.dato === idagIso) { x.titel = "Ændret mens Forsiden var skjult nr. " + (++nyT) + ": en helt ny og meget lang titel, som aldrig kan stå på én linje"; } });
    try { hjemUgeTegn(); } catch (e) {} await V(400);
    var s3 = document.getElementById("screen3"); T(!!s3 && !s3.getClientRects().length, W + ": Forsiden er ikke skjult, mens titlerne ændres — prøven tester ikke det, den skal");
    /* FORSIDEN FREMME (Chef 31/12, kgap2): showTab holder den gamle skærm fremme (SK_HOLD), til den nye er klar — »første billede« er det første, hvor Forsidens uge faktisk står på skærmen med tekst (højst 90 billeder) */
    var forsideFrem = async function () { for (var fb = 1; fb <= 90; fb++) { await new Promise(function (x) { requestAnimationFrame(function () { var mc = new MessageChannel(); mc.port1.onmessage = function () { x(); }; mc.port2.postMessage(0); }); });
        var hold = false; try { hold = !!SK_HOLD; } catch (e) {} if (hold) continue;
        if ([document.getElementById("hjemUge"), document.getElementById("hjemUgeTlf")].some(function (e) { return e && e.getClientRects().length && String(e.innerText || "").trim(); })) return "fremme efter " + fb + " billeder"; } return "IKKE fremme efter 90 billeder"; };
    var foersteBillede = function () { return new Promise(function (x) { var f = false, slut = function (h) { if (!f) { f = true; x(h); } }; requestAnimationFrame(function () { var mc = new MessageChannel(); mc.port1.onmessage = function () { slut("billede"); }; mc.port2.postMessage(0); }); setTimeout(function () { slut("300 ms"); }, 300); }); };
    showTab(3); var hvor = await foersteBillede();
    var aendrede = [], ukl3 = [];
    [].forEach.call(document.querySelectorAll("#screen3 " + KALFL_KLIP_SEL.split(",").join(", #screen3 ")), function (e) { if (!e.getClientRects().length) return; var hel = e.getAttribute("data-hel") || e.textContent; if (hel.indexOf("Ændret mens Forsiden") !== 0) return; aendrede.push(e); if (e.scrollWidth > e.clientWidth + 1) ukl3.push("»" + hel.slice(0, 40) + "« " + e.scrollWidth + "/" + e.clientWidth); });
    tal.push("skjult ændret " + aendrede.length + " (" + hvor + ")");
    T(nyT > 0 && aendrede.length > 0, W + ": titel ændret, mens skærmen var skjult: ingen af de " + nyT + " ændrede titler står på Forsiden — prøven har intet at tjekke");
    T(!ukl3.length, W + ": titel ændret, mens skærmen var skjult: " + ukl3.length + " af " + aendrede.length + " står uklippede i første billede efter visningen (" + ukl3.slice(0, 3).join(" · ") + ")");
    showTab(8); await V(600);
    /* FORSIDEN FORÆLDET (Chef 31/12, HUFORAELDET): den skjulte Forside tegnes først, når den vises — den må aldrig vise en gammel titel eller en gammel uge i første billede */
    var s3tekst = function () { return [].filter.call(document.querySelectorAll("#screen3 " + KALFL_KLIP_SEL.split(",").join(", #screen3 ")), function (e) { return e.getClientRects().length; }).map(function (e) { return e.getAttribute("data-hel") || e.textContent; }); };
    var s3tom = function () { var u = [document.getElementById("hjemUge"), document.getElementById("hjemUgeTlf")].filter(function (e) { return e && e.getClientRects().length; }); return !u.length || u.every(function (e) { return !e.children.length; }); };
    var nyTitel = "Rettet i kalenderen lige før Forsiden " + Date.now() + " med en lang titel, der skal klippes";
    var kfkIdag = IDEER.filter(function (x) { return String(x.id || "").indexOf("kfk-") === 0 && x.dato === idagIso; });
    if (kfkIdag.length) { kfkIdag.forEach(function (x) { x.titel = nyTitel; }); try { renderCalendar(); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await V(60);   /* Chef 31/12: 60 ms — hurtigere kan ingen trykke */
      showTab(3); var hv1 = await forsideFrem(); var tx1 = s3tekst(), ny1 = tx1.filter(function (t) { return t.indexOf("Rettet i kalenderen") === 0; }).length, gl1 = tx1.filter(function (t) { return t.indexOf("Ændret mens Forsiden") === 0; }).length;
      var ukl1 = [].filter.call(document.querySelectorAll("#screen3 " + KALFL_KLIP_SEL.split(",").join(", #screen3 ")), function (e) { return e.getClientRects().length && e.scrollWidth > e.clientWidth + 1; }).length;
      tal.push("ret og gå til Forsiden: " + ny1 + " nye, " + gl1 + " gamle (" + hv1 + ")");
      await V(1200); var tx1b = s3tekst(), forsk1 = tx1.length !== tx1b.length || tx1.some(function (t, i) { return t !== tx1b[i]; });
      T(!forsk1, W + ": ret en titel i kalenderen, og gå til Forsiden efter 60 ms: første billede (" + tx1.length + " titler) er ikke det samme som 1,2 s senere (" + tx1b.length + ") — Forsiden blev tegnet om efter billedet");
      T(ny1 > 0 && gl1 === 0, W + ": ret en titel i kalenderen, og gå straks til Forsiden: første billede med Forsiden fremme viser " + ny1 + " rettede og " + gl1 + " gamle titler — Forsiden står med en gammel tegning");
      T(!ukl1, W + ": ret en titel i kalenderen, og gå straks til Forsiden: " + ukl1 + " titler står uklippede i første billede");
      T(!s3tom(), W + ": ret en titel i kalenderen, og gå straks til Forsiden: Forsiden står tom i første billede");
      showTab(8); await V(600); }
    else T(false, W + ": ingen prøveopslag i dag — »ret og gå til Forsiden« har intet at tjekke");
    /* HUFORAELDET (Chef 31/12): Kalenderen → Forsiden uden ændringer kalder højst hjemUgeHtml så mange gange som med kontakten slukket (som live) */
    var hkN = 0, hkOrg = window.hjemUgeHtml; window.hjemUgeHtml = function () { hkN++; return hkOrg.apply(this, arguments); };
    var hkTael = async function () { showTab(8); await V(1500); hkN = 0; showTab(3); await forsideFrem(); var n = hkN; await V(600); return n; };
    try { var nTil = await hkTael(); try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {} var nFra = await hkTael();
      try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
      tal.push("Kalenderen → Forsiden uden ændringer: " + nTil + " kald med KALFLISER, " + nFra + " uden");
      T(nTil <= nFra, W + ": Kalenderen → Forsiden uden ændringer: " + nTil + " kald af hjemUgeHtml før første billede med KALFLISER mod " + nFra + " uden (som live) — skal være højst lige så mange");
    } finally { window.hjemUgeHtml = hkOrg; }
    showTab(8); await V(800);
    try { for (var u5 = 0; u5 < 5; u5++) huUge(1); } catch (e) {} await V(60);   /* Chef 31/12: 60 ms — hurtigere kan ingen trykke */
    showTab(3); var hv2 = await forsideFrem(); var tx2 = s3tekst(), kfk2 = tx2.filter(function (t) { return t.indexOf("Prøveopslag nummer") === 0 || t.indexOf("Rettet i kalenderen") === 0 || t.indexOf("Ændret mens Forsiden") === 0; }).length;
    await V(1200); var tx2b = s3tekst(), forsk2 = tx2.length !== tx2b.length || tx2.some(function (t, i) { return t !== tx2b[i]; });
    tal.push("fem ugeskift og Forsiden efter 60 ms: " + tx2.length + " titler i første billede, " + tx2b.length + " efter 1,2 s" + (forsk2 ? " — FORSKELLIGE" : " — ens") + " (" + hv2 + ")");
    T(!forsk2, W + ": skift uge fem gange hurtigt, og gå til Forsiden efter 60 ms: første billede viser " + tx2.length + " titler (fx »" + String(tx2[0] || "").slice(0, 40) + "«), 1,2 s senere " + tx2b.length + " (fx »" + String(tx2b[0] || "").slice(0, 40) + "«) — Forsiden stod med den gamle uge");
    T(!s3tom(), W + ": skift uge fem gange hurtigt, og gå straks til Forsiden: Forsiden står tom i første billede");
    showTab(8); await V(300); try { for (var u6 = 0; u6 < 5; u6++) huUge(-1); } catch (e) {} await V(600);
    /* HUVIS (Chef 31/12): huForSynlig (uden stilberegning) giver samme svar som getComputedStyle for #hjemUge og #hjemUgeTlf — ved 360, 390, 768, 1024 og 1200,
       1 px på hver side af brydepunkterne 760/761 og 899/900, efter en ændring af vinduets bredde (rammen gøres smallere og bredere), tom og fyldt, med og uden .dash-mode og .tur-foerst */
    var fe = window.frameElement, hv = 0, hvF = [], hvN = 0;
    if (!T(typeof huForSynlig === "function", W + ": huForSynlig findes ikke (HUVIS)")) throw new Error("HUVIS");
    if (T(!!fe, W + ": prøven kan ikke ændre vinduets bredde (ingen ramme)")) {
      var fw0 = fe.style.width, B = document.body.classList, dm0 = B.contains("dash-mode"), tf0 = B.contains("tur-foerst");
      var pcE = document.getElementById("hjemUge"), tE = document.getElementById("hjemUgeTlf"), pcH = pcE ? pcE.innerHTML : null;
      var bredder = [360, 390, 759, 760, 761, 762, 768, 898, 899, 900, 901, 1024, 1200, W];
      for (var bi = 0; bi < bredder.length; bi++) { fe.style.width = bredder[bi] + "px"; await V(150); var iw = innerWidth;
        T(iw === bredder[bi], W + ": HUVIS · vinduet blev " + iw + " px bredt, ikke " + bredder[bi]);
        pcE = document.getElementById("hjemUge"); tE = document.getElementById("hjemUgeTlf");   /* hentes på ny: en ændret bredde kan tegne Forsiden om, og et løst element har ingen stil */
        T(!!(pcE || tE), W + ": HUVIS · hverken #hjemUge eller #hjemUgeTlf findes ved " + iw + " px"); hvN = (hvN || 0) + (pcE ? 1 : 0) + (tE ? 1 : 0);   /* Forsiden tegner kun den uge, bredden bruger; den anden findes ikke altid */
        [[false, false], [true, false], [false, true]].forEach(function (st) { B.toggle("dash-mode", st[0]); B.toggle("tur-foerst", st[1]);
          [pcE, tE].forEach(function (el) { if (!el || !el.isConnected) return; [true, false].forEach(function (fyldt) { var gem = el.innerHTML; if (el === pcE && !fyldt) el.innerHTML = ""; else if (el === pcE && !gem) el.innerHTML = "<div>x</div>";
            var a = huForSynlig(el), b = getComputedStyle(el).display !== "none"; hv++; if (a !== b) hvF.push("#" + el.id + " ved " + iw + " px" + (st[0] ? " dash-mode" : "") + (st[1] ? " tur-foerst" : "") + (fyldt ? "" : " tom") + ": huForSynlig " + a + ", getComputedStyle " + b);
            el.innerHTML = gem; }); }); }); }
      B.toggle("dash-mode", dm0); B.toggle("tur-foerst", tf0); pcE = document.getElementById("hjemUge"); if (pcE && pcH !== null && !pcE.innerHTML) pcE.innerHTML = pcH; fe.style.width = fw0; await V(300);
      T(innerWidth === W, W + ": HUVIS · vinduet kom ikke tilbage til " + W + " px (" + innerWidth + ")");
      T(!hvF.length, W + ": HUVIS · huForSynlig og getComputedStyle er uenige " + hvF.length + " af " + hv + " gange: " + hvF.slice(0, 4).join(" · "));
      T(hv >= 6 * bredder.length, W + ": HUVIS · kun " + hv + " sammenligninger (for få elementer målt)"); tal.push("HUVIS " + (hv - hvF.length) + "/" + hv + " ens med getComputedStyle (" + bredder.length + " bredder)"); }
  } catch (e) { T(false, W + ": prøven fejlede — " + (e && e.message)); }
  try { for (var k = IDEER.length - 1; k >= 0; k--) if (String(IDEER[k].id || "").indexOf("kfk-") === 0) IDEER.splice(k, 1); } catch (e) {}
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALFLKLIPN FEJL " + W + ": " + f); });
  var slut = fejl.length ? "SELE KALFLKLIPN FEJLET " + fejl.length + " " + W + " (" + tal.join(" · ") + ") | " + fejl.slice(0, 4).join(" | ") : "SELE KALFLKLIPN OK " + W + " (" + tal.join(" · ") + ")";
  console.log("@@" + slut);   /* rigtig tid: realtid.mjs giver kun linjer med @@ videre og slutter på den */
  console.log(fejl.length ? "SELE KALFLKLIPN FEJLET " + fejl.length + " " + W + " (" + tal.join(" · ") + ")" : "SELE KALFLKLIPN OK " + W + ": " + n + " tjek — præcis ét klip pr. ændring, intet i ro, alle titler klippet inden 300 ms (" + tal.join(" · ") + ")");
}, 3000);
