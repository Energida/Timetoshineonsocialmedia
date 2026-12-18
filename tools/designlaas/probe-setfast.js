/* SPÆRRE SETFAST (Ida 18/12 via Le Chef, ordret: »Så hvis kunden har set den en gang er det vigtigt de ser den forsat som set«).
   En lektion, kunden har set én gang, står ALTID som set hos kunden — fluebenet, fremdriften og adgangen til næste lektion —
   også når Ida udgiver lektionen igen med ny video, ny tekst og ny beskrivelse i Studio.
   Prøven: i kundens visning (390 og 1440) har kunden set lektion L (og alt før den) og sat L's opgave til senere, så næste lektion N er åben.
   Så udgives L igen, som Studio gør det: ny video_link, ny beskrivelse og nyt manus på samme række i video_opgaver, og forløbet bygges igen fra tavlen.
   Før og efter skal være ens: L står med flueben (.lks-lek.set) på siden, lekErSetTilEnde(L), N er ikke låst og står ikke med hængelås, og antallet af sete lektioner er det samme.
   Prøvedata, intet gemmes (sb = null). Modprøvet: falder, når genopbygningen glemmer »set« ved ny video; består på 3835. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {}
    try { window.ygtAltAabent = function () { return false; }; } catch (e) {}
    try { SOM_KUNDE = false; } catch (e) {} try { KLIP_ER_IDA = false; } catch (e) {}   /* selen kigger som Ida — prøven er kunden selv */   /* testprofilen har alt åbent — prøven måler en rigtig kundes låse */
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    for (var w = 0; w < 40 && !(KLIP_OPGAVER && KLIP_OPGAVER.length && kursusLektionerAktive().length > 3); w++) await V(250);
    /* tavlen som i basen: én række pr. lektion med »modul.lektion · titel«, modulets navn og en video (selen har ingen tavle) */
    if (!KLIP_OPGAVER.some(function (x) { return /^\d+\.\d+/.test(String(x.titel || '')); })) {
      var nr0 = 0; KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { nr0++; KLIP_OPGAVER.push({ id: 'setfast-' + x.id, titel: String(x.id).replace('-', '.') + ' · ' + x.titel, modul: m.titel, status: 'Godkendt', video_link: x.video || ('https://vimeo.com/10000' + nr0), sort_nr: nr0 }); }); });
      try { kursusSynkFraTavlen(); } catch (e) { tjek(false, 'kursusSynkFraTavlen fejlede: ' + e.message); } try { oevelserFlet(); } catch (e) {}
    }
    var akt = kursusLektionerAktive().filter(function (x) { return !lekModulLaastFor(x.id); });
    tjek(akt.length > 3, 'kundens forløb har ingen lektioner (' + akt.length + ')');
    /* L: en lektion med en række på tavlen og en næste lektion i samme modul */
    var L = null, N = null, o = null;
    for (var i = 1; i < akt.length - 1 && !L; i++) {
      var a = akt[i], b = akt[i + 1]; if (String(a.id).split('-')[0] !== String(b.id).split('-')[0]) continue;
      if ((parseInt(modulNrFor(a.id), 10) || 0) <= 1) continue;   /* efter Modul 0: hver lektion åbner først, når den forrige er set */
      var oo = KLIP_OPGAVER.find(function (x) { try { return klipLekIdFor(x) === a.id && /^\d+\.\d+/.test(String(x.titel || '')); } catch (e) { return false; } });
      if (oo) { L = a; N = b; o = oo; }
    }
    tjek(!!(L && N && o), 'ingen lektion med en række på tavlen og en næste lektion');
    if (L && N && o) {
      var ix = akt.findIndex(function (x) { return x.id === L.id; });
      Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; });
      akt.slice(0, ix + 1).forEach(function (x) { KURSUS_SET[x.id] = true; try { KURSUS_UDSAT[x.id] = true; } catch (e) {} });
      try { delete KURSUS_UDSAT[N.id]; } catch (e) {}
      /* låsen »næste lektion åbner, når den forrige er set« måles som i det almindelige forløb (kursus); YOU GOT THIS låser pr. modul, og det måles også */
      var laas = function (id) { var d = (typeof CURRENT_DEF !== 'undefined') ? CURRENT_DEF : null, gt = d && d.type; if (d) d.type = 'kursus'; try { return lekLaastAfForrige(id) || (lekModulLaastFor(id) ? { modul: 1 } : null); } catch (e) { return { fejl: e.message }; } finally { if (d) d.type = gt; } };
      var billede = async function (hvad) {
        try { visLektion(L.id); } catch (e) {}
        await V(700);
        var fl = [].filter.call(document.querySelectorAll('.lks-lek'), function (e) { return syn(e) && String(e.getAttribute('onclick') || '').indexOf("'" + L.id + "'") > -1; });
        var flN = [].filter.call(document.querySelectorAll('.lks-lek'), function (e) { return syn(e) && String(e.getAttribute('onclick') || '').indexOf("'" + N.id + "'") > -1; });
        var html = ''; try { html = lksLek(L, null); } catch (e) {}
        return {
          hvad: hvad,
          setI: !!KURSUS_SET[L.id], tilEnde: (function () { try { return lekErSetTilEnde(L.id); } catch (e) { return false; } })(),
          aabenN: laas(N.id) === null,
          aktiv: kursusLektionerAktive().some(function (x) { return x.id === L.id; }),
          antalSet: kursusLektionerAktive().filter(function (x) { return KURSUS_SET[x.id]; }).length,
          flise: fl.length, fliseSet: fl.some(function (e) { return e.classList.contains('set') && !e.querySelector('.lks-laas'); }),
          htmlSet: / set[ "]/.test(html) && html.indexOf('lks-laas') < 0,
          flN: flN.length, flNLaas: flN.some(function (e) { return !!e.querySelector('.lks-laas') || e.classList.contains('sekv'); })
        };
      };
      var foer = await billede('før');
      tjek(foer.aabenN, 'før: (kontrol) næste lektion er låst');
      var laastUden = (function () { var gem = KURSUS_SET[L.id]; delete KURSUS_SET[L.id]; var r = laas(N.id); KURSUS_SET[L.id] = gem; return r; })();
      tjek(!!laastUden, 'kontrol: lektion ' + N.id + ' låses ikke, når ' + L.id + ' ikke er set — låsen kan ikke måles her (type ' + (typeof CURRENT_DEF !== 'undefined' && CURRENT_DEF ? CURRENT_DEF.type : '—') + ')');
      tjek(foer.setI && foer.tilEnde && foer.aktiv && foer.htmlSet, 'før: lektion ' + L.id + ' står ikke som set (' + JSON.stringify(foer) + ')');
      tjek(foer.aabenN, 'før: lektion ' + N.id + ' er låst, selv om ' + L.id + ' er set');
      tjek(foer.flise >= 1 && foer.fliseSet, 'før: fluebenet ved lektion ' + L.id + ' ses ikke på siden (' + foer.flise + ' fliser)');
      /* UDGIV IGEN: ny video, ny tekst, ny beskrivelse — som Studio skriver det i video_opgaver */
      var gl = { video_link: o.video_link, beskrivelse: o.beskrivelse, manus_tekst: o.manus_tekst };
      o.video_link = 'https://vimeo.com/1999999999'; o.beskrivelse = 'Ny beskrivelse efter ny udgivelse (prøve)'; o.manus_tekst = 'Nyt manus (prøve)';
      try { kursusSynkFraTavlen(); } catch (e) { tjek(false, 'kursusSynkFraTavlen fejlede: ' + e.message); }
      try { oevelserFlet(); } catch (e) {}
      try { if (typeof klipEfterHent === 'function') klipEfterHent(); } catch (e) {}
      var L2 = KURSUS_LEKTIONER.find(function (x) { return x.id === L.id; }); if (L2) L = L2;
      var N2 = KURSUS_LEKTIONER.find(function (x) { return x.id === N.id; }); if (N2) N = N2;
      tjek(L2 && L2.video === 'https://vimeo.com/1999999999', 'efter: den nye video nåede ikke frem til lektion ' + (L && L.id));
      var efter = await billede('efter');
      tjek(efter.setI && efter.tilEnde && efter.aktiv && efter.htmlSet, 'efter ny udgivelse: lektion ' + L.id + ' står ikke længere som set (' + JSON.stringify(efter) + ')');
      tjek(efter.aabenN, 'efter ny udgivelse: lektion ' + N.id + ' er blevet låst');
      tjek(efter.flise >= 1 && efter.fliseSet, 'efter ny udgivelse: fluebenet ved lektion ' + L.id + ' er væk på siden');
      tjek(efter.antalSet === foer.antalSet, 'efter ny udgivelse: fremdriften faldt fra ' + foer.antalSet + ' til ' + efter.antalSet + ' sete lektioner');
      tjek(!(efter.flN >= 1 && efter.flNLaas), 'efter ny udgivelse: lektion ' + N.id + ' står med hængelås på siden');
      o.video_link = gl.video_link; o.beskrivelse = gl.beskrivelse; o.manus_tekst = gl.manus_tekst;
      try { kursusSynkFraTavlen(); } catch (e) {}
    }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE SETFAST FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE SETFAST FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE SETFAST OK ' + B + ' (' + n + ' tjek)');
})();
