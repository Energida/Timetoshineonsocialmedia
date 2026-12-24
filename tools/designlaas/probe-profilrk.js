/* PROFILRK · TRINNET PROFIL VISER RÆKKEN »MIN NOTESBOG« (Le Chef 16/12, beslutning 1 · Birgit og Hans/Mette på 3758: »Min notesbog« stod 932 px nede på Profil, og trinnet lyste kun Profil i bundmenuen op).
   Profils rækkefølge er låst (Idas klik 5/10), så som ny YOU GOT THIS-kunde på telefonen (390):
   1) Trinnet Profil åbner Profil, og rækken »Min notesbog« står helt på skærmen og er det, der lyser op (kopien ligger på rækken ±1 px).
   2) Rundvisningens flise dækker hverken »Min notesbog« eller »Mine redskaber«, som trinnet også nævner, og står over bundmenuen.
   3) Næste går tilbage til Forsiden, og næste trin lyser sit eget mål op (±1 px). »Spring over« på Profil-trinnet går også tilbage til Forsiden.
   På 1440 har rundvisningen intet Profil-trin, der skifter side (computeren er uændret). Intet gemmes. Faldt på 3758, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var rr = function (e) { if (!e) return null; var b = e.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height, b: b.bottom, r: b.right }; };
  /* 23/12 (FEJNING · PROFIL 2): har rækken sin egen hvide flade (Mere som rækkefliser), skærer rundvisningen den ud af laget i stedet for at lægge en kopi (turFlFremhaev, Ida 15/12) — det, der lyser op, er da hullet; samme ±1 px-krav */
  var lysEl = function () { var k = document.querySelector("#turFlOverlay .tur-lys"); if (k) return k; var h = document.querySelector('#turFlOverlay mask rect[fill="#000"]'); if (!h) return null; var ov = document.getElementById("turFlOverlay").getBoundingClientRect(), x = +h.getAttribute("x") + ov.left, y = +h.getAttribute("y") + ov.top, w = +h.getAttribute("width"), hh = +h.getAttribute("height"); return { getBoundingClientRect: function () { return { left: x, top: y, width: w, height: hh, bottom: y + hh, right: x + w }; } }; };
  var aktiv = function () { return (document.querySelector(".screen.active") || {}).id || ""; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    window.__TUR_SET = false; try { ["tur_set", "tur_fl_trin"].forEach(function (k) { localStorage.removeItem(nsKey(k)); }); } catch (e) {}
    try { showTab(3); } catch (e) {} await V(600); try { renderHome(); } catch (e) {} await V(400); try { turStartKortTegn(); } catch (e) {} await V(300);
    window.__TUR_FL_LISTE = null; var S = turFlStopsByg(); window.__TUR_FL_LISTE = S;
    var pi = S.findIndex(function (s) { return s.tlfProfil; });
    if (!tlf) { T(!S.some(function (s) { return s.profilSide; }), "computeren har et Profil-trin, der skifter side"); }
    else {
      T(pi > 0, "telefonen har intet Profil-trin (proben kan ikke måle)");
      if (pi > 0) {
        TUR_FL_FORCE = true; turFl(1); await V(800);
        turFl(pi);
        var rk = null, ly = null; for (var w = 0; w < 50; w++) { await V(100); rk = document.getElementById("profRkNotesbog"); ly = lysEl(); if (aktiv() === "screen24" && rk && ly && rr(rk).h > 0) break; }
        await V(500); rk = document.getElementById("profRkNotesbog"); ly = lysEl();
        T(aktiv() === "screen24", "trinnet Profil åbner ikke Profil (skærmen er " + aktiv() + ")");
        T(!!rk && rr(rk).h > 0, "rækken »Min notesbog« findes ikke på Profil");
        if (rk) { var a = rr(rk), bn = [].find.call(document.querySelectorAll("#bottomNav, .bottom-nav"), function (e) { return e.getBoundingClientRect().height > 0; }), bt = bn ? bn.getBoundingClientRect().top : innerHeight;
          T(a.t >= 0 && a.b <= bt, "»Min notesbog« står ikke helt på skærmen over bundmenuen (top " + Math.round(a.t) + ", bund " + Math.round(a.b) + ")");
          var l = rr(ly); T(!!l && Math.abs(l.l - a.l) <= 1 && Math.abs(l.t - a.t) <= 1 && Math.abs(l.w - a.w) <= 1, "det, der lyser op, er ikke rækken »Min notesbog« (" + (l ? [l.l, l.t, l.w].map(Math.round).join(",") : "intet") + " · rækken " + [a.l, a.t, a.w].map(Math.round).join(",") + ")");
          var f = rr(document.querySelector("#turFlOverlay .tfl")), nb = rr(rk.nextElementSibling);
          T(!!f, "rundvisningens flise står ikke på Profil");
          if (f) { T(f.t >= (nb ? nb.b : a.b) - 0.5, "flisen dækker »Min notesbog« eller »Mine redskaber« (flisens top " + Math.round(f.t) + ", rækkernes bund " + Math.round(nb ? nb.b : a.b) + ")"); T(f.b <= bt + 0.5, "flisen står ned over bundmenuen"); }
        }
        /* 3 · Næste → Forsiden */
        var nste = S[pi + 1]; turFl(pi + 1);
        for (var w2 = 0; w2 < 40 && aktiv() !== "screen3"; w2++) await V(100); await V(1500);
        T(aktiv() === "screen3", "Næste fra Profil-trinnet går ikke tilbage til Forsiden (" + aktiv() + ")");
        if (nste && nste.m) { var mm = null; nste.m.some(function (q) { mm = [].find.call(document.querySelectorAll(q), function (x) { return x.getBoundingClientRect().height > 0; }) || null; return !!mm; });
          var k2 = rr(document.querySelector("#turFlOverlay .tur-lys")), m2 = rr(mm);
          T(!!k2 && !!m2 && Math.abs(k2.l - m2.l) <= 1 && Math.abs(k2.t - m2.t) <= 1, "efter Profil lyser »" + nste.t + "« et andet sted end sit mål (" + (k2 ? [k2.l, k2.t].map(Math.round).join(",") : "intet") + " · mål " + (m2 ? [m2.l, m2.t].map(Math.round).join(",") : "intet") + ")"); }
        /* Spring over på Profil-trinnet */
        turFl(pi); for (var w3 = 0; w3 < 50 && aktiv() !== "screen24"; w3++) await V(100); await V(1200);
        try { turFlSpring(); } catch (e) {} await V(800);
        T(aktiv() === "screen3", "»Spring over« på Profil-trinnet lader kunden stå på Profil");
        T(!document.getElementById("turFlOverlay"), "»Spring over« på Profil-trinnet fjerner ikke laget");
        /* 4 · PROFIL KOMMER SENT FREM (16/12, FORLOEBTUR rød på 390 oven på 3768): kundeappen holder Forsiden, til Profil er klar, og ruller Profil til toppen, når holdet slippes.
           Holdet slipper af sig selv 700 ms senere end ellers (som på en langsom telefon) — rækken skal stadig stå på skærmen og være det, der lyser op, også 2,5 sek. efter */
        var hs0 = window.skHoldSlip, holdt = 0; window.skHoldSlip = function (tv) { var a = arguments; holdt++; if (tv === true) return hs0.apply(null, a); setTimeout(function () { hs0.apply(null, a); }, 700); };   /* et tvunget slip (appens loft, eller trinnet selv) sker straks */
        try { showTab(3); await V(900); turFl(1); await V(900); turFl(pi);
          for (var w4 = 0; w4 < 60; w4++) { await V(100); if (aktiv() === "screen24" && lysEl()) break; } await V(2500);
        } finally { window.skHoldSlip = hs0; }
        var rk4 = rr(document.getElementById("profRkNotesbog")), ly4 = rr(lysEl()), bn4 = [].find.call(document.querySelectorAll("#bottomNav, .bottom-nav"), function (e) { return e.getBoundingClientRect().height > 0; }), bt4 = bn4 ? bn4.getBoundingClientRect().top : innerHeight;
        T(holdt > 0, "Profil blev vist uden hold (proben kan ikke måle et sent hold)");
        T(!!rk4 && rk4.t >= 0 && rk4.b <= bt4, "Profil kom sent frem: »Min notesbog« står ikke på skærmen over bundmenuen (top " + (rk4 ? Math.round(rk4.t) : "-") + ")");
        T(!!rk4 && !!ly4 && Math.abs(ly4.t - rk4.t) <= 1 && Math.abs(ly4.l - rk4.l) <= 1, "Profil kom sent frem: det, der lyser op, står ikke på »Min notesbog« (" + (ly4 ? Math.round(ly4.t) : "intet") + " · rækken " + (rk4 ? Math.round(rk4.t) : "-") + ")");
        try { turFlSpring(); } catch (e) {} await V(800);
      }
    }
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  try { turFlSpring(); } catch (e) {} try { window.__TUR_SET = false; localStorage.removeItem(nsKey("tur_set")); } catch (e) {}
  console.log(fejl.length ? "SELE PROFILRK FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE PROFILRK OK " + W + " (" + n + " tjek)");
}, 2500);
