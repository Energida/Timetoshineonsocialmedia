/* BRIEFVAGTUD (REN FEJL 24/12, sikkerhedschefens løfte 8 i morgenrapporten på 3981: Hjem 1440 »Markér som udført« (hfOpslagLavet('p2')) uden synlig virkning).
   Årsag (målt): briefens klikvagt (briefKlikVagtStart) sluger alle tryk, til briefen står fremme — højst 4 sek. Forlader man briefen, før den står fremme, bliver den aldrig fremme,
   og vagten blev ved med at sluge hvert tryk på den side, man kom tilbage til, i op til 4 sek. (på Hjem: cirklen »Markér som udført« og rækkerne gjorde ingenting).
   A · briefen åbnes fra Hjem, bygges langsomt og forlades efter 0, 300 og 550 ms (knaptjekkets forløb): 1300 ms efter åbningen (efter vagtens 650 ms) når et tryk på Hjem frem — også cirklen »Markér som udført« på et opslag.
   B · kontrol: bliver man på briefen, mens den bygges, sluges et tryk 1300 ms efter åbningen stadig, som før. Målebrowseren får en jævn billedtakt (16 ms) som en rigtig telefon. Selens egne data; intet rigtigt gemmes. */
(async function () {
  var raf0 = null, efp0 = null;
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0, spor = [];
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} var to = document.getElementById('turOverlay'); if (to) to.remove();
    var y = new Date(); y.setDate(y.getDate() - 1);
    var lav = function (id) { var r = mapIdeRow({ id: id, kode: 'HINGES2026', titel: 'Vagtprøve ' + id, status: 'Planlagt', soejle: 'Produkt', type: 'Reel', dato: huIso(y), brief: { tid: '10:00', hook: 'Se her' }, created_at: new Date().toISOString() }); IDEER = IDEER.filter(function (x) { return String(x.id) !== id; }); IDEER.push(r); return r; };
    var knap = function () { var s = document.getElementById('screen3') || document.body, b = document.getElementById('bvuKnap'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'bvuKnap'; b.textContent = 'prøve'; b.style.cssText = 'position:relative;z-index:5'; s.insertBefore(b, s.firstChild); } b.__n = 0; b.onclick = function () { b.__n++; }; return b; };
    var tilHjem = async function () { try { showTab(3); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await V(4500); try { showTab(3); } catch (e) {} await V(600); };
    /* EN JÆVN BILLEDTAKT SOM PÅ EN RIGTIG TELEFON: målebrowseren tegner kun få billeder (requestAnimationFrame stod stille efter 5–8 billeder), så vagtens løkke gik i stå, og fejlen kom kun af og til (1 af 4 kørsler). Her kommer et billede hver 16 ms. */
    raf0 = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { return setTimeout(function () { f(performance.now()); }, 16); };
    /* briefen bygges langsomt (som på en travl telefon): så længe den åbner, rammer midten af skærmen ikke briefen endnu — elementFromPoint svarer siden bagved, til man går tilbage */
    efp0 = document.elementFromPoint; var langsom = function () { document.elementFromPoint = function () { return document.getElementById('screen3') || document.body; }; }, slip = function () { document.elementFromPoint = efp0; };
    var ventet = [0, 300, 550];
    for (var i = 0; i < ventet.length; i++) {
      await tilHjem(); lav('bvu' + i); try { hjemUgeTegn(); } catch (e) {} await V(400);
      langsom(); var t0 = Date.now(); openBriefSide('bvu' + i); spor.push('cur efter åbning ' + (typeof current !== 'undefined' ? current : '?'));
      if (ventet[i]) await V(ventet[i]);
      showTab(3); slip(); try { hjemUgeTegn(); } catch (e) {}
      await V(Math.max(0, 1300 - (Date.now() - t0)));
      var b = knap(); b.click();
      T(b.__n === 1, 'A · briefen forladt efter ' + ventet[i] + ' ms: et tryk på Hjem 1300 ms efter åbningen blev slugt (vagten ' + Math.max(0, BRIEF_KLIKVAGT - Date.now()) + ' ms endnu)');
      var cir = [].find.call(document.querySelectorAll('#hjemUge .hf-cir-k, #hjemUgeTlf .hf-cir-k'), function (c) { return /'bvu' ?\+?|bvu/.test(c.getAttribute('onclick') || '') && c.getClientRects().length; });
      var lavet = window.__bvuLavet = 0, glL = window.hfOpslagLavet; window.hfOpslagLavet = function () { window.__bvuLavet++; }; try { hfOpslagLavet = window.hfOpslagLavet; } catch (e) {}
      if (cir) { cir.click(); T(window.__bvuLavet === 1, 'A · briefen forladt efter ' + ventet[i] + ' ms: »Markér som udført« på Hjem blev slugt'); }
      else spor.push('ingen cirkel for bvu' + i + ' (W ' + W + ')');
      window.hfOpslagLavet = glL; try { hfOpslagLavet = glL; } catch (e) {}
    }
    await tilHjem(); lav('bvuB'); await V(300);
    langsom(); openBriefSide('bvuB'); await V(1300); var bb = knap(); bb.click(); slip();
    T(bb.__n === 0, 'B · kontrol: et tryk 1300 ms efter åbningen, mens briefen stadig bygges, blev ikke slugt (vagten er væk)');
    await tilHjem();
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  try { document.elementFromPoint = efp0 || document.elementFromPoint; } catch (e) {} try { if (raf0) window.requestAnimationFrame = raf0; } catch (e) {}
  try { IDEER = IDEER.filter(function (x) { return !/^bvu/.test(String(x.id)); }); var kb = document.getElementById('bvuKnap'); if (kb) kb.remove(); } catch (e) {}
  console.log('SELE BRIEFVAGTUD SPOR ' + W + ': ' + spor.join(' · '));
  console.log(fejl.length ? 'SELE BRIEFVAGTUD FEJL ' + W + ': ' + fejl.join(' ## ') : 'SELE BRIEFVAGTUD OK ' + n + ' ' + W + ': et tryk når frem, når briefen er forladt, før den stod fremme');
})();
