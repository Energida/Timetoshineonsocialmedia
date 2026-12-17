/* STUDIOKNAP (Ida 17/12 kl. ca. 08, skærmbillede via Le Chef: Studio › lektionen › Opgave, side 2 af 2 — kundens knaprække under flisen (»Forrige«, »Jeg gør det senere«, »Gem ændringer«,
   »Marker opgave som færdig«) stod som browserens standardknapper: grå flade, sort kant, Arial, klumpet sammen og »Forrige« skåret). Studio, som Ida (vis=dash), 390 og 1440:
   A · OPGAVE-FANEN, hver side af en almindelig opgave og af en opgave med et redskab: hver knap i kundens række står som kundens (#lekVis): Poppins, 28 px høj pille, hvid med 1 px #DEDEDE
       eller rød med hvid tekst — aldrig browserens grå knap; ingen knap ligger oven i en anden, rager ud over Studios flise eller har sin tekst skåret.
   C · IKONERNE (Ida 17/12 på telefonen: to kæmpe sorte trekanter hen over knaprækken): intet ikon i forhåndsvisningen er større end sin knap; pilene i kundens række højst 20 px.
   B · ALLE FANER (Indhold · Opgave · Efter lektionen · Manus · Optag · Deltagere): ingen synlig knap, intet felt og intet skrivefelt i lektionsflisen står i browserens skrift eller
       med browserens grå knapflade — alt i Poppins (overskrifter i husets Didot). Prøvedata i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var husSkrift = function (f) { return /Poppins|Didot/.test(f); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar') && !document.body.classList.contains('dash-mode'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} window.klipHent = async function () {}; try { klipHent = window.klipHent; } catch (e) {}
    window.kursusGem = async function () { return true; };
    var alm = KURSUS_LEKTIONER.find(function (x) { try { return Array.isArray(x.ovelse) && x.ovelse.length > 1 && !ovErRedskab(x.ovelse[0]) && String(x.id) !== '0-1'; } catch (e) { return false; } });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });   /* Modul 2's redskaber, som STUDIOKUNDE og KBUKNAP finder dem */
    if (mm) { ['Det synlige forbrug', 'Farver på dit kontoudtog'].forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; }); oevelserFlet(); }
    var rd = null; try { rd = rdLek('synlig'); } catch (e) {}
    var leks = [alm, rd].filter(Boolean);
    tjek(leks.length === 2, 'prøven fandt ikke både en almindelig opgave og en opgave med et redskab');
    KLIP_OPGAVER = (KLIP_OPGAVER || []).concat(leks.map(function (l, i) { var p = String(l.id).split('-'); return { id: 'zk' + i, titel: p[0] + '.' + p[1] + ' · ' + l.titel, modul: 'Modul 3 · Energibanken', status: 'Manus godkendt', manus_tekst: 'Manus', sort_nr: i + 1 }; }));
    try { visDashSide('klip'); } catch (e) {} await V(1200); KLIP_ER_IDA = true; try { PROD_LISTE = (PROD_LISTE || []).concat([{ id: 'zsy', navn: 'Y' }]); } catch (e) {}
    window.bf3ProdModuler = function () { return new Set(['Modul 3']); }; try { bf3ProdModuler = window.bf3ProdModuler; } catch (e) {}
    BF3_PROD_VALGT = 'zsy'; klipVisningSaet('moduler'); await V(500); bf3ModulAabn('Modul 3'); await V(1000);
    var sider = 0;
    for (var li = 0; li < leks.length; li++) {
      var l = leks[li], nv = 'lektion ' + lekVisNr(l.id);
      try { bf3Ms2Lek('zk' + li); } catch (e) { fejl.push(nv + ' åbnede ikke i Studio (' + e.message + ')'); continue; } await V(1200);
      var kort = document.querySelector('.bs3-lekkort'); if (!kort) { fejl.push(nv + ': lektionsflisen åbnede ikke'); continue; }
      /* B · alle faner */
      for (var fi = 0; fi < BF3_FANER.length; fi++) {
        var f = BF3_FANER[fi]; bf3LekFaneSaet(f[0]); await V(700); kort = document.querySelector('.bs3-lekkort');
        [].forEach.call(kort.querySelectorAll('button, input:not([type="file"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]'), function (e) {
          if (!syn(e)) return; var q = getComputedStyle(e), navn = ren(e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.className).slice(0, 34);
          var harTekst = e.tagName !== 'BUTTON' || !!ren(e.textContent);   /* en knap uden tekst (pil, kontakt) har ingen skrift at se */
          if (harTekst) tjek(husSkrift(q.fontFamily), nv + ' › ' + f[1] + ': »' + navn + '« står i browserens skrift (' + q.fontFamily.slice(0, 24) + ')');
          if (e.tagName === 'BUTTON') tjek(q.backgroundColor !== 'rgb(239, 239, 239)' && !(q.borderTopStyle === 'outset'), nv + ' › ' + f[1] + ': knappen »' + navn + '« står som browserens grå knap');
        });
      }
      /* A · Opgave-fanen side for side */
      bf3LekFaneSaet('opgave'); await V(700);
      for (var w = 0; w < 12; w++) {
        KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w) break; await V(250);
        var el = document.getElementById('kbuOpg'), kw = el && el.querySelector('.kw'); if (!kw) break;
        var blad = ren((el.querySelector('.kw-blad span') || {}).textContent); if (/gennemført/.test(blad)) break;
        var kn = [].filter.call(el.querySelectorAll('.lk-oev-kn .lk-pil, .lk-oev-kn button'), syn), sn = nv + ' › Opgave › ' + blad;
        /* C · IKONERNE (Ida 17/12 på telefonen: to kæmpe sorte trekanter, ca. 300 px, hen over knaprækken — pilene i Forrige/Videre uden størrelse): intet ikon i forhåndsvisningen
           må være højere end sin knap, og intet ikon i kundens knaprække over 20 px eller uden for sin knap */
        [].forEach.call(el.querySelectorAll('svg, img'), function (ik) {
          var r = ik.getBoundingClientRect(); if (!r.width || !r.height) return; var kn0 = ik.closest('button, .lk-pil, [role="button"]'), sn0 = nv + ' › Opgave › ' + blad;
          if (kn0) { var kr0 = kn0.getBoundingClientRect(), t0 = ren(kn0.textContent).slice(0, 30) || (kn0.getAttribute('aria-label') || '');
            tjek(r.height <= kr0.height + 0.5 && r.width <= kr0.width + 0.5, sn0 + ': ikonet i »' + t0 + '« er ' + Math.round(r.width) + '×' + Math.round(r.height) + ' px — større end knappen (' + Math.round(kr0.width) + '×' + Math.round(kr0.height) + ')');
            if (ik.closest('.lk-oev-kn')) tjek(r.height <= 20 && r.width <= 20, sn0 + ': pilen i »' + t0 + '« er ' + Math.round(r.width) + '×' + Math.round(r.height) + ' px (kunden: 15 px)'); }
          else tjek(r.height <= 120 && r.width <= 120 || ik.closest('.kw-1til1 .lk-flise'), sn0 + ': et ikon uden knap er ' + Math.round(r.width) + '×' + Math.round(r.height) + ' px');
        });
        if (!kn.length) continue; sider++;
        var kr = kw.getBoundingClientRect();
        kn.forEach(function (b, i) {
          var q = getComputedStyle(b), r = b.getBoundingClientRect(), t = ren(b.textContent).slice(0, 30), roed = q.backgroundColor === 'rgb(252, 36, 4)';
          tjek(/Poppins/.test(q.fontFamily), sn + ': »' + t + '« står i ' + q.fontFamily.slice(0, 20) + ', kunden har Poppins');
          tjek(q.backgroundColor !== 'rgb(239, 239, 239)', sn + ': »' + t + '« er browserens grå knap');
          tjek(Math.abs(r.height - 28) < 1.5, sn + ': »' + t + '« er ' + Math.round(r.height) + ' px høj, kunden har 28');
          tjek(parseFloat(q.borderTopLeftRadius) >= 13, sn + ': »' + t + '« er ikke en pille (hjørner ' + q.borderTopLeftRadius + ')');
          tjek(roed ? q.color === 'rgb(255, 255, 255)' : (q.backgroundColor === 'rgb(255, 255, 255)' && q.borderTopColor === 'rgb(222, 222, 222)' && q.borderTopWidth === '1px'), sn + ': »' + t + '« har ikke kundens farver (' + q.backgroundColor + ', kant ' + q.borderTopWidth + ' ' + q.borderTopColor + ', tekst ' + q.color + ')');
          tjek(r.left >= kr.left - 0.5 && r.right <= kr.right + 0.5, sn + ': »' + t + '« rager ud over Studios flise');
          tjek(b.scrollWidth <= b.clientWidth + 1, sn + ': teksten i »' + t + '« er skåret');
          for (var j = i + 1; j < kn.length; j++) { var s = kn[j].getBoundingClientRect(); tjek(!(r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1), sn + ': »' + t + '« ligger oven i »' + ren(kn[j].textContent).slice(0, 30) + '«'); }
        });
      }
    }
    tjek(sider >= 4, 'kun ' + sider + ' opgavesider med kundens knaprække blev målt — prøven måler ikke det, den skal');
  } catch (e) { fejl.push('prøven stoppede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE STUDIOKNAP FEJL ' + B + ' (' + fejl.length + ' fund): ' + fejl.slice(0, 25).join(' ¦ ') + (fejl.length > 25 ? ' ¦ … og ' + (fejl.length - 25) + ' mere' : '') : 'SELE STUDIOKNAP OK ' + B + ' (' + n + ' tjek, ' + sider + ' opgavesider)');
})();
