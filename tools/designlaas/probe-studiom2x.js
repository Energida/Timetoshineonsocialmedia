/* STUDIOM2X (15/12, ved tændingen af M2X — Idas klik »Ja, læg det ud« kl. 08.0x på 2.5–2.8): STUDIO = KUNDEN I 2.5–2.8, 1:1 (Ida 9/12: »Der skal være én kilde« · 14/12: »JEg skal kunne rette i alt« ·
   »Preview skal være 1:1«). Hver tekstnøgle får en prøverettelse; kundens sider tegnes i hver tilstand (udfyldt, tom, uden kontoudtog) med kundens egen kode, og
   A · hver tekst, kunden ser på en side, har en blyant i Studio (data-felt) · B · Studio har ingen blyant ved en tekst, kunden aldrig ser · C · en rettelse i Studios felt står hos kunden ·
   D · Studio har lige så mange sider som kunden (forside + kundens sider + »gennemført«) · E · kundens svar ligger urørt. M2X tændt, som kunde; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    M2X_TAENDT = true;
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var glSvar = JSON.stringify(KURSUS_SVAR);
    var brug = function (h) { ll.forEach(function (x, i) { x.titel = glT[i]; }); h.forEach(function (t, i) { ll[i].titel = TT[t]; }); oevelserFlet(); };
    var d1 = rdPlus(rdIdag(), -1);
    var saet = function (t, o) { var l = rdLek(t); if (!l) return; KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; if (o === null) delete KURSUS_SVAR[l.id][ovNoegle(l, 0)]; else KURSUS_SVAR[l.id][ovNoegle(l, 0)] = JSON.stringify(o); };
    var KONTO = { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', s: 'tid', f: 'r' }, { id: 'a2', d: d1, t: 'Gåtur', fra: 780, til: 840, tid: '13.00–14.00', s: 'tid' }] };
    var TILST = {
      aendre: [['udfyldt', { synlig: KONTO, farve: { f: { a1: { f: 'r' } } }, aendre: { valgt: 'a1', akt: 'Stod i butikken', hvad: 'h', aendring: 'a' } }], ['intet valgt', { synlig: KONTO, farve: { f: { a1: { f: 'r' } } }, aendre: {} }],
        ['uden aktiviteter', { synlig: { dage: [d1], p: [] }, farve: {}, aendre: {} }], ['uden kontoudtog', { synlig: null, farve: null, aendre: {} }]],
      usynlig: [['udfyldt', { usynlig: { refl: 'r' } }], ['tom', { usynlig: {} }]],
      vedantager: [['udfyldt', { vedantager: { tanke: 'Jeg er bagud', ved: 'v', antager: 'a', fair: 'f' } }], ['tom', { vedantager: {} }]],
      kontrol: [['med tanke fra 2.7', { vedantager: { tanke: 'Jeg er bagud' }, kontrol: { kontrol: 'k' } }], ['uden tanke fra 2.7', { vedantager: {}, kontrol: {} }]] };
    var hold = { aendre: ['synlig', 'farve', 'aendre', 'usynlig'], usynlig: ['synlig', 'farve', 'aendre', 'usynlig'], vedantager: ['synlig', 'vedantager', 'kontrol', 'usynlig'], kontrol: ['synlig', 'vedantager', 'kontrol', 'usynlig'] };
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:800px;opacity:0'; document.body.appendChild(box);
    var MK = function (t, k) { return 'ÆÆ' + t + '·' + k + 'ÆÆ'; }, MRE = /ÆÆ(\w+)·(\w+)ÆÆ/g;
    for (var t of ['aendre', 'usynlig', 'vedantager', 'kontrol']) {
      brug(hold[t]); var l = rdLek(t); if (!l) { fejl.push(t + ': lektionen findes ikke'); continue; }
      var gl = l.ovelse[0], foerSvar = JSON.stringify(KURSUS_SVAR);
      /* kundens sider i hver tilstand (en første tegning henter nøgler, der kun findes med M2X) */
      var tegnKunde = function (mk) { var ud = {}, nS = 0;
        TILST[t].forEach(function (ts) { Object.keys(ts[1]).forEach(function (k) { saet(k, ts[1][k]); });
          var glK = kontoHent; if (ts[1].synlig === null) kontoHent = function () { return { dage: [], p: [] }; };
          try { for (var i = 0; i < 9; i++) { var glS = Object.assign({}, RD_SIDE); RD_PAGER_STUDIO = true; RD_SIDE[t] = i; var h = '';
              try { var sv = ((KURSUS_SVAR[l.id] || {})[ovNoegle(l, 0)]) || ''; h = redskabHtml(l.ovelse[0], sv, 0); } finally { RD_PAGER_STUDIO = false; }
              var N = RD_SIDE_N[t] || 1; RD_SIDE = glS; if (ts[0] === TILST[t][0][0]) nS = Math.max(nS, N);
              var m; MRE.lastIndex = 0; while ((m = MRE.exec(h))) ud[m[2]] = (ud[m[2]] || []).concat([ts[0] + ' side ' + (i + 1)]);
              if (i >= N - 1) break; } } finally { kontoHent = glK; } });
        return { noegler: ud, sider: nS }; };
      tegnKunde(false);
      var keys = (RD_TEKST[t] || []).map(function (e) { return e[0]; }).filter(function (k) { return k === 'refl' || String(rdTStd(t, k) || rdRetV(gl, t, k) || '').trim(); }), mk = { type: t };   /* kun tekster, der findes (en tom afslutning står hverken hos kunden eller i Studio); 2.6's »refl« står altid — som pladsholder, til Ida skriver sin tekst */ keys.forEach(function (k) { mk['ret_' + k] = MK(t, k); });
      l.ovelse[0] = rdOvMedRet(t, [Object.assign({}, gl, mk)]);
      var K = tegnKunde(true);
      try { if (afrundTil() && AFRUND_TYPER.indexOf(t) > -1) K.noegler.afr = ['afrundingssiden'];   /* AFRUND (15/12): afrundingens tekst står hos kunden på afrundingssiden efter opgaven, ikke i redskabet */ } catch (e) {}
      /* Studio: forsiden, kundens sider, »gennemført« */
      l.ovelse[0] = gl; KURSUS_SVAR = JSON.parse(foerSvar);
      KBU.lekId = l.id; KBU.oev = null; KBU.wySide = 0; kbuOpgTegn();
      var S = {}, sS = 0;
      for (var w = 1; w < 12; w++) { KBU.wySide = w; kbuOpgTegn(); var el = document.getElementById('kbuOpg'); if (KBU.wySide !== w) break; sS = w;
        [].forEach.call(el.querySelectorAll('[data-felt^="ret_"]'), function (f) { var k = f.getAttribute('data-felt').slice(4); S[k] = (S[k] || []).concat(['side ' + w]); }); }
      /* D · siderne (Studio: forside + kundens sider + gennemført) */
      tjek(sS - 1 === K.sider, t + ': Studio har ' + (sS - 1) + ' af kundens sider, kunden har ' + K.sider);
      /* A · hver tekst kunden ser, har en blyant */
      Object.keys(K.noegler).forEach(function (k) { tjek(!!S[k], t + ': »' + k + '« står hos kunden (' + K.noegler[k][0] + ') men har ingen blyant i Studio'); });
      /* B · ingen blyant ved en tekst, kunden aldrig ser */
      Object.keys(S).forEach(function (k) { if (k === 'spm' || /^(kn|ui|f)_|^ovs\d/.test(k)) return;   /* knapperne og mærkerne (M2BLYANT 15/12) står uden for redskabets egen tegning; M2BLYANT måler dem hos kunden */ tjek(!!K.noegler[k], t + ': Studio har en blyant ved »' + k + '« (' + S[k][0] + '), som kunden aldrig ser'); });
      /* C · en rettelse i Studios felt står hos kunden */
      var kk = Object.keys(K.noegler).filter(function (k) { return S[k]; })[0];
      if (kk) { KBU.wySide = 1; kbuOpgTegn(); var fe = null; for (var w2 = 1; w2 <= sS && !fe; w2++) { KBU.wySide = w2; kbuOpgTegn(); fe = document.querySelector('#kbuOpg [data-felt="ret_' + kk + '"]'); }
        if (fe) { fe.textContent = 'Rettet i Studio ' + t; try { kbuSpmDirekte(fe, 0, 'ret_' + kk); } catch (e) {}
          var it = (KBU.oev && KBU.oev.spm || []).find(function (x) { return x && x.type === t; }); tjek(!!it && it['ret_' + kk] === 'Rettet i Studio ' + t, t + ': Studio gemmer ikke rettelsen af ' + kk);
          if (it) { l.ovelse[0] = rdOvMedRet(t, [it]); var hh = ''; TILST[t].forEach(function (ts) { Object.keys(ts[1]).forEach(function (k) { saet(k, ts[1][k]); }); var glK2 = kontoHent; if (ts[1].synlig === null) kontoHent = function () { return { dage: [], p: [] }; };
              try { for (var i2 = 0; i2 < 9; i2++) { var g2 = Object.assign({}, RD_SIDE); RD_PAGER_STUDIO = true; RD_SIDE[t] = i2; try { hh += redskabHtml(l.ovelse[0], ((KURSUS_SVAR[l.id] || {})[ovNoegle(l, 0)]) || '', 0); } finally { RD_PAGER_STUDIO = false; } var N2 = RD_SIDE_N[t] || 1; RD_SIDE = g2; if (i2 >= N2 - 1) break; } } finally { kontoHent = glK2; } });
            tjek(hh.indexOf('Rettet i Studio ' + t) > -1, t + ': rettelsen af ' + kk + ' i Studio står ikke hos kunden'); l.ovelse[0] = gl; } } }
      /* E · svarene */
      KURSUS_SVAR = JSON.parse(foerSvar); tjek(JSON.stringify(KURSUS_SVAR) === foerSvar, t + ': kundens svar er ændret'); KBU.oev = null;
    }
    box.remove(); ll.forEach(function (x, i) { x.titel = glT[i]; }); KURSUS_SVAR = JSON.parse(glSvar); oevelserFlet();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE STUDIOM2X FEJL ' + B + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOM2X FEJL ' + B + ' (' + fejl.length + ' fund)' : 'SELE STUDIOM2X OK ' + B + ' (' + n + ' tjek)');
})();
