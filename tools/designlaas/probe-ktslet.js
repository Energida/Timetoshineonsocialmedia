/* ALT KAN SLETTES I KONTOUDTOGET 2.3 (Ida 14/12: »jeg prøver nu at slette ting jeg har skrevet ind men det kan jeg ikke??? felterne bliver bare blå??? jeg skal kunne slette alt jeg skriver
   ind og fakisk skal jeg også kunne slette dage og tilføje nye dage« · »"Marker opgave som færdig"« · »tidspunkterne i selve fliserne … skal fjernes«). Kundens kalender (trin 3), 390 og 1440:
   fliserne kan ikke markeres blåt, flisen viser kun teksten, et tryk åbner flisen med skraldespanden, og skraldespanden sletter; en tømt tekst sletter; en dag kan fjernes og tilføjes;
   brugsvejledningen siger, hvordan man sletter; den røde knap hedder »Marker opgave som færdig«. Prøvedata i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    ll[0].titel = 'Det synlige forbrug'; ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === 'synlig'; }); }); if (!l) throw new Error('ingen lektion med synlig');
    var ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1), N = ovNoegle(l, ix);
    KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][N] = JSON.stringify({ dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Test', fra: 360, til: 420 }, { id: 'k2', d: d1, t: 'TEST A', fra: 480, til: 540 }, { id: 'k3', d: d2, t: 'QA MODUL 2', fra: 360, til: 420 }] });
    lekOevFortsaet(l.id); await V(1000); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(800);
    var svar = function () { try { return rdSvar('synlig'); } catch (e) { return {}; } }, har = function (id) { return (svar().p || []).some(function (p) { return String(p.id) === id; }); };
    var P = document.getElementById('lekOevPlads'), fl = function (id) { return P.querySelector('.kok-fl[data-id="' + id + '"]'); };
    if (!fl('k1')) { try { ktDagTlf(d1); } catch (e) {} await V(600); }   /* telefonen viser én dag ad gangen */
    if (!fl('k1')) throw new Error('kalenderen med fliser kom ikke frem');
    /* 1 · ingen blå markering og kun teksten i flisen */
    var cs = getComputedStyle(fl('k1')); if (!/none/.test(cs.userSelect || cs.webkitUserSelect)) fejl.push('fliserne kan markeres blåt (user-select ' + (cs.userSelect || cs.webkitUserSelect) + ')');
    var tlf = false; try { tlf = ktTlf(); } catch (e) {}
    var tid = fl('k1').querySelector('.kok-tid'); if (tid && tid.getBoundingClientRect().height > 0) fejl.push('flisen viser tidspunktet »' + tid.textContent + '«');
    if (!/^Test$/.test((fl('k1').querySelector('.kok-t') || {}).textContent || '')) fejl.push('flisens tekst er ikke kun aktiviteten');
    /* 2 · tryk åbner flisen — UDEN mikrofon, UDEN tidspunkt og UDEN skraldespand (Ida 14/12: »jeg vil ikke have, at man kan se mikrofonen i feltet. Jeg vil ikke have tidspunktet. Jeg vil ikke have skraldespanden«);
       computeren: Backspace/Delete i et tomt felt sletter; telefonen: swipe fra højre mod venstre sletter (låsen 13/12) */
    var tryk = function (el) { var r = el.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + 10, clientY: r.top + 8, pointerId: 1, button: 0, pointerType: 'mouse' }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); };
    tryk(fl('k1')); await V(500);
    var ret = P.querySelector('.kok-ret') || document.querySelector('#aktPop .kt-kort');   /* med aktivitetsvalget åbner et tryk kortet (Ida 14/12: »man kan ikke slette fliserne??«) */
    if (!ret) fejl.push('et tryk på flisen åbner den ikke');
    else { var syn = function (e) { return e && e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none'; };
      if ([].some.call(ret.querySelectorAll('.tale-knap, [class*="tale"], [aria-label*="ikrofon"], [aria-label*="Indtal"]'), syn)) fejl.push('den åbne aktivitet viser mikrofonen');
      if ([].some.call(ret.querySelectorAll('.kok-tid'), syn) || /\d{2}\.\d{2}\s*[–-]\s*\d{2}\.\d{2}/.test(ret.textContent)) fejl.push('den åbne aktivitet viser tidspunktet');
      if ([].some.call(ret.querySelectorAll('.kok-slet, [aria-label*="Slet"]'), syn)) fejl.push('den åbne aktivitet viser en skraldespand'); }
    if ([].some.call(P.querySelectorAll('.kok-tid'), function (e) { return e.getBoundingClientRect().height > 0; })) fejl.push('en flise viser tidspunktet');
    var slk = ret && [].find.call(ret.querySelectorAll('button'), function (b) { return /^Slet aktivitet$/.test(b.textContent.trim()); });
    if (document.querySelector('#aktPop .kt-kort')) { if (!slk) fejl.push('kortet har ingen »Slet aktivitet«'); else { slk.click(); await V(500); if (har('k1')) fejl.push('»Slet aktivitet« sletter ikke aktiviteten'); } }
    var f0 = document.getElementById('ktFelt'); if (f0) { f0.value = ''; f0.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true })); await V(500); if (har('k1')) fejl.push('Backspace i et tomt felt sletter ikke aktiviteten'); }
    if (tlf && fl('k3') === null) { try { ktDagTlf(d2); } catch (e) {} await V(500); }
    if (tlf) { var sw = fl('k3') || fl('k2'); if (sw) { var sid = sw.dataset.id, r0 = sw.getBoundingClientRect(), y = r0.top + r0.height / 2, o = function (x) { return { bubbles: true, clientX: x, clientY: y, pointerId: 2, button: 0, pointerType: 'touch' }; };
        sw.dispatchEvent(new PointerEvent('pointerdown', o(r0.right - 10))); for (var q = 1; q <= 6; q++) { sw.dispatchEvent(new PointerEvent('pointermove', o(r0.right - 10 - q * 25))); await V(16); } sw.dispatchEvent(new PointerEvent('pointerup', o(r0.right - 160))); await V(600);
        if (har(sid)) fejl.push('swipe til venstre sletter ikke aktiviteten på telefonen'); else if (sid === 'k3') { try { ktDagTlf(d1); } catch (e) {} await V(400); } } }
    /* 3 · tømt tekst sletter */
    if (fl('k2') && har('k2')) { tryk(fl('k2')); await V(500); var f = document.getElementById('ktFelt') || document.getElementById('aktFelt'); if (!f) fejl.push('feltet åbnede ikke ved tryk'); else { f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); if (document.querySelector('#aktPop .kt-kort')) aktTilfoej(); else ktGemAaben(false); await V(500); if (har('k2')) fejl.push('en tømt tekst sletter ikke aktiviteten'); } }
    /* 4 · en dag kan fjernes, og »Tilføj dag« findes */
    var w = window.confirm; window.confirm = function () { return true; };
    if (tlf) { try { ktDagTlf(d2); } catch (e) {} await V(400); }   /* Ida 14/12: »slet dag er slet ikke kundevenligt« — × på dagshovedet → »Slet dag« */
    var hx = [].find.call(document.querySelectorAll('#lekOevPlads .kok-dh'), function (h) { return (h.getAttribute('aria-label') || '') === rdDagNavn(d2) && h.querySelector('.kok-dx'); });
    if (!hx) fejl.push('dagshovedet har intet × at slette dagen med'); else { hx.querySelector('.kok-dx').click(); await V(400); var sdg = [].find.call(document.querySelectorAll('#aktPop button'), function (b) { return /^Slet dag$/.test(b.textContent.trim()); });
      if (!sdg) fejl.push('»Slet dag« kommer ikke frem ved tryk på ×'); else { sdg.click(); await V(500); if ((svar().dage || []).indexOf(d2) > -1) fejl.push('dagen blev ikke fjernet'); } }
    window.confirm = w;
    if (![].some.call(P.querySelectorAll('button'), function (b) { return /^Tilføj dag$/.test(b.textContent.trim()); })) fejl.push('»Tilføj dag« mangler');
    /* 5 · brugsvejledningen og den røde knap */
    var br = (P.querySelector('.kt-brug') || {}).textContent || '';
    if (br && !/Slet en aktivitet/.test(br)) fejl.push('brugsvejledningen siger ikke, hvordan man sletter');
    var roed = document.querySelector('.lk-oev-kn .lk-pil.roed[data-ov="done"]');
    if (!roed || roed.textContent.trim().replace(/\s+/g, ' ') !== 'Marker opgave som færdig') fejl.push('den røde knap hedder »' + (roed ? roed.textContent.trim() : 'ingen') + '«');
    /* 6 · ALT GEMMES AF SIG SELV, OG KNAPRÆKKEN STÅR SOM PÅ SIDE 1 (Le Chef 14/12 efter Idas lås: »Gem automatisk, når man skriver, trækker eller sletter … fjern ›Gem ændringer‹ og linjen ›Gem: Tryk på ›Gem ændringer‹‹« · »Mål side 1 på 390, og følg den«) */
    /* »Gem ændringer« er tilbage efter Idas nyere ord 14/12 (»jeg mangler gem ændringer som knap!«) — KTFLISE kræver den */
    if (M2T_BRUG.some(function (x) { return /Gem ændringer/.test(x); })) fejl.push('brugsvejledningen siger stadig »Gem ændringer«');
    KT_NY = { d: d1, fra: 900 }; KT_RET = ''; rdTegn(); await V(400);
    var nf = document.getElementById('ktFelt');
    if (!nf) fejl.push('et nyt skrivefelt kom ikke frem'); else { nf.value = 'Skrevet uden at gemme'; nf.dispatchEvent(new Event('input', { bubbles: true })); await V(1100);
      if (!(svar().p || []).some(function (p) { return p.t === 'Skrevet uden at gemme'; })) fejl.push('det, kunden skriver, gemmes ikke af sig selv');
      if (!document.getElementById('ktFelt')) fejl.push('skrivefeltet lukkede, mens kunden skrev');
      nf = document.getElementById('ktFelt'); if (nf) { nf.value = 'Skrevet videre'; nf.dispatchEvent(new Event('input', { bubbles: true })); await V(1100); var pp = (svar().p || []).filter(function (p) { return /^Skrevet/.test(p.t); }); if (pp.length !== 1 || pp[0].t !== 'Skrevet videre') fejl.push('at skrive videre gemmer ikke i samme aktivitet (' + pp.map(function (p) { return p.t; }).join(' | ') + ')'); } }
    try { ktGemAaben(true); } catch (e) {}
    var raekker = function () { var t = {}; [].forEach.call(document.querySelectorAll('.lk-oev-kn > *:not(.kn-lang)'), function (b) {   /* en lang rød knap står alene i fuld bredde (Le Chef 14/12); resten følger side 1 */ var r = b.getBoundingClientRect(); if (r.width) { var k = Math.round(r.top); t[k] = (t[k] || 0) + 1; } }); return Object.keys(t).sort(function (a, b) { return a - b; }).map(function (k) { return t[k]; }).join('+'); };   /* knapper pr. linje, fx »2+1« */
    var r3 = raekker(); ktTil(String(l.id), 1); await V(600); var r1 = raekker(); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(600);
    if (innerWidth < 768) { if (/[2-9]/.test(r3) || /[2-9]/.test(r1)) fejl.push('knaprækken har to knapper på samme linje (' + r3 + ' på kontoudtoget, ' + r1 + ' på side 1) — på telefonen står hver knap for sig i fuld bredde (Ida 14/12: »knapper på mobilen skal også altid være de brede og stå over hinanden«)'); }
    else if (/\+/.test(r3) || /\+/.test(r1)) fejl.push('knaprækken står på flere linjer (' + r3 + ' på kontoudtoget, ' + r1 + ' på side 1) — de små knapper skal stå på én linje, kun en lang rød knap står alene');
    /* 7 · DATOERNE UDEN VERSALER (Le Chef for Ida 14/12: »Lør 12 Dec«, ikke »LØR 12 DEC«) — i kontoudtoget og i eksemplet */
    var dn = [].filter.call(document.querySelectorAll('.kok-dh .uge-dn'), function (e) { return e.getBoundingClientRect().width > 0; });
    if (!dn.length) fejl.push('ingen datohoveder i kontoudtoget');
    dn.forEach(function (e) { var t = String(e.innerText || '').trim(); if (/^[A-ZÆØÅ]{2,}$/.test(t)) fejl.push('datohovedet »' + t + '« står med versaler'); });
    [].forEach.call(document.querySelectorAll('.kok-dh'), function (h) { if (!h.getBoundingClientRect().width) return; var u = h.querySelectorAll('.uge-dn'), md = u.length > 1 ? String(u[u.length - 1].innerText || '').trim() : ''; if (md && !/^(jan|feb|mar|apr|jun|jul|aug|sep|okt|nov|dec)\.$|^maj$/.test(md)) fejl.push('måneden i datohovedet står som »' + md + '« (Le Chef for Ida 14/12: dansk med småt, »dec.«)'); });
    ktTil(String(l.id), 2); await V(700);
    [].forEach.call(document.querySelectorAll('.kok-dh .uge-dn'), function (e) { if (!e.getBoundingClientRect().width) return; var t = String(e.innerText || '').trim(); if (/^[A-ZÆØÅ]{2,}$/.test(t)) fejl.push('eksemplets datohoved »' + t + '« står med versaler'); });
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE KTSLET FEJL ' + B + ': ' + x); });
  console.log('SELE KTSLET ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B);
})();
