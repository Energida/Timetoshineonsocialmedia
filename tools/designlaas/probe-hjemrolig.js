/* HJEMROLIG · BACKSTAGES HJEM ROLIG (Ida 26/12: »mit dashboard er en tavle med en million forskellige fliser uden struktur der bare er smidt ind … Disse skal fx være øverst i højre hjørne og samles«;
   ny retning samme dag efter skitsen hjem-forslag: »Der skal stå, hvem personen var, hvad det var for en virksomhed, og hvad de lavede, og jeg vil også have klokkeslæt på, men det skal stå kun i én linje« · »To do … slet ikke, hvad du laver med de skillelinjer der« · »specielt baggrundsfarven synes jeg er lækkert«).
   Slukket (prøven slukker selv): Hjem er urørt — ingen html.hjrolig, ingen Aktivitet-flise. Tændt:
   1) ÉN hvid flise »Aktivitet« (1 px #DEDEDE + skygge) med inde lige nu + tidligere; ingen række er sin egen flise; 1 px #DEDEDE-streg mellem rækkerne; højst 5 synlige, »Vis alle N« viser resten og »Vis færre« folder igen;
   2) hver række på ÉN linje: navn · virksomhed · hvad · dato/kl. (klokkeslæt også på ældre dage); for lang tekst får »…«, intet går over flisen;
   3) 1440: Aktivitet øverst i højre spalte (flugter med venstre spaltes top), Kommende aftaler lige under, så To-do;
   4) intet indhold er væk: de samme afsnit som slukket (Aktive kunder lige nu + Tidligere aktivitet = Aktivitet);
   5) streger kun i Aktivitet: hvert to-do-punkt og hver aftale er sin egen flise; 12 px mellem fliserne i et afsnit; fliserne i en spalte er lige brede;
   6) færre fliser end slukket; 7) sidens baggrund husets lyseblå #F4F7FA; 8) intet over kanten, ingen vandret rul. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, MAAL = [], tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, pc = W >= 900, Rr = function (e) { return e.getBoundingClientRect(); };
  var syn = function (e) { var r = Rr(e); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  var hvidFl = function (e) { var cs = getComputedStyle(e); return cs.boxShadow && cs.boxShadow !== 'none' && /rgb\(255, 255, 255\)/.test(cs.backgroundColor) && !e.matches('button, input, textarea, select, .dato-flise'); };
  var c = function () { return document.getElementById('dside-overblik'); };
  var ydre = function () { var C = c(); return [].filter.call(C.querySelectorAll('*'), function (e) { if (!hvidFl(e) || !syn(e)) return false; var a = e.parentElement; while (a && a !== C) { if (hvidFl(a)) return false; a = a.parentElement; } return true; }); };
  var afd = function () { return [].filter.call(c().querySelectorAll('.bs3-ver, .lv-ver'), syn).map(function (e) { return (e.firstElementChild || e).textContent.trim(); }).filter(Boolean); };
  try {
    try { dagensKortLuk(); } catch (e) {} ['turOverlay', 'dagensKort'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    tjek(typeof HJEMROLIG_TAENDT === 'boolean' && typeof hjemRoligTil === 'function', 'kontakten HJEMROLIG_TAENDT findes ikke');
    var KOD = typeof HJEMROLIG_TAENDT === 'boolean' ? HJEMROLIG_TAENDT : false;   /* på et træ uden kontakten måles den slukkede side alligevel (afsnittene står i MAAL) */
    [['ZZMIA', 'Mia Kirk Nørgaard'], ['ZZHIN', 'Hinges Hus'], ['ZZACO', 'ACORNS.dk'], ['ZZLIN', 'Lines Blomster'], ['ZZCAM', 'Psykolog Camilla Holmgaard · Parterapi og samtaler i Midtjylland'], ['ZZFRE', 'Frederikkestorm_'], ['ZZLYK', 'Lykkes aps']].forEach(function (x) { VIRKSOMHEDSKODER[x[0]] = { virksomhed: x[1], type: 'kursus', forloeb: 'YOU GOT THIS', aktiv: true }; });
    window.indeHent = async function () { return INDE; };
    var t = function (h, m, d) { var x = new Date(); x.setHours(h, m, 0, 0); return x.getTime() - (d || 0) * 864e5; };
    var data = function () {
      INDE = { aktive: [{ kode: 'ZZHIN', navn: 'Line Hinge', t: Date.now() - 120000, hvad: 'Startede på lektion 2.3 · Det usynlige forbrug' }, { kode: 'ZZLYK', navn: 'Lykke Viborg Ustrup', t: Date.now() - 240000, hvad: 'Gav 5 stjerner på lektion 0.3 · Forløbets opbygning' }], idag: [
        { kode: 'ZZCAM', navn: 'Annette Margrethe Christiansen-Vestergaard', t: t(10, 3), hvad: 'Var inde' }, { kode: 'ZZLIN', navn: 'Line Holm', t: t(9, 12), hvad: 'Gav 5 stjerner på lektion 0.3' }, { kode: 'ZZMIA', navn: 'Mia Kirk Nørgaard', t: t(8, 32), hvad: '' },
        { kode: 'ZZACO', navn: 'Anne Keilberg', t: t(7, 55), hvad: 'Færdig med lektion 1.2' }, { kode: 'ZZHIN', navn: 'Line Hinge', t: t(16, 40, 1), hvad: 'Færdig med lektion 2.2' }, { kode: 'ZZMIA', navn: 'Mia Kirk Nørgaard', t: t(11, 5, 2), hvad: 'Startede på lektion 0.3' },
        { kode: 'ZZLIN', navn: 'Line Holm', t: t(14, 20, 2), hvad: 'Færdig med lektion 0.2' }, { kode: 'ZZACO', navn: 'Anne Keilberg', t: t(10, 15, 3), hvad: 'Startede på lektion 1.2' }, { kode: 'ZZHIN', navn: 'Line Hinge', t: t(19, 2, 3), hvad: 'Gav 4 stjerner på lektion 2.1' }, { kode: 'ZZMIA', navn: 'Mia Kirk Nørgaard', t: t(9, 45, 4), hvad: 'Var inde' }], hentet: true, fejl: false };
      INDE.seneste = INDE.aktive.concat(INDE.idag);
      var dk = function (k) { var d = new Date(); d.setDate(d.getDate() + k); return datoDK(d); };
      CRM_AFTALER = [{ id: 'hr1', dato: dk(2), tid: '09:30', titel: 'Opstartsmøde med Psykolog Camilla Holmgaard om forløbet', kode: 'ZZCAM' }, { id: 'hr2', dato: dk(3), tid: '14:00', titel: 'Opfølgning', kode: 'ZZLYK' }, { id: 'hr3', dato: dk(6), tid: '10:00', titel: 'Personale briefing', kode: 'ZZACO' }];
      try { LIVE_DATA = Object.assign({ akt: {}, lek: {}, m0: [] }, (typeof LIVE_DATA !== 'undefined' && LIVE_DATA) || {}, { hentet: Date.now(), koeb: [{ id: 'hrk1', tid: Date.now() - 3600e3, kode: 'ZZLYK', butik: 'Lykkes aps', navn: 'Lykke Viborg Ustrup', rabat: 'RINGKOBING2026', kr: 4995 }, { id: 'hrk2', tid: Date.now() - 7200e3, kode: 'ZZFRE', butik: 'Frederikkestorm_', navn: 'Frederikke Storm', rabat: '', kr: 4995 }], ga: { ok: true, lige_nu: 3, periode: { maaned: { besoeg: 412, personer: 330, rigtige: 188 } }, kilder: [{ kilde: 'google', besoeg: 160, rigtige: 81 }, { kilde: 'instagram.com', besoeg: 120, rigtige: 54 }, { kilde: '(direct)', besoeg: 70, rigtige: 31 }, { kilde: 'facebook.com', besoeg: 40, rigtige: 15 }, { kilde: 'chatgpt.com', besoeg: 9, rigtige: 7 }], sider: [], mails: [] } }); window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {}
      HAENG = [{ id: 'hrt1', t: 'Ring til Hinges Hus om rabatkoden', dato: dk(0) }, { id: 'hrt2', t: 'Send faktura til ACORNS.dk', dato: dk(0) }, { id: 'hrt3', t: 'Skriv til Lykke Viborg Ustrup om, hvordan hun kommer videre med lektion 0.3 efter jul', dato: dk(0) }];
    };
    var tegn = async function (til) {
      HJEMROLIG_TAENDT = til; HJR_AKT_AABEN = false; data(); try { hjovsCssSync(); } catch (e) {}
      visDashSide('overblik'); await V(2500); try { hjovsCssSync(); } catch (e) {} data(); try { hjTodoTegn(false); } catch (e) {}
      try { var el = document.getElementById('bsInde'); if (el) el.__indeHtml = ''; indeTegn(); } catch (e) {} try { var bb = document.getElementById('bsBesoeg'); if (bb) bb.__h = ''; hjBesoegTegn(); } catch (e) {} try { hjOvsAftalerOeverst(); } catch (e) {} await V(900);
    };
    /* SLUKKET */
    await tegn(false);
    tjek(!document.documentElement.classList.contains('hjrolig'), 'slukket: <html> har klassen hjrolig');
    tjek(!document.querySelector('#bsInde .hjr-akt'), 'slukket: Aktivitet-flisen står på Hjem');
    var flS = ydre().length, afdS = afd(); MAAL.push('fliser slukket ' + flS); MAAL.push('afsnit slukket: ' + afdS.join(' · '));
    var mik = function () { var f = [].filter.call(c().querySelectorAll('input, textarea'), function (e) { return syn(e) && /^Tilføj to-do/.test(e.placeholder || ''); })[0]; if (!f) return 'intet felt'; var w = f.closest('.sendfelt') || f.parentElement; return [].some.call(w.querySelectorAll('button, [role=button]'), function (b) { return syn(b) && /mikrofon|diktér|tal ind|indtal/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.title || '') + ' ' + b.className); }) || !!w.querySelector('.mik, [class*=mik-], [class*=-mik]:not(.hjt-felt)') ? 'ja' : 'nej'; }, mikS = mik(); MAAL.push('mikrofon i Tilføj to-do: ' + mikS);
    /* TÆNDT */
    await tegn(true);
    tjek(document.documentElement.classList.contains('hjrolig'), 'tændt: <html> mangler klassen hjrolig');
    var C = c(), ind = document.getElementById('bsInde'), akt = ind ? [].filter.call(ind.querySelectorAll('.hjr-akt'), syn) : [];
    tjek(akt.length === 1, '1) Aktivitet er ikke ÉN flise (' + akt.length + ')');
    var A = akt[0];
    if (A) {
      var cs = getComputedStyle(A);
      tjek(hvidFl(A) && cs.borderTopWidth === '1px' && cs.borderTopColor === 'rgb(222, 222, 222)', '1) Aktivitet-flisen er ikke hvid med 1 px #DEDEDE og skygge (' + cs.backgroundColor + ' · ' + cs.borderTopWidth + ' ' + cs.borderTopColor + ')');
      var v = [].filter.call(ind.querySelectorAll('.bs3-ver'), syn), vt = v.map(function (e) { return (e.firstElementChild || e).textContent.trim(); });
      tjek(vt.length === 1 && vt[0] === 'Aktivitet' && Rr(v[0]).bottom <= Rr(A).top + 1, '1) overskriften »Aktivitet« står ikke alene over flisen (' + vt.join(' · ') + ')');
      var rk = [].filter.call(A.querySelectorAll(':scope > .ind-rk'), syn), alleRk = A.querySelectorAll(':scope > .ind-rk').length;
      MAAL.push('rækker ' + rk.length + '/' + alleRk);
      tjek(rk.length >= 4 && rk.length <= 5, '1) Aktivitet viser ' + rk.length + ' rækker (højst 5)');
      tjek(alleRk === 12, '4) Aktivitet har ' + alleRk + ' rækker i alt (2 inde + 10 tidligere)');
      tjek(!rk.some(hvidFl), '1) en række i Aktivitet er sin egen flise');
      for (var i = 1; i < rk.length; i++) { var bt = getComputedStyle(rk[i]); tjek(bt.borderTopWidth === '1px' && bt.borderTopColor === 'rgb(222, 222, 222)' && Math.abs(Rr(rk[i]).top - Rr(rk[i - 1]).bottom) <= 1, '1) ingen 1 px #DEDEDE-streg mellem række ' + i + ' og ' + (i + 1) + ' (' + bt.borderTopWidth + ' ' + bt.borderTopColor + ')'); }
      rk.forEach(function (r, k) {
        var tt = r.querySelector('.hjr-t'), tid = r.querySelector('.ind-tid'), nv = r.textContent.trim().slice(0, 30);
        if (!tt || !tid) { tjek(false, '2) rækken »' + nv + '« mangler tekst eller tid'); return; }
        var l1 = r.querySelector('.hjr-l1'), l2 = r.querySelector('.hjr-l2');
        if (pc) {
          var lh = parseFloat(getComputedStyle(tt).lineHeight) || 20;
          tjek(Rr(tt).height <= lh + 2 && Math.abs(Rr(tid).top - Rr(tt).top) <= 4, '2) rækken »' + nv + '« står ikke på én linje (' + Math.round(Rr(tt).height) + ' px)');
          tjek(Rr(tid).right <= Rr(A).right - 15 && Rr(tt).left >= Rr(A).left + 15, '2) rækken »' + nv + '« står under 16 px fra flisens kant');
        } else {   /* 10) telefonen (Le Chef 26/12): linje 1 navn · virksomhed, linje 2 hvad de lavede med klokkeslættet til højre */
          if (!l1 || !l2 || !syn(l1) || !syn(l2)) { tjek(false, '10) rækken »' + nv + '« står ikke på to linjer (navn · virksomhed / hvad)'); return; }
          var h1 = parseFloat(getComputedStyle(l1).lineHeight) || 20, h2 = parseFloat(getComputedStyle(l2).lineHeight) || 18;
          tjek(Rr(l1).height <= h1 + 2 && Rr(l2).height <= h2 + 2, '10) en linje i »' + nv + '« brydes (' + Math.round(Rr(l1).height) + '/' + Math.round(Rr(l2).height) + ' px)');
          tjek(Rr(l2).top >= Rr(l1).bottom - 1, '10) »hvad« står ikke på linje 2 i »' + nv + '«');
          tjek(Math.abs((Rr(tid).top + Rr(tid).bottom) / 2 - (Rr(l2).top + Rr(l2).bottom) / 2) <= 3 && Rr(tid).left >= Rr(l2).right - 1, '10) klokkeslættet står ikke til højre på linje 2 i »' + nv + '«');
          tjek(!/lektion|Var inde|Er inde/.test(l1.textContent) && l1.querySelector('.ind-n'), '10) linje 1 er ikke kun navn · virksomhed i »' + nv + '« (' + l1.textContent.trim() + ')');
          tjek(Rr(tid).right <= Rr(A).right - 15 && Rr(l1).left >= Rr(A).left + 15 && Rr(l1).right <= Rr(A).right - 15, '10) rækken »' + nv + '« står under 16 px fra flisens kant');
        }
        /* 13) handlingen og klokkeslættet klippes aldrig; virksomheden og navnet forkortes med »…« (Le Chef 26/12) — begge bredder */
        if (!l2) tjek(false, '13) handlingen står ikke for sig i »' + nv + '« og kan klippes');
        else { var bx = pc ? Rr(tt) : Rr(A); tjek(l2.scrollWidth <= l2.clientWidth + 1 && Rr(l2).right <= bx.right + 1 && Rr(l2).right <= Rr(tid).left + 1, '13) handlingen »' + l2.textContent.trim() + '« er klippet i »' + nv + '«'); }
        tjek(tid.scrollWidth <= tid.clientWidth + 1 && Rr(tid).right <= Rr(A).right - 15, '13) klokkeslættet er klippet i »' + nv + '«');
        [r.querySelector('.hjr-l1 > .ind-n'), r.querySelector('.hjr-l1 > .hjr-v')].forEach(function (L, li) { if (!L && li) return; var q = L && getComputedStyle(L); tjek(!!q && q.textOverflow === 'ellipsis' && q.overflow === 'hidden' && q.whiteSpace === 'nowrap', '13) ' + (li ? 'virksomheden' : 'navnet') + ' forkortes ikke med »…« i »' + nv + '«'); });
        var vk = r.querySelector('.hjr-l1 > .hjr-v'), nn = r.querySelector('.hjr-l1 > .ind-n');
        if (vk && nn && nn.scrollWidth > nn.clientWidth + 1) tjek(Rr(vk).width < 2, '13) navnet er forkortet, før virksomheden er væk i »' + nv + '«');
        tjek(/kl\. \d\d\.\d\d$/.test(tid.textContent.trim()), '2) rækken »' + nv + '« mangler klokkeslæt (' + tid.textContent.trim() + ')');
        if (k === 0) tjek(/Line Hinge/.test(tt.textContent) && /Hinges Hus/.test(tt.textContent) && /lektion 2\.3/.test(tt.textContent), '2) første række er ikke navn · virksomhed · hvad (' + tt.textContent.trim() + ')');
      });
      var lang = rk.filter(function (r) { return /Annette Margrethe/.test(r.textContent); })[0];
      tjek(!!lang && /Psykolog/.test(lang.textContent) && /Psykolog Camilla Holmgaard/.test((lang.querySelector('.hjr-t') || lang).getAttribute('title') || '') && /kl\. 10\.03/.test(lang.textContent), '2) den lange række (Annette …) mangler virksomhed eller kl. 10.03');
      var aeld = [].filter.call(A.querySelectorAll('.ind-tid'), function (e) { return /dec\.|jan\.|i går/.test(e.textContent); });
      var knap = A.querySelector('.hjr-mere');
      tjek(!!knap && syn(knap) && /^Vis alle 12$/.test(knap.textContent.trim()), '1) »Vis alle 12« mangler under de 5 rækker (' + (knap ? knap.textContent.trim() : 'ingen') + ')');
      if (knap) { knap.click(); await V(400); A = ind.querySelector('.hjr-akt'); var rk2 = [].filter.call(A.querySelectorAll(':scope > .ind-rk'), syn);
        tjek(rk2.length === 12, '1) »Vis alle« viser ' + rk2.length + ' rækker (12)');
        var eld = rk2.filter(function (r) { return /\d+\. (dec|jan)\.|i går/.test(r.querySelector('.ind-tid').textContent); });
        tjek(eld.length >= 5 && eld.every(function (r) { return /kl\. \d\d\.\d\d$/.test(r.querySelector('.ind-tid').textContent.trim()); }), '2) ældre dage står uden klokkeslæt (' + eld.length + ')');
        var k2 = A.querySelector('.hjr-mere'); tjek(!!k2 && k2.textContent.trim() === 'Vis færre', '1) »Vis færre« mangler'); if (k2) { k2.click(); await V(400); }
        A = ind.querySelector('.hjr-akt'); tjek([].filter.call(A.querySelectorAll(':scope > .ind-rk'), syn).length <= 5, '1) »Vis færre« folder ikke igen'); }
      void aeld;
      /* 2) samme navn på person og virksomhed står kun én gang (Le Chef 26/12) */
      var miaR = [].filter.call(A.querySelectorAll(':scope > .ind-rk'), function (r) { return /Mia Kirk Nørgaard/.test(r.textContent); });
      tjek(miaR.length >= 1 && miaR.every(function (r) { return (r.querySelector('.hjr-t').textContent.match(/Mia Kirk Nørgaard/g) || []).length === 1; }), '2) »Mia Kirk Nørgaard« står to gange i samme række (' + (miaR[0] ? miaR[0].querySelector('.hjr-t').textContent.trim() : 'ingen række') + ')');
    }
    /* 9) Besøgende (Le Chef 26/12): »Lige nu« og de fem kilder i ÉN flise med 1 px #DEDEDE-streger; ingen »Sidste 30 dage«-etiket */
    if (pc) { var bsE = document.getElementById('bsBesoeg'), bsF = bsE ? [].filter.call(bsE.querySelectorAll('*'), function (e) { return syn(e) && hvidFl(e); }) : [];
      tjek(bsF.length === 1 && bsF[0].classList.contains('hjr-bs'), '9) Besøgende er ikke ÉN flise (' + bsF.length + ' fliser)');
      if (bsF[0]) { var bR = [].filter.call(bsF[0].querySelectorAll(':scope > .hjr-rk'), syn); tjek(bR.length === 6 && /Lige nu/.test(bR[0].textContent) && /Google/.test(bR[1].textContent) && /ChatGPT/.test(bR[5].textContent), '9) Besøgende viser ikke Lige nu + de fem kilder (' + bR.length + ')');
        for (var q = 1; q < bR.length; q++) { var bq = getComputedStyle(bR[q]); tjek(bq.borderTopWidth === '1px' && bq.borderTopColor === 'rgb(222, 222, 222)', '9) ingen 1 px #DEDEDE-streg over »' + bR[q].textContent.trim().slice(0, 14) + '«'); } }
      tjek(!bsE || !/Sidste 30 dage/.test(bsE.textContent), '9) »Sidste 30 dage« står stadig som grå etiket'); }
    if (A) {
    }
    /* 11) Kommende aftaler (Le Chef 26/12): kundens navn kun én gang; på telefonen højst 2 linjer med »…« */
    var opst = [].filter.call(C.querySelectorAll('[data-doer="hjafd-aftaler"] .bs3-n'), function (e) { return syn(e) && /Opstartsmøde/.test(e.textContent); })[0];
    tjek(!!opst, '11) aftalen »Opstartsmøde …« mangler under Kommende aftaler');
    if (opst) { tjek((opst.textContent.match(/Psykolog Camilla Holmgaard/g) || []).length === 1, '11) navnet står to gange i aftalen (' + opst.textContent.trim() + ')');
      tjek(/Parterapi/i.test(opst.textContent), '11) virksomheden er væk fra aftalen (' + opst.textContent.trim() + ')');
      if (!pc) { var olh = parseFloat(getComputedStyle(opst).lineHeight) || 20, oq = getComputedStyle(opst);
        tjek(Rr(opst).height <= 2 * olh + 2, '11) aftalen fylder ' + Math.round(Rr(opst).height / olh) + ' linjer på telefonen (højst 2)');
        tjek(opst.scrollHeight <= Rr(opst).height + 1 || (oq.overflow === 'hidden' && (oq.webkitLineClamp === '2' || oq.lineClamp === '2')), '11) den forkortede aftale slutter ikke med »…«'); } }
    /* 12) rækkefølgen på telefonen (Le Chef 26/12): I dag · Aktivitet · Kommende aftaler · To-do · Køb i dag · Kapløbet · Besøgende · Forretningen · Alle kunder — de afsnit, der kun er på computeren i dag, står heller ikke her */
    if (!pc) { var OR = ['I dag', 'Aktivitet', 'Kommende aftaler', 'To-do', 'Køb i dag', 'Kapløbet', 'Besøgende på hjemmesiden', 'Forretningen', 'Alle kunder i You got this'], aT = afd();
      var iO = aT.filter(function (x) { return OR.indexOf(x) > -1; }), skal = OR.filter(function (x) { return iO.indexOf(x) > -1; });
      tjek(iO.join('|') === skal.join('|') && aT.slice(0, 4).join('|') === 'I dag|Aktivitet|Kommende aftaler|To-do', '12) rækkefølgen på telefonen er ' + aT.join(' · '));
      ['Køb i dag', 'Besøgende på hjemmesiden', 'Alle kunder i You got this'].forEach(function (x) { tjek((aT.indexOf(x) > -1) === (afdS.indexOf(x) > -1), '12) »' + x + '« ' + (afdS.indexOf(x) > -1 ? 'står i dag på telefonen, men mangler' : 'er kun på computeren i dag, men står nu på telefonen')); }); }
    /* 14) den grå mikrofon i »Tilføj to-do …« er som i dag (Le Chef 26/12) */
    tjek(mik() === mikS, '14) mikrofonen i »Tilføj to-do …« er ' + mik() + ' — i dag ' + mikS);
    /* 15–21) Le Chefs gennemgang 26/12 (Ida: »er der tydelige baggrundsrammer osv ??«) */
    var YT = ydre(), ov = function (a, b, m) { return a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m; };
    /* 22) »Vis alle« er husets grå link (som Kapløbets), ikke rødt — rødt kun hvor Ida skal handle (v11 D) */
    var vm = C.querySelector('.hjr-mere'); if (vm) tjek(getComputedStyle(vm).color === 'rgb(104, 104, 104)', '22) »' + vm.textContent.trim() + '« er ' + getComputedStyle(vm).color + ', ikke husets grå');
    /* 15) plusset rører ingen flise og står ikke på Aktivitets linje; sidens ene plus */
    var plusL = [].filter.call(document.querySelectorAll('button, a'), function (e) { return syn(e) && e.textContent.trim() === '+'; });
    tjek(plusL.length <= 1, '15) ' + plusL.length + ' plusser på siden (ét)');
    if (pc) { tjek(plusL.length === 1, '15) plusset mangler på computeren'); var pk = plusL[0];
      if (pk) { var pr = Rr(pk), rr = YT.filter(function (f) { return ov(pr, Rr(f), 8); }); tjek(!rr.length, '15) plusset rører eller dækker en flise (' + rr.map(function (f) { return f.className.split(' ').slice(0, 2).join('.'); }).join(' · ') + ')');
        var av = document.querySelector('#bsInde .bs3-ver'); if (av) tjek(Math.abs((pr.top + pr.bottom) / 2 - (Rr(av).top + Rr(av).bottom) / 2) > 20, '15) plusset står på Aktivitets overskriftslinje og ser ud til at høre til den');
        var hv = [].filter.call(C.querySelectorAll('.bs3-ver, .hj-gv-chip'), function (e) { return syn(e) && ov(pr, Rr(e), 4) && !e.classList.contains('hj-gv-chip') ? true : (e.classList.contains('hj-gv-chip') && ov(pr, Rr(e), 4)); }); tjek(!hv.length, '15) plusset ligger oven på en overskrift eller genvej'); } }
    /* 16) mellemrummet mellem fliserne er ren baggrund: skyggen fylder højst halvdelen af afstanden */
    var skyg = function (e) { var m = 0; String(getComputedStyle(e).boxShadow).split(/,(?![^(]*\))/).forEach(function (l) { var t = l.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat); if (t.length >= 3) m = Math.max(m, (t[1] || 0) + (t[2] || 0) + (t[3] || 0)); }); return m; };
    for (var a1 = 0; a1 < YT.length; a1++) for (var b1 = 0; b1 < YT.length; b1++) { var A1 = Rr(YT[a1]), B1 = Rr(YT[b1]), gp = B1.top - A1.bottom; if (a1 === b1 || gp <= 0 || gp > 40 || A1.right < B1.left || B1.right < A1.left) continue; tjek(skyg(YT[a1]) <= gp / 2 + 0.5, '16) skyggen under »' + YT[a1].textContent.trim().slice(0, 16) + '« fylder ' + skyg(YT[a1]) + ' af ' + Math.round(gp) + ' px mellemrum'); }
    /* 17) uden HJEMROLIG_ENFORM står v11 B (To-do som pille 22); med ENFORM har alle fliser og »Tilføj to-do …« hjørne 14 og samme skygge */
    var tdP = [].filter.call(C.querySelectorAll('#hjtListe .hjt-rk'), syn); if (typeof HJEMROLIG_ENFORM !== 'boolean') tjek(false, '17) underkontakten HJEMROLIG_ENFORM findes ikke');
    else { var EF0 = HJEMROLIG_ENFORM; HJEMROLIG_ENFORM = false; try { hjovsCssSync(); } catch (e) {} await V(200);
      tjek(tdP.length && tdP.every(function (t) { return getComputedStyle(t).borderTopLeftRadius === '22px'; }), '17) uden ENFORM er To-do ikke husets pille (hjørne 22)');
      HJEMROLIG_ENFORM = true; try { hjovsCssSync(); } catch (e) {} await V(300);
      var rad = {}; ydre().concat([].filter.call(C.querySelectorAll('.hjt-felt'), syn)).forEach(function (f) { var rv = getComputedStyle(f).borderTopLeftRadius; rad[rv] = (rad[rv] || 0) + 1; });
      tjek(Object.keys(rad).length === 1 && rad['14px'], '17) med ENFORM har fliserne flere former: ' + Object.keys(rad).map(function (k) { return k + ' ×' + rad[k]; }).join(' · '));
      var tf2 = C.querySelector('.hjt-felt'); if (tf2) tjek(hvidFl(tf2) && getComputedStyle(tf2).borderTopColor === 'rgb(222, 222, 222)', '17) med ENFORM er »Tilføj to-do …« ikke en flise som de andre');
      HJEMROLIG_ENFORM = EF0; try { hjovsCssSync(); } catch (e) {} await V(200); }
    /* 18) datoflisen har de låste mål, og teksten rører ikke rammen */
    [].filter.call(C.querySelectorAll('[data-doer="hjafd-aftaler"] .dato-flise'), syn).forEach(function (d, di) { if (di > 2) return; var q = getComputedStyle(d), r = Rr(d);
      tjek(Math.round(r.width) === 56 && Math.round(r.height) === 56 && q.borderTopLeftRadius === '14px' && q.borderTopWidth === '1px' && q.borderTopColor === 'rgb(222, 222, 222)', '18) datoflisen er ikke 56 × 56 med hjørne 14 og 1 px #DEDEDE (' + Math.round(r.width) + '×' + Math.round(r.height) + ')');
      [].forEach.call(d.children, function (ch) { var cr = Rr(ch); tjek(cr.top - r.top >= 3.5 && r.bottom - cr.bottom >= 3.5, '18) »' + ch.textContent.trim() + '« rører datoflisens ramme (' + Math.round(cr.top - r.top) + '/' + Math.round(r.bottom - cr.bottom) + ' px)'); }); });
    /* 19) Køb i dag: hvert tal i egen flise, intet hul, ingen flise i en flise */
    if (pc) { var kbA = C.querySelector('.lv-afd-koeb'); tjek(!!kbA, '19) Køb i dag mangler');
      if (kbA) { var tal = [].filter.call(kbA.querySelectorAll('.lv-tal'), syn); tjek(tal.length === 2 && tal.every(hvidFl) && !ov(Rr(tal[0]), Rr(tal[1]), -1), '19) »køb« og »kr.« står ikke i hver sin flise (' + tal.length + ')');
        var kf = [].filter.call(kbA.querySelectorAll('*'), function (e) { return syn(e) && hvidFl(e); }), ind2 = kf.filter(function (e) { var p2 = e.parentElement; while (p2 && p2 !== kbA) { if (hvidFl(p2)) return true; p2 = p2.parentElement; } return false; });
        tjek(!ind2.length, '19) flise i en flise i Køb i dag (' + ind2.length + ')');
        var kr2 = kf.map(Rr).sort(function (x, y) { return x.top - y.top; }); for (var q2 = 1; q2 < kr2.length; q2++) { var hul = kr2[q2].top - Math.max.apply(null, kr2.slice(0, q2).map(function (x) { return x.bottom; })); var hd = kbA.querySelector('.lv-kb-hoved'); if (hd && syn(hd) && Rr(hd).top >= kr2[q2].top - hul - 1 && Rr(hd).bottom <= kr2[q2].top + 1) hul -= Rr(hd).height; tjek(hul <= 24, '19) hul på ' + Math.round(hul) + ' px i Køb i dag'); }
        tjek(kf.length >= 4, '19) købene står ikke som rækkefliser (' + kf.length + ' fliser)'); } }
    /* 20) Aktivitet: hvem, virksomhed, hvad og klokkeslæt kan alle læses — navn og virksomhed forkortes ord for ord, mindst det første ord */
    [].filter.call(C.querySelectorAll('.hjr-akt > .hjr-rk'), syn).forEach(function (r) { var n2 = r.querySelector('.hjr-l1 > .ind-n'), v2 = r.querySelector('.hjr-l1 > .hjr-v'), nv2 = r.textContent.trim().slice(0, 24); if (!n2) return;
      tjek(n2.scrollWidth <= n2.clientWidth + 1, '20) navnet er klippet midt i et ord i »' + nv2 + '«');
      var hn = n2.dataset.hel || n2.textContent; tjek(n2.textContent.replace('…', '').split(' ')[0] === hn.split(' ')[0] && n2.clientWidth >= 30, '20) navnet kan ikke læses i »' + nv2 + '« (' + n2.textContent + ')');
      if (v2) { var hv2 = v2.dataset.hel || v2.textContent; tjek(v2.scrollWidth <= v2.clientWidth + 1 && v2.clientWidth >= 30 && v2.textContent.replace(/^\u00a0· /, '').replace('…', '').split(' ')[0] === hv2.split(' ')[0], '20) virksomheden kan ikke læses i »' + nv2 + '« (' + v2.textContent + ')'); }
      else { var vh0 = (r.getAttribute('title') || (r.querySelector('.hjr-t') || r).getAttribute('title') || ''); tjek(!/ · .+ · /.test(vh0) || /Mia Kirk/.test(vh0), '20) virksomheden mangler i »' + nv2 + '«'); } });
    /* 21) Alle kunder: alle rækker lige høje, højst to linjer i en celle, og intet klippes med »…« (v13 24/12) */
    if (pc) { var trR = [].filter.call(C.querySelectorAll('.dt-tabel tbody tr'), syn); if (trR.length) { var hs = trR.map(function (t) { return Math.round(Rr(t).height); }); tjek(Math.max.apply(null, hs) - Math.min.apply(null, hs) <= 1, '21) kunderækkerne har ulige højde (' + hs.join(',') + ')');
      trR.forEach(function (t) { [].forEach.call(t.children, function (td) { var rg = document.createRange(); rg.selectNodeContents(td); var tp = [].filter.call(rg.getClientRects(), function (q3) { return q3.width > 1; }).map(function (q3) { return (q3.top + q3.bottom) / 2; }); tjek(!tp.length || Math.max.apply(null, tp) - Math.min.apply(null, tp) < 30, '21) »' + td.textContent.trim().slice(0, 18) + '« står på mere end to linjer'); [td].concat([].slice.call(td.querySelectorAll('*'))).forEach(function (x) { if (syn(x) && getComputedStyle(x).textOverflow === 'ellipsis' && x.scrollWidth > x.clientWidth + 1) tjek(false, '21) »' + x.textContent.trim().slice(0, 18) + '« klippes med »…«'); }); }); }); } else tjek(false, '21) Alle kunder har ingen rækker'); }
    /* 23) »Alle kunder i You got this«: forløbsnavnet samlet på én linje i overskriftens farve og snit (Le Chef 26/12) */
    if (pc) { var yg = [].filter.call(C.querySelectorAll('.bs3-ver, .dt-ver, h2, h3'), function (e) { return syn(e) && /You got this/.test(e.textContent); })[0];
      tjek(!!yg, '23) overskriften »Alle kunder i You got this« mangler');
      if (yg) { var yt = yg.firstElementChild || yg, yq = getComputedStyle(yt), ylh = parseFloat(yq.lineHeight) || parseFloat(yq.fontSize) * 1.3;
        tjek(Rr(yt).height <= ylh + 2, '23) overskriften går på flere linjer (' + Math.round(Rr(yt).height) + ' px)');
        var yd = [].filter.call(yt.querySelectorAll('*'), function (e) { var q = getComputedStyle(e); return q.color !== yq.color || q.fontFamily !== yq.fontFamily || q.fontWeight !== yq.fontWeight || q.fontSize !== yq.fontSize || q.fontStyle !== yq.fontStyle; });
        tjek(!yd.length && /Alle kunder i You got this/.test(yt.textContent) && yq.textTransform === 'none', '23) »You got this« står ikke i overskriftens farve og snit (' + yt.textContent.trim() + ')'); } }
    /* 24) tomme tilstande er husets tomme flise (hvid, 1 px #DEDEDE, skygge, 66 høj) — også »Ingen aftaler i dag.« */
    var tomF = function () { return [].filter.call(C.querySelectorAll('.bs3-tom, .bs3-fl'), function (e) { return syn(e) && /^Ingen /.test(e.textContent.trim()) && !e.querySelector('.bs3-fl'); }); };
    tomF().forEach(function (e) { var q = getComputedStyle(e); for (var an = e.parentElement; an && an !== C; an = an.parentElement) { var ab = getComputedStyle(an).backgroundColor; tjek(ab === 'rgba(0, 0, 0, 0)' || ab === 'transparent' || ab === 'rgb(244, 247, 250)', '24) »' + e.textContent.trim() + '« står i en flise (' + ab + ')'); } tjek(hvidFl(e) && q.borderTopWidth === '1px' && q.borderTopColor === 'rgb(222, 222, 222)' && Math.abs(Rr(e).height - 66) <= 1, '24) »' + e.textContent.trim() + '« er ikke husets tomme flise (' + Math.round(Rr(e).height) + ' px, ' + q.borderTopWidth + ' ' + q.boxShadow.slice(0, 20) + ')'); });
    /* 4) intet indhold er væk */
    var afdT = afd(); MAAL.push('afsnit ' + afdT.length);
    var forvent = afdS.filter(function (x) { return x !== 'Aktive kunder lige nu' && x !== 'Tidligere aktivitet'; }).concat(['Aktivitet']);
    tjek(forvent.every(function (x) { return afdT.indexOf(x) > -1; }) && afdT.length === forvent.length, '4) afsnittene er ikke de samme som før: før ' + afdS.join(' · ') + ' — nu ' + afdT.join(' · '));
    /* 3) placeringen på computeren */
    var kV = document.getElementById('hjKolV'), kH = document.getElementById('hjKolH');
    if (pc && kV && kH && syn(kV) && syn(kH) && Rr(kH).left > Rr(kV).right) {
      var hb = [].filter.call(kH.children, syn), vb = [].filter.call(kV.children, syn);
      tjek(hb[0] && hb[0].id === 'bsInde', '3) Aktivitet står ikke øverst i højre spalte (' + (hb[0] && (hb[0].id || hb[0].dataset.doer)) + ')');
      tjek(hb[0] && vb[0] && Math.abs(Rr(hb[0]).top - Rr(vb[0]).top) <= 2, '3) Aktivitet flugter ikke med toppen af venstre spalte (' + (hb[0] && vb[0] ? Math.round(Rr(hb[0]).top - Rr(vb[0]).top) : '–') + ' px)');
      tjek(hb[1] && hb[1].dataset.doer === 'hjafd-aftaler', '3) Kommende aftaler står ikke lige under Aktivitet (' + (hb[1] && (hb[1].id || hb[1].dataset.doer)) + ')');
      tjek(hb[2] && (hb[2].id === 'hjFaner' || hb[2].dataset.doer === 'hjafd-todo'), '3) To-do står ikke under Kommende aftaler (' + (hb[2] && (hb[2].id || hb[2].dataset.doer)) + ')');
      /* 5) ens bredder i hver spalte */
      [kV, kH].forEach(function (k, ki) { var bw = Rr(k).width; ydre().filter(function (f) { return k.contains(f) && !f.closest('#bsKap .kap-fl, #bsLive .lv-tre, .dt-tal3'); }).forEach(function (f) { var fw = Rr(f).width; if (fw < bw * 0.6) return; tjek(Math.abs(fw - bw) <= 1, '5) flisen »' + f.textContent.trim().slice(0, 24) + '« er ' + Math.round(fw) + ' px bred i en spalte på ' + Math.round(bw) + ' px'); }); });
    } else if (pc) tjek(false, '3) Hjem står ikke i to spalter på computeren');
    /* 5) streger kun i Aktivitet: to-do og aftaler er hver sin flise, 12 px imellem */
    var tdR = [].filter.call(C.querySelectorAll('#bsTodoHjem [data-todo], #bsTodoHjem .hjt-rk, #bsTodoHjem .bs3-fl:not(.bs3-tom)'), function (e) { return syn(e) && hvidFl(e); });
    tjek(tdR.length >= 3, '5) to-do-punkterne står ikke hver i sin flise (' + tdR.length + ')');
    var aftR = [].filter.call(C.querySelectorAll('[data-doer="hjafd-aftaler"] .bs3-fl'), function (e) { return syn(e) && hvidFl(e); });
    tjek(aftR.length >= 3, '5) aftalerne står ikke hver i sin flise (' + aftR.length + ')');
    [tdR, aftR].forEach(function (L, li) { for (var j = 1; j < L.length; j++) { var g = Rr(L[j]).top - Rr(L[j - 1]).bottom; if (g < 0 || g > 40) continue; tjek(Math.abs(g - 12) <= 1, '5) ' + (li ? 'aftalerne' : 'to-do-punkterne') + ' har ' + Math.round(g) + ' px imellem (12)'); } });
    var streg = [].filter.call(C.querySelectorAll('*'), function (e) { if (!syn(e) || e.closest('.hjr-akt, .hjr-bs, table, #bsKap, #bsLive, .dt-ovs-fl, #dtTabelSek, .bs3-ver')) return false; var s = getComputedStyle(e); return (s.borderTopStyle === 'solid' && parseFloat(s.borderTopWidth) > 0 && Rr(e).height > 0 && !hvidFl(e) && !e.matches('button, input, textarea, select, .dato-flise, .bs-sendfelt, .bs-sendfelt *, .dt-pil, .kap-fl *') && s.borderLeftStyle !== 'solid'); });
    tjek(!streg.length, '5) skillelinjer uden for Aktivitet: ' + streg.slice(0, 3).map(function (e) { return (e.className || e.tagName) + ' »' + e.textContent.trim().slice(0, 16) + '«'; }).join(' · '));
    /* 6) færre fliser */
    var flT = ydre().length; MAAL.push('fliser tændt ' + flT);
    tjek(flT < flS, '6) ikke færre fliser end før (' + flS + ' → ' + flT + ')');
    /* 7) baggrunden */
    var dm = document.getElementById('dashMain'), bgB = getComputedStyle(document.body).backgroundColor, bgD = dm ? getComputedStyle(dm).backgroundColor : '';
    tjek(bgB === 'rgb(244, 247, 250)' && (bgD === 'rgb(244, 247, 250)' || bgD === 'rgba(0, 0, 0, 0)'), '7) sidens baggrund er ikke #F4F7FA (body ' + bgB + ' · dashMain ' + bgD + ')');
    var bue = document.querySelector('#dashMain .bs-baand, #dashMain .mb-baand'), bueF = bue ? getComputedStyle(bue, '::after').backgroundColor : '';
    tjek(!bue || bueF === 'rgb(244, 247, 250)' || bueF === 'rgba(0, 0, 0, 0)', '7) buen under heroen har ikke sidens farve #F4F7FA (' + bueF + ') — står som hvidt bånd');
    /* 8) intet over kanten */
    var over = [].filter.call(C.querySelectorAll('*'), function (e) { if (!syn(e) || (e.parentElement && e.parentElement.closest('.hjr-t'))) return false;   /* teksten inde i en række med »…« klippes af rækken selv — rækken måles */ var r = Rr(e); return r.right > W + 1 || r.left < -1; });
    tjek(!over.length, '8) ' + over.length + ' elementer går over skærmkanten (' + over.slice(0, 3).map(function (e) { return (e.id || e.className || e.tagName) + ''; }).join(' · ') + ')');
    if (A) { var ud = [].filter.call(A.querySelectorAll('*'), function (e) { return syn(e) && !(e.parentElement && e.parentElement.closest('.hjr-t')) && Rr(e).right > Rr(A).right + 1; }); tjek(!ud.length, '8) tekst går ud over Aktivitet-flisen (' + ud.length + ')'); }
    tjek(document.documentElement.scrollWidth <= W, '8) vandret rul: ' + document.documentElement.scrollWidth + '/' + W);
    try { var dI = datoDK(new Date()); CRM_AFTALER = (CRM_AFTALER || []).filter(function (x) { return x.dato !== dI; }); HAENG = (HAENG || []).filter(function (x) { return x.dato !== dI; }); var dataGem = data; data = function () { dataGem(); CRM_AFTALER = CRM_AFTALER.filter(function (x) { return x.dato !== dI; }); HAENG = HAENG.filter(function (x) { return x.dato !== dI; }); };
      await tegn(true); var idT = [].filter.call(c().querySelectorAll('[data-doer="hjafd-idag"] .bs3-fl'), syn)[0];
      tjek(!!idT && /Ingen aftaler i dag/.test(idT.textContent), '24) »Ingen aftaler i dag.« vises ikke, når dagen er tom (' + (idT ? idT.textContent.trim().slice(0, 30) : 'ingen flise') + ')');
      if (idT) { for (var an2 = idT.parentElement; an2 && an2 !== c(); an2 = an2.parentElement) { var ab2 = getComputedStyle(an2).backgroundColor; tjek(ab2 === 'rgba(0, 0, 0, 0)' || ab2 === 'rgb(244, 247, 250)', '24) »Ingen aftaler i dag.« står i en flise (' + ab2 + ')'); } var qi = getComputedStyle(idT); tjek(hvidFl(idT) && qi.borderTopWidth === '1px' && qi.borderTopColor === 'rgb(222, 222, 222)' && Math.abs(Rr(idT).height - 66) <= 1, '24) »Ingen aftaler i dag.« er en flad flise uden form (' + Math.round(Rr(idT).height) + ' px · ' + qi.borderTopWidth + ' · ' + qi.boxShadow.slice(0, 24) + ')'); }
      data = dataGem; } catch (e) { tjek(false, '24) tom dag kunne ikke måles: ' + e.message); }
    HJEMROLIG_TAENDT = KOD; try { hjovsCssSync(); } catch (e) {}   /* kontakten tilbage, som den står i koden */
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log('SELE HJEMROLIG MAAL ' + W + ': ' + MAAL.join(' · ')); fejl.forEach(function (f) { console.log('SELE HJEMROLIG FEJL ' + W + ': ' + f); });
  console.log(fejl.length ? 'SELE HJEMROLIG FEJL ' + W + ': ' + fejl.length + ' fund' : 'SELE HJEMROLIG OK ' + n + ' ' + W + ': Aktivitet er én flise med streger, højst 5 rækker på én linje med klokkeslæt, øverst til højre, intet indhold væk (' + MAAL.join(' · ') + ')');
}, 2500);
