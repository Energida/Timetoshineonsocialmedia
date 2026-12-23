/* UGENSCM (Ida har flere gange bedt om det, 23/12 via Le Chef: »Ugens møde« skal hedde »Ugens contentmøde«). Møde-arket (Opret møde) og aftale-arket fra plusset:
   typechippen står »Ugens contentmøde«, og ingen synlig tekst siger »Ugens møde«. Intet gemmes: arkene åbnes og lukkes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var syn = function (e) { return e.getClientRects().length > 0; };
  var chips = function () { return [].filter.call(document.querySelectorAll('.ark-chip'), syn).map(function (b) { return b.textContent.trim(); }); };
  var kant = function (hvor) { var ark = [].filter.call(document.querySelectorAll('#arkSlor .ark, .ark'), syn)[0]; if (!ark) return; var ar = ark.getBoundingClientRect(); [].forEach.call(ark.querySelectorAll('.ark-chips .ark-chip'), function (b) { if (!syn(b)) return; n++; var r = b.getBoundingClientRect(); if (r.right > ar.right - 8 || r.left < ar.left) fejl.push(hvor + ': chippen »' + b.textContent.trim() + '« går over arkets kant (' + Math.round(r.left) + '–' + Math.round(r.right) + ', arket slutter ved ' + Math.round(ar.right) + ')'); if (b.scrollWidth > b.clientWidth + 1) fejl.push(hvor + ': chippen »' + b.textContent.trim() + '« er klippet'); }); };
  var gamle = function (hvor) { [].forEach.call(document.querySelectorAll('body *'), function (e) { if (e.children.length === 0 && syn(e) && /^Ugens møde$/.test(e.textContent.trim())) fejl.push(hvor + ': »Ugens møde« står stadig'); }); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(3); await V(1200);
    planMoedeTidArk('__ny'); await V(900);
    var c1 = chips(); n++; if (c1.indexOf('Ugens contentmøde') < 0) fejl.push('Opret møde: chippen »Ugens contentmøde« mangler (' + c1.join(' · ') + ')');
    n++; gamle('Opret møde'); kant('Opret møde');
    try { arkLuk(true); } catch (e) {} await V(500); window.__PM_FRA_AFT = true; planMoedeTidArk('__ny'); await V(900); kant('Opret møde fra plusset'); gamle('Opret møde fra plusset');
    try { arkLuk(true); } catch (e) {} await V(600);
    plusArk(); await V(700); plusArkVaelg('akt'); await V(1000);
    n++; if (!document.getElementById('aftPlusChips')) fejl.push('aftale-arket fra plusset kom ikke frem — prøven måler ikke det, den skal');
    var c2 = chips(); if (c2.length) { n++; gamle('Aftale fra plusset'); kant('Aftale fra plusset'); if (c2.some(function (t) { return /^Ugens/.test(t); }) && c2.indexOf('Ugens contentmøde') < 0) fejl.push('Aftale fra plusset: chippen hedder ikke »Ugens contentmøde« (' + c2.join(' · ') + ')'); }
    try { arkLuk(true); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log('SELE UGENSCM ' + (fejl.length ? 'FEJL ' + W + ' (' + fejl.length + ' af ' + n + ') | ' + fejl.join(' | ') : 'OK ' + W + ' (' + n + ' tjek)'));
}, 2500);
