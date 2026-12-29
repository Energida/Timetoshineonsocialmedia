/* OPGAVESYNLIG (ren fejl 29/12, Idas egen melding via Chef: »når man giver en opgave inde på et stykke content … så har vi haft problemer med, at det ikke kom frem ud på forsiden«).
   Fem opgaver: frist i dag, i morgen, i dag + 3, i dag + 4 og uden frist. Målt under »I dag«, den aktuelle uge og »Alle« på kundens Forside og (390) i telefonens Content kalender,
   hen over årsskiftet: i dag, med uret på 31/12 og på 1/1. b2b: en opgave følger opslagets vindue (frist senest i dag + 3 under »I dag«), og en opgave uden frist står under »I dag« og
   den aktuelle uge, nederst. YOU GOT THIS (vagten, til Ida har klikket): listen er som før. Basen røres ikke; opgaverne lægges kun i hukommelsen og fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var FS = 0, RD = window.Date, glF = HF_FILTER, glP = HF_PERSON, glOff = HU_OFF, glVal = HU_VALGT, glType = null;
  var ur = function (iso) { if (!iso) { window.Date = RD; return; } var off = new RD(iso + "T10:00:00").getTime() - RD.now(); var F = function () { var a = [].slice.call(arguments); return a.length ? new (Function.prototype.bind.apply(RD, [null].concat(a)))() : new RD(RD.now() + off); }; F.prototype = RD.prototype; F.now = function () { return RD.now() + off; }; F.parse = RD.parse; F.UTC = RD.UTC; window.Date = F; };
  var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var plus = function (d0, k) { var d = new RD(d0.getTime()); d.setDate(d.getDate() + k); return d; };
  var ryd = function () { for (var j = OPGAVER.length - 1; j >= 0; j--) if (/^proeve-opgsyn-/.test(String(OPGAVER[j].id))) OPGAVER.splice(j, 1); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { glType = CURRENT_DEF.type; } catch (e) {} try { FS = current; } catch (e) {}   /* kundens Forside er den fane, appen åbner på */
    var DAGE = [null, "2026-12-31", "2027-01-01"];
    for (var di = 0; di < DAGE.length; di++) {
      ur(DAGE[di]); var nu = new Date(); var d0 = new RD(nu.getFullYear(), nu.getMonth(), nu.getDate(), 12), dn = iso(d0);
      var man = plus(d0, -((d0.getDay() + 6) % 7)), son = plus(man, 6), fra = iso(man), til = iso(son);
      ryd();
      var OPG = [["i dag", 0], ["i morgen", 1], ["plus tre", 3], ["plus fire", 4], ["uden frist", null]].map(function (p) { return { id: "proeve-opgsyn-" + p[0].replace(/ /g, "-"), titel: "PRØVE OPGSYN " + p[0], deadline: p[1] === null ? null : iso(plus(d0, p[1])), done: false, aktiv: true, kode: currentKode, k: p[1] }; });
      OPG.forEach(function (o) { var c = Object.assign({}, o); delete c.k; OPGAVER.push(c); });
      var forvent = function (f, ygt) { return OPG.filter(function (o) { if (f === "alle") return true; if (o.deadline === null) return !ygt; if (f === "idag") return o.deadline <= (ygt ? dn : iso(plus(d0, 3))); return o.deadline >= fra && o.deadline <= til; }).map(function (o) { return o.titel; }); };
      var visDom = function (rod) { return [].map.call(rod.querySelectorAll(".hf-rk"), function (r) { var m = ren(r.textContent).match(/PRØVE OPGSYN (i dag|i morgen|plus tre|plus fire|uden frist)/); return m ? m[0] : ""; }).filter(Boolean); };
      var tjek = function (hvor, f, fik, ygt) { n++; var v = forvent(f, ygt); var ok = v.length === fik.length && v.every(function (t) { return fik.indexOf(t) > -1; }); if (!ok) fejl.push((DAGE[di] || "i dag " + dn) + " · " + hvor + " · " + f + ": forventet [" + v.join(", ") + "], fik [" + fik.join(", ") + "]");
        if (!ygt && f !== "alle" && fik.indexOf("PRØVE OPGSYN uden frist") > -1) { n++; if (fik[fik.length - 1] !== "PRØVE OPGSYN uden frist") fejl.push((DAGE[di] || dn) + " · " + hvor + " · " + f + ": opgaven uden frist står ikke nederst (" + fik.join(", ") + ")"); } };
      HU_OFF = 0; HU_VALGT = null; HF_PERSON = "*";
      /* b2b: Forsiden (DOM) og funktionen selv */
      try { CURRENT_DEF.type = glType === "kursus" ? "contentstudio" : glType; } catch (e) {}
      try { showTab(FS); } catch (e) {}
      for (var fi = 0, FL = ["idag", "uge", "alle"]; fi < FL.length; fi++) {
        HF_FILTER = FL[fi]; try { hjemUgeTegn(); } catch (e) {} await V(700);
        var rod = [].filter.call(document.querySelectorAll(".hf-dsg"), function (q) { return q.getClientRects().length; })[0];
        n++; if (!rod) { fejl.push((DAGE[di] || dn) + " · Forsiden · " + FL[fi] + ": »Det skal gøres« står ikke på siden"); continue; }
        tjek("Forsiden", FL[fi], visDom(rod), false);
      }
      /* b2b: telefonens Content kalender (samme liste) */
      if (innerWidth < 768) {
        try { showTab(8); } catch (e) {} await V(1500);
        for (var ki = 0, KL = ["idag", "uge", "alle"]; ki < KL.length; ki++) {
          HF_FILTER = KL[ki]; try { hjemUgeTegn(); } catch (e) {} await V(900);
          var k8 = document.getElementById("kalUgeTlf"), r8 = k8 && k8.querySelector(".hf-dsg");
          n++; if (!r8) { fejl.push((DAGE[di] || dn) + " · Content kalender · " + KL[ki] + ": »Det skal gøres« står ikke i kalenderen"); continue; }
          tjek("Content kalender", KL[ki], visDom(r8), false);
        }
        try { showTab(FS); } catch (e) {}
      }
      /* YOU GOT THIS (vagten): listen er uændret — i dag kun frist i dag, ingen opgave uden frist uden for »Alle« */
      try { CURRENT_DEF.type = "kursus"; } catch (e) {}
      n++; if (!huYgtFoer8()) fejl.push("YOU GOT THIS-tilstanden blev ikke sat (huYgtFoer8 falsk)");
      for (var yi = 0, YL = ["idag", "uge", "alle"]; yi < YL.length; yi++) { HF_FILTER = YL[yi]; tjek("YOU GOT THIS (vagt)", YL[yi], visDom((function () { var w = document.createElement("div"); w.innerHTML = hfOpgaver(true); return w; })()), true); }
      if (innerWidth < 768) {
        try { showTab(8); } catch (e) {} await V(1500); HF_FILTER = "idag"; try { hjemUgeTegn(); } catch (e) {} await V(900);
        var ky = document.getElementById("kalUgeTlf"), ry = ky && ky.querySelector(".hf-dsg");
        n++; if (!ry) fejl.push((DAGE[di] || dn) + " · YOU GOT THIS · Content kalender: »Det skal gøres« mangler"); else tjek("YOU GOT THIS Content kalender", "idag", visDom(ry), true);
        try { showTab(FS); } catch (e) {}
      }
      try { CURRENT_DEF.type = glType; } catch (e) {}
      ryd(); ur(null);
    }
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally {
    window.Date = RD; ryd(); try { CURRENT_DEF.type = glType; } catch (e) {}
    HF_FILTER = glF; HF_PERSON = glP; HU_OFF = glOff; HU_VALGT = glVal; try { showTab(FS); } catch (e) {} try { hjemUgeTegn(); } catch (e) {}
  }
  fejl.forEach(function (f) { console.log("SELE OPGAVESYNLIG FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE OPGAVESYNLIG FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE OPGAVESYNLIG OK " + innerWidth + ": opgaverne følger opslagets vindue under »I dag«, uden frist står nederst under »I dag« og ugen; YOU GOT THIS uændret (vagten) — i dag, 31/12 og 1/1 (" + n + " tjek)");
})();
