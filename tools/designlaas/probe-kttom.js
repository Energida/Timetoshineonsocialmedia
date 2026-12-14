/* KTTOM (Ida 14/12 via Le Chef) — to spærrer i 2.3:
   1) IDAS TEKST FRA STUDIO ORDRET: »når jeg har lavet en beskrivelse til 2.3, og jeg har gemt den inde i opgavebeskrivelsen, så er det altså den tekst, at den skal tage udgangspunkt i, no matter what«.
      En tekst skrevet i Studio (ret_ind, ret_brug) står ordret hos kunden: samme tegn, samme linjeskift og tomme linjer; ingen fast opgavetekst fra koden (KT_BESK) ved siden af.
   2) DEN TOMME START: »det første og det eneste, de skal, det er, at de skal vælge den første dag«. Med 0 dage: ingen dagkolonner, overskriften over stregen,
      »Tilføj dag« er det eneste, man kan trykke på i flisen (ud over »Kun dig«). Når første dag er valgt, står dens kolonne. Prøvedata kun i hukommelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, hvor = innerWidth + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var IND = 'PRØVE: første linje fra Studio.\n\nAndet afsnit. To sætninger her.\nLige under.\n\n\nSLUT, ORDRET!', BRUG = 'PRØVE brug et.\n\n\nPRØVE brug to.';
    OEVELSER_DB = OEVELSER_DB || {}; OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '', ret_ind: IND, ret_brug: BRUG }]; oevelserFlet();   /* som Idas gemte 2.3 i Studio (lektion_oevelser 3-3) */
    var l = rdLek('synlig'), ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; delete KURSUS_SVAR[l.id][ovNoegle(l, ix)];
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = document.getElementById('lekOevPlads'), ki = pl && pl.querySelector('.kt-ind');
    tjek(syn(ki), hvor + 'beskrivelsen findes ikke');
    if (ki) { var afsT = function (el) { var ps = el ? el.querySelectorAll('p') : []; return ps.length ? [].map.call(ps, function (p) { return p.innerText.replace(/^\s+|\s+$/g, ''); }).join('\n\n') : String(el ? el.textContent : '').replace(/^\s+|\s+$/g, ''); }, afsN = function (s) { return String(s || '').replace(/\r/g, '').split(/\n[ \t]*\n\s*/).map(function (x) { return x.replace(/^\s+|\s+$/g, ''); }).filter(Boolean).join('\n\n'); };   /* 14/12: Idas tekst står i afsnit (<p>, <br>), ét mellemrum uanset antal tomme linjer — ordret = samme ord og samme linjer */ var txt = afsT(ki);
      tjek(txt === afsN(IND), hvor + 'beskrivelsen står ikke ordret som i Studio: ' + JSON.stringify(txt.slice(0, 90)));
      var nAfs = afsN(IND).split('\n\n').length, nBr = (afsN(IND).match(/[^\n]\n[^\n]/g) || []).length; tjek(ki.querySelectorAll('p').length === nAfs && ki.querySelectorAll('br').length === nBr && !ki.querySelector('p:empty'), hvor + 'Idas linjeskift og afsnit vises ikke (' + ki.querySelectorAll('p').length + ' afsnit/' + nAfs + ', ' + ki.querySelectorAll('br').length + ' linjeskift/' + nBr + ')');   /* 14/12: afsnit som <p>, enkelt linjeskift som <br> — ikke længere pre-line (Idas lempelse via Le Chef) */
      tjek(ki.innerText.indexOf('Lige under.\n\n\nSLUT') > -1 || ki.innerText.indexOf('Lige under.\n\n\n\nSLUT') > -1 || /Lige under\.\n\n+SLUT/.test(ki.innerText), hvor + 'de tomme linjer før »SLUT« er væk');
      (typeof KT_BESK !== 'undefined' ? KT_BESK.slice(1) : []).forEach(function (k) { var b = String(k).slice(0, 30); if (b.length > 12) tjek(pl.textContent.indexOf(b) < 0, hvor + 'fast tekst fra koden står hos kunden: »' + b + '…«'); }); }
    if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) {   /* NY TOM START (Ida 14/12 22.20–22.23, kundeport-klik »Ja, læg det ud« 22.5x): vejledningssiden er den tomme start — »Hvem kan se dit svar« øverst, Studios vejledning ordret, og den røde »Vælg dag« er det eneste at trykke på i flisen */
      ktTil(String(l.id), 3); await V(900); pl = document.getElementById('lekOevPlads');
      tjek(!pl.querySelector('.kok-dag:not(.kok-tomkol)'), hvor + 'den tomme start viser dagkolonner');
      tjek(!pl.querySelector('.kok-krop, .kok-gitter'), hvor + 'den tomme start viser skemaet');
      var rk = pl.querySelector('.lsi-e-rk'), hv = pl.querySelector('.lsi-hvem'); tjek(syn(rk), hvor + 'den tomme start har ingen række med »Hvem kan se dit svar«');
      tjek(syn(hv) && rk && hv.getBoundingClientRect().right > rk.getBoundingClientRect().left + rk.getBoundingClientRect().width * 0.6, hvor + '»Kun dig« står ikke i højre hjørne i den tomme start');
      var kb0 = pl.querySelector('.kt-brug'); tjek(syn(kb0) && afsT(kb0) === afsN(BRUG), hvor + 'vejledningen står ikke ordret som i Studio på den tomme start: ' + JSON.stringify(kb0 ? kb0.textContent.slice(0, 60) : ''));
      tjek(!!rk && !!kb0 && rk.getBoundingClientRect().bottom <= kb0.getBoundingClientRect().top + 1, hvor + 'vejledningen står over »Hvem kan se dit svar«');
      var kn = [].filter.call(pl.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, select, [onclick], [contenteditable="true"]'), function (e) { return syn(e) && !e.closest('.lsi-e-rk'); });
      tjek(kn.length === 1 && (kn[0].textContent || '').trim() === 'Vælg dag' && getComputedStyle(kn[0]).backgroundColor === 'rgb(252, 36, 4)', hvor + 'den tomme start har andet at trykke på end den røde »Vælg dag«: ' + kn.map(function (e) { return (e.textContent || e.className).trim().slice(0, 20); }).join(' · '));
      var t = new Date(Date.now() - 86400000), iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
      KT_VAELG = 'ny'; ktVaelgDato(iso); await V(900); pl = document.getElementById('lekOevPlads');
      if (!pl.querySelector('.kok-dag[data-d="' + iso + '"]')) { ktTil(String(l.id), 4); await V(900); pl = document.getElementById('lekOevPlads'); }
      tjek(pl.querySelectorAll('.kok-dag[data-d="' + iso + '"]').length === 1, hvor + 'efter første valgte dag står dagens kolonne ikke');
    } else {
      ktTil(String(l.id), 3); await V(900); pl = document.getElementById('lekOevPlads');
      tjek(!pl.querySelector('.kok-dag:not(.kok-tomkol)'), hvor + 'den tomme start viser dagkolonner');
      tjek(!pl.querySelector('.kok-krop, .kok-gitter'), hvor + 'den tomme start viser skemaet');
      var ti = pl.querySelector(':scope > .lsi-t'); tjek(syn(ti), hvor + 'den tomme start har ingen overskrift');
      if (syn(ti)) { var ef = ti.nextElementSibling; tjek(!!ef && parseFloat(getComputedStyle(ef).borderTopWidth) >= 1 && ti.getBoundingClientRect().bottom <= ef.getBoundingClientRect().top + 1, hvor + 'overskriften står ikke over stregen i den tomme start'); }
      var hv = pl.querySelector('.lsi-hvem'); tjek(syn(hv) && ti && hv.getBoundingClientRect().left > ti.getBoundingClientRect().left + 40, hvor + '»Kun dig« står ikke i højre hjørne i den tomme start');
      var kn = [].filter.call(pl.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, select, [onclick], [contenteditable="true"]'), function (e) { return syn(e) && !e.closest('.lsi-e-rk'); });
      tjek(kn.length === 1 && /Tilføj dag/.test(kn[0].textContent), hvor + 'den tomme start har andet at trykke på end »Tilføj dag«: ' + kn.map(function (e) { return (e.textContent || e.className).trim().slice(0, 20); }).join(' · '));
      tjek(!pl.querySelector('.kt-brug'), hvor + 'brugsvejledningen står allerede i den tomme start');
      var t = new Date(Date.now() - 86400000), iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
      KT_VAELG = 'ny'; ktVaelgDato(iso); await V(900); pl = document.getElementById('lekOevPlads');
      tjek(pl.querySelectorAll('.kok-dag[data-d="' + iso + '"]').length === 1, hvor + 'efter første valgte dag står dagens kolonne ikke');
      var kb = pl.querySelector('.kt-brug'); tjek(syn(kb) && afsT(kb) === afsN(BRUG), hvor + 'brugsvejledningen står ikke ordret som i Studio: ' + JSON.stringify(kb ? kb.textContent.slice(0, 60) : ''));
    }
    delete KURSUS_SVAR[l.id][ovNoegle(l, ix)]; delete OEVELSER_DB['3-3'];
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE KTTOM FEJL ' + f; }).join(' | ') : 'SELE KTTOM OK ' + innerWidth + ' (' + n + ' tjek)');
})();
