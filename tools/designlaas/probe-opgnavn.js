/* OPGAVENS NAVN FRA ENERGIDA STUDIO STÅR I MENUEN (Ida 10/12: »energida studio synkroniserer ikke ordenligt! … nu har jeg fx lige ændret navnet til kontoudtoget - men titlen på opgaven bliver ikke ændret i menuen!«).
   Som kunde på 390 og 1440: en opgave på én side med et navn fra Studio (popup.oev.navn) viser navnet i menuens opgaveflise; uden navn står spørgsmålet som før.
   Navnet skiftes, mens lektionen er åben, og menuen tegnes igen — den nye titel skal stå der. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var glAlt = window.ygtAltAabent; window.ygtAltAabent = function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { try { return lksHarOev(y) && ovSider(y).length === 1; } catch (e) { return false; } }); });
    tjek(!!m, 'intet modul med en opgave på én side');
    if (m) {
      m.lektioner.forEach(function (y) { y.video = y.video || 'x'; });
      var l = m.lektioner.find(function (y) { try { return lksHarOev(y) && ovSider(y).length === 1; } catch (e) { return false; } });
      KURSUS_SET[l.id] = true;   /* låsen 11/12 (3611, Idas klik): opgaven står først i menuen, når lektionen er markeret færdig — prøven markerer lektionen færdig, før den leder efter flisen (som OPGNR); kravet til navnet er uændret */
      var lk = (KURSUS_LEKTIONER || []).find(function (y) { return y.id === l.id; }) || l;
      var titel = function () { var e = [].filter.call(document.querySelectorAll('.lks-opg[data-opg-id="' + l.id + '"] .lks-ln'), function (x) { return x.getBoundingClientRect().height > 0; })[0]; return e ? e.textContent.trim() : null; };
      [l, lk].forEach(function (y) { y.popup = Object.assign({}, y.popup || {}, { oev: { navn: '', efter: '' } }); });
      visLektion(l.id); await V(1300);
      var uden = titel(); tjek(uden !== null, 'opgavens flise står ikke i menuen');
      tjek(uden !== 'Kontoudtoget prøve', 'uden navn fra Studio står navnet alligevel');
      [l, lk].forEach(function (y) { y.popup.oev = { navn: 'Kontoudtoget prøve', efter: '' }; });
      visLektion(l.id); await V(1300);
      tjek(titel() === 'Kontoudtoget prøve', 'menuen viser »' + titel() + '«, ikke opgavens navn fra Studio »Kontoudtoget prøve«');
      [l, lk].forEach(function (y) { y.popup.oev = { navn: 'Kontoudtoget nyt navn', efter: '' }; });
      visLektion(l.id); await V(1300);
      tjek(titel() === 'Kontoudtoget nyt navn', 'efter et nyt navn i Studio viser menuen »' + titel() + '«');
    }
    window.ygtAltAabent = glAlt;
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE OPGNAVN FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE OPGNAVN FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE OPGNAVN OK ' + innerWidth + ': opgavens navn fra Energida Studio står i menuen (' + n + ' tjek)');
})();
