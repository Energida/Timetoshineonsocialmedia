/* PLUSSTORY (REN FEJL, Ida 22/12 ordret: »når jeg direkte på en konkret kalenderdag vælger opret story - kommer jeg ind på en brief som et opslag!!!!«).
   Plusset på en dag i kalenderen → »Story« → typen (Daglig check-in · Opbygning til deling med nyt navn) → Opret: der gemmes ÉT nyt indhold med type Story, søjlen »Story«,
   et navn, dagen og status Planlagt — aldrig et opslag uden navn og søjle. Modprøve: »Opslag« gemmer stadig et opslag (ikke Story). Lukkes arket efter »Story« uden »Opret«, står intet tilbage; Story → Tilbage → Opslag giver et rent opslag. 390 og 1440, som kunde og som Ida hos kunden (#somkunde).
   Modprøvet: falder på live 3922 (typen tom), består med rettelsen. Prøvedata i selen, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    /* DELINGALLE 22/12: et opslag, der står Planlagt i dag eller frem, får sin story »Opbygning til deling« af sig selv. Den tælles for sig og kræves: præcis én med opslagets titel, og opslaget beholder plussets svar og får mærket. */
    var delNye = function (nye) { var ids = {}; nye.forEach(function (x) { ids[x.id] = 1; }); var auto = nye.filter(function (x) { return String(x.type || '') === 'Story' && x.brief && x.brief.storytype === 'Opbygning til deling' && ids[String(x.brief.forOpslag || '')]; }); return { egne: nye.filter(function (x) { return auto.indexOf(x) < 0; }), auto: auto }; };
    var idagP = datoDK(new Date());
    var tjekAuto = function (navn, op, auto) {
      var skal = !!op && String(op.type || '') !== 'Story' && op.status === 'Planlagt' && !!op.dato && String(op.dato) >= idagP && !!String(op.titel || '').trim();
      var mine = auto.filter(function (x) { return op && String(x.brief.forOpslag) === String(op.id); });
      T(mine.length === (skal ? 1 : 0), navn + ': ' + mine.length + ' stories »Opbygning til deling« til opslaget (skal være ' + (skal ? 1 : 0) + ')');
      if (skal && mine.length === 1) { T(mine[0].titel === op.titel, navn + ': storyens titel »' + mine[0].titel + '« er ikke opslagets »' + op.titel + '«'); T(!!(op.brief && op.brief.delingAuto), navn + ': opslaget har ikke fået mærket'); }
    };
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    try { showTab(8); } catch (e) {} await V(800);
    /* selens falske base kan ikke slette rækker (ideDelete lægger rækken tilbage); her lykkes sletningen som i den rigtige base, så det er appens egen vej (bsFlytLuk), der måles */
    var SLETTET = []; window.ideDelete = async function (id) { SLETTET.push(String(id)); IDEER = (IDEER || []).filter(function (x) { return String(x.id) !== String(id); }); try { renderCalendar(); } catch (e) {} return true; };
    var dag = function (i) { var d = new Date(); d.setDate(d.getDate() + 10 + i); return energidaKalDato(d); };
    var koer = async function (navn, d, svar) {
      var foer = {}; (IDEER || []).forEach(function (x) { foer[x.id] = 1; });
      kalOpret(d); await V(900);
      for (var s = 0; s < 8 && window.__FTF; s++) {
        var F = window.__FTF, t = F.trin[F.i];
        if (t === 'opstory') briefFtfOpStoryVaelg(svar.op);
        else if (t === 'storytype') { briefFtfStorytypeVaelg(svar.type); await V(300); briefFtfNaeste(); }
        else if (t === 'titel') { if (svar.op === 'story') { try { briefFtfStoryNyt(); } catch (e) {} } await V(200); var f = document.getElementById('ftfTitel'); if (f) { f.value = svar.navn; f.dispatchEvent(new Event('input', { bubbles: true })); } FTF_TITEL = svar.navn; briefFtfNaeste(); }
        else if (t === 'format') { briefFtfFormatVaelg((FTF_FORMATER || ['Reel'])[0]); await V(300); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'format') briefFtfNaeste(); }
        else if (t === 'soejle') { var sj = soejleSort((strategyPillars || []).filter(function (x) { return !!soejleModel(x); })); if (sj.length) briefSoejleArkVaelg(sj[0].navn || sj[0].name || sj[0]); await V(200); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'soejle') briefFtfNaeste(); }
        else briefFtfNaeste();
        await V(900);
      }
      await V(1200);
      var nyeA = delNye((IDEER || []).filter(function (x) { return x && !foer[x.id] && x.status !== 'Arkiveret'; })), nye = nyeA.egne;
      T(nye.length === 1, navn + ': ' + nye.length + ' nye rækker (skal være 1)');
      var it = nye[0] || {};
      tjekAuto(navn, svar.op === 'story' ? null : it, nyeA.auto);
      if (svar.op === 'story') {
        T(String(it.type || '') === 'Story', navn + ': typen er »' + (it.type || '') + '« (skal være Story)');
        T(String(it.soejle || '') === 'Story', navn + ': søjlen er »' + (it.soejle || '') + '« (skal være Story)');
        T(!!String(it.titel || '').trim(), navn + ': storyen har intet navn');
        T(!svar.navn || String(it.titel || '') === svar.navn, navn + ': navnet er »' + (it.titel || '') + '« (skal være »' + svar.navn + '«)');
        T(!!(it.brief && it.brief.storytype), navn + ': storytypen er ikke gemt');
      } else {
        T(String(it.type || '') !== 'Story', navn + ': opslaget blev gemt som Story');
        T(!!String(it.titel || '').trim(), navn + ': opslaget har intet navn');
      }
      T(String(it.dato || '') === d, navn + ': dagen er »' + (it.dato || '') + '« (skal være ' + d + ')');
      T(it.status === 'Planlagt', navn + ': status er »' + (it.status || '') + '« (skal være Planlagt)');
      try { bsFlytLuk(); } catch (e) {} await V(300);
    };
    await koer('Story · Daglig check-in', dag(0), { op: 'story', type: 'Check-in' });
    await koer('Story · Opbygning til deling', dag(1), { op: 'story', type: 'Opbygning til deling', navn: 'Prøvestory med nyt navn' });
    await koer('Opslag (modprøve)', dag(2), { op: 'opslag', navn: 'Prøveopslag fra plusset' });
    /* OPBYGNING TIL DELING TIL ET OPSLAG PÅ DAGEN (kundetesten 22/12): storyen bindes til opslaget (forOpslag) og får klokkeslæt fire timer før — som idé-vejen (delingStoryOpret); anden gang genbruges den */
    var dO = dag(5), op = await ideAdd({ titel: '3 underholdningsideer til julens fest', type: 'Reel', soejle: '', status: 'Planlagt', dato: dO, brief: { tid: '19:00' } });
    /* selens falske base giver id'et »sele-« + klokken — oprettes opslaget og plusset i samme øjeblik, får de samme id; prøvens opslag får sit eget */
    if (op) op.id = 'sele-opslag-' + Math.random().toString(36).slice(2);
    var opslagVej = async function (navn) {
      var foerO = {}; (IDEER || []).forEach(function (x) { foerO[x.id] = 1; });
      kalOpret(dO); await V(900);
      for (var so = 0; so < 8 && window.__FTF; so++) { var FO = window.__FTF, tO = FO.trin[FO.i];
        if (tO === 'opstory') briefFtfOpStoryVaelg('story');
        else if (tO === 'storytype') { briefFtfStorytypeVaelg('Opbygning til deling'); await V(300); briefFtfNaeste(); }
        else if (tO === 'titel') { briefFtfStoryOpslag(op.titel); await V(200); briefFtfNaeste(); }
        else briefFtfNaeste();
        await V(900); }
      await V(1500);
      return (IDEER || []).filter(function (x) { return x && !foerO[x.id] && x.status !== 'Arkiveret'; });
    };
    var nyO = await opslagVej('første');
    var stO = (IDEER || []).filter(function (x) { return x && x.status !== 'Arkiveret' && String(x.type || '') === 'Story' && x.brief && String(x.brief.forOpslag || '') === String(op.id); });
    T(nyO.length === 1, 'Opbygning til opslaget: ' + nyO.length + ' nye rækker (skal være 1: storyen, ingen tom plus-række)');
    T(stO.length === 1, 'Opbygning til opslaget: ' + stO.length + ' stories bundet til opslaget (forOpslag, skal være 1)');
    var s0 = stO[0] || {};
    T(String(s0.soejle || '') === 'Story' && String(s0.dato || '') === dO && s0.status === 'Planlagt', 'Opbygning til opslaget: søjle »' + (s0.soejle || '') + '«, dag ' + (s0.dato || '') + ', status »' + (s0.status || '') + '«');
    T(String((s0.brief || {}).tid || '') === '15:00', 'Opbygning til opslaget: klokkeslættet er »' + ((s0.brief || {}).tid || '') + '« (skal være 15:00, fire timer før 19.00)');
    T(!!(s0.brief && /opbygning/i.test(String(s0.brief.storytype || ''))), 'Opbygning til opslaget: storytypen er »' + ((s0.brief || {}).storytype || '') + '«');
    var nyO2 = await opslagVej('anden');
    /* to tryk på »Opret«, mens basen svarer, giver aldrig to stories (1:1 22/12) */
    var dD = dag(7), opD = await ideAdd({ titel: 'Opslag til dobbelttrykket', type: 'Reel', soejle: '', status: 'Planlagt', dato: dD, brief: { tid: '19:00' } }); if (opD) opD.id = 'sele-dobbelt-' + Math.random().toString(36).slice(2);
    /* basen svarer langsomt (300 ms), så det andet tryk kommer, mens det første venter — som på en travl telefon */
    var _ideAdd = window.ideAdd; window.ideAdd = async function () { await V(300); return _ideAdd.apply(this, arguments); };
    kalOpret(dD); await V(900);
    for (var sd = 0; sd < 8 && window.__FTF; sd++) { var FD = window.__FTF, tD = FD.trin[FD.i];
      if (tD === 'opstory') briefFtfOpStoryVaelg('story');
      else if (tD === 'storytype') { briefFtfStorytypeVaelg('Opbygning til deling'); await V(300); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'storytype') briefFtfNaeste(); }
      else if (tD === 'titel') { briefFtfStoryOpslag(opD.titel); await V(200); briefFtfNaeste(); briefFtfNaeste(); }
      else briefFtfNaeste();
      await V(900); }
    await V(1500);
    window.ideAdd = _ideAdd;
    var stD = (IDEER || []).filter(function (x) { return x && x.status !== 'Arkiveret' && String(x.type || '') === 'Story' && x.brief && String(x.brief.forOpslag || '') === String(opD.id); });
    T(stD.length === 1, 'To tryk på »Opret«: ' + stD.length + ' stories bundet til opslaget (skal være 1)');
    var stO2 = (IDEER || []).filter(function (x) { return x && x.status !== 'Arkiveret' && String(x.type || '') === 'Story' && x.brief && String(x.brief.forOpslag || '') === String(op.id); });
    T(nyO2.length === 0 && stO2.length === 1, 'Opbygning til opslaget anden gang: ' + nyO2.length + ' nye rækker og ' + stO2.length + ' stories (skal være 0 og 1: den eksisterende bruges)');
    /* lukkes arket efter »Story« uden »Opret«, findes storyen ikke (Idas regel 4/11) — krydset og et tryk ved siden af går begge gennem bsFlytLuk */
    var foer2 = {}; (IDEER || []).forEach(function (x) { foer2[x.id] = 1; });
    kalOpret(dag(3)); await V(900); briefFtfOpStoryVaelg('story'); await V(900); briefFtfStorytypeVaelg('Check-in'); await V(500); bsFlytLuk(); await V(1500);
    var tilbage = (IDEER || []).filter(function (x) { return x && !foer2[x.id] && x.status !== 'Arkiveret'; });
    T(tilbage.length === 0, 'Story lukket uden »Opret«: ' + tilbage.length + ' række(r) står tilbage (' + tilbage.map(function (x) { return '»' + (x.titel || '') + '« ' + (x.type || '-'); }).join(', ') + ')');
    /* lukkes arket på NAVNETRINNET (opslagets chip eller et skrevet navn) uden »Opret«, findes storyen heller ikke (1:1 22/12) */
    var dL = dag(6); await ideAdd({ titel: 'Opslag til lukkeprøven', type: 'Reel', soejle: '', status: 'Planlagt', dato: dL }); (IDEER || []).forEach(function (x) { if (x && x.titel === 'Opslag til lukkeprøven') x.id = 'sele-luk-' + Math.random().toString(36).slice(2); });
    await V(1500); var opL = (IDEER || []).find(function (x) { return x && x.titel === 'Opslag til lukkeprøven' && String(x.type || '') !== 'Story'; });
    tjekAuto('Opslaget til lukkeprøven (oprettet som Planlagt)', opL, (IDEER || []).filter(function (x) { return x && String(x.type || '') === 'Story' && x.brief && x.brief.storytype === 'Opbygning til deling' && opL && String(x.brief.forOpslag) === String(opL.id); }));
    var lukNavn = async function (hvordan) {
      var f4 = {}; (IDEER || []).forEach(function (x) { f4[x.id] = 1; });
      kalOpret(dL); await V(900); briefFtfOpStoryVaelg('story'); await V(700); briefFtfStorytypeVaelg('Opbygning til deling'); await V(300);
      if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'storytype') briefFtfNaeste(); await V(900);
      if (hvordan === 'chip') briefFtfStoryOpslag('Opslag til lukkeprøven'); else { briefFtfStoryNyt(); await V(200); FTF_TITEL = 'Skrevet navn uden Opret'; var f = document.getElementById('ftfTitel'); if (f) f.value = FTF_TITEL; }
      await V(500); bsFlytLuk(); await V(1500);
      var tb = (IDEER || []).filter(function (x) { return x && !f4[x.id] && x.status !== 'Arkiveret'; });
      T(tb.length === 0, 'Story lukket på navnetrinnet (' + hvordan + ') uden »Opret«: ' + tb.length + ' række(r) står tilbage (' + tb.map(function (x) { return '»' + (x.titel || '') + '« ' + (x.type || '-'); }).join(', ') + ')');
    };
    await lukNavn('chip'); await lukNavn('skrevet');
    /* Story → Tilbage → Opslag: det færdige opslag bærer intet fra storyen */
    var foer3 = {}; (IDEER || []).forEach(function (x) { foer3[x.id] = 1; });
    kalOpret(dag(4)); await V(900); briefFtfOpStoryVaelg('story'); await V(900); briefFtfStorytypeVaelg('Opbygning til deling'); await V(300); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'storytype') briefFtfNaeste(); await V(900); for (var tb3 = 0; tb3 < 4 && window.__FTF && window.__FTF.i > 0; tb3++) { briefFtfTilbage(); await V(500); }
    for (var s3 = 0; s3 < 8 && window.__FTF; s3++) { var F3 = window.__FTF, t3 = F3.trin[F3.i];
      if (t3 === 'opstory') briefFtfOpStoryVaelg('opslag');
      else if (t3 === 'format') { briefFtfFormatVaelg((FTF_FORMATER || ['Reel'])[0]); await V(300); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'format') briefFtfNaeste(); }
      else if (t3 === 'soejle') { var sj3 = soejleSort((strategyPillars || []).filter(function (x) { return !!soejleModel(x); })); if (sj3.length) briefSoejleArkVaelg(sj3[0].navn || sj3[0].name || sj3[0]); await V(200); if (window.__FTF && window.__FTF.trin[window.__FTF.i] === 'soejle') briefFtfNaeste(); }
      else if (t3 === 'titel') { FTF_TITEL = 'Opslag efter skift'; var f3 = document.getElementById('ftfTitel'); if (f3) f3.value = FTF_TITEL; briefFtfNaeste(); }
      else briefFtfNaeste();
      await V(900); }
    await V(1200);
    var ny3A = delNye((IDEER || []).filter(function (x) { return x && !foer3[x.id] && x.status !== 'Arkiveret'; })), ny3 = ny3A.egne, i3 = ny3[0] || {};
    tjekAuto('Story → Opslag', i3, ny3A.auto);
    T(ny3.length === 1, 'Story → Opslag: ' + ny3.length + ' nye rækker (skal være 1)');
    T(!String((i3.brief || {}).storytype || '').trim(), 'Story → Opslag: opslaget bærer storytypen »' + ((i3.brief || {}).storytype || '') + '«');
    T(String(i3.type || '') !== 'Story' && String(i3.soejle || '') !== 'Story' && !/^Story \d+$/.test(String(i3.titel || '')), 'Story → Opslag: opslaget bærer storyens felter (type »' + (i3.type || '') + '«, søjle »' + (i3.soejle || '') + '«, navn »' + (i3.titel || '') + '«)');
    try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE PLUSSTORY FEJL ' + B + ': ' + f); });
  console.log('SELE PLUSSTORY ' + (fejl.length ? 'FEJLET ' + fejl.length + ' ' + B : 'OK ' + B + ': ' + n + ' tjek — Story fra plusset gemmes som story, bundet til opslaget'));
}, 2500);
