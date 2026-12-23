/* KNSWIPE · DATOSTRIBEN FØLGER FINGEREN (REN FEJL, Ida 23/12 via Le Chef, ordret: »jeg kan ikke scrolle naturligt i datoerne øverst«).
   Telefonens Content kalender (390): et roligt vandret træk (1,2 sek.) på datostriben skal flytte striben med fingeren undervejs og skifte til næste uge ved slip; tilbage igen med træk mod højre.
   Et kort træk (30 px) glider tilbage uden skift, et lodret træk skifter ikke uge, og et tryk på en dag vælger stadig dagen. Kun telefonen; computeren måles ikke her. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  if (innerWidth > 900) { console.log('SELE KNSWIPE OK ' + innerWidth + ': kun telefonen (0 tjek)'); return; }
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(1800);
    var strib = function () { return document.querySelector('#kalUgeTlf .kn-strib'); };
    var foerste = function () { var b = strib() && strib().querySelector('.kn-sd'); return b ? b.getAttribute('aria-label') : ''; };
    var tx = function () { var s = strib(); if (!s) return 0; var m = new DOMMatrix(getComputedStyle(s).transform); return m.m41; };
    tjek(!!strib(), 'datostriben står ikke i kalenderen på telefonen');
    if (!strib()) throw new Error('ingen stribe');
    var traek = async function (dx, dy, ms, maalUndervejs) {
      var s = strib(), p = s.querySelectorAll('.kn-sd')[3] || s, r = p.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, trin = 12, undervejs = null;
      var T = function (typ, xx, yy) { var t = new Touch({ identifier: 9, target: p, clientX: xx, clientY: yy }); p.dispatchEvent(new TouchEvent(typ, { bubbles: true, cancelable: true, touches: typ === 'touchend' ? [] : [t], changedTouches: [t] })); };
      T('touchstart', x, y);
      for (var i = 1; i <= trin; i++) { await V(ms / trin); T('touchmove', x + dx * i / trin, y + dy * i / trin); if (i === Math.round(trin * 0.75) && maalUndervejs) undervejs = tx(); }
      T('touchend', x + dx, y + dy); return undervejs;
    };
    var f0 = foerste();
    var under = await traek(-160, 8, 1200, true); await V(900);
    var f1 = foerste();
    tjek(under !== null && under < -90, 'striben følger ikke fingeren: efter 120 px træk står den på ' + Math.round(under || 0) + ' px');
    tjek(f1 && f1 !== f0, 'et roligt træk (1,2 sek.) mod venstre skifter ikke uge (' + f0 + ' → ' + f1 + ')');
    tjek(Math.abs(tx()) < 1, 'den nye uges stribe står forskudt efter skiftet (' + Math.round(tx()) + ' px)');
    await traek(160, -6, 1200, false); await V(900);
    tjek(foerste() === f0, 'et træk mod højre fører ikke tilbage til ugen før (' + foerste() + ', ventede ' + f0 + ')');
    await traek(-30, 0, 400, false); await V(600);
    tjek(foerste() === f0 && Math.abs(tx()) < 1, 'et kort træk (30 px) skifter uge eller glider ikke tilbage (' + foerste() + ', ' + Math.round(tx()) + ' px)');
    await traek(4, 160, 600, false); await V(600);
    tjek(foerste() === f0, 'et lodret træk på striben skifter uge');
    var dage = strib().querySelectorAll('.kn-sd'), d2 = dage[1]; if (d2) { d2.click(); await V(700); }
    var valgt = strib() && strib().querySelector('.kn-sd.valgt');
    tjek(!!valgt && valgt.getAttribute('aria-label') === (d2 && d2.getAttribute('aria-label')), 'et tryk på en dag vælger ikke dagen efter et træk');
    var u = document.querySelector('#kalUgeTlf .kn-uge'); tjek(!!u && getComputedStyle(u).overflowX === 'clip', 'ugens flise klipper ikke striben, mens den trækkes');
    tjek(document.documentElement.scrollWidth <= innerWidth, 'vandret rulning: ' + document.documentElement.scrollWidth + '/' + innerWidth);
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KNSWIPE FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE KNSWIPE FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE KNSWIPE OK ' + innerWidth + ': datostriben følger fingeren og skifter uge ved et roligt træk; kort og lodret træk skifter ikke (' + n + ' tjek)');
}, 2500);
