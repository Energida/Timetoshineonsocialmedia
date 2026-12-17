/* MODULMENU (Ida 15/12 via Le Chef: »hvornår kommer modulerne så de er foldet ud i menuen også?« · »jeg mente også under forløbet - så modulerne kommer derunder«).
   Som YOU GOT THIS-kunde på 390 og 1440, kontakten FORLOEB_MODULMENU skal stå tændt:
   - 1440: lige under »Forløbet« i sidemenuen står de åbne moduler, kunden har adgang til, i forløbets rækkefølge, med samme navn som modulets flise på Forløbet (»Modul 0 · Introduktion«) — foldet ud, ikke bag et klik.
     Husets underpunkter (12 px, rykket 28 px ind som Værktøjskassens »Mine noter« og »Guides«), alle lige høje (±1 px; et langt navn går på to linjer med samme luft), samme afstand mellem dem (±1 px), ingen tekst skåret over (tekstens kant måles).
     Afstanden fra »Forløbet« til første modul er den samme som mellem modulerne, og fra sidste modul til næste menupunkt den samme som mellem menupunkterne (MENUAFSTAND).
   - 390: i Mere-menuen står de samme moduler lige under »Forløbet« som rykkede underpunkter, lige så høje som menuens andre punkter.
   - KUN TEKST (Ida 15/12: »ikke med cirkler bare tekst« · »det er kun til navigation«): ingen cirkel, intet flueben, intet ikon ved modulerne i menuen. Fluebenet står på Forløbets modulfliser (forloebModulGjort).
   - Klik på et modul åbner modulet: lektionen, kunden er nået til i netop det modul (som et tryk på modulets flise på Forløbet).
   - Et modul, der åbner senere (låst på dato), står ikke i menuen.
   - Slukket: menuen er præcis som i dag (ingen moduler under Forløbet, hverken i sidemenuen eller i Mere-menuen). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var synlig = function (e) { return !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0; };
  var tekst = function (e) { return String((e && e.textContent) || "").replace(/\s+/g, " ").trim(); };
  var gem = { def: Object.assign({}, CURRENT_DEF || {}), aa: window.ygtAltAabent, kl: window.kursusLaasAktiv, til: typeof FORLOEB_MODULMENU !== "undefined" ? FORLOEB_MODULMENU : undefined };
  var tegn = async function () { try { buildSideNav(CURRENT_DEF); } catch (e) { fejl.push("menuen kunne ikke tegnes (" + e.message + ")"); } try { buildBottomNav(CURRENT_DEF); } catch (e) {} await V(300); };
  var forventet = function () { return (kursusModulerAktive() || []).filter(function (m) { var l0 = (m.lektioner || [])[0]; return l0 && modulNrFor(l0.id) && !lekModulLaastFor(l0.id); })
    .map(function (m) { var nr = modulNrFor(m.lektioner[0].id); return { nr: nr, t: String(m.titel || "").trim(), ids: m.lektioner.map(function (x) { return x.id; }) }; }); };
  var burgerAab = async function () { var bm = document.getElementById("burgerMenu"); if (!(bm && bm.classList.contains("open"))) { try { toggleBurger(); } catch (e) {} await V(400); } else { try { burgerSpejl(); } catch (e) {} await V(150); } return document.getElementById("burgerItems"); };   /* altid tegnet fra den menu, der står nu */
  var burgerLuk = async function () { try { if (document.getElementById("burgerMenu").classList.contains("open")) toggleBurger(); } catch (e) {} await V(250); };
  var menuModuler = async function () {   /* modulerne, som kunden ser dem i menuen lige nu */
    if (W >= 900) { var u = document.getElementById("snForloebUnder"); return u ? [].filter.call(u.querySelectorAll(".sn-item"), synlig) : []; }
    var bi = await burgerAab(); return [].filter.call(bi ? bi.querySelectorAll(".burger-item.burger-under") : [], function (e) { return synlig(e) && /^Modul \d+ · /.test(tekst(e)); });
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150); try { SN_FL_LUKKET = false; SN_MR_LUKKET = false; } catch (e) {}   /* MENULUK (Ida 17/12): menuerne lander foldet sammen — den måles af MENULUK; denne prøve måler sit eget fra foldet ud */
    /* FORLØBET I FIRE DELE (17/12): denne prøve måler modul-vejen i menuen, som stadig findes, når FORLOEB_DELE er slukket; den tændte vej (delene) måles af FLDELE */ var __flDele0 = (typeof FORLOEB_DELE !== 'undefined') ? FORLOEB_DELE : undefined; try { FORLOEB_DELE = false; } catch (e) {}
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    T(typeof FORLOEB_MODULMENU !== "undefined", "kontakten FORLOEB_MODULMENU findes ikke");
    T(typeof FORLOEB_MODULMENU !== "undefined" && FORLOEB_MODULMENU === true, "kontakten FORLOEB_MODULMENU er slukket — modulerne står ikke under Forløbet i menuen");
    if (typeof FORLOEB_MODULMENU !== "undefined") FORLOEB_MODULMENU = true;
    CURRENT_DEF = Object.assign({}, gem.def, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false, funktioner: null, lektion_adgang: null });
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    /* testkunden i selen har ingen udgivne lektioner med video: så står forløbets moduler med deres lektioner som kundens (kun datakilden er sat; menuen, låsene og klikket er appens egne) */
    var kma0 = window.kursusModulerAktive, laF0 = window.lekLaastAfForrige, laS0 = window.lekLaastAfSkema;
    if ((kma0() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; };   /* klikket måles uden »én ad gangen«-låsen (den har sine egne prøver) */
    try { lukLektion(); } catch (e) {} try { showTab(12); } catch (e) {}
    await tegn();
    var F = forventet(), navn = ygtMenuNavn(CURRENT_DEF);
    T(F.length >= 2, "testkunden har kun " + F.length + " åbne moduler — prøven måler ikke det, den skal");

    /* 1 · modulerne står under Forløbet, i rækkefølge, med husets underpunkter */
    if (W >= 900) {
      var sn = document.getElementById("sideNav"), f = sn && sn.querySelector(':scope > .sn-item[data-k="d12"]'), u = document.getElementById("snForloebUnder");
      T(synlig(f) && tekst(f) === navn, "»" + navn + "« står ikke i sidemenuen");
      T(!!u && f && f.nextElementSibling === u, "modulerne står ikke lige under »" + navn + "« i sidemenuen");
      T(!!u && synlig(u), "modulerne er ikke foldet ud under »" + navn + "«");
      var it = await menuModuler();
      T(it.map(tekst).join(" | ") === F.map(function (x) { return x.t; }).join(" | "), "modulerne i sidemenuen er »" + it.map(tekst).join(" | ") + "«, forventet »" + F.map(function (x) { return x.t; }).join(" | ") + "«");
      it.forEach(function (e) { var s = e.querySelector(".sn-tekst"), q = getComputedStyle(s || e), qe = getComputedStyle(e);
        T(q.fontSize === "12px", "»" + tekst(e) + "« har skriften " + q.fontSize + ", husets underpunkter 12px");
        T(qe.paddingLeft === "28px", "»" + tekst(e) + "« er rykket " + qe.paddingLeft + " ind, husets underpunkter 28px");
        T(!s || s.scrollWidth <= s.clientWidth + 1, "»" + tekst(e) + "« er skåret over i menuen");
        if (s) { var rg = document.createRange(); rg.selectNodeContents(s); var tr = rg.getBoundingClientRect(), kant = e.getBoundingClientRect().right - (parseFloat(qe.paddingRight) || 0);
          T(tr.right <= kant + 1, "»" + tekst(e) + "« er skåret over i sidemenuen: teksten slutter " + Math.round(tr.right) + " px, punktets kant " + Math.round(kant) + " px"); }
        T(e.getBoundingClientRect().right <= sn.getBoundingClientRect().right + 0.5, "»" + tekst(e) + "« stikker ud over menuens kant"); });
      if (it.length >= 2) {
        var h0 = Math.min.apply(null, it.map(function (e) { return e.getBoundingClientRect().height; })), g0 = it[1].getBoundingClientRect().top - it[0].getBoundingClientRect().bottom;
        var q0 = getComputedStyle(it[0]);
        it.forEach(function (e, i) { var r = e.getBoundingClientRect(), qs = getComputedStyle(e.querySelector(".sn-tekst") || e), lh = parseFloat(qs.lineHeight) || 18, pad = parseFloat(getComputedStyle(e).paddingTop) + parseFloat(getComputedStyle(e).paddingBottom), lin = Math.max(1, Math.round((r.height - h0) / lh) + 1);
          T(getComputedStyle(e).paddingTop === q0.paddingTop && getComputedStyle(e).paddingBottom === q0.paddingBottom, "»" + tekst(e) + "« har anden luft over/under end de andre moduler");
          T(Math.abs(r.height - (h0 + (lin - 1) * lh)) <= 1.5, "»" + tekst(e) + "« er " + Math.round(r.height) + " px høj, forventet " + Math.round(h0 + (lin - 1) * lh) + " (modulerne " + Math.round(h0) + " px, " + lin + " linje(r))");
          if (i) { var g = r.top - it[i - 1].getBoundingClientRect().bottom; T(Math.abs(g - g0) <= 1, "afstanden til »" + tekst(e) + "« er " + Math.round(g) + " px, mellem de andre moduler " + Math.round(g0)); } });
        var gF = it[0].getBoundingClientRect().top - f.getBoundingClientRect().bottom;
        T(Math.abs(gF - g0) <= 1, "afstanden fra »" + navn + "« til første modul er " + Math.round(gF) + " px, mellem modulerne " + Math.round(g0));
        var top = [].filter.call(sn.querySelectorAll(":scope > .sn-item"), function (e) { return synlig(e) && !e.closest(".sn-bar"); }), fi = top.indexOf(f), nx = top[fi + 1];
        var gT = top.length >= 3 ? (top[2].getBoundingClientRect().top - top[1].getBoundingClientRect().bottom) : 0;
        if (fi > 0 && top[fi - 1]) gT = f.getBoundingClientRect().top - top[fi - 1].getBoundingClientRect().bottom;
        if (nx) { var gN = nx.getBoundingClientRect().top - it[it.length - 1].getBoundingClientRect().bottom; T(Math.abs(gN - gT) <= 1, "afstanden fra sidste modul til »" + tekst(nx) + "« er " + Math.round(gN) + " px, mellem menupunkterne " + Math.round(gT)); }
      }
    } else {
      var bi = await burgerAab(), alle = [].filter.call(bi ? bi.querySelectorAll(".burger-item") : [], synlig);
      var fx = alle.findIndex(function (e) { return tekst(e) === navn && !e.classList.contains("burger-under"); });
      T(fx > -1, "»" + navn + "« står ikke i Mere-menuen");
      var efter = alle.slice(fx + 1, fx + 1 + F.length);
      T(efter.map(tekst).join(" | ") === F.map(function (x) { return x.t; }).join(" | "), "under »" + navn + "« i Mere-menuen står »" + efter.map(tekst).join(" | ") + "«, forventet »" + F.map(function (x) { return x.t; }).join(" | ") + "«");
      var hB = fx > -1 ? alle[fx].getBoundingClientRect().height : 0;
      efter.forEach(function (e) { T(e.classList.contains("burger-under"), "»" + tekst(e) + "« er ikke rykket ind som underpunkt i Mere-menuen");
        var q = getComputedStyle(e), lh = parseFloat(q.lineHeight) || 18, hE = e.getBoundingClientRect().height, pad = parseFloat(q.paddingTop) + parseFloat(q.paddingBottom), lin = Math.max(1, Math.round((hE - pad) / lh)), hForv = Math.max(hB, pad + lin * lh);
        T(Math.abs(hE - hForv) <= 1.5 && (lin === 1 ? Math.abs(hE - hB) <= 1 : true), "»" + tekst(e) + "« er " + Math.round(hE) + " px høj i Mere-menuen, forventet " + Math.round(hForv) + " (menuens punkter " + Math.round(hB) + " px, " + lin + " linje(r))");
        T(q.paddingTop === getComputedStyle(alle[fx]).paddingTop && q.paddingBottom === getComputedStyle(alle[fx]).paddingBottom, "»" + tekst(e) + "« har anden luft over/under end menuens andre punkter");
        T(e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= bi.getBoundingClientRect().right + 0.5, "»" + tekst(e) + "« er skåret over eller stikker ud over Mere-menuen"); });
      if (efter.length >= 2) { var gb0 = efter[1].getBoundingClientRect().top - efter[0].getBoundingClientRect().bottom;
        efter.forEach(function (e, i) { if (i) { var g = e.getBoundingClientRect().top - efter[i - 1].getBoundingClientRect().bottom; T(Math.abs(g - gb0) <= 1, "afstanden til »" + tekst(e) + "« i Mere-menuen er " + Math.round(g) + " px, de andre " + Math.round(gb0)); } }); }
      await burgerLuk();
    }

    /* 1b · KUN TEKST I MENUEN (Ida 15/12: »ikke med cirkler bare tekst« · »det er kun til navigation«): ingen cirkel, intet flueben og intet ikon ved modulerne i menuen —
       hverken med eller uden fremdrift. Fluebenet hører til Forløbets modulfliser (forloebModulGjort), som stadig skal vise det, når alle modulets lektioner er gennemført. */
    if (F.length >= 2) {
      var setGem = Object.assign({}, KURSUS_SET), obGem = (typeof OB_SKEMA !== "undefined") ? OB_SKEMA : undefined;
      var fl = document.createElement("div"); fl.style.cssText = "position:absolute;left:-9999px;top:0;width:900px"; document.body.appendChild(fl);
      var fliseGjort = function (t) { var hit = [].find.call(fl.querySelectorAll(".ftl2-n"), function (n) { return tekst(n).indexOf(t) === 0; }); if (!hit) return null; var kort = hit.closest(".ftl2-stor, .ftl2-rk"); return !!(kort && kort.querySelector(".lks-fb")); };
      var cirkler = function (e) { return [].filter.call(e.querySelectorAll("*"), function (k) { var q = getComputedStyle(k), r = k.getBoundingClientRect(); if (q.display === "none" || r.width < 4 || r.height < 4) return false; return k.tagName.toLowerCase() === "svg" || /lks-fb|lks-ck|sn-mod-ck/.test(k.className && k.className.baseVal !== undefined ? k.className.baseVal : k.className) || (q.borderRadius === "50%" || parseFloat(q.borderRadius) >= r.width / 2 - 0.5) && ((parseFloat(q.borderTopWidth) || 0) > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(q.backgroundColor)); }); };
      for (var fase = 0; fase < 2; fase++) {
        try { Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); if (!fase) { F[0].ids.forEach(function (id) { KURSUS_SET[id] = true; }); OB_SKEMA = true; } } catch (e) {}
        await tegn();
        try { fl.innerHTML = forloebTidslinjeHtml(); } catch (e) { fejl.push("Forløbets moduler kunne ikke tegnes (" + e.message + ")"); }
        var mm = await menuModuler();
        F.forEach(function (x, i) {
          var e = mm.find(function (el) { return tekst(el) === x.t; }); if (!e) { fejl.push("»" + x.t + "« står ikke i menuen (" + (fase ? "uden" : "med") + " fremdrift)"); return; }
          var c = cirkler(e);
          T(!c.length, "»" + x.t + "« har " + c.length + " cirkel/ikon i menuen (" + c.map(function (k) { return k.tagName.toLowerCase() + "." + (k.className.baseVal !== undefined ? k.className.baseVal : k.className); }).join(", ") + ") — Ida: »ikke med cirkler bare tekst«");
          var fg = fliseGjort(x.t);
          T(fg !== null, "»" + x.t + "« findes ikke som flise på Forløbet");
          if (!fase && i === 0) T(fg === true, "»" + x.t + "« er gennemført, men Forløbets flise har intet flueben");
          if (fase || i === 1) T(fg !== true, "»" + x.t + "« er ikke gennemført, men Forløbets flise har flueben");
        });
        if (W < 900) await burgerLuk();
      }
      fl.remove();
      try { Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); Object.assign(KURSUS_SET, setGem); if (obGem !== undefined) OB_SKEMA = obGem; } catch (e) {}
      await tegn();
    }

    /* 2 · klik på et modul åbner modulet (lektionen, kunden er nået til i netop det modul) */
    if (F.length >= 2) {
      var mal = F[1], el = (await menuModuler()).find(function (e) { return tekst(e) === mal.t; });
      T(!!el, "»" + mal.t + "« kan ikke trykkes på i menuen");
      if (el) {
        var forvLek = forloebModulLek((kursusModulerAktive().find(function (m) { return modulNrFor(m.lektioner[0].id) === mal.nr; }) || {}).lektioner || []);
        try { window.__MM_FOER = LEK_AABEN; } catch (e) {}
        el.click(); await V(900);
        var aab = ""; try { aab = String(LEK_AABEN || ""); } catch (e) {}
        var vis = document.getElementById("lekVis");
        T(mal.ids.indexOf(aab) > -1, "klik på »" + mal.t + "« åbnede " + (aab || "ingen lektion") + ", ikke en lektion i modulet");
        T(!forvLek || aab === forvLek.id, "klik på »" + mal.t + "« åbnede " + aab + ", modulets flise på Forløbet åbner " + (forvLek && forvLek.id));
        T(synlig(vis), "lektionen står ikke på skærmen efter klik på »" + mal.t + "«");
        try { lukLektion(); } catch (e) {} await V(300);
      }
    }

    /* 3 · et modul, der åbner senere, står ikke i menuen */
    window.ygtAltAabent = function () { return false; };
    await tegn();
    var F2 = forventet(), it2 = await menuModuler();
    T(it2.map(tekst).join(" | ") === F2.map(function (x) { return x.t; }).join(" | "), "med låste moduler står »" + it2.map(tekst).join(" | ") + "« i menuen, forventet de åbne »" + F2.map(function (x) { return x.t; }).join(" | ") + "«");
    if (W < 900) await burgerLuk();

    /* 4 · slukket = menuen som i dag */
    FORLOEB_MODULMENU = false; window.ygtAltAabent = function () { return true; };
    await tegn();
    T(!document.getElementById("snForloebUnder"), "slukket står modulerne stadig under Forløbet i sidemenuen");
    var it3 = await menuModuler(); T(!it3.length, "slukket står " + it3.length + " moduler i Mere-menuen");
    if (W < 900) await burgerLuk();
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  try { if (typeof kma0 === "function") { window.kursusModulerAktive = kma0; window.lekLaastAfForrige = laF0; window.lekLaastAfSkema = laS0; } } catch (e) {}
  try { if (gem.til !== undefined) FORLOEB_MODULMENU = gem.til; window.ygtAltAabent = gem.aa; window.kursusLaasAktiv = gem.kl; CURRENT_DEF = gem.def; buildSideNav(CURRENT_DEF); } catch (e) {}
  try { if (__flDele0 !== undefined) FORLOEB_DELE = __flDele0; } catch (e) {}
  console.log(fejl.length ? "SELE MODULMENU FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE MODULMENU OK " + W + " (" + n + " tjek)");
}, 1500);
