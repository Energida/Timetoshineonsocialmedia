/* MENUAFSTAND (FEJL 15/12, Ida på live 3709, 1440, kunden »Ida Studio«: »jeg vil ikke se forskellige afstande her i højden i menuen« — der var tydeligt længere fra Forløbet til Værktøjskassen end fra Forsiden til Forløbet).
   Årsagen: pilen ved Værktøjskassen (.sn-vk-pil, 32 px trykfelt) gjorde punktet 54 px højt mod 42 px for de andre.
   Prøven tegner kundens sidemenu for hver kundetype og måler alle synlige naboer i menuen: samme højde (±1 px) og samme afstand (±1 px).
   Kundetyperne: kursus midt i forløbet (modul 2 · Forsiden, Forløbet, Værktøjskassen), kursus med lektionsadgang (modul 7), kursus med alt åbent, Content Planner / SoMe med forløb (rejsen låst: Content Studio og Performance dæmpet), og kunden som den er (alt åbent).
   På 390 måles Mere-menuen (burgeren) for de samme typer. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], N = 0, B = innerWidth, typer = 0;
  function tjek(b, t) { N++; if (!b) fejl.push(t); }
  var R0 = function (e) { return e.getBoundingClientRect().height; };
  var d0 = Object.assign({}, CURRENT_DEF || {});
  var aegte = { kl: window.kursusLaasAktiv, sk: window.erSelvkoeb, sa: window.selvkoebAabnet, ob: window.onboardingTrin };
  function saet(f) { try { kursusLaasAktiv = f.kl; erSelvkoeb = f.sk; selvkoebAabnet = f.sa; onboardingTrin = f.ob; } catch (e) {} }
  var TYPER = [
    { navn: "kunden som den er (alt åbent)", def: {}, f: aegte },
    { navn: "kursus i modul 2 (Forsiden · Forløbet · Værktøjskassen)", def: { type: "kursus", forloeb: "YOU GOT THIS", funktioner: null, lektion_adgang: null }, f: Object.assign({}, aegte, { kl: function () { return true; } }) },
    { navn: "kursus i modul 7 (med lektionsadgang)", def: { type: "kursus", forloeb: "YOU GOT THIS", funktioner: null, lektion_adgang: ["1.1", "2.1", "7.1"] }, f: Object.assign({}, aegte, { kl: function () { return true; } }) },
    { navn: "kursus med alt åbent", def: { type: "kursus", forloeb: "YOU GOT THIS", funktioner: null, lektion_adgang: null }, f: Object.assign({}, aegte, { kl: function () { return false; } }) },
    { navn: "Content Planner / SoMe med forløb på rejsen (låst)", def: { type: "forloeb", forloeb: "Content Planner", selvkoeb: true, funktioner: null }, f: Object.assign({}, aegte, { kl: function () { return false; }, sk: function () { return true; }, sa: function () { return false; } }) },
    { navn: "SoMe med forløb, åbent", def: { type: "forloeb", forloeb: "SoMe-forløb", funktioner: null }, f: Object.assign({}, aegte, { kl: function () { return false; } }) }
  ];
  function maal(liste, navn) {
    var uh = liste.filter(function (e) { return e.closest(".sn-modul-under") && e.getClientRects().length; }).map(function (e) { return Math.round(e.getBoundingClientRect().height); }); if (uh.length > 1 && Math.max.apply(null, uh) - Math.min.apply(null, uh) > 1 && uh.filter(function (x) { return x !== uh[0]; }).some(function (x) { return x < 50; })) fejl.push(navn + ": underpunkterne har ikke samme højde (" + uh.join(", ") + ")");   /* et modulnavn på to linjer (>50) er tilladt (15/12) */
    var it = liste.filter(function (e) { return e.getClientRects().length && e.getBoundingClientRect().height > 0; });
    if (it.length < 3) { fejl.push(navn + ": kun " + it.length + " punkter i menuen — prøven måler ikke det, den skal"); return; }
    typer++;
    var h0 = it[0].getBoundingClientRect().height, g0 = it[1].getBoundingClientRect().top - it[0].getBoundingClientRect().bottom;
    it.forEach(function (e, i) { var r = e.getBoundingClientRect(), t = e.textContent.trim().slice(0, 20);
      tjek(!!e.closest(".sn-modul-under") || Math.abs(r.height - h0) <= 1, navn + ": »" + t + "« er " + Math.round(r.height) + " px høj, de andre " + Math.round(h0));
      if (i) { var g = r.top - it[i - 1].getBoundingClientRect().bottom; tjek(Math.abs(g - g0) <= 1, navn + ": afstanden fra »" + it[i - 1].textContent.trim().slice(0, 20) + "« til »" + t + "« er " + Math.round(g) + " px, de andre " + Math.round(g0)); }
    });
  }
  try {
    for (var i = 0; i < TYPER.length; i++) {
      var ty = TYPER[i]; saet(ty.f); CURRENT_DEF = Object.assign({}, d0, ty.def);
      try { buildSideNav(CURRENT_DEF); } catch (e) { fejl.push(ty.navn + ": menuen kunne ikke tegnes (" + e.message + ")"); continue; }
      await V(300);
      if (B >= 900) {
        var sn = document.getElementById("sideNav");
        maal([].filter.call(sn.querySelectorAll(":scope > .sn-item, :scope > .sn-modul-under > .sn-item"), function (e) { return !e.closest(".sn-bar"); }), ty.navn + " (sidemenuen)");   /* underpunkterne (Forløbets moduler, Mine redskabers afsnit) måles med, når de står foldet ud (MREDMENU 17/12) */
      } else {
        var bi = document.getElementById("burgerItems"); var aaben = document.body.classList.contains("burger-open") || (bi && bi.getClientRects().length);
        if (!aaben) { try { toggleBurger(); } catch (e) {} await V(400); }
        /* Mere-menuen har afsnit med streg og overskrift (»Den røde tråd«): naboerne måles inden for hvert afsnit; et afsnit med færre end tre punkter måles kun for højden */
        var grp = [[]]; [].forEach.call(bi ? bi.children : [], function (e) { if (!e.getClientRects().length || R0(e) === 0) return; if (e.classList.contains("burger-item")) grp[grp.length - 1].push(e); else if (grp[grp.length - 1].length) grp.push([]); });
        var hoej0 = grp[0][0] ? grp[0][0].getBoundingClientRect().height : 0;
        grp.forEach(function (g, gi) { if (g.length >= 3) maal(g, ty.navn + " (Mere-menuen, afsnit " + (gi + 1) + ")"); g.forEach(function (e) { tjek(Math.abs(e.getBoundingClientRect().height - hoej0) <= 1, ty.navn + " (Mere-menuen): »" + e.textContent.trim().slice(0, 20) + "« er " + Math.round(e.getBoundingClientRect().height) + " px høj, de andre " + Math.round(hoej0)); }); });
        try { if (document.getElementById("burgerItems").getClientRects().length) toggleBurger(); } catch (e) {} await V(200);
      }
    }
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  saet(aegte); CURRENT_DEF = d0; try { buildSideNav(CURRENT_DEF); } catch (e) {}
  tjek(typer >= 5, "kun " + typer + " kundetyper målt");
  console.log(fejl.length ? "SELE MENUAFSTAND FEJL " + B + ": " + fejl.join(" ¦ ") : "SELE MENUAFSTAND OK " + B + " (" + typer + " kundetyper, " + N + " tjek)");
}, 3000);
