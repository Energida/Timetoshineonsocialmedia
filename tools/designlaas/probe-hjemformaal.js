/* HJEM EFTER FORMÅLET (Ida 9/12: »primært skal jeg kunne kommunikere med kunder og sortere alt det der kommer ind i min tøm hovedet der skal plaveres!«).
   Tændt for alle (Idas klik »Ja, sådan« 9/12): »Beskeder til kunder« og »Jeg skal bare have skrevet det ned« står øverst i hovedspalten, før salgstallene;
   hver kunde én flise, der åbner det rigtige ark; hver note har valget »To-do i dag«, som lægger den på dagens to-do uden ark. Intet gemmes: gem-funktionerne er stubbet. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var gem = { rb: window.rodebutikGem, hg: window.haengGemAlle, bh: window.bf3BeskederHent, dh: window.dtHent, rh: window.rodebutikHent }, glR = window.RODEBUTIK, glB = window.BF3_BESKEDER, glDT = { k: DT.kunder, f: DT.feedback, h: DT.hentet };
  try {
    window.rodebutikGem = function () {}; window.haengGemAlle = function () {}; window.bf3BeskederHent = async function () { return BF3_BESKEDER; }; window.dtHent = async function () {}; window.rodebutikHent = async function () {};
    BF3_BESKEDER = [{ kode: 'ZZA', fra: 'kunde', t: 'Hej Ida, jeg kan ikke finde lektion 3', dato: '2026-12-09', id: 'b2' }, { kode: 'ZZB', fra: 'kunde', t: 'Tak!', dato: '2026-12-08', id: 'b1' }, { kode: 'ZZB', af: 'Ida', t: 'Velkommen', dato: '2026-12-09', id: 'b3' }];
    BF3_BESKEDER.sort(function (a, b) { return String(b.dato).localeCompare(String(a.dato)); });
    RODEBUTIK = [{ id: 'zzn1', t: 'Ring til trykkeriet', dato: '2026-12-09' }, { id: 'zzn2', t: 'Idé: julevideo', dato: '2026-12-09' }];
    DT.kunder = [{ k: 'ZZC', navn: 'mette hansen', firma: 'Mettes Butik', status: 'staa', sidst: '2026-11-20' }, { k: 'ZZD', navn: 'Ole Berg', firma: 'Bergs', status: 'spor' }]; DT.feedback = []; DT.hentet = Date.now();
    var tegn = async function () { try { await dashForsideTegn(); } catch (e) {} await new Promise(function (r) { setTimeout(r, 900); }); };
    /* tændt for alle (Ida 9/12 »Ja, sådan«): ingen særlig kontakt */
    delete window.__HJEM_FORMAAL; tjek(HJEM_FORMAAL === true, 'kontakten HJEM_FORMAAL er slukket'); await tegn();
    var sk = document.getElementById('hjSkriv'), no = document.getElementById('hjNoter'), live = document.getElementById('bsLive');
    tjek(!!sk, '»Beskeder til kunder« står ikke på Hjem');
    tjek(!!no, '»Jeg skal bare have skrevet det ned« står ikke på Hjem');
    if (sk && live) tjek(sk.compareDocumentPosition(live) & Node.DOCUMENT_POSITION_FOLLOWING, 'salgstallene står over »Beskeder til kunder«');
    if (sk) { var f = sk.querySelectorAll('.bs3-fl[data-hjs]');
      tjek(f.length === 2, 'der skulle stå 2 kunder at skrive til (ZZA har skrevet, ZZC er gået i stå), men der står ' + f.length);
      tjek(!sk.querySelector('[onclick*="ZZB"]'), 'ZZB står der, selv om Ida har svaret');
      tjek(!sk.querySelector('[onclick*="ZZD"]'), 'en kunde på sporet står som en, der skal skrives til');
      tjek(!!sk.querySelector('[data-hjs="svar"][onclick*="ksySvarArk"]'), 'beskeden fra kunden åbner ikke svar-arket');
      tjek(!!sk.querySelector('[data-hjs="skub"][onclick*="dtSkubArk"]'), 'kunden, der er gået i stå, åbner ikke skub-mailen'); }
    if (no) { var nf = no.querySelectorAll('[data-hjn]'); tjek(nf.length === 2, 'der skulle stå 2 noter, men der står ' + nf.length);
      var vv = [].map.call(no.querySelectorAll('[data-hjn]')[0].querySelectorAll('.hf-rul-v, button'), function (b) { return b.textContent.trim(); }).join('/'); tjek(/To-do i dag/.test(vv) && /Flyt/.test(vv) && !!no.querySelector('[data-hjn] [onclick*="hjNoteSlet"]'), 'noten mangler valgene To-do i dag · Flyt · Slet: ' + vv + ' · ' + no.querySelectorAll('.hf-ddw').length); }
    var foer = HAENG.length; hjNoteTodo('zzn1');
    tjek(HAENG.length === foer + 1 && HAENG[0].t === 'Ring til trykkeriet' && HAENG[0].dato === bf3Idag(), '»To-do i dag« lægger ikke noten på dagens to-do');
    tjek(RODEBUTIK.length === 1, '»To-do i dag« fjerner ikke noten fra bunken');
    tjek(document.querySelectorAll('#hjNoter [data-hjn]').length === 1, 'rammen tegnes ikke igen, når noten er placeret');
    HAENG = HAENG.filter(function (y) { return y.t !== 'Ring til trykkeriet'; });
    try { document.querySelectorAll('.hus-kvit, #husKvit').forEach(function (k) { k.remove(); }); } catch (e) {}
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { window.rodebutikGem = gem.rb; window.haengGemAlle = gem.hg; window.bf3BeskederHent = gem.bh; window.dtHent = gem.dh; window.rodebutikHent = gem.rh; RODEBUTIK = glR; BF3_BESKEDER = glB; DT.kunder = glDT.k; DT.feedback = glDT.f; DT.hentet = glDT.h; delete window.__HJEM_FORMAAL; }
  fejl.forEach(function (f) { console.log('SELE HJEMFORMAAL FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE HJEMFORMAAL FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE HJEMFORMAAL OK ' + innerWidth + ': Hjem viser Beskeder til kunder og noterne øverst (' + n + ' tjek)');
})();
