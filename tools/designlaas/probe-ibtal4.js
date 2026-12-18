/* IBTAL4 (Ida 18/12: »hvorfor 116 nu? og da jeg før var på forsiden var den helt tom??«): tallet på Indbakken er PRÆCIS det, Indbakken viser og venter på Ida — også med mange kunder og grimme data.
   A · Indbakken tegnes (ingen tom side) med 50 noter, 25 opgaver, 60 kunders samtaler (40 venter på svar), 15 uden produkt, 5 aktivitetsforslag — tekster med null, tal, emoji, HTML og 900 tegn
   B · hver kunde, der venter på svar, står i Indbakken med »Svar« · C · tallet = noter + opgaver + kunder, der venter + uden produkt + forslag = det, siden viser
   D · tallet står ens på Hjem og i Indbakken · E (Ida 18/12: »når jeg klikker slet bliver de ikke fjernet første gang?«) · 40 idékort under »Mangler et produkt«: Slet fjerner kortet og 1 fra tallet
   ved FØRSTE tryk, også når listen hentes igen midt i sletningen (Studio gør det), sletningen læses tilbage, og lykkes den ikke, kommer kortet tilbage med en ærlig besked. Intet hentes eller gemmes: listerne lægges i hukommelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth;
  var tal = function () { var b = document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"); return b ? (parseInt(b.textContent, 10) || 0) : -1; };
  setTimeout(function () { if (window.__IBT4_UD) return; window.__IBT4_UD = true; console.log("SELE IBTAL4 FEJL " + B + " (blev ikke færdig på 80 sek.) | " + fejl.join(" | ")); }, 80000);
  var glSet = null;
  try {
    try { dagensKortLuk(); } catch (e) {}
    var grim = function (i) { return [null, 4711, "", "<b>fed</b> & \"citat\" 🙂", "x".repeat(900), { t: "objekt" }, "Æblegrød øl — " + i][i % 7]; };
    var NOTER = []; for (var i = 0; i < 50; i++) NOTER.push({ id: "n" + i, t: i % 7 === 0 ? "IBT4N" + i + "Z" : (grim(i) == null ? "IBT4N" + i + "Z" : String(grim(i)) + " IBT4N" + i + "Z"), dato: i % 5 ? "2026-12-1" + (i % 9) : "i går", tid: i % 3 ? "10:1" + (i % 9) : null });
    var VENT = []; for (i = 0; i < 25; i++) { var k = "PRVT4K" + (i % 6); VENT.push({ slags: "opslag", kode: k, id: "o" + i, kunde: i % 4 ? "Kunde " + i : null, titel: "IBT4O" + i + "Z", sub: grim(i), dato: i % 2 ? "2026-12-0" + (i % 9 + 1) : null }); }
    var BESK = [], vent = {}; for (i = 0; i < 60; i++) { var kk = "PRVT4B" + i; try { VIRKSOMHEDSKODER[kk] = { virksomhed: "IBT4Kunde" + i, aktiv: true, pakke: "detaildrift" }; } catch (e) {}
      BESK.push({ kode: kk, id: "b" + i + "a", t: grim(i), fra: "ida", dato: "2026-11-" + (10 + i % 18) + "T10:00" });
      var venter = i < 40; BESK.push({ kode: kk, id: "b" + i + "b", t: venter ? "IBT4V" + i + "Z" : "tak", fra: venter ? "kunde" : "ida", dato: "2026-12-" + String(1 + i % 17).padStart(2, "0") + "T1" + (i % 10) + ":00" }); if (venter) vent[kk] = 1; }
    BESK.sort(function (a, b) { return String(b.dato).localeCompare(String(a.dato)); });
    var UP = []; for (i = 0; i < 15; i++) UP.push({ type: i % 3 ? "ideer" : "brolls", et: i % 3 ? "Idé til manus" : "B-roll", r: { id: "u" + i, t: "IBT4U" + i + "Z", dato: i % 2 ? "2026-12-0" + (i % 9 + 1) : null } });
    var AKT = []; for (i = 0; i < 5; i++) AKT.push({ id: "af4" + i, navn: "IBT4A" + i + "Z", kat: "Arbejde" });
    glSet = localStorage.getItem("bs_venter_set"); localStorage.removeItem("bs_venter_set");
    window.__IB_UP_HENTET = true; window.bf3UdenProdListe = function () { return UP.slice(); }; try { bf3UdenProdListe = window.bf3UdenProdListe; } catch (e) {}
    window.__AKT_FS = AKT.slice(); window.aktForslagAlle = async function () { window.__AKT_FS = AKT.slice(); return window.__AKT_FS; }; try { aktForslagAlle = window.aktForslagAlle; } catch (e) {}
    try { AKT_DB = AKT_DB || {}; AKT_DB.beh = []; } catch (e) {}
    window.bf3ProdSikr = async function () { return true; }; window.miSikrHentet = async function () { return true; }; try { bf3ProdSikr = window.bf3ProdSikr; miSikrHentet = window.miSikrHentet; } catch (e) {}
    try { BF3_SL_HENTET.brolls = true; BF3_SL_HENTET.kilder = true; } catch (e) {}
    var glDT = null; try { glDT = { f: DT.feedback, h: DT.hentet, l: DT.log }; DT.log = { set: { "fb:PRVT4B52:lekfb:x": 1 } }; DT.hentet = Date.now();
      DT.feedback = []; for (i = 40; i < 46; i++) DT.feedback.push({ kode: "PRVT4B" + i, skema: "lekfb", navn: "f" + i, svar: { stjerner: 1 + i % 3, kommentar: "IBT4F" + i + " " + grim(i) } });
      DT.feedback.push({ kode: "PRVT4B50", skema: "lekfb", navn: "f50", svar: { stjerner: 5, kommentar: "IBT4F50 fem stjerner" } }, { kode: "PRVT4B51", skema: "lekfb", navn: "f51", svar: { stjerner: 4, kommentar: "IBT4F51" } },
        { kode: "PRVT4B52", skema: "lekfb", navn: "x", svar: { stjerner: 1, kommentar: "IBT4F52 besvaret" } }); } catch (e) {}   /* Feedback på lektioner (Le Chef 18/12): 6 med 1-3 stjerner står med »Svar« og tæller; 4-5 stjerner og den besvarede står ikke */
    window.rodebutikHent = async function () { RODEBUTIK = NOTER.slice(); window.__RODE_HENTET = true; };
    window.venterHent = async function () { window.__VENTER = VENT.slice(); window.__VENTER_HENTET = true; return window.__VENTER; };
    window.bf3BeskederHent = async function () { BF3_BESKEDER = BESK.slice(); window.__BF3_BESKEDER_HENTER = false; return BF3_BESKEDER; };
    rodebutikHent = window.rodebutikHent; venterHent = window.venterHent; bf3BeskederHent = window.bf3BeskederHent;
    await rodebutikHent(); await venterHent(); await bf3BeskederHent();
    var ygt = typeof YGT_SVAR_ALLE !== "undefined" && YGT_SVAR_ALLE, nVent = Object.keys(vent).length;
    var FORV = 50 + 25 + (ygt ? nVent : 0) + 15 + 5 + 6;
    bsIndbakkeBadge(); var hjem = tal();
    try { visDashSide("indbakke"); } catch (e) {} await V(600);
    var tegnFejl = null; try { await Promise.race([indbakkeTegn(), V(8000)]); } catch (e) { tegnFejl = e && e.message; } await V(900);
    var ib = document.getElementById("bsIndbakke"), tx = (ib && ib.textContent) || "";
    T(!tegnFejl && /IBT4N1Z/.test(tx) && /IBT4O1Z/.test(tx) && /IBT4U1Z/.test(tx) && /IBT4A1Z/.test(tx), "A · Indbakken blev ikke tegnet færdig med store, grimme data" + (tegnFejl ? " (" + tegnFejl + ")" : "") + " [" + ["IBT4N1Z", "IBT4O1Z", "IBT4U1Z", "IBT4A1Z"].filter(function (m) { return tx.indexOf(m) < 0; }).join(",") + "]");
    if (ygt) { var mangler = Object.keys(vent).filter(function (k) { return tx.indexOf("IBT4V" + k.slice(6) + "Z") < 0; });
      T(!mangler.length, "B · " + mangler.length + " af " + nVent + " kunder, der venter på svar, står ikke i Indbakken (de tælles med i tallet): " + mangler.slice(0, 5).join(", ") + (mangler.length > 5 ? " …" : ""));
      var svarKnapper = [].filter.call(ib.querySelectorAll("button"), function (b) { return /^\s*Svar\s*$/.test(b.textContent) && /ib2Svar|ib3Aabn/.test(b.getAttribute("onclick") || ""); }).length;
      T(svarKnapper >= nVent, "B · kun " + svarKnapper + " »Svar« for " + nVent + " kunder, der venter"); }
    var fbMangler = []; for (i = 40; i < 46; i++) if (tx.indexOf("IBT4F" + i) < 0) fbMangler.push(i);
    T(!fbMangler.length && tx.indexOf("IBT4F50") < 0 && tx.indexOf("IBT4F52") < 0, "A · »Feedback på lektioner« står ikke rigtigt i Indbakken (mangler " + fbMangler.join(",") + "; 5 stjerner/besvaret står: " + (tx.indexOf("IBT4F50") > -1 || tx.indexOf("IBT4F52") > -1) + ")");
    var ib2 = tal();
    T(ib2 === FORV, "C · tallet er " + ib2 + ", men Indbakken venter med " + FORV + " (50 noter + 25 opgaver" + (ygt ? " + " + nVent + " kunder, der venter" : "") + " + 15 uden produkt + 5 forslag + 6 feedback)");
    T(hjem === ib2, "D · tallet stod " + hjem + " på Hjem og " + ib2 + " i Indbakken");
    /* E · SLET VED FØRSTE TRYK */
    var BASE = { manus_ideer: [], manus_ideer_fjernet: [] }, GEM_OK = true, glVR = window.vaneRow, glVG = window.vaneGemRow, glLS = localStorage.getItem("vane_manus_ideer"), glMI = MANUS_IDEER, glH = window.husBesked, beskeder = [];
    for (i = 0; i < 40; i++) BASE.manus_ideer.push({ id: "mi4" + i, t: (i % 5 === 0 ? "<i>grim</i> 🙂 " : "") + "IBT4I" + i + "Z", dato: "1" + (i % 9) + ".12.2026" });
    try {
      window.vaneRow = async function (k) { await V(60); return BASE[k] ? JSON.parse(JSON.stringify(BASE[k])) : null; };
      window.vaneGemRow = async function (k, v) { await V(700); if (!GEM_OK) return false; BASE[k] = JSON.parse(JSON.stringify(v)); return true; };   /* gemningen tager tid — som på live */
      window.husBesked = function (t) { beskeder.push(String(t)); };
      try { vaneRow = window.vaneRow; vaneGemRow = window.vaneGemRow; husBesked = window.husBesked; } catch (e) {}
      localStorage.setItem("vane_manus_ideer", JSON.stringify(BASE.manus_ideer));
      MANUS_IDEER = JSON.parse(JSON.stringify(BASE.manus_ideer)); MANUS_IDEER_HENTET = true;
      window.bf3UdenProdListe = function () { return (MANUS_IDEER || []).map(function (r) { return { type: "ideer", et: "Idé til manus", r: r }; }).concat(UP.filter(function (u) { return u.type !== "ideer"; })); }; try { bf3UdenProdListe = window.bf3UdenProdListe; } catch (e) {}
      window.arkSpoerg = function (o) { o.ja(); }; try { arkSpoerg = window.arkSpoerg; } catch (e) {}
      await Promise.race([indbakkeTegn(), V(6000)]); await V(500);
      var kort = function (t) { return [].filter.call(document.querySelectorAll("#bsIndbakke .bs3-fl, #bsIndbakke [data-ib2]"), function (f) { return f.textContent.indexOf(t) > -1; })[0] || null; };
      var slet = async function (t) { var f = kort(t); if (!f) return "kortet " + t + " står ikke i Indbakken"; var dd = f.querySelector(".hf-dd"); if (dd) dd.click(); await V(80);
        var vv = [].slice.call(f.querySelectorAll(".hf-rul-v")), b = vv.filter(function (x) { return /^\s*Slet\s*$/.test(x.textContent) || x.getAttribute("aria-label") === "Slet"; })[0];   /* husets skraldespand (bsSkraldespandTegn) gør »Slet« til et ikon med aria-label */ if (!b) return "»Slet« findes ikke i kortets »Vælg« (valg: " + JSON.stringify(vv.map(function (x) { return x.textContent; })) + " · " + JSON.stringify(f.outerHTML.slice(-300)) + ")"; b.click(); return ""; };
      T(!!kort("IBT4I7Z"), "E · idékortene står ikke i Indbakken — prøven måler ikke det, den skal");
      var t0 = tal(), r = await slet("IBT4I7Z");
      MI_HENTET_TID = 0; try { KLIP_ER_IDA = true; } catch (e) {} try { await manusIdeHent(); } catch (e) {}   /* Studio henter listen igen midt i sletningen (MANUSFLET) — basen har stadig idéen */
      await V(250); try { await Promise.race([indbakkeTegn(), V(4000)]); } catch (e) {} await V(300);
      T(!r && !kort("IBT4I7Z"), "E · første tryk på Slet: kortet står der stadig" + (r ? " (" + r + ")" : " (listen blev hentet igen midt i sletningen)"));
      T(tal() === t0 - 1, "E · første tryk på Slet: tallet stod " + t0 + " og står " + tal() + " (skal falde med 1)");
      await V(2200); try { await manusIdeHent(); } catch (e) {} try { await Promise.race([indbakkeTegn(), V(4000)]); } catch (e) {} await V(300);
      T(!kort("IBT4I7Z") && !BASE.manus_ideer.some(function (x) { return x.id === "mi47"; }) && tal() === t0 - 1, "E · efter gemningen er idéen tilbage (kort: " + !!kort("IBT4I7Z") + ", i basen: " + BASE.manus_ideer.some(function (x) { return x.id === "mi47"; }) + ", tal " + tal() + ")");
      T(!beskeder.length, "E · en sletning, der lykkedes, gav beskeden " + JSON.stringify(beskeder));
      /* sletningen lykkes ikke: kortet kommer tilbage med en ærlig besked */
      GEM_OK = false; var t1 = tal(); r = await slet("IBT4I12Z"); await V(150);
      T(!r && !kort("IBT4I12Z"), "E · kortet forsvinder ikke med det samme, når der trykkes Slet" + (r ? " (" + r + ")" : ""));
      await V(2600); await V(300);
      T(!!kort("IBT4I12Z") && tal() === t1, "E · en sletning, der ikke lykkedes, lagde ikke kortet tilbage (kort: " + !!kort("IBT4I12Z") + ", tal " + tal() + " skal være " + t1 + ")");
      T(beskeder.some(function (b) { return /ikke slette|kunne ikke/i.test(b); }), "E · en sletning, der ikke lykkedes, sagde ikke ærligt fra (beskeder: " + JSON.stringify(beskeder) + ")");
    } finally { window.vaneRow = glVR; window.vaneGemRow = glVG; window.husBesked = glH; try { vaneRow = glVR; vaneGemRow = glVG; husBesked = glH; } catch (e) {}
      if (glLS === null) localStorage.removeItem("vane_manus_ideer"); else localStorage.setItem("vane_manus_ideer", glLS); MANUS_IDEER = glMI; }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { if (glDT) { DT.feedback = glDT.f; DT.hentet = glDT.h; DT.log = glDT.l; } } catch (e) {}
  try { if (glSet === null) localStorage.removeItem("bs_venter_set"); else localStorage.setItem("bs_venter_set", glSet); } catch (e) {}
  if (window.__IBT4_UD) return; window.__IBT4_UD = true;
  console.log(fejl.length ? "SELE IBTAL4 FEJL " + B + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ") : "SELE IBTAL4 OK " + B + " (" + n + " tjek)");
}, 3000);
