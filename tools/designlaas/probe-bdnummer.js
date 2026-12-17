/* BDNUMMER (ny kunde-gennemgangen 17/12 på live 3795, via Le Chef): Mine redskaber › Bullshit detektoren skrev »Opgave 2.7« og »Opgave 2.8« — lektionsnummeret.
   Idas regel 14/12: »Opgave 1, 2, 3 …«, aldrig lektionsnummeret ved en opgave. Invarianten: hver overskrift på siden er præcis opgEtiket(lektionen) — samme nummer som menuen,
   Forsiden og Studio — og ingen overskrift har et punktum i nummeret. Som YOU GOT THIS-kunde med begge opgaver lavet. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  function erstat(navn, fn) { var gl = window[navn]; window[navn] = fn; try { eval(navn + ' = window["' + navn + '"]'); } catch (e) {} return gl; }
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800);
    var typer = ['vedantager', 'kontrol'], lek = {};
    /* Prøvedata, som i live-forløbet: Modul 1 (basens 2) har to opgaver, Modul 2 (basens 3) kontoudtoget og så de to Bullshit-opgaver i 3-7 og 3-8 */
    var PL = [['2-2', 'tekst'], ['2-3', 'tekst'], ['3-3', 'synlig'], ['3-7', 'vedantager'], ['3-8', 'kontrol']].map(function (a) { return { id: a[0], titel: 'Prøvelektion ' + a[0], video: 'https://vimeo.com/1', ovelse: [{ type: a[1], id: 'p' + a[0] }] }; });
    var ny = KURSUS_LEKTIONER.filter(function (x) { return !(x.ovelse || []).some(function (q) { return q && (q.type === 'vedantager' || q.type === 'kontrol'); }) && !PL.some(function (p) { return p.id === x.id; }); }).concat(PL);
    KURSUS_LEKTIONER.splice.apply(KURSUS_LEKTIONER, [0, KURSUS_LEKTIONER.length].concat(ny));   /* konstanterne ændres på stedet */
    KURSUS_MODULER.splice(0, KURSUS_MODULER.length, { nr: '2', lektioner: PL.slice(0, 2) }, { nr: '3', lektioner: PL.slice(2) });
    erstat('mgErGentagelig', function () { return false; });
    typer.forEach(function (t) { try { var l = rdLek(t); if (l) lek[t] = l; } catch (e) {} });
    T(Object.keys(lek).length === 2, 'selen har ikke begge Bullshit-opgaver (rdLek vedantager/kontrol): ' + Object.keys(lek).join(','));
    erstat('vkOpgaveLavet', function () { return true; });
    erstat('rdSvar', function () { return { a: 'Prøvesvar' }; });
    erstat('ovSvarTekst', function () { return 'Tanken: Prøvesvar'; });
    var d = document.createElement('div'); d.innerHTML = mredBdHtml();
    var hs = [].map.call(d.querySelectorAll('h2'), function (h) { return h.textContent.trim(); });
    T(hs.length === 2, 'siden har ' + hs.length + ' overskrifter, ikke 2: ' + hs.join(' · '));
    typer.forEach(function (t, i) {
      var l = lek[t]; if (!l) return; var ventet = opgEtiket(l.id);
      T(!!ventet && /^Opgave \d+$/.test(ventet), t + ': opgEtiket(' + l.id + ') giver »' + ventet + '«');
      T(hs[i] === ventet, t + ': overskriften er »' + hs[i] + '«, ikke »' + ventet + '« (lektion ' + lekVisNr(l.id) + ')');
    });
    hs.forEach(function (h) { T(!/\d\.\d/.test(h), 'overskriften »' + h + '« har lektionsnummeret'); });
    set.push(hs.join(' · '));
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log('SELE BDNUMMER SET ' + W + ': ' + set.join(' ¦ '));
  console.log(fejl.length ? 'SELE BDNUMMER FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'SELE BDNUMMER OK ' + W + ' (' + n + ' tjek)');
}, 2500);
