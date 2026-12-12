// KAPLØBET: DEN, DER ER KOMMET TIL LEKTIONEN LÆNGST FREMME, STÅR ØVERST, OG NUMMERET STÅR DER (spærre for fejlen 11/12, Ida: »formålet med kapløbet er at jeg kan se hvilken kunde der er kommet længst!« · »der skal ikke stå mangler 16 - jeg skal kunne SE nummeret på lektionerne de er kommet til«).
// Ida 11/12 igen: »jeg skal se hvilket modul/lektion de er kommet til - og den der er kommet længst skal stå øverst!«
// Kortet var sorteret efter »+N denne uge« og viste »Mangler N«. Læser kapHtml fra index.html og kører den på seks kunder; tjekker også, at dtRaekke regner laengst/laengstN.
const fs = require("fs");
const src = fs.readFileSync(process.argv[2], "utf8");
const fund = [];
const i = src.indexOf("function kapHtml()"), j = src.indexOf("function kapTegn()", i);
if (i < 0 || j < 0) { console.log("KAPRAEKKE FEJL: kapHtml findes ikke"); process.exit(0); }
const dr = src.indexOf("function dtRaekke("), dr2 = src.indexOf("async function dtHent(", dr);
if (dr < 0 || dr2 < 0 || !/laengstN:/.test(src.slice(dr, dr2))) fund.push("dtRaekke regner ikke lektionen, kunden er kommet længst frem til (laengstN)");
const DT = { kunder: [
  { k: "A", firma: "Ugens Mester", aabne: 20, setAabne: 4, uge7: 9, sidstDage: 0, laengst: "1.4", laengstN: 1004, laengstP: 0.2 },
  { k: "B", firma: "Laengst Fremme", aabne: 20, setAabne: 17, uge7: 0, sidstDage: 8, laengst: "4.2", laengstN: 4002, laengstP: 0.85 },
  { k: "C", firma: "Midt Paa", aabne: 20, setAabne: 10, uge7: 3, sidstDage: 1, laengst: "2.6", laengstN: 2006, laengstP: 0.5 },
  { k: "D", firma: "Hoppet Frem", aabne: 10, setAabne: 3, uge7: 0, sidstDage: 20, laengst: "3.1", laengstN: 3001, laengstP: 0.6 },
  { k: "E", firma: "Lige Startet", aabne: 20, setAabne: 1, uge7: 6, sidstDage: 0, laengst: "1.1", laengstN: 1001, laengstP: 0.05 },
  { k: "F", firma: "Sjette Kunde", aabne: 20, setAabne: 0, uge7: 0, sidstDage: 30, laengst: "", laengstN: 0, laengstP: 0 } ] };
let KAP_ALLE = false;
const bf3Ver = function (s) { return "<h>" + s + "</h>"; }, bf3Tom = function (s) { return s; }, esc = function (s) { return s; }, navnStor = function (s) { return s; }, kapDyr = function () { return ""; };
let html;
try { html = eval("(" + src.slice(i, j).trim() + ")")(); } catch (e) { console.log("KAPRAEKKE FEJL: kapHtml kunne ikke køres: " + e.message); process.exit(0); }
const raekke = (html.match(/<span>[^<]+<\/span>/g) || []).map(function (s) { return s.replace(/<\/?span>/g, ""); });
const vil = ["Laengst Fremme", "Hoppet Frem", "Midt Paa", "Ugens Mester", "Lige Startet"];
if (raekke.join("|") !== vil.join("|")) fund.push("rækkefølgen er " + raekke.join(" › ") + ", skal være " + vil.join(" › "));
if (/Mangler \d|Helt med/.test(html)) fund.push("der står stadig »Mangler N«/»Helt med«");
if (!/Modul 4 · Lektion 4\.2/.test(html)) fund.push("modulet og lektionen (»Modul 4 · Lektion 4.2«) står der ikke");
if (fund.length) console.log("KAPRAEKKE FEJL: " + fund.join(" · "));
else console.log("KAPRAEKKE OK: den, der er kommet til lektionen længst fremme, står øverst med nummeret (" + raekke.join(" › ") + ")");
