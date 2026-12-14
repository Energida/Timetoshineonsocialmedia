/* M2X (Le Chef for Ida 14/12: »arbejd ikke på noget andet end at få opgaverne til modul 2 i mål«): 2.5–2.8 i 2.3's sprog, kontakten M2X tændt, som kunde på 390 og 1440.
   2.5: ét fast hoved med Idas overskrift på alle sider; opgavetekst og spørgsmål står FRIT (ingen forfader med kant eller skygge inde i siden); valgene er fliser med husets grå
   ramme (#DEDEDE) og hvid bund — aldrig fuldt røde knapper; kun de røde aktiviteter fra 2.3 kan vælges; den valgte aktivitet står øverst på de næste sider som 2.3's flise
   (rød, navn, dag og tid); mikrofonen står i skrivefeltet.
   2.6: Idas egne spørgsmål i Studio-rækken (uden type) står ordret, ét pr. side efter kalenderen; 2.3's kalender med de samme dage og aktiviteter; ingen dag-rullemenu; tankerne ligger
   som fliser på dagene i rækken »Tanker«; 2.7: tankerne fra 2.6 som grå-rammede fliser, den valgte øverst på de næste sider; 2.8: den samme tanke fra 2.7 står øverst og vælges ikke igen, spørgsmålene frit uden radio-prik; kortet har kun Rød, Gul og Grøn (ingen »Usikker« nogen steder); en ny tanke gemmes på dagen med farven; fravalgt farve = åben (hvid) flise. Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var glDb36;
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', glSb;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var ROED = 'rgb(252, 36, 4)';
  var iKasse = function (el) { var hd = document.querySelector('#lekVis .lsi-spm, #lekOevPlads .lsi-spm'); for (var e = el.parentElement; e && e.id !== 'lekOevPlads' && !(hd && e.contains(hd)); e = e.parentElement) { var c = getComputedStyle(e); if ((parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle !== 'none' && parseFloat(c.borderRightWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none')) return e.className || e.tagName; } return ''; };
  var titel = function () { var h = document.querySelector('#lekVis .lsi-spm, #lekOevPlads .lsi-spm, #lekVis .lk-oev-titel'); return h ? ren(h.textContent) : ''; };
  var naeste = async function () { var b = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (x) { return /^Videre/.test(ren(x.textContent)) && !/lektion/.test(x.textContent) && syn(x); }); if (!b) return false; b.click(); await V(700); return true; };
  var fuldRoede = function () { return [].filter.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && !b.classList.contains('m2x-akt') && getComputedStyle(b).backgroundColor === ROED; }).map(function (b) { return ren(b.textContent).slice(0, 30); }); };
  var ingenTitel = function (hvor) { var p2 = document.getElementById('lekOevPlads'); tjek(!titel() && !p2.querySelector('h1, .lsi-t'), hvor + ': der står en stor overskrift (»' + titel() + '«) — titlen står kun på forsiden');
    /* SIDSTE SIDE (Ida 14/12 22.10): den røde knap, der afslutter opgaven, hedder »Marker opgave som færdig« som i 2.3 */
    Array.from(document.querySelectorAll('.lk-pil.roed[data-ov="done"]')).filter(function (b) { return b.getBoundingClientRect().height > 0; }).forEach(function (b) { tjek(ren(b.textContent) === 'Marker opgave som færdig', hvor + ': den røde knap på sidste side hedder »' + ren(b.textContent) + '« (skal være »Marker opgave som færdig«)'); });
    /* STREG KUN MELLEM TEKST (14/12): uden titel ingen streg under »Hvem kan se dit svar« */
    var rk = p2.querySelector('.lsi-e-rk'); if (rk) { var cs = getComputedStyle(rk); tjek(!(parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') && !(parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none'), hvor + ': streg under »Hvem kan se dit svar« over ingenting (titlen er væk)'); }
    /* LIGE LUFT (14/12): indledning, spørgsmål og hjælpetekst har samme mellemrum */
    var ri = p2.querySelector('.rd.m2x .rd-ind'), ip = ri ? Array.from(ri.querySelectorAll(':scope > p')) : []; for (var nx = ri && ri.nextElementSibling; nx && nx.matches('p.m2x-spm, p.m2x-hj'); nx = nx.nextElementSibling) ip.push(nx); ip = ip.filter(function (x) { return x.getBoundingClientRect().height > 0; }), gs = [];
    for (var k = 1; k < ip.length; k++) gs.push(Math.round(ip[k].getBoundingClientRect().top - ip[k - 1].getBoundingClientRect().bottom));
    if (gs.length > 1) tjek(Math.max.apply(null, gs) - Math.min.apply(null, gs) <= 2, hvor + ': ulige luft mellem afsnittene (' + gs.join(' / ') + ' px)'); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}
    var T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']], T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var ref = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, ref, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    var IDA26 = ['Hvad bruger mental energi i baggrunden lige nu, selvom det ikke står i din kalender?', 'Handler det mest om grundlæggende tryghed, om relationer og at høre til eller om den opgave, du prøver at løse?', 'Hvilken opgave forventer du stadig, at du skal kunne løse oven på det?'];
    OEVELSER_DB = OEVELSER_DB || {}; glDb36 = OEVELSER_DB['3-6']; OEVELSER_DB['3-6'] = [{ id: 'oji62t7t9', spm: IDA26[0] }, { id: 'o3625qk63', spm: IDA26[1] }, { id: 'og1kxtwm9', spm: IDA26[2] }];   /* Idas række, som den står i basen 14/12 */
    oevelserFlet();
    /* FORLØBET SOM LIVE (Le Chef 14/12: »2.3 står live som Opgave 9 … 2.5 = 11 … 2.8 = 14«): prøvefladen mangler 2-7 og 2-8 og opgaven i 3-2, som basen giver live —
       uden dem tæller opgNr 2.5 som Opgave 6. De lægges på her, så numrene måles mod forløbet, som kunden har det. */
    (function () { var m1 = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return y.id === '2-2'; }); }), r2 = m1 && m1.lektioner.find(function (y) { return y.id === '2-2'; });
      if (m1) ['2-7', '2-8'].forEach(function (id) { if (!m1.lektioner.some(function (y) { return y.id === id; })) m1.lektioner.push(Object.assign({}, r2, { id: id, titel: 'Lektion ' + id, popup: {} })); });
      KURSUS_MODULER.forEach(function (x) { (x.lektioner || []).forEach(function (y) { if (/^2-[2-8]$|^3-2$/.test(y.id) && !(Array.isArray(y.ovelse) && y.ovelse.length)) y.ovelse = [{ spm: 'Prøvespørgsmål ' + y.id }]; }); }); })();
    var NRF = { '2-2': '1', '3-3': '9', '3-4': '10', '3-5': '11', '3-6': '12', '3-7': '13', '3-8': '14' };
    Object.keys(NRF).forEach(function (id) { var g = ''; try { g = opgNr(id); } catch (e) {} tjek(g === NRF[id], 'opgNr(' + id + ') er ' + (g || 'tom') + ', live er det ' + NRF[id]); });
    try { M2X_TAENDT = true; } catch (e) { throw new Error('2.5–2.8 i 2.3s sprog findes ikke (M2X_TAENDT)'); }
    var l3 = rdLek('synlig'), l5 = rdLek('aendre'); if (!l3 || !l5) throw new Error('fandt ikke 2.3 og 2.5');
    var d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    var sv = function (l, t, v) { var i = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, i)] = JSON.stringify(v); try { var k = ovelseKladdeHent(); if (k[l.id]) delete k[l.id]; } catch (e) {} };
    sv(l3, 'synlig', { dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', tid: '07.00–08.00', f: 'g' }, { id: 'k2', d: d1, t: 'Kundemøde med Hanne', tid: '09.00–10.00', kat: 'Arbejde', f: 'r' }, { id: 'k3', d: d2, t: 'Lavede mad', tid: '17.00–18.00', f: 'y' }, { id: 'k4', d: d2, t: 'Varebestilling', tid: '10.00–12.00', kat: 'Arbejde', f: 'r' }] });
    sv(l5, 'aendre', {});
    var OVS = rdT('aendre', 'spm') || (REDSKAB_OV.aendre || {}).spm || '';
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l5.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(700);
    var pl = document.getElementById('lekOevPlads');
    /* side 1 */
    /* Idas regel 14/12 (OPGKNAP): opgavernes brødtekst har lektionsmenuens skrift (.lks-ln målt hos kunden; 14/19,6) — spørgsmål, hjælpetekster og indledning */
    var MENU = (function () { var ln = [].filter.call(document.querySelectorAll('.lks-ln'), function (e) { return e.getClientRects().length; })[0]; if (!ln) return { fs: 14, lh: 19.6 }; var c = getComputedStyle(ln); return { fs: parseFloat(c.fontSize), lh: parseFloat(c.lineHeight) }; })();
    tjek(Math.abs(MENU.fs - 14) < 0.3, 'lektionsmenuen er ikke 14 px (' + MENU.fs + ')');
    var menuTjek = function (hvor) { [].forEach.call(document.getElementById('lekOevPlads').querySelectorAll('.m2x-spm, .m2x-hj, .m2x-over, .rd-ind p'), function (q) { if (!q.getClientRects().length) return; var c = getComputedStyle(q), fs = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight); tjek(Math.abs(fs - MENU.fs) < 0.3 && Math.abs(lh - MENU.lh) < 0.3, hvor + ': »' + ren(q.textContent).slice(0, 30) + '« er ' + c.fontSize + '/' + c.lineHeight + ', ikke menuens ' + MENU.fs + '/' + MENU.lh); }); };
    /* forsiden af 2.5–2.8 med M2X tændt: »Opgave 11–14« (samme opgNr som live) */
    for (var fv = 0; fv < 4; fv++) { var lf = rdLek(['aendre', 'usynlig', 'vedantager', 'kontrol'][fv]); if (!lf) continue; try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(lf.id); await V(900);
      var nrE = document.querySelector('#lekOevPlads .lof-nr'); tjek(ren(document.getElementById('lekOevPlads').textContent).indexOf(T[fv][1]) > -1, '2.' + (fv + 5) + ': forsiden har ikke titlen »' + T[fv][1] + '«'); tjek(!!nrE && ren(nrE.textContent).toLowerCase() === ('opgave ' + NRF[lf.id]), '2.' + (fv + 5) + ': forsiden viser »' + (nrE ? ren(nrE.textContent) : 'intet') + '«, live er det Opgave ' + NRF[lf.id]); }
    /* den LIVE udgave (M2X slukket): indledningen i 2.4–2.8 har også menuens skrift (Idas regel 14/12) */
    M2X_TAENDT = false;
    for (var lv = 0; lv < 5; lv++) { var ll = rdLek(['farve', 'aendre', 'usynlig', 'vedantager', 'kontrol'][lv]); if (!ll) { fejl.push(hvor + 'fandt ikke lektion ' + lv); continue; } try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(ll.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(600); menuTjek('2.' + (lv + 4) + ' (live, M2X slukket) side 1'); }
    M2X_TAENDT = true; try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l5.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(700); pl = document.getElementById('lekOevPlads');
    /* 2.5 SIDE 2 (Ida 14/12 ca. 19.30–19.40 via Le Chef): ingen stor overskrift efter forsiden; Idas tekst ordret i menuens skrift; hele kontoudtoget i 2.4's kalender med hendes farver, kun til at læse; et tryk vælger (rød kant + flueben), ingen popup; ingen »ingen røde«-valg */
    var VEJL = 'Du skal nu vælge én af dine røde aktiviteter og undersøge, hvad der gjorde den rød, og hvad der kunne have gjort den gul eller måske grøn. Har du ingen røde aktiviteter, så vælg en gul, og undersøg, hvordan den måske kunne blive grøn.';
    menuTjek('2.5 side 2'); ingenTitel('2.5 side 2'); tjek(!/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Okt|Nov|Dec)\b/.test(ren(document.getElementById('lekOevPlads').textContent)), '2.5 side 2: måneden står med stort i kalenderen (»Dec«)'); var t1 = '';
    tjek(!!pl.querySelector('.lsi-e-rk .lsi-hvem'), '2.5 side 2: »Hvem kan se dit svar« står ikke øverst');
    var vj = [].map.call(pl.querySelectorAll('.rd-ind p'), function (p) { return ren(p.textContent); }); tjek(vj.length === 1 && vj[0] === VEJL, '2.5 side 2: Idas tekst står ikke ordret (' + vj.join(' | ').slice(0, 120) + ')');
    tjek(!/Behold farven|Vælg én rød aktivitet|Jeg har ingen røde aktiviteter/.test(pl.textContent) && !pl.querySelector('.m2x-v, .m2x-spm1, #rd_akt'), '2.5 side 2: de gamle tekster, fliser eller feltet står der stadig');
    var kal5 = pl.querySelector('.k24-flise .kok-kal'); tjek(!!kal5, '2.5 side 2: kontoudtoget står ikke i 2.4\'s kalender');
    var fl5 = [].slice.call(pl.querySelectorAll('.k24-flise .kok-fl.m2x-akt'));
    tjek(fl5.length === (innerWidth < 768 ? 2 : 4), '2.5 side 2: ikke alle aktiviteter (alle farver) står i kontoudtoget (' + fl5.length + ')');
    var FV = { g: KONTO_F.g.farve, y: KONTO_F.y.farve, r: KONTO_F.r.farve }, tilRgb = function (h) { var d = document.createElement('i'); d.style.color = h; document.body.appendChild(d); var c = getComputedStyle(d).color; d.remove(); return c; };
    fl5.forEach(function (b) { var f = b.getAttribute('data-f'); tjek(!!FV[f] && getComputedStyle(b).backgroundColor === tilRgb(FV[f]), '2.5 side 2: »' + ren(b.textContent) + '« har ikke hendes farve fra 2.4'); var t = b.querySelector('.kok-t'); if (t) { var c = getComputedStyle(t); tjek(c.hyphens !== 'auto' && c.webkitHyphens !== 'auto' && t.scrollWidth <= t.clientWidth + 1, '2.5 side 2: »' + ren(t.textContent) + '« deles eller løber ud'); } });
    tjek(!pl.querySelector('.kok-tilfoej, .kok-gr, .kok-fjern, .kok-ret, textarea.kok-felt, .kt-gem') && ![].some.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && /Gem ændringer|Tilføj dag/.test(b.textContent); }), '2.5 side 2: kontoudtoget kan redigeres (Tilføj dag, ×, træk eller Gem ændringer i kalenderen)');
    tjek([].some.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { return syn(b) && ren(b.textContent) === 'Gem ændringer'; }), '2.5 side 2: kunden vælger en aktivitet, men »Gem ændringer« mangler i knaprækken (Ida 14/12 22.12)');   /* knaprækkens »Gem ændringer« gemmer valget — kalenderen selv står stadig til læsning */
    tjek(fuldRoede().filter(function (t) { return !/^Videre/.test(t); }).length === 0, '2.5 side 2: fuldt røde knapper i opgaven: ' + fuldRoede().join(', '));
    var k2 = fl5.find(function (b) { return /Kundemøde/.test(b.textContent); }) || fl5.find(function (b) { return b.getAttribute('data-f') === 'r'; });
    if (k2) { k2.click(); await V(500); } tjek(!document.querySelector('#aktPop .akt-pop'), '2.5 side 2: et tryk åbner en popup');
    pl = document.getElementById('lekOevPlads'); var k2b = pl.querySelector('.kok-fl.m2x-akt.valgt');
    tjek(!!k2b && /#?FC2404|252, 36, 4/i.test(getComputedStyle(k2b).boxShadow) && !!k2b.querySelector('.m2x-ck'), '2.5 side 2: det valgte får ikke rød kant og flueben');
    var gemt = ''; try { gemt = JSON.stringify(KURSUS_SVAR[l5.id] || {}) + JSON.stringify(ovelseKladdeHent()[l5.id] || {}) + JSON.stringify((OVELSE || {}).svar || {}); } catch (e) {} tjek(/valgt\\?"?:\\?"k[24]/.test(gemt), '2.5 side 2: valget er ikke gemt i svaret');
    /* den samme komponent som i 2.4: samme kalender (kok-kal i k24-flise) og samme farvede fliser */
    (function () { var html5 = pl.querySelector('.k24-flise').className; tjek(/kok-flise/.test(html5) && /k24-flise/.test(html5), '2.5 side 2: kalenderen er ikke 2.4\'s komponent'); })();
    /* de to andre tilfælde: kun gule (og grønne) — alle kan vælges; ingen aktiviteter — et skrivefelt med mikrofon og »Skriv aktiviteten« */
    var gemS = JSON.stringify(KURSUS_SVAR[l3.id] || {});
    var tilf = async function (p3) { sv(l3, 'synlig', { dage: [d1, d2], p: p3 }); sv(l5, 'aendre', {}); try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l5.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(600); return document.getElementById('lekOevPlads'); };
    var pg = await tilf([{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', tid: '07.00–08.00', f: 'g' }, { id: 'k3', d: d2, t: 'Lavede mad', tid: '17.00–18.00', f: 'y' }]);
    var gl = [].slice.call(pg.querySelectorAll('.kok-fl.m2x-akt')); tjek(gl.length >= 1 && gl.every(function (b) { return b.tagName === 'BUTTON'; }), '2.5 side 2 (kun gule): de gule kan ikke vælges');
    var pt = await tilf([]); var fe = pt.querySelector('#rd_akt'); tjek(!!fe && fe.getAttribute('placeholder') === rdT('aendre', 'ph_akt') && rdT('aendre', 'ph_akt') === 'Skriv aktiviteten' && !!fe.parentElement.querySelector('[class*="tale"], .mic, button'), '2.5 side 2 (ingen aktiviteter): intet skrivefelt med mikrofon og »Skriv aktiviteten«');
    tjek(!pt.querySelector('.kok-kal'), '2.5 side 2 (ingen aktiviteter): kalenderen står stadig');
    KURSUS_SVAR[l3.id] = JSON.parse(gemS); sv(l5, 'aendre', { valgt: 'k2', akt: 'Kundemøde med Hanne' }); try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l5.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(600); pl = document.getElementById('lekOevPlads');
    /* side 2 og 3 */
    var Q = [rdT('aendre', 'spm_hvad'), rdT('aendre', 'spm_aendring')];
    for (var s = 0; s < 2; s++) {
      var ok = await naeste(); tjek(ok, '2.5: kan ikke gå til side ' + (s + 2)); pl = document.getElementById('lekOevPlads');
      menuTjek('2.5 side ' + (s + 3)); ingenTitel('2.5 side ' + (s + 3));
      var fl = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!fl && /Kundemøde med Hanne/.test(fl.textContent) && /09\.00–10\.00/.test(fl.textContent) && getComputedStyle(fl).backgroundColor === ROED && /Arbejde/.test(fl.textContent), '2.5 side ' + (s + 2) + ': den valgte aktivitet står ikke øverst som rød flise med dag, tid og kategori');
      var sp = pl.querySelector('.m2x-spm'); tjek(!!sp && ren(sp.textContent) === ren(Q[s]), '2.5 side ' + (s + 2) + ': spørgsmålet står ikke frit (' + (sp ? ren(sp.textContent) : 'intet') + ')');
      if (sp) { var k = iKasse(sp); tjek(!k, '2.5 side ' + (s + 2) + ': spørgsmålet står i en kasse (' + k + ')'); }
      if (fl && sp) tjek(fl.getBoundingClientRect().top < sp.getBoundingClientRect().top, '2.5 side ' + (s + 2) + ': flisen står ikke øverst');
      tjek(!pl.querySelector('.rd-fl .rd-spm'), '2.5 side ' + (s + 2) + ': den gamle kasse om spørgsmålet står der stadig');
    }

    /* ---------- 2.6 ---------- */
    var l6 = rdLek('usynlig'); if (!l6) throw new Error('fandt ikke 2.6');
    sv(l6, 'usynlig', { p: [{ id: 't1', d: d1, t: 'Jeg er bagud med regnskabet', f: 'r', sam: 'Om aftenen' }, { id: 't2', d: d2, t: 'Får jeg kunder nok i januar?', f: 'u', sam: '' }] });
    try { KT_DAG_TLF = d1; } catch (e) {}
    try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l6.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(800);
    /* 2.6 EFTER IDAS KILDE (Ida 14/12 22.27: »opgave 12 er fuldstændig forældet!!!«; kundetestordren 13/12 punkt 4): ÉN side — dag, »Skriv én tanke …«, Hvad fyldte? / Hvornår?, de fire farver med Idas ord, »Tilføj tanke«, tankerne; ingen kalender, ingen ekstra sider, ingen kasse i kassen */
    pl = document.getElementById('lekOevPlads'); menuTjek('2.6'); ingenTitel('2.6');
    var t6 = ren(pl.textContent);
    ['Skriv én tanke eller bekymring ad gangen, gerne med de ord, du brugte inde i hovedet. Du behøver ikke huske et præcist tidspunkt.', 'Grøn: Tanken gav dig ro eller energi.', 'Gul: Tanken tog energi som del af nødvendig planlægning eller en beslutning.', 'Rød: Tanken drænede dig eller blev ved med at køre i ring.', 'Usikker: Du ved endnu ikke, hvordan den påvirkede dig.', 'Hvad fyldte?', 'Hvornår fyldte det?'].forEach(function (x) { tjek(t6.indexOf(x) > -1, '2.6: Idas tekst fra 13/12 mangler: »' + x.slice(0, 50) + '«'); });
    tjek(!pl.querySelector('.kok-kal, .m2x-tf, .m2x-tr'), '2.6: den forældede kalender med rækken »Tanker« står der stadig');
    IDA26.forEach(function (x) { tjek(t6.indexOf(x) < 0, '2.6: spørgsmålet fra 23/9 står der stadig: »' + x.slice(0, 40) + '«'); });
    tjek(!!pl.querySelector('#rdNyHvad') && !!pl.querySelector('#rdNySam'), '2.6: felterne »Hvad fyldte?« og »Hvornår fyldte det?« mangler');
    var tk6 = [].find.call(pl.querySelectorAll('button'), function (b) { return syn(b) && ren(b.textContent) === 'Tilføj tanke'; }); tjek(!!tk6, '2.6: knappen »Tilføj tanke« mangler');
    var kn6 = [].filter.call(document.querySelectorAll('.lk-oev-kn button'), syn).map(function (b) { return ren(b.textContent); });
    tjek(kn6.indexOf('Gem ændringer') > -1 && kn6.indexOf('Marker opgave som færdig') > -1 && !kn6.some(function (x) { return /^Videre/.test(x); }), '2.6: knaprækken er ' + kn6.join(' · ') + ' (én side: Gem ændringer og Marker opgave som færdig)');
    var fl6 = pl.querySelector('.u26-fl'); if (fl6) { var c6 = getComputedStyle(fl6); tjek(/rgba\(0, 0, 0, 0\)|transparent/.test(c6.backgroundColor) && parseFloat(c6.borderTopWidth) === 0 && c6.boxShadow === 'none', '2.6: felterne står i en kasse i kassen'); } else tjek(false, '2.6: opgavens indhold (.u26-fl) mangler');
    tjek(!pl.querySelector('.rd-bj, .rd-ramme'), '2.6: bjælken »Tanker · Det usynlige forbrug« eller den indre ramme står der stadig');
    /* en ny tanke: skriv, vælg gul, »Tilføj tanke« → gemt på dagen med farven og vist i listen */
    var a6 = document.getElementById('rdNyHvad'); if (a6) { a6.value = 'Mor fylder 70'; a6.dispatchEvent(new Event('input', { bubbles: true })); }
    try { usynligVaelgF('y'); } catch (e) {} await V(300); a6 = document.getElementById('rdNyHvad'); tjek(!!a6 && a6.value === 'Mor fylder 70', '2.6: teksten forsvinder, når farven vælges');
    tk6 = [].find.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && ren(b.textContent) === 'Tilføj tanke'; }); if (tk6) { tk6.click(); await V(700); }
    var nyT = (((rdSvar('usynlig') || {}).p) || []).find(function (x) { return x.t === 'Mor fylder 70'; });
    tjek(!!nyT && nyT.f === 'y' && !!nyT.d, '2.6: den nye tanke er ikke gemt med farven gul (' + JSON.stringify(nyT || null) + ')');
    pl = document.getElementById('lekOevPlads'); tjek(ren(pl.textContent).indexOf('Mor fylder 70') > -1, '2.6: den nye tanke står ikke i listen');
    /* HUSETS SPROG (Le Chef for Ida 14/12, 390-billedet): én rød knap nederst; farverne ét valg (Idas fire forklaringer som hvide fliser); tankerne som hvide fliser med prik; tryk retter; swipe sletter */
    pl = document.getElementById('lekOevPlads');
    var roede6 = [].filter.call(pl.querySelectorAll('button, .rd-post'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === ROED; }).map(function (b) { return ren(b.textContent).slice(0, 30); });
    tjek(!roede6.length, '2.6: røde flader på siden over knaprækken: ' + roede6.join(' · ') + ' (kun én rød knap nederst)');
    tjek(!pl.querySelector('.rd-vaelg, .rd-vk, .rd-ind-tanke'), '2.6: farverne står stadig som dobbelt valg (prikker + store farveknapper)');
    var fv6 = [].slice.call(pl.querySelectorAll('.u26-farver .m2x-v')); tjek(fv6.length === 4 && fv6.map(function (b) { return ren(b.textContent); }).join('|') === ['Grøn: Tanken gav dig ro eller energi.', 'Gul: Tanken tog energi som del af nødvendig planlægning eller en beslutning.', 'Rød: Tanken drænede dig eller blev ved med at køre i ring.', 'Usikker: Du ved endnu ikke, hvordan den påvirkede dig.'].join('|'), '2.6: farvevalget er ikke Idas fire forklaringer som fliser (' + fv6.length + ')');
    [].forEach.call(pl.querySelectorAll('.u26-farver .m2x-v, .u26-post'), function (b) { var rb = b.getBoundingClientRect(), t = b.querySelector('.m2x-vn'), rt = t ? t.getBoundingClientRect() : rb; tjek(rt.right <= rb.right + 0.5 && b.scrollWidth <= b.clientWidth + 1, '2.6: teksten »' + ren(b.textContent).slice(0, 20) + '« løber ud over flisen'); });
    tjek(!/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Okt|Nov|Dec)\b/.test(ren(document.getElementById('lekOevPlads').textContent)), '2.6: måneden står med stort (»Dec«)');
    fv6.forEach(function (b) { var c = getComputedStyle(b); tjek(c.backgroundColor === 'rgb(255, 255, 255)' && c.borderTopColor === 'rgb(222, 222, 222)', '2.6: farveflisen »' + ren(b.textContent).slice(0, 12) + '« er ikke hvid med grå ramme'); });
    var tf6 = [].find.call(pl.querySelectorAll('button'), function (b) { return syn(b) && /^Tilføj tanke$/.test(ren(b.textContent)); }); if (tf6) { var ct = getComputedStyle(tf6); tjek(ct.backgroundColor === 'rgb(255, 255, 255)' && ct.borderTopColor === 'rgb(222, 222, 222)', '2.6: »Tilføj tanke« er ikke husets hvide knap'); }
    var po6 = [].find.call(pl.querySelectorAll('.u26-post'), function (b) { return /Mor fylder 70/.test(b.textContent); }); tjek(!!po6 && getComputedStyle(po6).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(po6).borderTopColor === 'rgb(222, 222, 222)' && !!po6.querySelector('.m2x-prik'), '2.6: tanken står ikke i sin egen hvide flise med farveprik');
    if (po6) { var id6 = po6.getAttribute('data-id'); po6.click(); await V(700); var ah = document.getElementById('rdNyHvad'); tjek(!!ah && ah.value === 'Mor fylder 70', '2.6: tryk på tanken henter den ikke ind i felterne');
      if (ah) { ah.value = 'Mor fylder 75'; } var gt = [].find.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && /^Gem tanken$/.test(ren(b.textContent)); }); tjek(!!gt, '2.6: knappen hedder ikke »Gem tanken«, mens en tanke rettes'); if (gt) { gt.click(); await V(700); }
      var pp = ((rdSvar('usynlig') || {}).p || []); var r6 = pp.find(function (x) { return x.id === id6; }); tjek(!!r6 && r6.t === 'Mor fylder 75' && pp.filter(function (x) { return /Mor fylder/.test(x.t); }).length === 1, '2.6: rettelsen gemmes ikke på samme tanke (' + JSON.stringify(r6 || null) + ')');
      if (B < 900) { var el6 = document.querySelector('#lekOevPlads .u26-post[data-id="' + id6 + '"]'); if (el6) { var r = el6.getBoundingClientRect(), mk = function (x) { return new Touch({ identifier: 1, target: el6, clientX: x, clientY: r.top + 10 }); };
          try { el6.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [mk(r.right - 20)], changedTouches: [mk(r.right - 20)] })); el6.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, touches: [mk(r.right - 140)], changedTouches: [mk(r.right - 140)] })); el6.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [mk(r.right - 160)] })); } catch (e) { tjek(false, '2.6: swipe kunne ikke sendes (' + e.message + ')'); }
          await V(700); tjek(!((rdSvar('usynlig') || {}).p || []).some(function (x) { return x.id === id6; }), '2.6: swipe til venstre sletter ikke tanken på telefonen'); } else tjek(false, '2.6: den rettede tanke står ikke i listen'); }
    }
    /* INGEN DATA FORSVINDER (Le Chef 14/12): svar gemt i live 2.6 (3681: {id,d,t,f,sam}; f "" = åben, f "u" = Usikker; d.ny = halvskrevet kladde) står i den nye 2.6. Basen har 0 kundesvar i 3-6 (læst 14/12 23.1x), så formatet er live-kodens eget. */
    sv(l6, 'usynlig', { p: [{ id: 'g1', d: d1, t: 'Gammel tanke uden farve', f: '', sam: 'Om natten' }, { id: 'g2', d: d1, t: 'Gammel usikker tanke', f: 'u', sam: '' }, { id: 'g3', d: d1, t: 'Gammel grøn tanke', f: 'g', sam: 'Morgen' }], ny: { t: 'Halvskrevet tanke', sam: 'I går', f: 'y' } });
    try { LEK_OEV = null; RD_SIDE = {}; RD_NY_F = ''; U26_RET = ''; } catch (e) {} lekOevFortsaet(l6.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(800); pl = document.getElementById('lekOevPlads');
    var gl6 = [].map.call(pl.querySelectorAll('.u26-post'), function (b) { return b.getAttribute('data-id'); }); tjek(gl6.join() === 'g1,g2,g3', '2.6: gamle svar fra live står ikke alle i listen (' + gl6.join() + ')');
    var g2e = pl.querySelector('.u26-post[data-id="g2"]'); tjek(!!g2e && /Usikker/.test(g2e.textContent), '2.6: en gammel »Usikker«-tanke viser ikke »Usikker«');
    var g1e = pl.querySelector('.u26-post[data-id="g1"]'); tjek(!!g1e && /Om natten/.test(g1e.textContent) && !!g1e.querySelector('.m2x-prik.aaben'), '2.6: en gammel tanke uden farve står ikke med åben prik og »hvornår«');
    var kh = document.getElementById('rdNyHvad'), ks = document.getElementById('rdNySam'); tjek(!!kh && kh.value === 'Halvskrevet tanke' && !!ks && ks.value === 'I går', '2.6: den halvskrevne kladde fra live står ikke i felterne');
    var ky = pl.querySelector('.u26-f[data-f="y"]'); tjek(!!ky && ky.classList.contains('valgt'), '2.6: kladdens farve (gul) er ikke valgt');
    /* en ny kunde uden kontoudtog kan stadig skrive sine tanker (Hans og Mette 14/12) */
    var glSyn = rdSvar('synlig'); sv(rdLek('synlig'), 'synlig', { dage: [], p: [] }); sv(l6, 'usynlig', { p: [] });
    try { var kl6 = ovelseKladdeHent(); delete kl6[l6.id]; delete kl6[rdLek('synlig').id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(kl6)); } catch (e) {} try { OVELSE = null; } catch (e) {}
    try { LEK_OEV = null; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l6.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(800); pl = document.getElementById('lekOevPlads');
    tjek(!!pl.querySelector('#rdNyHvad'), '2.6 uden kontoudtog: kunden kan ikke skrive en tanke');
    var dk6 = [].find.call(document.querySelectorAll('.lk-oev-kn [data-ov=done]'), syn); tjek(!!dk6 && dk6.getAttribute('aria-disabled') === 'true', '2.6 uden tanker: den røde knap står ikke grå');
    if (dk6) { var hb6 = document.getElementById('husBesked'); if (hb6) hb6.textContent = ''; dk6.click(); await V(500); hb6 = document.getElementById('husBesked'); tjek(!!hb6 && /mindst én tanke/.test(hb6.textContent), '2.6 uden tanker: trykket er stille'); }
    var a6c = document.getElementById('rdNyHvad'); if (a6c) { a6c.value = 'Bekymret for momsen'; } var tk6c = [].find.call(document.querySelectorAll('#lekOevPlads button'), function (b) { return syn(b) && ren(b.textContent) === 'Tilføj tanke'; }); if (tk6c) { tk6c.click(); await V(700); }
    var nyT3 = (((rdSvar('usynlig') || {}).p) || []).find(function (x) { return x.t === 'Bekymret for momsen'; }); tjek(!!nyT3 && nyT3.t === 'Bekymret for momsen' && nyT3.d === rdIdag(), '2.6 uden kontoudtog: tanken er ikke gemt på dagen i dag (' + JSON.stringify(nyT3 || null) + ')');
    sv(rdLek('synlig'), 'synlig', glSyn || {}); sv(l6, 'usynlig', { p: [{ id: 't1', d: d1, t: 'Jeg er bagud med regnskabet', f: 'r', sam: 'Om aftenen' }, { id: 't2', d: d2, t: 'Får jeg kunder nok i januar?', f: 'u', sam: '' }] });

    /* ---------- 2.7 ---------- */
    var l7 = rdLek('vedantager'), l8 = rdLek('kontrol'); if (!l7 || !l8) throw new Error('fandt ikke 2.7 og 2.8');
    sv(l6, 'usynlig', { p: [{ id: 't1', d: d1, t: 'Jeg er bagud med regnskabet', f: 'r', sam: 'Om aftenen' }, { id: 't2', d: d2, t: 'Får jeg kunder nok i januar?', f: 'y', sam: '' }] });
    sv(l7, 'vedantager', {});
    var IKKE_ROED = function (navn) { tjek(fuldRoede().filter(function (t) { return !/^Videre/.test(t); }).length === 0, navn + ': fuldt røde knapper: ' + fuldRoede().join(', ')); };
    try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l7.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(800);
    pl = document.getElementById('lekOevPlads'); menuTjek('2.7 side 1'); ingenTitel('2.7 side 2');
    var s7 = pl.querySelector('.m2x-spm1'); tjek(!!s7 && !iKasse(s7), '2.7: spørgsmålet står ikke frit på side 1');
    var h71 = pl.querySelector('.m2x-hj-spm'); if (s7 && h71) { var g71 = h71.getBoundingClientRect().top - s7.getBoundingClientRect().bottom; var ip7 = Array.from(pl.querySelectorAll('.rd-ind > p:not(.m2x-spm):not(.m2x-hj)')), ref7 = ip7.length > 1 ? ip7[1].getBoundingClientRect().top - ip7[0].getBoundingClientRect().bottom : (h71.closest('.rd-ind') ? g71 : 20);   /* ét afsnit: den fælles LIGE LUFT-prøve dækker */
      tjek(Math.abs(g71 - ref7) <= 2, '2.7 side 1: hul på ' + Math.round(g71) + ' px under »' + ren(s7.textContent) + '« (afsnittene har ' + Math.round(ref7) + ' px; LIGE LUFT 14/12)'); }
    var v7 = [].slice.call(pl.querySelectorAll('.m2x-v')); tjek(v7.length === 2, '2.7: tankerne fra 2.6 står ikke som to fliser (' + v7.length + ')');
    v7.forEach(function (b) { var c = getComputedStyle(b); tjek(c.backgroundColor === 'rgb(255, 255, 255)' && c.borderTopColor === 'rgb(222, 222, 222)', '2.7: tanken »' + ren(b.textContent).slice(0, 30) + '« er ikke hvid med grå ramme'); });
    IKKE_ROED('2.7 side 1');
    [].forEach.call(pl.querySelectorAll('.rd-ind p, .m2x-hj'), function (p) { tjek(!iKasse(p), '2.7: teksten »' + ren(p.textContent).slice(0, 40) + '« står i en kasse'); });
    var vt1 = v7.find(function (b) { return /regnskabet/.test(b.textContent); }); if (vt1) { vt1.click(); await V(500); }
    tjek((rdSvar('vedantager') || {}).tanke === 'Jeg er bagud med regnskabet', '2.7: den valgte tanke er ikke gemt');
    var Q7 = [rdT('vedantager', 'spm_ved'), rdT('vedantager', 'spm_antager'), rdT('vedantager', 'spm_fair')];
    for (var s7i = 0; s7i < 3; s7i++) {
      var ok7 = await naeste(); tjek(ok7, '2.7: kan ikke gå til side ' + (s7i + 2)); pl = document.getElementById('lekOevPlads');
      menuTjek('2.7 side ' + (s7i + 2)); ingenTitel('2.7 side ' + (s7i + 3));
      var r7 = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!r7 && /regnskabet/.test(r7.textContent) && getComputedStyle(r7).backgroundColor === ROED, '2.7 side ' + (s7i + 2) + ': den valgte tanke står ikke øverst som rød flise');
      var q7 = pl.querySelector('.m2x-spm'); tjek(!!q7 && ren(q7.textContent) === ren(Q7[s7i]) && !iKasse(q7), '2.7 side ' + (s7i + 2) + ': spørgsmålet står ikke frit');
      tjek(!pl.querySelector('.rd-fl .rd-spm'), '2.7 side ' + (s7i + 2) + ': den gamle kasse står der stadig');
      [].forEach.call(pl.querySelectorAll('.m2x-hj-spm'), function (h) { var nx = h.nextElementSibling; if (!nx) return; var g = nx.getBoundingClientRect().top - h.getBoundingClientRect().bottom; tjek(g >= 10 && g <= 24, '2.7 side ' + (s7i + 2) + ': luften mellem hjælpeteksten og feltet er ' + Math.round(g) + ' px (skal være 10–24)'); }); IKKE_ROED('2.7 side ' + (s7i + 2));
    }
    /* ---------- 2.8 ---------- */
    sv(l7, 'vedantager', { tanke: 'Jeg er bagud med regnskabet' }); sv(l8, 'kontrol', {});
    try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l8.id); await V(1100); try { lekOevForbi(); } catch (e) {} await V(800);
    pl = document.getElementById('lekOevPlads'); menuTjek('2.8 side 1'); ingenTitel('2.8 side 2');
    tjek(!pl.querySelector('.m2x-v, .rd-post'), '2.8 side 1: tanken skal vælges igen, selv om den kommer fra 2.7');
    var r81 = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!r81 && /regnskabet/.test(r81.textContent), '2.8 side 1: den samme tanke fra 2.7 står ikke øverst');
    var Q8 = ['kontrol', 'paavirk', 'uden', 'ansvar', 'handling'].map(function (k) { return rdT('kontrol', 'spm_' + k); });
    for (var s8 = 0; s8 < 5; s8++) {
      var ok8 = await naeste(); tjek(ok8, '2.8: kan ikke gå til side ' + (s8 + 2)); pl = document.getElementById('lekOevPlads');
      menuTjek('2.8 side ' + (s8 + 2)); ingenTitel('2.8 side ' + (s8 + 3));
      var r8 = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!r8 && /regnskabet/.test(r8.textContent), '2.8 side ' + (s8 + 2) + ': tanken står ikke øverst');
      var q8 = pl.querySelector('.m2x-spm'); tjek(!!q8 && ren(q8.textContent) === ren(Q8[s8]) && !iKasse(q8), '2.8 side ' + (s8 + 2) + ': spørgsmålet står ikke frit (' + (q8 ? ren(q8.textContent).slice(0, 40) : 'intet') + ')');
      tjek(!pl.querySelector('.rd-mini, .rd-cspm'), '2.8 side ' + (s8 + 2) + ': radio-prikken står der stadig');
      if (s8 < 3) tjek(!!pl.querySelector('.rd-cirkler'), '2.8 side ' + (s8 + 2) + ': kontrolcirklen mangler');
      IKKE_ROED('2.8 side ' + (s8 + 2));
    }
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {} try { m26Luk(); } catch (e) {} try { if (glDb36 === undefined) delete OEVELSER_DB['3-6']; else OEVELSER_DB['3-6'] = glDb36; } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE M2X FEJL ' + f; }).join(' | ') : 'SELE M2X OK ' + B + ' (' + n + ' tjek)');
})();
