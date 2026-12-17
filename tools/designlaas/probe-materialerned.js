/* MATERIALERNED (Ida 17/12 via Le Chef, ordret: »materialer skal flyttes ned under knapperne!«). Opgave 9 (kontoudtoget, 2.3), beskrivelsessiden med »Materialer · Lav dit kontoudtog · PDF · Hent«:
   »Materialer« står under knaprækken (Forrige · Jeg gør det senere · Videre), ikke inde i opgavens flise; filflisen kan ses og trykkes (ikke dækket af knaprækken), og intet går ud over skærmkanten.
   Knaprækken står lige under opgavens flise som på opgavesider uden materialer. 390 og 1440. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 80)); });
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    ktTil(String(l.id), 1); await V(1000);
    var pl = document.getElementById('lekOevPlads'), kn = document.querySelector('.lk-oev-kn'), sek = [].find.call(document.querySelectorAll('.lfil-sek'), function (e) { return e.getBoundingClientRect().height > 0; });
    tjek(!!pl && !!kn, 'opgavesiden blev ikke tegnet');
    tjek(!!sek, '»Materialer« står ikke på Opgave 9 — prøven måler ikke det, den skal');
    if (pl && kn && sek) {
      tjek(!pl.contains(sek), '»Materialer« står stadig inde i opgavens flise');
      sek.scrollIntoView({ block: 'center' }); await V(400);
      var sq = sek.getBoundingClientRect(), kq = kn.getBoundingClientRect(), pq = pl.getBoundingClientRect();
      tjek(sq.top >= kq.bottom - 0.5, '»Materialer« står ikke under knaprækken (materialer top ' + Math.round(sq.top) + ', knapper bund ' + Math.round(kq.bottom) + ')');
      tjek(kq.top >= pq.bottom - 0.5 && kq.top - pq.bottom <= 40, 'knaprækken står ikke lige under opgavens flise (' + Math.round(kq.top - pq.bottom) + ' px)');
      var fl = sek.querySelector('.lfil'); if (fl) { var fq = fl.getBoundingClientRect(), x = fq.left + fq.width / 2, y = fq.top + fq.height / 2, ram = document.elementFromPoint(x, y);
        tjek(!!ram && fl.contains(ram), 'filflisen »Lav dit kontoudtog« er dækket (' + (ram ? ram.className : '–') + ')');
        tjek(fq.left >= -0.5 && fq.right <= innerWidth + 0.5, 'filflisen går ud over skærmkanten'); }
      tjek(/Lav dit kontoudtog/.test(sek.textContent), '»Lav dit kontoudtog« står ikke under Materialer');
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  tjek(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE MATERIALERNED FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.join(' | ') : 'SELE MATERIALERNED OK ' + B + ' (' + n + ' tjek)');
})();
