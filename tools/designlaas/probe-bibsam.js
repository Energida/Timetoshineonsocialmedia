/* BIBSAM (Le Chef 20/12 for Ida: »ingen sammenhæng i mit bibliotek … jeg kan ikke oprette noget«). Backstage, Biblioteket, falsk database formet som Idas (intet sendes). Tænder selv BIB_SAM_TIL.
   A · kontakten findes og står slukket; slukket giver plusset det gamle · B · forsiden: plusset »Ny dør · Ny sektion · Ny note«, »Ny dør i <sektion>« opretter døren i den sektion, »Ny sektion« opretter en sektion ·
   C · en dør: plusset »Nyt emne · Ny gruppe«, »Ny gruppe« og »Nyt emne i <gruppe>« opretter dér · D · et emne: hver note har et synligt ⋯ med kun Omdøb · Flyt · Slet; Flyt kan sende noten ind i den tomme dør Energibanken. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ark = null; var synl = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); var c = getComputedStyle(e); return q.width > 2 && q.height > 2 && c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05; };
  var ord = function () { return ark ? ark.rk.map(function (r) { return String(r[3] || r[0]).replace(/<[^>]+>/g, ''); }) : []; };
  var vaelg = async function (navn) { var r = ark && ark.rk.find(function (x) { return String(x[3] || x[0]).replace(/<[^>]+>/g, '') === navn; }); ark = null; if (r) { (new Function(r[1]))(); await V(500); } return !!r; };
  var skriv = async function (art, afs, tekst) { var q = '.se-nyrk[data-se-ny="' + art + '"]' + (afs ? '[data-se-afs="' + afs + '"]' : ''); var i = b2Lag().querySelector(q + ' input'); if (!i) return false; i.focus(); i.value = tekst; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await V(800); return true; };
  var plus = async function () { ark = null; var p = document.querySelector('#bf3RumKnap button'); if (synl(p)) p.click(); else bsBundPlus(); await V(400); };
  try {
    for (var v = 0; v < 80 && typeof bib2Gaa !== 'function'; v++) await V(150);
    var nr = 0;
    sb.from = function (tab) { var st = { op: 'select', rec: null, eq: [] }; var b = { insert: function (r) { st.op = 'insert'; st.rec = r; return b; }, update: function (r) { st.op = 'update'; st.rec = r; return b; }, select: function () { return b; }, eq: function (k, x) { st.eq.push([k, x]); return b; }, is: function () { return b; }, order: function () { return b; }, in: function () { return b; }, not: function () { return b; }, limit: function () { return b; }, range: function () { return b; },
      then: function (ok, no) { var d = st.op === 'insert' ? [Object.assign({ id: 'ny' + (++nr), rettet: new Date().toISOString() }, st.rec)] : st.op === 'update' ? [{ id: (st.eq[0] || [])[1], rettet: new Date().toISOString() }] : []; return Promise.resolve({ data: d, error: null }).then(ok, no); } }; return b; };
    window.mrRumHent = async function () {}; try { dagensKortLuk(); } catch (e) {}
    MR_RUM = [{ id: 'bibrod', navn: 'Biblioteket', aktiv: true }];
    BIB2.emner = [
      { id: 's1', foraelder_id: null, niveau: 'sektion', navn: 'Viden', raekkefolge: 0 },
      { id: 'dE', foraelder_id: 's1', niveau: 'doer', navn: 'Energibanken', raekkefolge: 0 },
      { id: 'dR', foraelder_id: 's1', niveau: 'doer', navn: 'Energidas redskaber', raekkefolge: 1 },
      { id: 'gM', foraelder_id: 'dR', niveau: 'gruppe', navn: 'Modeller', raekkefolge: 0 },
      { id: 'e1', foraelder_id: 'gM', niveau: 'emne', navn: 'Energifælden', raekkefolge: 0 },
      { id: 'sA', foraelder_id: null, niveau: 'sektion', navn: 'Andet', raekkefolge: 99 },
      { id: 'dI', foraelder_id: 'sA', niveau: 'doer', navn: 'Ikke placeret endnu', raekkefolge: 0 },
      { id: 'gI', foraelder_id: 'dI', niveau: 'gruppe', navn: 'Noter fra hovedet', raekkefolge: 0 },
      { id: 'eI', foraelder_id: 'gI', niveau: 'emne', navn: 'Ikke placeret endnu', raekkefolge: 0 }
    ];
    BIB2.ting = [
      { id: 't1', titel: 'Energifælden i tre trin', tekst: '', afsnit: 'Manus', hvad: 'manus', hvis_ord: 'egne', status: 'gaelder', emner: ['e1'], raekkefolge: 0, rettet: '2026-12-01T00:00:00Z' },
      { id: 'n1', titel: 'Idé om morgenrutiner', tekst: '', afsnit: 'Noter fra hovedet', hvad: 'note', hvis_ord: 'egne', status: 'gaelder', emner: ['eI'], raekkefolge: 0, rettet: '2026-12-01T00:00:00Z' }
    ];
    BIB2.tomme = {}; BIB2.aabne = {}; BIB2.klar = true; BIB2.gammel = false; window.b2Hent = async function () {}; try { b2Selects.c = null; } catch (e) {}
    window.bf3ValgArk = function (t, rk) { ark = { t: t, rk: rk }; };
    await vidensbankAabn(); await V(1000);
    /* A */
    T(typeof BIB_SAM_TIL !== 'undefined', 'A · kontakten BIB_SAM_TIL findes ikke — plusset tilbyder stadig »Nyt underemne« (en dør) på forsiden, og grupper og sektioner kan ikke oprettes');
    if (typeof BIB_SAM_TIL === 'undefined') throw new Error('ingen kontakt');
    T(BIB_SAM_TIL === false, 'A · kontakten står ikke slukket');
    bib2Gaa('forside'); await V(500); await plus(); T(ord().join(' · ') === 'Nyt underemne · Note', 'A · slukket: plusset på forsiden er ikke som før (' + ord().join(' · ') + ')');
    BIB_SAM_TIL = true;
    /* B · forsiden */
    bib2Gaa('forside'); await V(600); await plus();
    T(ord().join(' · ') === 'Ny dør · Ny sektion · Ny note', 'B · forsidens plus tilbyder »' + ord().join(' · ') + '«');
    T(await vaelg('Ny dør') && document.activeElement && document.activeElement.closest && !!document.activeElement.closest('.se-nyrk[data-se-ny="dor"]'), 'B · »Ny dør« sætter ikke fokus i rækken »Ny dør«');
    var rk = b2Lag().querySelector('.se-nyrk[data-se-ny="dor"][data-se-afs="s1"] input'); T(rk && rk.placeholder === 'Ny dør i Viden' && synl(rk), 'B · rækken »Ny dør i Viden« står ikke under sektionen');
    await skriv('dor', 's1', 'Kurser'); var kd = BIB2.emner.find(function (x) { return x.navn === 'Kurser'; });
    T(kd && kd.niveau === 'doer' && kd.foraelder_id === 's1' && !!b2Lag().querySelector('[data-dor="' + kd.id + '"]'), 'B · »Ny dør i Viden« opretter ikke døren i Viden');
    await skriv('sektion', '', 'Projekter'); var ks = BIB2.emner.find(function (x) { return x.navn === 'Projekter'; });
    T(ks && ks.niveau === 'sektion' && !ks.foraelder_id, 'B · »Ny sektion« opretter ikke en sektion');
    /* C · en dør */
    bib2Gaa('dor', 'dR'); await V(600); await plus();
    T(ord().join(' · ') === 'Nyt emne · Ny gruppe', 'C · dørens plus tilbyder »' + ord().join(' · ') + '«');
    await skriv('gruppe', 'dR', 'Øvelser'); var kg = BIB2.emner.find(function (x) { return x.navn === 'Øvelser'; });
    T(kg && kg.niveau === 'gruppe' && kg.foraelder_id === 'dR', 'C · »Ny gruppe« opretter ikke en gruppe i døren');
    T(!!(kg && b2Lag().querySelector('.se-nyrk[data-se-ny="emneI"][data-se-afs="' + kg.id + '"]')), 'C · den nye gruppe har ingen række »Nyt emne i Øvelser«');
    await skriv('emneI', 'gM', 'Shinebarometeret'); var ke = BIB2.emner.find(function (x) { return x.navn === 'Shinebarometeret'; });
    T(ke && ke.niveau === 'emne' && ke.foraelder_id === 'gM', 'C · »Nyt emne i Modeller« opretter ikke emnet i gruppen');
    bib2Gaa('dor', 'dE'); await V(500); await skriv('emneI', 'dE', 'Morgenrutiner'); var km = BIB2.emner.find(function (x) { return x.navn === 'Morgenrutiner'; });
    T(km && km.foraelder_id === 'dE', 'C · »Nyt emne« i den tomme dør Energibanken virker ikke');
    /* D · notens ⋯ og Flyt */
    BIB2.aabne = {}; bib2Gaa('emne', 'eI'); await V(700);
    var pr = b2Lag().querySelector('.bb-fl[data-id="n1"] .bsam-prik');
    T(synl(pr), 'D · noten i »Ikke placeret endnu« har intet synligt ⋯');
    if (pr) { ark = null; pr.click(); await V(300); }
    T(ord().join(' · ') === 'Omdøb · Flyt · Slet', 'D · notens ⋯ tilbyder »' + ord().join(' · ') + '« (skal være Omdøb · Flyt · Slet)');
    await vaelg('Flyt'); var fv = ord();
    T(fv.indexOf('Energibanken › Morgenrutiner') > -1 && fv.indexOf('Energidas redskaber › Modeller › Energifælden') > -1, 'D · »Flyt« viser ikke emnerne (' + fv.slice(0, 4).join(' | ') + ')');
    T(fv.indexOf('Energibanken › Noter') > -1, 'D · »Flyt« tilbyder ikke Energibanken › Noter');
    await vaelg('Energibanken › Morgenrutiner'); await V(600);
    T((b2Ting('n1').emner || []).join() === km.id, 'D · noten blev ikke flyttet til Energibanken › Morgenrutiner (' + (b2Ting('n1').emner || []).join() + ')');
    /* E · menuerne på døre har kun de tre valg */
    bib2Gaa('forside'); await V(500); ark = null; var d = b2Lag().querySelector('[data-dor="dE"]'); if (d) { d.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await V(300); }
    T(ord().join(' · ') === 'Omdøb · Flyt · Slet', 'E · dørens menu tilbyder »' + ord().join(' · ') + '«');
  } catch (e) { if (e.message !== 'ingen kontakt') fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { BIB_SAM_TIL = false; } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE BIBSAM FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE BIBSAM FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE BIBSAM OK ' + innerWidth + ': Biblioteket hænger sammen — plusset tilbyder sidens egne ting, opret direkte på siden, notens ⋯ har Omdøb · Flyt · Slet (' + n + ' tjek)');
})();
