/* SHINEBAROMETERETS PUNKTER DELES ALDRIG EFTER »kl.« (17/12). Som kunde på 390 og 1440: et svar i 1.3 med »kl. 10« og »kl. 20.30« står som hele punkter i Mit Shinebarometer.
   Spærren falder, hvis et punkt bliver til »10« eller »30« alene, hvis to sætninger ikke længere deles, eller hvis noget står over skærmkanten. Prøvedata kun i siden (sb = null). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], W = innerWidth;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {}
    var pkt = function (a) { var d = document.createElement('div'); d.innerHTML = sbmLinjer(a); return [].map.call(d.querySelectorAll('li'), function (x) { return x.textContent; }); };
    var t1 = pkt('Kaffe nummer tre inden kl. 10\nJeg falder i søvn kl. 20.30. Træt om aftenen'); if (JSON.stringify(t1) !== JSON.stringify(['Kaffe nummer tre inden kl. 10', 'Jeg falder i søvn kl. 20.30.', 'Træt om aftenen'])) fejl.push('kl.: ' + JSON.stringify(t1));
    var t2 = pkt('Jeg er glad. Jeg siger ja. Fx. Mette ringer ca. 5 gange'); if (JSON.stringify(t2) !== JSON.stringify(['Jeg er glad.', 'Jeg siger ja.', 'Fx. Mette ringer ca. 5 gange'])) fejl.push('sætninger: ' + JSON.stringify(t2));
    var l = KURSUS_LEKTIONER.find(function (x) { return x.id === SBM_LEK; }); KURSUS_SET[SBM_LEK] = true; KURSUS_SVAR[SBM_LEK] = {};
    (l.ovelse || []).forEach(function (q, i) { KURSUS_SVAR[SBM_LEK][ovNoegle(l, i)] = 'Kaffe inden kl. 10\nSøvn kl. 20.30 Frederikkestormsnyhedsbrevsopdateringsarbejde_'; });
    sbmAabn(); await V(800);
    var li = [].map.call(document.querySelectorAll('#sbmWrap .sbm-l li'), function (x) { return x.textContent.trim(); });
    if (!li.length) fejl.push('Mit Shinebarometer viser ingen punkter'); if (li.some(function (x) { return /^\d+$/.test(x); })) fejl.push('et punkt er kun et tal: ' + JSON.stringify(li.slice(0, 6)));
    if (document.documentElement.scrollWidth > W + 1) fejl.push('siden ruller vandret');
    [].forEach.call(document.querySelectorAll('#sbmWrap *'), function (el) { var r = el.getBoundingClientRect(); if (r.width && r.right > W + 0.5) fejl.push('over kanten ' + el.className); });
  } catch (e) { fejl.push('undtagelse ' + e.message); }
  console.log('SELE SBMLINJER ' + (fejl.length ? 'FEJL ' + W + ': ' + fejl.slice(0, 8).join(' · ') : 'OK ' + W));
})();
