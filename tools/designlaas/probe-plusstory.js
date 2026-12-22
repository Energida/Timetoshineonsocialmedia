/* PLUSSTORY (REN FEJL, Ida 22/12 ordret: »når jeg direkte på en konkret kalenderdag vælger opret story - kommer jeg ind på en brief som et opslag!!!!«).
   Plusset på en dag i kalenderen → »Story« → typen (Daglig check-in · Opbygning til deling med nyt navn) → Opret: der gemmes ÉT nyt indhold med type Story, søjlen »Story«,
   et navn, dagen og status Planlagt — aldrig et opslag uden navn og søjle. Modprøve: »Opslag« gemmer stadig et opslag (ikke Story). 390 og 1440, som kunde og som Ida hos kunden (#somkunde).
   Modprøvet: falder på live 3922 (typen tom), består med rettelsen. Prøvedata i selen, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    try { showTab(8); } catch (e) {} await V(800);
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
      var nye = (IDEER || []).filter(function (x) { return x && !foer[x.id] && x.status !== 'Arkiveret'; });
      T(nye.length === 1, navn + ': ' + nye.length + ' nye rækker (skal være 1)');
      var it = nye[0] || {};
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
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE PLUSSTORY FEJL ' + B + ': ' + f); });
  console.log('SELE PLUSSTORY ' + (fejl.length ? 'FEJLET ' + fejl.length + ' ' + B : 'OK ' + B + ': ' + n + ' tjek — Story fra plusset gemmes som story'));
}, 2500);
