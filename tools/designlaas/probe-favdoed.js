/* FAVDOED (sikkerhedschefens løfte 8, Idébanken 1440: »Læg i Favoritter« uden synlig virkning): appen henter idéerne igen, og hjertet på et kort, der var tegnet før, pegede på en idé, der ikke stod i listen
   længere — trykket gjorde ingenting. A · hjertet på et gammelt kort: væggen tegnes om (kortet forsvinder), og det siges ærligt, at intet blev gemt · B · kontrol: hjertet på et frisk kort lægger idéen i Favoritter.
   Intet gemmes: ideUpdate er prøvens egen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); };
  var glU = window.ideUpdate, glB = window.husBesked, glK = window.husKvit, glI = IDEER.slice(), besk = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} var to = document.getElementById('turOverlay'); if (to) to.remove();
    window.ideUpdate = async function () { return true; }; window.husBesked = function (t) { besk.push(String(t)); }; window.husKvit = function (t) { besk.push(String(t)); };
    try { ideUpdate = window.ideUpdate; husBesked = window.husBesked; husKvit = window.husKvit; } catch (e) {}
    var ny = function (id) { return mapIdeRow({ id: id, kode: 'HINGES2026', titel: 'FAV ' + id, status: 'Idé', soejle: 'Produkt', type: 'Reel', dato: null, brief: { beskrivelse: 'x' }, created_at: new Date().toISOString() }); };
    /* på computeren står hjerterne på idékortene inde i indholdssøjlen: åbn »Produkt« som kunden (trykket på søjlen) */
    var aabnSoejle = async function () { if (document.querySelector('.ibn-hjerte') && [].some.call(document.querySelectorAll('.ibn-hjerte'), function (b) { return b.getClientRects().length; })) return; var r = [].filter.call(document.querySelectorAll('[data-ibn]'), function (b) { return b.getClientRects().length && /Produkt/.test(b.textContent) && !b.closest('.ibn-gitter'); })[0]; if (r) { r.click(); await V(700); } };
    var hj = function (id) { return [].filter.call(document.querySelectorAll('.ibn-hjerte[data-v="' + id + '"]'), function (b) { return b.getClientRects().length; })[0] || null; };
    /* A */
    IDEER.length = 0; IDEER.push(ny('favA')); showTab(2); try { renderIdeas(); } catch (e) {} await V(1200); await aabnSoejle();
    var a = hj('favA'); T(!!a, 'A · hjertet står ikke i Idébanken — prøven måler ikke det, den skal');
    IDEER.length = 0; IDEER.push(ny('favA2')); besk.length = 0;   /* idéerne er hentet igen */
    if (a) { a.click(); await V(700); T(!hj('favA'), 'A · tryk på hjertet på et gammelt kort gjorde ingenting (kortet står der stadig)'); T(besk.indexOf('Det blev ikke gemt. Prøv igen.') > -1, 'A · intet blev sagt (beskeder: ' + JSON.stringify(besk) + ')'); }
    /* B */
    IDEER.length = 0; IDEER.push(ny('favB')); try { renderIdeas(); } catch (e) {} await V(900); await aabnSoejle();
    var b = hj('favB'), xb = IDEER[0]; if (b) { b.click(); await V(700); }
    T(!!b && !!(xb.brief && xb.brief.hjerte) && (hj('favB') || {}).getAttribute && hj('favB').getAttribute('aria-pressed') === 'true', 'B · kontrol: hjertet på et frisk kort lagde ikke idéen i Favoritter');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  finally { window.ideUpdate = glU; window.husBesked = glB; window.husKvit = glK; try { ideUpdate = glU; husBesked = glB; husKvit = glK; } catch (e) {} IDEER.length = 0; glI.forEach(function (x) { IDEER.push(x); }); }
  console.log('SELE FAVDOED ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
