/* FLALLE (Ida 17/12, billede: under Forløbet stod kun »Introduktion til forløbet« og »Del 1 – Energi«: »Hvorfor kan jeg ikke se del 2 strategi og del 3 resultater herunder forløbet?«
   — hendes ordre 17/12 (FORLOEB_DELE): »Introduktion til forløbet · Del 1 - Energi · Del 2 - Strategi · Del 3 - Resultat«).
   Som YOU GOT THIS-kunde på 390 og 1440, med basens »Hvor i metoden« som live (1 uden fase · 2–5 energi · 6–8 strategi · 9–11 resultat), og kun modul 1–5 hos kunden (som live: 6–11 har ingen udgivne lektioner):
   A · under »Forløbet« står altid alle fire dele i rækkefølge (1440 sidemenu, 390 Mere-menu).
   B · et tryk på »Del 2 – Strategi« og »Del 3 – Resultat« viser én sektion med delens store overskrift og delens første modul som Forløbets låste modulrække med »Låses op i modul N« (basens 6 → modul 5, 9 → modul 8); delen er det eneste markerede punkt.
   C · et tryk på »Forløbet« viser alle fire dele i rækkefølge.
   D · har kunden modulerne, står de selv under delen (ingen låst erstatningsflise). Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok && fejl.indexOf(d) < 0) fejl.push(d); };
  var syn = function (e) { return !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  var tekst = function (e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); };
  var DELE = ['Introduktion til forløbet', 'Del 1 – Energi', 'Del 2 – Strategi', 'Del 3 – Resultat'];
  var gem = { def: Object.assign({}, CURRENT_DEF || {}), info: JSON.parse(JSON.stringify(MODUL_INFO || {})), km: (KURSUS_MODULER || []).slice(), kma: window.kursusModulerAktive };
  var burgerAab = async function () { var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { try { toggleBurger(); } catch (e) {} await V(400); } else { try { burgerSpejl(); } catch (e) {} await V(150); } return document.getElementById('burgerItems'); };
  var burgerLuk = async function () { try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {} await V(250); };
  var menuPkt = async function () {
    if (!tlf) { var u = document.getElementById('snForloebUnder'); return u ? [].filter.call(u.querySelectorAll('.sn-item'), syn) : []; }
    var bi = await burgerAab(); var alle = [].filter.call(bi ? bi.querySelectorAll('.burger-item') : [], syn), ud = [], i0 = alle.findIndex(function (e) { return tekst(e) === ygtMenuNavn(CURRENT_DEF); });
    if (i0 < 0) { fejl.push('390: »Forløbet« findes ikke i Mere-menuen'); return ud; }
    for (var j = i0 + 1; j < alle.length && alle[j].classList.contains('burger-under'); j++) ud.push(alle[j]);
    return ud;
  };
  var sektioner = function () { return [].filter.call(document.querySelectorAll('#forloebTidslinje .ftl2-del'), syn); };
  var paa = function () { var sn = document.getElementById('sideNav'); return [].filter.call(sn ? sn.querySelectorAll('.sn-item.on') : [], syn).map(tekst); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { SN_FL_LUKKET = false; SN_MR_LUKKET = false; } catch (e) {}   /* MENULUK (Ida 17/12): menuerne lander foldet sammen — den måles af MENULUK; denne prøve måler sit eget fra foldet ud */
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true; window.__FT_KLAR = true;
    try { FORLOEB_DELE = true; FORLOEB_MODULMENU = true; SOM_KUNDE = ''; } catch (e) {}
    CURRENT_DEF = Object.assign({}, gem.def, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true, funktioner: null, lektion_adgang: null });
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; }; window.visModulForside = function () {};
    var nrAf = function (m) { return parseInt(modulNrFor(((m.lektioner || [])[0] || {}).id), 10) || 0; };
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(function (k) { var f = k >= 9 ? 'resultat' : k >= 6 ? 'strategi' : k >= 2 ? 'energi' : ''; MODUL_INFO[String(k)] = Object.assign({}, MODUL_INFO[String(k)] || { nr: String(k) }, { fase: f }); });
    var alleM = (KURSUS_MODULER || []).slice().filter(function (m) { return m.lektioner && m.lektioner.length && nrAf(m); });
    var kunde = alleM.filter(function (m) { var x = nrAf(m); return x >= 1 && x <= 5; });
    T(kunde.some(function (m) { return nrAf(m) >= 2; }), 'testdata: kunden har intet energimodul — prøven måler ikke det, den skal');
    var saet = async function (liste) { KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(liste)); window.kursusModulerAktive = function () { return liste; }; FL_DEL = ''; try { lukLektion(); } catch (e) {} await V(100); try { buildSideNav(CURRENT_DEF); } catch (e) { fejl.push('menuen kunne ikke tegnes (' + e.message + ')'); } try { buildBottomNav(CURRENT_DEF); } catch (e) {} showTab(12); await V(600); };
    await saet(kunde);
    /* A */
    var pk = (await menuPkt()).map(tekst); T(pk.join(' | ') === DELE.join(' | '), (tlf ? '390' : '1440') + ': under »Forløbet« står »' + pk.join(' | ') + '«, skal være alle fire dele');
    /* B */
    var tjekDel = async function (navn, k, basNr) {
      var e = (await menuPkt()).find(function (x) { return tekst(x) === navn; });
      T(!!e, (tlf ? '390' : '1440') + ': »' + navn + '« står ikke under Forløbet'); if (!e) return;
      e.click(); await V(1000); await burgerLuk();
      var s = sektioner(); T(s.length === 1 && s[0].getAttribute('data-del') === k, navn + ': siden viser ' + s.length + ' dele (' + s.map(function (x) { return x.getAttribute('data-del'); }).join(',') + '), skal være kun ' + k);
      if (s[0]) {
        var h = s[0].querySelector(':scope > .ftl2-delh'); T(!!h && tekst(h) === navn && /poppins/i.test(getComputedStyle(h).fontFamily), navn + ': delens store overskrift mangler (' + tekst(h) + ')');
        var rk = [].filter.call(s[0].querySelectorAll('.ftl2-rk, .ftl2-stor'), syn); T(rk.length >= 1, navn + ': delen har ingen modulflise');
        var u = 'Låses op i modul ' + modulVisNr(String(basNr)); T(rk.some(function (r) { return r.classList.contains('laast') && tekst(r).indexOf(u) >= 0 && !!r.querySelector('.ftl-laas'); }), navn + ': ingen låst modulrække med »' + u + '«');
        T(rk.some(function (r) { return tekst(r.querySelector('.ftl2-n')).indexOf('Modul ' + modulVisNr(String(basNr))) === 0; }), navn + ': modulrækken hedder ikke »Modul ' + modulVisNr(String(basNr)) + '…«');
      }
      if (!tlf) { var on = paa(); T(on.length === 1 && on[0] === navn, '1440 på ' + navn + ': markeret er »' + on.join(' | ') + '«'); }
      T(document.documentElement.scrollWidth <= innerWidth + 1, navn + ': vandret rul (' + document.documentElement.scrollWidth + ')');
    };
    await tjekDel('Del 2 – Strategi', 'strategi', 6);
    await tjekDel('Del 3 – Resultat', 'resultat', 9);
    /* C */
    FL_DEL = ''; showTab(12); try { const tl = document.getElementById('forloebTidslinje'); if (tl) tl.innerHTML = forloebTidslinjeHtml(); } catch (e) {} await V(600);
    var s4 = sektioner().map(function (s) { return tekst(s.querySelector(':scope > .ftl2-delh')); }); T(s4.join(' | ') === DELE.join(' | '), 'Forløbet viser delene »' + s4.join(' | ') + '«, skal være alle fire');
    /* D */
    if (alleM.some(function (m) { return nrAf(m) >= 6; })) {
      await saet(alleM); forloebDelAabn('strategi'); await V(800);
      var sd = sektioner()[0]; T(!!sd && !sd.querySelector('[data-fl-laast]') && [].filter.call(sd.querySelectorAll('.ftl2-rk, .ftl2-stor'), syn).length >= 1, 'med kundens strategimoduler står der stadig en erstatningsflise');
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(gem.km)); window.kursusModulerAktive = gem.kma; MODUL_INFO = gem.info; CURRENT_DEF = gem.def; FL_DEL = ''; } catch (e) {}
  console.log(fejl.length ? 'SELE FLALLE FEJL ' + W + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE FLALLE OK ' + W + ' (' + n + ' tjek)');
}, 2500);
