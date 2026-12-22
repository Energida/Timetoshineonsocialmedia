/* KAPHENT (REN FEJL, Idas skærmbillede 22/12 live 3922: Backstage › Hjem › »Kapløbet« sidder fast på »Henter dine kunder …«).
   Er kundelisten allerede ved at blive hentet (Indbakkens tal, ibFbSikr), når Hjem tegnes, skal Kapløbet stadig vise kunderne, så snart hentningen er færdig — uden minuttimeren (Le Chef 22/12 i Idas admin 3923: DT.kunder 26, flisen stadig »Henter dine kunder …«). 390 og 1440. Prøvedata, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [];
  try {
    for (var v = 0; v < 80 && !document.getElementById('bsKap'); v++) await V(200);
    if (!document.getElementById('bsKap')) { console.log('SELE KAPHENT FEJL ' + B + ': Hjem har ingen Kapløbet-flise (#bsKap)'); return; }
    for (var w = 0; w < 60 && DT.henter; w++) await V(200);
    /* minuttimeren må ikke redde flisen: selens browser kører i virtuel tid og spoler 60 sek. frem på et øjeblik — timeren stoppes og holdes »sat«, så liveTimer ikke starter en ny */
    try { clearInterval(LIVE_TIMER); } catch (e) {} try { LIVE_TIMER = -1; } catch (e) {} var _si = window.setInterval; window.setInterval = function (f, ms) { return ms >= 30000 ? -1 : _si.apply(window, arguments); };
    var _hdk = window.hentDynKoder; window.hentDynKoder = function () { return V(2500).then(function () { return _hdk(); }); };   /* Idas rigtige base: kundelisten tager et par sekunder, så Hjem tegnes, mens den hentes */
    var aegte = window.ksYgtHent; window.ksYgtHent = function (k) { return V(300).then(function () { return aegte(k); }); };   /* som i produktion: hver kunde tager tid */
    DT.kunder = null; DT.hentet = 0; DT.henter = false; window.__DT_FB_KLAR = false;
    var ib = ibFbSikr();   /* Indbakkens tal starter hentningen først (som ved opstart) */
    await V(50);
    var hentesNu = !!DT.henter;
    dagensTjekTegn();       /* så tegnes Hjem */
    /* SOM HOS IDA: Hjem tegnes ikke igen af sig selv (i selen tegner andre hentninger Hjem forfra og redder flisen) — kun hentningen selv må opdatere Kapløbet */
    var _dft = window.dashForsideTegn, _dtt = window.dagensTjekTegn; window.dashForsideTegn = function () {}; window.dagensTjekTegn = function () {};
    await ib; for (var x = 0; x < 100 && DT.henter; x++) await V(200); await V(1500);
    var t = (document.getElementById('bsKap').textContent || '').trim();
    if (!hentesNu) fejl.push('prøven ramte ikke kapløbet: hentningen var færdig, før Hjem blev tegnet');
    if (!DT.kunder) fejl.push('kundelisten blev ikke hentet'); 
    else if (/Henter dine kunder/.test(t)) fejl.push('Kapløbet står stadig på »Henter dine kunder …«, selv om ' + DT.kunder.length + ' kunder er hentet');
    window.ksYgtHent = aegte; window.dashForsideTegn = _dft; window.dagensTjekTegn = _dtt; window.hentDynKoder = _hdk;
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE KAPHENT FEJL ' + B + ': ' + f); });
  console.log('SELE KAPHENT ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + (fejl.length ? '' : ': Kapløbet viser kunderne, når hentningen er færdig'));
}, 2500);
