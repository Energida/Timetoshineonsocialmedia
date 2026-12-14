/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* ET ÅBENT FELT I KALENDEREN I 2.3 GÅR ALDRIG TABT (gennemgangen af Modul 2, 11/12, fund 2): kunden åbner en tom time, skriver uden Enter og går videre
   med tastaturet (ingen mus, så klikket uden for feltet kommer aldrig). Teksten skal stå i kalenderen, når siden vises igen. 390 og 1440. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [];
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    ll[0].titel = 'Det synlige forbrug'; ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === 'synlig'; }); }); if (!l) throw new Error('ingen lektion med synlig');
    var ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), d1 = rdPlus(rdIdag(), -1);
    KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'k1', d: d1, t: 'Morgenmad og aflevering', fra: 360, til: 420, tid: '06.00–07.00' }] });
    lekOevFortsaet(l.id); await V(1000); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(800);
    var dag = document.querySelector('#lekOevPlads .kok-dag'); if (!dag) throw new Error('fandt ikke kalenderen på side 3');
    var r = dag.getBoundingClientRect(); ktKlikDag({ target: dag, clientY: r.top + ktH() * 6 + 5, stopPropagation: function () {} }, dag); await V(500);
    if (typeof aktTil === 'function' && aktTil()) {   /* 14/12: aktivitetsvalget erstatter det frie felt — kortet åbner ved klik på en tom time; kunden vælger kategori og forslag og skriver sin egen tekst uden at trykke »Tilføj« */
      if (!document.querySelector('#aktPop .akt-pop')) throw new Error('intet aktivitetskort ved klik på en tom time');
      var k0 = aktFaelles()[0]; if (!k0) throw new Error('ingen kategorier i aktivitetsvalget'); aktKat(k0.navn); await V(300); aktVaelg(0); await V(300);
      var ta = document.getElementById('aktFelt'); if (!ta) throw new Error('intet tekstfelt i aktivitetskortet');
      ta.value = 'Frokost med Lise'; ta.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
    var ta = document.getElementById('ktFelt') || document.querySelector('#lekOevPlads .kok-ret textarea'); if (!ta) throw new Error('intet felt ved klik på en tom time');
    ta.value = 'Frokost med Lise'; ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    var fo = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { return /^Forrige/.test(b.textContent.trim()); }); if (!fo) throw new Error('fandt ikke Forrige');
    fo.focus(); fo.click(); await V(700);   /* Enter/mellemrum på en knap = click uden pointerdown */
    ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(800);
    var akt = [].map.call(document.querySelectorAll('#lekOevPlads .kok-fl'), function (x) { return x.textContent.replace(/\s+/g, ' ').trim(); }).filter(function (t) { return !/Madpakker|Åbnede|Svarede/.test(t); }).join(' | ');
    if (akt.indexOf('Frokost med Lise') < 0) fejl.push('»Frokost med Lise« er væk efter Forrige med tastaturet (aktiviteter=' + (akt || 'ingen') + ')');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KTTAST FEJL ' + innerWidth + ': ' + f); });
  console.log('SELE KTTAST ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth);
})();
