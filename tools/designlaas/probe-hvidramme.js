/* GRÅLÅSEN 23/12 VENDER PRØVEN (låsen 23/12 kl. 13.10 »GRÅ RAMME OM FLISERNE IGEN: 1 PX #DEDEDE OG TYDELIG SKYGGE« vælter rammens farve i låsene 17/12): fliserne skal nu have 1 px #DEDEDE og tydelig skygge; grå flade #F8F8F8 er stadig forbudt. VEJ A 24/12: grå kant kræves kun inde i #screen12, #screen6 og #lekVis; resten af appen som 17/12, til Ida har klikket på vej B.
   HVIDRAMME (Idas ordre 17/12 via Le Chef, PRIORITET 1, ordret: »alle disse grå baggrundsrammer skal laves hvide og det er vigtigt det bliver justeret i designlåsen og at der kommer tydelige skygger«).
   Som YOU GOT THIS-kunde gennemgås kundens sider på 390 og 1440: Forsiden, Forløbet (dele og moduler), en lektion, en opgave, Mine redskaber, Værktøjskassen, Profil og kontoudtoget (2.3 med aktivitetsfliserne).
   På hver side findes hver baggrundsramme — en synlig kasse på mindst 200 × 60 px med egen flade eller kant, der rummer andre kasser (fliser) — og der må ingen være med grå flade #F8F8F8
   eller grå kant #DEDEDE, og hver ramme har en skygge. Knapper, felter, menuen og lag (popups, rundvisning) tælles ikke. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, sider = [], antal = 0, lks = 0, rdk = 0;
  var T = function (ok, d) { n++; if (!ok && fejl.length < 16) fejl.push(d); };
  var rgb = function (c) { return String(c || "").replace(/\s/g, ""); };
  var GRAA = "rgb(248,248,248)", KANT = "rgb(222,222,222)";
  /* GRÅLÅSEN VEJ B (Idas klik 26/12 »Ja, læg det ud« på de syv billeder): Forsidens spil-flise, Shinebarometerets afsnit, bjælker og »retter«-fliser og aktivitetsvalget med dets fliser kræver nu 1 px #DEDEDE som Forløbet, Mine redskaber og opgavesiderne */
  var kraev = function (e) { return !!e.closest("#screen12, #screen6, #lekVis") || e.matches(".yf-spil, .sbm2-afsnit, .sbm2-bjaelke, .sbm2-t.sbm2-retter, .akt-pop, .akt-fl, .akd-fl"); };
  var synlig = function (e) { var r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (var x = e; x && x !== document.body; x = x.parentElement) { var c = getComputedStyle(x); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) === 0) return false; } return true; };
  var navn = function (e) { return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : ""); };
  var maal = function (side) {
    var rod = document.body, fund = [];
    [].forEach.call(rod.querySelectorAll("div, section, article, li, details"), function (e) {
      if (e.closest("#sideNav, #bottomNav, .bottom-nav, #burgerMenu, #turFlOverlay, #ftFlow, #dagensKort, .modal-back, button, label, textarea, input, select")) return;
      if (!synlig(e)) return; var r = e.getBoundingClientRect(); if (r.width < 200 || r.height < 60) return;
      var c = getComputedStyle(e), bg = rgb(c.backgroundColor), kant = parseFloat(c.borderTopWidth) > 0 ? rgb(c.borderTopColor) : "";
      var graa = bg === GRAA || kant === KANT; if (!graa) return;   /* GRÅLÅSEN 23/12: grå kant er nu husets ramme — kun grå flade og en grå ramme uden skygge er fund */
      /* en ramme rummer andre kasser (fliser) — et enkelt felt eller en knap er ikke en ramme */
      var boern = [].filter.call(e.children, function (k) { if (!synlig(k)) return false; var q = getComputedStyle(k); var kr = k.getBoundingClientRect(); return kr.height >= 40 && (rgb(q.backgroundColor) !== "rgba(0,0,0,0)" || parseFloat(q.borderTopWidth) > 0 || q.boxShadow !== "none"); });
      if (!boern.length) return;
      if (kraev(e) && bg !== GRAA && c.boxShadow !== "none" && parseFloat(c.borderTopWidth) === 1) return;   /* 1 px #DEDEDE med skygge = låsen 23/12, VEJ A 24/12: kun på Forløbet, Mine redskaber og opgavesiderne */
      fund.push(navn(e) + " (" + (bg === GRAA ? "grå flade" : "") + (kant === KANT && parseFloat(c.borderTopWidth) !== 1 ? " grå kant på " + c.borderTopWidth : "") + (c.boxShadow === "none" ? ", ingen skygge" : "") + ")");
    });
    /* hver af husets rammer på siden har en skygge (Idas »tydelige skygger«) */
    [].forEach.call(document.querySelectorAll(".ftl2-delflise, #lekVis .lk-flise.lk-skema-intro, .kok-flise:not(.kok-flise-eks), .mred .vkd-flise.mred-rk, #aktPop .akt-pop"), function (e) { if (!synlig(e)) return; T(getComputedStyle(e).boxShadow !== "none", side + ": " + navn(e) + " har ingen skygge"); });
    /* TILLÆG (Ida 17/12: »jeg har STADIG ingen ramme om disse lektionsfliser i venstre side??«): fremdriftsflisen og lektionsfliserne i venstre spalte og i Forløbet er hvide uden grå kant og har en tydelig skygge (mindst 20 px sløring) */
    var lf = [].filter.call(document.querySelectorAll(".lks-fl.lks-top, .lks-fl.lks-modul, .lks-fl.lks-samlet, .lks-fl.lks-lek"), function (e) { return synlig(e) && (e.classList.contains("lks-samlet") || !e.closest(".lks-samlet")) && !e.closest("#forloebTidslinje .ftl2"); });   /* favoritfliserne i Forløbet følger modulfliserne (Ida 11/12, FAVFLISER) */
    /* TILLÆG 2: redskabernes fliser (Shinebarometeret, Energibanken, Kontoudtoget …) */
    [].filter.call(document.querySelectorAll(".sbm2-afsnit, .sbm2-bjaelke, .sbm2-t:not(.sbm2-laast), .rd-kort, .rd-bj, .mred .hf-blok.mred-ktfl"), synlig).forEach(function (e) { var c = getComputedStyle(e), sl = (c.boxShadow.match(/\d+px \d+px (\d+)px/g) || []).map(function (x) { return +x.split(" ")[2].replace("px", ""); }), maks = Math.max.apply(null, [0].concat(sl));
      rdk++; T(rgb(c.backgroundColor) === "rgb(255,255,255)", side + ": " + navn(e) + " er ikke hvid (" + c.backgroundColor + ")"); if (kraev(e)) T(parseFloat(c.borderTopWidth) === 1 && rgb(c.borderTopColor) === KANT, side + ": " + navn(e) + " har ikke 1 px grå ramme #DEDEDE (" + c.borderTopWidth + " " + c.borderTopColor + ")"); else T(!(parseFloat(c.borderTopWidth) > 0 && /rgb\((222,222,222|226,226,226)\)/.test(rgb(c.borderTopColor))), side + ": " + navn(e) + " har grå kant (" + c.borderTopColor + ")"); T(maks >= 20, side + ": " + navn(e) + " har ingen tydelig skygge (" + c.boxShadow.slice(0, 60) + ")"); });
    lf.forEach(function (e) { var c = getComputedStyle(e), sl = (c.boxShadow.match(/\d+px \d+px (\d+)px/g) || []).map(function (x) { return +x.split(" ")[2].replace("px", ""); }), maks = Math.max.apply(null, [0].concat(sl));
      lks++; var her = e.classList.contains("lek-her") || e.classList.contains("opg-nu");
      if (!her) { T(rgb(c.backgroundColor) === "rgb(255,255,255)", side + ": " + navn(e) + " er ikke hvid (" + c.backgroundColor + ")"); if (!e.closest("#screen12, #screen6, #lekVis")) T(!(parseFloat(c.borderTopWidth) > 0 && rgb(c.borderTopColor) === KANT), side + ": " + navn(e) + " har grå kant"); else T(parseFloat(c.borderTopWidth) === 1 && rgb(c.borderTopColor) === KANT, side + ": " + navn(e) + " har ikke 1 px grå ramme #DEDEDE (" + c.borderTopWidth + " " + c.borderTopColor + ")"); }
      if (!her) T(maks >= 20, side + ": " + navn(e) + " har ingen tydelig skygge (" + c.boxShadow.slice(0, 60) + ")"); });   /* den aktive flise med rød ramme har ingen skygge (Ida 9/12, LEKRAMME) */
    antal++; sider.push(side + ":" + fund.length);
    T(!fund.length, side + ": " + fund.length + " grå baggrundsrammer — " + fund.slice(0, 4).join(" · "));
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true; window.__TUR_FL_NU = -1;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true });
    try { SOM_KUNDE = ""; } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; });
    /* Forløbet i fire dele, som probe-fldele.js sætter det op (testkunden har ikke delene i sele) */
    try { KURSUS_FRA_BASEN = true; } catch (e) {} try { FORLOEB_DELE = true; } catch (e) {} try { FORLOEB_MODULMENU = true; } catch (e) {}   /* sele henter ikke fra basen: kodens egne lektioner står i stedet for »kunne ikke hentes« */
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; };
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; };
    var fase = ["", "energi", "energi", "strategi", "strategi"], mi = 0;
    (kursusModulerAktive() || []).forEach(function (m) { var l0 = (m.lektioner || [])[0]; if (!l0 || !modulNrFor(l0.id)) return; var nr = String(modulNrFor(l0.id)); if (MODUL_INFO[nr] && MODUL_INFO[nr].__hr) return; MODUL_INFO[nr] = Object.assign({}, MODUL_INFO[nr] || {}, { nr: nr, fase: mi < fase.length ? fase[mi] : "resultat", __hr: true }); mi++; });
    try { buildSideNav(CURRENT_DEF); } catch (e) {}
    var luk = async function () { try { if (LEK_AABEN) lukLektion(); } catch (e) {} try { aktLuk(); } catch (e) {} await V(300); };
    try { showTab(3); } catch (e) {} await V(1200); maal("Forsiden");
    try { showTab(12); var tl0 = document.getElementById("forloebTidslinje"); if (tl0) tl0.innerHTML = forloebTidslinjeHtml(); } catch (e) {} await V(1200); T(document.querySelectorAll("#forloebTidslinje .ftl2-delflise").length >= 2, "Forløbet viser ingen dele — prøven måler ikke baggrundsrammerne"); maal("Forløbet");
    var L = KURSUS_LEKTIONER || [], l1 = L[0];
    try { var tl1 = document.getElementById("forloebTidslinje"), hh = tl1 && tl1.querySelector(".ftl2-stor .ftl2-hoved"); if (hh && !tl1.querySelector(".ftl2-stor .lks-lek")) { hh.click(); await V(900); maal("Forløbet med modulet åbent"); } } catch (e) {}
    try { visLektion(l1.id); } catch (e) {} await V(1200); maal("lektionen");
    /* TILLÆG: venstre spalte i hvert modul (Ida så Modul 1) */
    var mods = {}; L.forEach(function (x) { var nr = String(modulNrFor(x.id) || ""); if (nr && !mods[nr]) mods[nr] = x; });
    for (var mk in mods) { try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(200); try { visLektion(mods[mk].id); } catch (e) {} await V(900); maal("Modul " + mk + " · lektionen"); } await luk();
    var lo = L.find(function (x) { return x.id === "2-4"; }) || L[5];
    try { visLektion(lo.id); await V(800); LEK_OEV = { id: lo.id, trin: "spm", startet: true }; startOvelse(lo.id); try { renderLektionVis(); } catch (e) {} await V(800); try { lekOevForbi(); } catch (e) {} await V(900); } catch (e) {} maal("opgaven"); await luk();
    /* kontoudtoget (2.3) med én dag og en åben time: dagfanen og aktivitetsfliserne — som probe-kttast.js åbner det */
    try {
      window.kursusGem = async function () { return true; };
      try { var em = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split("-")[0] === EB_MODUL; }); }); (em ? em.lektioner : []).forEach(function (x) { x.video = x.video || "x"; KURSUS_SET[x.id] = true; }); oevelserFlet(); } catch (e) {}
      var kl = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === "synlig"; }); });
      if (kl) { var ix = kl.ovelse.findIndex(function (x) { return x && x.type === "synlig"; }), d1 = rdPlus(rdIdag(), -1);
        KURSUS_SVAR[kl.id] = KURSUS_SVAR[kl.id] || {}; KURSUS_SVAR[kl.id][ovNoegle(kl, ix)] = JSON.stringify({ dage: [d1], p: [{ id: "k1", d: d1, t: "Morgenmad og aflevering", fra: 360, til: 420, tid: "06.00–07.00" }] });
        lekOevFortsaet(kl.id); await V(1000); try { if (LEK_OEV && LEK_OEV.forbi === undefined) lekOevForbi(); } catch (e) {} await V(600);
        ktTil(String(kl.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(900); maal("kontoudtogets dagfane");
        var dag = document.querySelector("#lekOevPlads .kok-dag");
        if (dag) { var r = dag.getBoundingClientRect(); ktKlikDag({ target: dag, clientY: r.top + ktH() * 9 + 5, stopPropagation: function () {} }, dag); await V(700); maal("aktivitetsvalget"); try { aktLuk(); } catch (e) {} }
        delete KURSUS_SVAR[kl.id][ovNoegle(kl, ix)]; }
    } catch (e) { fejl.push("kontoudtoget kunne ikke åbnes: " + e.message); } await luk();
    /* sele-forløbet har ikke kontoudtogets øvelse: dagfanens flise, kalenderens aktivitetsfliser og aktivitetsvalget måles på husets egne klasser (de rigtige sider er målt med live-forløbet, LIVE=1) */
    if (!sider.some(function (x) { return /kontoudtog/.test(x); })) {
      var hv = document.getElementById("lekVis") || document.body, b1 = document.createElement("div"), b2 = document.createElement("div");
      b1.innerHTML = '<div class="kok-kal"><div class="kok-flise" style="width:300px;height:120px"><div class="kok-fl" style="position:relative;width:200px;height:40px"></div></div></div>';
      b2.id = "aktPop"; b2.innerHTML = '<div class="akt-pop" style="width:300px"><button type="button" class="akt-fl">Morgenmad</button><button type="button" class="akd-fl">Arbejde</button></div>';
      hv.appendChild(b1); document.body.appendChild(b2); await V(100);
      [[b1.querySelector(".kok-flise"), "kontoudtogets flise"], [b1.querySelector(".kok-fl"), "aktivitetsflisen i kalenderen"], [b2.querySelector(".akt-pop"), "aktivitetsvalget"], [b2.querySelector(".akt-fl"), "aktivitetsflisen i aktivitetsvalget"], [b2.querySelector(".akd-fl"), "aktivitetsflisen i listen (forslag C)"]].forEach(function (x) {
        var c = getComputedStyle(x[0]); if (kraev(x[0])) T(parseFloat(c.borderTopWidth) === 1 && rgb(c.borderTopColor) === KANT && rgb(c.backgroundColor) !== GRAA, x[1] + ": ikke 1 px grå ramme #DEDEDE på hvid (" + c.borderTopWidth + " " + c.borderTopColor + " / " + c.backgroundColor + ")"); else T(!(parseFloat(c.borderTopWidth) > 0 && rgb(c.borderTopColor) === KANT) && rgb(c.backgroundColor) !== GRAA, x[1] + ": grå ramme (" + c.borderTopColor + " / " + c.backgroundColor + ")"); T(c.boxShadow !== "none", x[1] + ": ingen skygge"); });
      b1.remove(); b2.remove(); antal += 2;
    }
    try { if (typeof mredAabn === "function") { mredAabn(); await V(1200); maal("Mine redskaber"); } } catch (e) {}
    /* TILLÆG 2: hvert redskab i Mine redskaber */
    var rdV = [["Shinebarometeret", "sbmAabn"], ["Kontoudtoget", "mredKtAabn"], ["Energibanken", "ebAabn"], ["Mine redskaber · det fjerde redskab", "mredBdAabn"]];
    for (var ri = 0; ri < rdV.length; ri++) { try { if (typeof window[rdV[ri][1]] === "function") { try { mredAabn(); } catch (e) {} await V(500); window[rdV[ri][1]](); await V(1300); maal(rdV[ri][0]); } } catch (e) {} }
    try { showTab(6); await V(1000); maal("Værktøjskassen"); } catch (e) {}
    try { if (typeof minProfilAaben === "function") { minProfilAaben(); await V(1000); maal("Profil"); } } catch (e) {}
    try { showTab(3); } catch (e) {}
    T(antal >= 8, "prøven nåede kun " + antal + " sider — den måler ikke det, den skal");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  T(rdk >= 4, "prøven målte kun " + rdk + " redskabsfliser — den måler ikke det, den skal");
  T(lks >= 12, "prøven målte kun " + lks + " lektionsfliser i venstre spalte og Forløbet — den måler ikke det, den skal");
  console.log("SELE HVIDRAMME SET " + W + ": " + sider.join(" · ") + " · lektionsfliser " + lks + " · redskabsfliser " + rdk);
  console.log(fejl.length ? "SELE HVIDRAMME FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE HVIDRAMME OK " + W + " (" + n + " tjek)");
}, 2500);
