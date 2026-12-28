/* SKEMABLINDGYDE (Chef 28/12, set på live 4035 med en ny kunde dag 0; låst af Idas klik 28/9 »Ja, lås alt til skemaet«: »Arket er det lille ark med een roed knap, der aabner skemaet (ingen blindgyde)«).
   Ny YOU GOT THIS-kunde dag 0 (intet set, skemaet ikke udfyldt): tryk på Modul 1 → arket »Modul 1 åbner, når du har fundet dit udgangspunkt«. Skemaet er selv låst af Modul 0's lektioner,
   så den røde knap må ikke føre til arket »… åbner, når du har gennemført lektionerne i modulet« med kun »OK«: den hedder »Din første lektion« og åbner lektion 0.1.
   Med Modul 0 set (skemaet åbent): knappen hedder »Find dit udgangspunkt« og åbner skemaet, som før.
   Dag 0 måles også: ingen synlig knap på Forsiden, Forløbet eller i menuen fører til skemaet, mens det er låst (det ville give OK-arket).
   Prøvedata kun i hukommelsen (KURSUS_SET, OB_SKEMA, CURRENT_DEF), alt sættes tilbage. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(W + ": " + d); };
  var syn = function (e) { if (!e || !e.getClientRects().length) return false; var cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.05; };
  var arkTekst = function () { var a = [].filter.call(document.querySelectorAll(".ark"), syn)[0]; return a ? (a.textContent || "").replace(/\s+/g, " ").trim() : ""; };
  var venArk = async function () { for (var i = 0; i < 20 && !arkTekst(); i++) await V(150); };
  var arkKnap = function () { return [].filter.call(document.querySelectorAll(".ark .ark-send-pille"), syn)[0] || null; };
  var luk = async function () { try { arkLuk(true); } catch (e) {} try { skemaWizLuk(); } catch (e) {} try { lekSkemaUd(); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(500); };
  var gem = {};
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    gem.def = CURRENT_DEF; gem.set = Object.assign({}, KURSUS_SET || {}); gem.ob = OB_SKEMA; gem.alt = window.ygtAltAabent; gem.laas = window.kursusLaasAktiv; gem.aktive = window.kursusLektionerAktive;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false }); window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; }); if (!kursusLektionerAktive().length) window.kursusLektionerAktive = function () { return (KURSUS_MODULER || []).flatMap(function (m) { return m.lektioner || []; }); };   /* sele: lektionerne har ingen video/publicering */
    var a = kursusLektionerAktive(); T(a.length > 0, "testkunden har ingen aktive lektioner — prøven måler ikke det, den skal");
    var nr0 = a.length ? modulNrFor(a[0].id) : "1", nr1 = String((parseInt(nr0, 10) || 1) + 1);
    var m1 = a.filter(function (l) { return modulNrFor(l.id) === nr1; })[0];
    T(!!m1, "Modul 1 har ingen lektioner i prøven");
    /* DAG 0 */
    Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); OB_SKEMA = false; window.__SKEMA_INTRO_SET = true;
    T(skemaLaastForKunde() === true, "skemaet er ikke låst af Modul 0 på dag 0 — prøven måler ikke det, den skal");
    var forste = kursusNaesteLektion();
    T(forste && lekVisNr(forste.id) === "0.1", "kundens næste lektion på dag 0 er ikke 0.1 (" + (forste ? lekVisNr(forste.id) : "ingen") + ")");
    if (m1 && forste) {
      try { showTab(3); } catch (e) {} await V(500);
      var laastFoer = lekLaastAfSkema(m1.id);
      visLektion(m1.id); await venArk(); await V(300);
      var t1 = arkTekst(), k1 = arkKnap();
      T(/Modul 1 åbner, når du har fundet dit udgangspunkt/.test(t1), "dag 0 · tryk på Modul 1 gav ikke arket »Modul 1 åbner …« (»" + t1.slice(0, 80) + "« · låst af skemaet: " + laastFoer + " · åben lektion: " + (LEK_AABEN || "ingen") + ")");
      T(k1 && /^Din første lektion$/.test(k1.textContent.trim()), "dag 0 · arkets røde knap hedder »" + (k1 ? k1.textContent.trim() : "ingen knap") + "« — skal hedde »Din første lektion«");
      if (k1) { k1.click(); await V(1500); }
      var t2 = arkTekst();
      T(!/åbner, når du har gennemført lektionerne/.test(t2), "dag 0 · knappen førte til blindgyden »" + t2.slice(0, 80) + "«");
      T(String(LEK_AABEN || "") === String(forste.id), "dag 0 · knappen åbnede ikke lektion 0.1 (åben: »" + (LEK_AABEN ? lekVisNr(LEK_AABEN) : "ingen") + "«)");
      await luk();
      /* MIDT I MODUL 0: knappen hedder som Forsidens flise (»Fortsæt hvor du slap«) og åbner kundens næste lektion */
      var m0b = a.filter(function (x) { return modulNrFor(x.id) === "1"; });
      if (m0b.length >= 3) {
        KURSUS_SET[m0b[0].id] = true; KURSUS_SET[m0b[1].id] = true;
        var midt = kursusNaesteLektion();
        T(skemaLaastForKunde() === true && midt, "midt i Modul 0 · prøven måler ikke det, den skal (næste: " + (midt ? lekVisNr(midt.id) : "ingen") + ")");
        try { showTab(3); } catch (e) {} await V(500);
        visLektion(m1.id); await venArk(); await V(300);
        var k2 = arkKnap();
        T(k2 && k2.textContent.trim() === "Fortsæt hvor du slap", "midt i Modul 0 · arkets knap hedder »" + (k2 ? k2.textContent.trim() : "ingen knap") + "« — skal hedde »Fortsæt hvor du slap«");
        if (k2) { k2.click(); await V(1500); }
        T(!/åbner, når du har gennemført lektionerne/.test(arkTekst()), "midt i Modul 0 · knappen førte til blindgyden");
        T(midt && String(LEK_AABEN || "") === String(midt.id), "midt i Modul 0 · knappen åbnede ikke lektion " + (midt ? lekVisNr(midt.id) : "?") + " (åben: »" + (LEK_AABEN ? lekVisNr(LEK_AABEN) : "ingen") + "«)");
        await luk();
        Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; });
      } else T(false, "Modul 0 har under 3 lektioner — midt-tilstanden kan ikke måles");
      /* ALLE VEJE IND PÅ DAG 0: ingen synlig knap til skemaet, mens det er låst */
      var veje = [];
      for (var tab of [0, 3]) { try { showTab(tab); } catch (e) {} await V(900);
        [].forEach.call(document.querySelectorAll('[onclick*="inden_start"]'), function (e) { if (syn(e)) veje.push("fane " + tab + ": »" + (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) + "« (" + (e.id || e.className) + ")"); }); }
      T(veje.length === 0, "dag 0 · " + veje.length + " synlige knapper fører til det låste skema: " + veje.slice(0, 3).join(", "));
      try { var mf = hjemFortsaetMaal(); T(mf && String(mf.l.id) === String(forste.id), "dag 0 · Forsidens flise fører ikke til lektion 0.1"); } catch (e) { T(false, "hjemFortsaetMaal kastede " + e.message); }
      try { var md = hjemMiniData(); T(!md || !/inden_start/.test(String(md.klik || "")), "dag 0 · mini-afspilleren fører til det låste skema"); } catch (e) {}
      /* SKEMAET ÅBENT: Modul 0 set */
      var saetM0 = function () { kursusLektionerAktive().filter(function (x) { return modulNrFor(x.id) === "1"; }).forEach(function (x) { KURSUS_SET[x.id] = true; }); };
      try { showTab(3); } catch (e) {} await V(500);
      saetM0(); OB_SKEMA = false;
      var m0 = kursusLektionerAktive().filter(function (x) { return modulNrFor(x.id) === "1"; });
      T(skemaLaastForKunde() === false, "med Modul 0 set er skemaet stadig låst — prøven måler ikke det, den skal (Modul 0: " + m0.length + " lektioner, " + m0.filter(function (x) { return KURSUS_SET[x.id]; }).length + " set, OB_SKEMA " + OB_SKEMA + ")");
      visLektion(m1.id); await venArk(); await V(300);
      var k3 = arkKnap();
      T(k3 && k3.textContent.trim() === NAVN_SKEMA, "skemaet åbent · arkets knap hedder »" + (k3 ? k3.textContent.trim() : "ingen knap") + "« — skal hedde »" + NAVN_SKEMA + "«");
      if (k3) { k3.click(); await V(1800); }
      var pl = document.getElementById("lekSkemaPlads"), pop = document.getElementById("skemaBack");
      T((pl && syn(pl)) || (pop && syn(pop)), "skemaet åbent · knappen åbnede ikke skemaet");
      T(!/åbner, når du har gennemført lektionerne/.test(arkTekst()), "skemaet åbent · OK-arket kom frem");
      T(!/Modul 1 åbner, når du har fundet dit udgangspunkt/.test(arkTekst()), "skemaet åbent · knappen førte tilbage til arket »Modul 1 åbner …« i stedet for skemaet");
      await luk();
    }
  } catch (e) { fejl.push(W + ": prøven fejlede: " + e.message); }
  finally {
    try { Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); Object.assign(KURSUS_SET, gem.set || {}); } catch (e) {}
    try { OB_SKEMA = gem.ob; CURRENT_DEF = gem.def; } catch (e) {}
    if (gem.alt) window.ygtAltAabent = gem.alt; if (gem.laas) window.kursusLaasAktiv = gem.laas; if (gem.aktive) window.kursusLektionerAktive = gem.aktive;
  }
  console.log("SELE SKEMABLINDGYDE " + (fejl.length ? "FEJL " + W + ": " + fejl.slice(0, 6).join(" ## ") : "OK " + n + " " + W + ": dag 0 fører Modul 1's ark til lektion 0.1 (»Din første lektion«), midt i Modul 0 til næste lektion (»Fortsæt hvor du slap«), og med skemaet åbent åbner knappen skemaet"));
}, 2500);
