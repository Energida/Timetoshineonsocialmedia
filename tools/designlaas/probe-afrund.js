/* AFRUND (Ida 14/12 22.15 via Le Chef): efter hver opgave i Modul 2 en afsluttende rød side bygget af opgavens røde forside (design D: »Opgave N«, streg, navnet).
   2.4: kundens fordeling i procent af alle aktiviteter (rød/gul/grøn/uden farve), hvert tal i sin egen hvide flise med grå ramme, summen 100 %, og Idas konklusion som tydelig pladsholder.
   2.3: Idas mening om Mine redskaber som pladsholder; 2.5–2.8: pladsholder. Slukket: siden »gennemført« er som før. Ingen tekst løber ud; én rød knap under flisen. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    var T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']], T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var r0 = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, r0, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    KURSUS_MODULER.forEach(function (mx) { (mx.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    oevelserFlet();
    var l3 = rdLek('synlig'); var d1 = rdPlus(rdIdag(), -2);
    var i3 = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[l3.id] = KURSUS_SVAR[l3.id] || {};
    KURSUS_SVAR[l3.id][ovNoegle(l3, i3)] = JSON.stringify({ dage: [d1], p: [{ id: 'k1', d: d1, t: 'Morgenmad', tid: '07.00–08.00', f: 'g' }, { id: 'k2', d: d1, t: 'Kundemøde', tid: '09.00–10.00', f: 'r' }, { id: 'k3', d: d1, t: 'Lavede mad', tid: '17.00–18.00', f: 'y' }, { id: 'k4', d: d1, t: 'Varebestilling', tid: '10.00–12.00', f: 'r' }, { id: 'k5', d: d1, t: 'Gåtur', tid: '16.00–17.00', f: '' }] });
    var vis = async function (l) { try { RD_SIDE = {}; } catch (e) {} LEK_OEV = { id: l.id, trin: 'gjort' }; visLektion(l.id); await V(900); LEK_OEV = { id: l.id, trin: 'gjort' }; lekOevTegn(); await V(500); return document.getElementById('lekOevPlads'); };
    /* slukket: som før (kontakten slukkes kun i prøven; tændt i appen fra Idas klik 15/12) */
    var AFR0 = AFRUND_TAENDT; AFRUND_TAENDT = false;
    var pl = await vis(rdLek('farve')); tjek(!pl.classList.contains('lk-afrund') && !pl.querySelector('.afr'), 'AFRUND står der, selv om kontakten er slukket');
    AFRUND_TAENDT = true;
    var STR = [];
    var TY = ['synlig', 'farve', 'aendre', 'usynlig', 'vedantager', 'kontrol'];
    for (var i = 0; i < TY.length; i++) { var l = rdLek(TY[i]); if (!l) { tjek(false, TY[i] + ': opgaven findes ikke'); continue; }
      pl = await vis(l); var nv = 'Opgave ' + opgNr(l.id);
      /* HVID OG LIGE STOR (Ida 15/12 via Le Chef: »Det er alfa og omega, at de fliser har samme størrelse. Og det er kun forsiden, der skal have den røde farve. Resten skal være hvide.«) */
      var cs = getComputedStyle(pl), rr = pl.getBoundingClientRect(); STR.push([nv, Math.round(rr.width), Math.round(rr.height)]);
      tjek(pl.classList.contains('lk-afrund') && cs.backgroundColor === 'rgb(255, 255, 255)' && parseFloat(cs.borderTopWidth) === 1 && cs.borderTopColor === 'rgb(222, 222, 222)' && cs.boxShadow && cs.boxShadow !== 'none', nv + ': afrundingen er ikke en hvid flise med 1 px grå ramme #DEDEDE og skygge — GRÅLÅSEN VEJ B, Idas klik 26/12 »Ja, læg det ud« (' + cs.backgroundColor + ', ' + cs.borderTopColor + ' ' + cs.borderTopWidth + ')');   /* VENDT 26/12: låsen 23/12 vælter HVIDRAMME 17/12 for afrundingen (Ida så den på billedet graab4006-afrund) */
      tjek(pl.scrollHeight <= pl.clientHeight + 1, nv + ': indholdet er højere end flisen (' + pl.scrollHeight + ' > ' + pl.clientHeight + ')');
      [].forEach.call(pl.querySelectorAll('.lof-nr, .lof-navn, .afr-ph, .afr-pct'), function (e) { var c = getComputedStyle(e).color; tjek(c === 'rgb(26, 26, 26)', nv + ': teksten »' + ren(e.textContent).slice(0, 20) + '« er ikke mørk (' + c + ')'); });
      tjek(ren((pl.querySelector('.lof-nr') || {}).textContent) === nv && !!pl.querySelector('.lof-streg') && ren((pl.querySelector('.lof-navn') || {}).textContent) === ren(lekOevForsideNavn(l)), nv + ': forsidens del (Opgave N · streg · navnet) mangler');
      /* TEKSTEN RETTES I STUDIO (Le Chef 15/12): ingen pladsholder nogensinde; 2.3 viser Idas ord (standard), de andre intet, til Ida skriver — og det, hun har gemt (ret_afr), står hos kunden */
      tjek(!pl.querySelector('.afr-ph') && !/Pladsholder|skrives her/i.test(ren(pl.textContent)), nv + ': afrundingen viser en pladsholder');
      var at = pl.querySelector('.afr-tekst'); tjek(TY[i] === 'synlig' ? !!at && /Mine redskaber/.test(at.textContent) : !at, nv + ': ' + (TY[i] === 'synlig' ? 'Idas ord om Mine redskaber står ikke' : 'en tom afrunding viser kunden en tekst'));
      var itR = rdItem(TY[i]); if (itR) { var glR = itR.ret_afr; itR.ret_afr = 'PRØVE afrunding ' + TY[i]; pl = await vis(l); tjek(ren((pl.querySelector('.afr-tekst') || {}).textContent) === 'PRØVE afrunding ' + TY[i], nv + ': det, Ida har skrevet i Studio, står ikke hos kunden'); if (glR == null) delete itR.ret_afr; else itR.ret_afr = glR; pl = await vis(l); } else tjek(false, nv + ': opgavens redskab findes ikke');
      [].forEach.call(pl.querySelectorAll('.afr *, .lof-navn, .lof-nr'), function (e) { if (!e.getClientRects().length) return; tjek(e.scrollWidth <= e.clientWidth + 1 || e.clientWidth === 0, nv + ': teksten »' + ren(e.textContent).slice(0, 20) + '« løber ud'); var r = e.getBoundingClientRect(), rp = pl.getBoundingClientRect(); tjek(r.bottom <= rp.bottom + 0.5 && r.top >= rp.top - 0.5, nv + ': »' + ren(e.textContent).slice(0, 20) + '« er skåret af foroven eller forneden'); tjek(r.right <= rp.right + 0.5 && r.left >= rp.left - 0.5, nv + ': »' + ren(e.textContent).slice(0, 20) + '« står uden for flisen'); });
      var roed = [].filter.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; }); tjek(roed.length === 1, nv + ': ' + roed.length + ' røde knapper under afrundingen (én)');
      if (TY[i] === 'farve') { var tl = [].slice.call(pl.querySelectorAll('.afr-tal')), p = {}; tl.forEach(function (t) { p[t.getAttribute('data-f')] = parseInt(ren((t.querySelector('.afr-pct') || {}).textContent), 10); });
        tjek(tl.length === 4 && p.r === 40 && p.y === 20 && p.g === 20 && p.a === 20, nv + ': fordelingen er ikke kundens egen (' + JSON.stringify(p) + '; skal være rød 40, gul 20, grøn 20, uden farve 20)');
        var tr = tl.map(function (t) { var r = t.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }); tjek(tr.every(function (x) { return Math.abs(x[0] - tr[0][0]) <= 1 && Math.abs(x[1] - tr[0][1]) <= 1; }), nv + ': procentfliserne er ikke lige store (' + tr.map(function (x) { return x.join('×'); }).join(', ') + ')');
        tl.forEach(function (t) { var c = getComputedStyle(t); tjek(c.backgroundColor === 'rgb(255, 255, 255)' && c.borderTopColor === 'rgb(222, 222, 222)', nv + ': tallet står ikke i sin egen hvide flise med grå ramme'); }); }
    }
    n++; if (!(STR.length === 6 && STR.every(function (x) { return Math.abs(x[1] - STR[0][1]) <= 1 && Math.abs(x[2] - STR[0][2]) <= 1; }))) fejl.unshift(hvor + 'afrundingens fliser er ikke lige store: ' + STR.map(function (x) { return x[0] + ' ' + x[1] + '×' + x[2]; }).join(', '));   /* først, så målene altid ses */
    if (0) tjek(STR.length === 6 && STR.every(function (x) { return Math.abs(x[1] - STR[0][1]) <= 1 && Math.abs(x[2] - STR[0][2]) <= 1; }), 'afrundingens fliser er ikke lige store: ' + STR.map(function (x) { return x[0] + ' ' + x[1] + '×' + x[2]; }).join(', '));
    AFRUND_TAENDT = AFR0;
    tjek(AFR0 === true, 'AFRUND er ikke tændt i appen (Idas klik 15/12)');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE AFRUND FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE AFRUND FEJL ' + f; }).join(' | ') : 'SELE AFRUND OK ' + B + ' (' + n + ' tjek)');
})();
