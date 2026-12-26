/* POPSLOER (Ida 17/12 via Le Chef: »havde vi ikke aftalt at når der var pop up skulle baggrunden blive mørkere?« · »og at der altid skal være skygger bag elementer hvis det er hvid på hvid?« ·
   »jeg vil gerne have at den dropdown der kommer som underkategori bliver samme layout som den første - altså listen og ikke seperate fliser«). Kontoudtoget i 2.3 med Idas aktiviteter:
   1) »Hvad lavede du her?« står på husets slør (som .ark-slor: mørk, halvgennemsigtig flade over hele skærmen bag kortet).
   2) Kortet har hvid ramme og husets tydelige skygge (--hvidramme-skygge), aldrig grå ramme.
   3) »Vælg aktivitet« er én samlet liste med samme række som »Vælg kategori« (husets rulleliste #eVaelgPop): samme højde, skrift, polstring og tynde skillestreg; ingen enkelte fliser med egen ramme eller skygge;
      den valgte har rullelistens markering; »Opret ny aktivitet« står under listen.
   4) Husets andre popups i kontoudtoget og Mine redskaber (arkSpoerg, fx »Slet aktivitet«) står også på slør. 390 og 1440. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 80)); });
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var rgba = function (s) { var m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  var sloer = function (el, navn) { var c = rgba(el && getComputedStyle(el).backgroundColor), q = el && el.getBoundingClientRect();
    tjek(!!el && q.width >= innerWidth - 1 && q.height >= innerHeight - 1, navn + ': sløret dækker ikke hele skærmen');
    tjek(!!c && c.a >= 0.25 && c.r <= 60 && c.g <= 60 && c.b <= 60, navn + ': ingen mørk slør bag popuppen (' + (el ? getComputedStyle(el).backgroundColor : '–') + ')'); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2 ? 4 : 3)); await V(1200);
    AKT_TAENDT = true; try { turLuk(); } catch (e) {}
    var KAT = aktKat7() ? 'Praktiske opgaver' : 'Driftsudgifter';
    aktAabn(d1, 600); await V(400);
    var pop = document.getElementById('aktPop'), kort = pop && pop.querySelector('.akt-pop');
    tjek(!!kort, '»Hvad lavede du her?« åbnede ikke — prøven måler ikke det, den skal');
    if (kort) {
      sloer(pop, '»Hvad lavede du her?«');
      var kc = getComputedStyle(kort);
      tjek(/56px/.test(kc.boxShadow) && /24px/.test(kc.boxShadow), '»Hvad lavede du her?«: kortet har ikke husets tydelige skygge (' + kc.boxShadow + ')');
      tjek(kc.borderTopColor === 'rgb(222, 222, 222)' && parseFloat(kc.borderTopWidth) === 1 && kc.backgroundColor === 'rgb(255, 255, 255)', '»Hvad lavede du her?«: kortet har ikke 1 px grå ramme #DEDEDE på hvid (' + kc.borderTopWidth + ' ' + kc.borderTopColor + ' / ' + kc.backgroundColor + ') — GRÅLÅSEN VEJ B, Idas klik 26/12 »Ja, læg det ud«; vælter »aldrig grå ramme« 17/12 for aktivitetsvalget');
      /* kategoriens rulleliste (computeren: husets #eVaelgPop) som målestok */
      var sel = pop.querySelector('select'), ref = null;
      if (sel && typeof eVaelgVis === 'function') { eVaelgVis(sel); await V(200); var ep = document.getElementById('eVaelgPop'); var r0 = ep && ep.querySelector('button'); if (r0) { var rc = getComputedStyle(r0); ref = { fs: rc.fontSize, pt: rc.paddingTop, pl: rc.paddingLeft, mh: r0.getBoundingClientRect().height, bb: rc.borderBottomColor, bbw: rc.borderBottomWidth, pr: getComputedStyle(ep).borderTopLeftRadius }; } try { eVaelgLuk(); } catch (e) {} }
      tjek(!!ref, 'kategoriens rulleliste kunne ikke åbnes som målestok');
      aktKat(KAT); await V(400);
      var rul = document.querySelector('#aktPop .akd-rul'), fl = rul ? [].filter.call(rul.querySelectorAll('.akd-fl'), function (e) { return e.getBoundingClientRect().height > 0; }) : [];
      tjek(fl.length >= 3, '»Vælg aktivitet« viser ingen liste (' + fl.length + ' rækker)');
      if (fl.length && ref) {
        var rcR = getComputedStyle(rul);
        tjek(rcR.borderTopLeftRadius === ref.pr, 'listen har ikke rullelistens hjørner (' + rcR.borderTopLeftRadius + ' mod ' + ref.pr + ')');
        fl.forEach(function (e, i) { var c = getComputedStyle(e), t = e.textContent.trim();
          tjek(c.boxShadow === 'none', '»' + t + '« står som en flise med egen skygge (skal være en række i listen)');
          tjek(parseFloat(c.borderTopWidth) === 0 && parseFloat(c.borderLeftWidth) === 0, '»' + t + '« har sin egen ramme (skal være en række i listen)');
          tjek(c.fontSize === ref.fs, '»' + t + '«: skrift ' + c.fontSize + ' (kategorilisten ' + ref.fs + ')');
          tjek(c.paddingTop === ref.pt && c.paddingLeft === ref.pl, '»' + t + '«: polstring ' + c.paddingTop + '/' + c.paddingLeft + ' (kategorilisten ' + ref.pt + '/' + ref.pl + ')');
          tjek(Math.abs(e.getBoundingClientRect().height - ref.mh) <= 2 || e.getBoundingClientRect().height >= ref.mh, '»' + t + '«: højde ' + Math.round(e.getBoundingClientRect().height) + ' (kategorilisten ' + Math.round(ref.mh) + ')');
          if (i < fl.length - 1) tjek(c.borderBottomColor === ref.bb && c.borderBottomWidth === ref.bbw, '»' + t + '«: skillestregen er ikke kategorilistens (' + c.borderBottomWidth + ' ' + c.borderBottomColor + ')');
          if (i < fl.length - 1) tjek(Math.abs(fl[i + 1].getBoundingClientRect().top - e.getBoundingClientRect().bottom) < 1.5, 'luft mellem »' + t + '« og næste række (skal være én samlet liste)');
        });
        fl[0].click(); await V(300); aktListeSkift(); await V(300);
        var v1 = document.querySelector('#aktPop .akd-rul .akd-fl.valgt'); tjek(!!v1 && getComputedStyle(v1).color === 'rgb(252, 36, 4)' && !!v1.querySelector('svg'), 'den valgte aktivitet har ikke rullelistens markering (rød tekst og flueben)');
        var ny = document.querySelector('#aktPop .akd-nyk'); tjek(!!ny && !!rul && ny.getBoundingClientRect().top >= rul.getBoundingClientRect().bottom - 1, '»Opret ny aktivitet« står ikke under listen');
      }
      try { aktLuk(); } catch (e) {}
    }
    /* husets spørgeark (fx »Slet aktivitet«) */
    var ja = false; arkSpoerg({ titel: 'Slet aktiviteten?', tekst: 'Prøve', jaTekst: 'Ja, slet', nejTekst: 'Nej', ja: function () { ja = true; } }); await V(500);
    var as = document.getElementById('bsFlytMenu'); if (as && !(as.getBoundingClientRect().height > 0)) as = null; sloer(as, '»Slet aktiviteten?«');   /* arkSpoerg tegner i #bsFlytMenu (husets slør) */
    var ak = as && as.querySelector('.bs-flyt-ark'); tjek(!!ak, '»Slet aktiviteten?«: arket blev ikke vist'); if (ak) tjek(getComputedStyle(ak).boxShadow !== 'none', '»Slet aktiviteten?«: arket har ingen skygge');
    try { bsFlytLuk(); } catch (e) {} try { arkLuk(); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  tjek(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE POPSLOER FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE POPSLOER OK ' + B + ' (' + n + ' tjek)');
})();
