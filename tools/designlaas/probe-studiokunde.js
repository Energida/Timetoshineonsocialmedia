/* STUDIO VISER OPGAVEN SOM KUNDEN (Ida 14/12: »inde i Energida Studio ser jeg stadig siderne i opgaven på samme side og ser ikke præcis hvordan kunden ser det«
   · »Jeg vil gerne have der kommer til at stå eksempel på et kontoudtog«).
   14/12 eftermiddag (Ida: rød forside på alle opgaver · »HUSK at synkronisere ALT med Energida studio«; Le Chef: Studios egen OPGAVE-række væk, datoer uden versaler, ingen klokkeslæt i eksemplet):
   Studio har forsiden først (rød, »Opgave N.N«, navnet rettes på forsiden, »Kun dig« i hjørnet) og INGEN række over forhåndsvisningen.
   Studio › Opgave for 2.3 har lige så mange sider som kunden (forsiden + 3), og hver side har kundens tekst og kundens knapper. Bjælken over eksemplet siger »Eksempel på et kontoudtog« uden versaler og kan rettes i Studio. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (el) { if (!el) return ''; var k = el.cloneNode(true); Array.prototype.forEach.call(k.querySelectorAll('.lsi-e-rk, .kw-1ph'), function (x) { x.remove(); }); return String(k.textContent || '').replace(/\s+/g, ''); };   /* mellemrum tæller ikke: kundens afsnit er <p>, Studios felt har linjeskift */
  var knp = function (el) { return el ? Array.prototype.map.call(el.querySelectorAll('button, .kw-1kn'), function (b) { return String(b.textContent || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).join(' | ') : ''; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var glT = mm.lektioner[0].titel; mm.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet();
    var l = rdLek('synlig'), it = l.ovelse.find(function (x) { return x && x.type === 'synlig'; });
    var glTr = KT_TRIN, glSv = KURSUS_SVAR;
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;opacity:0'; document.body.appendChild(box);
    try {
      KBU.lekId = l.id; KBU.oev = null; KBU.wySide = 0; kbuOpgTegn(); await new Promise(function (r) { setTimeout(r, 300); });
      var el = document.getElementById('kbuOpg'), hoved = el.querySelector('.kw-blad span') || el.querySelector('.kw-blad'), m = String((hoved || {}).textContent || '').match(/af\s+(\d+)/);
      var antal = m ? +m[1] : 0;
      var NK = (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) ? 4 : 3;   /* KT_VEJL2 tændt 14/12: beskrivelsen · eksemplet · vejledningen · kalenderen */
      tjek(antal === NK + 1, 'Studio har ' + antal + ' side(r) i 2.3, kunden har ' + (NK + 1) + ' (forsiden + ' + NK + ')');
      var fs = el.querySelector('.kw-kundeside .lk-opg-forside'), fnr = fs && fs.querySelector('.lof-nr'), fnv = fs && fs.querySelector('.lof-navn [contenteditable="true"]');
      var mod = String(lekVisNr(l.id)).split('.')[0], pl = 0; [].concat.apply([], KURSUS_MODULER.map(function (m9) { return m9.lektioner || []; })).some(function (x) { if (Array.isArray(x.ovelse) && x.ovelse.length && String(x.id) !== '0-1' && !mgErGentagelig(x.id)) pl++; return x.id === l.id; });   /* fortløbende gennem hele forløbet (Ida 14/12: »Opgave 1 er jo Hvem er du? så tallene skal følge!!!«) */
      tjek(!!fs && getComputedStyle(fs).backgroundColor === 'rgb(252, 36, 4)', 'side 1 i Studio er ikke den røde forside');
      tjek(!!fnr && String(fnr.textContent).trim() === 'Opgave ' + pl, 'Studios forside siger »' + (fnr ? fnr.textContent : '') + '« (skal være »Opgave ' + pl + '«, Ida 14/12: aldrig punktum)');
      tjek(!!fnv, 'opgavens navn kan ikke rettes på Studios forside');
      tjek(!(fs && fs.querySelector('.lsi-hvem, .lsi-hvem-spm')), 'Studios forside viser »Hvem kan se dit svar« (skal først stå på næste side, Ida 14/12)');
      tjek(!el.querySelector('.kw-hd'), 'Studio har stadig sin egen række (OPGAVE · blyant · Kun dig) over forhåndsvisningen');
      for (var t = 1; t <= NK; t++) {
        KBU.wySide = t; kbuOpgTegn(); await new Promise(function (r) { setTimeout(r, 250); });
        var st = el.querySelector('.kw-kundeside .lk-flise'), stKn = el.querySelector('.kw-kundeside .lk-oev-kn');
        if (t === 1) tjek(!!(st && st.querySelector('.lsi-hvem[onclick*="kbuOpgIdaSaet"]')), '»Kun dig« kan ikke skiftes i hjørnet på side 2 i Studio');
        var oK = { i: 0, svar: {} }; if (t === NK) oK.svar[ovNoegle(l, 0)] = JSON.stringify({ dage: [rdPlus(rdIdag(), -1)], p: [] });
        KT_TRIN = {}; KT_TRIN[String(l.id)] = t; KURSUS_SVAR = {};
        var r = ktOpgaveFlise(l, oK, Object.assign({}, it), 'Opgave', ''), muK = (typeof opgMatUd === 'function') ? opgMatUd(r.ind) : { ind: r.ind, mat: '' }, ku = document.createElement('div'); ku.innerHTML = '<div class="lk-flise">' + muK.ind + '</div><div class="kn">' + (typeof ovGemIndsaet === 'function' ? ovGemIndsaet(r.kn, r.ind) : r.kn) + '</div><div class="mat">' + muK.mat + '</div>';   /* MATERIALERNED (17/12): kunden får »Materialer« flyttet ud af flisen og ned under knaprækken (opgMatUd) — prøvens kunde følger samme vej */   /* knaprækken, som kunden ser den: med »Gem ændringer«, hvor kunden kan skrive (KBUKNAP 15/12) */
        KT_TRIN = glTr; KURSUS_SVAR = glSv;
        var a = ren(st), b = ren(ku.firstChild);
        var stMat = el.querySelector('.kw-kundeside .opg-mat-ned'), kuMat = ku.querySelector('.mat');
        tjek(ren(stMat) === ren(kuMat), 'side ' + t + ': »Materialer« under knaprækken er ikke ens i Studio og hos kunden (Studio »' + ren(stMat).slice(0, 60) + '« · kunden »' + ren(kuMat).slice(0, 60) + '«)');
        if (kuMat && ren(kuMat)) { var stKnR = stKn && stKn.getBoundingClientRect(), stMatR = stMat && stMat.getBoundingClientRect(); tjek(!!(stKnR && stMatR && stMatR.top >= stKnR.bottom - 1), 'side ' + t + ': »Materialer« står ikke under knaprækken i Studio (MATERIALERNED)'); }
        tjek(!!st && a === b, 'side ' + t + ': Studios tekst er ikke kundens' + (st ? (function () { var i = 0; while (i < a.length && a[i] === b[i]) i++; return ' (fra tegn ' + i + ': Studio »' + a.slice(Math.max(0, i - 20), i + 50) + '« · kunden »' + b.slice(Math.max(0, i - 20), i + 50) + '«)'; })() : ' (ingen kundeflise i Studio)'));
        tjek(knp(stKn) === knp(ku.querySelector('.kn')), 'side ' + t + ': Studios knapper er ikke kundens (' + knp(stKn) + ' · ' + knp(ku.querySelector('.kn')) + ')');
        tjek(!el.querySelector('.kw-kunde'), 'side ' + t + ': Studio viser stadig de opdigtede knapper');
        if (t === NK) tjek(!!el.querySelector('.kw-kundeside .kok-kal .kok-dag[data-d="' + rdPlus(rdIdag(), -1) + '"]'), 'Studios sidste side i 2.3 viser ikke kalenderen med dagen (FEJL 14/12: med KT_VEJL2 stod vejledningen der)');
        tjek(!el.querySelector('.kw-hd'), 'side ' + (t + 1) + ': Studio har stadig sin egen række over forhåndsvisningen');
        Array.prototype.forEach.call(el.querySelectorAll('.kok-dh .uge-dn'), function (d) { var tx = String(d.innerText || '').trim(); tjek(!/^[A-ZÆØÅ]{2,}$/.test(tx), 'side ' + (t + 1) + ': datohovedet »' + tx + '« står med versaler i Studio'); });
        await new Promise(function (r) { setTimeout(r, 600); });
        Array.prototype.forEach.call(el.querySelectorAll('.kw-kundeside .kok-faner'), function (f) { if (f.clientWidth) tjek(f.scrollWidth <= f.clientWidth + 1, 'side ' + (t + 1) + ': eksemplets datofaner er skåret af i Studio (' + f.scrollWidth + ' > ' + f.clientWidth + ')'); });
        Array.prototype.forEach.call(el.querySelectorAll('.kw-kundeside .lk-oev-kn'), function (kn) { var b = Array.prototype.filter.call(kn.querySelectorAll('.lk-pil'), function (x) { return x.getBoundingClientRect().width > 0; }), vi = b[b.length - 1]; if (vi && b.length > 1 && !/kn-lang/.test(vi.className)) { var paa = b.filter(function (x) { return Math.abs(x.getBoundingClientRect().top - vi.getBoundingClientRect().top) < 4; }).length; if (innerWidth < 768) tjek(paa === 1, 'side ' + (t + 1) + ': »' + vi.textContent.trim() + '« deler linje med en anden knap i Studio (Ida 14/12: på telefonen brede og over hinanden)'); else tjek(paa > 1, 'side ' + (t + 1) + ': »' + vi.textContent.trim() + '« står alene på sin linje i Studio'); } });
        Array.prototype.forEach.call(el.querySelectorAll('.kok-fl .kok-t'), function (x) { if (!x.clientWidth) return; var c9 = getComputedStyle(x), lh9 = parseFloat(c9.lineHeight), r9 = x.getBoundingClientRect(), f9 = x.closest('.kok-fl').getBoundingClientRect(), vis9 = Math.min(r9.bottom, f9.bottom - 1) - r9.top;
          tjek(Math.abs(parseFloat(c9.fontSize) - 12) < 0.3, 'side ' + (t + 1) + ': teksten »' + x.textContent.trim() + '« er ' + c9.fontSize + ' i Studio (skal 12 px som eksemplet)');
          tjek((x.scrollWidth <= x.clientWidth + 1 || c9.textOverflow === 'ellipsis') && (x.scrollHeight <= x.clientHeight + 1 || (c9.webkitLineClamp && c9.webkitLineClamp !== 'none') || c9.textOverflow === 'ellipsis') && r9.right <= f9.right + 0.5, 'side ' + (t + 1) + ': teksten »' + x.textContent.trim() + '« er skåret af uden »…« i Studio');
          tjek(Math.abs(vis9 - Math.round(vis9 / lh9) * lh9) < 1.5, 'side ' + (t + 1) + ': teksten »' + x.textContent.trim() + '« er skåret over midt i en linje i Studio'); });   /* Ida 14/12 (senere): én størrelse, hele linjer, for lang tekst slutter med »…« — vælter »ingen tekst skåret af« */
        tjek(!Array.prototype.some.call(el.querySelectorAll('.kok-flise-eks .kok-fl .kok-tid'), function (x) { return x.getBoundingClientRect().height > 0; }), 'side ' + (t + 1) + ': eksemplets fliser viser klokkeslæt i Studio');
        if (t === 1) tjek(!el.querySelector('.kok-eks-baand'), 'side 1 viser også eksemplet — kunden ser det først på side 2');
        if (t === 2) { var bd = el.querySelector('.kok-eks-baand'), cs = bd ? getComputedStyle(bd) : {};
          tjek(!!bd && /^Eksempel på et kontoudtog$/.test(String(bd.textContent || '').trim()), 'bjælken siger ikke »Eksempel på et kontoudtog« (' + (bd ? bd.textContent : 'ingen bjælke') + ')');
          tjek(bd && cs.textTransform === 'none', 'bjælken står med versaler');
          tjek(bd && !!bd.querySelector('[contenteditable="true"]'), 'bjælken kan ikke rettes i Studio');
          tjek(!!(el.querySelector('.kok-eks-ind [contenteditable="true"]')), 'eksemplets aktiviteter kan ikke rettes i Studio (Ida 15/12: »sørg for at jeg kan rette i alt tekst for pokker!!«)'); }
      }
    } finally { box.remove(); KT_TRIN = glTr; KURSUS_SVAR = glSv; mm.lektioner[0].titel = glT; try { oevelserFlet(); } catch (e) {} }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOKUNDE FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOKUNDE FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE STUDIOKUNDE OK ' + innerWidth + ': Studio viser 2.3 side for side som kunden (' + n + ' tjek)');
})();
