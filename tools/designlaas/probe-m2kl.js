/* M2KL (brugertestene af Modul 2 16/12, Birgit: timerne i skemaet i 2.3 stod i 11 px grå og var for små):
   i skemaet i 2.3 og 2.4 står hver time i husets klokkeslæt 12,5 px grå #686868 (LÅST 2/12), helt inde i tidsaksen og uden at røre nabotimen. 390 og 1440. Prøvedata, intet gemmes. */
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



    for (var t of ['farve', 'synlig']) { var lx = lekT(t); tjek(!!lx, t + ' findes ikke på prøvefladen'); if (!lx) continue;
      var dd = await tilSidst(lx); for (var w = 0; w < 20 && ![].some.call(document.querySelectorAll('#lekOevPlads .kok-kal'), function (k) { return syn(k) && !k.closest('.kok-flise-eks'); }); w++) await V(150);
      var kal = [].filter.call(document.querySelectorAll('#lekOevPlads .kok-kal'), function (k) { return syn(k) && !k.closest('.kok-flise-eks'); })[0];
      tjek(!!kal, t + ': skemaet står ikke på siden (' + [].map.call(document.querySelectorAll('.kok-kal'), function (k) { return k.className + (syn(k) ? '' : '/skjult') + (k.closest('#lekOevPlads') ? '' : '/udenfor'); }).join(', ') + ')'); if (!kal) continue;
      var gut = kal.querySelector('.kok-krop > .kok-gut'), gr = gut.getBoundingClientRect(), kl = [].filter.call(gut.querySelectorAll('.kok-kl'), syn), forrige = null;
      tjek(kl.length >= 10, t + ': kun ' + kl.length + ' timer i tidsaksen');
      kl.forEach(function (k) { var cs = getComputedStyle(k), r = k.getBoundingClientRect(), nv = t + ' »' + ren(k.textContent) + '«';
        tjek(parseFloat(cs.fontSize) >= 12.5, nv + ': ' + cs.fontSize + ', ikke husets klokkeslæt 12,5 px');
        tjek(cs.color === 'rgb(104, 104, 104)', nv + ': farven er ' + cs.color + ', ikke husets grå #686868');
        tjek(r.left >= gr.left - 0.5 && r.right <= gr.right + 0.5, nv + ': står uden for tidsaksen (' + Math.round(r.left) + '–' + Math.round(r.right) + ' mod ' + Math.round(gr.left) + '–' + Math.round(gr.right) + ')');
        tjek(k.scrollWidth <= k.clientWidth + 1 || k.clientWidth === 0, nv + ': teksten er skåret');
        if (forrige) tjek(r.top >= forrige.bottom + 2, nv + ': rører timen over');
        forrige = r; }); }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2KL FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.slice(0, 8).map(function (f) { return 'SELE M2KL FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2KL OK ' + B + ' (' + n + ' tjek)');
})();