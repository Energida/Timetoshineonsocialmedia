/* SPÆRRE SBM32TEKST (Ida 18/12 via Le Chef: »har vi bekræftet at kundens svar på 3.2 lander i shinebarometeret? og kan du skrive på opgaven på samme måde at det lander der?«).
   Kundens »gennemført«-side efter opgaven til 3.2 (4-2) har præcis 1.3's (2-3) element: husets linje om, hvor Shinebarometeret ligger, og knappen »Åbn Mit Shinebarometer«.
   Idas egen tekst fra Studio (popup.oev.efter) vinder over husets linje, som på 1.3. Slukket står siden som i dag. Prøven tænder kontakten selv og sætter den tilbage.
   Faldt på 3847 (kontakten findes ikke), består med rettelsen. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {}
    window.kursusGem = async function () { return true; };
    tjek(typeof SBM32_TEKST_TIL !== 'undefined', '3.2-teksten er ikke bygget (SBM32_TEKST_TIL findes ikke)');
    var gl = (typeof SBM32_TEKST_TIL !== 'undefined') ? SBM32_TEKST_TIL : null;
    tjek(gl === true, 'kontakten SBM32_TEKST_TIL er ikke tændt (Idas klik »Ja, læg det ud« 18/12)');
    KURSUS_LEKTIONER.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; });
    var lk = function (id) { return KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); };
    ['2-3', '4-2'].forEach(function (id) { var l = lk(id); if (l && !(l.ovelse && l.ovelse.length)) l.ovelse = [{ spm: 'Prøve', besk: '' }]; if (l) { l.popup = l.popup || {}; l.popup.oev = Object.assign({}, l.popup.oev || {}, { efter: '' }); } });
    var side = async function (id) {
      try { visLektion(id); } catch (e) {} await V(500);
      LEK_OEV = { id: id, trin: 'gjort' }; try { lekOevTegn(); } catch (e) { tjek(false, 'gennemført-siden for ' + id + ' fejlede: ' + e.message); } await V(400);
      var pl = document.getElementById('lekOevPlads') || document.getElementById('lekMain') || document.body;
      var p = pl.querySelector('p'), kn = [].map.call(document.querySelectorAll('#lekMain .lk-pil, #lekOevPlads .lk-pil, #lekMain .lsi-knap'), function (b) { return ren(b.textContent); });
      return { tekst: ren(p && p.textContent), knapper: kn };
    };
    var s13 = await side('2-3');
    tjek(/Dit Shinebarometer ligger nu i (Mine redskaber|Værktøjskassen)\./.test(s13.tekst), '1.3: husets linje mangler (»' + s13.tekst + '«)');
    if (gl !== null) SBM32_TEKST_TIL = true;
    var s32 = await side('4-2');
    var linje = (s13.tekst.match(/Dit Shinebarometer ligger nu i [^.]+\./) || [''])[0];
    tjek(linje && s32.tekst.indexOf(linje) > -1, 'tændt: 3.2 siger ikke det samme som 1.3 (3.2: »' + s32.tekst + '« · 1.3: »' + linje + '«)');
    tjek(s32.knapper.indexOf('Åbn Mit Shinebarometer') > -1, 'tændt: 3.2 har ikke knappen »Åbn Mit Shinebarometer« (' + s32.knapper.join(' / ') + ')');
    var l2 = lk('4-2'); if (l2) l2.popup.oev.efter = 'Idas egen tekst fra Studio';
    var s32s = await side('4-2');
    tjek(/Idas egen tekst fra Studio/.test(s32s.tekst) && !/Dit Shinebarometer ligger nu/.test(s32s.tekst), 'tændt: Idas tekst fra Studio vinder ikke på 3.2 (»' + s32s.tekst + '«)');
    if (l2) l2.popup.oev.efter = '';
    if (gl !== null) { SBM32_TEKST_TIL = false; var s32f = await side('4-2'); tjek(!/Dit Shinebarometer ligger nu/.test(s32f.tekst), 'slukket: 3.2 siger allerede linjen (»' + s32f.tekst + '«)'); SBM32_TEKST_TIL = gl; }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE SBM32TEKST FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE SBM32TEKST FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE SBM32TEKST OK ' + B + ' (' + n + ' tjek)');
})();
