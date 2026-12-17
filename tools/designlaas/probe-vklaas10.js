/* VKLAAS10 (Ida 17/12 via Le Chef, ordret: »værktøjskassen skal deaktiveres indtil modul 10! det er ok fordi kunden ser guiden til noter i rundvisningen«).
   Som YOU GOT THIS-kunde på 390 og 1440:
   A · Modul 10 (moduler.nr 11) åbner om 5 dage: Værktøjskassen står med husets grå lås i sidemenuen (1440) / bundmenuen og Mere (390); et tryk giver låsearket »Værktøjskassen åbner med modul 10 om 5 dage« og ingen sideskift; heller ikke genvejene (vaerktoejAaben, mredGuidesAabn, showTab(35), showTab(6) på Guides) åbner den.
   B · uden dato for Modul 10: låst, arket siger »senere i forløbet«.
   C · Modul 10 er åbent: ingen lås, et tryk åbner Værktøjskassen (Guides).
   D · »Alt åbent« (Ida og testere): ingen lås, åbner som i dag. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var arkTekst = function () { var t = ''; document.querySelectorAll('body *').forEach(function (e) { if (e.children.length === 0 && syn(e) && /Værktøjskassen åbner med modul/.test(e.textContent)) t = e.textContent.replace(/\s+/g, ' ').trim(); }); return t; };
  var lukArk = async function () { try { window.arkLuk(true); } catch (e) {} await V(300); };
  var ORG = null;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    /* YOU GOT THIS-kunde i modul 2 (som MINEREDSKABER): startede for 9 dage siden */
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: false }); try { SOM_KUNDE = ''; } catch (e) {}
    var ALT = false; window.ygtAltAabent = function () { return ALT; }; window.pubErPubliceret = function () { return true; };
    var d0 = new Date(datoDK()); d0.setDate(d0.getDate() - 9); YGT_START = d0.toISOString().slice(0, 10); try { Object.assign(YGT_DAG, YGT_DAG_STD); } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { l.video = l.video || 'lektion.mp4'; }); });
    KURSUS_SET = {}; KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { var mn = String(l.id).split('-')[0]; if (mn === '1' || mn === '2') KURSUS_SET[l.id] = true; }); }); OB_SKEMA = true;
    T(typeof mredTaendt === 'function' && mredTaendt() && ygtModulHold(), 'prøvekunden er ikke en YOU GOT THIS-kunde med Mine redskaber — prøven måler ikke det, den skal');
    ORG = window.ygtModulAabner;
    var dato = function (d) { var x = new Date(datoDK() + 'T12:00:00'); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
    var saet = function (iso, alt) { window.ygtModulAabner = function (nr) { return String(nr) === '11' ? iso : ORG(nr); }; ALT = !!alt; try { buildBottomNav(CURRENT_DEF); } catch (e) { buildSideNav(CURRENT_DEF); } };
    var vk = function () { return B < 900 ? document.getElementById('bn-d6') : document.querySelector('#sideNav [data-k="d6"]'); };
    var mereVk = async function () { if (B >= 900) return null; var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { toggleBurger(); await V(600); } return [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (e) { return syn(e) && e.textContent.replace(/\s+/g, ' ').trim() === 'Værktøjskassen'; }); };
    var mereLuk = async function () { var bm = document.getElementById('burgerMenu'); if (bm && bm.classList.contains('open')) { toggleBurger(); await V(400); } };
    var laast = async function (navn, forv) {
      showTab(3); await V(400); var e = vk(); T(!!e && syn(e), navn + ': Værktøjskassen står ikke i menuen');
      if (!e) return;
      T(!!e.querySelector('svg.ftl-laas'), navn + ': Værktøjskassen har ikke husets lås');
      T(getComputedStyle(e).pointerEvents !== 'none', navn + ': punktet kan ikke trykkes (skal give låsearket)');
      var c0 = current; e.click(); await V(500); var a = arkTekst();
      T(a.indexOf('Værktøjskassen åbner med modul 10 ' + forv) >= 0, navn + ': låsearket siger »' + a + '« (skal være »Værktøjskassen åbner med modul 10 ' + forv + '«)');
      T(current === c0 && !document.getElementById('screen35').classList.contains('active'), navn + ': trykket åbnede en side');
      await lukArk();
      if (B < 900) { var m = await mereVk(); T(!!m, navn + ': Mere har ikke Værktøjskassen'); if (m) { T(!!m.querySelector('svg.ftl-laas'), navn + ': Værktøjskassen i Mere har ikke låsen'); m.click(); await V(500); T(arkTekst().indexOf('Værktøjskassen åbner med modul 10') >= 0, navn + ': Mere: et tryk giver ikke låsearket'); T(current === c0, navn + ': Mere åbnede en side'); await lukArk(); } await mereLuk(); }
      var veje = [['vaerktoejAaben', function () { vaerktoejAaben(); }], ['mredGuidesAabn', function () { mredGuidesAabn(); }], ['guidesAabn', function () { try { guidesAabn(); } catch (x) {} }], ['showTab(35)', function () { showTab(35); }], ['showTab(6) på Guides', function () { MRED_SIDE = 'guides'; showTab(6); }]];
      for (var i = 0; i < veje.length; i++) { showTab(3); await V(300); veje[i][1](); await V(400); T(!document.getElementById('screen35').classList.contains('active') && !(current === 6 && MRED_SIDE === 'guides'), navn + ': ' + veje[i][0] + ' åbnede Værktøjskassen før Modul 10'); await lukArk(); }
      showTab(3); await V(300);
    };
    var aaben = async function (navn) {
      showTab(3); await V(400); var e = vk(); T(!!e && syn(e), navn + ': Værktøjskassen står ikke i menuen'); if (!e) return;
      T(!e.querySelector('svg.ftl-laas'), navn + ': Værktøjskassen har en lås, selv om den er åben');
      e.click(); await V(700); T(arkTekst() === '', navn + ': et tryk gav låsearket');
      T(current === 6 && MRED_SIDE === 'guides', navn + ': et tryk åbnede ikke Værktøjskassen (current ' + current + ', ' + MRED_SIDE + ')');
      await lukArk(); showTab(3); await V(300);
    };
    saet(dato(5), false); await laast('A (om 5 dage)', 'om 5 dage');
    saet('', false); await laast('B (uden dato)', 'senere i forløbet');
    saet(dato(-3), false); await aaben('C (Modul 10 åbent)');
    saet(dato(5), true); await aaben('D (alt åbent)');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { if (ORG) window.ygtModulAabner = ORG; } catch (e) {}
  console.log(fejl.length ? 'SELE VKLAAS10 FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE VKLAAS10 OK ' + B + ' (' + n + ' tjek)');
})();
