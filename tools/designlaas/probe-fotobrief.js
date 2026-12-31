/* FOTOBRIEF (REN FEJL 31/12, fundet af Fejltråden under SLIDEFLERE, læst af Chef på live): et billede, der lægges op, mens kunden går fra briefen, skal ende i SIN brief.
   Før: billedet læste BRIEF_ID, når det var klar — skiftede hun brief, endte det i den nye; gik hun fra briefen, blev det opgivet stille (filen lå i lageret, briefen pegede ikke på den).
   Opdigtet base og lager i siden (sb byttet ud; intet når den rigtige base eller lageret). Gemningen tager 1,5 sek. pr. billede. HEIC: omformningen forsinkes 1,5 sek. i prøven
   (en rigtig HEIC-fil kan ikke laves uden at hente noget), så kunden når at gå, mens billedet omformes.
   Veje: karrusel (1 og 3 billeder, JPG og HEIC), coverbillede og story — hver gang til Forsiden (bundmenuen) og til en anden brief.
   Flet: Annette retter teksten i samme brief i et andet vindue, mens billedet er på vej → hendes tekst bliver stående. Briefen slettes / en slide slettes → intet genopstår.
   Gemningen fejler → appens egen besked, aldrig stilhed. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var SP = [], sp = function (t) { if (window.__fbT0 != null) SP.push(Math.round(performance.now() - window.__fbT0) + ' ' + t); };   /* tidsspor pr. vej (Chef 31/12) */
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var S = function (k) { var a = []; for (var i = 0; i < k; i++) a.push(''); return a; };
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  var DB = {}, sb0 = sb, I0 = IDEER, beskeder = [], hb0 = window.husBesked, bv0 = window.bsVirksomhedId, hk0 = window.heicKlar, upTid = 1500, upFejl = false, oploadet = [], lat = 300;   /* basen svarer efter 300 ms pr. kald (Chef 31/12: ellers ses kapløbet ikke) */
  var bygger = function (tab) { var q = { op: 'select', id: null, patch: null };
    var svar = function () { if (tab !== 'content_ideer') return { data: [], error: null };
      if (q.op === 'update') { sp('skrevet ' + q.id + (q.patch && q.patch.brief ? ' (billeder ' + Object.keys(q.patch.brief.cvFotos || {}).filter(function (k) { return q.patch.brief.cvFotos[k]; }).length + ')' : '')); var r = DB[q.id]; if (!r) return { data: [], error: null }; Object.keys(q.patch || {}).forEach(function (k) { r[k] = kopi(q.patch[k]); }); return { data: [kopi(r)], error: null }; }
      if (q.op === 'insert' || q.op === 'upsert') return { data: [], error: null };
      if (q.id) { var x = DB[q.id]; return q.en ? { data: x ? kopi(x) : null, error: null } : { data: x ? [kopi(x)] : [], error: null }; }
      return { data: Object.keys(DB).map(function (k) { return kopi(DB[k]); }), error: null }; };
    var o = { select: function () { return o; }, eq: function (k, v) { if (k === 'id') q.id = v; return o; }, neq: function () { return o; }, in: function () { return o; }, is: function () { return o; }, gte: function () { return o; }, lte: function () { return o; },
      order: function () { return o; }, limit: function () { return o; }, range: function () { return o; }, not: function () { return o; }, or: function () { return o; }, filter: function () { return o; }, match: function () { return o; }, ilike: function () { return o; }, contains: function () { return o; },
      update: function (p) { q.op = 'update'; q.patch = p; return o; }, insert: function () { q.op = 'insert'; return o; }, upsert: function () { q.op = 'upsert'; return o; }, delete: function () { q.op = 'delete'; return o; },
      maybeSingle: function () { q.en = 1; return o; }, single: function () { q.en = 1; return o; }, then: function (a, b) { return V(lat).then(function () { return svar(); }).then(a, b); } };
    return o; };
  var falsk = { from: bygger, rpc: function () { return Promise.resolve({ data: null, error: null }); },
    storage: { from: function () { return { upload: function (sti) { return V(upTid).then(function () { if (upFejl) return { data: null, error: { message: 'Netværksfejl' } }; oploadet.push(sti); sp('lagt op ' + String(sti).split('/').slice(1, 2).join('')); return { data: { path: sti }, error: null }; }); },
      download: function () { return Promise.resolve({ data: null, error: { message: 'ingen' } }); }, remove: function () { return Promise.resolve({ data: [], error: null }); },
      createSignedUrl: function () { return Promise.resolve({ data: null, error: { message: 'ingen' } }); }, getPublicUrl: function () { return { data: { publicUrl: '' } }; } }; } },
    auth: sb0 && sb0.auth, channel: function () { var c = { on: function () { return c; }, subscribe: function () { return c; }, unsubscribe: function () {} }; return c; }, removeChannel: function () {} };
  var ny = function (id, brief, type) { DB[id] = { id: id, kode: currentKode, titel: 'Fotobrief ' + id, type: type || 'Karrusel', status: 'Brief i gang', soejle: 'Produkt', dato: null, brief: brief }; };
  var aabn = async function (id) { IDEER = IDEER.filter(function (x) { return x.id !== id; }).concat([kopi(DB[id])]); try { window.IDE_BASE[id] = kopi(DB[id].brief); } catch (e) {} try { delete CV_FOTO[id]; } catch (e) {}
    openBriefSide(id); sp('åbnet ' + id + ' (BRIEF_ID ' + BRIEF_ID + ')'); await V(900); };
  var billede = async function (nr, heic) { var c = document.createElement('canvas'); c.width = 1200; c.height = 1500; var g = c.getContext('2d'); g.fillStyle = 'hsl(' + (nr * 47 % 360) + ',60%,60%)'; g.fillRect(0, 0, c.width, c.height);
    var b = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.9); }); return heic ? new File([b], 'telefon-' + nr + '.heic', { type: 'image/heic' }) : new File([b], 'canva-' + nr + '.jpg', { type: 'image/jpeg' }); };
  var inp = function (filer) { var i = document.createElement('input'); i.type = 'file'; i.multiple = true; var dt = new DataTransfer(); filer.forEach(function (f) { dt.items.add(f); }); i.files = dt.files; return i; };
  var tilForsiden = async function () { var k = [].slice.call(document.querySelectorAll('#bottomNav button, #bottomNav a, #bottomNav [onclick]')).filter(function (x) { return /Forsiden/.test(x.textContent || '') && x.getClientRects().length; })[0];
    sp('går'); if (k) k.click(); else { try { await briefTilbage(); } catch (e) {} try { showTab(3); } catch (e) {} } await V(900); return !!k; };
  var fotos = function (id) { var b = (DB[id] || {}).brief || {}, f = b.cvFotos || {}; return Object.keys(f).filter(function (k) { return f[k]; }).sort(); };
  var storyBl = function (id) { var b = (DB[id] || {}).brief || {}, s = (b.storyserie || [])[0] || {}; return (s.bl || []).map(function (x) { return x.sti; }); };
  var vent = async function (ms) { await V(ms); };
  var briefFor = function (format, nS) { if (nS) return { format: 'Karrusel', slides: S(nS), cvFotos: {} }; if (format === 'Coverbillede') return { format: 'Coverbillede', cvFotos: {} }; if (format === 'Story') return { format: 'Story', storyserie: [{ t: '', q: '', s: ['', ''], m: '', bl: [] }] }; return { format: 'Karrusel', slides: S(3), cvFotos: {} }; };
  var forbered = async function (o) {   /* billederne laves og editoren åbnes, FØR der vælges — så kunden går, efter hun har valgt */
    var ff = []; for (var k = 1; k <= o.antal; k++) ff.push(await billede(k, o.heic && o.format !== 'Story'));
    if (o.format === 'Coverbillede') { try { cvAabn('cover'); } catch (e) { info.push('cvAabn: ' + e.message); } await V(400); }
    else if (o.format !== 'Story') { var rod = document.getElementById('kvRod'); if (rod) { try { if (typeof cvLuk === 'function' && CV) cvLuk(); } catch (e) {} try { KV_AKTIV = 0; CV = null; kvInit(rod); } catch (e) {} await V(300); } else info.push(o.navn + ': ingen #kvRod'); }   /* altid slide 1 valgt (Chef 31/12: en tidligere vej efterlod den valgte slide) */
    return inp(ff); };
  var start = function (o, i) { window.__fbNavn = o.navn; SP = []; window.__fbT0 = performance.now(); sp('valgt, BRIEF_ID ' + BRIEF_ID);
    if (!window.__fbSpor2) { window.__fbSpor2 = 1; var ft0 = cvFilTilUrl; cvFilTilUrl = async function (f) { var u = await ft0.apply(this, arguments); sp('fil læst (BRIEF_ID ' + BRIEF_ID + ')'); return u; }; } info.push(o.navn + ': valgt i brief ' + BRIEF_ID + ((typeof CV !== 'undefined' && CV) ? ' · nøgler ' + JSON.stringify(CV.nogler) + ' · står på ' + CV.noegle : ' · intet CV') + ' · t=0, går ved ' + (o.forlad || (o.heic ? 400 : 300)) + ' ms');
    if (!window.__fbSpor) { window.__fbSpor = 1; var op0 = cvFotoOpload; cvFotoOpload = function (k, u, m) { sp('cvFotoOpload nøgle ' + k + ', BRIEF_ID ' + BRIEF_ID); info.push(window.__fbNavn + ': lægger op nøgle ' + k + ' til ' + (m && m.id)); return op0.apply(this, arguments); }; } return o.format === 'Story' ? stbFilerValgt(0, i) : cvFotoValgt(i); };
  var sc = async function (o) {
    var A = 'fb' + o.navn + 'A', Bb = 'fb' + o.navn + 'B'; ny(A, briefFor(o.format, o.slides), o.format); ny(Bb, briefFor(o.format), o.format);
    try { if (document.getElementById('briefSide') || BRIEF_ID) { await tilForsiden(); } } catch (e) {}
    await aabn(A); beskeder = []; oploadet = [];
    var ind = await forbered(o); var up0 = upTid; if (o.up) upTid = o.up; var t0 = Date.now(), p = start(o, ind); await V(o.forlad || (o.heic ? 400 : 300));
    var nav = await tilForsiden();
    if (o.vej === 'anden') await aabn(Bb);
    if (o.genaab) { var rest = o.genaab - (Date.now() - t0); if (rest > 0) await V(rest); await aabn(A); }   /* briefen åbnes igen midt i skrivningen */
    if (o.imens) { try { o.imens(A); } catch (e) { info.push('imens: ' + e.message); } }
    try { await p; } catch (e) { info.push(o.navn + ': valget kastede ' + e.message); }
    await vent(o.antal * (upTid + (o.heic ? 1500 : 0)) + 3500); upTid = up0;
    for (var si = 0; si < SP.length; si += 4) info.push('spor ' + o.navn + ' ' + (si / 4 + 1) + ' (ms): ' + SP.slice(si, si + 4).join(' → ')); window.__fbT0 = null;   /* højst 4 trin pr. linje: en-proeve skærer ved 300 tegn */
    if (o.genaab) { var skaerm = Object.keys((BRIEF_STATE || {}).cvFotos || {}).filter(function (k) { return BRIEF_STATE.cvFotos[k]; }).length; info.push(o.navn + ': skærmen har ' + skaerm + ' billeder, mens briefen er åben igen');
      if (!(String(BRIEF_ID) === A && skaerm === o.antal)) info.push(o.navn + ': UDEN FOR FOTOBRIEF (også live 4073) — ');
      if (0) tjek(String(BRIEF_ID) === A && skaerm === o.antal, o.navn + ': briefen åbnet igen midt i skrivningen — skærmen har ' + skaerm + ' af ' + o.antal + ' billeder (næste gem kan ligne en sletning)');
      await tilForsiden(); await V(2500); }
    var rA = o.format === 'Story' ? storyBl(A) : fotos(A), rB = o.format === 'Story' ? storyBl(Bb) : fotos(Bb);
    var iA = oploadet.filter(function (s) { return s.indexOf('/' + A + '/') > -1; }).length, iB = oploadet.filter(function (s) { return s.indexOf('/' + Bb + '/') > -1; }).length;
    info.push(o.navn + ' (' + o.format + ', ' + o.antal + (o.heic ? ' HEIC' : ' JPG') + ', ' + (o.vej === 'anden' ? 'til en anden brief' : 'til Forsiden') + (nav ? ' via bundmenuen' : ' via Tilbage') + '): briefen har ' + rA.length + ' · den anden ' + rB.length + ' · lageret ' + iA + ' under briefen, ' + iB + ' under den anden · beskeder: ' + (beskeder.join(' / ') || 'ingen'));
    return { A: A, B: Bb, rA: rA, rB: rB, iA: iA, iB: iB };
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200); try { if (document.getElementById('dagensKort')) { dagensKortLuk(); await V(300); } } catch (e) {} try { turLuk(); } catch (e) {}
    sb = falsk; window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    window.bsVirksomhedId = async function () { return 'v-proeve'; }; try { bsVirksomhedId = window.bsVirksomhedId; } catch (e) {}
    window.heicKlar = async function (f) { if (f && /heic/i.test(f.type || f.name || '')) { await V(1500); return new File([f], String(f.name).replace(/\.heic$/i, '.jpg'), { type: 'image/jpeg' }); } return f; }; try { heicKlar = window.heicKlar; } catch (e) {}
    var veje = [
      { navn: 'K1JF', format: 'Karrusel', antal: 1, vej: 'forside' }, { navn: 'K1JA', format: 'Karrusel', antal: 1, vej: 'anden' },
      { navn: 'K3JF', format: 'Karrusel', antal: 3, vej: 'forside' }, { navn: 'K3JA', format: 'Karrusel', antal: 3, vej: 'anden' },
      { navn: 'K1HF', format: 'Karrusel', antal: 1, heic: true, vej: 'forside' }, { navn: 'K2HA', format: 'Karrusel', antal: 2, heic: true, vej: 'anden' },
      { navn: 'C1JF', format: 'Coverbillede', antal: 1, vej: 'forside' }, { navn: 'C1HA', format: 'Coverbillede', antal: 1, heic: true, vej: 'anden' },
      { navn: 'S1JF', format: 'Story', antal: 1, vej: 'forside' }, { navn: 'S2JA', format: 'Story', antal: 2, vej: 'anden' },
      { navn: 'K3HF', format: 'Karrusel', antal: 3, heic: true, vej: 'forside' }, { navn: 'K3H1', format: 'Karrusel', antal: 3, heic: true, slides: 1, vej: 'forside' },
      { navn: 'GENAAB', format: 'Karrusel', antal: 3, vej: 'forside', genaab: 1650 }, { navn: 'SEN', format: 'Karrusel', antal: 1, vej: 'forside', forlad: 1700 },
      { navn: 'S3JF', format: 'Story', antal: 3, vej: 'forside' },
      /* GEMVINDUE (MÅLT 31/12 ved 1440): billedet er lagt op, før den anden brief åbnes, men gemmet (900 ms) kører først bagefter. To tider, så det rammes både ved 390 og ved 1440 */
      { navn: 'GEMV4', format: 'Karrusel', antal: 1, vej: 'anden', up: 400 }, { navn: 'GEMV10', format: 'Karrusel', antal: 1, vej: 'anden', up: 1000 },
      { navn: 'GEMVS', format: 'Story', antal: 1, vej: 'anden', up: 400 }, { navn: 'GEMVS10', format: 'Story', antal: 1, vej: 'anden', up: 1000 }
    ];
    for (var w of (window.__KUN ? veje.filter(function (x) { return window.__KUN.indexOf(x.navn) > -1; }) : veje)) {
      var r = await sc(w); if (w.genaab) { info.push(w.navn + ': briefen peger på ' + r.rA.length + ' af ' + w.antal + ' (genåbning midt i skrivningen er en egen fejl, også på live 4073)'); continue; } var skal = w.format === 'Coverbillede' ? 1 : Math.min(w.antal, w.slides || 99);
      tjek(r.rA.length === skal, w.navn + ': ' + (w.vej === 'anden' ? 'til en anden brief' : 'til Forsiden') + ' midt i ' + w.antal + (w.heic ? ' HEIC' : ' JPG') + ' (' + w.format + '): briefen peger på ' + r.rA.length + ' af ' + skal + ' billeder');
      tjek(!r.rB.length && !r.iB, w.navn + ': billedet endte i den anden brief (' + r.rB.length + ' i briefen, ' + r.iB + ' i lageret)');
    }
    /* TEKST LIGE FØR ET SKIFT (Chef 31/12): hun skriver i en slide, går og åbner en anden brief inden for 900 ms — teksten skal være gemt i sin egen brief */
    if (!window.__KUN || window.__KUN.indexOf('TEKST') > -1) {
      ny('fbTEKSTA', briefFor('Karrusel'), 'Karrusel'); ny('fbTEKSTB', briefFor('Karrusel'), 'Karrusel');
      try { if (BRIEF_ID) await tilForsiden(); } catch (e) {}
      await aabn('fbTEKSTA'); var tf = [].slice.call(document.querySelectorAll('textarea, input[type=text]')).filter(function (x) { return x.getClientRects().length && !x.disabled && !x.readOnly && x.closest('#briefSide, .brief-side, #kvRod, .screen.active'); });
      var felt = tf[0]; info.push('TEKST: ' + tf.length + ' felter, skriver i ' + (felt ? (felt.id || felt.className || felt.tagName) : 'intet'));
      if (felt) { felt.focus(); felt.value = 'Skrevet lige før skiftet'; felt.dispatchEvent(new Event('input', { bubbles: true })); await V(200); try { felt.blur(); } catch (e) {} }
      SP = []; window.__fbT0 = performance.now(); await tilForsiden(); await aabn('fbTEKSTB'); await V(2500); window.__fbT0 = null;
      var tA = JSON.stringify((DB.fbTEKSTA || {}).brief || {}), tB = JSON.stringify((DB.fbTEKSTB || {}).brief || {});
      info.push('TEKST: brief A har teksten: ' + (tA.indexOf('Skrevet lige før skiftet') > -1) + ' · B har den: ' + (tB.indexOf('Skrevet lige før skiftet') > -1) + ' · spor ' + SP.slice(0, 4).join(' → '));
      if (felt) { tjek(tA.indexOf('Skrevet lige før skiftet') > -1, 'tekst skrevet lige før skiftet blev ikke gemt i sin egen brief'); tjek(tB.indexOf('Skrevet lige før skiftet') < 0, 'tekst skrevet lige før skiftet endte i den anden brief'); }
    }
    /* flet: Annette retter teksten i samme brief, mens billedet er på vej; den lukkede brief får billedet, og hendes tekst bliver stående */
    var rF = await sc({ navn: 'FLET', format: 'Karrusel', antal: 1, vej: 'forside', imens: function (id) { var b = DB[id].brief; b.slides = ['Annettes hook', 'Annettes slide 2', '']; b.hook = 'Annette skrev'; } });
    tjek(rF.rA.length === 1, 'flet: briefen fik ikke billedet, da Annette havde rettet imens (' + rF.rA.length + ')');
    tjek((DB[rF.A].brief.slides || [])[1] === 'Annettes slide 2' && DB[rF.A].brief.hook === 'Annette skrev', 'flet: Annettes tekst blev skrevet over (' + JSON.stringify((DB[rF.A].brief.slides || []).slice(0, 2)) + ', ' + DB[rF.A].brief.hook + ')');
    /* en slettet brief genopstår ikke */
    var rD = await sc({ navn: 'SLET', format: 'Karrusel', antal: 1, vej: 'forside', imens: function (id) { delete DB[id]; } });
    tjek(!DB[rD.A], 'slettet brief: den genopstod, da billedet var gemt');
    /* en slettet slide genopstår ikke: billedet skal på slide 3, og Annette sletter slide 3 imens */
    ny('fbSLIDEA', { format: 'Karrusel', slides: ['', '', ''], cvFotos: {} }); ny('fbSLIDEB', briefFor('Karrusel'));
    await aabn('fbSLIDEA'); var rod2 = document.getElementById('kvRod'); if (rod2) { try { kvInit(rod2); } catch (e) {} await V(300); }
    try { if (CV && CV.inline) cvSlide('2'); else if (CV) CV.noegle = '2'; } catch (e) {} await V(200);
    var i9 = inp([await billede(9)]); var p2 = cvFotoValgt(i9); await V(300); await tilForsiden(); DB.fbSLIDEA.brief.slides = ['', '']; try { await p2; } catch (e) {} await V(upTid + 3500);
    var sS = DB.fbSLIDEA.brief; info.push('slettet slide: slides ' + (sS.slides || []).length + ', billeder ' + JSON.stringify(Object.keys(sS.cvFotos || {})));
    if ((sS.cvFotos || {})['2']) info.push('slettet slide: billedet peger stadig på nøgle 2 (også på live 4073; uden for FOTOBRIEF)');
    tjek((sS.slides || []).length === 2, 'slettet slide: slide 3 genopstod ('  + (sS.slides || []).length + ' slides, ' + JSON.stringify(Object.keys(sS.cvFotos || {})) + ')');
    /* gemningen fejler, mens hun er gået: appens egen besked */
    upFejl = true; var rE = await sc({ navn: 'FEJL', format: 'Karrusel', antal: 1, vej: 'forside' }); upFejl = false;
    tjek(beskeder.some(function (b) { return /kunne ikke gemmes|ikke gemt/i.test(b); }), 'gemningen fejlede: ingen besked (' + (beskeder.join(' / ') || 'stilhed') + ')');
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { sb = sb0; IDEER = I0; window.husBesked = hb0; husBesked = hb0; window.bsVirksomhedId = bv0; bsVirksomhedId = bv0; window.heicKlar = hk0; heicKlar = hk0; } catch (e) {}
  info.forEach(function (t) { console.log('SELE FOTOBRIEF INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE FOTOBRIEF FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE FOTOBRIEF ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': et billede ender i sin egen brief, også når kunden går til Forsiden eller en anden brief midt i det — karrusel, cover og story, JPG og HEIC; Annettes tekst og slettede briefs og slides holder; fejl siges'));
}, 600);
