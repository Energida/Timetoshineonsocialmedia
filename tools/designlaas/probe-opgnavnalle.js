/* OPGNAVNALLE (Le Chef for Ida 14/12 22.20: »opgavenavnet har du kaldt hvad brugte du tiden på?? det skal jo være Lav dit kontoudtog???«).
   Som kunde på 390 og 1440: hver opgave i Modul 1 og 2, der er én side, har et navn i basen (popup.oev.navn). Navnet — ikke spørgsmålet — står i menuens opgaverække
   og på opgavens forside. Prøvens navne står HER (»Opgavenavn <id>«), så koden ikke kan rette sig selv fri. Prøvedata i hukommelsen; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var gl = [];
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.kursusGem = async function () { return true; };
    var alle = [].concat.apply([], KURSUS_MODULER.map(function (m) { return (m.lektioner || []).map(function (l) { return { l: l, m: m }; }); }));
    alle.forEach(function (x) { gl.push([x.l, x.l.popup, x.l.video]); x.l.video = x.l.video || 'x'; KURSUS_SET[x.l.id] = true; });
    try { oevelserFlet(); } catch (e) {}
    var med = alle.filter(function (x) { var l = x.l; try { return Array.isArray(l.ovelse) && l.ovelse.length && String(l.id) !== '0-1' && !mgErGentagelig(l.id) && ovSider(l).length === 1 && opgNr(l.id); } catch (e) { return false; } });
    if (med.length < 3) fejl.push(B + ': fandt kun ' + med.length + ' opgaver på én side');
    med.forEach(function (x) { var l = x.l; l.popup = Object.assign({}, l.popup || {}); l.popup.oev = Object.assign({}, l.popup.oev || {}, { navn: 'Opgavenavn ' + l.id }); });
    for (var i = 0; i < med.length; i++) { var l = med[i].l, skal = 'Opgavenavn ' + l.id;
      try { LEK_OEV = null; visLektion(l.id); } catch (e) {} await V(700);
      var rk = [].filter.call(document.querySelectorAll('.lks-opg[data-opg-id="' + l.id + '"] .lks-ln'), function (e) { return e.getBoundingClientRect().width > 0 || e.textContent; }); n++;
      if (!rk.length) fejl.push(B + ' ' + l.id + ': opgaven står ikke i menuen');
      else if (!rk.some(function (e) { return ren(e.textContent) === skal; })) fejl.push(B + ' ' + l.id + ': menuen viser »' + ren(rk[0].textContent).slice(0, 40) + '«, ikke opgavens navn');
      try { LEK_OEV = null; lekOevFortsaet(l.id); } catch (e) {} await V(700); n++;
      var fs = document.querySelector('#lekOevPlads .lof-navn'); if (fs && ren(fs.textContent) !== skal) fejl.push(B + ' ' + l.id + ': forsiden viser »' + ren(fs.textContent).slice(0, 40) + '«');
    }
  } catch (e) { fejl.push(B + ' prøven fejlede: ' + e.message); }
  gl.forEach(function (g) { g[0].popup = g[1]; g[0].video = g[2]; }); try { oevelserFlet(); } catch (e) {} try { LEK_OEV = null; } catch (e) {}
  console.log(fejl.length ? ['SELE OPGNAVNALLE FEJL ' + B + ': ' + fejl.length + ' fund'].concat(fejl.map(function (f) { return 'SELE OPGNAVNALLE FEJL ' + f.slice(0, 90); })).join(' | ') : 'SELE OPGNAVNALLE OK ' + B + ': opgavens navn står i menuen og på forsiden (' + n + ' tjek)');
})();
