/* v3450 · RUNDVISNINGEN HAR ÉN FLISE, ÉN STØRRELSE OG EN VEJ UD (Ida 23/11: »man kan på ingen måde afslutte rundvisningen!« · »så bliver den røde flise større??? og når man klikker mellem rundvisningen, ser man den mørkerøde boks under???? alt det her hak skal væk!!!«).
   1) Flisens boks (plads, bredde, højde) er den samme på velkomsten og alle trin. 2) Der er aldrig mere end én synlig flise, og intet trin er klippet. 3) Fra trin 1 afslutter ét klik på »Spring over« rundvisningen: laget er væk, flisen er væk, og mærket er sat.
   4) Knappen »Spring over« rammes af et tryk. Køres af koer.sh som kunde på 390 og 1440; kunden gøres til YOU GOT THIS-kunde i proben (ygtHold), ingen data ændres (mærket nulstilles bagefter). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, nf = 0;
  var synlige = function () { return [].filter.call(document.querySelectorAll(".tfl"), function (e) { var q = e.getBoundingClientRect(), c = getComputedStyle(e); return q.height > 0 && c.visibility !== "hidden" && c.display !== "none"; }); };
  var boks = function (e) { var q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top + scrollY), Math.round(q.width), Math.round(q.height)].join(","); };

  /* INGEN RAMME OM DET FREMHÆVEDE (Ida 15/12: »ikke den der grimme ramme omkring!«; Le Chef): har delen sin egen flade (baggrund eller kant), er hullet præcis den flade — delens hjørner ±2 px, højst 2 px luft, holdt 6 px inde — så ingen hvid side bagved ses uden for delens kasse.
     Har delen ingen flade, er der intet hul (ellers ses sidens hvide baggrund som en kasse); delen selv står lyst op over laget med sine egne farver og uden baggrund. */
  var formTjek = function (o, maal, tr, T) {
    var gennemsigtig = function (v) { return !v || v === "transparent" || /rgba\([^)]*,\s*0\)$/.test(v); };
    var har = function (x) { var c = getComputedStyle(x); return !gennemsigtig(c.backgroundColor) || ((parseFloat(c.borderTopWidth) || 0) > 0 && !gennemsigtig(c.borderTopColor)); };
    var q = maal.getBoundingClientRect(), fl = har(maal) ? maal : [].find.call(maal.querySelectorAll("*"), function (x) { var b = x.getBoundingClientRect(); return Math.abs(b.left - q.left) <= 2 && Math.abs(b.top - q.top) <= 2 && Math.abs(b.right - q.right) <= 2 && Math.abs(b.bottom - q.bottom) <= 2 && har(x); });
    var ob = o.getBoundingClientRect(), Wr = ob.width, Hr = ob.height, h = o.querySelector("mask rect:nth-child(2)");
    var hf = h ? { x: +h.getAttribute("x"), y: +h.getAttribute("y"), w: +h.getAttribute("width"), h: +h.getAttribute("height"), rx: +h.getAttribute("rx") } : null;
    if (fl) {
      var b = fl.getBoundingClientRect(), L = b.left - ob.left, Tt = b.top - ob.top, R = b.right - ob.left, B = b.bottom - ob.top;
      var v = getComputedStyle(fl).borderTopLeftRadius || "0", n = parseFloat(v) || 0, rad = Math.min(/%/.test(v) ? n / 100 * Math.min(b.width, b.height) : n, b.width / 2, b.height / 2);
      T(!!hf, tr + "delen har sin egen flade, men der er intet hul i laget");
      if (!hf) return;
      var ex = [Math.max(6, L), Math.max(6, Tt), Math.min(Wr - 6, R), Math.min(Hr - 6, B)], hx = [hf.x, hf.y, hf.x + hf.w, hf.y + hf.h];
      T(hx.every(function (z, i) { return Math.abs(z - ex[i]) <= 2; }), tr + "hullet følger ikke delens flade (hul " + hx.map(Math.round).join(",") + ", fladen " + [L, Tt, R, B].map(Math.round).join(",") + ") — luft eller ramme om delen");
      T(hx[0] >= L - 2 && hx[1] >= Tt - 2 && hx[2] <= R + 2 && hx[3] <= B + 2, tr + "hullet går mere end 2 px uden for delens kasse — sidens hvide baggrund ses som en ramme");
      T(Math.abs(hf.rx - Math.min(rad, hf.w / 2, hf.h / 2)) <= 2, tr + "hullets hjørner (" + Math.round(hf.rx) + " px) er ikke delens (" + Math.round(rad) + " px)");
      T(hx[0] >= 5.5 && hx[1] >= 5.5 && hx[2] <= Wr - 5.5 && hx[3] <= Hr - 5.5, tr + "hullet står ikke mindst 6 px inden for skærmen");
    } else {
      T(!hf, tr + "delen har ingen egen flade, men laget har et hul (" + (hf ? [hf.x, hf.y, hf.w, hf.h].map(Math.round).join(",") : "") + ") — sidens hvide baggrund ses som en kasse");
      var ly = o.querySelector(".tur-lys");
      T(!!ly, tr + "delen er ikke lyst op over laget");
      if (!ly) return;
      var lb = ly.getBoundingClientRect(), c = getComputedStyle(ly);
      T(Math.abs(lb.left - q.left) <= 2 && Math.abs(lb.top - q.top) <= 2 && Math.abs(lb.width - q.width) <= 2 && Math.abs(lb.height - q.height) <= 2, tr + "det lyse står ikke præcis på delen");
      T(gennemsigtig(c.backgroundColor) && c.boxShadow === "none" && (parseFloat(c.borderTopWidth) || 0) === 0, tr + "det lyse har en flade, kant eller skygge om delen");
      var hvid = function (v) { return /^rgba?\(255, 255, 255/.test(v); };
      T([ly].concat([].slice.call(ly.querySelectorAll("*"))).every(function (x) { var k = getComputedStyle(x); if (x.closest("svg")) return (k.stroke === "none" || hvid(k.stroke)) && (k.fill === "none" || hvid(k.fill) || x.tagName.toLowerCase() === "svg"); return hvid(k.color) && hvid(k.webkitTextFillColor || k.color) && k.opacity === "1"; }), tr + "delen er ikke lyst op (tekst og ikon skal stå hvide på laget)");
      T((ly.textContent || "").replace(/\s+/g, " ").trim() === (maal.textContent || "").replace(/\s+/g, " ").trim() && ly.querySelectorAll("svg").length === maal.querySelectorAll("svg").length, tr + "det lyse viser ikke delens egen tekst og ikon");
    }
  };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var glYgt = window.ygtHold, glSet = window.__TUR_SET, glLs = null; try { glLs = localStorage.getItem(nsKey("tur_set")); } catch (e) {}
    var glUpd = sb.auth.updateUser; sb.auth.updateUser = function () { return Promise.resolve({ data: {}, error: null }); };
    window.ygtHold = function () { return true; }; window.__TUR_SET = false; try { localStorage.removeItem(nsKey("tur_set")); } catch (e) {}
    /* FASTE RULLEBJÆLKER (16/12, samme fejl som FORLOEBTUR på GitHub 3734): på Windows og Linux fylder rullebjælken 15 px, og html har scrollbar-gutter:stable (og overflow-y:scroll i dash-mode).
       Mac-Chrome tegner den oven i siden. På computeren lægges en fast rullebjælke på 15 px: det mørke lag skal fylde hele vinduet ved hvert trin, også hjørnet nederst til højre. */
    var rbSim = null; if (innerWidth >= 900) { rbSim = document.createElement("style"); rbSim.id = "probeFasteRullebjaelker"; rbSim.textContent = "html{overflow-y:scroll}::-webkit-scrollbar{width:15px;height:15px;background:#EEEEEE}::-webkit-scrollbar-thumb{background:#999999}"; document.head.appendChild(rbSim); await V(150);
      var rbT = document.createElement("div"); rbT.style.cssText = "position:absolute;left:-999px;top:0;width:100px;height:50px;overflow:scroll"; document.body.appendChild(rbT); var rbB = rbT.offsetWidth - rbT.clientWidth; rbT.remove();
      if (rbB !== 15) fejl.push("prøven fik ingen fast rullebjælke (" + rbB + " px) — den måler ikke det, den skal"); }
    TUR_FL_FORCE = true; TUR_FL_I = 0; window.__TUR_FL_BOKS = null; showTab(3); await V(900); turStartKortTegn(); await V(500);
    var v = synlige(); if (v.length !== 1) fejl.push("velkomsten: " + v.length + " synlige fliser (skal 1)"); else {
      var b0 = boks(v[0]), S = turFlStops();
      for (var i = 1; i < S.length; i++) { turFl(i); await V(120); var l = synlige(); n++;
        if (l.length !== 1) { fejl.push("trin " + i + ": " + l.length + " synlige fliser straks efter klikket (skal 1)"); continue; }
        var e = l[0]; if (boks(e) !== b0) fejl.push("trin " + i + " »" + (S[i].t || "") + "«: boks " + boks(e) + " (velkomsten " + b0 + ")");
        if (e.scrollHeight > e.clientHeight + 1) fejl.push("trin " + i + " »" + (S[i].t || "") + "« er klippet (" + e.scrollHeight + " > " + e.clientHeight + ")");
        await V(500); if (synlige().length !== 1) fejl.push("trin " + i + ": " + synlige().length + " synlige fliser efter 0,6 s");
        var lo = document.getElementById("turFlOverlay"); if (lo) { n++; var lr = lo.getBoundingClientRect(), hj = document.elementFromPoint(innerWidth - 3, innerHeight - 3);
          if (Math.abs(lr.left) > 0.5 || Math.abs(lr.top) > 0.5 || Math.abs(lr.width - innerWidth) > 0.5 || Math.abs(lr.height - innerHeight) > 0.5) fejl.push("trin " + i + " »" + (S[i].t || "") + "«: det mørke lag fylder ikke hele vinduet (" + Math.round(lr.width) + "×" + Math.round(lr.height) + " af " + innerWidth + "×" + innerHeight + (rbSim ? ", fast rullebjælke" : "") + ")");
          if (!hj || !lo.contains(hj)) fejl.push("trin " + i + " »" + (S[i].t || "") + "«: laget dækker ikke hjørnet " + (innerWidth - 3) + "," + (innerHeight - 3)); }
        var ov = document.getElementById("turFlOverlay"); if (ov && S[i].m) { var me = null; S[i].m.some(function (q) { me = [].find.call(document.querySelectorAll(q), function (x) { var b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (x.offsetParent !== null || getComputedStyle(x).position === "fixed"); }); return !!me; }); if (me) { nf++; formTjek(ov, me, "trin " + i + " »" + (S[i].t || "") + "«: ", function (ok, t) { if (!ok) fejl.push(t); }); } } }
      turFl(1); await V(700); var sp = [].filter.call(document.querySelectorAll(".tfl-spring, .tfl-spring-l"), function (x) { var c = getComputedStyle(x); return x.getBoundingClientRect().height > 0 && c.visibility !== "hidden" && !x.closest("[style*='visibility: hidden']") && (x.closest("#turFlOverlay") || !document.getElementById("turFlOverlay")); })[0];
      if (!sp) fejl.push("trin 1 har ingen »Spring over«"); else { var q = sp.getBoundingClientRect(), p = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (p !== sp) fejl.push("»Spring over« er dækket af " + (p ? p.tagName.toLowerCase() + "." + String(p.className).slice(0, 30) : "intet"));
        sp.click(); await V(500); n++;
        if (document.getElementById("turFlOverlay")) fejl.push("det mørke lag står stadig efter »Spring over«"); if (synlige().length) fejl.push("rundvisningens flise står stadig efter »Spring over«"); if (!turSet()) fejl.push("rundvisningen er ikke mærket som set efter »Spring over«"); if (document.body.classList.contains("tur-lag")) fejl.push("klassen tur-lag hænger efter »Spring over«"); }
    }
    if (rbSim) { rbSim.remove(); await V(100); }
    window.ygtHold = glYgt; window.__TUR_SET = glSet; try { if (glLs == null) localStorage.removeItem(nsKey("tur_set")); else localStorage.setItem(nsKey("tur_set"), glLs); } catch (e) {} sb.auth.updateUser = glUpd; TUR_FL_FORCE = false; try { turStartKortTegn(); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE TUR FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE TUR FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE TUR OK " + innerWidth + ": rundvisningens flise har samme boks på velkomsten og " + (n - 1) + " trin, " + nf + " fremhævede dele følger deres egen form uden ramme, højst én flise ses, og »Spring over« afslutter med ét klik");
})();
