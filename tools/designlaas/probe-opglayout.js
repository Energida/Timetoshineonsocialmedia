/* OPGLAYOUT (Ida 14/12 22.20: »Knapperne UNDER Flisen!! … gør nu de slides layout ens med de andre« · 22.23: »husk altid at ramme tingene ind« · 22.22: én rød knap).
   Som kunde på 390 og 1440, hver side i opgaverne i Modul 2 (2.3 side 1–4 med 0 og med dage, 2.4–2.8 side for side, kontakterne KT_VEJL2/K24_DEL tændt):
   1) knaprækken ligger UNDER opgavefliserne (aldrig inde i dem eller over dem), 2) al tekst og hvert felt på siden ligger inde i en flise med 1 px #DEDEDE-ramme eller husets skygge
   (intet frit på den grå baggrund, undtagen knaprækken), 3) højst én rød handlingsknap på hver side i 2.3 og 2.4 (2.6 har i dag både »Tilføj tanke« og »Videre« røde — meldt til Le Chef 14/12). Prøvedata i hukommelsen; intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('.lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity !== 0; };
  var fnd = function (T) { return [].concat.apply([], KURSUS_MODULER.map(function (m) { return m.lektioner || []; })).concat(KURSUS_LEKTIONER || []).find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === T; }); }); };
  var erFlise = function (el, plB) { if (!el || /^(BUTTON|A|INPUT|TEXTAREA|SELECT|LABEL)$/.test(el.tagName)) return false; var c = getComputedStyle(el), r = el.getBoundingClientRect(); if (r.width < plB * 0.5) return false;
    var ramme = ['Top', 'Right', 'Bottom', 'Left'].every(function (s) { return parseFloat(c['border' + s + 'Width']) >= 0.5 && /222,\s*222,\s*222/.test(c['border' + s + 'Color']); });
    var skygge = c.boxShadow && c.boxShadow !== 'none' && /255,\s*255,\s*255/.test(c.backgroundColor); return ramme || skygge; };
  var maal = function (navn) { if (/med dage|side 4/.test(navn) && !document.querySelector('#lekOevPlads .kok-dag, #lekOevPlads .lk-pil, .lk-oev-kn') ) {}
    if (/med dage/.test(navn) && !/kt-vejl-side/.test((document.getElementById('lekOevPlads') || {}).className)) fejl.push(B + ' ' + navn + ': siden er ikke vejledningssiden');
    if (/^2\.3 side 4/.test(navn) && !/kt-kal-side/.test((document.getElementById('lekOevPlads') || {}).className)) fejl.push(B + ' ' + navn + ': siden er ikke kalendersiden (kunden har dage)');
    var main = document.getElementById('lekMain'), pl = document.getElementById('lekOevPlads'), kn = document.querySelector('#lekMain .lk-oev-kn'); n++;
    if (!syn(pl)) { fejl.push(B + ' ' + navn + ': opgavefliserne mangler'); return; }
    var P = pl.getBoundingClientRect();
    if (kn && syn(kn)) { n++; var K = kn.getBoundingClientRect(); if (K.top < P.bottom - 1) fejl.push(B + ' ' + navn + ': knaprækken ligger ikke under flisen (knaprækken ' + Math.round(K.top) + ', flisens bund ' + Math.round(P.bottom) + ')'); }
    var w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), t, fri = [], uden = [];
    while ((t = w.nextNode())) { if (!ren(t.nodeValue)) continue; var el = t.parentElement; if (!el || !syn(el) || el.closest('.lk-oev-kn, #lksTlf, .lks, script, style, #aktPop, .opg-mat-ned')) continue; n++;
      if (!pl.contains(el)) { fri.push(ren(t.nodeValue).slice(0, 30)); continue; }
      var ok = false; for (var a = el; a && a !== main; a = a.parentElement) { if (erFlise(a, P.width)) { ok = true; break; } if (a === pl) break; }
      if (!ok) uden.push(ren(t.nodeValue).slice(0, 30)); }
    [].forEach.call(pl.querySelectorAll('textarea, input:not([type=hidden]), button'), function (f) { if (!syn(f)) return; n++; var ok = false; for (var a = f.parentElement; a && a !== main; a = a.parentElement) { if (erFlise(a, P.width)) { ok = true; break; } if (a === pl) break; } if (!ok) uden.push('[' + (ren(f.textContent) || f.tagName.toLowerCase()).slice(0, 24) + ']'); });
    [].forEach.call(main.querySelectorAll('.opg-mat-ned'), function (mn) { if (!syn(mn)) return; n++; var M = mn.getBoundingClientRect(), K2 = kn && syn(kn) ? kn.getBoundingClientRect() : null; if (!K2 || M.top < K2.bottom - 0.5) fejl.push(B + ' ' + navn + ': »Materialer« står ikke under knaprækken (MATERIALERNED)'); [].forEach.call(mn.querySelectorAll('.lfil'), function (f) { n++; if (!erFlise(f, 0) && getComputedStyle(f).boxShadow === 'none') fejl.push(B + ' ' + navn + ': en fil under »Materialer« står ikke i en flise'); }); });   /* MATERIALERNED (Ida 17/12): »Materialer« står under knaprækken, hver fil i sin egen flise */
    if (fri.length) fejl.push(B + ' ' + navn + ': tekst står uden for opgavefliserne: »' + fri.slice(0, 3).join('« · »') + '«');
    if (uden.length) fejl.push(B + ' ' + navn + ': tekst eller felt står frit uden ramme: »' + uden.slice(0, 3).join('« · »') + '«');
    var rode = [].filter.call(main.querySelectorAll('.lk-pil, .kok-tilfoej, .lk-oev-kn button'), function (b) { return syn(b) && !b.closest('#lksTlf, .lks') && /252,\s*36,\s*4/.test(getComputedStyle(b).backgroundColor); }); n++;   /* handlingsknapper; farvede aktiviteter og farvevalg er ikke knapper */
    if (/^2\.[34] /.test(navn) && rode.length > 1) fejl.push(B + ' ' + navn + ': ' + rode.length + ' røde knapper (»' + rode.map(function (b) { return ren(b.textContent); }).join('« · »') + '«, Ida: én rød)');
  };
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
    /* 2.3: side 1–3 uden dage, side 3 og 4 med dage */
    sat(ls, 'synlig', null); LEK_OEV = null; KT_TRIN = {}; lekOevFortsaet(ls.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(500);
    for (var s = 1; s <= 3; s++) { ktTil(String(ls.id), s); await V(700); maal('2.3 side ' + s + (s === 3 ? ' (0 dage)' : '')); }
    sat(ls, 'synlig', MED); LEK_OEV = null; KT_TRIN = {}; lekOevFortsaet(ls.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(500); ktTil(String(ls.id), 3); await V(700); maal('2.3 side 3 (med dage)'); ktTil(String(ls.id), 4); await V(800); maal('2.3 side 4');
    lu = fnd('usynlig'); if (lu) sat(lu, 'usynlig', { p: [{ id: 'pt1', d: d1, t: 'PRØVE tanke', f: 'r' }] });
    var NR = { farve: '2.4', aendre: '2.5', usynlig: '2.6', vedantager: '2.7', kontrol: '2.8' };
    for (var T in NR) { titler(T); var l = fnd(T); if (!l) { fejl.push(B + ' ' + NR[T] + ': fandt ikke opgaven'); continue; }
      if (T === 'aendre') sat(l, 'aendre', { just: { pa2: 'r' } });
      RD_SIDE = {}; LEK_OEV = null; lekOevFortsaet(l.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(600);
      for (var g = 0; g < 8; g++) { maal(NR[T] + ' side ' + ((RD_SIDE[T] || 0) + 1)); if ((RD_SIDE[T] || 0) >= (RD_SIDE_N[T] || 1) - 1) break; rdSideGaa(T, 1); await V(700); } }
  } catch (e) { fejl.push(B + ' prøven fejlede: ' + e.message); }
  try { ll.forEach(function (x, i) { x.titel = glT[i]; }); oevelserFlet(); } catch (e) {}
  try { var gs = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(gs).forEach(function (q) { KURSUS_SVAR[q] = gs[q]; }); } catch (e) {}
  try { if (glK2 !== undefined) KT_VEJL2 = glK2; } catch (e) {} try { K24_DEL = false; } catch (e) {} try { RD_SIDE = {}; } catch (e) {}
  console.log(fejl.length ? ['SELE OPGLAYOUT FEJL ' + B + ': ' + fejl.length + ' fund'].concat(fejl.map(function (f) { return 'SELE OPGLAYOUT FEJL ' + f.slice(0, 75); })).join(' | ') : 'SELE OPGLAYOUT OK ' + B + ': knaprækken under flisen, alt rammet ind, højst én rød (' + n + ' tjek)');
})();
