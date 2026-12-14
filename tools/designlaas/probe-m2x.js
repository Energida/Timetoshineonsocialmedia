/* M2X (Le Chef for Ida 14/12: »arbejd ikke på noget andet end at få opgaverne til modul 2 i mål«): 2.5–2.8 i 2.3's sprog, kontakten M2X tændt, som kunde på 390 og 1440.
   2.5: ét fast hoved med Idas overskrift på alle sider; opgavetekst og spørgsmål står FRIT (ingen forfader med kant eller skygge inde i siden); valgene er fliser med husets grå
   ramme (#DEDEDE) og hvid bund — aldrig fuldt røde knapper; kun de røde aktiviteter fra 2.3 kan vælges; den valgte aktivitet står øverst på de næste sider som 2.3's flise
   (rød, navn, dag og tid); mikrofonen står i skrivefeltet. Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', glSb;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var ROED = 'rgb(252, 36, 4)';
  var iKasse = function (el) { var hd = document.querySelector('#lekVis .lsi-spm, #lekOevPlads .lsi-spm'); for (var e = el.parentElement; e && e.id !== 'lekOevPlads' && !(hd && e.contains(hd)); e = e.parentElement) { var c = getComputedStyle(e); if ((parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle !== 'none' && parseFloat(c.borderRightWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none')) return e.className || e.tagName; } return ''; };
  var titel = function () { var h = document.querySelector('#lekVis .lsi-spm, #lekOevPlads .lsi-spm, #lekVis .lk-oev-titel'); return h ? ren(h.textContent) : ''; };
  var naeste = async function () { var b = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (x) { return /^Videre/.test(ren(x.textContent)) && !/lektion/.test(x.textContent) && syn(x); }); if (!b) return false; b.click(); await V(700); return true; };
  var fuldRoede = function () { return [].filter.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === ROED; }).map(function (b) { return ren(b.textContent).slice(0, 30); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}
    var T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']], T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var ref = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, ref, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    oevelserFlet();
    try { M2X_TAENDT = true; } catch (e) { throw new Error('2.5–2.8 i 2.3s sprog findes ikke (M2X_TAENDT)'); }
    var l3 = rdLek('synlig'), l5 = rdLek('aendre'); if (!l3 || !l5) throw new Error('fandt ikke 2.3 og 2.5');
    var d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    var sv = function (l, t, v) { var i = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, i)] = JSON.stringify(v); try { var k = ovelseKladdeHent(); if (k[l.id]) delete k[l.id]; } catch (e) {} };
    sv(l3, 'synlig', { dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', tid: '07.00–08.00', f: 'g' }, { id: 'k2', d: d1, t: 'Kundemøde med Hanne', tid: '09.00–10.00', kat: 'Arbejde', f: 'r' }, { id: 'k3', d: d2, t: 'Lavede mad', tid: '17.00–18.00', f: 'y' }, { id: 'k4', d: d2, t: 'Varebestilling', tid: '10.00–12.00', f: 'r' }] });
    sv(l5, 'aendre', {});
    var OVS = rdT('aendre', 'spm') || (REDSKAB_OV.aendre || {}).spm || '';
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l5.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = document.getElementById('lekOevPlads');
    /* side 1 */
    var t1 = titel(); tjek(!!t1, '2.5 side 1: ingen overskrift');
    var v = [].slice.call(pl.querySelectorAll('.m2x-v')); tjek(v.length === 3, '2.5 side 1: valgene er ikke tre fliser (to røde + »ingen røde«), men ' + v.length);
    var navne = v.map(function (b) { return ren((b.querySelector('.m2x-vn') || b).textContent); });
    tjek(navne.indexOf('Kundemøde med Hanne') > -1 && navne.indexOf('Varebestilling') > -1 && navne.indexOf('Lavede mad') < 0 && navne.indexOf('Morgenmad og aflevering') < 0, '2.5 side 1: ikke kun de røde aktiviteter kan vælges (' + navne.join(', ') + ')');
    v.forEach(function (b) { var c = getComputedStyle(b); tjek(c.backgroundColor === 'rgb(255, 255, 255)' && c.borderTopColor === 'rgb(222, 222, 222)', '2.5 side 1: valget »' + ren(b.textContent).slice(0, 30) + '« er ikke hvidt med grå ramme'); });
    var k2 = v.find(function (b) { return /Kundemøde/.test(b.textContent); }); tjek(!!k2 && /09\.00–10\.00/.test(k2.textContent) && /12\./.test(k2.textContent), '2.5 side 1: valget viser ikke dag og tid');
    tjek(fuldRoede().filter(function (t) { return !/^Videre/.test(t); }).length === 0, '2.5 side 1: fuldt røde knapper i opgaven: ' + fuldRoede().join(', '));
    [].forEach.call(pl.querySelectorAll('.rd-ind p, .m2x-spm'), function (p) { var k = iKasse(p); tjek(!k, '2.5 side 1: opgaveteksten »' + ren(p.textContent).slice(0, 40) + '« står i en kasse (' + k + ')'); });
    var fe = pl.querySelector('#rd_akt'); tjek(!!fe && !!fe.parentElement.querySelector('[class*="tale"], .mic, button'), '2.5 side 1: skrivefeltet mangler eller har ingen mikrofon');
    if (k2) { k2.click(); await V(500); }
    var k2b = [].find.call(pl.querySelectorAll('.m2x-v'), function (b) { return /Kundemøde/.test(b.textContent); });
    tjek(!!k2b && k2b.classList.contains('valgt') && getComputedStyle(k2b).borderTopColor === ROED && !!k2b.querySelector('.akt-ck'), '2.5: det valgte får ikke rød ramme og flueben');
    var gemt = ''; try { gemt = JSON.stringify(KURSUS_SVAR[l5.id] || {}) + JSON.stringify(ovelseKladdeHent()[l5.id] || {}) + JSON.stringify((OVELSE || {}).svar || {}); } catch (e) {} tjek(/valgt\\?"?:\\?"k2/.test(gemt), '2.5: valget er ikke gemt i svaret');
    /* side 2 og 3 */
    var Q = [rdT('aendre', 'spm_hvad'), rdT('aendre', 'spm_aendring')];
    for (var s = 0; s < 2; s++) {
      var ok = await naeste(); tjek(ok, '2.5: kan ikke gå til side ' + (s + 2)); pl = document.getElementById('lekOevPlads');
      tjek(titel() === t1, '2.5 side ' + (s + 2) + ': overskriften er ikke den faste (' + titel() + ' ≠ ' + t1 + ')');
      var fl = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!fl && /Kundemøde med Hanne/.test(fl.textContent) && /09\.00–10\.00/.test(fl.textContent) && getComputedStyle(fl).backgroundColor === ROED, '2.5 side ' + (s + 2) + ': den valgte aktivitet står ikke øverst som rød flise med dag og tid');
      var sp = pl.querySelector('.m2x-spm'); tjek(!!sp && ren(sp.textContent) === ren(Q[s]), '2.5 side ' + (s + 2) + ': spørgsmålet står ikke frit (' + (sp ? ren(sp.textContent) : 'intet') + ')');
      if (sp) { var k = iKasse(sp); tjek(!k, '2.5 side ' + (s + 2) + ': spørgsmålet står i en kasse (' + k + ')'); }
      if (fl && sp) tjek(fl.getBoundingClientRect().top < sp.getBoundingClientRect().top, '2.5 side ' + (s + 2) + ': flisen står ikke øverst');
      tjek(!pl.querySelector('.rd-fl .rd-spm'), '2.5 side ' + (s + 2) + ': den gamle kasse om spørgsmålet står der stadig');
    }
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE M2X FEJL ' + f; }).join(' | ') : 'SELE M2X OK ' + B + ' (' + n + ' tjek)');
})();
