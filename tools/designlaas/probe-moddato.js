/* SPÆRRE MODDATO (Ida 18/12 via Le Chef, ordret: »disse datofelter forvirrer mig helt vild!«). Studio › modullisten og modulets sidekolonne: feltet »Åbner« viser aldrig en tom »dd.mm.åååå«.
   Tændt står reglen i husets ord: »7 dage efter kundens start« (efter dage), »når Modul 2 er gennemført« (efter forrige modul), »med det samme« (0 dage) — eller datoen, når den er sat.
   Et tryk åbner den samme datovælger som modulkortet (bf3ModDato, datoen rettes ét sted). Feltet holder sig inden for flisen på 390 og 1440. Slukket: som i dag (datofeltet).
   Faldt på 3847 (MODDATO_REGEL_TIL findes ikke), består med rettelsen. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {}
    tjek(typeof MODDATO_REGEL_TIL !== 'undefined', 'MODDATO er ikke bygget (MODDATO_REGEL_TIL findes ikke)');
    var gl = (typeof MODDATO_REGEL_TIL !== 'undefined') ? MODDATO_REGEL_TIL : null;
    tjek(gl === true, 'kontakten MODDATO_REGEL_TIL er ikke tændt (Idas klik »Ja, læg det ud« 18/12)');
    try { YGT_DAGE_HENTET = true; } catch (e) {}
    var gem = { dag: JSON.stringify(YGT_DAG), dato: JSON.stringify(YGT_DATO), efter: JSON.stringify(YGT_EFTER) };
    YGT_DAG['3'] = 7; YGT_DAG['4'] = 0; delete YGT_DATO['3']; delete YGT_DATO['4']; delete YGT_EFTER['3']; delete YGT_EFTER['4']; delete YGT_EFTER['6'];
    YGT_DATO['5'] = '2027-01-08'; YGT_EFTER['6'] = true;
    var kaldt = []; var glDato = bf3ModDato; try { bf3ModDato = function (m, ef) { kaldt.push(String(m)); }; } catch (e) {}
    var boks = document.createElement('div'); boks.style.cssText = 'position:absolute;left:16px;top:60px;width:' + (B < 900 ? B - 32 : 560) + 'px;background:#fff;padding:12px;z-index:99999'; document.body.appendChild(boks);
    var tegn = function (m) { boks.innerHTML = '<div class="bs3-fl"><div class="bs3-rk" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center"><span>Modul ' + m + '</span>' + bf3ModDatoRkHtml(m) + '</div></div>'; return boks; };
    if (gl !== null) {
      MODDATO_REGEL_TIL = true;
      var forv = { '3': /^7 dage efter kundens start$/, '4': /^med det samme$/, '5': /^fredag 8\. januar 2027$/, '6': /^når Modul \S+ er gennemført$/ };
      Object.keys(forv).forEach(function (m) {
        YGT_DAG_STD[m] = YGT_DAG_STD[m] || 7; var b = tegn(m), knap = b.querySelector('.bs3-moddato-r'), dato = b.querySelector('input[type=date]');
        tjek(!dato, 'tændt: Modul ' + m + ' viser stadig et datofelt (dd.mm.åååå)');
        tjek(knap && forv[m].test(ren(knap.textContent)), 'tændt: Modul ' + m + ' siger »' + ren(knap && knap.textContent) + '« (skal ' + forv[m] + ')');
        tjek(/^Åbner$/.test(ren((b.querySelector('.bs3-moddato-l') || {}).textContent)), 'tændt: Modul ' + m + ' mangler »Åbner« foran reglen');
        if (knap) { var r = knap.getBoundingClientRect(), f = b.querySelector('.bs3-fl').getBoundingClientRect(); tjek(r.right <= f.right + 0.5 && r.left >= f.left - 0.5, 'tændt: feltet ved Modul ' + m + ' rager ud over flisen (' + Math.round(r.right) + ' > ' + Math.round(f.right) + ')'); tjek(r.height >= 44, 'tændt: feltet ved Modul ' + m + ' er under 44 px højt'); }
        if (knap) { kaldt.length = 0; knap.click(); tjek(kaldt.length === 1 && kaldt[0] === m, 'tændt: et tryk på Modul ' + m + ' åbner ikke modulkortets datovælger (bf3ModDato)'); }
      });
      /* sidekolonnen (ms2-dato, 280 px på 1440): »Åbner« over feltet, feltet hele bredden, teksten på én linje (Le Chef 18/12) */
      if (B >= 900) {
        var kol = document.createElement('div'); kol.className = 'ms2-v'; kol.style.cssText = 'position:absolute;left:16px;top:400px;width:280px;z-index:99999'; document.body.appendChild(kol);
        ['3', '6', '5'].forEach(function (m) {
          kol.innerHTML = '<div class="ms2-fl ms2-dato">' + bf3ModDatoRkHtml(m) + '</div>';
          var fl = kol.querySelector('.ms2-dato'), kn = kol.querySelector('.bs3-moddato-r'), lb = kol.querySelector('.bs3-moddato-l');
          if (!kn || !lb) { tjek(false, 'kolonne: Modul ' + m + ' har ikke feltet'); return; }
          var rk = kn.getBoundingClientRect(), rl = lb.getBoundingClientRect(), rf = fl.getBoundingClientRect();
          tjek(rl.bottom <= rk.top + 0.5, 'kolonne: »Åbner« står ikke over feltet ved Modul ' + m);
          tjek(kn.scrollWidth <= kn.clientWidth + 1 && rk.height <= 46, 'kolonne: »' + ren(kn.textContent) + '« står ikke på én linje (' + Math.round(rk.height) + ' px høj, ' + kn.scrollWidth + '/' + kn.clientWidth + ')');
          tjek(rk.right <= rf.right + 0.5 && rk.width >= rf.width - 80, 'kolonne: feltet fylder ikke rækkens bredde ved Modul ' + m + ' (' + Math.round(rk.width) + ' af ' + Math.round(rf.width) + ')');
        });
        kol.remove();
      }
      MODDATO_REGEL_TIL = false;
      var b0 = tegn('3'); tjek(!!b0.querySelector('input[type=date]') && !b0.querySelector('.bs3-moddato-r'), 'slukket: datofeltet står ikke som i dag');
      MODDATO_REGEL_TIL = gl;
    }
    boks.remove(); try { bf3ModDato = glDato; } catch (e) {}
    Object.assign(YGT_DAG, JSON.parse(gem.dag)); Object.keys(YGT_DATO).forEach(function (k) { delete YGT_DATO[k]; }); Object.assign(YGT_DATO, JSON.parse(gem.dato)); Object.keys(YGT_EFTER).forEach(function (k) { delete YGT_EFTER[k]; }); Object.assign(YGT_EFTER, JSON.parse(gem.efter));
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE MODDATO FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE MODDATO FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE MODDATO OK ' + B + ' (' + n + ' tjek)');
})();
