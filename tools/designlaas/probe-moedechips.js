/* MØDESIDENS CHIPS STÅR PÅ ÉN LINJE (HÅRD 2/11: »chips altid skal stå på en linje« — vælter 20/10 »chippen vokser« · spærre for fejlen 9/12, Ida: »b2b siderne opfylder ikke min designlås«).
   Mødesiden og mødeforløbet: chiprækken under typevalget (hvornår · hvor · hvem · gentag) har alle chips i samme højde på skærmen, hver chip viser hele sin tekst
   (ingen »…«, intet klippet inde i chippen — 20/10), og rækken kan swipes, når den er bredere end flisen. */
setTimeout(async function () {
  var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await vent(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var SIDER = [["moedesiden", function () { try { planRitLuk(); } catch (e) {} moedeSideAaben(); }], ["moedeforloebet", function () { planRitStart(); }]];
    for (var i = 0; i < SIDER.length; i++) {
      var s = SIDER[i][0]; try { SIDER[i][1](); } catch (e) { fejl.push(s + ' åbnede ikke'); continue; } await vent(1200);
      var rk = [].filter.call(document.querySelectorAll(".mo-top-chips-rk"), function (r) { return r.getBoundingClientRect().height > 2; });
      tjek(rk.length > 0, s + ': chiprækken findes ikke');
      rk.forEach(function (r) {
        var b = [].filter.call(r.children, function (x) { return x.getBoundingClientRect().width > 2; });
        var top = b.map(function (x) { return Math.round(x.getBoundingClientRect().top); });
        tjek(Math.max.apply(null, top) - Math.min.apply(null, top) <= 2, s + ': rækken brydes (' + b.length + ' chips, toppe ' + top.join('/') + ')');
        b.forEach(function (x) { var t = (x.innerText || "").trim(); var sp = x.querySelector("span") || x; var cs = getComputedStyle(sp);
          tjek(sp.scrollWidth <= sp.clientWidth + 1 && cs.textOverflow !== "ellipsis", s + ': »' + t.slice(0, 24) + '« er klippet (' + sp.clientWidth + ' mod ' + sp.scrollWidth + ')');
          tjek(Math.round(x.getBoundingClientRect().height) <= 44, s + ': »' + t.slice(0, 24) + '« er ' + Math.round(x.getBoundingClientRect().height) + ' høj (to linjer)'); });
        var fl = r.closest('.mo-top-chips') || r; tjek(Math.round(fl.getBoundingClientRect().right) <= innerWidth, s + ': flisen går ' + Math.round(fl.getBoundingClientRect().right - innerWidth) + ' px ud over skærmen');
        if (r.scrollWidth > r.clientWidth + 1) tjek(/auto|scroll/.test(getComputedStyle(r).overflowX), s + ': rækken er bredere end flisen og kan ikke swipes');
      });
    }
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'siden rulles vandret (' + document.documentElement.scrollWidth + ' mod ' + innerWidth + ')');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE MOEDECHIPS FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE MOEDECHIPS FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE MOEDECHIPS OK ' + innerWidth + ': mødesidens chips står på én linje med hele teksten (' + n + ' tjek)');
}, 400);
