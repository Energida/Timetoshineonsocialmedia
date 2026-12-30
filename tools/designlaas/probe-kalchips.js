/* KALCHIPS · CHIPSENE I KALENDERFLISERNE MED KALFLISER (DESIGNLÅS 29/12; Idas lås »aldrig forkortelser, 1A aldrig uden navnet« og 22/12: »chippen her opbygning til deling skal fjernes når det skal være titlen«).
   Prøven tænder kontakten (KALFLISER_TAENDT + localStorage »kalfliser«) og slukker den igen. Prøvedata kun i hukommelsen.
   Telefon (390) og computer (1200, 1440): opslagene viser indholdssøjlen som én hel chip (aldrig koden alene, aldrig skåret af eller »…«) inde i flisen — også ved den lange titel og fire personer;
   ingen chip gentager etiketten, titlen, personen, formatet (»Reel«/»Karrusel«) eller »Story«; storyen har ingen chip; forslagets chip står inde i den stiplede kant.
   Computer: flisen med den lange titel og fire personer er lige så høj som den korte (titlen og etiketten på én linje). Telefon: rækken med chip er lige så høj som rækken uden.
   Tillæg 29/12 (Chef: »CHIPPEN må aldrig brydes«) er afløst 30/12 (Chef efter billederne: søjlenavnet klippes aldrig; ved 1200 må det gå på to linjer i chippen, kun titlen deles aldrig):
   chippen viser hele søjlenavnet uden »…«, højst to linjer, ved 390, 1024, 1200 og 1440, aldrig koden alene. Fliserne sammenlignes uden chippens højde.
   Faldt på live 98562304 (udgave 4046), består på grenen kalfliser. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900;
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var stiplet = function (cs) { var bi = decodeURIComponent(cs.backgroundImage || ""); return /stroke-dasharray='6 4'/.test(bi) && /#686868/i.test(bi); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var d = new Date(), D = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var LANG = "Tre fejl jeg selv har lavet med min hjemmeside, og hvad jeg ville gøre anderledes i dag";
    IDEER.push(
      { id: "kch-1", titel: "Bag kulissen i køkkenet", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } },
      { id: "kch-2", titel: LANG, type: "Karrusel", format: "Karrusel", status: "Brief i gang", soejle: "2A", dato: D, brief: { format: "Karrusel", hvemPerson: "Annette · Ida · Line · Mads" } },
      { id: "kch-3", titel: "Spørgsmål fra en kunde", type: "Story", format: "Story", status: "Planlagt", soejle: "2B", dato: D, brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: [{ t: "Tekst", q: "x" }, { t: "", q: "", s: ["", ""], m: "" }] } },
      { id: "kch-4", titel: "Sådan arbejder vi med farver", type: "Reel", format: "Reel", status: "Klar til godkendelse", soejle: "2A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    var TIT = ["Bag kulissen i køkkenet", LANG, "Opbygning til deling", "Sådan arbejder vi med farver"], SLAGS = ["opslag", "opslag", "story", "forslag"];
    var FORBUDT = ["Story", "Opslag", "Reel", "Karrusel", "Annette", "Ida", "Line", "Mads", "Opbygning til deling"];
    showTab(8); await V(1500);
    var fl = {};
    if (PC) { try { calUgeStart = (function () { var m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); m.setHours(0, 0, 0, 0); return m; })(); calVisning("uge"); } catch (e) {} await V(1200);
      [].forEach.call(document.querySelectorAll("#screen8 .uge-op"), function (x) { var t = x.querySelector(".t"), z = t ? ren(t.getAttribute("data-hel") || t.textContent) : ""; if (synlig(x) && TIT.indexOf(z) > -1 && !fl[z]) fl[z] = x; }); }
    else { try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} await V(900);
      [].forEach.call(document.querySelectorAll("#kalUgeTlf .hf-rk"), function (x) { var b = x.querySelector(".hf-rt b"), z = b ? ren(b.getAttribute("data-hel") || b.textContent) : ""; if (synlig(x) && TIT.indexOf(z) > -1 && !fl[z]) fl[z] = x; }); }
    tjek(Object.keys(fl).length === TIT.length, (PC ? "computerens uge" : "telefonens kalender") + " viser " + Object.keys(fl).length + " af de " + TIT.length + " fliser");
    TIT.forEach(function (tit, i) {
      var x = fl[tit]; if (!x) return; var hvor = (PC ? "computer " : "telefon ") + W, q = x.getBoundingClientRect();
      var ch = [].filter.call(x.querySelectorAll(PC ? ".uge-chip" : ".hf-ch"), synlig);
      ch.forEach(function (c) { var z = ren(c.textContent), cq = c.getBoundingClientRect();
        tjek(FORBUDT.indexOf(ren(c.getAttribute("data-hel") || z)) < 0 && z !== tit, "»" + tit.slice(0, 30) + "« (" + hvor + "): chippen »" + z + "« gentager etiketten, titlen, personen eller formatet");
        /* HELE SØJLENAVNET (Chef 30/12, afløser 29/12 »én linje med …«): navnet klippes aldrig, højst to linjer, og CSS skærer intet af */
        var h = ren(c.getAttribute("data-hel") || c.textContent), r = document.createRange(); r.selectNodeContents(c); var tops = []; [].forEach.call(r.getClientRects(), function (qq) { if (qq.width > 0.5 && !tops.some(function (t) { return Math.abs(t - qq.top) < 3; })) tops.push(qq.top); });
        var ccs = getComputedStyle(c), lh = parseFloat(ccs.lineHeight) || parseFloat(ccs.fontSize) * 1.4, ramme = parseFloat(ccs.paddingTop) + parseFloat(ccs.paddingBottom) + parseFloat(ccs.borderTopWidth) + parseFloat(ccs.borderBottomWidth);
        tjek(tops.length >= 1 && tops.length <= 2 && cq.height <= 2 * lh + ramme + 1.5, "»" + tit.slice(0, 30) + "« (" + hvor + "): chippen »" + h + "« står på " + tops.length + " linjer (" + Math.round(cq.height) + " px høj, to linjer er " + Math.round(2 * lh + ramme) + ")");
        var sn = (IDEER || []).filter(function (y) { return y && ren(storStart(titelVis(y.titel))) === tit; })[0], fuld = sn && sn.soejle ? ren(soejleVis(sn.soejle)) : "";
        tjek(!!fuld && z === fuld && !/…/.test(z), "»" + tit.slice(0, 30) + "« (" + hvor + "): søjlechippen er klippet »" + z + "« (skal hele navnet »" + fuld + "«)");
        tjek(!/^\d+[A-Za-zÆØÅæøå]?\s*(·\s*)?…?$/.test(z), "»" + tit.slice(0, 30) + "« (" + hvor + "): chippen viser kun koden »" + z + "« (lås »1A aldrig uden navnet«)");
        tjek(!/\s…$/.test(z) && c.scrollWidth <= c.clientWidth + 1 && (!/…$/.test(z) || h.indexOf(z.slice(0, -1)) === 0), "»" + tit.slice(0, 30) + "« (" + hvor + "): chippen »" + z + "« er skåret af CSS, har mellemrum før »…« eller er ikke begyndelsen af »" + h + "«");
        tjek(cq.left >= q.left + 1 && cq.right <= q.right - 1.5 && cq.bottom <= q.bottom - 1.5, "»" + tit.slice(0, 30) + "« (" + hvor + "): chippen »" + z + "« står ikke inde i flisen"); });
      if (SLAGS[i] === "story") tjek(ch.length === 0, "»" + tit + "« (" + hvor + "): storyen har chippen »" + ch.map(function (c) { return ren(c.textContent); }).join(", ") + "« (Ida 22/12: chippen skal fjernes, når det er titlen)");
      else tjek(ch.length === 1, "»" + tit.slice(0, 30) + "« (" + hvor + "): opslaget har " + ch.length + " chips (skal være indholdssøjlen alene)");
      if (SLAGS[i] === "forslag") tjek(stiplet(getComputedStyle(x)), "»" + tit + "« (" + hvor + "): forslaget har ikke den stiplede kant, chippen skal stå inde i (#686868, 6/4)");
    });
    var a = fl[TIT[0]], b = fl[LANG];
    var uc = function (x) { var c = [].filter.call(x.querySelectorAll(PC ? ".uge-chip" : ".hf-ch"), synlig)[0]; return x.getBoundingClientRect().height - (c ? c.getBoundingClientRect().height : 0); };
    if (a && b) tjek(Math.abs(uc(a) - uc(b)) <= 1, (PC ? "computer " : "telefon ") + W + ": flisen med den lange titel og fire personer er " + Math.round(b.getBoundingClientRect().height) + " px høj, den korte " + Math.round(a.getBoundingClientRect().height) + " (titlen og etiketten skal stå på én linje)");
    var s = fl["Opbygning til deling"]; if (a && s) tjek(Math.abs(a.getBoundingClientRect().width - s.getBoundingClientRect().width) <= 1, (PC ? "computer " : "telefon ") + W + ": storyen og opslaget er ikke lige brede");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALCHIPS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALCHIPS FEJLET " + fejl.length + " " + innerWidth : "SELE KALCHIPS OK " + innerWidth + ": " + n + " tjek — én hel søjlechip pr. opslag, ingen chip på story, ingen gentagelser, lige høje fliser");
}, 3000);
