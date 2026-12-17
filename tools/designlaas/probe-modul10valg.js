/* MODUL10VALG (Ida 17/12: »hvorfor kan jeg ikke vælge modul 10? Værktøjskassen?«) — Backstages »Vælg modul« gik fra Modul 0 til Modul 9 og »Intet modul«.
   MÅLT med live-data 17/12: lektionstabellen skriver kundens tal i modul-teksten (»Modul 0 · Introduktion« … »Modul 10 · Guides«, id »1-1« … »11-1«), Studios videoer basens
   (»Modul 1 · …« … »Modul 11 · Værktøjskassen«). Produktets moduler blev læst af teksten, så basens Modul 11 faldt fra. Prøvedata = de rigtige navne og id'er.
   A · »Vælg modul« (Flyt til › YOU GOT THIS) viser alle elleve moduler, også Modul 10, og et tryk på Modul 10 gemmer idéen i Værktøjskassen · B · »Ret idéen«s modulliste har Værktøjskassen
   · C · intet modul står dobbelt, og et produkts eget modul (»TTS · Modul 1«) står stadig. Intet skrives i basen (gemningen fanges). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var STUDIO = ['Modul 1 · Energi · Strategi · Resultat', 'Modul 2 · Mennesket', 'Modul 3 · Energibanken', 'Modul 4 · Aflæs din konto', 'Modul 5 · Fyld din konto', 'Modul 6 · De fire byggesten',
      'Modul 7 · Contentstrategien', 'Modul 8 · Contentmodellen', 'Modul 9 · Gør sociale medier til din bedste sælger', 'Modul 10 · En struktur der dur', 'Modul 11 · Værktøjskassen'];
    var LEK = [['1-1', 'Modul 0 · Introduktion'], ['2-1', 'Modul 1 · Mennesket'], ['3-1', 'Modul 2 · Energibanken'], ['4-2', 'Modul 3 · Aflæs din konto'], ['5-1', 'Modul 4 · Fyld din konto'],
      ['6-1', 'Modul 5 · De fire byggesten'], ['7-1', 'Modul 6 · Contentstrategien'], ['8-1', 'Modul 7 · Contentmodellen'], ['9-1', 'Modul 8 · Gør sociale medier til din bedste sælger'],
      ['10-1', 'Modul 9 · En struktur der dur'], ['11-1', 'Modul 10 · Guides'], ['11-2', 'Modul 10 · Guides']];
    KLIP_OPGAVER = STUDIO.map(function (m, i) { return { id: 'zz-k' + i, modul: m, titel: (i + 1) + '.1 Prøvelektion', status: 'klar' }; }).concat([{ id: 'zz-tts', modul: 'TTS · Modul 1', titel: 'TTS-lektion', status: 'klar' }]);
    PROD_LISTE = [{ id: 'yougotthis', navn: 'YOU GOT THIS', sortering: 1 }, { id: 'tts', navn: 'TTS', sortering: 2 }];
    PROD_LEK = LEK.map(function (x, i) { return { id: x[0], modul: x[1], titel: 'L' + i, sortering: i }; }).concat([{ id: 'tts-1', modul: 'TTS · Modul 1', titel: 'TTS', sortering: 99 }]);
    PROD_KOBL = new Set(LEK.map(function (x) { return 'yougotthis|' + x[0]; }).concat(['tts|tts-1']));
    window.klipHent = async function () { return KLIP_OPGAVER; };
    /* A · Studios liste for YOU GOT THIS (samme som »Vælg modul«-arket) */
    var l = studioModulListe('yougotthis'), noegler = l.map(function (m) { return m.k; });
    ok(noegler.length === 11, 'Vælg modul (YOU GOT THIS): ' + noegler.length + ' moduler, ikke 11 (' + noegler.join(', ') + ')');
    ok(noegler.indexOf('Modul 11') > -1, 'Vælg modul (YOU GOT THIS): Modul 10 · Værktøjskassen mangler (basens »Modul 11«)');
    ok(noegler.indexOf('Modul 0') === -1, 'Vælg modul (YOU GOT THIS): et »Modul 0«, som Studio ikke har, står i listen');
    var vk = l.find(function (m) { return m.k === 'Modul 11'; });
    ok(vk && /^Modul 10\b/.test(vk.n), 'Vælg modul: Værktøjskassen står ikke som »Modul 10« (' + (vk && vk.n) + ')');
    var dob = {}; l.forEach(function (m) { dob[m.n] = (dob[m.n] || 0) + 1; }); ok(!Object.keys(dob).some(function (k) { return dob[k] > 1; }), 'Vælg modul: et modul står to gange');
    /* Arket selv: tryk på Modul 10 og fang gemningen */
    var GEMT = null, glFlyt = window.bf3UdenProdFlyt;
    window.bf3UdenProdFlyt = function (type, id, pid, m) { GEMT = { type: type, pid: pid, m: m }; try { bsFlytLuk(); } catch (e) {} };
    bf3UdenProdModulArk('ideer', 'zz-ide', 'yougotthis'); await V(400);
    var a = document.querySelector('#bsFlytMenu .bs-flyt-ark') || document.getElementById('bsFlytMenu');
    var kn = a ? [].filter.call(a.querySelectorAll('button'), function (b) { return b.getClientRects().length; }) : [];
    var tekster = kn.map(function (b) { return ren(b.textContent); });
    var b10 = kn.find(function (b) { return /^Modul 10\b/.test(ren(b.textContent)); });
    ok(!!b10, 'Vælg modul-arket: ingen knap »Modul 10 …« (' + tekster.join(' | ') + ')');
    ok(tekster.indexOf('Intet modul') > -1, 'Vælg modul-arket: »Intet modul« mangler');
    if (b10) { b10.click(); await V(300); }
    ok(GEMT && GEMT.m === 'Modul 11', 'Vælg modul-arket: et tryk på Modul 10 gemmer ikke idéen i Værktøjskassen (' + JSON.stringify(GEMT) + ')');
    window.bf3UdenProdFlyt = glFlyt; try { bsFlytLuk(); } catch (e) {}
    /* B · »Ret idéen«s modulliste (Studios opgaver, produktets egne moduler) */
    var mi = (typeof miModulListe === 'function') ? miModulListe('yougotthis').map(function (m) { return m.k; }) : [];
    ok(mi.indexOf('Modul 11 · Værktøjskassen') > -1, 'Ret idéen › modul (YOU GOT THIS): Værktøjskassen mangler (' + mi.length + ' moduler)');
    ok(mi.length === 11, 'Ret idéen › modul (YOU GOT THIS): ' + mi.length + ' moduler, ikke 11');
    /* C · et produkts eget modul står stadig */
    var tts = studioModulListe('tts').map(function (m) { return m.k; });
    ok(tts.length === 1 && tts[0] === 'TTS · Modul 1', 'Vælg modul (TTS): produktets eget modul står ikke alene (' + tts.join(', ') + ')');
    /* D · NAVNET ÉT STED (Ida 17/12: »hvor er værktøjskassen blevet af som modul 10??«): lektionstabellen siger »Modul 10 · Guides«, Studios moduler-tabel »Værktøjskassen« (nr 11).
       Overalt i Backstage skal der stå »Modul 10 · Værktøjskassen« — aldrig »Guides« og aldrig »Modul 9« ved Værktøjskassen. */
    try { MODUL_INFO['11'] = Object.assign({}, MODUL_INFO['11'] || {}, { nr: 11, titel: 'Værktøjskassen' }); } catch (e) {}
    try { if (MODUL_TITLER) { delete MODUL_TITLER['Modul 10']; delete MODUL_TITLER['Modul 11']; } } catch (e) {}
    var glKM = KURSUS_MODULER.slice();
    KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(LEK.filter(function (x, i) { return i < 11; }).map(function (x) { return { titel: x[1], lektioner: [{ id: x[0], titel: 'Prøvelektion ' + x[0] }] }; })));
    var tekstAf = function (html) { var d = document.createElement('div'); d.innerHTML = html; return ren(d.textContent); };
    var navnTjek = function (hvor, t) {
      ok(/Modul 10 · Værktøjskassen/i.test(t), hvor + ': »Modul 10 · Værktøjskassen« står der ikke');
      ok(!/Guides/.test(t), hvor + ': modul 10 hedder »Guides«');
      ok(!/Modul 9 · (Guides|Værktøjskassen)/i.test(t), hvor + ': Værktøjskassen står som »Modul 9«');
    };
    var pp = document.getElementById('prodPanel'), egetPP = !pp; if (egetPP) { pp = document.createElement('div'); pp.id = 'prodPanel'; document.body.appendChild(pp); }
    var glPV = PROD_VALGT; PROD_VALGT = 'yougotthis'; try { prodRender(); } catch (e) { fejl.push('Produkter: prodRender fejlede: ' + e.message); }
    navnTjek('Backstage › Produkter', ren(pp.textContent)); PROD_VALGT = glPV; if (egetPP) pp.remove(); else pp.innerHTML = '';
    var lv = document.createElement('div'); lv.id = 'zzLekValg'; document.body.appendChild(lv);
    try { renderLekValg('zzLekValg', null); } catch (e) { fejl.push('Adgangskodens lektionsvalg: renderLekValg fejlede: ' + e.message); }
    navnTjek('Backstage › adgangskodens lektionsvalg', ren(lv.textContent)); lv.remove();
    var mn = (typeof modulNavnVis === 'function') ? modulNavnVis('Modul 10') : '';
    ok(mn !== 'Guides', 'Studios modulnavn for basens Modul 10 (En struktur der dur) er »Guides« — lektionstabellens tekst, forskudt én');
    var sl = studioModulListe('yougotthis').find(function (m) { return m.k === 'Modul 11'; });
    ok(sl && sl.n === 'Modul 10 · Værktøjskassen', 'Vælg modul: Værktøjskassen hedder »' + (sl && sl.n) + '«, ikke »Modul 10 · Værktøjskassen«');
    KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(glKM));
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE MODUL10VALG FEJL ' + W + ': ' + f); });
  console.log(fejl.length ? 'SELE MODUL10VALG FEJL ' + W + ': ' + fejl.length + ' fund' : 'SELE MODUL10VALG OK ' + W + ': »Vælg modul« og »Ret idéen« har alle elleve moduler med Modul 10 · Værktøjskassen, og et tryk gemmer i den (' + tjek + ' tjek)');
}, 1500);
