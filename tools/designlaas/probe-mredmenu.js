/* MREDMENU (HASTER, Ida 17/12: »Mine redskaber skal i menuen have underpunkterne Energi, strategi, resultat«; Le Chef 17/12: foldes ud og sammen som Forløbet (låsen 16/12, MENUFOLD),
   det aktive punkt er markeret, et tryk fører til afsnittet, på telefonen samme sted som Forløbets moduler). Kontakten MRED_MENU står slukket; prøven måler slukket (som før) og tændt.
   1440: sidemenuen · 390: Mere-menuen. YOU GOT THIS-kunde med alt åbent. Prøvedata, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var tx = function (e) { return ((e.querySelector('.sn-tekst') || e).textContent || '').trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    var tegn = async function () { buildSideNav(CURRENT_DEF); try { buildBottomNav(CURRENT_DEF); } catch (e) {} showTab(3); await V(500); };
    /* slukket */
    MRED_MENU = false; await tegn(); mredAabn(); await V(600);
    T(!document.getElementById('snMredUnder'), 'slukket: underpunkterne står i menuen');
    T(!document.getElementById('mredAfd-strategi'), 'slukket: siden har afsnittet Strategi');
    /* tændt */
    MRED_MENU = true; SN_MR_LUKKET = false; await tegn();
    var u = document.getElementById('snMredUnder'); T(!!u, 'tændt: #snMredUnder findes ikke');
    if (u) {
      T([].map.call(u.querySelectorAll('.sn-item'), tx).join('|') === 'Energi|Strategi|Resultat', 'tændt: underpunkterne er ' + [].map.call(u.querySelectorAll('.sn-item'), tx).join('|'));
      var mM = document.querySelector('#sideNav > .sn-item[data-k="dmr"]'); T(!!(mM && mM.nextElementSibling === u), 'tændt: underpunkterne står ikke lige under Mine redskaber');
      var afdeling = async function (navn, klik) { await klik(); await V(900);
        var id = navn.toLowerCase(), el = document.getElementById('mredAfd-' + id);
        T(current === 6 && MRED_SIDE === 'redskaber', navn + ': Mine redskaber åbnede ikke');
        T(syn(el), navn + ': afsnittet står ikke på siden');
        if (el) { var r = el.getBoundingClientRect(); var bundM = (document.getElementById('bottomNav') && syn(document.getElementById('bottomNav'))) ? document.getElementById('bottomNav').getBoundingClientRect().top : innerHeight; T(r.top >= -2 && (r.top < innerHeight * 0.6 || r.bottom <= bundM + 1), navn + ': afsnittet er ikke rullet frem (' + Math.round(r.top) + '–' + Math.round(r.bottom) + ', synligt til ' + Math.round(bundM) + ')'); }
        T(!syn(document.getElementById('lekVis')), navn + ': en lektion åbnede');
        if (el && navn !== 'Energi') [].forEach.call(el.querySelectorAll('.vkd-navn'), function (k) { var t = k.textContent.trim(); var mN = (t.match(/^Modul (\d+)$/) || [])[1], harNavn = mN && ((modulInfoFor(String(+mN + 1)) || {}).titel || (KURSUS_MODULER || []).some(function (m) { return modulNrFor(((m.lektioner || [])[0] || {}).id) === String(+mN + 1) && m.titel; })); T(!mN || !harNavn, navn + ': flisen hedder kun »' + t + '« uden modulets navn'); }); };   /* et modul uden navn nogen steder (ikke i basen, ingen lektioner endnu) står som »Modul N« — som på Forløbet (FLALLE) */
      if (B >= 900) {
        T(syn(u), '1440: underpunkterne er ikke synlige');
        var pil = mM; T(!!mM && !mM.querySelector('.sn-mr-pil, .sn-fl-pil, .sn-vk-pil'), '1440: Mine redskaber har stadig en pil (MENUPIL, Ida 17/12: hele bjælken folder)');
        if (pil) { pil.click(); await V(600); T(current === 6 && syn(u), '1440: et tryk på Mine redskaber fra Forsiden åbner ikke siden med afsnittene foldet ud'); }
        if (pil) { var c0 = current; pil.click(); await V(300); T(!syn(u), '1440: bjælken foldede ikke sammen'); T(current === c0, '1440: bjælken skiftede side'); pil.click(); await V(300); T(syn(u), '1440: bjælken foldede ikke ud igen'); }
        for (var i = 0; i < 3; i++) { var nv = ['Energi', 'Strategi', 'Resultat'][i];
          await afdeling(nv, async function () { [].find.call(document.querySelectorAll('#snMredUnder .sn-item'), function (b) { return tx(b) === nv; }).click(); });
          var on = [].filter.call(document.querySelectorAll('#sideNav .sn-item.on'), syn).map(tx); T(on.length === 1 && on[0] === nv, '1440: markeret efter ' + nv + ': ' + (on.join(', ') || 'intet')); }
        showTab(3); await V(600); T(![].some.call(document.querySelectorAll('#snMredUnder .sn-item.on'), syn), '1440: et afsnit er stadig markeret på Forsiden');
      } else {
        for (var j = 0; j < 3; j++) { var nv2 = ['Energi', 'Strategi', 'Resultat'][j];
          toggleBurger(); await V(500); var bi = document.getElementById('burgerItems');
          var bk = [].filter.call(bi.querySelectorAll('.burger-item'), syn), ix = bk.findIndex(function (b) { return /^Mine redskaber/.test(b.textContent.trim()); });
          T(ix >= 0, '390: Mere-menuen har ikke Mine redskaber');
          if (ix >= 0) { T(bk.slice(ix + 1, ix + 4).map(function (b) { return b.textContent.trim(); }).join('|') === 'Energi|Strategi|Resultat', '390: under Mine redskaber står ' + bk.slice(ix + 1, ix + 4).map(function (b) { return b.textContent.trim(); }).join('|'));
            if (j === 0) { var bp = bk[ix]; T(!bp.querySelector('.sn-mr-pil, .sn-fl-pil, .sn-vk-pil'), '390: Mine redskaber har stadig en pil i Mere (MENUPIL)'); if (bp) { bp.click(); await V(300); var efter = [].filter.call(bi.querySelectorAll('.burger-item'), syn).map(function (b) { return b.textContent.trim(); }); T(efter.indexOf('Strategi') < 0, '390: bjælken foldede ikke sammen'); T(document.getElementById('burgerMenu').classList.contains('open'), '390: bjælken lukkede Mere'); bp = [].find.call(bi.querySelectorAll('.burger-item'), function (b) { return syn(b) && /^Mine redskaber/.test(b.textContent.trim()); }); if (bp) bp.click(); await V(300); } }
            await afdeling(nv2, async function () { var b2 = [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (b) { return syn(b) && b.textContent.trim() === nv2; }); if (b2) b2.click(); else fejl.push('390: ' + nv2 + ' findes ikke i Mere'); }); }
          try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {} }
      }
      T(document.documentElement.scrollWidth <= innerWidth + 1, 'vandret rul (' + document.documentElement.scrollWidth + ')');
    }
    MRED_MENU = false;
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log('SELE MREDMENU ' + (fejl.length ? 'FEJLET ' + B + ': ' + fejl.length + ' — ' + fejl.slice(0, 6).join(' · ') : 'OK ' + B + ' (' + n + ' tjek)'));
}, 2500);
