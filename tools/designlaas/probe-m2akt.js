/* M2AKT (Hans og Mette + Birgit, brugertestene af Modul 2 16/12, via Le Chef) — 2.3 Lav dit kontoudtog, som kunde på 390 og 1440:
   1) eksempelsiden har ingen »Gem ændringer« (der er intet at gemme), men stadig »Start opgaven« (H&M 10, Birgit 7);
   2) dagnavn og måned i skemaets datohoved er mindst 12,5 px (Birgit E; låsen 2/12);
   3) »Tilføj« uden kategori markerer kategorifeltet med husets røde kant; med kategori men uden aktivitet folder listen sig ud og aktivitetsfeltet markeres (Birgit 8);
   4) kortet for en aktivitet i skemaet har Start og Slut; »Gem« flytter aktiviteten; Slut før Start gemmes ikke (Birgit 3). Prøvedata i hukommelsen; intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('.lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(B + ': ' + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var glSvar = JSON.stringify(KURSUS_SVAR || {});
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(300);
    /* 1 · eksemplet */
    ktTil(String(l.id), 2); await V(800);
    var kn = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn .lk-pil'), syn).map(function (b) { return ren(b.textContent); });
    tjek(!!document.querySelector('#lekOevPlads .kok-flise-eks, #lekOevPlads .kok-eks-rk'), 'side 2 er ikke eksempelsiden');
    tjek(kn.indexOf('Gem ændringer') < 0, 'eksempelsiden har »Gem ændringer«, selvom der intet er at gemme (knaprækken: ' + kn.join(' · ') + ')');
    tjek(kn.indexOf('Start opgaven') > -1, 'eksempelsiden mangler »Start opgaven«');
    /* 2 · datohovedet */
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = [{ id: 'pq1', d: d1, t: 'PRØVE møde', fra: 600, til: 660, tid: '10.00–11.00', kat: 'Arbejde' }]; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), 4); await V(1200);
    var dn = [].filter.call(document.querySelectorAll('#lekOevPlads .kok-dh .uge-dn'), syn); tjek(dn.length >= 2, 'datohovedet mangler');
    dn.forEach(function (e) { var f = parseFloat(getComputedStyle(e).fontSize); tjek(f >= 12.5, '»' + ren(e.textContent) + '« i datohovedet er ' + f + ' px (skal være mindst 12,5)'); });
    /* 3 · »Tilføj« uden valg */
    var KAT = aktKat7() ? 'Praktiske opgaver' : 'Driftsudgifter';
    aktAabn(d1, 480); await V(400);
    var tk = function () { return [].filter.call(document.querySelectorAll('#aktPop .akt-k'), syn)[0]; };
    tk().click(); await V(250);
    var kf = document.querySelector('#aktPop .akt-dd'); tjek(!!document.getElementById('aktPop'), '»Tilføj« uden valg lukkede kortet');
    tjek(kf && kf.classList.contains('akt-mangler') && getComputedStyle(kf).borderTopColor === 'rgb(252, 36, 4)', '»Tilføj« uden kategori viser ikke, at kategorien mangler');
    aktKat(KAT); await V(400); AKT.liste = false; aktTegn(); await V(200); tk().click(); await V(300);
    var af = document.querySelector('#aktPop .akd-felt'); tjek(!!document.querySelector('#aktPop .akd'), '»Tilføj« uden aktivitet folder ikke listen ud');
    tjek(af && af.classList.contains('akt-mangler') && getComputedStyle(af).borderTopColor === 'rgb(252, 36, 4)', '»Tilføj« uden aktivitet viser ikke, at aktiviteten mangler');
    tjek(!(rdSvar('synlig').p || []).some(function (p) { return p.fra === 480; }), '»Tilføj« uden valg lagde en aktivitet ind');
    aktLuk(); await V(300);
    /* 4 · tiden i kortet */
    var saet = function (id, v) { var e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } return !!e; };
    var p1 = function () { return (rdSvar('synlig').p || []).find(function (x) { return x.id === 'pq1'; }) || {}; };
    aktRetAabn('pq1'); await V(500);
    var fa = document.getElementById('aktFra'), ti = document.getElementById('aktTil');
    tjek(!!fa && !!ti, 'kortet for aktiviteten har ingen Start og Slut');
    if (fa && ti) {
      tjek(fa.value === '10:00' && ti.value === '11:00', 'Start og Slut viser ikke aktivitetens tid (' + fa.value + '–' + ti.value + ')');
      var lab = [].filter.call(document.querySelectorAll('#aktPop .aft-tid > span'), syn).map(function (e) { return ren(e.textContent); }).join(' · '); tjek(lab === 'Start · Slut', 'tidsfelterne hedder ikke Start og Slut (' + lab + ')');
      var kort = document.querySelector('#aktPop .akt-pop').getBoundingClientRect(); [].filter.call(document.querySelectorAll('#aktPop .aft-tid'), syn).forEach(function (e) { var q = e.getBoundingClientRect(); tjek(q.left >= kort.left - 0.5 && q.right <= kort.right + 0.5, 'tidsfeltet går ud over kortet'); tjek(q.height >= 44, 'tidsfeltet er lavere end 44 px'); });
      var vis = [].filter.call(document.querySelectorAll('#aktPop .aft-tid .bdrop-knap span:first-child, #aktPop .aft-tid .bdrop-rk'), function (e) { return e.textContent.trim(); }).map(function (e) { return ren(e.textContent); });
      if (B >= 900) { tjek(vis.length > 2, 'husets tidsvælger mangler i kortet'); tjek(vis[0] === '10.00', 'Start viser ikke »10.00« som skemaet (' + vis[0] + ')'); tjek(!vis.some(function (t) { return /\d:\d/.test(t); }), 'tidsvælgeren skriver klokkeslæt med kolon (»' + (vis.filter(function (t) { return /\d:\d/.test(t); })[0]) + '«), skemaet skriver »10.00«'); }
      var rk = [].filter.call(document.querySelectorAll('#aktTil_drop .bdrop-rk'), function (e) { return ren(e.textContent) === '13.30'; })[0]; if (rk) { rk.click(); await V(150); var kn = document.querySelector('#aktTil_drop .bdrop-knap span'); tjek(kn && ren(kn.textContent) === '13.30', 'det valgte klokkeslæt vises ikke som »13.30«'); tjek(ti.value === '13:30', 'valget satte ikke tiden (' + ti.value + ')'); }
      saet('aktFra', '14:00'); saet('aktTil', '13:00'); tk().click(); await V(300);
      tjek(!!document.getElementById('aktPop') && p1().fra === 600, 'Slut før Start blev gemt');
      saet('aktFra', '12:00'); saet('aktTil', '13:30'); tk().click(); await V(400);
      var p = p1(); tjek(!document.getElementById('aktPop'), '»Gem« lukker ikke kortet'); tjek(p.fra === 720 && p.til === 810, '»Gem« flyttede ikke aktiviteten (' + p.fra + '–' + p.til + ')'); tjek(p.t === 'PRØVE møde', '»Gem« ændrede teksten');
    }
    try { aktLuk(); } catch (e) {}
  } catch (e) { fejl.push(B + ': prøven fejlede: ' + e.message); }
  try { var gs = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(gs).forEach(function (q) { KURSUS_SVAR[q] = gs[q]; }); } catch (e) {}
  console.log(fejl.length ? ['SELE M2AKT FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek)'].concat(fejl.map(function (f) { return 'SELE M2AKT FEJL ' + f.slice(0, 160); })).join(' | ') : 'SELE M2AKT OK ' + B + ' (' + n + ' tjek)');
})();
