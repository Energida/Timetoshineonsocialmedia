/* RULDOED (sikkerhedschefens løfte 8, Kalenderen 390: »Seneste måned« uden synlig virkning): blev kalenderen tegnet om mellem visningen og trykket, åbnede rullemenuen i den gamle, usynlige kopi.
   A · tryk på knappen fra før omtegningen: rullemenuen åbner på siden, som den står nu, og valgene kan ses · B · kontrol: et almindeligt tryk åbner som før. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} var to = document.getElementById('turOverlay'); if (to) to.remove();
    showTab(8); try { contentFacitTegn(); } catch (e) {} await V(1500);
    var knap = function () { return [].filter.call(document.querySelectorAll('.hf-dd'), function (b) { return b.getClientRects().length && /Seneste|dage/.test(b.textContent); })[0] || null; };
    var aaben = function () { return [].filter.call(document.querySelectorAll('.hf-rul.on'), function (l) { return l.isConnected && l.getClientRects().length && [].some.call(l.querySelectorAll('.hf-rul-v'), function (o) { return o.getClientRects().length && /Seneste/.test(o.textContent); }); }).length; };
    var luk = function () { document.querySelectorAll('.hf-rul.on').forEach(function (l) { l.classList.remove('on'); }); };
    var gl = knap(); T(!!gl, 'A · »Seneste måned« står ikke i Kalenderen på ' + innerWidth + ' — prøven måler ikke det, den skal');
    if (gl) { try { kalNyOmtegn(); } catch (e) {} await V(200); T(!gl.isConnected, 'A · kalenderen blev ikke tegnet om — prøven måler ikke det, den skal');
      gl.scrollIntoView({ block: 'center' }); gl.click(); await V(400); T(aaben() === 1, 'A · tryk på »Seneste måned« fra før omtegningen åbnede ingen rullemenu på siden (' + aaben() + ' åbne)'); luk(); }
    var ny = knap(); if (ny) { ny.click(); await V(400); }
    T(!!ny && aaben() === 1, 'B · kontrol: et almindeligt tryk på »Seneste måned« åbnede ikke rullemenuen'); luk();
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE RULDOED ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
