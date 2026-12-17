/* MENUFOLD (Ida 16/12 via Le Chef: »Menuen med forløbet skal ALTID kunne foldes sammen og man skal kunne lukke dem samme igen! og hvis en kunde klikker på et modul skal det være markeret at kunden står der.«
   Låst: »Menuer med underpunkter kan ALTID foldes sammen og ud igen; det aktive punkt er altid markeret.«). Som YOU GOT THIS-kunde på 390 og 1440:
   - 1440: »Forløbet« har Værktøjskassens pil (samme tegning); et tryk på pilen folder modulerne sammen og ud igen uden at skifte side. Hver anden gruppe med underpunkter i sidemenuen kan også lukkes og åbnes igen.
   - Et modul, kunden står i, har menuens grå markering (#F8F8F8), og det er det ENESTE markerede punkt; Forløbet står foldet ud. Kunden kan stadig folde Forløbet sammen, mens hun står i modulet. Et andet modul folder Forløbet ud igen og flytter markeringen.
   - 390: i Mere-menuen har »Forløbet« samme pil; et tryk fjerner modulerne og et nyt tryk viser dem igen; modulet, kunden står i, har den grå markering. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok && fejl.indexOf(d) < 0) fejl.push(d); };
  var synlig = function (e) { return !!e && e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var tekst = function (e) { return String((e && e.textContent) || "").replace(/\s+/g, " ").trim(); };
  var slut = function (e) { try { if (e) e.getAnimations().forEach(function (a) { a.finish(); }); } catch (x) {} };   /* menuens overgang (140 ms) måles færdig: prøvebrowseren står med åben lektion uden billeder, så overgangen bliver på 0 */
  var GRAA = "rgb(248, 248, 248)", PIL_D = "m6 9 6 6 6-6";
  var gem = { def: Object.assign({}, CURRENT_DEF || {}), aa: window.ygtAltAabent, kl: window.kursusLaasAktiv };
  var tegn = async function () { try { buildSideNav(CURRENT_DEF); } catch (e) { fejl.push("menuen kunne ikke tegnes (" + e.message + ")"); } try { buildBottomNav(CURRENT_DEF); } catch (e) {} await V(300); };
  var burgerAab = async function () { var bm = document.getElementById("burgerMenu"); if (!(bm && bm.classList.contains("open"))) { try { toggleBurger(); } catch (e) {} await V(400); } else { try { burgerSpejl(); } catch (e) {} await V(150); } return document.getElementById("burgerItems"); };
  var burgerLuk = async function () { try { if (document.getElementById("burgerMenu").classList.contains("open")) toggleBurger(); } catch (e) {} await V(250); };
  var bModuler = function () { var bi = document.getElementById("burgerItems"); return [].filter.call(bi ? bi.querySelectorAll(".burger-item.burger-under") : [], function (e) { return synlig(e) && /^Modul \d+ · /.test(tekst(e)); }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    /* FORLØBET I FIRE DELE (17/12): denne prøve måler modul-vejen i menuen, som stadig findes, når FORLOEB_DELE er slukket; den tændte vej (delene) måles af FLDELE */ var __flDele0 = (typeof FORLOEB_DELE !== 'undefined') ? FORLOEB_DELE : undefined; try { FORLOEB_DELE = false; } catch (e) {}
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    try { FORLOEB_MODULMENU = true; } catch (e) {}
    CURRENT_DEF = Object.assign({}, gem.def, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false, funktioner: null, lektion_adgang: null });
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; };
    window.visModulForside = function () {};   /* modulets forside første gang er sin egen prøve; her går klikket direkte til lektionen */
    try { lukLektion(); } catch (e) {} try { showTab(12); } catch (e) {}
    await tegn();
    var mods = (kursusModulerAktive() || []).filter(function (m) { var l0 = (m.lektioner || [])[0]; return l0 && modulNrFor(l0.id) && !lekModulLaastFor(l0.id); }).map(function (m) { return { nr: String(modulNrFor(m.lektioner[0].id)), t: String(m.titel || "").trim() }; });
    T(mods.length >= 2, "testkunden har kun " + mods.length + " åbne moduler — prøven måler ikke det, den skal");
    var sn = document.getElementById("sideNav");
    if (W >= 900) {
      var f = sn.querySelector(':scope > .sn-item[data-k="d12"]'), u = function () { return document.getElementById("snForloebUnder"); };
      var pil = f && f.querySelector(".sn-fl-pil, .sn-vk-pil");
      T(!!pil && synlig(pil) && synlig(pil.querySelector("svg")), "1440: »Forløbet« har ingen synlig pil til at folde modulerne sammen");
      T(!!pil && !!pil.querySelector('path[d="' + PIL_D + '"]'), "1440: pilen ved »Forløbet« er ikke Værktøjskassens pil");
      if (pil) { var pq = pil.getBoundingClientRect(); T(pq.width >= 32 && pq.height >= 32, "1440: pilen er mindre end 32 px (" + Math.round(pq.width) + "×" + Math.round(pq.height) + ")"); }
      T(synlig(u()), "1440: modulerne står ikke foldet ud fra start");
      var skaerm0 = typeof current !== "undefined" ? current : null;
      if (pil) { pil.click(); await V(250); }
      T(!synlig(u()) && ![].some.call((u() || document.createElement("i")).querySelectorAll(".sn-item"), synlig), "1440: et tryk på pilen folder ikke modulerne sammen");
      T(skaerm0 === null || current === skaerm0, "1440: pilen skifter side (skulle kun folde)");
      var sv1 = f.querySelector(".sn-fl-pil svg"); if (sv1) { slut(sv1); T(getComputedStyle(sv1).transform === "none", "1440: pilen peger op, når modulerne er foldet sammen"); }
      pil = f.querySelector(".sn-fl-pil, .sn-vk-pil"); if (pil) { pil.click(); await V(250); }
      T(synlig(u()), "1440: et nyt tryk på pilen folder ikke modulerne ud igen");
      var sv2 = f.querySelector(".sn-fl-pil svg"); if (sv2) { slut(sv2); T(getComputedStyle(sv2).transform === "matrix(-1, 0, 0, -1, 0, 0)", "1440: pilen peger ikke op, mens modulerne står foldet ud"); }
      /* et modul: markeret, og det eneste markerede */
      var b1 = u() && u().querySelector('.sn-item[data-modul="' + mods[0].nr + '"]') || (u() ? [].find.call(u().querySelectorAll(".sn-item"), function (e) { return tekst(e) === mods[0].t; }) : null);
      T(!!b1, "1440: modulet »" + mods[0].t + "« står ikke under Forløbet");
      if (b1) { b1.click(); await V(1200); }
      var mark = function (nr) { var e = u() ? (u().querySelector('.sn-item[data-modul="' + nr + '"]') || [].find.call(u().querySelectorAll(".sn-item"), function (x) { return tekst(x) === (mods.find(function (m) { return m.nr === nr; }) || {}).t; })) : null; return e; };
      var tjekMark = function (nr, hvor) {
        var e = mark(nr); slut(e); T(synlig(u()), hvor + ": Forløbet står ikke foldet ud, mens kunden er i modulet");
        T(!!e && e.classList.contains("on") && getComputedStyle(e).backgroundColor === GRAA, hvor + ": modulet, kunden står i, har ikke menuens grå markering (" + (e ? getComputedStyle(e).backgroundColor : "–") + ")");
        var on = [].filter.call(sn.querySelectorAll(".sn-item.on, .sn-ind.on, .sn-virk-knap.on"), synlig).map(tekst);
        T(on.length === 1 && e && on[0] === tekst(e), hvor + ": ikke præcis ét markeret punkt i menuen (" + on.join(" | ") + ")");
      };
      tjekMark(mods[0].nr, "1440 i »" + mods[0].t + "«");
      pil = f.querySelector(".sn-fl-pil, .sn-vk-pil"); if (pil) { pil.click(); await V(250); }
      T(!synlig(u()), "1440: Forløbet kan ikke foldes sammen, mens kunden står i et modul");
      if (mods[1]) { try { forloebModulAabn(mods[1].nr); } catch (e) {} await V(1200); tjekMark(mods[1].nr, "1440 i »" + mods[1].t + "«"); }
      /* hver anden gruppe med underpunkter kan lukkes og åbnes igen */
      try { lukLektion(); } catch (e) {} try { showTab(12); } catch (e) {} await V(400);
      [].forEach.call(sn.querySelectorAll(':scope > [id$="Under"]'), function (g) { g.__var = synlig(g); });
      var grupper = [].filter.call(sn.querySelectorAll(':scope > [id$="Under"]'), function (g) { return g.querySelector(".sn-item") && synlig(g.previousElementSibling); });
      for (var gi = 0; gi < grupper.length; gi++) {
        var g = document.getElementById(grupper[gi].id); if (!g) continue; var far = g.previousElementSibling, k = function () { var p2 = far.querySelector(".sn-fl-pil, .sn-vk-pil"); (p2 || far).click(); };
        if (!synlig(g)) { k(); await V(300); g = document.getElementById(grupper[gi].id); far = g.previousElementSibling; }
        T(synlig(g), "1440: gruppen »" + tekst(far).slice(0, 30) + "« kan ikke foldes ud");
        k(); await V(300); g = document.getElementById(grupper[gi].id); far = g ? g.previousElementSibling : far;
        T(!g || !synlig(g), "1440: gruppen »" + tekst(far).slice(0, 30) + "« kan ikke foldes sammen igen");
        if (g) { k(); await V(300); g = document.getElementById(grupper[gi].id); T(!!g && synlig(g), "1440: gruppen »" + tekst(far).slice(0, 30) + "« kan ikke foldes ud igen"); }
      }
    } else {
      var bi = await burgerAab(), bf = [].find.call(bi.querySelectorAll(".burger-item"), function (e) { return tekst(e) === ygtMenuNavn(CURRENT_DEF); });
      var bp = bf && bf.querySelector(".sn-fl-pil, .sn-vk-pil");
      T(!!bp && synlig(bp) && synlig(bp.querySelector("svg")), "390: »Forløbet« i Mere-menuen har ingen synlig pil til at folde modulerne sammen");
      T(!!bp && !!bp.querySelector('path[d="' + PIL_D + '"]'), "390: pilen i Mere-menuen er ikke Værktøjskassens pil");
      if (bp) { var bq = bp.getBoundingClientRect(); T(bq.width >= 44 && bq.height >= 44, "390: pilen er mindre end 44 px (" + Math.round(bq.width) + "×" + Math.round(bq.height) + ")"); }
      T(bModuler().length === mods.length, "390: Mere-menuen viser ikke modulerne fra start (" + bModuler().length + ")");
      var OP = "matrix(-1, 0, 0, -1, 0, 0)", vend = function (e) { var sv = e && e.querySelector("svg"); if (sv) slut(sv); return sv ? getComputedStyle(sv).transform : ""; };
      T(vend(bp) === OP, "390: pilen peger ikke op, mens modulerne står foldet ud (" + vend(bp) + ")");
      var skaermT = typeof current !== "undefined" ? current : null;
      if (bp) { bp.click(); await V(300); }
      T(bModuler().length === 0, "390: et tryk på pilen fjerner ikke modulerne i Mere-menuen");
      var bp2 = [].find.call(document.getElementById("burgerItems").querySelectorAll(".burger-item"), function (e) { return tekst(e) === ygtMenuNavn(CURRENT_DEF); }); bp2 = bp2 && bp2.querySelector(".sn-fl-pil"); T(!bp2 || vend(bp2) !== OP, "390: pilen peger stadig op, når modulerne er foldet sammen");
      T(document.getElementById("burgerMenu").classList.contains("open"), "390: pilen lukker Mere-menuen (skulle kun folde)");
      T(skaermT === null || current === skaermT, "390: pilen skifter side");
      bf = [].find.call(document.getElementById("burgerItems").querySelectorAll(".burger-item"), function (e) { return tekst(e) === ygtMenuNavn(CURRENT_DEF); }); bp = bf && bf.querySelector(".sn-fl-pil, .sn-vk-pil"); if (bp) { bp.click(); await V(300); }
      T(bModuler().length === mods.length, "390: et nyt tryk på pilen viser ikke modulerne igen");
      var bm1 = bModuler().find(function (e) { return tekst(e) === mods[0].t; }); if (bm1) { bm1.click(); await V(1300); }
      await burgerAab(); var mk = bModuler().find(function (e) { return tekst(e) === mods[0].t; }); bModuler().forEach(slut);
      T(!!mk && getComputedStyle(mk).backgroundColor === GRAA, "390: modulet, kunden står i, har ikke den grå markering i Mere-menuen (" + (mk ? getComputedStyle(mk).backgroundColor : "–") + ")");
      T(bModuler().filter(function (e) { return getComputedStyle(e).backgroundColor === GRAA; }).length === 1, "390: mere end ét modul er markeret i Mere-menuen");
      bf = [].find.call(document.getElementById("burgerItems").querySelectorAll(".burger-item"), function (e) { return tekst(e) === ygtMenuNavn(CURRENT_DEF); }); bp = bf && bf.querySelector(".sn-fl-pil, .sn-vk-pil"); if (bp) { bp.click(); await V(300); }
      T(bModuler().length === 0, "390: Forløbet kan ikke foldes sammen i Mere-menuen, mens kunden står i et modul");
      await burgerLuk();
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { lukLektion(); } catch (e) {} try { CURRENT_DEF = gem.def; window.ygtAltAabent = gem.aa; window.kursusLaasAktiv = gem.kl; } catch (e) {}
  try { if (__flDele0 !== undefined) FORLOEB_DELE = __flDele0; } catch (e) {}
  console.log(fejl.length ? "SELE MENUFOLD FEJL " + W + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.slice(0, 12).map(function (x) { return "SELE MENUFOLD FEJL " + W + ": " + x; }).join(" | ") : "SELE MENUFOLD OK " + W + " (" + n + " tjek)");
}, 2500);
