/* TELEFONKANT (UX-politiet 17/12): intet over skærmkanten (lås 15/12 »Intet over skærmkanten«) med lange ord og navne.
   A · Biblioteket: en dør med et langt navn — alle døre står inden for skærmen, siden ruller ikke vandret.
   B · Energida Studio i to spalter: en lektion med en titel uden mellemrum — titlen, »Se som kunden« og Udgiv-feltet står inden for skærmen.
   C · Teknik › Byggelisten: ingen linje viser »undefined« eller »null« (262 punkter uden status gjorde det på 3780).
   Prøvedata, intet gemmes. 390 og 1440. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var LANG = 'Superlangtordudenmellemrumsomaldrigslutterogbaregaarvideresaalaengedetkan';
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    /* A */
    window.mrRumHent = async function () {}; try { mrRumHent = window.mrRumHent; } catch (e) {}
    MR_RUM = [{ id: 'bibrod', navn: 'Biblioteket', aktiv: true }];
    BIB2.emner = [{ id: 's1', foraelder_id: null, niveau: 'sektion', navn: 'Viden', raekkefolge: 0 }];
    ['Energidas redskaber', 'Modeller og tegninger, der forklarer energiregnskabet og alt det andet', LANG, 'Ø'].forEach(function (nv, i) { BIB2.emner.push({ id: 'd' + i, foraelder_id: 's1', niveau: 'doer', navn: nv, raekkefolge: i }); });
    BIB2.ting = []; BIB2.klar = true; BIB2.gammel = false;
    try { BIB2.vis.dor = null; BIB2.vis.emne = null; } catch (e) {}
    try { await vidensbankAabn(); } catch (e) {} await V(900); try { bib2Gaa('forside'); } catch (e) {} await V(900);
    var d = [].filter.call(document.querySelectorAll('.bib2 .bb-doer'), syn);
    tjek(d.length >= 4, 'A: Bibliotekets døre ses ikke (' + d.length + ')');
    d.forEach(function (e) { var r = e.getBoundingClientRect(); tjek(r.right <= innerWidth + 1, 'A: døren »' + e.textContent.trim().slice(0, 40) + '« går ' + Math.round(r.right - innerWidth) + ' px over skærmkanten'); });
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'A: Biblioteket ruller vandret (' + document.documentElement.scrollWidth + ')');
    /* B */
    window.klipHent = async function () {}; try { klipHent = window.klipHent; } catch (e) {}
    KLIP_OPGAVER = (KLIP_OPGAVER || []).filter(function (o) { return ['Modul 2', 'Modul 3'].indexOf(klipModulGruppe(o.modul)) < 0; })
      .concat([0, 1, 2].map(function (i) { return { id: 'zk' + i, titel: '3.' + (i + 1) + ' · ' + (i === 1 ? LANG : 'Lektion ' + i), modul: 'Modul 3 · Energibanken', status: 'Manus godkendt', manus_tekst: 'M', sort_nr: i + 1 }; }));
    try { visDashSide('klip'); } catch (e) {} await V(1200); KLIP_ER_IDA = true; try { PROD_LISTE = (PROD_LISTE || []).concat([{ id: 'zsy', navn: 'Y' }]); } catch (e) {}
    window.bf3ProdModuler = function () { return new Set(['Modul 2', 'Modul 3']); }; try { bf3ProdModuler = window.bf3ProdModuler; } catch (e) {}
    BF3_PROD_VALGT = 'zsy'; klipVisningSaet('moduler'); await V(500);
    var TOSP0 = STUDIO_TOSP; STUDIO_TOSP = true; BF3_LEK_AABEN = null; window.__MS2_MOD = false; try { BF3_TOSP_TLF = false; } catch (e) {}
    bf3ModulAabn('Modul 3'); await V(1200); bf3Ms2Lek('zk1'); await V(1400);
    var hd = [].filter.call(document.querySelectorAll('.ms2-m .ms2-tt, .ms2-m .ms2-ti, .ms2-m .ms2-hd button, .ms2-m .ms2-hd select, .ms2-m .ms2-hd .ms2-status'), syn);
    tjek(hd.length >= 2, 'B: lektionens hoved ses ikke (' + hd.length + ')');
    var hojre = Math.min(innerWidth, (document.querySelector('.ms2-m') || document.body).getBoundingClientRect().right);
    hd.forEach(function (e) { var r = e.getBoundingClientRect(); tjek(r.right <= hojre + 1, 'B: »' + (e.textContent.trim().slice(0, 30) || e.className) + '« går ' + Math.round(r.right - hojre) + ' px ud over lektionen'); });
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'B: Studio ruller vandret (' + document.documentElement.scrollWidth + ')');
    try { STUDIO_TOSP = TOSP0; } catch (e) {}
    /* C */
    var bl = document.createElement('div'); bl.innerHTML = byggelisteHtml();
    var ud = [].filter.call(bl.querySelectorAll('.bs3-fl'), function (e) { return /\bundefined\b|\bnull\b/.test(e.textContent); });
    tjek(bl.querySelectorAll('.bs3-fl').length > 0, 'C: Byggelisten er tom');
    tjek(ud.length === 0, 'C: ' + ud.length + ' punkter i Byggelisten viser »undefined« (fx »' + (ud[0] ? ud[0].textContent.slice(0, 60) : '') + '«)');
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE TELEFONKANT FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).map(function (f) { return 'SELE TELEFONKANT FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE TELEFONKANT OK ' + B + ' (' + n + ' tjek)');
})();
