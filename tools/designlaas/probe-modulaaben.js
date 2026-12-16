/* MODULAABEN (Hans og Mette på live 3775, 16/12, HØJ: efter 0.5 sagde popuppen »Modul 0 gennemført · Modul 1 er nu åben · Videre til Modul 1«, selv om 0.6 »Find dit udgangspunkt« ikke var sendt,
   og knappen åbnede straks »Modul 1 åbner, når du har fundet dit udgangspunkt«. Birgit: »Først er det åbent, så er det lukket?«). Som YOU GOT THIS-kunde på 390 og 1440:
   A · 0.1–0.5 set, 0.6 ikke sendt: ingen modulpopup, og Modul 0 er ikke mærket gennemført.
   B · popuppen lover aldrig et lukket modul: står næste modul låst (af skemaet eller af datoen), siger knappen ikke »Videre«, titlen ikke »er nu åben«, og knappen åbner ingen låst lektion.
   C · efter »Send« i 0.6: popuppen kommer nu, knappen hedder »Videre …«, og et tryk åbner Modul 1's første lektion uden låseark.
   Faldt på 72ce4fcc (3779), består med rettelsen. Intet gemmes (modulAfslGem er slået fra i prøven). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var pop = function () { return document.getElementById('modslutPop'); };
  var popTxt = function () { var p = pop(); return p ? { titel: ren((p.querySelector('.modslut-titel') || {}).textContent), knap: ren((p.querySelector('.modslut-knap') || {}).textContent) } : null; };
  var arkOpe = function () { var a = document.querySelector('.ark-slor.on'); return a ? ren(a.textContent).slice(0, 90) : ''; };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; try { ygtAltAabent = window.ygtAltAabent; } catch (e) {}
    try { SOM_KUNDE = ""; } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { kursusBlobGem = window.kursusBlobGem; kursusGemLocal = window.kursusGemLocal; } catch (e) {}
    T(typeof modulAfslMaa === 'function' && modulAfslMaa(), 'selen er ikke en YOU GOT THIS-kunde med modulpopupper (modulAfslMaa)');
    window.modulAfslGem = function () {}; try { modulAfslGem = window.modulAfslGem; } catch (e) {}
    window.oevKlaret = function () { return true; }; try { oevKlaret = window.oevKlaret; } catch (e) {}
    try { if (LEK_AABEN) lukLektion(); } catch (e) {}
    if (!modulAfslLektioner('1').length) {   /* portens sele har ingen publicerede lektioner: prøvedata (Modul 0 = basens 1, Modul 1 = 2, Modul 2 = 3) */
      var PL = ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1', '2-2', '3-1'].map(function (id) { return { id: id, titel: 'Prøvelektion ' + id, video: 'https://vimeo.com/1' }; });
      PL.forEach(function (l) { KURSUS_LEKTIONER.push(l); });
      window.kursusLektionerAktive = function () { return PL.slice(); }; try { kursusLektionerAktive = window.kursusLektionerAktive; } catch (e) {}
    }
    var L0 = modulAfslLektioner('1'), L1 = modulAfslLektioner('2');
    T(L0.length >= 2 && L1.length >= 1, 'Modul 0 eller Modul 1 har ingen lektioner i selen (' + L0.length + '/' + L1.length + ')');
    L0.forEach(function (l) { KURSUS_SET[l.id] = true; }); L1.forEach(function (l) { delete KURSUS_SET[l.id]; });
    /* A */
    OB_SKEMA = false; MODUL_AFSL = { _fra: new Date(Date.now() - 864e5).toISOString() }; MODUL_AFSL_HENTET = true; MODUL_AFSL_VENTER = '';
    var vist = false; try { vist = modulAfslTjek(L0[L0.length - 1].id) && modulAfslVisVenter(); } catch (e) {}
    await V(300);
    var pA = popTxt();
    T(!pA, 'A: efter 0.5 uden 0.6 kommer modulpopuppen (»' + (pA ? pA.titel + ' · ' + pA.knap : '') + '«)');
    T(!MODUL_AFSL['1'], 'A: Modul 0 er mærket gennemført, før 0.6 er sendt');
    try { modulAfslLuk(); } catch (e) {}
    /* B · skemaet låser */
    modulAfslVis('1'); await V(200); var pB = popTxt();
    T(!!pB, 'B: modulAfslVis tegner ingen popup');
    if (pB) {
      T(!/^Videre/i.test(pB.knap), 'B: Modul 1 er låst af skemaet, men knappen siger »' + pB.knap + '«');
      T(!/er nu åben/i.test(pB.titel), 'B: Modul 1 er låst af skemaet, men titlen siger »' + pB.titel + '«');
      var lkB = LEK_AABEN; try { document.querySelector('#modslutPop .modslut-knap').click(); } catch (e) {} await V(700);
      T(!(LEK_AABEN && L1.some(function (l) { return String(l.id) === String(LEK_AABEN); })) && !/udgangspunkt/i.test(arkOpe()), 'B: knappen åbner en låst lektion eller låsearket (»' + arkOpe() + '«)');
      try { arkLuk && arkLuk(); } catch (e) {} try { if (LEK_AABEN && LEK_AABEN !== lkB) lukLektion(); } catch (e) {}
    }
    try { modulAfslLuk(); } catch (e) {} await V(300);
    /* B · datoen låser (Modul 1 færdig, Modul 2 åbner om 7 dage — samme fejl i popuppen efter Modul 1) */
    var L2 = modulAfslLektioner('3');
    if (L2.length) {
      OB_SKEMA = true; var glL = ygtModulLaast; window.ygtModulLaast = function (nr) { return String(nr) === '3' ? true : glL.apply(this, arguments); }; try { ygtModulLaast = window.ygtModulLaast; } catch (e) {}
      modulAfslVis('2'); await V(200); var pD = popTxt();
      if (pD) { T(!/^Videre/i.test(pD.knap), 'B: Modul 2 er låst af datoen, men knappen efter Modul 1 siger »' + pD.knap + '«');
        try { document.querySelector('#modslutPop .modslut-knap').click(); } catch (e) {} await V(700);
        T(!(LEK_AABEN && L2.some(function (l) { return String(l.id) === String(LEK_AABEN); })), 'B: knappen efter Modul 1 åbner en lektion i det låste Modul 2'); }
      else T(false, 'B: popuppen efter Modul 1 tegnes ikke');
      window.ygtModulLaast = glL; try { ygtModulLaast = glL; } catch (e) {} try { modulAfslLuk(); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(300);
    }
    /* C · 0.6 sendt */
    OB_SKEMA = true; MODUL_AFSL = { _fra: new Date(Date.now() - 864e5).toISOString() };
    T(typeof modulAfslEfterSkema === 'function', 'C: »Send« i 0.6 kalder ikke modulets afslutning (modulAfslEfterSkema findes ikke)');
    T(typeof saveSkemaInd === 'function' && /modulAfslEfterSkema\(\)/.test(String(saveSkemaInd)), 'C: skemaets »Send« (saveSkemaInd) kalder ikke modulAfslEfterSkema');
    try { modulAfslEfterSkema(); } catch (e) {} await V(500);
    var pC = popTxt();
    T(!!pC, 'C: efter »Send« i 0.6 kommer Modul 0\'s popup ikke');
    if (pC) {
      T(/^Videre/i.test(pC.knap), 'C: knappen efter 0.6 siger »' + pC.knap + '«');
      try { document.querySelector('#modslutPop .modslut-knap').click(); } catch (e) {} await V(1200);
      T(String(LEK_AABEN) === String(L1[0].id) && !arkOpe(), 'C: »' + pC.knap + '« åbner ikke Modul 1\'s første lektion (åben: ' + LEK_AABEN + ', ark: »' + arkOpe() + '«)');
      console.log('SELE MODULAABEN SET ' + W + ': ' + pC.titel + ' · ' + pC.knap);
    }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE MODULAABEN FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE MODULAABEN OK ' + W + ' (' + n + ' tjek)');
}, 2500);
