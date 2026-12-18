/* SPÆRRE SETAFTAL2 (Le Chef 18/12, låsen »SET ÉN GANG = ALTID SET«: Studio må aldrig gemme et ændret tal i titlen på en lektion, som en kunde har åbnet eller er færdig med).
   Prøvemodul »Modul 3«: 3.1 (ingen har set den), 3.2 og 3.3 (kunder har åbnet dem). Prøvebasen skriver intet; prøven ser kun, hvad Studio sender.
   A · Omdøb 3.2 til »3.5 · …«: teksten gemmes, tallet bliver 3.2, og Ida får husets besked · B · Omdøb 3.1 til »3.4 · …« gemmes som skrevet
   C · Slet 3.1 → omnummereringen må ikke give 3.2 og 3.3 nye tal (beskeden kommer) · D · Flyt 3.3 til Modul 4 sker ikke (beskeden kommer)
   E · I et modul, ingen kunde har set (Modul 5), lukkes hullet stadig (5.3 → 5.2). Faldt på 3839, består med rettelsen. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {}
    var skrevet = [], beskeder = [];
    var raekke = function (id, titel, modul, nr) { return { id: id, titel: titel, modul: modul, status: 'Godkendt', sort_nr: nr }; };
    var M3 = 'Modul 3 · Prøvemodul', M5 = 'Modul 5 · Prøvemodul';
    KLIP_OPGAVER = [raekke('sa1', '3.1 · Første', M3, 1), raekke('sa2', '3.2 · Anden', M3, 2), raekke('sa3', '3.3 · Tredje', M3, 3), raekke('sa4', '4.1 · Fjerde', 'Modul 4 · Prøvemodul', 1), raekke('sa5', '5.1 · Femte', M5, 1), raekke('sa6', '5.3 · Sjette', M5, 3)];
    BF3_DATA = { ok: true, set: { '3-3': { PRVB: '2026-12-17' } }, aabnet: { '3-2': { PRVA: 1 }, '3-3': { PRVB: 1 } }, vis: {}, efter: [], start: {}, kunder: [] };
    var gemSb = sb;
    sb = { from: function (t) { return { update: function (patch) { return { eq: function (k, id) { skrevet.push({ t: t, id: id, patch: JSON.parse(JSON.stringify(patch)) }); var o = KLIP_OPGAVER.find(function (x) { return x.id === id; }); if (o && t === 'video_opgaver') Object.assign(o, patch); var r = { data: [{ id: id }], error: null }; var p = Promise.resolve(r); p.select = function () { return Promise.resolve(r); }; return p; } }; }, select: function () { return { eq: function () { return Promise.resolve({ data: [], error: null }); } }; } }; } };
    window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    try { klipHent = async function () {}; } catch (e) {} try { renderKlipperum = function () {}; } catch (e) {} try { bsFlytLuk = function () {}; } catch (e) {}
    var felt = document.createElement('input'); felt.id = 'klipOmdoebFelt'; document.body.appendChild(felt);
    var titel = function (id) { var w = skrevet.filter(function (x) { return x.id === id && x.patch.titel; }); return w.length ? w[w.length - 1].patch.titel : null; };
    var laastBesked = function () { return beskeder.some(function (b) { return /Nummeret kan ikke ændres, fordi kunder har set lektionen\./.test(b); }); };
    /* A */ felt.value = '3.5 · Anden med ny tekst'; await klipOmdoebGem('sa2');
    tjek(titel('sa2') === '3.2 · Anden med ny tekst', 'A · Omdøb af 3.2 (set af kunder) gemte »' + titel('sa2') + '« (skal »3.2 · Anden med ny tekst« — tallet bliver, teksten gemmes)');
    tjek(laastBesked(), 'A · Ida fik ingen besked om, at nummeret ikke kan ændres');
    /* B */ beskeder.length = 0; felt.value = '3.4 · Første med nyt tal'; await klipOmdoebGem('sa1');
    tjek(titel('sa1') === '3.4 · Første med nyt tal', 'B · Omdøb af 3.1 (ingen har set den) gemte »' + titel('sa1') + '« (skal gemmes som skrevet)');
    tjek(!laastBesked(), 'B · Ida fik låsebeskeden ved en lektion, ingen har set');
    /* C */ beskeder.length = 0; skrevet.length = 0; KLIP_OPGAVER = KLIP_OPGAVER.filter(function (x) { return x.id !== 'sa1'; });
    try { await klipNummererGruppe(klipModulGruppe(M3)); } catch (e) { tjek(false, 'C · omnummereringen fejlede: ' + e.message); }
    tjek(!titel('sa2') && !titel('sa3'), 'C · sletning omnummererede set lektioner (3.2 → ' + titel('sa2') + ', 3.3 → ' + titel('sa3') + ')');
    tjek(laastBesked(), 'C · Ida fik ingen besked, da omnummereringen blev holdt');
    /* D */ beskeder.length = 0; skrevet.length = 0; await klipFlytTilModul('sa3', 'Modul 4 · Prøvemodul');
    tjek(!skrevet.some(function (x) { return x.id === 'sa3'; }), 'D · en set lektion (3.3) blev flyttet til Modul 4');
    tjek(laastBesked(), 'D · Ida fik ingen besked, da flytningen blev stoppet');
    /* E */ beskeder.length = 0; skrevet.length = 0;
    try { await klipNummererGruppe(klipModulGruppe(M5)); } catch (e) { tjek(false, 'E · omnummereringen fejlede: ' + e.message); }
    tjek(titel('sa6') === '5.2 · Sjette', 'E · hullet i et modul, ingen har set, blev ikke lukket (5.3 → ' + titel('sa6') + ')');
    tjek(!laastBesked(), 'E · låsebeskeden kom i et modul, ingen har set');
    felt.remove(); sb = gemSb;
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE SETAFTAL2 FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE SETAFTAL2 FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE SETAFTAL2 OK ' + B + ' (' + n + ' tjek)');
})();
