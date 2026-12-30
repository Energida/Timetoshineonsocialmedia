/* KALSOEJLE · SØJLENAVNET KLIPPES ALDRIG I KALENDERFLISERNE (Chef 30/12 efter billederne af kalfliser4: »2A · Menneskene b…« ved 1440 og »2A · Mennes…« ved 1200;
   Idas lås »aldrig forkortelser, 1A aldrig uden navnet«: en søjle står aldrig uden sit fulde navn). Gælder KUN med kontakten KALFLISER tændt — prøven tænder den selv og slukker den igen.
   Computerens uge ved 1200 og 1440: fire opslag mandag–torsdag med kundens fire søjler (1A, 1B, 2A, 2B; navnene fra kundens egne søjler, som appen gemmer dem).
   Hver chip viser hele søjlenavnet (soejleVis), uden »…«, intet skæres af (scrollWidth), chippen står inde i flisen, og intet ord deles midt i; højst to linjer ved 1440 og tre ved 1200
   (målt 30/12: »1B · Målgruppens situation« og »2A · Menneskene bag« kan ikke stå på to linjer i husets chipskrift i flisen ved 1200).
   Ved 1440 står 1A og 2A på én linje (Chef: »så navnet står helt ved 1440«). Faldt på c373be27, består på grenen kalfliser-4063 efter rettelsen. Prøvedata kun i hukommelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); }, linjer = [];
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var man = new Date(); man.setDate(man.getDate() - ((man.getDay() + 6) % 7)); man.setHours(0, 0, 0, 0);
    var iso = function (k) { var d = new Date(man); d.setDate(d.getDate() + k); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var sj = function (k) { return ((typeof strategyPillars !== "undefined" && strategyPillars) || []).filter(function (x) { var m = soejleModel(x); return m && m.kode === k; })[0] || k; };
    var KO = ["1A", "1B", "2A", "2B"];
    KO.forEach(function (k, i) { IDEER.push({ id: "ksj-" + k, titel: "Søjleprøve " + k, type: "Reel", format: "Reel", status: "Planlagt", soejle: sj(k), dato: iso(i), brief: { format: "Reel", hvemPerson: "Ida" } }); });
    showTab(8); await V(1500); try { calUgeStart = man; calVisning("uge"); } catch (e) {} await V(1500);
    KO.forEach(function (k) {
      var x = [].filter.call(document.querySelectorAll("#screen8 .uge-op"), function (o) { var t = o.querySelector(".t"); return synlig(o) && t && ren(t.getAttribute("data-hel") || t.textContent) === "Søjleprøve " + k; })[0];
      tjek(!!x, W + ": flisen med søjle " + k + " står ikke i computerens uge"); if (!x) return;
      var c = [].filter.call(x.querySelectorAll(".uge-chip"), synlig)[0], fuld = ren(soejleVis(sj(k)));
      tjek(!!c, W + " " + k + ": flisen har ingen søjlechip"); if (!c) return;
      var z = ren(c.textContent), q = x.getBoundingClientRect(), cq = c.getBoundingClientRect(), cs = getComputedStyle(c);
      tjek(z === fuld && !/…/.test(z), W + " " + k + ": søjlenavnet er klippet »" + z + "« (skal »" + fuld + "«)");
      tjek(c.scrollWidth <= c.clientWidth + 1, W + " " + k + ": chippen skærer navnet af (" + c.scrollWidth + "/" + c.clientWidth + ")");
      tjek(cq.left >= q.left + 1 && cq.right <= q.right - 1 && cq.bottom <= q.bottom - 1, W + " " + k + ": chippen står ikke inde i flisen");
      var r = document.createRange(); r.selectNodeContents(c); var tops = []; [].forEach.call(r.getClientRects(), function (qq) { if (qq.width > 0.5 && !tops.some(function (t) { return Math.abs(t - qq.top) < 3; })) tops.push(qq.top); });
      linjer.push(k + ":" + tops.length);
      tjek(tops.length >= 1 && tops.length <= (W >= 1440 ? 2 : 3), W + " " + k + ": chippen står på " + tops.length + " linjer (højst " + (W >= 1440 ? "to" : "tre") + ")");
      if (W >= 1440 && (k === "1A" || k === "2A")) tjek(tops.length === 1, W + " " + k + ": »" + fuld + "« står ikke på én linje ved 1440 (" + tops.length + " linjer; luft i siderne " + cs.paddingLeft + "/" + cs.paddingRight + ")");
      var tn = c.firstChild; while (tn && tn.nodeType !== 3) tn = tn.firstChild;
      if (tn) { var re = /\S+/g, m; while ((m = re.exec(tn.nodeValue))) { var wr = document.createRange(); wr.setStart(tn, m.index); wr.setEnd(tn, m.index + m[0].length); var wt = []; [].forEach.call(wr.getClientRects(), function (qq) { if (qq.width > 0.5 && !wt.some(function (t) { return Math.abs(t - qq.top) < 3; })) wt.push(qq.top); }); tjek(wt.length <= 1, W + " " + k + ": ordet »" + m[0] + "« er delt midt i"); } }
    });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IDEER = IDEER.filter(function (x) { return !/^ksj-/.test(String(x && x.id)); }); } catch (e) {}
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALSOEJLE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALSOEJLE FEJLET " + fejl.length + " " + innerWidth : "SELE KALSOEJLE OK " + innerWidth + ": " + n + " tjek — hele søjlenavnet i hver chip, linjer " + linjer.join(" "));
}, 3000);
