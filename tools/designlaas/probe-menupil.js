/* MENUPIL (Ida 17/12, billede af kundens sidemenu på computer: »Pilene skal fjernes i menuen, og man skal kunne klikke på hele bjælken, hvor de folder sig ud, og ikke kun derhen, hvor pilen er.«
   Låsen 16/12 gælder stadig: »Menuer med underpunkter kan ALTID foldes sammen og ud igen; det aktive punkt er altid markeret.«). YOU GOT THIS-kunde med alt åbent, Forløbet og Mine redskaber med underpunkter:
   - Ingen pil ved Forløbet eller Mine redskaber (ingen .sn-fl-pil/.sn-vk-pil/.sn-mr-pil, ingen synlig tegning i bjælken), hverken i sidemenuen (1440) eller i Mere-menuen (390).
   - 1440: et tryk på bjælken — både til venstre på teksten og helt ude til højre, hvor pilen stod: fra en anden side åbner den siden og folder ud; står kunden i afsnittet (siden eller et underpunkt), folder den sammen og ud uden sideskift. Det aktive punkt er markeret.
   - 390: et tryk på bjælken i Mere-menuen folder underpunkterne væk og frem igen, og Mere-menuen bliver stående. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var tx = function (e) { return ((e.querySelector('.sn-tekst') || e).textContent || '').replace(/\s+/g, ' ').trim(); };
  var PIL = '.sn-fl-pil, .sn-vk-pil, .sn-mr-pil';
  var klik = function (e) { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); };   /* også en tegning (svg) kan rammes */
  var gem = { def: Object.assign({}, CURRENT_DEF || {}), mm: (typeof MRED_MENU !== 'undefined') ? MRED_MENU : undefined };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    try { SOM_KUNDE = ''; } catch (e) {} try { FORLOEB_MODULMENU = true; } catch (e) {} MRED_MENU = true; SN_MR_LUKKET = false; SN_FL_LUKKET = false;
    try { lukLektion(); } catch (e) {}
    buildSideNav(CURRENT_DEF); try { buildBottomNav(CURRENT_DEF); } catch (e) {} showTab(3); await V(600);
    var BJ = [{ k: 'd12', u: 'snForloebUnder', side: 12, navn: 'Forløbet' }, { k: 'dmr', u: 'snMredUnder', side: 6, navn: 'Mine redskaber' }];
    var sn = document.getElementById('sideNav');
    BJ.forEach(function (b) { b.el = sn.querySelector(':scope > .sn-item[data-k="' + b.k + '"]'); if (b.el) b.navn = tx(b.el); T(!!b.el && !!document.getElementById(b.u), 'menuen har ikke ' + b.navn + ' med underpunkter — prøven måler ikke det, den skal'); });
    if (B >= 900) {
      var under = function (b) { var u = document.getElementById(b.u); return syn(u) && [].some.call(u.querySelectorAll('.sn-item'), syn); };
      var tryk = async function (b, hvor) {   /* et tryk på det sted i bjælken, kunden rammer: venstre på teksten eller helt ude til højre */
        var el = sn.querySelector(':scope > .sn-item[data-k="' + b.k + '"]'); var r = el.getBoundingClientRect();
        var x = hvor === 'hoejre' ? r.right - 10 : r.left + Math.min(40, r.width / 3), y = r.top + r.height / 2;
        var mål = document.elementFromPoint(x, y); T(!!mål && el.contains(mål), '1440: ' + b.navn + ': ' + (hvor === 'hoejre' ? 'højre ende' : 'teksten') + ' af bjælken er ikke bjælken selv (' + (mål ? mål.className : '–') + ')');
        klik(mål && el.contains(mål) ? mål : el); await V(700);
      };
      for (var i = 0; i < BJ.length; i++) {
        var b = BJ[i]; b.el = sn.querySelector(':scope > .sn-item[data-k="' + b.k + '"]'); if (!b.el) continue;
        T(!b.el.querySelector(PIL), '1440: ' + b.navn + ' har stadig en pil i sidemenuen');
        T(![].some.call(b.el.querySelectorAll('svg'), syn), '1440: ' + b.navn + ' har en synlig tegning i bjælken');
        showTab(3); await V(500);
        T(under(b), '1440: ' + b.navn + ' står ikke foldet ud fra start');
        await tryk(b, 'tekst'); T(current === b.side, '1440: et tryk på ' + b.navn + ' åbner ikke siden'); T(under(b), '1440: et tryk på ' + b.navn + ' fra en anden side folder sammen (skulle åbne siden)');
        await tryk(b, 'hoejre'); T(!under(b), '1440: et tryk helt ude til højre på ' + b.navn + ' (hvor pilen stod) folder ikke sammen');
        T(current === b.side, '1440: ' + b.navn + ' skiftede side ved sammenfoldning');
        T(sn.querySelector(':scope > .sn-item[data-k="' + b.k + '"]').getAttribute('aria-expanded') === 'false', '1440: ' + b.navn + ' siger ikke aria-expanded=false, når den er foldet sammen');
        await tryk(b, 'tekst'); T(under(b), '1440: et tryk på teksten ' + b.navn + ' folder ikke ud igen');
        await tryk(b, 'tekst'); T(!under(b), '1440: et tryk på teksten ' + b.navn + ' folder ikke sammen');
        showTab(3); await V(500); await tryk(b, 'hoejre'); T(under(b), '1440: sammenfoldet ' + b.navn + ' folder ikke ud, når kunden trykker fra en anden side'); T(current === b.side, '1440: ' + b.navn + ' åbnede ikke siden fra Forsiden');
        /* det aktive punkt er markeret: første underpunkt */
        var u1 = [].find.call(document.getElementById(b.u).querySelectorAll('.sn-item'), syn);
        if (u1) { var ut = tx(u1); u1.click(); await V(1300); var on = [].filter.call(sn.querySelectorAll('.sn-item.on'), syn).map(tx); T(on.length === 1 && on[0] === ut, '1440: efter ' + ut + ' under ' + b.navn + ' er markeret: ' + (on.join(' | ') || 'intet')); T(under(b), '1440: ' + b.navn + ' foldede sammen, da kunden trykkede på ' + ut);
          if (b.k === 'd12' && typeof FL_DEL !== 'undefined' && FL_DEL) {   /* i en af Forløbets dele viser »Forløbet« alle fire dele (Ida 17/12, FLDELE) — foldningen måles i et modul */
            await tryk(b, 'hoejre'); T(current === 12 && !FL_DEL && under(b), '1440: »Forløbet« i ' + ut + ' viser ikke alle dele foldet ud');
            var m0 = (kursusModulerAktive() || []).find(function (m) { var l0 = (m.lektioner || [])[0]; return l0 && modulNrFor(l0.id) && !lekModulLaastFor(l0.id); });
            T(!!m0, '1440: intet åbent modul at måle i'); if (m0) { forloebModulAabn(String(modulNrFor(m0.lektioner[0].id))); await V(1300); }
            var onM = [].filter.call(sn.querySelectorAll('.sn-item.on'), syn).map(tx); ut = onM[0] || ut; T(onM.length === 1, '1440: i modulet er markeret: ' + (onM.join(' | ') || 'intet'));
          }
          /* inde i underpunktet: bjælken folder sammen og ud uden at sende kunden væk (låsen 16/12: altid foldbar, også i et modul) */
          var st = { c: current, lek: document.body.classList.contains('lek-open'), afd: (typeof MRED_AFD !== 'undefined') ? MRED_AFD : '' };
          await tryk(b, 'hoejre'); T(!under(b), '1440: ' + b.navn + ' kan ikke foldes sammen, mens kunden står i ' + ut);
          T(current === st.c && document.body.classList.contains('lek-open') === st.lek && ((typeof MRED_AFD !== 'undefined') ? MRED_AFD : '') === st.afd, '1440: et tryk på ' + b.navn + ' inde i ' + ut + ' sendte kunden væk');
          await tryk(b, 'tekst'); T(under(b), '1440: ' + b.navn + ' kan ikke foldes ud igen inde i ' + ut);
          var on2 = [].filter.call(sn.querySelectorAll('.sn-item.on'), syn).map(tx); T(on2.length === 1 && on2[0] === ut, '1440: efter fold i ' + ut + ' er markeret: ' + (on2.join(' | ') || 'intet')); }
        try { lukLektion(); } catch (e) {}
      }
    } else {
      var bi = function () { return document.getElementById('burgerItems'); };
      var aab = async function () { var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { toggleBurger(); await V(500); }
        /* GitHub 3802 (rød 17/12): mål først, når Mere-arket er gledet helt ind og står stille (transition .32s), og bjælken står på skærmen. Tjekket er det samme. */
        await staa(); };
      /* MENUPIL STÅR STILLE (Le Chef 18/12 efter 3848 rød: »ramte intet ved -69,175« på GitHub — arket var endnu ikke gledet ind): vent op til 10 s, til Mere-arket står på skærmen, har samme plads tre målinger i træk og ingen animationer tilbage. Måles igen før hver bjælke. Kravene er de samme. */
      var staa = async function () { var bm = document.getElementById('burgerMenu'), sidst = null, ens = 0;
        for (var w = 0; w < 100; w++) { var x = bm.getBoundingClientRect().left, anim = 0; try { anim = bm.getAnimations({ subtree: true }).length; } catch (e) {}
          if (x >= 0 && sidst !== null && Math.abs(x - sidst) < 0.5 && !anim) { if (++ens >= 2) break; } else ens = 0; sidst = x; await V(100); } };
      var bjaelke = function (b) { return [].find.call(bi().querySelectorAll('.burger-item'), function (e) { return syn(e) && e.textContent.replace(/\s+/g, ' ').trim() === b.navn; }); };
      var antal = function (b) { var bk = [].filter.call(bi().querySelectorAll('.burger-item'), syn), ix = bk.indexOf(bjaelke(b)), c = 0; for (var j = ix + 1; j >= 1 && j < bk.length && bk[j].classList.contains('burger-under'); j++) c++; return c; };
      showTab(3); await V(400); await aab();
      for (var i2 = 0; i2 < BJ.length; i2++) {
        var b2 = BJ[i2], e0 = bjaelke(b2); T(!!e0, '390: Mere-menuen har ikke ' + b2.navn); if (!e0) continue;
        T(!e0.querySelector(PIL), '390: ' + b2.navn + ' har stadig en pil i Mere-menuen');
        T(![].some.call(e0.querySelectorAll('svg'), syn), '390: ' + b2.navn + ' har en synlig tegning i Mere-menuen');
        var n0 = antal(b2); T(n0 >= 1, '390: ' + b2.navn + ' står ikke foldet ud i Mere-menuen (' + n0 + ')');
        try { e0.scrollIntoView({ block: 'center' }); } catch (e) {} await V(200); await staa();
        var c0 = current, r = e0.getBoundingClientRect(), m1 = document.elementFromPoint(r.right - 10, r.top + r.height / 2);
        T(!!m1 && e0.contains(m1), '390: højre ende af ' + b2.navn + ' er ikke bjælken selv (ramte ' + (m1 ? (m1.id || m1.className || m1.tagName) : 'intet') + ' ved ' + Math.round(r.right - 10) + ',' + Math.round(r.top + r.height / 2) + ')');
        klik(m1 && e0.contains(m1) ? m1 : e0); await V(400);
        T(document.getElementById('burgerMenu').classList.contains('open'), '390: et tryk på ' + b2.navn + ' lukker Mere-menuen (skulle folde)');
        T(antal(b2) === 0, '390: et tryk på ' + b2.navn + ' folder ikke underpunkterne væk');
        T(current === c0, '390: et tryk på ' + b2.navn + ' skiftede side');
        var e1 = bjaelke(b2); T(!!e1 && e1.getAttribute('aria-expanded') === 'false', '390: ' + b2.navn + ' siger ikke aria-expanded=false, når den er foldet sammen');
        if (e1) { await staa(); var r1 = e1.getBoundingClientRect(), m2 = document.elementFromPoint(r1.left + 30, r1.top + r1.height / 2); klik(m2 && e1.contains(m2) ? m2 : e1); await V(400); }
        T(antal(b2) === n0, '390: et nyt tryk på ' + b2.navn + ' viser ikke underpunkterne igen');
      }
      try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {}
    }
    T(document.documentElement.scrollWidth <= innerWidth + 1, 'vandret rul (' + document.documentElement.scrollWidth + ')');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { lukLektion(); } catch (e) {} try { CURRENT_DEF = gem.def; if (gem.mm !== undefined) MRED_MENU = gem.mm; } catch (e) {}
  console.log(fejl.length ? 'SELE MENUPIL FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE MENUPIL OK ' + B + ' (' + n + ' tjek)');
}, 2500);
