/* MODULLISTE (Ida 18/12 via Le Chef: »når jeg vil ret ideen - så er moduloversigten ikke opdateret til den nye rækkefølge??«): »Ret idéen« viste »Modul 1 · Energi · Strategi · Resultat«, »Modul 2 · Mennesket«,
   »Modul 3 · Energibanken«, »Modul 4 · Aflæs din konto«, »Modul 5 · Fyld din konto« — Studios basetal — mens kunden ser »Modul 0 · …« … »Modul 4 · Fyld din konto«.
   HVER modulliste sammenlignes med kundens menu (lekModulVisTitel over KURSUS_MODULER, moduler-tabellens navne som på live 18/12):
   A · »Ret idéen« (miModulListe og arkets dropdown) · B · Flyt-arkets »Vælg modul« (studioModulListe) · C · Studios »Flyt til« på en video · D · modulvælgeren, når en video rettes.
   Desuden faste forventninger fra live: basens 4 = »Modul 3 · Aflæs din konto«, basens 5 = »Modul 4 · Fyld din konto«, og ingen »Modul 1 · Energi · Strategi · Resultat«. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var STUDIO = ['Modul 1 · Energi · Strategi · Resultat', 'Modul 2 · Mennesket', 'Modul 3 · Energibanken', 'Modul 4 · Aflæs din konto', 'Modul 5 · Fyld din konto', 'Modul 6 · De fire byggesten',
      'Modul 7 · Contentstrategien', 'Modul 8 · Contentmodellen', 'Modul 9 · Gør sociale medier til din bedste sælger', 'Modul 10 · En struktur der dur', 'Modul 11 · Værktøjskassen'];
    var LEK = [['1-1', 'Modul 0 · Introduktion'], ['2-1', 'Modul 1 · Mennesket'], ['3-1', 'Modul 2 · Energibanken'], ['4-2', 'Modul 3 · Aflæs din konto'], ['5-1', 'Modul 4 · Fyld din konto'],
      ['6-1', 'Modul 5 · De fire byggesten'], ['7-1', 'Modul 6 · Contentstrategien'], ['8-1', 'Modul 7 · Contentmodellen'], ['9-1', 'Modul 8 · Gør sociale medier til din bedste sælger'],
      ['10-1', 'Modul 9 · En struktur der dur'], ['11-1', 'Modul 10 · Guides']];
    var INFO = { '1': 'Introduktion til forløbet', '6': 'Content Strategien - De 4 byggesten', '7': 'Sociale medier i dag', '8': 'Energidas Contentmodel', '9': 'Gør sociale medier til din bedste sælger', '11': 'Værktøjskassen' };
    Object.keys(MODUL_INFO).forEach(function (k) { delete MODUL_INFO[k]; }); Object.keys(INFO).forEach(function (k) { MODUL_INFO[k] = { nr: k, titel: INFO[k], beskrivelse: '' }; });
    KURSUS_MODULER.splice(0, KURSUS_MODULER.length); LEK.forEach(function (x) { KURSUS_MODULER.push({ titel: x[1], lektioner: [{ id: x[0], titel: 'L ' + x[0], modul: x[1] }] }); });
    KLIP_OPGAVER = STUDIO.map(function (m, i) { return { id: 'zz-k' + i, modul: m, titel: (i + 1) + '.1 Prøvelektion', status: 'klar' }; });
    PROD_LISTE = [{ id: 'yougotthis', navn: 'YOU GOT THIS', sortering: 1 }];
    PROD_LEK = LEK.map(function (x, i) { return { id: x[0], modul: x[1], titel: 'L' + i, sortering: i }; });
    PROD_KOBL = new Set(LEK.map(function (x) { return 'yougotthis|' + x[0]; }));
    window.klipHent = async function () { return KLIP_OPGAVER; };
    /* kundens menu: nøglen er basens tal */
    var KUNDE = {}; KURSUS_MODULER.forEach(function (m) { var id = m.lektioner[0].id; KUNDE[modulNrFor(id)] = ren(lekModulVisTitel(m.titel, id)); });
    ok(KUNDE['4'] === 'Modul 3 · Aflæs din konto' && KUNDE['5'] === 'Modul 4 · Fyld din konto', 'kundens menu er ikke som på live: ' + KUNDE['4'] + ' / ' + KUNDE['5']);
    var nrAf = function (t) { var m = String(t).match(/Modul\s*(\d+)/); return m ? m[1] : ''; };
    var sml = function (hvor, par) {   /* par = [[basenøgle, vist tekst], …] */
      ok(par.length >= 11, hvor + ': kun ' + par.length + ' moduler');
      par.forEach(function (p) { var nr = nrAf(p[0]); ok(KUNDE[nr] && ren(p[1]) === KUNDE[nr], hvor + ': »' + ren(p[1]) + '« — kunden ser »' + (KUNDE[nr] || '?') + '«'); });
      ok(!par.some(function (p) { return /Energi · Strategi · Resultat/.test(p[1]); }), hvor + ': »Energi · Strategi · Resultat« står stadig');
      var vist = par.map(function (p) { return nrAf(ren(p[1])); }).map(Number), sorteret = vist.slice().sort(function (a, b) { return a - b; });
      ok(vist.join() === sorteret.join(), hvor + ': ikke i kundens rækkefølge (' + vist.join(', ') + ')');
    };
    /* A · Ret idéen */
    sml('Ret idéen (liste)', miModulListe('yougotthis').map(function (m) { return [m.k, m.n]; }));
    MANUS_IDEER.unshift({ id: 'zz-mi', t: 'Prøveidé', dato: datoDK(), produkt: 'yougotthis', lekModul: 'Modul 4 · Aflæs din konto', lek: '' });
    var glGem = window.manusIdeRetGem; window.manusIdeRetGem = async function () { return true; };
    manusIdeRet('zz-mi'); await V(400);
    var dd = document.getElementById('miModul');
    var arkT = dd ? [].map.call(dd.querySelectorAll('.bs3-liste > button'), function (b) { return ren(b.textContent); }).filter(function (t) { return /^Modul/.test(t); }) : [];
    sml('Ret idéen (arkets dropdown)', arkT.map(function (t) { return [t, t]; }).map(function (p, i) { return [STUDIO[i] || '', p[1]]; }));
    ok(dd && ren(dd.querySelector('.bs3-drop span').textContent) === 'Modul 3 · Aflæs din konto', 'Ret idéen: den valgte står som »' + (dd ? ren(dd.querySelector('.bs3-drop span').textContent) : 'ingen dropdown') + '«, kunden ser »Modul 3 · Aflæs din konto«');
    try { arkLuk(); } catch (e) {} try { closeModal(); } catch (e) {}
    window.manusIdeRetGem = glGem; MANUS_IDEER.splice(MANUS_IDEER.findIndex(function (r) { return r.id === 'zz-mi'; }), 1);
    /* B · Flyt-arkets Vælg modul */
    sml('Vælg modul (Flyt til › YOU GOT THIS)', studioModulListe('yougotthis').map(function (m) { return [m.k, m.n]; }));
    /* C · Studios »Flyt til« på en video (alle andre moduler end videoens eget) */
    try { klipFliseMenu('zz-k0'); } catch (e) { ok(false, 'Flyt til: ' + e.message); } await V(300);
    var chips = [].map.call(document.querySelectorAll('#bsFlytMenu .ark-chip'), function (b) { return ren(b.textContent); });
    var cPar = chips.map(function (t, i) { return [STUDIO[i + 1] || '', t]; }); cPar.unshift(['Modul 1', KUNDE['1']]);   /* videoens eget modul står ikke i Flyt til */
    sml('Studio › video › Flyt til', cPar);
    try { bsFlytLuk(); } catch (e) {}
    /* D · modulvælgeren, når en video rettes */
    var glRet = KLIP_RET; KLIP_RET = 'zz-k3'; var h = ''; try { h = klipKort(KLIP_OPGAVER[3]); } catch (e) { ok(false, 'klipKort: ' + e.message); } KLIP_RET = glRet;
    var d = document.createElement('div'); d.innerHTML = h; var sel = d.querySelector('#klip_r_modul');
    var opt = sel ? [].map.call(sel.options, function (o) { return [o.value, o.textContent]; }) : [];
    sml('Studio › ret video › Modul', opt);
    ok(sel && sel.value && sel.options[sel.selectedIndex].value.indexOf('Modul 4') === 0, 'Studio › ret video: den gemte værdi er ikke længere Studios egen (' + (sel ? sel.value : '-') + ')');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE MODULLISTE ' + (fejl.length ? 'FEJL ' + W + ' (' + tjek + ' tjek) ' + fejl.slice(0, 14).join(' ## ') : 'OK ' + W + ' (' + tjek + ' tjek)'));
}, 2500);
