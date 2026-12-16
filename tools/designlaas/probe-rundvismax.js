/* RUNDVISMAX · RUNDVISNINGEN SPILLER MAX (Ida 16/12 via Le Chef, PRIORITET 1: »De ting her, der bliver fundet omkring rundvisningen, skal være absolut prioritet 1 … så skal oplevelsen spille max«; fund fra Hans/Mette og Birgit 16/12).
   Som ny YOU GOT THIS-kunde på 390 og 1440 (bundmenuen Forsiden · Forløbet · Værktøjskassen · Profil på telefonen):
   1) NOTERNE HAR ÉT NAVN: Min notesbog. Siger et trin, hvor noterne ligger, er det Min notesbog — aldrig Værktøjskassen, Mine noter eller »øverst under Mine redskaber« — og stedet (»under Profil«, »i menuen«) findes på skærmen.
   2) HVERT TRIN LYSER DET OP, DET TALER OM, OG DET STÅR PÅ SKÆRMEN (Indbakken lyste mappe-ikonet uden for skærmen, ikke klokken): trin med et menupunkt hedder det, menupunktet hedder (Forløbet = menuens navn; på telefonen »Profil«, der rummer Min notesbog og Mine redskaber), og intet trin peger ind i menuen »Mere«, som kunden ikke selv kan åbne.
   3) INGEN GENTAGELSE: »Rigtig god fornøjelse« står én gang — på lektionssidens sidste trin. Lektionssidens rundvisning har intet menutrin.
   4) »Spring over« på Forsiden springer kun Forsidens over: lektionssidens rundvisning kommer stadig.
   5) En genindlæsning midt i en rundvisning fortsætter på samme trin (Forsidens og lektionssidens).
   6) Forløbets trin nævner, at der åbner et nyt modul hver 7. dag.
   7) Rundvisningskortenes brødtekst og »Spring over« er mindst husets brødtekst (14 px).
   9) Startkortets vej videre på telefonen står i husets brødtekst (≥ 14 px) uden versaler (Birgit 16/12).
   8) Profilens fødselsår åbner ved en voksen kunde (det tomme »År« står ved 40–50 år), ikke ved 2010.
   Faldt på 3754 (b07bf20b), består med rettelsen. Intet gemmes (updateUser og kursusgem er slået fra i proben). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var tx = function (e) { return ((e && (e.getAttribute && e.getAttribute("aria-label"))) || (e && e.textContent) || "").replace(/\s+/g, " ").trim(); };
  var syn = function (e) { if (!e) return false; var b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  var ren = function (h) { var d = document.createElement("div"); d.innerHTML = String(h || ""); return d.textContent.replace(/\s+/g, " ").trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    /* 0 · STARTKORTETS VEJ VIDERE (Birgit 16/12: »vejen videre står kun i 11 px versaler«): på telefonen står hver swipe-linje i husets brødtekst (≥ 14 px), uden versaler og spatiering (låsen INGEN VERSALER 11/12), og inden for kortet */
    if (tlf) { try { dagensKortVis(); } catch (e) {} for (var dv = 0; dv < 20 && !document.querySelector("#dagensKort .dk-swipe"); dv++) await V(150);
      var dks = [].slice.call(document.querySelectorAll("#dagensKort .dk-swipe")).filter(syn); T(dks.length > 0, "startkortet viser ingen vej videre på telefonen");
      dks.forEach(function (b) { var c = getComputedStyle(b), r = b.getBoundingClientRect(), nv = "startkortets »" + b.innerText.trim() + "«";
        T(parseFloat(c.fontSize) >= 14, nv + " står i " + c.fontSize + " (husets brødtekst er 14 px)"); T(c.textTransform === "none", nv + " står i versaler (" + c.textTransform + ")");
        T(c.letterSpacing === "normal" || parseFloat(c.letterSpacing) === 0, nv + " har spatiering (" + c.letterSpacing + ")"); T(b.scrollWidth <= b.clientWidth + 1 && r.left >= -0.5 && r.right <= innerWidth + 0.5, nv + " går ud over kanten"); }); }
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof FORLOEB_TUR_TIL !== "undefined") FORLOEB_TUR_TIL = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    var nulAlt = function () { window.__TUR_SET = false; window.__FT_SET = false; window.__FT_KLAR = false; try { ["tur_set", "forloeb_tur_set", "forloeb_tur_klar", "tur_fl_trin", "forloeb_tur_trin"].forEach(function (k) { localStorage.removeItem(nsKey(k)); }); } catch (e) {} try { FT_FORCE = false; FT_I = 0; TUR_FL_I = 0; TUR_FL_FORCE = false; window.__TUR_FL_NU = -1; window.__TUR_FL_LISTE = null; window.__TUR_FL_GEN_T0 = 0; } catch (e) {} };
    var L1 = (function () { try { return kursusLektionerAktive()[0].id; } catch (e) { return (KURSUS_LEKTIONER[0] || {}).id; } })();
    try { var knl0 = window.kursusNaesteLektion; if (!knl0()) window.kursusNaesteLektion = function () { return (KURSUS_LEKTIONER || []).find(function (x) { return x.id === L1; }) || null; }; } catch (e) {}
    nulAlt(); try { showTab(3); } catch (e) {} await V(600);
    try { renderHome(); } catch (e) {} await V(400); try { turStartKortTegn(); } catch (e) {} await V(300);
    T(document.body.classList.contains("tur-foerst"), "velkomsten står ikke på Forsiden hos den nye kunde");

    /* A · FORSIDENS TRIN */
    var S = []; try { window.__TUR_FL_LISTE = null; S = turFlStopsByg(); } catch (e) { T(false, "turFlStopsByg: " + e.message); }
    var alleTekster = [];
    var mereLukket = true; try { mereLukket = !syn(document.getElementById("bn-mere")); } catch (e) {}
    S.forEach(function (s, i) {
      if (s.v) return; var tekst = ren(s.t) + " " + ren(s.x); alleTekster.push({ hvor: "Forsiden trin " + i + " (" + s.t + ")", t: tekst, slut: false });
      if (!s.m) return;
      var maal = null; s.m.some(function (q) { maal = [].find.call(document.querySelectorAll(q), syn) || null; return !!maal; });
      var udenMenu = maal && !maal.closest("#burgerMenu");
      if (maal && udenMenu) { var mb = maal.getBoundingClientRect(); T(mb.top >= -0.5 && mb.bottom <= innerHeight + 0.5 && mb.left >= -0.5 && mb.right <= innerWidth + 0.5, "Forsiden trin " + i + " (" + ren(s.t) + "): det, trinnet lyser op (»" + tx(maal).slice(0, 40) + "«), står uden for skærmen (" + [mb.left, mb.top, mb.width, mb.height].map(Math.round).join(",") + ") — kunden ser det ikke lyse"); }
      T(!tlf || !mereLukket || (maal && udenMenu) || (s.m.every(function (q) { return /^#burger/.test(q); }) === false && !!maal), "Forsiden trin " + i + " (" + s.t + "): peger ind i menuen »Mere«, som kunden ikke selv kan åbne på telefonen");
      if (maal && udenMenu && /^(Forløbet|Lektionerne|Mine redskaber|Værktøjskassen|Profil|Min notesbog)$/.test(ren(s.t))) { var mt = tx(maal); T(mt.indexOf(ren(s.t)) >= 0 || (ren(s.t) === "Profil" && /sn-virk-knap/.test(maal.className)), "Forsiden trin " + i + ": hedder »" + ren(s.t) + "«, men lyser »" + mt + "« op"); }
    });
    var fl = S.find(function (s) { return s.m && s.m.some(function (q) { return /d12/.test(q); }); });
    T(!!fl, "Forsiden har intet trin om forløbet");
    if (fl) { T(/hver 7\. dag/.test(ren(fl.x)), "Forløbets trin nævner ikke, at der åbner et nyt modul hver 7. dag"); var mp = [].find.call(document.querySelectorAll('#sideNav [data-k="d12"], #bn-d12'), syn); T(!!mp && tx(mp).indexOf(ren(fl.t)) >= 0, "Forløbets trin hedder »" + ren(fl.t) + "«, menupunktet »" + tx(mp) + "«"); }
    if (tlf) { var mr = S.find(function (s) { return /Mine redskaber/.test(ren(s.t)); }); if (mr) { var m0 = null; mr.m.some(function (q) { m0 = [].find.call(document.querySelectorAll(q), syn) || null; return !!m0; }); T(!!m0 && tx(m0).indexOf("Mine redskaber") >= 0, "telefon: trinnet »Mine redskaber« lyser »" + tx(m0) + "« op"); } }
    var slutF = S[S.length - 1]; if (slutF) alleTekster.push({ hvor: "Forsidens sidste trin", t: ren(slutF.t) + " " + ren(slutF.x), slut: false });

    /* B · FORSIDENS KORT: skrift, Spring over → lektionssidens rundvisning kommer stadig */
    try { TUR_FL_FORCE = true; window.__TUR_FL_LISTE = null; turStartKortTegn(); await V(300); turFl(1); await V(1200); } catch (e) { T(false, "turFl(1): " + e.message); }
    var o = document.getElementById("turFlOverlay"), f = o && o.querySelector(".tfl");
    T(!!f, "Forsidens trin 1 tegner intet kort");
    if (f) { var px = function (q) { var e = f.querySelector(q); return e ? parseFloat(getComputedStyle(e).fontSize) : 99; }; T(px(".tfl-x") >= 14, "Forsidens kort: brødteksten er " + px(".tfl-x") + " px (husets er 14)"); T(px(".tfl-spring-l") >= 14, "Forsidens kort: »Spring over« er " + px(".tfl-spring-l") + " px (husets brødtekst er 14)"); }
    /* genindlæsning på HVERT trin (Le Chef 16/12): trinnet huskes og genoptages */
    var nTrin = (function () { try { return turFlStops().length; } catch (e) { return 3; } })();
    for (var gk = 1; gk < nTrin; gk++) {
    try { turFlOverlayFjern(); document.body.classList.remove("tur-lag"); TUR_FL_I = 0; window.__TUR_FL_NU = -1; window.__TUR_FL_BOKS = null; TUR_FL_FORCE = true; window.__TUR_FL_LISTE = null; turStartKortTegn(); await V(200); turFl(1); await V(500); } catch (e) {}
    try { turFl(gk); await V(900); } catch (e) {}
    var gem = (function () { try { return turFlTrinGemt(); } catch (e) { return null; } })();
    T(!!gem && (gem.i === gk || gem === gk), "Forsidens trin " + gk + " huskes ikke til en genindlæsning (gemt: " + JSON.stringify(gem) + ")");
    var boks0 = window.__TUR_FL_BOKS ? window.__TUR_FL_BOKS.w : 0;
    var boksH0 = window.__TUR_FL_BOKS ? window.__TUR_FL_BOKS.h : 0;
    var straks = -1;
    try { window.__TUR_FL_NU = -1; TUR_FL_I = 0; TUR_FL_FORCE = false; window.__TUR_FL_LISTE = null; window.__TUR_FL_BOKS = null; turFlOverlayFjern(); document.body.classList.remove("tur-lag"); window.__TUR_FL_GEN_T0 = 0; window.__TUR_FL_GEN_FP = null; turStartKortTegn(); straks = TUR_FL_I; await V(1800); } catch (e) { T(false, "genoptag: " + e.message); }
    T(TUR_FL_I === gk && (!!document.getElementById("turFlOverlay") || !!(turFlStops()[gk] || {}).slut), "efter en genindlæsning på Forsidens trin " + gk + " står rundvisningen på trin " + TUR_FL_I);
    /* GENOPTAG FØRST, NÅR SIDEN STÅR STILLE (fund i live 3758 på 1440, 16/12): trinnet blev genoptaget i samme øjeblik, velkomstflisen blev tegnet, før siden havde sin bredde —
       flisen blev 1092 px i stedet for 720, og kopien af »Mine redskaber« stod 62 px for lavt. Her: ingen genoptagelse i samme øjeblik, samme flisebredde som før, og kopien står over sit menupunkt. */
    T(straks === 0, "efter en genindlæsning på trin " + gk + " genoptages Forsidens rundvisning i samme øjeblik, velkomstflisen tegnes (før siden står stille)");
    T(!boks0 || (window.__TUR_FL_BOKS && Math.abs(window.__TUR_FL_BOKS.w - boks0) <= 1), "efter en genindlæsning på trin " + gk + " har Forsidens flise en anden bredde (" + (window.__TUR_FL_BOKS && window.__TUR_FL_BOKS.w) + " px, før " + boks0 + " px)");
    (function () { try { var s2 = turFlStops()[gk], kop = document.querySelector("#turFlOverlay .tur-lys"); if (!s2 || !kop) return; var mal = null; (s2.m || []).some(function (q) { return Array.prototype.some.call(document.querySelectorAll(q), function (e) { if (e.closest("#turFlOverlay")) return false; var b = e.getBoundingClientRect(); if (b.width > 0 && b.height > 0) { mal = b; return true; } return false; }); }); if (!mal) return; var k = kop.getBoundingClientRect();
      T(Math.abs(k.left - mal.left) <= 1 && Math.abs(k.top - mal.top) <= 1, "efter en genindlæsning står kopien af »" + s2.t + "« " + Math.round(k.top - mal.top) + " px fra sit menupunkt"); } catch (e) {} })();
    /* Forsiden tegnes om midt i rundvisningen (data hentet efter genindlæsningen): flisen beholder rundvisningens ene størrelse (fund i live 3758: sidste trin blev 1140 px bredt) */
    try { turStartKortTegn(); await V(150); var fs2 = turFlSynlig(), fw2 = fs2 ? fs2.getBoundingClientRect().width : 0; T(!fs2 || !boks0 || Math.abs(fw2 - boks0) <= 1, "Forsiden tegnes om på trin " + gk + ": flisen er " + Math.round(fw2) + " px bred, rundvisningens er " + boks0 + " px"); var fh2 = fs2 ? fs2.getBoundingClientRect().height : 0; T(!fs2 || !boksH0 || Math.abs(fh2 - boksH0) <= 1, "Forsiden tegnes om på trin " + gk + ": flisen er " + Math.round(fh2) + " px høj, rundvisningens er " + boksH0 + " px"); } catch (e) {}
    }
    try { turFlOverlayFjern(); TUR_FL_FORCE = true; window.__TUR_FL_LISTE = null; turStartKortTegn(); await V(200); } catch (e) {}
    try { turFl(1); await V(600); var sp = document.querySelector("#turFlOverlay .tfl-spring-l"); if (sp) sp.click(); await V(500); } catch (e) {}
    T(!document.getElementById("turFlOverlay"), "»Spring over« fjerner ikke Forsidens rundvisning");
    T((function () { try { return ftKlar(); } catch (e) { return false; } })(), "»Spring over« på Forsiden fjerner også lektionssidens rundvisning");

    /* C · LEKTIONSSIDENS RUNDVISNING */
    try { visLektion(L1); await V(2500); } catch (e) { T(false, "visLektion: " + e.message); }
    var lagL = document.getElementById("ftFlow"); T(!!lagL, "lektionssidens rundvisning kommer ikke i den første lektion efter »Spring over« på Forsiden");
    var FS = []; try { FS = ftTrin(); } catch (e) {}
    T(FS.length > 0, "lektionssidens rundvisning har ingen trin");
    T(!FS.some(function (s) { return /Mine redskaber|Værktøjskassen|Min notesbog/.test(ren(s.t)); }), "lektionssidens rundvisning har et menutrin (" + FS.map(function (s) { return ren(s.t); }).join(", ") + ") — menuen vises i Forsidens rundvisning");
    FS.forEach(function (s, i) { alleTekster.push({ hvor: "lektionen trin " + (i + 1) + " (" + ren(s.t) + ")", t: ren(s.t) + " " + ren(s.x), slut: i === FS.length - 1 }); });
    if (lagL) { var fL = lagL.querySelector(".tfl"), pxL = function (q) { var e = fL && fL.querySelector(q); return e ? parseFloat(getComputedStyle(e).fontSize) : 99; }; T(pxL(".tfl-x") >= 14, "lektionens kort: brødteksten er " + pxL(".tfl-x") + " px"); T(pxL(".tfl-spring-l") >= 14, "lektionens kort: »Spring over« er " + pxL(".tfl-spring-l") + " px"); }
    /* genindlæsning på HVERT trin i lektionen (Le Chef 16/12) */
    if (lagL && FS.length > 1) for (var lk = 0; lk < FS.length; lk++) {
      try { if (!document.getElementById("ftFlow")) { lukLektion(); await V(300); visLektion(L1); await V(2000); } ftGaa(lk); await V(500); } catch (e) {}
      var gemL = (function () { try { return ftTrinGemt(); } catch (e) { return null; } })();
      T(lk === 0 ? (gemL === 0 || gemL === null) : gemL === lk, "lektionssidens trin " + (lk + 1) + " huskes ikke til en genindlæsning (gemt: " + gemL + ")");
      try { ftLagVaek(); FT_I = 0; lukLektion(); await V(400); visLektion(L1); await V(2500); } catch (e) {}
      var barL = document.querySelector("#ftFlow .tfl-bar-l"); T(!!barL && new RegExp("\\b" + (lk + 1) + " af\\b").test(barL.textContent), "efter en genindlæsning på lektionssidens trin " + (lk + 1) + " står rundvisningen på »" + (barL && barL.textContent) + "«"); }
    try { ftSlut(); lukLektion(); } catch (e) {}

    /* D · ÉT NAVN TIL NOTERNE, ÉN »RIGTIG GOD FORNØJELSE« */
    alleTekster.forEach(function (a) {
      if (/noter/i.test(a.t)) {
        T(!/Mine noter|noterne igen øverst under Mine redskaber|Dine noter og det, du bygger|noterne igen i Værktøjskassen/.test(a.t), a.hvor + ": noterne har et andet navn end Min notesbog (»" + a.t.slice(0, 140) + "«)");
        if (/(finder|samles|ligger)[^.]*noter|noter[^.]*(finder|samles|ligger)/i.test(a.t)) T(/Min notesbog/.test(a.t), a.hvor + ": siger, hvor noterne er, uden at nævne Min notesbog");
        if (/under Profil/.test(a.t)) T(syn(document.getElementById("bn-d24")), a.hvor + ": siger »under Profil«, men Profil står ikke i bundmenuen");
        if (/i menuen/.test(a.t)) T(!tlf && !!document.querySelector('#sideNav [data-k="d27"]'), a.hvor + ": siger »i menuen«, men Min notesbog står ikke i menuen");
      }
      T(/Rigtig god fornøjelse/.test(a.t) === a.slut, a.hvor + (a.slut ? ": det sidste trin siger ikke »Rigtig god fornøjelse«" : ": siger »Rigtig god fornøjelse« — kun lektionssidens sidste trin må"));
    });
    T(alleTekster.some(function (a) { return /Min notesbog/.test(a.t); }), "ingen af rundvisningerne siger, at noterne samles i Min notesbog");

    /* E · FØDSELSÅRET */
    try { var d = document.createElement("div"); d.innerHTML = pfVaelg("aar", "År", "", pfAar()); var se = d.querySelector("select"), opt = [].slice.call(se.options), vi = opt.findIndex(function (o) { return o.selected; }), nu = new Date().getFullYear();
      var naboer = [opt[vi - 1], opt[vi + 1]].filter(Boolean).map(function (o) { return +o.value; }).filter(Boolean);
      T(vi > 0 && naboer.length > 0 && naboer.every(function (a) { return nu - a >= 40 && nu - a <= 50; }), "fødselsåret åbner ved »" + (opt[vi + 1] || opt[0] || {}).textContent + "«, ikke ved en voksen kunde (40–50 år)");
      T(opt.filter(function (o) { return !o.value; }).length === 1 && !opt[vi].value, "fødselsåret har ikke ét tomt »År«");
    } catch (e) { T(false, "fødselsåret: " + e.message); }
  } catch (e) { fejl.push("proben: " + e.message); }
  try { window.__TUR_SET = true; window.__FT_SET = true; } catch (e) {}
  console.log(fejl.length ? "SELE RUNDVISMAX FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE RUNDVISMAX OK " + W + " (" + n + " tjek)");
}, 1500);
