/* OVERSKRIFTUDE (DESIGNLÅS 22/12 kl. ca. 23.10, Ida ordret: »poppins overskrifterne skal også udenfor baggrundsrammen vil du ikke sørge for det står i designlåsen«).
   Grov prøve, der FØRST KUN ADVARER: finder Poppins-overskrifter, der står INDE i en baggrundsflise, på kundeappens sider og Backstages sider, på 390 og 1440.
   koer.sh sætter OU_FLADE = "kunde" eller "dash" foran koden.
   OVERSKRIFT: synligt element med Poppins og (h1–h4 · eller vægt mindst 600 · eller en kendt sektions-/dagsoverskriftsklasse, fx .hf-dh og .hf-sek).
     Ikke overskrifter: knapper, chips, felter, tekst i en knap/et link/en trykbar række, og titler INDE i en række eller et kort (fx opslagets titel).
   BAGGRUNDSFLISE: nærmeste forfader med egen synlig baggrund (forskellig fra baggrunden bag den) eller skygge eller kant hele vejen rundt,
     og som er tydeligt større end overskriften. Popups, ark, modaler og covere (baggrundsbillede) tæller ikke — der står overskriften i arkets egen top.
   Skriver én linje pr. fund og til sidst »SELE OVERSKRIFTUDE ADVARSEL <n> fund« eller »SELE OVERSKRIFTUDE OK«. */
var OU_F = (typeof OU_FLADE === "string") ? OU_FLADE : "kunde";
/* BLOKERENDE PÅ KUNDENS FORSIDE (Le Chef 23/12, HJOVK): når kontakten hjovkTil er tændt (eller OU_HJOVK = true foran koden, som tænder den), er et fund på siden »hjem« en FEJL,
   som porten falder på (»SELE OVERSKRIFTUDE FEJL …«). Alle andre sider — og forsiden med kontakten slukket — advarer som før. */
