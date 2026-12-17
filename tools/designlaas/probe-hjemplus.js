/* PLUSSET PÅ BACKSTAGES HJEM (Ida 17/12 via Le Chef: »jeg mangler bare det der plus på forsiden, så jeg kan oprette aftaler … skrive ting ind … og idéer til manus«).
   Slukket (HJEM_PLUS_TIL = false): Hjem er som før — intet plus på computeren, telefonens plus åbner Tøm hovedet.
   Tændt: ét plus på Hjem (computer: #bf3RumKnap, telefon: bundmenuens plus) → »Tilføj« med tre valgfliser i rækkefølgen Aftale · Jeg skal bare have skrevet det ned · Idé til manus,
   hver åbner sit eksisterende ark med mikrofon, og hvert gemmer det rigtige sted. Intet skrives i basen: gemmevejene er stubbet. */
(async function () { var B = innerWidth, fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  var plusKnap = function () { var k = document.getElementById('bf3RumKnap'); if (B >= 1000) return vis(k) ? k.querySelector('button') : null; var b = [].filter.call(document.querySelectorAll('.bn-plus'), vis)[0]; return b || null; };
  var luk = function () { try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} var s = document.getElementById('arkSlor'); if (s) s.remove(); };
  var glTil = HJEM_PLUS_TIL, gemt = { aft: null, note: null, manus: null }, glFrom = sb && sb.from, glRB = window.rodebutikGem, glMG = window.manusIdeGemListe, glMH = MANUS_IDEER_HENTET, glML = MANUS_IDEER, glRF = window.refreshKundeAftaler, glKV = window.manusKursusValg;
  try {
    /* 1 · SLUKKET */
    HJEM_PLUS_TIL = false; try { await dashForsideTegn(); } catch (e) {} await V(1200);
    var kol0 = [].map.call(document.querySelectorAll('#hjKolH > *, #hjKolV > *'), function (e) { var r = e.getBoundingClientRect(); return Math.round(r.left) + (B >= 1440 ? ',' + Math.round(r.top) : ''); }).join(' ');
    if (B >= 1000) tjek(!plusKnap(), 'slukket: der står et plus på Hjem på computeren (skal være som før)');
    else { var p0 = plusKnap(); tjek(!!p0, 'slukket: telefonens plus er væk'); if (p0) { p0.click(); await V(500); tjek(!!document.querySelector('#bsFlytMenu .toem-trin1, #toemFoto, #arkSlor'), 'slukket: telefonens plus åbner ikke Tøm hovedet som før'); tjek(!document.querySelector('#bsFlytMenu .bs-valg-ark'), 'slukket: telefonens plus åbner det nye ark'); luk(); await V(200); } }
    /* 2 · TÆNDT */
    HJEM_PLUS_TIL = true; try { await dashForsideTegn(); } catch (e) {} await V(1400);
    var p = plusKnap(); tjek(!!p, 'tændt: intet plus på Hjem');
    var alle = [].filter.call(document.querySelectorAll('#dashMain button, #dashMain [role=button], .bottom-nav button, .bn-plus'), function (b) { return vis(b) && (/^\s*\+\s*$/.test(b.textContent) || b.classList.contains('bn-plus')); });
    tjek(alle.length === 1, 'tændt: ' + alle.length + ' plusser på Hjem (skal være ét)');
    if (p) { var r = p.getBoundingClientRect(); tjek(r.right <= innerWidth && r.left >= 0, 'tændt: plusset står over skærmkanten'); }
    /* PLUSSET SKUBBER INTET NED (Le Chef 17/12, HJFANER faldt): spalternes blokke står i samme højde og venstre kant som slukket, højre spalte er lige bred hele vejen ned, og plusset ligger ikke oven i en flise */
    if (B >= 1000) { var kol1 = [].map.call(document.querySelectorAll('#hjKolH > *, #hjKolV > *'), function (e) { var r = e.getBoundingClientRect(); return Math.round(r.left) + (B >= 1440 ? ',' + Math.round(r.top) : ''); }).join(' ');   /* under 1440 kan en smallere spalte bryde en tekst, så blokkene under rykker ned: kun venstre kant måles dér */ var hb = [].map.call(document.querySelectorAll('#hjKolH > *'), function (e) { return Math.round(e.getBoundingClientRect().width); }).filter(Boolean); tjek(hb.length && Math.max.apply(0, hb) - Math.min.apply(0, hb) <= 1, 'tændt: højre spaltes blokke er ikke lige brede: ' + hb.join('/'));
      tjek(kol0 === kol1, 'tændt: plusset har flyttet Hjems blokke (' + kol0.slice(0, 80) + ' → ' + kol1.slice(0, 80) + ')');
      if (p) { var pr = p.getBoundingClientRect(); [].forEach.call(document.querySelectorAll('#dside-overblik *'), function (e) { var c = getComputedStyle(e); if (c.boxShadow === 'none' && (c.backgroundColor === 'rgba(0, 0, 0, 0)' || c.backgroundColor === 'transparent')) return; var q = e.getBoundingClientRect(); if (q.width < 20 || q.height < 6 || e.contains(p)) return; if (q.left < pr.right && q.right > pr.left && q.top < pr.bottom && q.bottom > pr.top) fejl.push('tændt: plusset ligger oven i ' + (e.id || e.className)); }); } }
    if (p) { p.click(); await V(500); }
    var ark = document.querySelector('#bsFlytMenu .bs-valg-ark'); tjek(!!ark, 'tændt: plusset åbner ikke »Tilføj« med valgfliserne');
    var fl = ark ? [].map.call(ark.querySelectorAll('.valg-flise .valg-ord'), function (e) { return e.textContent.trim(); }) : [];
    tjek(fl.join(' | ') === 'Aftale | Jeg skal bare have skrevet det ned | Idé til manus', 'tændt: valgene er »' + fl.join(' | ') + '«');
    if (ark) { var br = [].map.call(ark.querySelectorAll('.valg-flise'), function (e) { return Math.round(e.getBoundingClientRect().width); }); tjek(br.every(function (w) { return w === br[0]; }), 'valgfliserne er ikke lige brede: ' + br.join('/'));
      [].forEach.call(ark.querySelectorAll('.valg-flise'), function (e) { var q = e.getBoundingClientRect(); if (q.right > innerWidth + 0.5 || q.left < -0.5) fejl.push('en valgflise står over skærmkanten'); tjek(!!e.querySelector('.valg-ik svg path, .valg-ik svg rect, .valg-ik svg circle'), 'valgflisen »' + e.textContent.trim() + '« har intet ikon'); [].forEach.call(e.querySelectorAll('.valg-ik, .valg-ord, .valg-pil'), function (c) { var cr = c.getBoundingClientRect(); if (cr.width > 0 && (cr.right > q.right + 0.5 || cr.left < q.left - 0.5)) fejl.push('»' + e.textContent.trim() + '«: ' + c.className + ' står uden for flisen'); }); }); }
    luk(); await V(200);
    /* gemmevejene stubbes — intet når basen */
    sb.from = function (t) { var c = glFrom.call(sb, t); if (t !== 'kunde_aftaler') return c; return { insert: function (rec) { gemt.aft = rec; return { select: function () { return Promise.resolve({ data: [Object.assign({ id: 'zz1' }, rec)], error: null }); } }; }, select: function () { return c.select.apply(c, arguments); } }; };
    window.refreshKundeAftaler = async function () {}; window.rodebutikGem = function () { gemt.note = (RODEBUTIK || [])[0]; };
    MANUS_IDEER_HENTET = true; MANUS_IDEER = []; window.manusIdeGemListe = async function () { gemt.manus = MANUS_IDEER[0]; return true; };
    window.manusKursusValg = function () { return [{ k: 'Prøvekurset med et langt navn til målingen', n: 'Prøvekurset med et langt navn til målingen' }]; };   /* selen har ingen kurser — et kursus at vælge */
    var mik = function () { var m = document.querySelector('#arkSlor .ark-mik'); return vis(m); };
    var titel = function () { var t = document.querySelector('#arkSlor .ark-t'); return t ? t.textContent.trim() : ''; };
    var skriv = function (v) { var t = document.getElementById('arkTekst'); if (t) { t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); } return !!t; };
    var kant = function (navn) { var a = document.querySelector('#arkSlor .ark'); if (!a) return; [].forEach.call(a.querySelectorAll('*'), function (e) { var q = e.getBoundingClientRect(); if (q.width > 0 && vis(e) && (q.right > innerWidth + 0.5 || q.left < -0.5)) fejl.push(navn + ': ' + (e.className || e.tagName) + ' står over skærmkanten'); }); };
    /* Aftale */
    bf3HjemPlusArk(); await V(300); var f1 = [].filter.call(document.querySelectorAll('#bsFlytMenu .valg-flise'), vis); if (f1[0]) f1[0].click(); await V(600);
    tjek(titel() === 'Ny aftale', 'Aftale åbner »' + titel() + '«, ikke »Ny aftale«'); tjek(mik(), 'Ny aftale har ingen mikrofon'); tjek(!!document.getElementById('bf3AftDato') && !!document.getElementById('bf3AftTid'), 'Ny aftale mangler dag og klokkeslæt'); kant('Ny aftale');
    skriv('Møde med trykkeriet om de nye kort og plakaterne til foråret ' + 'x'.repeat(40)); try { await arkSend(); } catch (e) {} await V(500);
    tjek(!!gemt.aft && gemt.aft.kode === 'ENERGIDA' && /trykkeriet/.test(gemt.aft.titel || ''), 'Aftalen er ikke gemt i kunde_aftaler som Energidas aftale');
    luk(); await V(200);
    /* Jeg skal bare have skrevet det ned */
    var nRB = (RODEBUTIK || []).length;
    bf3HjemPlusArk(); await V(300); var f2 = [].filter.call(document.querySelectorAll('#bsFlytMenu .valg-flise'), vis); if (f2[1]) f2[1].click(); await V(600);
    tjek(titel() === 'Tøm hovedet', 'Noten åbner »' + titel() + '«, ikke »Tøm hovedet«'); tjek(mik(), 'Tøm hovedet (noten) har ingen mikrofon'); tjek(!vis(document.getElementById('bf3ArkDrop')), 'noten viser stadig »Hvor hører det hjemme?«'); kant('Noten');
    skriv('Husk at bestille nye visitkort'); try { await arkSend(); } catch (e) {} await V(500);
    tjek(!!gemt.note && gemt.note.t === 'Husk at bestille nye visitkort' && RODEBUTIK.length === nRB + 1, 'noten er ikke gemt i »Jeg skal bare have skrevet det ned«');
    if (gemt.note) RODEBUTIK = RODEBUTIK.filter(function (x) { return x !== gemt.note; });
    luk(); await V(200);
    /* Idé til manus */
    bf3HjemPlusArk(); await V(300); var f3 = [].filter.call(document.querySelectorAll('#bsFlytMenu .valg-flise'), vis); if (f3[2]) f3[2].click(); await V(600);
    tjek(titel() === 'Hvad skal tilføjes til manus?', 'Idé til manus åbner »' + titel() + '«'); tjek(mik(), 'Idé til manus har ingen mikrofon'); tjek(vis(document.getElementById('bf3KursusRk')), 'Idé til manus mangler »Hvilket onlinekursus?«'); tjek(!vis(document.getElementById('bf3ArkDrop')), 'Idé til manus viser stadig »Hvor hører det hjemme?«'); kant('Idé til manus');
    var kv = (typeof manusKursusValg === 'function' ? manusKursusValg() : [])[0]; if (kv) { try { bf3DropVaelg('nyIdeKursus', kv.k); } catch (e) {} }
    skriv('Lektion om at sige nej uden dårlig samvittighed'); try { await arkSend(); } catch (e) {} await V(500);
    tjek(!!kv && !!gemt.manus && /sige nej/.test(gemt.manus.t) && gemt.manus.kursus === kv.k, 'idéen er ikke gemt i manus-idéerne med kurset');
    luk(); await V(200);
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { sb.from = glFrom; window.rodebutikGem = glRB; window.manusIdeGemListe = glMG; MANUS_IDEER_HENTET = glMH; MANUS_IDEER = glML; window.refreshKundeAftaler = glRF; window.manusKursusValg = glKV; HJEM_PLUS_TIL = glTil; try { dashForsideTegn(); } catch (e) {} luk(); }
  if (glTil !== true) fejl.unshift('udgaven: HJEM_PLUS_TIL er ikke tændt (Idas ja 17/12: plusset skal stå på Hjem)');   /* byggetrådens strenge linje, lagt ind efter alle målinger, så prøven altid skriver sit svar */
  fejl.forEach(function (f) { console.log('SELE HJEMPLUS FEJL ' + B + ': ' + f); });
  console.log(fejl.length ? 'SELE HJEMPLUS FEJL ' + B + ': ' + fejl.length + ' fund' : 'SELE HJEMPLUS OK ' + B + ': ét plus på Hjem, tre valg, hvert ark med mikrofon og gemt det rigtige sted; slukket som før (' + n + ' tjek)');
})();
