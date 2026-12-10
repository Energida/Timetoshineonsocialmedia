/* INDBAKKEN KUN I INDBAKKEN (Ida 10/12: »hvad helvede er dette!!! SLET hele min indbakke fra mit dashboard og placer dem kun i min indbakke«).
   VÆLTER 9/12 »Hjem efter formålet«: Hjem viser hverken »Beskeder til kunder« eller »Jeg skal bare have skrevet det ned«.
   Det, der kun stod på Hjem (feedback med 1-3 stjerner og skrevet tekst), står nu i Indbakkens »Beskeder til kunder«. Intet gemmes: hent og gem er stubbet. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var W = ['rodebutikGem', 'haengGemAlle', 'bf3BeskederHent', 'dtHent', 'rodebutikHent', 'venterHent', 'bf3ProdSikr', 'miSikrHentet', 'bf3SlHent'], gem = {};
  W.forEach(function (k) { gem[k] = window[k]; });
  var glR = window.RODEBUTIK, glB = window.BF3_BESKEDER, glDT = { k: DT.kunder, f: DT.feedback, h: DT.hentet, l: DT.log }, lavet = null;
  try {
    W.forEach(function (k) { window[k] = async function () { return k === 'bf3BeskederHent' ? BF3_BESKEDER : (k === 'venterHent' ? [] : undefined); }; });
    window.rodebutikGem = function () {}; window.haengGemAlle = function () {};
    BF3_BESKEDER = [{ kode: 'ZZA', fra: 'kunde', t: 'Hej Ida, jeg kan ikke finde lektion 3', dato: '2026-12-09', id: 'b2' }];
    RODEBUTIK = [{ id: 'zzn1', t: 'Ring til trykkeriet', dato: '2026-12-09' }];
    DT.kunder = [{ k: 'ZZC', navn: 'Mette Hansen', firma: 'Mettes Butik', status: 'staa', sidst: '2026-11-20' }];
    DT.feedback = [{ kode: 'ZZE', skema: 's', navn: 'n', svar: { stjerner: 2, kommentar: 'Lidt for langt' } }]; DT.hentet = Date.now(); DT.log = { set: {} };
    try { await dashForsideTegn(); } catch (e) {} await new Promise(function (r) { setTimeout(r, 900); });
    tjek(!document.getElementById('hjSkriv'), '»Beskeder til kunder« står stadig på Hjem');
    tjek(!document.getElementById('hjNoter'), '»Jeg skal bare have skrevet det ned« står stadig på Hjem');
    tjek(!document.getElementById('hjFormaal'), 'Hjem har stadig indbakke-blokken');
    tjek(!!document.getElementById('bsLive'), 'salgstallene er væk fra Hjem');
    if (!document.getElementById('bsIndbakke')) { lavet = document.createElement('div'); lavet.id = 'bsIndbakke'; document.body.appendChild(lavet); }
    try { await ib2Tegn(); } catch (e) { fejl.push('Indbakken kunne ikke tegnes: ' + (e && e.message)); }
    var ib = document.getElementById('bsIndbakke');
    tjek(!!(ib && ib.querySelector('[data-hjs="fb"]')), 'feedbacken med 2 stjerner står ikke i Indbakken');
    tjek(!!(ib && /Hej Ida, jeg kan ikke finde lektion 3/.test(ib.textContent)), 'kundens besked står ikke i Indbakken');
    tjek(!!(ib && /Ring til trykkeriet/.test(ib.textContent)), 'noten står ikke i Indbakken');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { W.forEach(function (k) { window[k] = gem[k]; }); RODEBUTIK = glR; BF3_BESKEDER = glB; DT.kunder = glDT.k; DT.feedback = glDT.f; DT.hentet = glDT.h; DT.log = glDT.l; if (lavet) lavet.remove(); }
  fejl.forEach(function (f) { console.log('SELE HJEMFORMAAL FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE HJEMFORMAAL FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE HJEMFORMAAL OK ' + innerWidth + ': Hjem er uden beskeder og noter; de står kun i Indbakken (' + n + ' tjek)');
})();
