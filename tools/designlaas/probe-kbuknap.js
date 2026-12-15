/* KBUKNAP (Le Chef 15/12 for Ida — Idas regel 14/12: »Sådan ser kunden det« kun, hvis målt mod kunden): Studios forhåndsvisning har PRÆCIS kundens knaprække på hver side af hver opgave
   (»Gem ændringer« og »Marker opgave som færdig« med). For hver lektion med en opgave i Modul 1 og 2: kundens sider (forside → sidste side, med tekst i hvert felt, så »Videre« kan trykkes)
   og Studios sider (wySide 0 … uden »gennemført«) sammenlignes side for side på knappernes tekster i rækkefølge. M2X tændt som i koden; prøvedata i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    var glSvar = JSON.stringify(KURSUS_SVAR);
    var TT = ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); }); TT.forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; }); mm.lektioner.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var leks = [].concat.apply([], KURSUS_MODULER.map(function (m) { return m.lektioner || []; })).filter(function (l) { try { return Array.isArray(l.ovelse) && l.ovelse.length && String(l.id) !== '0-1' && !mgErGentagelig(l.id); } catch (e) { return false; } });
    leks.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var raekke = function (rod) { var r = rod && rod.querySelector('.lk-oev-kn, .kw-kunde'); return r ? [].map.call(r.querySelectorAll('button, .kw-kn, .kw-1kn, [role="button"]'), function (b) { return ren(b.textContent); }).filter(Boolean).join(' · ') : '(ingen)'; };
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    var maal = async function (l) {
      var nr = (function () { try { return 'Opgave ' + opgNr(l.id); } catch (e) { return l.id; } })() + ' (' + l.id + ')';
      /* Studio */
      var st = []; KBU.lekId = l.id; KBU.oev = null;
      for (var w = 0; w < 14; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w) break; var e = document.getElementById('kbuOpg'); st.push(raekke(e.querySelector('.kw-kundeside') || e)); }
      st = st.slice(0, -1);   /* uden »gennemført« */
      /* kunden: fra forsiden, tekst i hvert felt, Videre til sidste side */
      try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {}   /* ingen kladde fra forrige opgave (2.3's dag må ikke følge med til 2.4) */
      /* kunden får de samme svar, som Studios forhåndsvisning viser (kbuRdEksempel: 2.3's aktiviteter, 2.4's farver …), men intet i selve opgaven, så den åbner på forsiden */
      KURSUS_SVAR = JSON.parse(glSvar); try { var eks = kbuRdEksempel(); Object.keys(eks).forEach(function (k) { if (String(k) !== String(l.id)) KURSUS_SVAR[k] = eks[k]; }); } catch (e) {}
      var ku = []; delete KURSUS_SVAR[l.id]; try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {}
      try { lekOevFortsaet(l.id); } catch (e) {} await V(900);
      for (var s = 0; s < 14; s++) {
        var pl = document.getElementById('lekOevPlads'); if (!pl) break;
        ku.push(raekke(pl.parentNode));
        [].forEach.call(pl.querySelectorAll('textarea, input[type="text"]'), function (t) { if (!t.value) { t.value = 'Prøvetekst'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        /* videre som kunden: den røde knap, der ikke afslutter (»Videre«, »Start opgaven«); har siden ingen, tilføjer kunden sin første dag (2.3's kalender) */
        var vb = [].find.call(document.querySelectorAll('.lk-oev-kn button.roed, .lk-oev-kn .lk-pil.roed'), function (x) { return x.getAttribute('data-ov') !== 'done' && x.getBoundingClientRect().height > 0 && !x.closest('#kbuOpg'); });   /* kun kundens knapper — Studios kasse har også en rød (afrundingen 15/12) */
        if (vb) { vb.click(); await V(700); continue; }
        if ([].some.call(document.querySelectorAll('.lk-oev-kn [data-ov="done"]'), function (x) { return !x.closest('#kbuOpg'); })) break;   /* sidste side */
        var fi = document.getElementById('ktDatoInp'); if (!fi || ku.length > 6) break;
        try { KT_VAELG = 'ny'; fi.setAttribute('data-skift', 'ny'); fi.value = rdPlus(rdIdag(), -1); fi.dispatchEvent(new Event('input', { bubbles: true })); fi.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
        await V(900); try { datoArkLuk(); } catch (e) {} await V(300);
        var pl2 = document.getElementById('lekOevPlads'); if (!pl2 || raekke(pl2.parentNode) === ku[ku.length - 1] && !pl2.querySelector('.kok-kal, .kok-dag')) break;
      }
      if (!st.length) return;
      tjek(ku.length === st.length, nr + ': kunden har ' + ku.length + ' sider, Studio viser ' + st.length);
      for (var i = 0; i < Math.min(ku.length, st.length); i++) tjek(ku[i] === st[i], nr + ' side ' + (i + 1) + ': Studio viser »' + st[i] + '«, kunden ser »' + ku[i] + '«');
    };
    for (var li = 0; li < leks.length; li++) await maal(leks[li]);
    /* anden runde: 2.7 og 2.8 (Modul 2's titler: synlig, usynlig, vedantager, kontrol) */
    ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; }); oevelserFlet();
    var ekstra = ['vedantager', 'kontrol'].map(function (t) { return rdLek(t); }).filter(Boolean); tjek(ekstra.length === 2, 'fandt ikke 2.7 og 2.8');
    for (var ei = 0; ei < ekstra.length; ei++) await maal(ekstra[ei]);
    box.remove(); KURSUS_SVAR = JSON.parse(glSvar); KBU.oev = null; try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  fejl.forEach(function (x) { console.log('SELE KBUKNAP FEJL ' + B + ': ' + x); });
  console.log(fejl.length ? 'SELE KBUKNAP FEJL ' + B + ' (' + fejl.length + ' fund)' : 'SELE KBUKNAP OK ' + B + ' (' + n + ' tjek)');
})();
