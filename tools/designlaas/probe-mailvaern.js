/* MAILVAERN (REN FEJL 30/12, Chef): mail_tekster blev skrevet helt over. Opdigtet række i hukommelsen; intet hentes eller gemmes i basen.
   1 · netfejl ved hentning og så Gem: Idas egne tekster og kladder står stadig · 2 · to faner, der retter hver sin mail: begge rettelser står · 3 · slet i den ene fane og gem i den anden:
   det slettede kommer ikke tilbage, heller ikke når den anden fane gemmer netop den kladde · 4 · et gem, basen ikke kan læse før, gemmer intet og siger det. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [], sidefejl = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener('error', fang); addEventListener('unhandledrejection', fang);
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  var LAGER = {}, net = true, glG = vaneGemRow, glR = vaneRow, glL = laesTilbageEns, glHB = window.husBesked, glHK = window.husKvit, beskeder = [];
  var START = { velkomst: { emne: 'Idas egen velkomst', fliser: [{ et: '', tekst: 'Hej {fornavn}, velkommen.' }] }, egne: [{ id: 'e1', emne: 'Idas kladde', til: 'mig', fliser: [{ et: '', tekst: 'Udkast' }] }, { id: 'e2', emne: 'Anden kladde', til: 'mig', fliser: [] }] };
  var nul = function () { MAILS_GEMT = null; MAILS_HENTET = false; };
  var L = function () { return LAGER.mail_tekster || {}; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1000); try { dagensKortLuk(); } catch (e) {}
    vaneRow = async function (s, f) { if (!net) return f ? undefined : null; return LAGER[s] ? kopi(LAGER[s]) : null; };
    vaneGemRow = async function (s, x) { if (!net) return false; LAGER[s] = kopi(x); return true; };
    laesTilbageEns = async function (t, nn, f) { return net && t === 'skema_svar' && JSON.stringify(LAGER[nn.skema]) === JSON.stringify(f.svar); };
    window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    window.husKvit = function (t) { beskeder.push('KVIT ' + t); }; try { husKvit = window.husKvit; } catch (e) {}
    try { visDashSide('mails'); } catch (e) {} await V(900);
    /* 1a · netfejl ved hentning, nettet er tilbage ved Gem */
    LAGER = { mail_tekster: kopi(START) }; nul(); net = false; await mailsHent(); net = true;
    var ok1 = await mailsAktivGem('modul', true);
    tjek(L().velkomst && L().velkomst.emne === 'Idas egen velkomst', 'netfejl ved hentning og så Gem: Idas egen velkomsttekst er væk (' + JSON.stringify(L()).slice(0, 80) + ')');
    tjek((L().egne || []).length === 2, 'netfejl ved hentning og så Gem: Idas kladder er væk (' + (L().egne || []).length + ' tilbage)');
    tjek(ok1 && L().modul && L().modul.aktiv === true, 'netfejl ved hentning: tændingen, der blev gemt bagefter, står ikke');
    /* 1b · netfejl både ved hentning og Gem: intet gemmes */
    LAGER = { mail_tekster: kopi(START) }; nul(); net = false; await mailsHent(); var ok2 = await mailsAktivGem('modul', true); net = true;
    tjek(!ok2 && JSON.stringify(L()) === JSON.stringify(START), 'netfejl ved Gem: noget blev gemt alligevel, eller Gem sagde ja');
    /* 2 · to faner retter hver sin mail */
    LAGER = { mail_tekster: kopi(START) }; nul(); await mailsHent(); var faneB = kopi(MAILS_GEMT);
    await mailsAktivGem('velkomst', true);                          /* fane A */
    MAILS_GEMT = kopi(faneB); MAILS_HENTET = true; await mailsAktivGem('modul', true);   /* fane B med sin gamle kopi */
    tjek(L().velkomst && L().velkomst.aktiv === true, 'to faner: fane B skrev fane A\'s tænding af velkomstmailen væk');
    tjek(L().modul && L().modul.aktiv === true, 'to faner: fane B\'s egen tænding står ikke');
    /* 3a · slet i den ene fane, gem noget andet i den anden */
    LAGER = { mail_tekster: kopi(START) }; nul(); await mailsHent(); faneB = kopi(MAILS_GEMT);
    var d = kopi(L()); d.egne = d.egne.filter(function (e) { return e.id !== 'e1'; }); LAGER.mail_tekster = d;   /* fane A sletter kladden e1 */
    MAILS_GEMT = kopi(faneB); MAILS_HENTET = true; await mailsAktivGem('velkomst', true);
    tjek(!(L().egne || []).some(function (e) { return e.id === 'e1'; }), 'slet i den ene fane: den slettede kladde kom tilbage, da den anden fane gemte');
    /* 3b · den anden fane gemmer netop den slettede kladde */
    MAILS_GEMT = kopi(faneB); MAILS_HENTET = true; beskeder = [];
    try { var e1 = mailsEgne().find(function (e) { return e.id === 'e1'; }); MAILS_RET = kopi(e1); MAILS_RET.emne = 'Rettet i den anden fane'; await mailsRetGem(); } catch (e) { info.push('mailsRetGem: ' + e.message); }
    await V(400);
    tjek(!(L().egne || []).some(function (e) { return e.id === 'e1'; }), 'slet i den ene fane: den anden fanes Gem af kladden genopstod den');
    tjek(beskeder.some(function (b) { return /slettet et andet sted/.test(b); }), 'slet i den ene fane: den anden fane fik ingen besked om, at kladden er slettet (' + beskeder.join(' / ') + ')');
    tjek((L().egne || []).some(function (e) { return e.id === 'e2'; }), 'slet i den ene fane: den anden kladde forsvandt');
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { vaneGemRow = glG; vaneRow = glR; laesTilbageEns = glL; window.husBesked = glHB; husBesked = glHB; window.husKvit = glHK; husKvit = glHK; nul(); MAILS_RET = null; } catch (e) {}
  tjek(!sidefejl.length, 'sidefejl: ' + sidefejl.slice(0, 2).join(' / '));
  info.forEach(function (t) { console.log('SELE MAILVAERN INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE MAILVAERN FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE MAILVAERN ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': mail_tekster skrives aldrig over — netfejl, to faner og slet i den ene holder'));
}, 600);
