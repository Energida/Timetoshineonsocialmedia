/* TITEL4 (REN FEJL, UX-trådens mobil-runde 23/12, fund 15): storyens (og briefens) titel klippes ved 3 linjer på telefonen (2 på computeren), men toppen af den næste linje stak frem under »…«, fordi polstringen .22em (Ida 4/11: halerne på g, y og j må ikke klippes) var større end mellemrummet.
   1:1 23/12: ringen på Å og accenterne rager op i samme bånd som halerne, så teksten kortes nu i koden (mbTitelKlip): titlen fylder præcis sine linjer med »…«, halerne klippes ikke (regnet på blækket i titlens egen skrift, uden tolerance), data og retteteksten er hele titlen. Story med lang, lang med Å/Ø/É og kort titel, 390 og 1440. Selens data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var LANG = 'Juleudsalget i butikken med de nye uldtrøjer fra Danmark og alle de andre varme ting til vinteren og gaverne', KORT = 'Gaver og hygge';
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var maalt = 0;
    var AA = 'Juleudsalget i butikken med de nye uldtrøjer fra Danmark Årets Østerbro Ærø Éclair Ängel Övrig Über Årets julegaver til hele Østerbro';
    var sager = [['Story', LANG, true], ['Story', AA, true], ['Story', KORT, false]];   /* opslagets topkort klippes ikke ved et fast antal linjer (fund 7, en anden sag) */
    for (var i = 0; i < sager.length; i++) {
      var fuldT = sager[i][1] + (sager[i][2] ? '' : ' gyj');
      var it = await ideAdd({ titel: fuldT, type: sager[i][0], soejle: 'Story', status: 'Planlagt', dato: '2026-12-28' });
      openBriefSide(it.id); await V(3000);
      var o = [].find.call(document.querySelectorAll('.mb-baand.mb-titel-navn .mb-titel-ord'), function (e) { return e.getClientRects().length; });
      if (!o) continue; maalt++;
      var cs = getComputedStyle(o), r = o.getBoundingClientRect(), lh = parseFloat(cs.lineHeight), pt = parseFloat(cs.paddingTop) || 0, klamp = parseInt(cs.webkitLineClamp, 10) || 0;
      var c = document.createElement('canvas').getContext('2d'); c.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var mo = c.measureText('Dkldhfb'), mh = c.measureText('gyjpq');
      var fa = mo.fontBoundingBoxAscent, fd = mo.fontBoundingBoxDescent, hl = (lh - (fa + fd)) / 2;
      var klip = r.bottom - (parseFloat(cs.borderBottomWidth) || 0), top0 = r.top + pt;
      var hoejde = o.scrollHeight - pt - (parseFloat(cs.paddingBottom) || 0), linjer = Math.round(hoejde / lh);
      var sidst = top0 + (Math.min(linjer, klamp || linjer) - 1) * lh + hl + fa, haleBund = sidst + mh.actualBoundingBoxDescent;
      var hvad = sager[i][0] + (i === 0 ? ' lang' : (i === 1 ? ' lang med Å/Ø/É' : ' kort')), tekst = o.textContent;
      T(haleBund <= klip, hvad + ': halerne på g/y/j i sidste linje klippes (' + (haleBund - klip).toFixed(2) + ' px under klippet)');
      T(String((IDEER.find(function (x) { return String(x.id) === String(it.id); }) || {}).titel || '') === fuldT, hvad + ': titlen i data er ændret af klippet');
      if (sager[i][2]) {
        /* der findes ingen linje efter den sidste: teksten fylder præcis sine linjer, og »…« står til sidst — så hverken toppen af en linje eller ringen på Å kan stikke frem */
        T(linjer === klamp, hvad + ': titlen fylder ' + linjer + ' linjer (skal være præcis ' + klamp + ') — der findes en linje efter den sidste, eller prøven måler ikke det, den skal');
        T(/…$/.test(tekst) && tekst.length < fuldT.length, hvad + ': titlen er ikke kortet med »…« (»' + tekst.slice(-20) + '«)');
        var pre = tekst.replace(/…$/, ''); if (/…$/.test(tekst)) T(fuldT.indexOf(pre) === 0 && /^[\s,.;:—–-]/.test(fuldT.slice(pre.length)), hvad + ': titlen er kortet midt i et ord (»' + pre.slice(-15) + '«)');
        T(o.getAttribute('aria-label') === fuldT, hvad + ': hele titlen står ikke i aria-label');
        /* retter man titlen, står hele titlen i feltet — aldrig den kortede */
        try { ssTitelRet(); } catch (e) {} await V(300);
        T(o.getAttribute('contenteditable') === 'true' && o.textContent === fuldT, hvad + ': titlen, man retter, er den kortede (»' + o.textContent.slice(-20) + '«)');
        try { o.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (e) {} await V(400);
      } else T(tekst === fuldT, hvad + ': den korte titel er ændret (»' + tekst + '«)');
      try { bsFlytLuk(); } catch (e) {} try { showTab(3); } catch (e) {} await V(800);
    }
    T(maalt === 3, 'titlen blev kun målt ' + maalt + ' af 3 gange — prøven måler ikke det, den skal');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE TITEL4 ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE TITEL4 FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': titlen klippes rent'));
}, 0);
