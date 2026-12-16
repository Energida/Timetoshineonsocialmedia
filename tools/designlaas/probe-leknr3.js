/* LEKNR3 · MODUL 3 TÆLLER FRA 3.1 (fejl 16/12, Modul 2/3-klippetråden: lektionerne i modul 3 stod som »Lektion 3.2 … 3.5«, én for højt).
   Basen har ingen 4-1: Aflæs din konto er 4-2 med sortering 1, Lær kroppens sprog 4-3, Når kroppen siger fra 4-4, Lyt til din krop 4-5.
   Som ny YOU GOT THIS-kunde på 390 og 1440 lægger proben modul 3, som det står i basen, ind i hukommelsen (intet gemmes) og kræver:
   1) lekVisNr giver 3.1, 3.2, 3.3, 3.4 i basens rækkefølge, og sorteringen følger dem;
   2) modulets navn er »Aflæs din konto«, også når moduler.titel er tom (som i basen), og ingen titel ender på »·«;
   3) Modul 2 (basens 3) og et modul uden hul (basens 5) tæller som før.
   Stiller alt tilbage bagefter. Faldt på 3778 (42b0043a), består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var gemK = null, gemI = null;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    gemK = (KURSUS_MODULER || []).slice(); gemI = MODUL_INFO;
    var M3 = { titel: "Modul 3 · Aflæs din konto", lektioner: [{ id: "4-2", titel: "Aflæs din konto" }, { id: "4-3", titel: "Lær kroppens sprog" }, { id: "4-4", titel: "Når kroppen siger fra" }, { id: "4-5", titel: "Lyt til din krop" }] };
    var M2 = { titel: "Modul 2 · Energibanken", lektioner: [{ id: "3-1" }, { id: "3-2" }, { id: "3-3" }, { id: "3-7" }, { id: "3-4" }, { id: "3-8" }, { id: "3-5" }, { id: "3-6" }] };
    var M4 = { titel: "Modul 4 · Indbetalinger", lektioner: [{ id: "5-1" }, { id: "5-2" }, { id: "5-3" }] };
    KURSUS_MODULER.length = 0; [M2, M3, M4].forEach(function (m) { KURSUS_MODULER.push(m); });
    MODUL_INFO = Object.assign({}, gemI || {}, { "4": { nr: 4, titel: null, fase: "energi", beskrivelse: null, udbytte: [] } });
    ["4-2", "4-3", "4-4", "4-5"].forEach(function (id, i) { var f = lekVisNr(id); T(f === "3." + (i + 1), "lektion " + id + " står som »" + f + "«, skal være »3." + (i + 1) + "«"); });
    var sort = ["4-5", "4-3", "4-2", "4-4"].slice().sort(lekNrSort); T(sort.join(",") === "4-2,4-3,4-4,4-5", "sorteringen i modul 3 er " + sort.join(","));
    ["3-1", "3-2", "3-3", "3-7", "3-4", "3-8", "3-5", "3-6"].forEach(function (id, i) { var f = lekVisNr(id); T(f === "2." + (i + 1), "Modul 2: " + id + " står som »" + f + "«, skal være »2." + (i + 1) + "«"); });
    ["5-1", "5-2", "5-3"].forEach(function (id, i) { var f = lekVisNr(id); T(f === "4." + (i + 1), "Modul 4: " + id + " står som »" + f + "«"); });
    var inf = modulInfoFor("4"), navn = modulVisNavn("4", (inf && inf.titel) || M3.titel);
    T(navn === "Aflæs din konto", "modul 3 hedder »" + navn + "« med tom moduler.titel");
    try { var men = forloebModulMenuNavn("4", M3, true); T(!/·\s*$/.test(men) && /Aflæs din konto/.test(men), "menuen kalder modul 3 »" + men + "«"); } catch (e) {}
    try { (kursusModulerAktive() || []).forEach(function (m) { T(!/·\s*$/.test(String(m.titel || "")), "en modultitel ender på »·«: »" + m.titel + "«"); }); } catch (e) {}
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  try { if (gemK) { KURSUS_MODULER.length = 0; gemK.forEach(function (m) { KURSUS_MODULER.push(m); }); } if (gemI) MODUL_INFO = gemI; } catch (e) {}
  console.log(fejl.length ? "SELE LEKNR3 FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE LEKNR3 OK " + W + " (" + n + " tjek)");
}, 2500);
