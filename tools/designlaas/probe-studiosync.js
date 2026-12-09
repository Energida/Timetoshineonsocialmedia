/* STUDIO OG KUNDEN VISER DET SAMME I MODUL 2'S OPGAVER (Ida 9/12: »jeg skal kunne redigere i spørgsmålene præcis som de kommer ud til kunden!! Jeg skal kunne redigerer i alt!!!« · »Energida studio er ikke synkroniseret med det kunden ser!!«).
   For hver af de seks opgaver: Studios opgavefane viser kundens overskrift og indledning (ikke »Tekst under spørgsmålet« / »Skriv dit svar her …«),
   og en rettelse gemt på opgaven (retSpm · retInd) overlever indlæsningen og står hos kunden. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    /* 1 · indlæsningen beholder Idas rettelse */
    RD_TYPER.forEach(function (t) { var o = rdOvMedRet(t, [{ type: t, retSpm: 'Prøve ' + t, retInd: 'Linje et\nLinje to' }]);
      tjek(o.spm === 'Prøve ' + t && o.retInd === 'Linje et\nLinje to', t + ': rettelsen fra Studio forsvinder ved indlæsningen'); 
      tjek(rdOvMedRet(t, []).spm === REDSKAB_OV[t].spm, t + ': uden rettelse står kodens overskrift ikke'); });
    /* testkopien har ikke Modul 2's titler: lektionerne i Energibanken-modulet får dem, som i probe-m2kunde.js */
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var hold = [['synlig', 'farve', 'usynlig', 'aendre'], ['vedantager', 'kontrol']];
    var brug = function (h) { h.forEach(function (t, i) { ll[i].titel = TT[t]; }); oevelserFlet(); };
    /* 2 · Studio viser det, kunden ser */
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:800px;opacity:0'; document.body.appendChild(box);
    hold.forEach(function (h) { brug(h); h.forEach(function (t) { var l = rdLek(t); if (!l) { fejl.push(t + ': lektionen findes ikke'); return; }
      KBU.lekId = l.id; KBU.oev = null; KBU.wySide = 0; try { kbuOpgTegn(); } catch (e) { fejl.push(t + ': Studio fejlede: ' + e.message); return; }
      var el = document.getElementById('kbuOpg'), sp = el.querySelector('.kw-spm'), ind = el.querySelector('.kw-rdind');
      tjek(sp && ren(sp.textContent) === ren(ovSpm(l.ovelse[0])), t + ': Studios overskrift »' + (sp ? ren(sp.textContent) : '') + '« er ikke kundens »' + ren(ovSpm(l.ovelse[0])) + '«');
      tjek(ind && ren(ind.textContent) === ren(rdIndFor(t).map(function (x) { return x.replace(/^@[ryg] /, ''); }).join(' ')), t + ': Studios indledning er ikke kundens');
      tjek(!/Tekst under spørgsmålet|Skriv dit svar her/.test(el.innerHTML), t + ': Studio viser felter, kunden ikke ser'); }); });
    box.remove(); brug(['farve']);
    /* 3 · kunden ser rettelsen */
    var l2 = rdLek('farve'), gl = Object.assign({}, l2.ovelse[0]);
    l2.ovelse[0] = rdOvMedRet('farve', [{ type: 'farve', retSpm: 'Prøveoverskrift fra Studio', retInd: 'Første prøvelinje.\nRød: prøvefarve.' }]);
    var ix = rdIndFor('farve'); tjek(ix[0] === 'Første prøvelinje.' && ix[1] === '@r Rød: prøvefarve.', 'kunden får ikke Studios indledning (' + ix.join(' | ') + ')');
    var h = rdInd(rdIndFor('farve'));   /* farveHtml viser kun indledningen, når kontoudtoget har aktiviteter */ tjek(h.indexOf('Første prøvelinje.') > -1, 'kundens redskab viser ikke Studios indledning');
    tjek(ovSpm(l2.ovelse[0]) === 'Prøveoverskrift fra Studio', 'kunden får ikke Studios overskrift');
    l2.ovelse[0] = gl; ll.forEach(function (x, i) { x.titel = glT[i]; }); oevelserFlet();
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOSYNC FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOSYNC FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE STUDIOSYNC OK ' + innerWidth + ': Studio og kunden viser de samme opgavetekster i Modul 2 (' + n + ' tjek)');
})();
