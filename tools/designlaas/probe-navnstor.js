/* KUNDENAVNE MED STORT FORBOGSTAV (Ida 9/12: »hvorfor står Susanne Mikkelsen med lille S under aktive kunder lige nu?« · »Altid stort alle steder«). »Aktive kunder lige nu« og »Dagens aktivitet« viser navnet med stort forbogstav, også når kunden selv skrev det småt. */
(function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    tjek(indeHvem({ navn: 'susanne Mikkelsen', kode: 'X' }).navn === 'Susanne Mikkelsen', '»susanne Mikkelsen« står med lille s (' + indeHvem({ navn: 'susanne Mikkelsen', kode: 'X' }).navn + ')');
    tjek(indeHvem({ navn: 'Hanne kobborg', kode: 'X' }).navn === 'Hanne Kobborg', '»Hanne kobborg« står med lille k');
    tjek(indeHvem({ navn: 'anne-mette  jensen', kode: 'X' }).navn === 'Anne-Mette Jensen', 'bindestreg og dobbelt mellemrum rettes ikke');
    tjek(indeHvem({ navn: 'Ida van Dijk', kode: 'X' }).navn === 'Ida van Dijk', '»van« ændres');
    tjek(indeHvem({ navn: 'Mia McNeil', kode: 'X' }).navn === 'Mia McNeil', 'et navn med store bogstaver inde i ordet ændres');
    tjek(indeHvem({ navn: 'Øjvind ålund', kode: 'X' }).navn === 'Øjvind Ålund', 'danske bogstaver får ikke stort forbogstav');
    /* ALLE STEDER: de fælles navnefunktioner */
    tjek(personNavn('susanne mikkelsen') === 'Susanne Mikkelsen' && personNavn('Ida van Dijk') === 'Ida van Dijk' && personNavn('a@b.dk') === 'a@b.dk', 'personNavn følger ikke samme regel');
    var glH = (typeof CURRENT_HILSEN !== 'undefined') ? CURRENT_HILSEN : undefined;
    VIRKSOMHEDSKODER.ZZNAVN = { virksomhed: 'hanne kobborg', type: 'forloeb' };
    tjek(venterKundeNavn('ZZNAVN') === 'Hanne Kobborg', 'notifikationer og to-do viser »hanne kobborg« småt');
    tjek(csKundeNavn('ZZNAVN') === 'Hanne Kobborg', 'Content Studios kundevælger viser navnet småt');
    delete VIRKSOMHEDSKODER.ZZNAVN;
    try { CURRENT_HILSEN = 'anne-marie'; window.__PROFIL_NAVN = 1; tjek(hilsenFornavn() === 'Anne-Marie', 'velkomsten hilser »' + hilsenFornavn() + '« i stedet for »Anne-Marie«'); } finally { if (glH !== undefined) CURRENT_HILSEN = glH; }
    tjek(navnStor('') === '' && navnStor(null) === '', 'et tomt navn giver tekst');
    /* kundens forside: velkomsten og personknapperne */
    try { CURRENT_HILSEN = 'anne-marie'; window.__PROFIL_NAVN = 1; try { renderHome(); } catch (e) {} try { hjemFacitTegn(); } catch (e) {}
      var smaa = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { var nd = w.currentNode, pe = nd.parentElement; if (/\banne-marie\b/.test(nd.nodeValue) && pe && pe.tagName !== 'SCRIPT' && pe.getBoundingClientRect().width > 0) smaa.push(pe.className || pe.tagName); }
      tjek(!smaa.length, 'kundens forside viser »anne-marie« småt: ' + smaa.join(', '));
    } finally { if (glH !== undefined) CURRENT_HILSEN = glH; }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE NAVNSTOR FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE NAVNSTOR FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE NAVNSTOR OK ' + innerWidth + ': kundenavne står med stort forbogstav i Backstage (' + n + ' tjek)');
})();
