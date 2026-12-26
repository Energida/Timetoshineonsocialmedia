/* AKTVALG — 2.3 AKTIVITETSVALG: TO RULLELISTER (Ida 14/12 kl. ca. 22.20 klikkede forslag A; vælter »aktiviteterne som fliser, valgt = rød ramme« fra samme dag:
   »når man har valgt en kategori - skal det bare være som en ny dropdown … her skal det ikke være indivisuelle flise« · »din tekst skal være Tilpas din aktivitet - og den flise over man har valgt skal ikke have en rød ramme«).
   Som kunde på 390 og 1440, med kontakten tændt: tryk på et tidspunkt → pop-uppen »Hvad lavede du her?« (Didot, ×, ingen klokkeslætslinje, ingen skillestreg) →
   »Vælg kategori« (husets feltboks med rulleliste, grå ramme) → derunder ÉN rulleliste mere, »Vælg aktivitet«, med ALLE kategoriens aktiviteter og »Opret ny aktivitet« nederst; INGEN enkelte fliser →
   valgt aktivitet står i rullelisten, intet rødt om det valgte; etiketten »Tilpas din aktivitet« (ordret) med feltet udfyldt → ÉN rød »Tilføj« (fuld bredde på 390) gemmer ÉN post; dobbelttryk giver stadig én.
   Kortet lukker KUN på × eller Tilføj (et klik ved siden af og Esc lukker intet). »Opret ny aktivitet« → navnefelt UDEN hjælpelinje (Ida 15/12: »slet linjen her med skriv et generelt navn«); dobbelttryk = én post, ét personligt forslag, én besked til Energida
   (kun navn og kategori). Genbrug af forslaget = ingen ny besked. Kundens eksisterende post bliver stående. Faldt på 3681 (fliserne og »Din tekst«). Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var GRAA = 'rgb(222, 222, 222)', ROED = 'rgb(252, 36, 4)', glSb;
  var pop = function () { return document.querySelector('#aktPop .akt-pop'); };
  var daekker = function (navn) {   /* Le Chef 14/12: kortet dækker ALDRIG tekst uden for skemaet */
    var p = pop(); if (!p) return; var k = p.getBoundingClientRect(), w = document.createTreeWalker(document.getElementById('lekVis') || document.body, NodeFilter.SHOW_TEXT), t, ramt = [];
    while ((t = w.nextNode())) { if (!String(t.nodeValue).trim()) continue; var el = t.parentElement; if (!el || el.closest('#aktPop, .kok-flise, script, style, noscript') || !syn(el)) continue;
      var rg = document.createRange(); rg.selectNodeContents(t); [].forEach.call(rg.getClientRects(), function (q) { if (q.width < 1 || q.bottom <= 0 || q.top >= innerHeight || q.right <= 0 || q.left >= innerWidth) return; if (q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top) ramt.push(String(t.nodeValue).trim().slice(0, 30)); }); }
    tjek(!ramt.length, hvor + navn + ': kortet dækker tekst uden for skemaet: »' + ramt.slice(0, 3).join('« · »') + '«'); };
  var mal = function (navn, ref) {   /* Le Chefs HTML, målt i Chrome 14/12: [top i kortet, højde] */
    var p = pop(); if (!p || B < 900) return; var q = p.getBoundingClientRect();
    tjek(Math.abs(q.width - 560) <= 2, hvor + navn + ': kortet er ' + Math.round(q.width) + ' bredt, ikke 560 som i Le Chefs HTML');
    Object.keys(ref).forEach(function (s) { var e = p.querySelector(s); if (!e) { fejl.push(hvor + navn + ': ' + s + ' mangler'); return; } var r = e.getBoundingClientRect(), t = Math.round(r.top - q.top), h = Math.round(r.height);
      tjek(Math.abs(t - ref[s][0]) <= 3 && Math.abs(h - ref[s][1]) <= 3, hvor + navn + ': ' + s + ' står ' + t + '/' + h + ', Le Chefs HTML ' + ref[s][0] + '/' + ref[s][1]); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}   /* intet skrives til basen under prøven */
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); OEVELSER_DB = OEVELSER_DB || {}; if (!OEVELSER_DB['3-3']) OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '' }]; oevelserFlet();
    var l = rdLek('synlig'); if (!l) throw new Error('fandt ikke 2.3');
    var ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), t1 = new Date(Date.now() - 86400000), dag = t1.getFullYear() + '-' + String(t1.getMonth() + 1).padStart(2, '0') + '-' + String(t1.getDate()).padStart(2, '0');
    KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify({ dage: [dag], p: [{ id: 'ek1', d: dag, t: 'Kundens egen tekst', fra: 1080, til: 1140 }] });
    try { AKT_TAENDT = true; } catch (e) { throw new Error('aktivitetsvalget findes ikke (AKT_TAENDT)'); }
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(600); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(900);
    try { ktDagTlf(dag); } catch (e) {} await V(300);
    var pl = document.getElementById('lekOevPlads');
    tjek(!pl.querySelector('.kok-klar textarea, .kok-ny textarea'), hvor + 'det frie tekstfelt står stadig i timen');
    var kol = pl.querySelector('.kok-dag[data-d="' + dag + '"]'); tjek(!!kol, hvor + 'dagens kolonne mangler');
    var klik = function (time) { kol = document.querySelector('#lekOevPlads .kok-dag[data-d="' + dag + '"]'); var q = kol.getBoundingClientRect(), H = ktH(); kol.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q.left + q.width / 2, clientY: q.top + (time - KT_FRA) * H + H / 2 })); };
    klik(7); await V(300);
    var p = pop(); tjek(syn(p), hvor + 'pop-uppen åbner ikke, når kunden trykker på et tidspunkt');
    if (!syn(p)) throw new Error('ingen pop-up');
    var hb = getComputedStyle(document.getElementById('aktPop')).backgroundColor.match(/[\d.]+/g) || [], alfa = hb.length === 4 ? +hb[3] : (hb.length === 3 ? 1 : 0);
    tjek(alfa >= 0.2 && alfa <= 0.45, hvor + 'der ligger ikke husets slør bag pop-uppen (' + getComputedStyle(document.getElementById('aktPop')).backgroundColor + ') — Ida 17/12: »havde vi ikke aftalt at når der var pop up skulle baggrunden blive mørkere?« (vælter Le Chef 14/12, valg b)');
    tjek(getComputedStyle(p).borderTopColor === 'rgb(222, 222, 222)' && parseFloat(getComputedStyle(p).borderTopWidth) === 1 && getComputedStyle(p).backgroundColor === 'rgb(255, 255, 255)' && (getComputedStyle(p).boxShadow.match(/rgba?\(/g) || []).length >= 3, hvor + 'kortet har ikke 1 px grå ramme #DEDEDE på hvid flade og husets dybe skygge (tre lag) — GRÅLÅSEN VEJ B, Idas klik 26/12 »Ja, læg det ud«; vælter HVIDRAMME 17/12 for aktivitetsvalget');
    var ti = p.querySelector('.akt-ti'); tjek(!!ti && ti.textContent.trim() === 'Hvad lavede du her?' && /Didot|Bodoni/.test(getComputedStyle(ti).fontFamily), hvor + 'titlen er ikke »Hvad lavede du her?« i Didot');
    var x = p.querySelector('.akt-x'); tjek(syn(x) && x.getBoundingClientRect().right > p.getBoundingClientRect().right - 40, hvor + '× står ikke i højre hjørne');
    tjek(!/\bkl\.|\d{1,2}\.\d{2}/.test(p.textContent), hvor + 'pop-uppen viser en klokkeslætslinje');
    tjek(!p.querySelector('hr, .akt-st, .st'), hvor + 'pop-uppen har en skillestreg');
    var dd = p.querySelector('.akt-dd'); tjek(syn(dd) && getComputedStyle(dd).borderTopColor === GRAA && /Vælg kategori/.test(dd.textContent), hvor + '»Vælg kategori« er ikke en dropdown med grå ramme');
    var roede = function () { return [].filter.call(p.querySelectorAll('button'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === ROED; }); };
    tjek(roede().length === 1 && roede()[0].textContent.trim() === 'Tilføj', hvor + 'der er ikke præcis én rød knap »Tilføj«');
    if (B < 900) { var pr = p.getBoundingClientRect(); tjek(Math.abs(pr.width - innerWidth) <= 1 && Math.abs(pr.bottom - innerHeight) <= 1, hvor + 'pop-uppen er ikke et ark nedefra i fuld bredde'); var kr = roede()[0].getBoundingClientRect(); tjek(kr.width >= pr.width - 2 * 20 - 2, hvor + '»Tilføj« går ikke i fuld bredde på telefonen'); }
    if (innerWidth < 900) { var kr = document.querySelector('.lk-oev-kn'), pq = pop() && pop().getBoundingClientRect(); if (kr && pq) { kr.scrollIntoView({ block: 'end' }); await V(250); var kq2 = kr.getBoundingClientRect(); tjek(kq2.bottom > pq.top, hvor + 'prøven fik ikke knaprækken ind under arket (' + Math.round(kq2.bottom) + ' / ' + Math.round(pq.top) + ')'); } }   /* værste fald: knaprækken står lige under arkets top */
    daekker('trin 1');
    mal('trin 1', { '.akt-ti': [31, 36], '.akt-dd': [89, 55], '.akt-knp': [166, 49] });
    tjek(p.querySelectorAll('.akt-dd select').length === 1, hvor + 'før kategorien er valgt, står der mere end kategoriens rulleliste');
    document.getElementById('aktPop').dispatchEvent(new MouseEvent('click', { bubbles: true })); await V(150); tjek(!!pop(), hvor + 'et klik ved siden af kortet lukkede det (kun × eller Tilføj må lukke)');
    (document.activeElement || document).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await V(200); tjek(!!pop(), hvor + 'Esc lukkede kortet (kun × eller Tilføj må lukke)');
    if (!pop()) { klik(7); await V(300); } p = pop();
    var KATP = aktKat7() ? 'Praktiske opgaver' : 'Driftsudgifter', KATL = ((aktFaelles().find(function (k) { return k.navn === KATP; }) || {}).akt || []).concat(['Opret ny aktivitet']).join('|');   /* AKTKAT7 tændt (Idas klik 15/12): Driftsudgifter hedder »Praktiske opgaver«; listen er den, kunden ser */
    var sel = p.querySelector('.akt-dd select'); sel.value = KATP; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(200); p = pop();
    /* Ida 15/12 valgte forslag C (»denne«): aktivitetens liste folder sig ud under »Vælg aktivitet« — fliser og »Opret ny aktivitet« fast under listen */
    var akt2 = function () { return p.querySelector('.akt-dd-2 .akd'); }, aktTekst = function () { var l2 = akt2(); return l2 ? [].map.call(l2.querySelectorAll('.akd-fl, .akd-nyk'), function (o) { return o.textContent.trim(); }) : []; };
    var vaelgAkt = async function (navn) { var b = [].find.call(pop().querySelectorAll('.akt-dd-2 .akd-fl'), function (e) { return e.textContent.trim() === navn; }); if (b) b.click(); await V(200); p = pop(); return !!b; };
    tjek(p.querySelectorAll('.akt-dd select').length === 1 && !!p.querySelector('.akt-dd-2 .akd-felt') && !!akt2(), hvor + 'efter kategorien folder aktivitetens liste sig ikke ud under »Vælg aktivitet«');
    tjek(aktTekst().join('|') === KATL, hvor + 'aktivitetslisten har ikke alle kategoriens aktiviteter med »Opret ny aktivitet« nederst: ' + aktTekst().join('|'));
    tjek(/Vælg aktivitet/.test((p.querySelector('.akt-dd-2 .akt-dd') || {}).textContent || '') && getComputedStyle(p.querySelector('.akt-dd-2 .akt-dd')).borderTopColor === GRAA, hvor + '»Vælg aktivitet« er ikke husets feltboks med grå ramme');
    tjek(!p.querySelector('.akt-fl, .akt-lst, .akt-ny, .akt-liste') && p.querySelectorAll('.akd-nyk').length === 1 && p.querySelector('.akd').lastElementChild === p.querySelector('.akd-nyk'), hvor + 'listen er ikke forslag C (Ida 15/12 »denne«): »Opret ny aktivitet« står ikke fast under listen');
    tjek(!/Vis flere/i.test(p.textContent), hvor + '»Vis flere« står i pop-uppen');
    daekker('trin 2');
    tjek(await vaelgAkt('Lavede mad'), hvor + '»Lavede mad« står ikke i listen');
    tjek(/Lavede mad/.test((p.querySelector('.akt-dd-2 .akt-dd') || {}).textContent || '') && !akt2(), hvor + 'den valgte aktivitet står ikke i feltet, eller listen lukker ikke');
    var roedt = [].filter.call(p.querySelectorAll('*'), function (e) { if (!syn(e) || e.closest('.akt-knp')) return false; var c = getComputedStyle(e); return [c.borderTopColor, c.borderLeftColor, c.outlineColor].indexOf(ROED) > -1 && (parseFloat(c.borderTopWidth) > 0 || parseFloat(c.outlineWidth) > 0); });
    tjek(!roedt.length, hvor + 'det valgte har en rød ramme (Ida: »skal ikke have en rød ramme«): ' + roedt.map(function (e) { return e.className; }).join(', '));
    var lb = p.querySelector('.akt-lb'), f = document.getElementById('aktFelt'); tjek(!!lb && lb.textContent.trim() === 'Tilpas din aktivitet' && !!f && f.value === 'Lavede mad', hvor + '»Tilpas din aktivitet« står ikke ordret med feltet udfyldt (' + (lb ? lb.textContent.trim() : '–') + ')');
    f.value = 'Lavede aftensmad og madpakker'; f.dispatchEvent(new Event('input', { bubbles: true }));
        var k = roede()[0]; k.click(); k.click(); await V(400);
    var d = rdSvar('synlig'), poster = (d.p || []).filter(function (x) { return x.t === 'Lavede aftensmad og madpakker'; });
    tjek(poster.length === 1, hvor + 'Tilføj (dobbelttryk) gav ' + poster.length + ' poster, ikke 1');
    tjek(poster.length && poster[0].d === dag && poster[0].fra === 420 && poster[0].kat === KATP, hvor + 'posten landede ikke kl. 07.00 på dagen med kategorien');
    tjek((d.p || []).some(function (x) { return x.id === 'ek1' && x.t === 'Kundens egen tekst'; }), hvor + 'kundens eksisterende tekst på posten er gået tabt');
    tjek(!pop(), hvor + 'pop-uppen lukker ikke efter Tilføj');
    tjek(!AKT_UDBAKKE.length, hvor + 'et almindeligt valg sendte en besked til Energida');
    klik(9); await V(300); p = pop(); sel = p.querySelector('.akt-dd select'); sel.value = KATP; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(200); p = pop();
    p.querySelector('.akt-dd-2 .akd-nyk').click(); await V(200); p = pop();
    var lbs = [].map.call(p.querySelectorAll('.akt-lb'), function (e) { return e.textContent.trim(); }); f = document.getElementById('aktFelt');
    tjek(lbs.indexOf('Navn på aktiviteten') > -1 && !!f, hvor + '»Opret ny aktivitet« åbner ikke »Navn på aktiviteten« med feltet');
    /* Ida 15/12 (via Le Chef): »slet linjen her med skriv et generelt navn« — hjælpelinjen under feltet står ALDRIG (heller ingen anden .akt-lille under navnet); forslaget sendes stadig til Energida (måles nedenfor) */
    tjek(!/generelt navn|Energida modtager forslagets/i.test(p.textContent) && !p.querySelector('.akt-lille'), hvor + '»Opret ny aktivitet«: hjælpelinjen »Skriv et generelt navn …« står der stadig');
    f.value = 'Gik med hunden'; f.dispatchEvent(new Event('input', { bubbles: true }));
    k = roede()[0]; if (!k) throw new Error('ingen rød Tilføj ved ny aktivitet: ' + p.innerHTML.slice(-300)); k.click(); k.click(); await V(400);
    d = rdSvar('synlig');
    tjek((d.p || []).filter(function (x) { return x.t === 'Gik med hunden'; }).length === 1, hvor + 'en ny aktivitet (dobbelttryk) gav ikke præcis én post');
    tjek((d.mine || []).filter(function (x) { return x.navn === 'Gik med hunden' && x.kat === KATP; }).length === 1, hvor + 'en ny aktivitet (dobbelttryk) gav ikke præcis ét personligt forslag');
    tjek(AKT_UDBAKKE.length === 1 && AKT_UDBAKKE[0].navn === 'Gik med hunden' && AKT_UDBAKKE[0].kat === KATP && Object.keys(AKT_UDBAKKE[0]).sort().join(',') === 'id,kat,navn', hvor + 'beskeden til Energida er ikke præcis én med kun navn og kategori: ' + JSON.stringify(AKT_UDBAKKE));
    klik(11); await V(300); p = pop(); sel = p.querySelector('.akt-dd select'); sel.value = KATP; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(200); p = pop();
    var o4 = aktTekst(); tjek(o4.length && o4[0] === 'Gik med hunden', hvor + 'kundens eget forslag står ikke øverst under kategorien');
    if (o4.length && await vaelgAkt('Gik med hunden')) { roede()[0].click(); await V(300); }
    tjek(AKT_UDBAKKE.length === 1, hvor + 'genbrug af hendes forslag sendte en ny besked');
    delete KURSUS_SVAR[l.id][ovNoegle(l, ix)]; AKT_UDBAKKE.length = 0;
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {} try { aktLuk(); } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE AKTVALG FEJL ' + f; }).join(' | ') : 'SELE AKTVALG OK ' + B + ' (' + n + ' tjek)');
})();
