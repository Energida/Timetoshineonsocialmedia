/* M2TILDAG (ekstern test af Modul 2 16/12, QA16): »Tilføj dag« i kontoudtoget (2.3) lå på telefonen inde i den vandrette dagrække og kunne kun ses, når man rullede sidelæns.
   Telefonen: fire dage, hver af dem valgt — »Tilføj dag« står helt synlig på skærmen, inde i kalenderen, uden for den vandrette dagrække, og et tryk rammer knappen selv. Computeren: syv dage (Le Chef 16/12), også rullet halvvejs og til sidste dag — knappen står i kalenderen og kan trykkes. 360, 390, 1440 og 1920. Prøvedata, intet gemmes. */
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
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; var dd = innerWidth < 900 ? [rdPlus(rdIdag(), -4), rdPlus(rdIdag(), -3), rdPlus(rdIdag(), -2), d1] : [rdPlus(rdIdag(), -7), rdPlus(rdIdag(), -6), rdPlus(rdIdag(), -5), rdPlus(rdIdag(), -4), rdPlus(rdIdag(), -3), rdPlus(rdIdag(), -2), d1]; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: dd, p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00', f: 'y' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };


    var t = await tilSidst(ls); await V(400);
    var kal = function () { return [].filter.call(document.querySelectorAll('#lekOevPlads .kok-kal'), function (k) { return syn(k) && !k.closest('.kok-flise-eks') && !k.classList.contains('kok-eks'); })[0]; };
    tjek(!!kal(), 'skemaet står ikke på siden');
    var maal = function (hvor) { var k = kal(); if (!k) return; var b = k.querySelector('.kok-tilfoej'); tjek(!!b && syn(b), hvor + ': »Tilføj dag« findes ikke'); if (!b) return;
      var r = b.getBoundingClientRect(), kr = k.getBoundingClientRect();
      tjek(r.left >= 0 && r.right <= innerWidth + 0.5, hvor + ': »Tilføj dag« står uden for skærmen (' + Math.round(r.left) + '–' + Math.round(r.right) + ' af ' + innerWidth + ')');
      tjek(r.left >= kr.left - 0.5 && r.right <= kr.right + 0.5, hvor + ': »Tilføj dag« står uden for kalenderen');
      var p = b.parentElement, skjult = false; while (p && p !== document.body) { var cs = getComputedStyle(p); if (/auto|scroll|hidden/.test(cs.overflowX)) { var pr = p.getBoundingClientRect(); if (r.left < pr.left - 0.5 || r.right > pr.right + 0.5) skjult = true; } p = p.parentElement; }
      tjek(!skjult, hvor + ': »Tilføj dag« er skåret af en ramme, der skal rulles sidelæns');
      var q = b.parentElement, iRul = false; while (q && q !== k) { if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 1) iRul = (q.className || q.tagName); q = q.parentElement; }
      if (innerWidth < 900) tjek(!iRul, hvor + ': »Tilføj dag« ligger inde i en vandret række, der ruller (' + iRul + '); den står kun fast med sticky, og testen 16/12 så den uden for billedet');
      if (r.top >= 0 && r.bottom <= innerHeight) { var h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); tjek(!!h && (h === b || b.contains(h)), hvor + ': et tryk på »Tilføj dag« rammer noget andet'); } };
    if (innerWidth < 900) { for (var i = 0; i < dd.length; i++) { try { ktDagTlf(dd[i]); } catch (e) {} await V(500); var k = kal(); if (k) k.scrollIntoView({ block: 'start' }); await V(200); maal('dag ' + (i + 1) + ' af ' + dd.length + ' valgt'); } }
    else { var k2 = kal(); if (k2) k2.scrollIntoView({ block: 'start' }); await V(200); maal('syv dage'); var gi = k2 && k2.querySelector('.kok-gitter');
      if (gi) { gi.scrollLeft = gi.scrollWidth / 2; await V(200); maal('syv dage, rullet halvvejs'); gi.scrollLeft = gi.scrollWidth; await V(200); maal('syv dage, rullet til sidste dag'); gi.scrollLeft = 0; } }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2TILDAG FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2TILDAG FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2TILDAG OK ' + B + ' (' + n + ' tjek)');
})();