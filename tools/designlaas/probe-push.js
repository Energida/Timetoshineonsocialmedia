/* PUSH PÅ TELEFONEN (Ida 11/12: »HvordAn får vi aktivieret det bedst mulig og testet?« · »kan du gøre det for mig?«).
   Spærren holder fire ting:
   1. Den offentlige nøgle står i appen og er en gyldig nøgle (65 bytes, starter med 4). Den hemmelige halvdel står ALDRIG i appen.
   2. »Få besked på telefonen« vises KUN for testkoderne, til Ida har sagt ja i kundeporten (en rigtig kunde som HINGES2026 ser intet).
   3. sw.js viser beskeden med titel og tekst, og et tryk åbner appen på Indbakken (ny app: ./?push=indbakke · åben app: »push-aabn«).
      Service workeren køres her med en falsk telefon (self, registration, clients), så selve koden prøves, ikke kun ordene i den.
   4. Appen åbner Indbakken, når den får »push-aabn«.
   Basen og Notification er stubbet; intet sendes og intet gemmes. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  /* PUSH-VIPPER (Fejltråden 26/12; faldt på 1440 under TEAMVAEK-målingen på 4007 med »Indbakken viser ikke ›Få besked på telefonen‹ for testkunde A«, og Indbakkens tekst var TOM): indbakkenAaben()
     skifter til skærmen med showTab(23), og appens hold (data-bs-hold, visibility:hidden) skjuler den nye skærm, til den er bygget — holdet slippes med requestAnimationFrame. Kom billederne sent,
     stod Indbakken stadig skjult efter prøvens faste 300 ms, og innerText var tom. Prøven venter nu på, at holdet er sluppet (tilstanden), før den læser. Kravene er uændrede. */
  var holdFri = async function () { for (var g = 0; g < 80; g++) { var s = document.getElementById('screen23'); if (!s || !s.hasAttribute('data-bs-hold')) return; await vent(100); } tjek(false, 'Indbakkens hold slap aldrig (skærmen stod skjult i 8 sek.)'); };
  var glKode = currentKode, glNoti = window.Notification, glHar = PUSH_HAR;
  try {
    /* 1 · nøglen */
    tjek(typeof PUSH_OFFENTLIG === 'string' && PUSH_OFFENTLIG.length === 87, 'PUSH_OFFENTLIG er tom eller har forkert længde (' + String(PUSH_OFFENTLIG || '').length + ')');
    var nb = pushNoegle(PUSH_OFFENTLIG); tjek(nb.length === 65 && nb[0] === 4, 'PUSH_OFFENTLIG er ikke en gyldig offentlig nøgle');
    var kilde = await (await fetch('index-sele.html', { cache: 'no-store' })).text();
    tjek(!/VAPID_PRIVATE_KEY\s*[:=]|PUSH_HEMMELIG|privateKey\s*[:=]\s*["'][A-Za-z0-9_-]{40,}/.test(kilde), 'en hemmelig nøgle ser ud til at stå i appen');
    /* 2 · kun testkoderne */
    tjek(Array.isArray(PUSH_KUN_KODER) && PUSH_KUN_KODER.length > 0, 'PUSH_KUN_KODER er tom: alle kunder ser knappen, før Ida har sagt ja i kundeporten');
    tjek(PUSH_KUN_KODER.every(function (k) { return /^(TESTKUNDE[AB]2026|IDALIVETEST2026)$/.test(k); }), 'en kode, der ikke er en testkode, står i PUSH_KUN_KODER: ' + PUSH_KUN_KODER.join(', '));
    window.Notification = { permission: 'default', requestPermission: function () { return Promise.resolve('default'); } };
    PUSH_HAR = false;
    var harPM = ('serviceWorker' in navigator) && ('PushManager' in window);
    currentKode = 'HINGES2026'; tjek(pushKanVises() === false, 'en rigtig kunde (HINGES2026) får tilbudt push');
    indbakkenAaben(); await vent(300); await holdFri();
    var w = document.getElementById('indbakkenWrap');
    tjek(w && !/Få besked på telefonen/.test(w.innerText), 'Indbakken viser »Få besked på telefonen« for en rigtig kunde');
    currentKode = 'TESTKUNDEA2026';
    if (harPM) {
      tjek(pushKanVises() === true, 'testkunde A får ikke tilbudt push');
      indbakkenAaben(); await vent(300); await holdFri();
      tjek(w && /Få besked på telefonen/.test(w.innerText), 'Indbakken viser ikke »Få besked på telefonen« for testkunde A');
    }
    /* 4 · »push-aabn« åbner Indbakken */
    showTab(3); await vent(400);
    tjek(typeof pushAabnIndbakken === 'function', 'pushAabnIndbakken mangler');
    pushAabnIndbakken(); await vent(1200);
    var akt = document.querySelector('.screen.active'); tjek(akt && akt.id === 'screen23', 'et tryk på beskeden åbner ikke Indbakken (aktiv side: ' + (akt && akt.id) + ')');
    showTab(3); await vent(300);
    /* 3 · service workeren med en falsk telefon */
    var sw = await (await fetch('sw.js', { cache: 'no-store' })).text();
    tjek(!/Trin 2/.test(sw), 'sw.js har stadig pladsholderen »Trin 2«');
    var lyt = {}, vist = [], aabnet = [], beskeder = [], fokus = 0, vinduer = [];
    var falskSelf = { location: new URL('https://b2b.energida.dk/sw.js'), addEventListener: function (t, f) { lyt[t] = f; }, skipWaiting: function () { return Promise.resolve(); },
      registration: { showNotification: function (t, o) { vist.push({ t: t, o: o }); return Promise.resolve(); } } };
    var falskClients = { claim: function () { return Promise.resolve(); }, matchAll: function () { return Promise.resolve(vinduer); }, openWindow: function (u) { aabnet.push(u); return Promise.resolve(null); } };
    new Function('self', 'clients', 'caches', 'fetch', sw)(falskSelf, falskClients, { open: function () { return Promise.resolve({}); }, keys: function () { return Promise.resolve([]); } }, function () { return Promise.reject(new Error('intet net i proeven')); });
    tjek(typeof lyt.push === 'function' && typeof lyt.notificationclick === 'function', 'sw.js lytter ikke efter push og tryk');
    var ventPaa = [], begivenhed = function (x) { x.waitUntil = function (p) { ventPaa.push(p); }; return x; };
    lyt.push(begivenhed({ data: { json: function () { return { title: 'Besked fra Ida', body: 'Hej fra proeven', url: 'https://ond.example/x' }; }, text: function () { return ''; } } }));
    await Promise.all(ventPaa); ventPaa = [];
    var v = vist[0] || { o: {} };
    tjek(v.t === 'Besked fra Ida' && v.o.body === 'Hej fra proeven', 'beskeden vises ikke med titel og tekst');
    tjek(v.o.icon === 'icon-192.png', 'beskeden har ikke Energidas ikon');
    tjek(v.o.data && v.o.data.url === './?push=indbakke', 'en fremmed adresse fra beskeden blev ikke afvist (url: ' + (v.o.data && v.o.data.url) + ')');
    var klik = function () { lyt.notificationclick(begivenhed({ notification: { data: v.o.data, close: function () {} } })); return Promise.all(ventPaa).then(function () { ventPaa = []; }); };
    await klik();
    tjek(aabnet[0] === './?push=indbakke', 'et tryk, når appen er lukket, åbner ikke ./?push=indbakke (åbnede: ' + aabnet[0] + ')');
    vinduer = [{ url: 'https://b2b.energida.dk/', postMessage: function (m) { beskeder.push(m); }, focus: function () { fokus++; return Promise.resolve(this); } }];
    aabnet = []; await klik();
    tjek(fokus === 1 && beskeder[0] && beskeder[0].type === 'push-aabn' && beskeder[0].sted === 'indbakke' && !aabnet.length, 'et tryk, når appen er åben, henter den ikke frem med »push-aabn«');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { currentKode = glKode; window.Notification = glNoti; PUSH_HAR = glHar; }
  fejl.forEach(function (f) { console.log('SELE PUSH FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE PUSH FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE PUSH OK ' + innerWidth + ': nøglen står i appen, kun testkoderne ser knappen, beskeden vises og et tryk åbner Indbakken (' + n + ' tjek)');
})();
