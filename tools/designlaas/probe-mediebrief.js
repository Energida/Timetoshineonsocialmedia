/* MEDIEBRIEF (REN FEJL 31/12, Ny kunde + Chef efter FOTOBRIEF): fire veje mere opgav stille, når briefen var skiftet — filen lå i lageret, briefen pegede aldrig på den:
   coverbilledets tomme felt og opslagets medier (opMedieVaelg, fotos og video), den færdige video (opVideoVaelg), storyens tomme billede / Baggrund › Upload (ssVideoVaelg, fotos og video)
   og fritlægning af storybilledet (stbFri). Samme opdigtede base (300 ms pr. kald) og lager som probe-fotobrief.js. Hver vej: til Forsiden og til en anden brief.
   En fil, hun skifter, men som er slettet imens, genopstår ikke. Gemningen fejler → appens egen besked. Storyens vej gemmer også selv, når briefen er åben. */
try { window.addEventListener('pagehide', function () { console.log('SELE MEDIEBRIEF INFO ' + innerWidth + ': siden forlades (' + String(location.href).slice(0, 160) + ') ved ' + Math.round(performance.now() / 1000) + ' sek.'); }); } catch (e) {}   /* forlades siden midt i prøven, siger den det (Chef 31/12, FBTIPKANT) */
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

  var mp4 = function () { return new File([new Uint8Array(300000)], 'klip.mp4', { type: 'video/mp4' }); };
  var friBillede = async function () { var c = document.createElement('canvas'); c.width = 600; c.height = 800; var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#c0392b'; g.fillRect(180, 240, 240, 320);
    var u = c.toDataURL('image/png'); var im = new Image(); im.src = u; try { await im.decode(); } catch (e) {} return im; };
  var briefM = function (format, o) { if (format === 'Story' && o && o.ny) return { format: 'Story' }; if (format === 'Story') return { format: 'Story', storyserie: [{ t: '', q: '', s: ['', ''], m: '', bl: o && o.bl ? o.bl : [] }] };
    var b = { format: format, slides: S(3), cvFotos: {} }; if (o && o.cover1) b.medier = { cover: [{ sti: 'gammel/cover-1.jpg', navn: 'cover-1.jpg', type: 'image/jpeg', bytes: 10, titel: 'Mit cover' }].concat(o.tre ? [2, 3].map(function (k) { return { sti: 'gammel/cover-' + k + '.jpg', navn: 'cover-' + k + '.jpg', type: 'image/jpeg', bytes: 10, titel: 'Cover ' + k }; }) : []) }; return b; };
  var laes = function (vej, id, si) { var b = (DB[id] || {}).brief || {}; si = si || 0;
    if (vej === 'cover') return ((b.medier || {}).cover || []).filter(function (x) { return x && x.sti && x.sti.indexOf('gammel/') < 0; }).length;
    if (vej === 'medievideo') return ((b.medier || {}).video || []).length;
    if (vej === 'video') return b.faerdigVideo && b.faerdigVideo.sti ? 1 : 0;
    if (vej === 'story' || vej === 'storyvideo') { var e = (b.storyserie || [])[si] || {}; return e.v && e.v.sti ? 1 : 0; }
    if (vej === 'fri') { var e2 = (b.storyserie || [])[0] || {}; return ((e2.bl || [])[0] || {}).fri ? 1 : 0; }
    return -1; };
  var start = async function (o) {
    if (o.vej === 'cover') { window.__OP_IX = o.ix != null ? o.ix : -1; return opMedieVaelg(inp([await billede(1)]), 'cover'); }
    if (o.vej === 'medievideo') { window.__OP_IX = -1; return opMedieVaelg(inp([mp4()]), 'video'); }
    if (o.vej === 'video') return opVideoVaelg(inp([mp4()]));
    if (o.scene2) { try { ssListe().push({ t: '', q: '', s: ['', ''], m: '', bl: [] }); } catch (e) {} }   /* scene 2 lige tilføjet, ikke gemt */
    if (o.vej === 'story') return ssVideoVaelg(o.i || 0, inp([await billede(1)]));
    if (o.vej === 'storyvideo') return ssVideoVaelg(o.i || 0, inp([mp4()]));
    if (o.vej === 'fri') { var sti0 = 'x/' + BRIEF_ID + '/story-1-original.png'; STB.img[sti0] = await friBillede(); STB.valgt[0] = 0; return stbFri(0); }
  };
  var sc = async function (o) {
    var A = 'mb' + o.navn + 'A', Bb = 'mb' + o.navn + 'B', fmt = (o.vej === 'story' || o.vej === 'storyvideo' || o.vej === 'fri') ? 'Story' : (o.vej === 'cover' ? 'Karrusel' : 'Reel');
    var bl = o.vej === 'fri' ? [{ id: 'L1', sti: 'x/' + A + '/story-1-original.png', x: 50, y: 50, w: 60, ar: 800 / 600 }] : null;
    ny(A, briefM(fmt, { bl: bl, cover1: o.ix != null, tre: o.tre, ny: o.ny }), fmt); ny(Bb, briefM(fmt, null), fmt);
    try { if (BRIEF_ID) await tilForsiden(); } catch (e) {}
    await aabn(A); beskeder = []; oploadet = []; var up0 = upTid; if (o.up) upTid = o.up;
    SP = []; window.__fbT0 = performance.now(); sp('valgt, BRIEF_ID ' + BRIEF_ID);
    var p = start(o); await V(300); var nav = await tilForsiden(); if (o.til === 'anden') await aabn(Bb);
    if (o.imens) { try { o.imens(A); } catch (e) { info.push('imens: ' + e.message); } }
    try { await p; } catch (e) { info.push(o.navn + ': valget kastede ' + (e && e.message)); }
    await V(upTid + 4000); upTid = up0;
    for (var si = 0; si < SP.length; si += 4) info.push('spor ' + o.navn + ' ' + (si / 4 + 1) + ' (ms): ' + SP.slice(si, si + 4).join(' → ')); window.__fbT0 = null;
    var rA = laes(o.vej, A, o.i), rB = laes(o.vej, Bb, o.i), iB = oploadet.filter(function (s) { return s.indexOf('/' + Bb + '/') > -1; }).length, iA = oploadet.filter(function (s) { return s.indexOf('/' + A + '/') > -1; }).length;
    info.push(o.navn + ' (' + o.vej + ', ' + (o.til === 'anden' ? 'til en anden brief' : 'til Forsiden') + (nav ? ' via bundmenuen' : ' via Tilbage') + '): briefen har ' + rA + ' · den anden ' + rB + ' · lageret ' + iA + ' under briefen, ' + iB + ' under den anden · beskeder: ' + (beskeder.join(' / ') || 'ingen'));
    return { rA: rA, rB: rB, iA: iA, iB: iB };
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200); try { if (document.getElementById('dagensKort')) { dagensKortLuk(); await V(300); } } catch (e) {} try { turLuk(); } catch (e) {}
    sb = falsk; window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    window.bsVirksomhedId = function () { return Promise.resolve('v1'); }; try { bsVirksomhedId = window.bsVirksomhedId; } catch (e) {}
    try { var su0 = ssBlobUrl; ssBlobUrl = function () { return Promise.resolve(''); }; } catch (e) {}
    var veje = [];
    ['cover', 'medievideo', 'video', 'story', 'storyvideo', 'fri'].forEach(function (vej) { ['forside', 'anden'].forEach(function (til) { veje.push({ navn: vej.toUpperCase() + (til === 'anden' ? 'A' : 'F'), vej: vej, til: til }); }); });
    veje.push({ navn: 'STORYGEMV', vej: 'story', til: 'anden', up: 400 });
    /* MEDIEBRIEF r3 (Ny kunde + Chef): en helt ny story uden gemte scener, billede i det tomme felt, straks til en anden brief — hurtigt og langsomt net; og scene 2 lige tilføjet */
    veje.push({ navn: 'NYSTORYH', vej: 'story', til: 'anden', ny: true, up: 400 }, { navn: 'NYSTORYL', vej: 'story', til: 'anden', ny: true, up: 3000 },
      { navn: 'NYSTORYV', vej: 'storyvideo', til: 'anden', ny: true, up: 1500 }, { navn: 'SCENE2H', vej: 'story', til: 'anden', scene2: true, i: 1, up: 400 }, { navn: 'SCENE2L', vej: 'story', til: 'anden', scene2: true, i: 1, up: 3000 });   /* storyens vej gemmer selv; gemmet, der venter, kører før den anden brief åbnes */
    /* DEL (Chef 31/12, 4078 rød hos GitHub »ingen maaling«): window.__DEL = 1 kører alle veje uden video + Skift/fejl, 2 kun videovejene (opdigtede mp4-filer) —
       så ses det, om det er videoen, der stopper GitHubs Chromium. Porten lægger de to halvdeles tjek sammen (40) */
    var DEL = window.__DEL || 0, valgte = window.__KUN ? veje.filter(function (x) { return window.__KUN.indexOf(x.navn) > -1; }) : veje;
    var erVideo = function (x) { return x.vej === 'medievideo' || x.vej === 'video' || x.vej === 'storyvideo'; };
    if (DEL === 1) valgte = valgte.filter(function (x) { return !erVideo(x); }); else if (DEL === 2) valgte = valgte.filter(erVideo);
    for (var w of valgte) {
      var r = await sc(w); console.log('SELE MEDIEBRIEF INFO ' + B + ': nået ' + w.navn + ' ved ' + Math.round(performance.now() / 1000) + ' sek. virtuel tid');   /* hvor langt prøven nåede (Chef 31/12, 4078 rød hos GitHub: »ingen maaling«) */
      if (w.vej === 'fri' && r.iA === 0) { info.push(w.navn + ': IKKE MÅLT — fritlægningen nåede ikke at lægge noget op i prøven (' + (beskeder.join(' / ') || 'ingen besked') + ')'); continue; }
      tjek(r.rA === 1, w.navn + ': ' + w.vej + (w.til === 'anden' ? ' til en anden brief' : ' til Forsiden') + ' midt i oplægget — briefen peger på ' + r.rA + ' af 1 (filen ligger i lageret: ' + r.iA + ')');
      tjek(!r.rB && !r.iB, w.navn + ': filen endte i den anden brief (' + r.rB + ' i briefen, ' + r.iB + ' i lageret)');
    }
    if (DEL !== 2) {
    /* Skift på et coverbillede, der slettes imens: det genopstår ikke */
    var rS = await sc({ navn: 'SKIFTSLET', vej: 'cover', til: 'anden', ix: 0, imens: function (id) { DB[id].brief.medier.cover = []; } });
    var cS = ((DB.mbSKIFTSLETA.brief.medier || {}).cover || []).length; info.push('skift på slettet cover: ' + cS + ' cover tilbage');
    tjek(cS === 0, 'et cover, hun skiftede, men som blev slettet imens, genopstod (' + cS + ')');
    /* tre covere, Skift på nr. 1, nr. 1 slettes imens: nr. 2 og 3 står urørt (Chef 31/12) — både åben brief og til en anden brief */
    for (var tt of ['forside', 'anden']) {
      var nv = 'SKIFT3' + (tt === 'anden' ? 'A' : 'F');
      var r3 = await sc({ navn: nv, vej: 'cover', til: tt, ix: 0, tre: true, imens: function (id) { DB[id].brief.medier.cover.splice(0, 1); try { if (String(BRIEF_ID) === id) BRIEF_STATE.medier.cover.splice(0, 1); } catch (e) {} } });
      var c3 = ((DB['mb' + nv + 'A'].brief.medier || {}).cover || []).map(function (x) { return x.navn; }); info.push(nv + ': covere bagefter ' + JSON.stringify(c3));
      tjek(c3.length === 2 && c3[0] === 'cover-2.jpg' && c3[1] === 'cover-3.jpg', nv + ': Skift på nr. 1, der blev slettet imens, overskrev en anden fil (' + JSON.stringify(c3) + ')');
    }
    /* gemningen fejler, mens hun er gået: appens egen besked */
    upFejl = true; await sc({ navn: 'FEJL', vej: 'cover', til: 'anden' }); upFejl = false;
    tjek(beskeder.length > 0, 'gemningen fejlede: ingen besked (stilhed)');
    }
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { sb = sb0; IDEER = I0; window.husBesked = hb0; husBesked = hb0; window.bsVirksomhedId = bv0; bsVirksomhedId = bv0; } catch (e) {}
  info.forEach(function (t) { console.log('SELE MEDIEBRIEF INFO ' + B + ': ' + t); }); console.log('SELE MEDIEBRIEF INFO ' + B + ': færdig ved ' + Math.round(performance.now() / 1000) + ' sek. virtuel tid');
  fejl.forEach(function (t, i) { console.log('SELE MEDIEBRIEF FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE MEDIEBRIEF ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ':' + (DEL ? ' del ' + DEL + ':' : '') + ' en fil ender i sin egen brief, også når kunden går midt i oplægget — coverbilledets tomme felt, opslagets medier og video, storyens tomme billede og video, fritlægning; slettet genopstår ikke; fejl siges'));
}, 600);
