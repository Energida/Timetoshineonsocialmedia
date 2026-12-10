/* HVILKE OPGAVER KUNDEN HAR UDFØRT (Ida 9/12: »jeg vil gerne se hvad det er for nogle opgaver der er udført og hvilke der ikke er« · »vis mig hvilke opgaver kunderne har udført«).
   På kundens side i Backstage står rammen »Opgaver«: hver opgave efter lektionsnummer med Udført · dato, Gemt til senere eller Ikke udført; tallet »Opgaver udført« fører derned. Eksempeldata, intet gemmes. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var orig = window.ksYgtHent;
  try {
    var K = 'ZZOPG'; VIRKSOMHEDSKODER.ZZOPG = { virksomhed: 'Lines Blomster', type: 'kursus', forloeb: 'YOU GOT THIS', oprettet: '2026-11-20' };
    window.ksYgtHent = async function (k) { var D; try { D = await orig(k); } catch (e) { D = null; } D = D || {}; D.skema = D.skema || []; D.logins = D.logins || []; 
      D.publ = ['1-1', '1-2', '3-1', '3-2', '3-3']; D.titler = { '1-1': 'Velkommen', '1-2': 'Din energi', '3-1': 'Energibanken', '3-2': 'Farverne', '3-3': 'Kontoudtoget' };
      D.oevSt = { '3-3': { s: 'udfoert', t: '2026-12-08T10:00:00Z' }, '3-1': { s: 'udfoert', t: '2026-12-02T10:00:00Z' }, '3-2': { s: 'udsat', t: '2026-12-05T10:00:00Z' }, '1-2': { s: 'udsat', t: '' } };
      D.opgaver = [{ id: '3-3', dato: '2026-12-08' }, { id: '3-1', dato: '2026-12-02' }]; D.feedback = D.feedback || []; return D; };
    delete window.__KS_OPG_LISTE; tjek(KS_OPG_LISTE === true, 'kontakten KS_OPG_LISTE er slukket');
    kundeSideVis(K); await new Promise(function (r) { setTimeout(r, 2500); });
    var r = document.getElementById('ks2Opg');
    tjek(!!r, 'kundens side har ingen ramme »Opgaver«');
    if (r) { var rk = [].map.call(r.querySelectorAll('.ks2-rk'), function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); });
      tjek(rk.length === 4, 'der skulle stå 4 opgaver, men der står ' + rk.length + ': ' + rk.join(' | '));
      var nr = rk.map(function (t) { return (t.match(/Opgave ([\d.]+)/) || [])[1]; }), sorteret = nr.slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'da', { numeric: true }); });
      tjek(nr.join(',') === sorteret.join(','), 'opgaverne står ikke efter lektionsnummer: ' + nr.join(', '));
      tjek(rk.filter(function (t) { return /Udført/.test(t); }).length === 2, 'de to udførte opgaver står ikke som Udført');
      tjek(rk.filter(function (t) { return /Gemt til senere/.test(t); }).length === 2, 'de udsatte opgaver står ikke som Gemt til senere'); }
    var tal = [].find.call(document.querySelectorAll('.ks2-tal'), function (x) { return /Opgaver udført/.test(x.textContent); });
    tjek(tal && /ks2Opg/.test(tal.getAttribute('onclick') || ''), 'tallet »Opgaver udført« fører ikke ned til listen');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { window.ksYgtHent = orig; delete window.__KS_OPG_LISTE; delete VIRKSOMHEDSKODER.ZZOPG; }
  fejl.forEach(function (f) { console.log('SELE OPGLISTE FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE OPGLISTE FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE OPGLISTE OK ' + innerWidth + ': kundens side viser hvilke opgaver der er udført (' + n + ' tjek)');
})();
