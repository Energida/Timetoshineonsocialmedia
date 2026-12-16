/* M2FARVE (brugertestene af Modul 2 16/12, Birgit på 1440: i 2.4 stod »Marker opgave som færdig« fremme og virkede, mens farvekortet for »Lavede mad« var åbent, før hun havde valgt farve):
   så længe farvekortet står åbent på en aktivitet uden farve, er den røde knap grå (ov-tom) og et tryk markerer IKKE opgaven færdig; kortet på en aktivitet MED farve og et lukket kort ændrer intet (Idas regel 14/12: aktiviteter uden farve må stå, når mindst én har en farve). 390 og 1440. Prøvedata, intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var kn = function () { return [].filter.call(document.querySelectorAll('.lk-oev-kn button'), syn); };
  var pl = function () { return document.getElementById('lekOevPlads') || document.body; };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner;
    var TT = ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];   /* selen har fire lektioner i modulet: 2.3 · 2.4 · 2.7 · 2.8 */
    TT.forEach(function (t, k) { ll[k].titel = t; }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'); ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; delete KURSUS_GJORT[x.id]; });
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Lavede mad', fra: 780, til: 840, tid: '13.00–14.00', f: '' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };


    var l4 = lekT('farve'); tjek(!!l4, '2.4 findes ikke på prøvefladen');
    if (l4) { var d = await tilSidst(l4); tjek(!!d, '2.4: sidste side med den røde knap blev ikke nået');
      if (d) { var dn = function () { return document.querySelector('.lk-oev-kn [data-ov=done]'); }, aab0 = LEK_AABEN;
        var spaerret = function () { var x = dn(); return !!x && (x.classList.contains('ov-tom') || !syn(x)); };   /* telefonen skjuler knaprækken, mens kortet er åbent (Le Chef 14/12); computeren skal gøre den grå */
        k24Aabn('a2'); await V(300); try { ovDoneTjek(); } catch (e) {} await V(100);
        tjek(!!document.querySelector('#aktPop .k24-pop'), '2.4: farvekortet for »Lavede mad« åbnede ikke');
        tjek(spaerret(), '2.4: den røde knap er hverken grå eller skjult, mens farvekortet står åbent uden farve');
        dn() && dn().click(); await V(900);
        tjek(!KURSUS_GJORT[l4.id], '2.4: opgaven blev markeret færdig, mens farvekortet stod åbent uden farve');
        tjek(String(LEK_AABEN) === String(aab0), '2.4: appen gik videre, mens farvekortet stod åbent uden farve');
        k24Aabn('a1'); await V(300); try { ovDoneTjek(); } catch (e) {} await V(100);
        tjek(dn() && !dn().classList.contains('ov-tom'), '2.4: den røde knap er grå, selv om kortet står på en aktivitet med farve');
        k24Luk(); await V(200); try { ovDoneTjek(); } catch (e) {} await V(100);
        tjek(dn() && !dn().classList.contains('ov-tom'), '2.4: den røde knap er grå efter, at kortet er lukket (en aktivitet har farve)');
        dn() && dn().click(); for (var w = 0; w < 30 && !KURSUS_GJORT[l4.id]; w++) await V(100);
        tjek(!!KURSUS_GJORT[l4.id], '2.4: opgaven kunne ikke markeres færdig efter, at kortet var lukket'); } }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2FARVE FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2FARVE FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2FARVE OK ' + B + ' (' + n + ' tjek)');
})();