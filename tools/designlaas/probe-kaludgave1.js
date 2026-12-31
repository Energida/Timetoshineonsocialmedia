/* KALUDGAVE1 · KALFLISER — KALENDERFLISERNE I CONTENTKALENDEREN (Idas ord 22/12, samlet af Chef 29/12; DESIGNLÅS 29/12). Prøven tænder kontakten (KALFLISER_TAENDT + localStorage »kalfliser«) og slukker den igen.
   Store, grimme data kun i hukommelsen (intet gemmes): opslag med format Reel, opslag med meget lang titel og fire personer, et forslag, stories med 1, 3 og 8 slides, en story med anden skabelon og en tom story uden skabelon.
   Computer (1200 og 1440; uge, måned og uge 53 → uge 1):
   · 1c+2b: »OPSLAG · Annette« over titlen (personen, ikke formatet »Reel«); OPSLAG i versaler, navnet almindeligt; status står uden navnet (»Planlagt«)
   · 4b: titlen og etiketten står på ÉN linje; en for lang titel slutter med »…« (Ida 22/12: »titlen må ikke blive delt op i 2 linjer! ALDRIG«); syv lige brede dage inden for kalenderen
   · 1d+9 og 3b: storyens titel er skabelonens navn, ingen status, kun antallet (»1 story«, »3 stories«, »8 stories«; en tom serie viser intet)
   · 6b: forslaget er stiplet 1,5 px #686868 (6/4) uden fyld og skygge · 7: storyen har sin lyse flade #F4F7FA med grå kant #DEDEDE, kan skelnes fra hvid og fra baggrunden, tekstkontrast ≥ 4,5
   · forslag → opslag: når forslaget godkendes (status Planlagt), bliver flisen et hvidt opslag med »OPSLAG · Annette«
   Telefon (390; dagsrækkerne i Kalenderen og uge 53 → uge 1): samme etiket, storyens titel og antal uden status, appens eget story-symbol (TOEM_IK.story, ikke den stiplede cirkel),
   storyens lyse flade med grå kant og skygge og hvidt ikonfelt, forslaget stiplet uden fyld og skygge med hvidt ikonfelt og kant #DEDEDE, rækkerne lige høje og lige brede, titlen på én linje.
   TITELKLIP (Chef 29/12): lange titler på opslag, forslag og story klippes med »…« uden mellemrum før. Fjorten dage og dagsvisningen måles også (1024, 1200, 1440).
   Faldt på live 98562304 (udgave 4046), består på grenen kalfliser. */
