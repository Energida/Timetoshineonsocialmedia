/* STUDIOENS (Ida 12/12, Energida Studio og Biblioteket: ét plus pr. side, aldrig på coverets skillelinje · Notion-rækken »Nyt underemne« · ⋯ kun det, der virker · hvide fliser med den låste dybe skygge og 1 px #DEDEDE · ingen versaler). Backstage 390 og 1440. Tænder selv STUDIO_ENS_TIL: falder på live (mønstret findes ikke), består på grenen. */
/* Prøvedata + sidevandring for Studio-ens (opgørelse og spærre). Køres i siden (Backstage). Sætter window.SE_SIDER = [[navn, async åbn]]. */
window.SE_V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
window.SE_DATA = function () {
  try { dagensKortLuk(); } catch (e) {}
  /* Biblioteket: rodrum + et underrum (mr_rum) */
  window.mrRumHent = async function () {};
  MR_RUM = [{ id: "bibrod", navn: "Biblioteket", aktiv: true }, { id: "under1", navn: "Mine noter", foraelder_id: "bibrod", aktiv: true }];
  BIB2.emner = [
    { id: "s1", foraelder_id: null, niveau: "sektion", navn: "Viden", raekkefolge: 0 },
    { id: "d1", foraelder_id: "s1", niveau: "doer", navn: "Energidas redskaber", raekkefolge: 0 },
    { id: "d2", foraelder_id: "s1", niveau: "doer", navn: "Citater", raekkefolge: 1 },
    { id: "g1", foraelder_id: "d1", niveau: "gruppe", navn: "Modeller", raekkefolge: 0 },
    { id: "e1", foraelder_id: "g1", niveau: "emne", navn: "Energifælden", beskrivelse: "Modellen om at give mere, end man får.", raekkefolge: 0 },
    { id: "e3", foraelder_id: "g1", niveau: "emne", navn: "Shinebarometeret", beskrivelse: "", raekkefolge: 1 },
    { id: "e2", foraelder_id: "d1", niveau: "emne", navn: "Hofretter", beskrivelse: "", raekkefolge: 2 }
  ];
  BIB2.ting = [
    { id: "t1", titel: "Energifælden i tre trin", tekst: "Først giver du. Så venter du. Så brænder du ud.", afsnit: "Manus", hvad: "manus", hvis_ord: "egne", status: "gaelder", emner: ["e1"], raekkefolge: 0 },
    { id: "t2", titel: "Eksemplet med frisøren", tekst: "", afsnit: "Manus", hvad: "eksempel", hvis_ord: "egne", status: "gaelder", emner: ["e1"], raekkefolge: 1 },
    { id: "t3", titel: "Tegningen", tekst: "", afsnit: "Modeller", hvad: "model", hvis_ord: "egne", status: "gaelder", emner: ["e1"], raekkefolge: 1000 }
  ];
  BIB2.klar = true; BIB2.gammel = false;
  /* Energida Studio */
  KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
  klipHent = async function () {}; lekSkjultHent = async function () {}; lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
  var M = "Modul 2";
  KLIP_OPGAVER = [
    { id: "ms1", titel: "2.1 · Mennesket bag forretningen", modul: M, status: "Godkendt", sort_nr: 1, manus_tekst: "Hej.", beskrivelse: "", video_link: "https://vimeo.com/111111111" },
    { id: "ms2", titel: "2.2 · Hvem er du?", modul: M, status: "Manus godkendt", sort_nr: 2, manus_tekst: "Hej.", beskrivelse: "", video_link: "" },
    { id: "ms3", titel: "2.3 · Hvad gør dig glad?", modul: M, status: "Manus ikke godkendt", sort_nr: 3, manus_tekst: "", beskrivelse: "", video_link: "" }
  ];
  KLIP_HAR_SORT = true; LEK_PUB = {}; LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
  MODUL_TITLER = {}; MODUL_EKSTRA = []; MODUL_PRODUKT = { "Modul 2": "yougotthis" };
  PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }]; PROD_LEK = []; PROD_KOBL = new Set();
};
window.SE_SIDER = [
  ["bib-forside", async function () { BIB2.vis.dor = null; BIB2.vis.emne = null; await vidensbankAabn(); await SE_V(900); bib2Gaa("forside"); }],
  ["bib-doer", async function () { bib2Gaa("dor", "d1"); }],
  ["bib-emne", async function () { BIB2.aabne = {}; bib2Gaa("emne", "e1"); }],
  ["bib-raekke-aaben", async function () { BIB2.aabne["r|t1"] = true; bib2Gaa("emne", "e1"); }],
  ["bib-tomt-emne", async function () { bib2Gaa("emne", "e2"); }],
  ["bib-underrum", async function () { await mrRumAaben("under1"); }],
  ["studio-forside", async function () { visDashSide("klip"); await SE_V(600); KLIP_KORT_ID = null; BF3_PROD_VALGT = null; klipVisningSaet("produkter"); }],
  ["studio-produkt", async function () { bf3ProdAabn("yougotthis"); }],
  ["studio-modul", async function () { BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler"; bf3ModulAabn("Modul 2"); await SE_V(800); renderKlipperum(); }],
  ["studio-lektion", async function () { klipKortAaben("ms2"); }]
];
/* Opgørelse af én side: plus-varianter, ⋯, hvide fliser uden låst skygge/kant, versaler */
window.SE_TAEL = function () {
  var dm = document.getElementById("dashMain"); var ud = { plus: [], prik: [], fliser: 0, fliserFejl: [], versaler: [] };
  var vis = function (e) { var q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) return false; var c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) < 0.05) return false; return q.bottom > 0 && q.right > 0 && q.left < innerWidth; };
  var baand = document.querySelector("#dashMain > .bs-baand"); var bb = baand && baand.getClientRects().length ? baand.getBoundingClientRect().bottom : -1;
  var navn = function (e) { return (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""); };
  var MENU = ".dash-sidebar, #dashSidebar, #bundNav, .bund-nav, .bottom-nav, #versionsFod, #sideNav";
  [].forEach.call(document.querySelectorAll("button, [role=button], a"), function (e) {
    if (!vis(e) || e.closest(MENU)) return;
    var t = (e.innerText || "").trim(), a = (e.getAttribute("aria-label") || e.title || "").trim(), f = (getComputedStyle(e, "::before").content || "").replace(/"/g, "");
    var q = e.getBoundingClientRect(), c = getComputedStyle(e);
    var svgPlus = !!e.querySelector("svg path[d*='M12 5v14'], svg path[d*='M12 5V19'], svg path[d*='M5 12h14']") || /M12 5v14/.test(c.backgroundImage);
    var erPlus = t === "+" || f === "+" || /^\+\s?\S/.test(t) || (svgPlus && !/^(søg|luk)/i.test(a)) || /^(tilføj|ny |nyt |opret)/i.test(t) || (!t && /^(tilføj|ny |nyt )/i.test(a));
    var erPrik = /^(···|⋯|…|\.\.\.)$/.test(t) || /^(menu|mere|flere valg)$/i.test(a);
    var info = { note: e.classList.contains('bsam-prik'), hvad: navn(e), tekst: (t + (a && a !== t ? " [" + a + "]" : "")).slice(0, 50), x: Math.round(q.left), y: Math.round(q.top + scrollY), b: Math.round(q.width), h: Math.round(q.height), rund: c.borderRadius, flade: c.backgroundColor, iCover: bb > 0 && q.top + scrollY < bb + scrollY - 2 && q.bottom > 0, paaStreg: bb > 0 && Math.abs(q.top + q.height / 2 - bb) < 30 };
    if (erPlus) ud.plus.push(info); else if (erPrik) ud.prik.push(info);
  });
  var rod = dm; [].forEach.call(dm.children, function (d) { if (d.id && d.id.indexOf("dside-") === 0 && d.getClientRects().length) rod = d; });
  [].forEach.call(rod.querySelectorAll("*"), function (e) {
    if (!vis(e) || e.closest(".bs-baand, " + MENU)) return; var c = getComputedStyle(e), q = e.getBoundingClientRect();
    if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName) && q.height < 60) { } else if ((c.backgroundColor === "rgb(255, 255, 255)") && parseFloat(c.borderTopLeftRadius) >= 8 && q.width > 120 && q.height > 40) {
      ud.fliser++;
      var okS = /28px 56px/.test(c.boxShadow), okK = parseFloat(c.borderTopWidth) >= 1 && /222, 222, 222/.test(c.borderTopColor);
      if (!okS || !okK) ud.fliserFejl.push(navn(e) + " «" + (e.innerText || "").trim().slice(0, 24).replace(/\s+/g, " ") + "» skygge:" + (okS ? "ok" : (c.boxShadow === "none" ? "ingen" : "let")) + " kant:" + (okK ? "ok" : c.borderTopWidth + " " + c.borderTopColor));
    }
    var egen = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && /[A-Za-zÆØÅæøå]{2}/.test(n.textContent); });
    if (egen && (c.textTransform === "uppercase" || (parseFloat(c.letterSpacing) > 0.6 && /[A-ZÆØÅ]{3}/.test(e.innerText || "")))) ud.versaler.push(navn(e) + " «" + (e.innerText || "").trim().slice(0, 24) + "»");
  });
  ud.side = rod.id; ud.bb = Math.round(bb + scrollY); ud.scope = document.body.classList.contains("se-ens"); return ud;
};
/* ---- STUDIOENS: selve spærren ---- */
(async function () {
  var V = SE_V, W = innerWidth, fejl = [], N = 0;
  var ok = function (b, t) { N++; if (!b) fejl.push(t); };
  await V(2500);
  try { STUDIO_ENS_TIL = true; } catch (e) {}
  ok(typeof seAnvend === "function", "mønstret findes ikke (STUDIO_ENS_TIL/seAnvend)");
  SE_DATA();
  /* oprettelse uden net: et nyt emne lægges i listen, som basen ville gøre */
  try { b2NyEmne = async function (f, n, navn, rk) { var e = { id: "ny" + Date.now(), foraelder_id: f, niveau: n, navn: navn, raekkefolge: rk }; BIB2.emner.push(e); return e; }; } catch (e) {}
  var tlf = W < 761;
  for (var i = 0; i < SE_SIDER.length; i++) {
    var navn = SE_SIDER[i][0];
    try { await SE_SIDER[i][1](); } catch (e) { fejl.push(navn + " åbnede ikke: " + e.message); continue; }
    await V(1300);
    var u = SE_TAEL();
    ok(u.scope, navn + ": mønstret er ikke tændt på siden");
    var side = u.plus.filter(function (p) { return !/bn-plus/.test(p.hvad); }), bund = u.plus.filter(function (p) { return /bn-plus/.test(p.hvad); });
    var antal = tlf ? side.length + (bund.length ? 1 : 0) : side.length;
    ok(antal === 1, navn + ": " + antal + " plus på siden (skal være præcis 1): " + u.plus.map(function (p) { return p.tekst + "@" + p.x + "," + p.y; }).join(" | "));
    if (tlf) ok(side.length === 0, navn + ": plus på siden ud over bundmenuens: " + side.map(function (p) { return p.tekst; }).join(" | "));
    side.forEach(function (p) { ok(!p.iCover && p.y >= u.bb + 12, navn + ": plusset står på coverets skillelinje (y" + p.y + ", coverets kant y" + u.bb + ")"); });
    /* BIBSAM (Idas lås 20/12): hver note har sit eget ⋯ (Omdøb · Flyt · Slet) — det tælles ikke som sidens ⋯, men må heller aldrig stå i coveret */
    u.prik.filter(function (p) { return p.note; }).forEach(function (p) { ok(!p.iCover, navn + ": notens ⋯ står i coveret"); });
    var prik = u.prik.filter(function (p) { return !/^Mere/.test(p.tekst) && !p.note; });
    ok(prik.length <= 1, navn + ": " + prik.length + " ⋯ på siden");
    prik.forEach(function (p) { ok(!p.iCover && p.y >= u.bb + 12, navn + ": ⋯ står i coveret (y" + p.y + ")"); });
    ok(u.fliserFejl.length === 0, navn + ": hvide fliser uden låst skygge og kant: " + u.fliserFejl.slice(0, 3).join(" | "));
    ok(u.versaler.length === 0, navn + ": versaler: " + u.versaler.slice(0, 3).join(" | "));
    /* ⋯ skal åbne noget, der virker */
    if (prik.length) {
      var k = [].find.call(document.querySelectorAll("#bf3RumTgl button, #klipHeadTgl button"), function (x) { return x.getClientRects().length; });
      if (k) { k.click(); await V(500);
        var valg = [].filter.call(document.querySelectorAll("#bsFlytMenu button, #bsFlytMenu [onclick], .bs-flyt-ark button, .bs-flyt-ark [onclick], .dd-menu button, .dd-menu [onclick], [role=menu] [role=menuitem]"), function (x) { return x.getClientRects().length && (x.innerText || x.getAttribute("aria-label") || "").trim(); }).map(function (x) { return (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0]; }).filter(function (t) { return t !== "Luk"; });
        ok(valg.length > 0, navn + ": ⋯ åbner intet, der virker");
        if (/^bib-underrum/.test(navn)) ok(valg.every(function (t) { return /^(Omdøb|Flyt|Slet)$/.test(t); }) && valg.length === 3, navn + ": ⋯ skal kun have Omdøb · Flyt · Slet, har: " + valg.join(" · "));
        console.log("SELE STUDIOENS INFO " + W + " " + navn + " ⋯: " + valg.join(" · "));
        try { bsFlytLuk(); } catch (e) {} try { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); } catch (e) {} await V(300);
      }
    }
    /* Notion-rækken. Idas lås 20/12 (BIBSAM) vælter rækkerne i listen: plusset er eneste vej ind, og valget åbner rækken dér, hvor det nye står */
    var sam = typeof BIB_SAM_TIL !== "undefined" && BIB_SAM_TIL === true;
    if (sam && /^bib-/.test(navn) && navn !== "bib-underrum") ok(!document.querySelector('#mrRumSideHost .se-nyrk'), navn + ": der står plus-rækker i listen (lås 20/12: kun plusset)");
    if (sam && navn === "bib-doer") { bsamNyHer("emneI", "d1"); await V(300); var r0 = document.querySelector('.se-nyrk[data-se-ny="emneI"] input'); if (r0) r0.closest(".se-nyrk").dataset.seNy = "emneI"; }
    if (sam && navn === "bib-doer") {
      var inp2 = document.querySelector('.se-nyrk[data-se-ny="emneI"] input'); ok(!!inp2 && document.activeElement === inp2, "bib-doer: plussets »Nyt emne« åbner ingen række med fokus");
      if (inp2) { inp2.value = "Prøveemne"; inp2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(800);
        var fl2 = [].find.call(document.querySelectorAll(".bb-doer"), function (x) { return x.textContent.trim() === "Prøveemne"; });
        ok(!!fl2, "bib-doer: Enter i rækken oprettede ikke emnet på siden");
        ok(!!(BIB2.vis.dor === "d1" && !BIB2.vis.emne), "bib-doer: siden skiftede efter Enter (man skal blive og kunne gå ind i det)");
        var ny2 = document.querySelector('.se-nyrk[data-se-ny="emneI"] input'); ok(!!ny2 && ny2.value === "", "bib-doer: rækken er ikke tom og klar igen");
        if (fl2) { fl2.click(); await V(500); ok(!!(BIB2.vis.emne && b2Emne(BIB2.vis.emne) && b2Emne(BIB2.vis.emne).navn === "Prøveemne"), "bib-doer: det nye emne kan ikke åbnes"); bib2Gaa("dor", "d1"); await V(400); }
      }
    }
    if (!sam && /^bib-(forside|doer)$/.test(navn)) ok(!!document.querySelector('.se-nyrk[data-se-ny="emne"] input[placeholder="Nyt underemne"]'), navn + ": rækken »Nyt underemne« mangler nederst");
    if (!sam && /^bib-(emne|raekke-aaben|tomt-emne)$/.test(navn)) ok(!!document.querySelector('.se-nyrk[data-se-ny="dropdown"]'), navn + ": rækken »Ny dropdown« mangler");
    if (!sam && navn === "bib-emne") ok(!!document.querySelector('.se-nyrk[data-se-ny="note"]'), navn + ": rækken »Ny note« mangler i dropdownen");
    if (!sam && navn === "bib-doer") {
      var inp = document.querySelector('.se-nyrk[data-se-ny="emne"] input');
      if (inp) { inp.focus(); inp.value = "Prøveemne"; inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(700);
        var fl = [].find.call(document.querySelectorAll(".bb-doer"), function (x) { return x.textContent.trim() === "Prøveemne"; });
        ok(!!fl, "bib-doer: Enter i »Nyt underemne« oprettede ikke emnet på siden");
        ok(!!(BIB2.vis.dor === "d1" && !BIB2.vis.emne), "bib-doer: siden skiftede efter Enter (man skal blive og kunne gå ind i det)");
        var ny = document.querySelector('.se-nyrk[data-se-ny="emne"] input'); ok(!!ny && ny.value === "", "bib-doer: rækken er ikke tom og klar igen");
        if (fl) { fl.click(); await V(500); ok(!!(BIB2.vis.emne && b2Emne(BIB2.vis.emne) && b2Emne(BIB2.vis.emne).navn === "Prøveemne"), "bib-doer: det nye emne kan ikke åbnes"); bib2Gaa("dor", "d1"); await V(400); }
      }
    }
  }
  console.log(fejl.length ? "SELE STUDIOENS FEJL " + W + ": " + fejl.length + " af " + N + " — " + fejl.slice(0, 8).join(" ¦ ") : "SELE STUDIOENS OK " + W + ": " + N + " prøver på " + SE_SIDER.length + " sider");
})();
