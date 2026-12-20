/* BIBRET (Le Chef 20/12 for Ida: »jeg kan ikke oprette noget eller gøre noget på de forskellige sider«). Backstage, Biblioteket, falsk database (intet sendes):
   A · en ny dropdown, der endnu ingen noter har, er der stadig, når Biblioteket hentes forfra (før: kun i hukommelsen, væk ved genindlæsning)
   B · en note i »Ikke placeret endnu« kan flyttes ind i en dør uden emner (»Energibanken«): døren står i »Flyt til emne«, og noten lander i døren under »Noter«
   C · en dør med emner har stadig sine emner i vælgeren, og »Ikke placeret endnu« tilbydes ikke som dør. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 80 && typeof bib2Gaa !== 'function'; v++) await V(150);
    var nr = 0, kald = [];
    sb.from = function (tab) { var st = { op: 'select', rec: null, eq: [] }; var b = { insert: function (r) { st.op = 'insert'; st.rec = r; return b; }, update: function (r) { st.op = 'update'; st.rec = r; return b; }, select: function () { return b; }, eq: function (k, x) { st.eq.push([k, x]); return b; }, is: function () { return b; }, order: function () { return b; }, in: function () { return b; }, not: function () { return b; }, limit: function () { return b; }, range: function () { return b; },
      then: function (ok, no) { kald.push(tab + ':' + st.op); var d = st.op === 'insert' ? [Object.assign({ id: 'ny' + (++nr), rettet: new Date().toISOString() }, st.rec)] : st.op === 'update' ? [{ id: (st.eq[0] || [])[1], rettet: new Date().toISOString() }] : []; return Promise.resolve({ data: d, error: null }).then(ok, no); } }; return b; };
    window.mrRumHent = async function () {}; try { dagensKortLuk(); } catch (e) {}
    try { localStorage.removeItem('bib2_tomme'); } catch (e) {}
    MR_RUM = [{ id: 'bibrod', navn: 'Biblioteket', aktiv: true }];
    BIB2.emner = [
      { id: 's1', foraelder_id: null, niveau: 'sektion', navn: 'Viden', raekkefolge: 0 },
      { id: 'dE', foraelder_id: 's1', niveau: 'doer', navn: 'Energibanken', raekkefolge: 0 },
      { id: 'dR', foraelder_id: 's1', niveau: 'doer', navn: 'Energidas redskaber', raekkefolge: 1 },
      { id: 'e1', foraelder_id: 'dR', niveau: 'emne', navn: 'Energifælden', raekkefolge: 0 },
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
    await vidensbankAabn(); await V(1000);
    /* A · ny dropdown overlever, at Biblioteket hentes forfra */
    bib2Gaa('emne', 'e1'); await V(600);
    if (typeof BIB_SAM_TIL !== 'undefined' && BIB_SAM_TIL === true) { bsamNyHer('dropdown', ''); await V(300); }   /* lås 20/12: rækken åbnes af plussets »Ny dropdown« */
    var i = b2Lag().querySelector('.se-nyrk[data-se-ny="dropdown"] input');
    T(!!i, 'A · rækken »Ny dropdown« findes ikke på emnet');
    if (i) { i.focus(); i.value = 'Citater'; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await V(700); }
    T(b2Afsnit('e1').some(function (g) { return g.navn === 'Citater'; }), 'A · dropdownen »Citater« blev ikke oprettet');
    BIB2.tomme = {}; try { b2Tegn.hentet = false; } catch (e) {}   /* som når siden genindlæses: hukommelsen er tom */
    bib2Gaa('forside'); await V(300); bib2Gaa('emne', 'e1'); await V(600);
    T(b2Afsnit('e1').some(function (g) { return g.navn === 'Citater'; }) && [].some.call(b2Lag().querySelectorAll('.bb-sg'), function (x) { return x.dataset.afsnit === 'Citater'; }), 'A · den nye dropdown »Citater« er væk, når Biblioteket hentes forfra (den blev aldrig gemt)');
    /* B · flyt en note ind i en tom dør */
    BIB2.aabne = { 'r|n1': true }; bib2Gaa('emne', 'eI'); await V(700);
    var sel = b2Lag().querySelector('.bb-fl[data-id="n1"] select[data-a=flytemne]');
    T(!!sel, 'B · vælgeren »Flyt til emne« findes ikke på den åbne note');
    var opt = sel ? [].find.call(sel.options, function (o) { return o.parentElement && o.parentElement.label === 'Energibanken'; }) : null;
    T(!!opt, 'B · den tomme dør »Energibanken« står ikke i »Flyt til emne« — noten kan ikke flyttes derind');
    if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(1200); }
    var t = b2Ting('n1'), m = t && (t.emner || []).map(b2Emne).filter(Boolean)[0];
    T(!!(m && m.foraelder_id === 'dE' && m.niveau === 'emne'), 'B · noten ligger ikke i Energibanken efter flytningen (' + (m ? m.navn + ' under ' + m.foraelder_id : 'intet emne') + ')');
    T((t.emner || []).indexOf('eI') < 0, 'B · noten står stadig i »Ikke placeret endnu«');
    bib2Gaa('dor', 'dE'); await V(500);
    T(!!(m && b2Lag().querySelector('[data-emne="' + m.id + '"]')), 'B · Energibanken viser ikke, hvor noten ligger');
    /* C · vælgeren har stadig emnerne, og ikke »Ikke placeret endnu« som dør */
    try { b2Selects.c = null; } catch (e) {} var h = b2Selects();
    T(h.indexOf('value="e1"') > -1, 'C · emnet Energifælden mangler i vælgeren');
    T(h.indexOf('value="dor:dI"') < 0, 'C · »Ikke placeret endnu« tilbydes som dør');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { localStorage.removeItem('bib2_tomme'); } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE BIBRET FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE BIBRET FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE BIBRET OK ' + innerWidth + ': en ny dropdown gemmes, og en note kan flyttes ind i en tom dør (' + n + ' tjek)');
})();
