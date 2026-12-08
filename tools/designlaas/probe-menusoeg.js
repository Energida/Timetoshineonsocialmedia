/* v____ · MENUENS SØGNING FINDER DE SAMME KUNDER SOM CRM (spærre for fejlen 8/12, Idas billede: »Ingenting matcher „Ida live test“ endnu« · »jeg vil gerne kunne finde kunder på
   søgefunktionen i menuen også«). Prøven sår en kunde med kode og en kontakt uden kode, søger på hver af dem i menuens søgning (navn og mail; kunden hedder »live-test« og søges som »live test«, som Ida gjorde) og kræver, at de står i resultatet —
   og at hver række, CRM-listens egen søgning finder på ordet, også står i menuens. Køres af koer.sh i Backstage-selen på 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var soeg = async function (ord) { BS_SOEG_Q = ord; var f = document.getElementById("bsSoegFelt"); if (f) f.value = ord; soegKoer(); await V(300); return (document.getElementById("bsSoegHost") || {}).textContent || ""; };
  try {
    VIRKSOMHEDSKODER["PROEVESOEG1"] = { virksomhed: "Menuprøven live-test", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    try { KUNDE_MAILS["PROEVESOEG1"] = "menuproeve@eksempel.dk"; } catch (e) {}
    try { CUSTOMERS.push({ id: "proevesoeg2", kunde: "Kontaktprøven live test", kontaktperson: "Prøve Person", email: "kontaktproeve@eksempel.dk", status: "Lead", produkt: "", kommentar: "" }); } catch (e) { fejl.push("kunne ikke så en kontakt: " + e.message); }
    visDashSide("soeg"); await V(4000);
    if (!document.getElementById("bsSoegHost")) fejl.push("søgesiden åbnede ikke");
    else {
      var proever = [["Menuprøven live test", "Menuprøven live-test"], ["menuproeve@eksempel", "Menuprøven live-test"], ["Kontaktprøven live", "Kontaktprøven live test"], ["kontaktproeve@eksempel", "Kontaktprøven live test"]];
      for (var i = 0; i < proever.length; i++) { var t = await soeg(proever[i][0]); n++; if (t.indexOf(proever[i][1]) < 0) fejl.push("søgning på »" + proever[i][0] + "« fandt ikke »" + proever[i][1] + "« (" + t.slice(0, 60) + ")"); }
      /* samme som CRM: hver række, CRM-søgningen finder, står også i menuens */
      var ord = "live test", t2 = await soeg(ord), crm = crmRaekker(ord).filter(function (r) { return crmSoegTil(r, ord); });
      if (crm.length < 2) fejl.push("CRM-søgningen fandt kun " + crm.length + " på »" + ord + "« — prøven måler ikke det, den skal");
      crm.forEach(function (r) { n++; var navn = String(r.kunde || "").trim(); if (navn && t2.toLowerCase().indexOf(navn.toLowerCase()) < 0) fejl.push("CRM finder »" + navn + "« på »" + ord + "«, men menuens søgning gør ikke"); });
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (x) { console.log("SELE MENUSOEG FEJL: " + x); });
  console.log(fejl.length ? "SELE MENUSOEG FEJL: " + fejl.length + " fund" : "SELE MENUSOEG OK: " + n + " opslag — menuens søgning finder kunder og kontakter på navn og mail, de samme som CRM");
}, 3500);
