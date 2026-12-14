/* KT24 (Ida 14/12 via Le Chef: »har vi sørget for, at 2.4 bliver opdateret til samme layout, sådan at kontoudtog, man laver i 2.3, selvfølgelig bliver naturligt ført over i 2.4«).
   Som kunde på 390 og 1440, kontakten K24 tændt: et kontoudtog fra 2.3 (to dage, fem poster, én oprettet med aktivitetsvalget: kat + tid) står IDENTISK i 2.4 — samme dage, samme fliser
   (tekst, kolonne, top og højde) — i samme ramme som 2.3 (kok-flise: kant, hjørner, skygge). Forside D med »Opgave N« først. Et tryk på en flise åbner farvevalget; »Rød« gemmer farven
   på netop den post (f[post-id].f), flisen bliver rød, og 2.3's svar røres ikke. Kortet dækker ingen tekst uden for skemaet. Er 2.3 tomt: én flise med en knap tilbage til 2.3, ingen kalender.
   Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var glSpm, glInd, glS0;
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
    var IDA_SPM = 'Hvordan påvirkede aktiviteterne din energi?', IDA_IND = 'Giv aktiviteterne på dit eksisterende kontoudtog en farve.\nRød: Aktiviteten drænede dig for energi.\nGul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.\nGrøn: Aktiviteten gav dig energi.\n\nTag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben.';   /* Idas 2.4-tekst 14/12, ordret (Le Chef) — sat som hendes Studio-felter ret_spm/ret_ind */
    var it4 = rdItem('farve'); glSpm = it4 ? it4.ret_spm : undefined; glInd = it4 ? it4.ret_ind : undefined; if (it4) { glS0 = it4.spm; it4.spm = IDA_SPM; it4.ret_spm = IDA_SPM; it4.ret_ind = IDA_IND; }   /* Studio gemmer overskriften i både spm og ret_spm (én kilde) */
    var i3 = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), i4 = l4.ovelse.findIndex(function (x) { return x && x.type === 'farve'; });
    var d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    var svar3 = JSON.stringify({ dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', fra: 420, til: 480 }, { id: 'k2', d: d1, t: 'Kundemøde med Hanne', fra: 540, til: 600 }, { id: 'a1', d: d1, t: 'Lavede mad', fra: 1020, til: 1080, tid: '17.00–18.00', kat: 'Husholdning' }, { id: 'k4', d: d2, t: 'Varebestilling', fra: 600, til: 720 }, { id: 'k5', d: d2, t: 'Gåtur med hunden', fra: 960, til: 1020, f: 'u' }] });   /* et gammelt svar med »Usikker« */
    KURSUS_SVAR[l3.id] = KURSUS_SVAR[l3.id] || {}; KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] = svar3;
    KURSUS_SVAR[l4.id] = KURSUS_SVAR[l4.id] || {}; KURSUS_SVAR[l4.id][ovNoegle(l4, i4)] = JSON.stringify({ f: { k4: { f: 'g' } } });   /* en gammel farve i 2.4's række (f[post-id]) skal stadig ses */
    try { delete ovelseKladdeHent()[l3.id]; delete ovelseKladdeHent()[l4.id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(ovelseKladdeHent())); var gu = ovelseLsHent('usendt'); delete gu[l3.id]; ovelseLsGem('usendt', gu); } catch (e) {}
    /* 2.3: kontoudtoget, som kunden lavede det */
    var ref = {}, refDage = {}, refRamme = '';
    for (var di = 0; di < 2; di++) { var dd = [d1, d2][di];
      try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l3.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(500); ktTil(String(l3.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(800); try { ktDagTlf(dd); } catch (e) {} await V(400);
      var f3 = fliser(); Object.keys(f3).forEach(function (k) { ref[k] = f3[k]; }); refDage[dd] = dage(); refRamme = ramme(); }
    tjek(Object.keys(ref).length === 5, '2.3 viste ' + Object.keys(ref).length + ' fliser, ikke 5 (prøvens udgangspunkt)');
    /* 2.4: forside D, så kontoudtoget */
    try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; K24_DEL = true; } catch (e) {} lekOevFortsaet(l4.id); await V(1000);
    var fs = document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside'); tjek(syn(fs) && /^Opgave \d+$/.test(ren((fs.querySelector('.lof-nr') || {}).textContent)), '2.4 starter ikke med forside D med »Opgave N«');
    try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = document.getElementById('lekOevPlads');
    /* TO SIDER (Ida 14/12 21.50: »denne skulle også deles op i 2«): side 1 = overskriften, Idas farvetekst og én rød »Videre«, ingen kalender */
    var rodeK = function () { return [].filter.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { return syn(b) && /252,\s*36,\s*4/.test(getComputedStyle(b).backgroundColor); }); };
    tjek(ren((pl.querySelector('.lsi-t, .lsi-spm') || {}).textContent) === IDA_SPM, 'side 1: Idas spørgsmål står ikke ordret som overskrift (' + ren((pl.querySelector('.lsi-t, .lsi-spm') || {}).textContent) + ')');
    tjek(!!pl.querySelector('.kt-ind-ida'), 'side 1: Idas farvetekst står der ikke');
    tjek(!pl.querySelector('.kok-kal, .k24-flise'), 'side 1: kontoudtoget står allerede på siden med farveteksten');
    var r1 = rodeK(); tjek(r1.length === 1 && ren(r1[0].textContent) === 'Videre', 'side 1: de røde knapper er »' + r1.map(function (b) { return ren(b.textContent); }).join(' · ') + '« (skal være én »Videre«)');
    var ki1 = pl.querySelector('.kt-ind-ida'), IDA_SIDE1 = ki1 ? { t: [].map.call(ki1.querySelectorAll('p'), function (q) { return q.innerText.replace(/^\s+|\s+$/g, ''); }).join('\n\n'), tom: !!ki1.querySelector('p:empty') } : null;   /* læst, mens siden står (innerText kræver den tegnede side) */
    if (r1.length === 1) { r1[0].click(); await V(700); } pl = document.getElementById('lekOevPlads');
    /* side 2 = KUN kontoudtoget: ingen stor overskrift, ingen farvetekst, den røde hedder »Marker opgave som færdig« */
    tjek(!pl.querySelector('.lsi-t, .lsi-spm'), 'side 2: der står en stor overskrift (»' + ren((pl.querySelector('.lsi-t, .lsi-spm') || {}).textContent) + '«)');
    tjek(!pl.querySelector('.kt-ind, .kt-ind-ida'), 'side 2: farveteksten står stadig over kontoudtoget');
    var e2 = pl.querySelector('.lsi-e-rk'); tjek(!e2 || parseFloat(getComputedStyle(e2).borderBottomWidth) === 0, 'side 2: der står en streg under »Hvem kan se dit svar« uden overskrift (ÉN STREG: kalenderen er den eneste flise, som 2.3)');
    var r2 = rodeK(); tjek(r2.length === 1 && ren(r2[0].textContent) === 'Marker opgave som færdig' && r2[0].getAttribute('data-ov') === 'done', 'side 2: den røde knap er »' + r2.map(function (b) { return ren(b.textContent); }).join(' · ') + '« (skal være »Marker opgave som færdig«, Ida 14/12)');
    tjek(!!pl.querySelector('.kok-kal'), '2.4 viser ikke kontoudtoget som 2.3\'s kalender');
    tjek(!pl.querySelector('.rd-fdag'), '2.4 viser stadig den gamle liste pr. dag');
    var hvemOk = /Kun dig/.test(ren((pl.querySelector('.lsi-e-rk, .lk-hvem, [class*="hvem"]') || pl).textContent)); tjek(hvemOk, '»Kun dig« står ikke på 2.4');
    tjek(!pl.querySelector('.rd-ind, .rd-bj'), 'side 2 har tekst eller en tæller, Ida ikke har skrevet');
    var afsT = function (el) { var ps = el ? el.querySelectorAll('p') : []; return ps.length ? [].map.call(ps, function (p) { return p.innerText.replace(/^\s+|\s+$/g, ''); }).join('\n\n') : String(el ? el.textContent : '').replace(/^\s+|\s+$/g, ''); }, afsN = function (s) { return String(s || '').replace(/\r/g, '').split(/\n[ \t]*\n\s*/).map(function (x) { return x.replace(/^\s+|\s+$/g, ''); }).filter(Boolean).join('\n\n'); };   /* 14/12: Idas tekst står i afsnit (<p>, <br>), ét mellemrum uanset antal tomme linjer — ordret = samme ord og samme linjer */ var ki = IDA_SIDE1; tjek(!!ki && ki.t === afsN(IDA_IND) && !ki.tom, 'side 1: Idas 2.4-tekst står ikke ordret (med hendes linjeskift) under stregen');
    var alt = ren(pl.textContent) + ' ' + ren((document.querySelector('.lk-oev-kn') || {}).textContent); tjek(!/(^|[^\d.])\d\.\d(?!\d)/.test(alt.replace(/\d{2}\.\d{2}/g, '')), 'der står et lektionsnummer ved opgaven (»' + ((/(^|[^\d.])(\d\.\d)(?!\d)/.exec(alt.replace(/\d{2}\.\d{2}/g, '')) || [])[2]) + '«)');
    var dk = document.querySelector('.lk-oev-kn [data-ov=done]'); tjek(!dk || (!dk.classList.contains('ov-tom') && dk.getAttribute('aria-disabled') !== 'true'), 'en åben aktivitet (ingen farve) blokerer for at gå videre');
    tjek(ramme() === refRamme && !!refRamme, '2.4 har ikke samme ramme som 2.3 (' + ramme() + ' mod ' + refRamme + ')');
    var fik = {};
    for (di = 0; di < 2; di++) { dd = [d1, d2][di]; try { ktDagTlf(dd, 1); } catch (e) {} await V(400);
      tjek(dage() === refDage[dd], '2.4 har ikke de samme dage som 2.3 (' + dage() + ' mod ' + refDage[dd] + ')');
      var f4 = fliser(); Object.keys(f4).forEach(function (k) { fik[k] = f4[k]; }); }
    Object.keys(ref).forEach(function (k) { var a = ref[k], b = fik[k];
      tjek(!!b && a.d === b.d && a.t === b.t && a.top === b.top && a.h === b.h, 'flisen »' + a.t + '« står ikke identisk i 2.4 (' + (b ? b.d + ' ' + b.t + ' ' + b.top + '/' + b.h : 'mangler') + ' mod ' + a.d + ' ' + a.top + '/' + a.h + ')'); });
    tjek(!!fik.a1, 'posten fra aktivitetsvalget står ikke i 2.4');
    try { ktDagTlf(d2, 1); } catch (e) {} await V(400);
    var u5 = document.querySelector('#lekOevPlads .kok-fl[data-id="k5"]'); tjek(!!u5 && !/Usikker/.test(u5.textContent) && /255,\s*255,\s*255/.test(getComputedStyle(u5).backgroundColor) && /222,\s*222,\s*222/.test(getComputedStyle(u5).borderTopColor), 'et gammelt »Usikker«-svar står ikke som åben aktivitet (hvid med grå ramme)');
    var g4 = document.querySelector('#lekOevPlads .kok-fl[data-id="k4"]'); tjek(!!g4 && /0,\s*200,\s*83/.test(getComputedStyle(g4).backgroundColor), 'en gammel farve fra 2.4\'s række (f[post-id]) ses ikke — kundens farve er gået tabt');
    try { ktDagTlf(d1, 1); } catch (e) {} await V(400);
    var a1 = document.querySelector('#lekOevPlads .kok-fl[data-id="a1"]'); if (a1) { a1.click(); await V(400); }
    tjek(ren((document.querySelector('#aktPop .k24-kat') || {}).textContent) === 'Husholdning', 'kategorien fra aktivitetsvalget følger ikke med i 2.4');
    try { k24Luk(); } catch (e) {} await V(200);
    /* farvelæg: tryk på flisen, vælg Rød */
    try { ktDagTlf(d1, 1); } catch (e) {} await V(400);
    var fl = document.querySelector('#lekOevPlads .kok-fl[data-id="k2"]'); tjek(syn(fl), 'flisen »Kundemøde med Hanne« kan ikke ses i 2.4');
    if (fl) { fl.click(); await V(400); }
    var p = document.querySelector('#aktPop .akt-pop'); tjek(syn(p) && ren((p.querySelector('.akt-ti') || {}).textContent) === 'Kundemøde med Hanne', 'et tryk på flisen åbner ikke farvevalget med aktivitetens navn');
    if (p) { var k = p.getBoundingClientRect(), w = document.createTreeWalker(document.getElementById('lekVis') || document.body, NodeFilter.SHOW_TEXT), t, ramt = [];
      while ((t = w.nextNode())) { if (!ren(t.nodeValue)) continue; var el = t.parentElement; if (!el || el.closest('#aktPop, .kok-gitter, script, style') || !syn(el)) continue;
        var rg = document.createRange(); rg.selectNodeContents(t); [].forEach.call(rg.getClientRects(), function (q) { if (q.width < 1 || q.bottom <= 0 || q.top >= innerHeight) return; if (q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top) ramt.push(ren(t.nodeValue).slice(0, 30)); }); }
      tjek(!ramt.length, 'farvevalget dækker tekst uden for skemaet: »' + ramt.slice(0, 3).join('« · »') + '«');
      var vk = [].map.call(p.querySelectorAll('.k24-v'), function (b) { return ren(b.textContent); });
      tjek(vk.join(' | ') === 'Rød: Aktiviteten drænede dig for energi. | Gul: Aktiviteten tog energi, men er en nødvendighed i din hverdag. | Grøn: Aktiviteten gav dig energi.', 'farvevalget er ikke kun Rød, Gul og Grøn med Idas ord (' + vk.join(' | ') + ')');
      tjek(!/Usikker/.test(p.textContent), 'farvevalget har stadig »Usikker«');
      /* Ida 14/12: »Vælg hvordan aktiviteten påvirkede din energi« ordret under titlen og over farverne, i menuens skrift, uden kasse · »færdigknappen hedde gem« */
      var kv = p.querySelector('.k24-valg'), kvc = kv ? getComputedStyle(kv) : null, kti = p.querySelector('.akt-ti'), kf1 = p.querySelector('.k24-v');
      tjek(syn(kv) && ren(kv.textContent) === 'Vælg hvordan aktiviteten påvirkede din energi', 'farvekortet: teksten »Vælg hvordan aktiviteten påvirkede din energi« står der ikke ordret (' + ren(kv ? kv.textContent : '') + ')');
      if (kv) { tjek(kvc.fontSize === '14px' && Math.abs(parseFloat(kvc.lineHeight) - 19.6) < 0.05 && kvc.color === 'rgb(26, 26, 26)', 'farvekortet: teksten står i ' + kvc.fontSize + '/' + kvc.lineHeight + ' ' + kvc.color + ' (skal 14/19,6 #1A1A1A)');
        tjek(kvc.backgroundColor === 'rgba(0, 0, 0, 0)' && kvc.boxShadow === 'none' && parseFloat(kvc.borderTopWidth) === 0, 'farvekortet: teksten står i en kasse');
        tjek(!!kti && !!kf1 && kv.getBoundingClientRect().top >= kti.getBoundingClientRect().bottom - 1 && kv.getBoundingClientRect().bottom <= kf1.getBoundingClientRect().top + 1, 'farvekortet: teksten står ikke mellem titlen og farverne'); }
      var kk = [].filter.call(p.querySelectorAll('.akt-knp button'), syn).map(function (b) { return ren(b.textContent); }); tjek(kk.join(' · ') === 'Gem', 'farvekortet: knappen hedder »' + kk.join(' · ') + '« (skal være »Gem«, Ida 14/12 22.35)');
      var roed = [].find.call(p.querySelectorAll('button'), function (b) { return /^Rød:/.test(ren(b.textContent)); }); tjek(!!roed, 'farvevalget har ingen »Rød«');
      if (roed) { roed.click(); await V(400); }
      var s3 = {}; try { s3 = JSON.parse(KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] || '{}'); } catch (e) {}
      var pk2 = (s3.p || []).find(function (x) { return x.id === 'k2'; }) || {};
      tjek(pk2.f === 'r', 'farven er ikke gemt på posten (p.f = ' + (pk2.f || 'intet') + ')');
      var kl3 = {}; try { kl3 = JSON.parse((ovelseKladdeHent()[l3.id] || {})[ovNoegle(l3, i3)] || '{}'); } catch (e) {}
      tjek(((kl3.p || []).find(function (x) { return x.id === 'k2'; }) || {}).f === 'r' && !!(ovelseLsHent('usendt')[l3.id]), 'farven på posten er ikke lagt i kladden og sat til at blive sendt');
      fl = document.querySelector('#lekOevPlads .kok-fl[data-id="k2"]'); tjek(!!fl && /252,\s*36,\s*4/.test(getComputedStyle(fl).backgroundColor), 'flisen bliver ikke rød efter valget');
      var o3 = JSON.parse(svar3); o3.p.forEach(function (x) { if (x.id === 'k2') x.f = 'r'; });   /* k5's gamle »u« står urørt */
      tjek(JSON.stringify(s3) === JSON.stringify(o3), '2.4 ændrede andet i 2.3\'s svar end farven på posten');
      if (roed) { [].find.call(document.querySelectorAll('#aktPop button'), function (b) { return /^Rød:/.test(ren(b.textContent)); }).click(); await V(300); }
      try { s3 = JSON.parse(KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] || '{}'); } catch (e) {}
      tjek(((s3.p || []).find(function (x) { return x.id === 'k2'; }) || {}).f === '', 'et nyt tryk på den valgte farve fjerner den ikke igen');
      try { k24Luk(); } catch (e) {} await V(200); tjek(!document.querySelector('#aktPop'), 'farvevalget lukker ikke'); }
    /* 2.3 tomt: én flise med en knap tilbage til 2.3 */
    delete KURSUS_SVAR[l3.id][ovNoegle(l3, i3)]; delete KURSUS_SVAR[l4.id][ovNoegle(l4, i4)];
    try { delete ovelseKladdeHent()[l3.id]; delete ovelseKladdeHent()[l4.id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(ovelseKladdeHent())); var gu2 = ovelseLsHent('usendt'); delete gu2[l3.id]; ovelseLsGem('usendt', gu2); } catch (e) {}
    try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; K24_DEL = true; } catch (e) {} lekOevFortsaet(l4.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(600);
    pl = document.getElementById('lekOevPlads'); var rt = rodeK(); if (rt.length === 1 && /Videre/.test(rt[0].textContent)) { rt[0].click(); await V(700); } pl = document.getElementById('lekOevPlads');
    tjek(!pl.querySelector('.kok-kal'), 'tomt 2.3: 2.4 viser en tom kalender');
    var tom = pl.querySelectorAll('.rd-tom'); tjek(tom.length === 1 && [].some.call(tom[0].querySelectorAll('button'), function (b) { return /kontoudtog/i.test(b.textContent) && syn(b); }), 'tomt 2.3: ikke én flise med en knap tilbage til 2.3');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { K24_DEL = false; } catch (e) {} try { if (glSb !== undefined) sb = glSb; } catch (e) {} try { k24Luk(); } catch (e) {} try { var it9 = rdItem('farve'); if (it9) { if (glSpm === undefined) delete it9.ret_spm; else it9.ret_spm = glSpm; if (glInd === undefined) delete it9.ret_ind; else it9.ret_ind = glInd; if (glS0 !== undefined) it9.spm = glS0; } } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE KT24 FEJL ' + f; }).join(' | ') : 'SELE KT24 OK ' + B + ' (' + n + ' tjek)');
})();
