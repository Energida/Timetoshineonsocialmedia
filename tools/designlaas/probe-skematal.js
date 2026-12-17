/* SKEMATAL (Birgit på live 3775, 16/12, fund 10: Forsiden sagde »Find dit udgangspunkt · 12 spørgsmål«, mens skemaet talte »x af 10«, fordi to spørgsmål er skjult i Studio).
   Som kunde på 390 og 1440: to spørgsmål skjules i prøven; hvert tal ved »spørgsmål«, der handler om startskemaet på Forsiden og i Forløbet, er det antal spørgsmål, kunden får,
   og skemaet selv tæller til det samme. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true, opacityProperty: true })); };
  var tal = function (hvor, N) { var set = 0; [].forEach.call(document.querySelectorAll('body *'), function (e) { if (!syn(e)) return; var eg = [].filter.call(e.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(' '); var m = ren(eg).match(/(\d+) spørgsmål/); if (!m) return; var omr = ren((e.closest('[id],section,article,.hjem-flise,div') || e).textContent); if (/[Oo]pgave/.test(omr) && !/udgangspunkt|[Ss]pørgeskema/.test(omr)) return; set++; console.log('INFO SKEMATAL ' + B + ' ' + hvor + ': »' + ren(eg) + '«'); tjek(+m[1] === N, hvor + ': der står »' + ren(eg) + '«, men kunden får ' + N + ' spørgsmål'); }); return set; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    var def = SKEMAER.inden_start; tjek(!!(def && def.sp && def.sp.length > 4), 'startskemaet findes ikke'); if (!def) throw new Error('intet skema');
    var skjul = def.sp.map(function (s, i) { return i; }).filter(function (i) { return !def.sp[i].skjult; }).slice(-2); skjul.forEach(function (i) { def.sp[i].skjult = true; def.sp[i].frivillig = true; });
    var N = def.sp.filter(function (s) { return !s.skjult; }).length; console.log('INFO SKEMATAL ' + B + ' ' + def.sp.length + ' spørgsmål i alt, ' + N + ' vises');
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS' });   /* kunden har købt forløbet: skemakortet hører til */
    OB_SKEMA = false; SKEMA_ANSWERS = {};
    try { await refreshSkemaStatus(); } catch (e) {} try { renderHome(); } catch (e) {} try { if (typeof show === 'function') show(1); } catch (e) {} await V(900);
    try { await refreshSkemaStatus(); } catch (e) {} await V(300);
    var fs = tal('Forsiden', N);
    var st = document.getElementById('skemaStatus'); if (st && st.textContent) { var m0 = ren(st.textContent).match(/(\d+) spørgsmål/); if (m0) tjek(+m0[1] === N, 'skemakortet siger »' + ren(st.textContent) + '«, men kunden får ' + N + ' spørgsmål'); }
    var k = null; try { k = skemaKortTlf(); } catch (e) {} if (k && k.u) { var m1 = String(k.u).match(/(\d+) spørgsmål/); if (m1) tjek(+m1[1] === N, 'telefonens skemakort siger »' + k.u + '«, men kunden får ' + N + ' spørgsmål'); }
    try { if (typeof renderKursusHjem === 'function') renderKursusHjem(); } catch (e) {} try { show(2); } catch (e) {} await V(700); tal('Forløbet', N);
    /* skemaet selv */
    window.__SKEMA_INTRO_SET = true; openSkema('inden_start'); await V(900);
    var sw = document.getElementById('swTal'); var m2 = sw && ren(sw.textContent).match(/af (\d+)/);
    tjek(!!m2, 'skemaet viser ikke »x af n«'); if (m2) { tjek(+m2[1] === N, 'skemaet tæller til ' + m2[1] + ', men kunden får ' + N + ' spørgsmål'); console.log('INFO SKEMATAL ' + B + ' skemaet: »' + ren(sw.textContent) + '«'); }
    try { skemaWizLuk(); } catch (e) {}
    skjul.forEach(function (i) { delete def.sp[i].skjult; });
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE SKEMATAL FEJL ' + B + ': ' + x); });
  console.log('SELE SKEMATAL ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + ' (' + n + ' tjek)');
})();
