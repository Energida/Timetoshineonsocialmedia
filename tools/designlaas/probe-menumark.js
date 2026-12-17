/* MENUMARK (Hans og Mette på live 3775, 16/12, MELLEM 8 — låst 16/12: »det aktive punkt er altid markeret« og »Det modul, kunden står i, har menuens grå markering … og det er det eneste markerede punkt«).
   Fundet: i en lektion åbnet fra Forsiden var både »Forsiden« og »Modul 0« markeret; efter »Spring over« i rundvisningen var intet markeret; på telefonen stod »Forsiden« som aktiv i bundbjælken på lektionssider.
   Som YOU GOT THIS-kunde på 390 og 1440:
   A · Forsiden: præcis ét markeret punkt, og det er »Forsiden« (sidemenu på 1440, bundbjælke på 390).
   B · en lektion åbnet fra Forsiden: 1440 — præcis ét markeret punkt i sidemenuen, og det er modulet; 390 — bundbjælken står på »Forløbet« (ikke »Forsiden«), og modulet er markeret i Mere-menuen.
   D · lektionen lukket igen: »Forsiden« har sin markering tilbage.
   Faldt på 72ce4fcc (3779): B på begge bredder. »Spring over« (C) kunne ikke genskabes i selen fra noget trin; prøven holder øje med det.
   C · »Spring over« i Forsidens rundvisning: præcis ét markeret punkt, og det er »Forsiden«. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok && fejl.indexOf(d) < 0) fejl.push(d); };
  var synlig = function (e) { return !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  var tekst = function (e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); };
  var slut = function (e) { try { if (e) e.getAnimations().forEach(function (a) { a.finish(); }); } catch (x) {} };
  var paa = function () { var sn = document.getElementById('sideNav'); return [].filter.call(sn ? sn.querySelectorAll('.sn-item.on, .sn-ind.on, .sn-virk-knap.on') : [], synlig).map(tekst); };
  var bn = function () { return [].filter.call(document.querySelectorAll('.bn-item.active'), synlig).map(function (e) { return e.id; }); };
  var gem = { def: Object.assign({}, CURRENT_DEF || {}) };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__FT_SET = true; window.__FT_KLAR = true;
    try { FORLOEB_MODULMENU = true; } catch (e) {}
    /* FORLØBET I FIRE DELE (17/12): denne prøve måler modul-vejen i menuen, som stadig findes, når FORLOEB_DELE er slukket; den tændte vej (delene) måles af FLDELE */ var __flDele0 = (typeof FORLOEB_DELE !== 'undefined') ? FORLOEB_DELE : undefined; try { FORLOEB_DELE = false; } catch (e) {}
    CURRENT_DEF = Object.assign({}, gem.def, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: false, funktioner: null, lektion_adgang: null });
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; }; try { SOM_KUNDE = ''; } catch (e) {}
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; }; window.visModulForside = function () {};
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    var m0 = (kursusModulerAktive() || []).filter(function (m) { return m.lektioner && m.lektioner.length; })[0];
    T(!!m0, 'testkunden har ingen moduler'); if (!m0) throw new Error('ingen moduler');
    var L = m0.lektioner[0].id, mT = String(m0.titel || '').trim();
    /* A · Forsiden */
    try { lukLektion(); } catch (e) {} showTab(3); await V(900);
    if (!tlf) { var a = paa(); T(a.length === 1 && /Forsiden/.test(a[0]), '1440 Forsiden: markeret er »' + a.join(' | ') + '« (skal være præcis »Forsiden«)'); }
    else { var ba = bn(); T(ba.length === 1 && ba[0] === 'bn-d3', '390 Forsiden: aktiv i bundbjælken er »' + ba.join(' | ') + '«'); }
    /* B · lektion fra Forsiden */
    visLektion(L); await V(1500);
    if (!tlf) {
      var b = paa(); [].forEach.call(document.querySelectorAll('#sideNav .sn-item'), slut);
      T(b.length === 1 && b[0] === mT, '1440 i lektionen fra Forsiden: markeret er »' + b.join(' | ') + '« (skal være præcis »' + mT + '«)');
    } else {
      var bb = bn(); console.log('SELE MENUMARK INFO 390 bundbjælken i lektionen: ' + [].map.call(document.querySelectorAll('.bn-item'), function (b) { return (b.classList.contains('active') ? '*' : '') + tekst(b).slice(0, 14); }).join(' | ')); T(bb.indexOf('bn-d3') < 0, '390 i lektionen fra Forsiden: »Forsiden« står aktiv i bundbjælken (' + bb.join(' | ') + ')');
      T(document.getElementById('bn-d12') ? (bb.length === 1 && bb[0] === 'bn-d12') : bb.length <= 1, '390 i lektionen: bundbjælken står ikke på »Forløbet« (' + bb.join(' | ') + ')');
      try { if (!document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); else burgerSpejl(); } catch (e) {} await V(450);
      var bi = document.getElementById('burgerItems'), mk = [].filter.call(bi ? bi.querySelectorAll('.burger-item') : [], function (e) { slut(e); return synlig(e) && getComputedStyle(e).backgroundColor === 'rgb(248, 248, 248)'; }).map(tekst);
      T(mk.length === 1 && mk[0] === mT, '390 i lektionen: markeret i Mere-menuen er »' + mk.join(' | ') + '« (skal være præcis »' + mT + '«)');
      try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {} await V(300);
    }
    try { lukLektion(); } catch (e) {} await V(500);
    /* D · lektionen lukket igen: Forsiden har sin markering tilbage */
    if (!tlf) { var d = paa(); T(d.length === 1 && /Forsiden/.test(d[0]), '1440 efter lektionen er lukket: markeret er »' + d.join(' | ') + '« (skal være præcis »Forsiden«)'); }
    else { var bd = bn(); T(bd.length === 1 && bd[0] === 'bn-d3', '390 efter lektionen er lukket: aktiv i bundbjælken er »' + bd.join(' | ') + '«'); }
    /* C · Spring over i rundvisningen */
    var antal = 0; try { showTab(3); await V(400); window.__TUR_FL_LISTE = null; antal = turFlStopsByg().length; } catch (e) {}
    for (var st = 1; st < Math.max(2, antal); st++) {
      showTab(3); await V(600); window.__TUR_SET = false; TUR_FL_FORCE = true; window.__TUR_FL_LISTE = null; try { renderHome(); } catch (e) {} await V(400); try { turStartKortTegn(); } catch (e) {} await V(300);
      for (var j = 1; j <= st; j++) { try { turFl(j); } catch (e) {} await V(900); }
      try { turFlSpring(); } catch (e) {} await V(1500);
      if (!tlf) { var c = paa(); T(c.length === 1 && /Forsiden/.test(c[0]), '1440 efter »Spring over« på trin ' + (st + 1) + ': markeret er »' + c.join(' | ') + '« (skal være præcis »Forsiden«)'); }
      else { var bc = bn(); T(bc.length === 1 && bc[0] === 'bn-d3', '390 efter »Spring over« på trin ' + (st + 1) + ': aktiv i bundbjælken er »' + bc.join(' | ') + '«'); }
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { lukLektion(); } catch (e) {} try { CURRENT_DEF = gem.def; } catch (e) {}
  try { if (__flDele0 !== undefined) FORLOEB_DELE = __flDele0; } catch (e) {}
  console.log(fejl.length ? 'SELE MENUMARK FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE MENUMARK OK ' + W + ' (' + n + ' tjek)');
}, 2500);
