/* SKEMAKVIT (Hans og Mette på live 3775, 16/12, fund 2: efter »Send til Ida« i 0.6 forsvandt skemaet bare, og listen stod på »5 af 6 gennemført · 83 %« uden flueben ved 0.6 til genindlæsning. Birgit: »Kom det af sted?«).
   Som YOU GOT THIS-kunde på 390 og 1440, ad begge veje ind i skemaet — trykket på 0.6 i listen og låsearkets/Forsidens knap »Find dit udgangspunkt« (openSkema):
   3 s efter »Send« står en kvittering (Modul 0's popup eller flisen »Dit spørgeskema er modtaget«), og listen viser 0.6 med flueben og ikke »5 af 6«.
   Faldt på 72ce4fcc (3779) ad vejen gennem låsearket, består med MODULAABEN + rettelsen. Intet gemmes (skema_svar svarer fra prøven). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; try { ygtAltAabent = window.ygtAltAabent; } catch (e) {} try { SOM_KUNDE = ""; } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { kursusBlobGem = window.kursusBlobGem; kursusGemLocal = window.kursusGemLocal; } catch (e) {}
    try { window.modulAfslGem = function () {}; modulAfslGem = window.modulAfslGem; } catch (e) {}
    window.oevKlaret = function () { return true; }; try { oevKlaret = window.oevKlaret; } catch (e) {}
    var from0 = sb.from.bind(sb); sb.from = function (t) { if (t !== 'skema_svar') return from0(t); var b = { insert: function () { return b; }, select: function () { return Promise.resolve({ data: [{ id: 1 }], error: null }); }, eq: function () { return b; }, maybeSingle: function () { return Promise.resolve({ data: null, error: null }); }, then: function (a) { return Promise.resolve({ data: [], error: null }).then(a); } }; return b; };
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true; window.__FT_KLAR = true;
    if (!modulAfslLektioner('1').length) {   /* portens sele: appens egne moduler gøres synlige (publiceret, adgang, video) — prøvedata */
      window.pubErPubliceret = function () { return true; }; window.kursusAdgang = function () { return null; }; window.lekHarVideo = function () { return true; };
      try { pubErPubliceret = window.pubErPubliceret; kursusAdgang = window.kursusAdgang; lekHarVideo = window.lekHarVideo; } catch (e) {}
    }
    console.log('SELE SKEMAKVIT INFO ' + W + ' lektioner i Modul 0: ' + modulAfslLektioner('1').length);
    var L0 = modulAfslLektioner('1'); L0.forEach(function (l) { KURSUS_SET[l.id] = true; });
    var veje = ['listen', 'arket'];
    for (var vi = 0; vi < veje.length; vi++) { var vej = veje[vi];
    try { modulAfslLuk(); } catch (e) {} try { skemaWizLuk(); } catch (e) {} try { lekSkemaUd(); } catch (e) {} try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(400); SKEMA_ANSWERS = {};
    OB_SKEMA = false; MODUL_AFSL = { _fra: new Date(Date.now() - 864e5).toISOString() }; MODUL_AFSL_HENTET = true;
    visLektion(L0[L0.length - 1].id); await V(1500);
    var rk = [].find.call(document.querySelectorAll('.lks-fl'), function (e) { return syn(e) && /Find dit udgangspunkt/.test(e.textContent); });
    T(!!rk, vej + ': punktet 0.6 står ikke i listen');
    window.__SKEMA_INTRO_SET = true;
    if (vej === 'listen') { if (rk) { rk.click(); await V(1500); } try { if (LEK_SKEMA) lekSkemaTegn(); } catch (e) {} await V(600); } else { openSkema('inden_start'); await V(1200); }
    var def = SKEMAER[SKEMA_KEY] || SKEMAER.inden_start; def.sp.forEach(function (s, i) { if (SKEMA_ANSWERS['q' + (i + 1)] === undefined || SKEMA_ANSWERS['q' + (i + 1)] === '') SKEMA_ANSWERS['q' + (i + 1)] = s.t === 'open' ? 'Prøvesvar' : (s.o && s.o[0]) || 3; });
    console.log('SELE SKEMAKVIT INFO ' + W + ' ' + vej + ' foer send: LEK_SKEMA=' + LEK_SKEMA + ' popup=' + syn(document.getElementById('skemaBack')) + ' lekMb=' + lekMb());
    await saveSkemaInd(); await V(400);
    var t04 = ren(document.body.innerText).match(/Tusind tak[^.]*\.|Dit spørgeskema er modtaget[^.]*\./); console.log('SELE SKEMAKVIT INFO ' + W + ' ' + vej + ' 0,4 s: ' + (t04 ? t04[0] : 'ingen tak'));
    await V(3000);
    var pop = document.getElementById('modslutPop'), gjort = [].find.call(document.querySelectorAll('.lk-skema-gjort'), syn);
    var kv = (pop ? 'popup »' + ren((pop.querySelector('.modslut-titel') || {}).textContent) + '«' : '') + (gjort ? ' flise »' + ren(gjort.textContent).slice(0, 60) + '«' : '');
    T(!!(pop || gjort), vej + ': ingen kvittering 3 s efter »Send til Ida«');
    var rk2 = [].find.call(document.querySelectorAll('.lks-fl'), function (e) { return syn(e) && /Find dit udgangspunkt/.test(e.textContent); });
    T(!!(rk2 && rk2.classList.contains('set')), vej + ': listen viser ikke 0.6 med flueben efter »Send«');
    var tael = [].find.call(document.querySelectorAll('.lks-top, .lks-pct, [class*=lks-hd], [class*=lks-status]'), syn);
    var bodyT = ren(document.body.innerText).match(/(\d+) af (\d+) gennemført|Alle \d+ gennemført/);
    T(!(bodyT && /^5 af 6/.test(bodyT[0])), vej + ': listen står stadig på »' + (bodyT ? bodyT[0] : '') + '«');
    console.log('SELE SKEMAKVIT INFO ' + W + ' ' + vej + ' efter 3,4 s: ' + (kv || 'ingen') + ' · liste: ' + (bodyT ? bodyT[0] : '?') + ' · LEK_AABEN=' + LEK_AABEN);
    }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE SKEMAKVIT FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE SKEMAKVIT OK ' + W + ' (' + n + ' tjek)');
}, 2500);