var OU_HJ = (typeof OU_HJOVK !== "undefined" && !!OU_HJOVK);
function ouHjBlok() { try { return OU_F === "kunde" && (OU_HJ || (typeof hjovkTil === "function" && hjovkTil())); } catch (e) { return false; } }
var OU_HJFEJL = [];
var OU_KUNDE = [
  ["hjem", function () { showTab(3); }],
  ["idebanken", function () { showTab(2); ibnFaneVis("min"); }],
  ["energidas idebank", function () { showTab(2); ibnFaneVis("energida"); }],
  ["inspiration", function () { showTab(2); ibVis("insp"); }],
  ["arkiv", function () { showTab(2); ibVis("arkiv"); }],
  ["content (kalenderen)", function () { showTab(8); }],
  ["performance", function () { openMaal(); }],
  ["indbakken", function () { indbakkenAaben(); }],
  ["vaerktoej", function () { var l = typeof vkLaast === "function" ? vkLaast : null; if (l) vkLaast = function () { return false; }; try { vaerktoejAaben(); } finally { if (l) vkLaast = l; } }],
  ["drejebog", function () { drejebogAaben(); }],
  ["tema", function () { temaAaben(); }],
  ["maalsaetninger", function () { tilpasAaben("maal"); }],
  ["tilpas", function () { tilpasAaben("drejebog"); }],
  ["forloeb", function () { openForloeb(); }],
  ["profil", function () { minProfilAaben(); }],
  ["lektion", function () { OB_SKEMA = true; showTab(12); visLektion(KURSUS_LEKTIONER[0].id); }]
];
var OU_DASH = [["hjem", function () { visDashSide("overblik"); }], ["crm", function () { visDashSide("crm"); }], ["salg", function () { mrGaaTil("salg"); }], ["mails", function () { mrGaaTil("mails"); }], ["content studio", function () { csStudioAabn(); }], ["energidas idebank (Backstage)", function () { csIbAabn(); }], ["skabeloner", function () { mrGaaTil("csskabeloner"); }], ["tekster til indholdssojlerne", function () { mrGaaTil("cstekster"); }], ["guider", function () { mrGaaTil("csguider"); }], ["energidas content studio", function () { mrGaaTil("contentstudio"); }], ["optagestudie", function () { visDashSide("klip"); }], ["workout", function () { mrGaaTil("oevelser"); }], ["mine rum", function () { visDashSide("energida"); }], ["indbakken", function () { visDashSide("indbakke"); }], ["get shit done", function () { visDashSide("gsd"); }], ["oekonomi", function () { visDashSide("budget"); }], ["health coach", function () { visDashSide("healthcoach"); }], ["opgavebiblioteket", function () { visDashSide("opgbib"); }]];
/* kendte sektions- og dagsoverskrifter (fundet i index.html): .hf-dh (kalenderens og Hjems dagsoverskrift), .hf-sek, .cf-sek, .pf-sek, .bs-sek, .ibn-sek … */
var OU_KENDT = /(^|\s)([a-z0-9]+-(sek|sekh|sekl|sekhoved|dh|ovs)|overskrift|p-overskrift)(\s|$)/;
var OU_KNAP = "button, a, input, textarea, select, label, [onclick], [role='button'], [role='tab'], [contenteditable='true'], .dbtn, [class*='chip'], [class*='pille']";
var OU_RAEKKE = /(^|[\s-])(rk|row|raekke|kort|card|post|item|rad)(\s|$|-)/;
var OU_ARK = /(^|[\s-])(ark|modal|popup|pop|sheet|slor|overlay|dialog)(\s|$|-)/;
function ouKl(e) { return (e.className && e.className.toString().trim().split(/\s+/).slice(0, 2).join(".")) || e.tagName.toLowerCase(); }
function ouSynlig(e) { var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; var cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false; return !e.closest("[hidden]"); }
function ouAlfa(c) { var m = (c || "").match(/rgba?\(([^)]+)\)/); if (!m) return 0; var p = m[1].split(","); return p.length > 3 ? parseFloat(p[3]) : 1; }
function ouBagved(e) { var p = e.parentElement; while (p) { var cs = getComputedStyle(p); if (ouAlfa(cs.backgroundColor) > 0.5) return cs.backgroundColor.replace(/\s/g, ""); p = p.parentElement; } return "rgb(255,255,255)"; }
function ouKant(cs) { return ["Top", "Right", "Bottom", "Left"].every(function (s) { return parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none" && ouAlfa(cs["border" + s + "Color"]) > 0.1; }); }
function ouErOverskrift(e) {
  if (!ouSynlig(e)) return false;
  var cs = getComputedStyle(e); if (!/poppins/i.test(cs.fontFamily)) return false;
  var t = (e.innerText || "").replace(/\s+/g, " ").trim(); if (t.length < 2 || t.length > 80) return false;
  var h = /^H[1-4]$/.test(e.tagName), kendt = OU_KENDT.test((e.className || "").toString()), tyk = parseInt(cs.fontWeight, 10) >= 600 && parseFloat(cs.fontSize) >= 15;
  if (!(h || kendt || tyk)) return false;
  if (!(h || kendt) && !/^(block|flex|list-item|grid)$/.test(cs.display)) return false;   /* en fed <b> inde i en tekst er ikke en overskrift */
  if (e.matches(OU_KNAP) || e.closest(OU_KNAP)) return false;
  if (e.querySelector("button, input, textarea, select")) return false;
  /* forælder med en overskrift indeni: kun den inderste tælles */
  var indre = e.querySelector("h1, h2, h3, h4"); if (indre && indre !== e) return false;
  return true;
}
function ouFlise(e, rod) {
  var p = e.parentElement, mellem = [];
  while (p && p !== rod && p !== document.body) {
    var cs = getComputedStyle(p), k = (p.className || "").toString();
    if (cs.position === "fixed" || OU_ARK.test(k) || p.getAttribute("role") === "dialog") return null;   /* popups, ark og modaler tæller ikke */
    if (cs.backgroundImage && cs.backgroundImage !== "none" && !/gradient/.test(cs.backgroundImage)) return null;   /* cover/hero */
    var bg = cs.backgroundColor.replace(/\s/g, ""), egen = ouAlfa(bg) > 0.5 && bg !== ouBagved(p), skygge = cs.boxShadow && cs.boxShadow !== "none", kant = ouKant(cs);
    if (egen || skygge || kant) {
      var a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
      if (b.height < a.height * 2 + 24 || b.width < 120) { mellem.push(p); p = p.parentElement; continue; }   /* ikke tydeligt større: en lille boks om selve overskriften */
      for (var i = 0; i < mellem.length; i++) { var mk = (mellem[i].className || "").toString(); if (OU_RAEKKE.test(mk) || mellem[i].matches(OU_KNAP) || getComputedStyle(mellem[i]).cursor === "pointer") return null; }   /* titel inde i en række eller et kort */
      if (OU_RAEKKE.test(k) && !/flise|blok|sektion|liste/.test(k) && !(/^H[1-4]$/.test(e.tagName) || OU_KENDT.test((e.className || "").toString()))) return null;   /* et korts egen titel (fx et opslag) */
      if (getComputedStyle(p).cursor === "pointer" || p.matches(OU_KNAP)) return null;   /* hele flisen er en trykbar række/et kort */
      return p;
    }
    mellem.push(p); p = p.parentElement;
  }
  return null;
}
var OU_FUND = [], OU_SET = {}, OU_N = 0, OU_SIDE = "start";
function ouMaal(rod) {
  [].forEach.call(rod.querySelectorAll("h1, h2, h3, h4, div, span, p, b, strong"), function (e) {
    if (e.closest("#sideNav, #burgerMenu, #virkMenu, #dashMenu, .bottom-nav, .bund-nav, nav, #versionsFod, .mb-baand")) return;
    if (!ouErOverskrift(e)) return; OU_N++;
    var f = ouFlise(e, rod); if (!f) return;
    var t = (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40);
    var noegle = OU_SIDE + "|" + ouKl(e) + "|" + ouKl(f) + "|" + t; if (OU_SET[noegle]) return; OU_SET[noegle] = 1;
    OU_FUND.push("side=" + OU_SIDE + " »" + t + "« [" + ouKl(e) + "] i flisen [" + ouKl(f) + "]");
    if (OU_SIDE === "hjem" && ouHjBlok()) OU_HJFEJL.push("»" + t + "« [" + ouKl(e) + "] i flisen [" + ouKl(f) + "]");
  });
}
function ouLukAlt() { try { arkLuk(true); } catch (e) {} try { closeModal(); } catch (e) {} try { bsFlytLuk(); } catch (e) {} [].forEach.call(document.querySelectorAll(".modal-back.open,.modal-back.show,.modal-back.vis"), function (e) { e.classList.remove("open", "show", "vis"); }); [].forEach.call(document.querySelectorAll(".ark-slor, #arkSlor"), function (e) { e.remove(); }); }
var ouVent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
var OU_VAGT = setTimeout(function () { console.log("SELE OVERSKRIFTUDE ADVARSEL proben naaede ikke i maal (" + OU_F + " " + innerWidth + ") — sidste side: " + OU_SIDE); }, 170000);
setTimeout(async function () {
  try {
    for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await ouVent(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { dagensKortLuk(); } catch (e) {}
    var LISTE = OU_F === "dash" ? OU_DASH : OU_KUNDE, aabnet = 0, lukket = [];
    for (var i = 0; i < LISTE.length; i++) {
      OU_SIDE = LISTE[i][0];
      if (OU_HJ && OU_F === "kunde" && OU_SIDE === "hjem") { try { HJOVK_TAENDT = true; } catch (e) { window.HJOVK_TAENDT = true; } try { localStorage.setItem("hjovk", "1"); } catch (e) {} }
      try { LISTE[i][1](); if (OU_HJ && OU_F === "kunde" && OU_SIDE === "hjem") { try { hjemUgeTegn(); } catch (e) {} } } catch (e) { lukket.push(OU_SIDE); continue; }
      await ouVent(1100); ouLukAlt(); await ouVent(200);
      try { var ct = document.querySelector(".content"); if (ct) ct.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
      var rod;
      if (OU_F === "dash") rod = document.getElementById("dashMain") || document.body;
      else { var lv = document.getElementById("lekVis"); rod = (lv && lv.classList.contains("on")) ? lv : (document.querySelector(".screen.active") || document.body); }
      aabnet++; ouMaal(rod);
    }
    clearTimeout(OU_VAGT);
    OU_FUND.forEach(function (f) { console.log("SELE OVERSKRIFTUDE FUND " + OU_F + " " + innerWidth + " " + f); });
    var hvad = OU_F + " " + innerWidth + ": " + OU_N + " overskrifter paa " + aabnet + " sider" + (lukket.length ? " (aabnede ikke: " + lukket.join(", ") + ")" : "");
    if (ouHjBlok()) console.log(OU_HJFEJL.length ? "SELE OVERSKRIFTUDE FEJL " + OU_F + " " + innerWidth + " forsiden: " + OU_HJFEJL.length + " overskrifter inde i en flise | " + OU_HJFEJL.join(" | ") : "SELE OVERSKRIFTUDE FORSIDE OK " + OU_F + " " + innerWidth + " (kontakten HJOVK tændt: ingen overskrift inde i en flise)");
    try { if (OU_HJ) localStorage.removeItem("hjovk"); } catch (e) {}
    if (OU_FUND.length) console.log("SELE OVERSKRIFTUDE ADVARSEL " + OU_FUND.length + " fund (" + hvad + ")");
    else console.log("SELE OVERSKRIFTUDE OK (" + hvad + ")");
  } catch (e) { console.log("SELE OVERSKRIFTUDE ADVARSEL probe: " + (e && e.message) + " — " + OU_SIDE); }
}, 400);
