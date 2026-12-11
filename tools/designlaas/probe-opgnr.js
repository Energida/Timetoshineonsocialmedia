/* OPGAVENS NUMMER STÅR I MENUENS OPGAVEFLISE (Ida 9/12: »opgavenumrerne skal også fremgå i opgaverne i menuen«).
   Som kunde på 390 og 1440: i lektionslisten står der over hver opgaves navn »Opgave N.N« med lektionens nummer, ikke kun »Opgave«. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var glAlt = window.ygtAltAabent; window.ygtAltAabent = function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { try { return lksHarOev(y); } catch (e) { return false; } }); });   /* et modul, hvor en lektion har en opgave */
    var glV = m.lektioner.map(function (y) { return y.video; }); m.lektioner.forEach(function (y) { y.video = y.video || 'x'; });
    var l = m.lektioner.find(function (y) { try { return lksHarOev(y); } catch (e) { return false; } }) || m.lektioner[0];
    var glSat = !!KURSUS_SET[l.id]; KURSUS_SET[l.id] = true;   /* låsen 11/12: opgaven står først, når lektionen er markeret færdig */
    visLektion(l.id); await V(1300);
    var fl = [].filter.call(document.querySelectorAll('.lks-opg .lks-oe'), function (e) { return e.getBoundingClientRect().height > 0; });
    tjek(fl.length > 0, 'ingen opgaveflise i menuen');
    fl.forEach(function (e) { var t = e.textContent.trim(); tjek(/^Opgave \d+\.\d+/.test(t), 'opgavefliseN viser »' + t + '« (skal være »Opgave N.N«)'.replace('fliseN', 'flisen')); });
    if (!glSat) delete KURSUS_SET[l.id];
    window.ygtAltAabent = glAlt; m.lektioner.forEach(function (y, i) { y.video = glV[i]; });
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE OPGNR FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE OPGNR FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE OPGNR OK ' + innerWidth + ': opgavens nummer står i menuens opgaveflise (' + n + ' tjek)');
})();
