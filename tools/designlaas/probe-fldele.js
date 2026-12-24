/* FLDELE · FORLØBET I FIRE DELE (Idas klik 17/12 »Ja, læg det ud« på: »Overskriften står over baggrundsflisen, baggrundsflisen samler kun modulerne, og hvert modul har sin egen flise«;
   hendes ord: »menuen under forløbet hedder: Introduktion til forløbet / Del 1 - Energi / Del 2 - Strategi / Del 3 - Resultat — … hvis man klikker på fx Energi - så kommer man ind og kun ser modul 1-4«
   og »flisen skal ikke inkludere poppins overskriften - kun modulerne og de skal SELVFØLGELIG have hver deres flise«).
   Som YOU GOT THIS-kunde på 390 og 1440, med modulernes »Hvor i metoden« sat af prøven selv (første modul = Introduktion, så 2 energi, 2 strategi, resten resultat):
   A · menuen under »Forløbet« er præcis de fire dele i den rækkefølge (1440 sidemenu, 390 Mere-menu) — kun tekst, ingen cirkler.
   B · et tryk på »Del 1 – Energi« viser KUN energimodulerne: én sektion, overskriften »Del 1 – Energi« i Poppins (28 px på 390 og 1440, som på de godkendte billeder) står OVER baggrundsflisen (ikke inde i den),
       baggrundsflisen er husets hvide ramme (HVIDRAMME 17/12: hvid · hvid kant · tydelig skygge · hjørne 20), og hvert modul står i sin EGEN flise (hjørne ≥ 12 og kant eller skygge) inde i baggrundsflisen.
   C · præcis ét markeret punkt i menuen, og det er »Del 1 – Energi«.
   D · et tryk på »Forløbet« viser alle fire dele i rækkefølge, hver med sin overskrift over sin baggrundsflise.
   E · i en lektion i et energimodul er »Del 1 – Energi« det eneste markerede punkt; i introduktionens lektion er det »Introduktion til forløbet«.
   F · slukket (FORLOEB_DELE = false) står modulerne under Forløbet som før — ingen dele. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok && fejl.indexOf(d) < 0) fejl.push(d); };
  var synlig = function (e) { return !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  var tekst = function (e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); };
  var DELE = ['Introduktion til forløbet', 'Del 1 – Energi', 'Del 2 – Strategi', 'Del 3 – Resultat'];
  var gem = { def: Object.assign({}, CURRENT_DEF || {}), info: JSON.parse(JSON.stringify(MODUL_INFO || {})), dele: (typeof FORLOEB_DELE !== 'undefined') ? FORLOEB_DELE : undefined };
  var paa = function () { var sn = document.getElementById('sideNav'); return [].filter.call(sn ? sn.querySelectorAll('.sn-item.on, .sn-ind.on, .sn-virk-knap.on') : [], synlig).map(tekst); };
  var burgerAab = async function () { var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { try { toggleBurger(); } catch (e) {} await V(400); } else { try { burgerSpejl(); } catch (e) {} await V(150); } return document.getElementById('burgerItems'); };
  var burgerLuk = async function () { try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {} await V(250); };
  var menuPkt = async function () {
    if (!tlf) { var u = document.getElementById('snForloebUnder'); return u ? [].filter.call(u.querySelectorAll('.sn-item'), synlig) : []; }
    var bi = await burgerAab(); var alle = [].filter.call(bi ? bi.querySelectorAll('.burger-item') : [], synlig), ud = [], i0 = alle.findIndex(function (e) { return e.getAttribute('data-k') === 'd12' || /^Forløbet$/.test(tekst(e)) || (e.id || '') === 'burger-d12'; });
    if (i0 < 0) { fejl.push('390: »Forløbet« findes ikke i Mere-menuen'); return ud; }
    for (var j = i0 + 1; j < alle.length && alle[j].classList.contains('burger-under'); j++) ud.push(alle[j]);   /* kun punkterne lige under »Forløbet« (Mine redskabers underpunkter står under Mine redskaber) */
    return ud;
  };
  var burgerMark = async function () { var bi = await burgerAab(); var on = [].filter.call(bi ? bi.querySelectorAll('.burger-item') : [], function (e) { try { e.getAnimations().forEach(function (x) { x.finish(); }); } catch (x) {} return synlig(e) && getComputedStyle(e).backgroundColor === 'rgb(248, 248, 248)'; }).map(tekst);   /* Mere-menuens grå markering, som MENUMARK måler den */ await burgerLuk(); return on; };
  var tegn = async function () { try { buildSideNav(CURRENT_DEF); } catch (e) { fejl.push('menuen kunne ikke tegnes (' + e.message + ')'); } try { buildBottomNav(CURRENT_DEF); } catch (e) {} await V(300); };
  var px = function (v) { return parseFloat(v) || 0; };
  var sektioner = function () { return [].filter.call(document.querySelectorAll('#forloebTidslinje .ftl2-del'), synlig); };
  var tjekSektion = function (s, titel, mods, hvor) {
    var h = s.querySelector(':scope > .ftl2-delh'), fl = s.querySelector(':scope > .ftl2-delflise');
    T(!!h && tekst(h) === titel, hvor + ': overskriften er »' + tekst(h) + '«, skal være »' + titel + '«');
    T(!!fl, hvor + ': der er ingen baggrundsflise om modulerne');
    if (!h || !fl) return;
    T(!h.closest('.ftl2-delflise'), hvor + ': overskriften står INDE i baggrundsflisen (Ida: »flisen skal ikke inkludere poppins overskriften«)');
    T(h.getBoundingClientRect().bottom <= fl.getBoundingClientRect().top + 0.5, hvor + ': overskriften står ikke over baggrundsflisen');
    var hq = getComputedStyle(h);
    T(/poppins/i.test(hq.fontFamily), hvor + ': overskriften er ikke Poppins (' + hq.fontFamily + ')');
    T(Math.abs(px(hq.fontSize) - 28) <= 0.5, hvor + ': overskriften er ' + hq.fontSize + ', skal være 28 px (som på billederne, Ida klikkede ja til 17/12)');
    var q = getComputedStyle(fl);
    /* HVIDRAMME (Idas ordre 17/12: »alle disse grå baggrundsrammer skal laves hvide … og at der kommer tydelige skygger«) vælter #F8F8F8/#DEDEDE: baggrundsflisen er hvid, hvid kant, tydelig skygge */
    T(q.backgroundColor === 'rgb(255, 255, 255)', hvor + ': baggrundsflisen er ' + q.backgroundColor + ', skal være hvid (HVIDRAMME 17/12)');
    T(q.boxShadow !== 'none', hvor + ': baggrundsflisen har ingen skygge (HVIDRAMME 17/12: tydelige skygger)');
    /* GRÅLÅSEN 23/12 kl. 13.10 (»GRÅ RAMME OM FLISERNE IGEN: 1 PX #DEDEDE OG TYDELIG SKYGGE«) vælter kanten i HVIDRAMME 17/12; Forløbet er med i vej A (Idas klik 24/12): baggrundsflisen har 1 px #DEDEDE */
    T(px(q.borderTopWidth) === 1 && q.borderTopColor === 'rgb(222, 222, 222)', hvor + ': baggrundsflisens kant er ' + q.borderTopWidth + ' ' + q.borderTopColor + ', skal være 1 px grå #DEDEDE (GRÅLÅSEN 23/12)');
    T(Math.abs(px(q.borderTopLeftRadius) - 20) <= 0.5, hvor + ': baggrundsflisens hjørne er ' + q.borderTopLeftRadius + ', skal være 20 px');
    var kort = [].filter.call(fl.children, synlig);
    T(kort.length === mods.length, hvor + ': baggrundsflisen har ' + kort.length + ' fliser, skal have ' + mods.length + ' (' + mods.join(' | ') + ')');
    kort.forEach(function (k, i) {
      var ind = k.matches('.ftl2-stor') ? (k.querySelector('.ftl2-kort') || k) : k, kq = getComputedStyle(ind), kq0 = getComputedStyle(k);
      var radius = Math.max(px(kq.borderTopLeftRadius), px(kq0.borderTopLeftRadius)), kant = px(kq.borderTopWidth) > 0 || px(kq0.borderTopWidth) > 0, skygge = kq.boxShadow !== 'none' || kq0.boxShadow !== 'none';
      var navn = tekst(k.querySelector('.ftl2-n'));
      T(radius >= 12 && (kant || skygge), hvor + ': »' + navn + '« har ikke sin egen flise (hjørne ' + radius + ', kant ' + kant + ', skygge ' + skygge + ') — Ida: »de skal SELVFØLGELIG have hver deres flise«');
      T(!!mods[i] && (navn === mods[i] || navn.indexOf(mods[i] + ' ') === 0), hvor + ': flise ' + (i + 1) + ' er »' + navn + '«, skal være »' + mods[i] + '«');
    });
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { SN_FL_LUKKET = false; SN_MR_LUKKET = false; } catch (e) {}   /* MENULUK (Ida 17/12): menuerne lander foldet sammen — den måles af MENULUK; denne prøve måler sit eget fra foldet ud */
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__FT_SET = true; window.__FT_KLAR = true;
    T(typeof FORLOEB_DELE !== 'undefined', 'kontakten FORLOEB_DELE findes ikke');
    T(typeof FORLOEB_DELE !== 'undefined' && FORLOEB_DELE === true, 'kontakten FORLOEB_DELE er slukket — Forløbet står ikke i fire dele (Idas klik 17/12)');
    try { FORLOEB_MODULMENU = true; FORLOEB_DELE = true; } catch (e) {}
    CURRENT_DEF = Object.assign({}, gem.def, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: false, funktioner: null, lektion_adgang: null });
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; }; try { SOM_KUNDE = ''; } catch (e) {}
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; }; window.visModulForside = function () {};
    var mods = (kursusModulerAktive() || []).filter(function (m) { var l0 = (m.lektioner || [])[0]; return l0 && modulNrFor(l0.id) && !lekModulLaastFor(l0.id); })
      .map(function (m) { return { nr: String(modulNrFor(m.lektioner[0].id)), t: String(m.titel || '').trim(), l0: m.lektioner[0].id }; });
    var unik = []; mods.forEach(function (m) { if (!unik.some(function (x) { return x.nr === m.nr; })) unik.push(m); }); mods = unik;
    T(mods.length >= 6, 'testkunden har kun ' + mods.length + ' åbne moduler — prøven måler ikke det, den skal');
    var fase = ['', 'energi', 'energi', 'strategi', 'strategi'], del = {};
    mods.forEach(function (m, i) { var f = i < fase.length ? fase[i] : 'resultat'; MODUL_INFO[m.nr] = Object.assign({}, MODUL_INFO[m.nr] || {}, { nr: m.nr, fase: f }); m.del = f || 'intro'; });
    await tegn();
    /* A · menuen */
    var pk = await menuPkt();
    T(pk.map(tekst).join(' | ') === DELE.join(' | '), 'under »Forløbet« står »' + pk.map(tekst).join(' | ') + '«, skal være »' + DELE.join(' | ') + '«');
    pk.forEach(function (e) { T(![].some.call(e.querySelectorAll('svg, .lks-fb, .lks-ck, .sn-mod-ck'), synlig), '»' + tekst(e) + '« har en cirkel eller et ikon i menuen'); });
    /* B · tryk på Del 1 – Energi */
    var e1 = pk.find(function (e) { return tekst(e) === 'Del 1 – Energi'; });
    T(!!e1, '»Del 1 – Energi« kan ikke trykkes på i menuen');
    if (e1) { e1.click(); await V(900); }
    if (tlf) await burgerLuk();
    T(typeof current !== 'undefined' && current === 12, 'et tryk på »Del 1 – Energi« åbnede ikke Forløbet');
    var s1 = sektioner();
    T(s1.length === 1, 'efter »Del 1 – Energi« står ' + s1.length + ' dele på siden, skal være kun Energi');
    var energiNavne = mods.filter(function (m) { return m.del === 'energi'; }).map(function (m) { return m.t; });
    if (s1[0]) {
      T(s1[0].getAttribute('data-del') === 'energi', 'siden viser delen »' + s1[0].getAttribute('data-del') + '«, ikke energi');
      tjekSektion(s1[0], 'Del 1 – Energi', energiNavne.map(function (t) { return t.split(' · ')[0]; }), (tlf ? '390' : '1440') + ' Del 1 – Energi');
      var andre = mods.filter(function (m) { return m.del !== 'energi'; });
      var vist = [].map.call(s1[0].querySelectorAll('.ftl2-n'), tekst);
      andre.forEach(function (m) { T(!vist.some(function (t) { return t.indexOf(m.t.split(' · ')[0] + ' ') === 0 || t === m.t.split(' · ')[0]; }), 'Energi viser også »' + m.t + '«, som hører til ' + m.del); });
    }
    /* C · markeringen */
    if (!tlf) { var c = paa(); T(c.length === 1 && c[0] === 'Del 1 – Energi', '1440 på Energi: markeret er »' + c.join(' | ') + '« (skal være præcis »Del 1 – Energi«)'); }
    else { var cb = await burgerMark(); T(cb.length === 1 && cb[0] === 'Del 1 – Energi', '390 på Energi: markeret i Mere-menuen er »' + cb.join(' | ') + '« (skal være præcis »Del 1 – Energi«)'); }
    /* D · tryk på Forløbet */
    if (!tlf) { var f = document.querySelector('#sideNav > .sn-item[data-k="d12"]'); T(!!f, '»Forløbet« findes ikke i sidemenuen'); if (f) { f.click(); await V(900); } }
    else { var bnf = document.getElementById('bn-d12'); if (bnf && synlig(bnf)) { bnf.click(); } else { var bi = await burgerAab(); var fb = bi && bi.querySelector('[data-k="d12"]'); if (fb) fb.click(); } await V(900); await burgerLuk(); }
    var sa = sektioner(), keys = ['intro', 'energi', 'strategi', 'resultat'];
    T(sa.map(function (s) { return tekst(s.querySelector(':scope > .ftl2-delh')); }).join(' | ') === DELE.join(' | '), 'efter »Forløbet« står delene »' + sa.map(function (s) { return tekst(s.querySelector(':scope > .ftl2-delh')); }).join(' | ') + '«, skal være alle fire i rækkefølge');
    sa.forEach(function (s, i) { var k = keys[i]; tjekSektion(s, DELE[i], mods.filter(function (m) { return m.del === k; }).map(function (m) { return m.t.split(' · ')[0]; }), (tlf ? '390' : '1440') + ' Forløbet › ' + DELE[i]); });
    /* E · i en lektion */
    var me = mods.find(function (m) { return m.del === 'energi'; }), mi = mods.find(function (m) { return m.del === 'intro'; });
    var iLek = async function (m, forv) {
      if (!m) return; visLektion(m.l0); await V(1500);
      if (!tlf) { var b = paa(); T(b.length === 1 && b[0] === forv, '1440 i lektionen ' + m.l0 + ': markeret er »' + b.join(' | ') + '« (skal være præcis »' + forv + '«)'); }
      else { var bb = await burgerMark(); T(bb.length === 1 && bb[0] === forv, '390 i lektionen ' + m.l0 + ': markeret i Mere-menuen er »' + bb.join(' | ') + '« (skal være præcis »' + forv + '«)'); }
      try { lukLektion(); } catch (e) {} await V(400);
    };
    await iLek(me, 'Del 1 – Energi');
    await iLek(mi, 'Introduktion til forløbet');
    /* F · slukket */
    FORLOEB_DELE = false; await tegn();
    var ps = await menuPkt(); if (tlf) await burgerLuk();
    T(!ps.some(function (e) { return DELE.indexOf(tekst(e)) > -1 && tekst(e) !== 'Introduktion til forløbet'; }), 'slukket står delene stadig i menuen (' + ps.map(tekst).join(' | ') + ')');
    T(ps.length >= 2, 'slukket står modulerne ikke under Forløbet (' + ps.length + ')');
    try { showTab(12); var tl0 = document.getElementById('forloebTidslinje'); if (tl0) tl0.innerHTML = forloebTidslinjeHtml(); } catch (e) {} await V(600);
    T(!sektioner().length, 'slukket står Forløbet stadig i dele');
  } catch (e) { fejl.push('prøven stoppede: ' + (e && e.message)); }
  try { if (gem.dele !== undefined) FORLOEB_DELE = gem.dele; MODUL_INFO = gem.info; FL_DEL = ''; CURRENT_DEF = gem.def; buildSideNav(CURRENT_DEF); } catch (e) {}
  console.log(fejl.length ? 'SELE FLDELE FEJL ' + W + ': ' + fejl.join(' ¦ ') : 'SELE FLDELE OK ' + W + ' (' + n + ' tjek)');
}, 1500);
