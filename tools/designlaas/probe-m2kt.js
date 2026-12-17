/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* M2KT · MODUL 2 EFTER KUNDETESTEN (Ida 13/12 via Le Chef; ordren ordret i notemappen, modul2-kundetest-idas-ordre-13dec.md).
   Idas ni kontrolpunkter K1–K9 som kunde på 390 og 1440 (hvert punkt står ved sit tjek nedenfor). Idas tekster står HER, ordret. Prøvedata fjernes igen.
   Kortet ned 17/12: adressen må højst fylde 64 KB. Ingen tjek fjernet. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tlf = innerWidth < 900;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var tekst = function (el) { return el ? String(el.innerText || el.textContent || "").replace(/\s+/g, " ") : ""; };
  var har = function (el, t, hvor) { tjek(tekst(el).indexOf(t.replace(/\s+/g, " ")) > -1, hvor + ": Idas tekst står ikke ordret: »" + t.slice(0, 70) + "…«"); };
  var knap = function (rod, t) { return [].filter.call((rod || document).querySelectorAll("button"), function (b) { return b.textContent.trim() === t && b.getBoundingClientRect().height > 0; })[0]; };
  try {
    M2T_TAENDT = true; m2tAnvend();
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    var glTitler = ll.map(function (x) { return x.titel; }), glSvar = JSON.stringify(KURSUS_SVAR), glSet = JSON.stringify(KURSUS_SET), glOev = LEK_OEV, glTrin = JSON.stringify(KT_TRIN);
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    /* seks opgaver i rækkefølge, som i modulet; en syvende lektion efter, så den sidste har »Videre til næste lektion« */
    /* testkoden har fire lektioner i modulet: først 2.3–2.6 (A), så 2.3 · 2.6 · 2.7 · 2.8 (B), så tanken kan følge med fra 2.6 til 2.7 og 2.8 */
    var saet = function (typer) { typer.forEach(function (t, i) { ll[i].titel = TT[t]; ll[i].video = ll[i].video || 'x'; KURSUS_SET[ll[i].id] = true; }); oevelserFlet(); KT_TRIN = {}; RD_SIDE = {}; };
    var A = ['synlig', 'farve', 'aendre', 'usynlig'], B = ['synlig', 'usynlig', 'vedantager', 'kontrol'], alle = function () { saet(A); };
    var ryd = function () { ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; }); try { var kl = ovelseKladdeHent(); ll.forEach(function (x) { delete kl[x.id]; }); localStorage.setItem('ovelse_kladde_' + (currentKode || 'X'), JSON.stringify(kl)); } catch (e) {} OVELSE = null; RD_SIDE = {}; RD_NY_F = ""; };
    var sat = function (t, o) { var l = lek(t), ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    var raa = function (t) { var l = lek(t), ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }), k = ovNoegle(l, ix); var kl = {}; try { kl = ovelseKladdeHent()[l.id] || {}; } catch (e) {} return (OVELSE && mgBasisId(OVELSE.id) === l.id && OVELSE.svar[k] != null) ? OVELSE.svar[k] : (kl[k] != null ? kl[k] : ((KURSUS_SVAR[l.id] || {})[k] || "")); };
    var d1 = rdPlus(rdIdag(), -1);
    var konto = function (farver) { sat('synlig', { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }, { id: 'a3', d: d1, t: 'Gåtur', fra: 960, til: 1020, tid: '16.00–17.00' }] }); if (farver && lek('farve')) sat('farve', { f: farver }); };
    var aabn = async function (t) { LEK_OEV = null; OVELSE = null; RD_SIDE = {}; lekOevFortsaet(lek(t).id); await V(900); if (t === 'farve' && typeof RD_SIDE_N !== 'undefined' && RD_SIDE_N.farve > 1) { rdSideGaa('farve', RD_SIDE_N.farve - 1); await V(500); } return document.getElementById('lekOevPlads'); };   /* 2.4 i to sider (K24_DEL, Ida 14/12): kontoudtoget står på sidste side */
    var pl = function () { return document.getElementById('lekOevPlads'); };
    var side = async function (t, d) { rdSideGaa(t, d); await V(500); return pl(); };
    var doneKn = function () { return document.querySelector('.lk-oev-kn [data-ov=done]'); };
    var rul = function (hvor) { tjek(document.documentElement.scrollWidth <= innerWidth + 1, hvor + ': siden ruller vandret (' + document.documentElement.scrollWidth + ' px)'); };
    alle();

    /* K4 + teksterne i 2.3 · kommende dage */
    ryd(); var p = await aabn('synlig');
    har(p, 'Hvad brugte du tiden på?', '2.3');
    ['Vælg tre af de seneste dage, som giver et rimeligt billede af din hverdag. Skriv både arbejde, praktiske opgaver, pauser og fritid ind – også det, der ikke stod i kalenderen.',
     'Brug cirka-tider. Du behøver ikke huske hvert minut. Del dagen op, når du skifter aktivitet. Hvis en lang blok som ‘I butikken’ dækker over meget forskellige ting, så del den fx op i kunder, varebestilling og bogføring. Små opgaver må gerne samles.',
     'Har du svært ved at huske tilbage, kan du registrere de kommende tre dage og udfylde lidt hver aften. Du kan begynde med én dag og vende tilbage til resten.',
     'Formålet er at få et brugbart billede af din hverdag. Du skal ikke gøre skemaet perfekt.'].forEach(function (t) { har(p, t, '2.3 introduktionen'); });
    ktTil(lek('synlig').id, 2); await V(600); p = pl();
    tjek(p.querySelectorAll('.kok-eks .kok-fl').length >= 10, '2.3 eksemplet står ikke fremme');
    var eks = ktEksempel().p.map(function (x) { return { t: x.t, min: x.til - x.fra }; });
    tjek(eks.length >= 30, '2.3 eksemplet har kun ' + eks.length + ' aktiviteter');
    tjek(!eks.some(function (x) { return /^I butikken$/i.test(x.t) || x.min > 120; }), '2.3 eksemplet har stadig en lang blok: ' + eks.filter(function (x) { return /^I butikken$/i.test(x.t) || x.min > 120; }).map(function (x) { return x.t + ' (' + x.min + ' min)'; }).join(', '));
    ktTil(lek('synlig').id, (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(600); p = pl();
    /* 14/12 (Ida: »det første og det eneste, de skal, det er, at de skal vælge den første dag«): med 0 dage står kun »Tilføj dag« — brugsvejledningen kommer med skemaet, når første dag er valgt (probe-kttom.js måler starten) */
    try { window.kursusGem = async function () { return true; }; window.ovelseServerAuto = function () {}; } catch (e) {}
    if (!p.querySelector('.kok-dag:not(.kok-tomkol)')) { var t1 = new Date(Date.now() - 86400000); KT_VAELG = 'ny'; ktVaelgDato(t1.getFullYear() + '-' + String(t1.getMonth() + 1).padStart(2, '0') + '-' + String(t1.getDate()).padStart(2, '0')); await V(900); p = pl(); }
    var brug = p.querySelector('.kt-brug');
    if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) { tjek(!brug, '2.3 brugsvejledningen står stadig ved skemaet (den har sin egen side, Ida 14/12)'); ktTil(lek('synlig').id, 3); await V(600); p = pl(); brug = p.querySelector('.kt-brug'); }   /* vejledningen på sin egen side (KT_VEJL2 tændt 14/12) */
    tjek(!!brug && brug.getBoundingClientRect().height > 40, '2.3 brugsvejledningen står ikke synligt (ved skemaet, eller på vejledningssiden med KT_VEJL2)');
    tjek(!!brug && /Tilføj dag/.test(tekst(brug)) && /Træk/.test(tekst(brug)) && !/Gem ændringer/.test(tekst(brug)) && /Tryk på et tidspunkt i skemaet\. Vælg først en kategori og derefter en aktivitet/.test(tekst(brug)), '2.3 brugsvejledningen mangler dag, aktivitet (Idas ord for aktivitetsvalget 14/12) eller tid, eller nævner stadig »Gem ændringer« (væk 14/12)');
    if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) { ktTil(lek('synlig').id, 4); await V(600); p = pl(); }   /* tilbage til kalendersiden */
    var tb = p.querySelector('.kok-tilfoej');
    tjek(!!tb, 'K4 knappen »Tilføj dag« mangler');
    if (tb) { tb.click(); await V(500); var ark = document.querySelector('#bsFlytMenu .dato-ark'); var iD = rdIdag(), om2 = rdPlus(iD, 2);
      var dage = ark ? [].map.call(ark.querySelectorAll('.dato-dag'), function (b) { var mm = /'(\d{4}-\d{2}-\d{2})'/.exec(b.getAttribute('onclick') || ''); return { iso: mm ? mm[1] : '', fri: !b.disabled }; }) : [];
      tjek(dage.some(function (x) { return x.iso > iD && x.fri; }) || (om2.slice(0, 7) !== iD.slice(0, 7)), 'K4 dato-arket lader ikke kunden vælge en kommende dag (teksten siger »de kommende tre dage«)');
      datoArkVaelg(om2); await V(600); p = pl();
      tjek(!!p.querySelector('.kok-dag[data-d="' + om2 + '"]') || !!p.querySelector('.kok-faner [aria-label]'), 'K4 en kommende dag kommer ikke frem i kalenderen');
      tjek(ktDage(rdSvar('synlig')).indexOf(om2) > -1, 'K4 den kommende dag gemmes ikke');
      try { datoArkLuk(); } catch (e) {}
      /* en dag, der står der, kan stadig ikke vælges to gange */
      tb = pl().querySelector('.kok-tilfoej'); if (tb) { tb.click(); await V(500); ark = document.querySelector('#bsFlytMenu .dato-ark');
        var ga = ark && [].filter.call(ark.querySelectorAll('.dato-dag'), function (b) { return (b.getAttribute('onclick') || '').indexOf(om2) > -1; })[0];
        tjek(!ga || ga.disabled, 'K4 en dag, der allerede står i kalenderen, kan vælges igen'); try { datoArkLuk(); } catch (e) {} } }
    rul('2.3');

    /* K3 · opret, ret tidsrum, gem, genåbn */
    ryd(); sat('synlig', { dage: [d1], p: [] }); p = await aabn('synlig'); ktTil(lek('synlig').id, (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(600); p = pl();
    if (tlf) { KT_DAG_TLF = d1; rdTegn(); await V(300); }
    var kol = pl().querySelector('.kok-dag[data-d="' + d1 + '"]');
    tjek(!!kol, 'K3 dagen står ikke i kalenderen');
    if (kol) {
      var tom = kol.querySelector('.kok-klar textarea');
      if (typeof aktTil === 'function' && aktTil()) {   /* 14/12: kontakten tændt — et tryk på timen åbner aktivitetsvalget; aktiviteten oprettes med »Tilføj«, og resten af K3 måles uændret */
        tjek(!tom || !tom.getClientRects().length, 'K3 det frie felt i timen står der stadig, selv om aktivitetsvalget er tændt');
        var kq = kol.getBoundingClientRect(); kol.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: kq.left + kq.width / 2, clientY: kq.top + (KT_HVAD3_KL[0] - KT_FRA) * ktH() + 5 })); await V(400);
        var ap = document.querySelector('#aktPop .akt-pop'); tjek(!!ap, 'K3 et tryk på timen åbner ikke aktivitetsvalget');
        if (ap) { tjek(AKT && AKT.d === d1 && AKT.fra === KT_HVAD3_KL[0] * 60, 'K3 aktivitetsvalget åbner ikke på den trykkede time (' + (AKT ? AKT.d + ' ' + AKT.fra : 'intet') + ')');
          aktKat(aktFaelles()[0].navn); await V(150); aktVaelg(0); await V(150); var af = document.getElementById('aktFelt'); if (af) { af.value = 'Kunder i butikken'; af.dispatchEvent(new Event('input', { bubbles: true })); aktFelt(); }
          var tk = [].find.call(document.querySelectorAll('#aktPop button'), function (b) { return b.textContent.trim() === 'Tilføj'; }); tjek(!!tk, 'K3 aktivitetsvalget har ingen »Tilføj«'); if (tk) tk.click(); await V(600);
          tjek(!document.querySelector('#aktPop'), 'K3 aktivitetsvalget lukker ikke efter »Tilføj«'); }
      } else if (tom) { tom.focus(); tom.value = 'Kunder i butikken'; ktTomFokus(d1, KT_HVAD3_KL[0]); ktTast(new KeyboardEvent('keydown', { key: 'Enter' })); await V(500); }
      var fl = pl().querySelector('.kok-dag[data-d="' + d1 + '"] .kok-fl:not(.kok-ret)');
      tjek(!!fl && /Kunder i butikken/.test(tekst(fl)), 'K3 aktiviteten bliver ikke oprettet');
      if (fl) { fl.scrollIntoView({ block: 'center' }); await V(200); var gu = fl.querySelector('.kok-gr-u'), q = gu.getBoundingClientRect(), H = ktH();
        var ev = function (type, y, mål) { (mål || gu).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: q.left + q.width / 2, clientY: y })); };
        ev('pointerdown', q.top + 2); ev('pointermove', q.top + 2 + H / 2, fl); ev('pointermove', q.top + 2 + H, fl); ev('pointerup', q.top + 2 + H, fl); await V(500);
        var pp = (rdSvar('synlig').p || []).find(function (x) { return x.t === 'Kunder i butikken'; });
        tjek(!!pp && pp.til - pp.fra === 120, 'K3 sluttiden ændres ikke ved at trække i den nederste kant (' + (pp ? ktTidTekst(pp.fra, pp.til) : 'ingen') + ')');
        tjek(!!knap(document, 'Gem ændringer'), 'K3 knappen »Gem ændringer« mangler (Ida 14/12 senere: »jeg mangler gem ændringer som knap!«) — trækket gemmes stadig af sig selv'); await V(300);   /* 14/12 (Idas lås på knaprækken): ingen »Gem ændringer«; trækket er gemt uden klik, og genåbningen herunder måler det */
        var svarNu = raa('synlig');
        p = await aabn('synlig'); ktTil(lek('synlig').id, (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(600); if (tlf) { KT_DAG_TLF = d1; rdTegn(); await V(300); }
        var fl2 = pl().querySelector('.kok-dag[data-d="' + d1 + '"] .kok-fl');
        var pp2 = null; try { pp2 = (rdSvar('synlig').p || []).find(function (x) { return /Kunder i butikken/.test(x.t); }); } catch (e) {}   /* 14/12: tiden står ikke længere i flisen (Ida), så tidsrummet læses i svaret og flisens højde */
        tjek(!!fl2 && /Kunder i butikken/.test(tekst(fl2)) && pp && pp2 && pp2.fra === pp.fra && pp2.til === pp.til && Math.abs(fl2.getBoundingClientRect().height - ((pp.til - pp.fra) / 60 * ktH() - 3)) < 3, 'K3 aktiviteten med det nye tidsrum står ikke der efter genåbning');
        tjek(/Kunder i butikken/.test(svarNu), 'K3 aktiviteten er ikke gemt i svaret'); } }

    /* K5 · farver og bemærkninger i 2.4 følger med til 2.5 */
    ryd(); konto(); p = await aabn('farve'); var p24s = p; if (typeof RD_SIDE_N !== 'undefined' && RD_SIDE_N.farve > 1) { rdSideGaa('farve', -(RD_SIDE_N.farve - 1)); await V(500); p24s = pl(); }   /* 2.4 i to sider (K24_DEL): Idas tekst på side 1 */
    har(p24s, 'Hvordan påvirkede aktiviteterne din energi?', '2.4');   /* Idas 2.4-tekst 14/12 */
    ['Giv aktiviteterne på dit eksisterende kontoudtog en farve.', 'Rød: Aktiviteten drænede dig for energi.', 'Gul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.', 'Grøn: Aktiviteten gav dig energi.', 'Tag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben.'].forEach(function (t) { har(p24s, t, '2.4'); });
    if (p24s !== p) { rdSideGaa('farve', RD_SIDE_N.farve - 1); await V(500); p = pl(); }   /* tilbage til kontoudtoget */
    if (typeof k24Til === 'function' && k24Til()) {   /* 14/12: 2.4's nye flow — tryk på flisen, vælg Rød i kortet, bemærkningen står i kortet; »Usikker« findes ikke længere (Le Chef for Ida), en aktivitet uden farve står åben */
      var fl1 = p.querySelector('.k24-flise .kok-fl[data-id="a1"]'); tjek(!!fl1, 'K5 2.4 viser ikke aktiviteten som flise'); if (fl1) { fl1.click(); await V(500); }
      var rodK = [].find.call(document.querySelectorAll('#aktPop .k24-v[data-f="r"]'), function (b) { return b.getBoundingClientRect().height > 0; }); tjek(!!rodK, 'K5 2.4 har ingen »Rød« ved aktiviteten'); if (rodK) { rodK.click(); await V(400); }
      tjek(!/Usikker/.test((document.getElementById('aktPop') || {}).textContent || ''), 'K5 kortet i 2.4 viser stadig »Usikker«');
      var bem = document.getElementById('rd_b_a1'); tjek(!!bem, 'K5 bemærkningen åbner ikke under den farvede aktivitet');
      if (bem) { bem.value = 'Mange kunder på én gang'; bem.dispatchEvent(new Event('input', { bubbles: true })); await V(300); }
      try { k24Luk(); } catch (e) {} try { ovelseGem(); } catch (e) {}
      p = await aabn('farve'); var f5 = rdSvar('farve').f || {}, pa = kontoHent().p, pa1 = pa.find(function (x) { return x.id === 'a1'; }), pa2 = pa.find(function (x) { return x.id === 'a2'; });
      tjek(pa1 && pa1.f === 'r' && f5.a1 && f5.a1.b === 'Mange kunder på én gang', 'K5 farven eller bemærkningen i 2.4 er ikke gemt: ' + JSON.stringify({ f: pa1 && pa1.f, b: f5.a1 }));
      tjek(pa2 && !pa2.f, 'K5 en aktivitet uden farve står ikke åben');
      var rk1 = p.querySelector('.k24-flise .kok-fl[data-id="a1"]'); tjek(!!rk1 && getComputedStyle(rk1).backgroundColor === 'rgb(252, 36, 4)', 'K5 den røde farve står ikke på aktiviteten efter genåbning');
      var rk2 = p.querySelector('.k24-flise .kok-fl[data-id="a2"]'); tjek(!!rk2 && getComputedStyle(rk2).backgroundColor === 'rgb(255, 255, 255)', 'K5 den åbne aktivitet står ikke hvid');
    } else {
    var rk1 = [].filter.call(p.querySelectorAll('.rd-fpost'), function (x) { return /Stod i butikken/.test(tekst(x)); })[0];
      var rodK = rk1 && knap(rk1, 'Rød'); tjek(!!rodK, 'K5 2.4 har ingen »Rød« ved aktiviteten'); if (rodK) { rodK.click(); await V(400); }
      var bem = document.getElementById('rd_b_a1'); tjek(!!bem, 'K5 bemærkningen åbner ikke under den farvede aktivitet');
      if (bem) { bem.value = 'Mange kunder på én gang'; bem.dispatchEvent(new Event('input', { bubbles: true })); await V(300); }
      var gk = [].filter.call(pl().querySelectorAll('.rd-fpost'), function (x) { return /Bogføring/.test(tekst(x)); })[0]; if (gk && knap(gk, 'Usikker')) { knap(gk, 'Usikker').click(); await V(300); }
      try { ovelseGem(); } catch (e) {}
      p = await aabn('farve'); var f5 = rdSvar('farve').f || {};
      tjek(f5.a1 && f5.a1.f === 'r' && f5.a1.b === 'Mange kunder på én gang', 'K5 farven eller bemærkningen i 2.4 er ikke gemt: ' + JSON.stringify(f5.a1 || {}));
      tjek(f5.a2 && f5.a2.f === 'u', 'K5 »Usikker« i 2.4 er ikke gemt');
      rk1 = [].filter.call(p.querySelectorAll('.rd-fpost'), function (x) { return /Stod i butikken/.test(tekst(x)); })[0];
      tjek(!!rk1 && getComputedStyle(rk1).backgroundColor === 'rgb(252, 36, 4)', 'K5 den røde farve står ikke på aktiviteten efter genåbning');
    }
    var M2XK = typeof m2xTil === 'function' && m2xTil();
    if (M2XK) {   /* 15/12 · M2X TÆNDT (Idas klik »Ja, læg det ud« kl. 08.0x på 2.5–2.8). Kontrolpunkterne i det nye layout; det, Ida SELV har erstattet, står med sin ordre:
       K1 »ingen røde« og teksten efter den er væk (Ida 14/12 ca. 19.30–19.40: »ingen røde« og fliselisten væk); 2.5's »Behold farven …« er erstattet af Idas vejledning (samme ordre);
       K6/K8 i 2.6 (tanker, farver, »Tilføj tanke«) er væk — 2.6 er én refleksionsflise (Ida 14/12 23.5x, bekræftet 15/12 00.0x), og 2.7 skriver sin egen tanke. */
      var ROED = 'rgb(252, 36, 4)', refE = function () { return pl().querySelector('.m2x-ref .m2x-fl'); };
      /* K5 · den røde farve fra 2.4 følger med til 2.5's kontoudtog, og kun den kan vælges */
      p = await aabn('aendre'); var k5 = p.querySelector('.m2x-kal .kok-fl[data-id="a1"]'), k5b = p.querySelector('.m2x-kal .kok-fl[data-id="a2"]');
      tjek(!!k5 && getComputedStyle(k5).backgroundColor === ROED, 'K5 den røde aktivitet fra 2.4 står ikke rød i 2.5');
      tjek(!!k5b && getComputedStyle(k5b).backgroundColor === 'rgb(255, 255, 255)', 'K5 en aktivitet uden farve i 2.4 står ikke hvid i 2.5');   /* Idas vejledning: »Har du ingen røde aktiviteter, så vælg en gul« — alle kan vælges, farven viser, hvilken der er rød */
      if (k5) { k5.click(); await V(400); } tjek((rdSvar('aendre') || {}).valgt === 'a1', 'K5 den røde aktivitet kan ikke vælges i 2.5');
      rul('2.5');
      /* K2 · den valgte røde aktivitet står over begge spørgsmål */
      var Q5 = ['Hvad gjorde den krævende?', 'Er der én lille ændring, du kan prøve næste gang, som måske gør den mindre drænende?'];
      for (var s5 = 0; s5 < 2; s5++) { p = await side('aendre', 1); var r5 = refE(), q5 = [].find.call(p.querySelectorAll('.m2x-spm'), function (x) { return tekst(x).trim() === Q5[s5]; });
        tjek(!!r5 && /Stod i butikken/.test(tekst(r5)) && getComputedStyle(r5).backgroundColor === ROED, 'K2 den valgte røde aktivitet står ikke øverst på side ' + (s5 + 3));
        tjek(!!q5, 'K2 spørgsmålet »' + Q5[s5] + '« mangler'); if (r5 && q5) tjek(r5.getBoundingClientRect().bottom <= q5.getBoundingClientRect().top + 1, 'K2 aktiviteten står ikke over spørgsmålet'); rul('2.5 side ' + (s5 + 3)); }
      dk = doneKn(); tjek(!!dk && dk.textContent.trim() === 'Marker opgave som færdig', 'K1 2.5\'s sidste knap er ikke »Marker opgave som færdig« (Ida 14/12 22.12)');
      /* K6/K8 erstattet: 2.6 er refleksionen — tom kan den ikke afsluttes, med en refleksion kan den, og intet andet gemmes */
      saet(B); ryd(); konto(); p = await aabn('usynlig'); dk = doneKn(); tjek(!!dk && dk.getAttribute('aria-disabled') === 'true', 'K8 2.6 kan afsluttes uden en refleksion');
      if (typeof m2Refl === 'function' && m2Refl('usynlig')) {   /* U26REF (Idas klik 17/12 »Ja, læg det ud«): 2.6 er en ren refleksion uden felt — probe-u26ref.js måler siden (29 tjek) */
        tjek(!document.getElementById('rd_refl'), 'K6 2.6 som ren refleksion har stadig et skrivefelt');
      } else {
        var rf6 = document.getElementById('rd_refl'); tjek(!!rf6, 'K6 2.6 har intet felt til refleksionen'); if (rf6) { rf6.value = 'Finalen fylder mest'; rf6.dispatchEvent(new Event('input', { bubbles: true })); await V(400); }
        tjek(JSON.stringify(rdSvar('usynlig')) === JSON.stringify({ refl: 'Finalen fylder mest' }), 'K6 refleksionen gemmes ikke præcist én gang: ' + JSON.stringify(rdSvar('usynlig')));
      }
      dk = doneKn(); tjek(!!dk && dk.getAttribute('aria-disabled') !== 'true', 'K8 2.6 kan ikke afsluttes med en refleksion'); rul('2.6');
      /* K7 · tanken skrives i 2.7 og står undervejs i 2.7 og 2.8 */
      p = await aabn('vedantager');
      var REFL7 = (function () { try { return m2Refl('vedantager'); } catch (e) { return false; } })();   /* M2REFL 17/12 */
      if (!REFL7) har(p, 'Vælg én tanke om én bestemt situation. Hvis tanken er meget bred, fx ‘jeg er bagud med det hele’, så begynd med én ting: Hvad er det konkret, du er bagud med?', '2.7');
      har(p, 'Du skal ikke tvinge tanken til at blive positiv. Undersøg, om den bygger på viden eller antagelser.', '2.7');
      tjek(!/Finalen fylder mest/.test(tekst(p)), 'K7 refleksionen fra 2.6 står som en tanke i 2.7');
      if (REFL7) { tjek(!p.querySelector('textarea'), 'K7 2.7 har felt'); rul('2.7');
        p = await aabn('kontrol'); var f8 = document.getElementById('rd_tanke'); tjek(!!f8, 'K7 2.8 intet felt'); if (f8) { f8.value = 'Jeg er bagud med momsen'; f8.dispatchEvent(new Event('input', { bubbles: true })); await V(400); } try { ovelseGem(); } catch (e) {} }
      var ft = REFL7 ? null : document.getElementById('rd_tanke');
      if (!REFL7) { tjek(!!ft, 'K7 2.7 har intet felt til tanken'); if (ft) { ft.value = 'Jeg er bagud med momsen'; ft.dispatchEvent(new Event('input', { bubbles: true })); await V(400); }
      for (var s7 = 1; s7 <= 3; s7++) { p = await side('vedantager', 1); var r7 = refE();
        tjek(!!r7 && tekst(r7).trim() === 'Jeg er bagud med momsen', 'K7 2.7 trin ' + (s7 + 1) + ' viser ikke tanken som reference');
        if (s7 === 3) har(p, 'Du må gerne opdage, at noget faktisk er svært, eller at der er et reelt problem. Opgaven er at skelne mellem det, du ved, og det, du forestiller dig.', '2.7 forventningen'); rul('2.7 trin ' + (s7 + 1)); }
      try { ovelseGem(); } catch (e) {}
      }   /* slut på 2.7 med felter */
      p = await aabn('kontrol');
      har(p, 'Nu ser du på situationen bag din tanke. Også hvis noget af tanken viste sig at være en antagelse, kan du undersøge, hvad du faktisk kan gøre herfra.', '2.8');
      har(p, 'En situation kan indeholde dele, du selv kan kontrollere, dele du kan påvirke og dele, der ligger uden for din kontrol.', '2.8');
      if (!REFL7) tjek(!!refE() && tekst(refE()).trim() === 'Jeg er bagud med momsen', 'K7 tanken fra 2.7 står ikke i 2.8');
      var HJ = ['Det, du selv kan beslutte eller gøre.', 'Det, du kan bidrage til, men hvor udfaldet også afhænger af andre.', 'Det, du ikke kan bestemme eller ændre. Du må gerne skrive, at der ikke er noget relevant her.',
        'Hvad har du ansvar for i situationen? At du kan hjælpe, betyder ikke automatisk, at du skal løse det hele.', 'Vælg ét lille næste skridt, hvis der er noget, du kan handle på. Skriv gerne, hvad du vil gøre og hvornår. Det behøver ikke løse hele situationen.'];
      for (var s8 = 1; s8 <= 5; s8++) { p = await side('kontrol', 1);
        tjek(!!refE() && tekst(refE()).trim() === 'Jeg er bagud med momsen', 'K7 2.8 trin ' + (s8 + 1) + ' viser ikke tanken som reference');
        har(p, HJ[s8 - 1], '2.8 trin ' + (s8 + 1)); if (s8 === 1) { var fk = document.getElementById('rd_kontrol'); if (fk) { fk.value = 'Ringe til revisoren'; fk.dispatchEvent(new Event('input', { bubbles: true })); } } rul('2.8 trin ' + (s8 + 1)); }
      har(p, 'Ligger det uden for din kontrol, så øv dig i at lade tanken passere. Den må gerne dukke op igen.', '2.8 afslutningen');
      dk = doneKn(); tjek(!!dk && dk.getAttribute('aria-disabled') !== 'true', 'K8 2.8 kan ikke afsluttes uden en handling');
      tjek(!String(rdJson(raa('kontrol')).handling || '').trim(), 'K8 handlingen er udfyldt af appen');
    } else {
    p = await aabn('aendre'); var ch = [].map.call(p.querySelectorAll('.rd-chip'), function (b) { return b.textContent.trim(); });
    tjek(ch.indexOf('Stod i butikken') > -1 && ch.indexOf('Bogføring') < 0, 'K5 den røde aktivitet følger ikke med til 2.5 (valg: ' + ch.join(' | ') + ')');
    rul('2.4');

    /* K2 · den valgte røde aktivitet over begge spørgsmål */
    har(p, 'Behold farven på den oprindelige aktivitet. Den viser, hvordan du oplevede den den dag. Nu undersøger du, hvad du kan prøve anderledes næste gang.', '2.5');
    var vb = knap(p, 'Stod i butikken'); if (vb) { vb.click(); await V(400); }
    p = await side('aendre', 1); var ref = p.querySelector('.rd-ref .rd-post');
    tjek(!!ref && tekst(ref) === 'Stod i butikken' && getComputedStyle(ref).backgroundColor === 'rgb(252, 36, 4)', 'K2 den valgte røde aktivitet står ikke over »Hvad gjorde den krævende?«');
    tjek(/Hvad gjorde den krævende\?/.test(tekst(p)), 'K2 spørgsmålet »Hvad gjorde den krævende?« mangler');
    if (ref) { var sp = p.querySelector('.rd-spm'); tjek(sp && ref.getBoundingClientRect().bottom <= sp.getBoundingClientRect().top + 1, 'K2 aktiviteten står ikke over spørgsmålet'); }
    p = await side('aendre', 1); ref = p.querySelector('.rd-ref .rd-post');
    tjek(!!ref && tekst(ref) === 'Stod i butikken', 'K2 den valgte røde aktivitet står ikke over ændringsspørgsmålet');
    rul('2.5');

    /* K1 · ingen røde aktiviteter */
    ryd(); konto({ a1: { f: 'y' }, a2: { f: 'y' }, a3: { f: 'g' } }); sat('aendre', { akt: 'Gammel aktivitet', hvad: 'Gammelt svar om det krævende', aendring: 'Gammelt svar om ændringen' }); p = await aabn('aendre');
    var ing = knap(p, 'Jeg har ingen røde aktiviteter'); tjek(!!ing, 'K1 valget »Jeg har ingen røde aktiviteter« mangler'); if (ing) { ing.click(); await V(500); }
    p = pl(); har(p, 'Så behøver du ikke vælge en aktivitet nu. Du kan vende tilbage, hvis du senere får øje på noget, der dræner dig.', 'K1 2.5 uden røde');
    tjek(!/Hvad gjorde den krævende|Er der én lille ændring/.test(tekst(p)) && !p.querySelector('textarea.rd-felt'), 'K1 2.5 viser stadig spørgsmål eller felter efter »ingen røde«');
    tjek(!/ af \d/.test(tekst(p.querySelector('.lsi-e'))), 'K1 2.5 tæller stadig flere trin efter »ingen røde«');
    var dk = doneKn(); tjek(!!dk && dk.textContent.trim() === 'Marker opgave som færdig' && !dk.classList.contains('ov-tom'), 'K1 knappen er ikke en aktiv »Marker opgave som færdig« (Ida 14/12 22.12): »' + (dk ? dk.textContent.trim() : 'ingen') + '«');
    var a5 = rdJson(raa('aendre')); tjek(a5.ingen === true, 'K1 valget »ingen røde« gemmes ikke');
    tjek(a5.hvad === 'Gammelt svar om det krævende' && a5.aendring === 'Gammelt svar om ændringen', 'K1/K9 de gamle svar i 2.5 er ikke bevaret');
    var it5 = lek('aendre').ovelse.find(function (x) { return x && x.type === 'aendre'; }); var vis5 = ovSvarTekst(it5, raa('aendre'));
    tjek(vis5 === 'Jeg har ingen røde aktiviteter', 'K1 »Dine svar« viser de gamle svar som aktuelle: ' + vis5.slice(0, 80));
    rul('2.5 uden røde');

    /* K6 + K8 · 2.6: farven vælger kun, »Tilføj tanke« gemmer én gang; »Usikker« går */
    saet(B); ryd(); konto(); p = await aabn('usynlig');
    har(p, 'Skriv én tanke eller bekymring ad gangen, gerne med de ord, du brugte inde i hovedet. Du behøver ikke huske et præcist tidspunkt.', '2.6');
    ['Grøn: Tanken gav dig ro eller energi.', 'Gul: Tanken tog energi som del af nødvendig planlægning eller en beslutning.', 'Rød: Tanken drænede dig eller blev ved med at køre i ring.', 'Usikker: Du ved endnu ikke, hvordan den påvirkede dig.'].forEach(function (t) { har(p, t, '2.6 farverne'); });
    tjek(/Vend tilbage til de samme dage/.test(tekst(p)) && /finde løsninger på det hele/.test(tekst(p)), '2.6 instruktionen om de samme dage og om ikke at finde løsninger er væk');
    var ny = document.getElementById('rdNyHvad'); ny.value = 'Jeg er bagud med momsen'; var antal = function () { return (rdSvar('usynlig').p || []).length; };
    var r6 = [].filter.call(p.querySelectorAll('.rd-vk'), function (b) { return b.textContent.trim() === 'Rød'; })[0]; r6.click(); await V(400);
    tjek(antal() === 0, 'K6 et klik på en farve tilføjer tanken (' + antal() + ')');
    tjek(r6.classList.contains('on') && r6.getAttribute('aria-pressed') === 'true', 'K6 farven bliver ikke valgt');
    tjek(document.getElementById('rdNyHvad').value === 'Jeg er bagud med momsen', 'K6 et klik på en farve tømmer feltet');
    var tk = knap(pl(), 'Tilføj tanke'); tjek(!!tk && tk.getBoundingClientRect().height >= 44, 'K6 knappen »Tilføj tanke« mangler eller er under 44 px');
    if (tk) { var tkr = tk.getBoundingClientRect(), rr = r6.getBoundingClientRect(); tjek(tkr.top >= rr.bottom - 1, 'K6 »Tilføj tanke« står ikke efter farvevalget'); tk.click(); await V(500); }
    var tp = rdSvar('usynlig').p || [];
    tjek(tp.length === 1 && tp[0].t === 'Jeg er bagud med momsen' && tp[0].f === 'r', 'K6 »Tilføj tanke« gemmer ikke tanken én gang med farven: ' + JSON.stringify(tp));
    var kv = document.querySelector('#husKvit'); tjek(!!kv && /Tanken er tilføjet/.test(tekst(kv)), 'K6 ingen kort bekræftelse');
    tjek([].some.call(pl().querySelectorAll('.rd-poster .rd-post'), function (x) { return /Jeg er bagud med momsen/.test(tekst(x)); }), 'K6 tanken står ikke i listen');
    tk = knap(pl(), 'Tilføj tanke'); if (tk) { tk.click(); await V(400); } tjek(antal() === 1, 'K6 »Tilføj tanke« med tomt felt tilføjer en tanke');
    document.getElementById('rdNyHvad').value = 'Hvad tænker de andre om mig'; var u6 = [].filter.call(pl().querySelectorAll('.rd-ramme > .rd-fl > .rd-vaelg .rd-vk'), function (b) { return b.textContent.trim() === 'Usikker'; })[0]; u6.click(); await V(300); knap(pl(), 'Tilføj tanke').click(); await V(500);
    tp = rdSvar('usynlig').p || []; tjek(tp.length === 2 && tp[1].f === 'u', 'K8 en tanke kan ikke gemmes med »Usikker«');
    dk = doneKn(); tjek(!!dk && !dk.classList.contains('ov-tom'), 'K8 2.6 kan ikke afsluttes med tanker');
    rul('2.6');
    /* K6 · en skrevet tanke uden klik på »Tilføj tanke« er en kladde i feltet: den står ikke i listen, gemmes ikke som tanke og følger ikke med til 2.7 (Le Chef for Ida 13/12) */
    document.getElementById('rdNyHvad').value = 'Kladde om bilen'; try { ovelseGem(); } catch (e) {} await V(400);
    tjek(antal() === 2, 'K6 en skrevet tanke gemmes, når kunden går uden at trykke »Tilføj tanke« (' + antal() + ')');
    p = await aabn('usynlig'); var kf = document.getElementById('rdNyHvad');
    tjek(!!kf && kf.value === 'Kladde om bilen', 'K6 den skrevne tekst står ikke tilbage i feltet som kladde (' + (kf && kf.value) + ')');
    tjek(![].some.call(p.querySelectorAll('.rd-poster .rd-post'), function (x) { return /Kladde om bilen/.test(tekst(x)); }), 'K6 kladden står i listen over tanker');
    var p7 = await aabn('vedantager'); tjek(!/Kladde om bilen/.test(tekst(p7)), 'K6 kladden følger med til 2.7');
    p = await aabn('usynlig'); kf = document.getElementById('rdNyHvad'); if (kf) kf.value = ''; try { ovelseGem(); } catch (e) {} await V(300);

    /* K7 · tanken fra 2.6 i 2.7 og 2.8 */
    p = await aabn('vedantager');
    har(p, 'Vælg én tanke om én bestemt situation. Hvis tanken er meget bred, fx ‘jeg er bagud med det hele’, så begynd med én ting: Hvad er det konkret, du er bagud med?', '2.7');
    har(p, 'Du skal ikke tvinge tanken til at blive positiv. Undersøg, om den bygger på viden eller antagelser.', '2.7');
    var vt = knap(p, 'Jeg er bagud med momsen'); tjek(!!vt, 'K7 tanken fra 2.6 står ikke som valg i 2.7'); if (vt) { vt.click(); await V(400); }
    for (var s7 = 1; s7 <= 3; s7++) { p = await side('vedantager', 1); ref = p.querySelector('.rd-ref .rd-post');
      tjek(!!ref && tekst(ref) === 'Jeg er bagud med momsen' && getComputedStyle(ref).backgroundColor === 'rgb(252, 36, 4)', 'K7 2.7 trin ' + (s7 + 1) + ' viser ikke den valgte tanke som reference');
      if (s7 === 3) har(p, 'Du må gerne opdage, at noget faktisk er svært, eller at der er et reelt problem. Opgaven er at skelne mellem det, du ved, og det, du forestiller dig.', '2.7 forventningen'); }
    try { ovelseGem(); } catch (e) {}
    p = await aabn('kontrol');
    har(p, 'Nu ser du på situationen bag din tanke. Også hvis noget af tanken viste sig at være en antagelse, kan du undersøge, hvad du faktisk kan gøre herfra.', '2.8');
    har(p, 'En situation kan indeholde dele, du selv kan kontrollere, dele du kan påvirke og dele, der ligger uden for din kontrol.', '2.8');
    var t8 = document.getElementById('rd_tanke'); tjek(!!t8 && t8.value === 'Jeg er bagud med momsen', 'K7 tanken fra 2.7 står ikke i 2.8');
    var HJ = ['Det, du selv kan beslutte eller gøre.', 'Det, du kan bidrage til, men hvor udfaldet også afhænger af andre.', 'Det, du ikke kan bestemme eller ændre. Du må gerne skrive, at der ikke er noget relevant her.',
      'Hvad har du ansvar for i situationen? At du kan hjælpe, betyder ikke automatisk, at du skal løse det hele.', 'Vælg ét lille næste skridt, hvis der er noget, du kan handle på. Skriv gerne, hvad du vil gøre og hvornår. Det behøver ikke løse hele situationen.'];
    for (var s8 = 1; s8 <= 5; s8++) { p = await side('kontrol', 1); ref = p.querySelector('.rd-ref .rd-post');
      tjek(!!ref && tekst(ref) === 'Jeg er bagud med momsen', 'K7 2.8 trin ' + (s8 + 1) + ' viser ikke den valgte tanke som reference');
      har(p, HJ[s8 - 1], '2.8 trin ' + (s8 + 1)); if (s8 === 1) { var fk = document.getElementById('rd_kontrol'); fk.value = 'Ringe til revisoren'; fk.dispatchEvent(new Event('input', { bubbles: true })); } rul('2.8 trin ' + (s8 + 1)); }
    har(p, 'Ligger det uden for din kontrol, så øv dig i at lade tanken passere. Den må gerne dukke op igen.', '2.8 afslutningen');
    dk = doneKn(); tjek(!!dk && !dk.classList.contains('ov-tom'), 'K8 2.8 kan ikke afsluttes uden en handling');
    tjek(!String(rdJson(raa('kontrol')).handling || '').trim(), 'K8 handlingen er udfyldt af appen');

    }

    /* K9 · eksisterende svar skrives ikke om ved blot at åbne opgaverne (A: 2.3–2.6, B: 2.7 og 2.8) */
    for (var fase = 0; fase < 2; fase++) { saet(fase ? B : A); ryd(); konto({ a1: { f: 'r', b: 'gammel bemærkning' } });
    var gl = { aendre: { valgt: 'a1', akt: 'Stod i butikken', hvad: 'Gammelt', aendring: 'Gammelt 2', plan: 'Skjult gammelt felt' }, usynlig: { p: [{ id: 't1', d: d1, t: 'Gammel tanke', f: '' }] }, vedantager: { tanke: 'Gammel tanke', ved: 'v', minder: 'skjult' }, kontrol: { tanke: 'Gammel tanke', kontrol: 'k', vende: 'skjult' } };
    Object.keys(gl).forEach(function (t) { if (lek(t)) sat(t, gl[t]); }); var foer = {}; ['synlig', 'farve'].concat(Object.keys(gl)).forEach(function (t) { if (lek(t)) foer[t] = raa(t); });
    for (var t9 in foer) { await aabn(t9); for (var s9 = 0; s9 < 6; s9++) { if (RD_SIDE_N[t9] > (RD_SIDE[t9] || 0) + 1) await side(t9, 1); } try { ovelseGem(); } catch (e) {} }
    Object.keys(foer).forEach(function (t) { tjek(JSON.stringify(rdJson(raa(t))) === JSON.stringify(rdJson(foer[t])), 'K9 svaret i ' + t + ' er ændret ved at åbne opgaven'); }); }

    /* ryd op */
    ryd(); try { var g = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(g).forEach(function (q) { KURSUS_SVAR[q] = g[q]; }); } catch (e) {}
    ll.forEach(function (x, i) { x.titel = glTitler[i]; }); try { oevelserFlet(); } catch (e) {} LEK_OEV = glOev; try { KT_TRIN = JSON.parse(glTrin); } catch (e) {}
    try { var gs = JSON.parse(glSet); Object.keys(KURSUS_SET).forEach(function (q) { if (!(q in gs)) delete KURSUS_SET[q]; }); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message) + " " + String(e && e.stack || "").split("\n")[1]); }
  fejl = fejl.filter(Boolean);
  fejl.forEach(function (f) { console.log("SELE M2KT FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE M2KT FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE M2KT OK " + innerWidth + ": Idas ni kontrolpunkter for Modul 2 holder, og hendes tekster står ordret (" + n + " tjek)");
})();
