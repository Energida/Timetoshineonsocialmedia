/* ÉN KILDE: STUDIO VISER OG RETTER ALT, KUNDEN SER I 2.3–2.8 (Ida 9/12, KRITISK: »Der skal være én kilde, så Studio viser præcis det, kunden ser, og en rettelse i Studio slår igennem hos kunden. Ingen kundesvar må gå tabt.«).
   A · indlæsningen beholder hver rettelse (ret_…) og opgavens id · B · hver tekst i kilden står i Studio, og Studio viser ingen felter, kunden ikke ser
   C · hver rettelse står hos kunden · D · en rettelse i Studios felt slår igennem hos kunden · E · kundens svar ligger under samme nøgle før og efter, også med en gammel kladde. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var glSvar = JSON.stringify(KURSUS_SVAR);
    var brug = function (h) { ll.forEach(function (x, i) { x.titel = glT[i]; }); h.forEach(function (t, i) { ll[i].titel = TT[t]; }); oevelserFlet(); };
    var hold = [['synlig', 'farve', 'usynlig', 'aendre'], ['vedantager', 'kontrol', 'synlig']];
    var d1 = rdPlus(rdIdag(), -1);
    var saet = function (t, o) { var l = rdLek(t); if (!l) return; KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, 0)] = JSON.stringify(o); };
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:800px;opacity:0'; document.body.appendChild(box);
    var studio = function (l, side) { KBU.lekId = l.id; KBU.oev = null; KBU.wySide = (side || 0) + 1; kbuOpgTegn();   /* side 1 i Studio er forsiden (14/12) */ return document.getElementById('kbuOpg'); };
    /* 14/12: Studio viser kundens sider hver for sig (Ida: »ser ikke præcis hvordan kunden ser det«) — teksterne skal stå på en af opgavens sider, så siderne samles her */
    var sider = function (l) { var it = (l.ovelse || []).find(function (x) { return x && typeof x === 'object' && x.type; }) || {}; return typeof kbuRdKundeSider === 'function' ? kbuRdKundeSider(it) : 1; };
    var alle = function (l) { var P = sider(l), k = document.createElement('div'); for (var i = 0; i < P; i++) { var d = document.createElement('div'); d.innerHTML = studio(l, i).innerHTML; k.appendChild(d); } return k; };
    for (var hi = 0; hi < hold.length; hi++) { var h = hold[hi]; brug(h);
      for (var ti = 0; ti < h.length; ti++) { var t = h[ti], l = rdLek(t); if (!l) { fejl.push(t + ': lektionen findes ikke'); continue; }
        var id0 = REDSKAB_OV[t].id;
        /* A */
        var o = rdOvMedRet(t, [{ type: t, id: 'forkert', ret_spm: 'X', ret_ind: 'Y' }]); tjek(o.spm === 'X' && o.ret_ind === 'Y' && o.id === id0, t + ': indlæsningen taber en rettelse eller skifter opgavens id');
        /* 15/12 · M2X TÆNDT: B og C for 2.5–2.8 måles af STUDIOM2X (hver tekst kunden ser på hver side, i hver tilstand, har en blyant — og ingen blyant uden tekst hos kunden; en rettelse står hos kunden). A og E måles her som før. */
        var M2XS = typeof m2xTil === 'function' && m2xTil() && M2X_TYPER.indexOf(t) > -1;
        if (!M2XS) {
        /* B */
        var el = alle(l), felter = [].map.call(el.querySelectorAll('.kbu-ret'), function (e) { return ren(e.textContent); });
        tjek(felter.indexOf(ren(ovSpm(l.ovelse[0]))) > -1, t + ': overskriften står ikke i Studio');
        (RD_TEKST[t] || []).forEach(function (e) { var tx = ren(rdT(t, e[0])); if (!tx || /^eks_a\d/.test(e[0])) return; if (t === 'synlig' && e[0] === 'ph_akt' && typeof aktTil === 'function' && aktTil()) { var kk = ''; try { kk = ktKalHtml({ dage: [rdPlus(rdIdag(), -1)], p: [] }, false); } catch (er) {} tjek(kk.indexOf('kok-klar') < 0 && kk.indexOf(rdT('synlig', 'ph_akt')) < 0, t + ': det frie felt i timen står stadig hos kunden, selv om aktivitetsvalget erstatter det'); return; }   /* 14/12: med aktivitetsvalget findes feltet ikke — dets pladsholder har intet sted */ tjek(felter.indexOf(tx) > -1, t + ': »' + tx.slice(0, 50) + '« (' + e[0] + ') står ikke i Studio'); });
        tjek(!/Tekst under spørgsmålet|Skriv dit svar her/.test(el.innerHTML), t + ': Studio viser felter, kunden ikke ser');
        /* 1:1 (Ida 9/12: »designet skal være 1:1 som kunden ser det som jeg kan rette i så jeg kan se det ordentligt«) */
        var en = el.querySelector('.kw-1til1'); tjek(!!en, t + ': Studio viser ikke kundens egen opgaveside');
        if (en) { tjek(!!en.querySelector(t === 'synlig' ? '.rd-ind, .kt-bes, p' : '.lsi-spm .kbu-ret'), t + ': overskriften står ikke, hvor kunden ser den');
          tjek(!el.querySelector('.kw-rdn, .kw-rdvis'), t + ': Studio har navne over felterne i stedet for kundens side');
          tjek(!en.querySelector('[class*="\u2058"]') && en.textContent.indexOf('\u2058') < 0 && en.innerHTML.indexOf('\u2058') < 0, t + ': et mærke fra kilden står tilbage i Studio');
          var udenfor = [].filter.call(en.querySelectorAll('.kbu-ret'), function (x) { return !x.closest('.kw-1til1'); }).length; tjek(udenfor === 0, t + ': rettefelter uden for kundens side'); }
        /* C */
        var gl = Object.assign({}, l.ovelse[0]), mk = {}; (RD_TEKST[t] || []).concat([['spm']]).forEach(function (e) { mk['ret_' + e[0]] = 'PRØVE ' + t + ' ' + e[0]; });
        l.ovelse[0] = rdOvMedRet(t, [Object.assign({ type: t }, mk)]);
        saet('synlig', { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, s: 'tid', f: 'r' }, { id: 'a2', d: d1, t: 'Bekymring', s: 'tanke', f: 'r' }] });
        RD_AABEN = 'a1'; var html = '';
        try { var glTr = KT_TRIN; KT_TRIN = {}; KT_TRIN[String(l.id)] = 1; html = t === 'synlig' ? (ktOpgaveFlise(l, {}, l.ovelse[0], 'Opgave', '').ind || '') + (function () { KT_TRIN[String(l.id)] = 2; return ktOpgaveFlise(l, {}, l.ovelse[0], 'Opgave', '').ind || ''; })() + ktKalHtml({ dage: [d1], p: [] }, false) : redskabHtml(l.ovelse[0], '', 0); }   /* 14/12: bjælken over eksemplet står på kundens side 2 */ catch (e) { fejl.push(t + ': kunden kunne ikke tegnes: ' + e.message); } try { KT_TRIN = glTr; } catch (e) {}
        /* 13/12 (M2T): to tekster står kun i en bestemt tilstand hos kunden — brugsvejledningen ved skemaet (2.3 trin 3) og teksten efter »ingen røde« (2.5); de tegnes også */
        try { if (typeof m2tTil === 'function' && m2tTil()) { if (t === 'synlig') html += ktBrugHtml(); if (t === 'aendre') html += redskabHtml(l.ovelse[0], JSON.stringify({ ingen: true }), 0);  if ((t === 'usynlig' || t === 'aendre') && typeof RD_TOM !== 'undefined') { var glK = kontoHent; kontoHent = function () { return { dage: [], p: [] }; }; try { html += redskabHtml(l.ovelse[0], '', 0); } finally { kontoHent = glK; } } } } catch (e) { fejl.push(t + ': kundens tilstand kunne ikke tegnes: ' + e.message); }
        try { if (t === 'farve' && typeof k24Til === 'function' && k24Til()) { k24Aabn('a1'); var apS = document.getElementById('aktPop'); html += apS ? apS.innerHTML : ''; k24Luk(); } } catch (e) { fejl.push(t + ': farvekortet kunne ikke tegnes: ' + e.message); }   /* 14/12: med 2.4 tændt står bemærkningen i farvekortet, der åbner ved tryk på flisen */
        RD_AABEN = '';
        tjek(ovSpm(l.ovelse[0]) === 'PRØVE ' + t + ' spm', t + ': kundens overskrift følger ikke rettelsen');
        (RD_TEKST[t] || []).forEach(function (e) { if (t === 'synlig' && e[0] === 'ph_akt') return; if (/^(kn|ui|f)_|^ovs\d|^eks_a\d/.test(e[0])) return;   /* knapperne, mærkerne og 2.3's eksempeldag (M2BLYANT 15/12) står uden for redskabets tegning; M2BLYANT måler dem hos kunden */ tjek(html.indexOf('PRØVE ' + t + ' ' + e[0]) > -1, t + ': rettelsen af ' + e[0] + ' står ikke hos kunden'); });
        l.ovelse[0] = gl;
        }
        /* E · svarnøglen */
        tjek(ovNoegle(l, 0) === id0, t + ': kundens svar ligger ikke længere under ' + id0);
        KBU.lekId = l.id; KBU.oev = { art: 'opgave', spm: ['Et gammelt spørgsmål fra september', { id: 'gl1', spm: 'Endnu et' }] }; kbuOpgListe();
        var egneOK = typeof m2xTil === 'function' && m2xTil();   /* M2X (14/12): Idas egne spørgsmål uden type bliver stående i kladden og gemmes med — de skæres aldrig væk; opgaven selv står først med sit id */
        tjek(KBU.oev.spm[0] && KBU.oev.spm[0].id === id0 && KBU.oev.spm[0].type === t && (egneOK ? KBU.oev.spm.slice(1).every(function (y) { return typeof y === 'string' || (y && !y.type); }) : KBU.oev.spm.length === 1), t + ': en gammel kladde giver Studio en anden opgave end kundens (id ' + (KBU.oev.spm[0] && KBU.oev.spm[0].id) + ')');
      } }
    /* D · ret i Studios felt → kunden */
    brug(['synlig', 'farve', 'usynlig', 'aendre']); var la = rdLek('aendre'), gla = Object.assign({}, la.ovelse[0]);
    var fe = null; for (var si = 0; si < sider(la) && !fe; si++) { var ea = studio(la, si); fe = [].find.call(ea.querySelectorAll('.kbu-ret'), function (e) { return ren(e.textContent) === ren(rdT('aendre', 'spm_hvad')); }) || null; }
    tjek(!!fe, 'D: feltet med »Hvad gjorde den krævende?« findes ikke i Studio');
    if (fe) { fe.textContent = 'Rettet i Studio'; try { kbuSpmDirekte(fe, 0, 'ret_spm_hvad'); } catch (e) {}
      tjek(KBU.oev && KBU.oev.spm[0] && KBU.oev.spm[0].ret_spm_hvad === 'Rettet i Studio' && KBU.oev.spm[0].id === REDSKAB_OV.aendre.id, 'D: Studio gemmer ikke rettelsen på opgaven');
      la.ovelse = (KBU.oev.spm || []).map(function (x) { return x; }); oevelserFlet(); la.ovelse = [rdOvMedRet('aendre', KBU.oev.spm)];   /* som efter »Udgiv« og en ny indlæsning */
      tjek(redskabHtml(la.ovelse[0], '', 0).indexOf('Rettet i Studio') > -1, 'D: rettelsen fra Studio står ikke hos kunden'); }
    la.ovelse[0] = gla; box.remove();
    ll.forEach(function (x, i) { x.titel = glT[i]; }); KURSUS_SVAR = JSON.parse(glSvar); KBU.oev = null; oevelserFlet();
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STUDIOSYNC FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOSYNC FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE STUDIOSYNC OK ' + innerWidth + ': én kilde — Studio viser og retter alt, kunden ser i 2.3–2.8, og svarene ligger urørt (' + n + ' tjek)');
})();
