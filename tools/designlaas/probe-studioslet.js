/* EN SLETTET TEKST I STUDIO FORBLIVER SLETTET (Ida 17/12 fra Studio, 2.7 »Er jeg fair over for mig selv?«: »hver gang jeg prøver at slette de 2 nederste kommer de igen!«).
   Studio tømmes for de to tekster ved valget af tanke (spm_tanke »Vælg én tanke fra dit usynlige forbrug …« og hj_tanke »Vælg én tanke om én bestemt situation …»),
   der trykkes Udgiv (Studios egen vej til basen: ovNorm → oevelserGem), og appen genindlæses (oevelserHent → oevelserFlet). Basen er en falsk i hukommelsen; intet gemmes.
   A · Studio før og efter genindlæsning: feltet står tomt og viser ikke standardteksten (heller ikke som grå pladsholder), og det kan skrives i
   B · kunden: ingen af de to tekster på nogen side af 2.7, og ingen tom linje tilbage, hvor de stod · C · de andre tekster står stadig (standarden for spm_ved)
   D · skrives teksten igen i Studio og udgives, står den nye tekst hos kunden. M2X tændt, som kunde. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var STD1 = '', STD2 = '', TY = 'vedantager', K1 = 'spm_tanke', K2 = 'hj_tanke';
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { window.kbuKladdeGem = async function () { return true; }; } catch (e) {}
    var DB = {}, kopi = function (x) { return JSON.parse(JSON.stringify(x)); };
    var falsk = { from: function (t) { return {
      update: function (row) { return { eq: function (c, id) { return { select: async function () { if (t === 'lektion_oevelser') { DB[id] = kopi(row.spm); return { data: [{}] }; } return { data: [{ id: id }] }; } }; } }; },
      insert: function (row) { return { select: async function () { if (t === 'lektion_oevelser') DB[row.lektion_id] = kopi(row.spm); return { data: [{}] }; } }; },
      select: function () { var p = Promise.resolve({ data: Object.keys(DB).map(function (k) { return { lektion_id: k, spm: kopi(DB[k]) }; }) }); p.eq = function () { return Promise.resolve({ data: [] }); }; return p; } }; } };
    try { sb = falsk; } catch (e) { window.sb = falsk; }
    var T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var r0 = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, r0, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    var T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']];
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    try { M2X_TAENDT = true; } catch (e) {}
    oevelserFlet();
    /* Idas fejl stod i 2.7 (spm_tanke · hj_tanke). 2.7 bliver en ren refleksion (M2REFL, Hurtigsporet 17/12), så samme fejl måles på 2.8's tilsvarende tekster (spm_tanke · hj_kontrol); 2.7 er reserven */
    var VALG = [['kontrol', 'spm_tanke', 'hj_kontrol'], ['vedantager', 'spm_tanke', 'hj_tanke']], l7 = null;
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:800px;opacity:0'; document.body.appendChild(box);
    var sider = function () { var it = ((l7 && l7.ovelse) || [])[0] || {}; return typeof kbuRdKundeSider === 'function' ? kbuRdKundeSider(it) + 1 : 2; };
    var felt = function (key) { var N = sider(); for (var s = 1; s <= N + 1; s++) { KBU.wySide = s; kbuOpgTegn(); var e = document.querySelector('#kbuOpg [data-felt="ret_' + key + '"]'); if (e) return e; } return null; };
    var vist = function (e) { if (!e) return ''; var t = ren(e.textContent); if (t) return t; try { return ren(String(getComputedStyle(e, '::before').content || '').replace(/^["']|["']$/g, '')); } catch (x) { return ''; } };
    var skriv = async function (key, tekst) { var e = felt(key); if (!e) { fejl.push('Studio: feltet ' + key + ' findes ikke i 2.7'); return; } e.focus(); e.textContent = tekst; e.dispatchEvent(new Event('blur')); await V(200); };
    var udgivOgGenindlaes = async function () { var liste = KBU.oev.spm.map(ovNorm).filter(Boolean); var g = await oevelserGem(KBU.lekId, liste, liste.length === 0); tjek(g && g.ok, 'Udgiv: gemningen i basen lykkedes ikke'); OEVELSER_DB = {}; KBU.oev = null; await oevelserHent(); l7 = rdLek(TY); };
    var kunde = function () { var it = (l7.ovelse || [])[0], h = '', glS = Object.assign({}, RD_SIDE); try { RD_SIDE[TY] = 0; h = rdUiTekst(redskabHtml(it, '', 0), l7, false); var N = RD_SIDE_N[TY] || 1; for (var s = 1; s < N; s++) { RD_SIDE[TY] = s; h += rdUiTekst(redskabHtml(it, '', 0), l7, false); } } finally { RD_SIDE = glS; } var d = document.createElement('div'); d.innerHTML = h; return d; };
    var tomme = function (d) { return [].filter.call(d.querySelectorAll('p, .m2x-hj, .rd-hj, .rd-spm, .m2x-spm, label'), function (e) { return !e.children.length && !ren(e.textContent) && !e.id; }).map(function (e) { return e.className || e.tagName; }); };
    for (var vi = 0; vi < VALG.length && !STD1; vi++) { var lv = rdLek(VALG[vi][0]); if (!lv) continue; l7 = lv; TY = VALG[vi][0]; K1 = VALG[vi][1]; K2 = VALG[vi][2]; KBU.lekId = l7.id; KBU.oev = null;
      if (felt(K1) && felt(K2) && rdTStd(TY, K1) && rdTStd(TY, K2)) { STD1 = ren(rdTStd(TY, K1)).slice(0, 30); STD2 = ren(rdTStd(TY, K2)).slice(0, 30); } }
    if (!STD1) throw new Error('fandt ingen opgave i Modul 2 med to tekster, der kan slettes i Studio');
    KBU.lekId = l7.id; KBU.oev = null;
    tjek(ren(kunde().textContent).indexOf(STD1) > -1 || ren(kunde().textContent).indexOf(STD2) > -1, 'før sletningen står standardteksterne ikke hos kunden — prøven måler ikke det rigtige');
    /* slet de to tekster i Studio */
    await skriv(K1, ''); await skriv(K2, '');
    [K1, K2].forEach(function (k) { var e = felt(k), v = vist(e); tjek(!!e && v.indexOf(STD1) < 0 && v.indexOf(STD2) < 0, 'Studio lige efter sletningen: ' + k + ' viser standardteksten igen (»' + v.slice(0, 50) + '«)'); });
    await udgivOgGenindlaes();
    /* A · Studio efter Udgiv og genindlæsning */
    [K1, K2].forEach(function (k) { var e = felt(k), v = vist(e); tjek(!!e, 'Studio efter genindlæsning: feltet ' + k + ' er væk, så teksten kan ikke skrives igen');
      tjek(!!e && !ren(e.textContent), 'Studio efter genindlæsning: ' + k + ' er ikke tomt (»' + ren(e && e.textContent).slice(0, 50) + '«)');
      tjek(v.indexOf(STD1) < 0 && v.indexOf(STD2) < 0, 'Studio efter genindlæsning: ' + k + ' viser standardteksten (»' + v.slice(0, 50) + '«)'); });
    /* B · kunden */
    var d = kunde(), kt = ren(d.textContent);
    tjek(kt.indexOf(STD1) < 0, 'kunden ser stadig »' + STD1 + ' …« (' + TY + ') efter sletning, Udgiv og genindlæsning');
    tjek(kt.indexOf(STD2) < 0, 'kunden ser stadig »' + STD2 + ' …« efter sletning, Udgiv og genindlæsning');
    var tm = tomme(d); tjek(!tm.length, 'kunden har en tom linje tilbage, hvor teksten stod (' + tm.join(', ') + ')');
    /* C · de andre tekster står */
    var anden = (RD_TEKST[TY] || []).map(function (e) { return e[0]; }).find(function (k) { return /^spm_/.test(k) && k !== K1 && k !== K2 && ren(rdT(TY, k)); }); if (anden) tjek(kt.indexOf(ren(rdT(TY, anden))) > -1, 'de andre tekster forsvandt også (»' + rdT(TY, anden).slice(0, 40) + '« står ikke hos kunden)');
    /* D · skrives igen */
    await skriv(K2, 'Prøvetekst skrevet igen');
    await udgivOgGenindlaes();
    var d2 = kunde(); tjek(ren(d2.textContent).indexOf('Prøvetekst skrevet igen') > -1, 'en tekst, der skrives igen efter sletningen, står ikke hos kunden');
    var e2 = felt(K2); tjek(!!e2 && ren(e2.textContent) === 'Prøvetekst skrevet igen', 'Studio viser ikke den tekst, der blev skrevet igen (»' + ren(e2 && e2.textContent).slice(0, 40) + '«)');
    tjek(ren(d2.textContent).indexOf(STD1) < 0, K1 + ' kom tilbage, da ' + K2 + ' blev skrevet igen');
    /* E · en knap kan ikke slettes: en tømt knap står med sit ord igen (Modulopgavers regel 17/12) */
    var ek = felt('kn_videre') || felt('kn_faerdig') || felt('kn_gem');
    if (ek) { var kk = ek.getAttribute('data-felt').slice(4); await skriv(kk, ''); var it7 = (KBU.oev && KBU.oev.spm || []).find(function (x) { return x && x.type === TY; }) || {};
      tjek(!it7['slet_' + kk], 'en tømt knap (' + kk + ') blev gemt som slettet — en knap må aldrig stå uden tekst'); }
    tjek(typeof rdSlettet === 'function' && !rdSlettet({ slet_kn_videre: true, slet_spm: true }, 'kn_videre') && !rdSlettet({ slet_spm: true }, 'spm'), 'en knap eller overskriften kan læses som slettet');
    box.remove();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOSLET FEJL ' + B + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOSLET FEJL ' + B + ': ' + fejl.length + ' fund' : 'SELE STUDIOSLET OK ' + B + ': ' + TY + ' · slettet i Studio, udgivet og genindlæst — væk i Studio og hos kunden, ingen tom linje, kan skrives igen (' + n + ' tjek)');
})();
