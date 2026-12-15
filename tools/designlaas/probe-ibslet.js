/* KUNDEN KAN SLETTE I INDBAKKEN (Ida 10/12: »en kunde kan ikke slette i indbakken også! Dette skal vi også have gjort bedre så det fungerer!!«).
   Som kunde på 390 og 1440: et opslag med en dato i går står under »Er det postet?«. Rækken skal kunne slettes: på telefonen med husets swipe (data-slet),
   på computeren med knappen Slet (synlig, mindst 44 høj). Sletningen spørger først (»Er du sikker?«), opslaget bliver »Arkiveret« (intet tabes), og rækken er væk fra Indbakken. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — A måles i probe-ibk.js */
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [];
  var tjek = function (ok, t) { if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var d = new Date(Date.now() - 2 * 864e5); var ig = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: 987654, titel: "Prøveopslaget til sletning", status: "Planlagt", dato: ig, kode: currentKode });
    try { KUNDE_BESKEDER = (Array.isArray(KUNDE_BESKEDER) ? KUNDE_BESKEDER : []).concat([{ id: "proevebesked1", t: "Prøvebeskeden fra Ida", af: "Ida", dato: ig }]); } catch (e) {}
    indbakkenAaben(); await V(900);
    var rk = function () { return [].filter.call(document.querySelectorAll("#indbakkenWrap div"), function (x) { return x.querySelector(".ib-svar") && /Prøveopslaget til sletning/.test(x.textContent) && !x.parentElement.closest(".ib-svar"); }).pop(); };
    /* VENT, TIL RÆKKEN OG DENS SLET-KNAP STÅR (byggetråden 11/12: i den fulde port faldt 1440 med »ingen synlig Slet-knap« — maskinen var travl, og 900 ms var for kort) */
    for (var w = 0; w < 40; w++) { var r0 = rk(), k0 = r0 && r0.querySelector('.ib-slet-knap'); if (r0 && (innerWidth < 1000 || (k0 && k0.getBoundingClientRect().height >= 40))) break; if (w === 10 || w === 25) { try { indbakkenAaben(); } catch (e) {} } await V(250); }
    var setRk = [].filter.call(document.querySelectorAll("#indbakkenWrap div[onclick*='ibSetMark']"), function (x) { return !x.closest(".ib-svar"); }); window.__IBSET_N = setRk.length;
    setRk.forEach(function (x) { var t = (x.textContent || "").slice(0, 40); tjek(/ibSetMark\(/.test(x.getAttribute("data-slet") || ""), "rækken »" + t + "« kan ikke swipes væk"); if (innerWidth >= 1000) { var i = x.querySelector(".ib-slet-ikon"); var q = i && i.getBoundingClientRect(); tjek(!!q && q.width >= 28, "rækken »" + t + "« har ingen skraldespand på computeren"); } });
    var bk = function () { return [].filter.call(document.querySelectorAll("#indbakkenWrap div[data-slet], #indbakkenWrap div[onclick]"), function (x) { return /Prøvebeskeden fra Ida/.test(x.textContent) && !x.querySelector("div[onclick]"); }).pop(); };
    var b0 = bk(); tjek(!!b0, "prøvebeskeden fra Ida står ikke i Indbakken");
    if (b0) { if (innerWidth >= 1000) { var bi = b0.querySelector(".ib-slet-ikon"); if (bi) bi.click(); } else { try { new Function(b0.getAttribute("data-slet") || "")(); } catch (e) {} } await V(700); tjek(!bk(), "beskeden fra Ida står der stadig efter Slet"); }
    var r = rk(); tjek(!!r, "»Er det postet?«-rækken med prøveopslaget står ikke i Indbakken");
    if (r) {
      var rod = r.closest("[data-slet]") || r; tjek(/ibSletFlise\(/.test(rod.getAttribute("data-slet") || ""), "rækken har ingen sletning (data-slet) til swipe på telefonen");
      var k = r.querySelector(".ib-slet-knap"); var tlf = innerWidth < 1000;
      if (tlf) { tjek(!k || k.getBoundingClientRect().width === 0, "på telefonen står en skraldespand (låsen: swipe, ingen skraldespand)"); try { ibSletFlise("987654"); } catch (e) {} }
      else { var q = k && k.getBoundingClientRect(); tjek(!!q && q.width > 0 && q.height >= 40, "på computeren er der ingen synlig Slet-knap på rækken"); if (k) k.click(); }
      await V(400);
      var ja = document.querySelector("#bsFlytMenu .ark-ja-slet"); tjek(!!ja && /Er du sikker/.test(document.getElementById("bsFlytMenu").textContent), "sletningen spørger ikke først »Er du sikker?«");
      if (ja) ja.click(); await V(900);
      tjek(!rk(), "rækken står stadig i Indbakken lige efter Slet — den forsvinder først, når siden tegnes om (Ida 11/12)");   /* målt FØR nogen tegner Indbakken om */
      try { indbakkenAaben(); } catch (e) {} await V(600);
      var x = IDEER.filter(function (y) { return String(y.id) === "987654"; })[0];
      tjek(x && x.status === "Arkiveret", "opslaget blev ikke lagt i Arkivet (status: " + (x && x.status) + ")");
      tjek(!rk(), "rækken står stadig i Indbakken efter sletningen");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE IBSLET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBSLET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBSLET OK " + innerWidth + ": rækken under »Er det postet?« slettes (spørger først, opslaget i Arkivet, rækken væk) · " + (window.__IBSET_N || 0) + " andre rækker kan fjernes");
}, 600);
