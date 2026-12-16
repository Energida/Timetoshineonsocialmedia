/* M2KONTROL (Hans og Mette + Birgit, brugertestene af Modul 2 16/12, via Le Chef) — 2.8 »Kan jeg gøre noget ved det?«, som kunde på 390 og 1440, side for side:
   1) kontrolcirklen på de tre cirkelsider viser, hvilken ring spørgsmålet gælder: netop den ring har husets røde kant (#FC2404), og dens etiket står sort #1A1A1A (H&M 14);
   2) etiketterne i cirklen er mindst 12,5 px på skærmen (Birgit D; låsen 2/12);
   3) Idas sluttekst »Ligger det uden for din kontrol …« står OVER skrivefeltet på sidste side (H&M 15). Prøvedata i hukommelsen; intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('.lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity !== 0; };
  var fnd = function (T) { return [].concat.apply([], KURSUS_MODULER.map(function (m) { return m.lektioner || []; })).concat(KURSUS_LEKTIONER || []).find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === T; }); }); };
  var erFlise = function (el, plB) { if (!el || /^(BUTTON|A|INPUT|TEXTAREA|SELECT|LABEL)$/.test(el.tagName)) return false; var c = getComputedStyle(el), r = el.getBoundingClientRect(); if (r.width < plB * 0.5) return false;
    var ramme = ['Top', 'Right', 'Bottom', 'Left'].every(function (s) { return parseFloat(c['border' + s + 'Width']) >= 0.5 && /222,\s*222,\s*222/.test(c['border' + s + 'Color']); });
    var skygge = c.boxShadow && c.boxShadow !== 'none' && /255,\s*255,\s*255/.test(c.backgroundColor); return ramme || skygge; };
  var RING = { 1: 62, 2: 112, 3: 161 }, SPM = { 1: 'kontrol', 2: 'paavirk', 3: 'uden' };
  var maal = function (side) { var pl = document.getElementById('lekOevPlads'); if (!pl) { fejl.push(B + ' 2.8 side ' + side + ': opgaven står ikke'); return; }
    var c = [].filter.call(pl.querySelectorAll('.rd-cirkler svg'), syn)[0], ring = side >= 2 && side <= 4 ? side - 1 : 0; n++;
    if (ring) { if (!c) { fejl.push(B + ' 2.8 side ' + side + ': kontrolcirklen mangler'); return; }
      var roed = [].filter.call(c.querySelectorAll('circle'), function (k) { return /252,\s*36,\s*4|#fc2404/i.test(k.getAttribute('stroke') + ' ' + getComputedStyle(k).stroke); }).map(function (k) { return +k.getAttribute('r'); }); n++;
      if (roed.length !== 1 || roed[0] !== RING[ring]) fejl.push(B + ' 2.8 side ' + side + ': cirklen viser ikke, hvilken ring spørgsmålet gælder (røde ringe: ' + (roed.join(',') || 'ingen') + ')');
      var tx = [].slice.call(c.querySelectorAll('text')), sk = c.getScreenCTM ? c.getScreenCTM().a : 1;
      tx.forEach(function (t) { n++; var px = parseFloat(getComputedStyle(t).fontSize) * sk; if (px < 12.49) fejl.push(B + ' 2.8 side ' + side + ': »' + t.textContent + '« er ' + px.toFixed(1) + ' px på skærmen (skal være mindst 12,5)'); });
      var sort = tx.filter(function (t) { return /1a1a1a|26,\s*26,\s*26/i.test(t.getAttribute('fill') + ' ' + getComputedStyle(t).fill); }).map(function (t) { return t.textContent; }).join(' '); n++;
      var ventet = { 1: 'Det, du kan kontrollere', 2: 'Det, du kan påvirke', 3: 'Uden for din kontrol' }[ring]; if (sort !== ventet) fejl.push(B + ' 2.8 side ' + side + ': etiketten for ringen står ikke sort (sort: »' + sort + '«)');
      [].forEach.call(c.querySelectorAll('text'), function (t) { n++; var q = t.getBoundingClientRect(), s = c.getBoundingClientRect(); if (q.left < s.left || q.right > s.right) fejl.push(B + ' 2.8 side ' + side + ': »' + t.textContent + '« går ud over cirklen'); }); }
    else if (c) { n++; }
  };
  var tjek0 = function (ok, t) { n++; if (!ok) fejl.push(B + ' ' + t); };
  var glSvar = JSON.stringify(KURSUS_SVAR || {}), glK2 = typeof KT_VEJL2 !== 'undefined' ? KT_VEJL2 : undefined;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); try { oevelserFlet(); } catch (e) {}
    try { KT_VEJL2 = true; } catch (e) {} try { K24_DEL = true; } catch (e) {}
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var titler = function (T) { ll[0].titel = TT.synlig; ll[1].titel = T === 'usynlig' ? 'Pause' : TT.usynlig; ll[2].titel = T === 'synlig' ? 'Pause' : TT[T]; ll[3].titel = 'Næste lektion'; oevelserFlet(); };   /* prøvefladens modul har fire lektioner; opgavens art følger titlen (som M2TEKST) */
    titler('synlig');
    var sat = function (lek, type, o) { var ix = lek.ovelse.findIndex(function (x) { return x && x.type === type; }); KURSUS_SVAR[lek.id] = KURSUS_SVAR[lek.id] || {}; if (o === null) delete KURSUS_SVAR[lek.id][ovNoegle(lek, ix)]; else KURSUS_SVAR[lek.id][ovNoegle(lek, ix)] = JSON.stringify(o); };
    var d1 = rdPlus(rdIdag(), -2), ls = fnd('synlig'), lu = null, MED = { dage: [d1], p: [{ id: 'pa1', d: d1, t: 'PRØVE et', fra: 420, til: 480 }, { id: 'pa2', d: d1, t: 'PRØVE to', fra: 540, til: 600, f: 'r' }] };
    try { delete ovelseKladdeHent()[ls.id]; } catch (e) {}
    var ls = fnd('synlig'), d1 = rdPlus(rdIdag(), -2); lu = fnd('usynlig'); if (lu) sat(lu, 'usynlig', { p: [{ id: 'pt1', d: d1, t: 'PRØVE tanke', f: 'r' }] });
    var lv = fnd('vedantager'); if (lv) sat(lv, 'vedantager', { tanke: 'PRØVE tanken fra 2.7' });
    titler('kontrol'); var l = fnd('kontrol'); if (!l) { fejl.push(B + ' 2.8: fandt ikke opgaven'); } else {
      RD_SIDE = {}; LEK_OEV = null; lekOevFortsaet(l.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(600);
      var N = RD_SIDE_N.kontrol || 1; tjek0(N >= 6, '2.8 har ' + N + ' sider (ventet 6)');
      for (var g = 0; g < 8; g++) { maal((RD_SIDE.kontrol || 0) + 1); if ((RD_SIDE.kontrol || 0) >= N - 1) break; rdSideGaa('kontrol', 1); await V(700); }
      var pl = document.getElementById('lekOevPlads'), sl = [].filter.call(pl.querySelectorAll('p'), function (p) { return syn(p) && /Ligger det uden for din kontrol/.test(p.textContent); })[0], fe = [].filter.call(pl.querySelectorAll('textarea'), syn).pop();
      tjek0(!!sl && !!fe, 'sidste side: sluttekst eller skrivefelt mangler'); if (sl && fe) tjek0(sl.getBoundingClientRect().bottom <= fe.getBoundingClientRect().top + 1, 'sidste side: »Ligger det uden for din kontrol …« står under skrivefeltet (skal stå over)'); }
  } catch (e) { fejl.push(B + ' prøven fejlede: ' + e.message); }
  try { ll.forEach(function (x, i) { x.titel = glT[i]; }); oevelserFlet(); } catch (e) {}
  try { var gs = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(gs).forEach(function (q) { KURSUS_SVAR[q] = gs[q]; }); } catch (e) {}
  try { if (glK2 !== undefined) KT_VEJL2 = glK2; } catch (e) {} try { K24_DEL = false; } catch (e) {} try { RD_SIDE = {}; } catch (e) {}
  console.log(fejl.length ? ['SELE M2KONTROL FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek)'].concat(fejl.map(function (f) { return 'SELE M2KONTROL FEJL ' + f.slice(0, 150); })).join(' | ') : 'SELE M2KONTROL OK ' + B + ' (' + n + ' tjek)');
})();
