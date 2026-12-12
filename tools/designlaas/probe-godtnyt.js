/* 9/12 · »GODT NYT« ER VÆK FRA BACKSTAGES HJEM (Ida 9/12, ordret: »fjern dette godt nyt, da det alligevel ike synkroniseres«).
   En YOU GOT THIS-kunde, der har set alle lektioner i et modul i dag, giver ikke længere en »Godt nyt«-række (»… er færdig med modul …«) under »You got this lige nu«.
   »Nye køb siden i går« står der stadig. Køres af koer.sh i Backstage-selen. */
setTimeout(async function () {
  var fejl = [];
  try {
    var k = "PROEVEGODT1", nu = new Date().toISOString();
    VIRKSOMHEDSKODER[k] = { virksomhed: "Prøvebutikken Godt", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    var D = { koeb: { tid: Date.now(), navn: "Prøve Person", rabat: "" }, login: true, sidst: datoDK(), set: 2, publ: ["1-1", "1-2"], sete: { "1-1": nu, "1-2": nu }, oev: {}, feedback: [] };
    var r = dtRaekke(k, D);
    var gem = DT.kunder; DT.kunder = [r];
    var h = ""; try { h = dtHtml("nu"); } finally { DT.kunder = gem; }
    var tmp = document.createElement("div"); tmp.innerHTML = h; var tx = tmp.textContent || "";
    if (/godt nyt/i.test(tx)) fejl.push("»Godt nyt« står stadig under »You got this lige nu«");
    if (/færdig med modul/i.test(tx)) fejl.push("rækken »… er færdig med modul …« står stadig");
    if (!/Nye køb siden i går/.test(tx)) fejl.push("»Nye køb siden i går« forsvandt også (skal blive)");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE GODTNYT FEJL: " + f); });
  console.log(fejl.length ? "SELE GODTNYT FEJL: " + fejl.length + " fund" : "SELE GODTNYT OK: »Godt nyt« står ikke på Hjem, og »Nye køb siden i går« står der stadig");
}, 2500);
