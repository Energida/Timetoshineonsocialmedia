/* SIKKERHEDSCHEFEN · LØFTE 29 · CRM'ET VIRKER FOR IDA (Ida 11/10: »Hvilken kommando kan jeg sætte igang for at gennemtjekke ALT i mit crm virker optimalt for mig?« ·
   »kan vi ikke få den under sikkerhedstjek?«). Åbner hver slags kunde i Backstage, EFTER HINANDEN som Ida gør, og tjekker det, hun bruger. Kun opdigtede kunder.

   SKREVET OM 8/12 TIL KUNDENS SIDE SOM OVERBLIK (Idas klik 8/12 »Ja, sådan«; hendes ord: »men hvorfor er det at det skal ligge under indstillinger og ikke på forsiden på kundens profil
   sammen med alt det andet??? og tjek for alle dubletter«). Den gamle driver ledte efter døren »Indstillinger«, fanen »Adgang«, knappen »Slet kunden og koden« og »Sæt contentmødet« som
   de så ud 19/10 — de var væk længe før 8/12, så 14 af 34 tjek stod røde på hver bredde, og ingen kunne se, om noget rigtigt var gået i stykker.
   Hvert gammelt løfte står her stadig, flyttet til det sted, Ida nu trykker:
     Tilbage · ingen testmarkører · indstillingerne står på forsiden (og døren »Indstillinger« er væk) · rammen Adgang · fluebenene (»Funktioner« åbner sit ark) ·
     »Slet kunden« bag de tre prikker, og kun dér · postnummer giver byen (rækken Adresse) · kortets mailfelt spørger om login-mailen ·
     et flueben klikket af gemmes på kundens egen række · »Se kundens version« · contentmødet hele vejen · Aftaler bliver på kundens side og viser aftalen · ingen røde rammer ·
     Slet kunden hele vejen (tæller først, sletter så, og kunden er væk).
   NYT 8/12: YOU GOT THIS-kunden har aldrig et contentmøde (Ida 22/11) · de små ark åbner også for kunde nummer to og tre (fejl fundet 8/12: kundekortets skjulte del blev slettet,
   når den næste kunde blev åbnet, så »Funktioner« ikke gjorde noget, før siden blev hentet igen). */
