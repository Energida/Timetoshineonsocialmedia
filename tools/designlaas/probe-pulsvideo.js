/* EN VIDEO, DER SPILLER, ER EN AKTIVITET (Ida 9/12: »jeg ved hanne er aktiv nu!! hvorfor ser jeg ikke at hun er aktiv« · »hun sidder jo og ser en lang video« · »det er jo en aktivitet«).
   Kunden har ikke rørt appen siden sidste puls, men lektionens Vimeo-video sender sine afspilningssignaler (timeupdate/playProgress) uden »play« forud: pulsen skal tælle hende som aktiv. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length; }), l = m.lektioner[0], glV = l.video; l.video = 'https://vimeo.com/1';
    visLektion(l.id); await V(900);
    var sidst = Date.now(); window.__PULS_RORT = sidst - 1000; window.__LEK_SPILLER = false; window.__LEK_SPILLET = 0;
    tjek(typeof pulsBrugt === 'function', 'pulsen har ingen fælles regel for aktiv (pulsBrugt)');
    if (typeof pulsBrugt === 'function') tjek(!pulsBrugt(sidst), 'kunden tælles som aktiv uden at have gjort noget');
    await V(20);
    ['timeupdate', 'playProgress'].forEach(function (ev) { window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: ev, data: { seconds: 120 } }), origin: 'https://player.vimeo.com' })); });
    await V(50);
    var aktiv = typeof pulsBrugt === 'function' ? pulsBrugt(sidst) : (window.__LEK_SPILLER === true);
    tjek(aktiv, 'videoen spiller (Vimeo sender afspilningssignaler), men kunden tælles ikke som aktiv');
    l.video = glV;
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE PULSVIDEO FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE PULSVIDEO FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE PULSVIDEO OK ' + innerWidth + ': en video, der spiller, tæller som aktivitet (' + n + ' tjek)');
})();
