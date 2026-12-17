/* SKEMADOER (låst 15/11, Ida: »det er en fejl, at jeg kunne tilgå spørgeskemaet, inden jeg havde gennemført 0.1–0.5« · Birgit på live 3775, 16/12, fund 11:
   på 1440 åbnede Forsidens »Start her« og »Udfyld« skemaet, mens 0.6 i lektionslisten var låst).
   Som kunde på 390 og 1440, før Modul 0's lektioner er set: hver dør til startskemaet giver låsebeskeden og åbner ikke skemaet. Når lektionerne er set, åbner dørene skemaet. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true, opacityProperty: true })); };
  var skemaAabent = function () { var sw = document.getElementById('swTal'), b = document.getElementById('skemaBack'); return (syn(sw) && /af \d+/.test(sw.textContent)) || (b && b.classList.contains('on') && syn(b)) || !!(typeof LEK_SKEMA !== 'undefined' && LEK_SKEMA); };
  var laaseArk = function () { return /åbner, når du har gennemført lektionerne/.test(ren([].filter.call(document.querySelectorAll('body *'), function (e) { return syn(e) && !e.children.length; }).map(function (e) { return e.textContent; }).join(' '))); };
  var nulstil = async function () { try { skemaWizLuk(); } catch (e) {} try { lekSkemaUd(); } catch (e) {} try { lukLektion(); } catch (e) {} [].forEach.call(document.querySelectorAll('.ygt-laas-ark, .laas-ark, [id*="LaasArk"], [id*="laasArk"]'), function (e) { try { e.remove(); } catch (x) {} }); try { if (typeof ygtLaasArkLuk === 'function') ygtLaasArkLuk(); } catch (e) {} try { LEK_SKEMA = false; } catch (e) {} await V(250); };
  var doere = function () { return [].filter.call(document.querySelectorAll('button, a, [role="button"], [onclick]'), function (e) { var k = (e.getAttribute('onclick') || '') + ' ' + (e.onclick ? String(e.onclick) : ''); return syn(e) && /openSkema\(['"]inden_start|lekSkemaVis\(/.test(k) && !e.closest('#lekVis'); }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true; window.__SKEMA_INTRO_SET = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS' });
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); try { oevelserFlet(); } catch (e) {}   /* testkopiens kursus har ingen udgivne videoer */
    var L0 = modulAfslLektioner('1'); tjek(L0.length > 1, 'Modul 0 har ingen lektioner');
    OB_SKEMA = false; KURSUS_SET = {}; try { VELKOMST_TIL = false; } catch (e) {}   /* ikke begyndt: Forsidens døre til skemaet står fremme */
    try { if (typeof renderKursusHjem === 'function') renderKursusHjem(); } catch (e) {}
    try { await refreshSkemaStatus(); } catch (e) {} try { show(1); } catch (e) {} window.__KURSUS_SKEMA = true; try { renderHome(); } catch (e) {} await V(900);   /* Birgits Forside: »Dit første skridt · Find dit udgangspunkt · Start her« */
    var d = doere(); console.log('INFO SKEMADOER ' + B + ' dørene på Forsiden: ' + d.map(function (e) { return '»' + ren(e.textContent).slice(0, 30) + '«'; }).join(', '));
    for (var i = 0; i < d.length; i++) { var t = ren(d[i].textContent).slice(0, 30); await nulstil(); try { show(1); } catch (e) {} window.__KURSUS_SKEMA = true; try { renderHome(); } catch (e) {} await V(500); d = doere(); tjek(!!d[i], 'Forsidens »' + t + '« står der ikke igen'); if (!d[i]) continue; d[i].click(); for (var vt = 0; vt < 40 && !laaseArk() && !skemaAabent(); vt++) await V(100); await V(300);   /* 17/12: faldt to gange hos GitHub (3786, 3789) på en presset maskine efter en fast pause på 700 ms; venter nu på låsebeskeden eller skemaet, højst 4 s, og tjekker det samme som før (ikke lempet) */
      tjek(!skemaAabent(), 'Forsidens »' + t + '« åbner skemaet, mens 0.6 er låst'); tjek(laaseArk(), 'Forsidens »' + t + '« giver ikke låsebeskeden'); }
    var direkte = [['openSkema', function () { openSkema('inden_start'); }], ['lekSkemaVis', function () { lekSkemaVis(); }], ['skemakortets »Udfyld«', function () { document.getElementById('skemaBtn').click(); }]];
    for (var k = 0; k < direkte.length; k++) { await nulstil(); try { direkte[k][1](); } catch (e) {} for (var vt2 = 0; vt2 < 40 && !laaseArk() && !skemaAabent(); vt2++) await V(100); await V(300); tjek(!skemaAabent(), direkte[k][0] + ' åbner skemaet, mens 0.6 er låst'); tjek(laaseArk(), direkte[k][0] + ' giver ikke låsebeskeden'); }
    await nulstil();
    /* lektionerne er set: dørene åbner skemaet */
    L0.forEach(function (l) { KURSUS_SET[l.id] = true; }); try { renderHome(); } catch (e) {} try { show(1); } catch (e) {} await V(700);
    await nulstil(); try { openSkema('inden_start'); } catch (e) {} await V(800); tjek(skemaAabent(), 'skemaet åbner ikke, når Modul 0 er set');
    await nulstil();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE SKEMADOER FEJL ' + B + ': ' + x); });
  console.log('SELE SKEMADOER ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + ' (' + n + ' tjek)');
})();
