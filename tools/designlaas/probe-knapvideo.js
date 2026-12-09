/* v3553+ · »MARKÉR SOM FÆRDIG« UNDER VIDEOEN (Ida 9/12: »Knappen skal flyttes ned under videoen i højre side og nærmest kun være halv højde og må først blive rød når lektionwn er ved ende« · klik »Ja, læg det ud«).
   Som kunde på 390 og 1440, i en lektion med video, der ikke er set: ingen knapper over videoen · knappen står under videoen med højre kant mod videoens · højst 30 px høj · hvid med grå tekst og uden virkning.
   Når videoen er set til ende (lekVideoSlut): samme sted, rød med hvid tekst. Prøvedata fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length > 1; }), l = m.lektioner[1], l0 = m.lektioner[0];
    var gl = { video: l.video, set: KURSUS_SET[l.id], set0: KURSUS_SET[l0.id] }; var glSlut = null; try { glSlut = localStorage.getItem('lek_slut_' + (currentKode || 'X')); } catch (e) {}
    l.video = 'lektion.mp4'; KURSUS_SET[l0.id] = true; delete KURSUS_SET[l.id]; try { var s0 = lekSlutHent(); delete s0[String(l.id)]; localStorage.setItem('lek_slut_' + (currentKode || 'X'), JSON.stringify(s0)); } catch (e) {}
    visLektion(l.id); await V(1300);
    var maal = function (hvad) {
      var v = document.querySelector('#lekMain .lek-video'), k = document.querySelector('#lekMain .lk9-under .lk-faerdig');
      tjek(!document.querySelector('#lekMain .lk4-top'), hvad + ': der står knapper over videoen');
      tjek(!!v && !!k, hvad + ': knappen under videoen findes ikke'); if (!v || !k) return null;
      var rv = v.getBoundingClientRect(), rk = k.getBoundingClientRect(), c = getComputedStyle(k);
      tjek(rk.top >= rv.bottom - 1, hvad + ': knappen står ikke under videoen');
      tjek(Math.abs(rv.right - rk.right) <= 2, hvad + ': knappen står ikke i højre side (' + Math.round(rv.right - rk.right) + ' px fra videoens højre kant)');
      tjek(rk.height <= 30 && rk.height >= 24, hvad + ': knappen er ' + Math.round(rk.height) + ' px høj (halv højde: 24–30)');
      /* TRYKFLADEN ER STADIG 44 PX (byggetråden 9/12): knappen er undtaget fra portens 44 px-krav i probe-sider.js, så her kræves, at ::after gør trykfladen mindst 44 px høj */
      (function () { var ca = getComputedStyle(k, '::after'), op = -parseFloat(ca.top) || 0, ned = -parseFloat(ca.bottom) || 0; tjek(ca.content !== 'none' && ca.position === 'absolute' && rk.height + op + ned >= 44, hvad + ': trykfladen er ' + Math.round(rk.height + op + ned) + ' px høj (mindst 44)'); })();
      return c;
    };
    var c1 = maal('før videoen er set');
    if (c1) tjek(c1.backgroundColor === 'rgb(255, 255, 255)' && c1.color === 'rgb(104, 104, 104)', 'før videoen er set: knappen er ' + c1.backgroundColor + ' (skal være hvid med grå tekst)');
    lekVideoSlut(); await V(400);
    var to = [].filter.call(document.querySelectorAll('#lekMain button'), function (b) { return /Markér som færdig/.test(b.textContent) && b.getBoundingClientRect().height > 0; }).length;
    tjek(to === 1, 'når videoen er set: der står ' + to + ' knapper »Markér som færdig« (skal være én)');
    var c2 = maal('når videoen er set'); if (c2) tjek(c2.backgroundColor === 'rgb(252, 36, 4)' && c2.color === 'rgb(255, 255, 255)', 'når videoen er set: knappen er ' + c2.backgroundColor + ' (skal være rød med hvid tekst)');
    l.video = gl.video; if (gl.set) KURSUS_SET[l.id] = gl.set; else delete KURSUS_SET[l.id]; if (gl.set0) KURSUS_SET[l0.id] = gl.set0; else delete KURSUS_SET[l0.id];
    try { if (glSlut === null) localStorage.removeItem('lek_slut_' + (currentKode || 'X')); else localStorage.setItem('lek_slut_' + (currentKode || 'X'), glSlut); } catch (e) {}
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KNAPVIDEO FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE KNAPVIDEO FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE KNAPVIDEO OK ' + innerWidth + ': »Markér som færdig« står under videoen i højre side, halv højde, rød først når videoen er set (' + n + ' tjek)');
})();
