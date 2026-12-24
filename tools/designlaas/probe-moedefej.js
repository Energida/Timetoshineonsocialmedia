/* MOEDEFEJ (Le Chef 24/12, REN FEJL): kundens mødeside (Ugens contentmøde).
   a · afsnittenes overskrifter (.cf-sek: »Hvad skal vi igennem?« · »Idéer til mødet« · »Forberedelse til mødet« · »Noter til mødet«) står i Poppins
       uden versaler og spatiering, mindst 20 px (låsene 11/12 og 22/12) — før: versaler, 1,5 px spatiering, 10 px.
   b · notefeltet »Andet, du skal huske at sige …« har den grå mikrofon inde i feltet, teksten går ikke ind under den, og et tryk starter tale i feltet (lås 20/11).
   Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { planRitLuk(); } catch (e) {}
    window.moedeNoterGem = function () {}; try { moedeNoterGem = window.moedeNoterGem; } catch (e) {}
    moedeSideAaben(); await V(2000);
    var rum = document.getElementById('moedeSideRum'); tjek(!!rum, 'mødesiden åbnede ikke');
    var sek = rum ? [].filter.call(rum.querySelectorAll('.cf-sek'), function (e) { return e.getClientRects().length && e.innerText.trim(); }) : [];
    tjek(sek.length >= 4, 'a · kun ' + sek.length + ' afsnitsoverskrifter fundet (forventet 4)');
    sek.forEach(function (e) {
      var c = getComputedStyle(e), t = e.innerText.trim();
      tjek(c.textTransform !== 'uppercase' && !(t === t.toUpperCase() && /[A-ZÆØÅ]{4}/.test(t)), 'a · »' + t + '« står i versaler');
      tjek((parseFloat(c.letterSpacing) || 0) <= 0.3, 'a · »' + t + '« har spatiering ' + c.letterSpacing);
      tjek(/poppins/i.test(c.fontFamily.split(',')[0]), 'a · »' + t + '« er ikke Poppins');
      tjek(parseFloat(c.fontSize) >= 20, 'a · »' + t + '« er ' + c.fontSize + ' (mindst 20)');
    });
    var f = document.getElementById('moedeNoter'), mik = f && f.parentElement.querySelector('.brief-mik');
    tjek(!!f, 'b · notefeltet findes ikke');
    tjek(!!(mik && mik.getClientRects().length), 'b · notefeltet har ingen synlig mikrofon');
    if (f && mik) {
      var fq = f.getBoundingClientRect(), mq = mik.getBoundingClientRect(), pr = parseFloat(getComputedStyle(f).paddingRight) || 0;
      tjek(mq.left >= fq.left && mq.right <= fq.right + 0.5 && mq.top >= fq.top && mq.bottom <= fq.bottom + 0.5, 'b · mikrofonen står uden for feltet');
      tjek(fq.right - pr <= mq.left + 1, 'b · teksten går ind under mikrofonen (padding-right ' + pr + ')');
      var kaldt = ''; var g = window.taleToggle; window.taleToggle = function (id) { kaldt = id; }; try { taleToggle = window.taleToggle; } catch (e) {}
      mik.click(); await V(100); window.taleToggle = g; try { taleToggle = g; } catch (e) {}
      tjek(kaldt === 'moedeNoter', 'b · tryk på mikrofonen starter ikke tale i notefeltet (' + (kaldt || 'intet') + ')');
    }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE MOEDEFEJ FEJL ' + B + ': ' + x); });
  console.log(fejl.length ? 'SELE MOEDEFEJ FEJL ' + B + ' (' + fejl.length + ' fund)' : 'SELE MOEDEFEJ OK ' + B + ' (' + n + ' tjek)');
})();
