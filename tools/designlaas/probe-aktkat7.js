/* AKTKAT7 (Ida 15/12 via Le Chef: »Praktiske opgaver« i stedet for Driftsudgifter, »Familie og venner«, »synes ikke at måltider og søvn hører sammen - så måske ro og hvile og måltider?«):
   0 · TÆNDT som standard (Idas klik 15/12: »Ja, læg det ud«)
   A · kontakten slukket: alt som før (de gamle navne)
   B · tændt: syv kategorier i rækkefølge; Idas fælles liste (akt:kontoudtog, her som kopi) står først under de nye navne; ekspertens nye lægges oven i, men ikke hvor hun har noget tilsvarende
   C · kundens GAMLE poster og egne forslag vises under de nye navne: i kontoudtoget, i kortet på posten, i valgets liste og i Backstages »Føj til fælles forslag« — »Måltider og pauser« deles: kaffepause/lur under »Ro og hvile«, frokost under »Måltider«
   D · intet i data skrives om: kundens svar og Idas liste er tegn for tegn som før. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {} window.kursusGem = async function () { return true; };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen'].forEach(function (t, i) { if (mm && mm.lektioner[i]) mm.lektioner[i].titel = t; });
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); oevelserFlet();
    var IDA = [{ akt: ['Gjorde mig klar', 'Handlede ind', 'Lavede mad', 'Vaskede tøj', 'Hentede børn', 'Var til tandlæge'], navn: 'Driftsudgifter' }, { akt: ['Betjente kunder', 'Var til møde', 'Svarede på mails', 'Bestilte varer', 'Lavede bogføring', 'Planlagde arbejdsdagen', 'Sociale Medier'], navn: 'Arbejde' }, { akt: ['Kørte på arbejde', 'Tog bussen', 'Cyklede hjem', 'Gik til en aftale', 'Ventede på toget'], navn: 'Transport' }, { akt: ['Spiste morgenmad', 'Spiste frokost', 'Spiste aftensmad', 'Holdt kaffepause', 'Tog en lur'], navn: 'Måltider og pauser' }, { akt: ['Ringede til familien', 'Fik besøg', 'Spiste med venner', 'Var til fødselsdag', 'Hjalp med lektier'], navn: 'Familie og sociale aftaler' }, { akt: ['Trænede', 'Gik en tur', 'Læste', 'Så en serie', 'Scrollede på telefonen', 'Lavede noget kreativt'], navn: 'Fritid og tid til dig selv' }];
    AKT_DB = { kat: JSON.parse(JSON.stringify(IDA)), beh: ['x'] }; AKT_DB_HENTET = true; var dbFoer = JSON.stringify(AKT_DB);
    var l = KURSUS_LEKTIONER.find(function (x) { return (x.ovelse || []).some(function (q) { return q && q.type === 'synlig'; }); }), ix = l.ovelse.findIndex(function (q) { return q && q.type === 'synlig'; });
    var d1 = rdPlus(rdIdag(), -1), POSTER = [['p1', 'Vaskede tøj', 'Driftsudgifter', 420], ['p2', 'Holdt kaffepause', 'Måltider og pauser', 600], ['p3', 'Spiste frokost', 'Måltider og pauser', 720], ['p4', 'Fik besøg', 'Familie og sociale aftaler', 1080], ['p5', 'Går i seng', 'Fritid og tid til dig selv', 1320], ['p6', 'Tog en lur', 'Måltider og pauser', 840]];
    var svar = { dage: [d1], p: POSTER.map(function (q) { return { id: q[0], d: d1, t: q[1], kat: q[2], fra: q[3], til: q[3] + 60, tid: '' }; }), mine: [{ id: 'm1', navn: 'Gik med hunden', kat: 'Driftsudgifter' }, { id: 'm2', navn: 'Ringede til mormor', kat: 'Familie og sociale aftaler' }] };
    KURSUS_SVAR[l.id] = {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(svar); try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; OVELSE = null; } catch (e) {}
    var svarFoer = JSON.stringify(KURSUS_SVAR[l.id]);
    var navne = function () { return aktFaelles().map(function (k) { return k.navn; }); };
    /* TÆNDT (Idas klik 15/12: »Ja, læg det ud«) */
    var std = AKT_KAT7; tjek(std === true, 'kontakten AKT_KAT7 står ikke tændt — kunderne ser ikke de syv kategorier');
    /* A */
    AKT_KAT7 = false; tjek(navne().join('|') === IDA.map(function (k) { return k.navn; }).join('|'), 'slukket: kategorierne er ikke Idas liste som før (' + navne().join(', ') + ')');
    tjek(kontoHent().p.some(function (p) { return p.kat === 'Driftsudgifter'; }), 'slukket: kontoudtoget viser ikke længere det gamle navn');
    /* B */
    AKT_KAT7 = true; var SYV = ['Praktiske opgaver', 'Arbejde', 'Transport', 'Måltider', 'Ro og hvile', 'Familie og venner', 'Fritid og tid til dig selv'];
    tjek(navne().join('|') === SYV.join('|'), 'tændt: kategorierne er ikke de syv i rækkefølge (' + navne().join(', ') + ')');
    var kat = function (nv) { return (aktFaelles().find(function (k) { return k.navn === nv; }) || { akt: [] }).akt; };
    tjek(kat('Praktiske opgaver').slice(0, 6).join('|') === IDA[0].akt.join('|'), 'tændt: Idas egne står ikke først under »Praktiske opgaver« (' + kat('Praktiske opgaver').join(', ') + ')');
    tjek(kat('Ro og hvile').indexOf('Holdt kaffepause') === 0 && kat('Ro og hvile').indexOf('Tog en lur') === 1, 'tændt: Idas »Holdt kaffepause« og »Tog en lur« står ikke først under »Ro og hvile«');
    tjek(kat('Måltider').indexOf('Spiste frokost') > -1 && kat('Måltider').indexOf('Holdt kaffepause') < 0, 'tændt: »Måltider« er ikke delt rigtigt (' + kat('Måltider').join(', ') + ')');
    [['Ro og hvile', 'Gik i seng'], ['Ro og hvile', 'Holdt en pause'], ['Måltider', 'Spiste et mellemmåltid'], ['Familie og venner', 'Hyggede med min kæreste'], ['Arbejde', 'Åbnede butikken'], ['Praktiske opgaver', 'Gjorde rent']].forEach(function (x) { tjek(kat(x[0]).indexOf(x[1]) > -1, 'tændt: ekspertens »' + x[1] + '« mangler under »' + x[0] + '«'); });
    var alle = aktFaelles().reduce(function (s9, k) { return s9.concat(k.akt); }, []);
    ['Lavede opslag på sociale medier', 'Var til læge eller tandlæge', 'Gik i bad og gjorde mig klar'].forEach(function (a) { tjek(alle.indexOf(a) < 0, 'tændt: »' + a + '« står der, selv om Ida har noget tilsvarende'); });
    tjek(alle.filter(function (a) { return a === 'Hentede børn'; }).length === 1 && kat('Praktiske opgaver').indexOf('Hentede børn') > -1, 'tændt: »Hentede børn« står ikke kun ét sted, hvor Ida har den');
    /* C */
    var kp = kontoHent().p, kv = function (id) { return (kp.find(function (p) { return p.id === id; }) || {}).kat; };
    [['p1', 'Praktiske opgaver'], ['p2', 'Ro og hvile'], ['p3', 'Måltider'], ['p4', 'Familie og venner'], ['p5', 'Fritid og tid til dig selv'], ['p6', 'Ro og hvile']].forEach(function (x) { tjek(kv(x[0]) === x[1], 'kontoudtoget: den gamle post ' + x[0] + ' vises under »' + kv(x[0]) + '«, ikke »' + x[1] + '«'); });
    tjek(aktLinjer('Praktiske opgaver')[0] === 'Gik med hunden' && aktLinjer('Familie og venner')[0] === 'Ringede til mormor', 'valget: kundens egne forslag med gamle navne står ikke øverst under de nye');
    try { aktRetAabn('p2'); await V(300); } catch (e) {} var sel = document.querySelector('#aktPop select'), kt = ren(((document.querySelector('#aktPop .akt-dd span') || {}).textContent));
    tjek(kt === 'Ro og hvile', 'kortet på den gamle post »Holdt kaffepause« viser kategorien »' + kt + '«');
    tjek(sel && [].map.call(sel.options, function (o) { return ren(o.textContent); }).filter(function (t) { return SYV.indexOf(t) > -1; }).length === 7, 'valget: rullelisten har ikke de syv kategorier');
    try { aktLuk(); } catch (e) {}
    try { k24Aabn('p1'); await V(300); } catch (e) {} var k24 = ren(((document.querySelector('#aktPop .k24-kat') || {}).textContent)); tjek(k24 === 'Praktiske opgaver', 'kontoudtogets kort viser »' + k24 + '« på den gamle post »Vaskede tøj«'); try { k24Luk(); } catch (e) {}
    window.__AKT_FS = [{ id: 'f1', navn: 'Gik i seng', kat: aktKatVis('Måltider og pauser', 'Gik i seng'), dato: '' }, { id: 'f2', navn: 'Ryddede op', kat: aktKatVis('Driftsudgifter', 'Ryddede op'), dato: '' }];
    aktFsAabn('f1'); await V(200); var fs1 = ren(((document.querySelector('#aktPop .akt-dd span') || {}).textContent)); tjek(fs1 === 'Ro og hvile', 'Backstage »Føj til fælles forslag«: »Gik i seng« fra »Måltider og pauser« står under »' + fs1 + '«'); aktFsLuk();
    aktFsAabn('f2'); await V(200); var fs2 = ren(((document.querySelector('#aktPop .akt-dd span') || {}).textContent)); tjek(fs2 === 'Praktiske opgaver', 'Backstage »Føj til fælles forslag«: »Ryddede op« fra »Driftsudgifter« står under »' + fs2 + '«'); aktFsLuk();
    /* D */
    tjek(JSON.stringify(KURSUS_SVAR[l.id]) === svarFoer, 'data: kundens svar er skrevet om');
    tjek(JSON.stringify(AKT_DB) === dbFoer, 'data: Idas fælles liste er skrevet om');
    AKT_KAT7 = std;
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE AKTKAT7 FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 12).map(function (f) { return 'SELE AKTKAT7 FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE AKTKAT7 OK ' + B + ' (' + n + ' tjek)');
})();
