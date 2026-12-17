/* KURSUSVALG (Ida 17/12 fra Backstage: »her kan jeg ikke komme videre« — »Hvad skal tilføjes til manus?« med »Gem i: Idé til manus« sagde »Vælg et onlinekursus.«, og der var intet kursusvalg).
   MÅLT: arket var Indbakkens »Flyt« (bf3FlytAabn, knappen »Flyt«). Det tilbyder de samme valg som Tøm hovedet, men tegnede kun »Gem i« — ikke kursusrækken (manus) eller kunderækken
   (Content-idé til kunde), som nyIdeGem kræver. Prøven: en note i Indbakken → Flyt → Idé til manus. Kursuslisten hentes først efter et øjeblik (som fra basen, MANUS_KURSER = null).
   A · kursusvalget står synligt med kurserne, når de er hentet · B · et kursus kan vælges, og Flyt gemmer idéen på kurset uden rød linje · C · Content-idé til kunde viser kundevalget.
   Det samme i Tøm hovedets eget ark (bf3ToemArk med Idé til manus), når listen kommer sent. Intet gemmes (gemmet fanges). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var synlig = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); };
  try {
    for (var i = 0; i < 60 && !document.body.classList.contains('app-klar'); i++) await V(150);
    ['appLoader', 'turOverlay', 'dagensKort', 'nyVersion'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {}
    var KURSER = ['YOU GOT THIS', 'Prøvekursus'];
    MANUS_KURSER = null; MANUS_KURSER_LOFTE = null;
    window.manusKurserHent = function () { if (MANUS_KURSER_LOFTE) return MANUS_KURSER_LOFTE; MANUS_KURSER_LOFTE = new Promise(function (r) { setTimeout(function () { MANUS_KURSER = KURSER.slice(); r(MANUS_KURSER); }, 400); }); return MANUS_KURSER_LOFTE; };
    var GEMT = null, orig = window.nyIdeGem;
    window.nyIdeGem = async function (t, k) { if (k === 'manus') { var ku = (window.BF3_DROP_VALG || {}).nyIdeKursus || ''; if (!ku) throw new Error('!Vælg et onlinekursus.'); GEMT = { t: t, k: k, ku: ku }; return 'Lagt i manus.'; } if (k === 'kundeide') { var ko = (window.BF3_DROP_VALG || {}).nyIdeKunde || ''; if (!ko) throw new Error('!Vælg en kunde.'); GEMT = { t: t, k: k, ko: ko }; return 'Lagt hos kunden.'; } return orig(t, k); };
    window.rodebutikGem = function () {}; try { window.indbakkeTegn = function () {}; } catch (e) {}
    var vaelg = async function (dropId, tekst) { var w = document.getElementById(dropId); if (!w || !synlig(w)) return false; var b = w.querySelector('.bs3-drop'); if (b) b.click(); await V(150);
      var it = [].find.call(w.querySelectorAll('.bs3-liste button'), function (x) { return ren(x.textContent) === tekst; }); if (!it) { if (b) b.click(); return false; } it.click(); await V(250); return true; };
    var flyt = async function () { RODEBUTIK = [{ id: 'zzkv1', t: 'Prøveidé til manus', dato: '2026-12-17' }].concat((RODEBUTIK || []).filter(function (x) { return x.id !== 'zzkv1'; })); try { arkLuk(true); } catch (e) {} await V(200); bf3FlytAabn('zzkv1'); await V(300); };
    var sendKnap = function () { return [].find.call(document.querySelectorAll('#arkSlor button'), function (x) { return ren(x.textContent) === 'Flyt' && synlig(x); }); };
    var roed = function () { return /Vælg et onlinekursus|Vælg en kunde/.test(ren((document.getElementById('arkSlor') || {}).textContent)); };
    /* A + B · Indbakkens Flyt → Idé til manus */
    await flyt();
    tjek(!!document.getElementById('bf3ArkDrop'), 'Indbakkens Flyt åbnede ikke arket med »Gem i«');
    tjek(await vaelg('bf3ArkDrop', 'Idé til manus'), 'Flyt: »Idé til manus« kunne ikke vælges i »Gem i«');
    await V(700);
    var kr = document.getElementById('bf3KursusRk'), kd = document.getElementById('nyIdeKursus');
    tjek(synlig(kr) && synlig(kd), 'Flyt › Idé til manus: der er intet kursusvalg i arket (kun »Gem i«)');
    var muligheder = kd ? [].map.call(kd.querySelectorAll('.bs3-liste button'), function (x) { return ren(x.textContent); }) : [];
    tjek(muligheder.indexOf('YOU GOT THIS') > -1, 'Flyt › Idé til manus: kursuslisten er tom, efter kurserne er hentet (' + muligheder.join(', ') + ')');
    tjek(await vaelg('nyIdeKursus', 'YOU GOT THIS'), 'Flyt › Idé til manus: kurset kunne ikke vælges');
    var sk = sendKnap(); if (sk) { sk.click(); await V(500); }
    tjek(!!sk, 'Flyt-knappen findes ikke');
    tjek(GEMT && GEMT.k === 'manus' && GEMT.ku === 'YOU GOT THIS', 'Flyt › Idé til manus: idéen blev ikke gemt på kurset (' + JSON.stringify(GEMT) + ')');
    tjek(!roed(), 'Flyt › Idé til manus: den røde linje »Vælg et onlinekursus.« står efter tryk på Flyt');
    /* C · Indbakkens Flyt → Content-idé til kunde */
    GEMT = null; try { BF3_DROP_VALG.nyIdeKursus = ''; BF3_DROP_VALG.nyIdeKunde = ''; } catch (e) {}
    await flyt();
    if (await vaelg('bf3ArkDrop', 'Content-idé til kunde')) { await V(300);
      var ku = document.getElementById('nyIdeKunde'); tjek(synlig(ku), 'Flyt › Content-idé til kunde: der er intet kundevalg i arket');
      var k1 = ku ? [].find.call(ku.querySelectorAll('.bs3-liste button'), function (x) { return ren(x.textContent); }) : null;
      if (k1) { var kn = ren(k1.textContent); await vaelg('nyIdeKunde', kn); var sk2 = sendKnap(); if (sk2) { sk2.click(); await V(500); } tjek(GEMT && GEMT.k === 'kundeide' && !!GEMT.ko, 'Flyt › Content-idé til kunde: idéen blev ikke gemt hos kunden'); tjek(!roed(), 'Flyt › Content-idé til kunde: den røde linje står efter tryk på Flyt'); }
    }
    /* D · Tøm hovedets eget ark med Idé til manus, når kursuslisten kommer sent */
    try { arkLuk(true); } catch (e) {} await V(200);
    MANUS_KURSER = null; MANUS_KURSER_LOFTE = null; try { BF3_DROP_VALG.nyIdeKursus = ''; } catch (e) {}
    bf3ToemArk('Prøveidé', 'manus'); await V(900);
    var kd2 = document.getElementById('nyIdeKursus'), m2 = kd2 ? [].map.call(kd2.querySelectorAll('.bs3-liste button'), function (x) { return ren(x.textContent); }) : [];
    tjek(synlig(kd2) && m2.indexOf('YOU GOT THIS') > -1, 'Tøm hovedet › Idé til manus: kursuslisten er tom, når kurserne hentes efter arket er åbnet (' + m2.join(', ') + ')');
    try { arkLuk(true); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KURSUSVALG FEJL ' + B + ': ' + f); });
  console.log(fejl.length ? 'SELE KURSUSVALG FEJL ' + B + ': ' + fejl.length + ' fund' : 'SELE KURSUSVALG OK ' + B + ': Indbakkens Flyt og Tøm hovedet viser kursusvalget (og kundevalget), og idéen gemmes på kurset (' + n + ' tjek)');
})();
