/* SIKKERHEDSCHEFEN · LØFTE 38 · FORSIDEN PASSER MED DET PLANLAGTE (fejlkataloget B36 — Hans 11/10: »0 af 3 planlagt« lige efter et planlagt opslag).
   Forsiden fra v3497 har ingen ringe; dagens opslag står under »I dag«, og kommende under »Kommende opslag« (DESIGNLÅS, B2B-FORSIDEN).
   Banken sås i siden: to opslag planlagt i dag, ét postet i dag, en idé uden dato og et planlagt opslag i sidste uge.
   »I dag« skal vise de tre fra i dag og hverken idéen eller sidste uges opslag. Derefter planlægges idéen til i dag, som kunden gør —
   den skal stå under »I dag« med det samme, uden genindlæsning. (Omskrevet 10/12: testen ledte efter de fjernede ringe, og dens basefrø var tomt.) */
(async function () {
  var r = { tjek: [] }; var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  function tjek(n, ok, d) { r.tjek.push({ navn: n, ok: !!ok, detalje: String(d || "").slice(0, 300) }); }
  function idagRk() { var s = [].filter.call(document.querySelectorAll("#screen3 .hf-idag"), function (e) { return e.getClientRects().length; })[0]; var l = s && s.querySelector(".hf-liste"); return l ? l.children.length : 0; }
  function idagTekst() { var s = [].filter.call(document.querySelectorAll("#screen3 .hf-idag"), function (e) { return e.getClientRects().length; })[0]; return s ? (s.innerText || "").replace(/\s+/g, " ").trim() : ""; }
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { dagensKortLuk(); } catch (e) {}
    var iso = huIso(new Date()); var sidst = new Date(); sidst.setDate(sidst.getDate() - 8); var isoSidst = huIso(sidst);
    [["ht1", "HT planlagt et", "Planlagt", iso], ["ht2", "HT planlagt to", "Planlagt", iso], ["ht3", "HT postet", "Postet", iso], ["ht4", "HT idéen", "Idé", null], ["ht5", "HT sidste uge", "Planlagt", isoSidst]]
      .forEach(function (a) { IDEER.push(mapIdeRow({ id: a[0], kode: currentKode, titel: a[1], status: a[2], dato: a[3], type: "Reel", soejle: "Produkt", brief: { delingAuto: true } })); });
    /* DELINGALLE-STORIES HOLDES UDE (fund 38, morgentjekket 23/12: »rækker før 5, efter 6«): siden DELINGALLE 22/12 får hvert opslag, der står Planlagt i dag eller frem, sin »Opbygning til deling«-story af sig selv,
       også ved indlæsning. Om de to stories til HT planlagt et/to nåede frem, før prøven talte, afhang af timing — appen viste det nyplanlagte opslag med det samme (5 → 6). Prøvens opslag bærer derfor mærket
       delingAuto (= »storyen er lavet«), så scenariet kun måler løftet: dagens opslag og det nyplanlagte. Kravet 3 → 4 er uændret, og der ventes 4 sek. før hver optælling, så en sen række altid tælles med. */
    HU_VALGT = null; showTab(3); try { hjemUgeTegn(); } catch (e) {} await V(4000);
    var t0 = idagTekst(), n0 = idagRk();
    var med = ["HT planlagt et", "HT planlagt to", "HT postet"].filter(function (x) { return t0.indexOf(x) > -1; });
    tjek("Forsiden viser dagens opslag under »I dag« (2 planlagt + 1 postet)", med.length === 3, "viser " + med.length + " af 3 · »I dag«: " + t0.slice(0, 160));
    tjek("»I dag« viser hverken idéen uden dato eller sidste uges opslag", t0.indexOf("HT idéen") < 0 && t0.indexOf("HT sidste uge") < 0, "»I dag«: " + t0.slice(0, 160));
    /* KUNDEN PLANLÆGGER IDÉEN TIL I DAG (dato + Planlagt), som briefen gør */
    await ideUpdate("ht4", { dato: iso, status: "Planlagt" }); await V(1200);
    showTab(3); await V(4000);
    var t1 = idagTekst(), n1 = idagRk();
    tjek("Et nyplanlagt opslag står under »I dag« med det samme, uden genindlæsning", n0 === 3 && n1 === 4, "rækker før " + n0 + ", efter " + n1 + " · »I dag« efter: " + t1.slice(0, 160));
  } catch (e) { r.fejl = String(e && e.message || e); }
  console.log("@@" + JSON.stringify(r) + "@@");
})();
