/* BRIEFNY · DEN NYE MOBILBRIEF (Le Chef 27/12, 3-beslutning.md + 4-tillaeg-tastatur.md + bud 2 afsnit 9; Idas ordre: »en helt ny mobiludgave af briefen … uden at ændre computeren«).
   Prøven tænder BRIEFMOBIL_NY_TAENDT i siden (slukket i koden til Idas klik) og måler briefen på telefonen (390×844 og 360×740) med en titel på 72 tegn og rigtige tekster:
   skallen findes (body.bmn-paa), bundmenuen og tippet er væk, ‹ står i toppen og »Tilbage« under kortene er væk, »Næste« står ved skærmens nederste kant på alle Skriv-trin (også rullet i bund),
   »Gem ændringer« (Idas lås 22/11: altid ved »Næste«): på en KORT side ruller intet, og den står helt synlig over bjælken med mindst 16 px fri luft; på en LANG side står den aldrig halvt under bjælken
   i toppen og kommer helt fri med mindst 16 px luft i bund (bjælkens skygge rækker 16 op og må aldrig ligge på knappen). Intet position:fixed i bjælken, ét åbent kort ad gangen,
   lukkede rækker viser hele svaret (indhold ≤ felt), ingen tekst klippet i toppen, ingen versaler, trykfelter ≥ 44, felter ≥ 16 px, ingen vandret rul, »Næste« fører kort for kort og trinnet åbner i toppen uden fokus.
   På computeren (1440 og 1200): med kontakten tændt sættes bmn-paa aldrig, og briefens top, trin, bundmenu og knaprække står præcis, som med kontakten slukket.
   Modprøvet: falder på 4020 (da55a1d1: kontakten findes ikke, skallen er væk) og på 70c977d2 (»Gem ændringer« halvt under bjælken på Fang dem ved 390); består med 4521c8c5+. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth, H = innerHeight;
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var vis = function (e) { if (!e || !e.getClientRects().length) return false; for (var a = e; a && a !== document.documentElement; a = a.parentElement) { var c = getComputedStyle(a); if (c.display === "none" || c.visibility === "hidden" || c.opacity === "0") return false; } var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
  var R = function (e) { return e.getBoundingClientRect(); };
  var navn = function (e) { return "»" + String(e.innerText || e.value || e.getAttribute("aria-label") || e.className || e.tagName).trim().replace(/\s+/g, " ").slice(0, 28) + "«"; };
  var C = function () { return document.querySelector(".content"); };
  var top0 = async function () { window.scrollTo(0, 0); var c = C(); if (c) c.scrollTop = 0; await V(400); };
  var bund = async function () { var c = C(); if (c) c.scrollTop = c.scrollHeight; await V(400); };
  var N = function () { return document.querySelector("#briefSideNav > .dbtn.primary"); };
  /* Ida 27/12: »De skal være 4 kantede sysmboler og ikke lyseblå« — intet symbolfelt i den nye brief er rundt eller lyseblåt */
  var symTjek = function (rod, tag) { if (!rod) return; [].forEach.call(rod.querySelectorAll("*"), function (e) { if (!vis(e) || !e.querySelector("svg, img")) return; var q = R(e); if (q.width < 20 || q.width > 72 || Math.abs(q.width - q.height) > 4) return; if (e.matches(".ark-kryds, .b3-prik, .htg-send, .cover-tilbage, [aria-label*=Luk]")) return; var c = getComputedStyle(e), m = c.backgroundColor.match(/rgba?\((\d+), (\d+), (\d+)(, ([\d.]+))?/); var fyldt = m && !(m[5] !== undefined && +m[5] === 0), hvid = m && +m[1] === 255 && +m[2] === 255 && +m[3] === 255; var kant = parseFloat(c.borderTopWidth) > 0 || /0px 0px 0px 1px/.test(c.boxShadow); if (!(fyldt || kant)) return; var rund = /50%/.test(c.borderTopLeftRadius) || parseFloat(c.borderTopLeftRadius) >= q.width / 2 - 1; tjek(!rund && (!fyldt || hvid), tag + ": symbolfeltet " + navn(e) + " [" + String(e.className).split(" ")[0] + "] er " + (rund ? "rundt " : "") + (fyldt && !hvid ? "med baggrund " + c.backgroundColor : "") + " (skal være firkantet og hvidt, hjørne 14, 1 px #DEDEDE)"); }); };
  var GEM = function () { var g = document.querySelector("#briefSideNav > .bsd-gem"); return vis(g) ? g : null; };
  var TITEL = "Sådan bruger du vores nye julekalender til at skabe mere salg i butikken";
  var ALLE = { fakta: function () { b3Vaelg("skriv"); briefProcesTrin(0); }, ideen: function () { b3Vaelg("skriv"); briefProcesTrin(1); }, fang: function () { b3Vaelg("skriv"); briefProcesGaa(1); }, fasthold: function () { b3Vaelg("skriv"); briefProcesGaa(2); }, handle: function () { b3Vaelg("skriv"); briefProcesGaa(3); } };
  var gaa = async function (t) { try { ALLE[t](); } catch (e) { fejl.push(t + ": kunne ikke gå til trinnet (" + e.message + ")"); } await V(1500); try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} await top0(); await V(300); };
  var luk = async function () { if (!document.body.classList.contains("brief-aaben")) return; var k = document.querySelector("#screen7 .mb-baand > .cover-tilbage"); if (k && k.getClientRects().length) { k.click(); await V(1500); } };
  var aaben = async function (id) { await luk(); await V(300); openBriefSide(id); await V(3000); document.querySelectorAll("#turOverlay,.tur-slor,#turKort,#nyVersion,#dagensKort").forEach(function (e) { e.remove(); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.ideUpdate = function (id, q) { var x = IDEER.find(function (y) { return y.id === id; }); if (x) Object.assign(x, q || {}); return Promise.resolve(true); };
    IDEER.push({ id: "bny1", titel: TITEL, soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: { format: "Reel", platform: ["Instagram"] } });
    IDEER.push({ id: "bny2", titel: TITEL, soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "Vi viser julekalenderen i butikken: 24 låger med små overraskelser fra vores egne hylder, og hvordan kunden hver dag kan vinde en af dem.", udbytte: "At der er noget nyt at komme efter hver dag i december, og at det er sjovt at kigge forbi.", maal: "Flere besøg i butikken i december og flere, der følger med på Instagram.", cta: "Kom forbi butikken", hookTekst: "Har du set vores julekalender?", hookTekstListe: ["Har du set vores julekalender?"], hookTekstValgt: 0, klip: [{ ser: "Annette åbner dagens låge ved disken", tekst: "Har du set vores julekalender?", siger: "I dag gemmer der sig noget helt særligt bag låge 7" }, { ser: "Nærbillede af gaven", tekst: "Låge 7", siger: "Kom ind og vær med" }], caption: "Bag hver låge i vores julekalender gemmer der sig en lille overraskelse fra butikken. Kig forbi og vær med hver dag frem til jul." } });
    var kontakt = true; try { if (typeof BRIEFMOBIL_NY_TAENDT === "undefined") throw 0; } catch (e) { kontakt = false; }
    tjek(kontakt, "kontakten BRIEFMOBIL_NY_TAENDT findes ikke");

    if (W >= 900) {
      /* computeren: samme mål med kontakten slukket og tændt */
      var maal = async function () { await aaben("bny2"); await top0(); var o = { bmn: document.body.classList.contains("bmn-paa") || document.body.classList.contains("bmn-kort-side") };
        ["#screen7 > .mb-baand", "#b3Kort", "#b3Kort .mb-navn", "#b3Vaelger", "#b3Hoejre", "#b3Trin", "#briefWrap", "#briefSideNav", "#briefSideNav > .dbtn.primary", "#briefSideNav > .bsd-gem", "#briefSideNav > .bsd-venstre", "#bottomNav", ".bottom-nav", "#briefTipTlf"].forEach(function (s) { var e = document.querySelector(s); o[s] = e && e.getClientRects().length ? [R(e).left, R(e).top, R(e).width, R(e).height].map(Math.round).join(",") + " " + getComputedStyle(e).position + " " + getComputedStyle(e).display : "-"; });
        return o; };
      try { BRIEFMOBIL_NY_TAENDT = false; } catch (e) {} var a = await maal();
      try { BRIEFMOBIL_NY_TAENDT = true; } catch (e) {} var b = await maal();
      tjek(!b.bmn, "computeren: body.bmn-paa står med kontakten tændt (må aldrig ske ved " + W + ")");
      Object.keys(a).forEach(function (k) { if (k !== "bmn") tjek(a[k] === b[k], "computeren: " + k + " flytter sig, når kontakten tændes (" + a[k] + " → " + b[k] + ")"); });
      try { BRIEFMOBIL_NY_TAENDT = false; } catch (e) {}
    } else {
      try { BRIEFMOBIL_NY_TAENDT = true; } catch (e) {}
      var runde = [["bny2", "udfyldt"], ["bny1", "tom"]], ny = {};
      for (var ri = 0; ri < runde.length; ri++) {
        await aaben(runde[ri][0]); await top0();
        if (!tjek(document.body.classList.contains("bmn-paa"), "skallen er væk: body.bmn-paa står ikke i en åben brief på telefonen med kontakten tændt")) break;
        if (ri === 0) {
          var bn = document.getElementById("bottomNav"); tjek(!bn || R(bn).height === 0 || !vis(bn), "bundmenuen står i briefen (højde " + (bn ? Math.round(R(bn).height) : 0) + ")");
          var tip = document.getElementById("briefTipTlf"); tjek(!tip || tip.offsetHeight === 0, "tip-flisen står i briefen (" + (tip ? tip.offsetHeight : 0) + " høj)");
          var ct = document.querySelector("#screen7 .mb-baand > .cover-tilbage"); if (tjek(vis(ct), "‹ (Tilbage) står ikke i toppen")) { var q = R(ct); tjek(q.top < 60 && q.left < 40 && q.width >= 43.5 && q.height >= 43.5, "‹ står ikke øverst til venstre med trykfelt 44 (" + [q.left, q.top, q.width, q.height].map(Math.round) + ")"); }
          var mn = document.querySelector("#b3Kort .mb-navn"); if (mn) tjek(R(mn).height <= 48.5, "titlen fylder " + Math.round(R(mn).height) + " px (højst 2 linjer, 48)");
          var sel = document.querySelectorAll('#b3Vaelger [role="tab"][aria-selected="true"]'); tjek(sel.length === 1, "Skriv · Optag · Post: " + sel.length + " valgte faner (skal være præcis én)");
          var sd = document.querySelector("#b3Hoejre .bs3-drop"); if (vis(sd)) tjek(sd.scrollWidth <= sd.clientWidth + 1, "statusvælgeren er afkortet (" + sd.scrollWidth + "/" + sd.clientWidth + ")");
          /* Ida 27/12 om Skriv · Optag · Post: »denne tekst er for stor« — husets 14 som statusvælgeren; ingen tekst i toppen over 14 ud over titlen i Didot */
          [].forEach.call(document.querySelectorAll('#b3Vaelger [role="tab"]'), function (f) { if (vis(f)) tjek(parseFloat(getComputedStyle(f).fontSize) === 14, "Skriv · Optag · Post: »" + f.textContent.trim() + "« er " + getComputedStyle(f).fontSize + " (skal 14)"); });
          [].forEach.call(document.querySelectorAll("#screen7 .mb-baand *, #b3Trin *"), function (e) { if (!vis(e) || R(e).width < 2 || R(e).height < 2 || e.closest(".mb-titel-ord") || ![].some.call(e.childNodes, function (x) { return x.nodeType === 3 && x.data.trim(); })) return; var fs = parseFloat(getComputedStyle(e).fontSize); tjek(fs <= 14, "toppen: »" + String(e.textContent).trim().slice(0, 20) + "« er " + fs + " px (højst 14 ud over titlen)"); });
          /* »Tilføj«-arket under Fakta */
          await gaa("fakta"); var tfk = [].find.call(document.querySelectorAll("#screen7 .fb-pil-tilfoej"), vis);
          if (tjek(!!tfk, "»Tilføj« under Fakta findes ikke")) { tfk.click(); await V(1200); var fm = document.getElementById("bsFlytMenu"); tjek(vis(fm), "»Tilføj«-arket åbnede ikke"); symTjek(fm, W + " »Tilføj«-arket"); try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await V(800); }
        }
        var trin = ["fakta", "ideen", "fang", "fasthold", "handle"];
        for (var ti = 0; ti < trin.length; ti++) {
          var t = trin[ti], tag = W + "×" + H + " " + t + " (" + runde[ri][1] + ")"; await gaa(t);
          var c = C(), nk = N();
          if (!tjek(vis(nk), tag + ": den røde knap nederst findes ikke")) continue;
          /* »Næste« ved skærmens nederste kant, og et tryk rammer den */
          var nq = R(nk); ny[t + ri] = Math.round(nq.top);
          tjek(Math.abs(nq.bottom - H) <= 1, tag + ": den røde knaps bjælke slutter ved " + Math.round(nq.bottom) + " (skal være skærmens kant " + H + ")");
          var hit = document.elementFromPoint(nq.left + nq.width / 2, nq.top + nq.height / 2); tjek(hit && (hit === nk || nk.contains(hit)), tag + ": et tryk midt på den røde knap rammer " + (hit ? navn(hit) : "intet"));
          if (t !== "handle") tjek(String(nk.textContent || "").trim() === "Næste", tag + ": knappen hedder " + navn(nk) + " (skal være »Næste«)");
          /* intet position:fixed i bjælken eller op til rullefladen */
          for (var a2 = nk; a2 && a2 !== c && a2 !== document.body; a2 = a2.parentElement) tjek(getComputedStyle(a2).position !== "fixed", tag + ": " + (a2.id ? "#" + a2.id : a2.className) + " er position:fixed");
          [].forEach.call(document.querySelectorAll("#briefSideNav, #briefSideNav *"), function (e) { if (getComputedStyle(e).position === "fixed") tjek(false, tag + ": " + navn(e) + " i bjælken er position:fixed"); });
          /* »Tilbage« under kortene er væk */
          tjek(!vis(document.querySelector("#briefSideNav > .bsd-venstre")), tag + ": »Tilbage« står stadig under kortene");
          /* »Gem ændringer«: kort side = helt synlig uden rul med 16 fri luft; lang side = aldrig halvt under bjælken i toppen */
          var g = GEM(), kort = c.scrollHeight <= c.clientHeight + 1;
          if (g) { var gq = R(g);
            if (kort) tjek(gq.top >= 0 && nq.top - gq.bottom >= 15.5, tag + " (kort side, ruller ikke): »Gem ændringer« står " + Math.round(gq.top) + "–" + Math.round(gq.bottom) + ", bjælken fra " + Math.round(nq.top) + " (skal stå helt over bjælken med mindst 16 px fri luft)");
            else tjek(gq.top >= nq.top - 0.5 || nq.top - gq.bottom >= 15.5, tag + " (lang side): »Gem ændringer« står halvt under bjælken eller i dens skygge i toppen (" + Math.round(gq.top) + "–" + Math.round(gq.bottom) + ", bjælken fra " + Math.round(nq.top) + ")"); }
          if (W === 390 && runde[ri][1] === "tom" && t === "ideen") tjek(kort && !!g, tag + ": Idéen (tom) ved 390 skal være en kort side med »Gem ændringer« over bjælken (scrollHeight " + c.scrollHeight + "/" + c.clientHeight + ")");
          if (W === 390 && t === "fakta") tjek(kort && !!g, tag + ": Fakta ved 390 skal være en kort side med »Gem ændringer« over bjælken (scrollHeight " + c.scrollHeight + "/" + c.clientHeight + ")");
          symTjek(document.getElementById("screen7"), tag);
          /* ingen vandret rul */
          if (!tjek(document.documentElement.scrollWidth <= W + 0.5 && c.scrollWidth <= c.clientWidth + 0.5, tag + ": vandret rul (" + document.documentElement.scrollWidth + "/" + c.scrollWidth + "/" + c.clientWidth + " på " + W + ")")) {
            /* hvad stikker ud (GitHubs Chromium 129 viste 406 på »handle«, Macens 159 ikke) */
            var ud = []; c.querySelectorAll("*").forEach(function (e) { if (!e.getClientRects().length) return; var q = R(e); if (q.right > c.clientWidth + 0.5) { var cs = getComputedStyle(e); ud.push([q.right, e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + String(e.className).split(" ").slice(0, 2).join(".") + " x" + Math.round(q.left) + "–" + Math.round(q.right) + " " + cs.position + "/" + cs.whiteSpace + "/" + cs.visibility + " »" + String(e.textContent || "").trim().slice(0, 18) + "«"]); } });
            ud.sort(function (a, b) { return b[0] - a[0]; }); fejl.push(tag + ": stikker ud: " + ud.slice(0, 4).map(function (x) { return x[1]; }).join(" | "));
          }
          /* felternes egenbredde følger skriften: GitHubs Chromium 129 gav hashtagfeltet 390 px (406 på »handle«, 27/12). Her gives alle felter en stor egenbredde (size=80), og der må stadig ikke være vandret rul */
          var ins = [].filter.call(document.querySelectorAll("#briefWrap input:not([type=hidden]):not([type=checkbox]):not([type=radio])"), vis), gs = ins.map(function (i) { return i.getAttribute("size"); });
          ins.forEach(function (i) { i.size = 80; }); await V(60);
          var bredUd = [].filter.call(ins, function (i) { return R(i).right > c.clientWidth + 0.5; }).map(function (i) { return (i.id ? "#" + i.id : i.className) + " til " + Math.round(R(i).right); });
          tjek(c.scrollWidth <= c.clientWidth + 0.5 && !bredUd.length, tag + ": et felt med bred skrift giver vandret rul (" + c.scrollWidth + "/" + c.clientWidth + (bredUd.length ? "; " + bredUd.slice(0, 3).join(", ") : "") + ")");
          ins.forEach(function (i, k) { if (gs[k] === null) i.removeAttribute("size"); else i.setAttribute("size", gs[k]); }); await V(60);
          /* felter ≥ 16 px */
          [].forEach.call(document.querySelectorAll("#briefWrap textarea, #briefWrap input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), #briefWrap select"), function (e) { if (vis(e)) tjek(parseFloat(getComputedStyle(e).fontSize) >= 16, tag + ": feltet " + (e.id || navn(e)) + " har " + getComputedStyle(e).fontSize + " (iOS zoomer under 16)"); });
          /* ingen versaler i den synlige brief */
          [].forEach.call(document.querySelectorAll("#screen7 *"), function (e) { if (e.children.length || !vis(e)) return; var tx = String(e.textContent || "").trim(); if (tx.length < 3 || !/[a-zæøå]/i.test(tx)) return; var cs = getComputedStyle(e);
            if (cs.textTransform === "uppercase" || (tx === tx.toUpperCase() && /[A-ZÆØÅ]{3}/.test(tx))) tjek(false, tag + ": versaler i »" + tx.slice(0, 30) + "«"); });
          /* trykfelter ≥ 44: toppen, trinene, chips og rækker */
          [].forEach.call(document.querySelectorAll("#screen7 .mb-baand button, #b3Trin button, #briefWrap .bmn-kort:not(.bmn-aaben), #briefRail .fb-rk, #briefWrap .ark-chip"), function (e) { if (!vis(e)) return; var h = R(e).height;
            if (e.classList.contains("ark-chip")) { var af = getComputedStyle(e, "::after"); if (af.content !== "none" && af.position === "absolute") h = Math.max(h, parseFloat(af.height) || 0); }
            tjek(h >= 43.5, tag + ": trykfeltet " + navn(e) + " er " + Math.round(h) + " høj (skal mindst 44)"); });
          /* skjulte chips er skjulte */
          [].forEach.call(document.querySelectorAll("#briefWrap .ark-chip[hidden]"), function (e) { tjek(!vis(e), tag + ": chippen " + navn(e) + " står, selv om den er skjult (hidden)"); });
          /* lukkede rækker: hele svaret (indhold ≤ felt) */
          [].forEach.call(document.querySelectorAll("#briefWrap .bmn-kort:not(.bmn-aaben) textarea, #briefWrap .bmn-kort:not(.bmn-aaben) input:not([type=hidden])"), function (e) { if (!vis(e) || !String(e.value || "").trim()) return;
            tjek(e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1, tag + ": svaret i den lukkede række " + (e.id || navn(e)) + " er klippet (" + e.scrollHeight + "/" + e.clientHeight + " høj, " + e.scrollWidth + "/" + e.clientWidth + " bred)"); });
          /* ingen tekst klippet i toppen: tekst skåret over ved skærmens øverste kant, eller en tekstkasse, der skjuler noget */
          [].forEach.call(document.querySelectorAll("#screen7 *"), function (e) { if (e.children.length || !vis(e) || !String(e.textContent || "").trim()) return; var q2 = R(e); if (q2.bottom > 0 && q2.top < -0.5) tjek(false, tag + ": teksten »" + String(e.textContent).trim().slice(0, 24) + "« er skåret over i toppen (" + Math.round(q2.top) + ")"); });
          [].forEach.call(document.querySelectorAll("#briefWrap .sk-label, #briefWrap .kk-et, #briefRail .fb-rk *, #b3Trin span"), function (e) { if (!vis(e) || !String(e.textContent || "").trim()) return; var cs = getComputedStyle(e); if (cs.overflowY === "visible" && cs.overflowX === "visible") return; tjek(e.scrollHeight <= e.clientHeight + 1, tag + ": teksten »" + String(e.textContent).trim().slice(0, 24) + "« er klippet (" + e.scrollHeight + "/" + e.clientHeight + ")"); });
          /* ét åbent kort ad gangen, hvor trinnet har kort */
          var kk = [].filter.call(document.querySelectorAll("#briefWrap .bmn-kort"), vis), aab = kk.filter(function (k) { return k.classList.contains("bmn-aaben"); }).length, tomme = kk.filter(function (k) { return k.classList.contains("bmn-tom"); }).length;
          if (kk.length) tjek(tomme ? aab === 1 : aab <= 1, tag + ": " + aab + " åbne kort (" + (tomme ? "der mangler svar, så præcis ét skal stå åbent" : "højst ét") + ")");
          /* rullet i bund: »Næste« står samme sted, og »Gem ændringer« står helt fri med mindst 16 px luft, og et tryk rammer den */
          await bund(); var nq2 = R(nk); tjek(Math.abs(nq2.bottom - H) <= 1 && Math.abs(nq2.top - nq.top) <= 1, tag + " rullet i bund: den røde knap flytter sig (" + Math.round(nq.top) + " → " + Math.round(nq2.top) + ")");
          var g2 = GEM(); if (g2) { var gq2 = R(g2); tjek(nq2.top - gq2.bottom >= 15.5, tag + " rullet i bund: kun " + Math.round(nq2.top - gq2.bottom) + " px fri luft mellem »Gem ændringer« og bjælken (skal mindst 16, så bjælkens skygge ikke ligger på knappen)"); var h3 = document.elementFromPoint(gq2.left + gq2.width / 2, gq2.top + gq2.height / 2); tjek(h3 && (h3 === g2 || g2.contains(h3)), tag + " rullet i bund: et tryk på »Gem ændringer« rammer " + (h3 ? navn(h3) : "intet")); }
          await top0();
        }
      }
      if (document.body.classList.contains("bmn-paa")) {
        /* »Næste« samme sted på alle trin */
        var ks = Object.keys(ny), ys = ks.map(function (k) { return ny[k]; }); tjek(ys.length === 10 && Math.max.apply(null, ys) - Math.min.apply(null, ys) <= 1, W + "×" + H + ": den røde knap står ikke samme sted på alle trin (" + ks.map(function (k) { return k + " " + ny[k]; }).join(", ") + ")");
        /* »Captionen er allerede skrevet« på Handle: ét tryk slår til, ét tryk slår fra, og kortet med valget står åbent bagefter (fejlen 27/12: kortet forsvandt, intet stod åbent, og valget kunne ikke slås fra) */
        await aaben("bny1"); await gaa("handle");
        var gvc = function () { return [].find.call(document.querySelectorAll('#briefWrap [data-genvej="egenCaption"]'), vis); };
        var gvTryk = async function (e) { var c5 = C(); c5.scrollTop = Math.max(0, c5.scrollTop + R(e).top - 200); await V(400); var q = R(e), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (h) h.click(); await V(1500); };
        if (tjek(!!gvc(), W + " Handle: »Captionen er allerede skrevet« står ikke synligt i det åbne kort")) {
          for (var gi = 0; gi < 2; gi++) { var foerGv = !!BRIEF_STATE.egenCaption; await gvTryk(gvc());
            tjek(!!BRIEF_STATE.egenCaption !== foerGv, W + " Handle: ét tryk på »Captionen er allerede skrevet« skiftede ikke valget (" + foerGv + " → " + !!BRIEF_STATE.egenCaption + ")");
            var aab2 = [].filter.call(document.querySelectorAll("#briefWrap .bmn-kort.bmn-aaben"), vis);
            tjek(aab2.length === 1 && !!gvc() && aab2[0].contains(gvc()), W + " Handle: efter tryk " + (gi + 1) + " på valget står " + aab2.length + " kort åbne, og valget " + (gvc() ? "står" : "er skjult") + " (skal: kortet med valget åbent, så det kan slås " + (gi ? "til" : "fra") + " igen)"); if (!gvc()) break; }
        }
        /* Idéen, tom brief: første felt uden rul, »Næste« fører kort for kort, og efter sidste kort åbner næste trin i toppen uden fokus */
        await aaben("bny1"); await gaa("ideen");
        var bf = document.getElementById("bf_beskrivelse"), nk3 = N();
        if (tjek(vis(bf) && vis(nk3), W + " Idéen: første felt eller »Næste« findes ikke")) {
          tjek(R(bf).bottom <= R(nk3).top - 8, W + " Idéen: første felt står ikke over »Næste« uden at rulle (" + Math.round(R(bf).bottom) + " mod " + Math.round(R(nk3).top) + ")");
          var aid = function () { return (document.querySelector("#briefWrap .bmn-kort.bmn-aaben textarea[id], #briefWrap .bmn-kort.bmn-aaben input[id], #briefWrap .bmn-kort.bmn-aaben .bdrop[id]") || {}).id; };
          var foer = BRIEF_SIDE_AKTIV, tryk = 0, aabenFoer = aid();
          nk3.click(); await V(900); tryk++;
          var aabenEfter = aid();
          tjek(BRIEF_SIDE_AKTIV === foer && aabenEfter && aabenEfter !== aabenFoer, W + " Idéen: »Næste« åbnede ikke næste kort i samme trin (" + aabenFoer + " → " + aabenEfter + ", trin " + foer + " → " + BRIEF_SIDE_AKTIV + ")");
          while (BRIEF_SIDE_AKTIV === foer && tryk < 8) { var nk4 = N(); if (!nk4) break; nk4.click(); await V(1500); tryk++; }
          tjek(BRIEF_SIDE_AKTIV !== foer, W + " Idéen: »Næste« skiftede ikke trin efter " + tryk + " tryk");
          var c5 = C(); tjek(c5 && c5.scrollTop <= 1 && window.scrollY <= 1, W + ": det nye trin åbner ikke i toppen (scrollTop " + (c5 ? c5.scrollTop : "-") + ")");
          var ae = document.activeElement; tjek(!(ae && /^(TEXTAREA|INPUT|SELECT)$/.test(ae.tagName)), W + ": det nye trin tog fokus i " + (ae && (ae.id || ae.tagName)));
        }
        /* Fang dem med begge kort: ingen chip for et kort, der findes */
        await aaben("bny2"); await gaa("fang");
        [].forEach.call(document.querySelectorAll("#briefWrap .ark-chip"), function (e) { if (vis(e) && /Tekst på skærmen|Hvad siger du/.test(e.textContent || "")) tjek(false, W + " Fang dem: chippen " + navn(e) + " står, selv om kortet findes"); });
        /* ud af briefen med ‹: klasserne hænger ikke, og bundmenuen er tilbage */
        await luk();
        tjek(!document.body.classList.contains("brief-aaben"), W + ": ‹ lukkede ikke briefen");
        tjek(!document.body.classList.contains("bmn-paa") && !document.body.classList.contains("bmn-kort-side"), W + ": bmn-paa eller bmn-kort-side hænger efter, at briefen er lukket");
        var bn2 = document.getElementById("bottomNav"); tjek(bn2 && vis(bn2) && R(bn2).height > 0 && Math.abs(R(bn2).bottom - H) <= 1, W + ": bundmenuen er ikke tilbage nederst, efter at briefen er lukket");
      }
      try { BRIEFMOBIL_NY_TAENDT = false; } catch (e) {}
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 40).forEach(function (f) { console.log("SELE BRIEFNY FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFNY FEJL " + W + ": " + fejl.length + " fund af " + n : "SELE BRIEFNY OK " + n + " " + W + ": den nye mobilbrief holder (" + W + "×" + H + ", " + n + " tjek)" + (W >= 900 ? " — computeren er uberørt" : ""));
})();
