/* LEKREST (Ida 18/12: »jamen der skal ikke være nogen 3.5??«): basens 4-5 »Lyt til din krop« er en gammel rest uden video og uden lektion i Studio. Den må ikke ses eller tælles noget sted.
   A · resten genkendes; moduler helt uden video er stadig »på vej« · B · kundernes lektionsliste og Forløbet har den ikke, og den tæller ikke i »færdig« · C · kender Studio den, er den ikke en rest
   D · Produkter og Studios produktliste har den ikke. Basen er en attrap; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var M3 = 'Modul 3 · Aflæs din konto', M4 = 'Modul 4 · Fyld din konto';
    var RK = [{ id: '4-1', modul: M3, titel: 'Shinemanageren', sortering: 0, video_link: 'https://vimeo.com/1' }, { id: '4-2', modul: M3, titel: 'Rykker 1, 2 & Inkasso', sortering: 1, video_link: 'https://vimeo.com/2' },
      { id: '4-3', modul: M3, titel: 'Hvad koster det at trække over?', sortering: 2, video_link: 'https://vimeo.com/3' }, { id: '4-4', modul: M3, titel: 'Kroppen er fuldstændig fantastisk', sortering: 3, video_link: 'https://vimeo.com/4' },
      { id: '4-5', modul: M3, titel: 'Lyt til din krop', sortering: 4, video_link: null }, { id: '5-1', modul: M4, titel: 'På vej A', sortering: 5, video_link: null }, { id: '5-2', modul: M4, titel: 'På vej B', sortering: 6, video_link: null }];
    var falsk = function (tabel) {
      var b = { select: function () { return b; }, order: function () { return b; }, eq: function () { return b; }, like: function () { return b; }, limit: function () { return b; },
        then: function (ok, no) { var d = tabel === 'lektioner' ? JSON.parse(JSON.stringify(RK)) : tabel === 'produkter' ? [{ id: 'p1', navn: 'YOU GOT THIS', sortering: 0 }] : []; return Promise.resolve({ data: d, error: null }).then(ok, no); } };
      return b; };
    var glFrom = sb.from, glK = KLIP_OPGAVER.slice(), glM = KURSUS_MODULER.slice(), glL = KURSUS_LEKTIONER, glPL = PROD_LISTE, glPK = PROD_LEK, glSet = Object.assign({}, KURSUS_SET);
    try {
      KLIP_OPGAVER.splice(0, KLIP_OPGAVER.length);
      var r = typeof lekRestIds === 'function' ? lekRestIds(RK) : {};
      tjek(r['4-5'] && !r['5-1'] && !r['5-2'] && !r['4-1'] && Object.keys(r).length === 1, 'A · resten genkendes ikke rigtigt: ' + JSON.stringify(r));
      sb.from = falsk;
      await kursusHentLektioner(); await V(100);
      var ids = KURSUS_LEKTIONER.map(function (l) { return l.id; });
      tjek(ids.indexOf('4-5') < 0, 'B · kundernes lektionsliste har stadig 4-5 »Lyt til din krop« (' + ids.join(',') + ')');
      tjek(ids.indexOf('5-1') > -1 && ids.indexOf('5-2') > -1, 'B · moduler uden video er ikke længere »på vej« (' + ids.join(',') + ')');
      var m3 = KURSUS_MODULER.find(function (m) { return m.titel === M3; }) || { lektioner: [] };
      tjek(m3.lektioner.length === 4, 'B · Modul 3 tæller ' + m3.lektioner.length + ' lektioner, ikke 4');
      var html = ''; try { html = forloebTidslinjeHtml(); } catch (e) { html = 'fejl ' + e.message; }
      tjek(html.indexOf('Lyt til din krop') < 0, 'B · Forløbet viser »Lyt til din krop«');
      KLIP_OPGAVER.push({ id: 's45', titel: '4.5 · Lyt til din krop', modul: M3 });
      var r2 = typeof lekRestIds === 'function' ? lekRestIds(RK) : null;
      tjek(!!r2 && !r2['4-5'], 'C · Studio kender 4.5, men den regnes stadig som rest');
      KLIP_OPGAVER.splice(0, KLIP_OPGAVER.length);
      PROD_LISTE = []; PROD_LEK = [];
      await bf3ProdSikr(); await V(50);
      tjek(!(PROD_LEK || []).some(function (l) { return l.id === '4-5'; }) && (PROD_LEK || []).length === 6, 'D · Studios produktliste har 4-5 eller mangler noget (' + (PROD_LEK || []).map(function (l) { return l.id; }).join(',') + ')');
      var pp = document.getElementById('prodPanel'), lavet = false; if (!pp) { pp = document.createElement('div'); pp.id = 'prodPanel'; pp.style.display = 'none'; document.body.appendChild(pp); lavet = true; }
      PROD_LEK = []; try { await prodHent(); } catch (e) {} await V(50);
      tjek(!(PROD_LEK || []).some(function (l) { return l.id === '4-5'; }) && (PROD_LEK || []).length === 6, 'D · Produkter har 4-5 eller mangler noget (' + (PROD_LEK || []).map(function (l) { return l.id; }).join(',') + ')');
      if (lavet) pp.remove();
    } finally {
      sb.from = glFrom; KLIP_OPGAVER.splice.apply(KLIP_OPGAVER, [0, KLIP_OPGAVER.length].concat(glK)); KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(glM));
      try { KURSUS_LEKTIONER = glL; PROD_LISTE = glPL; PROD_LEK = glPK; } catch (e) {}
    }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE LEKREST ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
