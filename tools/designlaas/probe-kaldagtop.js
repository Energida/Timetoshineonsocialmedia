/* KALDAGTOP (DESIGNLÅS 20/12, Ida via Le Chef: »disse poppinsoverskrifter ikke skal stå I flisen go alle plus eller tilføj knapper skal fjernes - for det er det man skal via tilføj nede i bunden«).
   Telefonens kalender med kontakten tændt: ugens mandag vælges i datorækken (så alle 7 dage står, uanset ugedag), og prøven kræver
   0) ugerækken: én række med 7 datofliser (DESIGNLÅS 20/12), 1) 7 dage, 2) hver dags overskrift står uden for flisen og over den, 3) ingen plus- eller tilføj-knap i dagene, 4) intet med »Nyt opslag«/»Tilføj« i en dag. Slukket: appen er urørt (der er en .kn-ny i en tom dag eller en overskrift i flisen). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(1800);
    if (innerWidth > 900) {   /* COMPUTEREN: »+ Ny« øverst og hele vejen til den valgte dag. Plusserne i dagene er tilbage (KALPLUS 21/12) og måles i probe-kalplus.js */
      tjek(typeof KAL_DAGTOP_UD_TAENDT !== "undefined", "kontakten KAL_DAGTOP_UD_TAENDT findes ikke");
      KAL_DAGTOP_UD_TAENDT = true; showTab(8); await V(1800);
      var dg = [].filter.call(document.querySelectorAll("#screen8 .uge-dag"), function (x) { return x.getBoundingClientRect().height > 0; });
      tjek(dg.length >= 7, "computerens kalender viser " + dg.length + " dage");
      /* KALPLUS 21/12 (Ida: »Hvorfor helvede mangler mine plusser?«): computerens dage har igen deres plus — det måler probe-kalplus.js. Her måles kun, at »+ Ny« står og fører hele vejen. */
      tjek(!![].find.call(document.querySelectorAll("#screen8 button"), function (b) { var r = b.getBoundingClientRect(); return r.width > 0 && /opretOpslag\(\)/.test(b.getAttribute("onclick") || ""); }), "»+ Ny« øverst på computerens kalender mangler");
      /* HELE VEJEN (Le Chef 20/12: »+ Ny« → format → »Hvornår skal det postes« → vælg en dag → opslaget står på den dag): som kunden, med husets datovælger, en kommende dag */
      var vis = function (x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(x).visibility !== "hidden"; };
      var knap = function (re) { return [].find.call(document.querySelectorAll("button"), function (x) { return vis(x) && re.test((x.textContent || "").replace(/\s+/g, " ").trim()); }); };
      var md = new Date(); md.setDate(md.getDate() + 3); var maal = huIso(md), saaHvornaar = false;
      var ny = [].find.call(document.querySelectorAll("#screen8 button"), function (x) { return vis(x) && /opretOpslag\(\)/.test(x.getAttribute("onclick") || ""); });
      if (ny) { ny.click(); await V(2500); }
      for (var s = 0; s < 8; s++) {
        var F = window.__FTF; if (!F) break; var t = F.trin[F.i], i0 = F.i;
        if (t === "postes") { saaHvornaar = true; var at = [].find.call(document.querySelectorAll(".ark-t"), vis), fd = document.querySelector(".ftf-dt"); if (at && fd) { var gab = Math.round(fd.getBoundingClientRect().top - at.getBoundingClientRect().bottom); tjek(gab >= 19 && gab <= 21, "»Hvornår skal det postes?« står " + gab + " px fra »Vælg dag« (husets afstand er 20 px som formattrinnet)"); } var pl = [].find.call(document.querySelectorAll(".ftf-dt button, .ftf-dt [onclick]"), vis); if (pl) { pl.click(); await V(1200); var dagKnap = function () { return [].find.call(document.querySelectorAll("[onclick]"), function (x) { return vis(x) && (x.getAttribute("onclick") || "").indexOf("datoArkVaelg('" + maal + "')") > -1; }); }; var dg = dagKnap(); for (var mf = 0; !dg && mf < 2; mf++) { var frem = [].find.call(document.querySelectorAll("[onclick]"), function (x) { return vis(x) && /datoArkSkift\(\s*1\s*\)/.test(x.getAttribute("onclick") || ""); }); if (!frem) break; frem.click(); await V(600); dg = dagKnap(); } if (dg) { dg.click(); await V(1500); } else tjek(false, "dagen " + maal + " stod ikke i datoarket"); } }   /* DATOSKIFT (en dag, der ikke findes, er en fejl — Chef 29/12) (29/12): bladrer frem med pilen, når i dag + 3 ligger i næste måned */
        if (t === "format") { var r = [].find.call(document.querySelectorAll("button"), function (x) { return vis(x) && /briefFtfFormatVaelg\('Reel'\)/.test(x.getAttribute("onclick") || ""); }); if (r) { r.click(); await V(600); } }
        if (t === "soejle") { var c = [].find.call(document.querySelectorAll(".ark-chip"), vis); if (c) { c.click(); await V(600); } }
        if (t === "titel") { var inp = [].find.call(document.querySelectorAll("input[type=text], textarea"), vis); if (inp) { inp.value = "KALDAGTOP-måling"; inp.dispatchEvent(new Event("input", { bubbles: true })); } }
        if (window.__FTF && window.__FTF.i === i0 && window.__FTF.trin[i0] === t) { var nx = knap(/^(Næste|Gem)$/i); if (nx) nx.click(); else break; }
        await V(1800);
      }
      tjek(saaHvornaar, "»+ Ny« spurgte ikke »Hvornår skal det postes«");
      var op = (IDEER || []).filter(function (x) { return x && x.titel === "KALDAGTOP-måling"; })[0];
      tjek(!!op && op.dato === maal, "opslaget fra »+ Ny« fik ikke den valgte dag (" + (op ? op.dato : "intet opslag") + ", ikke " + maal + ")");
      showTab(8); await V(1500);
      tjek([].some.call(document.querySelectorAll("#screen8 .uge-dag"), function (d) { return /KALDAGTOP-måling/.test(d.innerText || "") && (d.getAttribute("ondrop") || "").indexOf(maal) > -1; }), "opslaget står ikke på " + maal + " i computerens kalender");
      /* HJOVK PÅ COMPUTEREN (Le Chef 24/12): ugens hoved skriver måneden på dansk (»dec.«, Idas datoflise-regel 24/12); storyens flise har ingen chip med storyens titel
         (Ida 22/12: »chippen her opbygning til deling skal fjernes når det skal være titlen«), etiketten er »STORY · navn« (typen i versaler, navnet almindeligt) og status står under titlen */
      var sid = "kdt-story-" + Date.now(), iso0 = huIso(new Date());
      /* KALFLISER-AFLØSER (Chef 30/12; KUN med kontakten tændt — slukket måles alt som før): storyen hører til prøvens opslag, og flisen viser »3 stories · <opslagets titel>« og ingen status (Ida 22/12: »der skal ikke status på story...«) */
      var KF = typeof kalflTil === "function" && kalflTil();
      try { IDEER.push({ id: sid, type: "Story", titel: "Opbygning til deling", dato: iso0, status: "Ikke startet", brief: Object.assign({ hvemPerson: "Ida", storytype: "opbygning", storyserie: [{ t: "a" }, { t: "b" }, { t: "c" }] }, KF && op ? { forOpslag: op.id } : {}) }); } catch (e) {}
      try { HJOVK_TAENDT = true; } catch (e) {} try { localStorage.setItem("hjovk", "1"); } catch (e) {}
      showTab(8); await V(1500);
      var um = [].filter.call(document.querySelectorAll("#screen8 .uge-dag .uge-mdr"), function (x) { return x.getBoundingClientRect().width > 0; }).map(function (x) { return (x.textContent || "").trim(); });
      tjek(um.length >= 7 && um.every(function (t) { return /^(jan\.|feb\.|mar\.|apr\.|maj|jun\.|jul\.|aug\.|sep\.|okt\.|nov\.|dec\.)$/.test(t); }), "HJOVK 1440: ugens hoved skriver ikke måneden på dansk (" + um.slice(0, 7).join(" ") + ")");
      var sk = [].find.call(document.querySelectorAll("#screen8 .uge-op"), function (k) { return /openBriefSide\('kdt-story-/.test(k.getAttribute("onclick") || ""); });
      tjek(!!sk, "HJOVK 1440: storyen står ikke i computerens uge");
      if (sk) {
        var tt = ((sk.querySelector(".t") || {}).textContent || "").trim();
        var dob = [].filter.call(sk.querySelectorAll(".uge-chip, .hf-ch"), function (c) { return (c.textContent || "").trim() === tt; });
        tjek(dob.length === 0, "HJOVK 1440: storyens flise har chippen »" + tt + "« under titlen »" + tt + "« (dobbelt indhold)");
        var et = sk.querySelector(".uge-et"), ei = et ? (et.innerText || "").replace(/\s+/g, " ").trim() : "";
        tjek(/^STORY · [A-ZÆØÅ][a-zæøå]/.test(ei), "HJOVK 1440: etiketten er ikke »STORY · navn« (" + ei + ")");
        if (!KF) tjek(/Ikke startet · 3 stories/.test(sk.innerText || ""), "HJOVK 1440: status »Ikke startet · 3 stories« står ikke på storyens flise (" + (sk.innerText || "").replace(/\s+/g, " ").trim() + ")");
        else { var an = sk.querySelector(".kalfl-antal"), at = an ? ((an.getAttribute("data-hel") || an.textContent) || "").replace(/\s+/g, " ").trim() : "", av = an ? (an.textContent || "").replace(/\s+/g, " ").trim() : "", forv = "3 stories · " + (op ? String(storStart(titelVis(op.titel))).trim() : "?");
          tjek(!!op, "KALFLISER 1440: prøvens opslag findes ikke, så storyen kan ikke høre til det");
          tjek(at === forv && (av === forv || (/…$/.test(av) && forv.indexOf(av.slice(0, -1)) === 0 && !/\s…$/.test(av))), "KALFLISER 1440: storyens linje er »" + av + "« (skal »" + forv + "«)");
          tjek(!/Ikke startet|Planlagt|Klar til post|Postet|Målt/.test(sk.innerText || ""), "KALFLISER 1440: der står status på storyens flise (" + (sk.innerText || "").replace(/\s+/g, " ").trim() + ")"); }
      }
      try { IDEER = IDEER.filter(function (x) { return x.id !== sid; }); } catch (e) {}
      try { HJOVK_TAENDT = false; } catch (e) {} try { localStorage.removeItem("hjovk"); } catch (e) {}
      showTab(8); await V(800);
      throw { slut: 1 };
    }
    var kal = document.getElementById("kalUgeTlf");
    tjek(!!kal, "telefonens kalender (#kalUgeTlf) findes ikke");
    tjek(typeof KAL_DAGTOP_UD_TAENDT !== "undefined", "kontakten KAL_DAGTOP_UD_TAENDT findes ikke");
    /* HJOVK slukkes her, så det gamle (KAL_DAGTOP_UD uden HJOVK) måles, også når kontakten står tændt i koden (Hurtigsporet 24/12, 4003); HJOVK tændt måles længere nede */
    try { HJOVK_TAENDT = false; } catch (e) {} try { localStorage.removeItem("hjovk"); } catch (e) {}
    /* slukket: det gamle er urørt */
    try { kalNyDag(huIso(hfMandag())); } catch (e) {} await V(700);
    var gl = kal ? kal.querySelectorAll(".kn-dag .hf-top .hf-dh").length : 0;
    if (typeof KAL_DAGTOP_UD_TAENDT !== "undefined" && !KAL_DAGTOP_UD_TAENDT) tjek(gl >= 7, "slukket: de gamle overskrifter i flisen er væk (" + gl + ")");
    /* tændt */
    KAL_DAGTOP_UD_TAENDT = true; try { kalNyOmtegn(); } catch (e) {} try { kalNyDag(huIso(hfMandag())); } catch (e) {} await V(900);
    kal = document.getElementById("kalUgeTlf");
    /* UGERÆKKEN (DESIGNLÅS 20/12: »Det skal kun være 7 dage og layoutet i datofliserne skal være ens med det nuværende«): én række, 7 datofliser på samme linje */
    var sr = kal ? kal.querySelectorAll(".kn-strib") : [], sd = kal ? [].slice.call(kal.querySelectorAll(".kn-strib .kn-sd")) : [];
    tjek(sr.length === 1, "ugerækken står " + sr.length + " gange");
    tjek(sd.length === 7, "ugerækken har " + sd.length + " datofliser, ikke 7");
    tjek(sd.every(function (x) { return Math.abs(x.getBoundingClientRect().top - sd[0].getBoundingClientRect().top) < 1; }), "datofliserne står i mere end én række");
    var dage = kal ? [].slice.call(kal.querySelectorAll("[id^='kd-']")) : [];
    tjek(dage.length >= 1, "kunde2-ugen viser ingen dage med opslag");
    /* RETTET 20/12 (Ida: »den ramme der er rundt om flisen skal indramme hele området og tomme dage skal ikke komme frem. og den pågældende dag skal være rød øverst og derfor skal chipsen i dag skal fjernes«) */
    var rammer = kal ? kal.querySelectorAll(".kn-dagliste") : [];
    tjek(rammer.length === 1, "dagene står ikke i én samlet ramme (" + rammer.length + " rammer)");
    tjek(kal ? kal.querySelectorAll(".kn-dag").length === 0 : true, "der er stadig en ramme pr. dag");
    dage.forEach(function (d) {
      var h = d.querySelector(".hf-dh"), hvor = d.id;
      tjek(!!h, hvor + ": dagen har ingen overskrift");
      tjek(d.querySelectorAll(".hf-rk").length > 0, hvor + ": en tom dag vises");
      tjek(rammer.length === 1 && rammer[0].contains(d), hvor + ": dagen står uden for den samlede ramme");
      var kn = [].filter.call(d.querySelectorAll("button, a, [onclick]"), function (b) { var t = (b.textContent || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("onclick") || ""); return /Nyt opslag|Tilføj|kalOpret|opretOpslag/i.test(t) || b.classList.contains("kn-ny"); });
      tjek(kn.length === 0, hvor + ": plus- eller tilføj-knap i dagen (" + kn.map(function (b) { return (b.className || b.tagName) + ""; }).join(", ") + ")");
    });
    var tomme = [].filter.call(kal ? kal.querySelectorAll(".kn-dagliste .hf-dh") : [], function (h) { var v = h.closest(".kn-dagvaert"); return !v || !v.querySelector(".hf-rk"); });
    tjek(tomme.length === 0, tomme.length + " overskrifter uden opslag");
    /* HJOVK (Le Chef 24/12: »Den seneste lås vinder« — OVERSKRIFTUDE 22/12–23/12 vælter KALDAGTOP's »én ramme om hele området«): med kontakten tændt står hver dags Poppins-overskrift OVER rækkerne,
       rækkefliserne lige under (12 px), ingen samlet ramme og ingen ramme pr. dag, 28 px mellem dagene, 20 px fra datostriben; datostriben skriver måneden på dansk (»dec.«, aldrig »Dec«; Idas datoflise-regel 24/12) */
    try { HJOVK_TAENDT = true; } catch (e) {} try { localStorage.setItem("hjovk", "1"); } catch (e) {}
    tjek(typeof hjovkTil === "function" && hjovkTil(), "HJOVK: kontakten findes ikke");
    try { kalNyOmtegn(); } catch (e) {} try { kalNyDag(huIso(hfMandag())); } catch (e) {} await V(900); kal = document.getElementById("kalUgeTlf");
    var hd = kal ? [].slice.call(kal.querySelectorAll("[id^='kd-']")) : [], hv = function (e) { var c = getComputedStyle(e); return c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent" || c.borderTopWidth !== "0px" || c.boxShadow !== "none"; };
    tjek(kal && kal.querySelectorAll(".kn-dagliste, .kn-dag").length === 0, "HJOVK: dagene står stadig i en samlet ramme eller en ramme pr. dag");
    tjek(hd.length >= 1, "HJOVK: ingen dage med opslag");
    hd.forEach(function (d, i) {
      var h = d.querySelector(".hf-dh"), r = d.querySelector(".hf-liste > .hf-rk"), hvor = "HJOVK " + d.id;
      tjek(!!h && !!r, hvor + ": overskrift eller række mangler");
      if (!h || !r) return;
      for (var e = h.parentElement; e && e !== kal; e = e.parentElement) if (hv(e)) { tjek(false, hvor + ": overskriften står inde i en flise (" + e.className + ")"); break; }
      var g = Math.round(r.getBoundingClientRect().top - h.getBoundingClientRect().bottom); tjek(Math.abs(g - 12) <= 1, hvor + ": " + g + " px fra overskriften til rækken (skal 12)");
      var cr = getComputedStyle(r); tjek(cr.borderTopWidth === "1px" && cr.borderTopColor.replace(/\s/g, "") === "rgb(222,222,222)" && cr.boxShadow !== "none", hvor + ": rækken har ikke 1 px #DEDEDE og skygge");
      if (i > 0) { var fr = [].slice.call(hd[i - 1].querySelectorAll(".hf-liste > .hf-rk")).pop(), g2 = Math.round(h.getBoundingClientRect().top - fr.getBoundingClientRect().bottom); tjek(Math.abs(g2 - 28) <= 1, hvor + ": " + g2 + " px fra dagen før (skal 28)"); }
    });
    var ug = kal && kal.querySelector(".kn-uge"); if (ug && hd[0]) { var g3 = Math.round(hd[0].querySelector(".hf-dh").getBoundingClientRect().top - ug.getBoundingClientRect().bottom); tjek(Math.abs(g3 - 20) <= 1, "HJOVK: " + g3 + " px fra datostriben til første dag (skal 20)"); }
    var stor = kal ? [].filter.call(kal.querySelectorAll(".hf-sttl"), function (x) { return /^Kl\./.test((x.textContent || "").trim()); }) : []; tjek(stor.length === 0, "HJOVK: »Kl.« med stort k i Kalenderen (forsiden skriver »kl.«)");
    /* »DET SKAL GØRES« ER ÉT ELEMENT (Le Chef 24/12): chips og rullemenu på samme linje i Kalenderen, samme højde som forsidens */
    var dsgM = function (rod) { var l = rod && rod.querySelector(".hf-dsg .hf-dsg-lin"), d = l && l.querySelector(".hf-dd"), c = l && l.querySelector(".hf-pchip"); if (!l || !d) return null; var rl = l.getBoundingClientRect(), rd = d.getBoundingClientRect(), rc = c ? c.getBoundingClientRect() : rd; return { h: Math.round(rl.height), dh: Math.round(rd.height), ch: Math.round(rc.height), lin: Math.abs((rd.top + rd.bottom) / 2 - (rc.top + rc.bottom) / 2) <= 1 }; };
    var mk = dsgM(kal); tjek(!!mk, "HJOVK: »Det skal gøres« i Kalenderen har ikke chips og rullemenu på én linje (.hf-dsg-lin mangler)");
    var fsH = document.createElement("div"); fsH.style.cssText = "position:absolute;left:0;top:0;width:" + innerWidth + "px;visibility:hidden;"; try { fsH.innerHTML = hfHtml(true); } catch (e) {} document.body.appendChild(fsH); await V(300);
    var mf = dsgM(fsH); fsH.remove();
    if (mk) { tjek(mk.lin, "HJOVK: chips og rullemenu står ikke på samme linje i Kalenderen"); tjek(!!mf && mf.h === mk.h && mf.dh === mk.dh && mf.ch === mk.ch, "HJOVK: »Det skal gøres« er ikke ens på forsiden og i Kalenderen (forsiden " + JSON.stringify(mf) + ", Kalenderen " + JSON.stringify(mk) + ")"); }
    var mdr = kal ? [].map.call(kal.querySelectorAll(".kn-strib .kn-sd > span:last-of-type"), function (x) { return (x.textContent || "").trim(); }) : [];
    tjek(mdr.length === 7 && mdr.every(function (t) { return /^(jan\.|feb\.|mar\.|apr\.|maj|jun\.|jul\.|aug\.|sep\.|okt\.|nov\.|dec\.)$/.test(t); }), "HJOVK: datostriben skriver ikke måneden på dansk (" + mdr.join(" ") + ")");
    [].forEach.call(kal ? kal.querySelectorAll(".hf-blok.hf-ovk > .hf-dh, .hf-blok.hf-ovk > .hf-dh-ud") : [], function (h) { var f = h.parentElement.querySelector(".hf-ovk-fl"); if (f && f.getBoundingClientRect().height) tjek(h.getBoundingClientRect().bottom <= f.getBoundingClientRect().top + 0.5, "HJOVK: »" + h.textContent.trim() + "« står ikke over sin flise"); });
    try { HJOVK_TAENDT = false; } catch (e) {} try { localStorage.removeItem("hjovk"); } catch (e) {} try { kalNyOmtegn(); } catch (e) {} await V(500); kal = document.getElementById("kalUgeTlf");
    /* i dag rød øverst, ingen »I dag«-chip — heller ikke i en anden uge */
    try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} await V(700); kal = document.getElementById("kalUgeTlf");
    var idag = kal && kal.querySelector(".kn-strib .kn-sd.idag"), cs = idag && getComputedStyle(idag), rod = function (c) { return /rgb\(252, 36, 4\)/.test(c || ""); };
    tjek(!!idag && (rod(cs.backgroundColor) || rod(cs.color) || rod(getComputedStyle(idag.querySelector("b") || idag).color)), "dagen i dag er ikke rød i ugerækken");
    try { HU_OFF = 1; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} await V(700); kal = document.getElementById("kalUgeTlf");
    tjek(!(kal && [].some.call(kal.querySelectorAll(".kn-ugetop button"), function (b) { return /I dag/.test(b.textContent || ""); })), "chippen »I dag« står stadig i ugerækken");
    try { HU_OFF = 0; KN_VALGT = null; } catch (e) {}
  } catch (er) { if (!(er && er.slut)) fejl.push("prøven fejlede: " + er.message); }
  try { KAL_DAGTOP_UD_TAENDT = false; kalNyOmtegn(); if (innerWidth > 900) showTab(8); } catch (e) {}
  console.log("@@" + JSON.stringify({ linje: fejl.length ? "SELE KALDAGTOP FEJL " + innerWidth + ": " + fejl.slice(0, 6).join(" · ") : "SELE KALDAGTOP OK " + innerWidth + ": " + n + " tjek (overskriften over flisen, ingen plus/tilføj i dagene)" }) + "@@");
}, 1500);
