/* NOTERNES VÆRKTØJSLINJE (Idas kommentar 9/12: »slut rammen tættere under værktøjslinjen - og er det der de bedste symboler du kan komme med? og hvad med størrelsen på teksten? skulle man ikke også kunne gøre den større?«).
   Rammen slutter lige under knaprækken · symbolerne er mindst 20 px · A− og A+ står fremme · »Flere værktøjer« er ikke »Aa« · rækkefølgen er Punkter, Nummereret, Tjekliste, Fed, A−, A+, … · »Gemt« står i overskriftslinjen uden at røre overskriften. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), l = m.lektioner[2];
    m.lektioner.forEach(function (x) { x.video = x.video || 'lektion.mp4'; }); visLektion(l.id); await new Promise(function (r) { setTimeout(r, 1500); });
    var p = document.getElementById('lekNotePanel'); if (p) p.classList.remove('luk');
    var v = p.querySelector('.lk-vaerktoej'), pb = p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom), vb = v.getBoundingClientRect().bottom;
    tjek(pb - vb <= 8, 'rammen slutter ' + Math.round(pb - vb) + ' px under knaprækken (højst 8 ud over flisens egen luft)');
    var synl = [].filter.call(v.children, function (b) { return b.getBoundingClientRect().width > 0; }).sort(function (a, b) { return a.getBoundingClientRect().left - b.getBoundingClientRect().left; }), fs = synl.map(function (b) { return b.dataset.f; });
    tjek(fs.join(',') === 'ul,ol,tjek,B,ned,op,mere', 'knaprækken står ' + fs.join(',') + ' i stedet for ul,ol,tjek,B,ned,op,mere');
    tjek(synl.every(function (b) { return Math.abs(b.getBoundingClientRect().top - synl[0].getBoundingClientRect().top) < 2; }), 'knapperne står ikke på én række');
    ['ul', 'ol', 'tjek', 'mere'].forEach(function (f) { var s = v.querySelector('[data-f="' + f + '"] svg'); tjek(s && s.getBoundingClientRect().width >= 20, 'symbolet ' + f + ' er under 20 px (' + (s ? Math.round(s.getBoundingClientRect().width) : 'mangler') + ')'); });
    var mere = v.querySelector('[data-f="mere"]'); tjek(mere && !/Aa/.test(mere.textContent), '»Flere værktøjer« står som »Aa«, der ligner skriftstørrelse');
    var g = p.querySelector('.lk-note-gemt'); if (g) { g.textContent = 'Gemt'; var gr = g.getBoundingClientRect(), tr = p.querySelector('.lk-note-titel').getBoundingClientRect(), rr = document.createRange(); rr.selectNodeContents(p.querySelector('.lk-note-titel')); var tt = rr.getBoundingClientRect();
      tjek(gr.left >= tt.right + 4 && gr.right <= p.getBoundingClientRect().right && gr.top < tr.bottom && gr.bottom > tr.top, '»Gemt« rører overskriften eller står uden for flisen');
      tjek(Math.abs(p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom) - vb) <= 8, 'rammen vokser, når »Gemt« kommer'); g.textContent = ''; }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE NOTEVL FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE NOTEVL FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE NOTEVL OK ' + innerWidth + ': noternes værktøjslinje er stram, tydelig og kan gøre skriften større (' + n + ' tjek)');
})();
