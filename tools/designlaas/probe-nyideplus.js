/* NYIDEPLUS (sikkerhedschefens løfte 36, Idébanken 1440: »+ Ny idé (tekstfarve næsten gennemsigtig)« hver morgen): det røde plus (ÉT PLUS) skjuler knappens tekst med vilje (gennemsigtig, 0 px),
   men teksten stod frit i knappen — usynlig på skærmen og læst op af skærmlæseren. Som husets andre runde plusser: A · knappens navn er »Ny idé« (aria-label) · B · ingen tekst i knappen er både usynlig og
   synlig for skærmlæseren · C · knappen er stadig det røde 44 px-plus i kundens Idébank · D · står teksten synligt (uden det røde plus), kan den ses. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    showTab(2); try { renderIdeas(); } catch (e) {} await V(1500);
    var k = [].filter.call(document.querySelectorAll('button.vt-primaer'), function (b) { return /addIdea\('idebank'\)/.test(b.getAttribute('onclick') || '') && b.getClientRects().length; })[0];
    T(!!k, 'knappen »+ Ny idé« står ikke synligt i Idébanken — prøven måler ikke det, den skal');
    if (k) {
      T((k.getAttribute('aria-label') || '').trim() === 'Ny idé', 'A · knappens navn er ikke »Ny idé« (aria-label: ' + k.getAttribute('aria-label') + ')');
      var skjultLaest = [], synligTekst = [];
      (function gaa(e) { [].forEach.call(e.childNodes, function (c) { if (c.nodeType === 3 && c.textContent.trim().length > 1) { var el = c.parentElement, s = getComputedStyle(el), m = String(s.color).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/), a = m ? (m[4] == null ? 1 : +m[4]) : 1, usynlig = a <= 0.2 || parseFloat(s.fontSize) === 0; if (usynlig && !el.closest('[aria-hidden=true]')) skjultLaest.push(c.textContent.trim()); if (!usynlig) synligTekst.push(c.textContent.trim()); } else if (c.nodeType === 1) gaa(c); }); })(k);
      T(!skjultLaest.length, 'B · tekst i knappen er usynlig på skærmen, men læses op: ' + JSON.stringify(skjultLaest));
      var r = k.getBoundingClientRect(), bg = getComputedStyle(k).backgroundColor;
      if (document.body.classList.contains('mb') && k.closest('#ibPlusSide')) T(Math.round(r.width) === 44 && Math.round(r.height) === 44 && /252, 36, 4/.test(bg), 'C · knappen er ikke længere det røde 44 px-plus (' + Math.round(r.width) + '×' + Math.round(r.height) + ' ' + bg + ')');
      else T(synligTekst.join(' ').indexOf('Ny idé') > -1, 'D · uden det røde plus står »+ Ny idé« ikke synligt (' + JSON.stringify(synligTekst) + ')');
    }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE NYIDEPLUS ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
