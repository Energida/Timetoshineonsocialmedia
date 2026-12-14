window.STUDIOBLYANT_M2X=1;window.STUDIOBLYANT_TYPER=['usynlig','aendre','vedantager','kontrol'];
/* STUDIOBLYANT — HVER TEKST, KUNDEN SER I EN OPGAVE, KAN RETTES I STUDIO MED BLYANTEN (Ida 14/12, live, admin: »Jeg kan ikke rette i denne tekst i energida studio?? JEg skal kunne rette i alt???«).
   I Studio (Backstage › Studio) tegnes hver af opgavens sider; hver synlig tekst i forhåndsvisningen (.kw-kundeside) skal stå i et felt, der kan rettes (.kbu-ret / contenteditable / tekstfelt).
   Undtaget er kun det, der IKKE er tekst fra kilden: knaprækken under flisen (Forrige · Jeg gør det senere · Videre — appens knapper), »Hvem kan se dit svar« (skiftes med et tryk),
   »Opgave N« (opgavens nummer), eksemplets egne data (datoer, klokkeslæt, aktiviteter og svar, kunden selv skriver) og skemaets timetal. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    try { if (typeof M2X_TAENDT !== 'undefined' && window.STUDIOBLYANT_M2X) M2X_TAENDT = true; } catch (e) {}
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var TYPER = window.STUDIOBLYANT_TYPER || ['synlig', 'farve'];
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:absolute;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;background:#fff;z-index:99999'; document.body.appendChild(box);
    var studio = function (l, side) { KBU.lekId = l.id; KBU.oev = null; KBU.pop = null; KBU.wySide = (side || 0) + 1; kbuOpgTegn(); return document.getElementById('kbuOpg'); };
    var FRI = '.lk-oev-kn, .lk-knapper, .lsi-hvem, .lsi-hvem-spm, .lof-nr, .kok-tid, .kok-t, .kok-dag-hd, .kok-dh, .kok-fl, .kok-dato, .m2x-vn, .m2x-vu, .kw-side-nav, .kbu-ret, [contenteditable="true"], textarea, input, select, script, style, svg';
    var glDb = Object.assign({}, OEVELSER_DB || {});
    /* to gange: med kodens tekster, og med en rettelse fra Studio i HVERT felt (som live, hvor Idas tekster står i basen — vejledningen i 2.3 mistede blyanten netop dér) */
    for (var gang = 0; gang < 2; gang++) for (var ti = 0; ti < TYPER.length; ti++) { var t = TYPER[ti];
      ll.forEach(function (x, i) { x.titel = glT[i]; }); ll[ti % ll.length].titel = TT[t]; OEVELSER_DB = Object.assign({}, glDb);
      if (gang === 1) { var mk = { type: t }; (RD_TEKST[t] || []).concat([['spm']]).forEach(function (e) { mk['ret_' + e[0]] = 'PRØVE ' + t + ' ' + e[0]; }); OEVELSER_DB[ll[ti % ll.length].id] = [mk]; }
      oevelserFlet();
      var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); if (!l) { fejl.push(t + ': fandt ingen lektion'); continue; }
      var it = l.ovelse.find(function (x) { return x && x.type === t; }), P = typeof kbuRdKundeSider === 'function' ? kbuRdKundeSider(it) : 1;
      for (var s = 0; s < P; s++) { var e = studio(l, s); await V(200); var ks = e.querySelector('.kw-kundeside') || e;
        var w = document.createTreeWalker(ks, NodeFilter.SHOW_TEXT, null), nd, set = {};
        while ((nd = w.nextNode())) { var tx = ren(nd.textContent); if (tx.length < 2 || /^[\d.:–\-·×+ ]+$/.test(tx)) continue; var p = nd.parentElement; if (!p || !p.getClientRects().length) continue; var cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue;
          n++; if (p.closest(FRI)) continue; var k = tx.slice(0, 60); if (set[k]) continue; set[k] = 1;
          tjek(false, t + (gang ? ' (rettet i Studio)' : '') + ' · Studio side ' + (s + 1) + ': »' + k + '« (' + (p.className || p.tagName) + ') har ingen blyant'); }
        }
    }
    /* KORTENE, KUNDEN ÅBNER VED ET TRYK (aktivitetskortet i 2.3 i alle tilstande, farvekortet i 2.4): hver tekst i dem skal komme fra en tekst, Studio retter —
       ellers kan Ida ikke rette den. Undtaget: kundens egne data (kategoriernes og forslagenes navne fra aktivitetsbanken, aktivitetens navn) og × */
    if (TYPER.indexOf('synlig') > -1 && typeof aktTil === 'function' && aktTil()) {
      ll.forEach(function (x, i) { x.titel = glT[i]; }); ll[0].titel = TT.synlig; if (ll[1]) ll[1].titel = TT.farve; OEVELSER_DB = Object.assign({}, glDb); oevelserFlet();
      var ls = rdLek('synlig'), lf = rdLek('farve'), dK = rdPlus(rdIdag(), -1);
      var svK = function (l, t, v) { var i = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, i)] = JSON.stringify(v); };
      svK(ls, 'synlig', { dage: [dK], p: [{ id: 'a1', d: dK, t: 'Kundemøde med Hanne', fra: 540, til: 600, tid: '09.00–10.00', kat: (aktFaelles()[0] || {}).navn || '' }] });
      try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(ls.id); await V(900);
      var kilde = function (t) { var o = {}; (RD_TEKST[t] || []).forEach(function (e) { var v = ren(rdT(t, e[0])); if (v) o[v] = 1; }); return o; };
      var data = {}; aktFaelles().forEach(function (k) { data[ren(k.navn)] = 1; try { aktLinjer(k.navn).forEach(function (x) { data[ren(x)] = 1; }); } catch (e) {} }); data['Kundemøde med Hanne'] = 1;
      var kortTjek = function (t, hvor) { var ap = document.getElementById('aktPop'); if (!ap) { tjek(false, hvor + ': kortet åbnede ikke'); return; } var K = kilde(t), w = document.createTreeWalker(ap, NodeFilter.SHOW_TEXT, null), nd;
        while ((nd = w.nextNode())) { var tx = ren(nd.textContent); if (tx.length < 2 || /^[×✓+ ]+$/.test(tx)) continue; var pe = nd.parentElement; if (!pe || !pe.getClientRects().length) continue;
          tjek(!!K[tx] || !!data[tx], hvor + ': »' + tx.slice(0, 50) + '« står fast i koden og kan ikke rettes i Studio'); } };
      aktAabn(dK, 600); kortTjek('synlig', '2.3 aktivitetskortet'); var k0 = (aktFaelles()[0] || {}).navn;
      if (k0) { aktKat(k0); kortTjek('synlig', '2.3 aktivitetskortet med kategori'); aktNy(); kortTjek('synlig', '2.3 aktivitetskortet, ny aktivitet'); aktKat(k0); aktVaelg(0); kortTjek('synlig', '2.3 aktivitetskortet, forslag valgt'); }
      aktLuk(); if (typeof aktRetAabn === 'function') { try { aktRetAabn('a1'); kortTjek('synlig', '2.3 aktivitetskortet, ret en aktivitet'); } catch (e) { tjek(false, '2.3: kortet til at rette en aktivitet kunne ikke åbnes: ' + e.message); } aktLuk(); }
      if (lf && typeof k24Til === 'function' && k24Til()) { svK(ls, 'synlig', { dage: [dK], p: [{ id: 'a1', d: dK, t: 'Kundemøde med Hanne', fra: 540, til: 600, tid: '09.00–10.00', f: 'r' }] }); try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(lf.id); await V(900);
        try { k24Aabn('a1'); kortTjek('farve', '2.4 farvekortet'); } catch (e) { tjek(false, '2.4: farvekortet kunne ikke åbnes: ' + e.message); } try { k24Luk(); } catch (e) {} }
    }
    ll.forEach(function (x, i) { x.titel = glT[i]; }); OEVELSER_DB = glDb; oevelserFlet(); box.remove();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOBLYANT FEJL ' + innerWidth + ': ' + f); });
  console.log('SELE STUDIOBLYANT ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth + ' (' + n + ' tjek)');
})();
