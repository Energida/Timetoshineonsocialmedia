/* KALFL-SKIFT (Chef 31/12 efter 4075: 4074 KALFLISER blev taget ud, fordi hvert sideskift var 2–3 gange langsommere end live — Kalenderen → Forsiden 798 mod 339 ms på en langsom telefon,
   og KALFL-FART målte kun hele ruten). Måleprøven til tools/designlaas/kalflskift.py, som kører den på den nye udgave og på den, kunderne har nu, skiftevis i samme kørsel.
   244 opslag og stories i ugen (kun i hukommelsen), kontakten KALFLISER tændt, hvis udgaven har den. Hvert skift 7 gange, målt fra trykket, til billedet er tegnet (rAF → MessageChannel):
   Kalenderen → Forsiden · Forsiden → Kalenderen · uge → måned (computeren) · næste uge · forrige uge. Udskrift: @@SELE KALFLSKIFT DATA <bredde> {json}. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, PC = W > 900, P = performance;
  var malet = function () { return new Promise(function (x) { requestAnimationFrame(function () { var mc = new MessageChannel(); mc.port1.onmessage = function () { x(P.now()); }; mc.port2.postMessage(0); }); }); };
  var ud = { bredde: W, kalfliser: false, skift: {} };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    if (typeof kalflTil === "function") { try { KALFLISER_TAENDT = true; } catch (e) {} try { localStorage.setItem("kalfliser", "1"); } catch (e) {} ud.kalfliser = kalflTil(); }
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var man = new Date(); man.setHours(12, 0, 0, 0); man.setDate(man.getDate() - ((man.getDay() + 6) % 7));
    for (var i = 0; i < 244; i++) { var d = new Date(man); d.setDate(man.getDate() + (i % 7));
      IDEER.push({ id: "kfs-" + i, titel: "Prøveopslag nummer " + (i + 1) + " med en meget lang titel, der aldrig kan stå på én linje i en flise", type: i % 9 === 0 ? "Story" : "Reel", format: i % 9 === 0 ? "Story" : "Reel", status: "Planlagt", soejle: "1A", dato: iso(d), brief: { format: "Reel", hvemPerson: "Annette" } }); }
    showTab(8); await V(1500); if (PC) { try { calUgeStart = new Date(man); calUgeStart.setHours(0, 0, 0, 0); calVisning("uge"); } catch (e) {} } await V(1200);
    showTab(3); await V(1200); showTab(8); await V(1200);
    var skift = [
      ["Kalenderen → Forsiden", function () { showTab(8); }, function () { showTab(3); }],
      ["Forsiden → Kalenderen", function () { showTab(3); }, function () { showTab(8); }],
      ["uge → måned", function () { showTab(8); calVisning("uge"); }, function () { calVisning("maaned"); }, true],
      ["næste uge", function () { showTab(8); if (PC) calVisning("uge"); }, function () { huUge(1); }],
      ["forrige uge", function () { showTab(8); if (PC) calVisning("uge"); }, function () { huUge(-1); }] ];
    for (var s = 0; s < skift.length; s++) { var sk = skift[s]; if (sk[3] && !PC) continue; var t = [];
      for (var k = 0; k < 7; k++) { try { sk[1](); } catch (e) {} await V(900); var t0 = P.now(); try { sk[2](); } catch (e) { t = null; break; } t.push(Math.round((await malet()) - t0)); await V(300); }
      ud.skift[sk[0]] = t; }
  } catch (e) { ud.fejl = String(e && e.message); }
  console.log("@@SELE KALFLSKIFT DATA " + W + " " + JSON.stringify(ud));
}, 2500);
