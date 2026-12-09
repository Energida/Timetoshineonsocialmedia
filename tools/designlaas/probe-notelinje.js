/* NOTERNES VÆRKTØJSLINJE STÅR ALTID FREMME (Ida 9/12: »jeg vil gerne have at værktøjslinjen altid står fremme! på noter«).
   Som kunde på 390 og 1440 i en lektion, uden at have klikket i noterne: linjen over notefeltet (#lekNotePanel .lk-vaerktoej) er synlig og har knapper. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length > 1; }), l = m.lektioner[0], glV = l.video; l.video = l.video || 'x';
    visLektion(l.id); await V(1300);
    try { document.activeElement && document.activeElement.blur(); } catch (e) {}
    var p = document.getElementById('lekNotePanel'); tjek(!!p, 'notefeltet findes ikke');
    if (p) { p.classList.remove('skriver');
      var v = p.querySelector('.lk-vaerktoej'); tjek(!!v, 'værktøjslinjen findes ikke');
      if (v) { tjek(getComputedStyle(v).display !== 'none' && v.getBoundingClientRect().height > 0, 'værktøjslinjen er skjult, før man skriver');
        var k = [].filter.call(v.querySelectorAll('button'), function (b) { return b.getBoundingClientRect().height > 0; }).length;
        tjek(k >= 3, 'værktøjslinjen viser kun ' + k + ' knapper'); } }
    l.video = glV;
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE NOTELINJE FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE NOTELINJE FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE NOTELINJE OK ' + innerWidth + ': noternes værktøjslinje står altid fremme (' + n + ' tjek)');
})();
