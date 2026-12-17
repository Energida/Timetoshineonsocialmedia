/* MREDFLISE (HASTER, Ida 17/12 på live 3780, 1440: »når jeg klikker på mit shinebarometer - så kommer jeg ind til lektionen!? her skal mit shinebarometer komme op i stedet!??«).
   Hver flise i Mine redskaber åbner ALTID sit eget redskab — aldrig en lektion eller opgave —, også når kunden ikke har lavet opgaven endnu (så står redskabet tomt).
   Prøven tegner Mine redskaber som YOU GOT THIS-kunde med modulerne åbne og trykker på hver åben flise i tre tilstande: tomme data, kundens data og store, grimme data
   (lange ord, 40 dage og 240 poster i kontoudtoget). Kræver: ingen lektion åbner (#lekVis skjult, ingen opgave i gang), det rigtige redskab står (Shinebarometeret = skærm 32,
   Kontoudtoget og Bullshit detektoren = skærm 6 med deres side, Min Energibank = skærm 33), intet kast og ingen vandret rul. 390 og 1440. Prøvedata, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, fejlJs = [];
  window.addEventListener('error', function (e) { fejlJs.push(String(e.message).slice(0, 80)); });
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var LANG = 'Detteerenmegetlangtordudenmellemrumsomaldrigslutterogsomskalbrydesientenellerandenmaade ' + 'og så en meget lang sætning med æøå, emoji 🙂 og <b>tegn</b> & "citater" '.repeat(6);
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {} try { window.skemaSvarSkriv = async function () { return true; }; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    /* portens kunde har ikke kontoudtogets og Bullshit detektorens opgaver (de kommer fra Studio): har selen dem ikke, låner prøven to lektioner med opgave i modul 2, så alle fire fliser måles */
    try { var rd0 = window.rdLekId, med = KURSUS_LEKTIONER.filter(function (x) { return x.ovelse && x.ovelse.length && ['2', '3'].indexOf(modulNrFor(x.id)) >= 0; }).map(function (x) { return String(x.id); });
      if (!rd0('synlig') || !rd0('vedantager')) { window.rdLekId = function (t) { return rd0(t) || (t === 'synlig' ? med[0] : t === 'vedantager' ? med[1] : '') || ''; }; console.log('SELE MREDFLISE INFO ' + B + ' lånte opgaver: ' + med.slice(0, 2).join(', ')); } } catch (e) {}
    var mod = KURSUS_SVAR, orig = JSON.parse(JSON.stringify(KURSUS_SVAR || {})), origSet = JSON.parse(JSON.stringify(KURSUS_SET || {}));
    var forvent = { 'Mit Shinebarometer': function () { return syn(document.getElementById('screen32')); }, 'Min Energibank': function () { return syn(document.getElementById('screen33')); },
      'Kontoudtoget': function () { return syn(document.getElementById('screen6')) && MRED_SIDE === 'kontoudtog'; }, 'Bullshit detektoren': function () { return syn(document.getElementById('screen6')) && MRED_SIDE === 'bullshit'; } };
    var tilstande = [
      { navn: 'tomme data', saet: function () { KURSUS_SVAR = {}; KURSUS_SET = {}; try { KURSUS_GJORT = {}; } catch (e) {} try { localStorage.removeItem('ovelse_kladde'); } catch (e) {} } },
      { navn: 'kundens data', saet: function () { KURSUS_SVAR = JSON.parse(JSON.stringify(orig)); KURSUS_SET = JSON.parse(JSON.stringify(origSet)); } },
      { navn: 'store grimme data', saet: function () { KURSUS_SVAR = JSON.parse(JSON.stringify(orig));
        mredRedskaber().forEach(function (r) { try { var l = KURSUS_LEKTIONER.find(function (x) { return String(x.id) === String(r.lek); }); if (!l || !l.ovelse) return; var sv = {}; l.ovelse.forEach(function (o, i) { sv[ovNoegle(l, i)] = LANG + ' ' + i; }); KURSUS_SVAR[r.lek] = sv; KURSUS_SET[r.lek] = true; } catch (e) {} });
        try { rdRet(function (d) { d.dage = []; d.p = []; for (var i = 0; i < 40; i++) { var dag = rdPlus(rdIdag(), -i); d.dage.push(dag); for (var k = 0; k < 6; k++) d.p.push({ d: dag, s: k % 2 ? 'tanke' : 'tid', f: ['g', 'y', 'r'][k % 3], t: LANG.slice(0, 40 + k * 30) }); } }, false); } catch (e) {} } }
    ];
    for (var t = 0; t < tilstande.length; t++) { var ti = tilstande[t]; ti.saet();
      mredAabn(); await V(700);
      var alleFl = [].filter.call(document.querySelectorAll('#screen6 .mred-rk'), syn); n++; if (alleFl.length < 4) fejl.push(ti.navn + ': kun ' + alleFl.length + ' fliser i Mine redskaber (skal være 4: Shinebarometer, Kontoudtoget, Energibank, Bullshit detektoren)');
      var navne = [].filter.call(document.querySelectorAll('#screen6 .mred-rk'), syn).filter(function (e) { return !e.classList.contains('mred-laast'); }).map(function (e) { return e.querySelector('.vkd-navn').textContent.trim(); });
      console.log('SELE MREDFLISE INFO ' + B + ' ' + ti.navn + ': ' + navne.join(', ')); n++; if (!navne.length) { fejl.push(ti.navn + ': ingen åbne fliser i Mine redskaber'); continue; }
      for (var i = 0; i < navne.length; i++) { var nv = navne[i]; mredAabn(); await V(600); try { LEK_OEV = null; } catch (e) {}
        var fl = [].filter.call(document.querySelectorAll('#screen6 .mred-rk'), syn).find(function (e) { return e.querySelector('.vkd-navn').textContent.trim() === nv; });
        if (!fl) { fejl.push(ti.navn + ': »' + nv + '« forsvandt'); continue; }
        var fj = fejlJs.length; fl.click(); await V(900); n++;
        var lek = syn(document.getElementById('lekVis')) || (function () { try { return !!LEK_OEV; } catch (e) { return false; } })();
        if (lek) fejl.push(ti.navn + ': »' + nv + '« åbnede lektionen/opgaven');
        else if (forvent[nv] && !forvent[nv]()) fejl.push(ti.navn + ': »' + nv + '« åbnede ikke sit redskab');
        n++; if (fejlJs.length > fj) fejl.push(ti.navn + ': »' + nv + '« kastede ' + fejlJs.slice(fj).join(' / '));
        n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push(ti.navn + ': »' + nv + '« ruller vandret (' + document.documentElement.scrollWidth + ')');
        try { if (typeof lekLuk === 'function' && syn(document.getElementById('lekVis'))) lekLuk(); } catch (e) {}
      }
    }
    KURSUS_SVAR = orig; KURSUS_SET = origSet;
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log('SELE MREDFLISE ' + (fejl.length ? 'FEJLET ' + B + ': ' + fejl.length + ' — ' + fejl.slice(0, 6).join(' · ') : 'OK ' + B + ' (' + n + ' tjek)'));
}, 2500);
