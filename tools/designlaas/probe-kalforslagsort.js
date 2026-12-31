/* KALFORSLAGSORT · FORSLAGETS TITEL ER SORT (KALFLISER, Chef 29/12 runde 3, punkt D: »forslagets titel skal være sort begge steder (i dag grå på computeren og sort på telefonen).
   Den stiplede ramme og ordet »Forslag« bærer forskellen«). Prøvedata kun i hukommelsen: et opslag (Planlagt) og et forslag (Klar til godkendelse) i dag. Kontakten tændes kun i prøven.
   Kalenderen (computer .uge-op i uge og fjorten dage; telefon #kalUgeTlf) og Forsiden: forslagets titel har præcis samme farve som opslagets titel, og den farve er sort #1A1A1A (ikke grå), uden gennemsigtighed;
   forslaget er stadig stiplet #686868, og linjen under titlen siger »Forslag«. Faldt på grenens forrige commit c219881c (computeren grå), består på grenen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var hel = function (e) { return e ? ren(e.getAttribute("data-hel") || e.textContent) : ""; };
  var op = function (e) { var o = 1; while (e && e.nodeType === 1) { o *= parseFloat(getComputedStyle(e).opacity); e = e.parentElement; } return o; };
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) {} try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var d = new Date(), D = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "kfs-o", titel: "Bag kulissen", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette", delingAuto: true } });
    IDEER.push({ id: "kfs-f", titel: "Sådan arbejder vi", type: "Reel", format: "Reel", status: "Klar til godkendelse", soejle: "2A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    var maal = function (navn, sel) {
      var fl = [].filter.call(document.querySelectorAll(sel), function (x) { return x.getClientRects().length; });
      var find = function (tt) { return fl.filter(function (x) { return hel(x.querySelector(".t, .hf-rt > b")) === tt; })[0]; };
      var o = find("Bag kulissen"), f = find("Sådan arbejder vi");
      tjek(!!o && !!f, navn + " " + W + ": opslaget eller forslaget vises ikke"); if (!o || !f) return;
      var to = o.querySelector(".t, .hf-rt > b"), tf = f.querySelector(".t, .hf-rt > b"), co = getComputedStyle(to).color, cf = getComputedStyle(tf).color;
      tjek(cf === "rgb(26, 26, 26)", navn + " " + W + ": forslagets titel er ikke sort #1A1A1A (" + cf + ")");
      tjek(cf === co, navn + " " + W + ": forslagets titel (" + cf + ") har ikke samme farve som opslagets (" + co + ")");
      tjek(op(tf) > 0.99, navn + " " + W + ": forslagets titel er gennemsigtig (" + op(tf).toFixed(2) + ")");
      var bi = decodeURIComponent(getComputedStyle(f).backgroundImage || "");
      tjek(/stroke-dasharray='6 4'/.test(bi) && /#686868/i.test(bi), navn + " " + W + ": forslaget er ikke længere stiplet #686868");
      tjek(/Forslag/.test(ren(f.textContent)), navn + " " + W + ": ordet »Forslag« står ikke på forslaget");
    };
    showTab(8); await V(900);
    var mandag = function () { var m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); m.setHours(0, 0, 0, 0); return m; };
    if (PC) { for (var vv of ["uge", "fjorten"]) { try { calUgeStart = mandag(); calVisning(vv); } catch (e) {} await V(1200); maal("Kalenderen (" + vv + ")", "#screen8 .uge-op.kalfl"); } try { calVisning("uge"); } catch (e) {} }
    else { try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} await V(1200); maal("Kalenderen", "#kalUgeTlf .hf-rk.kalfl"); }
    try { HU_OFF = 0; HU_VALGT = null; } catch (e) {} try { document.body.classList.remove("hjem-facit"); showTab(3); renderHome(); hjemUgeTegn(); } catch (e) {} await V(1400);
    maal("Forsiden", "#screen3 .hf .hf-rk.kalfl");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALFORSLAGSORT FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALFORSLAGSORT FEJLET " + fejl.length + " " + innerWidth : "SELE KALFORSLAGSORT OK " + innerWidth + ": " + n + " tjek — forslagets titel er sort som opslagets i Kalenderen og på Forsiden, stiplet #686868 og »Forslag« bærer forskellen");
}, 400);
