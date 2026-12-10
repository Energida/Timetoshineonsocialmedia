/* HJEMS TO-DO VISER LISTEN, NÅR DEN ER HENTET (Ida 10/12 kl. 06.53: »WTF!!! alle mine to-dos er sletteT????« — de 27 lå i basen; Hjem var tegnet før hentningen og blev aldrig tegnet igen).
   Hjem tegnes med en tom, ikke-hentet liste · der må ikke stå »Ingen to-dos« · hentningen svarer med tre · listen på Hjem viser tre. Basen er stubbet; intet gemmes. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var gl = { row: window.vaneRow, gem: window.vaneGemRow, h: HAENG, hh: window.__HAENG_HENTET, f: HJT_FILTER, ls: null };
  try { gl.ls = localStorage.getItem('vane_haengepartier'); } catch (e) {}
  try {
    try { visDashSide('overblik'); } catch (e) {} await new Promise(function (r) { setTimeout(r, 1500); });
    if (!document.getElementById('bsTodoHjem')) { console.log('SELE TODOHJEM OK ' + innerWidth + ': to-do-listen står ikke på Hjem i denne bredde (0 tjek)'); return; }
    window.vaneGemRow = async function () { return true; };
    HAENG = []; window.__HAENG_HENTET = false; HJT_FILTER = 'alle'; try { localStorage.removeItem('vane_haengepartier'); } catch (e) {}
    hjTodoTegn(false);
    var l = document.getElementById('hjtListe');
    tjek(l && !/Ingen to-dos/.test(l.textContent), 'Hjem siger »Ingen to-dos«, før listen er hentet');
    var tre = [{ id: 'hzz1', t: 'Prøve et', dato: '2026-12-08', sfaere: 'energida' }, { id: 'hzz2', t: 'Prøve to', dato: null, sfaere: 'energida' }, { id: 'hzz3', t: 'Prøve tre', dato: '2026-12-31', sfaere: 'energida' }];
    window.vaneRow = async function (sk) { return sk === 'haengepartier' ? tre.slice() : null; };
    await haengHent(); await new Promise(function (r) { setTimeout(r, 300); });
    l = document.getElementById('hjtListe');
    var rk = l ? l.querySelectorAll('.hjt-rk').length : 0;
    tjek(rk === 3, 'Hjem viser ' + rk + ' to-dos efter hentningen, men basen har 3');
    tjek(l && !/Ingen to-dos|Henter/.test(l.textContent), 'Hjem siger stadig »' + (l ? l.textContent.trim().slice(0, 40) : '') + '« efter hentningen');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { window.vaneRow = gl.row; window.vaneGemRow = gl.gem; HAENG = gl.h; window.__HAENG_HENTET = gl.hh; HJT_FILTER = gl.f; try { if (gl.ls === null) localStorage.removeItem('vane_haengepartier'); else localStorage.setItem('vane_haengepartier', gl.ls); } catch (e) {} }
  fejl.forEach(function (f) { console.log('SELE TODOHJEM FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE TODOHJEM FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE TODOHJEM OK ' + innerWidth + ': Hjem viser to-dos, når de er hentet (' + n + ' tjek)');
})();
