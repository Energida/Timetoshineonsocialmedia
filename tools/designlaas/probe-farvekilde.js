/* ÉN FARVEKILDE I MODUL 2 (Ida 13/12 kl. ca. 16.15, gentesten punkt 4: »QA MODUL 2 – Gåtur« stod grøn i 2.4 og i Dine svar, men blev tilbudt som rød i 2.5, og tællingen i 2.4 passede ikke
   med valgene). Som kunde: en aktivitet med farven grøn i 2.4 og en gammel justering til rød fra 2.5 (ae.just, som ikke har nogen knap mere). Valget i 2.4, tællingen, de røde i 2.5 og
   Dine svar skal vise samme farve. Derefter skiftes aktiviteten rød → gul → grøn med 2.4's egen knap, og alle fire tjekkes efter hvert skift og efter en genindlæsning (de gemte svar
   læses forfra). Den gamle justering skal stadig ligge i kundens data. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  var NAVN = "QA MODUL 2 – Gåtur", ORD = { g: "grøn", y: "gul", r: "rød" };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; window.ovelseServerAuto = function () {}; try { ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var ll = m.lektioner; if (ll.length < 3) throw new Error("for få lektioner i Modul 2");
    var L = { synlig: ll[0], farve: ll[1], aendre: ll[2] };
    Object.keys(L).forEach(function (t) { L[t].ovelse = [{ type: t, id: "prv-" + t }]; });
    KURSUS_LEKTIONER = KURSUS_MODULER.flatMap(function (x) { return x.lektioner; });
    var dag = new Date().toISOString().slice(0, 10);
    var gem = function (t, o) { var sv = {}; sv[ovNoegle(L[t], 0)] = JSON.stringify(o); KURSUS_SVAR[L[t].id] = sv; };
    gem("synlig", { dage: [dag], p: [{ id: "qa1", d: dag, t: NAVN, tid: "30 min" }, { id: "qa2", d: dag, t: "QA Møde", tid: "1 t" }] });
    gem("farve", { f: { qa1: { f: "g" }, qa2: { f: "y" } } });
    gem("aendre", { just: { qa1: "r" } });
    try { OVELSE = null; } catch (e) {}
    var maal = function (hvor, skal) {
      var fa = rdSvar("farve"), valg = ((fa.f || {}).qa1 || {}).f || "";
      var syn = kontoHent().p.filter(function (p) { return p.s === "tid"; }), post = syn.find(function (p) { return p.id === "qa1"; }) || {}, tal = kontoTal(syn);
      var forvent = { g: 0, y: 0, r: 0 }; forvent[skal]++; forvent.y++;   /* QA Møde er gul hele vejen */
      var ae = aendreHtml(L.aendre.ovelse[0], ovSvarFor({ svar: KURSUS_SVAR[L.aendre.id] }, L.aendre, 0)), i25 = ae.indexOf(">" + esc(NAVN) + "<") > -1;
      var ds = ovSvarTekst(L.farve.ovelse[0], ovSvarFor({ svar: KURSUS_SVAR[L.farve.id] }, L.farve, 0)), dsF = (/QA MODUL 2 – Gåtur \(([^)]*)\)/.exec(ds) || [])[1] || "";
      if (valg !== skal) fejl.push(hvor + ": valget i 2.4 er »" + valg + "«, skulle være »" + skal + "«");
      if (post.f !== skal) fejl.push(hvor + ": kontoudtoget (Energibanken og 2.5) har »" + (post.f || "") + "«, mens 2.4 har »" + skal + "«");
      ["g", "y", "r"].forEach(function (f) { if (tal[f] !== forvent[f]) fejl.push(hvor + ": tællingen i 2.4 siger " + tal[f] + " " + ORD[f] + ", valgene siger " + forvent[f]); });
      if (typeof m2xTil === "function" && m2xTil()) {   /* M2X (Ida 15/12 »Ja, læg det ud«): 2.5 viser hele kontoudtoget med 2.4's farver (»Har du ingen røde aktiviteter, så vælg en gul«) — flisen skal have 2.4's farve */
        var f25 = (new RegExp('data-id="qa1" data-f="([gyr]?)"').exec(ae) || [])[1];
        if (f25 !== skal) fejl.push(hvor + ": 2.5 viser »" + NAVN + "« som " + (ORD[f25] || "ingenting") + ", men 2.4 siger " + ORD[skal]);
      } else if (i25 !== (skal === "r")) fejl.push(hvor + ": 2.5 " + (i25 ? "tilbyder" : "tilbyder ikke") + " »" + NAVN + "« som rød, men 2.4 siger " + ORD[skal]);
      if (dsF !== ORD[skal]) fejl.push(hvor + ": Dine svar viser »" + dsF + "«, 2.4 siger »" + ORD[skal] + "«");
    };
    var genindlaes = function () { KURSUS_SVAR = JSON.parse(JSON.stringify(KURSUS_SVAR)); try { OVELSE = null; } catch (e) {} RD_AABEN = ""; };
    maal("med den gamle justering fra 2.5", "g");
    ["r", "y", "g"].forEach(function (f) {
      OVELSE = { id: L.farve.id, i: 0, svar: Object.assign({}, KURSUS_SVAR[L.farve.id]) };
      try { farveSaet("qa1", f); } catch (e) {}
      KURSUS_SVAR[L.farve.id] = Object.assign({}, OVELSE.svar);
      maal("efter skift til " + ORD[f], f);
      genindlaes(); maal("efter skift til " + ORD[f] + " og genindlæsning", f);
    });
    if (((rdJson(ovSvarFor({ svar: KURSUS_SVAR[L.aendre.id] }, L.aendre, 0)).just || {}).qa1 !== "r")) fejl.push("den gamle justering fra 2.5 er ikke bevaret i kundens data");
    ["synlig", "farve", "aendre"].forEach(function (t) { delete KURSUS_SVAR[L[t].id]; });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE FARVEKILDE FEJL " + B + ": " + f); });
  console.log("SELE FARVEKILDE " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
