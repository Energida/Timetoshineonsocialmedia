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
  var c = function () { return document.getElementById('dside-overblik'); }; var LINJER = [];
  var HJT = function (m) { var s0 = new Date(); s0.setHours(0, 0, 0, 0); return Math.max(s0.getTime() + 60e3 * (m / 30), Date.now() - m * 60e3); };   /* købene står altid »i dag«, også lige efter midnat (prøven faldt kl. 00.05 26/12) */
  var to = innerWidth >= 1400;   /* to spalter på computeren — kun fra 1400 (HJOVS-låsen 23/12, index.html »to lige brede spalter kun fra 1400 px«); 1000–1399 er én spalte (Idas vindue 1200, 27/12) */
  /* 19c) Køb i dag med billedets data (Le Chef 27/12): Person og Rabatkode på én linje på computeren; Virksomhed går kun på to linjer, når den ikke kan være der (Person og Rabatkode er ikke bredere end deres tekst) */
  var linjerI = function (el) { var rg = document.createRange(); rg.selectNodeContents(el); var m = [].filter.call(rg.getClientRects(), function (q) { return q.width > 1; }).map(function (q) { return Math.round((q.top + q.bottom) / 2); }); var u = []; m.forEach(function (y) { if (!u.some(function (z) { return Math.abs(z - y) < 6; })) u.push(y); }); return u.length; };
  var tekstB = function (el) { var k = document.createElement('span'); k.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(el).font + ';letter-spacing:' + getComputedStyle(el).letterSpacing; k.textContent = el.textContent.trim(); document.body.appendChild(k); var w = k.getBoundingClientRect().width; k.remove(); return w; };
  var koebTjek = function () { if (!to) return; var rk = [].filter.call(c().querySelectorAll('.lv-afd-koeb .lv-kb'), syn); if (!rk.length) { tjek(false, '19c) ingen købsrækker med billedets data'); return; }
    var kol = { person: '.lv-kb-person', rabat: '.lv-kb-rabat', firma: '.lv-kb-firma' }, plads = {}, mest = {};
    rk.forEach(function (r) { ['person', 'rabat', 'firma'].forEach(function (k) { var el = r.querySelector(kol[k]); if (!el || !el.textContent.trim()) return; var n = linjerI(el); plads[k] = Rr(el).width; mest[k] = Math.max(mest[k] || 0, tekstB(el)); if (k !== 'firma') tjek(n <= 1, '19c) »' + el.textContent.trim() + '« (' + (k === 'person' ? 'Person' : 'Rabatkode') + ') står på ' + n + ' linjer i Køb i dag'); else if (n > 1) r.__firma2 = true; }); });
    if (rk.some(function (r) { return r.__firma2; })) ['person', 'rabat'].forEach(function (k) { if (plads[k] != null) tjek(plads[k] <= mest[k] + 3, '19c) Virksomhed går på to linjer, men ' + (k === 'person' ? 'Person' : 'Rabatkode') + ' er ' + Math.round(plads[k]) + ' px bred til ' + Math.round(mest[k]) + ' px tekst'); });
    MAAL.push('Køb (billedets data): ' + ['person', 'rabat', 'firma'].map(function (k) { return k + ' ' + Math.round(plads[k] || 0) + '/' + Math.round(mest[k] || 0); }).join(', ')); };

  /* 28e) Alle kunder på computeren: Sidst aktiv og Øvelser venter står på én linje (billede 8, 27/12: »1 · fra / 1.3« brød over to linjer) */
  var helTjek = function (hvad) { if (!to) return; var tb = c().querySelector('#dtTabelSek .dt-tabel'); if (!tb || !syn(tb)) return; var thK = [].map.call(tb.querySelectorAll('thead th'), function (h) { return h.getAttribute('data-k') || ''; });
    ['sidst', 'venter'].forEach(function (k) { var ix = thK.indexOf(k); if (ix < 0) return; [].filter.call(tb.querySelectorAll('tbody tr'), syn).forEach(function (tr) { var td = tr.children[ix]; if (!td || !td.textContent.trim()) return; var n = linjerI(td); tjek(n <= 1, '28e) »' + td.textContent.trim() + '« (' + k + ') står på ' + n + ' linjer i Alle kunder (' + hvad + ')'); }); }); };
  /* 28d) Alle kunder: mindst 16 px fra tekst til tekst mellem nabokolonner i hver række (Le Chef 27/12: »0 af 4« og »Aldrig«, »For 12 dage siden« og »!«) */
  var luftTjek = function (hvad) { if (!to) return; var tb = c().querySelector('#dtTabelSek .dt-tabel'); if (!tb || !syn(tb)) return; var thK = [].map.call(tb.querySelectorAll('thead th'), function (h) { return h.getAttribute('data-k') || ''; }), par = {};
    [].filter.call(tb.querySelectorAll('tbody tr'), syn).forEach(function (tr) { var celler = [].map.call(tr.children, function (td, ix) { if (!syn(td)) return null; var rg = document.createRange(); rg.selectNodeContents(td); var q = [].filter.call(rg.getClientRects(), function (x) { return x.width > 1 && x.height > 1; }); [].forEach.call(td.querySelectorAll('svg, img, i, .dt-ikon, button'), function (x) { if (syn(x)) q.push(Rr(x)); }); return q.length ? { k: thK[ix] || 'knap', l: Math.min.apply(null, q.map(function (x) { return x.left; })), r: Math.max.apply(null, q.map(function (x) { return x.right; })) } : null; }).filter(Boolean);
      for (var i = 1; i < celler.length; i++) { var nk = celler[i - 1].k + '→' + celler[i].k, g = celler[i].l - celler[i - 1].r; par[nk] = Math.min(par[nk] == null ? 999 : par[nk], g); } });
    var smal = Object.keys(par).sort(function (a, b) { return par[a] - par[b]; });
    MAAL.push('luft i Alle kunder (' + hvad + '): ' + smal.slice(0, 8).map(function (k) { return k + ' ' + Math.round(par[k]); }).join(', '));
    smal.forEach(function (k) { var krav = (k === 'set→sidst' || k === 'sidst→venter' || k === 'adgang→naaet') ? 16 : 8;   /* adgang→naaet: Le Chef 27/12 (»Ja · efter 5 t.« → »0.3« ca. 10 px) */ tjek(par[k] >= krav - 0.5, '28d) kun ' + Math.round(par[k]) + ' px fra tekst til tekst mellem ' + k + ' i Alle kunder (' + hvad + '; mindst ' + krav + ')'); }); };

  /* RUNDE 5 (Le Chef 27/12, seks punkter) */
  var TT = function (el) { var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), q = [], nd; while ((nd = w.nextNode())) { if (!nd.textContent.trim()) continue; var pe = nd.parentElement; if (pe && !syn(pe)) continue; var rg = document.createRange(); rg.selectNodeContents(nd); [].forEach.call(rg.getClientRects(), function (x) { if (x.width > 1 && x.height > 1) q.push(x); }); } if (!q.length) return null; var u = []; q.forEach(function (x) { var y = Math.round((x.top + x.bottom) / 2); if (!u.some(function (z) { return Math.abs(z - y) < 5; })) u.push(y); }); return { l: Math.min.apply(null, q.map(function (x) { return x.left; })), r: Math.max.apply(null, q.map(function (x) { return x.right; })), n: u.length }; };
  /* 30) Køb i dag (computer): mindst 16 px fra tekst til tekst mellem ALLE kolonner (»03.48 Lykkes aps« 4 px, »Lykke Viborg Ustrup RINGKOBING2026« 6 px) */
  var kbLuft = function (hvad) { if (!pc) return; if (![].some.call(c().querySelectorAll('.lv-afd-koeb'), syn)) { MAAL.push('Køb i dag vises ikke ved ' + innerWidth + ' (' + hvad + ')'); return; } var mindst = {}; [].filter.call(c().querySelectorAll('.lv-afd-koeb .lv-kb, .lv-afd-koeb .lv-kb-hoved'), syn).forEach(function (r) { var cel = [].map.call(r.children, function (e) { var t = TT(e); return t ? { k: e.className ? String(e.className).split(' ')[0].replace('lv-kb-', '') : 'overskrift ' + e.textContent.trim(), l: t.l, r: t.r } : null; }).filter(Boolean).sort(function (a, b) { return a.l - b.l; });
      for (var i = 1; i < cel.length; i++) { var nk = cel[i - 1].k + '→' + cel[i].k, g = cel[i].l - cel[i - 1].r; mindst[nk] = Math.min(mindst[nk] == null ? 999 : mindst[nk], g); } });
    var ks = Object.keys(mindst); tjek(ks.length > 0, '30) ingen kolonner målt i Køb i dag (' + hvad + ')'); MAAL.push('luft i Køb (' + hvad + '): ' + ks.map(function (k) { return k + ' ' + Math.round(mindst[k]); }).join(', '));
    ks.forEach(function (k) { tjek(mindst[k] >= 15.5, '30) kun ' + Math.round(mindst[k]) + ' px fra tekst til tekst mellem ' + k + ' i Køb i dag (' + hvad + '; mindst 16)'); }); };
  /* 30b) Køb i dag, vej D (Le Chef 27/12): overskrifterne Tid · Virksomhed · Rabatkode · Beløb; med billedets data står hver virksomhed og hver person på én linje, og rækkerne er lige høje */
  var kbD = function (hvad) { if (!pc || ![].some.call(c().querySelectorAll('.lv-afd-koeb'), syn)) return; var hd = [].filter.call(c().querySelectorAll('.lv-afd-koeb .lv-kb-hoved'), syn)[0]; tjek(!!hd && [].map.call(hd.children, function (e) { return e.textContent.trim(); }).join(' · ') === 'Tid · Virksomhed · Rabatkode · Beløb', '30b) overskrifterne i Køb i dag er ikke Tid · Virksomhed · Rabatkode · Beløb (' + (hd ? [].map.call(hd.children, function (e) { return e.textContent.trim(); }).join(' · ') : 'ingen') + ')');
    var rk = [].filter.call(c().querySelectorAll('.lv-afd-koeb .lv-kb'), syn); tjek(rk.length > 0, '30b) ingen købsrækker (' + hvad + ')'); var hs = rk.map(function (r) { return Math.round(Rr(r).height); });
    tjek(Math.max.apply(null, hs) - Math.min.apply(null, hs) <= 1, '30b) købsrækkerne er ikke lige høje (' + hs.join(',') + '; ' + hvad + ')');
    rk.forEach(function (r) { var fn = r.querySelector('.lv-kb-firma > .lv-kb-fn'), pe = r.querySelector('.lv-kb-firma > .lv-kb-person'); tjek(!!fn, '30b) virksomheden står ikke i sin egen linje i cellen'); if (fn) { var t = TT(fn); tjek(t && t.n === 1, '30b) »' + fn.textContent.trim() + '« står på ' + (t ? t.n : 0) + ' linjer (' + hvad + ')'); }
      if (pe) { var tp = TT(pe), qp = getComputedStyle(pe); tjek(tp && tp.n === 1 && qp.fontSize === '12.5px' && qp.color === 'rgb(104, 104, 104)' && Rr(pe).top >= Rr(fn).bottom - 1, '30b) personen »' + pe.textContent.trim() + '« står ikke på én grå linje under virksomheden (' + (tp ? tp.n : 0) + ' linjer, ' + qp.fontSize + ' ' + qp.color + ')'); } }); };
  /* 31) Køb i dag: talfliserne (3 køb · 9.990 kr.) har sidens hjørner, ramme og skygge (de var skarpe) */
  var talHj = function () { var ref = [].filter.call(c().querySelectorAll('[data-doer="hjafd-aftaler"] .bs3-fl, .lv-afd-koeb .lv-kb'), syn)[0]; var tl = [].filter.call(c().querySelectorAll('.lv-afd-koeb .lv-tal'), syn); if (!ref || !tl.length) return; var qr = getComputedStyle(ref);
    tl.forEach(function (e) { var q = getComputedStyle(e); tjek(Math.abs(parseFloat(q.borderTopLeftRadius) - parseFloat(qr.borderTopLeftRadius)) <= 1 && q.borderTopWidth === qr.borderTopWidth && q.borderTopColor === qr.borderTopColor && q.boxShadow === qr.boxShadow, '31) talflisen »' + e.textContent.trim() + '« har hjørne ' + q.borderTopLeftRadius + ' / ' + q.borderTopWidth + ' ' + q.borderTopColor + ' — sidens fliser ' + qr.borderTopLeftRadius + ' / ' + qr.borderTopWidth + ' ' + qr.borderTopColor); }); };
  /* 32) Kommende aftaler på telefonen: titlen har hele bredden ved datoflisen, klokkeslættet på sin egen grå linje under (lås E) */
  var aftTlf = function () { if (innerWidth >= 900) return; var rk = [].filter.call(c().querySelectorAll('[data-doer="hjafd-aftaler"] .bs3-fl'), syn); tjek(rk.length > 0, '32) ingen aftaler i Kommende aftaler på telefonen');
    rk.forEach(function (f) { var t = f.querySelector('.bs3-t'), n = f.querySelector('.bs3-n'), s2 = f.querySelector('.bs3-s'); if (!t || !n || !s2 || !syn(s2)) return; var rt = Rr(t), rn = Rr(n), rs = Rr(s2), q = getComputedStyle(s2);
      tjek(rs.top >= rn.bottom - 1 && Math.abs(rs.left - rn.left) <= 1 && rn.width >= rt.width - 1 && q.color === 'rgb(104, 104, 104)' && q.fontSize === '12.5px', '32) »' + n.textContent.trim().slice(0, 30) + '«: titlen ' + Math.round(rn.width) + '/' + Math.round(rt.width) + ' px, klokkeslættet ' + (rs.top >= rn.bottom - 1 ? 'under' : 'ved siden af') + ' titlen (' + q.fontSize + ' ' + q.color + ')'); }); };
  /* 33) Aktivitet: person, virksomhed og handling er hver én enhed — en enhed deles kun over to linjer, når den ikke kan stå alene på en linje; aldrig klip */
  var aktEnh = async function (hvad) { HJR_AKT_AABEN = true; try { var el = document.getElementById('bsInde'); if (el) el.__indeHtml = ''; indeTegn(); } catch (e) {} await V(400); var m = 0;
    [].filter.call(document.querySelectorAll('#bsInde .hjr-akt > .hjr-rk:not(.hjr-tom)'), syn).forEach(function (r) { [['.ind-n'], ['.hjr-vn', '.hjr-v'], ['.hjr-h', '.hjr-l2']].forEach(function (sl) { var u = r.querySelector(sl[0]) || (sl[1] && r.querySelector(sl[1])); if (!u || !syn(u)) return; var t = TT(u); if (!t) return; m++;
        var b = u.parentElement; while (b && /^(inline|contents)$/.test(getComputedStyle(b).display)) b = b.parentElement; if (/^(block|inline-block|flex|grid)$/.test(getComputedStyle(u).display) && getComputedStyle(u).display !== 'inline-block') b = u; var qb = getComputedStyle(b), linje = b.clientWidth - (parseFloat(qb.paddingLeft) || 0) - (parseFloat(qb.paddingRight) || 0);
        var k = document.createElement('span'); k.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(u).font; k.textContent = [].map.call(u.childNodes, function (x) { return x.nodeType === 3 || syn(x) ? x.textContent : ''; }).join('').replace(/^[\s\u00a0·]+/, ''); document.body.appendChild(k); var egen = k.getBoundingClientRect().width; k.remove();
        tjek(t.n <= 1 || egen > linje - 1, '33) »' + u.textContent.replace(/^[\s\u00a0·]+/, '').slice(0, 34) + '« fordeler sig over ' + t.n + ' linjer, selv om den er ' + Math.round(egen) + ' px og linjen ' + Math.round(linje) + ' px (' + hvad + ')');
        /* skilletegnet »·« står sidst på linjen før enheden, aldrig forrest på en ny linje */
        var sepE = u.classList.contains('hjr-vn') ? u.parentElement : (u.classList.contains('hjr-h') ? r.querySelector('.hjr-l2 > .hjr-sep') : null), forr = u.classList.contains('hjr-vn') ? r.querySelector('.ind-n') : (u.classList.contains('hjr-h') ? (r.querySelector('.hjr-vn') || r.querySelector('.ind-n')) : null);
        if (sepE && forr && getComputedStyle(sepE).display !== 'none' && sepE.firstChild && sepE.firstChild.nodeType === 3) { var ix = sepE.firstChild.textContent.indexOf('·'); if (ix > -1) { var rd = document.createRange(); rd.setStart(sepE.firstChild, ix); rd.setEnd(sepE.firstChild, ix + 1); var dq = rd.getClientRects()[0], fr = document.createRange(); fr.selectNodeContents(forr); var fq = [].filter.call(fr.getClientRects(), function (x) { return x.width > 1; }), fl = fq[fq.length - 1];
          if (dq && fl) tjek(Math.abs((dq.top + dq.bottom) / 2 - (fl.top + fl.bottom) / 2) < 5, '33) skilletegnet »·« står forrest på en ny linje før »' + u.textContent.trim().slice(0, 24) + '« (' + hvad + ')'); } }
        var qu = getComputedStyle(u); tjek(!/…/.test(u.textContent) && !(qu.textOverflow === 'ellipsis' && qu.overflow !== 'visible' && u.scrollWidth > u.clientWidth + 1), '33) »' + u.textContent.slice(0, 30) + '« er klippet (' + hvad + ')'); }); });
    tjek(m > 0, '33) ingen enheder målt i Aktivitet (' + hvad + ')'); MAAL.push('Aktivitetens enheder ' + m + ' (' + hvad + ')');
    HJR_AKT_AABEN = false; try { var el2 = document.getElementById('bsInde'); if (el2) el2.__indeHtml = ''; indeTegn(); } catch (e) {} await V(300); };
  /* 34) To-do uden ENFORM: skyggen om »Tilføj to-do …« følger feltets runde hjørner (den var en skarp firkant, der stak ud) */
  var todoSky = function () { var f = [].filter.call(c().querySelectorAll('input, textarea'), function (e) { return syn(e) && /^Tilføj to-do/.test(e.placeholder || ''); })[0]; if (!f) { tjek(false, '34) feltet »Tilføj to-do …« findes ikke'); return; } var ir = Rr(f), rad = parseFloat(getComputedStyle(f).borderTopLeftRadius) || 0;
    for (var a = f, i = 0; a && i < 6 && a !== c(); a = a.parentElement, i++) { var q = getComputedStyle(a), r = Rr(a); if (q.boxShadow === 'none' || Math.abs(r.left - ir.left) > 2 || Math.abs(r.right - ir.right) > 2 || Math.abs(r.top - ir.top) > 2 || Math.abs(r.bottom - ir.bottom) > 2) continue;
      tjek(parseFloat(q.borderTopLeftRadius) >= rad - 1 && parseFloat(q.borderBottomRightRadius) >= rad - 1, '34) skyggen om »Tilføj to-do …« har hjørne ' + q.borderTopLeftRadius + ', feltet ' + rad + 'px (' + a.tagName + '.' + String(a.className).split(' ')[0] + ')'); } };
  /* 35) Alle kunder (computer): overskrift og værdi flugter (±1 px) i alle kolonner (»Færdige af åbne« stod 8 px inde) */
  var flugt = function (hvad) { if (!to) return; var tb = c().querySelector('#dtTabelSek .dt-tabel'); if (!tb || !syn(tb)) return; var th = [].slice.call(tb.querySelectorAll('thead th')), vaerst = {};
    [].filter.call(tb.querySelectorAll('tbody tr'), syn).forEach(function (tr) { [].forEach.call(tr.children, function (td, ix) { var h = th[ix]; if (!h || !h.getAttribute('data-k')) return; var ht = TT(h); if (!ht || !td.textContent.trim()) return; var vt = TT(td), l = vt ? vt.l : 1e9;
        [].forEach.call(td.querySelectorAll('*'), function (e) { if (!syn(e)) return; var q = getComputedStyle(e), r = Rr(e); if (r.width >= 1 && ((q.backgroundColor !== 'rgba(0, 0, 0, 0)' && q.backgroundColor !== 'transparent') || parseFloat(q.borderLeftWidth) > 0)) l = Math.min(l, r.left); });
        var k = h.getAttribute('data-k'), d = l - ht.l; if (vaerst[k] == null || Math.abs(d) > Math.abs(vaerst[k])) vaerst[k] = d; }); });
    MAAL.push('flugt i Alle kunder (' + hvad + '): ' + Object.keys(vaerst).map(function (k) { return k + ' ' + Math.round(vaerst[k]); }).join(', '));
    Object.keys(vaerst).forEach(function (k) { tjek(Math.abs(vaerst[k]) <= 1, '35) værdien under ' + k + ' står ' + Math.round(vaerst[k]) + ' px fra overskriften i Alle kunder (' + hvad + ')'); }); };

  /* 36) Besøgende på hjemmesiden (Ida 27/12 kl. ca. 11.25, live 4019 ved ca. 1200: »Besøgende« stod først under genvejene med hele kildelisten): aldrig første afsnit, under 1440 aldrig over To-do, Aktivitet og Kommende aftaler; foldet sammen fra start (kun »Lige nu«), kilderne ved tryk, åben huskes ikke */
  var afsOrden = function () { var C3 = c(), kand = [].filter.call(C3.querySelectorAll('[data-doer^="hjafd-"], #hjFaner, #bsInde, #bsBesoeg, #bsLive, #bsKap, #dtTabelSek'), function (e) { return syn(e) && Rr(e).height > 8 && !e.matches('[data-doer="hjafd-genveje"]') && !e.closest('.hj-gv'); });
    kand = kand.filter(function (a) { return !kand.some(function (b) { return b !== a && b.contains(a); }); });
    var navn = function (e) { var v = e.querySelector('.bs3-ver, .lv-ver'); return (e.id === 'dtTabelSek' ? 'Alle kunder' : (v ? (v.firstElementChild || v).textContent.trim() : (e.getAttribute('data-doer') || e.id))).slice(0, 26); };
    return kand.map(function (e) { var r = Rr(e); return { e: e, n: navn(e), t: Math.round(r.top / 4) * 4, l: r.left }; }).sort(function (a, b) { return a.t - b.t || a.l - b.l; }); };
  var bsTjek = async function (hvad) { var o = afsOrden(), b = document.getElementById('bsBesoeg'); MAAL.push('rækkefølge (' + hvad + '): ' + o.map(function (x) { return x.n; }).join(' · '));
    if (!b || !syn(b)) { MAAL.push('Besøgende vises ikke (' + hvad + ')'); return; }
    tjek(o.length && o[0].e !== b && !o[0].e.contains(b), '36) Besøgende på hjemmesiden står først under genvejene (' + hvad + ': ' + o.slice(0, 3).map(function (x) { return x.n; }).join(' · ') + ')');
    if (innerWidth < 1440) [['#hjFaner, [data-doer="hjafd-todo"]', 'To-do'], ['#bsInde', 'Aktivitet'], ['[data-doer="hjafd-aftaler"]', 'Kommende aftaler']].forEach(function (x) { var e = [].filter.call(c().querySelectorAll(x[0]), syn)[0]; if (e) tjek(Rr(b).top > Rr(e).top + 1, '36) Besøgende står over ' + x[1] + ' under 1440 (' + hvad + ': ' + Math.round(Rr(b).top) + ' mod ' + Math.round(Rr(e).top) + ')'); });
    var kilder = function () { return [].filter.call(b.querySelectorAll('.hj-bs-rk, .hj-bs-et, .hj-bs-liste'), function (e) { return syn(e) && !e.classList.contains('hj-bs-nu') && !e.closest('.hj-bs-nu'); }).length; };
    var fold = b.querySelector('.hjr-bs-fold, [aria-expanded]'), nuR = [].filter.call(b.querySelectorAll('.hj-bs-nu'), syn)[0], ga = [].filter.call(b.querySelectorAll('.hj-bs-ver a'), syn)[0];
    tjek(kilder() === 0, '36) kildelisten i Besøgende er synlig før tryk (' + kilder() + ' rækker; ' + hvad + ')');
    tjek(!!nuR && !!fold && fold.getAttribute('aria-expanded') === 'false', '36) Besøgende har ikke rækken »Lige nu« med en lukket fold-pil (' + hvad + ')');
    tjek(!!ga, '36) »Åbn Google Analytics« står ikke ved overskriften (' + hvad + ')');
    if (fold) { var lag = function () { var u = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); u['l:' + k] = localStorage.getItem(k); } for (var j = 0; j < sessionStorage.length; j++) { var k2 = sessionStorage.key(j); u['s:' + k2] = sessionStorage.getItem(k2); } } catch (e) {} return JSON.stringify(u); }, foer = lag();
      fold.click(); await V(250); b = document.getElementById('bsBesoeg'); tjek(kilder() > 0, '36) kilderne kommer ikke frem ved tryk på »Lige nu« (' + hvad + ')'); tjek(lag() === foer, '36) den åbne Besøgende huskes (lager ændret ved tryk; ' + hvad + ')');
      var f2 = b.querySelector('.hjr-bs-fold, [aria-expanded]'); if (f2) { f2.click(); await V(200); } } };
  /* 37) Kapløbet (Ida 27/12: »kapløbet skulle kun være de første 5«): højst de 5, der er kommet længst, intet »Se alle«, ingen »+N denne uge« eller »Stille i N dage« — med 6, 13 og 40 kunder */
  var kapTjek = async function () { if (typeof DT === 'undefined' || !DT.kunder || !DT.kunder.length) { tjek(false, '37) ingen kunder til Kapløbet'); return; } var base = DT.kunder.slice(), maalt = [];
    for (var ni = 0; ni < 3; ni++) { var n = [6, 13, 40][ni]; DT.kunder = []; for (var i = 0; i < n; i++) DT.kunder.push(Object.assign({}, base[i % base.length], { k: 'ZZK' + i, firma: 'Kunde ' + (i + 1), navn: 'Kunde ' + (i + 1), laengstN: ((i * 37) % n) * 100 + i }));
      try { var kel = document.getElementById('bsKap'); if (kel) kel.__kap = ''; kapTegn(); } catch (e) {} await V(150);
      var kb2 = [].filter.call(document.querySelectorAll('#bsKap .kap-bane'), syn), forv = DT.kunder.slice().sort(function (a, b) { return b.laengstN - a.laengstN; }).slice(0, 5).map(function (r) { return r.firma; }), nv = kb2.map(function (b) { return (b.querySelector('.kap-navn') || b).textContent.trim(); });
      maalt.push(n + ':' + kb2.length);
      tjek(kb2.length === Math.min(5, n), '37) Kapløbet viser ' + kb2.length + ' heste med ' + n + ' kunder (højst 5)');
      tjek(nv.join('|') === forv.slice(0, kb2.length).join('|'), '37) Kapløbet viser ikke de 5, der er kommet længst, med ' + n + ' kunder (' + nv.join(', ') + ')');
      tjek(![].some.call(document.querySelectorAll('#bsKap .kap-alle, #bsKap .kap-uge'), function (e) { return syn(e) && e.textContent.trim(); }), '37) »Se alle«, »+N denne uge« eller »Stille i N dage« står i Kapløbet (' + n + ' kunder)'); }
    MAAL.push('Kapløbet ' + maalt.join(' '));
    DT.kunder = base; try { var kel2 = document.getElementById('bsKap'); if (kel2) kel2.__kap = ''; kapTegn(); } catch (e) {} await V(150); };
  /* 38) »Aktive kunder lige nu« står øverst over Kommende aftaler (Ida 27/12 kl. ca. 12; Le Chef: Aktivitet-flisen med de aktive kunder øverst er første afsnit i sin spalte og i én spalte, også tom) */
  var aktOeverst = function (hvad) { var C3 = c(), ak = document.getElementById('bsInde'), af = [].filter.call(C3.querySelectorAll('[data-doer="hjafd-aftaler"]'), syn)[0], idg = [].filter.call(C3.querySelectorAll('[data-doer="hjafd-idag"]'), syn)[0];
    if (!ak || !syn(ak)) { tjek(false, '38) Aktivitet vises ikke (' + hvad + ')'); return; }
    var foerste = [].filter.call(ak.querySelectorAll('.hjr-akt > .hjr-rk, .ind-fl:not(.ind-dag) .ind-rk, .ind-fl:not(.ind-dag) .bs3-tom'), syn)[0], ft = foerste ? foerste.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) : '';
    tjek(!!foerste && (foerste.classList.contains('hjr-inde') || /Ingen er inde lige nu/.test(ft) || !!foerste.querySelector('.ind-prik')), '38) øverst i Aktivitet står hverken de aktive kunder eller »Ingen er inde lige nu.« (' + hvad + ': »' + ft + '«)');
    if (af) tjek(Rr(ak).top < Rr(af).top - 1 && (!foerste || Rr(foerste).bottom <= Rr(af).top), '38) »Aktive kunder lige nu« står ikke over Kommende aftaler (' + hvad + ': ' + Math.round(Rr(ak).top) + ' mod ' + Math.round(Rr(af).top) + ')');
    var o = afsOrden(), ar = Rr(ak), sammeSp = o.filter(function (x) { var r = Rr(x.e); return r.left < ar.right - 1 && r.right > ar.left + 1; });
    tjek(sammeSp.length && (sammeSp[0].e === ak || sammeSp[0].e.contains(ak)), '38) Aktivitet er ikke første afsnit i sin spalte (' + hvad + ': ' + sammeSp.slice(0, 3).map(function (x) { return x.n; }).join(' · ') + ')');
    MAAL.push('Aktivitet øverst (' + hvad + '): »' + ft + '« · ' + (idg && Rr(idg).left < ar.right - 1 && Rr(idg).right > ar.left + 1 ? 'én spalte' : 'to spalter'));
  };
  var aktTomTjek = async function () { var gA = INDE.aktive; try { INDE.aktive = []; INDE.seneste = INDE.idag.slice(); var el = document.getElementById('bsInde'); if (el) el.__indeHtml = ''; indeTegn(); } catch (e) {} await V(300); try { hjrOrden(); } catch (e) {} await V(150);
    aktOeverst('ingen er inde'); INDE.aktive = gA; INDE.seneste = INDE.aktive.concat(INDE.idag); try { var el2 = document.getElementById('bsInde'); if (el2) el2.__indeHtml = ''; indeTegn(); } catch (e) {} await V(300); };
  /* 39) »I dag« kan ses uden at rulle i Idas vindue 1200×750 (Le Chef 27/12, vej a): med 0 og 1 inde lige nu og 8 tidligere rækker står »I dag«-overskriften og første række over sidens faste fod; med 3 inde kun en måling (de aktive skæres aldrig væk) */
  var synBund = function (e) { var H = innerHeight, a = e.parentElement; while (a && a !== document.body) { var cs = getComputedStyle(a); if (/(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) { H = Math.min(H, Rr(a).bottom); break; } a = a.parentElement; } [].forEach.call(document.querySelectorAll('#dashFooter, body *'), function (f) { if (f.closest('#dside-overblik')) return; var cs = getComputedStyle(f); if (!/(fixed|sticky)/.test(cs.position) || !syn(f)) return; var r = Rr(f); if (r.width > innerWidth * 0.4 && r.bottom >= innerHeight - 1 && r.top > innerHeight * 0.5) H = Math.min(H, r.top); }); return H; };   /* sidens faste fod (#dashFooter, fixed i bunden) dækker de nederste px */
  var tilTop = function () { try { scrollTo(0, 0); var sk = document.scrollingElement; if (sk) sk.scrollTop = 0; [].forEach.call(document.querySelectorAll('#dashMain, #dashMain *'), function (e) { if (e.scrollTop) e.scrollTop = 0; }); var m = document.getElementById('dashMain'); if (m) m.scrollTop = 0; } catch (e) {} };
  var idagFold = function (hvad, kunMaal) { tilTop();
    var C3 = c(), i = [].filter.call(C3.querySelectorAll('[data-doer="hjafd-idag"]'), syn)[0]; if (!i) { tjek(false, '39) »I dag« vises ikke (' + hvad + ')'); return; }
    var ov = i.querySelector('.bs3-ver') || i, rk = [].filter.call(i.querySelectorAll('.bs3-fl'), syn)[0], ak = [].filter.call(document.querySelectorAll('#bsInde .hjr-rk, #bsInde .ind-rk'), syn), H = synBund(i);
    var ob = Rr(ov).bottom, rb = rk ? Rr(rk).bottom : 0, ai = document.getElementById('bsInde'), over = ai && syn(ai) && Rr(ai).bottom <= Rr(i).top + 1;
    MAAL.push('I dag ved ' + innerWidth + '×' + innerHeight + ' (' + hvad + '): synligt til ' + Math.round(H) + ', overskrift bund ' + Math.round(ob) + ', første række bund ' + Math.round(rb) + ', Aktivitet ' + (over ? 'over' : 'ved siden af') + ' I dag med ' + ak.length + ' synlige rækker');
    if (!kunMaal) tjek(ob <= H && rk && rb <= H, '39) »I dag« kan ikke ses uden at rulle ved ' + innerWidth + '×' + innerHeight + ' (' + hvad + ': synligt til ' + Math.round(H) + ', overskrift ' + Math.round(ob) + ', første række ' + Math.round(rb) + ' px)'); };
  var idagFoldMange = async function () { var gA = INDE.aktive, gD = INDE.idag, bA = gA.concat(gD);
    for (var vi = 0; vi < 3; vi++) { var nI = [0, 1, 3][vi], ny = []; for (var j = 0; j < nI + 8; j++) ny.push(Object.assign({}, bA[j % bA.length], { kode: 'ZZA' + j })); INDE.aktive = ny.slice(0, nI); INDE.idag = ny.slice(nI); INDE.seneste = ny;
      try { var el = document.getElementById('bsInde'); if (el) el.__indeHtml = ''; indeTegn(); } catch (e) {} await V(300); try { hjrOrden(); } catch (e) {} await V(150);
      idagFold(nI + ' inde + 8 tidligere', nI === 3); }
    INDE.aktive = gA; INDE.idag = gD; INDE.seneste = gA.concat(gD); try { var el2 = document.getElementById('bsInde'); if (el2) el2.__indeHtml = ''; indeTegn(); } catch (e) {} await V(300); };
  /* 29) intet går ud over sit afsnits indre højre kant (Le Chef 27/12: Alle kunder gik 40 px ud over kanten på billedet, og prøven så det ikke) — målt med getBoundingClientRect på computeren */
  var kantTjek = function (hvad) { if (innerWidth < 900) return; var C2 = c(), afs = [].filter.call(C2.querySelectorAll('[data-doer], #dtTabelSek, #bsInde, #bsBesoeg, #hjFaner'), syn).filter(function (a, i, L) { return !L.some(function (b) { return b !== a && b.contains(a); }); });
    afs.forEach(function (a) { var q = getComputedStyle(a), ind = Rr(a).right - (parseFloat(q.paddingRight) || 0) - (parseFloat(q.borderRightWidth) || 0), navn = a.id ? '#' + a.id : a.getAttribute('data-doer'), ud = [], udN = [];
      [].forEach.call(a.querySelectorAll('*'), function (e) { if (!syn(e) || e.closest('svg')) return; var r = Rr(e); if (r.right > ind + 1) { ud.push(Math.round(r.right - ind)); if (ud.length <= 3) udN.push((e.className && e.className.baseVal === undefined ? String(e.className).split(' ')[0] : e.tagName) + ' ' + Math.round(r.width) + '/' + Math.round(ind - Rr(a).left)); } });
      tjek(!ud.length, '29) ' + ud.length + ' elementer går op til ' + (ud.length ? Math.max.apply(null, ud) : 0) + ' px ud over afsnittet ' + navn + ' (' + hvad + (udN.length ? ': ' + udN.join(', ') : '') + ')'); }); };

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
      try { LIVE_DATA = Object.assign({ akt: {}, lek: {}, m0: [] }, (typeof LIVE_DATA !== 'undefined' && LIVE_DATA) || {}, { hentet: Date.now(), koeb: [{ id: 'hrk1', tid: HJT(60), kode: 'ZZLYK', butik: 'Lykkes aps', navn: 'Lykke Viborg Ustrup', rabat: 'RINGKOBING2026', kr: 4995 }, { id: 'hrk2', tid: HJT(120), kode: 'ZZFRE', butik: 'Frederikkestorm_', navn: 'Frederikke Storm', rabat: '', kr: 4995 }, { id: 'hrk0', tid: HJT(90), kode: 'ZZCAM', butik: 'Psykolog Camilla Holmgaard · Parterapi og samtaler i Midtjylland', navn: 'Camilla Holmgaard', rabat: 'GAVEKORT-JUL-2026', kr: 0 }], ga: { ok: true, lige_nu: 3, periode: { maaned: { besoeg: 412, personer: 330, rigtige: 188 } }, kilder: [{ kilde: 'google', besoeg: 160, rigtige: 81 }, { kilde: 'instagram.com', besoeg: 120, rigtige: 54 }, { kilde: '(direct)', besoeg: 70, rigtige: 31 }, { kilde: 'facebook.com', besoeg: 40, rigtige: 15 }, { kilde: 'chatgpt.com', besoeg: 9, rigtige: 7 }], sider: [], mails: [] } }); window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {}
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
    MAAL.push('årsag slukket: ' + afsOrden().slice(0, 5).map(function (x) { var r = Rr(x.e), pe = x.e.parentElement; return x.n + ' [' + Math.round(r.left) + ',' + Math.round(r.top) + ' b' + Math.round(r.width) + ' i #' + (pe && (pe.id || String(pe.className).split(' ')[0])) + ']'; }).join(' · ') + ' · #hjNyTal ' + (function () { var t = document.getElementById('hjNyTal'), g = document.getElementById('hjNy'); return t && g ? (t.compareDocumentPosition(g) & 4 ? 'før' : 'efter') + ' #hjNy, forælder ' + getComputedStyle(t.parentElement).display + ' ' + getComputedStyle(t.parentElement).gridTemplateColumns : 'findes ikke'; })());
    if (innerWidth === 1200 && innerHeight <= 760) idagFold('slukket', true);
    MAAL.push('rækkefølge slukket: ' + afsOrden().map(function (x) { return x.n; }).join(' · ') + ' · kilder synlige ' + [].filter.call(c().querySelectorAll('#bsBesoeg .hj-bs-rk:not(.hj-bs-nu)'), syn).length);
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
      if (innerWidth < 1400) { var nA1 = (INDE.aktive || []).length, nD1 = (INDE.idag || []).length; tjek(rk.length === nA1 + Math.min(1, nD1), '1) Aktivitet under 1400 viser ' + rk.length + ' rækker — skal være alle ' + nA1 + ' inde + højst 1 tidligere (Le Chef 27/12, vej 1)'); }
      else tjek(rk.length >= 4 && rk.length <= 5, '1) Aktivitet viser ' + rk.length + ' rækker (højst 5)');
      tjek(alleRk === 12, '4) Aktivitet har ' + alleRk + ' rækker i alt (2 inde + 10 tidligere)');
      tjek(!rk.some(hvidFl), '1) en række i Aktivitet er sin egen flise');
      for (var i = 1; i < rk.length; i++) { var bt = getComputedStyle(rk[i]); tjek(bt.borderTopWidth === '1px' && bt.borderTopColor === 'rgb(222, 222, 222)' && Math.abs(Rr(rk[i]).top - Rr(rk[i - 1]).bottom) <= 1, '1) ingen 1 px #DEDEDE-streg mellem række ' + i + ' og ' + (i + 1) + ' (' + bt.borderTopWidth + ' ' + bt.borderTopColor + ')'); }
      rk.forEach(function (r, k) {
        var tt = r.querySelector('.hjr-t'), tid = r.querySelector('.ind-tid'), nv = r.textContent.trim().slice(0, 30);
        if (!tt || !tid) { tjek(false, '2) rækken »' + nv + '« mangler tekst eller tid'); return; }
        var l1 = r.querySelector('.hjr-l1'), l2 = r.querySelector('.hjr-l2');
        if (pc) {
          var lh = parseFloat(getComputedStyle(tt).lineHeight) || 20;
          /* Le Chef 26/12 (regel A trukket tilbage): ÉN linje, når teksten kan være der — ellers videre på næste linje, aldrig klippet */
          var kl = tt.cloneNode(true); kl.style.cssText = 'position:absolute!important;visibility:hidden!important;white-space:nowrap!important;display:inline!important;width:auto!important;max-width:none!important'; [].forEach.call(kl.querySelectorAll('*'), function (x) { x.style.setProperty('white-space', 'nowrap', 'important'); x.style.setProperty('display', 'inline', 'important'); }); r.appendChild(kl); var helB = kl.getBoundingClientRect().width; r.removeChild(kl);
          var plads = Rr(tid).left - Rr(tt).left - 8, lin = Math.round(Rr(tt).height / lh);
          if (helB <= plads) tjek(lin === 1, '2) rækken »' + nv + '« kan stå på én linje (' + Math.round(helB) + '/' + Math.round(plads) + ' px), men står på ' + lin);
          else tjek(lin <= Math.ceil(helB / plads) + 1, '2) rækken »' + nv + '« står på ' + lin + ' linjer');
          LINJER.push(nv.slice(0, 14) + ':' + lin);
          tjek(Rr(tid).right <= Rr(A).right - 15 && Rr(tt).left >= Rr(A).left + 15, '2) rækken »' + nv + '« står under 16 px fra flisens kant');
        } else {   /* 10) telefonen (Le Chef 26/12): linje 1 navn · virksomhed, linje 2 hvad de lavede med klokkeslættet til højre */
          if (!l1 || !l2 || !syn(l1) || !syn(l2)) { tjek(false, '10) rækken »' + nv + '« står ikke på to linjer (navn · virksomhed / hvad)'); return; }
          var h1 = parseFloat(getComputedStyle(l1).lineHeight) || 20, h2 = parseFloat(getComputedStyle(l2).lineHeight) || 18;
          LINJER.push(nv.slice(0, 14) + ':' + Math.round(Rr(l1).height / h1) + '+' + Math.round(Rr(l2).height / h2));
          tjek(Rr(l2).top >= Rr(l1).bottom - 1, '10) »hvad« står ikke på linje 2 i »' + nv + '«');
          tjek(Rr(tid).top >= Rr(l2).top - 3 && Rr(tid).bottom <= Rr(l2).bottom + 3 && Rr(tid).left >= Rr(l2).right - 1, '10) klokkeslættet står ikke til højre på linje 2 i »' + nv + '«');
          tjek(!/lektion|Var inde|Er inde/.test(l1.textContent) && l1.querySelector('.ind-n'), '10) linje 1 er ikke kun navn · virksomhed i »' + nv + '« (' + l1.textContent.trim() + ')');
          tjek(Rr(tid).right <= Rr(A).right - 15 && Rr(l1).left >= Rr(A).left + 15 && Rr(l1).right <= Rr(A).right - 15, '10) rækken »' + nv + '« står under 16 px fra flisens kant');
        }
        /* 13) handlingen og klokkeslættet klippes aldrig, og intet forkortes med »…« (Le Chef 26/12 sent: regel A trukket tilbage, v13) */
        if (!l2) tjek(false, '13) handlingen står ikke for sig i »' + nv + '« og kan klippes');
        else { var bx = pc ? Rr(tt) : Rr(A); tjek(l2.scrollWidth <= l2.clientWidth + 1 && Rr(l2).right <= bx.right + 1 && Rr(l2).right <= Rr(tid).left + 1, '13) handlingen »' + l2.textContent.trim() + '« er klippet i »' + nv + '«'); }
        tjek(tid.scrollWidth <= tid.clientWidth + 1 && Rr(tid).right <= Rr(A).right - 15, '13) klokkeslættet er klippet i »' + nv + '«');
        tjek(!/…/.test(tt.textContent), '13) »…« i Aktivitet-rækken »' + nv + '« (regel A er trukket tilbage, v13)');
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
    if (to) { var bsE = document.getElementById('bsBesoeg'), bsF = bsE ? [].filter.call(bsE.querySelectorAll('*'), function (e) { return syn(e) && hvidFl(e); }) : [];
      tjek(bsF.length === 1 && bsF[0].classList.contains('hjr-bs'), '9) Besøgende er ikke ÉN flise (' + bsF.length + ' fliser)');
      if (bsF[0]) { var bR = [].filter.call(bsF[0].querySelectorAll(':scope > .hjr-rk'), syn); tjek(bR.length === 1 && /Lige nu/.test(bR[0].textContent), '9) Besøgende viser andet end »Lige nu« før tryk (' + bR.length + ' rækker; Ida 27/12: foldet sammen)');
        var bFo = bsF[0].querySelector('.hjr-bs-fold'); if (bFo) { bFo.click(); var bF2 = document.querySelector('#bsBesoeg .hjr-bs'), bR2 = bF2 ? [].filter.call(bF2.querySelectorAll(':scope > .hjr-rk'), syn) : []; tjek(bR2.length === 6 && /Lige nu/.test(bR2[0].textContent) && /Google/.test(bR2[1].textContent) && /ChatGPT/.test(bR2[5].textContent), '9) Besøgende viser ikke Lige nu + de fem kilder efter tryk (' + bR2.length + ')'); var bFo2 = bF2 && bF2.querySelector('.hjr-bs-fold'); if (bFo2) bFo2.click(); } else tjek(false, '9) Besøgende har ingen fold-pil');
        for (var q = 1; q < bR.length; q++) { var bq = getComputedStyle(bR[q]); tjek(bq.borderTopWidth === '1px' && bq.borderTopColor === 'rgb(222, 222, 222)', '9) ingen 1 px #DEDEDE-streg over »' + bR[q].textContent.trim().slice(0, 14) + '«'); } }
      tjek(!bsE || !/Sidste 30 dage/.test(bsE.textContent), '9) »Sidste 30 dage« står stadig som grå etiket'); }
    if (A) {
    }
    /* 11) Kommende aftaler (Le Chef 26/12): kundens navn kun én gang; aldrig klippet eller »…« (v13) */
    var opst = [].filter.call(C.querySelectorAll('[data-doer="hjafd-aftaler"] .bs3-n'), function (e) { return syn(e) && /Opstartsmøde/.test(e.textContent); })[0];
    tjek(!!opst, '11) aftalen »Opstartsmøde …« mangler under Kommende aftaler');
    if (opst) { tjek((opst.textContent.match(/Psykolog Camilla Holmgaard/g) || []).length === 1, '11) navnet står to gange i aftalen (' + opst.textContent.trim() + ')');
      tjek(/Parterapi/i.test(opst.textContent), '11) virksomheden er væk fra aftalen (' + opst.textContent.trim() + ')');
      if (!pc) { var olh = parseFloat(getComputedStyle(opst).lineHeight) || 20, oq = getComputedStyle(opst);
        tjek(!/…/.test(opst.textContent) && opst.scrollHeight <= opst.clientHeight + 1 && !(oq.webkitLineClamp && oq.webkitLineClamp !== 'none'), '11) aftalen er klippet på telefonen'); MAAL.push('aftalen på telefonen ' + Math.round(Rr(opst).height / olh) + ' linjer'); } }
    /* 12) rækkefølgen på telefonen (Le Chef 27/12, efter Idas »dette skal stå øverst over kommende aftaler« og »Besøgende« aldrig først): Aktivitet · I dag · Kommende aftaler · To-do · Køb i dag · Kapløbet · Forretningen · Besøgende · Alle kunder — de afsnit, der kun er på computeren i dag, står heller ikke her */
    if (!pc) { var OR = ['Aktivitet', 'I dag', 'Kommende aftaler', 'To-do', 'Køb i dag', 'Kapløbet', 'Forretningen', 'Besøgende på hjemmesiden', 'Alle kunder i You got this'], aT = afd();
      var iO = aT.filter(function (x) { return OR.indexOf(x) > -1; }), skal = OR.filter(function (x) { return iO.indexOf(x) > -1; });
      tjek(iO.join('|') === skal.join('|') && aT.slice(0, 4).join('|') === 'Aktivitet|I dag|Kommende aftaler|To-do', '12) rækkefølgen på telefonen er ' + aT.join(' · '));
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
    /* 19b) Køb i dag: købsrækkerne lige høje, højst to linjer i en celle, intet »…« (Le Chef 26/12, v13) */
    if (to) { var kbR = [].filter.call(C.querySelectorAll('.lv-afd-koeb .lv-kb'), syn); if (kbR.length) { var kh = kbR.map(function (t) { return Math.round(Rr(t).height); }); tjek(Math.max.apply(null, kh) - Math.min.apply(null, kh) <= 1, '19) købsrækkerne har ulige højde (' + kh.join(',') + ')');
      kbR.forEach(function (t) { [].forEach.call(t.children, function (sp) { if (!syn(sp)) return; var lh = parseFloat(getComputedStyle(sp).lineHeight) || 20, n = Math.round(Rr(sp).height / lh); tjek(n <= 2, '19) »' + sp.textContent.trim().slice(0, 24) + '« står på ' + n + ' linjer i Køb i dag'); tjek(!(getComputedStyle(sp).textOverflow === 'ellipsis' && sp.scrollWidth > sp.clientWidth + 1) && !/…$/.test(sp.textContent.trim()), '19) »' + sp.textContent.trim().slice(0, 24) + '« klippes med »…« i Køb i dag'); }); }); } }
    if (to) { var kbA = C.querySelector('.lv-afd-koeb'); tjek(!!kbA, '19) Køb i dag mangler');
      if (kbA) { var tal = [].filter.call(kbA.querySelectorAll('.lv-tal'), syn); tjek(tal.length === 2 && tal.every(hvidFl) && !ov(Rr(tal[0]), Rr(tal[1]), -1), '19) »køb« og »kr.« står ikke i hver sin flise (' + tal.length + ')');
        var kf = [].filter.call(kbA.querySelectorAll('*'), function (e) { return syn(e) && hvidFl(e); }), ind2 = kf.filter(function (e) { var p2 = e.parentElement; while (p2 && p2 !== kbA) { if (hvidFl(p2)) return true; p2 = p2.parentElement; } return false; });
        tjek(!ind2.length, '19) flise i en flise i Køb i dag (' + ind2.length + ')');
        var kr2 = kf.map(Rr).sort(function (x, y) { return x.top - y.top; }); for (var q2 = 1; q2 < kr2.length; q2++) { var hul = kr2[q2].top - Math.max.apply(null, kr2.slice(0, q2).map(function (x) { return x.bottom; })); var hd = kbA.querySelector('.lv-kb-hoved'); if (hd && syn(hd) && Rr(hd).top >= kr2[q2].top - hul - 1 && Rr(hd).bottom <= kr2[q2].top + 1) hul -= Rr(hd).height; tjek(hul <= 24, '19) hul på ' + Math.round(hul) + ' px i Køb i dag'); }
        tjek(kf.length >= 4, '19) købene står ikke som rækkefliser (' + kf.length + ' fliser)'); } }
    /* 20) Aktivitet: navn og virksomhed står helt — aldrig forkortet (v13; regel A trukket tilbage 26/12) */
    [].filter.call(C.querySelectorAll('.hjr-akt > .hjr-rk'), syn).forEach(function (r) { var n2 = r.querySelector('.hjr-l1 > .ind-n'), v2 = r.querySelector('.hjr-l1 > .hjr-v'), nv2 = r.textContent.trim().slice(0, 24);
      tjek(!!n2 && n2.textContent.trim().length > 1 && !/…/.test(n2.textContent) && n2.getClientRects().length > 0, '20) navnet står ikke helt i »' + nv2 + '«');
      if (v2) tjek(!/…/.test(v2.textContent) && v2.getClientRects().length > 0, '20) virksomheden står ikke helt i »' + nv2 + '«'); });
    /* 21) Alle kunder: alle rækker lige høje, højst to linjer i en celle, og intet klippes med »…« (v13 24/12) */
    if (to) { var trR = [].filter.call(C.querySelectorAll('.dt-tabel tbody tr'), syn); if (trR.length) { var hs = trR.map(function (t) { return Math.round(Rr(t).height); }); tjek(Math.max.apply(null, hs) - Math.min.apply(null, hs) <= 1, '21) kunderækkerne har ulige højde (' + hs.join(',') + ')');
      trR.forEach(function (t) { [].forEach.call(t.children, function (td) { var rg = document.createRange(); rg.selectNodeContents(td); var tp = [].filter.call(rg.getClientRects(), function (q3) { return q3.width > 1; }).map(function (q3) { return (q3.top + q3.bottom) / 2; }); tjek(!tp.length || Math.max.apply(null, tp) - Math.min.apply(null, tp) < 30, '21) »' + td.textContent.trim().slice(0, 18) + '« står på mere end to linjer'); [td].concat([].slice.call(td.querySelectorAll('*'))).forEach(function (x) { if (syn(x) && getComputedStyle(x).textOverflow === 'ellipsis' && x.scrollWidth > x.clientWidth + 1) tjek(false, '21) »' + x.textContent.trim().slice(0, 18) + '« klippes med »…«'); }); }); }); } else tjek(false, '21) Alle kunder har ingen rækker'); }
    /* 23) »Alle kunder i You got this«: forløbsnavnet samlet på én linje i overskriftens farve og snit (Le Chef 26/12) */
    if (to) { var yg = [].filter.call(C.querySelectorAll('.bs3-ver, .dt-ver, h2, h3'), function (e) { return syn(e) && /You got this/.test(e.textContent); })[0];
      tjek(!!yg, '23) overskriften »Alle kunder i You got this« mangler');
      if (yg) { var yt = yg.firstElementChild || yg, yq = getComputedStyle(yt), ylh = parseFloat(yq.lineHeight) || parseFloat(yq.fontSize) * 1.3;
        tjek(Rr(yt).height <= ylh + 2, '23) overskriften går på flere linjer (' + Math.round(Rr(yt).height) + ' px)');
        var yd = [].filter.call(yt.querySelectorAll('*'), function (e) { var q = getComputedStyle(e); return q.color !== yq.color || q.fontFamily !== yq.fontFamily || q.fontWeight !== yq.fontWeight || q.fontSize !== yq.fontSize || q.fontStyle !== yq.fontStyle; });
        tjek(!yd.length && /Alle kunder i You got this/.test(yt.textContent) && yq.textTransform === 'none', '23) »You got this« står ikke i overskriftens farve og snit (' + yt.textContent.trim() + ')'); } }
    /* 24) tomme tilstande er husets tomme flise (hvid, 1 px #DEDEDE, skygge, 66 høj) — også »Ingen aftaler i dag.« */
    var tomF = function () { return [].filter.call(C.querySelectorAll('.bs3-tom, .bs3-fl'), function (e) { return syn(e) && /^Ingen /.test(e.textContent.trim()) && !e.querySelector('.bs3-fl'); }); };
    tomF().forEach(function (e) { var q = getComputedStyle(e); for (var an = e.parentElement; an && an !== C; an = an.parentElement) { var ab = getComputedStyle(an).backgroundColor; tjek(ab === 'rgba(0, 0, 0, 0)' || ab === 'transparent' || ab === 'rgb(244, 247, 250)', '24) »' + e.textContent.trim() + '« står i en flise (' + ab + ')'); } tjek(hvidFl(e) && q.borderTopWidth === '1px' && q.borderTopColor === 'rgb(222, 222, 222)' && Math.abs(Rr(e).height - 66) <= 1, '24) »' + e.textContent.trim() + '« er ikke husets tomme flise (' + Math.round(Rr(e).height) + ' px, ' + q.borderTopWidth + ' ' + q.boxShadow.slice(0, 20) + ')'); });
    MAAL.push('Aktivitets linjer ' + LINJER.join(' '));
    /* 25) INGEN »…« nogen steder på Hjem (v13 24/12, Le Chef 26/12): hverken text-overflow:ellipsis, der klipper, tegnet …, eller tekst klippet af overflow */
    (function () { var ell = [], tw = document.createTreeWalker(C, NodeFilter.SHOW_TEXT), tn; while ((tn = tw.nextNode())) { var pe = tn.parentElement; if (pe && syn(pe) && /…/.test(tn.nodeValue)) ell.push('tegnet … i »' + tn.nodeValue.trim().slice(0, 30) + '«'); }
      [].forEach.call(C.querySelectorAll('*'), function (e) { if (!syn(e) || e.closest('svg, input, textarea, button.kv-menuknap') || e.clientWidth < 4) return; var q = getComputedStyle(e); var harTekst = [].some.call(e.childNodes, function (x) { return x.nodeType === 3 && x.nodeValue.trim(); }); if (!harTekst) return;
        if (e.scrollWidth > e.clientWidth + 1 && (q.textOverflow === 'ellipsis' || /hidden|clip/.test(q.overflowX))) ell.push((q.textOverflow === 'ellipsis' ? '»…« ' : 'klippet ') + '»' + e.textContent.trim().slice(0, 30) + '«');
        if (q.webkitLineClamp && q.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1) ell.push('line-clamp »' + e.textContent.trim().slice(0, 30) + '«'); });
      ell.forEach(function (x) { tjek(false, '25) ' + x); }); if (!ell.length) tjek(true, ''); })();
    /* 26) To-do: ingen beholder skinner igennem mellem fliserne — alle forfædre til to-do-fliserne er gennemsigtige, uden kant og skygge (Le Chef 26/12) */
    [].filter.call(C.querySelectorAll('#bsTodoHjem .hjt-rk, .hjt-felt'), syn).slice(0, 2).forEach(function (f) { for (var an = f.parentElement; an && an !== C; an = an.parentElement) { var qa = getComputedStyle(an), bw = ['Top', 'Right', 'Bottom', 'Left'].some(function (sd) { return parseFloat(qa['border' + sd + 'Width']) > 0 && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(qa['border' + sd + 'Color']); });
      tjek((qa.backgroundColor === 'rgba(0, 0, 0, 0)' || qa.backgroundColor === 'rgb(244, 247, 250)') && qa.boxShadow === 'none' && !bw, '26) beholderen ' + (an.id ? '#' + an.id : '.' + String(an.className).split(' ')[0]) + ' om To-do skinner igennem (' + qa.backgroundColor + ' · ' + qa.boxShadow.slice(0, 30) + (bw ? ' · kant' : '') + ')'); } });
    /* 27) To-do: mindst 12 px luft over og under teksten i hver række */
    [].filter.call(C.querySelectorAll('#bsTodoHjem .hjt-liste .hjt-rk'), syn).forEach(function (rr) { var nn = rr.querySelector('.hjt-n'); if (!nn || !syn(nn)) return; var a = Rr(rr), b = Rr(nn); tjek(b.top - a.top - 1 >= 11.5 && a.bottom - 1 - b.bottom >= 11.5, '27) To-do »' + nn.textContent.trim().slice(0, 20) + '« har ' + Math.round(b.top - a.top - 1) + '/' + Math.round(a.bottom - 1 - b.bottom) + ' px luft (mindst 12)'); });
    /* 28b) Alle kunder: ingen række går ud over afsnittets højre kant (Kolonner-knappens kant) — set 27/12, da Virksomhed og Kode fik deres egen bredde */
    if (to) { var ds = C.querySelector('#dtTabelSek'), kk2 = C.querySelector('#dtKolKnap'); if (ds && kk2 && syn(kk2)) [].filter.call(ds.querySelectorAll('.dt-tabel tbody tr'), syn).forEach(function (tr) { tjek(Rr(tr).right <= Rr(kk2).right + 1, '28) rækken »' + tr.textContent.trim().slice(0, 20) + '« går ' + Math.round(Rr(tr).right - Rr(kk2).right) + ' px ud over Alle kunder'); }); }
    /* 28) Alle kunder (computer): Virksomhed og Kode står på én linje (Le Chef 26/12: »Ja · efter 5 t.« og »Psykolog Camilla Holmgaard«) */
    if (pc) { var thK = [].map.call(C.querySelectorAll('.dt-tabel thead th'), function (h) { return h.getAttribute('data-k'); });
      ['firma', 'adgang'].forEach(function (kk) { var ix = thK.indexOf(kk); if (ix < 0) return; [].filter.call(C.querySelectorAll('.dt-tabel tbody tr'), syn).forEach(function (tr) { var td = tr.children[ix]; if (!td || !td.textContent.trim()) return; var rg = document.createRange(); rg.selectNodeContents(td); var mid = [].filter.call(rg.getClientRects(), function (q3) { return q3.width > 1; }).map(function (q3) { return Math.round((q3.top + q3.bottom) / 2); }); var kl2 = document.createElement('span'); kl2.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(td.firstElementChild || td).font; kl2.textContent = td.textContent.trim(); document.body.appendChild(kl2); var nb = kl2.getBoundingClientRect().width; kl2.remove(); if (nb <= (kk === 'firma' ? 250 : 140)) tjek(!mid.length || Math.max.apply(null, mid) - Math.min.apply(null, mid) < 6, '28) »' + td.textContent.trim().slice(0, 26) + '« står ikke på én linje i Alle kunder'); }); }); }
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
    } else if (to) tjek(false, '3) Hjem står ikke i to spalter på computeren');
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
      try { var dg24 = data; data = function () { dg24(); try { LIVE_DATA.koeb = []; window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {} }; await tegn(true); await bsTjek('tom I dag og Køb i dag'); aktOeverst('tom I dag og Køb i dag'); data = dg24; } catch (e) { tjek(false, '36) tom I dag og Køb kunne ikke måles: ' + e.message); }
      data = dataGem; } catch (e) { tjek(false, '24) tom dag kunne ikke måles: ' + e.message); }
    /* 29) med de grimme data … */
    try { await tegn(true); try { hjrDtBredde(); } catch (e) {} await V(400); kantTjek('grimme data'); luftTjek('grimme data'); helTjek('grimme data'); await bsTjek('grimme data'); aktOeverst('grimme data'); await aktTomTjek(); kbLuft('grimme data'); talHj(); aftTlf(); todoSky(); flugt('grimme data'); await aktEnh('grimme data'); } catch (e) { tjek(false, '29) kunne ikke måles: ' + e.message); }
    /* … og med billedets data (navne i rigtige længder: længst »Psykolog Camilla Holmgaard« og »Frederikkestorm_«) */
    try { var vkGem = VIRKSOMHEDSKODER.ZZCAM, dtGem = DT.kunder, dataGem = data; VIRKSOMHEDSKODER.ZZCAM = 'Psykolog Camilla Holmgaard';
      /* billedets køb (samme som opskriften hjem-rolig.js, Le Chef 27/12) */
      data = function () { dataGem(); try { LIVE_DATA.koeb = [{ id: 'bk1', tid: HJT(60), kode: 'ZZLYK', butik: 'Lykkes aps', navn: 'Lykke Viborg Ustrup', rabat: 'RINGKOBING2026', kr: 4995 }, { id: 'bk2', tid: HJT(120), kode: 'ZZFRE', butik: 'Frederikkestorm_', navn: 'Frederikke Storm', rabat: '', kr: 4995 }, { id: 'bk0', tid: HJT(90), kode: 'ZZCAM', butik: 'Psykolog Camilla Holmgaard', navn: 'Camilla Holmgaard', rabat: 'GAVEKORT-JUL-2026', kr: 0 }]; window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {} };
      await tegn(true);
      /* billedets kunder (samme som opskriften hjem-rolig.js): længst »Psykolog Camilla Holmgaard«, »Frederikkestorm_«, RINGKOBING2026, »For 12 dage siden«, øvelser, der venter */
      var dg = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return datoDK(d); }, ln = function (id) { var v = String(id).split('-'); return (parseInt(v[0], 10) - 1) * 1000 + (parseInt(v[1], 10) || 0); };
      var KB = function (k, firma, navn, status, lek, P, uge7, sidstN, koebtN, set, aabne, rabat, venter) { return { k: k, firma: firma, navn: navn, tlf: '', mail: '', status: status, login: status === 'spor' || status === 'staa', set: set, aabne: aabne, setAabne: set, sidst: sidstN === null ? '' : dg(sidstN), sidstDage: sidstN, rabat: rabat, adgang: '', adgangTimer: status === 'spor' || status === 'staa' ? 5 : null, fbN: 0, fbSnit: 0, naaet: lek ? lekVisNr(lek) : '', venter: venter || 0, venterFra: venter ? '1.3' : '', skubbet: '', laengst: lek ? lekVisNr(lek) : '', laengstN: lek ? ln(lek) : 0, laengstP: P, uge7: uge7, koebt: dg(koebtN), koebtDage: koebtN, uge: Math.max(1, Math.floor(koebtN / 7) + 1) }; };
      DT.kunder = [KB('ZZACO', 'ACORNS.dk', 'Anne Keilberg', 'spor', '4-2', 0.42, 3, 0, 23, 14, 16, '', 0), KB('ZZHIN', 'Hinges Hus', 'Line Hinge', 'spor', '3-3', 0.3, 2, 1, 18, 10, 12, 'RINGKOBING2026', 0), KB('ZZLIN', 'Lines Blomster', 'Line Holm', 'staa', '2-2', 0.17, 0, 6, 16, 6, 10, '', 2), KB('ZZMIA', 'Mia Kirk Nørgaard', 'Mia Kirk Nørgaard', 'staa', '1-3', 0.07, 0, 12, 14, 3, 8, '', 1), KB('ZZCAM', 'Psykolog Camilla Holmgaard', 'Camilla Holmgaard', 'ikke', '', 0, 0, null, 4, 0, 4, 'RINGKOBING2026', 0), KB('ZZFRE', 'Frederikkestorm_', 'Frederikke Storm', 'ny', '', 0, 0, null, 0, 0, 4, '', 0)];
      try { dtTegn(); } catch (e) {} try { if (typeof dtTabelGenTegn === 'function') dtTabelGenTegn(); } catch (e) {} await V(600);
      try { var tbD = c().querySelector('#dtTabelSek .dt-tabel'); if (tbD && syn(tbD)) { var gkD = tbD.style.getPropertyValue('--dt-gk'); tbD.style.setProperty('--dt-gk', gkD.split(/\s+(?![^(]*\))/).map(function () { return 'min-content'; }).join(' ')); var minD = getComputedStyle(tbD).gridTemplateColumns; tbD.style.setProperty('--dt-gk', gkD); MAAL.push('kolonnernes mindstebredde ' + [].map.call(tbD.querySelectorAll('thead th'), function (h, i) { return (h.getAttribute('data-k') || '?') + ':' + Math.round(parseFloat(minD.split(' ')[i])); }).join(',') + ' / ' + Math.round(Rr(tbD).width)); } } catch (e) {} try { hjrDtBredde(); } catch (e) {} await V(300); kantTjek('billedets data'); aktOeverst('billedets data'); if (innerWidth === 1200 && innerHeight <= 760) { idagFold('billedets data', true); await idagFoldMange(); } await kapTjek(); kbLuft('billedets data'); kbD('billedets data'); flugt('billedets data'); aftTlf(); await aktEnh('billedets data'); koebTjek(); luftTjek('billedets data'); helTjek('billedets data'); if (to) { var camR = [].filter.call(c().querySelectorAll('#dtTabelSek .dt-tabel tbody td'), function (td) { return syn(td) && td.textContent.trim() === 'Psykolog Camilla Holmgaard'; })[0], camE = camR && (camR.querySelector('.dt-navn, .dt-egen, a, span') || camR); if (camE) { var camL = Math.round(Rr(camE).height / (parseFloat(getComputedStyle(camE).lineHeight) || 20)); MAAL.push('Camilla ' + camL + ' linje(r)'); tjek(camL <= 1, '28c) »Psykolog Camilla Holmgaard« står på ' + camL + ' linjer i Alle kunder (billedets data, Le Chef: én linje ved 1440)'); } else tjek(false, '28c) Camilla-cellen blev ikke fundet'); } VIRKSOMHEDSKODER.ZZCAM = vkGem; DT.kunder = dtGem; data = dataGem; } catch (e) { tjek(false, '29) kunne ikke måles med billedets data: ' + e.message); }
    HJEMROLIG_TAENDT = KOD; try { hjovsCssSync(); } catch (e) {}   /* kontakten tilbage, som den står i koden */
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log('SELE HJEMROLIG MAAL ' + W + ': ' + MAAL.join(' · ')); fejl.forEach(function (f) { console.log('SELE HJEMROLIG FEJL ' + W + ': ' + f); });
  console.log(fejl.length ? 'SELE HJEMROLIG FEJL ' + W + ': ' + fejl.length + ' fund' : 'SELE HJEMROLIG OK ' + n + ' ' + W + ': Aktivitet er én flise med streger, højst 5 rækker på én linje med klokkeslæt, øverst til højre, intet indhold væk (' + MAAL.join(' · ') + ')');
}, 2500);
