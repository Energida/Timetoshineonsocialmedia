/* PERIODE-MENUEN SKÆRER INTET AF (Ida 9/12, billede af »Seneste måned« med cirklerne skåret af ved kanten: »fx kan jeg ikke se dropdown som dette?«).
   Kalenderens »Sådan fordeler indholdet sig« · åbn menuen · intet i kortet eller rækkerne er bredere end kortet, og kortet står inde i vinduet. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    showTab(8); await new Promise(function (r) { setTimeout(r, 1500); }); try { renderKalRinge(); } catch (e) {} await new Promise(function (r) { setTimeout(r, 600); });
    var knap = document.querySelector('#bdrop_kalFordel .bdrop-knap');
    if (!knap) { console.log('SELE DROPKANT OK ' + innerWidth + ': menuen vises ikke i denne bredde (0 tjek)'); return; }
    knap.scrollIntoView({ block: 'center' }); knap.click(); await new Promise(function (r) { setTimeout(r, 500); });
    var kort = document.querySelector('#bdrop_kalFordel .bdrop-kort'), kr = kort.getBoundingClientRect();
    tjek(kort.scrollWidth <= kort.clientWidth + 1, 'kortet er smallere end indholdet (' + kort.clientWidth + ' mod ' + kort.scrollWidth + ')');
    Array.prototype.slice.call(kort.querySelectorAll('.bdrop-rk')).forEach(function (r) { tjek(r.scrollWidth <= r.clientWidth + 1, '»' + r.textContent.trim() + '« er skåret af (' + r.clientWidth + ' mod ' + r.scrollWidth + ')'); });
    tjek(kr.left >= 0 && kr.right <= innerWidth, 'menuen står uden for vinduet (' + Math.round(kr.left) + '–' + Math.round(kr.right) + ')');
    try { knap.click(); } catch (e) {}
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE DROPKANT FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE DROPKANT FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE DROPKANT OK ' + innerWidth + ': periode-menuen skærer intet af (' + n + ' tjek)');
})();
