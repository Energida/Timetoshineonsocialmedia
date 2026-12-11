/* »GEM SOM FAVORIT« SOM CHIP (Ida 11/12: »kan du få en chips i samme størrelse som forrige og videre ind rundt om gem som favorit så det bliver en knap?«).
   Måles på computeren i en åben lektion: favoritknappen har samme højde, kant, rundhed, skrift og farve som »Forrige«, og teksten står i chippen. Prøvedata, intet gemmes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(3500); try { dagensKortLuk(); } catch (e) {}
  if (innerWidth < 900) { console.log("SELE FAVCHIP OK " + innerWidth + " (telefonen beholder hjertet)"); return; }
  var glSet = Object.assign({}, KURSUS_SET);
  try {
    try { CURRENT_DEF.type = "kursus"; CURRENT_DEF.alt_aabent = true; } catch (e) {}
    KURSUS_LEKTIONER.slice(0, 3).forEach(function (x) { KURSUS_SET[x.id] = true; });
    visLektion(KURSUS_LEKTIONER[3].id); await V(2500);
    var bar = document.querySelector(".lk9-under,.lk4-top"); if (bar) bar.insertAdjacentHTML("afterbegin", lekMbPil("Forrige", "", false, "pilV"));
    var f = bar && bar.querySelector(".lk-pil:not(.roed)"), k = [].filter.call(document.querySelectorAll(".lk-overblik-t .lek-fav"), function (e) { return e.offsetParent; })[0];
    if (!f || !k) fejl.push("fandt ikke " + (!f ? "»Forrige«" : "favoritknappen"));
    else {
      var a = getComputedStyle(f), b = getComputedStyle(k), ra = f.getBoundingClientRect(), rb = k.getBoundingClientRect();
      if (Math.abs(ra.height - rb.height) > 0.5) fejl.push("højden er " + Math.round(rb.height) + " px, »Forrige« er " + Math.round(ra.height) + " px");
      if (b.borderTopWidth !== a.borderTopWidth || b.borderTopColor !== a.borderTopColor || b.borderTopStyle !== a.borderTopStyle) fejl.push("kanten er " + b.borderTop + ", »Forrige« har " + a.borderTop);
      if (parseFloat(b.borderTopLeftRadius) < rb.height / 2 - 0.5) fejl.push("chippen er ikke rund i enderne (" + b.borderTopLeftRadius + ")");
      if (b.backgroundColor !== a.backgroundColor) fejl.push("baggrunden er " + b.backgroundColor);
      var o = k.querySelector(".lek-fav-ord");
      if (!o || !o.offsetParent) fejl.push("»Gem som favorit« står ikke i chippen");
      else { var c = getComputedStyle(o); if (c.fontSize !== a.fontSize || c.color !== a.color) fejl.push("teksten er " + c.fontSize + " " + c.color + ", »Forrige« er " + a.fontSize + " " + a.color); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { KURSUS_SET = glSet; }
  fejl.forEach(function (x) { console.log("SELE FAVCHIP FEJL " + innerWidth + ": " + x); });
  console.log("SELE FAVCHIP " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + innerWidth);
})();
