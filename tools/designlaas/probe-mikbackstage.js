/* MIKBACKSTAGE (REN FEJL, UX-natten 27/12 på live 4021, via Le Chef 28/12 · låsen 20/11: mikrofonen fjernes aldrig fra fritekstfelter):
   Backstage-Indbakkens »Besked …« (#ib2Tekst i .ib2-skriv) havde ingen mikrofon — hverken når Indbakken åbner, eller når feltet tegnes om af »Svar« (ib2Svar).
   Kræver på hver bredde, både ved åbning og efter ib2Svar:
     1) den grå mikrofon står synligt INDE i feltet, til venstre for send-pilen og uden at røre den;
     2) teksten går ikke ind under mikrofonen (feltets padding-right);
     3) mikrofonens trykflade er mindst 44×44 (elementFromPoint), og et tryk starter tale i netop dette felt (taleToggle('ib2Tekst'));
     4) feltet har sin højde som før (højst 48), og send-pilen står som før: telefonen 44 px yderst til højre i feltet; computeren skjult, ↵-tegnet (højre 14–30 px) frit af mikrofonen.
   Intet sendes og intet gemmes. Prøven kører i Backstage (vis=dash). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var rammer = function (e, x, y) { var h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  var flade = function (e) {
    var r = e.getBoundingClientRect(), cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2), l = 0, h = 0, o = 0, u = 0;
    if (!rammer(e, cx, cy)) return { b: 0, hj: 0 };
    while (l < 40 && rammer(e, cx - l - 1, cy)) l++;
    while (h < 40 && rammer(e, cx + h + 1, cy)) h++;
    while (o < 40 && rammer(e, cx, cy - o - 1)) o++;
    while (u < 40 && rammer(e, cx, cy + u + 1)) u++;
    return { b: l + h + 1, hj: o + u + 1 };
  };
  var maal = async function (hvor) {
    var f = [].filter.call(document.querySelectorAll('.ib2-skriv #ib2Tekst'), function (x) { return x.getClientRects().length; })[0];
    tjek(!!f, hvor + ': feltet »Besked …« står ikke synligt i Indbakken');
    if (!f) return;
    try { f.scrollIntoView({ block: 'center' }); } catch (e) {} await V(200);
    var s = f.closest('.sendfelt'), mik = s && s.querySelector('.brief-mik'), knap = s && s.querySelector('.sendfelt-knap');
    tjek(!!(mik && mik.getClientRects().length), hvor + ': feltet har ingen synlig mikrofon');
    var fq = f.getBoundingClientRect();
    tjek(fq.height <= 48.5, hvor + ': feltet er ' + Math.round(fq.height) + ' px højt (højst 48 som før)');
    var tlf = B < 900, kq = knap ? knap.getBoundingClientRect() : null;
    if (tlf) tjek(!!kq && Math.round(kq.width) === 44 && Math.abs(kq.right - fq.right) <= 1, hvor + ': send-pilen står ikke som før (' + (kq ? Math.round(kq.width) + ' px, ' + Math.round(fq.right - kq.right) + ' px fra kanten' : 'mangler') + ')');
    else tjek(!kq || kq.width === 0, hvor + ': send-pilen står fremme på computeren (før: skjult, ↵ i feltet)');
    if (!mik) return;
    var mq = mik.getBoundingClientRect(), pr = parseFloat(getComputedStyle(f).paddingRight) || 0;
    var grænse = tlf ? kq.left : fq.right - 30;   /* telefonen: send-pilens venstre kant · computeren: ↵-tegnets venstre kant */
    tjek(mq.left >= fq.left && mq.right <= fq.right + 0.5 && mq.top >= fq.top - 0.5 && mq.bottom <= fq.bottom + 0.5, hvor + ': mikrofonen står uden for feltet');
    tjek(mq.right <= grænse + 0.5, hvor + ': mikrofonen rører ' + (tlf ? 'send-pilen' : '↵-tegnet') + ' (' + Math.round(mq.right) + ' / ' + Math.round(grænse) + ')');
    tjek(Math.abs((mq.top + mq.height / 2) - (fq.top + fq.height / 2)) <= 1.5, hvor + ': mikrofonen står ikke midt i feltets højde');
    tjek(fq.right - pr <= mq.left + 1, hvor + ': teksten går ind under mikrofonen (padding-right ' + pr + ')');
    var fl = flade(mik); tjek(fl.b >= 44 && fl.hj >= 44, hvor + ': mikrofonens trykflade er ' + fl.b + '×' + fl.hj + ' (mindst 44×44)');
    var g = window.taleToggle, kaldt = null; window.taleToggle = function (id) { kaldt = id; }; try { taleToggle = window.taleToggle; } catch (e) {}
    mik.click(); await V(100); window.taleToggle = g; try { taleToggle = g; } catch (e) {}
    tjek(kaldt === 'ib2Tekst', hvor + ': tryk på mikrofonen starter ikke tale i feltet (' + (kaldt || 'intet') + ')');
  };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(800); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { planRitLuk(); } catch (e) {}
    tjek(!!(window.SpeechRecognition || window.webkitSpeechRecognition), 'selvtjek: browseren kan ikke tale (taleMikHtml giver ingen mikrofon her)');
    window.ib2Send = function () {}; try { ib2Send = window.ib2Send; } catch (e) {}
    visDashSide('indbakke'); await V(2500);
    await maal('ved åbning');
    var kode = (typeof VIRKSOMHEDSKODER !== 'undefined' && Object.keys(VIRKSOMHEDSKODER)[0]) || 'HINGES2026';
    try { ib2Svar(kode); } catch (e) { fejl.push('ib2Svar fejlede: ' + e.message); } await V(800);
    await maal('efter »Svar«');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE MIKBACKSTAGE FEJL ' + B + ': ' + fejl.join(' ## ') : 'SELE MIKBACKSTAGE OK ' + n + ' ' + B + ': Indbakkens »Besked …« har den grå mikrofon inde i feltet, også efter »Svar«');
})();
