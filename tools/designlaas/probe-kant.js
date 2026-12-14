/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
(function () { var t = setInterval(function () { try { if (typeof startOvelse === 'function' && !startOvelse.__forbi) { var g = startOvelse; startOvelse = function () { try { if (LEK_OEV) LEK_OEV.forbi = true; } catch (e) {} return g.apply(this, arguments); }; startOvelse.__forbi = 1; clearInterval(t); } } catch (e) {} }, 10); })();
/* ALLE KNAPPER OG FLISER HAR KANT (Ida 9/12: »vil du være sød at få en ramme omkring forrige knappen?! ingen knapper eller fliser må ikke have kant omkring - vil du låse det i designlåsen tak!«).
   På lektionssiden og i en opgave skal hver synlig knap og flise med lys flade have en synlig kant. Røde knapper (fyldt med husets rød) er undtaget, ligesom tekstlinks uden flade. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, set = {};
  var rgb = function (c) { var m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/.exec(c || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  var lys = function (c) { var x = rgb(c); return x && x[3] > 0.9 &&   /* gennemsigtige flader på coverbilledet (brødkrummen) er ikke knapper eller fliser */ x[0] > 200 && x[1] > 200 && x[2] > 200; };
  var navn = function (e) { return (e.tagName.toLowerCase() + '.' + String(e.className || '').trim().split(/\s+/).slice(0, 2).join('.')) + ' »' + String(e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) + '«'; };
  var scan = function (rod, hvor) { if (!rod) return; [].forEach.call(rod.querySelectorAll('button, .lk-flise, .lk-oev, [class*="flise"]'), function (e) {
      var r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 24 || r.height < 18 || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.1 || e.closest('[aria-hidden="true"], iframe, .vp-controls') || e.hasAttribute('data-f')) return;   /* noternes formatknapper sidder i værktøjslinjens egen ramme */
      if (!lys(s.backgroundColor)) return;
      var kant = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && (function (k) { return k && k[3] > 0.05 && Math.min(k[0], k[1], k[2]) < 245; })(rgb(s.borderTopColor));   /* en kant, der ikke er hvid */
      var ring = /0px 0px 0px [1-9]/.test(s.boxShadow);
      var k = hvor + ': ' + navn(e); if (set[k]) return; set[k] = 1; n++; if (!kant && !ring) fejl.push(k + ' har ingen kant');
    }); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).length > 2; }); mm.lektioner.forEach(function (x) { x.video = x.video || 'https://vimeo.com/1'; }); var ak = kursusLektionerAktive(), l = ak[Math.min(2, ak.length - 1)] || mm.lektioner[2];   /* en lektion med en forrige, så »Forrige« står under videoen */
    if (!l.video) l.video = 'https://vimeo.com/1';
    visLektion(l.id); await V(1200); scan(document.getElementById('lekVis'), 'lektionen');
    var fo = [].find.call(document.querySelectorAll('#lekVis .lk-pil:not(.roed)'), function (e) { return /Forrige/.test(e.textContent) && e.getBoundingClientRect().width > 0; });
    n++; if (!fo) fejl.push('»Forrige« står ikke under videoen i prøvens lektion');
    if (fo) { var fs = getComputedStyle(fo); n++; if (!(parseFloat(fs.borderTopWidth) >= 1 && fs.borderTopColor === 'rgb(222, 222, 222)')) fejl.push('»' + fo.textContent.trim() + '« under videoen har ingen grå ramme'); }
    var lo = KURSUS_LEKTIONER.find(function (x) { return x.ovelse && x.ovelse.length && typeof lekOevFortsaet === 'function'; });
    if (lo) { visLektion(lo.id); await V(900); scan(document.getElementById('lekVis'), 'lektion med opgave'); try { lekOevFortsaet(lo.id); await V(900); scan(document.getElementById('lekVis'), 'opgaven'); } catch (e) {} }
    tjek = null;
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KANT FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE KANT FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE KANT OK ' + innerWidth + ': hver knap og flise med lys flade har en kant (' + n + ' set)');
})();
