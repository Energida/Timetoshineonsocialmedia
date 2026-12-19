/* OPGAVENS NUMMER STÅR I MENUENS OPGAVEFLISE (Ida 9/12: »opgavenumrerne skal også fremgå i opgaverne i menuen«).
   Som kunde på 390 og 1440: i lektionslisten står der over hver opgaves navn »Opgave N« — fortløbende gennem hele forløbet, så »Hvem er du?« er Opgave 1 (Ida 14/12) — og opgavens navn står, som det er skrevet, aldrig med versaler. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var glAlt = window.ygtAltAabent; window.ygtAltAabent = function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { try { return lksHarOev(y); } catch (e) { return false; } }); });   /* et modul, hvor en lektion har en opgave */
    var glV = m.lektioner.map(function (y) { return y.video; }); m.lektioner.forEach(function (y) { y.video = y.video || 'x'; });
    var l = m.lektioner.find(function (y) { try { return lksHarOev(y); } catch (e) { return false; } }) || m.lektioner[0];
    var glSat = !!KURSUS_SET[l.id]; KURSUS_SET[l.id] = true;   /* låsen 11/12: opgaven står først, når lektionen er markeret færdig */
    visLektion(l.id); await V(1300);
    var fl = [].filter.call(document.querySelectorAll('.lks-opg .lks-oe'), function (e) { return e.getBoundingClientRect().height > 0; });
    tjek(fl.length > 0, 'ingen opgaveflise i menuen');
    /* OPGDEL (Idas »Ja, læg det ud« 19/12 via Le Chef): en opgave med flere sider bærer »Opgave N · Del k af n« på hver flise — kun dér, med den rigtige k og n; én side er stadig præcis »Opgave N« */
    fl.forEach(function (e) { var t = e.textContent.trim(), f0 = e.closest('.lks-opg'), id = f0 && f0.getAttribute('data-opg-id'), lx = id && KURSUS_LEKTIONER.find(function (y) { return String(y.id) === id; }), S = lx ? ovSider(lx).length : 1, alle = [].filter.call(document.querySelectorAll('.lks-opg[data-opg-id="' + id + '"]'), function (y) { return y.getBoundingClientRect().height > 0; }), k = alle.indexOf(f0) + 1;
      tjek(S > 1 ? new RegExp('^Opgave \\d+ · Del ' + k + ' af ' + S + '$').test(t) : /^Opgave \d+$/.test(t), 'opgaveflisen viser »' + t + '« (skal være »Opgave N' + (S > 1 ? ' · Del ' + k + ' af ' + S : '') + '« uden punktum, Ida 14/12 + 19/12)'); });
    /* FORTLØBENDE (Ida 14/12: »Opgave 1 er jo Hvem er du? så tallene skal følge!!!«): forventningen regnes her i prøven, gennem hele forløbet i kursets rækkefølge */
    var FNR = {}, FI = 0; KURSUS_MODULER.forEach(function (mx) { (mx.lektioner || []).forEach(function (x) { if (!(Array.isArray(x.ovelse) && x.ovelse.length) || String(x.id) === '0-1' || mgErGentagelig(x.id)) return; FI++; FNR[x.id] = String(FI); }); });
    var hv = KURSUS_LEKTIONER.find(function (x) { return /^Hvem er du\?$/.test(String(x.titel || '').trim()); }); tjek(!!hv && FNR[hv.id] === '1', '»Hvem er du?« er ikke Opgave 1');
    KURSUS_LEKTIONER.forEach(function (x) { if (!FNR[x.id]) return; var g = ''; try { g = opgEtiket(x.id); } catch (e) {} tjek(g === 'Opgave ' + FNR[x.id], 'lektion ' + lekVisNr(x.id) + ' hedder »' + g + '« (skal være »Opgave ' + FNR[x.id] + '«, fortløbende)'); });
    fl.forEach(function (e) { var fl0 = e.closest('.lks-fl'), ln = fl0 && fl0.querySelector('.lks-ln'); if (!ln) return; var c = getComputedStyle(ln); tjek(c.textTransform === 'none' && c.fontVariant === 'normal' && (!/[a-zæøå]/.test(ln.textContent) || ln.innerText.trim() !== ln.innerText.trim().toUpperCase()), 'opgavens navn i menuen står med versaler: »' + ln.innerText.trim() + '«'); });
    var ks = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === 'synlig'; }); });
    if (ks) { KURSUS_SET[ks.id] = true; ks.video = ks.video || 'x'; visLektion(ks.id); await V(1300); var mf = [].filter.call(document.querySelectorAll('.lks-opg .lks-oe'), function (e) { return e.getBoundingClientRect().height > 0; });
      mf.forEach(function (e) { tjek(e.textContent.trim() === 'Opgave ' + FNR[ks.id], 'kontoudtogets flise i menuen viser »' + e.textContent.trim() + '« (skal være »Opgave ' + FNR[ks.id] + '«)'); }); }
    if (!glSat) delete KURSUS_SET[l.id];
    window.ygtAltAabent = glAlt; m.lektioner.forEach(function (y, i) { y.video = glV[i]; });
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE OPGNR FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE OPGNR FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE OPGNR OK ' + innerWidth + ': opgavens nummer står i menuens opgaveflise (' + n + ' tjek)');
})();
