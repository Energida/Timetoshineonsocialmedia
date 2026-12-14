/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* IDAS TEKST I 2.3 OG 2.4 VINDER OVER DE GAMLE STUDIO-RETTELSER (Ida 13/12 kl. ca. 16.15, gentesten af Modul 2: »Introduktionen til 2.3 viser stadig den gamle tekst … Kunden skal se
   Idas tekst ordret«). Basens to gamle rettelser (3-3 ret_ind og 3-4 ret_spm, ordret som de lå 13/12) lægges ind som kundens app henter dem; 2.3 og 2.4 åbnes som kunde, og
   den synlige tekst skal være Idas nye, ordret. Bagefter: en NY Studio-rettelse vinder stadig (regel 9/12). Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  var GL_IND = "Du skal nu lave dit eget kontoudtog for dit synlige energiforbrug, altså det du brugte din tid på. Det skal give dig en bevidsthed og konkret fakta at arbejde ud fra i forløbet - så dit grundlag er tættest på virkeligheden og ikke på hvordan du tror dit forbrug fordeler sig.\nDu skal derfor kigge tilbage på de seneste dage og udvælge 3 dage som du udfylder i skemaet nedenfor. Sæt alt ind du brugte tid på, også alt det der ikke stod i din kalender. Kig på eksemplet på næste side for inspiration. Hvis det er for svært at huske tilbage, så tag de kommende dage og udfyld dagen hver aften.\n\nJeg kan ikke understrege nok hvordan denne opgave er vigtig og altid er en øjenåbner - ligesom det var for mig selv :)\n\n\nGOD FORNØJELSE!", GL_SPM = "Hvordan påvirkede det du brugte din tid på mon din energi?";
  var IDA = ["Hvad brugte du tiden på?", "Vælg tre af de seneste dage, som giver et rimeligt billede af din hverdag. Skriv både arbejde, praktiske opgaver, pauser og fritid ind – også det, der ikke stod i kalenderen.", "Brug cirka-tider. Du behøver ikke huske hvert minut. Del dagen op, når du skifter aktivitet. Hvis en lang blok som ‘I butikken’ dækker over meget forskellige ting, så del den fx op i kunder, varebestilling og bogføring. Små opgaver må gerne samles.", "Har du svært ved at huske tilbage, kan du registrere de kommende tre dage og udfylde lidt hver aften. Du kan begynde med én dag og vende tilbage til resten.", "Formålet er at få et brugbart billede af din hverdag. Du skal ikke gøre skemaet perfekt."], IDA24 = "Hvordan påvirkede aktiviteterne din energi den dag?";
  var ren = function (x) { return String(x || "").replace(/\s+/g, " ").trim(); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Det usynlige forbrug og Tanketurneringen'].forEach(function (n, i) { m.lektioner[i].titel = n; });
    m.lektioner.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var l23 = lek("synlig"), l24 = lek("farve"); if (!l23 || !l24) throw new Error("fandt ikke 2.3/2.4");
    var saet = function (ind, spm) { OEVELSER_DB = OEVELSER_DB || {}; OEVELSER_DB[l23.id] = [{ type: "synlig", ret_ind: ind, ret_spm: "Hvad brugte du tiden på?" }]; OEVELSER_DB[l24.id] = [{ type: "farve", ret_spm: spm }]; oevelserFlet(); };
    var tekst = async function (l) { try { lekOevFortsaet(l.id); } catch (e) {} await V(1200); var pl = document.getElementById("lekOevPlads"); return pl ? ren(pl.innerText) : ""; };
    saet(GL_IND, GL_SPM);
    var t23 = await tekst(l23);
    /* 14/12 VÆLTER 13/12-undtagelsen (Ida: »den beskrivelse, der ligger inde i Energida Studio, det er den, der skal gælde … no matter what«): teksten i Studio vinder ALTID, også den gamle; kodens reserve må ikke stå ved siden af */
    if (t23.indexOf(ren(GL_IND).slice(0, 60)) < 0) fejl.push("2.3 viser ikke teksten fra Studio ordret: »" + GL_IND.slice(0, 50) + "…«");
    IDA.slice(1).forEach(function (x) { if (t23.indexOf(ren(x)) > -1) fejl.push("2.3 viser kodens reservetekst, selv om Studio har en tekst: »" + x.slice(0, 50) + "…«"); });
    var t24 = await tekst(l24);
    if (t24.indexOf(ren(GL_SPM)) < 0) fejl.push("2.4 viser ikke spørgsmålet fra Studio (Studio vinder altid, 14/12)");
    saet("PRØVE: Idas nye rettelse i Studio.", "PRØVE: Idas nye spørgsmål?");
    if ((await tekst(l23)).indexOf("PRØVE: Idas nye rettelse i Studio.") < 0) fejl.push("en NY Studio-rettelse i 2.3 vinder ikke længere (regel 9/12)");
    if ((await tekst(l24)).indexOf("PRØVE: Idas nye spørgsmål?") < 0) fejl.push("en NY Studio-rettelse i 2.4 vinder ikke længere (regel 9/12)");
    delete OEVELSER_DB[l23.id]; delete OEVELSER_DB[l24.id];
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE M2RET FEJL " + B + ": " + f); });
  console.log("SELE M2RET " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
