/* OPGTITEL (Ida 15/12 via Le Chef, 2.7 på live 3712: menuen »Opgave 13 · Undersøg én konkret tanke«, opgavens forside »Opgave 13 · Er jeg fair over for mig selv?« —
   »det må simpelthen ikke være muligt at en opgavetitel ikke er sync i både menu og på selve opgaven« · »sørg for at jeg i energida studio kun kan rette det et sted så det aldrig kan gå galt OG sørg for det altid synkroniserer!!«):
   A · HVER opgave i ALLE moduler: titlen i menuen (én post) = titlen på opgavens røde forside — uden og med Idas navn fra Studio
   B · kunden: 2.7 åbnet som kunden ser den — menuens post og forsidens titel er ens
   C · Studio: hvert sted, titlen har blyant, skriver til det samme felt (popup.oev.navn); D · nummeret står på linje med »Opgave« i Studio; en rettelse + Udgiv (databasen er en attrap, intet gemmes) står med det samme i menuen OG på forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) {} } catch (e) {} }, 50);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var tx = function (h, sel) { var d = document.createElement('div'); d.innerHTML = h; var e = d.querySelector(sel); return e ? ren(e.textContent) : null; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; });
    var A = function (hvor) { var ant = 0;
      KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x) && !mgErGentagelig(x.id); } catch (e) { return false; } }).forEach(function (l) {
        var h = ''; try { h = lksOevHtml(l, false, ''); } catch (e) { tjek(false, hvor + ' ' + lekVisNr(l.id) + ': menuen kunne ikke tegnes (' + e.message + ')'); return; }
        var d = document.createElement('div'); d.innerHTML = h; var poster = d.querySelectorAll('.lks-opg'); if (!poster.length) return; ant++;   /* en opgave med flere sider har én post pr. side: den første post er opgavens titel */
        var menuT = ren(poster[0].querySelector('.lks-ln').textContent), forT = tx(lekOevForside(l).ind, '.lof-navn');
        tjek(menuT && menuT === forT, hvor + ' ' + (opgEtiket(l.id) || lekVisNr(l.id)) + ' (lektion ' + lekVisNr(l.id) + '): menuen »' + menuT + '« · opgaven »' + forT + '«'); });
      tjek(ant >= 6, hvor + ': kun ' + ant + ' opgaver i menuen'); };
    A('uden navn');
    ll.slice(0, 6).forEach(function (x, k) { x.popup = Object.assign({}, x.popup || {}, { oev: Object.assign({}, (x.popup || {}).oev || {}, { navn: k % 2 ? 'Prøvenavn ' + k : '' }) }); });
    A('med navn');
    var M2 = [['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen'], ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?']];
    ll.forEach(function (x) { if (x.popup && x.popup.oev) x.popup.oev.navn = ''; });
    M2.forEach(function (TT, r) { TT.forEach(function (t, i) { ll[i].titel = t; }); oevelserFlet(); A('Modul 2 runde ' + (r + 1)); });
    /* B · kunden: 2.7 (Er jeg fair over for mig selv?) som kunden ser den */
    var l7 = KURSUS_LEKTIONER.find(function (x) { return (x.ovelse || []).some(function (q) { return q && q.type === 'vedantager'; }); }); tjek(!!l7, '2.7 findes ikke på prøvefladen');
    if (l7) {
      var kunde = async function (hvor) { try { LEK_OEV = null; OVELSE = null; RD_SIDE = {}; } catch (e) {} visLektion(l7.id); await V(800); lekOevFortsaet(l7.id); await V(900);
        var f = document.querySelector('#lekOevPlads .lof-navn'), mp = [].filter.call(document.querySelectorAll('.lks-opg[data-opg-id="' + l7.id + '"] .lks-ln'), function (e) { return true; });
        tjek(!!f, hvor + ': 2.7s forside med titlen står ikke hos kunden');
        tjek(mp.length >= 1, hvor + ': 2.7 står ikke i menuen hos kunden');
        mp.forEach(function (m) { tjek(f && ren(m.textContent) === ren(f.textContent), hvor + ': 2.7 hos kunden — menuen »' + ren(m.textContent) + '« · opgaven »' + (f ? ren(f.textContent) : '') + '«'); });
        return f ? ren(f.textContent) : ''; };
      await kunde('kunden');
      /* C · Studio: ét felt, Udgiv, med det samme begge steder */
      var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
      KBU.lekId = l7.id; KBU.oev = null; KBU.pop = null; KBU.pub = { popup: JSON.parse(JSON.stringify(l7.popup || {})) }; var felter = [];
      for (var w = 0; w < 14; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w) break;
        [].forEach.call(document.querySelectorAll('#kbuOpg [contenteditable="true"]'), function (e) { var t = ren(e.textContent) || ren(e.getAttribute('data-ph')); if (t && t === opgTitel(l7)) felter.push({ side: w + 1, blur: e.getAttribute('onblur') || '', felt: e.getAttribute('data-felt') || '' }); }); }
      tjek(felter.length >= 1, 'Studio: titlen »' + opgTitel(l7) + '« har ingen blyant');
      var andre = felter.filter(function (f) { return !/kbuOevMeta\(this,'navn'\)/.test(f.blur); });
      tjek(felter.some(function (f) { return /kbuOevMeta\(this,'navn'\)/.test(f.blur); }), 'Studio: titlen har ikke feltet »Opgavens navn«');
      andre.forEach(function (f) { tjek(false, 'Studio side ' + f.side + ': titlen kan også rettes i et andet felt (' + (f.felt || f.blur.slice(0, 40)) + ') — den skal kun kunne rettes ét sted'); });
      KBU.wySide = 0; kbuOpgTegn(); var nf = document.querySelector('#kbuOpg [aria-label="Opgavens navn"]');
      tjek(!!nf, 'Studio: feltet »Opgavens navn« findes ikke på opgavens forside');
      /* D · nummeret står på linje med ordet »Opgave« i Studio, som hos kunden */
      var ln = document.querySelector('#kbuOpg .lof-nr'); if (ln) { box.style.opacity = '1'; var r = document.createRange(); r.selectNodeContents(ln); var lin = {}; [].forEach.call(r.getClientRects(), function (q) { if (q.width > 1 && q.height > 1) lin[Math.round(q.top / 4)] = 1; }); box.style.opacity = '0';
        tjek(Object.keys(lin).length === 1, 'Studio: »' + ren(ln.textContent) + '« står på ' + Object.keys(lin).length + ' linjer på opgavens forside — nummeret skal stå på linje med ordet'); }
      /* UDGIVOPG (18/12): attrappen svarer med det, der er skrevet til den (som en rigtig base), så Udgivs tilbagelæsning kan bekræfte det — forventningen herunder er uændret */
      var skrevet = { id: l7.id, lektion_id: l7.id }, res = { data: [skrevet], error: null };
      var P = function () { var f = function () {}; return new Proxy(f, { get: function (t, k) { if (k === 'then') return function (r) { r(res); }; if (k === 'data') return res.data; if (k === 'error') return null; if (k === 'update') return function (x) { try { Object.keys(x || {}).forEach(function (q) { skrevet[q] = JSON.parse(JSON.stringify(x[q])); }); } catch (e) {} return P(); }; return P(); }, apply: function () { return P(); } }); };
      var glSb = sb; sb = P(); var glK = KLIP_OPGAVER, glB = KLIP_BRIEF_ID;
      try {
        if (nf) { nf.textContent = 'Prøvetitel fra Studio'; kbuOevMeta(nf, 'navn'); }
        KLIP_OPGAVER = (KLIP_OPGAVER || []).concat([{ id: 'zzopg', titel: lekVisNr(l7.id) + ' · ' + l7.titel }]); KLIP_BRIEF_ID = 'zzopg'; KBU.filKladde = KBU.filKladde || []; KBU.slet = KBU.slet || []; KBU.filPub = KBU.filPub || [];
        try { await kbuUdgiv(); } catch (e) {}
      } finally { sb = glSb; KLIP_OPGAVER = glK; KLIP_BRIEF_ID = glB; box.remove(); }
      var efter = await kunde('efter Udgiv');
      tjek(efter === 'Prøvetitel fra Studio', 'efter Udgiv: opgaven viser ikke den nye titel med det samme (»' + efter + '« · Studio stod på ' + window.__OT_LEK + ' · 2.7 = ' + l7.id + ' · navn i kladden: ' + JSON.stringify(((KBU.pop || {}).oev || {}).navn) + ')');
    }
    ll.forEach(function (x, k) { x.titel = glT[k]; });
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE OPGTITEL FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 12).map(function (f) { return 'SELE OPGTITEL FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE OPGTITEL OK ' + B + ' (' + n + ' tjek)');
})();
