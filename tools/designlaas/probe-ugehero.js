/* UGEHERO (Ida 28/12, ordret: »Og lige pludselig så mangler ugenummeret også op i mit coverbillede.«; Idas klik 28/12 »Ja, sæt det tilbage« på »Skal ugenummeret tilbage i coverbilledet på din admin-forside?«, via Chef).
   Backstages Hjem (admin): heroens datolinje i coverbilledet (.bs-baand .mb-dato under hilsenen, kopieret fra .bs-eye-over) slutter med » · Uge N«, og N er dagens ISO-uge (regnet her i prøven, ikke med appens ugeNr).
   Ugenummeret står KUN dér: ingen anden synlig tekst på Hjem siger »Uge N« (heller ikke over kalenderfliserne). Rullemenuen og startkortet måles af UGEBS. Intet hentes, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e || !e.getClientRects().length) return false; var cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none"; };
  var egen = function (e) { return [].map.call(e.childNodes, function (c) { return c.nodeType === 3 ? c.textContent : ""; }).join("").trim(); };
  var isoUge = function (d) { var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var dg = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dg); var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    try { visDashSide("overblik"); } catch (e) {} await V(600); try { await dashForsideTegn(); } catch (e) {} await V(1800);
    var uge = isoUge(new Date());
    var eye = [].filter.call(document.querySelectorAll(".bs-baand .mb-dato, .bs-eye-over"), syn);   /* heroens datolinje: i coverbilledet (.bs-baand .mb-dato, kopieret fra .bs-eye-over) */
    T(eye.length === 1, W + ": " + eye.length + " synlige datolinjer i heroen/coverbilledet på Backstages Hjem (skal være én)");
    if (eye.length) {
      var t = (eye[0].textContent || "").replace(/\s+/g, " ").trim();
      T(new RegExp("·\\s*Uge\\s*" + uge + "$").test(t), W + ": heroens datolinje siger »" + t + "« — skal slutte med » · Uge " + uge + "«");
      T(/^(man|tirs|ons|tors|fre|lør|søn)/i.test(t), W + ": heroens datolinje begynder ikke med ugedagen (»" + t + "«)");
      T(!!eye[0].closest(".bs-baand .mb-navn, .bs-eye-over"), W + ": datolinjen står ikke i heroen/coverbilledet");
    }
    var andre = [].filter.call(document.querySelectorAll("body *"), function (e) { return syn(e) && !e.closest(".bs-eye-over, .bs-baand .mb-dato") && /\buge\s*\d+/i.test(egen(e)); });
    T(andre.length === 0, W + ": »Uge N« står også uden for heroen: " + andre.slice(0, 3).map(function (e) { return "»" + egen(e).slice(0, 40) + "« (" + e.className + ")"; }).join(", "));
  } catch (e) { fejl.push(W + ": prøven fejlede: " + e.message); }
  if (fejl.length) console.log("SELE UGEHERO FEJL " + W + ": " + fejl.slice(0, 5).join(" ## "));
  else console.log("SELE UGEHERO OK " + n + " " + W + ": heroen på Backstages Hjem viser dagens ugenummer, og kun dér");
}, 2500);
