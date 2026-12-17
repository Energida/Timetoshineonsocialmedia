/* OPGDOBBELT (Le Chef 15/12 for Ida): samme tekst må aldrig stå to gange på en side. Opgave 14's sidste side viste »Vælg ét konkret næste skridt, hvis der er noget, du kan handle på.«
   og lige under »Vælg ét lille næste skridt, hvis der er noget, du kan handle på. …« — spørgsmålet og hjælpeteksten sagde det samme. Prøven går hver side i 2.5–2.8 igennem (M2X tændt, som kunde,
   svarene udfyldt) og falder, når to sætninger i hver sin tekstblok på samme side har mere end 70 % ord til fælles. Intet gemmes. */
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
    var _x = function () { var r = document.querySelector('#lekOevPlads .m2x-ref .m2x-fl, #lekOevPlads .m2x-ref'); return r ? ren(r.textContent) : ''; };
    var _y = function () { var r = document.querySelector('#lekOevPlads .m2x-ref .m2x-fl'); return r ? getComputedStyle(r).backgroundColor : ''; };
    var syn23 = function (navn, med) { var p = [{ id: 'k1', d: d1, t: 'Morgenmad', tid: '07.00–08.00', f: 'g' }]; if (med) p.push({ id: 'k2', d: d1, t: navn, tid: '09.00–10.00', f: 'r' }); sv(l3, 'synlig', { dage: [d1], p: p }); };
    var tank26 = function (navn, med) { sv(l6, 'usynlig', { p: med ? [{ id: 't1', d: d1, t: navn, f: 'r', sam: '' }] : [] }); };
    var ord = function (s) { return ren(s).toLowerCase().replace(/[^a-zæøå0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); };
    var faelles = function (a, b) { var A = ord(a), Bo = ord(b); if (A.length < 4 || Bo.length < 4) return 0; var sB = {}; Bo.forEach(function (w) { sB[w] = 1; }); var sA = {}; A.forEach(function (w) { sA[w] = 1; }); var f = Object.keys(sA).filter(function (w) { return sB[w]; }).length; return f / Math.max(Object.keys(sA).length, Object.keys(sB).length); };
    var syn = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    var side = function (navn) {
      var pl = document.getElementById('lekOevPlads'); if (!pl) { tjek(false, navn + ': ingen side'); return; }
      var bl = [].filter.call(pl.querySelectorAll('p, li, label, h1, h2, h3, h4, .m2x-fl'), function (e) { return syn(e) && !e.closest('button') && !e.querySelector('p, li, label, h1, h2, h3, h4, .m2x-fl') && ren(e.textContent); });
      var st = []; bl.forEach(function (e, i) { ren(e.textContent).split(/(?<=[.?!:])\s+/).forEach(function (x) { if (ord(x).length >= 4) st.push([i, x]); }); });
      for (var a = 0; a < st.length; a++) for (var b = a + 1; b < st.length; b++) { if (st[a][0] === st[b][0]) continue; var p = faelles(st[a][1], st[b][1]);
        tjek(p <= 0.7, navn + ': to linjer siger det samme (' + Math.round(p * 100) + ' % ord til fælles): »' + st[a][1].slice(0, 60) + '« og »' + st[b][1].slice(0, 60) + '«'); }
    };
    syn23('Kundemøde med Hanne', true);
    sv(l5, 'aendre', { valgt: 'k2', akt: 'Kundemøde med Hanne', hvad: 'Ingen pause', aendring: 'En pause før mødet' });
    sv(l6, 'usynlig', { refl: 'Finalen er content.' });
    sv(l7, 'vedantager', { tanke: 'Jeg er bagud med regnskabet', ved: 'Tre bilag', antager: 'Hele weekenden', fair: 'Nej' });
    sv(l8, 'kontrol', { kontrol: 'En time', paavirk: 'Bogholderen', uden: 'Fristen', ansvar: 'Bilagene', handling: 'Mandag kl. 9' });
    var sider = 0;
    var gl5 = JSON.parse(JSON.stringify(KURSUS_SVAR[l5.id] || {})); sv(l5, 'aendre', {}); await aabn(l5); side('Opgave 11 side 1 (intet valgt)'); sider++;
    sv(l5, 'aendre', { valgt: 'k2', akt: 'Kundemøde med Hanne', hvad: 'Ingen pause', aendring: 'En pause før mødet' });
    for (var L of [['Opgave 11', l5], ['Opgave 12', l6], ['Opgave 13', l7], ['Opgave 14', l8]]) {
      await aabn(L[1]); var k = 1; side(L[0] + ' side ' + k); sider++;
      while (k < 9 && await naeste()) { k++; side(L[0] + ' side ' + k); sider++; }
    }
    var min = 15 - (typeof m2Refl === 'function' && m2Refl('vedantager') ? 3 : 0);   /* M2REFL (Ida 17/12): 2.7 er én side, ikke fire */
    tjek(sider >= min, 'kun ' + sider + ' sider gennemgået (skal være mindst ' + min + ')');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  console.log(fejl.length ? 'SELE OPGDOBBELT FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE OPGDOBBELT FEJL ' + f; }).join(' | ') : 'SELE OPGDOBBELT OK ' + B + ' (' + n + ' tjek, ' + sider + ' sider)');
})();
