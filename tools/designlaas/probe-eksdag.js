/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
(function () { var t = setInterval(function () { try { if (typeof startOvelse === 'function' && !startOvelse.__forbi) { var g = startOvelse; startOvelse = function () { try { if (LEK_OEV) LEK_OEV.forbi = true; } catch (e) {} return g.apply(this, arguments); }; startOvelse.__forbi = 1; clearInterval(t); } } catch (e) {} }, 10); })();
/* DEN VALGTE DAG I EKSEMPLET ER TYDELIG PÅ TELEFONEN (Ida 11/12: »eksemplet på telefonen duer ikke fordi der ligner det at alle 3 datoer står over den valgte dag«).
   Som kunde på 390: i 2.3's eksempel har den valgte datofane appens røde cirkel (som kundens egen kalender), og kun den; datoerne er faner med en streg imellem, og den valgte står i en ramme, der er åben nedad. 1440 viser kolonner og måles ikke. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [];
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (innerWidth >= 900) { console.log('SELE EKSDAG OK ' + innerWidth + ' (computeren viser kolonner)'); return; }
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); ll[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = lek('synlig'); lekOevFortsaet(l.id); await V(900); ktTil(l.id, 2); await V(800);
    var f = [].filter.call(document.querySelectorAll('#lekOevPlads .kok-flise-eks .kok-faner .kok-dh'), function (e) { return e.getBoundingClientRect().width > 0; });
    if (f.length < 2) fejl.push('fandt ikke eksemplets datofaner (' + f.length + ')');
    var roed = f.filter(function (e) { var d = e.querySelector('.uge-dato'); return d && getComputedStyle(d).backgroundColor === 'rgb(252, 36, 4)'; });
    if (roed.length !== 1) fejl.push(roed.length + ' datofaner har den røde cirkel — det skal være præcis den valgte');
    else if (!roed[0].classList.contains('on')) fejl.push('den røde cirkel står ikke på den valgte dag');
    /* Ida 11/12: »der mangler opdeling - på telefonen skal man kunne se det som faner - hvor datoen øverst er rammet ind« */
    var on = f.filter(function (e) { return e.classList.contains('on'); })[0];
    if (on) { var c = getComputedStyle(on); if (c.borderTopWidth !== '1px' || c.borderTopColor !== 'rgb(222, 222, 222)' || c.borderLeftColor !== 'rgb(222, 222, 222)') fejl.push('den valgte dato står ikke i en ramme (top ' + c.borderTopWidth + ' ' + c.borderTopColor + ')'); if (c.borderBottomColor === 'rgb(222, 222, 222)') fejl.push('rammen om den valgte dato er lukket forneden — fanen skal være åben mod dagen'); }
    var andre = f.filter(function (e, i) { return i > 0 && !e.classList.contains('on') && !(f[i - 1] && f[i - 1].classList.contains('on')); });
    andre.forEach(function (e) { if (!/linear-gradient/.test(getComputedStyle(e).backgroundImage)) fejl.push('ingen streg mellem datoerne før »' + e.textContent.trim().replace(/\s+/g, ' ') + '«'); });
    if (!andre.length && f.length >= 3) fejl.push('ingen datoer at måle stregen på');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE EKSDAG FEJL ' + innerWidth + ': ' + x); });
  console.log('SELE EKSDAG ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth);
})();
