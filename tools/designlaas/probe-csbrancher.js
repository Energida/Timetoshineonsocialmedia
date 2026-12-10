/* BRANCHERNE I CONTENT STUDIO (Ida 8/12: »et komplet overblik over, hvilke brancher der logger sig ind … ud for dem, hvilken kunde eller kunder, der har oprettet sig derunder«).
   Flisen »Brancher« står i Content Studio; siden viser hver branche med antal og kunderne, med typen af forretning ud for; »Andet« viser kundens egen tekst; privatpersoner og testkunder tælles ikke. Basen er stubbet. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glSb = sb, nye = ['ZZBR1', 'ZZBR2', 'ZZBR3', 'ZZBR4', 'ZZBR5'];
  try {
    tjek(typeof CS_BRANCHER !== 'undefined' && CS_BRANCHER === true, 'kontakten CS_BRANCHER er slukket');
    sb = { from: function () { var o = {}; o.select = function () { return o; }; o.eq = function () { return o; }; o.then = function (r) { return Promise.resolve({ data: [] }).then(r); }; return o; } };
    VIRKSOMHEDSKODER.ZZBR1 = { virksomhed: 'Lines Blomster', type: 'kursus' }; VIRKSOMHEDSKODER.ZZBR2 = { virksomhed: 'Bo og Blom', type: 'kursus' };
    VIRKSOMHEDSKODER.ZZBR3 = { virksomhed: 'Salon Ny', type: 'kursus' }; VIRKSOMHEDSKODER.ZZBR4 = { virksomhed: 'Privat Pia', type: 'kursus' }; VIRKSOMHEDSKODER.ZZBR5 = { virksomhed: 'Test', type: 'kursus', test: true };
    PROFIL_SVAR.ZZBR1 = { branche: 'Bolig, blomster og gaver', forretningstype: 'Blomsterbutik', butik_navn: 'Lines Blomster' };
    PROFIL_SVAR.ZZBR2 = { branche: 'Bolig, blomster og gaver', forretningstype: 'Interiørbutik', butik_navn: 'Bo og Blom' };
    PROFIL_SVAR.ZZBR3 = { branche: 'Andet', branche_andet: 'Hundefrisør', butik_navn: 'Salon Ny' };
    PROFIL_SVAR.ZZBR4 = { branche: 'Tøj, sko og mode', privat: true }; PROFIL_SVAR.ZZBR5 = { branche: 'Tøj, sko og mode', butik_navn: 'Test' };
    mrGaaTil('csstudio'); await new Promise(function (r) { setTimeout(r, 300); });
    var fl = Array.prototype.slice.call(document.querySelectorAll('#csStudioHost .cs-fl-n')).map(function (x) { return x.textContent.trim(); });
    tjek(fl.indexOf('Brancher') > -1, 'flisen »Brancher« står ikke i Content Studio: ' + fl.join(', '));
    mrGaaTil('csbrancher'); await new Promise(function (r) { setTimeout(r, 400); });
    var h = document.getElementById('csbrancherHost'), t = h ? h.innerText : '';
    var rammer = h ? Array.prototype.slice.call(h.querySelectorAll('.ks2-ramme')) : [];
    var bolig = rammer.filter(function (r) { return /Bolig, blomster og gaver · 2/i.test(r.querySelector('.ks2-rn').textContent); })[0];
    tjek(!!bolig, 'rammen »Bolig, blomster og gaver · 2« mangler: ' + t.slice(0, 200));
    tjek(bolig && /Lines Blomster/.test(bolig.innerText) && /Blomsterbutik/.test(bolig.innerText) && /Bo og Blom/.test(bolig.innerText), 'kunderne og deres type af forretning står ikke ud for branchen');
    tjek(/Hundefrisør/.test(t), '»Andet« viser ikke kundens egen tekst');
    tjek(!/Privat Pia/.test(t) && !/\bTest\b/.test(t), 'privatperson eller testkunde tælles med');
    var rk = bolig && bolig.querySelector('.ks2-rk'); tjek(rk && /ksAabnFrisk\('ZZBR[12]'\)/.test(rk.getAttribute('onclick') || ''), 'et tryk på kunden åbner ikke kundens side');
    if (h && innerWidth <= 500) { var over = Array.prototype.slice.call(h.querySelectorAll('.ks2-rk')).filter(function (r) { return r.scrollWidth > r.clientWidth + 1; }); tjek(!over.length, 'en række løber ud over kanten på telefonen'); }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { sb = glSb; delete window.__CS_BRANCHER; nye.forEach(function (k) { delete VIRKSOMHEDSKODER[k]; delete PROFIL_SVAR[k]; }); }
  fejl.forEach(function (f) { console.log('SELE CSBRANCHER FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE CSBRANCHER FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE CSBRANCHER OK ' + innerWidth + ': brancherne står i Content Studio med kunderne ud for (' + n + ' tjek)');
})();
