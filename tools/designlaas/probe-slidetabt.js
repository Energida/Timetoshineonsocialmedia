/* SLIDETABT (REN FEJL 30/12, Ida via Chef: »fejl når jeg prøver at oprette karrussel i acorns?« — seks billeder uden tekst, nr. 5 og 6 kom ikke ind, briefen hoppede tilbage til tre slides).
   Opdigtet karrusel i en opdigtet base i siden (sb er byttet ud med en lille tabel; intet når den rigtige base). Appens egne funktioner: briefSlideNy, briefSlideSlet, briefSlideFlyt,
   saveBrief (ideUpdate → ideBriefFlet), openBriefSide. Seks billeder uden tekst ét ad gangen og alle på én gang; genindlæs; slet og flyt uden tekst; to enheder; et billede uden for slides. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var S = function (k) { var a = []; for (var i = 0; i < k; i++) a.push(''); return a; };
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  var DB = {}, sb0 = sb, I0 = IDEER;
  var bygger = function (tab) { var q = { tab: tab, op: 'select', id: null, patch: null };
    var svar = function () { if (tab !== 'content_ideer') return { data: [], error: null };
      if (q.op === 'update') { var r = DB[q.id]; if (!r) return { data: [], error: null }; Object.keys(q.patch || {}).forEach(function (k) { r[k] = kopi(q.patch[k]); }); return { data: [kopi(r)], error: null }; }
      if (q.id) { var x = DB[q.id]; return q.en ? { data: x ? kopi(x) : null, error: null } : { data: x ? [kopi(x)] : [], error: null }; }
      return { data: Object.keys(DB).map(function (k) { return kopi(DB[k]); }), error: null }; };
    var o = { select: function () { return o; }, eq: function (k, v) { if (k === 'id') q.id = v; return o; }, neq: function () { return o; }, in: function () { return o; }, is: function () { return o; }, gte: function () { return o; }, lte: function () { return o; }, order: function () { return o; }, limit: function () { return o; }, range: function () { return o; }, match: function () { return o; }, filter: function () { return o; }, or: function () { return o; },
      update: function (p) { q.op = 'update'; q.patch = p; return o; }, insert: function () { q.op = 'insert'; return o; }, upsert: function () { q.op = 'upsert'; return o; }, delete: function () { q.op = 'delete'; return o; },
      maybeSingle: function () { q.en = 1; return o; }, single: function () { q.en = 1; return o; }, then: function (a, b) { return Promise.resolve(svar()).then(a, b); } };
    return o; };
  var falsk = { from: bygger, rpc: function () { return Promise.resolve({ data: null, error: null }); }, storage: { from: function () { return { upload: function () { return Promise.resolve({ data: {}, error: null }); }, createSignedUrl: function () { return Promise.resolve({ data: { signedUrl: '' }, error: null }); }, getPublicUrl: function () { return { data: { publicUrl: '' } }; }, remove: function () { return Promise.resolve({ data: [], error: null }); } }; } },
    auth: sb0 && sb0.auth, channel: function () { var c = { on: function () { return c; }, subscribe: function () { return c; }, unsubscribe: function () {} }; return c; }, removeChannel: function () {} };
  var ny = function (id, brief) { DB[id] = { id: id, kode: currentKode, titel: 'Prøvekarrusel ' + id, type: 'Karrusel', status: 'Brief i gang', soejle: 'Produkt', dato: null, brief: brief };
    IDEER = IDEER.filter(function (x) { return x.id !== id; }).concat([kopi(DB[id])]); };
  var aabn = async function (id) { try { closeBriefSide && closeBriefSide(); } catch (e) {} await V(150); IDEER = IDEER.filter(function (x) { return x.id !== id; }).concat([kopi(DB[id])]); try { window.IDE_BASE[id] = kopi(DB[id].brief); } catch (e) {} openBriefSide(id); await V(700); };
  var gem = async function () { try { await saveBrief(true); } catch (e) { info.push('saveBrief: ' + e.message); } await V(200); };
  var foto = function (i) { BRIEF_STATE.cvFotos = Object.assign({}, BRIEF_STATE.cvFotos || {}); BRIEF_STATE.cvFotos[String(i)] = 'proeve/slide' + i + '.jpg'; };
  var antal = function (id) { var b = (DB[id] || {}).brief || {}; return (b.slides || []).length; };
  var hent = function () { try { return cvSlideIdx().length; } catch (e) { return -1; } };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200); try { if (document.getElementById('dagensKort')) { dagensKortLuk(); await V(300); } } catch (e) {}
    sb = falsk;
    tjek(ideerShared(), 'opsætning: ideerShared() er falsk, så fletningen køres ikke');
    /* A: seks billeder uden tekst, ét ad gangen (gem efter hvert) */
    ny('stA', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stA');
    for (var i = 0; i < 6; i++) { if (i >= BRIEF_STATE.slides.length) briefSlideNy(); foto(i); await gem(); }
    tjek(antal('stA') === 6, 'ét ad gangen: basen har ' + antal('stA') + ' slides efter seks billeder uden tekst (skal være 6)');
    await aabn('stA');
    tjek((BRIEF_STATE.slides || []).length === 6, 'ét ad gangen, genindlæst: briefen viser ' + (BRIEF_STATE.slides || []).length + ' slides (skal være 6)');
    tjek(kvSlides().length === 6, 'ét ad gangen, genindlæst: skrivesidens karrusel har ' + kvSlides().length + ' pladser (skal være 6)');
    tjek(hent() === 6, 'ét ad gangen, genindlæst: »Hent alle billeder« og Post tæller ' + hent() + ' billeder (skal være 6)');
    /* B: alle seks på én gang */
    ny('stB', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stB');
    briefSlideNy(); briefSlideNy(); briefSlideNy(); for (var j = 0; j < 6; j++) foto(j); await gem();
    tjek(antal('stB') === 6, 'alle på én gang: basen har ' + antal('stB') + ' slides (skal være 6)');
    await gem(); tjek(antal('stB') === 6, 'alle på én gang, gemt igen: basen har ' + antal('stB') + ' slides (skal være 6)');
    await aabn('stB'); tjek(hent() === 6, 'alle på én gang, genindlæst: »Hent alle billeder« tæller ' + hent() + ' (skal være 6)');
    /* C: slet og flyt uden tekst */
    window.__ARK_OK = 'briefSlideSlet'; briefSlideSlet(3); await gem();
    tjek(antal('stB') === 5, 'slet en tekstløs slide: basen har ' + antal('stB') + ' slides (skal være 5)');
    await aabn('stB'); tjek((BRIEF_STATE.slides || []).length === 5, 'slet, genindlæst: briefen viser ' + (BRIEF_STATE.slides || []).length + ' (skal være 5)');
    var f4 = (BRIEF_STATE.cvFotos || {})['4']; briefSlideFlyt(4, -1); await gem(); await aabn('stB');
    tjek((BRIEF_STATE.slides || []).length === 5 && (BRIEF_STATE.cvFotos || {})['3'] === f4, 'flyt en tekstløs slide: ' + (BRIEF_STATE.slides || []).length + ' slides, billedet fra plads 5 står ' + ((BRIEF_STATE.cvFotos || {})['3'] === f4 ? 'på plads 4' : 'forkert'));
    /* D: to enheder — den anden skriver tekst på slide 2, mens denne tilføjer en tom slide */
    ny('stD', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stD');
    DB.stD.brief = { format: 'Karrusel', slides: ['', 'Anden enheds tekst', ''], cvFotos: {} };
    briefSlideNy(); await gem();
    var bd = (DB.stD.brief || {}).slides || [];
    tjek(bd.length === 4, 'to enheder: basen har ' + bd.length + ' slides efter en ny tom slide (skal være 4)');
    tjek(bd[1] === 'Anden enheds tekst', 'to enheder: den anden enheds tekst på slide 2 gik tabt (' + JSON.stringify(bd) + ')');
    /* E: løfte 33 — en gammel side med standardens tre tomme sletter aldrig den andens tekst */
    ny('stE', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stE');
    DB.stE.brief = { format: 'Karrusel', slides: ['a', 'b', 'c', 'd'], cvFotos: {} }; await gem();
    tjek(JSON.stringify((DB.stE.brief || {}).slides) === JSON.stringify(['a', 'b', 'c', 'd']), 'løfte 33: en gammel side med tre tomme overskrev den andens fire slides (' + JSON.stringify((DB.stE.brief || {}).slides) + ')');
    /* G: tyve billeder uden tekst, ét ad gangen og på én gang (Ida: »på instagram kan man jo oploade op til 20«) */
    ny('stG', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stG');
    for (var g = 0; g < 20; g++) { if (g >= BRIEF_STATE.slides.length) briefSlideNy(); foto(g); await gem(); }
    await aabn('stG'); tjek(antal('stG') === 20 && hent() === 20, 'tyve ét ad gangen: basen har ' + antal('stG') + ' slides, »Hent alle billeder« ' + hent() + ' (skal være 20)');
    ny('stH', { format: 'Karrusel', slides: S(3), cvFotos: {} }); await aabn('stH');
    for (var h2 = 3; h2 < 20; h2++) briefSlideNy(); for (var h3 = 0; h3 < 20; h3++) foto(h3); await gem();
    await aabn('stH'); tjek(antal('stH') === 20 && hent() === 20, 'tyve på én gang: basen har ' + antal('stH') + ' slides, »Hent alle billeder« ' + hent() + ' (skal være 20)');
    /* I: slet på computeren, mens telefonen har den gamle brief åben og gemmer — sliden kommer ikke igen, og hvert billede følger sin slide */
    ny('stI', { format: 'Karrusel', slides: ['', '', '', '', ''], slideBilleder: ['n0', 'n1', 'n2', 'n3', 'n4'], cvFotos: { '0': 'f0.jpg', '1': 'f1.jpg', '2': 'f2.jpg', '3': 'f3.jpg', '4': 'f4.jpg' } }); await aabn('stI');
    try { CV_FOTO[BRIEF_ID] = { '0': 'blob:0', '1': 'blob:1', '2': 'blob:2', '3': 'blob:3', '4': 'blob:4' }; } catch (e) {}
    DB.stI.brief = { format: 'Karrusel', slides: ['', '', '', ''], slideBilleder: ['n0', 'n1', 'n3', 'n4'], cvFotos: { '0': 'f0.jpg', '1': 'f1.jpg', '2': 'f3.jpg', '3': 'f4.jpg' } };   /* computeren slettede slide 3 */
    await gem(); var bi = DB.stI.brief || {};
    tjek((bi.slides || []).length === 4, 'slet på computeren, telefonen gemmer: basen har ' + (bi.slides || []).length + ' slides (skal være 4 — den slettede kom igen)');
    tjek(JSON.stringify(bi.slideBilleder) === JSON.stringify(['n0', 'n1', 'n3', 'n4']) && JSON.stringify(bi.cvFotos) === JSON.stringify({ '0': 'f0.jpg', '1': 'f1.jpg', '2': 'f3.jpg', '3': 'f4.jpg' }), 'slet på computeren: billeder og noter følger ikke deres slide (' + JSON.stringify(bi.slideBilleder) + ' ' + JSON.stringify(bi.cvFotos) + ')');
    await aabn('stI'); try { CV_FOTO[BRIEF_ID] = { '0': 'blob:0', '1': 'blob:1', '2': 'blob:2', '3': 'blob:3', '4': 'blob:4' }; } catch (e) {}
    tjek(kvSlides().length === 4, 'slet på computeren: telefonens gamle fotos vækker den slettede slide (' + kvSlides().length + ' pladser, skal være 4)');
    /* J: flyt på computeren, mens telefonen har den gamle brief åben og gemmer */
    ny('stJ', { format: 'Karrusel', slides: ['', '', ''], cvFotos: { '0': 'a.jpg', '1': 'b.jpg', '2': 'c.jpg' } }); await aabn('stJ');
    DB.stJ.brief = { format: 'Karrusel', slides: ['', '', ''], cvFotos: { '0': 'a.jpg', '1': 'c.jpg', '2': 'b.jpg' } }; await gem();
    tjek(JSON.stringify((DB.stJ.brief || {}).cvFotos) === JSON.stringify({ '0': 'a.jpg', '1': 'c.jpg', '2': 'b.jpg' }), 'flyt på computeren, telefonen gemmer: billederne står ikke, som computeren flyttede dem (' + JSON.stringify((DB.stJ.brief || {}).cvFotos) + ')');
    /* F: et billede uden for slides (som ACORNS2026: tre pladser, fire billeder) får sin plads */
    ny('stF', { format: 'Karrusel', slides: S(3), cvFotos: { '0': 'a.jpg', '1': 'b.jpg', '2': 'c.jpg', '3': 'd.jpg' } }); await aabn('stF');
    tjek(kvSlides().length === 4, 'billede uden for slides: karrusellen viser ' + kvSlides().length + ' pladser (skal være 4)');
    tjek(hent() === 4, 'billede uden for slides: »Hent alle billeder« tæller ' + hent() + ' (skal være 4)');
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { closeBriefSide && closeBriefSide(); } catch (e) {} try { sb = sb0; IDEER = I0; } catch (e) {}
  info.forEach(function (t) { console.log('SELE SLIDETABT INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE SLIDETABT FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE SLIDETABT ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': seks billeder uden tekst bliver seks slides — ét ad gangen og på én gang, efter genindlæsning, slet, flyt og to enheder; løfte 33 holder'));
}, 600);
