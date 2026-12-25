/* OPGCLIPS (Ida 17/12 via Le Chef: »jeg vil også gerne have sådan en vedhæftet symbol til højre i flisen i menuen ved opgaven så man kan se der er noget«). Kontakten tændes KUN i prøven (bygget slukket).
   Lektionens menu (Forløbet i venstre side) med alt åbent og modulets opgaver foldet ud: Opgave 9 (2.3, kontoudtoget, har »Materialer«) har en clips til højre i sin første flise — husets streg 1,6, #686868, 18 px — helt inde i flisen og til højre for titlen;
   opgaver uden materialer har ingen clips; slukket: ingen clips nogen steder. 390 og 1440. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 80)); });
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (m && m.lektioner[i]) m.lektioner[i].titel = t; }); oevelserFlet();
    var l = rdLek('synlig'), idS = String(l && l.id);
    tjek(typeof opgClipsHtml === 'function', 'opgClipsHtml findes ikke (clipsen er ikke bygget)');
    /* opgavefliserne står i lektionens menu (Forløbet i venstre side, som OPGMENU måler): åbn 2.3 og fold alle modulets opgaver ud */
    var modLek = (m && m.lektioner || []).filter(function (x) { return Array.isArray(x.ovelse) && x.ovelse.length; });
    var tegn = async function () { try { lukLektion(); } catch (e) {} LEK_OEV = null; visLektion(l.id); await V(1300); try { lukLekPop(); } catch (e) {}
      for (var q = 0; q < modLek.length; q++) { try { if (!lksOevAaben(modLek[q].id, false)) lksOevFold(modLek[q].id, false); } catch (e) {} } await V(700); };
    var tilFra = (typeof OPGCLIPS_TIL !== 'undefined') ? OPGCLIPS_TIL : false;
    tjek(tilFra === true, 'kontakten OPGCLIPS_TIL er ikke tændt (Idas klik »Ja, læg det ud« 18/12)');
    try { OPGCLIPS_TIL = false; } catch (e) {}
    await tegn();
    tjek(!document.querySelector('.lks-clips'), 'slukket: der står en clips i menuen');
    try { OPGCLIPS_TIL = tilFra; } catch (e) {}
    await tegn();   /* som kunden ser det: kontakten, som den står */
    var fl = [].filter.call(document.querySelectorAll('.lks-opg[data-opg-id]'), function (e) { return e.getBoundingClientRect().height > 0; });
    tjek(fl.length >= 2, 'fandt under to opgavefliser i menuen (' + fl.length + ')');
    var med = fl.filter(function (e) { return e.getAttribute('data-opg-id') === idS; }), uden = fl.filter(function (e) { return e.getAttribute('data-opg-id') !== idS; });
    tjek(med.length >= 1, 'Opgave 9 (kontoudtoget) står ikke i menuen');
    if (med[0]) { var c = med[0].querySelector('.lks-clips svg');
      tjek(!!c, 'Opgave 9 har ingen clips');
      if (c) { med[0].scrollIntoView({ block: 'center' }); await V(300);
        var cq = c.getBoundingClientRect(), fq = med[0].getBoundingClientRect(), tq = med[0].querySelector('.lks-lt').getBoundingClientRect(), st = getComputedStyle(c);
        tjek(cq.left >= fq.left && cq.right <= fq.right - 4 && cq.top >= fq.top && cq.bottom <= fq.bottom, 'clipsen står ikke helt inde i flisen');
        tjek(cq.left >= tq.right - 0.5, 'clipsen står ikke til højre for titlen');
        tjek(fq.right - cq.right <= 40, 'clipsen står ikke ude til højre (' + Math.round(fq.right - cq.right) + ' px fra kanten)');
        tjek(Math.round(cq.width) === 18 && Math.round(cq.height) === 18, 'clipsen er ikke 18 px som menuens ikoner (' + Math.round(cq.width) + ')');
        tjek(c.getAttribute('stroke-width') === '1.6' && /#686868/i.test(c.getAttribute('stroke') || ''), 'clipsen er ikke husets streg (1,6 · #686868)');
        var ram = document.elementFromPoint(cq.left + cq.width / 2, cq.top + cq.height / 2); tjek(!!ram && med[0].contains(ram), 'clipsen er dækket');
        tjek(cq.right <= innerWidth + 0.5, 'clipsen går ud over skærmkanten'); }
      tjek(med.slice(1).every(function (e) { return !e.querySelector('.lks-clips'); }), 'clipsen står på mere end opgavens første flise'); }
    tjek(uden.length >= 1 && uden.every(function (e) { return !e.querySelector('.lks-clips'); }), 'en opgave uden materialer har en clips');
    try { OPGCLIPS_TIL = tilFra; } catch (e) {} try { lukLektion(); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  tjek(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE OPGCLIPS FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.join(' | ') : 'SELE OPGCLIPS OK ' + n + ' ' + B + ': clipsen står kun på opgaver med materialer');
})();
