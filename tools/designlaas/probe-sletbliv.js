/* SLETBLIV (REN FEJL 22/12, Ida: »når jeg sletter et opslag så ryger det i indbakken?«): »Slet opslaget« i kalenderens menu (og Idébankens) arkiverede opslaget — og kastede så kunden over i Indbakken (indbakkenAaben → showTab(23)).
   Prøven sletter fra Kalenderen, fra Idébanken og fra Indbakken og kræver: man står bagefter på samme side, opslaget er Arkiveret og væk fra kalenderen; i Indbakken gentegnes listen stadig. Opslagene står i »Brief i gang« med dato, så storyen »Opbygning til deling« (som bliver stående, lås 22/11) ikke blandes ind. Faldt på live 3933. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var aktiv = function () { return (document.querySelector('.screen.active') || {}).id || '?'; };
  var ja = async function () { await V(300); var k = document.querySelector('#bsFlytMenu .bs-knap'); if (k) k.click(); else fejl.push('arket »Er du sikker?« kom ikke'); await V(1500); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    var d = new Date(); d.setDate(d.getDate() + 3); var dag = datoDK(d);
    var lav = async function (titel, dato) { await ideAdd({ titel: titel, type: 'Reel', soejle: 'Produktet', status: dato ? 'Brief i gang' : 'Idé', dato: dato || null }); await V(1200); return IDEER.find(function (x) { return x.titel === titel; }) || {}; };
    var a = await lav('Slettes i kalenderen', dag);
    showTab(8); await V(800); T(aktiv() === 'screen8', 'Kalenderen kom ikke frem (' + aktiv() + ')');
    ibSletFlise(a.id); await ja();
    T(aktiv() === 'screen8', 'Kalenderen: efter »Slet opslaget« står kunden på ' + (aktiv() === 'screen23' ? 'Indbakken' : aktiv()) + ' (skal blive i Kalenderen)');
    T(a.status === 'Arkiveret', 'Kalenderen: opslaget er ikke arkiveret (»' + a.status + '«)');
    var s8 = document.getElementById('screen8'); var hvorS = ''; if (s8) { var w = document.createTreeWalker(s8, NodeFilter.SHOW_TEXT); var nd; while ((nd = w.nextNode())) { if (nd.nodeValue.indexOf('Slettes i kalenderen') > -1) { var e = nd.parentElement, sti = []; for (var q = 0; q < 5 && e && e !== s8; q++) { sti.push((e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + (e.offsetParent === null ? '(skjult)' : '')); e = e.parentElement; } hvorS += sti.join('<') + ' | '; } } }
    T(!hvorS, 'Kalenderen: det slettede opslag står stadig i kalenderen: ' + hvorS);
    var b = await lav('Slettes i Idébanken', null);
    showTab(2); await V(800);
    ibSletFlise(b.id); await ja();
    T(aktiv() === 'screen2', 'Idébanken: efter »Slet« står kunden på ' + (aktiv() === 'screen23' ? 'Indbakken' : aktiv()) + ' (skal blive i Idébanken)');
    var c = await lav('Slettes i Indbakken', dag);
    indbakkenAaben(); await V(800); var tegnet = 0, _ia = window.indbakkenAaben; window.indbakkenAaben = function () { tegnet++; return _ia.apply(this, arguments); }; try { indbakkenAaben = window.indbakkenAaben; } catch (e) {}
    ibSletFlise(c.id); await ja();
    T(aktiv() === 'screen23', 'Indbakken: efter »Slet« står kunden på ' + aktiv() + ' (skal blive i Indbakken)');
    T(tegnet > 0, 'Indbakken: listen blev ikke tegnet om efter sletningen (rækken skal forsvinde med det samme, Ida 11/12)');
    window.indbakkenAaben = _ia; try { indbakkenAaben = _ia; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE SLETBLIV FEJL ' + B + ': ' + f); });
  console.log('SELE SLETBLIV ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK ' + n) + ' ' + B + (fejl.length ? '' : ': man bliver, hvor man slettede'));
}, 2500);
