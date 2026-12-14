/* BRIEFVAGTEN MÅLER IKKE, MENS BRIEFEN BYGGES (hakket 14/12, 3679/3681 efter udgivelsen, 1440: »Kalenderen → brief med cover« frøs 588–695 ms på GitHub).
   briefKlikVagtStart kaldte elementFromPoint i hvert billede i op til 4 sek. — det tvinger layoutet regnet om midt i opbygningen (MÅLT 385–432 ms med CPU'en sat 12 gange ned).
   Prøven: 1) mens briefen ikke er aktiv, og mens holdet skjuler den (data-bs-hold), måles der ikke (0 kald), men tryk sluges stadig; 2) når den står fremme, måles der, og vagten slipper 450 ms efter. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  try {
    var s7 = document.getElementById("screen7"); tjek(!!s7, "#screen7 findes ikke");
    var kald = 0, org = document.elementFromPoint; document.elementFromPoint = function () { kald++; return org.apply(document, arguments); };
    var aktiv = document.querySelector(".screen.active");
    s7.classList.remove("active");
    briefKlikVagtStart(); await V(500);
    tjek(kald === 0, "1) briefen var ikke aktiv, men vagten målte alligevel " + kald + " gange");
    tjek(Date.now() < BRIEF_KLIKVAGT, "1) vagten slugte ikke tryk, mens briefen ikke stod fremme");
    s7.classList.add("active"); s7.setAttribute("data-bs-hold", "1"); kald = 0; await V(400);
    tjek(kald === 0, "1) holdet skjulte briefen, men vagten målte " + kald + " gange");
    document.elementFromPoint = function () { kald++; return s7; };   /* briefen står fremme: midten rammer den (selens #screen7 er tom, så det sættes her) */
    s7.removeAttribute("data-bs-hold"); kald = 0; await V(300);
    tjek(kald > 0, "2) briefen stod fremme, men vagten målte ikke");
    await V(700); tjek(Date.now() > BRIEF_KLIKVAGT, "2) briefen stod fremme, men vagten slap ikke trykkene efter 450 ms");
    document.elementFromPoint = org; s7.classList.remove("active"); if (aktiv) aktiv.classList.add("active");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE BRIEFVAGT FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFVAGT FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BRIEFVAGT OK " + innerWidth + ": " + n + " tjek (vagten måler ikke, mens briefen bygges)");
}, 3000);
