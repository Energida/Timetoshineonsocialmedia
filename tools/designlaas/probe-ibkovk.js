/* OVERKANT på kundens indbakke A (Idas valg 15/12): fem tilstande med de store, grimme datasæt — intet skrives i basen */
var OVERKANT_FLADE = 'kunde';
var OVERKANT_SIDER = [
  ["indbakke A · listen", function () { IBK_FORSLAG = "a"; window.ygtHold = function () { return true; }; window.kundeBeskedSetGem = async function () { return 0; }; IBK_FANE = "ind"; IBK_NY = false; IBK_AABEN = ""; indbakkenAaben(); }],
  ["indbakke A · åben besked", function () { var b = (KUNDE_BESKEDER || []).filter(function (x) { return x && x.t && x.fra !== "kunde"; }); IBK_AABEN = b.length ? String(b[b.length - 1].id) : ""; IBK_NY = false; IBK_FANE = "ind"; indbakkenAaben(); }],
  ["indbakke A · åben besked med svar", function () { var b = (KUNDE_BESKEDER || []).filter(function (x) { return x && x.t && x.fra !== "kunde"; }); IBK_AABEN = b.length ? String(b[0].id) : ""; IBK_NY = false; IBK_FANE = "ind"; indbakkenAaben(); }],
  ["indbakke A · ny besked", function () { IBK_AABEN = ""; IBK_NY = true; IBK_FANE = "ind"; indbakkenAaben(); var f = document.getElementById("ibkNy"); if (f) { f.value = "https://www.energida.dk/" + "langtordudenmellemrum".repeat(20); try { ibkVoks(f); } catch (e) {} } }],
  ["indbakke A · Sendt", function () { IBK_NY = false; IBK_FANE = "sendt"; indbakkenAaben(); }]
];
/* OVERKANT — INTET GÅR UD OVER KANTEN (Idas ordre 15/12 via Le Chef, ordret: »hvordan kan mit system se sådan her ud?! vi er nødt til at få en kontrol på inden noget bliver bygget at jeg kan stole på det her ikke sker!!«;
   set på live 3712: Backstage › Indbakken, højre spalte (»Fra ACORNS.dk …«, »Vælg«) skåret af ved skærmkanten, lange tekster uden ramme).
   Prøven åbner HVER side fra sidelisten (koer.sh lægger probe-sider.js' eller probe-backstage.js' SIDER foran som OVERKANT_SIDER, så en ny side kommer med af sig selv), efter at appen er fyldt med
   STORE, GRIMME DATASÆT (graaData): 150 beskeder og kunder, lange kundenavne, links på over 200 tegn uden mellemrum, tomme felter. Intet skrives i basen — kun i hukommelsen.
   For hver side måles: (1) siden ruller ikke sidelæns; (2) intet synligt element krydser vinduets kant, medmindre det står i en vandret rulleflade (overflow-x auto/scroll); (3) ingen tekst skæres af
   en forælder (overflow hidden) uden … eller linjeklip; (4) ingen tekst går ud over sin flise (rundet hjørne og kant/skygge); (5) to tekster står ikke oven i hinanden.
   Køres af koer.sh på 390, 768, 1000, 1280, 1440 og 1920 (kunde og Backstage) og hver nat mod live i Sikkerhedstjekket (ALARM i morgenrapporten). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var FLADE = (typeof OVERKANT_FLADE !== "undefined" && OVERKANT_FLADE) || (document.body.classList.contains("dash-mode") ? "dash" : "kunde");
  var SIDERNE = (typeof OVERKANT_SIDER !== "undefined" && OVERKANT_SIDER) || [];
  var fejl = [], maalt = 0, W = innerWidth;
  var LANG = "https://www.energida.dk/" + "langtordudenmellemrumsomaldrigstopper".repeat(6);
  var NAVN = "Wunderwear Skandinavisk Undertøjsdesign og Livsstil ApS København Nordvest";
  function graaData() {
    var d = (function () { try { return datoDK(); } catch (e) { return new Date().toISOString().slice(0, 10); } })();
    try { Object.keys(VIRKSOMHEDSKODER).slice(0, 40).forEach(function (k, i) { if (VIRKSOMHEDSKODER[k]) VIRKSOMHEDSKODER[k].virksomhed = i % 7 === 3 ? "" : NAVN + " " + i; }); } catch (e) {}
    var koder = []; try { for (var i = 0; i < 150; i++) { var k = "OVK" + String(1000 + i); VIRKSOMHEDSKODER[k] = { virksomhed: i % 9 === 4 ? "" : NAVN + " " + i, forloeb: "YOU GOT THIS — DETAIL", type: i % 2 ? "kursus" : "abonnement", aktiv: true }; koder.push(k); } } catch (e) {}
    var besk = function (i, kode) { return { id: "ovk" + i, kode: kode, t: i % 11 === 5 ? "" : (i % 3 ? "Kan du se på linket " + LANG + " før torsdag?" : LANG), af: i % 2 ? NAVN : "Ida", fra: i % 2 ? "kunde" : "ida", dato: d, til: NAVN }; };
    try { BF3_BESKEDER = koder.map(function (k, i) { return besk(i, k); }); } catch (e) {}
    try { KUNDE_BESKEDER = koder.map(function (k, i) { var b = besk(i, k); delete b.kode; return b; }); window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; } catch (e) {}
    try { if (Array.isArray(OPGAVER)) for (var j = 0; j < 150; j++) OPGAVER.push({ id: "ovko" + j, titel: j % 10 === 7 ? "" : NAVN + " " + LANG.slice(0, 120), done: false, aktiv: true, ansvarlig: NAVN, deadline: d }); } catch (e) {}
    try { if (Array.isArray(IDEER)) for (var m = 0; m < 150; m++) IDEER.push({ id: "ovki" + m, titel: m % 10 === 7 ? "" : "Idé " + LANG, status: "Idé", dato: d, brief: { tekst: LANG } }); } catch (e) {}
  }
  var M4 = new Map();
  var gennemsigtig = function (e) { if (!e || e === document.documentElement) return false; return husk(M4, e, function (q) { return parseFloat(gcs(q).opacity) <= 0.05 || gennemsigtig(q.parentElement); }); };   /* et usynligt lag (fx indlæsningen med opacity 0) tæller ikke */
  var synlig = function (e) { if (!e.getClientRects().length) return false; var c = gcs(e); return c.visibility !== "hidden" && !gennemsigtig(e); };
  var CS = new Map(), gcs = function (e) { var c = CS.get(e); if (!c) { c = getComputedStyle(e); CS.set(e, c); } return c; };   /* én opslagning pr. element pr. side */
  var M1 = new Map(), M2 = new Map(), M3 = new Map();
  var husk = function (m, e, f) { if (m.has(e)) return m.get(e); var v = f(e); m.set(e, v); return v; };
  var rulle0 = function (e) { for (var p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { var c = gcs(p); if (/auto|scroll/.test(c.overflowX)) return p; } return null; };
  var rulle = function (e) { return husk(M1, e, rulle0); };
  var fast0 = function (e) { for (var p = e; p && p !== document.body; p = p.parentElement) { var c = gcs(p); if (c.position === "fixed" || c.position === "sticky") return p; } return null; };
  var fast = function (e) { return husk(M2, e, fast0); };
  var erFlise = function (e) { var c = gcs(e); if (!(parseFloat(c.borderTopLeftRadius) >= 10)) return false; return c.boxShadow !== "none" || parseFloat(c.borderTopWidth) > 0; };
  var navn = function (e) { return (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")).slice(0, 50); };
  function maal(side) {
    CS = new Map(); M1 = new Map(); M2 = new Map(); M3 = new Map(); M4 = new Map();
    var her = [], add = function (t) { if (her.length < 4 && her.indexOf(t) < 0) her.push(t); };
    var se = document.scrollingElement || document.documentElement;
    if (se.scrollWidth > se.clientWidth + 1) add("siden ruller sidelæns (" + se.scrollWidth + " > " + se.clientWidth + ")");
    var rod = document.querySelector(FLADE === "dash" ? ".dside:not([style*='display: none']), #dashMain, body" : ".screen.active, body") || document.body;
    [].forEach.call(document.querySelectorAll("body *"), function (e) {
      if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") return; if (/^(script|style|template|br|option)$/i.test(e.tagName)) return;
      if (!synlig(e)) return; var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
      if (r.left < W - 1 && r.right > W + 1 || r.right > 1 && r.left < -1) { if (rulle(e)) return; var fa = fast(e); if (fa && (fa.getBoundingClientRect().left >= W - 1 || fa.getBoundingClientRect().right <= 1)) return;
        add(navn(e) + " krydser vinduets " + (r.right > W + 1 ? "højre kant (" + Math.round(r.right - W) + " px ude)" : "venstre kant (" + Math.round(-r.left) + " px ude)") + (e.textContent.trim() ? ": »" + e.textContent.trim().slice(0, 30) + "«" : "")); }
    });
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nd, tekster = [];
    while ((nd = tw.nextNode())) {
      var t = nd.textContent.trim(); if (t.length < 2) continue; var p = nd.parentElement; if (!p || !synlig(p) || p.closest("script,style,svg,option,select")) continue;
      var rg = document.createRange(); rg.selectNodeContents(nd); var bx = [].filter.call(rg.getClientRects(), function (b) { return b.width >= 1 && b.height >= 1; }); if (!bx.length) continue;
      var ru = rulle(p);
      for (var e = p, klip = null; e && e !== document.body; e = e.parentElement) { var c = gcs(e); if (c.overflowX === "hidden" || c.overflowX === "clip") { klip = e; break; } if (/auto|scroll/.test(c.overflowX)) break; }
      if (klip) { var kc = getComputedStyle(klip), kr = klip.getBoundingClientRect(), pc = getComputedStyle(p); var bevidst = kr.width <= 2 || kr.height <= 2 || kc.clip !== "auto" || kc.clipPath !== "none" || kc.textOverflow === "ellipsis" || pc.textOverflow === "ellipsis" || kc.webkitLineClamp !== "none" || pc.webkitLineClamp !== "none" || kc.display === "-webkit-box" || pc.display === "-webkit-box" || /gradient/.test(kc.webkitMaskImage || kc.maskImage || "") || /gradient/.test(pc.webkitMaskImage || pc.maskImage || "");   /* udtoning (mask-image) = bevidst klip */
        if (!bevidst && klip !== document.documentElement) bx.forEach(function (b) { if (b.right > kr.right + 2 && b.left < kr.right) add("tekst skæres af i " + navn(klip) + ": »" + t.slice(0, 30) + "« (" + Math.round(b.right - kr.right) + " px skjult)"); }); }
      if (klip) bx = bx.map(function (b) { var k = klip.getBoundingClientRect(); return { left: Math.max(b.left, k.left), right: Math.min(b.right, k.right), top: Math.max(b.top, k.top), bottom: Math.min(b.bottom, k.bottom), width: 0, height: b.height }; }).filter(function (b) { return b.right - b.left >= 1 && b.bottom - b.top >= 1; });   /* kun den del, der kan ses */
      if (!bx.length) continue;
      if (!ru) bx.forEach(function (b) { if (b.right > W + 1 && b.left < W) add("tekst går ud over vinduet: »" + t.slice(0, 30) + "« (" + Math.round(b.right - W) + " px ude)"); });
      var fl = husk(M3, p, function (q) { for (var f = q; f && f !== document.body; f = f.parentElement) { if (erFlise(f)) return f; } return null; });
      if (fl && !ru) { var fc = getComputedStyle(fl), fq = fl.getBoundingClientRect(); if (fc.overflowX === "visible") bx.forEach(function (b) { if (b.bottom <= fq.top + 1 || b.top >= fq.bottom - 1) return; var ud = Math.max(fq.left - b.left, b.right - fq.right); if (ud > 2) add("tekst går " + Math.round(ud) + " px ud over sin flise " + navn(fl) + ": »" + t.slice(0, 30) + "«"); }); }
      if (!fast(p) && !ru && tekster.length < 600) tekster.push({ b: bx[0], t: t, p: p });
    }
    for (var i = 0; i < tekster.length; i++) for (var j = i + 1; j < tekster.length; j++) { var a = tekster[i], b = tekster[j]; if (a.p === b.p || a.p.contains(b.p) || b.p.contains(a.p)) continue;
      var x = Math.min(a.b.right, b.b.right) - Math.max(a.b.left, b.b.left), y = Math.min(a.b.bottom, b.b.bottom) - Math.max(a.b.top, b.b.top);
      if (x > 4 && y > Math.min(a.b.height, b.b.height) * 0.5) add("to tekster står oven i hinanden: »" + a.t.slice(0, 20) + "« og »" + b.t.slice(0, 20) + "«"); }
    her.forEach(function (h) { fejl.push(side + ": " + h); });
  }
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    graaData();
    if (!SIDERNE.length) fejl.push("ingen sideliste — koer.sh lægger SIDER foran som OVERKANT_SIDER");
    for (var s = 0; s < SIDERNE.length; s++) {
      var nv = SIDERNE[s][0]; try { try { arkLuk(true); } catch (e) {} SIDERNE[s][1](); } catch (e) { continue; }
      await V(1100); window.scrollTo(0, 0); await V(100); maalt++;
      try { maal(nv); } catch (e) { fejl.push(nv + ": målingen fejlede (" + (e && e.message) + ")"); }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.slice(0, 40).forEach(function (f) { console.log("SELE IBKOVK FEJL " + W + " " + FLADE + ": " + f); });
  console.log(fejl.length ? "SELE IBKOVK FEJL " + W + " " + FLADE + ": " + fejl.length + " fund på " + maalt + " sider" : "SELE IBKOVK OK " + W + " " + FLADE + ": " + maalt + " sider med store datasæt — intet går ud over kanten, ud over sin flise eller oven i hinanden");
}, 3500);
