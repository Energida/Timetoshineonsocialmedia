/* M2SVAR (ekstern test af Modul 2 16/12, QA16): »Dine svar« viste ved 2.6 de gamle tanker (d.p) fra før Tanketurneringen, ikke kundens svar på refleksionen (nøglen refl).
   Med M2X tændt skal »Dine svar« ved 2.6 vise refleksionen og ikke de gamle tanker; 2.3 vises som før. Overskrifterne står uden versaler og spatiering (11/12) med lektionens nummer som i menuen. 390 og 1440. Prøvedata, intet gemmes. */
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
    var TT = ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];   /* selen har fire lektioner i modulet: 2.3 · 2.6 · 2.7 · 2.8 (som 26VIDERE) */
    TT.forEach(function (t, k) { ll[k].titel = t; }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'); ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; delete KURSUS_GJORT[x.id]; });
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00', f: 'y' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };


    var lu = lekT('usynlig'); tjek(!!lu, '2.6 findes ikke på prøvefladen');
    if (lu) { var iu = lu.ovelse.findIndex(function (x) { return x && x.type === 'usynlig'; }); KURSUS_SVAR[lu.id] = {}; KURSUS_SVAR[lu.id][ovNoegle(lu, iu)] = JSON.stringify({ p: [{ id: 'u1', d: d1, t: 'Gammel QA16-tanke fra en tidligere dag', f: 'r' }], refl: 'QA16 · mit svar på Tanketurneringen' });
      tjek(typeof m2xTil === 'function' && m2xTil(), 'M2X er ikke tændt (prøven måler den tændte udgave)');
      try { vkSvarAabn(); } catch (e) { fejl.push('Dine svar kunne ikke åbnes: ' + e.message); } await V(900);
      var w = document.getElementById('vkSvarWrap'), tx = w ? ren(w.textContent) : '';
      tjek(!!w && syn(w), 'Dine svar står ikke på skærmen');
      tjek(tx.indexOf('QA16 · mit svar på Tanketurneringen') > -1, '2.6: kundens svar på refleksionen (refl) står ikke i Dine svar');
      tjek(tx.indexOf('Gammel QA16-tanke') < 0, '2.6: Dine svar viser stadig de gamle tanker fra før Tanketurneringen');
      tjek(tx.indexOf('Stod i butikken') > -1, '2.3: kontoudtoget står ikke længere i Dine svar');
      [].forEach.call(w ? w.querySelectorAll('.vks-eti') : [], function (e) { var cs = getComputedStyle(e), t = ren(e.textContent);
        tjek(cs.textTransform === 'none', 'overskriften »' + t.slice(0, 40) + '« står i versaler (text-transform ' + cs.textTransform + ', reglen 11/12)');
        tjek(cs.letterSpacing === 'normal' || parseFloat(cs.letterSpacing) === 0, 'overskriften »' + t.slice(0, 40) + '« har spatiering ' + cs.letterSpacing);
        var m = /^Lektion (\d+\.\d+)/.exec(t); if (m && /Tanketurneringen/.test(t)) tjek(m[1] === lekVisNr(lu.id), '2.6-overskriften har nummer ' + m[1] + ', men menuen siger ' + lekVisNr(lu.id)); });
      var rq = String(rdT('usynlig', 'refl') || '').trim(); if (rq) tjek(tx.indexOf(ren(rq).slice(0, 30)) > -1, '2.6: Idas refleksion står ikke over svaret'); }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2SVAR FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2SVAR FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2SVAR OK ' + B + ' (' + n + ' tjek)');
})();