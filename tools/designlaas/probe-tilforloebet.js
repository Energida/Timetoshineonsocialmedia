/* TILFORLOEBET (ny kunde-gennemgangen 17/12 på live 3795, via Le Chef): efter Modul 1 sagde popuppen »Tilbage til Forløbet«, men trykket lukkede kun lektionen —
   kunden, der var kommet ind fra Forsiden, landede på Forsiden igen (390 og 1440). Invarianten: siger popuppens knap »Tilbage til …«, står kunden på Forløbet-siden
   (#screen12) bagefter, uden åben lektion — uanset om lektionen blev åbnet fra Forsiden eller fra Forløbet. Som YOU GOT THIS-kunde lige efter Modul 2, med Modul 3 låst
   af datoen. Intet gemmes (alle gem er slået fra i prøven). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  function erstat(navn, fn) { var gl = window[navn]; window[navn] = fn; try { eval(navn + ' = window["' + navn + '"]'); } catch (e) {} return gl; }
  var aktiv = function () { var s = [].filter.call(document.querySelectorAll('[id^=screen]'), function (e) { return e.classList.contains('active'); }); return s.map(function (e) { return e.id; }).join(','); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    erstat('ygtAltAabent', function () { return false; }); try { SOM_KUNDE = ""; } catch (e) {}
    ['kursusBlobGem', 'kursusGemLocal', 'modulAfslGem', 'lekAabenHusk', 'nuAabentSet', 'snForloebSync'].forEach(function (f) { if (typeof window[f] === 'function') erstat(f, function () {}); });
    erstat('oevKlaret', function () { return true; });
    T(typeof modulAfslMaa === 'function' && modulAfslMaa(), 'selen er ikke en YOU GOT THIS-kunde med modulpopupper (modulAfslMaa)');
    try { if (LEK_AABEN) lukLektion(); } catch (e) {}
    var PL = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2'].map(function (id) { return { id: id, titel: 'Prøvelektion ' + id, video: 'https://vimeo.com/1', ovelse: [] }; });
    PL.forEach(function (l) { if (!KURSUS_LEKTIONER.some(function (x) { return x.id === l.id; })) KURSUS_LEKTIONER.push(l); });
    erstat('kursusLektionerAktive', function () { return PL.slice(); });
    erstat('kursusAdgang', function () { return null; }); erstat('kursusReserveSkjult', function () { return false; });
    erstat('lekLaastAfSkema', function () { return false; }); OB_SKEMA = true;
    Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; });
    ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2'].forEach(function (id) { KURSUS_SET[id] = true; });
    var glML = ygtModulLaast; erstat('ygtModulLaast', function (nr) { return String(parseInt(nr, 10)) === '4'; });
    var lukAlt = async function () { try { modulAfslLuk(); } catch (e) {} try { arkLuk && arkLuk(true); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(400); };
    async function tilfaelde(nav, fra) {
      await lukAlt(); try { showTab(fra); } catch (e) {} await V(400);
      try { visLektion('3-2'); } catch (e) { T(false, nav + ': lektionen 3-2 åbner ikke: ' + e.message); return; } await V(700);
      MODUL_AFSL = { _fra: new Date(Date.now() - 864e5).toISOString() }; MODUL_AFSL_HENTET = true; MODUL_AFSL_VENTER = '';
      modulAfslVis('3'); await V(300);
      var p = document.getElementById('modslutPop'); var knap = p ? ren((p.querySelector('.modslut-knap') || {}).textContent) : '';
      if (!p) { T(false, nav + ': popuppen »Modul 2 gennemført« tegnes ikke'); return; }
      T(/^Tilbage til/i.test(knap), nav + ': knappen siger »' + knap + '« (ventet »Tilbage til …«, Modul 3 er låst)');
      try { p.querySelector('.modslut-knap').click(); } catch (e) {} await V(900);
      var a = aktiv(), aaben = LEK_AABEN ? String(LEK_AABEN) : '';
      T(!aaben, nav + ': »' + knap + '« efterlader lektionen ' + aaben + ' åben');
      T(a === 'screen12', nav + ': »' + knap + '« lander på ' + (a || 'ingen side') + ', ikke Forløbet (screen12)');
      set.push(nav + ' → ' + knap + ' → ' + (a || '?'));
    }
    await tilfaelde('1 · lektionen åbnet fra Forsiden', 3);
    await tilfaelde('2 · lektionen åbnet fra Forløbet', 12);
    erstat('ygtModulLaast', glML); await lukAlt();
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log('SELE TILFORLOEBET SET ' + W + ': ' + set.join(' ¦ '));
  console.log(fejl.length ? 'SELE TILFORLOEBET FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE TILFORLOEBET OK ' + W + ' (' + n + ' tjek)');
}, 2500);
