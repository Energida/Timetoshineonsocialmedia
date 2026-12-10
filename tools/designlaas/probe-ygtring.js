/* DEN FØRSTE PROCESRING PÅ YOU GOT THIS-FORSIDEN TÆLLER KUN DE ÅBNE MODULER (Ida 10/12: »Det er vigtigt, at den første procesring på forsiden kun tracker de moduler,
   der er åbne. Det er en kæmpe fejl.« — Merete, oprettet i dag, så »af 22«, også Modul 2). Som en ny YOU GOT THIS-kunde på dag 0 (start i dag, intet set) på 390 og 1440:
   Modul 0 og 1 er åbne (dag 0), Modul 2 og 3 er låst (dag 7 og 14). Ringen må kun tælle lektionerne i Modul 0 og 1 (+ spørgeskemaet, når det står i Modul 0),
   Modul 2 må være låst, og ingen lektion i det må kunne åbnes. Kører på den bredde, vinduet har. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var L = function (m, k) { var a = []; for (var i = 1; i <= k; i++) a.push({ id: m + "-" + i, titel: "Lektion " + m + "." + i, video: "x.mp4" }); return a; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    var M = [["Modul 0 · Introduktion til forløbet", L(1, 5)], ["Modul 1 · Mennesket", L(2, 6)], ["Modul 2 · Energibanken", L(3, 4)], ["Modul 3 · Hvorfor er du, som du er", L(4, 7)]];
    KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(M.map(function (m) { return { titel: m[0], lektioner: m[1] }; })));
    window.pubErPubliceret = function () { return true; };
    YGT_START = datoDK(); Object.keys(YGT_DATO).forEach(function (k) { delete YGT_DATO[k]; }); Object.keys(YGT_EFTER).forEach(function (k) { delete YGT_EFTER[k]; }); Object.assign(YGT_DAG, YGT_DAG_STD);
    KURSUS_SET = {}; OB_SKEMA = false;
    /* ADGANGEN: Modul 2 og 3 er låst for en ny kunde på dag 0 */
    n++; if (!ygtModulLaast("3")) fejl.push("Modul 2 er ikke låst for en ny kunde på dag 0");
    n++; if (!ygtModulLaast("4")) fejl.push("Modul 3 er ikke låst for en ny kunde på dag 0");
    n++; if (ygtModulLaast("1") || ygtModulLaast("2")) fejl.push("Modul 0 eller 1 er låst på dag 0");
    var aabne = kursusLektionerAabne().map(function (l) { return l.id; });
    n++; if (aabne.some(function (id) { return /^[34]-/.test(id); })) fejl.push("en lektion i et låst modul kan åbnes: " + aabne.filter(function (id) { return /^[34]-/.test(id); }).join(","));
    /* RINGEN: kun lektionerne i de åbne moduler */
    var forv = 5 + 6, alle = 5 + 6 + 4 + 7; try { if (lksSkemaHer("1")) { forv++; alle++; } } catch (e) {}
    [false, true].forEach(function (tlf) {
      var d = document.createElement("div"); d.innerHTML = huRinge(tlf); var t = (d.textContent || "").replace(/\s+/g, " ");
      var m = t.match(/af (\d+)/); n++;
      if (!m) fejl.push("ringen (" + (tlf ? "telefon" : "computer") + ") viser intet »af N«: " + t.slice(0, 80));
      else if (+m[1] !== forv) fejl.push("den første ring (" + (tlf ? "telefon" : "computer") + ") tæller af " + m[1] + " — forventet af " + forv + " (kun Modul 0 og 1; hele forløbet er " + alle + ")");
    });
    /* OG DET, DER STÅR PÅ FORSIDEN */
    showTab(3); await V(1500);
    var s = [].filter.call(document.querySelectorAll("#screen3 .hu-ring"), function (e) { return e.getClientRects().length; })[0];
    if (s) { var tt = (s.textContent || "").replace(/\s+/g, " "), mm = tt.match(/af (\d+)/); n++; if (mm && +mm[1] !== forv) fejl.push("Forsidens første ring viser af " + mm[1] + " — forventet af " + forv); }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE YGTRING FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE YGTRING FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE YGTRING OK " + innerWidth + ": ny kunde på dag 0 — Modul 2 og 3 låst, ringen tæller kun Modul 0 og 1 (" + n + " tjek)");
}, 600);
