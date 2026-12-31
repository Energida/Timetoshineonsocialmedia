/* GEMLEVENDE (REN FEJL 31/12, Ny kunde så et slettet cover komme igen ved 1200; årsag LÆST af Chef): ideUpdate satte udgangspunktet for fletningen (IDE_BASE) til det LEVENDE
   BRIEF_STATE efter await — rettede kunden noget, mens gemmet var på vej, blev det rettede udgangspunkt, selv om basen havde det gamle; næste gem troede, feltet var urørt,
   og hentede basens gamle tilbage. Prøven: opdigtet base (læs 300 ms, skriv 1500 ms), ret UNDER gemmet, vent på næste gem — det rettede skal stå i base og på skærm.
   (a) tekst i Idéen, (b) slet et cover, (c) skift format, (d) slet en slide, (e) en anden persons rettelse i et andet felt bevares, (f) to gem oven i hinanden. */
try { window.addEventListener('pagehide', function () { console.log('SELE GEMLEVENDE INFO ' + innerWidth + ': siden forlades (' + String(location.href).slice(0, 160) + ') ved ' + Math.round(performance.now() / 1000) + ' sek.'); }); } catch (e) {}   /* forlades siden midt i prøven, siger den det */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  var DB = {}, sb0 = sb, I0 = IDEER, beskeder = [], hb0 = window.husBesked, latL = window.__LAT_L || 300, latS = window.__LAT_S || 1500;   /* almindelig fart: __LAT_L 80, __LAT_S 250 (Chef 31/12) */
  var bygger = function (tab) { var q = { op: 'select', id: null, patch: null };
    var svar = function () { if (tab !== 'content_ideer') return { data: (q.op === 'update' || q.op === 'insert' || q.op === 'upsert') ? [{ id: 'x' }] : [], error: null };   /* andre tabeller (fx hashtagbanken) svarer, at de er gemt */
      if (q.op === 'update') { var r = DB[q.id]; if (!r) return { data: [], error: null }; Object.keys(q.patch || {}).forEach(function (k) { r[k] = kopi(q.patch[k]); }); return { data: [kopi(r)], error: null }; }
      if (q.op === 'insert' || q.op === 'upsert') return { data: [], error: null };
      if (q.id) { var x = DB[q.id]; return q.en ? { data: x ? kopi(x) : null, error: null } : { data: x ? [kopi(x)] : [], error: null }; }
      return { data: Object.keys(DB).map(function (k) { return kopi(DB[k]); }), error: null }; };
    var o = { select: function () { return o; }, eq: function (k, v) { if (k === 'id') q.id = v; return o; }, neq: function () { return o; }, in: function () { return o; }, is: function () { return o; }, gte: function () { return o; }, lte: function () { return o; },
      order: function () { return o; }, limit: function () { return o; }, range: function () { return o; }, not: function () { return o; }, or: function () { return o; }, filter: function () { return o; }, match: function () { return o; }, ilike: function () { return o; }, contains: function () { return o; },
      update: function (p) { q.op = 'update'; q.patch = kopi(p); return o; }, insert: function () { q.op = 'insert'; return o; }, upsert: function () { q.op = 'upsert'; return o; }, delete: function () { q.op = 'delete'; return o; },
      maybeSingle: function () { q.en = 1; return o; }, single: function () { q.en = 1; return o; }, then: function (a, b) { return V(q.op === 'update' ? latS : latL).then(function () { return svar(); }).then(a, b); } };
    return o; };
  var falsk = { from: bygger, rpc: function () { return Promise.resolve({ data: null, error: null }); },
    storage: { from: function () { return { upload: function (s) { return Promise.resolve({ data: { path: s }, error: null }); }, download: function () { return Promise.resolve({ data: null, error: { message: 'ingen' } }); }, remove: function () { return Promise.resolve({ data: [], error: null }); },
      createSignedUrl: function () { return Promise.resolve({ data: null, error: { message: 'ingen' } }); }, getPublicUrl: function () { return { data: { publicUrl: '' } }; } }; } },
    auth: sb0 && sb0.auth, channel: function () { var c = { on: function () { return c; }, subscribe: function () { return c; }, unsubscribe: function () {} }; return c; }, removeChannel: function () {} };
  var cv = function (k) { return { sti: 'gammel/cover-' + k + '.jpg', navn: 'cover-' + k + '.jpg', type: 'image/jpeg', bytes: 10, titel: 'Cover ' + k }; };
  var ny = function (id) { DB[id] = { id: id, kode: currentKode, titel: 'Gem ' + id, type: 'Karrusel', status: 'Brief i gang', soejle: 'Produkt', dato: null,
    brief: { format: 'Karrusel', beskrivelse: 'Første', hashtags: '', medier: { cover: [cv(1), cv(2)] }, slides: [{ t: 'Slide 1' }, { t: 'Slide 2' }, { t: 'Slide 3' }] } }; };
  var aabn = async function (id) { IDEER = IDEER.filter(function (x) { return x.id !== id; }).concat([kopi(DB[id])]); try { delete window.IDE_BASE[id]; } catch (e) {} openBriefSide(id); await V(1200); };
  var tekst = function (v) { BRIEF_STATE.beskrivelse = v; var el = document.getElementById('bf_beskrivelse'); if (el) { el.value = v; try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } };
  var slides = function (i) { var a0 = window.arkOk; try { arkOk = function () { return true; }; } catch (e) {} try { briefSlideSlet(i); } catch (e) { info.push('slet slide: ' + e.message); } try { arkOk = a0; } catch (e) {} };   /* appens egen sletning (»Ja, fjern«) */
  var gem = function () { try { clearTimeout(BRIEF_AUTOTIMER); BRIEF_AUTOTIMER = null; } catch (e) {} return Promise.resolve(saveBrief(true)); };
  var sc = async function (navn, foer, under, mellem) {
    var id = 'gl' + navn; ny(id); try { if (BRIEF_ID) { await briefTilbage(); await V(400); } } catch (e) {} await aabn(id); beskeder = [];
    if (foer) foer(id); var p1 = gem(); await V(latL + Math.round(latS / 3)); if (under) under(id); await p1; if (mellem) mellem(id); await V(200); var p2 = gem(); await p2; await V(400);
    console.log('SELE GEMLEVENDE INFO ' + B + ': nået ' + navn + ' ved ' + Math.round(performance.now() / 1000) + ' sek. virtuel tid');
    var b = DB[id].brief, s = BRIEF_STATE; info.push(navn + ': basen ' + JSON.stringify({ besk: b.beskrivelse, fmt: b.format, cover: (b.medier && b.medier.cover || []).length, slides: (b.slides || []).length, ht: b.hashtags }) + ' · skærmen ' + JSON.stringify({ besk: s.beskrivelse, fmt: s.format, cover: (s.medier && s.medier.cover || []).length, slides: (s.slides || []).length }));
    return { b: b, s: s };
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200); try { if (document.getElementById('dagensKort')) { dagensKortLuk(); await V(300); } } catch (e) {} try { turLuk(); } catch (e) {}
    sb = falsk; window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    var kun = window.__KUN || null, ok = function (k) { return !kun || kun.indexOf(k) > -1; }, r;
    if (ok('TEKST')) { r = await sc('TEKST', function () { tekst('Første del'); }, function () { tekst('Første del og mere'); });
      tjek(r.b.beskrivelse === 'Første del og mere' && r.s.beskrivelse === 'Første del og mere', '(a) tekst skrevet under gemmet gik tabt (basen »' + r.b.beskrivelse + '«, skærmen »' + r.s.beskrivelse + '«)'); }
    if (ok('COVER')) { r = await sc('COVER', function () { tekst('Første x'); }, function () { BRIEF_STATE.medier.cover.splice(0, 1); });
      var c = (r.b.medier.cover || []).length; tjek(c === 1 && (r.s.medier.cover || []).length === 1, '(b) et cover slettet under gemmet kom igen (basen ' + c + ', skærmen ' + (r.s.medier.cover || []).length + ')'); }
    if (ok('FORMAT')) { r = await sc('FORMAT', function () { tekst('Første y'); }, function () { BRIEF_STATE.format = 'Reel'; });
      tjek(r.b.format === 'Reel' && r.s.format === 'Reel', '(c) format skiftet under gemmet blev skiftet tilbage (basen ' + r.b.format + ', skærmen ' + r.s.format + ')'); }
    if (ok('SLIDE')) { r = await sc('SLIDE', function () { tekst('Første z'); }, function () { slides(2); });
      tjek((r.b.slides || []).length === 2, '(d) en slide slettet under gemmet kom igen (basen ' + (r.b.slides || []).length + ' slides)'); }
    if (ok('ANDEN')) { r = await sc('ANDEN', function () { tekst('Første a'); }, function () { tekst('Første a og b'); }, function (id) { DB[id].brief.hashtags = '#annette'; });   /* den andens rettelse lander i basen, efter gem 1 er skrevet */
      tjek(r.b.hashtags === '#annette', '(e) en anden persons rettelse i et andet felt gik tabt (hashtags »' + r.b.hashtags + '«)');
      tjek(r.b.beskrivelse === 'Første a og b', '(e) egen tekst ved siden af en anden persons rettelse gik tabt (»' + r.b.beskrivelse + '«)'); }
    if (ok('TOGEM')) { var id = 'glTOGEM'; ny(id); try { if (BRIEF_ID) { await briefTilbage(); await V(400); } } catch (e) {} await aabn(id);
      tekst('En'); var q1 = gem(); await V(200); tekst('En to'); var q2 = gem(); await V(latL + Math.round(latS / 3)); tekst('En to tre'); await q1; await q2; await V(200); await gem(); await V(400);
      info.push('TOGEM: basen »' + DB[id].brief.beskrivelse + '«'); tjek(DB[id].brief.beskrivelse === 'En to tre', '(f) to gem oven i hinanden: det sidste ord gik tabt (»' + DB[id].brief.beskrivelse + '«)'); }
    tjek(beskeder.length === 0, 'uventede beskeder: ' + beskeder.join(' / '));
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { sb = sb0; IDEER = I0; window.husBesked = hb0; husBesked = hb0; } catch (e) {}
  info.forEach(function (t) { console.log('SELE GEMLEVENDE INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE GEMLEVENDE FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE GEMLEVENDE ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': det, kunden retter, mens et gem er på vej, står i base og på skærm efter næste gem — tekst, cover, format, slide; en andens rettelse bevares'));
}, 600);
