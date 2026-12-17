/* AKTMARK — DET VALGTE FELT STÅR MARKERET, MENS »HVAD LAVEDE DU HER?« ER ÅBENT (Ida 15/12: »når man har klikket et sted i kalenderen så skal feltet man har klikket på hvor pop uppen spørger "hvad laverde du her?" være markeret så man kan se hvad den snakker om«), slukket bag AKT_MARK.
   Kundens 2.3 på 390 og 1440: et tryk i skemaet (første time, 9.00, 13.00 og sidste time) → timen står markeret (lyseblå #F4F7FA, 2 px rød #FC2404, runde hjørner) præcis i den time og dag, der blev trykket på;
   kortet dækker den ikke (heller ikke efter valg af kategori, når kortet vokser), og den står på skærmen og øverst ved sit midtpunkt (intet andet ligger over den).
   × fjerner markeringen, og det gør »Tilføj« også. Slukket: ingen markering. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var KONTAKT = typeof AKT_MARK !== 'undefined' ? AKT_MARK : null;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}   /* rundvisningen må ikke ligge over skemaet i prøven */
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(1200);
    AKT_TAENDT = true; try { turLuk(); } catch (e) {} await V(200); tjek(!document.getElementById('turOverlay') || getComputedStyle(document.getElementById('turOverlay')).display === 'none', 'rundvisningen ligger stadig over skemaet i prøven');
    tjek(KONTAKT !== null, 'kontakten AKT_MARK findes ikke');
    var kol = function () { return [].find.call(document.querySelectorAll('#lekOevPlads .kok-dag[data-d]'), function (e) { return e.dataset.d === d1; }); };
    var tryk = async function (kl) { var el = kol(); if (!el) return false; el.scrollIntoView({ block: 'start' }); await V(150); var H = ktH(), q = el.getBoundingClientRect(), y = q.top + (kl - KT_FRA) * H + H / 2;
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q.left + q.width / 2, clientY: y })); await V(450); return true; };
    var maerke = function () { return document.querySelector('#lekOevPlads .kok-akt-mark'); };
    /* SLUKKET */
    if (KONTAKT !== null) AKT_MARK = false;
    await tryk(9); tjek(!!document.getElementById('aktPop'), 'slukket: et tryk i skemaet åbner ikke kortet');
    tjek(!document.querySelector('.kok-akt-mark'), 'slukket: feltet er markeret'); aktLuk(); await V(450);
    /* TÆNDT */
    if (KONTAKT !== null) AKT_MARK = true;
    var timer = [KT_FRA, 9, 13, KT_TIL - 1].filter(function (x, i, a) { return x >= KT_FRA && x < KT_TIL && a.indexOf(x) === i; });
    for (var ti = 0; ti < timer.length; ti++) { var kl = timer[ti], hv = 'kl. ' + kl + '.00: ';
      if (!(await tryk(kl))) { tjek(false, 'skemaets dag findes ikke'); break; }
      for (var trin = 0; trin < 2; trin++) { var tt = hv + (trin ? 'efter valg af kategori: ' : '');
        var mk = maerke(), k = document.querySelector('#aktPop .akt-pop');
        tjek(!!mk, tt + 'feltet er ikke markeret'); if (!mk || !k) continue;
        tjek(mk.parentElement === kol(), tt + 'markeringen står ikke i den dag, der blev trykket på');
        tjek(document.querySelectorAll('.kok-akt-mark').length === 1, tt + 'mere end én markering');
        var H = ktH(), forv = (kl - KT_FRA) * H, top = mk.offsetTop; tjek(Math.abs(top - forv) <= 2 && Math.abs(mk.offsetHeight - H) <= 3, tt + 'markeringen står ikke i timen (' + top + '/' + forv + ', højde ' + mk.offsetHeight + '/' + H + ')');
        var c = getComputedStyle(mk); tjek(c.backgroundColor === 'rgb(244, 247, 250)', tt + 'markeringen er ikke lyseblå #F4F7FA (' + c.backgroundColor + ')');
        tjek(['Top', 'Right', 'Bottom', 'Left'].every(function (s) { return c['border' + s + 'Width'] === '2px' && c['border' + s + 'Color'] === 'rgb(252, 36, 4)'; }), tt + 'markeringen har ikke 2 px rød kant hele vejen rundt');
        tjek(parseFloat(c.borderTopLeftRadius) >= 6, tt + 'markeringen har ikke runde hjørner');
        var a = k.getBoundingClientRect(), b = mk.getBoundingClientRect();
        tjek(!(a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top), tt + 'kortet dækker markeringen');
        tjek(b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, tt + 'markeringen står ikke på skærmen (' + Math.round(b.top) + '–' + Math.round(b.bottom) + ')');
        var ap = document.getElementById('aktPop'), apB = getComputedStyle(ap).backgroundColor; var apA = (apB.match(/[\d.]+/g) || []); apA = apA.length === 4 ? +apA[3] : (apA.length === 3 ? 1 : 0); tjek(apA >= 0.2 && apA <= 0.45, tt + 'der ligger ikke husets slør bag kortet (' + apB + ') — Ida 17/12: »havde vi ikke aftalt at når der var pop up skulle baggrunden blive mørkere?« (vælter Le Chef 14/12, valg b)'); ap.style.pointerEvents = 'none'; k.style.pointerEvents = 'auto';   /* laget er husets slør (Ida 17/12, vælter 14/12 b) — markeringen skal stadig kunne ses og nås gennem det; kortet selv tæller */
        var p = document.elementFromPoint(Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)); ap.style.pointerEvents = ''; k.style.pointerEvents = ''; tjek(!!p && (p === mk || p.closest('.kok-dag') === kol()), tt + 'noget ligger over markeringen: ' + (function (e) { var u = []; for (var i = 0; e && i < 4; i++, e = e.parentElement) u.push(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : (e.className && e.className.baseVal ? '.' + e.className.baseVal : ''))); return u.join(' < '); })(p));
        tjek(a.top >= -1 && a.bottom <= innerHeight + 1, tt + 'kortet står ikke helt på skærmen');
        var nyk = k.querySelector('.akd-nyk'); if (nyk) { var nr = nyk.getBoundingClientRect(); tjek(k.scrollTop === 0 && nr.top >= a.top - 0.5 && nr.bottom <= a.bottom + 0.5 && nr.bottom <= innerHeight + 0.5, tt + '»Opret ny aktivitet« kan ikke ses uden at rulle i kortet (byggetråden 15/12: AKTDD 1440)'); }
        /* kortet dækker aldrig knapperne under skemaet (AKTVALG 1440 15/12: kortet under feltet lå over »Jeg gør det senere« · »Gem ændringer« · »Marker opgave som færdig«) */
        [].forEach.call(document.querySelectorAll('.lk-oev-kn button, .lk-oev-kn a'), function (kn) { var r = kn.getBoundingClientRect(); if (r.height < 1 || getComputedStyle(kn).visibility === 'hidden') return; tjek(!(a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top), tt + 'kortet dækker knappen »' + kn.textContent.trim() + '«'); });
        var fx = k.querySelector('.akt-x'); tjek(!!fx && fx.getBoundingClientRect().top >= 0, tt + 'kortets × kan ikke ses');
        if (!trin) { aktKat(aktKat7() ? 'Praktiske opgaver' : 'Driftsudgifter');   /* AKTKAT7 tændt */ await V(350); }
      }
      /* VINDUET ÆNDRER STØRRELSE, MENS KORTET ER ÅBENT (billedet 15/12 på 1440 × 1256: skemaet tegnede timerne om, og kortet blev stående over markeringen): rammen gøres 300 px højere og så tilbage — markeringen står stadig fri */
      if (window.frameElement) { var fe = window.frameElement, h0 = fe.style.height, hp = fe.getBoundingClientRect().height;
        for (var rs = 0; rs < 2; rs++) { fe.style.height = (rs ? hp : hp + 300) + 'px'; await V(300); window.dispatchEvent(new Event('resize')); await V(1500);   /* rammens egen resize-hændelse kommer upålideligt i prøvens virtuelle tid; en rigtig browser sender den straks */
          var mk2 = maerke(), k2 = document.querySelector('#aktPop .akt-pop'), t2 = hv + (rs ? 'tilbage efter ændret vindue: ' : 'vinduet 300 px højere: ');
          tjek(!!mk2 && !!k2, t2 + 'markeringen eller kortet forsvandt'); if (mk2 && k2) { var a2 = k2.getBoundingClientRect(), b2 = mk2.getBoundingClientRect();
            tjek(!(a2.left < b2.right && a2.right > b2.left && a2.top < b2.bottom && a2.bottom > b2.top), t2 + 'kortet dækker markeringen');
            tjek(b2.top >= 0 && b2.bottom <= innerHeight, t2 + 'markeringen står ikke på skærmen');
            var ny2 = k2.querySelector('.akd-nyk'); if (ny2) { var n2 = ny2.getBoundingClientRect(); tjek(n2.bottom <= a2.bottom + 0.5 && n2.bottom <= innerHeight + 0.5, t2 + '»Opret ny aktivitet« kan ikke ses'); } } }
        fe.style.height = h0; await V(500); } else tjek(false, 'prøven kører ikke i en ramme — vinduets størrelse kan ikke ændres');
      if (ti % 2 === 0) { document.querySelector('#aktPop .akt-x').click(); await V(450); tjek(!document.querySelector('.kok-akt-mark'), hv + '× fjerner ikke markeringen'); tjek(!document.body.classList.contains('akt-kn-skjul') && [].every.call(document.querySelectorAll('.lk-oev-kn'), function (e) { return getComputedStyle(e).visibility !== 'hidden' || innerWidth < 900; }), hv + 'knaprækken under skemaet kommer ikke tilbage efter ×'); }
      else { try { var f1 = document.querySelector('#aktPop .akt-dd-2 .akd-fl'), s = document.querySelector('#aktPop .akt-dd-2 select'); if (f1) f1.click(); else if (s) { s.value = s.options[1].value; s.dispatchEvent(new Event('change', { bubbles: true })); } } catch (e) {} await V(200); tjek(!!AKT.valgt, hv + 'en aktivitet kunne ikke vælges før »Tilføj«');
        aktTilfoej(); await V(700); tjek(!document.querySelector('.kok-akt-mark'), hv + '»Tilføj« fjerner ikke markeringen'); tjek(!document.getElementById('aktPop'), hv + '»Tilføj« lukker ikke kortet'); tjek(!document.body.classList.contains('akt-kn-skjul'), hv + 'knaprækken under skemaet kommer ikke tilbage efter »Tilføj«');
        rdRet(function (d) { d.p = []; }, false); try { rdTegn(); } catch (e) {} await V(300); }
      try { aktLuk(); } catch (e) {} await V(450);
    }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { if (KONTAKT !== null) AKT_MARK = KONTAKT; try { aktLuk(); } catch (e) {} }
  tjek(KONTAKT === true, 'kontakten AKT_MARK er slukket i koden — Ida sagde »Ja, læg det ud« 15/12, den skal stå tændt');
  fejl.slice(0, 40).forEach(function (x) { console.log('SELE AKTMARK FEJL ' + B + ': ' + x); });
  console.log('SELE AKTMARK ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (det valgte felt står markeret og fri af kortet)'));
})();
