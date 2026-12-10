/* BUEN UNDER COVERET HAR SIDENS FARVE (Ida 10/12 med billede af Forsiden: »seriøst den gamle fejl med baggrunden der skiller??!?!?!?! … hvorfor helvede er der ingen der tjekker det her pis«).
   Som kunde på 390 og 1440: hver side i menuen åbnes; har siden et cover (.mb-baand) med den hvide bue (::after), skal buens farve være PRÆCIS den farve, siden har lige under buen.
   Ellers ses en vandret kant, hvor buen slutter, og siden begynder. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [], n = 0, sete = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var tal = {}; [].forEach.call(document.querySelectorAll("[onclick*='showTab(']"), function (e) { var m = String(e.getAttribute("onclick")).match(/showTab\((\d+)\)/); if (m) tal[m[1]] = 1; });
    var faner = Object.keys(tal).map(Number).sort(function (a, b) { return a - b; });
    var bag = function (e, x, y) { var a = document.elementsFromPoint(x, y); for (var i = 0; i < a.length; i++) { var c = getComputedStyle(a[i]).backgroundColor; if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return { c: c, e: a[i] }; } return { c: getComputedStyle(document.body).backgroundColor, e: document.body }; };
    for (var i = 0; i < faner.length; i++) {
      try { showTab(faner[i]); } catch (e) { continue; } await V(900); scrollTo(0, 0); await V(150);
      var b = [].filter.call(document.querySelectorAll(".mb-baand"), function (x) { var q = x.getBoundingClientRect(); return q.height > 20 && q.width > 200 && q.top < innerHeight; })[0];
      if (!b) continue; var ef = getComputedStyle(b, "::after"); if (!ef || ef.content === "none" || ef.display === "none" || ef.backgroundColor === "rgba(0, 0, 0, 0)") continue;
      sete++; var q = b.getBoundingClientRect(); var x = Math.round(q.left + q.width * 0.5), y = Math.round(q.bottom + 4);
      var under = bag(b, x, y); var skjul = []; while (under.e && (under.e === b || b.contains(under.e)) && skjul.length < 3) { skjul.push([under.e, under.e.style.visibility]); under.e.style.visibility = "hidden"; under = bag(b, x, y); } skjul.forEach(function (s) { s[0].style.visibility = s[1]; });
      var side = (document.querySelector(".screen.active") || {}).id || ("fane " + faner[i]);
      tjek(ef.backgroundColor === under.c, side + ": buen under coveret er " + ef.backgroundColor + ", men siden under den er " + under.c + " — fladen skiller");
    }
    tjek(sete > 0, "ingen side med cover og bue blev fundet");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE BUEFARVE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE BUEFARVE FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BUEFARVE OK " + innerWidth + ": buen har sidens farve på " + sete + " sider med cover (" + n + " tjek)");
}, 600);
