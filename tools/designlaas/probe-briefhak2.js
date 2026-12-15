/* BRIEFENS HAK 2 (fejltråden 15/12 for Le Chef — HAK 1440 på GitHub 3707–3711: »Kalenderen → brief« frøs 450–640 ms).
   MÅLT i CPU-profilen (CPU'en sat 8 gange ned): briefen ændrede sig efter første forberedelse, og ANDEN forberedelse målte hele siden forfra i én opgave (ca. 300 ms:
   pladsholderne, båndet, heroen, ensretteren på hele siden, luftvagten).
   Prøven (strukturel, uafhængig af maskinens fart): Kalenderen → brief; lige efter første forberedelse ændres briefen (en ny knap i felterne / en ændring i båndet).
   1) Ændringen uden for båndet: anden forberedelse kører ensretteren KUN på de ændrede elementer (aldrig hele siden), og hverken båndet eller heroen tegnes igen.
   2) Ændringen i båndet: båndet tegnes igen i anden forberedelse (det, der ændrede sig, måles altid).
   3) Begge gange er siden færdig, når den vises: en ny ensretning af hele siden ændrer ingen klasser (den nye knap har fået husets form). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var org = {}, glUpd = null, nr = 0, logF = [], aendr = null, iForb = 0, spor = [];
  var pak = function (nv, f) { var o = window[nv]; if (typeof o !== "function") return; org[nv] = o; window[nv] = function () { return f(o, this, arguments); }; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    glUpd = window.ideUpdate; window.ideUpdate = function () { return Promise.resolve(true); };
    IDEER.push({ id: "bh2", titel: "Sådan pakker vi en ordre", soejle: "Menneskene bag", type: "Reel", status: "Brief i gang", dato: new Date().toLocaleDateString("sv-SE"), brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "Vi viser, hvordan en ordre bliver pakket." } });
    showTab(8); await V(2500);
    ["ensTegn", "heroPas", "markbaandTegn"].forEach(function (nv) { pak(nv, function (o, d, a) { if (iForb === 2) logF.push({ nv: nv, liste: nv === "ensTegn" && Array.isArray(a[1]) ? a[1] : null }); return o.apply(d, a); }); });
    pak("skHoldForbered", function (o, d, a) { nr++; var gl = iForb; iForb = nr; try { return o.apply(d, a); } finally { iForb = gl; spor.push("forb" + nr); if (nr === 1 && aendr) { try { aendr(a[0].ny); } catch (e) { fejl.push("ændringen kunne ikke laves: " + e.message); } } } });
    pak("skHoldSlip", function (o, d, a) { spor.push("slip" + (a[0] === true ? "!" : "") + (SK_HOLD ? "(f" + (SK_HOLD.forb || 0) + ",r" + (SK_HOLD.rort || 0) + ")" : "-")); return o.apply(d, a); });
    async function scene(navn, f, saet) {
      nr = 0; logF = []; spor = []; aendr = saet; f();
      tjek(!!SK_HOLD, navn + ": intet hold — prøven måler ikke det, den skal");
      for (var i = 0; i < 60 && SK_HOLD; i++) await V(100);
      tjek(!SK_HOLD, navn + ": holdet slap ikke inden 6 sek.");
      tjek(nr >= 2, navn + ": siden blev ikke forberedt igen efter ændringen (" + nr + " forberedelser: " + spor.join(" ") + ") — prøven måler ikke det, den skal");
      return logF.slice();
    }
    var kort = function () { return [].filter.call(document.querySelectorAll("#screen8 [onclick*='openBrief']"), function (e) { return e.getClientRects().length; })[0]; };
    tjek(!!kort(), "Kalenderen har intet opslag at åbne");
    var faerdig = function (navn) {
      var sk = document.getElementById("screen7"); tjek(sk && sk.classList.contains("active") && !sk.hasAttribute("data-bs-hold"), navn + ": briefen står ikke fremme");
      if (!sk) return; var aend = 0, ae = [], mo = new MutationObserver(function (m) { aend += m.length; m.forEach(function (x) { ae.push(x.target); }); }); mo.observe(sk, { attributes: true, attributeFilter: ["class"], subtree: true });
      try { org.ensTegn(); } catch (e) {} mo.takeRecords().forEach(function (x) { aend++; ae.push(x.target); }); mo.disconnect();
      tjek(!aend, navn + ": en ny ensretning efter visningen ændrede " + aend + " klasser (" + ae.slice(0, 3).map(function (e) { return e.tagName + "." + String(e.className).split(" ")[0]; }).join(", ") + ") — siden var ikke færdig, da den blev vist");
    };
    if (kort()) {
      /* 1) ændringen ligger i briefens felter, uden for båndet */
      var ny1 = null;
      var l1 = await scene("Kalenderen → brief (ny knap i felterne)", function () { kort().click(); }, function (s) {
        var mål = [].find.call(s.querySelectorAll("#briefWrap, .brief-trin, .basis-kort, .content"), function (e) { return !e.closest(".mb-baand"); }) || s;
        var hylde = document.createElement("div"); hylde.className = "bh2-hylde"; ny1 = document.createElement("button"); ny1.type = "button"; ny1.className = "bh2-ny"; ny1.textContent = "Ny knap"; hylde.appendChild(ny1); ny1.setAttribute("onclick", "void 0"); mål.appendChild(hylde);
      });
      var e1 = l1.filter(function (x) { return x.nv === "ensTegn"; });
      tjek(e1.length && e1.every(function (x) { return x.liste; }), "1: anden forberedelse kørte ensretteren på HELE siden (" + e1.length + " kald, " + e1.filter(function (x) { return !x.liste; }).length + " uden liste) — kun det ændrede skal måles");
      tjek(e1.some(function (x) { return x.liste && x.liste.indexOf(ny1) > -1 && x.liste.indexOf(ny1.firstChild && ny1.firstChild.nodeType === 1 ? ny1.firstChild : ny1) > -1; }), "1: den nye knap blev ikke selv målt igen (kun beholderen — ensretteren måler ikke børnene)");
      tjek(!l1.some(function (x) { return x.nv === "markbaandTegn" || x.nv === "heroPas"; }), "1: båndet eller heroen blev tegnet igen, selv om ændringen lå uden for dem (" + l1.filter(function (x) { return x.nv !== "ensTegn"; }).map(function (x) { return x.nv; }).join(", ") + ")");
      faerdig("1");
      try { var hy = document.querySelector(".bh2-hylde"); if (hy) hy.remove(); } catch (e) {}
      showTab(8); for (var j = 0; j < 60 && SK_HOLD; j++) await V(100); for (var j2 = 0; j2 < 30 && !(document.getElementById("screen8") || {}).classList.contains("active"); j2++) await V(100); await V(1500);
      /* 2) ændringen ligger i båndet: båndet tegnes igen */
      if (kort()) {
        var l2 = await scene("Kalenderen → brief (ændring i båndet)", function () { kort().click(); }, function (s) {
          var bd = s.querySelector(".mb-baand"); if (!bd) { fejl.push("2: briefen har intet bånd at ændre"); return; } var x = document.createElement("span"); x.className = "bh2-baand"; x.textContent = " "; bd.appendChild(x);
        });
        tjek(l2.some(function (x) { return x.nv === "markbaandTegn"; }), "2: en ændring i båndet fik ikke båndet tegnet igen i anden forberedelse");
        faerdig("2");
        try { var bx = document.querySelector(".bh2-baand"); if (bx) bx.remove(); } catch (e) {}
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  Object.keys(org).forEach(function (k) { window[k] = org[k]; }); try { if (glUpd) window.ideUpdate = glUpd; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE BRIEFHAK2 FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFHAK2 FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BRIEFHAK2 OK " + innerWidth + ": " + n + " tjek (anden forberedelse måler kun det, der ændrede sig, og siden vises færdig)");
}, 3000);
