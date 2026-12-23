/* RULLEBJAELKE (REN FEJL, UX-politiet 23/12 på live 3938: på Content kalenderen 390 stod en grå lodret rullebjælke til højre for fanerne »Test · Ida · Begge« og »Indholdssøjler · Formater · Målgrupper«).
   .hf-pchips har overflow-x:auto (som tvinger overflow-y:auto), og fanernes trykflade (::after, 7 px over og under) stak 1 px ud under rækken, så rækken kunne rulles 1 px lodret — og Chrome med faste rullebjælker (Windows, Mac med mus) tegner en bjælke på 15 px.
   Spærre: på alle kundesider (dørene fra probe-sider.js) kan ingen synlig lille boks (under 200 px høj) med overflow auto/scroll rulles 1–8 px lodret eller vandret uden at være en rigtig rulleflade. Skriver SELE RULLEBJAELKE OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    var SIDER = [
  ["hjem", function () { showTab(3); }],
  ["idebanken", function () { showTab(2); ibnFaneVis("min"); }],
  ["energidas idebank", function () { showTab(2); ibnFaneVis("energida"); }],
  ["inspiration", function () { showTab(2); ibVis("insp"); }],
  ["arkiv", function () { showTab(2); ibVis("arkiv"); }],
  ["content", function () { showTab(8); }],
  ["performance", function () { openMaal(); }],
  ["indbakken", function () { indbakkenAaben(); }],
  ["vaerktoej", function () { var l = typeof vkLaast === "function" ? vkLaast : null; if (l) vkLaast = function () { return false; }; try { vaerktoejAaben(); } finally { if (l) vkLaast = l; } }],   /* VKLAAS10 (Ida 17/12): siden maales som efter modul 10; laasen maales af probe-vklaas10.js */
  ["drejebog", function () { drejebogAaben(); }],
  ["tema", function () { temaAaben(); }],
  ["maalsaetninger", function () { tilpasAaben("maal"); }],
  ["tilpas", function () { tilpasAaben("drejebog"); }],
  ["forloeb", function () { openForloeb(); }],
  ["profil", function () { minProfilAaben(); }],
  ["lektion", function () { OB_SKEMA = true; showTab(12); visLektion(KURSUS_LEKTIONER[0].id); }],   /* skemaet sendt, ellers maales laasens ark (28/9) */
  ["spoergsmaalsboblen", function () { var k = currentKode; currentKode = "ACORNS2026"; SBB.afs = "karina_p"; SBB.q = "Hvordan vasker jeg uldtrøjen, så den holder formen?"; sbbAabn(); currentKode = k; }]   /* kun hos Acorns (Ida 19/11) — sidst, saa koden ikke smitter af paa de andre sider */
];
    /* STORYMOBIL (Le Chef 23/12): storyens værktøj Tekst kunne rulles 7 px — storyen med åbent værktøj er med her */
    SIDER.push(["storyens tekst", function () { var d = new Date(); d = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      IDEER.push({ id: "proeve-rullebjaelke-story", titel: "Prøvestory", type: "Story", soejle: "Story", status: "Planlagt", dato: d, brief: { format: "Story", storytype: "Check-in" } }); openBriefSide("proeve-rullebjaelke-story");
      setTimeout(function () { var el = [].filter.call(document.querySelectorAll("#storySerie .ss-el.sf-ny"), function (x) { return x.getClientRects().length; })[0]; var b = el && [].filter.call(el.querySelectorAll(".sf-vk"), function (x) { return /Tekst/.test(x.textContent); })[0]; if (b && !el.querySelector(".sf-panel")) b.click(); }, 900); }]);
    for (var k = 0; k < SIDER.length; k++) {
      try { SIDER[k][1](); } catch (e) { fejl.push(SIDER[k][0] + ": kunne ikke åbnes"); continue; } await V(SIDER[k][0] === "storyens tekst" ? 3000 : 1800);
      var set = {};
      [].forEach.call(document.querySelectorAll("body *"), function (el) {
        if (!el.getClientRects().length) return; var r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 10 || r.right < 0 || r.left > innerWidth) return;
        var c = getComputedStyle(el); if (c.display === "none" || c.visibility === "hidden") return;
        var dy = el.scrollHeight - el.clientHeight, dx = el.scrollWidth - el.clientWidth;
        var ry = /auto|scroll/.test(c.overflowY), rx = /auto|scroll/.test(c.overflowX);
        if (!ry && !rx) return; if (el.clientHeight >= 200) return; n++;   /* hele sider og lister må gerne rulle, også få px, når indholdet er længere — kun små rækker og bokse måles */
        if (el === document.documentElement || el === document.body) return;
        if (ry && dy >= 1 && dy <= 8) set[String(el.className).trim().split(/\s+/)[0] + " lodret " + dy + " px"] = 1;
        if (rx && dx >= 1 && dx <= 8) set[String(el.className).trim().split(/\s+/)[0] + " vandret " + dx + " px"] = 1;
      });
      Object.keys(set).forEach(function (x) { fejl.push(SIDER[k][0] + ": " + x); });
    }
    console.log("SELE RULLEBJAELKE " + (fejl.length ? "FEJL " + W + ": " + fejl.slice(0, 14).join(" · ") + (fejl.length > 14 ? " … (" + fejl.length + " i alt)" : "") : "OK " + W + ": " + n + " rullebokse på " + SIDER.length + " sider"));
  } catch (e) { console.log("SELE RULLEBJAELKE FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
