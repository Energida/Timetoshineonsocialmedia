/* TALESERVER (Ida 19/12 via Le Chef, vej 2: »Mic virker ik« fra hjemmeskærmen). Som iPhone på hjemmeskærmen, hvor iOS' talegenkendelse findes, men ikke virker (WebKit 225298), på 390 og 1440, i arket »Tøm hovedet«:
   A · kontakten findes og står slukket · B · tændt: et tryk på mikrofonen starter optagelsen (MediaRecorder) og mikrofonen bliver rød · C · ingen tekstlinje over feltet (HJEMMIK) ·
   D · et tryk mere stopper, lyden sendes til tale-tekst med login, og teksten sættes ind ved markøren · E · mikrofonen er hvid igen · F · går serveren galt, er feltet urørt og i fokus ·
   G · slukket: intet optages (som før) · H · Safari med talegenkendelse: husets tale bruges, ikke serveren · I · loftet på 2 minutter.
   Alt er stubbet: intet optages, intet sendes, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var gl = { SR: window.SpeechRecognition, wSR: window.webkitSpeechRecognition, MR: window.MediaRecorder, gum: navigator.mediaDevices && navigator.mediaDevices.getUserMedia, fetch: window.fetch };
  var optag = [], sendt = [], svar = { status: 200, krop: { tekst: 'dette er en prøve' } }, srStart = [];
  var rød = function (k) { var sv = k.querySelector('svg'), c = sv ? getComputedStyle(sv).stroke : '', m = c.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/); return k.classList.contains('tale-lytter') && !!m && +m[1] >= 250 && +m[2] >= 30 && +m[2] <= 125 && +m[3] <= 95; };   /* husets låste »lytter«: mikrofonen ånder mellem rød (#FC2404) og lys rød (#FF7A5C), mikAander */
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    T(typeof TALESERVER_TAENDT !== 'undefined', 'A · kontakten TALESERVER_TAENDT findes ikke — appen kan ikke optage til serveren');
    if (typeof TALESERVER_TAENDT === 'undefined') throw new Error('ingen kontakt');
    T(TALESERVER_TAENDT === false, 'A · kontakten står ikke slukket (' + TALESERVER_TAENDT + ')');
    try { Object.defineProperty(navigator, 'userAgent', { configurable: true, get: function () { return 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'; } }); } catch (e) {}
    try { Object.defineProperty(navigator, 'standalone', { configurable: true, get: function () { return true; } }); } catch (e) {}
    T(taleErIos() && taleErHjemmeskaerm(), 'prøven står ikke som iPhone på hjemmeskærmen');
    var FakeSR = function () { this.start = function () { srStart.push(1); }; this.stop = function () { try { if (this.onend) this.onend(); } catch (e) {} }; };
    window.SpeechRecognition = undefined; window.webkitSpeechRecognition = FakeSR;
    var Spor = function () { this.stop = function () { optag.push('spor-stop'); }; };
    if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {} });
    navigator.mediaDevices.getUserMedia = function () { optag.push('lov'); return Promise.resolve({ getTracks: function () { return [new Spor()]; } }); };
    var FakeMR = function (strm, opt) { var me = this; this.state = 'inactive'; this.mimeType = (opt && opt.mimeType) || 'audio/mp4';
      this.start = function () { me.state = 'recording'; optag.push('start'); };
      this.stop = function () { me.state = 'inactive'; optag.push('stop'); try { me.ondataavailable({ data: new Blob(['lyd'], { type: me.mimeType }) }); } catch (e) {} try { me.onstop(); } catch (e) {} }; };
    FakeMR.isTypeSupported = function (t) { return t === 'audio/mp4'; };
    window.MediaRecorder = FakeMR;
    window.fetch = function (url, o) { if (String(url).indexOf('/functions/v1/tale-tekst') >= 0) { sendt.push({ url: String(url), o: o || {} }); return Promise.resolve(new Response(JSON.stringify(svar.krop), { status: svar.status, headers: { 'Content-Type': 'application/json' } })); } return gl.fetch.apply(window, arguments); };
    var aabn = async function () { try { arkLuk(true); } catch (e) {} var s = document.getElementById('arkSlor'); if (s) s.remove(); await V(300); bf3ToemArk('', ''); await V(1100);
      var m = [].filter.call(document.querySelectorAll('#arkSlor .ark-mik, #arkSlor [id^="taleKnap_"]'), function (x) { return x.getClientRects().length; })[0];
      var fid = m && ((m.getAttribute('onclick') || '').match(/taleToggle\('([^']+)'\)/) || [])[1]; return { m: m, f: fid && document.getElementById(fid) }; };
    var tryk = async function (m) { m.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await V(350); };
    var linjer = function () { var t = (document.getElementById('arkSlor') || document.body).innerText || ''; return /mikrofonen på tastaturet|Tryk i feltet|Lytter|Optager/i.test(t); };

    /* G · slukket: som før */
    var a = await aabn(); T(!!(a.m && a.f), 'arket »Tøm hovedet« har ingen mikrofon med felt');
    if (!(a.m && a.f)) throw new Error('ingen mikrofon');
    optag.length = 0; await tryk(a.m);
    /* MIKALLE (Idas »Ja, tænd for alle« 29/12): slukket kontakt = husets talegenkendelse prøves én gang, aldrig serveren */
    T(optag.indexOf('start') < 0 && !TALE_SRV && srStart.length === 1, 'G · slukket kontakt gør noget andet end husets mikrofon (MIKALLE): optager ' + optag.join(',') + ' · tale ' + srStart.length);
    try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} await V(100);

    /* B–E · tændt */
    TALESERVER_TAENDT = true;
    a = await aabn(); a.f.value = 'Hej verden'; a.f.focus(); a.f.setSelectionRange(3, 3); optag.length = 0; sendt.length = 0; srStart.length = 0;
    await tryk(a.m);
    T(!srStart.length, 'B · hjemmeskærmen starter stadig iOS\' talegenkendelse, der ikke virker');
    T(optag.indexOf('start') >= 0, 'B · et tryk på hjemmeskærmen uden talegenkendelse starter ikke optagelsen (' + optag.join(',') + ')');
    T(rød(a.m), 'B · mikrofonen bliver ikke rød, mens den optager (' + a.m.className + ' · ' + (a.m.querySelector('svg') ? getComputedStyle(a.m.querySelector('svg')).stroke : '-') + ')');
    T(!linjer(), 'C · der står en tekstlinje over feltet under optagelsen (HJEMMIK)');
    await tryk(a.m); await V(400);
    T(optag.indexOf('stop') >= 0 && optag.indexOf('spor-stop') >= 0, 'D · et tryk mere stopper ikke optagelsen og mikrofonen (' + optag.join(',') + ')');
    var s0 = sendt[0];
    T(sendt.length === 1, 'D · lyden sendes ikke én gang til tale-tekst (' + sendt.length + ')');
    if (s0) { var h = s0.o.headers || {}; T(/^Bearer .+/.test(h.Authorization || ''), 'D · kaldet har intet login'); T(/^audio\//.test(h['Content-Type'] || ''), 'D · kaldet sender ikke lyd (' + h['Content-Type'] + ')'); T(s0.o.body instanceof Blob && s0.o.body.size > 0, 'D · kaldet har ingen lyd med'); }
    T(a.f.value === 'Hej dette er en prøve verden', 'D · teksten sættes ikke ind ved markøren (feltet: »' + a.f.value + '«)');
    T(!rød(a.m), 'E · mikrofonen er ikke hvid igen efter stop');
    T(!linjer(), 'C · der står en tekstlinje over feltet efter optagelsen (HJEMMIK)');

    /* F · serveren går galt */
    svar.status = 503; svar.krop = { fejl: 'Tale til tekst er ikke sat op endnu.' };
    a = await aabn(); a.f.value = 'Urørt'; sendt.length = 0;
    await tryk(a.m); await tryk(a.m); await V(400);
    T(sendt.length === 1 && a.f.value === 'Urørt' && document.activeElement === a.f, 'F · ved fejl hos serveren er feltet ikke urørt og i fokus (»' + a.f.value + '«, fokus ' + (document.activeElement && document.activeElement.id) + ')');
    T(!rød(a.m) && !TALE_SRV, 'F · mikrofonen står stadig rød efter fejl');

    /* H · Safari med talegenkendelse bruger husets tale */
    svar.status = 200; svar.krop = { tekst: 'x' };
    Object.defineProperty(navigator, 'standalone', { configurable: true, get: function () { return false; } });
    a = await aabn(); optag.length = 0; srStart.length = 0;
    await tryk(a.m);
    T(srStart.length === 1 && optag.indexOf('start') < 0, 'H · i Safari med talegenkendelse bruges serveren i stedet for husets tale (tale ' + srStart.length + ', optag ' + optag.join(',') + ')');
    try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} TALE_REC = null;

    /* I · loftet */
    T(TALE_SRV_MAKS_MS === 120000, 'I · loftet på 2 minutter er ikke sat (' + TALE_SRV_MAKS_MS + ')');
  } catch (e) { if (e.message !== 'ingen kontakt' && e.message !== 'ingen mikrofon') fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { TALESERVER_TAENDT = false; } catch (e) {}
  try { if (TALE_SRV) taleServerStop(); } catch (e) {}
  window.SpeechRecognition = gl.SR; window.webkitSpeechRecognition = gl.wSR; window.MediaRecorder = gl.MR; window.fetch = gl.fetch; try { if (gl.gum) navigator.mediaDevices.getUserMedia = gl.gum; } catch (e) {}
  try { arkLuk(true); } catch (e) {}
  fejl.forEach(function (f) { console.log('SELE TALESERVER FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE TALESERVER FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE TALESERVER OK ' + innerWidth + ': hjemmeskærmen optager selv, mikrofonen bliver rød, teksten sættes ind ved markøren, fejl rører intet, Safari og slukket kontakt som før (' + n + ' tjek)');
})();
