/* REDRUM (UX-tråden 23/12, SLUKKET nyt design; Le Chef med Idas ord: »det er meget mere det her layout jeg vil have når man arbejder med et billede ift tekst osv. ligesom coverbillede, story osv!«).
   A slukket: et værktøj åbner intet rum, storyen er som i dag · B tændt: et tryk på Tekst åbner rummet over hele skærmen (eller ved siden af menuen på computeren), hvid flade, × til venstre og Download (den eneste røde knap) til højre øverst
   · C billedet står over det åbne værktøj, der står over ÉN værktøjslinje nederst, alt inden for skærmen · D billedet er mindst 100 px bredt og højst skærmens bredde · E skrifterne er Edits' (Classic · Modern · Neon · Typewriter · Strong først)
   · F ny tekst er hvid boks · G på computeren ses alle værktøjer i linjen · H × lukker rummet, og storyen står som før. Prøven skriver aldrig til databasen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth, H = innerHeight;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var tx = function (el) { return String((el && (el.innerText || el.textContent)) || "").replace(/\s+/g, " ").trim(); };
  var gem0 = window.saveBrief, bid0, bs0, vaert, R = function (x) { return x.getBoundingClientRect(); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof rumTil !== "function") { console.log("SELE REDRUM FEJL " + W + ": rummet findes ikke i koden"); return; }
    window.saveBrief = function () { return Promise.resolve(true); };
    var ST = "redrum-proeve-story"; IDEER = (IDEER || []).filter(function (x) { return x && x.id !== ST; });
    IDEER.push({ id: ST, titel: "Prøvestory", type: "Story", status: "Planlagt", brief: { format: "Story" } });
    bid0 = BRIEF_ID; bs0 = BRIEF_STATE; BRIEF_ID = ST; STORYFUNK_TAENDT = true;
    vaert = document.createElement("div"); vaert.id = "storySerie"; vaert.style.cssText = "position:relative;padding:16px;background:#FFFFFF";
    var gl = document.getElementById("storySerie"); if (gl) gl.id = "storySerieGl"; document.body.appendChild(vaert);
    var ny = function () { BRIEF_STATE = { format: "Story", storyserie: [{ t: "Tekst", tOn: true, q: "Ved du hvad du skal have på Nytårsaften?", s: ["", ""], m: "" }] }; for (var k in SF_V) delete SF_V[k]; SF_RUM = -1; document.body.classList.remove("sf-rum-paa"); };
    var tegn = async function () { vaert.innerHTML = ssHtml(); await V(600); };
    ssRerend = (function (gl0) { return function () { vaert.innerHTML = ssHtml(); try { ssTegnAlle(); } catch (e) {} }; })(ssRerend);
    var vk = function (id) { return vaert.querySelector('.sf-vaerk .sf-vk[data-vk="' + id + '"]'); };
    /* A */
    REDRUM_TAENDT = false; ny(); await tegn();
    if (!/[?&]redrum=1/.test(location.search)) { vk("tekst").click(); await V(700); t(!vaert.querySelector(".sf-rum") && !document.body.classList.contains("sf-rum-paa"), "A: slukket åbner alligevel rummet"); }
    /* B–G */
    REDRUM_TAENDT = true; ny(); await tegn(); vk("tekst").click(); await V(900);
    var rum = vaert.querySelector(".ss-el.sf-rum"); t(!!rum, "B: Tekst åbnede ikke rummet");
    if (rum) {
      var rr = R(rum), cs = getComputedStyle(rum);
      t(cs.position === "fixed" && rr.top <= 1 && Math.abs(rr.bottom - H) <= 2 && rr.right >= W - 1 && (W < 900 ? rr.left <= 1 : rr.left < W / 3), "B: rummet fylder ikke skærmen (" + [rr.left, rr.top, rr.right, rr.bottom].map(Math.round).join(",") + ")");
      t(cs.backgroundColor === "rgb(255, 255, 255)", "B: rummets flade er ikke hvid (" + cs.backgroundColor + ")");
      var luk = rum.querySelector(".sf-rum-luk"), hent = rum.querySelector(".sf-rum-hent");
      t(!!luk && !!hent && R(luk).left < R(hent).left && tx(hent) === "Download", "B: × til venstre og Download til højre mangler");
      var rode = [].filter.call(rum.querySelectorAll("button"), function (b) { return b.getClientRects().length && getComputedStyle(b).backgroundColor === "rgb(252, 36, 4)" && !b.classList.contains("ss-chip") && !b.closest(".ss-chips, .sf-under"); });
      t(rode.length === 0 && getComputedStyle(hent).backgroundColor !== "rgb(252, 36, 4)", "B: " + rode.length + " røde knapper i rummet (Le Chef 23/12: kun den valgte chip er rød; Download er husets grå)");
      var pv = rum.querySelector(".sf-top .ss-pv"), pn = rum.querySelector(".sf-panel"), ln = rum.querySelector(".sf-vaerk");
      t(!!pv && !!pn && !!ln && R(pv).bottom <= R(pn).top + 1 && R(pn).bottom <= R(ln.querySelector(".sf-vk")).top + 1 && R(ln.querySelector(".sf-vk")).bottom <= H + 1 && R(luk).bottom <= R(pv).top + 1, "C: rækkefølgen er ikke ×/Download · billede · værktøj · linje inden for skærmen");
      t(rum.querySelectorAll(".sf-vaerk").length === 1, "C: der er mere end én værktøjslinje");
      t(pn.scrollHeight <= pn.clientHeight + 1 || getComputedStyle(pn).scrollbarWidth === "none", "C: værktøjsfladen har en rullebjælke");
      t(R(pv).width >= 100 && R(pv).width <= W, "D: billedet er " + Math.round(R(pv).width) + " px bredt");
      /* I · ét niveau ad gangen: tekstfeltet + ÉN linje */
      var linjer = [].filter.call(pn.querySelectorAll(".ss-chips, .sf-under, .ss-farver"), function (x) { return x.getClientRects().length; });
      t(linjer.length === 1 && !!pn.querySelector("textarea"), "I: Tekst viser " + linjer.length + " linjer chips (skal være tekstfeltet + én linje)");
      var pvMed = R(pv).width;
      vk("tekst").click(); await V(800); rum = vaert.querySelector(".ss-el.sf-rum");
      t(!!rum && !rum.querySelector(".sf-panel"), "I: Tekst igen lukkede ikke værktøjet (rummet skal blive)");
      if (rum) { var pvUden = R(rum.querySelector(".sf-top .ss-pv")).width; t(Math.abs(pvUden - pvMed) <= 1, "I: billedet er ikke lige stort med og uden værktøj (" + Math.round(pvMed) + " / " + Math.round(pvUden) + " px)");
        t(Math.abs(R(rum.querySelector(".sf-vaerk")).bottom - R(rum).bottom) <= 24 + 34, "I: linjen står ikke nederst uden værktøj"); }
      vk("tekst").click(); await V(800); rum = vaert.querySelector(".ss-el.sf-rum"); pn = rum.querySelector(".sf-panel");
      var sk = [].filter.call(pn.querySelectorAll("button"), function (b) { return /^Skrift$/.test(tx(b)); })[0]; if (sk) { sk.click(); await V(700); }
      rum = vaert.querySelector(".ss-el.sf-rum");
      var l2 = [].filter.call(rum.querySelectorAll(".sf-panel .ss-chips, .sf-panel .sf-under"), function (x) { return x.getClientRects().length; });
      t(l2.length === 1 && !!rum.querySelector(".sf-panel .sf-rum-tilb") && ![].some.call(rum.querySelectorAll(".sf-panel button"), function (b) { return /^Skrift$/.test(tx(b)); }), "I: Skrift afløser ikke linjen med en tilbage-pil");
      t(Math.abs(R(rum.querySelector(".sf-top .ss-pv")).width - pvMed) <= 1, "I: billedet krymper, når Skrift åbnes");
      var navne = [].map.call(rum.querySelectorAll(".sf-panel .ss-chip"), tx).filter(function (x) { return SF_EDITS.indexOf(x) > -1; });
      t(navne.slice(0, 5).join("|") === "Classic|Modern|Neon|Typewriter|Strong", "E: skrifterne er ikke Edits' (" + navne.slice(0, 6).join(" · ") + ")");
      var l0 = ssTx(BRIEF_STATE.storyserie[0]).lag[0]; t(l0.e === "boks" && l0.f === "#FFFFFF", "F: ny tekst er ikke hvid boks (" + l0.e + " " + l0.f + ")");
      if (W >= 900) { var lnR = R(rum.querySelector(".sf-vaerk")), skaaret = [].filter.call(rum.querySelectorAll(".sf-vaerk .sf-vk"), function (b) { var q = R(b); return q.right > lnR.right + 1 || q.left < lnR.left - 1; }); t(!skaaret.length, "G: " + skaaret.length + " værktøjer er skåret over i linjen"); }
      /* G · værktøjslinjen som CapCut (Ida 23/12: »symbolerne er stadig alt for store«): symbol 20–24 px, ord 11–12 px, ingen fliser om værktøjerne */
      [].forEach.call(rum.querySelectorAll(".sf-vaerk .sf-vk"), function (b, k) { var sv = b.querySelector("svg"), o = b.querySelector(".sf-ord"), c = getComputedStyle(b); if (k > 0) return;
        t(!!sv && R(sv).width >= 20 && R(sv).width <= 24, "G: værktøjets symbol er " + (sv ? Math.round(R(sv).width) : "?") + " px (skal være 20–24)");
        t(!!o && parseFloat(getComputedStyle(o).fontSize) >= (W < 380 ? 10 : 11) && parseFloat(getComputedStyle(o).fontSize) <= 12, "G: værktøjets ord er " + (o ? getComputedStyle(o).fontSize : "?") + " (skal være 11–12 px; 10 px under 380)"); });
      var kasser = [].filter.call(rum.querySelectorAll(".sf-vaerk .sf-vk"), function (b) { var c = getComputedStyle(b); return c.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== "none"; });
      t(!kasser.length, "G: " + kasser.length + " værktøjer står i en flise (CapCut: ingen fliser om værktøjerne)");
      /* O · alle værktøjer står på skærmen uden rul (Le Chef 23/12: »på 390 er Link helt uden for skærmen, og Musik er skåret«) */
      var vkL = rum.querySelector(".sf-vaerk"), ude = [].filter.call(rum.querySelectorAll(".sf-vaerk .sf-vk"), function (b) { var r = R(b), o = b.querySelector(".sf-ord"); return r.left < 0 || r.right > W || (o && o.scrollWidth > o.clientWidth + 1); });
      t(!ude.length && vkL.scrollWidth <= vkL.clientWidth + 1, "O: " + ude.length + " værktøjer står uden for skærmen eller er skåret (linjen " + vkL.scrollWidth + "/" + vkL.clientWidth + ")");
      var vks = rum.querySelectorAll(".sf-vaerk .sf-vk"); if (vks.length > 2) { var ordR = function (b) { var o = b.querySelector(".sf-ord"), rg = document.createRange(); rg.selectNodeContents(o); var a = rg.getBoundingClientRect(), sv = R(b.querySelector("svg")); return { left: Math.min(a.left, sv.left), right: Math.max(a.right, sv.right) }; }, gl = []; for (var q = 1; q < vks.length; q++) gl.push(ordR(vks[q]).left - ordR(vks[q - 1]).right);   /* luften mellem ordene (og symbolerne), ikke mellem trykfladerne */ t(Math.min.apply(null, gl) >= 4, "O: værktøjerne står klemt (" + Math.round(Math.min.apply(null, gl)) + " px imellem)"); }
      /* J · tastaturet: den synlige højde bliver 336 px lavere; feltet og billedet skal stadig ses */
      try { tx(rum.querySelector(".sf-panel .sf-rum-tilb")) ; var tb0 = rum.querySelector(".sf-panel .sf-rum-tilb"); if (tb0) { tb0.click(); await V(600); rum = vaert.querySelector(".ss-el.sf-rum"); }
        var vv0 = Object.getOwnPropertyDescriptor(window, "visualViewport"); Object.defineProperty(window, "visualViewport", { configurable: true, get: function () { return { height: H - 336, offsetTop: 0, width: W, addEventListener: function () {} }; } });
        try { ssTegnAlle(); } catch (e) {} await V(500); rum = vaert.querySelector(".ss-el.sf-rum");
        var fe = rum.querySelector(".sf-panel textarea"), pk = rum.querySelector(".sf-top .ss-pv");
        t(!!fe && R(fe).bottom <= H - 336 + 1 && R(fe).top >= 0, "J: tekstfeltet dækkes af tastaturet (bund " + Math.round(fe && R(fe).bottom) + " af " + (H - 336) + ")");
        t(!!pk && R(pk).top >= 0 && R(pk).height >= 60 && R(pk).bottom <= R(fe).top, "J: billedet ses ikke over tastaturet (" + (pk && [R(pk).top, R(pk).height].map(Math.round).join("/")) + ")");
        if (vv0) Object.defineProperty(window, "visualViewport", vv0); else delete window.visualViewport; try { ssTegnAlle(); } catch (e) {} await V(300); rum = vaert.querySelector(".ss-el.sf-rum");
      } catch (e) { t(false, "J: kunne ikke måle tastaturet (" + e.message + ")"); }
      var uramme = [].filter.call(rum.querySelectorAll(".sf-rum-hent"), function (b) { var c = getComputedStyle(b); return c.borderTopWidth !== "1px" || c.borderTopColor !== "rgb(222, 222, 222)" || c.boxShadow === "none"; });
      t(!uramme.length, "K: Download mangler 1 px grå ramme #DEDEDE og skygge (lås 23/12)");
      /* L · ingen mikrofon i billedredigeringen (Ida 23/12: »fjern microfonen fra alle disse redigeringsværktøjer«) */
      var mik = [].filter.call(rum.querySelectorAll(".ark-mik"), function (x) { return x.getClientRects().length; });
      t(!mik.length, "L: " + mik.length + " mikrofoner i redigeringsrummet");
      /* M · krydset kun, mens teksten trækkes · N · den næste story står synligt ved billedet */
      var kr = [].filter.call(rum.querySelectorAll(".ss-hjv, .ss-hjh"), function (x) { return x.getClientRects().length && getComputedStyle(x).display !== "none"; });
      t(!kr.length, "M: krydset står på billedet, uden at teksten trækkes");
      var nae = rum.querySelector(".sf-rum-naeste"), pvN = rum.querySelector(".sf-top .ss-pv");
      if (t(!!nae && !!pvN, "N: den næste story mangler ved billedet")) { var rn = R(nae), rp = R(pvN); t(rn.left >= rp.right && rn.right <= W && rn.width >= 40 && Math.abs(rn.height - rp.height) <= 2, "N: den næste story står ikke synligt til højre for billedet (" + [rn.left, rn.width, rn.height, rp.height].map(Math.round).join("/") + ")"); }
      var ramt = [].filter.call(rum.querySelectorAll(".sf-panel button"), function (b) { var q = R(b); if (!q.width || q.right < 0 || q.left > W) return false; var sp = b.parentElement; while (sp && sp !== rum && getComputedStyle(sp).overflowX === "visible") sp = sp.parentElement; var sr = sp ? R(sp) : { left: 0, right: W }, l0 = Math.max(q.left, sr.left, 0), r0 = Math.min(q.right, sr.right, W); if (r0 - l0 < 12) return false;   /* en knap, der står i en rulbar række, trykkes på sin synlige del */
        var x = (l0 + r0) / 2, h = document.elementFromPoint(x, q.top + q.height / 2); return !(h && (h === b || b.contains(h))); });
      t(!ramt.length, "K: " + ramt.length + " knapper i værktøjet kan ikke trykkes (dækket af linjen)");
      var over = [].filter.call(rum.querySelectorAll(".sf-rum-top *, .sf-top *, .sf-panel .ss-felt-rk *"), function (x) { var q = R(x); return q.width && (q.right > W + 1 || q.left < -1); }); t(!over.length, "C: " + over.length + " dele står over skærmkanten");
      rum.querySelector(".sf-rum-luk").click(); await V(700);
      t(!vaert.querySelector(".sf-rum") && !document.body.classList.contains("sf-rum-paa"), "H: × lukkede ikke rummet");
      t(!!vaert.querySelector(".ss-el.sf-ny .sf-vaerk"), "H: storyen står ikke som før efter ×");
    }
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  finally { try { REDRUM_TAENDT = false; SF_RUM = -1; document.body.classList.remove("sf-rum-paa"); window.saveBrief = gem0; if (vaert) vaert.remove(); var g2 = document.getElementById("storySerieGl"); if (g2) g2.id = "storySerie"; BRIEF_ID = bid0; BRIEF_STATE = bs0; } catch (e) {} }
  console.log("SELE REDRUM " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
})();
