/* KALDAGTOP (DESIGNLÅS 20/12, Ida via Le Chef: »disse poppinsoverskrifter ikke skal stå I flisen go alle plus eller tilføj knapper skal fjernes - for det er det man skal via tilføj nede i bunden«).
   Telefonens kalender med kontakten tændt: ugens mandag vælges i datorækken (så alle 7 dage står, uanset ugedag), og prøven kræver
   0) ugerækken: én række med 7 datofliser (DESIGNLÅS 20/12), 1) 7 dage, 2) hver dags overskrift står uden for flisen og over den, 3) ingen plus- eller tilføj-knap i dagene, 4) intet med »Nyt opslag«/»Tilføj« i en dag. Slukket: appen er urørt (der er en .kn-ny i en tom dag eller en overskrift i flisen). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(1800);
    if (innerWidth > 900) {   /* COMPUTEREN (Le Chef 20/12 ud fra Idas »alle plus eller tilføj knapper skal fjernes«): ingen plus i dagene, »+ Ny« står stadig øverst */
      tjek(typeof KAL_DAGTOP_UD_TAENDT !== "undefined", "kontakten KAL_DAGTOP_UD_TAENDT findes ikke");
      if (typeof KAL_DAGTOP_UD_TAENDT !== "undefined" && !KAL_DAGTOP_UD_TAENDT) tjek(document.querySelectorAll("#screen8 .uge-opret").length >= 7, "slukket: computerens plusser i dagene er væk");
      KAL_DAGTOP_UD_TAENDT = true; showTab(8); await V(1800);
      var dg = [].filter.call(document.querySelectorAll("#screen8 .uge-dag"), function (x) { return x.getBoundingClientRect().height > 0; });
      tjek(dg.length >= 7, "computerens kalender viser " + dg.length + " dage");
      var pl = [].filter.call(document.querySelectorAll("#screen8 .uge-dag button, #screen8 .uge-dag [onclick]"), function (b) { return /kalOpret|opretOpslag|Opret|Tilføj|Nyt opslag/i.test((b.getAttribute("onclick") || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.textContent || "")) || b.classList.contains("uge-opret"); });
      tjek(pl.length === 0, "computerens dage har " + pl.length + " plus- eller tilføj-knapper");
      tjek(!![].find.call(document.querySelectorAll("#screen8 button"), function (b) { var r = b.getBoundingClientRect(); return r.width > 0 && /opretOpslag\(\)/.test(b.getAttribute("onclick") || ""); }), "»+ Ny« øverst på computerens kalender mangler");
      /* HELE VEJEN (Le Chef 20/12: »+ Ny« → format → »Hvornår skal det postes« → vælg en dag → opslaget står på den dag): som kunden, med husets datovælger, en kommende dag */
      var vis = function (x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(x).visibility !== "hidden"; };
      var knap = function (re) { return [].find.call(document.querySelectorAll("button"), function (x) { return vis(x) && re.test((x.textContent || "").replace(/\s+/g, " ").trim()); }); };
      var md = new Date(); md.setDate(md.getDate() + 3); var maal = huIso(md), saaHvornaar = false;
      var ny = [].find.call(document.querySelectorAll("#screen8 button"), function (x) { return vis(x) && /opretOpslag\(\)/.test(x.getAttribute("onclick") || ""); });
      if (ny) { ny.click(); await V(2500); }
      for (var s = 0; s < 8; s++) {
        var F = window.__FTF; if (!F) break; var t = F.trin[F.i], i0 = F.i;
        if (t === "postes") { saaHvornaar = true; var at = [].find.call(document.querySelectorAll(".ark-t"), vis), fd = document.querySelector(".ftf-dt"); if (at && fd) { var gab = Math.round(fd.getBoundingClientRect().top - at.getBoundingClientRect().bottom); tjek(gab >= 19 && gab <= 21, "»Hvornår skal det postes?« står " + gab + " px fra »Vælg dag« (husets afstand er 20 px som formattrinnet)"); } var pl = [].find.call(document.querySelectorAll(".ftf-dt button, .ftf-dt [onclick]"), vis); if (pl) { pl.click(); await V(1200); var dg = [].find.call(document.querySelectorAll("[onclick]"), function (x) { return vis(x) && (x.getAttribute("onclick") || "").indexOf("datoArkVaelg('" + maal + "')") > -1; }); if (dg) { dg.click(); await V(1500); } } }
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
      throw { slut: 1 };
    }
    var kal = document.getElementById("kalUgeTlf");
    tjek(!!kal, "telefonens kalender (#kalUgeTlf) findes ikke");
    tjek(typeof KAL_DAGTOP_UD_TAENDT !== "undefined", "kontakten KAL_DAGTOP_UD_TAENDT findes ikke");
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
