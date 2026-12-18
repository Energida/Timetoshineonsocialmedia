/* v3554+ · DEN LEKTION, MAN STÅR PÅ, ER EN HVID FLISE (Ida 9/12: »flisen skal være hvid«). Den røde ramme fra 9/12 er AFLØST 17/12 af Idas valg »Forslag 3« (AKTIVFLISE): ingen rød ramme, husets tydelige skygge, rød ring i cirklen.
   Som kunde på 390 og 1440 i en lektion: lektionslistens flise for den lektion (.lks-lek.nu) er hvid med en 2 px rød ramme (#FC2404); de andre lektioners fliser har ingen rød ramme. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var glAlt = window.ygtAltAabent; window.ygtAltAabent = function () { return true; };
    /* telefonens liste vises kun, når flere lektioner i modulet er åbne — og en lektion er kun åben med en video: prøven giver modulets lektioner en prøvevideo og fjerner den igen */
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === String(EB_MODUL); }); }) || KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length > 1; });
    var l = m.lektioner[1], l0 = m.lektioner[0], glV = m.lektioner.map(function (y) { return y.video; });
    m.lektioner.forEach(function (y) { y.video = y.video || 'x'; });
    var gl = { set0: KURSUS_SET[l0.id], alt: glAlt }; KURSUS_SET[l0.id] = true;
    visLektion(l.id); await V(1300);
    var nu = [].filter.call(document.querySelectorAll('.lks-lek.nu'), function (e) { return e.getBoundingClientRect().height > 0; })[0];
    tjek(!!nu, 'lektionens flise i listen findes ikke');
    if (nu) { var c = getComputedStyle(nu);
      tjek(c.backgroundColor === 'rgb(255, 255, 255)', 'flisen for lektionen, man står på, er ' + c.backgroundColor + ' (skal være hvid)');
      /* AFLØST 17/12 (Idas valg »Forslag 3«, låsen AKTIVFLISE): den røde ramme er væk — flisen har husets tydelige skygge, og cirklen har rød ring */
      tjek(!(c.borderTopColor === 'rgb(252, 36, 4)' && parseFloat(c.borderTopWidth) > 0), 'flisen har stadig rød ramme (' + c.borderTopWidth + ' ' + c.borderTopColor + ') — afløst af »Forslag 3« 17/12');
      tjek(c.boxShadow !== 'none', 'flisen har ingen skygge (låsen 17/12: hvid flise med husets tydelige skygge)');
      var tom = nu.querySelector('.lks-tom'); if (tom) tjek(getComputedStyle(tom).borderTopColor === 'rgb(252, 36, 4)', 'cirklen har ikke rød ring (' + getComputedStyle(tom).borderTopColor + ')'); }
    [].forEach.call(document.querySelectorAll('.lks-lek:not(.nu)'), function (e) { if (e.getBoundingClientRect().height > 0 && getComputedStyle(e).borderTopColor === 'rgb(252, 36, 4)') fejl.push('en anden lektions flise har rød ramme'); }); n++;
    window.ygtAltAabent = gl.alt; m.lektioner.forEach(function (y, i) { y.video = glV[i]; }); if (gl.set0) KURSUS_SET[l0.id] = gl.set0; else delete KURSUS_SET[l0.id];
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE LEKRAMME FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE LEKRAMME FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE LEKRAMME OK ' + innerWidth + ': lektionen, man står på, er en hvid flise med skygge og rød ring i cirklen (' + n + ' tjek)');
})();
