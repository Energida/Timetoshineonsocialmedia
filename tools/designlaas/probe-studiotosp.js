/* STUDIOTOSP (Ida 15/12 via Le Chef: »jeg vil gerne at vi ved lejlighed får energida studio tilbage i det gamle design hvor lektionerne stod i venstre side og det man står på i højre - det er alt for forvirrende at de andre moduler og lektioner ligger under og over«):
   A · slukket: Studio er som i dag (én spalte)
   B · tændt, computer: modulets lektioner i venstre spalte, den valgte lektion med fanerne (Indhold · Opgave · Efter lektionen · Manus · Optag · Deltagere) til højre; ingen andre lektioner eller moduler over eller under
   C · tændt, telefon: listen først; et tryk åbner lektionen med Tilbage (husets pille); Tilbage fører til listen; fanerne står hele. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, tlf = innerWidth < 1000;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var q = function (s) { return document.querySelector(s); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} window.klipHent = async function () {}; try { klipHent = window.klipHent; } catch (e) {}
    KLIP_OPGAVER = (KLIP_OPGAVER || []).filter(function (o) { return ['Modul 2', 'Modul 3'].indexOf(klipModulGruppe(o.modul)) < 0; })
      .concat([0, 1, 2, 3].map(function (i) { return { id: 'zt' + i, titel: '3.' + (i + 1) + ' · Lektion ' + i, modul: 'Modul 3 · Energibanken', status: 'Manus godkendt', manus_tekst: 'M', sort_nr: i + 1 }; }))
      .concat([0, 1].map(function (i) { return { id: 'zu' + i, titel: '2.' + (i + 1) + ' · Andet modul ' + i, modul: 'Modul 2 · Andet', status: 'Manus godkendt', manus_tekst: 'M', sort_nr: i + 1 }; }));
    try { visDashSide('klip'); } catch (e) {} await V(1200); KLIP_ER_IDA = true; try { PROD_LISTE = (PROD_LISTE || []).concat([{ id: 'zsy', navn: 'Y' }]); } catch (e) {}
    window.bf3ProdModuler = function () { return new Set(['Modul 2', 'Modul 3']); }; try { bf3ProdModuler = window.bf3ProdModuler; } catch (e) {}
    BF3_PROD_VALGT = 'zsy'; klipVisningSaet('moduler'); await V(500);
    /* A */
    STUDIO_TOSP = false; BF3_LEK_AABEN = null; bf3ModulAabn('Modul 3'); await V(1000);
    tjek(typeof studioTosp === 'function', 'kontakten STUDIO_TOSP findes ikke');
    tjek(!q('.bs3-modside.ms2'), 'slukket: Studio står i to spalter');
    /* B / C */
    STUDIO_TOSP = true; BF3_LEK_AABEN = null; window.__MS2_MOD = false; try { BF3_TOSP_TLF = false; } catch (e) {} bf3ModulAabn('Modul 3'); await V(1200);
    var ms = q('.bs3-modside.ms2'), vs = q('.bs3-modside.ms2 > .ms2-v'), mi = q('.bs3-modside.ms2 > .ms2-m');
    tjek(!!ms, 'tændt: Studio står ikke i to spalter');
    var lek = [].slice.call(document.querySelectorAll('.ms2-lek')), navne = lek.map(function (e) { return e.textContent; }).join('|');
    var ids = lek.map(function (e) { return e.getAttribute('data-vid'); }); tjek(['zt0', 'zt1', 'zt2', 'zt3'].every(function (x) { return ids.indexOf(x) >= 0; }), 'listen mangler modulets lektioner (' + ids.join(',') + ')'); tjek(!ids.some(function (x) { return /^zu/.test(x); }), 'listen har et andet moduls lektioner');
    tjek(!/Andet modul/.test(document.body.innerText || ''), 'et andet moduls lektioner står over eller under');
    var faneTjek = function (hvor) { var f = [].filter.call(document.querySelectorAll('.ms2-m .bs3-fane'), syn), nv = f.map(function (e) { return e.textContent.trim(); }).join(' · ');
      tjek(nv === 'Indhold · Opgave · Efter lektionen · Manus · Optag · Deltagere', hvor + ': fanerne er »' + nv + '«');
      f.forEach(function (e) { tjek(e.scrollWidth <= e.clientWidth + 1, hvor + ': fanen »' + e.textContent.trim() + '« er klemt'); });
      tjek(document.querySelectorAll('.ms2-m .bs3-lekkort').length === 1, hvor + ': ikke præcis én lektion åben til højre'); };
    if (!tlf) {
      tjek(syn(vs) && syn(mi), 'computer: begge spalter ses ikke');
      if (vs && mi) { var rv = vs.getBoundingClientRect(), rm = mi.getBoundingClientRect(); tjek(rv.right <= rm.left && Math.abs(rv.top - rm.top) < 4, 'computer: listen står ikke til venstre for lektionen'); }
      tjek(!q('.ms2-tilbage') || !syn(q('.ms2-tilbage')), 'computer: Tilbage står i højre spalte');
      bf3Ms2Lek('zt2'); await V(1200);
      tjek(String(BF3_LEK_AABEN) === 'zt2' && (q('.ms2-lek.valgt') || {}).getAttribute && q('.ms2-lek.valgt').getAttribute('data-vid') === 'zt2', 'computer: et klik i listen åbner ikke lektionen til højre');
      tjek(syn(q('.bs3-modside.ms2 > .ms2-v')), 'computer: listen forsvinder, når en lektion vælges');
      faneTjek('computer');
    } else {
      tjek(syn(vs) && !syn(mi), 'telefon: listen står ikke alene først');
      bf3Ms2Lek('zt2'); await V(1400);
      vs = q('.bs3-modside.ms2 > .ms2-v'); mi = q('.bs3-modside.ms2 > .ms2-m');
      tjek(!syn(vs) && syn(mi), 'telefon: et tryk viser ikke lektionen alene');
      var pil = q('.cover-tilbage'); tjek(syn(pil), 'telefon: lektionen har ingen Tilbage');
      faneTjek('telefon');
      [].forEach.call(document.querySelectorAll('.ms2-hd > .ms2-status, .ms2-hd > .ms2-sek'), function (k) { tjek(Math.abs(k.getBoundingClientRect().width - k.parentElement.getBoundingClientRect().width) < 2, 'telefon: »' + k.textContent.trim() + '« er ikke i fuld bredde'); });
      if (pil) { pil.click(); await V(1200); }
      vs = q('.bs3-modside.ms2 > .ms2-v'); mi = q('.bs3-modside.ms2 > .ms2-m');
      tjek(syn(vs) && !syn(mi), 'telefon: Tilbage fører ikke til listen');
    }
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'siden ruller vandret (' + document.documentElement.scrollWidth + ')');
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  STUDIO_TOSP = false;
  console.log(fejl.length ? 'SELE STUDIOTOSP FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).map(function (f) { return 'SELE STUDIOTOSP FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE STUDIOTOSP OK ' + B + ' (' + n + ' tjek)');
})();
