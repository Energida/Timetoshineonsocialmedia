/* REFLSPRING (Ida 29/12 kl. 09.35 via Chef, med billede af arket »Refleksion · … · Hvad gik godt?«: »der skal tilføjes en spring over knap her«).
   Kundens refleksionsark efter »Ja, postet« (opslagRefleksionVis). Intet gemmes i basen: ideUpdate er stubbet og tæller kun.
   BRUG-linjerne beskriver, hvad arket gør (til brugstabellen). REFLSPRING-tjekkene er Chefs afgørelser:
   A · »Spring over« ses (arkets egen .ark-luk) · B · samme bredde som »Gem« ±1 px, under »Gem«, 12 px imellem · C · tre tryk på Spring over lukker arket med 0 gemte felter ·
   D · tekst + Spring over gemmer teksten og viser næste spørgsmål · E · Gem på trin 1 viser trin 2, Gem på sidste trin lukker · F · 390: med tastaturet fremme (synlig højde 500) kan Gem og Spring over rulles frem over tastaturet.
   Prøven gælder kun med kontakten tændt (REFLSPRING_TIL eller ?reflspring=1); slukket måles BRUG og A (falder med vilje: knappen er skjult). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, H = innerHeight, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); }, B = function (t) { console.log('SELE REFLBRUG ' + W + ': ' + t); };
  var kald = [], glUpd = window.ideUpdate, id = 'TESTREFL' + Date.now();
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function (i, patch) { kald.push(JSON.parse(JSON.stringify(patch && patch.brief && patch.brief.refleksion || {}))); return Promise.resolve(true); };
    IDEER.push({ id: id, titel: 'Testopslag til refleksionen', type: 'Reel', status: 'Postet', brief: {} });
    var tilTaendt = (typeof reflSpringTil === 'function') && reflSpringTil();
    var slor = function () { return document.getElementById('arkSlor'); };
    var aaben = function () { var s = slor(); return !!(s && s.getClientRects().length && s.querySelector('.ark')); };
    var titel = function () { var h = document.querySelector('#arkSlor .ark-t'); return h ? h.textContent.trim() : ''; };
    var felt = function () { return document.getElementById('arkTekst'); };
    var skriv = function (t) { var f = felt(); if (f) { f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); } };
    var knap = function (sel) { var b = document.querySelector('#arkSlor ' + sel); return b && b.getClientRects().length ? b : null; };
    var aabn = async function () { try { arkLuk(true); } catch (e) {} await V(250); kald.length = 0; try { opslagRefleksionVis(id); } catch (e) { fejl.push('arket åbnede ikke: ' + e.message); } await V(700); };
    var swipe = async function (dx) { var k = document.querySelector('#arkSlor .ark'); if (!k) return; var mk = function (typ, x) { var e = new Event(typ, { bubbles: true }); var t = [{ clientX: x, clientY: 300 }]; Object.defineProperty(e, 'touches', { value: typ === 'touchend' ? [] : t }); Object.defineProperty(e, 'changedTouches', { value: t }); return e; }; k.dispatchEvent(mk('touchstart', 200)); k.dispatchEvent(mk('touchend', 200 + dx)); await V(400); };

    /* ---- BRUG: hvad arket gør ---- */
    await aabn(); B('åbner: ' + (aaben() ? 'ja' : 'nej') + ' · titel »' + titel() + '« · »Spring over« synlig: ' + (knap('.ark-luk') ? 'ja' : 'nej (.ark-luk display:' + (document.querySelector('#arkSlor .ark-luk') ? getComputedStyle(document.querySelector('#arkSlor .ark-luk')).display : 'findes ikke') + ')') + ' · kryds: ' + (knap('.ark-kryds') ? 'ja' : 'nej') + ' · prikker: ' + document.querySelectorAll('#arkSlor .refl-prikker span').length);
    skriv('Godt svar'); knap('.ark-send-pille').click(); await V(700); B('Gem med tekst på trin 1: gemt ' + JSON.stringify(kald) + ' · arket ' + (aaben() ? 'åbent, titel »' + titel() + '«' : 'lukket'));
    await aabn(); knap('.ark-send-pille').click(); await V(700); B('Gem uden tekst: gemt ' + kald.length + ' felter · arket ' + (aaben() ? 'åbent, titel »' + titel() + '«' : 'lukket'));
    await aabn(); skriv('Tabt?'); (knap('.ark-kryds') || { click: function () {} }).click(); await V(600); B('krydset med tekst: gemt ' + JSON.stringify(kald) + ' · arket ' + (aaben() ? 'åbent' : 'lukket'));
    await aabn(); skriv('Udenfor'); slor().dispatchEvent(new MouseEvent('click', { bubbles: true })); await V(500); B('klik udenfor med tekst: arket ' + (aaben() ? 'åbent' : 'lukket') + ' · gemt ' + kald.length);
    await aabn(); slor().dispatchEvent(new MouseEvent('click', { bubbles: true })); await V(500); B('klik udenfor uden tekst: arket ' + (aaben() ? 'åbent' : 'lukket'));
    await aabn(); skriv('Esc-tekst'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await V(500); B('Escape med tekst: arket ' + (aaben() ? 'åbent' : 'lukket') + ' · gemt ' + JSON.stringify(kald));
    await aabn(); skriv('Swipe-tekst'); await swipe(-120); B('swipe frem med tekst: titel »' + titel() + '« · gemt ' + JSON.stringify(kald)); await swipe(-120); B('swipe frem igen: titel »' + titel() + '«'); await swipe(120); B('swipe tilbage: titel »' + titel() + '«');
    await aabn(); var veje = [].filter.call(document.querySelectorAll('#arkSlor button, #arkSlor [role="button"], #arkSlor .refl-prikker span'), function (b) { return b.getClientRects().length; }).map(function (b) { return (b.textContent || b.getAttribute('aria-label') || b.className).trim().slice(0, 24); });
    B('synlige knapper på trin 1: ' + veje.join(' · ') + ' · vej til trin 2 med mus: ' + (tilTaendt ? 'Gem eller Spring over' : 'ingen (kun swipe med touch)'));

    /* ---- REFLSPRING ---- */
    await aabn();
    var sp = knap('.ark-luk'), gm = knap('.ark-send-pille');
    T(!!sp && /spring over/i.test(sp.textContent), 'A · »Spring over« ses ikke i arket');
    if (sp && gm) {
      var rs = sp.getBoundingClientRect(), rg = gm.getBoundingClientRect();
      T(Math.abs(rs.width - rg.width) <= 1, 'B · »Spring over« er ' + Math.round(rs.width) + ' bred, »Gem« ' + Math.round(rg.width));
      T(Math.abs((rs.left + rs.width / 2) - (rg.left + rg.width / 2)) <= 1, 'B · »Spring over« står ikke centreret under »Gem«');
      T(Math.abs(rs.top - rg.bottom - 12) <= 1, 'B · afstanden fra »Gem« til »Spring over« er ' + Math.round(rs.top - rg.bottom) + ' px, skal være 12');
      T(Math.abs(rs.height - rg.height) <= 1, 'B · »Spring over« er ' + Math.round(rs.height) + ' høj, »Gem« ' + Math.round(rg.height) + ' (husets knaphøjde: samme som Gem)');
      sp.click(); await V(600); sp = knap('.ark-luk'); if (sp) sp.click(); await V(600); var t3 = titel(); sp = knap('.ark-luk'); if (sp) sp.click(); await V(700);
      T(t3 === 'Hvad lærte du af dette opslag?', 'C · to tryk på Spring over viser ikke det sidste spørgsmål (»' + t3 + '«)');
      T(!aaben() && kald.length === 0, 'C · tre tryk på Spring over: arket ' + (aaben() ? 'står åbent' : 'lukket') + ', gemt ' + kald.length);
      await aabn(); skriv('Tekst før spring'); knap('.ark-luk').click(); await V(700);
      T(kald.length === 1 && kald[0].godt === 'Tekst før spring', 'D · tekst + Spring over gemmer ikke teksten (' + JSON.stringify(kald) + ')');
      T(aaben() && titel() === 'Hvad var svært?', 'D · efter tekst + Spring over står »' + titel() + '«, skal være »Hvad var svært?«');
      await aabn(); skriv('Godt'); knap('.ark-send-pille').click(); await V(700);
      T(aaben() && titel() === 'Hvad var svært?', 'E · Gem på trin 1 viser »' + (aaben() ? titel() : 'arket lukket') + '«, skal være »Hvad var svært?«');
      T(document.querySelectorAll('#arkSlor .refl-prikker span.on').length === 1 && document.querySelectorAll('#arkSlor .refl-prikker span')[1].classList.contains('on'), 'E · prikkerne følger ikke trinnet');
      knap('.ark-send-pille').click(); await V(700); skriv('Lært'); knap('.ark-send-pille').click(); await V(700);
      T(!aaben() && kald.length === 2 && kald[1].laert === 'Lært' && kald[1].godt === 'Godt', 'E · Gem på sidste trin: arket ' + (aaben() ? 'åbent' : 'lukket') + ', gemt ' + JSON.stringify(kald));
      if (W < 900) {
        await aabn(); var f = felt(); if (f) f.focus(); var KB = H - 500;
        try { if (typeof window.arkTastatur === 'function') window.arkTastatur({ height: 500, offsetTop: 0 }); } catch (e) {}
        await V(600);
        ['.ark-send-pille', '.ark-luk'].forEach(function (s) { var b = knap(s); if (!b) { T(false, 'F · ' + s + ' findes ikke'); return; } try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} var r = b.getBoundingClientRect(); T(r.top >= 0 && r.bottom <= 500 + 0.5, 'F · ' + s + ' kan ikke rulles frem over tastaturet (bund ' + Math.round(r.bottom) + ', kant 500)'); });
        try { if (typeof window.arkTastatur === 'function') window.arkTastatur({ height: H, offsetTop: 0 }); } catch (e) {}
      }
      /* G · krydset og Escape gemmer skrevet tekst først og lukker så (Chefs afgørelse b, Idas regel 15/12) */
      await aabn(); skriv('Tekst før kryds'); var kr = knap('.ark-kryds'); T(!!kr, 'G · krydset findes ikke'); if (kr) kr.click(); await V(800);
      T(!aaben() && kald.length === 1 && kald[0].godt === 'Tekst før kryds', 'G · tekst + kryds: arket ' + (aaben() ? 'åbent' : 'lukket') + ', gemt ' + JSON.stringify(kald));
      await aabn(); knap('.ark-luk').click(); await V(600); skriv('Tekst før Escape'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await V(800);
      T(!aaben() && kald.length === 1 && kald[0].svaert === 'Tekst før Escape', 'G · tekst + Escape på trin 2: arket ' + (aaben() ? 'åbent' : 'lukket') + ', gemt ' + JSON.stringify(kald));
      await aabn(); slor().dispatchEvent(new MouseEvent('click', { bubbles: true })); await V(500); B('tændt: klik udenfor med forudfyldt felt: arket ' + (aaben() ? 'åbent (som før)' : 'lukket'));
      /* H · undtagelsen gælder kun refleksionen: .ark-luk er stadig skjult i andre ark (reglen 7/10) */
      var andre = [['Ønsker til appen', function () { appOenskeAabn(); }], ['Fejl-arket', function () { fejlArkAaben(); }]], set = 0;
      for (var a2 = 0; a2 < andre.length; a2++) { try { arkLuk(true); } catch (e) {} await V(250); try { andre[a2][1](); } catch (e) {} await V(700);
        var lk = document.querySelector('#arkSlor .ark-luk'); if (lk) { set++; T(!lk.getClientRects().length, 'H · ' + andre[a2][0] + ': .ark-luk ses (skal være skjult, reglen 7/10)'); } }
      T(set >= 2, 'H · kun ' + set + ' andre ark med .ark-luk målt');
      try { arkLuk(true); } catch (e) {} await V(250); await aabn();
      /* I · øjelinjen står aldrig under krydset: lang opslagstitel, én linje, klippet med »…« (Chef 29/12) */
      try { arkLuk(true); } catch (e) {} await V(250);
      var lang = IDEER.find(function (x) { return String(x.id) === id; }); var gl = lang.titel;
      for (var ti of ['Tre looks med vinterstøvler', 'Tre looks med vinterstøvler til den travle mor der også vil se godt ud i december']) {
      lang.titel = ti; try { arkLuk(true); } catch (e) {} await V(250); await aabn(); var ey = document.querySelector('#arkSlor .ark-eye'), kx = knap('.ark-kryds');
      if (ey && kx) { var re = ey.getBoundingClientRect(), rk = kx.getBoundingClientRect(), cs = getComputedStyle(ey);
        var rg = document.createRange(); rg.selectNodeContents(ey); var synl = { l: re.left + parseFloat(cs.paddingLeft), r: re.right - parseFloat(cs.paddingRight) };
        var under = [].filter.call(rg.getClientRects(), function (q) { var l = Math.max(q.left, cs.overflow === 'hidden' ? synl.l : -1e9), r = Math.min(q.right, cs.overflow === 'hidden' ? synl.r : 1e9); return r > l && r > rk.left - 8 && l < rk.right && q.bottom > rk.top && q.top < rk.bottom; });
        var kant = re.right - parseFloat(cs.paddingRight); T(!(re.bottom > rk.top && re.top < rk.bottom) || kant <= rk.left - 8 + 0.5, 'I · øjelinjens tekstfelt når ind til krydset (højre kant ' + Math.round(kant) + ', krydset ' + Math.round(rk.left) + ', skal være 8 px fri)');
        T(!under.length, 'I · øjelinjens tekst går ind under krydset (eller nærmere end 8 px): ' + under.map(function (q) { return Math.round(q.left) + '–' + Math.round(q.right); }).join(', ') + ' mod krydset ' + Math.round(rk.left) + '–' + Math.round(rk.right));
        T(re.height <= parseFloat(cs.lineHeight || 0) * 1.5 + 2 || re.height <= 20, 'I · øjelinjen står på mere end én linje (' + Math.round(re.height) + ' px)');
        T(ey.scrollWidth > ey.clientWidth ? cs.textOverflow === 'ellipsis' : true, 'I · den lange titel klippes ikke med »…«'); }
      else T(false, 'I · øjelinjen eller krydset findes ikke');
      }
      lang.titel = gl; try { arkLuk(true); } catch (e) {} await V(250); await aabn();
      var ark = document.querySelector('#arkSlor .ark'); if (ark) { var ra = ark.getBoundingClientRect(); T(ra.left >= -0.5 && ra.right <= W + 0.5, 'arket går over skærmkanten (' + Math.round(ra.left) + '–' + Math.round(ra.right) + ')'); }
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { arkLuk(true); } catch (e) {} window.ideUpdate = glUpd; try { IDEER = IDEER.filter(function (x) { return String(x.id) !== id; }); } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE REFLSPRING FEJL ' + W + ': ' + f); });
  console.log(fejl.length ? 'SELE REFLSPRING FEJL ' + W + ': ' + fejl.length + ' fund' : 'SELE REFLSPRING OK ' + W + ': ' + n + ' tjek — Spring over ses, samme bredde som Gem, 12 px imellem, går videre uden at gemme, gemmer skrevet tekst, Gem går til næste spørgsmål, kryds og Escape gemmer først, andre ark uden knappen');
})();
