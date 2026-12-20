/* BIBSAM (Le Chef 20/12 for Ida: »ingen sammenhæng i mit bibliotek … jeg kan ikke oprette noget«). Backstage, Biblioteket, falsk database formet som Idas (intet sendes). Tænder selv BIB_SAM_TIL.
   A · kontakten findes og står tændt (Ida 20/12); slukket giver plusset det gamle · B · forsiden: plusset »Ny dør · Ny sektion · Ny note«, »Ny dør i <sektion>« opretter døren i den sektion, »Ny sektion« opretter en sektion ·
   C · en dør: plusset »Nyt emne · Ny gruppe«, »Ny gruppe« og »Nyt emne i <gruppe>« opretter dér · D · et emne: hver note har et synligt ⋯ med kun Omdøb · Flyt · Slet; Flyt kan sende noten ind i den tomme dør Energibanken. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ark = null; var synl = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); var c = getComputedStyle(e); return q.width > 2 && q.height > 2 && c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05; };
  var ord = function () { return ark ? ark.rk.map(function (r) { return String(r[3] || r[0]).replace(/<[^>]+>/g, ''); }) : []; };
  var vaelg = async function (navn) { var r = ark && ark.rk.find(function (x) { return String(x[3] || x[0]).replace(/<[^>]+>/g, '') === navn; }); ark = null; if (r) { (new Function(r[1]))(); await V(500); } return !!r; };
  var skriv = async function (art, afs, tekst) { var q = '.se-nyrk[data-se-ny="' + art + '"]' + (afs ? '[data-se-afs="' + afs + '"]' : ''); var i = b2Lag().querySelector(q + ' input'); if (!i) return false; i.focus(); i.value = tekst; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await V(800); return true; };
  var vent = async function (f, ms) { for (var t = 0; t < ms; t += 50) { if (f()) return true; await V(50); } return !!f(); };   /* BIBSAM-B 20/12: venter på tilstanden (højst ms) i stedet for en fast pause — lige så strengt, også på GitHubs langsomme maskine */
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
      { id: 'n2', titel: 'Spørgsmål til næste live', tekst: '', afsnit: 'Noter fra hovedet', hvad: 'note', hvis_ord: 'egne', status: 'gaelder', emner: ['eI'], raekkefolge: 1, rettet: '2026-12-01T00:00:00Z' },
      { id: 'n1', titel: 'Idé om morgenrutiner', tekst: '', afsnit: 'Noter fra hovedet', hvad: 'note', hvis_ord: 'egne', status: 'gaelder', emner: ['eI'], raekkefolge: 0, rettet: '2026-12-01T00:00:00Z' }
    ];
    BIB2.tomme = {}; BIB2.aabne = {}; BIB2.klar = true; BIB2.gammel = false; window.b2Hent = async function () {}; try { b2Selects.c = null; } catch (e) {}
    window.bf3ValgArk = function (t, rk) { ark = { t: t, rk: rk }; };
    await vidensbankAabn(); await V(1000);
    /* A */
    T(typeof BIB_SAM_TIL !== 'undefined', 'A · kontakten BIB_SAM_TIL findes ikke — plusset tilbyder stadig »Nyt underemne« (en dør) på forsiden, og grupper og sektioner kan ikke oprettes');
    if (typeof BIB_SAM_TIL === 'undefined') throw new Error('ingen kontakt');
    T(BIB_SAM_TIL === true, 'A · kontakten står ikke tændt (Ida 20/12: »Ja, læg det ud«)');
    BIB_SAM_TIL = false; bib2Gaa('forside'); await V(500); await plus(); T(ord().join(' · ') === 'Nyt underemne · Note', 'A · slukket: plusset på forsiden er ikke som før (' + ord().join(' · ') + ')');
    BIB_SAM_TIL = true;
    var ingenRk = function (sted) { T(!b2Lag().querySelector('.se-nyrk'), sted + ': der står plus-rækker i listen (kun plusset er vejen ind, Ida 20/12)'); };
    /* B · forsiden */
    bib2Gaa('forside'); await V(600); ingenRk('B · forsiden');
    var afd = [].slice.call(b2Lag().querySelectorAll('.bsam-afd'));
    T(afd.length === 2 && afd.every(function (a) { var o = a.querySelector(':scope > .bb-sek'); return o && synl(o) && a.querySelector(':scope > .bb-doere'); }), 'B · ikke hver sektion står i sin egen baggrundsflise med overskriften inde i flisen (' + afd.length + ' fliser)');
    T(afd.length > 1 && /Andet/.test((afd[1].querySelector('.bb-sek') || {}).textContent || ''), 'B · »Ikke placeret endnu« står uden sektionens overskrift');
    var df = b2Lag().querySelector('[data-dor="dE"]'); if (df) { var q = df.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(df); var tq = r.getBoundingClientRect(); T(Math.abs((tq.top + tq.bottom) / 2 - (q.top + q.bottom) / 2) <= 2, 'B · dørens navn står ikke midt i flisen (' + Math.round((tq.top + tq.bottom) / 2 - (q.top + q.bottom) / 2) + ' px)'); }
    await plus(); T(ord().join(' · ') === 'Ny dør i Viden · Ny sektion · Ny note', 'B · forsidens plus tilbyder »' + ord().join(' · ') + '«');
    await vaelg('Ny dør i Viden'); var rk = b2Lag().querySelector('.bsam-afd[data-afd="s1"] .se-nyrk[data-se-ny="dor"] input');
    T(rk && document.activeElement === rk, 'B · »Ny dør i Viden« åbner ikke en række med fokus i Videns flise');
    if (rk) { var bg = getComputedStyle(rk).backgroundColor; T(bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent', 'B · feltet har en kasse inden i (' + bg + ')'); }
    await skriv('dor', 's1', 'Kurser'); var kd = BIB2.emner.find(function (x) { return x.navn === 'Kurser'; });
    T(kd && kd.niveau === 'doer' && kd.foraelder_id === 's1' && !!b2Lag().querySelector('.bsam-afd[data-afd="s1"] [data-dor="' + kd.id + '"]'), 'B · »Ny dør i Viden« opretter ikke døren i Videns flise');
    var klar = function () { var i = b2Lag().querySelector('.bsam-afd[data-afd="s1"] .se-nyrk[data-se-ny="dor"] input'); return i && !i.disabled && document.activeElement === i ? i : null; };
    T(await vent(klar, 5000), 'B · rækken står ikke klar til den næste dør (med fokus)');
    var ri = klar() || b2Lag().querySelector('.se-nyrk input'); if (ri) { ri.blur(); document.body.focus(); }
    T(await vent(function () { return !b2Lag().querySelector('.se-nyrk'); }, 2000), 'B · den tomme række forsvinder ikke, når man går fra den');
    T(!(await vent(function () { return !!b2Lag().querySelector('.se-nyrk'); }, 800)), 'B · den tomme række kommer igen efter, man er gået fra den');
    /* B3 · vindue uden fokus (GitHubs headless, rød 2 gange 20/12): blur/focus-hændelserne sendes ikke, men activeElement skifter. Rækken skal alligevel forsvinde */
    var stop = function (e) { e.stopImmediatePropagation(); }; ['blur', 'focusout', 'focus', 'focusin'].forEach(function (h) { window.addEventListener(h, stop, true); });
    try {
      await plus(); await vaelg('Ny dør i Viden'); var ri3 = b2Lag().querySelector('.se-nyrk[data-se-ny="dor"] input');
      T(!!ri3 && document.activeElement === ri3, 'B3 · rækken får ikke fokus uden fokus-hændelser');
      await V(400); T(!!b2Lag().querySelector('.se-nyrk'), 'B3 · rækken forsvinder af sig selv, mens man står i den');
      if (ri3) { ri3.blur(); document.body.focus(); }
      T(await vent(function () { return !b2Lag().querySelector('.se-nyrk'); }, 2000), 'B3 · den tomme række forsvinder ikke uden fokus-hændelser (som hos GitHub)');
    } finally { ['blur', 'focusout', 'focus', 'focusin'].forEach(function (h) { window.removeEventListener(h, stop, true); }); }
    /* B2 · langsom gemning (som på GitHubs maskine): går man fra rækken, mens døren gemmes, må rækken ikke dukke op igen og tage fokus */
    var nyE = b2NyEmne; window.b2NyEmne = async function () { var a = arguments, s2 = this; await V(1500); return nyE.apply(s2, a); };
    try {
      await plus(); await vaelg('Ny dør i Viden'); var ri2 = b2Lag().querySelector('.se-nyrk[data-se-ny="dor"] input');
      if (ri2) { ri2.focus(); ri2.value = 'Langsom dør'; ri2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await V(200);
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); ri2.blur(); document.body.focus(); }
      T(await vent(function () { return BIB2.emner.some(function (x) { return x.navn === 'Langsom dør'; }); }, 5000), 'B2 · den langsomme dør blev ikke gemt');
      await V(900);
      T(!b2Lag().querySelector('.se-nyrk'), 'B2 · rækken dukker op igen, efter man er gået fra den under en langsom gemning');
      T(!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.se-nyrk')), 'B2 · rækken tager fokus igen, efter man er gået fra den');
    } finally { window.b2NyEmne = nyE; }
    await plus(); await vaelg('Ny sektion'); await skriv('sektion', '', 'Projekter'); var ks = BIB2.emner.find(function (x) { return x.navn === 'Projekter'; });
    T(ks && ks.niveau === 'sektion' && !ks.foraelder_id && !!b2Lag().querySelector('.bsam-afd[data-afd="' + ks.id + '"]'), 'B · »Ny sektion« opretter ikke en sektion med egen flise');
    /* C · en dør */
    bib2Gaa('dor', 'dR'); await V(600); ingenRk('C · døren'); await plus();
    T(ord().join(' · ') === 'Nyt emne i Modeller · Ny gruppe', 'C · dørens plus tilbyder »' + ord().join(' · ') + '«');
    T(!!b2Lag().querySelector('.bsam-afd[data-afd="gM"] > .bb-sek'), 'C · gruppen Modeller står ikke i sin egen flise med overskriften');
    await vaelg('Ny gruppe'); await skriv('gruppe', 'dR', 'Øvelser'); var kg = BIB2.emner.find(function (x) { return x.navn === 'Øvelser'; });
    T(kg && kg.niveau === 'gruppe' && kg.foraelder_id === 'dR', 'C · »Ny gruppe« opretter ikke en gruppe i døren');
    await plus(); await vaelg('Nyt emne i Modeller'); await skriv('emneI', 'gM', 'Hofretter'); var ke = BIB2.emner.find(function (x) { return x.navn === 'Hofretter'; });
    T(ke && ke.niveau === 'emne' && ke.foraelder_id === 'gM', 'C · »Nyt emne i Modeller« opretter ikke emnet i gruppen');
    bib2Gaa('dor', 'dE'); await V(500); await plus(); T(ord().join(' · ') === 'Nyt emne · Ny gruppe', 'C · den tomme dør Energibankens plus tilbyder »' + ord().join(' · ') + '«');
    await vaelg('Nyt emne'); await skriv('emneI', 'dE', 'Morgenrutiner'); var km = BIB2.emner.find(function (x) { return x.navn === 'Morgenrutiner'; });
    T(km && km.foraelder_id === 'dE', 'C · »Nyt emne« i den tomme dør Energibanken virker ikke');
    /* D · notens ⋯ og Flyt */
    BIB2.aabne = {}; bib2Gaa('emne', 'eI'); await V(700);
    var pr = b2Lag().querySelector('.bb-fl[data-id="n1"] .bsam-prik');
    T(synl(pr), 'D · noten i »Ikke placeret endnu« har intet synligt ⋯');
    ingenRk('D · emnet');
    var fl = b2Lag().querySelector('.bb-fl[data-id="n1"]'); T(!synl(fl.querySelector(':scope > .bs3-et')), 'D · noten har stadig etiketten »Note« og stregen over titlen');
    var sym = [].filter.call(fl.querySelectorAll('.bb-rhd button, .bb-rhd i'), function (x) { return synl(x) && !x.classList.contains('bb-rtit') && !(x.tagName === 'I' && !synl(x)); }).filter(function (x) { return !x.closest('.bb-rtit') || synl(x); });
    T(!synl(fl.querySelector('.bb-rtit .bb-chev')) && synl(fl.querySelector('.bb-grib')), 'D · noten viser ikke kun ⋯ og grebet (pilen står der stadig)');
    if (pr) { ark = null; pr.click(); await V(300); }
    T(ord().join(' · ') === 'Omdøb · Flyt · Slet', 'D · notens ⋯ tilbyder »' + ord().join(' · ') + '« (skal være Omdøb · Flyt · Slet)');
    await vaelg('Flyt'); var fv = ord();
    T(fv.indexOf('Energibanken › Morgenrutiner') > -1 && fv.indexOf('Energidas redskaber › Modeller › Energifælden') > -1, 'D · »Flyt« viser ikke emnerne (' + fv.slice(0, 4).join(' | ') + ')');
    T(fv.indexOf('Energibanken › Noter') > -1, 'D · »Flyt« tilbyder ikke Energibanken › Noter');
    await vaelg('Energibanken › Morgenrutiner'); await V(600);
    T((b2Ting('n1').emner || []).join() === km.id, 'D · noten blev ikke flyttet til Energibanken › Morgenrutiner (' + (b2Ting('n1').emner || []).join() + ')');
    /* tryk på titlen folder noten ud */
    bib2Gaa('emne', 'eI'); await V(500); var tt = b2Lag().querySelector('.bb-fl[data-id="n2"] .bb-rtit'); if (tt) { tt.click(); await V(500); } T(!!b2Lag().querySelector('.bb-fl.aaben[data-id="n2"]'), 'D · et tryk på titlen folder ikke noten ud');
    await plus(); T(ord().join(' · ') === 'Ny note i Noter fra hovedet · Ny dropdown', 'D · emnets plus tilbyder »' + ord().join(' · ') + '«');
    await vaelg('Ny dropdown'); await skriv('dropdown', '', 'Citater'); T(b2Afsnit('eI').some(function (g) { return g.navn === 'Citater'; }) && !!b2Lag().querySelector('.bb-sg[data-afsnit="Citater"] .se-nyrk[data-se-ny="note"] input'), 'D · »Ny dropdown« opretter ikke dropdownen med en række klar til første note');
    /* E · menuerne på døre har kun de tre valg */
    bib2Gaa('forside'); await V(500); ark = null; var d = b2Lag().querySelector('[data-dor="dE"]'); if (d) { d.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await V(300); }
    T(ord().join(' · ') === 'Omdøb · Flyt · Slet', 'E · dørens menu tilbyder »' + ord().join(' · ') + '«');
  } catch (e) { if (e.message !== 'ingen kontakt') fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { BIB_SAM_TIL = true; } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE BIBSAM FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE BIBSAM FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE BIBSAM OK ' + innerWidth + ': Biblioteket hænger sammen — plusset tilbyder sidens egne ting, opret direkte på siden, notens ⋯ har Omdøb · Flyt · Slet (' + n + ' tjek)');
})();
