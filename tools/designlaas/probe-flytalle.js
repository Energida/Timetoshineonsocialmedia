/* FLYTALLE (Ida 20/12 via Le Chef, Backstage 1440: Tøm hovedet-noten »Bevidsthed kommer før forandring« → »Gem i: Biblioteket« → »Flyt«: »kan du fortælle mig hvor de lander???! Der må ALDRIG være muligheder der ikke fungerer«).
   HVERT valg i »Gem i« skal virke og lande, hvor det siger. Prøven læser valgene fra selve listen (ikke en fast liste), i begge ark:
   A · Indbakkens »Flyt« (bf3FlytAabn) · B · Tøm hovedets eget ark (bf3ToemArk, knappen »Gem«).
   For hvert valg: en note med en entydig tekst → vælg valget (og kursus/kunde, når rækken kræver det) → tryk.
   Krav: 1) teksten skrives et sted (selens skrivelog eller den liste, valget skriver i) · 2) ingen rød linje i arket · 3) i Flyt: noten forsvinder KUN fra Indbakken, når den er gemt; ellers står den der stadig.
   Biblioteket: noten står bagefter synligt i Biblioteket › Andet › Ikke placeret endnu › Noter fra hovedet (DOM), og ikke længere i Indbakken. Intet når basen (selen). 390 og 1440. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, liste = [];
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var synlig = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); };
  /* DELE (21/12: hos GitHub nåede den samlede prøve ikke at blive færdig inden for 180 s pr. Chrome-kørsel — to gange): &fdel=A0 / A1 / B kører hver sin tredjedel med de samme tjek; uden fdel køres alt */
  var DEL = ''; try { DEL = (new URLSearchParams(location.search).get('fdel') || ''); if (!DEL && parent !== window) DEL = new URLSearchParams(parent.location.search).get('fdel') || ''; } catch (e) {}
  var BD = B + (DEL ? ' ' + DEL : '');
  console.log('SELE FLYTALLE START ' + BD);
  try {
    for (var i = 0; i < 60 && !document.body.classList.contains('app-klar'); i++) await V(150);
    ['appLoader', 'turOverlay', 'dagensKort', 'nyVersion'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {}
    MANUS_KURSER = ['YOU GOT THIS']; try { MANUS_IDEER_HENTET = true; MANUS_IDEER = MANUS_IDEER || []; } catch (e) {}
    try { window.indbakkeTegn = function () {}; } catch (e) {}
    var skrevet = function (fra, tekst) { var s = (window.__SELE_SKRIV || []).slice(fra).join(' '); var k = tekst.slice(0, 24); return s.indexOf(k) > -1 || s.indexOf(JSON.stringify(k).slice(1, -1)) > -1; };
    var iHukommelsen = function (tekst) { var k = tekst.slice(0, 24); try { return JSON.stringify([HAENG, (window.CS || {}).ideer, OEV_IDEER, MIND, (window.FOOD || {}).ideer, APP_FUNK, MANUS_IDEER, (BIB2 || {}).ting]).indexOf(k) > -1; } catch (e) { return false; } };
    var aabnDrop = async function () { var w = document.getElementById('bf3ArkDrop'); var b = w && w.querySelector('.bs3-drop'); if (b) b.click(); await V(200); var l = w ? [].map.call(w.querySelectorAll('.bs3-liste button'), function (x) { return ren(x.textContent); }).filter(Boolean) : []; if (b) b.click(); await V(150); return l; };
    var vaelg = async function (dropId, tekst) { var w = document.getElementById(dropId); if (!w || !synlig(w)) return false; var b = w.querySelector('.bs3-drop'); if (b) b.click(); await V(150);
      var it = [].find.call(w.querySelectorAll('.bs3-liste button'), function (x) { return tekst === null ? !!ren(x.textContent) : ren(x.textContent) === tekst; }); if (!it) { if (b) b.click(); return false; } it.click(); await V(300); return true; };
    var roedTekst = function () { var a = document.getElementById('arkSlor'); if (!a || !synlig(a)) return ''; var r = [].find.call(a.querySelectorAll('.ark-fejl, .ark-roed, [role="alert"]'), synlig); return r ? ren(r.textContent) : ''; };
    var knap = function (navn) { return [].find.call(document.querySelectorAll('#arkSlor button'), function (x) { return ren(x.textContent) === navn && synlig(x); }); };
    var udfyldEkstra = async function () { if (synlig(document.getElementById('nyIdeKursus'))) await vaelg('nyIdeKursus', null); if (synlig(document.getElementById('nyIdeKunde'))) await vaelg('nyIdeKunde', null); };
    try { window.mrRumHent = async function () {}; MR_RUM = [{ id: 'bibrod', navn: 'Biblioteket', aktiv: true }]; BIB2.emner = []; BIB2.ting = []; BIB2.tomme = {}; BIB2.aabne = {}; BIB2.klar = true; BIB2.gammel = false; window.b2Hent = async function () {}; } catch (e) {}
    var hindre = function () { try { window.indkoebHubAaben = function () {}; } catch (e) {} };
    hindre();
    /* A · Indbakkens Flyt */
    var nyNote = function (id, t) { RODEBUTIK = [{ id: id, t: t, dato: '2026-12-20' }].concat((RODEBUTIK || []).filter(function (x) { return x.id !== id; })); };
    nyNote('zzfa0', 'x'); try { arkLuk(true); } catch (e) {} await V(200); bf3FlytAabn('zzfa0'); await V(400);
    var valgA = await aabnDrop(); try { arkLuk(true); } catch (e) {} await V(200);
    tjek(valgA.length >= 5, 'Flyt: »Gem i« har for få valg (' + valgA.length + ')');
    for (var a = 0; a < valgA.length; a++) {
      if (DEL === 'B' || (DEL === 'A0' && a >= Math.ceil(valgA.length / 2)) || (DEL === 'A1' && a < Math.ceil(valgA.length / 2))) continue;
      var navn = valgA[a], id = 'zzfa' + (a + 1), tekst = 'Flytprøve ' + (a + 1) + ' ' + navn + ' · Bevidsthed kommer før forandring';
      nyNote(id, tekst); try { arkLuk(true); } catch (e) {} await V(200); try { BF3_DROP_VALG.nyIdeKursus = ''; BF3_DROP_VALG.nyIdeKunde = ''; } catch (e) {}
      bf3FlytAabn(id); await V(400);
      if (!(await vaelg('bf3ArkDrop', navn))) { tjek(false, 'Flyt › ' + navn + ': kan ikke vælges'); continue; }
      if (/Opret nyt rum/.test(navn)) {   /* knappen i listen opretter et rum: skriv navnet, Enter, og rummet skal være valgt */
        var nf = document.querySelector('#bf3ArkDrop .bs3-nyt-rum-felt'); tjek(!!nf, 'Flyt › + Opret nyt rum: der kommer intet felt til rummets navn');
        if (nf) { nf.value = 'Prøverum ' + a; try { await bf3NytRumOpret(nf); } catch (x) {} await V(600); }
        tjek(/^rum:/.test(String(BF3_DROP_VALG.bf3ArkDrop || '')), 'Flyt › + Opret nyt rum: det nye rum blev ikke valgt i »Gem i«');
        try { var bl = document.querySelector('#bf3ArkDrop .bs3-liste'); if (bl && synlig(bl)) { var db = document.querySelector('#bf3ArkDrop .bs3-drop'); if (db) db.click(); await V(150); } } catch (x) {}
      }
      if (/^Ny lead$/.test(navn)) {   /* »Ny lead« åbner lead-arket med teksten som navn; noten flyttes, når leadet er gemt */
        await V(500); var ln = document.getElementById('gkNavn'), lb = document.getElementById('gkButik');
        tjek(!!ln && ln.value.indexOf('Flytprøve') > -1, 'Flyt › Ny lead: lead-arket åbnede ikke med teksten som navn');
        if (lb && !lb.value) lb.value = 'Prøvebutik ' + a;   /* butikkens navn skriver man selv i lead-arket */
        var fl = (window.__SELE_SKRIV || []).length; try { await gamleKunderSend(null); } catch (x) {} await V(900);
        var lg = skrevet(fl, tekst), ls = (RODEBUTIK || []).some(function (x) { return x.id === id; });
        liste.push(navn + (lg ? ' ✓' : ' ✗'));
        tjek(lg, 'Flyt › Ny lead: leadet blev ikke gemt'); tjek(lg ? !ls : ls, 'Flyt › Ny lead: ' + (lg ? 'noten står stadig i Indbakken efter leadet er gemt' : 'noten er fjernet uden lead'));
        try { bsFlytLuk(); } catch (x) {} continue;
      }
      await V(300); await udfyldEkstra();
      var fra = (window.__SELE_SKRIV || []).length, k = knap('Flyt'); if (!k) { tjek(false, 'Flyt › ' + navn + ': ingen »Flyt«-knap'); continue; }
      k.click(); await V(1200);
      var gemt = skrevet(fra, tekst) || iHukommelsen(tekst), r = roedTekst(), staar = (RODEBUTIK || []).some(function (x) { return x.id === id; });
      liste.push(navn + (gemt ? ' ✓' : ' ✗'));
      tjek(gemt, 'Flyt › ' + navn + ': teksten blev ikke gemt nogen steder');
      tjek(!r, 'Flyt › ' + navn + ': rød linje »' + r + '«');
      tjek(gemt ? !staar : staar, 'Flyt › ' + navn + ': ' + (gemt ? 'noten står stadig i Indbakken efter flytningen' : 'noten er fjernet fra Indbakken uden at være gemt (tabt)'));
      if (navn === 'Biblioteket' && gemt) {
        try { arkLuk(true); } catch (e) {} await V(200);
        var e = null; try { e = await b2SikrIkkePlaceret(); } catch (x) {}
        try { await vidensbankAabn(); } catch (x) {} await V(900);
        try { BIB2.aabne[e.id + '|Noter fra hovedet'] = true; bib2Gaa('emne', e.id); } catch (x) {} await V(1000);
        var stien = (function () { try { var o = [], x = b2Emne(e.id); while (x) { o.unshift(x.navn); x = x.foraelder_id ? b2Emne(x.foraelder_id) : null; } return o.join(' › '); } catch (z) { return '?'; } })();
        liste.push('Biblioteket → ' + stien + ' › Noter fra hovedet');
        var side = ren(((typeof b2Lag === 'function' && b2Lag()) || document.body).innerText);
        tjek(side.indexOf('Flytprøve ' + (a + 1)) > -1, 'Flyt › Biblioteket: noten kan ikke ses i Biblioteket › Andet › Ikke placeret endnu › Noter fra hovedet');
        try { mrRumLuk && mrRumLuk(); } catch (x) {} await V(300);
      }
    }
    /* B · Tøm hovedets eget ark (computer: felt + »Gem i«) */
    try { arkLuk(true); } catch (e) {} await V(200);
    bf3ToemArk('x'); await V(400); var valgB = await aabnDrop(); try { arkLuk(true); } catch (e) {} await V(200);
    for (var b = 0; b < valgB.length; b++) {
      if (DEL === 'A0' || DEL === 'A1') break;
      var nb = valgB[b]; if (nb === 'Ny lead') continue;   /* »Ny lead« åbner sit eget lead-ark (nytLeadArk) — måles af lead-prøverne */
      var tb = 'Tømprøve ' + (b + 1) + ' ' + nb + ' · Bevidsthed kommer før forandring';
      try { BF3_DROP_VALG.nyIdeKursus = ''; BF3_DROP_VALG.nyIdeKunde = ''; } catch (e) {}
      bf3ToemArk(tb); await V(400);
      if (!(await vaelg('bf3ArkDrop', nb))) { tjek(false, 'Tøm hovedet › ' + nb + ': kan ikke vælges'); continue; }
      await V(300); await udfyldEkstra();
      var f2 = (window.__SELE_SKRIV || []).length, g = knap('Gem'); if (!g) { tjek(false, 'Tøm hovedet › ' + nb + ': ingen »Gem«-knap'); continue; }
      var rb0 = (RODEBUTIK || []).length; g.click(); await V(1200);
      var gb = skrevet(f2, tb) || iHukommelsen(tb) || JSON.stringify(RODEBUTIK || []).indexOf(tb.slice(0, 24)) > -1, rb = roedTekst();
      liste.push('Tøm/' + nb + (gb ? ' ✓' : ' ✗'));
      tjek(gb, 'Tøm hovedet › ' + nb + ': teksten blev ikke gemt nogen steder');
      tjek(!rb, 'Tøm hovedet › ' + nb + ': rød linje »' + rb + '«');
      try { arkLuk(true); } catch (e) {} await V(200);
    }
  } catch (er) { fejl.push('prøven kastede: ' + (er && er.message)); }
  console.log(fejl.length ? 'SELE FLYTALLE FEJL ' + BD + ': ' + fejl.length + ' fund' : 'SELE FLYTALLE OK ' + BD + ': ' + n + ' tjek — hvert valg i »Gem i« gemmer teksten og lander (' + liste.join(' · ') + ')');
  fejl.slice(0, 14).forEach(function (f) { console.log('SELE FLYTALLE FEJL ' + BD + ': ' + f); });
})();
