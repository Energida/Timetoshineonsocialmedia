/* AFTALER-ELLIPSE (REN FEJL, Chef 28/12 · byggetrådens fund på live 4034, mod låsen v13 24/12 »INGEN tekst klippes med … på Hjem, nogen steder«): i Kommende aftaler på Backstages Hjem
   klippes en lang titel med »…« ved 1200 og 1440 (»Opstartsmøde med Psykolog Camilla Holmgaard om forløbet · Psykolog Camilla Hol…«). Prøven lægger tre aftaler i hukommelsen (én med
   den lange titel og det lange firmanavn), tegner Hjem med HJOVS og kræver, at ingen tekst i »Kommende aftaler« klippes (text-overflow ellipsis eller line-clamp med skjult tekst), at
   hele titlen står i rækken, og at intet går ud over sin flise. Intet gemmes; alt sættes tilbage. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, tjek = function (b, t) { n++; if (!b) fejl.push(W + ": " + t); }, info = [];
  var gemA = (typeof CRM_AFTALER !== 'undefined') ? CRM_AFTALER : null, gemV = {};
  var LANG = 'Opstartsmøde med Psykolog Camilla Holmgaard om forløbet', FIRMA = 'Psykolog Camilla Holmgaard';
  try {
    try { dagensKortLuk(); } catch (e) {} ['turOverlay', 'dagensKort'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    [['ZZCAM', FIRMA], ['ZZACO', 'ACORNS.dk']].forEach(function (x) { gemV[x[0]] = VIRKSOMHEDSKODER[x[0]]; VIRKSOMHEDSKODER[x[0]] = { virksomhed: x[1], type: 'kursus', forloeb: 'YOU GOT THIS', aktiv: true }; });
    var dk = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return datoDK(x); };
    window.refreshKundeAftaler = window.refreshKundeAftaler;   /* uændret */
    CRM_AFTALER = [{ id: 'zzk1', dato: dk(1), tid: '10:00', tid_slut: '11:00', titel: LANG, kode: 'ZZCAM' }, { id: 'zzk2', dato: dk(3), tid: '13:00', titel: 'Ugentlig contentplanlægning', kode: 'ZZACO' }, { id: 'zzk3', dato: dk(5), titel: 'Personale briefing', kode: 'ZZACO' }];
    visDashSide('overblik'); await V(2500); try { await liveOverblikTegn(true); } catch (e) {} await V(900);
    var c = document.getElementById('dside-overblik'), af = c && c.querySelector('[data-doer="hjafd-aftaler"]');
    var syn = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    tjek(!!af && syn(af), '»Kommende aftaler« findes ikke på Hjem — prøven måler ikke det, den skal');
    if (af) {
      var tekst = (af.textContent || '').replace(/\s+/g, ' ');
      tjek(tekst.indexOf(LANG) > -1, 'den lange titel står ikke i Kommende aftaler (prøvens data nåede ikke frem)');
      [].forEach.call(af.querySelectorAll('*'), function (e) { if (!syn(e) || !e.textContent.trim()) return; var cs = getComputedStyle(e);
        if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) { fejl.push(W + ': »' + e.textContent.trim().slice(0, 60) + '« klippes med … (' + e.scrollWidth + '/' + e.clientWidth + ' px, .' + String(e.className).replace(/\s+/g, '.') + ', white-space ' + cs.whiteSpace + ')'); n++; }
        if (+cs.webkitLineClamp > 0 && e.scrollHeight > e.clientHeight + 1) { fejl.push(W + ': »' + e.textContent.trim().slice(0, 60) + '« klippes af line-clamp ' + cs.webkitLineClamp + ' (.' + String(e.className).replace(/\s+/g, '.') + ')'); n++; } });
      var rk = [].filter.call(af.querySelectorAll('*'), function (e) { return syn(e) && e.textContent.indexOf(LANG) > -1 && ![].some.call(e.children, function (k) { return k.textContent.indexOf(LANG) > -1; }); })[0];
      if (rk) { var r = rk.getBoundingClientRect(), fl = rk.closest('.bs3-fl, .bs-kf') || af, fr = fl.getBoundingClientRect(); info.push(Math.round(r.height) + ' px høj'); tjek(r.right <= fr.right + 1, 'titlen går ' + Math.round(r.right - fr.right) + ' px ud over sin flise'); tjek(rk.scrollWidth <= rk.clientWidth + 1, 'titlen er bredere end sin plads (' + rk.scrollWidth + '/' + rk.clientWidth + ')'); }
    }
  } catch (e) { fejl.push(W + ': prøven fejlede: ' + e.message); }
  finally { try { if (gemA) CRM_AFTALER = gemA; Object.keys(gemV).forEach(function (k) { if (gemV[k] === undefined) delete VIRKSOMHEDSKODER[k]; else VIRKSOMHEDSKODER[k] = gemV[k]; }); } catch (e) {} }
  console.log('SELE AFTALERKLIP ' + (fejl.length ? 'FEJL ' + W + ': ' + fejl.slice(0, 5).join(' ## ') : 'OK ' + n + ' ' + W + ': ingen tekst i Kommende aftaler klippes med …; den lange titel står hel (' + info.join(', ') + ')'));
}, 3000);
