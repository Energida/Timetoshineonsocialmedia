/* NYTOPSLAG (REN FEJL, UX-trådens mobil-runde 23/12, fund 1 · Le Chefs afgørelse »Opret først ved Opret«): »Nyt opslag« skrev opslaget i basen, før guidens første trin, så »Uden titel · Planlagt« stod på Hjem under guiden
   og blev liggende, når guiden blev lukket. Prøven går plussets »Nyt opslag« (uden dato) og dagens plus i kalenderen (med dato): mens guiden står, og efter den er lukket på trin 2 (med krydset/Annullér, ellers bsFlytLuk),
   er der intet nyt opslag i IDEER og ingen INSERT i content_ideer; lukkes den uden svar, efterlades intet, men lukkes den efter et svar eller med et navn, gemmes præcis ét opslag med svarene (Le Chef 23/12: kundens svar går aldrig tabt); går man hele vejen til »Opret«, kommer der præcis ét, med navnet og dagen. Selens egne data; intet rører rigtige data. */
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
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    var d = new Date(); d.setDate(d.getDate() + 2); var iso = huIso(d);
    var veje = [['»Nyt opslag« fra plusset', function () { try { PLUS_ARK_DATO = null; } catch (e) {} plusArkVaelg('opslag'); }], ['dagens plus i kalenderen', function () { showTab(8); kalOpret(iso); }]];
    for (var w = 0; w < veje.length; w++) {
      var navn = veje[w][0];
      /* 1: åbn guiden — intet må findes endnu */
      showTab(3); await V(900); var a0 = antal(), i0 = ins;
      veje[w][1](); await V(1800);
      T(!!ark(), navn + ': guiden åbnede ikke — prøven måler ikke det, den skal');
      T(antal() === a0 && ins === i0, navn + ': opslaget er oprettet, mens guiden står på trin 1 (' + (antal() - a0) + ' nye i listen, ' + (ins - i0) + ' INSERT)');
      /* 2a: luk på trin 1 uden et svar — intet efterlades */
      await luk();
      T(!ark(), navn + ': guiden lukkede ikke');
      T(antal() === a0 && ins === i0, navn + ': guiden lukket uden svar efterlod ' + (antal() - a0) + ' nye i listen, ' + (ins - i0) + ' INSERT');
      T(!(IDEER || []).some(function (x) { return x && /^kl\d/.test(String(x.id)); }), navn + ': en kladde står i listen efter lukning');
      /* 2b: ét svar og Næste — mens guiden står, findes intet; lukkes den, gemmes opslaget med svaret (Le Chef 23/12: kundens svar går aldrig tabt) */
      var foerIds = (IDEER || []).map(function (y) { return String(y && y.id); });
      veje[w][1](); await V(1800); var t1 = trinNavn();
      await svarOgVidere();
      T(!!ark(), navn + ': guiden stod ikke på trin 2');
      T(antal() === a0 && ins === i0, navn + ': opslaget er oprettet efter trin 1, mens guiden står (' + (antal() - a0) + ' nye, ' + (ins - i0) + ' INSERT)');
      await luk(); await V(1500);
      var ny2 = (IDEER || []).filter(function (y) { return y && foerIds.indexOf(String(y.id)) < 0 && !/^story$/i.test(String(y.type || '')); });
      T(!ark(), navn + ': guiden lukkede ikke (efter svar)');
      T(ny2.length === 1, navn + ': guiden lukket efter et svar (»' + t1 + '«) gemte ' + ny2.length + ' opslag (skal være 1 — svaret må ikke gå tabt)');
      T(ins - i0 >= 1 || !window.sb, navn + ': guiden lukket efter et svar gav ingen INSERT');
      if (ny2[0]) { T(!/^kl\d/.test(String(ny2[0].id)), navn + ': det gemte opslag har kladdens lokale id');
        if (t1 === 'format') T(/^(Reel|Karrusel|Opslag)$/.test(String(ny2[0].type || '')), navn + ': svaret på »format« blev ikke gemt (type »' + ny2[0].type + '«)');
        if (w === 1) T(String(ny2[0].dato || '') === iso, navn + ': det gemte opslag står ikke på dagen'); }
      T(!(IDEER || []).some(function (x) { return x && /^kl\d/.test(String(x.id)); }), navn + ': en kladde står i listen efter lukning med svar');
      /* 2c: hele vejen til navnet, skriv det, og luk uden »Opret« — opslaget gemmes med navnet */
      a0 = antal(); i0 = ins;
      veje[w][1](); await V(1800);
      for (var s2 = 0; s2 < 6 && ark() && trinNavn() !== 'titel'; s2++) await svarOgVidere();
      var f2 = ark() && ark().querySelector('#ftfTitel');
      T(!!f2, navn + ': guiden nåede ikke navnet (luk med navn)');
      if (f2) { var nv2 = 'NO lukket ' + w + ' ' + B; f2.value = nv2; f2.dispatchEvent(new Event('input', { bubbles: true })); await V(200);
        await luk(); await V(1500);
        var x2 = (IDEER || []).filter(function (y) { return y && y.titel === nv2 && !/^story$/i.test(String(y.type || '')); });
        T(x2.length === 1, navn + ': navnet skrevet og guiden lukket uden »Opret« gemte ' + x2.length + ' opslag med navnet (skal være 1)'); }
      /* 2d (kun plusset): et navn skrevet i plussets felt, og guiden lukkes uden svar — opslaget gemmes med navnet (1:1 23/12) */
      if (w === 0) { a0 = antal(); i0 = ins;
        var tf = document.getElementById('toemTekst'), nv3 = 'NO plusnavn ' + B;
        if (tf) { tf.value = nv3; } else { var tf2 = document.createElement('textarea'); tf2.id = 'toemTekst'; tf2.style.display = 'none'; tf2.value = nv3; document.body.appendChild(tf2); }
        veje[w][1](); await V(1800); try { var tfx = document.getElementById('toemTekst'); if (tfx && !tfx.isConnected) {} } catch (e) {}
        T(!!ark(), navn + ': guiden åbnede ikke (navn fra plusset)');
        await luk(); await V(1500);
        var x3 = (IDEER || []).filter(function (y) { return y && y.titel === nv3 && !/^story$/i.test(String(y.type || '')); });
        T(x3.length === 1, navn + ': navnet skrevet i plusset og guiden lukket uden svar gemte ' + x3.length + ' opslag med navnet (skal være 1)');
        if (x3[0]) T(!x3[0].dato && x3[0].status !== 'Planlagt', navn + ': kun navnet var givet, men opslaget fik datoen ' + x3[0].dato + ' (' + x3[0].status + ') — hjulets dag er ikke et svar');
        try { var tfy = document.getElementById('toemTekst'); if (tfy) tfy.value = ''; } catch (e) {}
      }
      /* 2f (computeren, plusset): et tidspunkt valgt på »Hvornår« uden Næste er et svar — opslaget gemmes med tiden og uden dag (efterkontrol 2, 23/12) */
      if (w === 0 && B > 760) { var foerIds3 = (IDEER || []).map(function (y) { return String(y && y.id); });
        veje[w][1](); await V(1800);
        for (var s3 = 0; s3 < 6 && ark() && trinNavn() !== 'postes' && trinNavn() !== 'titel'; s3++) await svarOgVidere();
        if (T(trinNavn() === 'postes', navn + ': guiden nåede ikke »Hvornår« (står på »' + trinNavn() + '«)')) {
          briefFtfTidVaelg('07:00'); await V(400); await luk(); await V(1500);
          var x5 = (IDEER || []).filter(function (y) { return y && foerIds3.indexOf(String(y.id)) < 0 && !/^story$/i.test(String(y.type || '')); });
          T(x5.length === 1 && x5[0].brief && x5[0].brief.tid === '07:00', navn + ': tidspunktet valgt på »Hvornår« uden Næste gik tabt (' + x5.length + ' opslag, tid ' + (x5[0] && x5[0].brief ? x5[0].brief.tid : '-') + ')');
          if (x5[0]) T(!x5[0].dato, navn + ': kun tiden var valgt, men opslaget fik dagen ' + x5[0].dato);
        } else { try { bsFlytLuk(); } catch (e) {} await V(600); }
      }
      /* 2e: gemningen fejler ved lukning — guiden står igen med svarene, og intet er tabt */
      a0 = antal(); i0 = ins;
      var foerIds2 = (IDEER || []).map(function (y) { return String(y && y.id); });
      veje[w][1](); await V(1800); var t2 = trinNavn(); await svarOgVidere(); var trinFoer = trinNavn(), plusFoer = FTF_FRA_PLUS, iFoer = window.__FTF ? window.__FTF.i : -1;
      var ia0 = ideAdd; ideAdd = async function () { return null; };
      await luk(); await V(1200);
      T(!!ark(), navn + ': gemningen fejlede ved lukning, og guiden står ikke igen — svarene er tabt');
      T(!!ark() && /^kl\d/.test(String((window.__SOEJLE_ARK_IT || {}).id)), navn + ': guiden står igen, men ikke med kladden');
      T(!ark() || (trinNavn() === trinFoer && FTF_FRA_PLUS === plusFoer), navn + ': guiden kom igen, men ikke som kunden forlod den (trin »' + trinNavn() + '« mod »' + trinFoer + '«, fra plusset ' + FTF_FRA_PLUS + ' mod ' + plusFoer + ')');
      ideAdd = ia0;
      if (ark()) { await luk(); await V(1500); }
      var ny4 = (IDEER || []).filter(function (y) { return y && foerIds2.indexOf(String(y.id)) < 0 && !/^story$/i.test(String(y.type || '')); });
      T(ny4.length === 1, navn + ': efter den fejlede gemning gav anden lukning ' + ny4.length + ' opslag (skal være 1)');
      if (ny4[0] && t2 === 'format') T(/^(Reel|Karrusel|Opslag)$/.test(String(ny4[0].type || '')), navn + ': svaret på »format« gik tabt i den fejlede gemning');
      a0 = antal(); i0 = ins;
      /* 3: hele vejen til »Opret« — præcis ét */
      veje[w][1](); await V(1800);
      for (var s = 0; s < 6 && ark() && trinNavn() !== 'titel'; s++) await svarOgVidere();
      var f = ark() && ark().querySelector('#ftfTitel');
      T(!!f, navn + ': guiden nåede ikke »Giv opslaget et navn« (står på »' + trinNavn() + '«, trin: ' + (window.__FTF ? window.__FTF.trin.join('/') : 'ingen guide') + ')');
      if (f) {
        var nv = 'NO prøve ' + w + ' ' + B; f.value = nv; f.dispatchEvent(new Event('input', { bubbles: true })); FTF_TITEL = nv; await V(200);
        T(antal() === a0 && ins === i0, navn + ': opslaget findes før »Opret« (' + (ins - i0) + ' INSERT)');
        briefFtfNaeste(); await V(3000);
        var x = (IDEER || []).filter(function (y) { return y && y.titel === nv && !/^story$/i.test(String(y.type || '')); });   /* opslagets egen delingsstory (DELINGALLE) har samme navn */
        T(x.length === 1, navn + ': »Opret« gav ' + x.length + ' opslag med navnet (skal være 1)');
        T(ins - i0 === 1 || !window.sb, navn + ': »Opret« gav ' + (ins - i0) + ' INSERT (skal være 1)');
        if (x[0]) { T(!/^kl\d/.test(String(x[0].id)), navn + ': opslaget har stadig kladdens lokale id'); if (w === 1) T(String(x[0].dato || '') === iso, navn + ': opslaget står ikke på dagen (' + x[0].dato + ' ≠ ' + iso + ')'); }
      }
      try { bsFlytLuk(); } catch (e) {} await V(600);
    }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE NYTOPSLAG ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE NYTOPSLAG FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': et nyt opslag findes først ved »Opret«'));
}, 0);
