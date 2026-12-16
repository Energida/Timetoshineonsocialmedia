/* MODUL 4 FYLDER ENERGIBANKEN (Idas klik 16/12 via Le Chef: »Ja, læg det ud«). Som kunde på 390 og 1440, med store grimme datasæt. Prøvedata kun i siden, intet gemmes (sb = null).
   Spærren falder, hvis: en af 4.1–4.7 ikke er sin opgave · et svar lander under et forkert område eller mangler · 4.6's to private svar står i Energibanken · et svar går tabt efter
   »Jeg gør det senere« · noget står over skærmkanten · et tomt område ikke har »Tag opgaven« til sin egen lektion · en tekst ikke har blyant i Studio · Studios rettelse ikke vinder. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], W = innerWidth;
  var over = function (rod, hvor) { if (!rod) return; if (document.documentElement.scrollWidth > W + 1) fejl.push(hvor + ': siden ruller vandret (' + document.documentElement.scrollWidth + ' > ' + W + ')');
    [].forEach.call(rod.querySelectorAll('*'), function (el) { var r = el.getBoundingClientRect(); if (r.width && (r.right > W + 0.5 || r.left < -0.5)) fejl.push(hvor + ': over kanten ' + el.tagName + '.' + String(el.className).slice(0, 30) + ' ' + Math.round(r.left) + '–' + Math.round(r.right)); }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { sb = null; } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    if (!m4ebTil()) fejl.push('kontakten M4EB er ikke tændt');
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m2 = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Farver på dit kontoudtog'].forEach(function (t, k) { if (m2.lektioner[k]) m2.lektioner[k].titel = t; });
    var m4 = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === '5'; }); });
    /* titlerne, som de står i basen (lektioner 14/12), og en gammel Studio-række, som ikke må vinde */
    m4.lektioner = ['Indbetalingerne: det, der giver energi', 'Kost og væske: start med det grundlæggende', 'Fysisk pause: ro, hvile og din søvn', 'Mental pause: kreativitet og naturen', 'Glæde og mening', 'Udtryk', 'Din energiplan: dit personlige energibudget']
      .map(function (t, i) { var id = '5-' + (i + 1); KURSUS_SET[id] = true; return { id: id, titel: t, video: 'x', ovelse: [{ id: 'gl' + i, spm: 'GAMMELT SPØRGSMÅL' }] }; });
    oevelserFlet();
    var TY = ['m4ind', 'm4kost', 'm4ro', 'm4mental', 'm4glaede', 'm4udtryk', 'm4plan'];
    TY.forEach(function (t, i) { var l = KURSUS_LEKTIONER.find(function (x) { return x.id === '5-' + (i + 1); }); var ty = l && l.ovelse && l.ovelse[0] && l.ovelse[0].type; if (ty !== t) fejl.push('4.' + (i + 1) + ' er ikke opgaven ' + t + ' (' + ty + ')'); });
    try { TY.forEach(function (t, i) { if (oevIdaSer('5-' + (i + 1))) fejl.push('4.' + (i + 1) + ': svaret er ikke privat (oevIdaSer)'); }); } catch (e) {}
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var sat = function (t, o) { var l = lekT(t); var ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    /* STORT GRIMT KONTOUDTOG: 60 poster, lange ord uden mellemrum */
    var d1 = rdPlus(rdIdag(), -1), p = [], f = {};
    for (var i = 0; i < 60; i++) { var fa = ['r', 'y', 'g'][i % 3]; p.push({ id: 'a' + i, d: d1, t: (i % 7 ? 'Post nummer ' + i + ' med en ret lang beskrivelse af, hvad der skete den dag i butikken' : 'Frederikkestormsnyhedsbrevsopdateringsarbejde_' + i), fra: 480 + i, til: 481 + i, tid: '08.00', f: fa }); f['a' + i] = { f: fa }; }
    sat('synlig', { dage: [d1], p: p }); sat('farve', { f: f });
    var LANG = 'Telefonen sover i køkkenet fra kl. 21, og jeg læser i stedet tyve sider i en bog med en kop te Psykologcamillaholmgaardsindbetalingsforslaget_';
    sat('m4kost', { a: 'x', ind: 'En flaske vand på disken' }); sat('m4ro', { ind: LANG }); sat('m4mental', { ind: 'Ti minutter i haven' });
    sat('m4glaede', { a: 'Koret', ind: 'Koret om torsdagen' });
    sat('m4udtryk', { a: 'PRIVAT-A: må aldrig stå i Energibanken', ind: 'At skrive tre linjer i en bog', c: 'PRIVAT-C: må aldrig stå i Energibanken' });
    sat('m4plan', { post: 'a0', post_t: 'Post nummer 0 rød', post_f: 'r', aendring: 'Højst en halv time', ind: 'Koret om torsdagen', dag: rdPlus(rdIdag(), 2), hvor: 'I kirken', synlig: 'En seddel på køleskabet' });

    /* 4.1 GENNEM SKÆRMEN: kunden skriver, vælger »Ro og hvile« og trykker »Jeg gør det senere« — svaret står der igen og lander under Ro og hvile */
    var l1 = lekT('m4ind');
    var aabn = async function (t, side) { var l = lekT(t); try { visLektion(l.id); } catch (e) {} await V(600); lekOevFortsaet(l.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(500); RD_SIDE[t] = side || 0; try { rdTegn(); } catch (e) {} await V(400); };
    await aabn('m4ind', 0);
    var h = document.getElementById('rd_lille'); if (!h) throw new Error('fandt ikke skrivefeltet i 4.1');
    h.value = 'SKÆRM-SVAR gå om blokken'; h.dispatchEvent(new Event('input', { bubbles: true })); await V(300);
    var chip = [].find.call(document.querySelectorAll('#lekOevPlads .rd-post'), function (b) { return b.textContent.trim() === 'Ro og hvile'; }); if (!chip) throw new Error('fandt ikke området »Ro og hvile« i 4.1');
    chip.click(); await V(500);
    over(document.getElementById('lekOevPlads'), '4.1');
    var sen = document.querySelector('#lekOevPlads [data-ov="senere"], [data-ov="senere"]'); if (!sen) throw new Error('fandt ikke »Jeg gør det senere«');
    sen.click(); await V(1200);
    await aabn('m4ind', 0);
    var h2 = document.getElementById('rd_lille'); if (!h2 || h2.value !== 'SKÆRM-SVAR gå om blokken') fejl.push('4.1: svaret er væk, da opgaven åbnes igen (' + (h2 ? h2.value || 'tomt' : 'intet felt') + ')');
    var valgt = [].find.call(document.querySelectorAll('#lekOevPlads .rd-post.valgt'), function (b) { return b.textContent.trim() === 'Ro og hvile'; }); if (!valgt) fejl.push('4.1: »Ro og hvile« er ikke valgt, da opgaven åbnes igen');

    /* 4.7 med mange poster og indbetalinger: ingen over kanten */
    await aabn('m4plan', 0); over(document.getElementById('lekOevPlads'), '4.7 side 1');
    await aabn('m4plan', 1); over(document.getElementById('lekOevPlads'), '4.7 side 2');
    if ((document.getElementById('lekOevPlads') || {}).textContent.indexOf('SKÆRM-SVAR gå om blokken') < 0) fejl.push('4.7: indbetalingen fra 4.1 står ikke som valg');

    /* ENERGIBANKEN */
    var eb = async function () { try { ebAabn(); } catch (e) {} await V(900); return document.getElementById('ebWrap'); };
    var w = await eb(); if (!w || !w.textContent.trim()) throw new Error('Energibanken er tom');
    var tx = w.innerText || w.textContent, ix = function (s) { return tx.indexOf(s); };
    var omr = ['Kost og væske', 'Ro og hvile', 'Glæde og mening', 'Udtryk', 'Fra dit kontoudtog'], pos = omr.map(function (s) { return tx.indexOf(s, ix('INDBETALINGER') > -1 ? ix('INDBETALINGER') : ix('Indbetalinger')); });
    pos.forEach(function (x, k) { if (x < 0) fejl.push('Energibanken: området »' + omr[k] + '« mangler'); });
    var under = function (s, k) { var a = tx.lastIndexOf(s); if (a < 0) return fejl.push('Energibanken: »' + s.slice(0, 40) + '« mangler'); if (!(a > pos[k] && a < pos[k + 1])) fejl.push('Energibanken: »' + s.slice(0, 40) + '« står ikke under ' + omr[k]); };
    under('En flaske vand på disken', 0); under('SKÆRM-SVAR gå om blokken', 1); under('Ti minutter i haven', 1); under('Koret om torsdagen', 2); under('At skrive tre linjer i en bog', 3);
    if (tx.indexOf('Psykologcamillaholmgaards') < 0) fejl.push('Energibanken: det lange svar fra 4.3 mangler');
    if (/PRIVAT-A|PRIVAT-C/.test(tx)) fejl.push('Energibanken: et privat svar fra 4.6 står i Energibanken');
    if (/GAMMELT SPØRGSMÅL/.test(document.body.textContent)) fejl.push('et gammelt Studio-spørgsmål fra før Modul 4 står på siden');
    ['Dit energibudget', 'Post nummer 0 rød', 'Højst en halv time', 'En seddel på køleskabet'].forEach(function (s) { if (tx.toLowerCase().indexOf(s.toLowerCase()) < 0) fejl.push('Dit energibudget: »' + s + '« mangler'); });
    over(w, 'Energibanken');

    /* TOMT OMRÅDE: »Tag opgaven« åbner områdets egen lektion */
    sat('m4glaede', { a: 'Koret', ind: '' }); sat('m4plan', {});
    w = await eb(); var tag = [].filter.call(w.querySelectorAll('button, .rd-post'), function (b) { return /Tag opgaven/.test(b.textContent); });
    if (!tag.length) fejl.push('tomt område: ingen »Tag opgaven«'); else if (!tag.some(function (b) { return /5-5/.test(b.getAttribute('onclick') || ''); })) fejl.push('tomt område: »Tag opgaven« åbner ikke 4.5 Glæde og mening (' + tag.map(function (b) { return b.getAttribute('onclick'); }).join(' | ') + ')');
    over(w, 'Energibanken med tomt område');

    /* STUDIO: hver tekst har blyant (mærke), og Idas rettelse vinder */
    var glS = RD_STUDIO; RD_STUDIO = true;
    var glSi = Object.assign({}, RD_SIDE);
    try { TY.forEach(function (t) { var it = rdItem(t), html = ''; for (var sd = 0; sd < 8; sd++) { RD_SIDE[t] = sd; html += redskabHtml(Object.assign({}, it), '', 0) || ''; if (sd + 1 >= (RD_SIDE_N[t] || 1)) break; }   /* alle sider, som Studio viser dem */
      M4_OPG[t].spm.forEach(function (q) { if (html.indexOf('⁘' + t + '|' + q[0] + '⁘') < 0) fejl.push('Studio: ' + t + ' · ' + q[0] + ' har ingen blyant'); }); }); } finally { RD_STUDIO = glS; RD_SIDE = glSi; }
    var ik = rdItem('m4kost'); if (ik) { ik.ret_ind = 'STUDIO-RETTELSE'; if (rdT('m4kost', 'ind') !== 'STUDIO-RETTELSE') fejl.push('Studio: Idas rettelse vinder ikke i 4.2'); delete ik.ret_ind; } else fejl.push('Studio: fandt ikke opgaven 4.2');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE M4EB FEJL ' + innerWidth + ': ' + x); });
  console.log('SELE M4EB ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth);
})();
