/* MAILSLET (Ida 30/12 via Chef: »jeg kan ikke arbejde i systemet. Jeg kan for eksempel ikke slette denne her mails.«). Opdigtede udsendelser i hukommelsen; intet hentes, gemmes eller sendes.
   Tændt (sat i prøven): computeren har den grå Slet nederst på mailens side med »Slet mailen?«, telefonen swipe på forsiden og under »Alle sendte mails«; slet skjuler kun (mail_tekster.sendtSkjult,
   kun id'er) og rører aldrig mail_outlook eller mail_spor; forsidens seks og »Alle sendte mails« følger med; Slettede med Gendan; genindlæsning; to vinduer; en afvist gem lader mailen stå;
   »Mailen« viser det, modtageren fik (»Hej Bo,«). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, tlf = B < 1000, fejl = [], n = 0, info = [], sidefejl = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none'; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener('error', fang); addEventListener('unhandledrejection', fang);
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  var LAGER = {}, glG = vaneGemRow, glR = vaneRow, glL = laesTilbageEns, oH = window.mailOutHent, glHB = window.husBesked, glHK = window.husKvit, beskeder = [], afvis = false, roert = [];
  var sb0 = (typeof sb !== 'undefined') ? sb : null;
  var mails = []; for (var i = 1; i <= 8; i++) mails.push({ id: 'ms' + i, emne: 'Prøveudsendelse ' + i, tekst: 'Hej {fornavn},\n\nTak for i dag.', sendt_at: '2026-12-' + (30 - i) + 'T09:00:00+00:00' });
  var spor = [{ mail_id: 'ms1', id: 'r1', navn: 'Lene', email: 'lene@eksempel.invalid', spores: false, sendt_at: '2026-12-29T09:00:00+00:00' }, { mail_id: 'ms1', id: 'r2', navn: 'Bo', email: 'bo@eksempel.invalid', spores: false, sendt_at: '2026-12-29T09:00:00+00:00' },
    { mail_id: 'ms2', id: 'r3', navn: '', email: 'firma@eksempel.invalid', spores: false, sendt_at: '2026-12-28T09:00:00+00:00' }];
  var DATA = { sig: [], mails: mails, spor: spor };
  var nul = function () { MAILS_GEMT = null; MAILS_HENTET = false; MAILOUT_DATA = null; };
  var forside = async function () { MAILOUT_AABEN = ''; MAILS_SIDE = ''; await mailsTegn(); await V(500); };
  var outlook = async function () { MAILOUT_AABEN = ''; MAILS_SIDE = 'outlook'; await mailsTegn(); await V(500); };
  var raekker = function (sel) { return [].map.call(document.querySelectorAll(sel + ' .mailout-r .mailout-r-n'), function (e) { return ren(e.textContent); }); };
  var fRk = function () { return raekker('#mailsNySendt').filter(function (t) { return /^Prøveudsendelse/.test(t); }); };
  var oRk = function () { return raekker('#mailOutHost').filter(function (t) { return /^Prøveudsendelse/.test(t); }); };
  var sletKnap = function () { return [].filter.call(document.querySelectorAll('#mailOutHost button'), function (b) { return synlig(b) && ren(b.textContent) === 'Slet'; })[0]; };
  var gemt = function () { return (((LAGER.mail_tekster || {}).sendtSkjult) || []).map(String); };
  var slet = async function (id, hvor) {   /* telefonen: swipe (data-slet køres som bf3SwipeLyt gør); computeren: den grå Slet og arkets Slet */
    if (tlf) { var rr = [].filter.call(document.querySelectorAll('[data-slet]'), function (e) { return /mailOutSlet\('/.test(e.dataset.slet) && e.dataset.slet.indexOf("'" + id + "'") > -1; })[0];
      tjek(!!rr, hvor + ': rækken med ' + id + ' kan ikke swipes væk (ingen data-slet)'); if (rr) { try { new Function(rr.dataset.slet)(); } catch (e) { tjek(false, 'swipe: ' + e.message); } } await V(900); return !!rr; }
    MAILOUT_AABEN = ''; MAILS_SIDE = 'outlook'; await mailsTegn(); await V(300); try { mailOutAabn(id); } catch (e) {} await V(400);
    var kk = document.querySelector('#mailOutHost .mailout-slet'); info.push('slet-knap i DOM: ' + !!kk + (kk ? ' display ' + getComputedStyle(kk).display + ' rects ' + kk.getClientRects().length + ' tekst »' + ren(kk.textContent) + '«' : '') + ' · MAILSLET_TIL ' + (typeof MAILSLET_TIL !== 'undefined' && MAILSLET_TIL) + ' · host ' + !!document.getElementById('mailOutHost') + ' · aaben ' + MAILOUT_AABEN);
    var k = sletKnap(); tjek(!!k, hvor + ': mailens side har ingen grå »Slet« nederst'); if (!k) return false;
    tjek(/dbtn/.test(k.className) && !/primary/.test(k.className), hvor + ': Slet er ikke husets grå knap (' + k.className + ')');
    k.click(); await V(400);
    var ark = [].filter.call(document.querySelectorAll('button'), function (b) { return synlig(b) && ren(b.textContent) === 'Slet' && b !== k; }).pop();
    tjek(!!ark && /Slet mailen\?/.test(document.body.innerText), hvor + ': »Slet mailen?« kom ikke'); if (ark) ark.click(); await V(900); return !!ark; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    vaneGemRow = async function (s, x) { if (afvis) return false; LAGER[s] = kopi(x); return true; };
    vaneRow = async function (s) { return LAGER[s] ? kopi(LAGER[s]) : null; };
    laesTilbageEns = async function (t, nn, f) { return t === 'skema_svar' && JSON.stringify(LAGER[nn.skema]) === JSON.stringify(f.svar); };
    window.mailOutHent = async function () { MAILOUT_DATA = kopi(DATA); return MAILOUT_DATA; }; try { mailOutHent = window.mailOutHent; } catch (e) {}
    window.husBesked = function (t) { beskeder.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    window.husKvit = function (t) { beskeder.push('KVIT ' + String(t)); }; try { husKvit = window.husKvit; } catch (e) {}
    if (sb0) { var f0 = sb0.from; sb0.from = function (tab) { var q = f0.call(sb0, tab); if (/^mail_(outlook|spor)$/.test(tab)) ['delete', 'update', 'upsert', 'insert'].forEach(function (op) { var o = q[op]; q[op] = function () { roert.push(tab + '.' + op); return o.apply(q, arguments); }; }); return q; }; }
    try { MAILS_OUTLOOK_TIL = true; MAILS_NY_TIL = true; } catch (e) {}
    var bygget = typeof MAILSLET_TIL !== 'undefined';
    try { mrGaaTil('mails'); } catch (e) { visDashSide('mails'); } await V(1200);
    if (bygget) { MAILSLET_TIL = false; nul(); await outlook(); try { mailOutAabn('ms1'); } catch (e) {} await V(400); tjek(!sletKnap(), 'slukket: mailens side har fået Slet'); MAILSLET_TIL = true; }
    /* forsiden: seks + »Alle sendte mails · 8 i alt« */
    LAGER = {}; nul(); await forside();
    tjek(fRk().length === 6, 'forsiden: viser ' + fRk().length + ' sendte mails (skal være 6)');
    tjek(/8 i alt/.test(ren((document.getElementById('mailsNySendt') || {}).textContent)), 'forsiden: »Alle sendte mails« siger ikke 8 i alt');
    /* »Mailen« viser det, modtageren fik */
    await outlook(); try { mailOutAabn('ms1'); } catch (e) {} await V(400);
    var mt = ren((document.querySelector('#mailOutHost .mailout-mailen .mailout-tekst') || {}).textContent);
    tjek(/^Hej Bo,/.test(mt), '»Mailen« viser ikke det, den første modtager fik (»Hej Bo,«): ' + mt.slice(0, 40));
    tjek(mt.indexOf('{fornavn}') < 0, '»Mailen« viser »{fornavn}« i stedet for navnet');
    MAILOUT_AABEN = ''; try { mailOutAabn('ms2'); } catch (e) {} await V(400);
    var mt2 = ren((document.querySelector('#mailOutHost .mailout-mailen .mailout-tekst') || {}).textContent);
    tjek(/^Hej,/.test(mt2) && !/^Hej [^,]*,/.test(mt2), 'én modtager uden fornavn: »Mailen« viser ikke »Hej,« (' + mt2.slice(0, 30) + ')');
    if (tlf) { MAILOUT_AABEN = ''; try { mailOutAabn('ms1'); } catch (e) {} await V(400); tjek(!sletKnap(), 'telefonen: mailens side har en Slet-knap (telefonen swiper)'); }
    /* slet ms1: fra forsiden på telefonen, fra mailens side på computeren */
    if (tlf) await forside();
    await slet('ms1', tlf ? 'forsiden' : 'computeren');
    tjek(gemt().indexOf('ms1') > -1, 'slet: ms1 er ikke gemt som skjult (' + JSON.stringify(gemt()) + ')');
    tjek(Object.keys(LAGER.mail_tekster || {}).every(function (k) { return k !== 'sendtSkjult' || (LAGER.mail_tekster[k] || []).every(function (x) { return /^ms\d+$/.test(x); }); }), 'slet: der er gemt andet end id\'er');
    await forside();
    tjek(fRk().indexOf('Prøveudsendelse 1') < 0 && fRk().length === 6, 'efter slet: forsiden viser stadig den slettede eller ikke seks (' + fRk().join(', ') + ')');
    tjek(/7 i alt/.test(ren((document.getElementById('mailsNySendt') || {}).textContent)), 'efter slet: »Alle sendte mails« siger ikke 7 i alt');
    tjek(/Slettede/.test(ren((document.querySelector('.mailsny-mere') || {}).textContent)), 'efter slet: »Slettede« står ikke under Mere');
    await outlook(); tjek(oRk().length === 7 && oRk().indexOf('Prøveudsendelse 1') < 0, '»Alle sendte mails«: viser ' + oRk().length + ' (skal være 7 uden den slettede)');
    /* telefonen: også swipe under »Alle sendte mails« */
    if (tlf) { await slet('ms4', '»Alle sendte mails«'); tjek(gemt().indexOf('ms4') > -1, 'swipe under »Alle sendte mails«: ms4 er ikke skjult'); }
    /* genindlæsning */
    nul(); await outlook(); tjek(oRk().indexOf('Prøveudsendelse 1') < 0, 'genindlæst: den slettede mail er tilbage');
    /* to vinduer: det andet vindue har en gammel kopi uden sletningen og sletter ms2 */
    if (typeof mailOutSlet === 'function') { MAILS_GEMT = {}; MAILS_HENTET = true; mailOutSlet('ms2', true); await V(900); }
    tjek(gemt().indexOf('ms1') > -1 && gemt().indexOf('ms2') > -1, 'to vinduer: det andet vindue skrev den første sletning væk (' + JSON.stringify(gemt()) + ')');
    /* Slettede og Gendan */
    nul(); MAILS_SIDE = 'slettede'; await mailsTegn(); await V(500);
    var g = [].filter.call(document.querySelectorAll('.mailsny-slettede .mailout-r'), function (r) { return /Prøveudsendelse 1$/.test(ren((r.querySelector('.mailout-r-n') || {}).textContent)); })[0];
    tjek(!!g, 'Slettede: den slettede sendte mail står der ikke');
    var gk = g && [].filter.call(g.querySelectorAll('button'), function (b) { return ren(b.textContent) === 'Gendan'; })[0]; tjek(!!gk, 'Slettede: ingen »Gendan«');
    if (gk) { gk.click(); await V(900); }
    tjek(gemt().indexOf('ms1') < 0 && gemt().indexOf('ms2') > -1, 'Gendan: ms1 er ikke gendannet, eller ms2 kom med (' + JSON.stringify(gemt()) + ')');
    nul(); await outlook(); tjek(oRk().indexOf('Prøveudsendelse 1') > -1, 'Gendan: mailen står ikke i »Alle sendte mails« igen');
    /* en afvist gem siger det og lader mailen stå */
    afvis = true; beskeder = []; var foer = JSON.stringify(gemt()); if (typeof mailOutSlet === 'function') { mailOutSlet('ms3', true); await V(900); }
    tjek(beskeder.some(function (b) { return /kunne ikke slettes/.test(b); }), 'afvist gem: der kom ingen besked (' + beskeder.join(' / ') + ')');
    tjek(JSON.stringify(gemt()) === foer && oRk().indexOf('Prøveudsendelse 3') > -1, 'afvist gem: mailen forsvandt alligevel');
    afvis = false;
    tjek(!roert.length, 'mail_outlook eller mail_spor blev rørt: ' + roert.join(', '));
    var over = []; document.querySelectorAll('#mailsHost .mailout-r, #mailsHost .mailout-r *').forEach(function (e) { var q = e.getBoundingClientRect(); if (q.width && q.right > innerWidth + 1) over.push(e.className); });
    tjek(!over.length, 'noget står over skærmkanten: ' + over.slice(0, 3).join(', '));
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { vaneGemRow = glG; vaneRow = glR; laesTilbageEns = glL; window.mailOutHent = oH; mailOutHent = oH; window.husBesked = glHB; husBesked = glHB; window.husKvit = glHK; husKvit = glHK; nul(); } catch (e) {}
  tjek(!sidefejl.length, 'sidefejl: ' + sidefejl.slice(0, 2).join(' / '));
  info.forEach(function (t) { console.log('SELE MAILSLET INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE MAILSLET FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE MAILSLET ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': en sendt mail kan slettes og gendannes, tallene følger med, intet i mail_outlook eller mail_spor røres, og »Mailen« viser det, modtageren fik'));
}, 600);
