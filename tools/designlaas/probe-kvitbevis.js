/* KVITBEVIS (Ida 18/12: »super kritisk at jeg får kvitteringer jeg ikke kan stole på«; Le Chef: én spærre, der finder alle kvitteringer uden bevis i koden, så nye ikke kan sniges ind).
   Appens egen kode skannes: hver funktion med en kvittering (»Gemt«, »Udgivet«, »Sendt«, »Slettet«, »Flyttet til«, »Oprettet«) skal ENTEN gå gennem hjælperen (kvitBevist/skrivBevist: basen har bekræftet rækken, og den er læst tilbage)
   ELLER stå på listen KENDT (fandtes før 18/12 og stod ikke på gennemgangens liste over ubeviste) ELLER på VENTER (ubevist, rettes i udgave 2 og 3 — listen skrumper med hver udgave).
   En NY funktion med en kvittering uden hjælperen falder. Desuden: hjælperne findes, og en funktion, der er rettet, må ikke stå på VENTER. */
var KENDT = ["ahRetArk", "appOenskeGem", "appOenskeSvarGem", "arkSend", "b2FlytTil", "b2Handl", "b2SletSek", "b2SletTing", "b2StatusHtml", "bf3BeskedArk", "bf3BeskedGem", "bf3CsNyArk", "bf3FulgtOp", "bf3LekFelt", "bf3LekTrin", "bf3LekUdgiv", "bf3ManusIdeGem", "bf3ModDage", "bf3ModDato", "bf3ModDatoBekraeft", "bf3ModGem", "bf3ModPopGem", "bf3ModRegel", "bf3PlusSendfelt", "bf3RaaGem", "bf3SlNyArk", "bf3SlRet", "bf3SortAabn", "bf3TurRkHtml", "bf3UdenProdFlyt", "bibAfsnitArk", "bibBrugArk", "bibDbArk", "bibTingArk", "bibTingFlytTil", "bibTingTilOpskrift", "bibTingTilStudie", "bkGemMedKvit", "bkSkabNy", "briefGemNu", "briefGodkArkSend", "briefGodkBarVis", "briefGodkDirekte", "briefGodkFliseHtml", "briefGodkFraForside", "briefGodkSend", "briefGodkSvar", "briefLinkArk", "briefMaalgruppeArk", "briefMaterialeRet", "briefSamletHtml", "briefSendTilGem", "briefSkrivGem", "briefSoejleArkStart", "bsGemByggestenFraBygger", "bsSoejleGemSnart", "bsTodoRet", "byggRet", "byggVoks", "crmAdrSkriv", "crmFeltSkriv", "crmSkrivInfo", "crmSkrivKontakt", "crmStdSaet", "crmTagOmdoeb", "crmTagSaet", "crmTagSletAlle", "crmValgAendr", "crmValgOmdoeb", "crmValgtSlet", "csIbKort", "csIbSlet", "csIdeFang", "cvGemOgTilbage", "dashFangStep", "delCustomer", "delKundeAftale", "delKundeOpgave", "driveKortGem", "dtFeltSkriv", "dtSkubStd", "egneGem", "exportCsv", "fangNoteGem", "fejlArkAaben", "fejlSend", "foodIngArk", "gamleKunderSend", "gemDriveLink", "gemKundeTrin", "gemNyAdgangskodeInd", "gsdPunktRet", "haengRetAabn", "hcGemNu", "hcTeksterGem", "htbArkGem", "htbGruppeNy", "htbNyGem", "htbSlet", "ib2BeskedSletNu", "ib2OlHtml", "ib2Send", "ib2Vent", "ib3FbSlet", "ib3SamtaleSletNu", "ibIdeFlytTil", "ibVaegIdeKort", "ibkFaner", "ibnMappeFlyt", "ibnNyHtml", "ibvLaegI", "ideKladdeStatus", "ideUpdate", "indbakkeRegn", "indbakkenAaben", "inspKortHtml", "kbLinksGem", "kbsBeskrGemNu", "kbuOpgGemNu", "kbuOpgKvit", "kbuOpgUdgivNu", "kbuStatusArk", "kbuStatusTegn", "kbuUdgiv", "kkFunkGem", "kkUtemaGemAdmin", "klipBud6Tegn", "ksAltAabentSaet", "ksInfoArk", "ksKontaktRet", "ksLoginArk", "ksNoterGem", "ksPersonArk", "ksYgtTegn", "kundeAftaleRet", "kundeArkGem", "kundeBeskedSend", "kundeHaengListe", "kundeNoterHent", "kundeOpgSwipeSlet", "lekFavKnap", "lekFavToggle", "lekMbRender", "maalsGem", "maanedNavn", "mailsDashInd", "mailsRetGem", "mailsSendtVis", "mailsSlet", "manusIdeFang", "manusIdeRetGem", "minProfilGemInd", "moedeDsGem", "moedeVaelgArkGem", "mqFlytTil", "mqForslagKort", "mr2Gem", "mrBlokRetArk", "mrFelterGem", "mrSideGem", "mrSideSlet", "mrTilfoejArkGammel", "noteGemSikker", "nyIdeGem", "openBriefSide", "opslagRefleksionVis", "ovelseBeroert", "ovelseGemIgen", "ovelseServerAuto", "papirkurvTegn", "perfMaalRet", "perfMoedeGem", "perfMoedeNoterGem", "perfMoedeSkriv", "prHvemGem", "profilHelligSkift", "profilSkriftSkift", "profilTommeSkift", "rapSkift", "renderKundeKort", "renderRate", "saveBrief", "saveMaalUge", "sbmRetGem", "stratGem", "svar", "teGemNu", "teSoejle1AGemNu", "teTypeNavn", "tilpasAaben", "tilpasMaalGem", "turStFelt", "turStHtml", "turStUdgiv", "venterRaekkerFra", "vkDriveGem", "vkNoterGemNu", "woKundeBesked"];   /* b2SletSek (18/12): flytningerne bekræftes af b2Struktur, og et tomt afsnit findes kun i browseren — »Slettet« er sandt */
var VENTER = { 2: [], 3: [] };
(async function () {
  var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    var kode = [].map.call(document.scripts, function (x) { return x.textContent || ''; }).join('\n');
    if (kode.length < 500000) { try { var x = new XMLHttpRequest(); x.open('GET', location.pathname, false); x.send(); if (x.responseText.length > kode.length) kode = x.responseText; } catch (e) {} }
    tjek(kode.length > 500000, 'appens kode kunne ikke læses (' + kode.length + ' tegn)');
    tjek(typeof kvitBevist === 'function' && typeof skrivBevist === 'function' && typeof sletFejlSiges === 'function' && typeof sletBevist === 'function', 'hjælperne kvitBevist/skrivBevist/sletFejlSiges/sletBevist findes ikke');
    var re = /^(?:async )?function\s+([A-Za-z0-9_$]+)\s*\(/gm, st = [], m; while ((m = re.exec(kode))) st.push([m.index, m[1]]);
    var KV = /["'`](Gemt|Udgivet|Sendt|Slettet|Flyttet til|Oprettet)(?![a-zæøå])/, ventAlle = VENTER[2].concat(VENTER[3]), nye = [], rettetMenVenter = [], antal = 0;
    for (var i = 0; i < st.length; i++) {
      var krop = kode.slice(st[i][0], i + 1 < st.length ? st[i + 1][0] : kode.length), navn = st[i][1];
      if (!KV.test(krop)) continue; antal++;
      var bevist = krop.indexOf('kvitBevist(') > -1 || krop.indexOf('skrivBevist(') > -1 || krop.indexOf('sletFejlSiges(') > -1;   /* sletFejlSiges = »Slettet« + Fortryd straks; slår sletningen fejl, siges det, og punktet kommer tilbage */
      if (bevist && ventAlle.indexOf(navn) > -1) rettetMenVenter.push(navn);
      if (!bevist && KENDT.indexOf(navn) < 0 && ventAlle.indexOf(navn) < 0) nye.push(navn);
    }
    tjek(antal > 100, 'kun ' + antal + ' funktioner med kvitteringer fundet — skanneren ser ikke koden');
    tjek(!nye.length, 'kvitteringer uden bevis (hverken hjælperen, KENDT eller VENTER): ' + nye.join(', '));
    tjek(!rettetMenVenter.length, 'rettet, men står stadig på VENTER (tag dem af listen): ' + rettetMenVenter.join(', '));
    /* ADFÆRD · udgave 1 (Studio): basen svarer »1 række«, men gemmer ikke indholdet → aldrig »Gemt« */
    var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    var glFrom = sb.from, glKBU = KBU;
    sb.from = function (tabel) { var b = { select: function () { return b; }, update: function () { b.op = 'u'; return b; }, insert: function () { b.op = 'i'; return b; }, eq: function () { return b; }, limit: function () { return b; },
      then: function (ok, no) { var data = b.op ? [{ id: 'zz' }] : [{ svar: { gammel: true }, kommentar: 'gammel' }]; if (tabel === 'manus_forslag' && b.op) data = []; return Promise.resolve({ data: data, error: null }).then(ok, no); } }; return b; };
    try {
      KBU = Object.assign({}, glKBU, { hentet: true, lekId: 'zz-1', id: 'zz-k', slet: [], arkiv: [], oev: null, pop: null });
      var k = document.getElementById('kbuOpgKvit'); if (!k) { k = document.createElement('div'); k.id = 'kbuOpgKvit'; document.body.appendChild(k); }
      var el = document.createElement('div'); el.innerText = 'Nyt navn på opgaven'; document.body.appendChild(el);
      try { kbuOevMeta(el, 'navn'); } catch (e) { tjek(false, 'kbuOevMeta: ' + e.message); }
      await V(600);
      tjek(!/^Gemt/.test(String(k.textContent || '')), 'Studio · opgavens navn: »' + k.textContent + '«, selv om basen ikke har kladden');
      el.remove();
      var st = document.createElement('span'); st.id = 'mqkstatus_zzf'; document.body.appendChild(st);
      try { await mqKommentarGem('zzf', 'Ny kommentar'); } catch (e) {}
      tjek(!/^Gemt/.test(String(st.textContent || '')), 'Studio · kommentar i manus: »' + st.textContent + '«, selv om 0 rækker blev skrevet');
      st.remove();
    } finally { sb.from = glFrom; KBU = glKBU; }
    /* ADFÆRD · udgave 2 (Backstage-kundekortet og indstillinger): en base i hukommelsen, der ENTEN gemmer (»Gemt«) ELLER svarer »1 række« uden at gemme (aldrig »Gemt«) */
    var lav = function (gemmer) { var rk = []; var ens = function (r, f) { return Object.keys(f).every(function (k) { return String(r[k]) === String(f[k]); }); };
      return function (tabel) { var b = { f: {}, op: null, fe: null, tabel: tabel };
        ['select', 'limit', 'order', 'maybeSingle'].forEach(function (k) { b[k] = function () { return b; }; });
        b.eq = function (k, v) { b.f[k] = v; return b; }; b.update = function (x) { b.op = 'u'; b.fe = x; return b; }; b.insert = function (x) { b.op = 'i'; b.fe = x; return b; }; b.delete = function () { b.op = 'd'; return b; };
        b.then = function (ok, no) { var mine = rk.filter(function (r) { return r.tabel === tabel && ens(r, b.f); }), data;
          if (b.op === 'u') { if (gemmer) mine.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(b.fe))); }); data = mine.length ? mine.map(function () { return { id: 1, kode: 'x' }; }) : (gemmer ? [] : [{ id: 1, kode: 'x' }]); }
          else if (b.op === 'd') { data = gemmer ? mine.map(function (r) { rk.splice(rk.indexOf(r), 1); return { id: r.id }; }) : [{ id: 1 }]; }
          else if (b.op === 'i') { if (gemmer) rk.push(Object.assign({ tabel: tabel }, JSON.parse(JSON.stringify(b.fe)))); data = [{ id: 1, kode: 'x' }]; }
          else data = mine.length ? mine.map(function (r) { return JSON.parse(JSON.stringify(r)); }) : (gemmer ? [] : [{ svar: { gammel: 1 }, login_klar: null, titel: 'gammel' }]);
          return Promise.resolve({ data: data, error: null }).then(ok, no); }; return b; }; };
    var glKK = typeof KUNDEKORT !== 'undefined' ? KUNDEKORT : undefined, glHK = window.husKvit, glHB = window.husBesked, kvitter = [];
    var mk = function (id, tag) { var e = document.getElementById(id); if (!e) { e = document.createElement(tag || 'div'); e.id = id; e.style.display = 'none'; document.body.appendChild(e); e.dataset.zz = '1'; } return e; };
    try {
      KUNDEKORT = { kode: 'ZZKVIT' };
      window.husKvit = function (t) { kvitter.push('kvit:' + t); }; window.husBesked = function (t) { kvitter.push('besked:' + t); };
      mk('bpSaelger', 'input').value = 'Tøj'; mk('bpBy', 'input').value = 'Aarhus'; mk('bpAnsatte', 'input').value = '4';
      var bp = mk('bpMsg'), uf = mk('ugensFokusFelt', 'textarea'), um = mk('ugensFokusMsg'); uf.value = 'Fokus på julen';
      for (var g = 0; g < 2; g++) {
        var gemmer = g === 0, navn = gemmer ? 'base der gemmer' : 'base der ikke gemmer';
        sb.from = lav(gemmer); bp.textContent = ''; um.textContent = '';
        await gemButiksprofil(); await gemUgensFokus();
        tjek(/^Gemt/.test(bp.textContent) === gemmer, 'Backstage · butiksprofil (' + navn + '): »' + bp.textContent + '«');
        tjek(/^Gemt/.test(um.textContent) === gemmer, 'Backstage · ugens fokus (' + navn + '): »' + um.textContent + '«');
        var s0 = mk('zzKsValg', 'select'); s0.innerHTML = '<option>a</option><option>b</option>'; window.zzKsFn = async function () { return await skrivBevist('skema_svar', { kode: 'ZZKVIT', navn: 'config', skema: 'zz' }, { svar: { v: 2 } }); };
        kvitter = [];
        await ksValgSaet('zzKsValg', 1, 'zzKsFn');
        tjek(kvitter.indexOf('kvit:Gemt.') > -1 === gemmer, 'Backstage · kundeindstilling (' + navn + '): ' + JSON.stringify(kvitter));
      }
    } finally { sb.from = glFrom; KUNDEKORT = glKK; window.husKvit = glHK; window.husBesked = glHB; delete window.zzKsFn; [].forEach.call(document.querySelectorAll('[data-zz="1"]'), function (e) { e.remove(); }); }
    /* ADFÆRD · udgave 3 (»Slettet«): en to-do slettes med Fortryd; svarer basen uden at gemme, siges sandheden efter 5 s, og to-do'en kommer tilbage. Et emne, basen ikke sletter (0 rækker), tæller aldrig som slettet. */
    var glHAENG = HAENG.slice(), glHK3 = window.husKvit, glHB3 = window.husBesked, bud = [];
    try {
      window.husKvit = function (t) { bud.push('kvit:' + t); }; window.husBesked = function (t) { bud.push('besked:' + t); };
      for (var g3 = 0; g3 < 2; g3++) {
        var gemmer3 = g3 === 0, navn3 = gemmer3 ? 'base der gemmer' : 'base der ikke gemmer';
        sb.from = lav(gemmer3); bud = []; HAENG = glHAENG.concat([{ id: 'zzslet', t: 'Prøve-to-do' }]);
        hjSlet('todo', 'zzr', 'zzslet'); await V(6200);
        var fejlSagt = bud.some(function (b) { return /^besked:Det blev ikke slettet/.test(b); }), tilbage = HAENG.some(function (x) { return x && x.id === 'zzslet'; });
        tjek(gemmer3 ? (!fejlSagt && !tilbage) : (fejlSagt && tilbage), 'Slettet · to-do (' + navn3 + '): ' + JSON.stringify(bud) + ' · står i listen igen: ' + tilbage);
        var sb3 = await sletBevist('bib_emne', 'zz-findes-ikke');
        tjek(sb3 === false, 'Slettet · et emne, basen ikke har slettet, talte som slettet (' + navn3 + ')');
      }
    } finally { sb.from = glFrom; HAENG = glHAENG; window.husKvit = glHK3; window.husBesked = glHB3; try { localStorage.setItem('vane_haengepartier', JSON.stringify(glHAENG)); localStorage.removeItem('vane_haengepartier_usendt'); } catch (e) {} }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE KVITBEVIS ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
