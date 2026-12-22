/* HAKLOADER (REN FEJL, gammel: hakjægeren hos GitHub 3926 og 3929, rigtig-tid-2 »Kalenderen → brief (med cover)«: »loaderen (markbilledet) blinker i 313–377 ms«; set på Macen på live 3929 ved 1440, CPU 8 gange ned: vist fra 1069 ms, i 377 ms).
   ÅRSAG: loaderen tændes 900 ms inde i et langsomt skift og skal så blive mindst 450 ms (12/12). De 450 ms taltes fra det øjeblik, den blev sat på siden — men lige dér bygges den nye side, så første billede med loaderen kommer først 150–200 ms senere, og den ses kun ~300 ms: et blink.
   PRØVEN (uden ur-afhængighed): et skift holdes, loaderen tændes efter 900 ms, og siden er blokeret 200 ms, før loaderen males (Date.now skubbes 200 ms frem). Slippes skiftet straks efter første billede med loaderen, skal den stadig ses i mindst 400 ms. Modprøvet: falder på live 3929, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [];
  var raf = function () { return V(16); };   /* ét billede (selens virtuelle tid giver ikke pålidelige requestAnimationFrame) */
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    var off = 0, _now = Date.now; Date.now = function () { return _now() + off; };
    var _vis = window.skDaekVis; window.skDaekVis = function () { var r = _vis.apply(this, arguments); off += 200; return r; };   /* den nye side bygges: 200 ms, før loaderen kan males */
    SK_HOLD = true; holdFrysTjek();
    var d = null; for (var w = 0; w < 200 && !(d = document.getElementById('skDaek'), d && d.style.display === 'flex'); w++) await V(20);
    if (!d || d.style.display !== 'flex') fejl.push('loaderen kom aldrig frem i et skift over 900 ms');
    else {
      await raf(); var maalt = Date.now();   /* første billede med loaderen */
      SK_HOLD = false; holdFrysTjek();         /* den nye side er klar lige efter */
      var sluk = null; for (var x = 0; x < 200; x++) { await raf(); if (d.style.display === 'none') { sluk = Date.now(); break; } }
      if (sluk === null) fejl.push('loaderen gik aldrig væk igen');
      else if (sluk - maalt < 400) fejl.push('loaderen blinker: den ses kun i ' + (sluk - maalt) + ' ms (skal blive mindst 400 ms, når den først er vist)');
    }
    window.skDaekVis = _vis; Date.now = _now;
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE HAKLOADER FEJL ' + B + ': ' + f); });
  console.log('SELE HAKLOADER ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + (fejl.length ? '' : ': loaderen bliver, til den er set i mindst 400 ms'));
}, 2500);