var symFra = function (sv) { var u = sv && sv.children.length === 1 && sv.querySelector(":scope > use"); if (!u) return sv; var id = String(u.getAttribute("href") || u.getAttribute("xlink:href") || "").replace(/^#/, ""), s = id && document.getElementById(id); return (s && s.tagName.toLowerCase() === "symbol" && s.getAttribute("viewBox") === sv.getAttribute("viewBox")) ? s : sv; };   /* KALFL-SKIFT 31/12: et fælles <symbol> via <use> tjekkes på symbolets egen tegning — samme krav (samme elementer og attributter som TOEM_IK.story, samme viewBox) */ 

setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900;
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var linjer = function (e) { var r = document.createRange(); r.selectNodeContents(e); var tops = []; [].forEach.call(r.getClientRects(), function (q) { if (q.width > 0.5 && !tops.some(function (t) { return Math.abs(t - q.top) < 3; })) tops.push(q.top); }); return tops.length; };
  var enLinje = function (e, hvad) { if (!e) { tjek(false, hvad + ": findes ikke"); return; } var lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.4; tjek(linjer(e) === 1 && e.getBoundingClientRect().height <= lh + 1, hvad + ": står på " + linjer(e) + " linjer (" + Math.round(e.getBoundingClientRect().height) + " px) — skal være én linje"); if (e.scrollWidth > e.clientWidth + 1) tjek(getComputedStyle(e).textOverflow === "ellipsis", hvad + ": er for lang, men slutter ikke med »…«"); };
  var rgb = function (c) { var m = String(c || "").match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(",").map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  var lum = function (c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  var kontrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var afstand = function (a, b) { return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b); };
  var bagved = function (e) { var p = e.parentElement; while (p) { var c = rgb(getComputedStyle(p).backgroundColor); if (c && c.a > 0.5) return c; p = p.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  var hel = function (e) { return e ? ren(e.getAttribute("data-hel") || e.textContent) : ""; };
  /* TITELKLIP (Chef 29/12): en klippet titel slutter med et tegn og »…«, aldrig mellemrum før »…«, er begyndelsen af titlen, og CSS skærer intet af */
  var klip = function (e, hvad) { if (!e) return; var vis = e.textContent, h = hel(e); tjek(!/\s…$/.test(vis), hvad + ": mellemrum før »…« (»" + vis.slice(-16) + "«)"); tjek(e.scrollWidth <= e.clientWidth + 1, hvad + ": teksten skæres af CSS (" + e.scrollWidth + " > " + e.clientWidth + "), ikke ved et helt tegn"); if (/…$/.test(vis)) tjek(h.indexOf(vis.slice(0, -1)) === 0, hvad + ": den klippede tekst »" + vis + "« er ikke begyndelsen af »" + h.slice(0, 40) + "«"); return /…$/.test(vis); };
  var klippet = {};
  var stiplet = function (cs) { var bi = decodeURIComponent(cs.backgroundImage || ""); return /stroke-dasharray='6 4'/.test(bi) && /#686868/i.test(bi) && /stroke-width='3'/.test(bi); };
  var tomFlade = function (cs) { var c = rgb(cs.backgroundColor); return !c || c.a === 0; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    tjek(typeof kalflTil === "function" && kalflTil() === true, "kontakten KALFLISER (kalflTil) findes ikke eller tænder ikke");
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var idag = new Date(); idag.setHours(12, 0, 0, 0); var D = iso(idag);
    var serie = function (k) { var a = []; for (var i = 0; i < k; i++) a.push({ t: "Tekst " + (i + 1), q: "Spørgsmål " + (i + 1) }); a.push({ t: "", q: "", s: ["", ""], m: "" }); return a; };
    var FLANG = "Sådan arbejder vi med farver i butikken, i vinduerne og på hjemmesiden", SLANG = "Spørgsmål og svar fra kunderne i butikken hele ugen";
    var LANG = "3 underholdningsideer til julens fest med hele familien, naboerne og kollegerne fra kontoret";
    var DATA = [
      { id: "kfl-o1", titel: "Bag kulissen i køkkenet", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } },
      { id: "kfl-o2", titel: LANG, type: "Karrusel", format: "Karrusel", status: "Brief i gang", soejle: "1A", dato: D, brief: { format: "Karrusel", hvemPerson: "Annette · Ida · Line · Mads" } },
      { id: "kfl-f1", titel: FLANG, type: "Reel", format: "Reel", status: "Klar til godkendelse", soejle: "2A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } },
      { id: "kfl-s3", titel: "Story 1", type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: serie(3) } },
      { id: "kfl-s1", titel: "Story 2", type: "Story", format: "Story", status: "Klar til post", dato: D, brief: { hvemPerson: "Annette", storytype: "Check-in", storyserie: serie(1) } },
      { id: "kfl-s8", titel: "Story 3", type: "Story", format: "Story", status: "Idé", dato: D, brief: { hvemPerson: "Annette", storytype: SLANG, storyserie: serie(8) } },
      { id: "kfl-s0", titel: "Min egen story", type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Annette", storyserie: [{ t: "", q: "", s: ["", ""], m: "" }] } }];
    [].push.apply(IDEER, DATA);
    var FORV = {   /* titel → etiket, statuslinje (null = ingen), slags */
      "Bag kulissen i køkkenet": ["Opslag · Annette", "Planlagt", "opslag"],
      [LANG]: ["Opslag · Annette, Ida, Line og Mads", "Brief i gang", "opslag"],
      [FLANG]: ["Opslag", "Forslag", "forslag"],
      "Opbygning til deling": ["Story · Annette", "3 stories", "story"],
      "Daglig check-in": ["Story · Annette", "1 story", "story"],
      [SLANG]: ["Story · Annette", "8 stories", "story"],
      "Min egen story": ["Story · Annette", null, "story"] };
    var TIT = Object.keys(FORV);
    var STATUSORD = /^(Planlagt|Brief i gang|Ikke startet|Klar til post|Idé|Postet|Målt|Forslag)\b/;
    showTab(8); await V(1500);
    if (PC) {
      var visOrig = typeof CAL_VISNING !== "undefined" ? CAL_VISNING : "uge";
      try { calUgeStart = (function () { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; })(); } catch (e) {}
      try { calVisning("uge"); } catch (e) {} await V(1200);
      var fliser = function () { var ud = {}; [].forEach.call(document.querySelectorAll("#screen8 .uge-op"), function (x) { if (!synlig(x)) return; var t = x.querySelector(".t"); var z = hel(t); if (FORV[z] && !ud[z]) ud[z] = x; }); return ud; };
      var tjekFlise = function (x, tit, hvor) {
        var f = FORV[tit], et = x.querySelector(".uge-et"), t = x.querySelector(".t"), cs = getComputedStyle(x);
        tjek(!!et && synlig(et) && ren(et.textContent) === f[0], "»" + tit.slice(0, 30) + "« (" + hvor + "): etiketten over titlen er »" + (et ? ren(et.textContent) : "ingen") + "« (skal være »" + f[0] + "«, personen, ikke formatet)");
        if (et) { var v = et.querySelector(".uge-et-v"); tjek(!!v && getComputedStyle(v).textTransform === "uppercase" && getComputedStyle(et).textTransform !== "uppercase", "»" + tit.slice(0, 30) + "« (" + hvor + "): typen står ikke i versaler med navnet almindeligt (»OPSLAG · Ida«)"); enLinje(et, "»" + tit.slice(0, 30) + "« (" + hvor + ") etiketten"); if (t) tjek(et.getBoundingClientRect().bottom <= t.getBoundingClientRect().top + 1, "»" + tit.slice(0, 30) + "« (" + hvor + "): etiketten står ikke over titlen"); }
        enLinje(t, "»" + tit.slice(0, 30) + "« (" + hvor + ") titlen"); if (klip(t, "»" + tit.slice(0, 30) + "« (" + hvor + ") titlen")) klippet[f[2]] = 1;
        var under = t ? [].filter.call(x.children, function (c) { return c !== et && c !== t && synlig(c) && !c.querySelector(".uge-chip") && (t.compareDocumentPosition(c) & 4); }).map(function (c) { return ren(c.textContent); }) : [];
        if (f[1] === null) tjek(under.length === 0, "»" + tit + "« (" + hvor + "): en tom story viser »" + under.join(" | ") + "« (skal vise intet)");
        else tjek(under[0] === f[1], "»" + tit.slice(0, 30) + "« (" + hvor + "): linjen under titlen er »" + (under[0] || "ingen") + "« (skal være »" + f[1] + "«)");
        if (f[2] === "story") { tjek(!under.some(function (u) { return STATUSORD.test(u) || / · /.test(u); }), "»" + tit + "« (" + hvor + "): storyen viser status (Ida 22/12: »der skal ikke status på story...«): " + under.join(" | ")); tjek(![].some.call(x.querySelectorAll(".uge-chip"), synlig), "»" + tit + "« (" + hvor + "): storyen har en chip"); }
        if (f[2] === "opslag") tjek(!/Reel|Karrusel/.test(ren(x.textContent).replace(tit, "")), "»" + tit.slice(0, 30) + "« (" + hvor + "): formatet står stadig i flisen");
        if (f[2] === "forslag") tjek(tomFlade(cs) && cs.boxShadow === "none" && stiplet(cs), "»" + tit + "« (" + hvor + "): forslaget er ikke stiplet 1,5 px #686868 (6/4) uden fyld og skygge (" + cs.backgroundColor + " · " + cs.boxShadow.slice(0, 30) + ")");
        else if (f[2] === "story") { var bg = rgb(cs.backgroundColor), bv = bagved(x), tc = rgb(getComputedStyle(t).color), ec = et ? rgb(getComputedStyle(et).color) : null;
          tjek(cs.backgroundColor === "rgb(244, 247, 250)" && cs.borderTopColor === "rgb(222, 222, 222)" && cs.borderTopWidth === "1px", "»" + tit + "« (" + hvor + "): storyflisen er ikke #F4F7FA med grå kant 1 px #DEDEDE (" + cs.backgroundColor + " · " + cs.borderTopWidth + " " + cs.borderTopColor + ")");
          if (bg) { tjek(afstand(bg, { r: 255, g: 255, b: 255 }) >= 20, "»" + tit + "« (" + hvor + "): storyens flade kan ikke skelnes fra hvid"); tjek(afstand(bg, bv) >= 8, "»" + tit + "« (" + hvor + "): storyens flade kan ikke skelnes fra baggrunden bag den (rgb " + [bv.r, bv.g, bv.b].join(",") + ")"); if (tc) tjek(kontrast(tc, bg) >= 4.5, "»" + tit + "« (" + hvor + "): titlens kontrast på storyens flade er " + kontrast(tc, bg).toFixed(2) + " (skal være ≥ 4,5)"); if (ec) tjek(kontrast(ec, bg) >= 4.5, "»" + tit + "« (" + hvor + "): etikettens kontrast på storyens flade er " + kontrast(ec, bg).toFixed(2) + " (skal være ≥ 4,5)"); } }
        else tjek(cs.backgroundColor === "rgb(255, 255, 255)" && !stiplet(cs), "»" + tit.slice(0, 30) + "« (" + hvor + "): opslaget er ikke hvidt (" + cs.backgroundColor + ")");
        var q = x.getBoundingClientRect(), d = x.closest(".uge-dag"); if (d) { var dq = d.getBoundingClientRect(); tjek(q.left >= dq.left - 0.5 && q.right <= dq.right + 0.5, "»" + tit.slice(0, 30) + "« (" + hvor + "): flisen står ud over dagen"); }
      };
      var fl = fliser();
      tjek(Object.keys(fl).length === TIT.length, "computerens uge viser " + Object.keys(fl).length + " af de " + TIT.length + " fliser (" + Object.keys(fl).join(" | ").slice(0, 200) + ")");
      Object.keys(fl).forEach(function (tit) { tjekFlise(fl[tit], tit, "uge " + W); });
      var hk = [fl["Bag kulissen i køkkenet"], fl[LANG]]; if (hk[0] && hk[1]) tjek(Math.abs(hk[0].getBoundingClientRect().height - hk[1].getBoundingClientRect().height) <= 1, "den lange titel gør flisen højere (" + Math.round(hk[1].getBoundingClientRect().height) + " mod " + Math.round(hk[0].getBoundingClientRect().height) + ") — titlen skal stå på én linje");
      var dagLige = function (hvor) { var dg = [].filter.call(document.querySelectorAll("#screen8 .uge-dag"), synlig), gr = [].find.call(document.querySelectorAll("#screen8 .uge-grid"), synlig); if (!dg.length || !gr) { tjek(false, hvor + ": ingen dage fundet"); return; } var bb = dg.map(function (d) { return d.getBoundingClientRect().width; }), gq = gr.getBoundingClientRect(); tjek(Math.max.apply(null, bb) - Math.min.apply(null, bb) <= 2, hvor + ": dagene er ikke lige brede (" + bb.map(Math.round).join(", ") + ")"); tjek(Math.max.apply(null, dg.map(function (d) { return d.getBoundingClientRect().right; })) <= gq.right + 1 && gr.scrollWidth <= gr.clientWidth + 1, hvor + ": ugen går ud over kalenderens kant"); };
      dagLige("uge " + W);
      /* MÅNEDEN tegnes af samme motor */
      try { calVisning("maaned"); } catch (e) {} await V(1200);
      var mi = fliser(); tjek(Object.keys(mi).length === TIT.length, "månedens kalender viser " + Object.keys(mi).length + " af de " + TIT.length + " fliser");
      Object.keys(mi).forEach(function (tit) { var x = mi[tit]; enLinje(x.querySelector(".t"), "»" + tit.slice(0, 30) + "« (måned " + W + ") titlen"); var et = x.querySelector(".uge-et"); tjek(!!et && ren(et.textContent) === FORV[tit][0], "»" + tit.slice(0, 30) + "« (måned " + W + "): etiketten er »" + (et ? ren(et.textContent) : "ingen") + "«"); });
      /* FJORTEN DAGE og DAGSVISNINGEN (Chef 29/12: mål det, der ikke var målt) */
      for (var vv of ["fjorten", "dag"]) { try { calUgeStart = (function () { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; })(); calVisning(vv); } catch (e) {} await V(1200);
        var fv = fliser(); tjek(Object.keys(fv).length === TIT.length, vv + " " + W + ": kalenderen viser " + Object.keys(fv).length + " af de " + TIT.length + " fliser");
        Object.keys(fv).forEach(function (tit) { tjekFlise(fv[tit], tit, vv + " " + W); }); }
      /* UGE 53 → UGE 1: 28/12 2026 er uge 53; næste uge (4/1 2027) tegnes med samme fliser */
      IDEER.push({ id: "kfl-n1", titel: "Nytårsopslag i uge 1", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: "2027-01-05", brief: { format: "Reel", hvemPerson: "Annette" } },
        { id: "kfl-n2", titel: "Story 9", type: "Story", format: "Story", status: "Planlagt", dato: "2027-01-06", brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: serie(3) } });
      FORV["Nytårsopslag i uge 1"] = ["Opslag · Annette", "Planlagt", "opslag"];
      try { calVisning("uge"); calUgeStart = new Date(2026, 11, 28); renderCalendar(); } catch (e) {} await V(900);
      try { nextMonth(); } catch (e) {} await V(1200);
      var nu = [].filter.call(document.querySelectorAll("#screen8 .uge-op"), synlig), ny = nu.find(function (x) { return hel(x.querySelector(".t")) === "Nytårsopslag i uge 1"; }), nys = nu.find(function (x) { return hel(x.querySelector(".t")) === "Opbygning til deling"; });
      tjek(!!ny && !!nys, "uge 53 → uge 1: næste uge viser ikke opslaget og storyen (" + nu.length + " fliser)");
      if (ny) tjekFlise(ny, "Nytårsopslag i uge 1", "uge 1 " + W); if (nys) tjekFlise(nys, "Opbygning til deling", "uge 1 " + W);
      dagLige("uge 1 " + W);
      /* FORSLAG → OPSLAG: forslaget godkendes */
      try { calUgeStart = (function () { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; })(); } catch (e) {}
      var it = IDEER.find(function (i) { return i.id === "kfl-f1"; }); it.status = "Planlagt"; FORV[FLANG] = ["Opslag · Annette", "Planlagt", "opslag"];
      try { renderCalendar(); } catch (e) {} await V(1000);
      var go = fliser()[FLANG]; tjek(!!go, "forslag → opslag: flisen findes ikke efter godkendelsen"); if (go) { tjekFlise(go, FLANG, "godkendt " + W); tjek(!/kalfl-venter|uge-venter/.test(go.className), "forslag → opslag: flisen er stadig et forslag"); }
      try { calVisning(visOrig); } catch (e) {}
    } else {
      try { HU_OFF = 0; } catch (e) {} try { KN_VALGT = null; } catch (e) {}
      try { kalNyOmtegn(); } catch (e) {} await V(900);
      var kal = document.getElementById("kalUgeTlf");
      tjek(!!kal, "telefonens kalender (#kalUgeTlf) findes ikke");
      var raekker = function () { var ud = {}; [].forEach.call(kal ? kal.querySelectorAll(".hf-rk") : [], function (x) { if (!synlig(x)) return; var b = x.querySelector(".hf-rt b"); var z = hel(b); if (FORV[z] && !ud[z]) ud[z] = x; }); return ud; };
      var tjekRk = function (x, tit, hvor) {
        var f = FORV[tit], et = x.querySelector(".hf-et"), b = x.querySelector(".hf-rt b"), stl = x.querySelector(".hf-rt > .hf-stl"), sy = x.querySelector(".hf-sym"), sv = sy && sy.querySelector("svg"), cs = getComputedStyle(x), sys = sy ? getComputedStyle(sy) : null;
        tjek(!!et && synlig(et) && ren(et.textContent) === f[0], "»" + tit.slice(0, 30) + "« (" + hvor + "): etiketten er »" + (et ? ren(et.textContent) : "ingen") + "« (skal være »" + f[0] + "«)");
        if (et && b) tjek(et.getBoundingClientRect().bottom <= b.getBoundingClientRect().top + 1, "»" + tit.slice(0, 30) + "« (" + hvor + "): etiketten står ikke over titlen");
        enLinje(b, "»" + tit.slice(0, 30) + "« (" + hvor + ") titlen"); if (klip(b, "»" + tit.slice(0, 30) + "« (" + hvor + ") titlen")) klippet[f[2]] = 1;
        var st = stl && synlig(stl) ? ren(stl.textContent) : null;
        tjek(st === f[1], "»" + tit.slice(0, 30) + "« (" + hvor + "): linjen under titlen er »" + (st || "ingen") + "« (skal være »" + (f[1] || "ingen") + "«)");
        if (f[2] === "story") {
          tjek(!st || !STATUSORD.test(st), "»" + tit + "« (" + hvor + "): storyen viser status (Ida 22/12: »der skal ikke status på story...«)");
          tjek(!!sv && !symFra(sv).querySelector("[stroke-dasharray]") && !!symFra(sv).querySelector("rect[x='7'][y='3'][width='10'][height='18']"), "»" + tit + "« (" + hvor + "): storyen har ikke appens story-symbol fra »Nyt opslag« (TOEM_IK.story)");
          var bg = rgb(cs.backgroundColor), bv = bagved(x), tc = b ? rgb(getComputedStyle(b).color) : null;
          tjek(cs.backgroundColor === "rgb(244, 247, 250)" && cs.borderTopColor === "rgb(222, 222, 222)" && cs.borderTopWidth === "1px" && cs.boxShadow !== "none", "»" + tit + "« (" + hvor + "): storyrækken er ikke #F4F7FA med grå kant 1 px #DEDEDE og skygge (" + cs.backgroundColor + " · " + cs.borderTopColor + ")");
          tjek(!!sys && sys.backgroundColor === "rgb(255, 255, 255)", "»" + tit + "« (" + hvor + "): storyens ikonfelt er ikke hvidt");
          if (bg) { tjek(afstand(bg, { r: 255, g: 255, b: 255 }) >= 20, "»" + tit + "« (" + hvor + "): storyens flade kan ikke skelnes fra hvid"); tjek(afstand(bg, bv) >= 8, "»" + tit + "« (" + hvor + "): storyens flade kan ikke skelnes fra baggrunden bag den (rgb " + [bv.r, bv.g, bv.b].join(",") + ")"); if (tc) tjek(kontrast(tc, bg) >= 4.5, "»" + tit + "« (" + hvor + "): titlens kontrast på storyens flade er " + kontrast(tc, bg).toFixed(2)); if (stl && synlig(stl)) tjek(kontrast(rgb(getComputedStyle(stl).color), bg) >= 4.5, "»" + tit + "« (" + hvor + "): antallets kontrast på storyens flade er " + kontrast(rgb(getComputedStyle(stl).color), bg).toFixed(2)); }
          tjek(![].some.call(x.querySelectorAll(".hf-ch"), synlig), "»" + tit + "« (" + hvor + "): storyen har en chip");
        } else if (f[2] === "forslag") {
          tjek(tomFlade(cs) && cs.boxShadow === "none" && stiplet(cs), "»" + tit + "« (" + hvor + "): forslagsrækken er ikke stiplet 1,5 px #686868 (6/4) uden fyld og skygge (" + cs.backgroundColor + " · " + cs.boxShadow.slice(0, 30) + ")");
          tjek(!!sys && sys.backgroundColor === "rgb(255, 255, 255)" && sys.boxShadow === "none" && sys.borderTopColor === "rgb(222, 222, 222)", "»" + tit + "« (" + hvor + "): forslagets ikonfelt er ikke hvidt med kant #DEDEDE uden skygge");
        } else tjek(cs.backgroundColor === "rgb(255, 255, 255)" && cs.boxShadow !== "none" && !stiplet(cs), "»" + tit.slice(0, 30) + "« (" + hvor + "): opslaget er ikke hvidt med skygge (" + cs.backgroundColor + ")");
        var q = x.getBoundingClientRect(); tjek(q.left >= -0.5 && q.right <= document.documentElement.clientWidth + 0.5, "»" + tit.slice(0, 30) + "« (" + hvor + "): rækken står ud over skærmkanten");
      };
      var rk = raekker();
      tjek(Object.keys(rk).length === TIT.length, "telefonens kalender viser " + Object.keys(rk).length + " af de " + TIT.length + " rækker (" + Object.keys(rk).join(" | ").slice(0, 200) + ")");
      Object.keys(rk).forEach(function (tit) { tjekRk(rk[tit], tit, "telefon " + W); });
      var hh = Object.keys(rk).map(function (k) { return rk[k].getBoundingClientRect(); });
      ["opslag", "story"].forEach(function (sl) { var g = Object.keys(rk).filter(function (k) { return FORV[k][2] === sl; }).map(function (k) { return rk[k].getBoundingClientRect().height; }); if (g.length > 1) tjek(Math.max.apply(null, g) - Math.min.apply(null, g) <= 1, "telefon: " + sl + "-rækkerne er ikke lige høje (" + g.map(Math.round).join(", ") + ") — en lang titel eller fire personer må aldrig gøre rækken højere"); });
      if (hh.length > 1) { tjek(Math.max.apply(null, hh.map(function (q) { return q.width; })) - Math.min.apply(null, hh.map(function (q) { return q.width; })) <= 1, "telefon: rækkerne er ikke lige brede (" + hh.map(function (q) { return Math.round(q.width); }).join(", ") + ")"); }
      /* UGE 53 → UGE 1 */
      IDEER.push({ id: "kfl-n1", titel: "Nytårsopslag i uge 1", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: "2027-01-05", brief: { format: "Reel", hvemPerson: "Annette" } },
        { id: "kfl-n2", titel: "Story 9", type: "Story", format: "Story", status: "Planlagt", dato: "2027-01-06", brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: serie(3) } });
      FORV["Nytårsopslag i uge 1"] = ["Opslag · Annette", "Planlagt", "opslag"];
      var m0 = energidaUgeMandag(new Date()); m0.setHours(12, 0, 0, 0); var u53 = new Date(2026, 11, 28, 12);
      try { HU_OFF = Math.round((u53 - m0) / (7 * 864e5)); KN_VALGT = null; kalNyUge(1); kalNyOmtegn(); } catch (e) {} await V(1000);
      var r1 = raekker(); tjek(!!r1["Nytårsopslag i uge 1"] && !!r1["Opbygning til deling"], "uge 53 → uge 1: telefonens næste uge viser ikke opslaget og storyen");
      if (r1["Nytårsopslag i uge 1"]) tjekRk(r1["Nytårsopslag i uge 1"], "Nytårsopslag i uge 1", "uge 1 telefon"); if (r1["Opbygning til deling"]) tjekRk(r1["Opbygning til deling"], "Opbygning til deling", "uge 1 telefon");
      /* FORSLAG → OPSLAG */
      try { HU_OFF = 0; KN_VALGT = null; } catch (e) {}
      var it2 = IDEER.find(function (i) { return i.id === "kfl-f1"; }); it2.status = "Planlagt"; FORV[FLANG] = ["Opslag · Annette", "Planlagt", "opslag"];
      try { kalNyOmtegn(); } catch (e) {} await V(900);
      var g2 = raekker()[FLANG]; tjek(!!g2, "forslag → opslag: rækken findes ikke efter godkendelsen (telefon)"); if (g2) { tjekRk(g2, FLANG, "godkendt telefon"); tjek(!/kalfl-venter/.test(g2.className), "forslag → opslag: rækken er stadig et forslag (telefon)"); }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  ["opslag", "forslag", "story"].forEach(function (k) { tjek(!!klippet[k], innerWidth + ": ingen " + k + "-titel blev klippet med »…« — titelklippet er ikke prøvet på alle tre fliseformer"); });
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALUDGAVE1 FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALUDGAVE1 FEJLET " + fejl.length + " " + innerWidth : "SELE KALUDGAVE1 OK " + innerWidth + ": " + n + " tjek — »OPSLAG · person« over titlen på én linje, storyen med skabelonens navn og antal uden status, story #F4F7FA, forslag stiplet #686868");
}, 3000);
