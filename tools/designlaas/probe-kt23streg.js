/* STREGERNE HELE VEJEN OP OG INGEN AFSKÅRET TEKST I 2.3 (Ida 14/12: »Jeg forstår ikke, hvorfor stregerne lodret ikke går hele vejen op, som deler datoerne op« · Le Chef: »Ingen tekst må skæres af nogen steder«).
   Som kunde på 390 og 1440, i eksemplet (trin 2) og i kundens egen kalender (trin 3): hver celle i datohovedet har en venstre streg, der går fra hovedets top til bund og flugter med dagens streg under;
   ingen aktivitets tekst er skåret af (ingen »…«, intet klippet). Prøvedata i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; if (x.id === '3-3') x.titel = 'Det synlige forbrug'; }); }); oevelserFlet();
    var l = rdLek('synlig'); if (!l) throw new Error('ingen lektion med kontoudtoget');
    var ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify({ dage: [d1, d2], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering i børnehaven', fra: 420, til: 450 }, { id: 'k2', d: d1, t: 'Kundemøde med Hanne om den nye webshop', fra: 480, til: 540 }, { id: 'k3', d: d2, t: 'Svarede kunder på mail', fra: 600, til: 630 }] });
    var maal = async function (hvor) {
      await V(500);
      [].forEach.call(document.querySelectorAll('.kok-kal .kok-hov'), function (hov) { var hr = hov.getBoundingClientRect(); if (!hr.width) return;
        [].forEach.call(hov.children, function (c) { if (c.classList.contains('kok-gut')) return; var r = c.getBoundingClientRect(); if (!r.width) return; var cs = getComputedStyle(c);
          tjek(parseFloat(cs.borderLeftWidth) >= 1 && cs.borderLeftStyle !== 'none', hvor + ': en celle i datohovedet har ingen lodret streg');
          tjek(r.top - hr.top <= 1 && hr.bottom - r.bottom <= 1, hvor + ': stregen ved »' + String(c.innerText || '').replace(/\s+/g, ' ').trim() + '« går ikke hele vejen op (' + Math.round(r.top - hr.top) + ' px fra toppen)'); }); });
      [].forEach.call(document.querySelectorAll('.kok-fl .kok-t'), function (t) { if (!t.clientWidth) return; var cs = getComputedStyle(t);
        tjek(t.scrollWidth <= t.clientWidth + 1 && t.scrollHeight <= t.clientHeight + 1, hvor + ': teksten »' + t.textContent.trim() + '« er skåret af');
        tjek(parseFloat(cs.fontSize) >= 9, hvor + ': teksten »' + t.textContent.trim() + '« er mindre end 9 px'); });
    };
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(800);
    ktTil(String(l.id), 2); await V(900); await maal('eksemplet');
    try { ktDagTlf(rdPlus('2026-11-30', 0), 1); } catch (e) {} await maal('eksemplet, første dag');
    ktTil(String(l.id), 3); await V(900); await maal('kontoudtoget');
    try { ktDagTlf(d1); } catch (e) {} await maal('kontoudtoget, første dag');
    tjek(document.querySelectorAll('.kok-kal .kok-hov').length > 0, 'ingen kalender fundet');
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE KT23STREG FEJL ' + B + ': ' + x); });
  console.log('SELE KT23STREG ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + B + ' (' + n + ' tjek)');
})();
