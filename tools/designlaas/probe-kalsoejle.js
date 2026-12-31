/* KALSOEJLE · SØJLENAVNET I KALENDERFLISERNE (Chef 30/12 efter billederne af kalfliser4 og hans to valg samme dag; Idas lås »aldrig forkortelser, 1A aldrig uden navnet«).
   Gælder KUN med kontakten KALFLISER tændt — prøven tænder den selv og slukker den igen. Computerens uge ved 1200, 1280, 1366, 1440 og 1920: fire opslag mandag–torsdag med kundens
   fire søjler (1A, 1B, 2A, 2B; navnene fra kundens egne søjler, som appen gemmer dem). Hvert søjlenavn: hele navnet (soejleVis), intet »…«, intet skåret af (scrollWidth), inde i flisen,
   HØJST TO LINJER (aldrig tre), intet ord delt. Ugen er ens: alle mærker har samme form. Kan et navn ikke stå på én linje i chippen, står ALLE som grå tekst uden ramme med samme skrift,
   størrelse, vægt og farve som statuslinjen (»Planlagt«) og ingen bogstavafstand; ellers står alle som chip (prøven slår kalfl-sjtekst fra og måler chippen selv). Ved 1440 står 1A og 2A på én linje.
   Faldt på c373be27 (klippet) og på a48935e4 (tre linjer ved 1200); består på grenen kalfliser-4063 efter rettelsen. Prøvedata kun i hukommelsen. */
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
    var tilt = { chip: 0, tekst: 0 }, form = [], kipp = [];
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
      tjek(tops.length >= 1 && tops.length <= 2, W + " " + k + ": søjlenavnet står på " + tops.length + " linjer (højst to)");
      var tekst = !!c.closest(".kalfl-sjtekst"); tilt[tekst ? "tekst" : "chip"]++;
      form.push([cs.borderTopWidth, cs.borderLeftStyle, cs.paddingLeft, cs.paddingTop, cs.backgroundColor, cs.letterSpacing, cs.fontSize, cs.fontWeight, cs.color, cs.borderRadius].join("|"));
      if (tekst) { var st = x.querySelector(".kalfl-st") || [].filter.call(x.children, function (e) { return /Planlagt/.test(e.textContent) && !e.querySelector(".uge-chip"); })[0];
        tjek(parseFloat(cs.borderTopWidth) === 0 && parseFloat(cs.borderLeftWidth) === 0 && (cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent") && parseFloat(cs.paddingLeft) === 0 && parseFloat(cs.paddingTop) === 0, W + " " + k + ": tekstformen har ramme, flade eller luft (kant " + cs.borderTopWidth + ", flade " + cs.backgroundColor + ", luft " + cs.paddingLeft + ")");
        tjek(cs.letterSpacing === "normal" || parseFloat(cs.letterSpacing) === 0, W + " " + k + ": tekstformen har bogstavafstand " + cs.letterSpacing);
        tjek(!!st, W + " " + k + ": flisen har ingen statuslinje at sammenligne med");
        if (st) { var ss = getComputedStyle(st); ["fontSize", "fontWeight", "fontFamily", "color", "fontStyle"].forEach(function (eg) { tjek(cs[eg] === ss[eg], W + " " + k + ": søjleteksten har " + eg + " " + cs[eg] + ", statuslinjen »Planlagt« har " + ss[eg]); }); } }
      if (W >= 1440 && (k === "1A" || k === "2A")) tjek(tops.length === 1, W + " " + k + ": »" + fuld + "« står ikke på én linje ved 1440 (" + tops.length + " linjer; luft i siderne " + cs.paddingLeft + "/" + cs.paddingRight + ")");
      var tn = c.firstChild; while (tn && tn.nodeType !== 3) tn = tn.firstChild;
      if (tn) { var re = /\S+/g, m; while ((m = re.exec(tn.nodeValue))) { var wr = document.createRange(); wr.setStart(tn, m.index); wr.setEnd(tn, m.index + m[0].length); var wt = []; [].forEach.call(wr.getClientRects(), function (qq) { if (qq.width > 0.5 && !wt.some(function (t) { return Math.abs(t - qq.top) < 3; })) wt.push(qq.top); }); tjek(wt.length <= 1, W + " " + k + ": ordet »" + m[0] + "« er delt midt i"); } }
    });
    tjek(form.length === KO.length && form.every(function (f) { return f === form[0]; }), W + ": ugens søjlemærker ser ikke ens ud (" + tilt.chip + " som chip, " + tilt.tekst + " som tekst)");
    var rodE = [].slice.call(document.querySelectorAll(".kalfl-sjtekst")), cc = [].filter.call(document.querySelectorAll("#screen8 .uge-op.kalfl .uge-chip"), synlig);
    rodE.forEach(function (r) { r.classList.remove("kalfl-sjtekst"); });
    var lin = function (e) { var r = document.createRange(); r.selectNodeContents(e); var t = []; [].forEach.call(r.getClientRects(), function (qq) { if (qq.width > 0.5 && !t.some(function (y) { return Math.abs(y - qq.top) < 3; })) t.push(qq.top); }); return t.length; };
    var smal = cc.filter(function (e) { return lin(e) > 1; }).map(function (e) { return ren(e.textContent); });
    rodE.forEach(function (r) { r.classList.add("kalfl-sjtekst"); });
    tjek(tilt.tekst === 0 || smal.length > 0, W + ": søjlerne står som tekst, selv om alle navne kan stå på én linje i chippen");
    tjek(smal.length === 0 || tilt.chip === 0, W + ": " + smal.length + " søjlenavn(e) kan ikke stå på én linje i chippen (" + smal.join(", ") + "), men ugen står stadig som chip");
    linjer.push(tilt.tekst ? "tekst" : "chip");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IDEER = IDEER.filter(function (x) { return !/^ksj-/.test(String(x && x.id)); }); } catch (e) {}
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALSOEJLE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALSOEJLE FEJLET " + fejl.length + " " + innerWidth : "SELE KALSOEJLE OK " + innerWidth + ": " + n + " tjek — hele søjlenavnet, højst to linjer, ugen ens: " + linjer.join(" "));
}, 3000);
