/* STORYFUNK (UX-tråden 22/12, Le Chefs ordre efter kundetesten storyserie-kundetest-22-12.md, løsning 3–7). SLUKKET bag STORYFUNK_TAENDT / ?storyfunk=1.
   Spærre: A slukket = storyserien som i dag · B (3) chippen »I Instagram« og »Kopiér målingen« efter Download · C (4) teksten rykker op, målingen kan trækkes og gemmes
   · D (5) chippen Video → Manus med mikrofonen i feltet, gemmes i e.manus, aldrig på storyen; Optag åbner teleprompteren med manus, uden »Optaget« · E (6) Før/Efter opslaget er fjernet (Ida 23/12)
   · F (7) én vej til baggrunden · G intet over skærmkanten · H Idas lås 22/12: billedet øverst, ÉN værktøjslinje lige under, kun det valgte værktøj åbent. Prøven skriver aldrig til databasen: saveBrief er byttet ud mens den kører. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var gem0 = window.saveBrief, gemt = 0;
  var tx = function (el) { return String((el && (el.innerText || el.textContent)) || "").replace(/\s+/g, " ").trim(); };
  var tc = function (el) { return String((el && el.textContent) || "").replace(/\s+/g, " ").trim(); };   /* overskrifterne står med store bogstaver i CSS */
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof STORYFUNK_TAENDT === "undefined" || typeof sfTil !== "function") { console.log("SELE STORYFUNK FEJL " + W + ": storyfunktionerne findes ikke i koden"); return; }
    window.saveBrief = function () { gemt++; return Promise.resolve(true); };
    var OP = "storyfunk-proeve-opslag", ST = "storyfunk-proeve-story";
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Opslag", status: "Planlagt", brief: { tid: "18:00" } });
    IDEER.push({ id: ST, titel: "Prøveopslag", type: "Story", status: "Planlagt", brief: { format: "Story", forOpslag: OP } });
    var bid0 = BRIEF_ID, bs0 = BRIEF_STATE;
    BRIEF_ID = ST;
    var vaert = document.createElement("div"); vaert.id = "sfProeveVaert"; vaert.style.cssText = "position:fixed;inset:0;overflow:auto;background:#F4F7FA;z-index:99990;padding:16px;box-sizing:border-box";
    document.body.appendChild(vaert);
    var tegn = async function () { vaert.innerHTML = ssHtml(); await V(500); };
    var e0 = function () { return BRIEF_STATE.storyserie[0]; };
    var nyStory = function () { BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [{ t: "Tekst", tOn: true, q: "Tre ting, du ikke vidste", s: ["", ""], m: "" }] }; };

    /* A · slukket */
    STORYFUNK_TAENDT = false; nyStory(); await tegn();
    if (!/[?&]storyfunk=1/.test(location.search)) {
      t(!vaert.querySelector(".sf-ig, .sf-naar, .sf-manus, .sf-bg, .sf-pv-chip"), "A: slukket viser alligevel storyfunk-dele");
      var chipsA = [].map.call(vaert.querySelectorAll(".ss-chip"), tx);
      t(chipsA.indexOf("Video") < 0, "A: slukket har chippen Video");
    }

    /* tændt */
    STORYFUNK_TAENDT = true; nyStory(); for (var k0 in SF_V) delete SF_V[k0]; for (var k1 in SF_UND) delete SF_UND[k1]; await tegn();
    var vk = function (id) { return vaert.querySelector('.sf-vaerk .sf-vk[data-vk="' + id + '"]'); };

    /* H · IDAS LÅS 22/12: billedet øverst, ÉN værktøjslinje lige under, kun det valgte værktøj åbent */
    var el0 = vaert.querySelector(".ss-el.sf-ny"), top0 = el0 && el0.querySelector(".sf-top .ss-pv"), linje = el0 && el0.querySelector(".sf-vaerk");
    t(!!el0 && !!top0 && !!linje, "H: storyen har ikke billedet øverst og værktøjslinjen");
    if (top0 && linje) {
      t(top0.getBoundingClientRect().bottom <= linje.getBoundingClientRect().top + 1 && linje.previousElementSibling && linje.previousElementSibling.classList.contains("sf-top"), "H: værktøjslinjen står ikke lige under billedet");
      var navne = [].map.call(linje.querySelectorAll(".sf-vk"), tx);
      t(navne.slice(0, 5).join("|") === "Tekst|Meningsmåling|Video|Baggrund|Skabelon", "H: værktøjerne står ikke som Tekst · Meningsmåling · Video · Baggrund · Skabelon (" + navne.join(" · ") + ")");   /* Før opslaget og Billede er fjernet efter Idas ord 23/12 (STORYRYD) */
      var tops = [].map.call(linje.querySelectorAll(".sf-vk"), function (c) { return Math.round(c.getBoundingClientRect().top); });
      t(tops.every(function (x) { return x === tops[0]; }), "H: værktøjslinjen er ombrudt i flere rækker (" + tops.join(",") + ")");
      var hs = [].map.call(linje.querySelectorAll(".sf-vk"), function (c) { return Math.round(c.getBoundingClientRect().height); });
      t([].every.call(linje.querySelectorAll(".sf-vk"), function (c) { var sy = c.querySelector(".sf-sy svg"), o = c.querySelector(".sf-ord"); return sy && o && sy.getBoundingClientRect().bottom <= o.getBoundingClientRect().top + 1; }), "H: værktøjerne har ikke symbol over ord (Ida 5/12: »Bunden! Hvordan det står med symboler«)");
      var br = [].map.call(linje.querySelectorAll(".sf-vk"), function (c) { return Math.round(c.getBoundingClientRect().width); });
      t(Math.max.apply(null, br) - Math.min.apply(null, br) <= 1, "H: fliserne i linjen er ikke lige brede (" + br.join(",") + ")");
      var klip = [].filter.call(linje.querySelectorAll(".sf-vk"), function (c) { var o = c.querySelector(".sf-ord"), b = c.getBoundingClientRect(), r = o && o.getBoundingClientRect(); return !r || r.left < b.left - 0.5 || r.right > b.right + 0.5; }).map(tx);
      t(!klip.length, "H: ordet står ud over sin flise: " + klip.join(", "));
      var on0 = linje.querySelector(".sf-vk.on"); t(!on0, "H: et værktøj står valgt fra start");
      t(hs.every(function (x) { return x === hs[0]; }), "H: værktøjsknapperne er ikke lige høje (" + hs.join(",") + ")");
      t(!el0.querySelector(".sf-panel"), "H: et værktøj står åbent, før kunden har valgt et");
      var bredde0 = el0.getBoundingClientRect().width, pvX0 = top0.getBoundingClientRect().left, cw0 = document.documentElement.clientWidth, rende = function (e) { var r = 0; for (var x = e.parentElement; x; x = x.parentElement) r += Math.max(0, Math.round(x.getBoundingClientRect().width) - x.clientWidth - (parseFloat(getComputedStyle(x).borderLeftWidth) || 0) - (parseFloat(getComputedStyle(x).borderRightWidth) || 0)); return r; }, rende0 = rende(el0); /* 1:1 22/12: storyen sprang 1069 → 1392 og billedet 161,5 px ved Tekst › Skrift på 1440 */
      t(!vaert.querySelector(".ss-el.sf-ny .stb-skab, .ss-el.sf-ny .ss-farver, .ss-el.sf-ny .ss-svar"), "H: Skrift/Effekt/Farve/Svar står fremme uden valgt værktøj");
      vk("tekst").click(); await V(400);
      t(vaert.querySelectorAll(".sf-panel").length === 1 && vaert.querySelector('.sf-panel[data-vk="tekst"] #bf_ss_0_tx'), "H: Tekst åbner ikke netop sit eget felt");
      var RUMH = document.body.classList.contains("sf-rum-paa"), onT = vaert.querySelector(".sf-vk.on"), csT = onT && getComputedStyle(onT); if (RUMH) { /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12, REDRUM_TAENDT): når rummet er åbent, måles rummets udgave af kravet */ t(!!onT && [].every.call(vaert.querySelectorAll(".sf-vk"), function (c) { var k = getComputedStyle(c); return k.backgroundColor === "rgba(0, 0, 0, 0)" && parseFloat(k.borderTopWidth) === 0; }) && getComputedStyle(onT).color === "rgb(26, 26, 26)", "H: værktøjerne står ikke som CapCut (ingen fliser, det valgte mørkt)"); } else t(!!onT && csT.backgroundColor === "rgb(255, 255, 255)" && csT.borderTopColor === "rgb(222, 222, 222)" && [].every.call(vaert.querySelectorAll(".sf-vk:not(.on)"), function (c) { return getComputedStyle(c).backgroundColor === "rgb(248, 248, 248)"; }), "H: felterne står ikke lysegrå med det valgte hvidt med grå kant (" + (csT && csT.backgroundColor + " / " + csT.borderTopColor) + ")");
      t(!vaert.querySelector(".sf-panel .sf-valg"), "H: Skrift/Effekt/Farve står åbne på én gang i Tekst");
      var und = function (n2) { return [].filter.call(vaert.querySelectorAll(".sf-under .ss-chip, .sf-rum-linje .ss-chip"), function (c) { return tx(c).indexOf(n2) === 0; })[0]; };
      var springTjek = function (hvor) { if (document.body.classList.contains("sf-rum-paa")) return; var e = vaert.querySelector(".ss-el.sf-ny"), p0 = vaert.querySelector(".sf-top .ss-pv"); if (!e || !p0) return; var rb = Math.abs(document.documentElement.clientWidth - cw0) + Math.abs(rende(e) - rende0); /* kun rullebjælker, der kommer eller går i storyens forfædre (fx prøvens værtsflade på 390), trækkes fra — selve storyen må højst flytte 1 px */
        t(Math.abs(e.getBoundingClientRect().width - bredde0) <= 1 + rb && Math.abs(p0.getBoundingClientRect().left - pvX0) <= 1 + rb, "H: storyen springer i bredden ved " + hvor + " (bredde " + Math.round(bredde0) + " → " + Math.round(e.getBoundingClientRect().width) + ", billedet " + Math.round(p0.getBoundingClientRect().left - pvX0) + " px)"); };
      if (!RUMH) springTjek("Tekst");
      if (und("Skrift")) { und("Skrift").click(); await V(300); springTjek("Tekst › Skrift"); } if (und("Effekt")) { und("Effekt").click(); await V(300); springTjek("Tekst › Effekt"); }
      if (document.body.classList.contains("sf-rum-paa")) t(vaert.querySelectorAll(".sf-panel .sf-rum-linje").length === 1 && !!vaert.querySelector(".sf-panel .sf-rum-linje .sf-rum-tilb"), "H: rummet viser ikke netop én linje med tilbage-pil, når Skrift er åben (ét niveau ad gangen)");   /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12) */
      else t(vaert.querySelectorAll(".sf-panel .sf-valg").length === 1, "H: mere end ét af Skrift/Effekt/Farve er åbent (" + vaert.querySelectorAll(".sf-panel .sf-valg").length + ")");
      var pvH = vaert.querySelector(".sf-top .ss-pv").getBoundingClientRect(), lnH = vaert.querySelector(".sf-vaerk").getBoundingClientRect();
      t(pvH.top >= 0 && lnH.bottom <= innerHeight, "H: billedet og værktøjslinjen står ikke på skærmen, mens der redigeres (" + Math.round(pvH.top) + "–" + Math.round(lnH.bottom) + " af " + innerHeight + ")");
      vk("tekst").click(); await V(300); t(!vaert.querySelector(".sf-panel"), "H: Tekst lukker ikke igen ved andet tryk");
    }
    var chip = function (navn) { return [].filter.call(vaert.querySelectorAll(".ss-chip, .sf-vk"), function (c) { return tx(c) === navn || tx(c).indexOf(navn) === 0; })[0]; };

    /* F (7) · baggrunden */
    var fil = vaert.querySelector("#bf_ss_0_fil");
    t(!!fil, "F: filvælgeren til baggrunden mangler");
    if (vaert.querySelector(".ss-el.bred")) {
      t(vk("baggrund") && vk("skabelon") && (vk("baggrund").compareDocumentPosition(vk("skabelon")) & Node.DOCUMENT_POSITION_FOLLOWING), "F: »Baggrund« står ikke før »Skabelon« i værktøjslinjen");
      if (vk("baggrund")) { vk("baggrund").click(); await V(400); }
      fil = vaert.querySelector("#bf_ss_0_fil");
      var bg = vaert.querySelector(".sf-panel .sf-bg");
      t(!!bg && tc(bg.querySelector(".ss-sek")) === "Baggrund", "F: værktøjet Baggrund åbner ikke sin gruppe");
      var klikket = false; if (fil) fil.click = function () { klikket = true; };
      var up = bg && bg.querySelector(".ss-chip"); if (up) up.click(); t(klikket, "F: Upload under Baggrund åbner ikke filvælgeren");
    } else {
      var labs = [].map.call(vaert.querySelectorAll(".ss-up span, .ss-pv label span"), tc).filter(Boolean);
      t(labs.indexOf("Baggrund") > -1 && labs.indexOf("Upload") < 0, "F: storyens tomme felt siger ikke »Baggrund« (" + labs.join(", ") + ")");
    }

    /* C (4) · målingen tændes: teksten rykker op */
    vk("maaling").click(); await V(500);
    t(!!e0().pOn, "C: målingen blev ikke tændt");
    var lag = (e0().tx && e0().tx.lag) || [];
    t(lag.length && lag.every(function (l) { return +l.y <= 40; }), "C: teksten blev ikke flyttet op over målingen (y=" + lag.map(function (l) { return l.y; }).join(",") + ")");
    /* SFMAAL (Ida 22/12 ca. 23.40: »meningsmålingen må ikke komme frem på billedet da det skal tilføjes manuelt efter! direkte på insta for at det virker«): målingskortet, »I Instagram« på kortet og trækket er taget af storyen; spørgsmål og svar står kun som noter under værktøjet */
    t(!vaert.querySelector(".ss-pv .ss-pollv"), "C: målingen står på storybilledet (Ida 22/12: den sættes på i Instagram)");
    var lnC = vaert.querySelector(".sf-vaerk"), onC = lnC && lnC.querySelector(".sf-vk.on");
    if (onC) { var a1 = lnC.getBoundingClientRect(), b1 = onC.getBoundingClientRect(); t(b1.left >= a1.left - 1 && b1.right <= a1.right + 1, "C: det valgte værktøj står gemt i linjen (" + Math.round(b1.left) + "–" + Math.round(b1.right) + " af " + Math.round(a1.left) + "–" + Math.round(a1.right) + ")"); }
    t(!!vaert.querySelector("#bf_ss_0_q"), "C: spørgsmålet til målingen kan ikke skrives under værktøjet");

    /* B (3) · Kopiér målingen efter Download */
    var q = vaert.querySelector("#bf_ss_0_q"); if (q) { q.value = "Hvad vil du helst se?"; q.dispatchEvent(new Event("input", { bubbles: true })); }
    var s0 = vaert.querySelector("#bf_ss_0_s0, [id^='bf_ss_0_s']"); var svarFelter = vaert.querySelectorAll(".ss-svar input, .ss-svar textarea");
    if (svarFelter[0]) svarFelter[0].value = "Bag kulisserne"; if (svarFelter[1]) svarFelter[1].value = "Tips";
    var a0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
    try { await ssDownload(0); } finally { setTimeout(function () { HTMLAnchorElement.prototype.click = a0; }, 1500); }
    var kv = document.getElementById("husKvit"), kb = kv && kv.querySelector(".hus-kvit-fortryd");
    t(!!kb && tx(kb) === "Kopiér målingen", "B: kvitteringen efter Download giver ikke »Kopiér målingen« (" + tx(kv) + ")");
    if (kb) { var kbr = kb.getBoundingClientRect(), kvr = kv.getBoundingClientRect(); t(kbr.left >= 0 && kbr.right <= W && kbr.right <= kvr.right + 1, "B: »Kopiér målingen« står uden for kvitteringen eller skærmen (" + Math.round(kbr.left) + "–" + Math.round(kbr.right) + " af " + W + ")"); }
    window.__SF_KOPI = null; if (kb) kb.click(); await V(400);
    t(window.__SF_KOPI === "Hvad vil du helst se?\nBag kulisserne\nTips", "B: målingen blev ikke kopieret med spørgsmål og svar (" + JSON.stringify(window.__SF_KOPI) + ")");

    /* D (5) · Video og manus */
    var vid = chip("Video"); t(!!vid, "D: chippen Video mangler");
    if (vid) { vid.click(); await V(500); }
    var mf = vaert.querySelector("#bf_ss_0_manus");
    t(!!mf && tc(mf.closest(".sf-manus").querySelector(".ss-sek")) === "Manus", "D: feltet »Manus« kom ikke frem");
    if (mf && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      var mik = mf.parentElement.querySelector(".ark-mik"); t(!!mik, "D: mikrofonen mangler i Manus");
      if (document.body.classList.contains("redrum-til")) t(!mik || !mik.getClientRects().length, "D: mikrofonen står i Manus (lås 23/12: »fjern microfonen fra alle disse redigeringsværktøjer«)");
      else if (mik) { var a = mf.getBoundingClientRect(), b = mik.getBoundingClientRect(); t(b.left >= a.left && b.right <= a.right + 0.5 && b.top >= a.top && b.bottom <= a.bottom + 0.5, "D: mikrofonen står ikke inde i feltet"); }
    }
    if (mf) {
      mf.value = "Hej! I dag viser jeg dig, hvordan jeg planlægger min uge."; mf.dispatchEvent(new Event("input", { bubbles: true })); ssLaes();
      t(e0().manus === mf.value, "D: manus blev ikke gemt i storyen");
      mf.value = Array(4).join("Hej! I dag viser jeg dig, hvordan jeg planlægger min uge. "); mf.dispatchEvent(new Event("input", { bubbles: true }));
      t(mf.scrollHeight <= mf.clientHeight + 4, "D: manusfeltet vokser ikke med teksten (" + mf.clientHeight + " af " + mf.scrollHeight + ")");
      mf.value = "Hej! I dag viser jeg dig, hvordan jeg planlægger min uge."; mf.dispatchEvent(new Event("input", { bubbles: true })); ssLaes();
      t(String(e0().q || "").indexOf("planlægger min uge") < 0 && !(e0().tx.lag || []).some(function (l) { return String(l.t || "").indexOf("planlægger") > -1; }), "D: manus står på storyen");
      var opt = chip("Optag"); t(!!opt, "D: knappen Optag mangler");
      if (opt) { opt.click(); await V(400); var pb = document.getElementById("prompterBack");
        t(pb.classList.contains("on") && pb.classList.contains("sf-story"), "D: Optag åbnede ikke teleprompteren");
        t(tx(document.getElementById("prompterTekst")).indexOf("planlægger min uge") > -1, "D: teleprompteren viser ikke manus");
        var po = document.getElementById("prompterOptaget"); t(!po || getComputedStyle(po).display === "none", "D: »Optaget · Næste lektion« står i storyens teleprompter");
        prompterLuk(); await V(200); t(!pb.classList.contains("on") && !pb.classList.contains("sf-story"), "D: teleprompteren lukkede ikke rent"); }
      await tegn(); t(!!chip("Video") && chip("Video").classList.contains("on") && !!vaert.querySelector("#bf_ss_0_manus"), "D: Video slukkede efter ny tegning, selv om der er manus");
    }

    /* E (6) · FØR/EFTER OPSLAGET ER FJERNET (Ida 23/12: »det her før og efter opslaget skal helt fjernes!!«) — den fulde spærre er STORYRYD */
    t(!vk("naar") && !vaert.querySelector(".sf-naar") && !vaert.querySelector(".ss-pv .sf-pv-chip"), "E: Før/Efter opslaget eller »Opslaget deles i Instagram« står på storyen");

    /* G · intet over skærmkanten */
    await tegn();
    /* storyerne står i en vandret karrusel (#ssRk ruller med vilje); de nye dele skal holde sig inden for deres egen story, og siden må ikke rulle til siden */
    var over = [].filter.call(vaert.querySelectorAll(".sf-naar .ss-chip, .sf-manus *, .sf-bg *, .sf-pv-chip, .sf-ig"), function (el) { var b = el.getBoundingClientRect(), k = el.closest(".ss-el").getBoundingClientRect(); return b.width > 0 && (b.right > k.right + 1 || b.left < k.left - 1); });
    t(document.documentElement.scrollWidth <= W, "G: siden ruller til siden (" + document.documentElement.scrollWidth + ")");
    t(!over.length, "G: " + over.length + " dele står over skærmkanten (fx " + (over[0] && (over[0].className || over[0].tagName)) + ")");
    /* tilføj-rækken: hver chip står helt inde i storyen, og rækken ruller ikke (Le Chef 22/12: »+ Video« skåret af på 1440) */
    /* værktøjslinjen (Idas lås 22/12): på computeren står hver knap helt fremme; på telefonen ruller linjen vandret, men siden ruller aldrig */
    var rk = vaert.querySelector(".ss-el.sf-ny .sf-vaerk"), afsk = [];
    t(!!rk, "G: værktøjslinjen findes ikke");
    if (rk) { var kr = rk.getBoundingClientRect(); var ruller = getComputedStyle(rk).overflowX;
      t(ruller === "auto" || ruller === "scroll" || rk.scrollWidth <= rk.clientWidth + 1, "G: værktøjslinjen kan ikke rulle vandret, og værktøjerne står ikke alle fremme");   /* Le Chef 23/12: alle syv værktøjer på 390 uden rul er lige så godt */
      if (W >= 1200) { [].forEach.call(rk.querySelectorAll(".sf-vk"), function (c) { var b = c.getBoundingClientRect(); if (b.width > 0 && (b.right > kr.right + 1 || b.left < kr.left - 1 || b.right > W)) afsk.push(tx(c) + " " + Math.round(b.left) + "–" + Math.round(b.right) + " af " + Math.round(kr.right)); });
        t(rk.scrollWidth <= rk.clientWidth + 1, "G: værktøjslinjen er skåret af på computeren (" + rk.scrollWidth + " > " + rk.clientWidth + ")");
        t(!afsk.length, "G: værktøjer skåret af: " + afsk.join(" | ")); }
      t(kr.right <= W + 1 && kr.left >= -1, "G: værktøjslinjen står over skærmkanten (" + Math.round(kr.left) + "–" + Math.round(kr.right) + ")"); }

    vaert.remove(); BRIEF_ID = bid0; BRIEF_STATE = bs0; STORYFUNK_TAENDT = false;
    IDEER = IDEER.filter(function (x) { return x.id !== OP && x.id !== ST; });
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  finally { setTimeout(function () { window.saveBrief = gem0; }, 1500); }
  console.log("SELE STORYFUNK " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
