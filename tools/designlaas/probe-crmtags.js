/* TAGS SKRIVES DIREKTE I CRM-TABELLEN, OGSÅ PÅ KUNDER MED KODE (Ida 10/12: »når jeg klikker i tags kolonnen, så kommer jeg ind på kunden - her skal jeg kunne skrive tag direkte ligesom ved status«).
   Som Ida i Backstage på 390 og 1440: en kunde med kode i CRM'et — klik i Tags-cellen åbner feltet »Tilføj tag« (ikke kunden), et nyt tag skrives og står i cellen bagefter. Intet gemmes (vaneGemRow er stoppet). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    window.vaneGemRow = function () { return Promise.resolve(true); };
    var aabnet = 0; var glK = window.kundeSideVis; window.kundeSideVis = function () { aabnet++; };
    VIRKSOMHEDSKODER["PROEVETAG1"] = { virksomhed: "Prøvebutikken", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    visDashSide("crm"); await V(3000); try { kunderneTegn(true); } catch (e) {} await V(800);
    var rk = Object.keys(CRM_RK).map(function (k) { return CRM_RK[k]; }).filter(function (r) { return r.erKode && r.kode === "PROEVETAG1"; })[0] || Object.keys(CRM_RK).map(function (k) { return CRM_RK[k]; }).filter(function (r) { return r.erKode; })[0];
    tjek(!!rk, "ingen kunde med kode i CRM'et");
    if (rk) {
      var celle = function () { return document.querySelector('.crm2-ra[data-rk="' + rk.key + '"] .crm2-c[data-k="tags"]'); };
      var c = celle(); tjek(!!c, "Tags-kolonnen står ikke i tabellen");
      if (c) {
        c.scrollIntoView({ block: "center", inline: "center" }); await V(200);
        c.click(); await V(500);
        tjek(aabnet === 0, "klik i Tags-cellen åbnede kunden i stedet for feltet");
        var f = document.getElementById("crmTagInd"); tjek(!!f && f.getClientRects().length > 0, "feltet »Tilføj tag« kom ikke frem");
        if (f) { f.value = "Prøvetag"; f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(900); }
        var c2 = celle(); tjek(!!c2 && /Prøvetag/.test(c2.textContent), "tagget står ikke i cellen bagefter (»" + (c2 && c2.textContent) + "«)");
        tjek(crmTagsPaa("k:" + rk.kode).indexOf("Prøvetag") > -1, "tagget er ikke gemt på kunden");
      }
    }
    window.kundeSideVis = glK;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE CRMTAGS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE CRMTAGS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE CRMTAGS OK " + innerWidth + ": tags skrives direkte i CRM-cellen på en kunde med kode (" + n + " tjek)");
}, 3500);
