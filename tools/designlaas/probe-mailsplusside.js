/* MAILSPLUSSIDE (23/12, Hurtigsporets 1:1 af 3973; skærpet efter 1:1 af 3975 til ALLE Backstage-sider): på telefonen følger bundmenuens plus computerens plus.
   Hver Backstage-side måles direkte og lige efter Mails. Reglen: har siden skjult sit plus (#bf3RumKnap display:none), åbner bundplusset Tøm hovedet — aldrig et skjult
   plus' gamle handling og aldrig ingenting. Har siden sit eget plus, kalder bundplusset netop det. Mails: »Ny mail« kun på overblikket. Direkte og efter Mails er ens.
   Intet gemmes, intet sendes: alle ark-funktioner er stubbet og tæller kun kaldet. */
setTimeout(async function () { try {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var skriv = function (t) { fejl.push(t); try { console.log("SELE MAILSPLUSSIDE FEJL " + W + ": " + t); } catch (e) {} };   /* hver fejl skrives straks: går prøven ned senere, ses faldet stadig */
  var ok = function (b, t) { tjek++; if (!b) skriv(t); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  if (W >= 900) { console.log("SELE MAILSPLUSSIDE OK " + W + ": 0 tjek — computeren har intet bundplus"); return; }
  console.log("SELE MAILSPLUSSIDE SIDE " + W + ": 0/22 startet (22 sider kræver --virtual-time-budget=240000 som i koer.sh)");
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var KALDT = [], GL = {}, glG = vaneGemRow;
  var TOEM = "bf3ToemFotoAabn";
  ["mailOutNyArk", "mailsNyArk", TOEM, "bf3ToemTrin1", "bf3ToemArk", "bf3ValgArk", "valgFliseArk", "arkAabn", "bf3NytRumArk", "nytLeadArk", "bf3HjemPlusArk", "bf3BeskedArk", "ib2Fokus", "mrTilfoejArk", "bf3NytProduktArk", "bf3TodoNyArk", "modulNyArk", "klipNyArk", "manusIdeFang", "csIbNy", "bsSoegFokus"].forEach(function (n) {
    if (typeof window[n] === "function") { GL[n] = window[n]; window[n] = function () { KALDT.push(n); }; } });
  vaneGemRow = async function () { return true; };
  var SIDER = [
    ["Hjem", function () { visDashSide("overblik"); }], ["Kunder", function () { visDashSide("crm"); }], ["Salg", function () { mrGaaTil("salg"); }],
    ["Mails", function () { mrGaaTil("mails"); }, "mails"], ["Mails › Adgangskode", function () { mrGaaTil("mails"); setTimeout(function () { mailsAabn("adgangskode"); }, 300); }],
    ["Mails › Dit login", function () { mrGaaTil("mails"); setTimeout(function () { mailsAabn("login"); }, 300); }], ["Mails › Ret mailen", function () { mrGaaTil("mails"); setTimeout(function () { mailsRetVis("velkomst"); }, 300); }],
    ["Content Studio", function () { csStudioAabn(); }], ["Energidas idébank", function () { csIbAabn(); }], ["Skabeloner", function () { mrGaaTil("csskabeloner"); }],
    ["Tekster", function () { mrGaaTil("cstekster"); }], ["Guider", function () { mrGaaTil("csguider"); }], ["Energidas Content Studio", function () { mrGaaTil("contentstudio"); }],
    ["Optagestudie", function () { visDashSide("klip"); }], ["Time to shine", function () { bf3TtsAabn(); }], ["Workout", function () { mrGaaTil("oevelser"); }],
    ["Food", function () { mrGaaTil("food"); }], ["Mindful", function () { mrGaaTil("mindful"); }], ["Mine rum", function () { visDashSide("energida"); }],
    ["Teknik", function () { bsTeknikAabn(); }], ["Søg", function () { visDashSide("soeg"); }], ["Indbakken", function () { visDashSide("indbakke"); }]
  ];
  var luk = function () { try { arkLuk(true); } catch (e) {} try { bf3ToemLuk && bf3ToemLuk(); } catch (e) {} try { valgFliseLuk && valgFliseLuk(); } catch (e) {} };
  var maal = async function () {
    var rk = document.getElementById("bf3RumKnap"), skjult = !rk || rk.style.display === "none";
    var b = document.querySelector("#dashBundnav .bn-plus"); if (!b || !b.getClientRects().length) return { ingen: true };
    KALDT = []; b.click(); await V(900); var r = { skjult: skjult, tryk: KALDT.join("+") }; luk(); await V(400); return r;
  };
  var tjekSide = function (navn, maade, r, mailsOverblik) {
    if (r.ingen) { ok(false, navn + " (" + maade + "): bundmenuens plus ses ikke"); return; }
    if (r.skjult) ok(r.tryk === TOEM, navn + " (" + maade + "): siden har skjult sit plus, men bundplusset gav »" + (r.tryk || "ingenting") + "« i stedet for Tøm hovedet");
    else ok(r.tryk && r.tryk !== TOEM, navn + " (" + maade + "): siden har sit eget plus, men bundplusset gav »" + (r.tryk || "ingenting") + "«");
    ok(mailsOverblik ? r.tryk === "mailOutNyArk" : r.tryk.indexOf("mailOutNyArk") < 0, navn + " (" + maade + "): »Ny mail« " + (mailsOverblik ? "åbnede ikke på Mails-overblikket" : "åbnede uden for Mails-overblikket"));
  };
  try {
    try { dagensKortLuk(); } catch (e) {}
    for (var i = 0; i < SIDER.length; i++) {
      var s = SIDER[i], a, bb;
      try { visDashSide("overblik"); await V(700); s[1](); await V(1600); a = await maal(); } catch (e) { a = { ingen: true }; skriv(s[0] + ": siden åbnede ikke (" + e.message + ")"); }
      try { mrGaaTil("mails"); await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(900); s[1](); await V(1600); bb = await maal(); } catch (e) { bb = { ingen: true }; skriv(s[0] + " efter Mails: siden åbnede ikke (" + e.message + ")"); }
      try { console.log("SELE MAILSPLUSSIDE SIDE " + W + ": " + (i + 1) + "/" + SIDER.length + " " + s[0]); } catch (e) {}
      tjekSide(s[0], "direkte", a, s[2] === "mails"); tjekSide(s[0], "efter Mails", bb, s[2] === "mails");
      ok(a.tryk === bb.tryk, s[0] + ": bundplusset gør noget andet lige efter Mails (»" + (a.tryk || "ingenting") + "« mod »" + (bb.tryk || "ingenting") + "«)");
    }
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { skriv("prøven fejlede: " + (e && e.message)); }
  finally { Object.keys(GL).forEach(function (n) { window[n] = GL[n]; }); vaneGemRow = glG; luk(); removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  console.log(fejl.length ? "SELE MAILSPLUSSIDE FEJLET " + fejl.length + " " + W : "SELE MAILSPLUSSIDE OK " + W + ": " + tjek + " tjek på " + SIDER.length + " Backstage-sider — skjult plus giver Tøm hovedet, eget plus virker, »Ny mail« kun på Mails-overblikket, ens efter Mails");
} catch (e) { console.log("SELE MAILSPLUSSIDE FEJL " + innerWidth + ": prøven gik ned: " + (e && e.message)); console.log("SELE MAILSPLUSSIDE FEJLET 1 " + innerWidth); } }, 4000);
