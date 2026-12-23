/* FTFREDNING (REN FEJL 23/12, Le Chef efter NYTOPSLAG: svar må ikke gå tabt, hvis siden forlades eller genindlæses med guiden åben — samme regel som luk uden »Opret«):
   en genindlæsning/et lukket faneblad kalder aldrig bsFlytLuk, så kladdens svar forsvandt. Prøven: guiden fra plusset og fra dagens plus, svar + navn, siden skjules (pagehide) —
   intet er skrevet i basen endnu; så »genindlæses« appen (guiden og alle svar væk fra hukommelsen, refreshIdeer som ved opstart) → præcis ét opslag med navnet og svaret.
   Uden svar efterlades intet; synlig igen = redningen fjernes (guiden lever); en story fra plusset gemmes kun ved »Opret«. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); return ok; };
  var ark = function () { var m = document.getElementById('bsFlytMenu'); return m && getComputedStyle(m).display !== 'none' && m.querySelector('.ftf-ark') ? m : null; };
  var ins = 0;
  try { if (window.sb && sb.from) { var f0 = sb.from.bind(sb); sb.from = function (t) { var q = f0(t); if (t === 'content_ideer' && q && q.insert) { var i0 = q.insert.bind(q); q.insert = function () { ins++; return i0.apply(null, arguments); }; } return q; }; } } catch (e) {}
  var antal = function () { return (IDEER || []).length; };
  var trinNavn = function () { var F = window.__FTF; return F ? F.trin[F.i] : ''; };
  /* svar på trinnet, der står, og gå videre — til navnet */
  var svarOgVidere = async function () {
    var t = trinNavn(), m = ark(); if (!m) return false;
    if (t === 'titel') return true;
    if (t === 'postes') { try { var d = new Date(); d.setDate(d.getDate() + 3); var di = document.getElementById('ftfDato'); if (di && !di.value) di.value = huIso(d); if (!FTF_DATO) FTF_DATO = huIso(d); } catch (e) {} }   /* computerens datofelt læses ved Næste */
    else if (t === 'format') { var r = [].find.call(m.querySelectorAll('button, .ark-chip'), function (x) { return /^(Reel|Karrusel|Opslag)$/.test((x.textContent || '').trim()) && x.getClientRects().length; }); if (r) r.click(); else if (!FTF_FORMAT) FTF_FORMAT = 'Reel'; }
    else if (t === 'soejle') { var sj = m.querySelector('.sa-chips .ark-chip'); if (sj) sj.click(); if (!SOEJLE_ARK_VALG) SOEJLE_ARK_VALG = '__ingen'; }
    else if (t === 'hvad') { FTF_HVAD = 'opslag'; }
    else if (t === 'opstory') { FTF_OPSTORY = 'opslag'; }
    await V(350); if (trinNavn() === t && ark()) { briefFtfNaeste(); await V(800); }
    return !!ark();
  };
  var luk = async function () { var m = ark(); var k = m && [].find.call(m.querySelectorAll('.ark-luk, .ark-kryds, [aria-label="Luk"]'), function (x) { return x.getClientRects().length; }); if (k) k.click(); else bsFlytLuk(); await V(1200); if (ark()) { bsFlytLuk(); await V(800); } };
  var nulstil = function () { var m = document.getElementById('bsFlytMenu'); if (m) m.style.display = 'none'; window.__FTF = null; window.__SOEJLE_ARK_IT = null; window.__FTF_NY = null;
    try { FTF_HVAD = ''; FTF_FORMAT = ''; SOEJLE_ARK_VALG = ''; SOEJLE_ARK_MG = ''; FTF_TITEL = ''; FTF_DATO = ''; FTF_TID = ''; FTF_PLATFORM = []; FTF_STORYTYPE = ''; FTF_OPSTORY = ''; } catch (e) {}
    window.__KLADDE_START = null; window.__FTF_RED_TJEKKET = false; };
  var genindlaes = async function () { nulstil(); try { await refreshIdeer(); } catch (e) {} await V(3500); };
  var redning = function () { try { return Object.keys(localStorage).some(function (k) { return /ftf_redning/.test(k) && localStorage.getItem(k); }); } catch (e) { return false; } };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    var d = new Date(); d.setDate(d.getDate() + 2); var iso = huIso(d);
    var veje = [['»Nyt opslag« fra plusset', function () { try { PLUS_ARK_DATO = null; } catch (e) {} plusArkVaelg('opslag'); }], ['dagens plus i kalenderen', function () { showTab(8); kalOpret(iso); }]];
    for (var w = 0; w < veje.length; w++) {
      var navn = veje[w][0];
      /* A: svar + navn, siden forlades → genindlæst: ét opslag med navnet og svaret */
      showTab(3); await V(900); var a0 = antal(), i0 = ins, foerIds = (IDEER || []).map(function (y) { return String(y && y.id); });
      veje[w][1](); await V(1800);
      T(!!ark(), navn + ': guiden åbnede ikke — prøven måler ikke det, den skal');
      var t1 = trinNavn();
      for (var s2 = 0; s2 < 6 && ark() && trinNavn() !== 'titel'; s2++) await svarOgVidere();
      var f2 = ark() && ark().querySelector('#ftfTitel');
      T(!!f2, navn + ': guiden nåede ikke navnet');
      var nv = 'FR forladt ' + w + ' ' + B;
      if (f2) { f2.value = nv; f2.dispatchEvent(new Event('input', { bubbles: true })); await V(200); }
      window.dispatchEvent(new Event('pagehide')); await V(300);
      T(antal() === a0 && ins === i0, navn + ': opslaget blev skrevet i basen, da siden blev forladt (det skal først ske ved næste åbning)');
      await genindlaes();
      var ny = (IDEER || []).filter(function (y) { return y && foerIds.indexOf(String(y.id)) < 0 && !/^story$/i.test(String(y.type || '')); });
      T(ny.length === 1, navn + ': siden forladt med navn og svar i guiden — efter genindlæsning er der ' + ny.length + ' opslag (skal være 1: svarene må ikke gå tabt)');
      if (ny[0]) { T(ny[0].titel === nv, navn + ': det gemte opslag har ikke navnet (»' + ny[0].titel + '«)'); T(!/^kl\d/.test(String(ny[0].id)), navn + ': det gemte opslag har kladdens lokale id');
        if (t1 === 'format') T(/^(Reel|Karrusel|Opslag)$/.test(String(ny[0].type || '')), navn + ': svaret på »format« blev ikke gemt (type »' + ny[0].type + '«)');
        if (w === 1) T(String(ny[0].dato || '') === iso, navn + ': det gemte opslag står ikke på dagen'); }
      T(!redning(), navn + ': redningen ligger stadig på telefonen efter den er gemt (så kommer opslaget to gange)');
      var i2 = ins; await genindlaes();
      T(ins === i2, navn + ': endnu en genindlæsning skrev opslaget igen (' + (ins - i2) + ' INSERT)');   /* selens base husker ikke indsatte rækker, så der tælles skrivninger */
      /* B: ingen svar, siden forlades → intet efterlades */
      a0 = antal(); i0 = ins; showTab(3); await V(600);
      veje[w][1](); await V(1800);
      window.dispatchEvent(new Event('pagehide')); await V(300);
      T(!redning(), navn + ': guiden uden svar blev lagt på telefonen');
      await genindlaes();
      T(antal() === a0 && ins === i0, navn + ': siden forladt uden svar efterlod ' + (antal() - a0) + ' opslag');
      /* C: siden skjules og bliver synlig igen (guiden lever) → redningen fjernes, intet gemmes to gange */
      a0 = antal(); i0 = ins; showTab(3); await V(600);
      veje[w][1](); await V(1800); await svarOgVidere();
      window.dispatchEvent(new Event('pagehide')); await V(200);
      T(redning(), navn + ': et svar i guiden blev ikke lagt på telefonen, da siden blev forladt');
      document.dispatchEvent(new Event('visibilitychange')); await V(200);
      T(!redning(), navn + ': redningen blev liggende, da siden blev synlig igen (guiden er stadig åben)');
      var m3 = ark(); if (m3) { try { bsFlytLuk(); } catch (e) {} await V(1500); }
    }
    /* E (1:1 afvigelse 2): siden skjules/forlades under opstarten, før redningen er genskabt → en side må kun rydde en redning, den selv har lagt */
    var navnetTil = async function (nv) { showTab(3); await V(600); try { PLUS_ARK_DATO = null; } catch (e) {} plusArkVaelg('opslag'); await V(1800);
      for (var s5 = 0; s5 < 6 && ark() && trinNavn() !== 'titel'; s5++) await svarOgVidere();
      var f5 = ark() && ark().querySelector('#ftfTitel'); if (f5) { f5.value = nv; f5.dispatchEvent(new Event('input', { bubbles: true })); await V(200); } return !!f5; };
    var tilfoejet = {}; try { var ia0 = window.ideAdd; window.ideAdd = function (r) { try { if (r && r.titel && !/^story$/i.test(String(r.type || ''))) tilfoejet[r.titel] = (tilfoejet[r.titel] || 0) + 1; } catch (e) {} return ia0.apply(this, arguments); }; } catch (e) {}
    var medNavn = function (nv) { return tilfoejet[nv] || 0; };   /* gemninger af opslaget med navnet (selens base husker ikke indsatte rækker ved genindlæsning) */
    var nv5 = 'FR opstart ' + B; T(await navnetTil(nv5), 'opstart: guiden nåede ikke navnet');
    window.dispatchEvent(new Event('pagehide')); await V(200);
    nulstil(); window.__FTF_RED_EGEN = false;   /* en ny side: redningen er lagt af siden før */
    window.dispatchEvent(new Event('pagehide')); document.dispatchEvent(new Event('visibilitychange')); await V(200);
    T(redning(), 'opstart: siden blev skjult/synlig før genskabet, og redningen blev slettet (svarene er tabt)');
    await genindlaes();
    T(medNavn(nv5) === 1, 'opstart: efter genindlæsningen er der ' + medNavn(nv5) + ' opslag med navnet (skal være 1)');
    /* F (1:1 afvigelse 1): to faneblade — fane 2 gemmer redningen, fane 1 har stadig guiden åben → hverken synlig igen, luk eller »Opret« gemmer den igen */
    var nv6 = 'FR to faner ' + B; T(await navnetTil(nv6), 'to faner: guiden nåede ikke navnet');
    var m6 = document.getElementById('bsFlytMenu'), disp6 = m6 ? m6.style.display : '', F6 = window.__FTF, it6 = window.__SOEJLE_ARK_IT, tit6 = FTF_TITEL, fmt6 = FTF_FORMAT, hv6 = FTF_HVAD, sj6 = SOEJLE_ARK_VALG;
    window.dispatchEvent(new Event('pagehide')); await V(200);
    await genindlaes();   /* fane 2 åbner og gemmer redningen */
    T(medNavn(nv6) === 1, 'to faner: fane 2 gemte ikke redningen (' + medNavn(nv6) + ' opslag med navnet)');
    var tilFane1 = function () { if (m6) m6.style.display = disp6 || 'block'; window.__FTF = F6; window.__SOEJLE_ARK_IT = it6; FTF_TITEL = tit6; FTF_FORMAT = fmt6; FTF_HVAD = hv6; SOEJLE_ARK_VALG = sj6; };
    tilFane1(); document.dispatchEvent(new Event('visibilitychange')); await V(1500);
    T(!ark(), 'to faner: fane 1 kom frem igen, men guiden med den gemte kladde står stadig åben');
    tilFane1(); try { bsFlytLuk(); } catch (e) {} await V(1500); if (ark()) { try { bsFlytLuk(); } catch (e) {} await V(800); }
    tilFane1(); try { await briefSoejleArkStart(it6.id); } catch (e) {} await V(1500); if (ark()) { try { bsFlytLuk(); } catch (e) {} await V(800); }
    T(medNavn(nv6) === 1, 'to faner: fane 1 gemte opslaget igen (' + medNavn(nv6) + ' opslag med navnet — det kommer to gange)');
    /* D: en ny story fra plusset gemmes stadig kun ved »Opret« (Idas regel 4/11) */
    await V(2500); var st = function () { return (IDEER || []).filter(function (y) { return y && (/^story$/i.test(String(y.type || '')) || /^story$/i.test(String(y.brief && y.brief.format || ''))); }).length; }; var a4 = st(); showTab(3); await V(600);
    try { PLUS_ARK_DATO = null; plusArkVaelg('story'); } catch (e) {} await V(1800);
    if (ark()) { FTF_OPSTORY = 'story'; window.dispatchEvent(new Event('pagehide')); await V(200); T(!redning(), 'en ny story fra plusset blev lagt på telefonen'); await genindlaes(); T(st() === a4, 'en ny story fra plusset blev gemt uden »Opret« (' + (st() - a4) + ' nye stories)'); }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE FTFREDNING ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') : 'OK ' + n + ' ' + B + ': svarene i guiden overlever, at siden forlades'));
}, 3000);
