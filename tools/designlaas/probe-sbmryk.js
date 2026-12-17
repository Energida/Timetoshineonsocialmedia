/* RYKKER 1, 2 OG INKASSO I KUNDENS EGET SHINEBAROMETER (Ida 17/12 via Le Chef). Som kunde på 390 og 1440 med Idas tekster fra basen og store grimme svar. Intet gemmes (sb = null, skrivningen er en attrap). Kontakten skal være tændt (Idas ja 17/12), og svarene fra 1.3 må aldrig røres.
   Spærren falder, hvis: kontakten slukket ændrer noget · Rykker 1, Rykker 2 og Inkasso ikke står på hver sin side (Ida 17/12) som husets almindelige opgave ens med 1.3 (Idas spørgsmål som overskrift, uddybning, felt, mikrofon, Forrige/Videre, Gem ændringer, 12 px mellem knapperne) og uden »Mit Shinebarometer · Din krop« · et svar fra opgaven ikke lander i Din krop ·
   det seneste af 4-2 og 4-3 ikke vinder · det tidligere svar ikke står under »Tidligere svar« · et svar i 4-3 slettes, når kunden retter i Shinebarometeret · noget står over skærmkanten. */
var DB = {"2-3": {"titel": "Shinebarometeret", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Byg dit Shinebarometer", "efter": "Dit Shinebarometer ligger nu i Mine redskaber.", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omwcka7t902yli", "spm": "Hvordan kan du mærke på dig selv, at du har masser af energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du taler til dig selv.", "side": ""}, {"id": "omwcka7t923oyk", "spm": "Hvordan tænker du, når du har masser af energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": "Overskud"}, {"id": "omwcka7t91guws", "spm": "Hvordan er du, når du har meget lidt energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du opfører dig over for andre.", "side": ""}, {"id": "oe11bc70cz98vi", "spm": "Hvordan tænker du, når du har meget lidt energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": ""}]}, "4-2": {"titel": "Rykker 1, 2 & Inkasso", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Hvad fortæller din krop dig?", "efter": "", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omxp0fptbs5y9y", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 1?", "besk": "Eksempler: Træthed om morgenen, din krop skriger på kaffe, muskelspændinger, du falder i søvn på sofaen, svært ved at koncentrere dig, øget trang til sukker."}, {"id": "omxp0fptbugg2u", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 2?", "besk": "Eksempler: Smerter, forkølelsessår, hudproblemer, hukommelsen svigter, kortere lunte, flere konflikter, små ting føles store, hovedpine, mavesmerter."}, {"id": "omxp0fptbbwyef", "spm": "Hvordan fortæller din krop dig at du har ramt Inkasso?", "besk": "Eksempler: Angst, svimmelhed, depression, sygdom, diskusprolaps."}]}, "4-3": {"titel": "Lær kroppens sprog", "popup": null, "art": "opgave", "ovelse": [{"id": "op6r13w67", "spm": "Hvilke signaler forbinder du med Rykker 1 - de første milde tegn på underskud?"}, {"id": "orrxyrqxt", "spm": "Hvilke signaler forbinder du med Rykker 2 - når underskuddet bliver tydeligere?"}, {"id": "o898l2i7p", "spm": "Har du oplevet Inkasso - en situation, hvor du ikke længere kunne fortsætte som før? Hvilke signaler kom inden?", "besk": "Hvis symptomer bliver ved, bliver værre eller bekymrer dig, skal du tale med en læge."}]}};
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], W = innerWidth, log = function (s) { console.log('SELE SBMRYK ' + s); };
  var synlig = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  var over = function (rod, hvor) { if (!rod) return; if (document.documentElement.scrollWidth > W + 1) fejl.push(hvor + ': siden ruller vandret'); [].forEach.call(rod.querySelectorAll('*'), function (el) { var r = el.getBoundingClientRect(); if (r.width && (r.right > W + 0.5 || r.left < -0.5)) fejl.push(hvor + ': over kanten ' + el.tagName + '.' + String(el.className).slice(0, 30)); }); };
  var LANG = 'Træthed om morgenen og kaffe nummer fire inden kl. 10, og så falder jeg i søvn på sofaen kl. 20.30\nSukkertrang Frederikkestormsnyhedsbrevsopdateringsarbejde_meget_langt_ord_uden_mellemrum';
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { sb = null; } catch (e) {}
    try { if (typeof SBMET_TAENDT !== 'undefined') SBMET_TAENDT = false; } catch (e) {}   /* SBMRYK måler barometeret med »Tidligere svar« som før; med SBMET tændt (Idas klik 17/12) måler SBMET tjek G, at kun det nyeste står */
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {} window.oevUdfoertGem = async function () { return true; };
    window.skemaSvarSkrivEn = async function () { return true; };   /* attrap: intet går til basen */   /* attrap: intet går til basen */
    if (W < 900) document.body.classList.add('bn-ygt4');
    ['2-3', '4-2', '4-3'].forEach(function (id) { var l = KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); l.titel = DB[id].titel; l.popup = DB[id].popup; l.ovelse = JSON.parse(JSON.stringify(DB[id].ovelse)); });
    KURSUS_LEKTIONER.forEach(function (x) { if (/^(2|3|4)-/.test(x.id)) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; } });
    var lk = function (id) { return KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); }, l2 = lk('4-2'), l3 = lk('4-3'), l1 = lk('2-3');
    KURSUS_SVAR['2-3'] = {}; l1.ovelse.forEach(function (q, i) { KURSUS_SVAR['2-3'][ovNoegle(l1, i)] = 'Adfærd ' + i; });
    ['4-2', '4-3'].forEach(function (id) { delete KURSUS_SVAR[id]; try { delete KURSUS_GJORT[id]; } catch (e) {} });
    try { localStorage.removeItem(ovelseKladdeKey()); } catch (e) {}
    /* SBMDESIGN (Idas ja 17/12): i det nye design er Rykker 1, Rykker 2 og Inkasso hver sin hvide flise under »Kroppens signaler« (.sbm3 › anden .sbm2-adf › .sbm2-afsnit); i det gamle står de i .sbm2-tre. Kravene er de samme. */
    var trin = function () { var w = document.getElementById('sbmWrap'), ny = w && w.querySelector('.sbm3'); if (ny) { var adf = ny.querySelectorAll(':scope > .sbm2-adf'); return adf.length > 1 ? [].slice.call(adf[adf.length - 1].querySelectorAll(':scope > .sbm2-afsnit')) : []; } return w ? [].slice.call(w.querySelectorAll('.sbm2-tre > .sbm2-t')) : []; };
    var krop = function () { sbmAabn(); return trin().map(function (f) { return f.textContent.replace(/\s+/g, ' ').trim(); }); };
    if (SBMRYK_TAENDT !== true) fejl.push('kontakten SBMRYK_TAENDT er ikke tændt');
    var m1foer = JSON.stringify(KURSUS_SVAR['2-3']);   /* kunden har allerede udfyldt 1.3: de svar må aldrig røres */
    /* SLUKKET: alt som før */
    SBMRYK_TAENDT = false;
    if (ovSider(l2).length !== 3) fejl.push('slukket: 4-2 er ikke længere tre sider (' + ovSider(l2).length + ')');
    KURSUS_SVAR['4-3'] = {}; l3.ovelse.forEach(function (q, i) { KURSUS_SVAR['4-3'][ovNoegle(l3, i)] = 'GAMMELT-43-' + i; });
    KURSUS_SVAR['4-2'] = {}; l2.ovelse.forEach(function (q, i) { KURSUS_SVAR['4-2'][ovNoegle(l2, i)] = 'SKJULT-42-' + i; });
    var k0 = krop(); if (!/GAMMELT-43-0/.test(k0[0]) || /SKJULT-42/.test(k0.join(' '))) fejl.push('slukket: Din krop er ikke som i dag: ' + k0.join(' | '));
    delete KURSUS_SVAR['4-2'];
    /* TÆNDT: Rykker 1, Rykker 2 og Inkasso på hver sin side som husets almindelige opgave, ens med 1.3, uden »Mit Shinebarometer · Din krop« (Ida 17/12) */
    SBMRYK_TAENDT = true;
    var sdr = ovSider(l2); if (sdr.length !== 3 || sdr.some(function (s) { return s.length !== 1; })) fejl.push('tændt: Rykker 1, Rykker 2 og Inkasso står ikke på hver sin side (' + JSON.stringify(sdr) + ')');
    try { visLektion('4-2'); } catch (e) {} await V(600); lekOevFortsaet('4-2'); await V(900); try { lekOevForbi(); } catch (e) {} await V(600);
    var kanter = function (hvor) { var kn = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), synlig).map(function (b) { return b.getBoundingClientRect(); });
      for (var a = 0; a < kn.length; a++) for (var b = a + 1; b < kn.length; b++) { var x = kn[a], y = kn[b], g = Math.abs(y.top - x.top) < 4 ? Math.max(y.left - x.right, x.left - y.right) : Math.max(y.top - x.bottom, x.top - y.bottom); if (g > 0.5 && g < 30 && Math.abs(g - 12) > 0.6) fejl.push(hvor + ': ' + Math.round(g) + ' px mellem knapper, ikke 12'); } };
    var side;
    for (var k = 0; k < 3; k++) { var n = ['Rykker 1', 'Rykker 2', 'Inkasso'][k];
      side = document.getElementById('lekOvFlise'); var pl = document.getElementById('lekOevPlads'), ptx = pl ? pl.innerText : '';
      if (/Mit Shinebarometer/i.test(ptx) || /Din krop/.test(ptx) || (pl && pl.querySelector('.sbm2, .sbm2-t'))) fejl.push('side ' + (k + 1) + ': »Mit Shinebarometer · Din krop« eller barometerets flise står i opgaven');
      var lt = pl && pl.querySelector('.lsi-t'); if (!lt || lt.textContent.trim() !== DB['4-2'].ovelse[k].spm) fejl.push('side ' + (k + 1) + ': overskriften er ikke Idas spørgsmål som i 1.3 (' + (lt && lt.textContent) + ')');
      if (ptx.indexOf(DB['4-2'].ovelse[k].besk) < 0) fejl.push('opgaven: Idas uddybning ' + (k + 1) + ' står ikke ordret');
      if (!side || !side.querySelector('textarea')) fejl.push('opgaven: intet felt i ' + n); if (!side || !side.querySelector('.tale-knap, [class*="tale"], [aria-label*="ikrofon"], [aria-label*="Indtal"]')) fejl.push('opgaven: ingen mikrofon i ' + n);
      var gem = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), function (b) { return synlig(b) && /Gem ændringer/.test(b.textContent); })[0]; if (!gem) fejl.push('side ' + (k + 1) + ': ingen »Gem ændringer«');
      var ta = side && [].filter.call(side.querySelectorAll('textarea'), synlig)[0]; if (ta) { ta.value = LANG + ' · NY-42-' + k; ta.dataset.roert = 1; ta.dispatchEvent(new Event('input', { bubbles: true })); }
      await V(200); over(document.getElementById('lekVis') || document.body, 'side ' + (k + 1)); kanter('side ' + (k + 1));
      var tilb = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), function (b) { return synlig(b) && /Forrige/.test(b.textContent); })[0]; if (!tilb) fejl.push('side ' + (k + 1) + ': ingen »Forrige«');
      if (k < 2) { var vid = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), function (b) { return synlig(b) && /^\s*Videre\s*$/.test(b.textContent); })[0]; if (!vid) { fejl.push('side ' + (k + 1) + ': ingen »Videre«'); break; } vid.click(); await V(700); }
    }
    /* Forrige fra Inkasso fører tilbage til Rykker 2, og svaret står der stadig */
    var fo = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), function (b) { return synlig(b) && /Forrige/.test(b.textContent); })[0];
    if (fo) { fo.click(); await V(700); var t2 = document.querySelector('#lekOvFlise textarea'); if (!t2 || t2.value.indexOf('NY-42-1') < 0 || !/Rykker 2/.test((document.querySelector('#lekOevPlads .lsi-t') || {}).textContent || '')) fejl.push('Forrige: Rykker 2 med svaret står ikke'); var vi = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button'), function (b) { return synlig(b) && /^\s*Videre\s*$/.test(b.textContent); })[0]; if (vi) { vi.click(); await V(700); } }
    side = document.getElementById('lekOvFlise');
    window.__sbmrykBillede = 'opgave';
    if (window.__SBMRYK_STOP === 'opgave') { log('STOP opgave'); return; }
    var done = [].filter.call(document.querySelectorAll('button'), function (b) { return synlig(b) && /Marker opgave som færdig/.test(b.textContent); })[0];
    var attrap = function () { var c = {}; ['select', 'eq', 'insert', 'update', 'upsert', 'like', 'limit', 'maybeSingle', 'order', 'in'].forEach(function (m) { c[m] = function () { return c; }; }); c.then = function (r, f) { return Promise.resolve({ data: [{ id: 1 }], error: null }).then(r, f); }; return c; };
    sb = { from: attrap, auth: { getSession: async function () { return { data: { session: null } }; } } };   /* attrap kun omkring »Marker opgave som færdig«: appens egen gemmevej køres, intet går til basen */
    if (!done) fejl.push('opgaven: ingen »Marker opgave som færdig«'); else done.click();
    await V(1500);
    for (var w2 = 0; w2 < 40 && !(KURSUS_SVAR['4-2'] || {})._tid; w2++) await V(150); sb = null; var s2 = KURSUS_SVAR['4-2'] || {}, tid = rdJson(s2._tid);
    l2.ovelse.forEach(function (q, k) { var n = ovNoegle(l2, k); if (String(s2[n] || '').indexOf('NY-42-' + k) < 0) fejl.push('svaret ' + (k + 1) + ' fra 4-2 er ikke gemt'); if (!tid[n]) fejl.push('svaret ' + (k + 1) + ' fra 4-2 har intet stempel'); });
    var gl3 = JSON.stringify(KURSUS_SVAR['4-3']);
    /* 4-2 (stemplet) er nyere end 4-3 (fra før stemplet) */
    var k1 = krop(); if (k1.length !== 3) fejl.push('Kroppens signaler: ' + k1.length + ' trin (skal være Rykker 1, Rykker 2 og Inkasso)');
    k1.forEach(function (f, k) { if (f.indexOf('NY-42-' + k) < 0) fejl.push('Din krop ' + (k + 1) + ': svaret fra 4-2 står ikke'); if (f.indexOf('Tidligere svar') < 0 || f.indexOf('GAMMELT-43-' + k) < 0) fejl.push('Din krop ' + (k + 1) + ': 4-3 står ikke under »Tidligere svar«'); if (f.indexOf('Tidligere svar') > -1 && f.indexOf('NY-42-' + k) > f.indexOf('Tidligere svar')) fejl.push('Din krop ' + (k + 1) + ': det seneste står ikke øverst'); });
    over(document.getElementById('sbmWrap'), 'Shinebarometeret');
    window.__sbmrykBillede = 'barometer';
    if (window.__SBMRYK_STOP === 'barometer') { log('STOP barometer'); return; }
    /* 4-3 rettes bagefter: nu gælder 4-3 for Rykker 1 */
    await V(30); var s3 = Object.assign({}, KURSUS_SVAR['4-3']), n30 = ovNoegle(l3, 0); s3[n30] = 'SENERE-43-0'; await skemaSvarSkriv('lektion_svar_4-3', s3, { [n30]: true }); KURSUS_SVAR['4-3'] = s3;
    var k2 = krop(); if (k2[0].indexOf('SENERE-43-0') < 0 || k2[0].indexOf('SENERE-43-0') > k2[0].indexOf('Tidligere svar') || k2[0].indexOf('NY-42-0') < k2[0].indexOf('Tidligere svar')) fejl.push('Rykker 1: den senere 4-3 gælder ikke (' + k2[0].slice(0, 160) + ')');
    /* kunden retter Rykker 1 i Shinebarometeret: feltet har det seneste svar, rettelsen gemmes i 4-2, og 4-3 er urørt */
    sbmRetAabn('4-2', [sbmTrinIdx(l2, 0)]); await V(300); var fe = document.querySelector('#sbmWrap textarea.sbm-felt');
    if (!fe || fe.value !== 'SENERE-43-0') fejl.push('Ret: feltet har ikke det seneste svar (' + (fe && fe.value) + ')');
    if (fe) { fe.value = 'RETTET-I-BAROMETERET'; } await V(30); await sbmRetGem(); await V(300);
    var k3 = krop(); if (k3[0].indexOf('RETTET-I-BAROMETERET') < 0 || k3[0].indexOf('SENERE-43-0') < k3[0].indexOf('Tidligere svar')) fejl.push('Ret: rettelsen gælder ikke (' + k3[0].slice(0, 160) + ')');
    if ((KURSUS_SVAR['4-3'] || {})[n30] !== 'SENERE-43-0') fejl.push('Ret: svaret i 4-3 er ændret eller slettet');
    /* begge uden stempel (svar fra før): den senere lektion 4-3 gælder */
    delete KURSUS_SVAR['4-2']._tid; delete KURSUS_SVAR['4-3']._tid; var k4 = krop(); if (k4[1].indexOf('GAMMELT-43-1') < 0 || k4[1].indexOf('GAMMELT-43-1') > k4[1].indexOf('Tidligere svar')) fejl.push('uden stempel: 4-3 gælder ikke (' + k4[1].slice(0, 160) + ')');
    /* intet svar: trinnet er låst som i dag */
    delete KURSUS_SVAR['4-2']; delete KURSUS_SVAR['4-3']; sbmAabn(); var tl = trin(); if (tl.length !== 3 || tl.some(function (f) { return !(f.classList.contains('sbm2-laast') || f.classList.contains('sbm3-laast')); })) fejl.push('uden svar: trinnene er ikke låst');
    if (!/Adfærd 0/.test(document.getElementById('sbmWrap').innerText)) fejl.push('Din adfærd fra 1.3 mangler');
    if (JSON.stringify(KURSUS_SVAR['2-3']) !== m1foer) fejl.push('svarene fra 1.3 er ændret');
    log((fejl.length ? 'FEJL ' : 'OK ') + W + (fejl.length ? ': ' + fejl.slice(0, 14).join(' · ') : ''));
  } catch (e) { log('FEJL ' + W + ': undtagelse ' + e.message + ' ' + String(e.stack || '').slice(0, 300)); }
})();
