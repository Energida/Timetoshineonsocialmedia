/* STUDIOPH (Le Chef 24/12, ren fejl — HÅRD: aldrig »skriv« i en pladsholder): Studios opgaveside »gennemført« (sidste side i kbuOpgTegn) havde
   »Skriv en besked til kunden. Fx: …« som pladsholder i feltet »beskeden, når opgaven er gennemført«. For hver lektion med en opgave tegnes Studios
   sider (wySide 0 …), og hver pladsholder (placeholder, data-ph, aria-placeholder) på »gennemført«-siden må ikke indeholde ordet »skriv«.
   STUDIOPH2 (Le Chef 24/12): blokerende på ALLE Studios opgavesider (Studios »Skriv spørgsmålet her« → »Spørgsmålet her«).
   VENTER: husets standardtekst »Skriv dit svar her …« står i kundens felter, og Studio spejler den 1:1 — den rettes i SBMPH, når Ida har
   sagt ja i kundeporten, og fjernes så herfra. Indtil da skrives den som »SELE STUDIOPH VENTER« og stopper ikke porten. Prøvedata i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], rap = {}, n = 0, B = innerWidth;
  var VENTER = [/^Skriv dit svar her …$/];   /* SBMPH — fjernes, når den er ude */
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    var leks = [].concat.apply([], KURSUS_MODULER.map(function (m) { return m.lektioner || []; })).filter(function (l) { try { return Array.isArray(l.ovelse) && l.ovelse.length && String(l.id) !== '0-1'; } catch (e) { return false; } });
    leks.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); try { oevelserFlet(); } catch (e) {}
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    var phs = function (rod) { return [].map.call(rod.querySelectorAll('[placeholder], [data-ph], [aria-placeholder]'), function (e) { return String(e.getAttribute('placeholder') || e.getAttribute('data-ph') || e.getAttribute('aria-placeholder') || ''); }).filter(Boolean); };
    for (var i = 0; i < leks.length; i++) {
      var l = leks[i]; KBU.lekId = l.id; KBU.oev = null; var sider = [];
      for (var w = 0; w < 16; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w) break; sider.push(phs(document.getElementById('kbuOpg'))); }
      sider.forEach(function (ph, ix) { var slut = ix === sider.length - 1; ph.forEach(function (p) { n++; if (!/\bskriv\b/i.test(p)) return; var t = l.id + ' side ' + (ix + 1) + (slut ? ' (gennemført)' : '') + ': »' + p.slice(0, 50) + '«'; if (VENTER.some(function (r) { return r.test(p.trim()); })) rap[t] = 1; else fejl.push(t); }); });
    }
    box.remove();
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  try { sb = glSb; } catch (e) {}
  Object.keys(rap).forEach(function (t) { console.log('SELE STUDIOPH VENTER ' + B + ' (SBMPH, kundeporten): ' + t); });
  fejl.forEach(function (x) { console.log('SELE STUDIOPH FEJL ' + B + ': ' + x); });
  console.log(fejl.length ? 'SELE STUDIOPH FEJL ' + B + ' (' + fejl.length + ' fund)' : (n ? 'SELE STUDIOPH OK ' + B + ' (' + n + ' pladsholdere)' : 'SELE STUDIOPH FEJL ' + B + ': ingen pladsholdere fundet'));
})();
