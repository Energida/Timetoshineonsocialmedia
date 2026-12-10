/* STJERNER OG FEEDBACK EFTER LEKTIONSNUMMER (Ida 9/12: »sorter stjerner og feedback efter lektionsnummer«). Rækkefølgen følger det nummer, kunden ser (lekVisNr), og ikke id'et, stjernerne eller om der er skrevet en kommentar. */
(function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    tjek(typeof lekNrSort === 'function', 'der er ingen sortering efter lektionsnummer');
    var ids = ['2-10', '1-3', '2-2', '0-1', '2-1'], s = ids.slice().sort(lekNrSort).map(lekVisNr), forv = ids.slice().map(lekVisNr).sort(function (a, b) { return a.localeCompare(b, 'da', { numeric: true }); });
    tjek(s.join(',') === forv.join(','), 'rækkefølgen er ' + s.join(', ') + ' i stedet for ' + forv.join(', '));
    var m2 = (KURSUS_MODULER || []).find(function (x) { return (x.lektioner || []).some(function (l) { return /^3-7/.test(String(l.id)); }); });
    if (m2) { var lid = m2.lektioner.map(function (l) { return String(l.id); }), bland = lid.slice().reverse().sort(lekNrSort).map(lekVisNr), ret = lid.map(lekVisNr);
      tjek(bland.join(',') === ret.slice().sort(function (a, b) { return a.localeCompare(b, 'da', { numeric: true }); }).join(','), 'Modul 2 står ikke 2.1–2.8 i rækkefølge: ' + bland.join(', ')); }
    var kilde = [].map.call(document.scripts, function (x) { return x.textContent; }).join('\n');
    tjek(!/feedback[^\n]{0,80}\.sort\(function \(a, b\) \{ return [^\n]{0,140}String\(a\.id\)\.localeCompare/.test(kilde), 'en feedbackliste sorteres stadig efter id');
    tjek(!/b\.kommentar \? 1 : 0\) - \(a\.kommentar \? 1 : 0\) \|\| \(a\.stjerner/.test(kilde), 'stjernelisten sorterer stadig kommentarer og lave stjerner først');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STJSORT FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE STJSORT FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE STJSORT OK ' + innerWidth + ': stjerner og feedback står efter lektionsnummer (' + n + ' tjek)');
})();
