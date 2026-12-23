/* NAVN90 (REN FEJL, UX-trådens mobil-runde 23/12, fund 2): navnet, kunden selv skriver, blev klippet tavst ved 90 tegn midt i et ord, og det klippede navn blev gemt.
   Som kunde på 390 og 1440: guidens »Giv opslaget et navn« har ingen grænse, og et navn på 140 tegn gemmes helt ved »Opret«; briefens titelfelter (bfTitelFelt, ssTitelFelt) har ingen grænse, og ssTitelGem gemmer hele navnet. Selens egne data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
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
  var LANG = 'Sådan planlægger du en hel måned med indhold på én eftermiddag uden at gå i stå undervejs — trin for trin med eksemplerne fra kunderne ' + B;
  var graense = function (f) { return f && f.hasAttribute('maxlength') && f.maxLength > 0 && f.maxLength < 1000 ? f.maxLength : 0; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    T(LANG.length > 120, 'prøvens navn er for kort');
    var d = new Date(); d.setDate(d.getDate() + 2); var iso = huIso(d);
    showTab(8); await V(900); kalOpret(iso); await V(1800);
    for (var s = 0; s < 6 && ark() && trinNavn() !== 'titel'; s++) await svarOgVidere();
    var f = ark() && ark().querySelector('#ftfTitel');
    T(!!f, 'guiden nåede ikke »Giv opslaget et navn« — prøven måler ikke det, den skal');
    if (f) {
      T(!graense(f), 'guidens navnefelt har en grænse på ' + graense(f) + ' tegn');
      f.value = LANG; f.dispatchEvent(new Event('input', { bubbles: true })); FTF_TITEL = f.value; await V(200);
      briefFtfNaeste(); await V(3500);
      var x = (IDEER || []).filter(function (y) { return y && !/^story$/i.test(String(y.type || '')) && String(y.titel || '').indexOf('Sådan planlægger du en hel måned') === 0; }).pop();
      T(!!x, '»Opret« gav intet opslag med navnet');
      if (x) T(x.titel === LANG, 'navnet blev gemt med ' + String(x.titel).length + ' af ' + LANG.length + ' tegn: »…' + String(x.titel).slice(-20) + '«');
      /* briefens titelfelter */
      if (x) { try { bsFlytLuk(); } catch (e) {} await V(400); try { openBriefSide(x.id); } catch (e) {} await V(2200);
        ['bfTitelFelt', 'ssTitelFelt'].forEach(function (id) { var e = document.getElementById(id); if (e) T(!graense(e), 'briefens felt #' + id + ' har en grænse på ' + graense(e) + ' tegn'); });
        var L2 = LANG + ' og lidt mere'; try { BRIEF_ID = x.id; ssTitelGem(L2, true); } catch (e) {} await V(600);
        T(x.titel === L2, 'briefens titel (ssTitelGem) gemte ' + String(x.titel).length + ' af ' + L2.length + ' tegn'); }
    }
    /* 1:1 23/12: de fire andre steder, kunden selv skriver navnet */
    try { bsFlytLuk(); } catch (e) {} await V(400);
    var mal = (IDEER || []).find(function (y) { return y && !/^story$/i.test(String(y.type || '')) && y.status !== 'Arkiveret'; });
    T(!!mal, 'intet opslag at omdøbe — prøven måler ikke omdøb');
    if (mal) { var L3 = LANG + ' omdøbt'; var fo = document.createElement('input'); fo.id = 'ibOmdoebFelt'; fo.value = L3; document.body.appendChild(fo);
      try { await ibIdeOmdoebGem(mal.id); } catch (e) {} fo.remove(); await V(400);
      T(mal.titel === storStart(L3), 'Idébankens omdøb gemte ' + String(mal.titel).length + ' af ' + L3.length + ' tegn'); }
    var L4 = LANG + ' ny idé', ft = document.createElement('input'); ft.id = 'arkTitel'; ft.value = L4; document.body.appendChild(ft);
    try { await kundeArkGem('Tekst til idéen', 'ide'); } catch (e) {} try { ft.remove(); } catch (e) {} await V(800);
    var y4 = (IDEER || []).find(function (y) { return y && y !== mal && /ny idé$|^Sådan planlægger du en hel måned med indhold på én eftermiddag uden at gå i stå undervejs$/i.test(String(y.titel || '')) && String(y.titel || '').indexOf(L4.slice(0, 30)) === 0; }) || (IDEER || []).find(function (y) { return y && y !== mal && String(y.titel || '').indexOf(L4.slice(0, 30)) === 0 && String(y.titel || '').indexOf(' omdøbt') < 0 && String(y.titel || '').indexOf(' fra plusset') < 0 && y.titel !== LANG; });
    T(!!y4, '»Ny idé« med eget navn gav ingen idé');
    if (y4) T(y4.titel === storStart(L4), '»Ny idé« gemte navnet med ' + String(y4.titel).length + ' af ' + L4.length + ' tegn');
    try { bsFlytLuk(); } catch (e) {} await V(400);
    var L5 = LANG + ' fra plusset'; try { window.__FTF_FRA_PLUS = true; await opretOpslag(iso, '', undefined, L5); } catch (e) {} await V(1500);
    var k5 = window.__SOEJLE_ARK_IT, y5 = (k5 && / fra plusset$/.test(String(k5.titel || '')) || (k5 && String(k5.titel || '').length && String(k5.titel).indexOf(L5.slice(0, 30)) === 0 && k5 !== mal)) ? k5 : (IDEER || []).find(function (y) { return y && y !== mal && y !== y4 && String(y.titel || '').indexOf(L5.slice(0, 30)) === 0 && y.titel !== LANG; });
    T(!!y5, 'plussets felt: opslaget fik ikke navnet fra feltet');
    if (y5) T(y5.titel === storStart(L5), 'plussets felt gav navnet ' + String(y5.titel).length + ' af ' + L5.length + ' tegn');
    try { bsFlytLuk(); } catch (e) {} await V(600);
    var hs = document.createElement('div'); try { hs.innerHTML = ssTitelHtml(); } catch (e) { hs.innerHTML = ''; } var sf = hs.querySelector('#ssTitelFelt');
    T(!!sf, 'storyens titelfelt (ssTitelHtml) blev ikke tegnet — prøven måler det ikke');
    if (sf) T(!graense(sf), 'storyens titelfelt har en grænse på ' + graense(sf) + ' tegn');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  try { bsFlytLuk(); } catch (e) {}
  console.log('SELE NAVN90 ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE NAVN90 FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': navnet klippes aldrig'));
}, 0);
