/* FILTERELLER (REN FEJL 30/12, Ida via Chef: »hvorfor virker filtrereingn ikke?«): fire regler »Region er Nordjylland / Midtjylland / Syddanmark / Sjælland« gav »Ingen kunder her.«, fordi alle regler skulle passe på én gang.
   Opdigtede kontakter med fem regioner og tags. Kræver: flere »Er« på samme felt = ELLER (og ordet »Eller« i boksen), »Er ikke« = OG, felterne bindes med OG, én regel og to felter virker,
   tallet »N af M« og listen følger filteret, en genindlæsning giver det samme, og en umulig regel står synligt i filterboksen. Den aktive fane trykkes, og filterboksen åbnes med rigtige museklik. Intet gemmes i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var museKlik = async function (el) { if (!el) return false; var q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 };
    var mal = document.elementFromPoint(x, y) || el; mal.dispatchEvent(new PointerEvent('pointerdown', o)); mal.dispatchEvent(new MouseEvent('mousedown', o)); await V(60); mal.dispatchEvent(new PointerEvent('pointerup', o)); mal.dispatchEvent(new MouseEvent('mouseup', o)); mal.dispatchEvent(new MouseEvent('click', o)); return mal; };
  var orgC, orgG, orgT, orgE, orgK, gemt = null;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200);
    orgC = CUSTOMERS; orgG = window.vaneGemRow; orgT = window.crmTagsPaa; orgE = JSON.stringify(CRM_EGNE_FELTER || {}); orgK = JSON.stringify(CRM_KOLCFG || {});
    window.vaneGemRow = async function (sk, val) { if (sk === 'crm_visninger') gemt = JSON.stringify(val); return true; }; try { vaneGemRow = window.vaneGemRow; } catch (e) {}
    try { (window.VANE_LAEST = window.VANE_LAEST || {}).crm_visninger = true; } catch (e) {}
    visDashSide('crm'); await V(1500);
    var REG = ['Nordjylland', 'Midtjylland', 'Syddanmark', 'Sjælland', 'Hovedstaden'], ANT = [25, 42, 51, 32, 20];
    var K = [], TG = {}, i, j, nr = 0;
    try { CRM_KOLCFG.egne = (CRM_KOLCFG.egne || []).filter(function (e) { return e.k !== 'e_fe_region'; }).concat([{ k: 'e_fe_region', n: 'Region' }]); } catch (e) { info.push('kolonne: ' + e.message); }
    for (j = 0; j < REG.length; j++) for (i = 0; i < ANT[j]; i++) { var id = 'fe' + (nr++); K.push({ id: id, kunde: 'FE Bychef ' + id, kontaktperson: 'Lene', produkt: '', status: i % 3 ? 'Ikke kontaktet' : 'Aktiv', source: 'backstage', email: id + '@eksempel.invalid' }); CRM_EGNE_FELTER['c:' + id] = { e_fe_region: REG[j] }; TG[id] = i % 5 === 0 ? ['Andre'] : ['Bychefer']; }
    for (i = 0; i < 10; i++) { var id2 = 'feX' + i; K.push({ id: id2, kunde: 'FE Uden region ' + i, kontaktperson: '', produkt: '', status: 'Aktiv', source: 'backstage', email: '' }); TG[id2] = ['Bychefer']; }
    CUSTOMERS = K; window.crmTagsPaa = function (id) { return (TG[String(id)] || []).slice(); }; try { crmTagsPaa = window.crmTagsPaa; } catch (e) {}
    var fe = function () { return crmRaekker('').filter(function (r) { return /^c:fe/.test(r.key); }); };
    var forv = function (fn) { return fe().filter(fn).length; };
    var reg = function (r) { return r.e_fe_region; }, bych = function (r) { return (TG[r.id] || []).indexOf('Bychefer') > -1; };
    var vid = 'fe_vis';
    CRM_VISNINGER = { gemt: true, liste: JSON.parse(JSON.stringify(crmVisListe())).filter(function (x) { return x.id !== vid; }).concat([{ id: vid, navn: 'FE Bychefer', regler: [], kolonner: crmVis().kolonner.slice() }]) };
    BS_KUNDE_CHIP = vid;
    var saet = async function (regler) { await crmVisAendr(function () { CRM_VISNINGER.liste.find(function (x) { return x.id === vid; }).regler = JSON.parse(JSON.stringify(regler)); }); await V(300); };
    var tal = function () { return fe().filter(function (r) { return crmFilterTil(r); }).length; };
    var antalTekst = function () { var e = document.querySelector('#bsKunder .crm-antal'); return e ? e.textContent : ''; };
    var R = function (felt, op, vaerdi) { return { felt: felt, op: op, vaerdi: vaerdi }; };
    /* 1 · fire regioner = ELLER */
    var fire = [R('e_fe_region', 'er', 'Nordjylland'), R('e_fe_region', 'er', 'Midtjylland'), R('e_fe_region', 'er', 'Syddanmark'), R('e_fe_region', 'er', 'Sjælland')];
    await saet(fire);
    var f1 = forv(function (r) { return ['Nordjylland', 'Midtjylland', 'Syddanmark', 'Sjælland'].indexOf(reg(r)) > -1; });
    tjek(tal() === f1 && f1 === 150, '1: fire regler »Region er …« viser ' + tal() + ' kontakter (skal være ' + f1 + ' = 25 + 42 + 51 + 32)');
    try { await kunderneTegn(true); } catch (e) {} await V(400);
    var at = antalTekst(); tjek(!at || at.indexOf(String(f1) + ' af') === 0, '1: tallet over listen viser »' + at + '« (skal begynde med ' + f1 + ' af)');
    /* boksen: »Eller« foran regel 2–4 (rigtigt tryk på filter-symbolet) */
    var fk = document.querySelector('#bsKunder [onclick*="crmFilterKlik"]'); if (fk) { await museKlik(fk); await V(500); }
    var hv = Array.prototype.map.call(document.querySelectorAll('#crmPop .crm2-hv'), function (e) { return e.textContent.trim(); });
    tjek(hv.join(',') === 'Hvor,Eller,Eller,Eller', '1: filterboksen viser »' + hv.join(' · ') + '« foran reglerne (skal være Hvor · Eller · Eller · Eller)');
    try { crmPopLuk(); } catch (e) {}
    /* 1b · én regel med flere værdier (til UX-buddet): Region er [Nordjylland, Midtjylland] */
    await saet([R('e_fe_region', 'er', ['Nordjylland', 'Midtjylland'])]); tjek(tal() === 67, '1b: én regel med to værdier (Nordjylland, Midtjylland) viser ' + tal() + ' (skal være 67)');
    await saet([R('e_fe_region', 'ikke', ['Nordjylland', 'Midtjylland'])]); tjek(tal() === forv(function (r) { return reg(r) !== 'Nordjylland' && reg(r) !== 'Midtjylland'; }), '1b: én regel »er ikke« med to værdier viser ' + tal());
    /* 2 · én regel */
    await saet([R('e_fe_region', 'er', 'Midtjylland')]); tjek(tal() === 42, '2: én regel »Region er Midtjylland« viser ' + tal() + ' (skal være 42)');
    /* 3 · to felter: Tags er Bychefer OG (Region er Nordjylland ELLER Midtjylland) */
    await saet([R('tags', 'er', 'Bychefer'), R('e_fe_region', 'er', 'Nordjylland'), R('e_fe_region', 'er', 'Midtjylland')]);
    var f3 = forv(function (r) { return bych(r) && (reg(r) === 'Nordjylland' || reg(r) === 'Midtjylland'); });
    tjek(tal() === f3, '3: Tags er Bychefer OG (Region er Nordjylland ELLER Midtjylland) viser ' + tal() + ' (skal være ' + f3 + ')');
    /* 4 · »Er ikke« er OG */
    await saet([R('e_fe_region', 'ikke', 'Nordjylland'), R('e_fe_region', 'ikke', 'Midtjylland')]);
    var f4 = forv(function (r) { return reg(r) !== 'Nordjylland' && reg(r) !== 'Midtjylland'; });
    tjek(tal() === f4, '4: »Region er ikke Nordjylland« og »er ikke Midtjylland« viser ' + tal() + ' (skal være ' + f4 + ')');
    /* 5 · »Er« og »Er ikke« blandet på samme felt */
    await saet([R('e_fe_region', 'er', 'Nordjylland'), R('e_fe_region', 'er', 'Sjælland'), R('e_fe_region', 'ikke', 'Sjælland')]);
    tjek(tal() === 25, '5: Region er Nordjylland ELLER Sjælland, men ikke Sjælland, viser ' + tal() + ' (skal være 25)');
    /* 6 · genindlæsning: de gemte regler giver det samme */
    await saet(fire);
    if (gemt) { var g = JSON.parse(gemt); CRM_VISNINGER = { gemt: true, liste: g }; BS_KUNDE_CHIP = vid; }
    tjek(tal() === 150, '6: efter genindlæsning viser de fire regler ' + tal() + ' (skal være 150)');
    /* 7 · umulig regel: der står hvorfor */
    await saet([R('e_fe_region', 'er', 'Sjælland'), R('e_fe_region', 'ikke', 'Sjælland')]);
    try { await kunderneTegn(true); } catch (e) {} await V(400);
    tjek(tal() === 0, '7: »Region er Sjælland« og »er ikke Sjælland« viser ' + tal() + ' (skal være 0)');
    var fk7 = document.querySelector('#bsKunder [onclick*="crmFilterKlik"]'); if (fk7) { await museKlik(fk7); await V(500); }
    tjek(document.querySelectorAll('#crmPop .crm2-rr').length === 2, '7: filterboksen viser ikke begge regler, så hun kan se hvorfor (' + document.querySelectorAll('#crmPop .crm2-rr').length + ')');
    try { crmPopLuk(); } catch (e) {}
    info.push('tal: fire regioner ' + f1 + ' · to felter ' + f3 + ' · er ikke ' + f4);
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { CUSTOMERS = orgC; window.vaneGemRow = orgG; vaneGemRow = orgG; window.crmTagsPaa = orgT; crmTagsPaa = orgT; CRM_EGNE_FELTER = JSON.parse(orgE); CRM_KOLCFG = JSON.parse(orgK); } catch (e) {}
  info.forEach(function (t) { console.log('SELE FILTERELLER INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE FILTERELLER FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE FILTERELLER ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': flere »Er« på samme felt er ELLER, »Er ikke« er OG, felterne bindes med OG — tal, liste og genindlæsning følger'));
}, 600);
