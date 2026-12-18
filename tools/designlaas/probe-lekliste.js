/* LEKLISTE (Ida 18/12: »Modul 3 er komplet og klar til at blive udgivet til alle kunder! vil du sørge for at alle dem der burde kunne se modul 3 nu også kan se den?!«; Le Chef: har kunden adgang til et modul via en lektionsliste,
   kommer en ny lektion i det modul automatisk med — lektioner, kunden ikke har adgang til, kommer ikke med).
   A · ny liste (husker lektionerne): ny 3.1 følger med, en fravalgt 3.4 gør ikke · B · ældre liste med hele Modul 3: ny 3.1 følger med · C · ældre liste med kun en del af Modul 3: intet nyt
   D · kunde uden adgang til Modul 3: ny 3.1 kommer ikke · E · uden liste: alt som før (null) · F · ny kunde gemmer, hvilke lektioner der fandtes. Prøvedata i hukommelsen; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    var glM = KURSUS_MODULER.slice(), glDef = CURRENT_DEF, glSk = Object.assign({}, LEK_SKJULT_KUNDE);
    var L = function (id, video) { return { id: id, titel: 'Prøve ' + id, video: video ? 'https://vimeo.com/' + id.replace('-', '') : '' }; };
    try {
      KURSUS_MODULER.splice(0, KURSUS_MODULER.length,
        { titel: 'Modul 2', lektioner: [L('3-7', 1), L('3-8', 1)] },
        { titel: 'Modul 3 · Aflæs din konto', lektioner: [L('4-1', 1), L('4-2', 1), L('4-3', 1), L('4-4', 1), L('4-5', 0)] });
      Object.keys(LEK_SKJULT_KUNDE).forEach(function (k) { delete LEK_SKJULT_KUNDE[k]; });
      var adg = function (def) { CURRENT_DEF = Object.assign({ type: 'kursus', forloeb: 'YOU GOT THIS' }, def); var s = kursusAdgang(); return s ? Array.from(s).sort() : null; };
      var har = function (s, id) { return !!s && s.indexOf(id) > -1; };
      var a = adg({ lektion_adgang: ['3-7', '3-8', '4-2', '4-3'], lektion_adgang_kendte: ['3-7', '3-8', '4-2', '4-3', '4-4', '4-5'] });
      tjek(har(a, '4-1'), 'A · ny liste: den nye 3.1 kom ikke med (' + JSON.stringify(a) + ')');
      tjek(!har(a, '4-4'), 'A · ny liste: den fravalgte 3.4 kom med (' + JSON.stringify(a) + ')');
      var b = adg({ lektion_adgang: ['3-7', '3-8', '4-2', '4-3', '4-4'] });
      tjek(har(b, '4-1'), 'B · ældre liste med hele Modul 3: den nye 3.1 kom ikke med (' + JSON.stringify(b) + ')');
      var c = adg({ lektion_adgang: ['3-7', '3-8', '4-2'] });
      tjek(!har(c, '4-1') && !har(c, '4-3'), 'C · ældre liste med en del af Modul 3: noget nyt kom med (' + JSON.stringify(c) + ')');
      var d = adg({ lektion_adgang: ['3-7', '3-8'] });
      tjek(!har(d, '4-1') && !har(d, '4-2'), 'D · kunde uden Modul 3 fik adgang (' + JSON.stringify(d) + ')');
      var d2 = adg({ lektion_adgang: ['3-7', '3-8'], lektion_adgang_kendte: ['3-7', '3-8', '4-2'] });
      tjek(!har(d2, '4-1'), 'D · ny liste uden Modul 3: 3.1 kom med (' + JSON.stringify(d2) + ')');
      tjek(adg({}) === null, 'E · uden liste er adgangen ikke længere »alt«');
      tjek(typeof lekAlleIds === 'function' && lekAlleIds().join(',') === '3-7,3-8,4-1,4-2,4-3,4-4,4-5', 'F · listen husker ikke, hvilke lektioner der fandtes (' + (typeof lekAlleIds === 'function' ? lekAlleIds().join(',') : 'ingen lekAlleIds') + ')');
    } finally { KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(glM)); CURRENT_DEF = glDef; Object.keys(LEK_SKJULT_KUNDE).forEach(function (k) { delete LEK_SKJULT_KUNDE[k]; }); Object.assign(LEK_SKJULT_KUNDE, glSk); }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE LEKLISTE ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
