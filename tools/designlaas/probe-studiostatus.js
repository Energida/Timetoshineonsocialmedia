/* STUDIOSTATUS (Ida 17/12: »det er forvirrende for mig at jeg i energida studio i modul 7 fx ser 7 lektioner udgivet når der ikke er optaget noget... og de flueben der skal også fjernes fra studio i menufliserne«).
   Backstage › Energida Studio i to spalter. Prøvedata som live: Modul 7 med syv lektioner, alle lagt ud hos kunden (LEK_PUB), ingen optaget (intet video_link).
   A · Modul 7 uden optag: »0 af 7 optaget« og 0 %, ingen flueben/cirkel/lås på fliserne, hver lektion siger »Ikke optaget«, ingen siger »Udgivet«
   B · en optaget lektion (video_link, samme kilde som fanen Optag) tæller med: »1 af 7 optaget«, og den lektion siger »Optaget«
   C · alle moduler: hvert modul i Studio har tælleren »x af N optaget« og ingen flueben. Kun visningen; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var q = function (s) { return document.querySelector(s); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} window.klipHent = async function () {}; try { klipHent = window.klipHent; } catch (e) {}
    window.lekKladdeHent = async function () {}; try { lekKladdeHent = window.lekKladdeHent; } catch (e) {}
    var M7 = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { id: 'zs7' + i, titel: '7.' + (i + 1) + ' · Lektion ' + (i + 1), modul: 'Modul 8 · Contentmodellen', status: 'Manus godkendt', manus_tekst: 'M', sort_nr: i + 1, video_link: '' }; });
    var M3 = [0, 1, 2].map(function (i) { return { id: 'zs3' + i, titel: '2.' + (i + 1) + ' · Energi ' + (i + 1), modul: 'Modul 3 · Energibanken', status: 'Manus godkendt', manus_tekst: 'M', sort_nr: i + 1, video_link: i === 0 ? 'https://vimeo.com/1' : '' }; });
    KLIP_OPGAVER = M7.concat(M3);
    try { visDashSide('klip'); } catch (e) {} await V(1200); KLIP_ER_IDA = true; try { PROD_LISTE = (PROD_LISTE || []).concat([{ id: 'zsy', navn: 'Y' }]); } catch (e) {}
    window.bf3ProdModuler = function () { return new Set(['Modul 8', 'Modul 3']); }; try { bf3ProdModuler = window.bf3ProdModuler; } catch (e) {}
    window.klipLekIdFor = function (o) { return o && /^zs/.test(o.id) ? 'l-' + o.id : null; }; try { klipLekIdFor = window.klipLekIdFor; } catch (e) {}
    LEK_PUB = {}; KLIP_OPGAVER.forEach(function (o) { LEK_PUB['l-' + o.id] = { id: 'l-' + o.id, titel: o.titel }; }); LEK_KLADDE_HENTET = true;
    try { STUDIO_TOSP = true; } catch (e) {}
    BF3_PROD_VALGT = 'zsy'; klipVisningSaet('moduler'); await V(500);
    var aabn = async function (k) { BF3_LEK_AABEN = null; window.__MS2_MOD = false; try { BF3_TOSP_TLF = false; } catch (e) {} bf3ModulAabn(k); await V(1100); };
    var fliser = function (pre) { return [].filter.call(document.querySelectorAll('div.ms2-fl.ms2-lek'), function (e) { return (e.getAttribute('data-vid') || '').indexOf(pre) === 0; }); };
    var tegn = function (e) { return e.querySelector('.ms2-c, .lks-tom, .lks-laas'); };
    /* A */
    await aabn('Modul 8');
    var top = ren((q('.ms2-top span') || {}).textContent), pctT = ren((q('.ms2-top b') || {}).textContent), f7 = fliser('zs7');
    tjek(f7.length === 7, 'A: Modul 7 viser ' + f7.length + ' lektioner, ikke 7');
    tjek(/^0 af 7 optaget$/.test(top), 'A: Modul 7 uden optag viser »' + top + '« — ikke »0 af 7 optaget«');
    tjek(!/udgivet/i.test(top), 'A: fremdriften tæller udgivne lektioner (' + top + ')');
    tjek(pctT === '0 %', 'A: fremdriften står ikke på 0 % (' + pctT + ')');
    tjek(!f7.some(tegn), 'A: lektionsfliserne har stadig flueben/cirkel (' + f7.filter(tegn).length + ' af ' + f7.length + ')');
    tjek(f7.every(function (e) { return ren((e.querySelector('.ms2-st') || {}).textContent) === 'Ikke optaget'; }), 'A: ikke alle lektioner siger »Ikke optaget«');
    tjek(!f7.some(function (e) { return /Udgivet/.test(ren(e.textContent)); }), 'A: en lektion uden optag siger »Udgivet«');
    /* B */
    M7[2].video_link = 'https://vimeo.com/2'; await aabn('Modul 8');
    top = ren((q('.ms2-top span') || {}).textContent); f7 = fliser('zs7');
    tjek(/^1 af 7 optaget$/.test(top), 'B: en optaget lektion tæller ikke med (»' + top + '«)');
    var f2 = f7.filter(function (e) { return e.getAttribute('data-vid') === 'zs72'; })[0];
    var st2 = f2 ? ren((f2.querySelector('.ms2-st') || {}).textContent) : ''; tjek(st2 === 'Optaget', 'B: den optagne lektion siger ikke »Optaget« (' + st2 + ')');
    tjek(!f7.some(tegn), 'B: en optaget lektion fik flueben');
    M7[2].video_link = '';
    /* C · alle moduler */
    var mods = {}; KLIP_OPGAVER.forEach(function (o) { mods[klipModulGruppe(o.modul)] = 1; });
    for (var k in mods) {
      await aabn(k);
      var t = ren((q('.ms2-top span') || {}).textContent), fl = [].slice.call(document.querySelectorAll('div.ms2-fl.ms2-lek'));
      tjek(/^\d+ af \d+ optaget$/.test(t), 'C: ' + k + ' har ikke tælleren »x af N optaget« (' + t + ')');
      var flT = fl.filter(tegn); tjek(fl.length > 0 && !flT.length, 'C: ' + k + ' har flueben på lektionsfliserne (' + flT.length + ' af ' + fl.length + ': ' + flT.map(function (e) { return (e.getAttribute('data-vid') || '?') + '/' + (tegn(e).className || ''); }).slice(0, 3).join(', ') + ')');
    }
    var tur = [].slice.call(document.querySelectorAll('div.ms2-fl.tur-st-rk')); tjek(!tur.some(tegn), 'C: rundvisningens fliser i Studio har flueben (' + tur.filter(tegn).length + ' af ' + tur.length + ')');
    var t3 = (await aabn('Modul 3'), ren((q('.ms2-top span') || {}).textContent));
    tjek(/^1 af 3 optaget$/.test(t3), 'C: Modul 2 (1 af 3 optaget) viser »' + t3 + '«');
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'siden ruller vandret (' + document.documentElement.scrollWidth + ')');
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE STUDIOSTATUS FEJL ' + B + ': ' + f); });
  console.log(fejl.length ? 'SELE STUDIOSTATUS FEJL ' + B + ': ' + fejl.length + ' fund af ' + n + ' tjek' : 'SELE STUDIOSTATUS OK ' + B + ': Studio tæller optagne lektioner (0 af 7 uden optag), ingen flueben, »Optaget«/»Ikke optaget« i alle moduler (' + n + ' tjek)');
})();
