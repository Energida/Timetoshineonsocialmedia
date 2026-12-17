/* M2BLYANT (Ida 15/12 via Le Chef, efter 2.3 side 4: »hallo - jeg kan netop IKKE rette i teksten. sørg for at jeg kan rette i alt tekst for pokker!!« · låsen »Alt kan rettes i Studio« 14/12):
   Studio klikkes igennem side for side i HVER opgave i Modul 2 (2.3–2.8 og de øvrige). A · hver synlig tekst i kundens del (.kw-kundeside) står i et felt med blyant
   (contenteditable / data-felt) — brødtekst, hjælpetekster, knapper, »Hvem kan se dit svar«/»Kun dig« og navigationsknapper, ingen undtagelser ·
   B · en rettelse, der er udgivet (ret_<nøgle> på opgaven), står hos testkunden på samme side · C · kun »…« i 2.3, ikke ›…‹ · D · en tekst med linjeskift (Enter) står med linjeskift hos testkunden · E · en overskrift pr. side: udgivet står den på linje med »Hvem kan se dit svar«, tom giver den intet. M2X tændt som i koden; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });
    var glT = mm.lektioner.map(function (x) { return x.titel; });
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    var set = {};
    var mangler = function (rod) { var ud = [];
      var w = document.createTreeWalker(rod, NodeFilter.SHOW_TEXT, null), x;
      while ((x = w.nextNode())) { var t = ren(x.nodeValue); if (!t || !/[A-Za-zÆØÅæøå0-9]/.test(t)) continue; var p = x.parentElement; if (!p || !p.getClientRects().length) continue;
        var cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (p.closest('[contenteditable="true"], [data-felt], svg')) continue;
        /* KUNDENS DATA, ikke Idas tekst: tal (opgavens nummer, procenter), kalenderens klokkeslæt, ugedage og datoer, og aktiviteterne i kalenderens blokke fra eksempelkunden (kbuRdEksempel). 2.3's eksempeldag (.kok-flise-eks) er Idas tekst og skal have blyant (Le Chef for Ida 15/12) */
        if (/^[0-9\s.,:%–-]+$/.test(t) || p.closest('.kok-gut, .kok-dh, .afr-pct, .m2x-flt, .m2x-flu') || (p.closest('.kok-fl .kok-t') && !p.closest('.kok-flise-eks'))) continue;
        ud.push(t.slice(0, 50)); }
      return ud; };
    /* F · INGEN LØSE RESTER I BLOKKENE (Le Chef 15/12: »små løse prikker nederst til højre i mange blokke«): en kant, ramme eller stiplet streg om et felt i en kalenderblok må ikke skæres af blokken, så kun en rest (en prik) står tilbage — enten ses den hele, eller slet ikke */
    var rester = function (rod) { var ud = [];
      [].forEach.call(rod.querySelectorAll('.kok-fl *'), function (e) { var c = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
        var ow = c.outlineStyle !== 'none' ? parseFloat(c.outlineWidth) + Math.max(0, parseFloat(c.outlineOffset) || 0) : 0, bw = c.borderStyle !== 'none' && c.borderStyle.indexOf('none') < 0 ? 1 : 0; if (!ow && !bw) return;
        var x0 = r.left - ow, y0 = r.top - ow, x1 = r.right + ow, y1 = r.bottom + ow, p = e.parentElement;
        while (p && p !== rod) { var cp = getComputedStyle(p); if (cp.overflow !== 'visible' || cp.overflowX !== 'visible' || cp.overflowY !== 'visible') { var q = p.getBoundingClientRect(); if (x0 < q.left - 0.5 || y0 < q.top - 0.5 || x1 > q.right + 0.5 || y1 > q.bottom + 0.5) { ud.push(ren(e.textContent).slice(0, 30) || e.className); break; } } if (p.classList.contains('kok-fl')) break; p = p.parentElement; } });
      return ud; };
    /* G · navnet i en blok har ingen ekstra luft i Studio: feltet er præcis tekstens bredde, så »…« kun kommer, når kunden også får det (Le Chef 15/12: »Møde med banken…« med plads til overs) */
    var luft = function (rod) { var ud = []; [].forEach.call(rod.querySelectorAll('.kok-fl .kok-t [contenteditable="true"]'), function (e) { var c = getComputedStyle(e); if (parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + parseFloat(c.marginLeft) + parseFloat(c.marginRight) > 0.5) ud.push(ren(e.textContent).slice(0, 30)); }); return ud; };
    var maal = async function (l) {
      if (set[l.id + '|' + (l.ovelse[0] || {}).type]) return; set[l.id + '|' + (l.ovelse[0] || {}).type] = 1;
      var nr = (function () { try { return 'Opgave ' + opgNr(l.id); } catch (e) { return l.id; } })();
      KBU.lekId = l.id; KBU.oev = null;
      for (var w = 0; w < 14; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { fejl.push(nr + ' side ' + (w + 1) + ': Studio kunne ikke tegne (' + e.message + ')'); break; } if (KBU.wySide !== w) break; await V(30);
        var e = document.getElementById('kbuOpg'), ks = e.querySelector('.kw-kundeside'); if (!ks) continue;
        var lu = luft(ks); tjek(!lu.length, nr + ' side ' + (w + 1) + ': feltet om et navn i en blok har ekstra luft, så navnet ender i »…« uden grund (' + lu.slice(0, 4).join(' · ') + ')');
        var rs = rester(ks); tjek(!rs.length, nr + ' side ' + (w + 1) + ': en kant om et felt skæres af blokken og står som en løs rest (' + rs.slice(0, 5).join(' · ') + (rs.length > 5 ? ' (+' + (rs.length - 5) + ')' : '') + ')');
        var m = mangler(ks); tjek(!m.length, nr + ' side ' + (w + 1) + ': uden blyant »' + m.slice(0, 6).join('« · »') + '«' + (m.length > 6 ? ' (+' + (m.length - 6) + ')' : '')); }
    };
    var runde = async function (titler) { titler.forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; }); mm.lektioner.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
      var leks = mm.lektioner.filter(function (l) { try { return Array.isArray(l.ovelse) && l.ovelse.length && !mgErGentagelig(l.id); } catch (e) { return false; } });
      for (var i = 0; i < leks.length; i++) await maal(leks[i]); };
    await runde(glT);
    await runde(['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?']);
    await runde(['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?']);
    tjek(Object.keys(set).length >= 6, 'fandt kun ' + Object.keys(set).length + ' opgaver i Modul 2');
    /* B · Idas udgivne ord står hos testkunden: ret_<nøgle> på opgavens redskab (sådan Udgiv gemmer dem) → kundens egen side viser dem */
    var glSvar = JSON.stringify(KURSUS_SVAR);
    for (var ty of ['synlig', 'usynlig', 'vedantager', 'kontrol']) {
      var it = rdItem(ty), l = rdLek(ty); if (!it || !l) { fejl.push(ty + ': findes ikke til prøven af udgivne ord'); continue; }
      var gl = { a: it.ret_kn_senere, b: it.ret_ui_hvem, c: it.ret_ui_opgave, d: it.ret_kn_videre };
      var glEa = {}, eStd = []; if (ty === 'synlig') { eStd = ktEksempel2().p.map(function (x) { return x.t; }); eStd.forEach(function (t, i) { glEa[i] = it['ret_eks_a' + i]; if (i % 2 === 0) it['ret_eks_a' + i] = 'Prøveaktivitet' + i; }); }
      it.ret_kn_senere = 'Prøve senere ' + ty; it.ret_ui_hvem = 'Prøve hvem ' + ty; it.ret_ui_opgave = 'Prøveopgave'; it.ret_kn_videre = 'Prøve videre ' + ty;
      try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {}
      KURSUS_SVAR = JSON.parse(glSvar); try { var eks = kbuRdEksempel(); Object.keys(eks).forEach(function (k) { if (String(k) !== String(l.id)) KURSUS_SVAR[k] = eks[k]; }); } catch (e) {} delete KURSUS_SVAR[l.id];
      try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {}
      try { lekOevFortsaet(l.id); } catch (e) {} await V(900);
      var pl = document.getElementById('lekOevPlads'), kn1 = ren(((pl || {}).parentNode || {}).textContent);
      tjek(kn1.indexOf('Prøveopgave') > -1, ty + ': kundens forside viser ikke Idas udgivne »Opgave« (' + kn1.slice(0, 80) + ')');
      tjek(kn1.indexOf('Prøve videre ' + ty) > -1, ty + ': kundens forside viser ikke Idas udgivne »Videre«');
      var vb = [].find.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed, .lk-oev-kn button.roed'), function (x) { return !x.closest('#kbuOpg') && x.getBoundingClientRect().height > 0; }); if (vb) { vb.click(); await V(900); }
      var kn2 = ren(((document.getElementById('lekOevPlads') || {}).parentNode || {}).textContent);
      var refl = typeof m2Refl === 'function' && m2Refl(ty);   /* M2REFL (Ida 17/12): en ren refleksion har intet svar og derfor ingen »Hvem kan se dit svar« — M2REFL tjekker, at den er væk */
      tjek(refl ? kn2.indexOf('Prøve hvem ' + ty) < 0 : kn2.indexOf('Prøve hvem ' + ty) > -1, ty + ': side 2 hos kunden viser ikke Idas udgivne »Hvem kan se dit svar« (' + kn2.slice(0, 80) + ')');
      tjek(kn2.indexOf('Prøve senere ' + ty) > -1, ty + ': side 2 hos kunden viser ikke Idas udgivne »Jeg gør det senere«');
      if (ty === 'synlig') { var vb3 = [].find.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed, .lk-oev-kn button.roed'), function (x) { return !x.closest('#kbuOpg') && x.getBoundingClientRect().height > 0; }); if (vb3) { vb3.click(); await V(900); }
        var kn3 = ren(((document.querySelector('#lekOevPlads .kok-flise-eks') || {}).textContent));
        var lige = eStd.filter(function (t, i) { return i % 2 === 0 && eStd.every(function (u, j) { return j % 2 === 0 || u !== t; }); }), ulige = eStd.filter(function (t, i) { return i % 2 === 1; });
        tjek(eStd.length >= 10, 'synlig: eksempeldagen har kun ' + eStd.length + ' aktiviteter');
        tjek(/Prøveaktivitet\d/.test(kn3), 'synlig: eksempeldagen hos kunden viser ikke Idas udgivne aktiviteter (' + kn3.slice(0, 120) + ')');
        tjek(!lige.some(function (t) { return kn3.indexOf(t) > -1; }), 'synlig: eksempeldagen viser stadig kodens aktivitet, selv om Ida har rettet den');
        tjek(ulige.some(function (t) { return kn3.indexOf(t) > -1; }), 'synlig: en tom aktivitet viser ikke kodens ord'); }
      tjek(kn2.indexOf('Hvem kan se dit svar') < 0, ty + ': kodens »Hvem kan se dit svar« står stadig, selv om Ida har rettet det');
      /* D · LINJESKIFT (Ida 15/12): Idas tekst med Enter (\n) står med linjeskift hos testkunden efter Udgiv — hver tekst på kundens sider (ikke knapper og mærker) */
      var glR = {}; (RD_TEKST[ty] || []).forEach(function (e) { if (/^(kn|ui|f)_|^eks_a\d/.test(e[0]) || /^ph_/.test(e[0])) return; glR[e[0]] = it['ret_' + e[0]]; it['ret_' + e[0]] = 'Linje1 ' + e[0] + '\nLinje2 ' + e[0]; });
      try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {} try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {}
      KURSUS_SVAR = JSON.parse(glSvar); try { var eks2 = kbuRdEksempel(); Object.keys(eks2).forEach(function (k) { if (String(k) !== String(l.id)) KURSUS_SVAR[k] = eks2[k]; }); } catch (e) {} delete KURSUS_SVAR[l.id];
      try { lekOevFortsaet(l.id); } catch (e) {} await V(900);
      var set1 = {}, set2 = {};
      for (var s2 = 0; s2 < 9; s2++) { var plD = document.getElementById('lekOevPlads'); if (!plD) break; var rodD = plD.parentNode;
        (function () { var pos = {}, w = document.createTreeWalker(rodD, NodeFilter.SHOW_TEXT), x; while ((x = w.nextNode())) { var re = /Linje([12]) (\w+)/g, m; while ((m = re.exec(x.nodeValue))) { var r = document.createRange(); r.setStart(x, m.index); r.setEnd(x, m.index + 6); var b = r.getBoundingClientRect(); if (!b.height) continue; pos[m[2]] = pos[m[2]] || {}; pos[m[2]][m[1]] = b.top; } }
          Object.keys(pos).forEach(function (k) { if (pos[k]['1'] === undefined) return; set1[k] = 1; if (pos[k]['2'] !== undefined && pos[k]['2'] > pos[k]['1'] + 4) set2[k] = 1; }); })();   /* linje 2 står under linje 1 på skærmen */
        [].forEach.call(plD.querySelectorAll('textarea, input[type="text"]'), function (t) { if (!t.value) { t.value = 'Prøvetekst'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var vbD = [].find.call(document.querySelectorAll('.lk-oev-kn button.roed, .lk-oev-kn .lk-pil.roed'), function (x) { return x.getAttribute('data-ov') !== 'done' && x.getBoundingClientRect().height > 0 && !x.closest('#kbuOpg'); }); if (!vbD) break; vbD.click(); await V(800); }
      var fundne = Object.keys(set1); tjek(fundne.length > 0, ty + ': ingen af Idas tekster med linjeskift blev fundet hos kunden');
      fundne.forEach(function (k) { tjek(!!set2[k], ty + ': »' + k + '« står uden linjeskift hos kunden, selv om Ida trykkede Enter'); });
      Object.keys(glR).forEach(function (k) { if (glR[k] === undefined) delete it['ret_' + k]; else it['ret_' + k] = glR[k]; });
      /* Studio viser Idas ord i feltet */
      KBU.lekId = l.id; KBU.oev = null; KBU.wySide = 1; try { kbuOpgTegn(); } catch (e) {}
      [].forEach.call(document.querySelectorAll('#kbuOpg [data-felt^="ret_"]'), function (e) { var k = e.getAttribute('data-felt').slice(4), en = /Enter/.test(e.getAttribute('onkeydown') || ''); if (/^(kn|ui|f)_|^eks_a\d/.test(k)) tjek(en, ty + ': knappen/mærket »' + k + '« får linjeskift i Studio'); else { tjek(!en, ty + ': Enter giver ikke en ny linje i Studios felt »' + k + '«'); tjek(/pre/.test(getComputedStyle(e).whiteSpace), ty + ': Studios felt »' + k + '« viser ikke linjeskift'); } });
      var f = document.querySelector('#kbuOpg [data-felt="ret_kn_senere"]'); tjek(!!f && ren(f.textContent) === 'Prøve senere ' + ty, ty + ': Studios felt viser ikke Idas ord på »Jeg gør det senere«');
      if (ty === 'synlig') Object.keys(glEa).forEach(function (i) { it['ret_eks_a' + i] = glEa[i]; }); it.ret_kn_senere = gl.a; it.ret_ui_hvem = gl.b; it.ret_ui_opgave = gl.c; it.ret_kn_videre = gl.d; ['a', 'b', 'c', 'd'].forEach(function () {});
      ['ret_kn_senere', 'ret_ui_hvem', 'ret_ui_opgave', 'ret_kn_videre'].forEach(function (k) { if (it[k] === undefined) delete it[k]; });
    }
    /* E · OVERSKRIFT PR. SIDE (Ida 15/12): en udgivet overskrift står hos testkunden øverst til venstre på linje med »Hvem kan se dit svar«; tom = ingen overskrift og ingen plads; Studio har feltet på hver side */
    var gaaKunde = async function (l, fn) { try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {} try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {}
      KURSUS_SVAR = JSON.parse(glSvar); try { var e3 = kbuRdEksempel(); Object.keys(e3).forEach(function (k) { if (String(k) !== String(l.id)) KURSUS_SVAR[k] = e3[k]; }); } catch (e) {} delete KURSUS_SVAR[l.id];
      try { lekOevFortsaet(l.id); } catch (e) {} await V(900);
      for (var s3 = 0; s3 < 9; s3++) { var pl3 = document.getElementById('lekOevPlads'); if (!pl3) break; fn(pl3, s3);
        [].forEach.call(pl3.querySelectorAll('textarea, input[type="text"]'), function (t) { if (!t.value) { t.value = 'Prøvetekst'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var vb3 = [].find.call(document.querySelectorAll('.lk-oev-kn button.roed, .lk-oev-kn .lk-pil.roed'), function (x) { return x.getAttribute('data-ov') !== 'done' && x.getBoundingClientRect().height > 0 && !x.closest('#kbuOpg'); }); if (!vb3) break; vb3.click(); await V(800); } };
    for (var ty3 of ['synlig', 'aendre', 'usynlig', 'vedantager', 'kontrol']) {
      if (ty3 === 'aendre') ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen'].forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; });
      if (ty3 === 'vedantager') ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; });
      oevelserFlet();
      var it3 = rdItem(ty3), l3 = rdLek(ty3); if (!it3 || !l3) { fejl.push(ty3 + ': findes ikke til prøven af overskriften'); continue; }
      var gl3 = {}; for (var q = 1; q < 10; q++) { gl3[q] = it3['ret_ovs' + q]; it3['ret_ovs' + q] = 'Overskrift ' + q + ' ' + ty3; }
      var fundet = 0;
      await gaaKunde(l3, function (pl, s) { var o = pl.querySelectorAll('.rd-ovs'); tjek(o.length <= 1, ty3 + ' side ' + (s + 1) + ': mere end én overskrift');
        if (o.length) { fundet++; var hv = [].find.call(pl.querySelectorAll('.lsi-hvem-spm, .lsi-hvem'), function (e) { var r9 = e.getBoundingClientRect(); return r9.height > 0 && r9.width > 0; }), ro = o[0].getBoundingClientRect();
          tjek(/^Overskrift \d \w+$/.test(String(o[0].textContent).trim()), ty3 + ' side ' + (s + 1) + ': overskriften viser ikke Idas ord');
          tjek(ro.height > 0 && ro.width > 0, ty3 + ' side ' + (s + 1) + ': overskriften ses ikke');
          if (hv) { var rh = hv.getBoundingClientRect(); tjek(ro.left < rh.left && Math.abs((ro.top + ro.height / 2) - (rh.top + rh.height / 2)) < Math.max(30, ro.height), ty3 + ' side ' + (s + 1) + ': overskriften står ikke til venstre på linje med »Hvem kan se dit svar«'); } } });
      tjek(fundet > 0, ty3 + ': Idas udgivne overskrift står ikke hos testkunden');
      for (var q2 = 1; q2 < 10; q2++) { if (gl3[q2] === undefined) delete it3['ret_ovs' + q2]; else it3['ret_ovs' + q2] = gl3[q2]; }
      var tomme = 0; await gaaKunde(l3, function (pl) { tomme += pl.querySelectorAll('.rd-ovs').length; });
      tjek(tomme === 0, ty3 + ': en tom overskrift giver en tom overskrift hos kunden');
      KBU.lekId = l3.id; KBU.oev = null; var stF = 0;
      for (var w3 = 1; w3 < 14; w3++) { KBU.wySide = w3; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w3) break; var ks3 = document.querySelector('#kbuOpg .kw-kundeside'); if (!ks3 || ks3.querySelector('.lk-afrund')) continue;
        var harT = ks3.querySelector('.lsi-t:not(.rd-ovs)'), f3 = ks3.querySelectorAll('[data-felt^="ret_ovs"]'); if (ks3.querySelector('.lsi-e-rk') && !harT) { tjek(f3.length === 1, ty3 + ' Studio side ' + (w3 + 1) + ': intet overskriftsfelt'); stF++; } }
      tjek(stF > 0, ty3 + ': Studio har ingen sider med overskriftsfelt');
    }
    /* C · kun »…« i 2.3 (Le Chef for Ida 15/12): kodens tekst og Idas udgivne tekst vises begge uden ›…‹ — hos kunden og i Studio */
    tjek(!/[\u203a\u2039]/.test(M2T_BRUG.join(' ')), '2.3: kodens brugsvejledning har stadig ›…‹');
    var itS = rdItem('synlig'); if (itS) { var glB = itS.ret_brug; itS.ret_brug = 'Vælg ›Opret ny aktivitet‹ og ›Tilføj‹'; tjek(!/[\u203a\u2039]/.test(ktBrugHtml()), '2.3: kunden ser ›…‹ i Idas udgivne brugsvejledning'); tjek(rdRetV(itS, 'synlig', 'brug') === 'Vælg »Opret ny aktivitet« og »Tilføj«', '2.3: Studios felt viser ›…‹'); if (glB === undefined) delete itS.ret_brug; else itS.ret_brug = glB; }
    /* Modul 1 er uændret: ingen redskab = kodens ord */
    tjek(rdUiTekst('<b>Forrige</b>', { ovelse: [{ spm: 'x' }] }) === '<b>Forrige</b>', 'en opgave uden redskab (Modul 1) får byttet sine ord');
    KURSUS_SVAR = JSON.parse(glSvar); try { LEK_OEV = null; } catch (e) {}
    box.remove(); KBU.oev = null;
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  fejl.forEach(function (x) { console.log('SELE M2BLYANT FEJL ' + B + ': ' + x); });
  console.log(fejl.length ? 'SELE M2BLYANT FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek)' : 'SELE M2BLYANT OK ' + B + ' (' + n + ' tjek)');
})();
