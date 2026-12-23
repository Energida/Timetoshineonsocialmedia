/* TITEL4 (REN FEJL, UX-trådens mobil-runde 23/12, fund 15): storyens (og briefens) titel klippes ved 3 linjer på telefonen (2 på computeren), men toppen af den næste linje stak frem under »…«, fordi polstringen .22em (Ida 4/11: halerne på g, y og j må ikke klippes) var større end mellemrummet.
   Regnet på blækket i titlens egen skrift (canvas measureText): den sidste synlige linjes haler (g y j p q) ligger inden for klippet, og den næste linjes top (D k l d h f b) ligger under klippet. Story med lang og kort titel, 390 og 1440. Selens data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var LANG = 'Juleudsalget i butikken med de nye uldtrøjer fra Danmark og alle de andre varme ting til vinteren og gaverne', KORT = 'Gaver og hygge';
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var maalt = 0;
    var sager = [['Story', LANG, true], ['Story', KORT, false]];   /* opslagets topkort klippes ikke ved et fast antal linjer (fund 7, en anden sag) */
    for (var i = 0; i < sager.length; i++) {
      var it = await ideAdd({ titel: sager[i][1] + (sager[i][2] ? '' : ' gyj'), type: sager[i][0], soejle: sager[i][0] === 'Story' ? 'Story' : '', status: 'Planlagt', dato: '2026-12-28' });
      openBriefSide(it.id); await V(3000);
      var o = [].find.call(document.querySelectorAll('.mb-baand.mb-titel-navn .mb-titel-ord'), function (e) { return e.getClientRects().length; });
      if (!o) continue; maalt++;
      var cs = getComputedStyle(o), r = o.getBoundingClientRect(), lh = parseFloat(cs.lineHeight), pt = parseFloat(cs.paddingTop) || 0, klamp = parseInt(cs.webkitLineClamp, 10) || 0;
      var c = document.createElement('canvas').getContext('2d'); c.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var mo = c.measureText('Dkldhfb'), mh = c.measureText('gyjpq');
      var fa = mo.fontBoundingBoxAscent, fd = mo.fontBoundingBoxDescent, hl = (lh - (fa + fd)) / 2;
      var klip = r.bottom - (parseFloat(cs.borderBottomWidth) || 0), top0 = r.top + pt;
      var linjer = Math.round((o.clientHeight - pt - (parseFloat(cs.paddingBottom) || 0)) / lh);
      var sidst = top0 + (linjer - 1) * lh + hl + fa, haleBund = sidst + mh.actualBoundingBoxDescent, naesteTop = top0 + linjer * lh + hl + fa - mo.actualBoundingBoxAscent;
      var klippet = o.scrollHeight > o.clientHeight + 1, hvad = sager[i][0] + (sager[i][2] ? ' lang' : ' kort');
      T(haleBund <= klip + 0.25, hvad + ': halerne på g/y/j i sidste linje klippes (' + (haleBund - klip).toFixed(1) + ' px under klippet)');
      if (sager[i][2]) {
        T(klippet && linjer === klamp, hvad + ': titlen er ikke klippet ved ' + klamp + ' linjer (' + linjer + ' linjer, klippet ' + klippet + ') — prøven måler ikke det, den skal');
        T(naesteTop >= klip - 0.25, hvad + ': toppen af linje ' + (linjer + 1) + ' stikker ' + (klip - naesteTop).toFixed(1) + ' px frem under »…«');
      }
      try { bsFlytLuk(); } catch (e) {} try { showTab(3); } catch (e) {} await V(800);
    }
    T(maalt === 2, 'titlen blev kun målt ' + maalt + ' af 2 gange — prøven måler ikke det, den skal');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE TITEL4 ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE TITEL4 FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': titlen klippes rent'));
}, 0);
