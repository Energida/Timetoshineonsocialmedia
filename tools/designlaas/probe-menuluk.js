/* MENULUK (Ida 17/12 via Le Chef, ordret: »hver gang en kunde lander i sit studio - så skal alle menuer være lukket og ikke foldet ud«). Låsen 16/12 gælder: et modul, en del eller en afdeling folder netop den menu ud, og punktet er markeret.
   Som YOU GOT THIS-kunde på 390 og 1440:
   A · landing (appen åbnet): Forløbet og Mine redskaber står foldet sammen i sidemenuen (1440) og i Mere (390), bjælkerne siger aria-expanded=false.
   B · går kunden ind i en lektion i et modul, folder Forløbet sig ud; går hun ind i en afdeling i Mine redskaber, folder Mine redskaber sig ud, og afdelingen er markeret.
   C · login igen (loginTaeppe): alle menuer er foldet sammen igen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var tx = function (e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); };
  var sn = function () { return document.getElementById('sideNav'); };
  var bar = function (k) { return sn() && sn().querySelector(':scope > .sn-item[data-k="' + k + '"]'); };
  var aab = async function () { var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { toggleBurger(); await V(700); } else { try { burgerSpejl(); } catch (e) {} await V(200); } };
  var luk = async function () { var bm = document.getElementById('burgerMenu'); if (bm && bm.classList.contains('open')) { toggleBurger(); await V(400); } };
  var mereBar = function (navn) { return [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (e) { return syn(e) && !e.classList.contains('burger-under') && tx(e) === navn; }); };
  var mereUnder = function (navn) { var bk = [].filter.call(document.querySelectorAll('#burgerItems .burger-item'), syn), ix = bk.indexOf(mereBar(navn)), c = 0; for (var j = ix + 1; ix >= 0 && j < bk.length && bk[j].classList.contains('burger-under'); j++) c++; return c; };
  var lukket = async function (navn) {
    if (B >= 900) {
      [['d12', 'snForloebUnder', 'Forløbet'], ['dmr', 'snMredUnder', 'Mine redskaber']].forEach(function (x) { var b = bar(x[0]), u = document.getElementById(x[1]);
        T(!!b, navn + ': sidemenuen har ikke ' + x[2]); if (!b) return;
        T(!syn(u), navn + ': ' + x[2] + ' står foldet ud i sidemenuen'); T(b.getAttribute('aria-expanded') === 'false', navn + ': ' + x[2] + ' siger ikke aria-expanded=false'); });
      T(![].some.call(sn().querySelectorAll('[id$="Under"]'), function (u) { return syn(u) && u.querySelector('.sn-item'); }), navn + ': en anden menu står foldet ud i sidemenuen');
    } else {
      await aab(); ['Forløbet', 'Mine redskaber'].forEach(function (x) { var b = mereBar(x); T(!!b, navn + ': Mere har ikke ' + x); if (!b) return; T(mereUnder(x) === 0, navn + ': ' + x + ' står foldet ud i Mere (' + mereUnder(x) + ' underpunkter)'); T(b.getAttribute('aria-expanded') === 'false', navn + ': ' + x + ' siger ikke aria-expanded=false i Mere'); });
      T(![].some.call(document.querySelectorAll('#burgerItems .burger-item.burger-under'), syn), navn + ': der står underpunkter foldet ud i Mere'); await luk();
    }
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    /* YOU GOT THIS-kunde som MENUFOLD; menuens foldetilstand er den, opstarten efterlod (intet rørt) */
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: false, funktioner: null, lektion_adgang: null });
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; }; try { SOM_KUNDE = ''; } catch (e) {}
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; }; window.visModulForside = function () {};
    try { buildBottomNav(CURRENT_DEF); } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} await V(400);
    T(typeof mredTaendt === 'function' && mredTaendt() && !!document.getElementById('snForloebUnder') && !!document.getElementById('snMredUnder'), 'prøvekunden har ikke Forløbet og Mine redskaber med underpunkter — prøven måler ikke det, den skal');
    /* A: som kunden lander */
    await lukket('A landing');
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    /* B: ind i en lektion i et modul */
    var lek = null; try { (kursusModulerAktive() || []).forEach(function (m) { (m.lektioner || []).forEach(function (x) { if (!lek && modulNrFor(x.id) && !lekModulLaastFor(x.id)) lek = x; }); }); } catch (e) {}
    T(!!lek, 'B: ingen åben lektion at gå ind i');
    if (lek) { try { visLektion(lek.id); } catch (e) {} await V(900); try { snForloebSync(); } catch (e) {}
      if (B >= 900) { T(syn(document.getElementById('snForloebUnder')), 'B: Forløbet folder sig ikke ud, når kunden går ind i ' + lek.id); T(!!document.querySelector('#snForloebUnder .sn-item.aktiv, #snForloebUnder .sn-item.on, #snForloebUnder .sn-item[aria-current]'), 'B: modulet er ikke markeret i sidemenuen'); }
      else { await aab(); T(mereUnder('Forløbet') > 0, 'B: Forløbet folder sig ikke ud i Mere, når kunden går ind i ' + lek.id); T(!!document.querySelector('#burgerItems .burger-item.burger-on'), 'B: modulet er ikke markeret i Mere'); await luk(); }
      try { lukLektion(); } catch (e) {} await V(400); }
    try { mredAabn('energi'); } catch (e) { fejl.push('B: Mine redskaber kunne ikke åbnes (' + e.message + ')'); } await V(700);
    if (B >= 900) T(syn(document.getElementById('snMredUnder')), 'B: Mine redskaber folder sig ikke ud, når kunden går ind i Energi');
    else { await aab(); T(mereUnder('Mine redskaber') > 0, 'B: Mine redskaber folder sig ikke ud i Mere, når kunden går ind i Energi'); await luk(); }
    /* C: login igen */
    try { showTab(12); } catch (e) {} await V(300);
    try { loginTaeppe(true); loginTaeppe(false); } catch (e) { fejl.push('C: login kunne ikke efterlignes (' + e.message + ')'); }
    try { buildBottomNav(CURRENT_DEF); } catch (e) { try { buildSideNav(CURRENT_DEF); } catch (x) {} } await V(400);
    await lukket('C login igen');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE MENULUK FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE MENULUK OK ' + B + ' (' + n + ' tjek)');
})();
