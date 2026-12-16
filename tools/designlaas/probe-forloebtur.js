/* RUNDVISNINGEN I DEN FØRSTE LEKTION (Ida 15/12 via Le Chef: »Jeg vil jo gerne have, at ligesom i den første rundvisning, at det rundvisningen snakker om, at det også er det, at der bliver fremhævet, så man kan se det …
   jeg gad jo godt, at den der rundvisning faktisk først kom, når man stod inde på sin første lektion og skulle til at i gang. Fordi så kunne den jo pege på tingene rigtigt.«).
   Som YOU GOT THIS-kunde på 390 og 1440, kontakten FORLOEB_TUR_TIL skal stå tændt (Idas »Ja, læg det ud« 15/12):
   - START: kommer først, når Forsidens rundvisning er SLUTTET (»Gå til lektion«) og kunden står i en lektion. Ikke efter »Spring over« midt i Forsidens, ikke på Mit forløb eller Forsiden, ikke i »Se som kunde«.
     Forsidens rundvisning slutter som live: sidste knap »Gå til lektion« åbner lektionen (kursusNaeste), ingen showTab(12).
   - FREMHÆVNINGEN ER FORSIDENS, VÆRDI FOR VÆRDI: Forsidens rundvisning tegnes i samme kørsel, og lagets z-index, placering, SVG, farve, gennemsigtighed og udskæring (6 px luft, hjørner min(14, h/2))
     måles mod rundvisningen i lektionen; flisen er Forsidens røde .tfl (farve, hjørner, luft, skrift, knapper, »Rundvisning x af n«, Tilbage · Spring over · Næste) og har Forsidens bredde.
   - HVERT TRIN FREMHÆVER ET SYNLIGT ELEMENT I LEKTIONEN: Markér som færdig = knappen · Skriv noter = notefeltet med mikrofonen · Gem som favorit = hjertet · Opgaverne = lektionens opgaveknap · sidste = menupunktet
     (Værktøjskassen eller Mine redskaber, som menuen står). Findes delen ikke, er trinnet ikke med. Hullet ligger præcis om delen, delen står helt på skærmen, flisen dækker den ikke, og siden bagved kan ikke trykkes på.
   - Ingen eksempler i flisen (kun tekst og knaprækken).
   - Spring over og Færdig huskes; rundvisningen kommer ikke igen.
   Faldt på 47bfbe5c (rundvisningen startede ved tryk på Forløbet med et ark midt på Mit forløb), består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var lag = function () { return document.getElementById("ftFlow"); };
  var flise = function () { var e = document.querySelector("#ftFlow .tfl"); return e && e.getClientRects().length ? e : null; };
  var ens = function (a, b, hvad) { Object.keys(a).forEach(function (k) { T(String(a[k]) === String(b[k]), hvad + ": " + k + " er " + b[k] + ", Forsidens er " + a[k]); }); };
  var lagMaal = function (o) { var q = getComputedStyle(o), sv = o.querySelector(":scope > svg"), r = sv && sv.querySelector(":scope > rect[mask]"), qs = sv ? getComputedStyle(sv) : {};
    var fy = document.createElement("i"); fy.style.color = (r && r.getAttribute("fill")) || ""; document.body.appendChild(fy); var fill = getComputedStyle(fy).color; fy.remove();
    return { position: q.position, zIndex: q.zIndex, top: q.top, left: q.left, right: q.right, bottom: q.bottom, opacity: q.opacity, filter: q.filter, backdropFilter: q.backdropFilter, backgroundColor: q.backgroundColor,
      svgStil: sv ? sv.getAttribute("style") : "-", svgFilter: qs.filter, svgPos: qs.position, svgW: sv ? Math.round(sv.getBoundingClientRect().width) : 0, svgH: sv ? Math.round(sv.getBoundingClientRect().height) : 0,
      fill: fill, rectOpacity: r ? getComputedStyle(r).opacity : "-" }; };   /* hullet måles af formTjek (delens egen form) */
  var hulMaal = function (o) { var h = o.querySelector("mask rect:nth-child(2)"); return h ? { x: +h.getAttribute("x"), y: +h.getAttribute("y"), w: +h.getAttribute("width"), h: +h.getAttribute("height"), rx: +h.getAttribute("rx") } : null; };
  var hulForv = function (r) { var pad = 6, H = r.height + pad * 2; return { x: Math.max(4, r.left - pad), y: r.top - pad, w: r.width + pad * 2, h: H, rx: Math.min(14, H / 2) }; };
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
  var hulForvFt = function (r) { var pad = 6, x0 = Math.max(6, r.left - pad), y0 = Math.max(6, r.top - pad), x1 = Math.min(innerWidth - 6, r.right + pad), y1 = Math.min(innerHeight - 6, r.bottom + pad); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, rx: Math.min(14, (y1 - y0) / 2) }; };   /* Forsidens udskæring, holdt 6 px inde (Le Chef 15/12) */
  var fliseMaal = function (f) { var q = getComputedStyle(f), b = f.querySelector(".tfl-x b"), x = f.querySelector(".tfl-x"), bl = f.querySelector(".tfl-bar-l"), hk = f.querySelector(".tfl-hk"), qb = b ? getComputedStyle(b) : {}, qx = x ? getComputedStyle(x) : {}, ql = bl ? getComputedStyle(bl) : {}, qh = hk ? getComputedStyle(hk) : {};
    return { bg: q.backgroundColor, farve: q.color, radius: q.borderTopLeftRadius, pad: q.padding, skygge: q.boxShadow, kant: q.borderTopWidth, skrift: q.fontFamily, titelStr: qb.fontSize, titelVgt: qb.fontWeight, tekstStr: qx.fontSize, tekstLh: qx.lineHeight,
      barStr: ql.fontSize, barFarve: ql.color, knapBg: qh.backgroundColor, knapFarve: qh.color, knapH: hk ? Math.round(hk.getBoundingClientRect().height) : 0, knapRadius: qh.borderTopLeftRadius, knapStr: qh.fontSize,
      bredde: Math.round(f.getBoundingClientRect().width) }; };
  var tlbMaal = function (f) { var e = f && f.querySelector(".tfl-tl"); if (!e) return null; var q = getComputedStyle(e); return { bg: q.backgroundColor, farve: q.color, kant: q.borderTopWidth + " " + q.borderTopColor, h: Math.round(e.getBoundingClientRect().height), str: q.fontSize }; };
  var spMaal = function (f) { var e = f && f.querySelector(".tfl-spring-l"); if (!e) return null; var q = getComputedStyle(e); return { farve: q.color, str: q.fontSize, deco: q.textDecorationLine }; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    T(typeof FORLOEB_TUR_TIL !== "undefined", "kontakten FORLOEB_TUR_TIL findes ikke");
    T(typeof FORLOEB_TUR_TIL !== "undefined" && FORLOEB_TUR_TIL === true, "kontakten FORLOEB_TUR_TIL er slukket — Ida sagde »Ja, læg det ud« 15/12, rundvisningen skal være tændt");
    if (typeof FORLOEB_TUR_TIL !== "undefined") FORLOEB_TUR_TIL = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; };
    window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {};
    try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}   /* intet gemmes */
    var nul = function () { window.__FT_SET = false; window.__FT_KLAR = false; try { localStorage.removeItem(nsKey("forloeb_tur_set")); localStorage.removeItem(nsKey("forloeb_tur_klar")); } catch (e) {} try { FT_FORCE = false; FT_I = 0; } catch (e) {} };
    var L1 = (function () { try { return kursusLektionerAktive()[0].id; } catch (e) { return (KURSUS_LEKTIONER[0] || {}).id; } })();
    try { var knl0 = window.kursusNaesteLektion; if (!knl0()) window.kursusNaesteLektion = function () { return (KURSUS_LEKTIONER || []).find(function (x) { return x.id === L1; }) || null; }; } catch (e) {}   /* testkunden har ingen åbne lektioner i YOU GOT THIS-visningen: »Gå til lektion« åbner da den første, som hos en ny kunde */

    /* 0 · MÅLESTOKKEN: Forsidens rundvisning, tegnet i samme kørsel */
    var TL = null, TF = null, TTB = null, TSP = null;
    window.__TUR_SET = false; try { localStorage.removeItem(nsKey("tur_set")); } catch (e) {}
    try { showTab(3); await V(600); TUR_FL_FORCE = true; window.__TUR_FL_LISTE = null; renderHome(); await V(500); turStartKortTegn(); await V(400); } catch (e) {}
    for (var i = 1; i < 6 && !TL; i++) { try { turFl(i); } catch (e) {} await V(1500); var o = document.getElementById("turFlOverlay");
      if (o) { TL = lagMaal(o); var tf = o.querySelector(".tfl"); if (tf) { TF = fliseMaal(tf); TSP = spMaal(tf); }
        var st = turFlStops()[i], me = null; (st.m || []).some(function (s) { me = [].find.call(document.querySelectorAll(s), function (x) { var b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0; }); return !!me; });
        if (me) formTjek(o, me, "målestokken (Forsidens trin " + i + "): ", T);
        try { turFl(i + 1); await V(1500); var o2 = document.getElementById("turFlOverlay"); TTB = tlbMaal(o2 && o2.querySelector(".tfl")); } catch (e) {} } }
    T(!!TL && !!TF, "målestokken: Forsidens rundvisning tegnede intet mørkt lag med flise");
    /* Forsiden i en ramme 8/12 px inde (»Se som kunde«, billedskridtet): det oplyste og hullet står stadig præcis på delen, og flisen står, hvor Forsidens flise står */
    try { var bst0 = document.body.getAttribute("style") || ""; [["width", (W - 16) + "px"], ["height", (innerHeight - 24) + "px"], ["min-height", "0"], ["max-height", (innerHeight - 24) + "px"], ["margin", "12px 8px"], ["position", "relative"], ["overflow", "hidden"], ["transform", "translateZ(0)"]].forEach(function (p) { document.body.style.setProperty(p[0], p[1], "important"); });
      window.scrollTo(0, 0); await V(300); var nR = 0;
      for (var iR = 1; iR < turFlStops().length; iR++) { try { turFl(iR); } catch (e) {} await V(900); var oR = document.getElementById("turFlOverlay"), stR = turFlStops()[iR], meR = null; if (!oR || !stR.m) continue;
        (stR.m || []).some(function (q) { meR = [].find.call(document.querySelectorAll(q), function (x) { var b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (x.offsetParent !== null || getComputedStyle(x).position === "fixed"); }); return !!meR; });
        if (meR) { nR++; formTjek(oR, meR, "Forsiden i en ramme, trin " + iR + " (" + (stR.t || "") + "): ", T); }
        var kR = oR.querySelector(".tfl"), rlR = document.querySelector("#screen3 .tfl:not(#turFlOverlay .tfl)");
        /* PROFILRK (Le Chef 16/12, beslutning 1): Profil-trinnet viser Profil, så Forsidens flise er skjult; i stedet står kopien i rammen over bundmenuen og dækker ingen af de to rækker, trinnet nævner */
        if (kR && stR.profilSide) { var pk = kR.getBoundingClientRect(), pbn = [].find.call(document.querySelectorAll("#bottomNav, .bottom-nav"), function (e) { return e.getBoundingClientRect().height > 0; }), prk = document.getElementById("profRkNotesbog"), pnb = prk && prk.nextElementSibling, pfr = document.body.getBoundingClientRect();
          T(!!prk && pk.left >= pfr.left - 0.5 && pk.right <= pfr.right + 0.5 && (!pbn || pk.bottom <= pbn.getBoundingClientRect().top + 0.5), "Forsiden i en ramme, trin " + iR + " (Profil): flisen står uden for rammen eller ned over bundmenuen");
          T(!!prk && pk.top >= (pnb || prk).getBoundingClientRect().bottom - 0.5 && prk.getBoundingClientRect().top >= pfr.top - 0.5, "Forsiden i en ramme, trin " + iR + " (Profil): »Min notesbog« eller »Mine redskaber« er dækket eller står uden for rammen"); }
        else if (kR && rlR) { var a1 = kR.getBoundingClientRect(), a2 = rlR.getBoundingClientRect(); T(Math.abs(a1.left - a2.left) <= 1 && Math.abs(a1.top - a2.top) <= 1, "Forsiden i en ramme, trin " + iR + ": flisens kopi står ikke over flisen (" + Math.round(a1.left - a2.left) + "/" + Math.round(a1.top - a2.top) + " px forskudt)"); } }
      T(nR > 0, "Forsiden i en ramme: intet trin med en fremhævet del");
      window.__TUR_FL_NU = -1; TUR_FL_FORCE = false; turFlOverlayFjern(); document.body.classList.remove("tur-lag"); document.body.setAttribute("style", bst0); await V(300); } catch (e) { T(false, "Forsiden i en ramme: " + e.message); }
    try { window.__TUR_FL_NU = -1; TUR_FL_FORCE = false; turFlOverlayFjern(); document.body.classList.remove("tur-lag"); } catch (e) {}
    window.__TUR_SET = true;

    /* 1 · KILDEN: én fælles udskæring, Forsiden slutter som live */
    var kSlut = String(window.turFlSlut || ""), kSpring = String(window.turFlSpring || ""), kOv = String(window.turFlOverlay || ""), kFt = String(window.ftTegn || "");
    T(typeof turFlLagSvg === "function" && typeof turFlFremhaev === "function" && /turFlFremhaev\(/.test(kOv) && /turFlFremhaev\(/.test(kFt), "Forsidens lag og rundvisningen i lektionen tegnes ikke af samme funktion (turFlFremhaev)");
    T(/kursusNaeste\(\)/.test(kSlut) && !/showTab\(12\)/.test(kSlut), "Forsidens rundvisning slutter ikke som live (»Gå til lektion« åbner lektionen)");
    T(/ftKlarMarker\(\)/.test(kSlut), "Forsidens slutning åbner ikke for rundvisningen i lektionen");
    T(/ftKlarMarker/.test(kSpring), "»Spring over« i Forsidens rundvisning fjerner rundvisningen i lektionen (Le Chef 16/12, PRIORITET 1: »Spring over« på forsiden springer kun forsidens over — vælter 15/12)");
    T(!/ftTegn/.test(String(window.showTab || "")), "Mit forløb (showTab) starter stadig rundvisningen");

    /* 2 · STARTEN */
    nul(); try { lukLektion(); } catch (e) {}
    try { showTab(12); await V(900); } catch (e) {} T(!lag(), "rundvisningen står på Mit forløb");
    try { showTab(3); await V(600); } catch (e) {} T(!lag(), "rundvisningen står på Forsiden");
    try { visLektion(L1); await V(2200); } catch (e) {} T(!lag(), "rundvisningen kommer i en lektion, før Forsidens rundvisning er sluttet");
    try { lukLektion(); await V(400); } catch (e) {}
    try { turFlSpring(); await V(300); visLektion(L1); await V(2200); } catch (e) {} T(!!flise(), "rundvisningen kommer ikke i den første lektion efter »Spring over« midt i Forsidens rundvisning (Le Chef 16/12: lektionssidens kommer stadig)");
    try { ftLagVaek(); } catch (e) {}
    try { lukLektion(); await V(400); } catch (e) {}
    nul(); try { showTab(3); await V(500); TUR_FL_FORCE = true; renderHome(); await V(400); turFl(1); await V(800); turFlSlut(); } catch (e) { fejl.push("turFlSlut: " + e.message); }
    for (var w = 0; w < 30 && !flise(); w++) await V(250);
    var lv = document.getElementById("lekVis");
    T(!!(lv && lv.classList.contains("on")), "»Gå til lektion« i Forsidens rundvisning åbner ikke lektionen");
    T(!!flise(), "rundvisningen kommer ikke i lektionen, efter Forsidens rundvisning er sluttet");
    try { window.__TUR_FL_SLUTTER = false; } catch (e) {}

    /* 3 · HVERT TRIN */
    var S = []; try { S = ftTrin(); } catch (e) {}
    var titler = S.map(function (s) { return s.t; });
    var tlf = W < 900, menuF = (function () { try { return ftMenu(tlf); } catch (e) { return {}; } })();
    /* LEKTIONSSIDENS RUNDVISNING VISER LEKTIONSSIDEN (Le Chef 16/12, PRIORITET 1 — vælter menutrinnet fra 15/12): intet menupunkt; Forsidens rundvisning viser menuen */
    var forv = ["Markér som færdig", "Skriv noter", "Gem som favorit"].concat((function () { try { return lekTurKnap() ? ["Opgaverne"] : []; } catch (e) { return []; } })());
    void menuF;
    T(S.length > 0 && S.every(function (s, i) { return /Rigtig god fornøjelse/.test(s.x) === (i === S.length - 1); }), "»Rigtig god fornøjelse« står ikke kun på sidste trin");
    T(JSON.stringify(titler) === JSON.stringify(forv), "trinene er " + JSON.stringify(titler) + ", lektionen har delene til " + JSON.stringify(forv));
    var vaelger = { "Markér som færdig": "#lekVis .lk-faerdig", "Skriv noter": "#lekVis .lk-felt-ramme", "Gem som favorit": "#lekVis .lek-fav", "Mine redskaber": '#sideNav [data-k="dmr"], #bn-dmr', "Værktøjskassen": '#sideNav [data-k="d6"], #bn-d6' };
    /* LE CHEFS TRE KRAV (15/12, efter t4-390 og t2-1440): udskæringen = delens kasse (±8 px) med synligt indhold i hullet · arket helt på skærmen · bundmenuen nederst på 390 — målt i lagets egen ramme */
    var nyeTjek = function (o, f, maal, tr) {
      var ob = o.getBoundingClientRect(), Wr = ob.width, Hr = ob.height, q = maal.getBoundingClientRect(), rr = { l: q.left - ob.left, t: q.top - ob.top, r: q.right - ob.left, b: q.bottom - ob.top };
      formTjek(o, maal, tr, T);
      T(rr.t >= -0.5 && rr.b <= Hr + 0.5 && rr.l >= -0.5 && rr.r <= Wr + 0.5, tr + "den fremhævede del står ikke helt på skærmen");
      var fb = f.getBoundingClientRect(), fr = { l: fb.left - ob.left, t: fb.top - ob.top, r: fb.right - ob.left, b: fb.bottom - ob.top };
      T(fr.t >= -0.5 && fr.b <= Hr + 0.5 && fr.l >= -0.5 && fr.r <= Wr + 0.5, tr + "arket står ikke helt inden for skærmen (" + [fr.l, fr.t, fr.r, fr.b].map(Math.round).join(",") + " i " + Math.round(Wr) + "×" + Math.round(Hr) + ")");
      T(fr.r <= rr.l + 0.5 || fr.l >= rr.r - 0.5 || fr.b <= rr.t + 0.5 || fr.t >= rr.b - 0.5, tr + "arket dækker den fremhævede del");
      if (!(maal.closest && maal.closest("#sideNav, #bottomNav, .bottom-nav"))) T(fr.t >= rr.b - 0.5, tr + "arket står ikke under den fremhævede del, så det dækker det, der står over (fx videoen og »Markér som færdig«)");
      if (Wr < 900) { var bn = [].find.call(document.querySelectorAll("#bottomNav, .bottom-nav"), function (e) { return e.getBoundingClientRect().height > 0; }); if (bn) { var bb = bn.getBoundingClientRect().bottom - ob.top; T(Math.abs(bb - Hr) <= 2, tr + "bundmenuen står ikke nederst på skærmen (bund " + Math.round(bb) + ", skærmen " + Math.round(Hr) + ")"); } }
    };
    /* FASTE RULLEBJÆLKER (GitHub 3734 rød, FORLOEBTUR 1440: »laget dækker ikke hjørnet 1437,937«): på Windows og Linux fylder rullebjælken 15 px, og html har scrollbar-gutter:stable
       (og overflow-y:scroll i dash-mode). Mac-Chrome tegner den oven i siden, så fejlen sås kun hos GitHub. På computeren lægges en fast rullebjælke på 15 px under alle trin:
       laget skal stadig fylde hele vinduet, og siden bagved må ikke kunne rulles. Faldt på da755612 (laget 1425×940), består med html:has(body.ft-aaben). */
    var rbSim = null; if (W >= 900) { rbSim = document.createElement("style"); rbSim.id = "probeFasteRullebjaelker"; rbSim.textContent = "html{overflow-y:scroll}::-webkit-scrollbar{width:15px;height:15px;background:#EEEEEE}::-webkit-scrollbar-thumb{background:#999999}"; document.head.appendChild(rbSim); await V(150);
      var rbT = document.createElement("div"); rbT.style.cssText = "position:absolute;left:-999px;top:0;width:100px;height:50px;overflow:scroll"; document.body.appendChild(rbT); var rbB = rbT.offsetWidth - rbT.clientWidth; rbT.remove();
      T(rbB === 15, "prøven fik ingen fast rullebjælke (" + rbB + " px) — den måler ikke det, den skal"); }
    for (var k = 0; k < S.length; k++) {
      try { ftGaa(k); } catch (e) {} await V(350);
      var o = lag(), f = flise(), tr = "trin " + (k + 1) + " (" + S[k].t + "): ";
      T(!!o && !!f, tr + "intet lag med flise"); if (!o || !f) continue;
      var maal = S[k].m(); T(!!maal, tr + "delen findes ikke"); if (!maal) continue;
      if (vaelger[S[k].t]) T(maal.matches(vaelger[S[k].t]), tr + "fremhæver ikke " + vaelger[S[k].t]);
      if (S[k].t === "Skriv noter") T(!!maal.querySelector("#lekNoteMik"), tr + "notefeltet uden mikrofonen");
      if (S[k].t === "Opgaverne") T(maal === lekTurKnap(), tr + "fremhæver ikke lektionens opgaveknap");
      var r = maal.getBoundingClientRect();
      T(r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.width > 0, tr + "delen står ikke helt på skærmen (" + Math.round(r.top) + "–" + Math.round(r.bottom) + ")");
      if (TL) ens(TL, lagMaal(o), tr + "laget");
      var fv = { x: r.left, y: r.top, w: r.width, h: r.height };
      var fm = fliseMaal(f); if (TF) { var a = Object.assign({}, TF), b = Object.assign({}, fm); if (k === S.length - 1) { delete a.titelStr; delete b.titelStr; delete a.tekstStr; delete b.tekstStr; delete a.tekstLh; delete b.tekstLh; T(getComputedStyle(f.querySelector(".tfl-x")).fontSize === "16px", tr + "sidste trin har ikke Forsidens slut-tekst (16 px, .tfl-slut)"); } ens(a, b, tr + "flisen"); }
      if (TSP && k < S.length - 1) ens(TSP, spMaal(f) || {}, tr + "Spring over");
      if (TTB && k > 0) ens(TTB, tlbMaal(f) || {}, tr + "Tilbage");
      T(k === S.length - 1 ? f.classList.contains("tfl-slut") : !f.classList.contains("tfl-slut"), tr + "flisens slut-udgave står forkert");
      var fb = f.getBoundingClientRect();
      T(fb.top >= -0.5 && fb.bottom <= innerHeight + 0.5 && fb.left >= -0.5 && fb.right <= innerWidth + 0.5, tr + "flisen går ud over skærmen");
      T(fb.right <= fv.x + 0.5 || fb.left >= fv.x + fv.w - 0.5 || fb.bottom <= fv.y + 0.5 || fb.top >= fv.y + fv.h - 0.5, tr + "flisen dækker det fremhævede");
      T(!f.querySelector(".ft-demo, .ft-k, .ft-stj, .ft-felt, video, .idag-flise"), tr + "flisen har eksempler (kun tekst og knaprækken)");
      T([].map.call(f.children, function (c) { return c.className; }).join(",") === "tfl-bar,tfl-x,tfl-kn tfl-kn3", tr + "flisen er ikke Forsidens (" + [].map.call(f.children, function (c) { return c.className; }).join(",") + ")");
      T(((f.querySelector(".tfl-bar-l") || {}).textContent || "").trim() === "Rundvisning " + (k + 1) + " af " + S.length, tr + "statuslinjen siger ikke »Rundvisning " + (k + 1) + " af " + S.length + "«");
      var hk = f.querySelector(".tfl-hk"); T(!!hk && hk.textContent.trim() === (k === S.length - 1 ? "Færdig" : "Næste"), tr + "hovedknappen siger ikke »" + (k === S.length - 1 ? "Færdig" : "Næste") + "«");
      T(k > 0 ? !!f.querySelector(".tfl-tl") : !f.querySelector(".tfl-tl"), tr + "Tilbage står forkert");
      T(k < S.length - 1 ? !!f.querySelector(".tfl-spring-l") : !f.querySelector(".tfl-spring-l"), tr + "Spring over står forkert");
      var hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      T(!!hit && o.contains(hit), tr + "det fremhævede kan trykkes på gennem laget (siden bagved er ikke låst)");
      [[2, 2], [innerWidth - 3, innerHeight - 3], [2, innerHeight - 3]].forEach(function (p) { var e = document.elementFromPoint(p[0], p[1]); T(!!e && o.contains(e), tr + "laget dækker ikke hjørnet " + p.join(",")); });
      var lb = o.getBoundingClientRect(); T(Math.abs(lb.left) <= 0.5 && Math.abs(lb.top) <= 0.5 && Math.abs(lb.width - innerWidth) <= 0.5 && Math.abs(lb.height - innerHeight) <= 0.5, tr + "laget fylder ikke hele vinduet (" + Math.round(lb.width) + "×" + Math.round(lb.height) + " af " + innerWidth + "×" + innerHeight + (rbSim ? ", fast rullebjælke" : "") + ")");
      T(document.getElementById("lekVis").classList.contains("on"), tr + "kunden står ikke i lektionen");
      nyeTjek(o, f, maal, tr);
      if (/redskaber|Værktøjskassen/.test(S[k].t)) { var mt = (maal.getAttribute("aria-label") || maal.textContent || "").replace(/\s+/g, " ").trim(); T(mt.indexOf(S[k].t) >= 0, tr + "menupunktet hedder »" + mt + "«"); }
    }
    if (rbSim) { rbSim.remove(); await V(100); }
    /* SAMME TRIN I EN SKÆRM, DER IKKE STÅR I VINDUETS HJØRNE (fx »Se som kunde«, billedskridtet): appen tegnes i en ramme 8/12 px inde — udskæringen, arket og bundmenuen skal stadig passe */
    var bst = document.body.getAttribute("style") || "";
    [["width", (W - 16) + "px"], ["height", (innerHeight - 24) + "px"], ["min-height", "0"], ["max-height", (innerHeight - 24) + "px"], ["margin", "12px 8px"], ["position", "relative"], ["overflow", "hidden"], ["transform", "translateZ(0)"]].forEach(function (p) { document.body.style.setProperty(p[0], p[1], "important"); });
    try { var lvR = document.getElementById("lekVis"); if (lvR) lvR.scrollTop = 0; } catch (e) {}
    await V(400);
    for (var k2 = 0; k2 < S.length; k2++) {
      try { ftGaa(k2); } catch (e) {} await V(350);
      var o2 = lag(), f2 = flise(), m2k = S[k2].m(), tr2 = "i en ramme, trin " + (k2 + 1) + " (" + S[k2].t + "): ";
      T(!!o2 && !!f2 && !!m2k, tr2 + "intet lag, ark eller del"); if (o2 && f2 && m2k) nyeTjek(o2, f2, m2k, tr2);
    }
    document.body.setAttribute("style", bst); try { ftGaa(0); } catch (e) {} await V(300);
    var alt = S.map(function (s) { return s.t + " " + s.x; }).join(" ");
    T(/mikrofonen/.test(alt), "notetrinnet nævner ikke mikrofonen");
    /* 4 · SPRING OVER OG FÆRDIG HUSKES */
    try { ftGaa(0); await V(250); var sp = document.querySelector("#ftFlow .tfl-spring-l"); if (sp) sp.click(); await V(300); } catch (e) {}
    T(!lag(), "Spring over fjerner ikke laget"); T(!document.getElementById("ftPlads"), "luften nederst i lektionen bliver stående efter rundvisningen"); T(ftSet(), "Spring over huskes ikke");
    try { lukLektion(); await V(300); visLektion(L1); await V(2000); } catch (e) {} T(!lag(), "rundvisningen kommer igen efter Spring over");
    nul(); window.__FT_KLAR = true; try { ftTegn(); await V(300); ftGaa(S.length - 1); await V(300); var fd = document.querySelector("#ftFlow .tfl-hk"); if (fd) fd.click(); await V(300); } catch (e) {}
    T(!lag() && ftSet(), "Færdig fjerner ikke laget eller huskes ikke");
    nul(); window.__FT_KLAR = true; try { SOM_KUNDE = "X"; ftTegn(); await V(200); } catch (e) {} T(!lag(), "rundvisningen står i »Se som kunde«"); try { SOM_KUNDE = ""; } catch (e) {}
    try { ftTegn(); await V(200); lukLektion(); await V(300); } catch (e) {} T(!lag(), "laget bliver stående, når lektionen lukkes");
    /* DEN ANDEN KONTAKTSTILLING: MINE_REDSKABER */
    if (typeof MINE_REDSKABER !== "undefined") {
      var gl = MINE_REDSKABER; MINE_REDSKABER = !gl; try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
      nul(); window.__FT_KLAR = true; try { visLektion(L1); await V(2200); } catch (e) {}
      var S2 = []; try { S2 = ftTrin(); } catch (e) {} var m2 = (function () { try { return ftMenu(W < 900); } catch (e) { return {}; } })();
      var sid = S2.length ? S2[S2.length - 1] : null, vis2 = function (q) { return [].some.call(document.querySelectorAll(q), function (e) { var b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; }); }, fs = m2.mred && vis2('#sideNav [data-k="dmr"], #bn-dmr') ? "Mine redskaber" : vis2('#sideNav [data-k="d6"], #bn-d6') ? "Værktøjskassen" : "";   /* det menupunkt, der står synligt */
      T(!S2.some(function (t) { return /redskaber|Værktøjskassen/.test(t.t); }) && !!sid && !!sid.m(), "MINE_REDSKABER " + (MINE_REDSKABER ? "tændt" : "slukket") + ": lektionens rundvisning har et menutrin (»" + (sid && sid.t) + "«) — menuen vises i Forsidens rundvisning (Le Chef 16/12)"); void fs;
      try { ftSlut(); lukLektion(); } catch (e) {} MINE_REDSKABER = gl; try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
      console.log("SELE FORLOEBTUR MENU " + W + ": begge kontaktstillinger prøvet");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE FORLOEBTUR FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE FORLOEBTUR FEJL " + W + ": " + fejl.length + " fund" : "SELE FORLOEBTUR OK " + W + ": rundvisningen i den første lektion: starter kun, når Forsidens rundvisning er sluttet; hvert trin fremhæver en synlig del af lektionen med Forsidens lag, udskæring og flise målt værdi for værdi; ingen eksempler; siden bagved låst; Spring over og Færdig huskes (" + n + " tjek)");
}, 300);
