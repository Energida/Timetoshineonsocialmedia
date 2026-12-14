/* KTVEJL (Ida 14/12 ca. 19.25 via Le Chef: »denne her tekst … det skal være vejledning. Og når de så har trykt valgt dag, så kommer de ind på næste side, hvor det kun er den dag, de har valgt, de ser, og ikke teksten over«) — kontakten KT_VEJL2 (slukket) tændes kun her i prøven.
   Side 3: vejledningen og den røde »Vælg dag« inde i opgavefliserne (Ida 14/12 22.20–22.23); med dage en hvid »Videre« under flisen. Dato valgt → side 4: kun kalenderen og knaprækken, ingen vejledning, toppen ses uden at rulle. »Forrige« → side 3. Kommer kunden igen med dage → side 4. Prøvedata kun i hukommelsen. */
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
    try { LEK_OEV = null; KT_TRIN = {}; KT_VEJL2 = true; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = function () { return document.getElementById('lekOevPlads'); }, ren = function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); };
    var rode = function () { return [].filter.call(document.querySelectorAll('#lekMain button, #lekMain .lk-pil'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; }); };
    /* SIDE 3 · VEJLEDNINGEN (0 dage) */
    ktTil(String(l.id), 3); await V(900);
    var kb = pl().querySelector('.kt-brug'); var afs = kb ? [].map.call(kb.querySelectorAll('p'), function (p) { return p.textContent.trim(); }) : []; if (kb && !afs.length) afs = [kb.textContent.trim()]; tjek(syn(kb) && afs.join('|') === BRUG.split(/\n[ \t]*\n\s*/).map(function (x) { return x.trim(); }).join('|'), hvor + 'vejledningssiden: Studios vejledning står ikke ordret, afsnit for afsnit (' + afs.join(' | ').slice(0, 80) + ')');
    tjek(syn(pl().querySelector('.lsi-hvem')), hvor + 'vejledningssiden: »Hvem kan se dit svar« mangler');
    var tb = [].filter.call(pl().querySelectorAll('.kok-tilfoej'), syn)[0]; tjek(!!tb && ren(tb.textContent) === 'Vælg dag', hvor + 'vejledningssiden: »Vælg dag« mangler (Ida 14/12 22.20: »Knappen Tilføj dag skal være: Vælg dag«)');
    if (tb) { var ct = getComputedStyle(tb); tjek(ct.backgroundColor === 'rgb(252, 36, 4)', hvor + 'vejledningssiden: »Vælg dag« er ' + ct.backgroundColor + ' (skal være husets røde, Ida 14/12 22.22)');
      tjek(kb && tb.getBoundingClientRect().top >= kb.getBoundingClientRect().bottom - 1, hvor + 'vejledningssiden: »Tilføj dag« står ikke under vejledningen'); tjek(kb && Math.abs(tb.getBoundingClientRect().left - kb.getBoundingClientRect().left) <= 1, hvor + 'vejledningssiden: »Tilføj dag« flugter ikke med vejledningens venstre kant (' + Math.round(tb.getBoundingClientRect().left) + ' mod ' + (kb ? Math.round(kb.getBoundingClientRect().left) : '-') + ')'); }
    tjek(![].some.call(document.querySelectorAll('#lekMain .kok-flise, #lekMain .kok-gitter, #lekMain .kok-dag'), syn), hvor + 'vejledningssiden: kalenderen står der allerede');
    tjek(rode().length === 1 && rode()[0] === tb && pl().contains(tb), hvor + 'vejledningssiden: de røde knapper er »' + rode().map(function (b) { return ren(b.textContent); }).join(' · ') + '« (skal kun være »Vælg dag« inde i flisen)');
    if (tb) { tb.click(); await V(500); var ark0 = document.querySelector('#bsFlytMenu .dato-ark'); tjek(!!ark0 && ark0.getBoundingClientRect().height > 100 && [].some.call(ark0.querySelectorAll('.dato-dag'), function (b) { return !b.disabled; }), hvor + 'vejledningssiden: et tryk på »Vælg dag« åbner ikke dato-arket (FEJL 14/12: ingen ktDatoInp)'); try { arkLuk(true); } catch (e) {} await V(300); }   /* SPÆRRE (FEJL 14/12): knappen gjorde ingenting */
    /* datoen vælges → SIDE 4 · KALENDEREN */
    var t = new Date(Date.now() - 86400000), iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    window.scrollTo(0, 400); KT_VAELG = 'ny'; ktVaelgDato(iso); await V(1000);
    var kalSide = async function (navn) {
      tjek(KT_TRIN[String(l.id)] === 4, hvor + navn + ': siden er ikke kalendersiden (trin ' + KT_TRIN[String(l.id)] + ')');
      tjek(!pl().querySelector('.kt-brug') && pl().textContent.indexOf('PRØVE brug') < 0, hvor + navn + ': vejledningen står over kalenderen (Ida 14/12: »ikke teksten over«)');
      tjek(pl().querySelectorAll('.kok-dag[data-d="' + iso + '"]').length === 1, hvor + navn + ': den valgte dag står ikke');
      var fl = [].filter.call(document.querySelectorAll('#lekMain .kok-flise'), syn)[0]; tjek(!!fl, hvor + navn + ': kalenderen mangler');
      if (fl) { var r = fl.getBoundingClientRect(); tjek(r.top >= 0 && r.top < innerHeight * 0.4, hvor + navn + ': kalenderens top ses ikke uden at rulle (top ' + Math.round(r.top) + ' af ' + innerHeight + ')');
        var hd = fl.querySelector('.kok-dag[data-d="' + iso + '"]') || fl; tjek(hd.getBoundingClientRect().top < innerHeight - 40, hvor + navn + ': dagen ses ikke uden at rulle'); }
      var kn = [].filter.call(document.querySelectorAll('#lekMain .lk-pil'), syn).map(function (b) { return ren(b.textContent); }).join(' · ');
      tjek(/Forrige/.test(kn) && /Gem ændringer/.test(kn) && /Marker opgave som færdig/.test(kn), hvor + navn + ': knaprækken er ' + kn); };
    await kalSide('kalendersiden');
    /* »Forrige« → vejledningen; ny kunde med dage → direkte på kalendersiden */
    var fo = [].filter.call(document.querySelectorAll('#lekMain .lsi-forrige'), syn)[0]; tjek(!!fo, hvor + 'kalendersiden: »Forrige« mangler');
    if (fo) { fo.click(); await V(900); tjek(KT_TRIN[String(l.id)] === 3 && syn(pl().querySelector('.kt-brug')), hvor + '»Forrige« på kalendersiden fører ikke til vejledningen');
      /* SIDE 3 MED DAGE (Le Chef for Ida 14/12 22.22): »Vælg dag« er den eneste røde; »Videre« er husets hvide under flisen og fører til kalendersiden */
      var rv = rode(); tjek(rv.length === 1 && ren(rv[0].textContent) === 'Vælg dag', hvor + 'vejledningssiden med dage: de røde knapper er »' + rv.map(function (b) { return ren(b.textContent); }).join(' · ') + '« (skal kun være »Vælg dag«)');
      var hv = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil'), function (b) { return syn(b) && ren(b.textContent) === 'Videre'; })[0]; tjek(!!hv && /255,\s*255,\s*255/.test(getComputedStyle(hv).backgroundColor), hvor + 'vejledningssiden med dage: »Videre« står ikke som husets hvide knap under flisen');
      if (hv) { hv.click(); await V(1000); window.scrollTo(0, 0); await kalSide('»Videre« fra vejledningen med dage'); } }
    LEK_OEV = null; KT_TRIN = {}; lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(900);
    window.scrollTo(0, 0); try { var lv = document.getElementById('lekVis'); if (lv) lv.scrollTop = 0; } catch (e) {}
    ktTil(String(l.id), 2); await V(900); var st = [].filter.call(document.querySelectorAll('#lekMain .lk-pil'), function (b) { return syn(b) && /Start opgaven/.test(b.textContent); })[0]; tjek(!!st, hvor + 'eksemplet: »Start opgaven« mangler');
    if (st) { st.click(); await V(1000); window.scrollTo(0, 0); await kalSide('kunden kommer igen med dage (»Start opgaven«)'); }   /* opgaven åbner på første side (Ida 11/12); »Start opgaven« springer vejledningen over, når der er dage */
    delete KURSUS_SVAR[l.id][ovNoegle(l, ix)]; delete OEVELSER_DB['3-3']; KT_VEJL2 = false;
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE KTVEJL FEJL ' + f; }).join(' | ') : 'SELE KTVEJL OK ' + innerWidth + ' (' + n + ' tjek)');
})();
