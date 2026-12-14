/* KT24 (Ida 14/12 via Le Chef: »har vi sørget for, at 2.4 bliver opdateret til samme layout, sådan at kontoudtog, man laver i 2.3, selvfølgelig bliver naturligt ført over i 2.4«).
   Som kunde på 390 og 1440, kontakten K24 tændt: et kontoudtog fra 2.3 (to dage, fem poster, én oprettet med aktivitetsvalget: kat + tid) står IDENTISK i 2.4 — samme dage, samme fliser
   (tekst, kolonne, top og højde) — i samme ramme som 2.3 (kok-flise: kant, hjørner, skygge). Forside D med »Opgave N« først. Et tryk på en flise åbner farvevalget; »Rød« gemmer farven
   på netop den post (f[post-id].f), flisen bliver rød, og 2.3's svar røres ikke. Kortet dækker ingen tekst uden for skemaet. Er 2.3 tomt: én flise med en knap tilbage til 2.3, ingen kalender.
   Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', glSb;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var fliser = function () { var o = {}; [].forEach.call(document.querySelectorAll('#lekOevPlads .kok-dag[data-d] .kok-fl[data-id]'), function (f) { o[f.getAttribute('data-id')] = { d: f.closest('.kok-dag').getAttribute('data-d'), t: ren((f.querySelector('.kok-t') || f).textContent), top: f.style.top, h: f.style.height }; }); return o; };
  var dage = function () { return [].map.call(document.querySelectorAll('#lekOevPlads .kok-hov .kok-dh, #lekOevPlads .kok-faner .kok-dh'), function (e) { return ren(e.textContent); }).filter(Boolean).join(' | '); };
  var ramme = function () { var f = document.querySelector('#lekOevPlads .kok-flise'); if (!f) return ''; var c = getComputedStyle(f); return [c.borderTopWidth, c.borderTopColor, c.borderTopLeftRadius, c.boxShadow, c.backgroundColor].join(' · '); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    OEVELSER_DB = OEVELSER_DB || {}; if (!OEVELSER_DB['3-3']) OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '' }];
    if (!OEVELSER_DB['3-4']) OEVELSER_DB['3-4'] = [{ id: 'kontoudtog_farver', type: 'farve', spm: 'Hvordan påvirkede det du brugte din tid på mon din energi?', besk: '' }]; oevelserFlet();
    try { AKT_TAENDT = true; } catch (e) {}
    try { K24_TAENDT = true; } catch (e) { throw new Error('2.4 i samme layout som 2.3 findes ikke (K24_TAENDT)'); }
    var l3 = rdLek('synlig'), l4 = rdLek('farve'); if (!l3 || !l4) throw new Error('fandt ikke 2.3 og 2.4');
    var i3 = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), i4 = l4.ovelse.findIndex(function (x) { return x && x.type === 'farve'; });
    var d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    var svar3 = JSON.stringify({ dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', fra: 420, til: 480 }, { id: 'k2', d: d1, t: 'Kundemøde med Hanne', fra: 540, til: 600 }, { id: 'a1', d: d1, t: 'Lavede mad', fra: 1020, til: 1080, tid: '17.00–18.00', kat: 'Husholdning' }, { id: 'k4', d: d2, t: 'Varebestilling', fra: 600, til: 720 }, { id: 'k5', d: d2, t: 'Gåtur med hunden', fra: 960, til: 1020 }] });
    KURSUS_SVAR[l3.id] = KURSUS_SVAR[l3.id] || {}; KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] = svar3;
    KURSUS_SVAR[l4.id] = KURSUS_SVAR[l4.id] || {}; delete KURSUS_SVAR[l4.id][ovNoegle(l4, i4)];
    /* 2.3: kontoudtoget, som kunden lavede det */
    var ref = {}, refDage = {}, refRamme = '';
    for (var di = 0; di < 2; di++) { var dd = [d1, d2][di];
      try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l3.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(500); ktTil(String(l3.id), 3); await V(800); try { ktDagTlf(dd); } catch (e) {} await V(400);
      var f3 = fliser(); Object.keys(f3).forEach(function (k) { ref[k] = f3[k]; }); refDage[dd] = dage(); refRamme = ramme(); }
    tjek(Object.keys(ref).length === 5, '2.3 viste ' + Object.keys(ref).length + ' fliser, ikke 5 (prøvens udgangspunkt)');
    /* 2.4: forside D, så kontoudtoget */
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l4.id); await V(1000);
    var fs = document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside'); tjek(syn(fs) && /^Opgave \d+$/.test(ren((fs.querySelector('.lof-nr') || {}).textContent)), '2.4 starter ikke med forside D med »Opgave N«');
    try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = document.getElementById('lekOevPlads');
    tjek(!!pl.querySelector('.kok-kal'), '2.4 viser ikke kontoudtoget som 2.3\'s kalender');
    tjek(!pl.querySelector('.rd-fdag'), '2.4 viser stadig den gamle liste pr. dag');
    var hvemOk = /Kun dig/.test(ren((pl.querySelector('.lsi-e-rk, .lk-hvem, [class*="hvem"]') || pl).textContent)); tjek(hvemOk, '»Kun dig« står ikke på 2.4');
    tjek(ramme() === refRamme && !!refRamme, '2.4 har ikke samme ramme som 2.3 (' + ramme() + ' mod ' + refRamme + ')');
    var fik = {};
    for (di = 0; di < 2; di++) { dd = [d1, d2][di]; try { ktDagTlf(dd, 1); } catch (e) {} await V(400);
      tjek(dage() === refDage[dd], '2.4 har ikke de samme dage som 2.3 (' + dage() + ' mod ' + refDage[dd] + ')');
      var f4 = fliser(); Object.keys(f4).forEach(function (k) { fik[k] = f4[k]; }); }
    Object.keys(ref).forEach(function (k) { var a = ref[k], b = fik[k];
      tjek(!!b && a.d === b.d && a.t === b.t && a.top === b.top && a.h === b.h, 'flisen »' + a.t + '« står ikke identisk i 2.4 (' + (b ? b.d + ' ' + b.t + ' ' + b.top + '/' + b.h : 'mangler') + ' mod ' + a.d + ' ' + a.top + '/' + a.h + ')'); });
    tjek(!!fik.a1, 'posten fra aktivitetsvalget står ikke i 2.4');
    /* farvelæg: tryk på flisen, vælg Rød */
    try { ktDagTlf(d1, 1); } catch (e) {} await V(400);
    var fl = document.querySelector('#lekOevPlads .kok-fl[data-id="k2"]'); tjek(syn(fl), 'flisen »Kundemøde med Hanne« kan ikke ses i 2.4');
    if (fl) { fl.click(); await V(400); }
    var p = document.querySelector('#aktPop .akt-pop'); tjek(syn(p) && ren((p.querySelector('.akt-ti') || {}).textContent) === 'Kundemøde med Hanne', 'et tryk på flisen åbner ikke farvevalget med aktivitetens navn');
    if (p) { var k = p.getBoundingClientRect(), w = document.createTreeWalker(document.getElementById('lekVis') || document.body, NodeFilter.SHOW_TEXT), t, ramt = [];
      while ((t = w.nextNode())) { if (!ren(t.nodeValue)) continue; var el = t.parentElement; if (!el || el.closest('#aktPop, .kok-gitter, script, style') || !syn(el)) continue;
        var rg = document.createRange(); rg.selectNodeContents(t); [].forEach.call(rg.getClientRects(), function (q) { if (q.width < 1 || q.bottom <= 0 || q.top >= innerHeight) return; if (q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top) ramt.push(ren(t.nodeValue).slice(0, 30)); }); }
      tjek(!ramt.length, 'farvevalget dækker tekst uden for skemaet: »' + ramt.slice(0, 3).join('« · »') + '«');
      var roed = [].find.call(p.querySelectorAll('button'), function (b) { return ren(b.textContent) === 'Rød'; }); tjek(!!roed, 'farvevalget har ingen »Rød«');
      if (roed) { roed.click(); await V(400); }
      var s4 = {}; try { s4 = JSON.parse(KURSUS_SVAR[l4.id][ovNoegle(l4, i4)] || OVELSE.svar[ovNoegle(l4, i4)] || '{}'); } catch (e) {}
      try { if (!(s4.f && s4.f.k2)) s4 = JSON.parse(OVELSE.svar[ovNoegle(l4, i4)] || '{}'); } catch (e) {}
      tjek(!!(s4.f && s4.f.k2 && s4.f.k2.f === 'r'), 'farven er ikke gemt på posten (f.k2.f = ' + (s4.f && s4.f.k2 ? s4.f.k2.f : 'intet') + ')');
      fl = document.querySelector('#lekOevPlads .kok-fl[data-id="k2"]'); tjek(!!fl && /252,\s*36,\s*4/.test(getComputedStyle(fl).backgroundColor), 'flisen bliver ikke rød efter valget');
      tjek(KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] === svar3, '2.3\'s svar blev ændret, da 2.4 blev farvelagt');
      try { k24Luk(); } catch (e) {} await V(200); tjek(!document.querySelector('#aktPop'), 'farvevalget lukker ikke'); }
    /* 2.3 tomt: én flise med en knap tilbage til 2.3 */
    delete KURSUS_SVAR[l3.id][ovNoegle(l3, i3)]; delete KURSUS_SVAR[l4.id][ovNoegle(l4, i4)];
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l4.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(600);
    pl = document.getElementById('lekOevPlads');
    tjek(!pl.querySelector('.kok-kal'), 'tomt 2.3: 2.4 viser en tom kalender');
    var tom = pl.querySelectorAll('.rd-tom'); tjek(tom.length === 1 && [].some.call(tom[0].querySelectorAll('button'), function (b) { return /kontoudtog/i.test(b.textContent) && syn(b); }), 'tomt 2.3: ikke én flise med en knap tilbage til 2.3');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {} try { k24Luk(); } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE KT24 FEJL ' + f; }).join(' | ') : 'SELE KT24 OK ' + B + ' (' + n + ' tjek)');
})();
