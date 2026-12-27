/* CSAABNER (Idas rækkefølge 27/12 via Le Chef, hendes ord: »korrekt«): Content Studio åbner i takt med kundens moduler i YOU GOT THIS.
   Kundens Modul 7 (basens 8): en idé åbner kun briefens første side (»Idéen«); Fang dem, Fasthold dem, Få dem til at handle, Optag og Post står med husets hængelås og giver låsearket »… åbner med modul 8 …«.
   Kundens Modul 8 (basens 9): Content kalenderen i menuen og uden overlay + den fulde brief; dagens plus fører ind i briefen (ikke »bliv i kalenderen«).
   Kundens Modul 9 (basens 10): Planlægning (menu + Ugens contentmøde). Kundens Modul 10 (basens 11): Værktøjskassen (uændret vkLaast).
   Som YOU GOT THIS-kunde med kontakten CSAABNER_TAENDT tændt i målekopien og en stillet startdato: Modul 6, 7, 8, 9, 10, »alt åbent« (følger datoerne, låsen 1472/v3414)
   og en kunde i Modul 7, der allerede har set en lektion i Modul 8. Med kontakten slukket (Modul 7 og 9) er alt som på live.
   Kun klienten: prøven skriver intet, der ikke er selens tomme base. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, n = 0, fejl = [], DOER = { brief: [0, 0], kal: [0, 0], plan: [0, 0], vk: [0, 0], plus: [0, 0] };
  var T = function (d, ok, t) { n++; DOER[d][1]++; if (!ok) { DOER[d][0]++; if (fejl.indexOf(t) < 0) fejl.push(t); } };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var arkTekst = function (re) { var t = ''; document.querySelectorAll('body *').forEach(function (e) { if (e.children.length === 0 && syn(e) && re.test(e.textContent)) t = e.textContent.replace(/\s+/g, ' ').trim(); }); return t; };
  var ARK = /åbner med modul \d/;
  var lukArk = async function () { try { window.arkLuk(true); } catch (e) {} await V(300); };
  var ORG_DAGE = null, ALT = false, ORG_ALT = window.ygtAltAabent;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: false }); try { SOM_KUNDE = ''; } catch (e) {}
    window.ygtAltAabent = function () { return ALT; }; window.pubErPubliceret = function () { return true; };
    try { Object.assign(YGT_DAG, YGT_DAG_STD); Object.keys(YGT_DATO).forEach(function (k) { delete YGT_DATO[k]; }); Object.keys(YGT_EFTER).forEach(function (k) { delete YGT_EFTER[k]; }); } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { l.video = l.video || 'lektion.mp4'; }); });
    var alleLek = []; KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { alleLek.push(String(l.id)); }); });
    var lek9 = alleLek.filter(function (id) { return id.split('-')[0] === '9'; })[0] || '';
    if (!lek9) { /* selens reserveliste har ingen lektion i basens modul 9: en prøvelektion lægges ind (kun i siden) */ KURSUS_MODULER.push({ titel: 'Modul 9 · Prøvemodul', lektioner: [{ id: '9-1', titel: 'Prøvelektion', video: 'lektion.mp4' }] }); try { KURSUS_LEKTIONER = KURSUS_MODULER.flatMap(function (m) { return m.lektioner || []; }); } catch (e) {} alleLek.push('9-1'); lek9 = '9-1'; }
    T('brief', typeof ygtModulHold === 'function' && ygtModulHold() && typeof mredTaendt === 'function' && mredTaendt(), 'prøvekunden er ikke en YOU GOT THIS-kunde med Mine redskaber — prøven måler ikke det, den skal');
    T('brief', !!lek9, 'forløbet har ingen lektion i kundens Modul 8 (basens 9) — »har set en lektion« kan ikke måles');
    var iso = function (d) { var x = new Date(datoDK() + 'T12:00:00'); x.setDate(x.getDate() + d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    /* kundens Modul k = basens k+1; startdatoen stilles, så modulet åbnede for 2 dage siden (næste modul åbner om 5 dage) */
    var saet = function (k, o) {
      o = o || {}; YGT_START = iso(-(YGT_DAG_STD[String(k + 1)] + 2)); ALT = !!o.alt;
      KURSUS_SET = {}; alleLek.forEach(function (id) { var mn = id.split('-')[0]; if (mn === '1' || mn === '2') KURSUS_SET[id] = true; }); (o.set || []).forEach(function (id) { KURSUS_SET[id] = true; }); OB_SKEMA = true;
      try { CSAABNER_TAENDT = !o.slukket; } catch (e) { window.CSAABNER_TAENDT = !o.slukket; }
      try { buildBottomNav(CURRENT_DEF); } catch (e) { try { buildSideNav(CURRENT_DEF); } catch (e2) {} }
    };
    var vagt = function (d, f) { return async function () { try { await f.apply(null, arguments); } catch (e) { T(d, false, arguments[0] + ': prøven fejlede (' + (e && e.message) + ')'); } }; };
    var ID = 'csa-proeve-ide';
    var ide = function () { IDEER = (IDEER || []).filter(function (x) { return x.id !== ID; }); IDEER.push({ id: ID, titel: 'Prøveidé til CSAABNER', status: 'Idé', type: 'Reel', soejle: '', dato: '', brief: { format: 'Reel', beskrivelse: 'Prøveidé' } }); };
    var mereLuk = async function () { var bm = document.getElementById('burgerMenu'); if (bm && bm.classList.contains('open')) { toggleBurger(); await V(400); } };
    var menuPunkt = async function (k, navn) {
      if (B >= 900) { var e = document.querySelector('#sideNav [data-k="' + k + '"]'); return e && syn(e) && !e.classList.contains('sn-laast') && e.textContent.replace(/\s+/g, ' ').trim().indexOf(navn) === 0 ? e : null; }
      var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { toggleBurger(); await V(600); }
      var f = [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (x) { return syn(x) && x.textContent.replace(/\s+/g, ' ').trim() === navn; }) || null;
      await mereLuk(); return f;
    };
    var ryd = async function () { try { if (document.getElementById('planRit') && document.getElementById('planRit').classList.contains('on')) planRitLuk(); } catch (e) {} window.__PR_PAUSE = null; await lukArk(); try { bsFlytLuk(); } catch (e) {} showTab(3); await V(400); document.querySelectorAll('.kursus-laas').forEach(function (x) { x.remove(); }); };

    /* ---- BRIEFEN ---- */
    var brief = vagt('brief', async function (navn, forv, ord) {
      await ryd(); ide(); openBriefSide(ID); await V(1400);
      var s7 = document.getElementById('screen7'), aaben = !!(s7 && s7.classList.contains('active'));
      if (forv === 'laast') {
        var a = arkTekst(ARK); T('brief', !aaben, navn + ': briefen åbnede før kundens Modul 7');
        T('brief', a === 'Briefen åbner med modul 7 ' + ord, navn + ': låsearket siger »' + a + '« (skal være »Briefen åbner med modul 7 ' + ord + '«)'); return;
      }
      T('brief', aaben, navn + ': briefen åbnede ikke'); if (!aaben) return;
      var laaste = s7.querySelectorAll(B >= 900 ? '#b3Trin .b3-tf.csa-laast' : '#b3Trin .b3-ts.csa-laast'), faner = s7.querySelectorAll('#b3Vaelger .b3-fane'), lfaner = s7.querySelectorAll('#b3Vaelger .b3-fane.csa-laast');
      if (forv === 'ide') {
        T('brief', laaste.length >= 2, navn + ': ' + laaste.length + ' trin står med hængelås (skal være alle trin efter Idéen)');
        [].forEach.call(laaste, function (x) { T('brief', !!x.querySelector('svg.ftl-laas'), navn + ': et låst trin har ikke husets hængelås'); });
        T('brief', faner.length >= 2 && lfaner.length === faner.length - 1, navn + ': Optag/Post står ikke låst (' + lfaner.length + ' af ' + faner.length + ' faner)');
        T('brief', BRIEF_SIDE_AKTIV === 0 && B3_VIS === 'skriv', navn + ': briefen åbnede ikke på Skriv › Idéen (side ' + BRIEF_SIDE_AKTIV + ', ' + B3_VIS + ')');
        if (laaste[0]) { laaste[0].click(); await V(500); var a1 = arkTekst(ARK); T('brief', a1 === 'Fang dem åbner med modul 8 ' + ord, navn + ': trykket på Fang dem gav »' + a1 + '« (skal være »Fang dem åbner med modul 8 ' + ord + '«)'); T('brief', BRIEF_SIDE_AKTIV === 0, navn + ': trykket på det låste trin flyttede briefen'); await lukArk(); }
        var lt = [].find.call(lfaner, function (x) { return /Post/.test(x.textContent); }); if (lt) { lt.click(); await V(500); var a2 = arkTekst(ARK); T('brief', a2 === 'Post åbner med modul 8 ' + ord, navn + ': trykket på Post gav »' + a2 + '«'); T('brief', B3_VIS === 'skriv', navn + ': Post åbnede'); await lukArk(); }
        try { if (B < 900) briefProcesTrin(1); } catch (e) {} await V(500);
        briefTrinGaa(1); await V(600); var a3 = arkTekst(ARK); T('brief', a3 === 'Fang dem åbner med modul 8 ' + ord, navn + ': »Næste« fra Idéen gav »' + a3 + '«'); T('brief', BRIEF_SIDE_AKTIV === 0, navn + ': »Næste« fra Idéen åbnede Fang dem'); await lukArk();
        briefProcesGaa(3); await V(500); T('brief', BRIEF_SIDE_AKTIV === 0, navn + ': briefProcesGaa(3) åbnede et låst trin'); await lukArk();
        briefMbVis('skriv', 2); await V(500); T('brief', BRIEF_SIDE_AKTIV === 0, navn + ': en anden vej (briefMbVis) åbnede et låst trin');
        T('brief', /Idéen/.test(s7.textContent), navn + ': Idéen står ikke på siden');
      } else {
        T('brief', laaste.length === 0 && lfaner.length === 0, navn + ': den fulde brief har ' + (laaste.length + lfaner.length) + ' hængelåse');
        briefProcesGaa(1); await V(600); T('brief', BRIEF_SIDE_AKTIV === 1 && arkTekst(ARK) === '', navn + ': Fang dem åbner ikke i den fulde brief'); await lukArk();
        b3Vaelg('post'); await V(500); T('brief', B3_VIS === 'post' && arkTekst(ARK) === '', navn + ': Post åbner ikke i den fulde brief'); await lukArk();
      }
    });
    /* ---- KALENDEREN ---- */
    var kal = vagt('kal', async function (navn, aaben, laasOrd) {
      await ryd(); var m = await menuPunkt('d8', 'Content kalenderen');
      T('kal', aaben ? !!m : !m, navn + ': Content kalenderen ' + (aaben ? 'står ikke' : 'står') + ' i menuen');
      document.querySelectorAll('.kursus-laas').forEach(function (x) { x.remove(); });
      showTab(8); await V(700); var ov = document.querySelector('#screen8 .kursus-laas');
      T('kal', current === 8, navn + ': showTab(8) skiftede ikke side');
      if (aaben) T('kal', !ov, navn + ': kalenderen har låse-overlayet i kundens Modul 8');
      else { T('kal', !!ov, navn + ': kalenderen er uden overlay før kundens Modul 8'); var tx = ov ? ov.textContent.replace(/\s+/g, ' ') : ''; T('kal', tx.indexOf(laasOrd) >= 0, navn + ': overlayet siger »' + tx.slice(0, 120) + '« (skal indeholde »' + laasOrd + '«)'); }
      if (m && aaben) { await ryd(); var m2 = await menuPunkt('d8', 'Content kalenderen'); if (m2) { if (B >= 900) m2.click(); else { toggleBurger(); await V(600); var f = [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (x) { return syn(x) && x.textContent.replace(/\s+/g, ' ').trim() === 'Content kalenderen'; }); if (f) f.click(); } await V(700); T('kal', current === 8 && !document.querySelector('#screen8 .kursus-laas'), navn + ': et tryk på menupunktet åbnede ikke kalenderen'); } }
    });
    /* ---- PLANLÆGNING ---- */
    var plan = vagt('plan', async function (navn, aaben, ord, live) {
      await ryd(); var m = await menuPunkt('d31', 'Planlægning');
      T('plan', aaben ? !!m : !m, navn + ': Planlægning ' + (aaben ? 'står ikke' : 'står') + ' i menuen');
      tilPlanlaegning(); await V(600); var a = arkTekst(ARK);
      var aabTil = live ? live.til : aaben;
      if (aabTil) T('plan', current === 31 && a === '', navn + ': Planlægningen åbnede ikke (side ' + current + ', ark »' + a + '«)');
      else { T('plan', current !== 31, navn + ': Planlægningen åbnede før tid'); T('plan', a === (live ? live.ord : 'Planlægningen åbner med modul 9 ' + ord), navn + ': låsearket siger »' + a + '«'); }
      await ryd(); planRitStart(); await V(700); var pr = document.getElementById('planRit'), on = !!(pr && pr.classList.contains('on')), a2 = arkTekst(ARK);
      var aabMoede = live ? true : aaben;
      if (aabMoede) T('plan', on && a2 === '', navn + ': Ugens contentmøde åbnede ikke');
      else { T('plan', !on, navn + ': Ugens contentmøde åbnede før kundens Modul 9'); T('plan', a2 === 'Planlægningen åbner med modul 9 ' + ord, navn + ': mødets låseark siger »' + a2 + '«'); }
    });
    /* ---- VÆRKTØJSKASSEN (uændret) ---- */
    var vk = vagt('vk', async function (navn, aaben) {
      await ryd(); T('vk', vkLaast() === !aaben, navn + ': vkLaast() er ' + vkLaast() + ' (skal være ' + !aaben + ')');
      var e = document.querySelector('#sideNav [data-k="d6"]');
      if (B < 900) { var bm = document.getElementById('burgerMenu'); if (!(bm && bm.classList.contains('open'))) { toggleBurger(); await V(600); } e = [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (x) { return syn(x) && x.textContent.replace(/\s+/g, ' ').trim() === 'Værktøjskassen'; }) || document.getElementById('bn-d6'); var e2 = e; await mereLuk(); e = e2; }
      T('vk', !!e && (!!e.querySelector('svg.ftl-laas')) === !aaben, navn + ': Værktøjskassens hængelås i menuen passer ikke (' + (e ? !!e.querySelector('svg.ftl-laas') : 'ingen') + ')');
    });
    /* ---- PLUSSET: nye opslag og dagens plus ---- */
    var plus = vagt('plus', async function (navn, opslag, blivForv) {
      await ryd();
      var harOpslag = typeof csaOpslagLaast === 'function' ? !csaOpslagLaast() : !ygtBriefLaast();
      T('plus', harOpslag === opslag, navn + ': »Nyt opslag« i plusset er ' + (harOpslag ? 'åbent' : 'låst') + ' (skal være ' + (opslag ? 'åbent' : 'låst') + ')');
      if (blivForv === null || B < 900) return;
      showTab(8); await V(500); document.querySelectorAll('.kursus-laas').forEach(function (x) { x.remove(); }); window.__FTF_BLIV = null;
      kalOpret(iso(3)); await V(1500);
      var ark = document.querySelector('#bsFlytMenu .ftf-ark');
      T('plus', !!ark, navn + ': dagens plus åbnede ikke de tre trin');
      T('plus', !!window.__FTF_BLIV === blivForv, navn + ': efter dagens plus ' + (window.__FTF_BLIV ? 'bliver' : 'bliver ikke') + ' man i kalenderen (skal ' + (blivForv ? 'blive' : 'gå ind i briefen på Idéen') + ')');
      try { bsFlytLuk(); } catch (e) {} window.__FTF_BLIV = null; await V(400);
    });

    var o5 = 'om 5 dage', o12 = 'om 12 dage', o19 = 'om 19 dage';
    saet(6); await brief('Modul 6', 'laast', o5); await kal('Modul 6', false, 'Content kalenderen åbner med modul 8 ' + o12); await plan('Modul 6', false, o19); await vk('Modul 6', false); await plus('Modul 6', false, null);
    saet(7); await brief('Modul 7', 'ide', o5); await kal('Modul 7', false, 'Content kalenderen åbner med modul 8 ' + o5); await plan('Modul 7', false, o12); await vk('Modul 7', false); await plus('Modul 7', false, null);
    saet(8); await brief('Modul 8', 'fuld'); await kal('Modul 8', true); await plan('Modul 8', false, o5); await vk('Modul 8', false); await plus('Modul 8', true, false);
    saet(9); await brief('Modul 9', 'fuld'); await kal('Modul 9', true); await plan('Modul 9', true); await vk('Modul 9', false);
    saet(10); await brief('Modul 10', 'fuld'); await kal('Modul 10', true); await plan('Modul 10', true); await vk('Modul 10', true);
    saet(6, { alt: true }); await brief('Alt åbent (Modul 6)', 'laast', o5); await kal('Alt åbent (Modul 6)', false, 'Content kalenderen åbner med modul 8 ' + o12); await plan('Alt åbent (Modul 6)', false, o19); await vk('Alt åbent (Modul 6)', true);
    saet(7, { set: [lek9] }); await brief('Modul 7, set en lektion i Modul 8', 'fuld'); await kal('Modul 7, set en lektion i Modul 8', true); await plan('Modul 7, set en lektion i Modul 8', false, o12);
    /* slukket = som live */
    saet(7, { slukket: true }); await brief('Slukket, Modul 7', 'fuld'); await kal('Slukket, Modul 7', false, 'Content Studio åbner med modul 7'); await plan('Slukket, Modul 7', false, '', { til: true }); await plus('Slukket, Modul 7', true, true);
    saet(9, { slukket: true }); await kal('Slukket, Modul 9', false, 'Content Studio åbner med modul 7'); await plan('Slukket, Modul 9', false, '', { til: true });
    saet(6, { slukket: true }); await brief('Slukket, Modul 6', 'laast', o5); await plan('Slukket, Modul 6', false, '', { til: false, ord: 'Planlægningen åbner med modul 7 ' + o5 });
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { window.ygtAltAabent = ORG_ALT; CSAABNER_TAENDT = false; } catch (e) {}
  fejl.slice(0, 20).forEach(function (f) { console.log('SELE CSAABNER FUND ' + B + ': ' + f); });
  var d = Object.keys(DOER).map(function (k) { return k + ' ' + DOER[k][0] + '/' + DOER[k][1]; }).join(' · ');
  console.log(fejl.length ? 'SELE CSAABNER FEJL ' + B + ': ' + fejl.length + ' fund af ' + n + ' tjek; fald pr. dør ' + d + ' | ' + fejl.slice(0, 12).join(' | ') : 'SELE CSAABNER OK ' + n + ' ' + B + ': ' + d);
})();
