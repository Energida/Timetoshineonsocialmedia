/* TRINBANNER (REN FEJL, UX-trådens mobil-runde 23/12, fund 11): efter »Næste« i briefen lå trinlinjen (Fakta · Idéen · Fang dem · Fasthold · Handle) over det synlige — som Ida hos kunden halvt under admin-banneret.
   I briefens skriv-visning, rullet helt ned, trykkes »Næste« gennem trinene: bagefter står trinlinjen helt under det synlige områdes top (.content / banneret). Står man i toppen, flytter skærmen sig ikke (Ida 17/9: skærmen står stille).
   Telefonen har trinlinjen; computeren har den ikke i skriv-visningen (måles kun, hvis den står). Selens egne data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var trin = function () { return [].find.call(document.querySelectorAll('.b3-ts-rk'), function (x) { return x.getClientRects().length; }); };
  var top0 = function () { var c = document.querySelector('.content'), bar = document.getElementById('somKundeBar'); return Math.max(c ? c.getBoundingClientRect().top : 0, bar ? bar.getBoundingClientRect().bottom : 0, 0); };
  var sc = function () { return document.querySelector('.content'); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    for (var w = 0; w < 40 && !(IDEER || []).length; w++) await V(250);
    var it = (IDEER || []).find(function (x) { return x && /^(reel|kort-reel)$/i.test(String(x.type || '')) && x.status !== 'Arkiveret'; });
    if (!it) { it = await ideAdd({ titel: 'Trinprøve', type: 'Reel', soejle: '', status: 'Idé', dato: null }); }
    T(!!it, 'intet opslag at åbne — prøven måler ikke det, den skal');
    var maalt = 0;
    if (it) {
      openBriefSide(it.id); await V(2500); try { briefMbVis('skriv'); } catch (e) {} await V(1500);
      for (var s = 0; s < 4; s++) {
        var c = sc(); if (c) c.scrollTop = c.scrollHeight; window.scrollTo(0, document.body.scrollHeight); await V(500);
        briefTrinGaa(1); await V(1800);
        var t = trin(); if (!t) continue; maalt++;
        var r = t.getBoundingClientRect(), o = top0();
        T(r.top >= o - 0.5, 'efter Næste ' + (s + 1) + ' (side ' + BRIEF_SIDE_AKTIV + '.' + BRIEF_TRIN_AKTIV + '): trinlinjen starter ' + Math.round(o - r.top) + ' px over det synlige (top ' + Math.round(r.top) + ', synligt fra ' + Math.round(o) + ')');
      }
      /* »Tilbage« rullet helt ned: trinlinjen ses bagefter (1:1 23/12) */
      briefMbVis('skriv'); BRIEF_SIDE_AKTIV = 1; BRIEF_TRIN_AKTIV = 0; briefMbVis('skriv', undefined, true); await V(1400);
      for (var tb = 0; tb < 2; tb++) {
        var cb = sc(); if (cb) cb.scrollTop = cb.scrollHeight; await V(500);
        briefTrinGaa(-1); await V(1800);
        var tt = trin(); if (!tt) continue; maalt++;
        var rb = tt.getBoundingClientRect(), ob = top0();
        T(rb.top >= ob - 0.5, 'efter Tilbage ' + (tb + 1) + ' (side ' + BRIEF_SIDE_AKTIV + '.' + BRIEF_TRIN_AKTIV + '): trinlinjen starter ' + Math.round(ob - rb.top) + ' px over det synlige');
      }
      /* trinlinjen ses midt på siden (rullet 60 px): »Næste« flytter ikke skærmen (låsen 17/9) */
      BRIEF_SIDE_AKTIV = 0; BRIEF_TRIN_AKTIV = briefHarFaktaTrin() ? 1 : 0; briefMbVis('skriv', undefined, true); await V(1400);
      for (var ts = 0; ts < 3; ts++) {
        var cs = sc(); if (!cs) break; cs.scrollTop = 60; await V(400); var t0 = trin(); if (!t0 || t0.getBoundingClientRect().top < top0()) continue;
        var foer = cs.scrollTop; briefTrinGaa(1); await V(1800); maalt++;
        T(cs.scrollTop === foer, '»Næste« flyttede skærmen fra ' + foer + ' til ' + cs.scrollTop + ', selv om trinlinjen sås');
      }
      /* står man i toppen, står skærmen stille */
      briefMbVis('skriv'); await V(1200); var c2 = sc(); if (c2) c2.scrollTop = 0; window.scrollTo(0, 0); await V(400);
      briefTrinGaa(1); await V(1800);
      if (trin()) { maalt++; T((c2 ? c2.scrollTop : scrollY) === 0, 'fra toppen flyttede »Næste« skærmen ' + (c2 ? c2.scrollTop : scrollY) + ' px (skal stå stille)'); }
    }
    if (B < 900) T(maalt >= 3, 'trinlinjen blev kun målt ' + maalt + ' gange på telefonen — prøven måler ikke det, den skal');
    else console.log('INFO TRINBANNER ' + B + ': trinlinjen målt ' + maalt + ' gange');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE TRINBANNER ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE TRINBANNER FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': trinlinjen ses efter Næste'));
}, 0);
