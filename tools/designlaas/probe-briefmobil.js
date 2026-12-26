/* BRIEFMOBIL (Ida 26/12 kl. ca. 19.25, med skærmbillede af kundens telefon, hvor hun ringede trinlinjen ind: »det er fordi mobildesignet for briefen er så elendigt at hun ikke anede der stod noget under ideen
   eller hvordan hun kom derhen - det er også TOTALT udueligt på telefonen!!«). Kunden landede på Fakta og så ikke, at hendes indhold stod under Idéen: trinnavnene VAR knapper, men lignede en statuslinje.
   Prøven tænder kontakten BRIEFMOBIL_TAENDT i siden (den er slukket i koden, til Ida siger ja) og måler som kunde med en Karrusel (lang titel, Idéen udfyldt, de andre trin tomme):
   390 · på første skærm, UDEN at rulle og over bundmenuen: (a) mindst tre trin, hver en flise med synlig kant, mindst 44 høj, og et tryk i midten rammer den · (b) trinene med indhold (Fakta, Idéen) har fast kant,
   de tomme (Fang dem, Fasthold, Handle) stiplet · (c) præcis én vej videre (.bm-videre), mindst 44 høj, med næste trins navn, og et tryk går til næste trin — også med en titel på seks linjer · ingen »Idéen«-overskrift
   over Fakta · at åbne briefen skriver intet · uden underkontakten åbner briefen på Fakta (låsen 22/11); med BRIEFMOBIL_IDEEN_FOERST åbner en brief med udfyldt Idéen på Idéen, og en uden på Fakta.
   Le Chefs seks punkter (26/12), på 390 og 360: ingen rød ramme (valgt = grå ramme, rød streg, #1A1A1A) · mindst 8 px mellem tekst og ramme · navnene alle på én linje eller samme højde med navnet midt i · kun #DEDEDE/#686868, én form, højst to flisetyper · vejen videre #1A1A1A og 44 · trinene inde i topkortet, sidens baggrund #FFFFFF.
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
      T.forEach(function (b) { var q = b.getBoundingClientRect(), c = getComputedStyle(b), nv = String(b.getAttribute("aria-label") || "").split(",")[0];
        tjek(q.top >= 0 && q.bottom <= bund, "trinnet »" + nv + "« står ikke på første skærm over bundmenuen (" + Math.round(q.top) + "–" + Math.round(q.bottom) + ", bundmenu " + Math.round(bund) + ")");
        tjek(q.height >= 44 && q.width >= 44, "trinnet »" + nv + "« er " + Math.round(q.width) + "×" + Math.round(q.height) + " (skal mindst 44×44)");
        tjek(parseFloat(c.borderTopWidth) >= 1 && c.borderTopStyle !== "none", "trinnet »" + nv + "« har ingen synlig kant, ligner ikke noget, man kan trykke på");
        var p = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); tjek(!!p && (p === b || b.contains(p)), "et tryk midt på »" + nv + "« rammer ikke trinnet");
        var sp = b.querySelector("span"); tjek(!!sp && sp.scrollWidth <= b.clientWidth + 1, "navnet »" + nv + "« går ud over trinnets kant");
        var nb = b.nextElementSibling; if (nb && vis(nb)) { var gq = nb.getBoundingClientRect().left - q.right; tjek(Math.abs(gq - 12) <= 0.6, "luften mellem »" + nv + "« og næste trin er " + Math.round(gq * 10) / 10 + " (skal 12)"); }
        var forv = (nv === "Fakta" || nv === "Idéen") ? "har" : "tom", er = c.borderTopStyle === "dashed" ? "tom" : "har";
        tjek(forv === er, "»" + nv + "« viser " + (er === "har" ? "indhold (fast kant)" : "tomt (stiplet)") + ", men trinnet er " + (forv === "har" ? "udfyldt" : "tomt"));
        tjek(c.borderTopColor === "rgb(222, 222, 222)" || c.borderTopColor === "rgb(104, 104, 104)", "»" + nv + "« har kantfarven " + c.borderTopColor + " (kun #DEDEDE eller #686868)"); });
      /* Le Chefs seks punkter (26/12), målt på 390 og 360 */
      var seks = function (tag) { var T2 = trin(); if (!T2.length) { fejl.push(tag + ": ingen trin"); return; }
        var rad = {}, sk = {}, hz = {}, typer = {}, fs = {}, midt = [], linjer = [];
        T2.forEach(function (b) { var c = getComputedStyle(b), q = b.getBoundingClientRect(), nv = String(b.getAttribute("aria-label") || "").split(",")[0], sp = b.querySelector("span"), st = b.querySelector("b");
          tjek(c.borderTopColor !== "rgb(252, 36, 4)" && c.borderLeftColor !== "rgb(252, 36, 4)", tag + ": »" + nv + "« har rød ramme (Ida 22/12: aldrig den røde chips på den måde)");
          if (b.classList.contains("nu")) { tjek(c.borderTopColor === "rgb(222, 222, 222)", tag + ": det valgte trin har ramme " + c.borderTopColor + " (skal grå #DEDEDE som de andre)"); tjek(!!st && getComputedStyle(st).backgroundColor === "rgb(252, 36, 4)", tag + ": det valgte trin har ikke den røde streg"); tjek(!!sp && getComputedStyle(sp).color === "rgb(26, 26, 26)", tag + ": det valgte trins navn er ikke #1A1A1A"); }
          if (sp) { var rg = document.createRange(); rg.selectNodeContents(sp); var tq = rg.getBoundingClientRect(), bl = parseFloat(c.borderLeftWidth) || 0, br = parseFloat(c.borderRightWidth) || 0, bt = parseFloat(c.borderTopWidth) || 0, bb = parseFloat(c.borderBottomWidth) || 0;
            var l = tq.left - (q.left + bl), r = (q.right - br) - tq.right, u = (q.bottom - bb) - tq.bottom, o = st ? tq.top - st.getBoundingClientRect().bottom : tq.top - (q.top + bt);
            tjek(Math.min(l, r, u, o) >= 7.95, tag + ": »" + nv + "« har " + Math.round(Math.min(l, r, u, o) * 10) / 10 + " px mellem tekst og ramme (venstre " + Math.round(l) + ", højre " + Math.round(r) + ", over " + Math.round(o) + ", under " + Math.round(u) + "; skal mindst 8)");
            midt.push(Math.round((tq.top + tq.bottom) / 2 - q.top)); linjer.push(Math.round(tq.height / (parseFloat(getComputedStyle(sp).lineHeight) || 14))); fs[getComputedStyle(sp).fontSize] = 1; }
          rad[c.borderTopLeftRadius] = 1; sk[c.boxShadow] = 1; hz[Math.round(q.height)] = 1; typer[c.borderTopStyle + " " + c.borderTopColor] = 1;
          tjek(c.borderTopColor === "rgb(222, 222, 222)" || c.borderTopColor === "rgb(104, 104, 104)", tag + ": »" + nv + "« har kantfarven " + c.borderTopColor + " (kun #DEDEDE eller #686868)"); });
        tjek(Object.keys(fs).length === 1, tag + ": navnene står i flere størrelser (" + Object.keys(fs).join(", ") + ")");
        var enLinje = linjer.every(function (x) { return x === 1; }), ensMidt = Object.keys(hz).length === 1 && Math.max.apply(null, midt) - Math.min.apply(null, midt) <= 1;
        tjek(enLinje || ensMidt, tag + ": navnene står blandet (linjer " + linjer.join("/") + ", højder " + Object.keys(hz).join("/") + ", midte " + midt.join("/") + ") — alle på én linje, eller samme højde med navnet midt i");
        tjek(Object.keys(rad).length === 1 && Object.keys(sk).length === 1, tag + ": fliserne har forskellig form (radius " + Object.keys(rad).join(" | ") + "; skygge " + Object.keys(sk).length + " slags)");
        tjek(Object.keys(typer).length <= 2, tag + ": " + Object.keys(typer).length + " slags fliser i rækken (" + Object.keys(typer).join(" | ") + "; højst ét udtryk for indhold og ét for tomt)");
        var vi = [].filter.call(document.querySelectorAll("#screen7 .bm-videre"), vis)[0];
        if (vi) { var vc = getComputedStyle(vi), vs = vi.querySelector("svg"), vsp = vi.querySelector("span"), vq2 = vi.getBoundingClientRect();
          tjek(vc.color === "rgb(26, 26, 26)" && (!vsp || getComputedStyle(vsp).color === "rgb(26, 26, 26)") && (!vs || getComputedStyle(vs).color === "rgb(26, 26, 26)"), tag + ": vejen videre står i " + (vsp ? getComputedStyle(vsp).color : vc.color) + " (skal #1A1A1A, tekst og pil)");
          tjek(vq2.height >= 44 && vq2.width >= 44, tag + ": vejen videres trykfelt er " + Math.round(vq2.width) + "×" + Math.round(vq2.height) + " (skal mindst 44)"); } else fejl.push(tag + ": ingen vej videre");
        var kt = document.getElementById("b3Kort"), tr = document.getElementById("b3Trin");
        tjek(!!kt && !!tr && kt.contains(tr) && getComputedStyle(tr).boxShadow === "none", tag + ": trinene står i deres egen flise under topkortet (to flisers skygger mødes i mellemrummet)");
        tjek(getComputedStyle(document.body).backgroundColor === "rgb(255, 255, 255)", tag + ": sidens baggrund er " + getComputedStyle(document.body).backgroundColor + " (Contentkalenderens #FFFFFF)"); };
      seks("390");
      if (window.frameElement) { var fr = window.frameElement, gl = fr.style.width; fr.style.width = "360px"; await V(1500); seks("360"); fr.style.width = gl; await V(1200); }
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
  console.log(fejl.length ? "SELE BRIEFMOBIL FEJL " + W + ": " + fejl.length + " fund" : "SELE BRIEFMOBIL OK " + n + " " + W + ": " + (W < 900 ? "trinene er fliser på første skærm (fast kant = indhold, stiplet = tomt), én vej videre, titlen hel (TITELRET), ingen »Idéen« over Fakta, åbner på Fakta (Idéen med underkontakten), skriver intet" : "computeren er uændret med kontakten tændt"));
})();
