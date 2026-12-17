/* M2XRET (Hans og Mette 14/12 22.20, Le Chef): kunden retter bagefter. Henvisninger mellem opgaverne går på id og slås op levende:
   omdøbes en aktivitet i 2.3, viser 2.5 det nye navn med farven; omdøbes en tanke i 2.6, har 2.7 den stadig valgt, og 2.8 viser det nye navn;
   slettes aktiviteten eller tanken, forsvinder den. Gamle svar, der kun har teksten, finder deres post én gang. M2X tændt, som kunde. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', glSb;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}
    var T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var r0 = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, r0, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    var T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']];
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    oevelserFlet();
    M2X_TAENDT = true;
    var l3 = rdLek('synlig'), l5 = rdLek('aendre'), l6 = rdLek('usynlig'), l7 = rdLek('vedantager'), l8 = rdLek('kontrol'); if (!l3 || !l5 || !l6 || !l7 || !l8) throw new Error('fandt ikke 2.3–2.8');
    var d1 = rdPlus(rdIdag(), -2);
    var sv = function (l, t, v) { var i = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, i)] = JSON.stringify(v); try { var k = ovelseKladdeHent(); if (k[l.id]) delete k[l.id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(k)); } catch (e) {} };
    var aabn = async function (l) { try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(700); return document.getElementById('lekOevPlads'); };
    var naeste = async function () { var b = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (x) { return /^Videre/.test(ren(x.textContent)) && !/lektion/.test(x.textContent) && x.getBoundingClientRect().height > 0; }); if (!b) return false; b.click(); await V(700); return true; };
    var refTekst = function () { var r = document.querySelector('#lekOevPlads .m2x-ref .m2x-fl, #lekOevPlads .m2x-ref'); return r ? ren(r.textContent) : ''; };
    var refFarve = function () { var r = document.querySelector('#lekOevPlads .m2x-ref .m2x-fl'); return r ? getComputedStyle(r).backgroundColor : ''; };
    var syn23 = function (navn, med) { var p = [{ id: 'k1', d: d1, t: 'Morgenmad', tid: '07.00–08.00', f: 'g' }]; if (med) p.push({ id: 'k2', d: d1, t: navn, tid: '09.00–10.00', f: 'r' }); sv(l3, 'synlig', { dage: [d1], p: p }); };
    var tank26 = function (navn, med) { sv(l6, 'usynlig', { p: med ? [{ id: 't1', d: d1, t: navn, f: 'r', sam: '' }] : [] }); };
    /* 1 · 2.5: aktiviteten valgt, omdøbt i 2.3 bagefter */
    syn23('Betjente kunder', true); tank26('Jeg er bagud med regnskabet', true);
    var pl = await aabn(l5); try { aendreVaelg('k2'); } catch (e) {} await V(400);
    syn23('Kundemøde med Hanne', true);
    pl = await aabn(l5); await naeste();
    tjek(/Kundemøde med Hanne/.test(refTekst()) && !/Betjente kunder/.test(refTekst()), '2.5: omdøbt i 2.3 bagefter — 2.5 viser »' + refTekst().slice(0, 40) + '« (skal vise det nye navn)');
    tjek(refFarve() === 'rgb(252, 36, 4)', '2.5: omdøbt i 2.3 bagefter — flisen har ikke farven fra 2.4 (' + refFarve() + ')');
    /* 2 · 2.5: aktiviteten slettet i 2.3 bagefter */
    syn23('', false); pl = await aabn(l5); await naeste();
    tjek(!/Kundemøde|Betjente/.test(refTekst()), '2.5: slettet i 2.3 bagefter — 2.5 viser stadig »' + refTekst().slice(0, 40) + '«');
    /* 3 · 2.5: gammelt svar med kun navnet finder aktiviteten */
    syn23('Kundemøde med Hanne', true); sv(l5, 'aendre', { akt: 'Kundemøde med Hanne' }); pl = await aabn(l5); await naeste();
    tjek(/Kundemøde med Hanne/.test(refTekst()) && refFarve() === 'rgb(252, 36, 4)', '2.5: et gammelt svar med kun navnet står ikke som aktivitetens flise (' + refTekst().slice(0, 40) + ' · ' + refFarve() + ')');
    /* 2.6 er en refleksion nu (Ida 14/12 23.5x): 2.7 skriver sin egen tanke, og 2.8 følger 2.7 levende */
    /* 4 · 2.7 skriver tanken → 2.8 viser den; 2.7 retter den bagefter → 2.8 viser den nye */
    tank26('Jeg er bagud med regnskabet', true); sv(l7, 'vedantager', {}); sv(l8, 'kontrol', {});
    var r27 = typeof m2Refl === 'function' && m2Refl('vedantager');   /* M2REFL (Ida 17/12): 2.7 har intet felt; et svar, der allerede ligger, følger stadig med til 2.8 */
    pl = await aabn(l7); tjek(!pl.querySelector('.m2x-v'), '2.7: gamle tanker fra 2.6 står stadig som valg');
    if (r27) sv(l7, 'vedantager', { tanke: 'Jeg er bagud med momsen' });
    var f7 = document.getElementById('rd_tanke'); if (f7) { f7.value = 'Jeg er bagud med momsen'; f7.dispatchEvent(new Event('input', { bubbles: true })); await V(400); } try { ovelseGem(); } catch (e) {}
    pl = await aabn(l8); tjek(/momsen/.test(refTekst()), '2.8: kundens tanke fra 2.7 står ikke øverst (' + refTekst().slice(0, 40) + ')');
    sv(l7, 'vedantager', { tanke: 'Jeg er bagud med lønnen' });
    pl = await aabn(l8); tjek(/lønnen/.test(refTekst()) && !/momsen/.test(refTekst()), '2.8: rettet i 2.7 bagefter — 2.8 viser »' + refTekst().slice(0, 40) + '«');
    /* 5 · et gammelt 2.7-svar valgt på id fra M2X-kalenderen (tid + tvalgt) forsvinder ikke */
    sv(l7, 'vedantager', { tanke: 'Jeg er bagud med regnskabet', tid: 't1', tvalgt: 'Jeg er bagud med regnskabet' });
    pl = await aabn(l7); await naeste(); tjek(r27 ? !/regnskabet/.test(pl.textContent) : /regnskabet/.test(refTekst()), '2.7: et gammelt svar valgt på id vises ikke (' + refTekst().slice(0, 40) + ')');
    pl = await aabn(l8); tjek(/regnskabet/.test(refTekst()), '2.8: et gammelt 2.7-svar valgt på id står ikke øverst');
    /* 6 · 2.7 tom → 2.8 lader kunden skrive tanken selv */
    sv(l7, 'vedantager', {}); pl = await aabn(l8); tjek(!!document.getElementById('rd_tanke') && !/regnskabet|momsen|lønnen/.test(refTekst()), '2.8: uden tanke i 2.7 kan kunden ikke skrive sin tanke');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  console.log(fejl.length ? 'SELE M2XRET FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2XRET FEJL ' + f; }).join(' | ') : 'SELE M2XRET OK ' + B + ' (' + n + ' tjek)');
})();
