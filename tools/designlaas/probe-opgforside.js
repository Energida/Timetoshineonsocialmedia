/* DEN RØDE FORSIDE PÅ ALLE OPGAVER (Ida 14/12: »jeg vil gerne have at forsiden på alle opgaver er røde fliser. Så den første flise skal bare være Opgave x (og jeg kan se du stadig skriver
   lektionsnummeret - det skal være opgave nummeret) og så skal der med hvid poppins stå opgavens navn og SÅ kommer man ind til beskrivelsen … Hvem kan se dit svar skal flyttes op så det altid står i højre hjørne«)
   + Le Chefs fund 14/12: datoerne uden versaler (»Man 30 Nov«, »Lør 12 Dec«), ingen klokkeslæt i eksemplets fliser, ingen »…« i eksemplets tekster, »Videre« aldrig alene på en linje.
   Som kunde på 390 og 1440, på HVER lektion med en opgave. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; if (x.id === '3-3') x.titel = 'Det synlige forbrug'; }); }); oevelserFlet();   /* testkopiens kursus: opgaverne flettes på titlen */
    /* forventningerne regnes her i prøven — ikke med appens egne funktioner */
    var FNR = {}, FI = 0; KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { if (!(Array.isArray(x.ovelse) && x.ovelse.length) || String(x.id) === '0-1' || mgErGentagelig(x.id)) return; FI++; FNR[x.id] = String(FI);   /* Ida 14/12: »Opgave 1 er jo Hvem er du? så tallene skal følge!!!« — fortløbende gennem hele forløbet, aldrig punktum */ }); });
    var FNAVN = function (x) { var nv = ren((((x && x.popup) || {}).oev || {}).navn); return nv || ren(lekVisTitel(x)); };
    /* nummeret må ikke afhænge af kundens adgang (fundet 14/12: kun Modul 2 åbent gav kontoudtoget »Opgave 1«): luk midlertidigt alle andre moduler end kontoudtogets og se, at nummeret står */
    try { var ksx = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === 'synlig'; }); }); if (ksx) { var gem = {}; KURSUS_LEKTIONER.forEach(function (x) { if (String(x.id).split('-')[0] !== String(ksx.id).split('-')[0]) { gem[x.id] = x.video; x.video = ''; } }); var gN = opgEtiket(ksx.id); KURSUS_LEKTIONER.forEach(function (x) { if (x.id in gem) x.video = gem[x.id]; }); tjek(gN === 'Opgave ' + FNR[ksx.id], 'med kun kontoudtogets modul åbent hedder det »' + gN + '« (skal være »Opgave ' + FNR[ksx.id] + '« — nummeret må ikke afhænge af adgang)'); } } catch (e) { tjek(false, 'adgangsprøven fejlede: ' + e.message); }
    var hv = KURSUS_LEKTIONER.find(function (x) { return /^Hvem er du\?$/.test(ren(x.titel)); }); tjek(!!hv && FNR[hv.id] === '1', '»Hvem er du?« er ikke Opgave 1 i prøvens egen optælling (' + (hv ? FNR[hv.id] : 'ingen') + ')');
    var alle = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x); } catch (e) { return false; } });
    tjek(alle.length > 0, 'ingen lektion med en opgave');
    for (var k = 0; k < alle.length; k++) {
      var l = alle[k], hvor = 'lektion ' + lekVisNr(l.id) + ': ';
      try { LEK_OEV = null; } catch (e) {} try { KT_TRIN = {}; } catch (e) {}
      lekOevFortsaet(l.id); await V(700);
      var f = document.querySelector('#lekOevPlads.lk-opg-forside, .lk-flise.lk-opg-forside');
      tjek(syn(f), hvor + 'ingen rød forside først');
      if (!syn(f)) continue;
      tjek(getComputedStyle(f).backgroundColor === 'rgb(252, 36, 4)', hvor + 'forsiden er ikke rød #FC2404 (' + getComputedStyle(f).backgroundColor + ')');
      var nr = f.querySelector('.lof-nr'), nv = f.querySelector('.lof-navn');
      tjek(nr && ren(nr.textContent) === 'Opgave ' + FNR[l.id], hvor + 'forsiden siger »' + (nr ? ren(nr.textContent) : '') + '« (skal være »Opgave ' + FNR[l.id] + '«)');
      tjek(nv && ren(nv.textContent) === FNAVN(l), hvor + 'opgavens navn står ikke på forsiden');
      /* LÅST 14/12 · DESIGN D (Ida: »LÅS D«) — målt præcist: */
      var tl = innerWidth < 900, fr0 = f.getBoundingClientRect(), fcs = getComputedStyle(f), st = f.querySelector('.lof-streg');
      var mm = function (v, skal, t, tol) { tjek(Math.abs(v - skal) <= (tol || 1), hvor + t + ' er ' + Math.round(v * 10) / 10 + ' (skal ' + skal + ')'); };
      mm(fr0.height, tl ? 400 : 440, 'forsidens højde'); mm(parseFloat(fcs.borderTopLeftRadius), 20, 'forsidens hjørneradius'); mm(parseFloat(fcs.paddingLeft), tl ? 30 : 64, 'forsidens indrykning');
      tjek(parseFloat(fcs.borderTopWidth) === 0 || fcs.borderTopColor === 'rgb(252, 36, 4)', hvor + 'forsiden har en kant'); tjek(/28px 56px/.test(fcs.boxShadow), hvor + 'forsiden mangler husets dybe skygge');
      if (nr) { var c1 = getComputedStyle(nr); tjek(c1.color === 'rgb(255, 255, 255)' && /Poppins/.test(c1.fontFamily) && c1.fontWeight === '500' && c1.textTransform === 'uppercase' && c1.letterSpacing === '3px', hvor + '»' + ren(nr.textContent) + '« er ikke hvid Poppins 500, versaler, 3 px spatiering'); mm(parseFloat(c1.fontSize), tl ? 12 : 14, '»Opgave«-linjens skrift'); }
      if (nv) { var c2 = getComputedStyle(nv); tjek(c2.color === 'rgb(255, 255, 255)' && /Didot/.test(c2.fontFamily) && c2.fontWeight === '400' && c2.textTransform === 'none', hvor + 'titlen er ikke hvid Didot 400 uden versaler'); mm(parseFloat(c2.fontSize), tl ? 34 : 56, 'titlens skrift (Ida 14/12: »ALT for stort«)'); tjek(parseFloat(c2.fontSize) <= (tl ? 34 : 56) + 0.5, hvor + 'titlen er større end ' + (tl ? 34 : 56) + ' px'); mm(parseFloat(c2.lineHeight) / parseFloat(c2.fontSize), 1.05, 'titlens linjehøjde', .01);
        var nvt = ren(nv.innerText), skr = FNAVN(l); tjek(c2.fontVariant === 'normal' && (!/[a-zæøå]/.test(skr) || nvt === skr), hvor + 'titlen står med versaler: »' + nvt + '« (skal stå, som den er skrevet: »' + skr + '«)'); mm(parseFloat(c2.letterSpacing), -0.5, 'titlens spatiering', .05);
        var ord = String(nv.textContent).trim().split(/\s+/); var rg = document.createRange(); rg.selectNodeContents(nv); var lin = {}; [].forEach.call(rg.getClientRects(), function (q) { lin[Math.round(q.top)] = 1; }); tjek(Object.keys(lin).length <= ord.length, hvor + 'titlen er delt midt i et ord'); }
      tjek(!!st && getComputedStyle(st).backgroundColor === 'rgb(255, 255, 255)', hvor + 'den hvide skillestreg mangler');
      if (st && nr && nv) { var sr = st.getBoundingClientRect(); mm(sr.height, 1, 'stregens tykkelse', .5); tjek(sr.width <= 520.5 && sr.width >= Math.min(520, fr0.width - 2 * (tl ? 30 : 64)) - 1, hvor + 'stregen er ' + Math.round(sr.width) + ' px bred (fuld bredde, højst 520)');
        mm(sr.top - nr.getBoundingClientRect().bottom, tl ? 16 : 22, 'luften over stregen'); mm(nv.getBoundingClientRect().top - sr.bottom, tl ? 18 : 26, 'luften under stregen');
        var top0 = nr.getBoundingClientRect().top, bund0 = nv.getBoundingClientRect().bottom; mm((top0 + bund0) / 2 - (fr0.top + fr0.height / 2), 0, 'indholdets lodrette midte (forskel)', 3);
        mm(nr.getBoundingClientRect().left - fr0.left, tl ? 30 : 64, '»Opgave«-linjens venstre kant'); }
      var bt = ren(document.body.innerText); var pk = bt.match(/(Opgave|opgaven|øvelsen|Øvelse)[^.\n]{0,20}?\b\d+\.\d+/); tjek(!pk, hvor + 'der står et nummer med punktum ved en opgave: »' + (pk ? pk[0] : '') + '«');
      var hj = function (fl, t) { var h = fl.querySelector('.lsi-hvem'), fr = fl.getBoundingClientRect(); tjek(syn(h), hvor + t + ': »Kun dig« mangler'); if (!syn(h)) return; var r = h.getBoundingClientRect(), sp = fl.querySelector('.lsi-hvem-spm');
        tjek(fr.right - r.right < 80 && r.top - fr.top < 110, hvor + t + ': »Hvem kan se dit svar« står ikke i højre hjørne (' + Math.round(fr.right - r.right) + '/' + Math.round(r.top - fr.top) + ' px)');
        var spr = syn(sp) && sp.getBoundingClientRect(), paaLinje = spr && Math.abs(spr.top + spr.height / 2 - (r.top + r.height / 2)) < 6, lige_over = spr && innerWidth < 900 && t !== 'forsiden' && spr.bottom <= r.top + 2 && Math.abs(spr.right - r.right) < 4;   /* 14/12: på telefonen står teksten lige over mærket, så begge bliver i hjørnet ved siden af overskriften */
        tjek(paaLinje || lige_over, hvor + t + ': »Hvem kan se dit svar« står hverken på linje med mærket eller lige over det'); };
      tjek(!syn(f.querySelector('.lsi-hvem')) && !syn(f.querySelector('.lsi-hvem-spm')), hvor + 'forsiden viser »Hvem kan se dit svar« (skal først stå på næste side)');   /* Ida 14/12 */
      var kn = function (t) { var b = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil'), syn); if (b.length < 2) return; var vi = b[b.length - 1]; if (/kn-lang/.test(vi.className)) return;
        var paa = b.filter(function (x) { return Math.abs(x.getBoundingClientRect().top - vi.getBoundingClientRect().top) < 4; }).length; if (innerWidth < 768) tjek(paa === 1, hvor + t + ': »' + ren(vi.textContent) + '« deler linje med en anden knap (Ida 14/12: på telefonen står knapperne brede og over hinanden)'); else tjek(paa > 1, hvor + t + ': »' + ren(vi.textContent) + '« står alene på sin linje'); };
      kn('forsiden');
      var vb = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed'), syn).pop(); if (vb) vb.click(); await V(600);
      var s2 = document.querySelector('.lk-flise.lk-oev');
      tjek(syn(s2) && !s2.classList.contains('lk-opg-forside'), hvor + 'Videre fører ikke til beskrivelsen');
      if (syn(s2)) { (function () {   /* Ida 14/12: »Flyt titlen … op ovenover skillelinjen, og sørg for, at hvem kan se dit svar, kun dig, altid står helt oppe i højre hjørne« */
          var ti = s2.querySelector(':scope > .lsi-t'), hv = s2.querySelector('.lsi-hvem'), fr2 = s2.getBoundingClientRect(); if (!syn(ti)) return;
          var efter = ti.nextElementSibling, tr = ti.getBoundingClientRect(), stY = efter ? efter.getBoundingClientRect().top : 0, bt = efter ? parseFloat(getComputedStyle(efter).borderTopWidth) : 0;
          tjek(!!efter && bt >= 1, hvor + 'beskrivelsen: der er ingen skillestreg under overskriften');
          tjek(tr.bottom <= stY + 1, hvor + 'beskrivelsen: overskriften står ikke over skillestregen');
          if (syn(hv)) { var hr = hv.getBoundingClientRect(), sp = s2.querySelector('.lsi-hvem-spm'), top = Math.min(hr.top, syn(sp) ? sp.getBoundingClientRect().top : hr.top);
            tjek(hr.bottom <= stY + 1, hvor + 'beskrivelsen: »Kun dig« står under skillestregen');
            tjek(Math.abs(top - tr.top) <= 12, hvor + 'beskrivelsen: »Hvem kan se dit svar« flugter ikke med overskriftens første linje (' + Math.round(top - tr.top) + ' px)');
            tjek(hr.left > tr.left + 40, hvor + 'beskrivelsen: »Kun dig« står ikke til højre for overskriften'); } })();
        if (([].some.call(s2.querySelectorAll('textarea, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), select, .kok-tilfoej, .kok-dag[onclick*="ktKlikDag("], [onclick*="k24Aabn("]'), syn)) || typeof hvemSvarSync !== 'function') hj(s2, 'beskrivelsen');   /* HVEMSVAR (Ida 15/12): »Kun dig« kun, hvor der er et svar */ var et = [].filter.call(s2.querySelectorAll('.lsi-e-rk > span:not(.lsi-hvem-spm):not(.lsi-hvem)'), syn); tjek(et.length === 0, hvor + 'beskrivelsen har stadig etiketten »' + (et[0] ? ren(et[0].textContent) : '') + '«'); kn('beskrivelsen'); }
    }
    /* kontoudtoget (2.3): eksemplet og datoerne */
    var ks = null; try { ks = rdLek('synlig'); } catch (e) {} tjek(!!ks, 'kontoudtogets lektion findes ikke');
    if (ks) { try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(ks.id); await V(600); var vb2 = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed'), syn).pop(); if (vb2 && document.querySelector('.lk-opg-forside')) vb2.click(); await V(400); try { ktTil(String(ks.id), 2); } catch (e) {} await V(900);
      var dn = [].filter.call(document.querySelectorAll('.kok-dh .uge-dn'), syn); tjek(dn.length > 0, 'eksemplet: ingen datohoveder');
      dn.forEach(function (e) { var t = ren(e.innerText); tjek(!/^[A-ZÆØÅ]{2,}$/.test(t) && getComputedStyle(e).textTransform === 'none', 'datohovedet »' + t + '« står med versaler'); });
      var tid = [].filter.call(document.querySelectorAll('.kok-flise-eks .kok-fl .kok-tid'), syn); tjek(tid.length === 0, 'eksemplets fliser viser klokkeslæt (' + tid.length + ')');
      [].forEach.call(document.querySelectorAll('.kok-flise-eks .kok-fl'), function (fl) { [].forEach.call(fl.querySelectorAll('*'), function (e) { if (!syn(e) || e.children.length) return; var cs = getComputedStyle(e);
        tjek(!(cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) && !/…$/.test(ren(e.textContent)), 'eksemplets tekst »' + ren(fl.textContent) + '« er skåret af med »…«'); }); });
      try { ktTil(String(ks.id), 3); } catch (e) {} await V(800);
      var dn3 = [].filter.call(document.querySelectorAll('.kok-dh .uge-dn'), syn); dn3.forEach(function (e) { var t = ren(e.innerText); tjek(!/^[A-ZÆØÅ]{2,}$/.test(t), 'kontoudtogets datohoved »' + t + '« står med versaler'); }); }
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE OPGFORSIDE FEJL ' + B + ': ' + x); });
  console.log('SELE OPGFORSIDE ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + ' (' + n + ' tjek)');
})();
