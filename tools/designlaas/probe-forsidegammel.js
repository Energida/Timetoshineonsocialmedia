/* FORSIDEGAMMEL (REN FEJL, Chef 28/12 · MELDT af Ny kunde-tråden, dag 49 på en testkopi af live: computerens Forside viste »14 af 63« og »Fortsæt hvor du slap · Lektion 2.1«,
   mens appen havde hentet 52 gennemførte lektioner — i én af tre åbninger, stående i 25 sek., rigtig først efter sideskift). Enheden husker mindre end basen.
   Prøven åbner Forsiden ANTAL gange som ved login (showTab(3), så kursusHent uden at vente, som appens start gør), med enhedens hukommelse = 14 lektioner set,
   basen = 52 set, og basens svar forsinket 0–4 sek. (huskende stub, intet rigtigt gemmes). Efter 8 sek. skal Forsidens fremdrift (ringene og »Fortsæt hvor du slap«/»Din første
   lektion«) være den, appen nu ville tegne ud fra det hentede — på computeren (#hjemUge) og telefonen (#hjemUgeTlf). Alt sættes tilbage. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, ANTAL = (window.__FG_ANTAL || 20), forkert = 0, forkert0 = 0, ialt0 = 0, ialt = 0, eks = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var gl = {};
  var tekst = function (html, sel) { var d = document.createElement("div"); d.innerHTML = html; return [].map.call(d.querySelectorAll(sel), function (e) { return (e.textContent || "").replace(/\s+/g, " ").trim(); }).join(" · "); };
  var vist = function (rod, sel) { return rod ? [].map.call(rod.querySelectorAll(sel), function (e) { return (e.textContent || "").replace(/\s+/g, " ").trim(); }).join(" · ") : ""; };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    gl.from = sb.from; gl.def = CURRENT_DEF; gl.alt = window.ygtAltAabent; gl.ls = localStorage.getItem(kursusLocalKey()); gl.alleMed = window.kursusAlleModulerMed;
    window.kursusAlleModulerMed = function () { return true; };   /* testkopien har lektioner uden video i modulerne; prøven gælder gentegningen, ikke hvad »færdig« er */
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false }); window.ygtAltAabent = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; });
    var lek = kursusLektionerAktive().map(function (l) { return String(l.id); });
    T(lek.length >= 30, "testkunden har kun " + lek.length + " aktive lektioner — prøven måler ikke det, den skal");
    var nBase = Math.min(52, lek.length - 2), nLokal = Math.min(14, nBase - 10);
    var FORS = 0, DBR = [], K = currentKode, NV = CURRENT_NAVN || "";
    lek.slice(0, nBase).forEach(function (id, i) { DBR.push({ __t: "skema_svar", kode: K, navn: NV, skema: "lektion_set_" + id, svar: { set: true }, created_at: new Date(Date.parse("2026-12-01T10:00:00Z") + i * 60000).toISOString() }); });
    var kaede = function (tab) {
      var st = { f: [] };
      var p = new Proxy({}, { get: function (_, nn) {
        if (nn === "then") return function (a, b) { var hit = DBR.filter(function (r) { return r.__t === tab && st.f.every(function (f) { return f(r); }); });
          return new Promise(function (r) { setTimeout(function () { r({ data: st.skriv ? null : (st.one ? (hit[0] || null) : hit), error: null }); }, FORS); }).then(a, b); };
        return function () { var a = arguments;
          if (nn === "eq") st.f.push(function (r) { return String(r[a[0]]) === String(a[1]); });
          else if (nn === "insert" || nn === "upsert" || nn === "update" || nn === "delete") st.skriv = true;   /* intet skrives */
          else if (nn === "maybeSingle" || nn === "single") st.one = true;
          return p; };
      } });
      return p;
    };
    sb.from = function (t) { return (t === "skema_svar" || t === "lektion_svar_privat") ? kaede(t) : gl.from.call(sb, t); };
    var lagBase = function (n) { DBR = DBR.filter(function (r) { return !/^lektion_set_/.test(r.skema); });
      lek.slice(0, n).forEach(function (id, i) { DBR.push({ __t: "skema_svar", kode: K, navn: NV, skema: "lektion_set_" + id, svar: { set: true }, created_at: new Date(Date.parse("2026-12-01T10:00:00Z") + i * 60000).toISOString() }); }); };
    try { gl.efterLs = localStorage.getItem("skema_efter_forloebet_" + (currentKode || "X")); localStorage.removeItem("skema_efter_forloebet_" + (currentKode || "X")); } catch (e) {}
    for (var i = 0; i < ANTAL; i++) {
      FORS = Math.round((i % 10) * 450);   /* 0–4,05 sek. */
      var slut = i % 2 === 1;   /* hver anden: forløbet færdigt i basen, slutskemaet ikke svaret (SLUTSKEMAVÆK) */
      var nB = slut ? lek.length : nBase; lagBase(nB);
      var lok = {}; lek.slice(0, slut ? 0 : nLokal).forEach(function (id) { lok[id] = true; });
      localStorage.setItem(kursusLocalKey(), JSON.stringify({ set: lok, svar: {}, noter: {}, pref: {} }));
      try { showTab(2); } catch (e) {} await V(200);
      OB_EFTER = null;
      try { showTab(3); } catch (e) {}
      var p1 = kursusHent(), p2 = null; try { p2 = onboardingEfterTjek(); } catch (e) {}
      var faerdigHentet = false; Promise.all([p1, p2]).then(function () { faerdigHentet = true; }, function () { faerdigHentet = true; });
      for (var w = 0; w < 150 && !faerdigHentet; w++) await V(200);   /* alt er hentet (højst 30 sek.) */
      T(faerdigHentet, "åbning " + (i + 1) + ": hentningen blev ikke færdig på 30 sek. — prøven måler ikke det, den skal");
      await V(1500);   /* og 1,5 sek. mere: det kunden ser, når alt er i hus */
      var set = kursusLektionerAktive().filter(function (l) { return KURSUS_SET[l.id]; }).length;
      T(set >= nB, "åbning " + (i + 1) + ": appen har ikke hentet basens " + nB + " (har " + set + ") — prøven måler ikke det, den skal");
      var pc = document.getElementById("hjemUge"), tl = document.getElementById("hjemUgeTlf"), ret = true;
      var fang = function () { return [pc, tl].map(function (r) { return r && r.getClientRects().length ? (r.innerText || "").replace(/\s+/g, " ").trim() : ""; }); };
      var foer = fang();
      /* det rigtige: Forsiden tegnet forfra ud fra det hentede (som når kunden går væk og tilbage) */
      try { renderKursusHjem(); } catch (e) {} try { renderHome(); } catch (e) {} try { hjemUgeTegn(); } catch (e) {}
      await V(600);
      var efter = fang();
      if (slut && efter[0] && !/Hvor står du nu|Fortæl, hvor du står nu/.test(efter[0]) && !gl.ugyldig) { gl.ugyldig = 1; T(false, "åbning " + (i + 1) + ": selv tegnet forfra viser Forsiden ikke slutskemaet — prøven måler ikke det, den skal (OB_EFTER " + OB_EFTER + ", færdig " + kursusFaerdig() + ", computeren: »" + efter[0].slice(0, 160) + "«)"); }
      [0, 1].forEach(function (k) {
        if (!efter[k]) return; ialt++;
        if (foer[k] !== efter[k]) { ret = false;
          var a = foer[k], b = efter[k], p0 = 0; while (p0 < a.length && a[p0] === b[p0]) p0++;
          if (eks.length < 4) eks.push("åbning " + (i + 1) + (slut ? " [slutskema]" : " [14/52]") + " (svar efter " + (FORS / 1000) + " sek.) · " + (k ? "telefonen" : "computeren") + " viste »…" + a.slice(Math.max(0, p0 - 20), p0 + 70) + "« — tegnet forfra »…" + b.slice(Math.max(0, p0 - 20), p0 + 70) + "«"); }
      });
      if (!ret) forkert++;
      if (FORS === 0) { ialt0++; if (!ret) forkert0++; }
    }
    /* STILLE (Chef 28/12): den ekstra tegning må ikke røre andet. Alt er hentet, og Forsiden er rigtig; så køres kursusHent igen (basen svarer straks) */
    FORS = 0; var stilleKoer = async function () { var f = false; Promise.resolve(kursusHent()).then(function () { f = true; }, function () { f = true; }); for (var w2 = 0; w2 < 100 && !f; w2++) await V(100); await V(800); return f; };
    /* (1) Forsiden er allerede rigtig: intet ryk, intet blink, rullepositionen holder — målt i hvert billede */
    try { showTab(3); } catch (e) {} await V(800);
    var pc1 = document.getElementById("hjemUge"), tl1 = document.getElementById("hjemUgeTlf"), rod1 = (pc1 && pc1.getClientRects().length) ? pc1 : tl1;
    var idR = rod1 === pc1 ? "hjemUge" : "hjemUgeTlf";
    var rul1 = (function () { var kand = [document.scrollingElement || document.documentElement]; for (var e = rod1; e && e !== document.body; e = e.parentElement) kand.push(e);
      for (var j = 0; j < kand.length; j++) { var el = kand[j]; if (el.scrollHeight > el.clientHeight + 100) { var gl0 = el.scrollTop; el.scrollTop = 120; if (el.scrollTop > 50) return el; el.scrollTop = gl0; } } return null; })();
    T(!!rul1 || rod1.getBoundingClientRect().bottom <= innerHeight + 2, "STILLE (1): Forsiden er højere end skærmen, men prøven fandt ikke det, den ruller i — prøven måler ikke det, den skal");   /* 1440: Forsiden kan være lavere end skærmen og ruller da ikke */
    rul1 = rul1 || document.scrollingElement;
    var hk1 = rod1 && rod1.querySelector(".hk-ruller"); if (hk1) hk1.scrollTop = 40;
    await V(300);
    var maal1 = function () { rod1 = document.getElementById(idR) || rod1; var r = rod1.getBoundingClientRect(), f1 = rod1.querySelector(".hf-flise, .hu-flise, [class*=flise]"), rf = f1 ? f1.getBoundingClientRect() : { top: 0, height: 0 };
      return { top: Math.round(r.top), h: Math.round(r.height), ft: Math.round(rf.top), fh: Math.round(rf.height), y: Math.round(rul1.scrollTop), hk: rod1.querySelector(".hk-ruller") ? Math.round(rod1.querySelector(".hk-ruller").scrollTop) : -1, tom: !(rod1.innerText || "").trim() }; };
    var start1 = maal1(), tekst1 = (rod1.innerText || "").replace(/\s+/g, " ").trim(), prover1 = [], koerer1 = true;
    var tag1 = setInterval(function () { if (koerer1) prover1.push(maal1()); }, 16);   /* hvert billede (60 pr. sek.) */
    var f1ok = await stilleKoer(); koerer1 = false; clearInterval(tag1); prover1.push(maal1());
    T(f1ok, "STILLE (1): kursusHent blev ikke færdig");
    var ryk1 = prover1.filter(function (m) { return m.tom || Math.abs(m.top - start1.top) > 1 || Math.abs(m.h - start1.h) > 1 || Math.abs(m.ft - start1.ft) > 1 || Math.abs(m.fh - start1.fh) > 1 || Math.abs(m.y - start1.y) > 1 || (start1.hk >= 0 && Math.abs(m.hk - start1.hk) > 1); });
    T(prover1.length >= 3, "STILLE (1): kun " + prover1.length + " billeder målt — prøven måler ikke det, den skal");
    T(ryk1.length === 0, "STILLE (1): Forsiden var rigtig, men flyttede sig eller blinkede i " + ryk1.length + " af " + prover1.length + " billeder (før " + JSON.stringify(start1) + ", fx " + JSON.stringify(ryk1[0] || {}) + ")");
    rod1 = document.getElementById(idR) || rod1; T((rod1.innerText || "").replace(/\s+/g, " ").trim() === tekst1, "STILLE (1): Forsidens tekst ændrede sig, selv om intet nyt var hentet");
    try { rul1.scrollTop = 0; } catch (e) {}
    /* (2a) kunden står et andet sted (Forløbet), rullet ned: bliver dér, rullepositionen holder */
    try { showTab(2); } catch (e) {} await V(600);
    var skaerm2 = (document.querySelector(".screen.active") || {}).id || ""; try { rul1.scrollTop = 200; } catch (e) {} await V(200); var y2 = Math.round(rul1.scrollTop);
    await stilleKoer();
    T(((document.querySelector(".screen.active") || {}).id || "") === skaerm2, "STILLE (2): kunden stod på " + skaerm2 + " og blev flyttet til " + ((document.querySelector(".screen.active") || {}).id || "ingen side"));
    T(Math.abs(Math.round(rul1.scrollTop) - y2) <= 1, "STILLE (2): rullepositionen på Forløbet sprang fra " + y2 + " til " + Math.round(rul1.scrollTop));
    try { rul1.scrollTop = 0; } catch (e) {}
    /* (2b) et ark er åbent, på Forløbet og på Forsiden: lukkes ikke, og feltet beholder det skrevne */
    for (var s2 = 0; s2 < 2; s2++) {
      try { showTab(s2 ? 3 : 2); } catch (e) {} await V(500);
      try { arkAabn({ lille: true, titel: "STILLEPRØVE", tekst: "", chips: [], send: "Gem", gem: function () { return "x"; } }); } catch (e) {}
      await V(500);
      var ark = document.getElementById("arkSlor"), felt = ark && ark.querySelector("textarea, input[type=text]"); if (felt) { felt.value = "skrevet før"; try { felt.focus(); } catch (e) {} }
      T(!!ark, "STILLE (2): prøvearket åbnede ikke — prøven måler ikke det, den skal");
      await stilleKoer();
      var ark2 = document.getElementById("arkSlor");
      T(ark2 && ark2 === ark && /STILLEPRØVE/.test(ark2.textContent || ""), "STILLE (2): et åbent ark på " + (s2 ? "Forsiden" : "Forløbet") + " blev lukket eller skiftet af tegningen");
      if (felt) T(felt.isConnected && felt.value === "skrevet før", "STILLE (2): det skrevne i arket på " + (s2 ? "Forsiden" : "Forløbet") + " forsvandt");
      try { arkLuk(true); } catch (e) {} await V(400);
    }
    /* (2c) rundvisningen er i gang: står på samme trin og lukkes ikke */
    try { showTab(3); } catch (e) {} await V(400);
    var turFoer = null; try { turStart(true); await V(1200); turFoer = { ov: !!document.getElementById("turOverlay"), i: (typeof TUR_FL_I !== "undefined" ? TUR_FL_I : null), f: (typeof TUR_FL_FORCE !== "undefined" ? TUR_FL_FORCE : null), kort: !!document.querySelector("#turStartKort .tfl, #turStartKortTlf .tfl, #turOverlay") }; } catch (e) {}
    T(turFoer && (turFoer.ov || turFoer.kort), "STILLE (2): rundvisningen startede ikke — prøven måler ikke det, den skal (ygtHold " + (function () { try { return ygtHold(CURRENT_DEF); } catch (e) { return "fejl"; } })() + ", " + JSON.stringify(turFoer) + ")");
    await stilleKoer();
    var turEfter = { ov: !!document.getElementById("turOverlay"), i: (typeof TUR_FL_I !== "undefined" ? TUR_FL_I : null), f: (typeof TUR_FL_FORCE !== "undefined" ? TUR_FL_FORCE : null), kort: !!document.querySelector("#turStartKort .tfl, #turStartKortTlf .tfl, #turOverlay") };
    T(turFoer && JSON.stringify(turFoer) === JSON.stringify(turEfter), "STILLE (2): rundvisningen blev ændret af tegningen (før " + JSON.stringify(turFoer) + ", efter " + JSON.stringify(turEfter) + ")");
    try { turLuk(); } catch (e) {} try { TUR_FL_FORCE = false; } catch (e) {}
    if (forkert) fejl.unshift(forkert + " af " + ANTAL + " åbninger stod med gammel fremdrift, efter at alt var hentet (uden forsinkelse: " + forkert0 + " af " + ialt0 + ") ## " + eks.join(" ## ")); else if (fejl.length) fejl.unshift("0 af " + ANTAL + " åbninger forkerte");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  finally {
    try { if (gl.alleMed) window.kursusAlleModulerMed = gl.alleMed; } catch (e) {}
    try { sb.from = gl.from; CURRENT_DEF = gl.def; if (gl.alt) window.ygtAltAabent = gl.alt; } catch (e) {}
    try { if (gl.efterLs != null) localStorage.setItem("skema_efter_forloebet_" + (currentKode || "X"), gl.efterLs); } catch (e) {}
    try { if (gl.ls == null) localStorage.removeItem(kursusLocalKey()); else localStorage.setItem(kursusLocalKey(), gl.ls); } catch (e) {}
  }
  console.log("SELE FORSIDEGAMMEL " + (fejl.length ? "FEJL " + W + ": " + fejl.slice(0, 4).join(" ## ") : "OK " + n + " " + W + ": RIGTIGE " + (ANTAL - forkert) + " af " + ANTAL + " (uden forsinkelse forkerte " + forkert0 + " af " + ialt0 + ") · STILLE ok · " + ANTAL + " åbninger (enhedens 14 og basens 52 · forløbet færdigt med slutskemaet usvaret; svar efter 0–4 sek.) viste alle den hentede fremdrift, »Fortsæt hvor du slap« og slutskemaets kort på Forsiden"));
}, 2500);
