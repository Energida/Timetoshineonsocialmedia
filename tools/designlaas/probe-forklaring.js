/* FORKLARING (REN FEJL, UX-politiet 23/12 på live 3938; låsen 20/11 »aldrig grå hjælpesætninger i design«, Le Chefs afgørelse 23/12: ren fejl, ikke klik).
   Profil: »Navnet står i browser-fanen som "… Studio".« under Studioets navn. Målsætninger: »Det ærlige tal, ikke det ambitiøse.« under ringen.
   Spærre: begge linjer er væk på 390 og 1440, og luften fra feltet »Studioets navn« til etiketten »Hvad skal appen kalde dig?« er den samme som mellem felterne i »Forretningen« (Adresse → Postnr., ±1 px). Skriver SELE FORKLARING OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {}
    var synlig = function (re) { return [].some.call(document.querySelectorAll("body *"), function (el) { if (!el.getClientRects().length) return false; var t = [].filter.call(el.childNodes, function (x) { return x.nodeType === 3; }).map(function (x) { return x.textContent; }).join(""); return re.test(t); }); };
    var etiketEfter = function (inp) { for (var el = inp.nextElementSibling; el; el = el.nextElementSibling) if (el.getClientRects().length && el.getBoundingClientRect().height > 2 && el.textContent.trim()) return el; return null; };
    minProfilAaben(); await V(1800);
    var st = document.getElementById("profilStudio"); if (!st) fejl.push("Profil: feltet Studioets navn findes ikke"); else n++;
    if (synlig(/browser-fanen/)) fejl.push("Profil: »Navnet står i browser-fanen …« står der stadig"); n++;
    var ad = document.getElementById("profilAdresse"), pn = document.getElementById("profilPostnr");
    if (st && ad && pn) {
      var e1 = etiketEfter(st), g1 = e1 ? e1.getBoundingClientRect().top - st.getBoundingClientRect().bottom : -1;
      var lp = [].filter.call(document.querySelectorAll(".prof-fl .ml-eye"), function (e) { return /Postnr/.test(e.textContent) && e.getClientRects().length; })[0];
      var g2 = lp ? lp.getBoundingClientRect().top - ad.getBoundingClientRect().bottom : -1;
      if (!e1 || !/kalde dig/.test(e1.textContent)) fejl.push("Profil: efter navnefeltet kommer ikke »Hvad skal appen kalde dig?« (" + (e1 ? e1.textContent.slice(0, 30) : "intet") + ")");
      if (g2 < 0 || Math.abs(g1 - g2) > 1) fejl.push("Profil: luften under navnefeltet er " + Math.round(g1) + " px, mellem Adresse og Postnr. " + Math.round(g2) + " px");
      n += 2;
    } else fejl.push("Profil: Adresse/Postnr. findes ikke");
    tilpasAaben("maal"); await V(1800);
    if (!document.querySelector(".mb1-ring")) fejl.push("Målsætninger: ringen findes ikke"); n++;
    if (synlig(/ærlige tal/)) fejl.push("Målsætninger: »Det ærlige tal, ikke det ambitiøse.« står der stadig"); n++;
    var fl = [].filter.call(document.querySelectorAll(".mb1-fl"), function (e) { return e.getClientRects().length; });
    var bundluft = function (f) { var fr = f.getBoundingClientRect(), b = 0; [].forEach.call(f.querySelectorAll("*"), function (e) { if (e.getClientRects().length) { var r = e.getBoundingClientRect(); if (r.height > 0) b = Math.max(b, r.bottom); } }); return Math.round(fr.bottom - b); };
    if (fl.length >= 2) { var l0 = bundluft(fl[0]), l1 = bundluft(fl[1]); n++; if (Math.abs(l0 - l1) > 1) fejl.push("Målsætninger: luften under ringens knapper er " + l0 + " px, i næste flise " + l1 + " px"); }
    else fejl.push("Målsætninger: færre end to fliser");
    console.log("SELE FORKLARING " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
  } catch (e) { console.log("SELE FORKLARING FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
