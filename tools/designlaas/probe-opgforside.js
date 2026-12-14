/* DEN RØDE FORSIDE PÅ ALLE OPGAVER (Ida 14/12: »jeg vil gerne have at forsiden på alle opgaver er røde fliser. Så den første flise skal bare være Opgave x (og jeg kan se du stadig skriver
   lektionsnummeret - det skal være opgave nummeret) og så skal der med hvid poppins stå opgavens navn og SÅ kommer man ind til beskrivelsen … Hvem kan se dit svar skal flyttes op så det altid står i højre hjørne«)
   + Le Chefs fund 14/12: datoerne uden versaler (»Man 30 Nov«, »Lør 12 Dec«), ingen klokkeslæt i eksemplets fliser, ingen »…« i eksemplets tekster, »Videre« aldrig alene på en linje.
   Som kunde på 390 og 1440, på HVER lektion med en opgave. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; if (x.id === '3-3') x.titel = 'Det synlige forbrug'; }); }); oevelserFlet();   /* testkopiens kursus: opgaverne flettes på titlen */
    /* forventningerne regnes her i prøven — ikke med appens egne funktioner */
    var FNR = {}; KURSUS_MODULER.forEach(function (m) { var i = 0; (m.lektioner || []).forEach(function (x) { if (!(Array.isArray(x.ovelse) && x.ovelse.length) || String(x.id) === '0-1' || mgErGentagelig(x.id)) return; i++; FNR[x.id] = String(lekVisNr(x.id)).split('.')[0] + '.' + i; }); });
    var FNAVN = function (x) { var nv = ren((((x && x.popup) || {}).oev || {}).navn); return nv || ren(lekVisTitel(x)); };
    var alle = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x); } catch (e) { return false; } });
    tjek(alle.length > 0, 'ingen lektion med en opgave');
    for (var k = 0; k < alle.length; k++) {
      var l = alle[k], hvor = 'lektion ' + lekVisNr(l.id) + ': ';
      try { LEK_OEV = null; } catch (e) {} try { KT_TRIN = {}; } catch (e) {}
      lekOevFortsaet(l.id); await V(700);
      var f = document.querySelector('#lekOevPlads.lk-opg-forside, .lk-flise.lk-opg-forside');
      tjek(syn(f), hvor + 'ingen rød forside først');
      if (!syn(f)) continue;
      tjek(getComputedStyle(f).backgroundColor === 'rgb(252, 36, 4)', hvor + 'forsiden er ikke rød #FC2404 (' + getComputedStyle(f).backgroundColor + ')');
      var nr = f.querySelector('.lof-nr'), nv = f.querySelector('.lof-navn');
      tjek(nr && ren(nr.textContent) === 'Opgave ' + FNR[l.id], hvor + 'forsiden siger »' + (nr ? ren(nr.textContent) : '') + '« (skal være »Opgave ' + FNR[l.id] + '«)');
      tjek(nv && ren(nv.textContent) === FNAVN(l), hvor + 'opgavens navn står ikke på forsiden');
      [[nr, /Poppins/, 'Poppins'], [nv, /Didot/, 'Didot']].forEach(function (x) { var e = x[0]; if (!e) return; var cs = getComputedStyle(e); tjek(cs.color === 'rgb(255, 255, 255)' && x[1].test(cs.fontFamily) && cs.textTransform === 'none', hvor + '»' + ren(e.textContent) + '« er ikke hvid ' + x[2] + ' uden versaler'); });   /* 14/12: navnet i Didot (Ida: »titlen skal være didot!«) */
      var hj = function (fl, t) { var h = fl.querySelector('.lsi-hvem'), fr = fl.getBoundingClientRect(); tjek(syn(h), hvor + t + ': »Kun dig« mangler'); if (!syn(h)) return; var r = h.getBoundingClientRect(), sp = fl.querySelector('.lsi-hvem-spm');
        tjek(fr.right - r.right < 80 && r.top - fr.top < 110, hvor + t + ': »Hvem kan se dit svar« står ikke i højre hjørne (' + Math.round(fr.right - r.right) + '/' + Math.round(r.top - fr.top) + ' px)');
        tjek(syn(sp) && Math.abs(sp.getBoundingClientRect().top + sp.getBoundingClientRect().height / 2 - (r.top + r.height / 2)) < 6, hvor + t + ': »Hvem kan se dit svar« står ikke på linje med mærket'); };
      tjek(!syn(f.querySelector('.lsi-hvem')) && !syn(f.querySelector('.lsi-hvem-spm')), hvor + 'forsiden viser »Hvem kan se dit svar« (skal først stå på næste side)');   /* Ida 14/12 */
      var kn = function (t) { var b = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil'), syn); if (b.length < 2) return; var vi = b[b.length - 1]; if (/kn-lang/.test(vi.className)) return;
        var paa = b.filter(function (x) { return Math.abs(x.getBoundingClientRect().top - vi.getBoundingClientRect().top) < 4; }).length; tjek(paa > 1, hvor + t + ': »' + ren(vi.textContent) + '« står alene på sin linje'); };
      kn('forsiden');
      var vb = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed'), syn).pop(); if (vb) vb.click(); await V(600);
      var s2 = document.querySelector('.lk-flise.lk-oev');
      tjek(syn(s2) && !s2.classList.contains('lk-opg-forside'), hvor + 'Videre fører ikke til beskrivelsen');
      if (syn(s2)) { hj(s2, 'beskrivelsen'); var et = [].filter.call(s2.querySelectorAll('.lsi-e-rk > span:not(.lsi-hvem-spm):not(.lsi-hvem)'), syn); tjek(et.length === 0, hvor + 'beskrivelsen har stadig etiketten »' + (et[0] ? ren(et[0].textContent) : '') + '«'); kn('beskrivelsen'); }
    }
    /* kontoudtoget (2.3): eksemplet og datoerne */
    var ks = null; try { ks = rdLek('synlig'); } catch (e) {} tjek(!!ks, 'kontoudtogets lektion findes ikke');
    if (ks) { try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(ks.id); await V(600); var vb2 = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed'), syn).pop(); if (vb2 && document.querySelector('.lk-opg-forside')) vb2.click(); await V(400); try { ktTil(String(ks.id), 2); } catch (e) {} await V(900);
      var dn = [].filter.call(document.querySelectorAll('.kok-dh .uge-dn'), syn); tjek(dn.length > 0, 'eksemplet: ingen datohoveder');
      dn.forEach(function (e) { var t = ren(e.innerText); tjek(!/^[A-ZÆØÅ]{2,}$/.test(t) && getComputedStyle(e).textTransform === 'none', 'datohovedet »' + t + '« står med versaler'); });
      var tid = [].filter.call(document.querySelectorAll('.kok-flise-eks .kok-fl .kok-tid'), syn); tjek(tid.length === 0, 'eksemplets fliser viser klokkeslæt (' + tid.length + ')');
      [].forEach.call(document.querySelectorAll('.kok-flise-eks .kok-fl'), function (fl) { [].forEach.call(fl.querySelectorAll('*'), function (e) { if (!syn(e) || e.children.length) return; var cs = getComputedStyle(e);
        tjek(!(cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) && !/…$/.test(ren(e.textContent)), 'eksemplets tekst »' + ren(fl.textContent) + '« er skåret af med »…«'); }); });
      try { ktTil(String(ks.id), 3); } catch (e) {} await V(800);
      var dn3 = [].filter.call(document.querySelectorAll('.kok-dh .uge-dn'), syn); dn3.forEach(function (e) { var t = ren(e.innerText); tjek(!/^[A-ZÆØÅ]{2,}$/.test(t), 'kontoudtogets datohoved »' + t + '« står med versaler'); }); }
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE OPGFORSIDE FEJL ' + B + ': ' + x); });
  console.log('SELE OPGFORSIDE ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + ' (' + n + ' tjek)');
})();
