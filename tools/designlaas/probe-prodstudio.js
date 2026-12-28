/* PRODSTUDIO (REN FEJL, Ida 28/12 via Le Chef, live 4032 ved ca. 1675 px: »sindssygt når jeg opretter et nyt produkt at dette kan ske!!«)
   Studio › Produkter og onlinekurser (prodRender):
     PRODMODUL — »Indhold i …« viser modulerne som Modul 0 til 10 i stigende orden, som i menuen (før: lektionernes sortering, Modul 3, 5, 2, 6 …).
     PRODNAVN  — et langt produktnavn i venstre liste ligger aldrig oven på højre side: det brydes på højst to linjer i sin kolonne, og tallet følger med.
   Data lægges kun i hukommelsen (PROD_LISTE, PROD_LEK, PROD_KOBL) og sættes tilbage bagefter; intet skrives i basen. Kører i Backstage (vis=dash). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var gem = null;
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    visDashSide('klip'); await V(1500);
    klipVisningSaet('produkter'); await V(2500);
    gem = { L: PROD_LISTE, K: PROD_LEK, S: PROD_KOBL, V: PROD_VALGT };
    PROD_LISTE = [
      { id: 'pt-ygt', navn: 'YOU GOT THIS', sortering: 1 },
      { id: 'pt-styrke', navn: 'Kom i gang med at styrketræne', sortering: 2 },
      { id: 'pt-kaer', navn: 'Find kærligheden', sortering: 3 },
      { id: 'pt-lang', navn: 'Succesfuld Detaildrift for selvstændige', sortering: 4 }];
    var raekke = [4, 6, 3, 7, 5, 8, 1, 11, 9, 2, 10];   /* lektionernes sortering som på live: Modul 3, 5, 2, 6, 4, 7, 0, 10, 8, 1, 9 */
    PROD_LEK = []; raekke.forEach(function (m, i) { PROD_LEK.push({ id: m + '-pt' + i + 'a', modul: 'Modul ' + m, titel: 'Lektion ' + i + 'a', sortering: i * 2 }); PROD_LEK.push({ id: m + '-pt' + i + 'b', modul: 'Modul ' + m, titel: 'Lektion ' + i + 'b', sortering: i * 2 + 1 }); });
    PROD_KOBL = new Set(['pt-styrke|' + PROD_LEK[0].id]); PROD_VALGT = 'pt-kaer';
    prodRender(); await V(400);
    var pp = document.getElementById('prodPanel');
    tjek(!!(pp && pp.getClientRects().length), 'selvtjek: Produkter og onlinekurser står ikke på siden');
    if (pp && pp.getClientRects().length) {
      /* PRODMODUL */
      var nr = [].map.call(pp.querySelectorAll('input[data-modul]'), function (i) { var t = (i.nextElementSibling || {}).textContent || ''; var m = t.match(/Modul\s+(\d+)/i); return m ? +m[1] : NaN; });
      tjek(nr.length === 11, 'der står ' + nr.length + ' modulgrupper (ventet 11)');
      tjek(nr.every(function (x, i) { return i === 0 || x > nr[i - 1]; }), 'modulerne står ikke Modul 0 til 10 i rækkefølge: ' + nr.join(', '));
      tjek(nr[0] === 0 && nr[nr.length - 1] === 10, 'første/sidste modul er ' + nr[0] + '/' + nr[nr.length - 1] + ' (ventet 0/10)');
      /* PRODNAVN */
      var kn = [].slice.call(pp.querySelectorAll('.prod-gitter > div:first-child button[onclick^="prodVaelg"]'));
      tjek(kn.length === 4, 'venstre liste har ' + kn.length + ' produkter (ventet 4)');
      var kol = pp.querySelector('.prod-gitter > div:first-child'), hoe = pp.querySelector('.prod-gitter > div:nth-child(2)');
      var kq = kol.getBoundingClientRect(), hq = hoe.getBoundingClientRect(), side = B >= 900;
      kn.forEach(function (k) {
        try { k.scrollIntoView({ block: 'center' }); } catch (e) {} kq = kol.getBoundingClientRect(); hq = hoe.getBoundingClientRect();
        var navn = k.textContent.replace(/\s+\d+\s*$/, '').trim(), tal = k.querySelector('span'), r = document.createRange(); r.selectNodeContents(k);
        var rects = [].filter.call(r.getClientRects(), function (q) { return q.width > 0.5; }), bq = k.getBoundingClientRect();
        var hoej = rects.length ? Math.max.apply(null, rects.map(function (q) { return q.right; })) : 0;
        tjek(hoej <= kq.right + 0.5, '»' + navn + '«: teksten går ' + Math.round(hoej - kq.right) + ' px ud over sin kolonne');
        if (side) tjek(hoej <= hq.left + 0.5, '»' + navn + '«: teksten ligger oven på højre side');
        var lin = [];   /* én linje = tekststykker, der overlapper lodret (tallet er mindre skrift og har sin egen top) */
        rects.forEach(function (q) { var l = lin.find(function (x) { return q.top < x.b - 1 && q.bottom > x.t + 1; }); if (l) { l.t = Math.min(l.t, q.top); l.b = Math.max(l.b, q.bottom); } else lin.push({ t: q.top, b: q.bottom }); });
        tjek(lin.length <= 2, '»' + navn + '«: ' + lin.length + ' linjer (højst 2): ' + rects.map(function (q) { return Math.round(q.top) + '-' + Math.round(q.bottom) + '/' + Math.round(q.width); }).join(' '));
        if (tal) { var tq = tal.getBoundingClientRect(); tjek(tq.right <= kq.right + 0.5 && tq.top >= bq.top - 0.5 && tq.bottom <= bq.bottom + 0.5, '»' + navn + '«: tallet følger ikke med navnet i kolonnen'); }
        rects.forEach(function (q) { var h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (h && !k.contains(h)) { n++; fejl.push('»' + navn + '«: noget andet ligger oven på navnet (' + h.tagName + ')'); } });
      });
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  finally { if (gem) { PROD_LISTE = gem.L; PROD_LEK = gem.K; PROD_KOBL = gem.S; PROD_VALGT = gem.V; try { prodRender(); } catch (e) {} } }
  console.log(fejl.length ? 'SELE PRODSTUDIO FEJL ' + B + ': ' + fejl.join(' ## ') : 'SELE PRODSTUDIO OK ' + n + ' ' + B + ': modulerne står Modul 0 til 10, og lange produktnavne brydes i deres kolonne');
})();
