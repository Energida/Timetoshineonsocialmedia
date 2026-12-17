/* »DINE SVAR« VISER KUN DE AKTUELLE SPØRGSMÅL I MODUL 2 (Ida 13/12 kl. ca. 16.15, gentesten punkt 3: gamle QA-svar fra 2.5 »Før eller efter«, »Plan for afprøvning«, »Det, jeg lagde mærke til«,
   »Videre«, 2.7 »Det minder mig om«, »Det, jeg kan undersøge« og 2.8 »Det, der hjælper mig tilbage« stod som aktuelle). Som kunde: tre af Modul 2's opgaver får svar med både nye og
   gamle felter, siden »Dine svar« åbnes, og kun de nye må stå — de gamle svar skal stadig ligge i kundens data. Og »Jeg har ingen røde aktiviteter« i 2.5 står uden gamle aktivitetssvar. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var ll = m.lektioner; if (ll.length < 3) throw new Error("for få lektioner i Modul 2");
    var GL = { aendre: { foerefter: "PRØVE gammel før/efter", plan: "PRØVE gammel plan", opf_maerke: "PRØVE gammel opfølgning", opf_videre: "PRØVE gammel videre" },
      vedantager: { minder: "PRØVE gammel minder", uklart: "PRØVE gammel uklart" }, kontrol: { vende: "PRØVE gammel vende" } };
    var NY = { aendre: { akt: "PRØVE aktivitet", hvad: "PRØVE krævede", aendring: "PRØVE ændring" }, vedantager: { tanke: "PRØVE tanke", ved: "PRØVE ved" }, kontrol: { tanke: "PRØVE tanke2", kontrol: "PRØVE kontrol" } };
    var typer = ["aendre", "vedantager", "kontrol"], gemt = {};
    typer.forEach(function (t, i) { var l = ll[i]; l.ovelse = [{ type: t, id: "prv-" + t }]; KURSUS_SET[l.id] = true; var sv = {}; sv[ovNoegle(l, 0)] = JSON.stringify(Object.assign({}, NY[t], GL[t])); gemt[l.id] = KURSUS_SVAR[l.id]; KURSUS_SVAR[l.id] = sv; });
    KURSUS_LEKTIONER = KURSUS_MODULER.flatMap(function (x) { return x.lektioner; });
    var glAkt = window.kursusModulerAktive; window.kursusModulerAktive = function () { var a = (glAkt && glAkt()) || []; return a.indexOf(m) > -1 ? a : a.concat([m]); }; try { kursusModulerAktive = window.kursusModulerAktive; } catch (e) {}   /* prøvekunden har Modul 2 åbent */
    var aabn = async function () { try { showTab(28); } catch (e) {} await V(400); try { await vkSvarTegn(); } catch (e) {} await V(900); var w = document.getElementById("vkSvarWrap"); return w ? w.innerText : ""; };
    var t1 = await aabn();
    ["Før eller efter", "Plan for afprøvning", "Det, jeg lagde mærke til", "Videre:", "Det minder mig om", "Det, jeg kan undersøge", "Det, der hjælper mig tilbage"].forEach(function (o) { if (t1.indexOf(o) > -1) fejl.push("»Dine svar« viser det udgåede felt »" + o + "«"); });
    var refl27 = (function () { try { return m2Refl("vedantager"); } catch (e) { return false; } })();   /* M2REFL (Ida 17/12): 2.7 er en ren refleksion uden felt — Dine svar viser intet fra 2.7, svaret ligger urørt i basen (tjekket nedenfor) */
    ["PRØVE aktivitet", "PRØVE ændring", "PRØVE kontrol"].concat(refl27 ? [] : ["PRØVE ved"]).forEach(function (o) { if (t1.indexOf(o) < 0) fejl.push("»Dine svar« viser ikke det aktuelle svar »" + o + "«"); });
    if (refl27 && (t1.indexOf("PRØVE ved") > -1 || t1.indexOf("PRØVE tanke") > -1 && t1.indexOf("PRØVE tanke2") < 0)) fejl.push("»Dine svar« viser 2.7's gamle felter, selv om 2.7 er en refleksion uden felt");
    typer.forEach(function (t, i) { var r = JSON.parse(KURSUS_SVAR[ll[i].id][ovNoegle(ll[i], 0)]); Object.keys(GL[t]).forEach(function (k) { if (r[k] !== GL[t][k]) fejl.push("det gamle svar »" + k + "« er ikke bevaret i kundens data"); }); });
    var sv0 = {}; sv0[ovNoegle(ll[0], 0)] = JSON.stringify(Object.assign({ ingen: true, akt: "PRØVE gammel aktivitet" }, GL.aendre)); KURSUS_SVAR[ll[0].id] = sv0;
    var t2 = await aabn();
    if (t2.indexOf("Jeg har ingen røde aktiviteter") < 0) fejl.push("2.5 viser ikke »Jeg har ingen røde aktiviteter«");
    if (t2.indexOf("PRØVE gammel aktivitet") > -1) fejl.push("2.5 med »ingen røde« viser stadig et gammelt aktivitetssvar");
    typer.forEach(function (t, i) { if (gemt[ll[i].id] === undefined) delete KURSUS_SVAR[ll[i].id]; else KURSUS_SVAR[ll[i].id] = gemt[ll[i].id]; });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE DINESVARM2 FEJL " + B + ": " + f); });
  console.log("SELE DINESVARM2 " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