(async function () {
  var r = { tjek: [] }; var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  function tjek(n, ok, d) { r.tjek.push({ loefte: 29, navn: n, ok: !!ok, detalje: String(d || "").slice(0, 220) }); }
  var syn = function (e) { return !!(e && e.getClientRects().length); };
  var ks = function () { return document.getElementById("bsKundeside"); };
  var etiket = function (e) { return ((e.querySelector(".ks2-l") || e).textContent || "").trim(); };
  var rk = function (n) { return [].find.call(ks().querySelectorAll(".ks2-rk"), function (e) { return syn(e) && etiket(e).indexOf(n) === 0; }); };
  var ramme = function (n) { return [].find.call(ks().querySelectorAll(".ks2-rn"), function (e) { return syn(e) && (e.textContent || "").trim() === n; }); };
  var knap = function (fn) { return [].find.call(ks().querySelectorAll("button"), function (b) { return syn(b) && (b.getAttribute("onclick") || "").indexOf(fn) > -1; }); };
  async function tryk(e) { try { e.scrollIntoView({ block: "center" }); } catch (x) {} await V(350); e.click(); }
  async function menuAabn() { var m = knap("ksMereMenu"); if (!m) return null; await tryk(m); for (var i = 0; i < 10 && !syn(document.getElementById("bsPrikMenu")); i++) await V(100); var pm = document.getElementById("bsPrikMenu"); return syn(pm) ? pm : null; }
  var menuPunkt = function (pm, n) { return pm ? [].find.call(pm.querySelectorAll("button"), function (b) { return (b.innerText || "").trim() === n; }) : null; };
  var arkBokse = function () { return document.querySelectorAll('#ksLekHost input[type="checkbox"]').length; };
  async function arkLukLille() { var l = document.getElementById("ksLekLuk"); if (l) { l.click(); await V(500); } }
  var L = function () { console.log("@@" + JSON.stringify(r) + "@@"); }; var slut = setTimeout(L, 75000);
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {}
    var TYPER = { CRMYGT2026: { virksomhed: "Opdigtet YGT", type: "kursus", forloeb: "YOU GOT THIS — DETAIL", pakke: "detaildrift" }, CRMIGY2026: { virksomhed: "Opdigtet forløb", type: "forloeb", pakke: "igotyou" }, CRMCS2026: { virksomhed: "Opdigtet Content Studio", type: "contentplanner", pakke: "contentstudio" } };
    Object.keys(TYPER).forEach(function (k) { DYN_KODER[k] = Object.assign({}, TYPER[k]); VIRKSOMHEDSKODER[k] = Object.assign({}, TYPER[k]); });
    var kald = []; window.fetch = function (u, o) { kald.push(String(u).split("/functions/v1/")[1] + " " + (o && o.body || "")); return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ ok: true, slettet: 1, antal: { opslag: 1 }, team: [] }); } }); };
    var bred = window.innerWidth;
    for (var k of Object.keys(TYPER)) {
      var navn = TYPER[k].virksomhed, ygt = k === "CRMYGT2026";
      await kundeSideVis(k); await V(2600);
      var tb = [].some.call(document.querySelectorAll(".cover-tilbage"), function (b) { return b.getClientRects().length; });
      tjek(navn + ": Tilbage findes", tb, "ingen synlig Tilbage i knaprækken");
      var side = document.getElementById("dashMain") || document.body; var txt = side.innerText || "";
      tjek(navn + ": ingen testmarkører eller status-ringe", !/AB-MARKØR|postet i ugen/.test(txt), (txt.match(/AB-MARKØR[^\n]*|postet i ugen/) || [""])[0]);
      /* INDSTILLINGERNE STÅR PÅ FORSIDEN (Ida 8/12) — og døren »Indstillinger« findes ikke længere ved siden af (ingen dubletter) */
      var doerInd = [].find.call(ks().querySelectorAll(".ks2-rk, .bs3-doer, [role=button], button"), function (b) { return syn(b) && /^Indstillinger$/.test((b.innerText || "").trim()); });
      tjek(navn + ": indstillingerne står på kundens forside", !!ramme("Kunden") && !!ramme("Adgang") && !doerInd, (ramme("Kunden") ? "" : "rammen »Kunden« mangler · ") + (ramme("Adgang") ? "" : "rammen »Adgang« mangler · ") + (doerInd ? "døren »Indstillinger« står der stadig" : ""));
      var adgMangler = ["Opret login med adgangskode"].concat(TYPER[k].type === "contentplanner" ? [] : ["Lektionsadgang"]).concat(ygt ? ["Alt åbent"] : ["Selvoprettelse med koden"]).filter(function (n) { return !rk(n); });
      tjek(navn + ": rammen Adgang har sine rækker", !!ramme("Adgang") && !adgMangler.length, ramme("Adgang") ? "mangler: " + adgMangler.join(", ") : "ingen ramme »Adgang«");
      /* DE SMÅ ARK ÅBNER — OGSÅ FOR KUNDE NUMMER TO OG TRE (fejl 8/12: kundekortets skjulte del blev slettet, når den næste kunde blev åbnet) */
      var arkRk = rk(ygt ? "Lektionsadgang" : "Funktioner");
      if (arkRk) { await tryk(arkRk); await V(1100); }
      var bokse = arkBokse();
      tjek(navn + ": fluebenene findes (»" + (ygt ? "Lektionsadgang" : "Funktioner") + "« åbner sit ark)", !!arkRk && bokse >= 5, arkRk ? bokse + " flueben i arket (kundekortets skjulte del: " + (document.getElementById("kundeSide") ? "findes" : "er væk") + ")" : "rækken findes ikke");
      await arkLukLille();
      /* »SLET KUNDEN« STÅR BAG DE TRE PRIKKER — OG KUN DÉR */
      var pm = await menuAabn(); var sletIMenu = !!menuPunkt(pm, "Slet kunden"); try { bsPrikMenuLuk(); } catch (e) {} await V(200);
      var sletPaaSiden = [].filter.call(ks().querySelectorAll("[onclick*='kkSletKunde'], [data-slet-ord]"), syn).length;
      tjek(navn + ": »Slet kunden« står bag de tre prikker, og kun dér", sletIMenu && sletPaaSiden === 0, (pm ? (sletIMenu ? "" : "menuen har ikke »Slet kunden« · ") : "de tre prikker åbner ingen menu · ") + (sletPaaSiden ? sletPaaSiden + " slet-knap(per) står også på selve siden" : ""));
      /* POSTNUMMER GIVER BYEN — i det ark, rækken Adresse åbner (YOU GOT THIS-kunden har ingen adresserække) */
      if (!ygt) {
        var adr = rk("Adresse"); var byV = "rækken »Adresse« findes ikke";
        if (adr) { await tryk(adr); await V(900); var pn = document.getElementById("ksAdrPostnr"), by = document.getElementById("ksAdrBy");
          if (pn && by) { by.value = ""; by.dataset.auto = ""; pn.value = "6950"; pn.dispatchEvent(new Event("input", { bubbles: true })); byV = by.value; } else byV = "arket har intet postnummerfelt";
          try { arkLuk(true); } catch (e) {} await V(500); }
        tjek(navn + ": postnummer giver byen af sig selv", byV === "Ringkøbing", "by: " + byV);
      }
      var mail = document.getElementById("ki_mail");
      tjek(navn + ": kortets mailfelt spørger om login-mailen", mail && /kkLoginMailSpoerg/.test(mail.getAttribute("onchange") || ""), mail ? "onchange mangler" : "intet mailfelt");
      if (ygt) tjek(navn + ": YOU GOT THIS-kunden har intet contentmøde", !/contentmøde/i.test(ks().innerText || "") && !knap("ksMoedeArk"), "»contentmøde« står på en YOU GOT THIS-kundes side (Ida 22/11)");
    }
    /* ET FLUEBEN KLIKKET AF → gemt på kundens egen række (den, kunden læser — v2748), og Ida bliver stående på kundens forside */
    await kundeSideVis("CRMIGY2026"); await V(2600);
    var fr = rk("Funktioner"); if (fr) { await tryk(fr); await V(1100); }
    var cb = document.querySelector('#ksLekHost input[value="energi"]'); var gemK = document.getElementById("ksLekGemKnap");
    if (cb && gemK) { cb.checked = false; cb.dispatchEvent(new Event("change", { bubbles: true })); gemK.click(); await V(2200); } else await arkLukLille();
    var db = JSON.parse(localStorage.getItem("SELE_DB") || "{}");
    var row = (db.skema_svar || []).find(function (x) { return x.kode === "CRMIGY2026" && x.skema === "kunde_def"; });
    tjek("Et flueben klikket af gemmes på kundens egen række", row && Array.isArray(row.svar.funktioner) && row.svar.funktioner.indexOf("energi") < 0, row ? JSON.stringify(row.svar.funktioner) : "ingen kunde_def-række" + (cb ? "" : " (arket »Funktioner« åbnede ikke)"));
    var fr2 = rk("Funktioner"), frT = fr2 ? (fr2.innerText || "").replace(/\s+/g, " ").trim() : "";
    tjek("Efter et gemt flueben står Ida stadig på kundens forside, og rækken viser det nye", window.KS_VIS === "forside" && /\d+ af \d+/.test(frT), "side: " + window.KS_VIS + " · rækken: " + (frT || "væk"));
    /* KUNDESIDEN (Ida 19/10: »jeg fatter ikke en skid af alt det lort der står på mine kundesider i mit crm« + »alt det du finder skal tilføjes til sikkerhedskontrollen«). */
    var kc = "CRMCS2026", dag = new Date(Date.now() + 3 * 864e5), dIso = dag.getFullYear() + "-" + String(dag.getMonth() + 1).padStart(2, "0") + "-" + String(dag.getDate()).padStart(2, "0");
    try { CRM_AFTALER = (CRM_AFTALER || []).filter(function (a) { return a.kode !== kc; }).concat([{ id: "crm-test-aft", kode: kc, titel: "Opdigtet aftale", dato: dIso, tid: "10:00" }]); } catch (e) {}
    await kundeSideVis(kc); await V(2600);
    var doeChips = [].filter.call(document.querySelectorAll("#bsKundeside .ark-chip"), function (b) { var m = (b.getAttribute("onclick") || "").match(/bf3KkRul\('([^']+)'\)/); return m && !document.getElementById(m[1]); });
    tjek(bred + " px · kundesidens chips fører et sted hen", !doeChips.length, doeChips.map(function (b) { return (b.innerText || "").trim() + " → " + (b.getAttribute("onclick") || ""); }).join(" | "));
    /* »SE KUNDENS VERSION« (Ida 20/10): en knap øverst på computeren — på telefonen ligger den bag de tre prikker (kundens side 8/12) */
    var seK = knap("aabnKundensSide"), seMenu = false;
    if (!seK) { var pm2 = await menuAabn(); seMenu = !!menuPunkt(pm2, "Se kundens version"); try { bsPrikMenuLuk(); } catch (e) {} await V(200); }
    tjek(bred + " px · »Se kundens version« står på kundesiden", bred >= 900 ? !!seK : (!!seK || seMenu), bred >= 900 ? "ingen synlig knap til kundens studio (Ida 20/10)" : "hverken knap eller punkt bag de tre prikker");
    var tbAlle = [].some.call(document.querySelectorAll(".cover-tilbage, .bs-tilbage"), function (b) { return b.getClientRects().length && /Tilbage/.test(b.innerText || b.getAttribute("aria-label") || ""); });
    tjek(bred + " px · kundesiden har en synlig Tilbage", tbAlle, "ingen synlig Tilbage på kundesiden");
    /* CONTENTMØDET HELE VEJEN (K5, Ida 19/10: »når det bygges skal der være en kæmpe kontrol for at det virker«): tryk »Sæt contentmødet« i talflisen → arket → vælg dag → Gem →
       rækken ligger i kunde_aftaler på KUNDENS kode → talflisen »Næste contentmøde« viser dagen */
    var mk = knap("ksMoedeArk");
    tjek(bred + " px · »Sæt contentmødet« står på kundesiden", !!mk && /Sæt contentmødet/.test(mk.innerText || ""), mk ? "knappen hedder »" + (mk.innerText || "").trim() + "«" : "ingen synlig knap");
    if (mk) {
      await tryk(mk); await V(900);
      var arkT = (document.querySelector(".ark .ark-t") || {}).innerText || "";
      tjek(bred + " px · contentmødets ark åbner", /møde/i.test(arkT) && !!document.getElementById("pmDato"), "arkets titel: " + arkT + (document.getElementById("pmDato") ? "" : " (intet datofelt)"));
      var dag2 = new Date(Date.now() + 5 * 864e5), d2 = dag2.getFullYear() + "-" + String(dag2.getMonth() + 1).padStart(2, "0") + "-" + String(dag2.getDate()).padStart(2, "0");
      var pd = document.getElementById("pmDato"); if (pd) pd.value = d2;
      var gem = [].find.call(document.querySelectorAll(".ark .ark-send-pille"), function (b) { return b.getClientRects().length; });
      if (gem) { gem.click(); await V(2500); }
      var dbm = JSON.parse(localStorage.getItem("SELE_DB") || "{}");
      var mr = (dbm.kunde_aftaler || []).find(function (x) { return x.kode === kc && /contentplanl/i.test(x.titel || "") && String(x.dato).slice(0, 10) === d2; });
      tjek(bred + " px · contentmødet gemmes på kundens kode", !!mr, "ingen række i kunde_aftaler for " + kc + " d. " + d2 + (gem ? "" : " (ingen Gem-knap)"));
      try { arkLuk(true); } catch (e) {}
      await V(900);
      var fl = [].find.call(ks().querySelectorAll(".ks2-talrk > *"), function (e) { return syn(e) && /contentmøde/i.test(e.innerText || ""); }), flT = fl ? (fl.innerText || "").replace(/\s+/g, " ").trim() : "";
      tjek(bred + " px · mødet står på kundesiden bagefter", !!fl && !/Ikke sat/.test(flT) && /\d/.test(flT), fl ? flT.slice(0, 90) : "ingen talflise »Næste contentmøde«");
    }
    /* AFTALER BLIVER PÅ KUNDENS SIDE OG VISER AFTALEN (K2/K3) */
    try { CRM_AFTALER = (CRM_AFTALER || []).filter(function (a) { return a.id !== "crm-test-aft" && a.id !== "crm-test-idag"; }).concat([{ id: "crm-test-aft", kode: kc, titel: "Opdigtet aftale", dato: dIso, tid: "10:00" }]); } catch (e) {}   /* contentmødet ovenfor hentede aftalerne forfra fra selen */
    var aftRk = rk("Aftaler");
    if (aftRk) {
      await tryk(aftRk); await V(1500);
      var kst = (ks().innerText || "").replace(/\s+/g, " ");
      tjek(bred + " px · Aftaler bliver på kundesiden", syn(ks()) && BS_KUNDE === kc && syn(document.getElementById("dside-kundeside")), "kundesiden forsvandt — man landede et andet sted");
      tjek(bred + " px · Aftaler viser aftalen", /Opdigtet aftale/.test(kst), "aftalen står der ikke: " + kst.slice(0, 110));
      var tbU = [].find.call(ks().querySelectorAll(".bs-tilbage"), syn);
      /* INGEN RØDE RAMMER (Ida 20/10, billede af den røde ramme om rettelsen af en aftale · DESIGNLÅS: ingen røde rammer) — også når en aftale står i dag */
      try {
        var iDagI = new Date(); var iDagS = iDagI.getFullYear() + "-" + String(iDagI.getMonth() + 1).padStart(2, "0") + "-" + String(iDagI.getDate()).padStart(2, "0");
        CRM_AFTALER = (CRM_AFTALER || []).concat([{ id: "crm-test-idag", kode: kc, titel: "Opdigtet aftale i dag", dato: iDagS, tid: "23:58" }]);
        await ksYgtVis("ks-aftaler"); await V(700);
        var iDagSes = /Opdigtet aftale i dag/.test(ks().innerText || "");
        var roede = [].filter.call(ks().querySelectorAll("div, span"), function (e) { if (!syn(e)) return false; var st = getComputedStyle(e); return parseFloat(st.borderTopWidth) > 0 && /^rgb\((2[2-5]\d), ?(\d{1,2}), ?(\d{1,2})\)/.test(st.borderTopColor) && parseFloat(st.borderRadius) < 50; }).length;
        tjek(bred + " px · ingen røde rammer om aftalerne (også i dag)", iDagSes && roede === 0, iDagSes ? roede + " røde rammer" : "aftalen i dag står ikke på siden — kunne ikke måles");
      } catch (e) { tjek(bred + " px · røde rammer kunne måles", false, e.message); }
      tbU = [].find.call(ks().querySelectorAll(".bs-tilbage"), syn) || [].find.call(document.querySelectorAll(".cover-tilbage"), syn);   /* på computeren er det coverets Tilbage */
      tjek(bred + " px · Tilbage fra Aftaler fører til kundens forside", !!tbU, "ingen Tilbage på undersiden");
      if (tbU) { tbU.click(); await V(2200); tjek(bred + " px · kundens forside står der igen efter Tilbage", window.KS_VIS === "forside" && !!ramme("Kunden") && BS_KUNDE === kc, "side: " + window.KS_VIS + " · rammen Kunden: " + !!ramme("Kunden")); }
    } else tjek(bred + " px · Aftaler findes på kundesiden", false, "ingen synlig række til aftalerne (aftale lagt " + dIso + ")");
    /* SLET KUNDEN HELE VEJEN — fra de tre prikker: arket tæller først (kunde-slet · taelling), den røde knap sletter (kunde-slet · slet), og kunden er væk fra CRM'et */
    if (BS_KUNDE !== kc || window.KS_VIS !== "forside") { await kundeSideVis(kc); await V(2600); }
    var pm3 = await menuAabn(), sp = menuPunkt(pm3, "Slet kunden");
    if (sp) { sp.click(); await V(1500); }
    var sa = document.getElementById("kundeSletArk"), sk = document.getElementById("ksSlet");
    tjek("Slet kunden åbner arket og tæller først", syn(sa) && /Opdigtet Content Studio/.test(sa.innerText || "") && kald.some(function (x) { return /^kunde-slet /.test(x) && /taelling/.test(x) && /CRMCS2026/.test(x); }), sp ? (syn(sa) ? "ingen tælling hos kunde-slet: " + ((document.getElementById("ksIndhold") || {}).innerText || "").slice(0, 60) + " · " + kald.filter(function (x) { return /kunde-slet/.test(x); }).join(" | ") : "arket åbnede ikke") : "»Slet kunden« står ikke bag de tre prikker");
    if (sk && !sk.disabled) { sk.click(); await V(1800); }
    tjek("Slet kunden sletter alt hos kunden (kunde-slet kaldt med slet)", kald.some(function (x) { return /^kunde-slet /.test(x) && /"handling":"slet"/.test(x) && /CRMCS2026/.test(x); }), sk ? (sk.disabled ? "den røde knap blev aldrig aktiv: " + ((document.getElementById("ksIndhold") || {}).innerText || "").slice(0, 80) : kald.filter(function (x) { return /kunde-slet/.test(x); }).join(" | ")) : "ingen rød knap i arket");
    tjek("Slet kunden fjerner kunden fra CRM'et", !VIRKSOMHEDSKODER.CRMCS2026 && !DYN_KODER.CRMCS2026, "kunden står der stadig");
  } catch (e) { r.fejl = String(e && e.message || e); }
  clearTimeout(slut); L();
})();
