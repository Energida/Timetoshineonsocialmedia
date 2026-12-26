/* BRIEFMOBIL (Ida 26/12 kl. ca. 19.25, med skærmbillede af kundens telefon, hvor hun ringede trinlinjen ind: »det er fordi mobildesignet for briefen er så elendigt at hun ikke anede der stod noget under ideen
   eller hvordan hun kom derhen - det er også TOTALT udueligt på telefonen!!«). Kunden landede på Fakta og så ikke, at hendes indhold stod under Idéen: trinnavnene VAR knapper, men lignede en statuslinje.
   Prøven tænder kontakten BRIEFMOBIL_TAENDT i siden (den er slukket i koden, til Ida siger ja) og måler som kunde med en Karrusel (lang titel, Idéen udfyldt, de andre trin tomme):
   390 · på første skærm, UDEN at rulle og over bundmenuen: (a) mindst tre trin, hver en flise med synlig kant, mindst 44 høj, og et tryk i midten rammer den · (b) trinene med indhold (Fakta, Idéen) har fast kant,
   de tomme (Fang dem, Fasthold, Handle) stiplet · (c) præcis én vej videre (.bm-videre), mindst 44 høj, med næste trins navn, og et tryk går til næste trin — også med en titel på seks linjer · ingen »Idéen«-overskrift
   over Fakta · at åbne briefen skriver intet · uden underkontakten åbner briefen på Fakta (låsen 22/11); med BRIEFMOBIL_IDEEN_FOERST åbner en brief med udfyldt Idéen på Idéen, og en uden på Fakta.
   Runde 3 (Le Chef 26/12): stregerne (Ida 18/11, 25/10) i stedet for fliserne: fem lige brede, navnet under på én linje (også 360), ingen ramme, rød = her, #686868 = indhold, #DEDEDE = tomt, hele feltet 44 · ingen versaletiket over første flise på de fem trin · de andre etiketter med almindelige bogstaver og 8 px luft.
   (Før runde 3) Le Chefs seks punkter (26/12), på 390 og 360: ingen rød ramme (valgt = grå ramme, rød streg, #1A1A1A) · mindst 8 px mellem tekst og ramme · navnene alle på én linje eller samme højde med navnet midt i · kun #DEDEDE/#686868, én form, højst to flisetyper · vejen videre #1A1A1A og 44 · trinene inde i topkortet, sidens baggrund #FFFFFF.
   1440 · med kontakten tændt: ingen bm-klasser, de fire trin-fliser som før (computeren må ikke ændres). Faldt på live (4012), består med bygningen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var vis = function (e) { if (!e || !e.getClientRects().length) return false; for (var a = e; a; a = a.parentElement) { var c = getComputedStyle(a); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) === 0) return false; } return true; };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { BRIEFMOBIL_TAENDT = true; BRIEFMOBIL_IDEEN_FOERST = false; } catch (e) { fejl.push("kontakten BRIEFMOBIL_TAENDT findes ikke"); }
    var skrevet = [], glUpd = window.ideUpdate; window.ideUpdate = function (id, p) { skrevet.push(Object.keys(p || {}).join(",")); var x = IDEER.find(function (y) { return y.id === id; }); if (x) Object.assign(x, p || {}); return Promise.resolve(true); };
    var ny = function (id, ide) { IDEER.push({ id: id, titel: "Prøve · Sådan vælger du den rigtige egetræsplanke til dit nye køkkenbord", soejle: "Produkt", type: "Karrusel", status: "Brief i gang", dato: "2026-12-27",
      brief: { format: "Karrusel", platform: ["Instagram"], beskrivelse: ide ? "Vi viser tre planker side om side og forklarer, hvorfor årerne betyder noget." : "", maal: ide ? "At kunden tør vælge selv" : "", slides: [] } }); };
    var trin = function () { return [].filter.call(document.querySelectorAll("#b3Trin button.b3-ts"), vis); };
    var nuNavn = function () { var e = document.querySelector("#b3Trin button.b3-ts.nu"); return e ? String(e.getAttribute("aria-label") || "").split(",")[0] : ""; };
    ny("bmp1", true); var n0 = skrevet.length; openBriefSide("bmp1"); await V(3500); window.scrollTo(0, 0); var cc = document.querySelector(".content"); if (cc) cc.scrollTop = 0; await V(400);
    tjek(skrevet.length === n0, "briefen blev gemt " + (skrevet.length - n0) + " gang(e), da den blev åbnet");
    if (!document.body.classList.contains("brief-aaben")) fejl.push("briefen åbnede ikke");
    else if (W < 900) {
      tjek(document.body.classList.contains("bm-paa"), "kontakten tændt, men body har ikke bm-paa (buddet er ikke bygget)");
      var bund = innerHeight; [].forEach.call(document.querySelectorAll("body *"), function (e) { var c = getComputedStyle(e); if (c.position !== "fixed" || !vis(e)) return; var q = e.getBoundingClientRect(); if (q.top > innerHeight / 2 && q.width > W * 0.8 && q.top < bund) bund = q.top; });
      var T = trin(); tjek(T.length >= 3, "kun " + T.length + " trin på telefonen (skal mindst 3)");
      tjek(nuNavn() === "Fakta", "uden underkontakten skal briefen åbne på Fakta (låsen 22/11), står på »" + nuNavn() + "«");
      T.forEach(function (b) { var q = b.getBoundingClientRect(), nv = String(b.getAttribute("aria-label") || "").split(",")[0];
        tjek(q.top >= 0 && q.bottom <= bund, "trinnet »" + nv + "« står ikke på første skærm over bundmenuen (" + Math.round(q.top) + "–" + Math.round(q.bottom) + ", bundmenu " + Math.round(bund) + ")");
        var p = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); tjek(!!p && (p === b || b.contains(p)), "et tryk midt på »" + nv + "« rammer ikke trinnet"); });
      /* runde 3 (Le Chef 26/12): Idas streger (18/11, 25/10) — målt på 390 og 360 */
      var seks = function (tag) { var T2 = trin(); if (T2.length < 3) { fejl.push(tag + ": kun " + T2.length + " trin"); return; }
        var bredder = {};
        T2.forEach(function (b, i) { var c = getComputedStyle(b), q = b.getBoundingClientRect(), nv = String(b.getAttribute("aria-label") || "").split(",")[0], sp = b.querySelector("span"), st = b.querySelector("b");
          var forv = (nv === "Fakta" || nv === "Idéen") ? "har" : "tom";
          tjek(q.height >= 44 && q.width >= 44, tag + ": trykfeltet for »" + nv + "« er " + Math.round(q.width) + "×" + Math.round(q.height) + " (streg + navn skal mindst 44)");
          tjek(parseFloat(c.borderTopWidth) === 0 && parseFloat(c.borderLeftWidth) === 0 && c.boxShadow === "none" && (c.backgroundColor === "rgba(0, 0, 0, 0)" || c.backgroundColor === "transparent"), tag + ": »" + nv + "« har ramme, skygge eller flade (stregerne står uden ramme om navnet)");
          bredder[Math.round(q.width)] = 1;
          if (st) { var sb = getComputedStyle(st).backgroundColor, sq = st.getBoundingClientRect(); var sc = getComputedStyle(st).borderTopColor; var ok = b.classList.contains("nu") ? "rgb(252, 36, 4)" : forv === "har" ? "rgb(104, 104, 104)" : "rgb(255, 255, 255)"; if (!b.classList.contains("nu") && forv !== "har") tjek(sc === "rgb(222, 222, 222)" && parseFloat(getComputedStyle(st).borderTopWidth) >= 1, tag + ": den tomme streg for »" + nv + "« har ikke grå ramme #DEDEDE (tom = hul streg)");
            tjek(sb === ok, tag + ": stregen for »" + nv + "« er " + sb + " (skal " + ok + ": rød = her, fyldt #686868 = har indhold, hul med #DEDEDE-ramme = tomt)"); tjek(sq.width >= q.width - 1 && sq.height >= 4, tag + ": stregen for »" + nv + "« fylder ikke trinnets bredde"); } else fejl.push(tag + ": »" + nv + "« har ingen streg");
          if (sp) { var rg = document.createRange(); rg.selectNodeContents(sp); var tq = rg.getBoundingClientRect(), lh = parseFloat(getComputedStyle(sp).lineHeight) || 14, okf = (forv === "har" || b.classList.contains("nu")) ? "rgb(26, 26, 26)" : "rgb(104, 104, 104)";
            var tops = []; [].forEach.call(rg.getClientRects(), function (x) { if (x.width > 0.5 && !tops.some(function (y) { return Math.abs(y - x.top) < 4; })) tops.push(x.top); }); tjek(tops.length === 1, tag + ": navnet »" + nv + "« står på " + tops.length + " linjer (skal én)");
            tjek(tq.left >= q.left - 0.5 && tq.right <= q.right + 0.5, tag + ": navnet »" + nv + "« går ud over sit trykfelt (" + Math.round(tq.width) + " i " + Math.round(q.width) + ")");
            tjek(st && tq.top >= st.getBoundingClientRect().bottom, tag + ": navnet »" + nv + "« står ikke under stregen");
            tjek(getComputedStyle(sp).color === okf, tag + ": navnet »" + nv + "« er " + getComputedStyle(sp).color + " (skal " + okf + ")"); }
          var nb = T2[i + 1]; if (nb) { var gq = nb.getBoundingClientRect().left - q.right; tjek(gq >= -0.5 && gq <= 8.5, tag + ": mellemrummet efter »" + nv + "« er " + Math.round(gq) + " px"); } });
        tjek(Object.keys(bredder).length === 1, tag + ": stregerne er ikke lige brede (" + Object.keys(bredder).join("/") + ")");
        tjek(T2.filter(function (b) { return b.classList.contains("nu"); }).length === 1, tag + ": ikke præcis ét trin er »her«");
        var vi = [].filter.call(document.querySelectorAll("#screen7 .bm-videre"), vis)[0];
        if (vi) { var vc = getComputedStyle(vi), vs = vi.querySelector("svg"), vsp = vi.querySelector("span"), vq2 = vi.getBoundingClientRect();
          tjek(vc.color === "rgb(26, 26, 26)" && (!vsp || getComputedStyle(vsp).color === "rgb(26, 26, 26)") && (!vs || getComputedStyle(vs).color === "rgb(26, 26, 26)"), tag + ": vejen videre står i " + (vsp ? getComputedStyle(vsp).color : vc.color) + " (skal #1A1A1A, tekst og pil)");
          tjek(vq2.height >= 44 && vq2.width >= 44, tag + ": vejen videres trykfelt er " + Math.round(vq2.width) + "×" + Math.round(vq2.height) + " (skal mindst 44)");
          var tr0 = T2[0].getBoundingClientRect(); tjek(vq2.bottom <= tr0.top, tag + ": pillen står ikke over stregerne"); } else fejl.push(tag + ": ingen vej videre");
        var kt = document.getElementById("b3Kort"), tr = document.getElementById("b3Trin");
        if (kt) { var nvn = [].filter.call(kt.querySelectorAll("#b3Trin .bm-ts span"), vis).map(function (e) { var rg2 = document.createRange(); rg2.selectNodeContents(e); return rg2.getBoundingClientRect().bottom; }); var bl = Math.round(kt.getBoundingClientRect().bottom - Math.max.apply(null, nvn)), pt = parseFloat(getComputedStyle(kt).paddingTop) || 16;
          tjek(bl >= 15 && bl <= 21 && Math.abs(bl - pt) <= 4, tag + ": topkortet har " + bl + " px tom plads under trinnavnene (skal kortets øvrige luft, " + pt + " px, 16–20)"); }
        tjek(!!kt && !!tr && kt.contains(tr) && getComputedStyle(tr).boxShadow === "none", tag + ": stregerne står ikke inde i topkortet");
        tjek(getComputedStyle(document.body).backgroundColor === "rgb(255, 255, 255)", tag + ": sidens baggrund er " + getComputedStyle(document.body).backgroundColor + " (Contentkalenderens #FFFFFF)"); };
      /* B og C på alle fem trin (kun telefonen, kun med kontakten): ingen versaletiket over første flise; de andre etiketter med almindelige bogstaver og 8 px luft til feltet */
      var versaler = async function (tag) { var sider = [["Fakta", "briefProcesTrin(0)"], ["Idéen", "briefProcesTrin(1)"], ["Fang dem", "briefProcesGaa(1)"], ["Fasthold dem", "briefProcesGaa(2)"], ["Få dem til at handle", "briefProcesGaa(3)"]];
        for (var i = 0; i < sider.length; i++) { try { (new Function(sider[i][1]))(); } catch (e) {} await V(1400); var nv = sider[i][0];
          var wrap = document.getElementById("briefWrap"); if (!wrap) continue;
          [].forEach.call(wrap.querySelectorAll("*"), function (e) { if (!vis(e)) return; var c = getComputedStyle(e), t = ""; e.childNodes.forEach(function (x) { if (x.nodeType === 3) t += x.textContent; }); t = t.trim();
            if (t && c.textTransform === "uppercase") fejl.push(tag + " " + nv + ": »" + t.slice(0, 30) + "« står med versaler");
            var bf = getComputedStyle(e, "::before"); if (bf.content && bf.content !== "none" && bf.content !== "normal" && bf.content.length > 4 && bf.textTransform === "uppercase") fejl.push(tag + " " + nv + ": versaletiket " + bf.content + " over en flise");
            if (t && (e.classList.contains("mb-versal") || e.classList.contains("mb-tekstknap"))) { var q = e.getBoundingClientRect(), naer = null;
              [].forEach.call(wrap.querySelectorAll("input, textarea, select, button, [class*='kort'], [class*='flise']"), function (f) { if (f === e || f.contains(e) || e.contains(f) || !vis(f)) return; var fq = f.getBoundingClientRect(); if (fq.right <= q.left || fq.left >= q.right) return;
                var cf = getComputedStyle(f); if (!(parseFloat(cf.borderTopWidth) >= 1 || cf.boxShadow !== "none" || /INPUT|TEXTAREA|SELECT/.test(f.tagName))) return;
                var d = fq.top >= q.bottom - 0.5 ? fq.top - q.bottom : q.top >= fq.bottom - 0.5 ? q.top - fq.bottom : -1; if (d >= -0.5 && d < 40 && (naer === null || d < naer)) naer = d; });
              tjek(naer === null || naer >= 7.5, tag + " " + nv + ": etiketten »" + t.slice(0, 30) + "« har " + (naer === null ? "-" : Math.round(naer)) + " px luft til feltet (skal mindst 8)"); } });
          [].filter.call(wrap.querySelectorAll(".mb-versal, .mb-tekstknap"), vis).forEach(function (e) { var nb = e.nextElementSibling; if (!nb || !vis(nb)) return; var q = e.getBoundingClientRect(), nq = nb.getBoundingClientRect(); if (Math.abs(q.top - nq.top) > 4) return; tjek(nq.left - q.right >= 8, tag + " " + nv + ": »" + (e.innerText || "").trim().slice(0, 20) + "« og »" + (nb.innerText || "").trim().slice(0, 20) + "« står klistret sammen (" + Math.round(nq.left - q.right) + " px)"); });
          var nu3 = document.querySelector("#b3Trin .bm-ts.nu span"); if (nu3) tjek(getComputedStyle(nu3).color === "rgb(26, 26, 26)", tag + " " + nv + ": navnet under den røde streg er " + getComputedStyle(nu3).color + " (skal altid #1A1A1A, også når trinnet er tomt)");
          var kt3 = document.getElementById("b3Kort"), g3 = document.getElementById("briefGrid"); if (kt3 && g3) { var top3 = Infinity; [].forEach.call(g3.querySelectorAll("*"), function (e) { if (!vis(e)) return; var q3 = e.getBoundingClientRect(); if (q3.height < 10) return; var c3 = getComputedStyle(e); if (parseFloat(c3.borderTopWidth) >= 1 || c3.boxShadow !== "none" || (c3.backgroundColor !== "rgba(0, 0, 0, 0)" && c3.backgroundColor !== "transparent") || /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.tagName) || e.innerText) top3 = Math.min(top3, q3.top); });
            var gl3 = Math.round(top3 - kt3.getBoundingClientRect().bottom); tjek(gl3 >= 12, tag + " " + nv + ": " + gl3 + " px mellem topkortet og den næste flise (skal mindst 12 px ren baggrund)"); }
          var hv = [].filter.call(wrap.querySelectorAll(".b3h-o"), vis); tjek(hv.length === 0, tag + " " + nv + ": overskriften »" + (hv[0] ? hv[0].innerText.trim() : "") + "« står over første flise (én overskrift pr. side)");
          var ik = [].filter.call(wrap.querySelectorAll(".basis-kort.b3-ide"), vis).filter(function (e) { var cc = getComputedStyle(e, "::before").content; return cc && cc !== "none" && cc !== "normal"; }); tjek(ik.length === 0, tag + " " + nv + ": »Idéen« står over første flise"); }
        try { briefProcesTrin(0); } catch (e) {} await V(1400); };
      seks("390"); await versaler("390");
      if (window.frameElement) { var fr = window.frameElement, gl = fr.style.width; fr.style.width = "360px"; await V(1500); seks("360"); await versaler("360"); fr.style.width = gl; await V(1200); }
      var VI = [].filter.call(document.querySelectorAll("#screen7 .bm-videre"), vis);
      tjek(VI.length === 1, VI.length + " veje videre på første skærm (skal præcis 1)");
      if (VI.length === 1) { var vq = VI[0].getBoundingClientRect(); tjek(vq.top >= 0 && vq.bottom <= bund, "vejen videre står ikke på første skærm over bundmenuen"); tjek(vq.height >= 44, "vejen videre er " + Math.round(vq.height) + " høj (skal 44)");
        tjek(/Idéen/.test(VI[0].innerText || ""), "vejen videre fra Fakta siger »" + (VI[0].innerText || "").trim() + "« (skal næste trin: Idéen)");
        var vp = document.elementFromPoint(vq.left + vq.width / 2, vq.top + vq.height / 2); tjek(!!vp && (vp === VI[0] || VI[0].contains(vp)), "et tryk på vejen videre rammer den ikke");
        var cv = getComputedStyle(VI[0]); tjek(cv.backgroundColor === "rgb(255, 255, 255)", "vejen videre er ikke hvid (rød kun på det valgte): " + cv.backgroundColor);
        VI[0].click(); await V(1400); tjek(nuNavn() === "Idéen", "et tryk på vejen videre fra Fakta går til »" + nuNavn() + "« (skal Idéen)");
        var V2 = [].filter.call(document.querySelectorAll("#screen7 .bm-videre"), vis); tjek(V2.length === 1 && /Fang dem/.test(V2[0].innerText || ""), "på Idéen peger vejen videre ikke på Fang dem");
        if (V2.length) { V2[0].click(); await V(1400); tjek(nuNavn() === "Fang dem", "vejen videre fra Idéen går til »" + nuNavn() + "«"); }
        var fk = trin().filter(function (b) { return /^Fakta/.test(b.getAttribute("aria-label") || ""); })[0]; if (fk) { fk.click(); await V(1400); } }
      tjek(nuNavn() === "Fakta", "tryk på trinnet Fakta går ikke til Fakta");
      var ik = [].filter.call(document.querySelectorAll("#screen7 #briefWrap .basis-kort.b3-ide"), vis); var ov = ik.filter(function (e) { var c = getComputedStyle(e, "::before").content; return c && c !== "none" && c !== "normal" && /Id/.test(c); });
      tjek(document.body.getAttribute("data-bfakta") === "ja" && ov.length === 0, "på Fakta står overskriften »Idéen« over faktarækkerne");
      /* underkontakten */
      try { await briefTilbage(); } catch (e) {} await V(1800); BRIEFMOBIL_IDEEN_FOERST = true; ny("bmp2", true); n0 = skrevet.length; openBriefSide("bmp2"); await V(3500);
      tjek(nuNavn() === "Idéen", "med BRIEFMOBIL_IDEEN_FOERST åbner en brief med udfyldt Idéen på »" + nuNavn() + "« (skal Idéen)"); tjek(skrevet.length === n0, "Idéen-først skrev " + (skrevet.length - n0) + " gang(e) ved åbningen");
      var fk2 = trin().filter(function (b) { return /^Fakta/.test(b.getAttribute("aria-label") || ""); })[0]; if (fk2) { fk2.click(); await V(1400); } tjek(nuNavn() === "Fakta", "med Idéen-først kan man ikke trykke sig til Fakta");
      try { await briefTilbage(); } catch (e) {} await V(1800); ny("bmp3", false); openBriefSide("bmp3"); await V(3500);
      tjek(nuNavn() === "Fakta", "med BRIEFMOBIL_IDEEN_FOERST åbner en brief med TOM Idéen på »" + nuNavn() + "« (skal Fakta)");
    } else {
      tjek(!document.body.classList.contains("bm-paa"), "computeren har bm-paa (1440 må ikke ændres)");
      tjek(document.querySelectorAll("#b3Trin .bm-ts, #b3Trin .bm-videre, #b3Trin.bm-trin").length === 0, "computerens trin-række har bm-dele (1440 må ikke ændres)");
      tjek([].filter.call(document.querySelectorAll("#b3Trin .b3-tf"), vis).length === 4, "computerens trin-række har ikke de fire fliser");
    }
    window.ideUpdate = glUpd;
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE BRIEFMOBIL FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFMOBIL FEJL " + W + ": " + fejl.length + " fund" : "SELE BRIEFMOBIL OK " + n + " " + W + ": " + (W < 900 ? "Idas streger i topkortet på 390 og 360 (rød = her, #686868 = indhold, #DEDEDE = tomt, navnet på én linje, trykfelt 44), én vej videre, ingen versaletiket over første flise, etiketterne med almindelige bogstaver og 8 px luft på alle fem trin, titlen hel (TITELRET), åbner på Fakta (Idéen med underkontakten), skriver intet" : "computeren er uændret med kontakten tændt"));
})();
