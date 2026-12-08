/* v____ · HVER STATUS, CRM VISER, KAN REDIGERES (spærre for fejlen 8/12, Ida: »jeg gerne vil ændre egenskaben kunde til at hedde aktiv. Men kunde findes slet ikke når jeg går op
   for at redigere egenskaber??«). Kundekoder uden valgt status viste det indbyggede ord »Kunde«, som ikke er en af Idas egne statusser. Prøven sår en kunde uden valgt status,
   åbner CRM og kræver, at hver status, en række viser, står blandt statusserne under »Redigér egenskaber« (crmStAlle uden arkiverede). Køres af koer.sh i Backstage-selen på 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, navne = [];
  try {
    VIRKSOMHEDSKODER["PROEVECRM1"] = { virksomhed: "Prøvebutikken", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    visDashSide("crm"); await V(3000);
    navne = crmStAlle().filter(function (v) { return v && !v.arkiv; }).map(function (v) { return String(v.n); });
    if (navne.length < 3) fejl.push("kun " + navne.length + " statusser under »Redigér egenskaber« — prøven måler ikke det, den skal");
    var egen = crmKodeSt("PROEVECRM1"); if (navne.indexOf(egen) < 0) fejl.push("en kunde uden valgt status vises som »" + egen + "«, som ikke står under »Redigér egenskaber« (" + navne.join(" · ") + ")");
    var rk = Object.keys(CRM_RK || {}); if (!rk.length) fejl.push("CRM har ingen rækker i prøven");
    rk.forEach(function (k) { var st = String(CRM_RK[k].st || "").trim(); if (!st) return; n++; if (navne.indexOf(st) < 0) fejl.push("rækken »" + String(CRM_RK[k].navn || k).slice(0, 30) + "« viser status »" + st + "«, som ikke kan redigeres"); });
    /* det, øjet ser: statuspillerne i tabellen */
    [].forEach.call(document.querySelectorAll("#dside-crm .crm2-st"), function (e) { var t = (e.textContent || "").trim(); if (t && navne.indexOf(t) < 0 && fejl.length < 12) fejl.push("pillen »" + t + "« i CRM står ikke under »Redigér egenskaber«"); });
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE CRMSTATUS FEJL: " + f); });
  console.log(fejl.length ? "SELE CRMSTATUS FEJL: " + fejl.length + " fund" : "SELE CRMSTATUS OK: " + n + " viste statusser i CRM står alle under »Redigér egenskaber« (" + navne.length + " statusser)");
}, 3500);
