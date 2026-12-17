/* NAESTEMODUL (Birgit-testen 16/12, fund 14, via Le Chef 17/12, prioritet 1: »Videre til næste modul« førte kunden til en låst side). Som YOU GOT THIS-kunde, der lige har gjort
   Modul 2 færdig (Modul 0–2 set, opgaver klaret, skemaet sendt), på 390 og 1440. Invarianten i hvert tilfælde: siger popuppens knap »Videre«, åbner trykket en lektion UDEN låseark;
   er næste lektion låst, siger knappen ikke »Videre«, og trykket åbner hverken låsearket eller en låst lektion. Kunden ender aldrig på en låst side.
   1 · Modul 3 låst af datoen.  2 · Modul 3 uden video (ikke i kundens liste) og Modul 4 låst af datoen.  3 · Modul 3 uden video, Modul 4 åben.
   4 · Modul 3 åben efter datoen, men dens første lektion låst af »én ad gangen« (lekLaastAfForrige).  Intet gemmes (alle gem er slået fra i prøven). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var popTxt = function () { var p = document.getElementById('modslutPop'); return p ? { titel: ren((p.querySelector('.modslut-titel') || {}).textContent), knap: ren((p.querySelector('.modslut-knap') || {}).textContent) } : null; };
  var arkOpe = function () { var a = document.querySelector('.ark-slor.on'); return a ? ren(a.textContent).slice(0, 90) : ''; };
  function erstat(navn, fn) { var gl = window[navn]; window[navn] = fn; try { eval(navn + ' = window["' + navn + '"]'); } catch (e) {} return gl; }
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    erstat('ygtAltAabent', function () { return false; }); try { SOM_KUNDE = ""; } catch (e) {}
    ['kursusBlobGem', 'kursusGemLocal', 'modulAfslGem', 'lekAabenHusk', 'nuAabentSet', 'snForloebSync'].forEach(function (f) { if (typeof window[f] === 'function') erstat(f, function () {}); });
    erstat('oevKlaret', function () { return true; });
    T(typeof modulAfslMaa === 'function' && modulAfslMaa(), 'selen er ikke en YOU GOT THIS-kunde med modulpopupper (modulAfslMaa)');
    try { if (LEK_AABEN) lukLektion(); } catch (e) {}
    /* Prøvedata: Modul 0 = basens 1, Modul 1 = 2, Modul 2 = 3, Modul 3 = 4, Modul 4 = 5 */
    var PL = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2', '5-1', '5-2'].map(function (id) { return { id: id, titel: 'Prøvelektion ' + id, video: 'https://vimeo.com/1', ovelse: [] }; });
    PL.forEach(function (l) { if (!KURSUS_LEKTIONER.some(function (x) { return x.id === l.id; })) KURSUS_LEKTIONER.push(l); });
    var LISTE = PL.slice(); erstat('kursusLektionerAktive', function () { return LISTE.slice(); });
    erstat('kursusAdgang', function () { return null; }); erstat('kursusReserveSkjult', function () { return false; });
    erstat('lekLaastAfSkema', function () { return false; }); OB_SKEMA = true;
    Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; });
    ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2'].forEach(function (id) { KURSUS_SET[id] = true; });
    var LAAST = {}, glML = ygtModulLaast; erstat('ygtModulLaast', function (nr) { return !!LAAST[String(parseInt(nr, 10))]; });
    var glLF = lekLaastAfForrige, FORRIGE = null;
    erstat('lekLaastAfForrige', function (id) { return (FORRIGE && FORRIGE[id]) ? { fra: '3.2', tekst: 'Lektion ' + lekVisNr(id) + ' åbner, når opgaven til lektion 3.2 er gennemført.' } : glLF.apply(this, arguments); });
    var lukAlt = async function () { try { modulAfslLuk(); } catch (e) {} try { arkLuk && arkLuk(true); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(400); };
    async function tilfaelde(nav, opsaet, maaAabne) {
      LAAST = {}; FORRIGE = null; LISTE = PL.slice(); opsaet(); await lukAlt();
      MODUL_AFSL = { _fra: new Date(Date.now() - 864e5).toISOString() }; MODUL_AFSL_HENTET = true; MODUL_AFSL_VENTER = '';
      T(modulErFaerdig('3'), nav + ': Modul 2 står ikke som færdigt i prøven');
      modulAfslVis('3'); await V(300); var p = popTxt();
      if (!p) { T(false, nav + ': popuppen »Modul 2 gennemført« tegnes ikke'); return; }
      var videre = /^Videre/i.test(p.knap);
      try { document.querySelector('#modslutPop .modslut-knap').click(); } catch (e) {} await V(900);
      var ark = arkOpe(), aaben = LEK_AABEN ? String(LEK_AABEN) : '';
      var laastLek = aaben && (ygtModulLaast(modulNrFor(aaben)) || lekLaastAfForrige(aaben));
      T(!/åbner/i.test(ark), nav + ': »' + p.knap + '« ender på låsearket »' + ark + '«');
      T(!laastLek, nav + ': »' + p.knap + '« åbner den låste lektion ' + aaben);
      if (videre) T(!!aaben && !ark, nav + ': knappen siger »' + p.knap + '«, men ingen lektion åbner (åben: ' + (aaben || 'ingen') + ', ark: »' + ark + '«)');
      if (maaAabne) T(videre && aaben === maaAabne, nav + ': næste lektion ' + maaAabne + ' er åben, men knappen siger »' + p.knap + '« og åbner ' + (aaben || 'intet'));
      set.push(nav + ' → ' + p.knap + (aaben ? ' (' + aaben + ')' : ''));
      await lukAlt();
    }
    await tilfaelde('1 · Modul 3 låst af datoen', function () { LAAST['4'] = 1; LAAST['5'] = 1; }, '');
    await tilfaelde('2 · Modul 3 uden video, Modul 4 låst', function () { LISTE = PL.filter(function (l) { return modulNrFor(l.id) !== '4'; }); LAAST['5'] = 1; }, '');
    await tilfaelde('3 · Modul 3 uden video, Modul 4 åben', function () { LISTE = PL.filter(function (l) { return modulNrFor(l.id) !== '4'; }); }, '5-1');
    await tilfaelde('4 · Modul 3 låst af »én ad gangen«', function () { FORRIGE = { '4-1': 1 }; }, '');
    await tilfaelde('5 · Modul 3 åben', function () {}, '4-1');
    erstat('ygtModulLaast', glML); erstat('lekLaastAfForrige', glLF);
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log('SELE NAESTEMODUL SET ' + W + ': ' + set.join(' ¦ '));
  console.log(fejl.length ? 'SELE NAESTEMODUL FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE NAESTEMODUL OK ' + W + ' (' + n + ' tjek)');
}, 2500);
