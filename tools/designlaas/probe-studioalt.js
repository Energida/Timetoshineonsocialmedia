/* STUDIO VISER OG RETTER ALT I 2.3–2.8 (Ida 10/12: »Vil du ikke sørge for jeg kan ændre i alt ift opgaverne=? og se eksemplerne mm!!« · 2.4: »dette kan jeg jo heller ikke se i energida studio« ·
   2.5: »det er virkelig problematisk at jeg ikke kan ændre i denne tekst! altså under overskriften!!!« · »Når opgaven er gennemført«: »jeg skal også kunne ændre i dette!«).
   A · Studio står aldrig med »Dit kontoudtog er tomt endnu« i stedet for eksemplet (blokken .kw-tom under eksemplet, hvor Ida retter den tekst, tæller ikke, 14/12), heller ikke når Ida selv har en tom kladde eller opgaven åben · B · hver tekst fra kilden er et felt, Ida kan rette ·
   C · eksemplet har en rød aktivitet (2.6), en tanke (2.5, 2.7) og tre farvede aktiviteter (2.4) · D · »Godt gået« og »Dine svar er gemt.« rettes i Studio og står rettet hos kunden. */
(async function () {
  var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var brug = function (h) { ll.forEach(function (x, i) { x.titel = glT[i]; }); h.forEach(function (t, i) { ll[i].titel = TT[t]; }); oevelserFlet(); };
    var glSvar = JSON.stringify(KURSUS_SVAR || {}), glOv = (typeof OVELSE !== 'undefined') ? OVELSE : null, glKl = OVELSE_KLADDE, glLek = LEK_OEV, glPop = {};
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;opacity:0'; document.body.appendChild(box);
    var studio = function (l, side) { KBU.lekId = l.id; KBU.oev = null; KBU.pop = null; KBU.wySide = (side || 0) + 1; kbuOpgTegn();   /* side 1 i Studio er forsiden (14/12) */ return document.getElementById('kbuOpg'); };
    /* 14/12: Studio viser kundens sider hver for sig (Ida: »ser ikke præcis hvordan kunden ser det«) — hver tekst skal kunne rettes på en af siderne, så alle opgavens sider samles her */
    var alle = function (l) { var it = (l.ovelse || []).find(function (x) { return x && typeof x === 'object' && x.type; }) || {}, P = typeof kbuRdKundeSider === 'function' ? kbuRdKundeSider(it) : 1, k = document.createElement('div');
      for (var i = 0; i < P; i++) { var e = studio(l, i), d = document.createElement('div'); d.innerHTML = e.innerHTML; k.appendChild(d); } box.appendChild(k); return k; };
    try {
      var hold = [['synlig', 'farve', 'usynlig', 'aendre'], ['vedantager', 'kontrol', 'synlig', 'usynlig']];
      for (var hi = 0; hi < hold.length; hi++) { brug(hold[hi]);
        /* Idas egen tilstand: tom kladde og den tomme 2.3 åben (sådan stod Studio som »tomt endnu« for hende) */
        var ls = rdLek('synlig'), tom = {}; tom[ovNoegle(ls, 0)] = JSON.stringify({ dage: [], p: [] });
        OVELSE_KLADDE = {}; OVELSE_KLADDE[ls.id] = tom; OVELSE = { id: ls.id, svar: Object.assign({}, tom) }; KURSUS_SVAR = {};
        hold[hi].forEach(function (t) { if ((t === 'synlig' || t === 'usynlig') && hi) return; var l = rdLek(t); if (!l) { fejl.push(t + ': lektionen findes ikke'); return; }
          var el = alle(l), html = (function () { var k = el.cloneNode(true); Array.prototype.forEach.call(k.querySelectorAll('.kw-tom'), function (x) { x.remove(); }); return k.innerHTML; })(), nr = t + ' (' + lekVisNr(l.id) + ')';
          /* A */ tjek(html.indexOf('tomt endnu') < 0, nr + ': Studio viser »Dit kontoudtog er tomt endnu« i stedet for eksemplet');
          var M2XA = typeof m2xTil === 'function' && m2xTil() && M2X_TYPER.indexOf(t) > -1;   /* 15/12 · M2X tændt: B og »teksten under overskriften« for 2.5–2.8 måles af STUDIOM2X side for side, tilstand for tilstand; eksemplet (C) måles her i det nye layout */
          if (!M2XA) {
          /* B */ var felter = [].map.call(el.querySelectorAll('.kw-1til1 [contenteditable="true"][data-felt]'), function (e) { return e.getAttribute('data-felt'); });
          (RD_TEKST[t] || []).forEach(function (e) { if (!rdTStd(t, e[0]) || /^eks_a\d/.test(e[0])) return;   /* 2.3's eksempeldag: én dag ad gangen på telefonen — måles af M2BLYANT */ if (t === 'synlig' && e[0] === 'ph_akt' && typeof aktTil === 'function' && aktTil()) { tjek(!document.querySelector('#lekOevPlads .kok-klar textarea'), nr + ': det frie felt i timen står hos kunden, selv om aktivitetsvalget erstatter det'); return; }   /* 14/12: med aktivitetsvalget tændt findes feltet ikke længere — dets pladsholder har intet sted i Studio */ tjek(felter.indexOf('ret_' + e[0]) > -1, nr + ': »' + e[1] + '« (' + e[0] + ') kan ikke rettes i Studio'); });
          var ind = el.querySelector('.kw-1til1 [data-felt="ret_ind"]'); tjek(!!ind && ind.getAttribute('contenteditable') === 'true', nr + ': teksten under overskriften kan ikke rettes');
          }
          /* C */ var tx = el.innerText || el.textContent;
          if (t === 'farve') tjek(el.querySelectorAll('.kw-1til1 ' + (typeof k24Til === 'function' && k24Til() ? '.k24-flise .kok-fl' : '.rd-fpost')).length >= 3 && /Stod i butikken/.test(tx), nr + ': eksemplet viser ikke aktiviteterne fra kontoudtoget');   /* 14/12: med 2.4 tændt står eksemplet som 2.3's kalender */
          if (M2XA) {
            if (t === 'usynlig') tjek(!!el.querySelector('.kw-1til1 [data-felt="ret_refl"]'), nr + ': Idas tekst til refleksionen kan ikke skrives i Studio');
            if (t === 'aendre') { var e1 = el.querySelector('.kw-1til1 .m2x-kal .kok-fl[data-id="e1"]'); tjek(!!e1 && getComputedStyle(e1).backgroundColor === 'rgb(252, 36, 4)', nr + ': eksemplet har ingen rød aktivitet at vælge'); tjek([].some.call(el.querySelectorAll('.kw-1til1 .m2x-ref .m2x-fl'), function (c) { return /Stod i butikken/.test(c.textContent); }), nr + ': eksemplets valgte røde aktivitet står ikke øverst som hos kunden'); }
            if (t === 'vedantager' || t === 'kontrol') { tjek(!/Bekymring om regnskabet/.test(tx) && !el.querySelector('.kw-1til1 .m2x-v, .kw-1til1 .m2x-ref .m2x-fl'), nr + ': Studio viser en konkret tanke (Ida 15/12 08.1x: »så det også kun er tekst«)'); if (t === 'vedantager' && typeof m2Refl === 'function' && m2Refl(t)) tjek(!el.querySelector('.kw-1til1 [data-felt="ret_ph_tanke"]'), nr + ': feltet til tanken står stadig i Studio (Ida 17/12: 2.7 er en ren refleksion uden felt)'); else tjek(!!el.querySelector('.kw-1til1 [data-felt="ret_ph_tanke"]'), nr + ': feltet til tanken kan ikke rettes i Studio'); }
          } else {
          if (t === 'usynlig') tjek(/Bekymring om regnskabet/.test(tx), nr + ': eksemplet viser ingen tanke');
          if (t === 'aendre') tjek([].some.call(el.querySelectorAll('.kw-1til1 .rd-chip'), function (c) { return /Stod i butikken/.test(c.textContent); }), nr + ': eksemplet har ingen rød aktivitet at vælge');
          if (t === 'vedantager' || t === 'kontrol') tjek(/Bekymring om regnskabet/.test(tx), nr + ': eksemplet viser ingen tanke at vælge');
          }
          tjek(!/QA MODUL|Gåtur\b(?! med hunden)/.test(tx), nr + ': Studio viser Idas egne svar i stedet for eksemplet');
          el.remove();
        });
      }
      /* D · »Når opgaven er gennemført« */
      brug(['synlig', 'farve', 'usynlig', 'aendre']); var la = rdLek('farve'); glPop = la.popup;
      /* AFRUND 1:1 (15/12): med afrundingen tændt viser Studios sidste side i Modul 2 afrundingssiden som kunden — »gennemført« prøves med kontakten slukket (siden står stadig i Modul 1) */
      var AFG = AFRUND_TAENDT; AFRUND_TAENDT = true; try { var ea = studio(la, 99); tjek(!!ea.querySelector('.kw-kundeside > .lk-flise.lk-afrund .lof-navn') && !ea.querySelector('[onblur*="slut_titel"]'), 'AFRUND: Studios sidste side i Modul 2 viser ikke afrundingssiden som kunden');
        /* BLYANT PÅ HVER AFRUNDING (Le Chef 15/12): Studios sidste side i 2.3–2.8 har afrundingens tekst som blyant-flise (ret_afr på opgavens redskab); 2.3 med Idas ord */
        ['synlig', 'farve', 'aendre', 'usynlig', 'vedantager', 'kontrol'].forEach(function (t) { var lt = rdLek(t); if (!lt) return; var eb = studio(lt, 99), fb = eb.querySelector('.lk-afrund [data-felt="ret_afr"][contenteditable="true"]'), oi = fb && /kbuSpmDirekte\(this,(\d+),'ret_afr'\)/.exec(fb.getAttribute('onblur') || '');
          var li = kbuOpgListe() || []; tjek(!!fb && !!oi && li[+oi[1]] && li[+oi[1]].type === t, 'AFRUND ' + t + ': afrundingens tekst har ingen blyant-flise i Studio');
          if (t === 'synlig') tjek(!!fb && /Mine redskaber/.test(fb.textContent), 'AFRUND synlig: 2.3\'s afrunding står ikke med Idas ord i Studio'); }); } finally { AFRUND_TAENDT = AFG; }
      AFRUND_TAENDT = false;
      var es = studio(la, 99);   /* Studios sidste side er »gennemført« (wySide lægges på den sidste) */
      var ft = es.querySelector('[onblur*="slut_titel"]'), fg = es.querySelector('[onblur*="slut_gemt"]');
      tjek(!!ft && /Godt gået/.test(ft.textContent), '»Godt gået« kan ikke rettes i Studio');
      tjek(!!fg && /Dine svar er gemt/.test(fg.textContent), '»Dine svar er gemt.« kan ikke rettes i Studio');
      var pf = lekPopFlet({ oev: { slut_titel: 'PRØVE titel', slut_gemt: 'PRØVE gemt' } }).oev; tjek(pf.slut_titel === 'PRØVE titel' && pf.slut_gemt === 'PRØVE gemt', 'rettelsen af »Godt gået« forsvinder, når popuppen læses');
      if (ft) { var gem = []; var glPS = kbuPopSaet; kbuPopSaet = function (fn) { var p = { oev: {} }; fn(p); gem.push(p.oev); };
        try { ft.textContent = 'Flot klaret'; kbuOevMeta(ft, 'slut_titel'); } finally { kbuPopSaet = glPS; }
        tjek(gem.length && gem[0].slut_titel === 'Flot klaret', 'Studio gemmer ikke rettelsen af »Godt gået«'); }
      la.popup = { oev: { slut_titel: 'PRØVE titel', slut_gemt: 'PRØVE gemt' } };
      var lm = document.getElementById('lekMain'), egen = !lm; if (egen) { lm = document.createElement('div'); lm.id = 'lekMain'; lm.style.cssText = 'position:fixed;left:-9999px;top:0;width:390px'; document.body.appendChild(lm); }
      var glLm = lm.innerHTML;
      try { LEK_OEV = { id: la.id, trin: 'gjort' }; lekOevTegn(); var kh = lm.innerHTML;
        tjek(kh.indexOf('PRØVE titel') > -1 && kh.indexOf('PRØVE gemt') > -1, 'kunden ser ikke Idas egne ord på »gennemført«-siden');
        la.popup = {}; lekOevTegn(); kh = lm.innerHTML; tjek(kh.indexOf('Godt gået') > -1 && kh.indexOf('Dine svar er gemt.') > -1, 'uden rettelse ser kunden ikke standardordene');
      } finally { LEK_OEV = glLek; la.popup = glPop; if (egen) lm.remove(); else lm.innerHTML = glLm; AFRUND_TAENDT = AFG; }
    } finally { box.remove(); ll.forEach(function (x, i) { x.titel = glT[i]; }); KURSUS_SVAR = JSON.parse(glSvar); OVELSE = glOv; OVELSE_KLADDE = glKl; KBU.oev = null; KBU.pop = null; try { oevelserFlet(); } catch (e) {} }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOALT FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOALT FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE STUDIOALT OK ' + innerWidth + ': Studio viser eksemplet og retter hver tekst i 2.3–2.8 og på »gennemført«-siden (' + n + ' tjek)');
})();
