/* EJEROEV (Le Chef 16/12, fra Mine redskaber-tråden: erEjerOevelse regnede alle 5-x som »Ejerens øvelse«, men i basen er 5-x nu Modul 4 · Fyld din konto —
   kundens private energi-opgaver fik teksten »Ejerens øvelse: ét fælles svar for forretningen.«). Kundens egne moduler (id 1-x til 5-x: Introduktion, Mennesket,
   Energibanken, Aflæs din konto, Fyld din konto) er aldrig ejerens øvelse; Modul 5 · De fire byggesten (6-x) er det stadig. Kun appens regel måles, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    for (var m = 1; m <= 5; m++) for (var i = 1; i <= 9; i++) { var id = m + '-' + i; tjek(!erEjerOevelse(id), 'lektion ' + id + ' (kundens egne moduler, ' + (m === 5 ? 'Modul 4 · Fyld din konto' : 'Modul ' + (m - 1)) + ') står som »Ejerens øvelse: ét fælles svar for forretningen.«'); }
    for (var j = 1; j <= 6; j++) tjek(erEjerOevelse('6-' + j), 'lektion 6-' + j + ' (Modul 5 · De fire byggesten) er ikke længere ejerens øvelse — den skal stå som før');
    (window.KURSUS_LEKTIONER || []).forEach(function (l) { if (/Fyld din konto|Energibanken|Aflæs din konto|Mennesket|Introduktion/.test(String(l.modul || ''))) tjek(!erEjerOevelse(l.id), 'lektion ' + l.id + ' i »' + l.modul + '« står som ejerens øvelse'); });
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE EJEROEV FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE EJEROEV FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE EJEROEV OK ' + B + ' (' + n + ' tjek)');
})();
