/* RUNDVST (Ida 15/12 via Le Chef: »… opretter rundvisning 1 og rundvisning 2, så jeg kan selv rette i teksterne i selve Content Studio, og når jeg klikker udgive, at de så bliver tilpasset«).
   A · slukket: kunden ser kodens ord, og Studio har ingen rækker. B · Studio: hvert trin står som kunden ser det (samme tekst, samme rækkefølge), og hver tekst har en blyant med kodens ord.
   C · det, Ida har udgivet, står hos kunden; en tom tekst viser kundens nuværende tekst, aldrig en pladsholder. D · en rettelse lander i kladden, og kodens ord igen = ingen ændring. Intet gemmes (sb = null). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var tekst = function (h) { var d = document.createElement('div'); d.innerHTML = h; return ren(d.textContent); };
  /* BLYANTEN SES (Le Chef 16/12: »Rundvisning 2 har kun blyant på Næste«, og »Start rundvisningen« havde ingen): hver tekst har en blyant, der kan ses mod sin flade — rød blyant på rød flade tæller som ingen.
     MÆRKE OG TAL (Le Chef 16/12, 1440: »1 af 8« stod klemt ind under den stiplede ramme om »Rundvisning«): mærket og »x af n« står på samme linje uden overlap. */
  var flade = function (e, rod) { for (var x = e.parentElement; x && x !== rod.parentElement; x = x.parentElement) { var m = getComputedStyle(x).backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m || (m[4] !== undefined && +m[4] < 0.5)) continue; return (+m[1] > 200 && +m[2] < 120 && +m[3] < 120) ? 'roed' : 'lys'; } return 'lys'; };
  var blyant = function (f, rod, hvad) { var bi = getComputedStyle(f).backgroundImage || ''; if (!/svg/.test(bi)) { tjek(false, hvad + ': »' + f.getAttribute('data-k') + '« har ingen blyant'); return; } n++; var hvid = /%23FFFFFF|%23fff(?![0-9a-f])/i.test(bi), fl = flade(f, rod); tjek(fl === 'roed' ? hvid : !hvid, hvad + ': blyanten ved »' + f.getAttribute('data-k') + '« kan ikke ses (' + (hvid ? 'hvid' : 'rød') + ' blyant på ' + (fl === 'roed' ? 'rød' : 'lys') + ' flade)'); };
  var maerke = function (rod, hvad) { var l = rod.querySelector('.tfl-bar-l'); if (!l) return; var e = l.querySelector('.tur-ret'); if (!e) { tjek(false, hvad + ': mærket »Rundvisning« har ingen blyant'); return; } var r = document.createRange(); r.selectNodeContents(l); var ls = [].slice.call(r.getClientRects()).filter(function (q) { return q.width > 0.5; }), eb = e.getBoundingClientRect(), top = Math.min.apply(null, ls.map(function (q) { return Math.round(q.top); })), bund = Math.max.apply(null, ls.map(function (q) { return Math.round(q.bottom); }));
    tjek(bund - top <= eb.height + 8, hvad + ': »' + ren(l.textContent) + '« står på ' + Math.round((bund - top) / Math.max(1, eb.height)) + ' linjer (' + (bund - top) + ' px høj, mærket ' + Math.round(eb.height) + ' px) — tallet står under mærkets ramme');
    var tn = null; for (var c = e.nextSibling; c; c = c.nextSibling) if (c.nodeType === 3 && /\d/.test(c.nodeValue)) { tn = c; break; }
    if (!tn) { tjek(false, hvad + ': tallet »x af n« står ikke efter mærket'); return; }
    var r2 = document.createRange(), i0 = tn.nodeValue.search(/\d/); r2.setStart(tn, i0); r2.setEnd(tn, i0 + 1); var tb = r2.getBoundingClientRect(), off = parseFloat(getComputedStyle(e).outlineOffset) || 0, ow = parseFloat(getComputedStyle(e).outlineWidth) || 0;
    tjek(tb.left - (eb.right + off + ow) >= 4, hvad + ': tallet står ' + Math.round(tb.left - (eb.right + off + ow)) + ' px fra mærkets stiplede ramme (mindst 4 px luft)'); };
  try {
    await V(3000); try { sb = null; } catch (e) {} var glR = renderKlipperum; renderKlipperum = function () {};
    var AF = typeof RUNDV_STUDIO_TIL !== 'undefined' ? RUNDV_STUDIO_TIL : null; tjek(AF === true, 'kontakten RUNDV_STUDIO_TIL findes ikke eller er ikke tændt (Idas »Ja, læg det ud« 16/12)'); RUNDV_STUDIO_TIL = false;   /* A måles stadig: slukket ser kunden kodens ord */
    if (typeof turFlStopsAlle !== 'function' || typeof turStHtml !== 'function') throw new Error('rundvisningerne kan ikke rettes i Studio (turFlStopsAlle/turStHtml findes ikke)');
    var S = turFlStopsAlle(), KODE = ['Velkommen', 'Det her er dit Content Studio', 'Start rundvisningen', 'Forløbet', (mredTaendt() ? 'Mine redskaber' : 'Værktøjskassen'), 'Fastgør menuen', 'Indbakken', 'Profil', 'Meld en fejl', 'Din første lektion venter.', 'Der åbner et nyt modul hver 7. dag.', 'Min notesbog og Mine redskaber med det, du bygger undervejs, finder du her under Profil.', 'Gå til lektion', 'Næste', 'Tilbage', 'Spring over'];
    /* A · slukket */
    TUR_UDGIVET = { forside: { t_forloeb: 'PRØVE titel' } }; KLIP_ER_IDA = true;
    var alt = S.map(function (s, i) { return tekst(turFlHtml(i, S)); }).join(' | ');
    KODE.forEach(function (k) { tjek(alt.indexOf(k) > -1, 'slukket: kunden ser ikke kodens »' + k + '«'); }); tjek(alt.indexOf('PRØVE') < 0, 'slukket: kunden ser en udgivet tekst');
    tjek(bf3TurRkHtml() === '', 'slukket: Studio viser rækkerne');
    tjek(alt.indexOf('Rigtig god fornøjelse') < 0, 'slukket: Forsidens rundvisning siger »Rigtig god fornøjelse« — kun lektionssidens sidste trin må (Le Chef 16/12, RUNDVISMAX)');
    /* B · Studio, tændt */
    RUNDV_STUDIO_TIL = true; TUR_UDGIVET = {}; TUR_ST.forside = { pub: {}, kladde: null, hentet: true }; BF3_TUR_AABEN = null;
    var rk = bf3TurRkHtml(); BF3_TUR_AABEN = 'forside'; tjek(/id="turSt"/.test(bf3TurRkHtml()), 'et tryk på rækken folder ikke rundvisningen ud på stedet'); tjek(/Rundvisning 1 · Forsiden/.test(tekst(rk)), 'Studio har ingen række »Rundvisning 1 · Forsiden«');
    var box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;background:#fff'; document.body.appendChild(box);
    var noegler = {}, sider = turStSider('forside'); tjek(sider.length === S.length && S.length >= 8, 'Studio har ' + sider.length + ' sider, rundvisningen har ' + S.length + ' trin');
    for (var i = 0; i < sider.length; i++) {
      TUR_ST_SIDE = i; box.innerHTML = turStHtml(); turStEfter();
      var kun = document.getElementById('turStKunde'), fl = [].slice.call(kun.querySelectorAll('.tur-ret'));
      tjek(/Side \d+ af \d+/.test(ren((box.querySelector('.kw-blad') || {}).textContent)) && ren(box.querySelector('.kw-blad').textContent).indexOf('Side ' + (i + 1) + ' af ' + S.length) === 0, 'side ' + (i + 1) + ': »Side x af n« passer ikke');
      tjek(fl.length >= 2, 'side ' + (i + 1) + ': kun ' + fl.length + ' blyanter (overskrift, brødtekst og knapper)');
      tjek(!/⁘/.test(kun.textContent), 'side ' + (i + 1) + ': et mærke står som rå tekst');
      fl.forEach(function (f) { noegler[f.getAttribute('data-k')] = 1; tjek(f.getAttribute('contenteditable') === 'true' && ren(f.textContent) === ren(turHtmlTekst(TUR_STD.forside[f.getAttribute('data-k')])), 'side ' + (i + 1) + ': blyanten ved »' + f.getAttribute('data-k') + '« viser ikke kodens ord'); });
      tjek(ren(kun.textContent).replace(/\s/g, '') === tekst(turFlHtml(i, S)).replace(/\s/g, ''), 'side ' + (i + 1) + ': Studio viser ikke det samme som kunden (»' + ren(kun.textContent).slice(0, 60) + '« · kunden »' + tekst(turFlHtml(i, S)).slice(0, 60) + '«)');
      tjek(!!kun.querySelector('.tfl'), 'side ' + (i + 1) + ': kundens flise står ikke i Studio');
      fl.forEach(function (f) { blyant(f, kun, 'Rundvisning 1 side ' + (i + 1)); }); maerke(kun, 'Rundvisning 1 side ' + (i + 1));
    }
    Object.keys(TUR_STD.forside || {}).forEach(function (k) { tjek(!!noegler[k], 'teksten »' + k + '« har ingen blyant i Studio'); });
    ['velk_t', 'velk_x', 'kn_start', 't_forloeb', (mredTaendt() ? 'x_mineredskaber' : 'x_vaerktoej'), 'kn_naeste', 'kn_tilbage', 'kn_spring', 'kn_slut', 't_slut', 'x_slut', 'x_forloeb', 't_profil_tlf', 'x_profil_tlf'].forEach(function (k) { tjek(!!noegler[k], '»' + k + '« mangler en blyant'); });
    /* D · en rettelse */
    TUR_ST_SIDE = 1; box.innerHTML = turStHtml(); turStEfter(); var f1 = document.querySelector('#turStKunde .tur-ret[data-k="t_forloeb"]');
    if (f1) { f1.textContent = 'Dit forløb'; turStFelt(f1); tjek(TUR_ST.forside.kladde && TUR_ST.forside.kladde.t_forloeb === 'Dit forløb' && turStAendret('forside'), 'en rettelse lander ikke i kladden'); }
    else tjek(false, 'blyanten ved »Forløbet« findes ikke');
    box.innerHTML = turStHtml(); turStEfter(); var f2 = document.querySelector('#turStKunde .tur-ret[data-k="t_forloeb"]'); tjek(f2 && ren(f2.textContent) === 'Dit forløb', 'Studio viser ikke kladdens tekst');
    if (f2) { f2.textContent = 'Forløbet'; turStFelt(f2); tjek(!('t_forloeb' in (TUR_ST.forside.kladde || {})), 'kodens ord igen giver stadig en ændring'); }
    /* C · kunden */
    TUR_UDGIVET = { forside: { t_forloeb: 'PRØVE titel', x_forloeb: 'Linje 1\n\nLinje 2', kn_naeste: '' } };
    var h1 = turFlHtml(1, S); tjek(tekst(h1).indexOf('PRØVE titel') > -1 && /Linje 1<br><br>Linje 2/.test(h1), 'det udgivne står ikke hos kunden');
    tjek(tekst(h1).indexOf('Næste') > -1 && !/Pladsholder/i.test(h1), 'en tom tekst viser ikke kundens nuværende tekst');
    TUR_UDGIVET = { forside: { x_forloeb: '<script>x</script>' } }; tjek(turFlHtml(1, S).indexOf('<script>') < 0, 'Idas tekst indsættes uden at blive renset');
    /* E · RUNDVISNING 2 (Mit forløb): hvert trin som kunden ser det, hver tekst i FT_TEKST har en blyant, det udgivne står hos kunden (escaped, linjeskift), og ord, rundvisningen skal have, kan ikke skrives væk */
    if (typeof FT_TEKST !== 'object' || typeof ftHtml !== 'function') tjek(false, 'Rundvisning 2 findes ikke (FT_TEKST/ftHtml)');
    else {
      TUR_UDGIVET = {}; TUR_ST.forloeb = { pub: {}, kladde: null, hentet: true }; BF3_TUR_AABEN = null;
      tjek(/Rundvisning 2 · Mit forløb/.test(tekst(bf3TurRkHtml())), 'Studio har ingen række »Rundvisning 2 · Mit forløb«');
      BF3_TUR_AABEN = 'forloeb'; var S2 = turStFtTrin(), s2 = turStSider('forloeb'), ng2 = {};
      tjek(s2.length === S2.length && S2.length >= 6, 'Rundvisning 2 har ' + s2.length + ' sider i Studio');
      for (var j = 0; j < s2.length; j++) {
        TUR_ST_SIDE = j; box.innerHTML = turStHtml(); turStEfter();
        var k2 = document.getElementById('turStKunde'), f2s = k2 ? [].slice.call(k2.querySelectorAll('.tur-ret')) : [];
        tjek(k2 && !!k2.querySelector('.tfl'), 'Rundvisning 2 side ' + (j + 1) + ': kundens flise står ikke i Studio');
        tjek(k2 && !/⁘/.test(k2.textContent), 'Rundvisning 2 side ' + (j + 1) + ': et mærke står som rå tekst');
        if (k2) { f2s.forEach(function (f) { blyant(f, k2, 'Rundvisning 2 side ' + (j + 1)); }); maerke(k2, 'Rundvisning 2 side ' + (j + 1)); }
        f2s.forEach(function (f) { ng2[f.getAttribute('data-k')] = 1; tjek(ren(f.textContent) === ren(turHtmlTekst(FT_TEKST[f.getAttribute('data-k')])), 'Rundvisning 2 side ' + (j + 1) + ': blyanten ved »' + f.getAttribute('data-k') + '« viser ikke kodens ord'); });
        var ku2 = tekst(ftHtml(j, turStFtTrin())); tjek(k2 && ren(k2.textContent).replace(/\s/g, '') === ku2.replace(/\s/g, ''), 'Rundvisning 2 side ' + (j + 1) + ': Studio viser ikke det samme som kunden (»' + (k2 ? ren(k2.textContent).slice(0, 60) : '') + '« · kunden »' + ku2.slice(0, 60) + '«)');
      }
      Object.keys(FT_TEKST).forEach(function (k) { tjek(!!ng2[k], 'Rundvisning 2: teksten »' + k + '« har ingen blyant i Studio'); });
      /* låste ord */
      /* INTET MENUTRIN I LEKTIONEN (Le Chef 16/12, ingen gentagelse — vælter »titlen på sidste trin er menupunktets navn« fra 15/12, for trinnet findes ikke længere): ingen side i Rundvisning 2 er et menutrin,
         noterne nævnes kun som Min notesbog de tre steder, og »Rigtig god fornøjelse« står kun på de sider, der er sidste trin */
      tjek(!S2.some(function (s) { return /^(Mine redskaber|Værktøjskassen)$/.test(ren(tekst(s.t))); }), 'Rundvisning 2 har et menutrin i Studio');
      ['t2_noter_notesbog', 't2_noter_notesbog_profil', 't2_noter_notesbog_mere', 'slut_hilsen'].forEach(function (k) { tjek(!!ng2[k], 'Rundvisning 2: »' + k + '« mangler en blyant'); });
      S2.forEach(function (s, i) { tjek(/Rigtig god fornøjelse/.test(tekst(s.x)) === !!s.slut, 'Rundvisning 2 side ' + (i + 1) + ': »Rigtig god fornøjelse« står ' + (s.slut ? 'ikke på et sidste trin' : 'på et trin, der ikke er det sidste')); });
      TUR_ST_SIDE = 1; box.innerHTML = turStHtml(); turStEfter(); var t2 = document.querySelector('#turStKunde .tur-ret[data-k="t2_tekst"]');
      if (t2) { t2.textContent = 'Skriv her.'; turStFelt(t2); tjek(!('t2_tekst' in (TUR_ST.forloeb.kladde || {})), 'noter-trinnet kan gemmes uden »mikrofonen«');
        box.innerHTML = turStHtml(); turStEfter(); t2 = document.querySelector('#turStKunde .tur-ret[data-k="t2_tekst"]'); t2.textContent = 'Skriv her. Tryk på mikrofonen.'; turStFelt(t2); tjek(TUR_ST.forloeb.kladde && TUR_ST.forloeb.kladde.t2_tekst === 'Skriv her. Tryk på mikrofonen.', 'en tilladt rettelse i Rundvisning 2 lander ikke i kladden'); } else tjek(false, 'blyanten ved »Skriv noter« findes ikke');
      /* kunden */
      TUR_UDGIVET = { forloeb: { t1_titel: 'PRØVE & titel', t1_tekst: 'Linje 1\nLinje 2', t3_tekst: '<script>x</script>' } };
      tjek(ftT('t1_titel') === 'PRØVE &amp; titel', 'Rundvisning 2: det udgivne står ikke hos kunden, eller det escapes to gange (»' + ftT('t1_titel') + '«)');
      tjek(ftT('t1_tekst') === 'Linje 1<br>Linje 2', 'Rundvisning 2: linjeskift kommer ikke med hos kunden');
      tjek(ftT('t3_tekst').indexOf('<script>') < 0, 'Rundvisning 2: Idas tekst indsættes uden at blive renset');
      tjek(ftT('knap_naeste') === 'Næste', 'Rundvisning 2: en tom tekst viser ikke kodens ord');
      RUNDV_STUDIO_TIL = false; tjek(ftT('t1_titel') === FT_TEKST.t1_titel, 'Rundvisning 2 slukket: kunden ser en udgivet tekst'); RUNDV_STUDIO_TIL = true;
    }
    box.remove(); RUNDV_STUDIO_TIL = AF; TUR_UDGIVET = {}; BF3_TUR_AABEN = null; renderKlipperum = glR;
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE RUNDVST FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE RUNDVST FEJL ' + f; }).join(' | ') : 'SELE RUNDVST OK ' + B + ' (' + n + ' tjek)');
})();
