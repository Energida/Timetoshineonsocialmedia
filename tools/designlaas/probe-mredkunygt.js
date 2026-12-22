/* MREDKUNYGT (REN FEJL, Ida 22/12 ordret: »min kunde Acorns som er I GOT YOU kan se min notesbog og mine redskaber?! Det skal KUN være you got this kunder!!!«).
   »Min notesbog« og »Mine redskaber« står KUN i menuen hos YOU GOT THIS-kunder (ygtHold: kursus med forløbet YOU GOT THIS eller Gratis kursusadgang).
   Kunderne: YOU GOT THIS · Gratis kursusadgang (skal have dem) · ACORNS2026 som i basen (contentplanner, Content Studio) · HINGES2026 (forløb, Succesfuld Detail) · et forløb med lektionsadgang (må ikke have dem).
   1440: sidemenuen · 390: bundmenuen, Mere-menuen og Profil (minProfilAaben). Prøvedata, intet gemmes. Modprøvet: falder på live 3919, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    var GRUND = Object.assign({}, CURRENT_DEF || {});
    var KUNDER = [
      { navn: 'YOU GOT THIS', skal: true, def: { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true } },
      { navn: 'Gratis kursusadgang', skal: true, def: { type: 'kursus', forloeb: 'Gratis kursusadgang', alt_aabent: true } },
      { navn: 'ACORNS2026 (Content Planner)', skal: false, def: { type: 'contentplanner', forloeb: 'Content Studio', funktioner: ['indbakke', 'content', 'strategi', 'resultat'] } },
      { navn: 'HINGES2026 (forløb)', skal: false, def: { type: 'forloeb', forloeb: 'Succesfuld Detail 2026', funktioner: ['indbakke', 'content', 'strategi', 'resultat'] } },
      { navn: 'forløb med lektionsadgang', skal: false, def: { type: 'forloeb', forloeb: 'I GOT YOU', funktioner: ['indbakke', 'content', 'strategi', 'resultat', 'vaerktoej'], lektion_adgang: ['1'] } }
    ];
    var ORD = ['Min notesbog', 'Mine redskaber'];
    /* et menupunkt med netop det ord, der ikke selv er skjult (bundmenu, Mere og Profil tæller, også når Mere er foldet sammen) */
    var punkter = function (rod, ord) { if (!rod) return []; return [].filter.call(rod.querySelectorAll('*'), function (e) { var eget = [].map.call(e.childNodes, function (c) { return c.nodeType === 3 ? c.nodeValue : ''; }).join('').trim(); return eget === ord && getComputedStyle(e).display !== 'none' && !e.closest('[style*="display:none"],[style*="display: none"]'); }); };
    for (var i = 0; i < KUNDER.length; i++) {
      var K = KUNDER[i];
      CURRENT_DEF = Object.assign({}, GRUND, { lektion_adgang: undefined, funktioner: undefined, alt_aabent: undefined }, K.def);
      try { SOM_KUNDE = ''; } catch (e) {}
      try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {} try { showTab(3); } catch (e) {} await V(600);
      if (B <= 900) { try { await minProfilAaben(); } catch (e) {} await V(700); }
      /* sidemenuen (på telefonen er den Mere-skuffen, lukket = bredde 0), bundmenuen, burgermenuen og den åbne side (Profil på telefonen) */
      var steder = [document.getElementById('sideNav'), document.getElementById('bottomNav'), document.getElementById('burgerMenu'), B <= 900 ? document.querySelector('.screen.active') : null];
      var hvor = B > 900 ? '1440' : '390';
      ORD.forEach(function (o) { var p = [].concat.apply([], steder.map(function (r) { return punkter(r, o); })); T(K.skal ? p.length >= 1 : p.length === 0, K.navn + ' (' + hvor + '): »' + o + '« ' + (K.skal ? 'mangler i menuen' : 'står i menuen (' + p.map(function (e) { return (e.closest('[id]') || {}).id; }).join(', ') + ')')); });
      T(K.skal === mredTaendt(CURRENT_DEF), K.navn + ': mredTaendt er ' + mredTaendt(CURRENT_DEF));
    }
    CURRENT_DEF = GRUND;
    console.log(fejl.length ? 'SELE MREDKUNYGT FEJLET ' + fejl.length + ' ' + B : 'SELE MREDKUNYGT OK ' + B + ': ' + n + ' tjek — Min notesbog og Mine redskaber kun hos YOU GOT THIS');
    fejl.slice(0, 12).forEach(function (f) { console.log('SELE MREDKUNYGT FEJL ' + B + ': ' + f); });
  } catch (e) { console.log('SELE MREDKUNYGT FEJL ' + B + ': prøven fejlede: ' + e.message); }
}, 2500);
