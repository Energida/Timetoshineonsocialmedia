/* NOTIFIKATION, NÅR EN KUNDE UDFØRER EN OPGAVE (Ida 9/12: »jeg vil også gerne have notifikationer når kunder har udført en opgave« · »Ja, byg den«).
   Samme felt som »Inde nu« (liveToastTekst). Første hentning efter åbning noterer kun; en ny udført opgave giver »navn har udført Opgave n.n · titel«; »gjort: false« og samme opgave igen giver ingen. Basen er stubbet, intet gemmes. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var gl = { sb: sb, toast: window.liveToastTekst, inde: window.INDE_NOTI, rig: window.erRigtigKunde }, vist = [], rk = [];
  try {
    tjek(KS_OPG_NOTI === true, 'kontakten KS_OPG_NOTI er slukket');
    var nu = new Date().toISOString();
    sb = { from: function () { var o = { v: '' }; o.select = function () { return o; }; o.like = function (c, v) { o.v = String(v).replace('%', ''); return o; }; o.gte = function () { return o; }; o.limit = function () { return Promise.resolve({ data: rk.filter(function (r) { return r.skema.indexOf(o.v) === 0; }) }); }; return o; } };
    window.liveToastTekst = function (a, b) { vist.push(a + ' | ' + (b || '')); };
    window.erRigtigKunde = function () { return true; };
    VIRKSOMHEDSKODER.ZZNOTI = { virksomhed: 'Lines Blomster', type: 'kursus', forloeb: 'YOU GOT THIS' };
    var lid = ((KURSUS_LEKTIONER || [])[3] || { id: '3-3' }).id;
    rk = [{ kode: 'ZZNOTI', navn: 'Line Holm', skema: 'lektion_gjort_' + lid, svar: { gjort: true }, created_at: nu }];
    INDE_NOTI = null; await indeNotifTjek({ aktive: [] }); await new Promise(function (r) { setTimeout(r, 200); });
    tjek(vist.length === 0, 'første hentning efter åbning gav en bølge: ' + vist.join(' / '));
    rk.push({ kode: 'ZZNOTI', navn: 'Line Holm', skema: 'lektion_gjort_' + lid + 'x', svar: { gjort: true }, created_at: nu });
    rk.push({ kode: 'ZZNOTI', navn: 'Line Holm', skema: 'lektion_gjort_' + lid + 'y', svar: { gjort: false }, created_at: nu });
    await indeNotifTjek({ aktive: [] }); await new Promise(function (r) { setTimeout(r, 200); });
    tjek(vist.length === 1, 'der skulle komme én notifikation om den udførte opgave, men der kom ' + vist.length + ': ' + vist.join(' / '));
    tjek(vist[0] && /^Line Holm har udført Opgave /.test(vist[0]) && /Lines Blomster/.test(vist[0]), 'notifikationen siger ikke »Line Holm har udført Opgave …« med virksomheden: ' + vist[0]);
    vist = []; await indeNotifTjek({ aktive: [] }); await new Promise(function (r) { setTimeout(r, 200); });
    tjek(vist.length === 0, 'samme opgave gav en notifikation igen');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { sb = gl.sb; window.liveToastTekst = gl.toast; INDE_NOTI = gl.inde; window.erRigtigKunde = gl.rig; delete VIRKSOMHEDSKODER.ZZNOTI; }
  fejl.forEach(function (f) { console.log('SELE OPGNOTI FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE OPGNOTI FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE OPGNOTI OK ' + innerWidth + ': Backstage siger til, når en kunde har udført en opgave (' + n + ' tjek)');
})();
