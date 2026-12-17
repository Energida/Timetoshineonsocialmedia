/* SKEMAENS (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B7): »Find dit udgangspunkt« så helt forskelligt ud åbnet fra Forsidens flise (popup med ×, knapper side om side)
   og fra lektion 0.6 (lektionens egen flise). Som YOU GOT THIS-kunde med skemaet åbent: flisens vej (openSkema('inden_start'), som Forsidens flise kalder) åbner skemaet i lektionen —
   samme flise (#lekSkemaPlads) i samme lektion som 0.6-vejen (lekSkemaVis), ingen popup (#skemaBack) og intet ×. Skemaet efter forløbet (efter_forloebet) er urørt. Er lektionen endnu låst, kommer popuppen som før — aldrig låsearket i stedet for skemaet. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var popup = function () { var b = document.getElementById("skemaBack"); return !!(b && b.getClientRects().length && getComputedStyle(b).display !== "none"); };
  var tilstand = function () { var pl = document.getElementById("lekSkemaPlads"); return { lek: String(LEK_AABEN || ""), flise: !!(pl && pl.getClientRects().length), popup: popup() }; };
  var ud = async function () { try { skemaWizLuk(); } catch (e) {} try { lekSkemaUd(); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} try { showTab(3); } catch (e) {} await V(500); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false }); window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; }); if (!kursusLektionerAktive().length) window.kursusLektionerAktive = function () { return (KURSUS_MODULER || []).flatMap(function (m) { return m.lektioner || []; }); };   /* sele: lektionerne har ingen video/publicering */
    T(kursusLektionerAktive().length > 0, "testkunden har ingen aktive lektioner — prøven måler ikke det, den skal");
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true; window.skemaLaastForKunde = function () { return false; };
    try { var a0 = kursusLektionerAktive(), nr0 = modulNrFor(a0[0].id); a0.filter(function (x) { return modulNrFor(x.id) === nr0; }).forEach(function (x) { KURSUS_SET[x.id] = true; }); } catch (e) {}   /* skemaet åbner først, når Modul 0 er set (kun i hukommelsen) */
    /* 0.6-vejen: lektionens skemapunkt */
    await ud();
    var L0 = (KURSUS_LEKTIONER || []).filter(function (l) { try { return modulNrFor(l.id) === modulNrFor(kursusLektionerAktive()[0].id); } catch (e) { return false; } });
    try { visLektion(L0[L0.length - 1].id); await V(1000); lekSkemaVis(); } catch (e) { fejl.push("0.6-vejen: " + e.message); }
    for (var w = 0; w < 20 && !tilstand().flise; w++) await V(250);
    var a = tilstand(); T(a.flise && !a.popup, "0.6-vejen viser ikke skemaet i lektionens flise (" + JSON.stringify(a) + ")");
    /* flisens vej: Forsiden → openSkema('inden_start') */
    await ud(); for (var u = 0; u < 5 && LEK_AABEN; u++) { try { lukLektion(); } catch (e) {} await V(300); }
    var pl0 = document.getElementById("lekSkemaPlads"); if (pl0) pl0.remove();   /* ingen flise tilbage fra 0.6-vejen */
    T(!LEK_AABEN, "prøven kunne ikke lukke lektionen før flisens vej");
    var bagO = document.getElementById("skemaBack"), popNu = false;
    try { openSkema("inden_start"); popNu = !!(bagO && bagO.classList.contains("on")); } catch (e) { fejl.push("flisens vej: " + e.message); }
    for (var w2 = 0; w2 < 20 && !tilstand().flise && !popup(); w2++) await V(250); await V(600);
    var b = tilstand(); b.popup = b.popup || popNu;
    console.log("SELE SKEMAENS SET " + W + " 0.6=" + JSON.stringify(a) + " flisen=" + JSON.stringify(b));
    T(!b.popup, "flisens vej åbner skemaet som popup (#skemaBack), ikke som i lektion 0.6");
    T(b.flise, "flisens vej viser ikke skemaet i lektionens flise");
    T(b.lek === a.lek, "flisens vej åbner skemaet i lektionen " + b.lek + ", 0.6-vejen i " + a.lek);
    var x = document.querySelector("#skemaBack .sw-luk, #skemaBack [aria-label='Luk']"); T(!(x && x.getClientRects().length), "flisens vej viser popuppens ×");
    /* skemaet efter forløbet er urørt */
    await ud();
    var efter = false; try { if (SKEMAER.efter_forloebet) { openSkema("efter_forloebet"); await V(500); efter = popup(); } else efter = true; } catch (e) { efter = true; }
    T(efter, "skemaet efter forløbet åbner ikke længere som før");
    await ud();
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE SKEMAENS FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SKEMAENS OK " + W + " (" + n + " tjek)");
}, 2500);
