/* SIDEMAALINGEN (14/9). Koeres i selen paa 390 som probe-popups.js, men maaler HELE SIDER i kundeappen mod DESIGNLÅS.md:
   - taeppet letter af sig selv (body.app-klar)
   - ingen vandret sejlads: siden og .content er ikke bredere end skaermen
   - hvert trykfelt (button, a[onclick], [role=button], .row-btn, label.ark-knap) har mindst 44 px: enten selv, eller
     gennem sit ::before-trykfelt (maalt med elementFromPoint 21 px over og under midten, 4/9-reglen »trykfeltet
     stoerre end tegningen«)
   - intet synligt kryds (.modal-close) paa en side
   - ingen emoji i synlig tekst
   - ingen skillelinje inde i en flise (hr, eller en kant kun i top/bund, inde i en flise: LOVET Ida 12/9)
   Skriver SELE SIDER OK / SELE SIDER FEJL <side> <hvad>. Ny side i appen? Tilfoej dens doer i SIDER. Doerene er de
   RIGTIGE doere (burgermenu og bundnav), ikke showTab-numre: Performance tegnes fx kun rigtigt gennem openMaal(). */
const SIDER = [
  ["hjem", function () { showTab(3); }],
  ["idebanken", function () { showTab(2); ibnFaneVis("min"); }],
  ["energidas idebank", function () { showTab(2); ibnFaneVis("energida"); }],
  ["inspiration", function () { showTab(2); ibVis("insp"); }],
  ["arkiv", function () { showTab(2); ibVis("arkiv"); }],
  ["content", function () { showTab(8); }],
  ["performance", function () { openMaal(); }],
  ["indbakken", function () { indbakkenAaben(); }],
  ["vaerktoej", function () { var l = typeof vkLaast === "function" ? vkLaast : null; if (l) vkLaast = function () { return false; }; try { vaerktoejAaben(); } finally { if (l) vkLaast = l; } }],   /* VKLAAS10 (Ida 17/12): siden maales som efter modul 10; laasen maales af probe-vklaas10.js */
  ["drejebog", function () { drejebogAaben(); }],
  ["tema", function () { temaAaben(); }],
  ["maalsaetninger", function () { tilpasAaben("maal"); }],
  ["tilpas", function () { tilpasAaben("drejebog"); }],
  ["forloeb", function () { openForloeb(); }],
  ["profil", function () { minProfilAaben(); }],
  ["lektion", function () { OB_SKEMA = true; showTab(12); visLektion(KURSUS_LEKTIONER[0].id); }],   /* skemaet sendt, ellers maales laasens ark (28/9) */
  ["spoergsmaalsboblen", function () { var k = currentKode; currentKode = "ACORNS2026"; SBB.afs = "karina_p"; SBB.q = "Hvordan vasker jeg uldtrøjen, så den holder formen?"; sbbAabn(); currentKode = k; }]   /* kun hos Acorns (Ida 19/11) — sidst, saa koden ikke smitter af paa de andre sider */
];
const FLISER = ".ws-card,.kort,.card,.hf-kort,.bsam-flise,.idea-kort,.post-card,.bs-doer,.kv-flise,.ib-kol,.lek-kort,[class$=-flise],[class$=-kort]";
function siderRod() { var lv = document.getElementById("lekVis"); if (lv && lv.classList.contains("on")) return lv; return document.querySelector(".screen.active") || document.body; }
function siderStreger(r) {
  var ud = [];
  /* TAELLEREN ER PR. MAALING (22/9): den stod som en egenskab PAA flisen og blev aldrig nulstillet, saa den samme flise —
     fx Vaerktoejskassens kort, der ligger bag drejebogens popup — blev taelt igen paa naeste side og meldt som dobbeltlinje. */
  var taelt = new Map();
  r.querySelectorAll("*").forEach(function (e) {
    if (/^(INPUT|TEXTAREA|BUTTON|SELECT|svg|path|line|circle)$/i.test(e.tagName)) return;
    var b = e.getBoundingClientRect(); if (b.width < 40) return;
    var cs = getComputedStyle(e); if (cs.display === "none") return;
    var synlig = function (c) { return !/rgba\(0, 0, 0, 0\)|transparent/.test(c); };
    var bt = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none" && synlig(cs.borderTopColor);
    var bb = parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== "none" && synlig(cs.borderBottomColor);
    var bl = parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== "none";
    var br = parseFloat(cs.borderRightWidth) > 0 && cs.borderRightStyle !== "none";
    /* en streg kan ogsaa vaere et 1-2 px hoejt element med baggrundsfarve (fx .obp-skille) */
    var tynd = b.height > 0 && b.height <= 2 && synlig(cs.backgroundColor) && cs.backgroundColor !== "rgb(255, 255, 255)";
    if (!(e.tagName === "HR" || tynd || ((bt || bb) && !bl && !br))) return;
    var fl = e.parentElement && e.parentElement.closest(FLISER); if (!fl) return;
    /* FLISEN = ETIKET · ÉN SKILLELINJE · INDHOLD (Ida 15/9 kl. 08.27). En etiket (versaler, lille skrift) MAA have
       sin ene streg under sig — det er reglen, ikke fejlen. 12/9-forbuddet gjaldt dobbeltlinjer og doere. */
    /* 15/9: ringflisens etiket staar UNDER ringen med stregen OVER sig (FLISEN: »ringe under m. etiket 14 px under«) — den ene streg maa vende begge veje, men aldrig begge. */
    var erEtiket = cs.textTransform === "uppercase" && parseFloat(cs.fontSize) <= 11.5 && ((bb && !bt) || (bt && !bb));
    /* 15/11 VÆLTER 15/9 (fase 1, 17/11): »aldrig versal-overskrifter inde i fliser« og »aldrig en streg ud fra en overskrift«. Etiketten med sin streg
       er derfor ikke længere »reglen« — den skrives som RAPPORT (stopper ikke porten endnu), så bruddene kan rettes i fase 2, før målingen bliver en bremse. */
    if (erEtiket) { var etiketter = (taelt.get(fl) || 0) + 1; taelt.set(fl, etiketter); if (etiketter === 1) { try { var nk = (fl.id || fl.className.toString().split(" ")[0]) + " »" + (e.textContent || "").trim().slice(0, 30) + "«"; window.__SIDER_RAPPORT = window.__SIDER_RAPPORT || {}; if (!window.__SIDER_RAPPORT[nk]) { window.__SIDER_RAPPORT[nk] = 1; console.log("SELE SIDER RAPPORT versal-etiket med streg inde i flisen (15/11): " + nk); } } catch (x) {} return; } }
    ud.push((fl.id || fl.className.toString().split(" ")[0]) + ">" + (e.id || e.className.toString().split(" ")[0] || e.tagName));
  });
  return ud;
}
setTimeout(async function () {
  try {
    var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var fejl = 0;
    for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await vent(150);
    if (!document.body.classList.contains("app-klar")) { console.log("SELE SIDER FEJL taeppet: appLoader lettede ikke af sig selv paa 6 sek."); fejl++; }
    ["appLoader", "turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    /* SKINNE-MAALINGEN (LOVET Ida 20/9 kl. 21.50 efter v2149: »lav en gate … saa dette aldrig sker igen«).
       Koeres koer.sh med window.SELE_SMAL, maales hver side med FRIGJORT menu (body.nav-smal: ikonskinnen ligger OVENPAA
       indholdet, .content skal have 118 px til venstre). INTET synligt maa ligge under skinnen eller vaere klippet i en kant. */
    var SMAL = !!window.SELE_SMAL;
    /* INGEN OVERGANG PAA SKINNEN I MAALINGEN (22/9): #sideNav har transition: width 190ms — paa GitHubs langsomme maskine blev Hjem maalt,
       mens skinnen stadig var 236 px bred (»under skinnen: I DAG (x 136 < 236)«), selv om intet paa siden var aendret (v2221). Maalingen slaar
       overgangen fra, saa skinnen ER 62 px, naar der maales — praecis som hos kunden et sekund senere. */
    if (SMAL) { try { var stS = document.createElement("style"); stS.textContent = "#sideNav{transition:none!important}"; document.head.appendChild(stS); } catch (e) {} }
    if (SMAL) { document.body.classList.add("nav-smal"); try { var sn = document.getElementById("sideNav"); if (sn) sn.classList.remove("aaben"); } catch (e) {} }
    var klipTjek = function (navn, r) {
      var skinne = 0; try { if (SMAL) { var sn = document.getElementById("sideNav"); if (sn) skinne = sn.getBoundingClientRect().right; } } catch (e) {}
      var ud = [];
      [].forEach.call(r.querySelectorAll("*"), function (e) {
        if (!e.childNodes.length) return;
        var harTekst = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
        if (!harTekst) return;
        var cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return;
        var q = e.getBoundingClientRect(); if (q.width < 4 || q.height < 4) return;
        if (e.closest("#sideNav, #burgerMenu, .bottom-nav, #versionsFod, .mb-baand")) return;   /* baandet maa gaa til kanten */
        var p = e.parentElement, ruller = false; while (p && p !== document.body) { var pc = getComputedStyle(p); if (/(auto|scroll)/.test(pc.overflowX) && p.scrollWidth > p.clientWidth + 1) { ruller = true; break; } p = p.parentElement; }
        if (ruller) return;   /* en raekke, der ruller vandret (chips, kolonner paa 300 px), er ikke klippet — den rulles frem */
        if (q.left < skinne - 0.5) ud.push("under skinnen: " + (e.innerText || "").trim().slice(0, 24) + " (x " + Math.round(q.left) + " < " + Math.round(skinne) + ")");
        else if (q.left < -0.5) ud.push("klippet venstre: " + (e.innerText || "").trim().slice(0, 24));
        if (q.right > innerWidth + 0.5) ud.push("klippet hoejre: " + (e.innerText || "").trim().slice(0, 24));
      });
      return ud;
    };
    for (var i = 0; i < SIDER.length; i++) {
      var navn = SIDER[i][0];
      try { SIDER[i][1](); } catch (e) { console.log("SELE SIDER FEJL " + navn + " kunne ikke aabnes: " + e.message); fejl++; continue; }
      await vent(600);
      try { var ct = document.querySelector(".content"); if (ct) ct.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
      var r = siderRod(); var txt = (r.innerText || "").replace(/\s+/g, " ");
      if (txt.length < 20) { console.log("SELE SIDER FEJL " + navn + " er tom (" + (r.id || "?") + ")"); fejl++; }
      /* BAGGRUNDEN UNDER MARKBAANDET ER HVID (Ida 21/9: »baggrunden skiller … mange sider«) */
      try { var mb = [].filter.call(document.querySelectorAll(".mb-baand"), function (e) { return e.getClientRects().length; })[0]; if (mb) { var cb = getComputedStyle(document.body); if (cb.backgroundColor !== "rgb(255, 255, 255)" || cb.backgroundImage !== "none") { console.log("SELE SIDER FEJL " + navn + " baggrund under baandet er ikke hvid (" + cb.backgroundColor + " / " + cb.backgroundImage.slice(0, 30) + ")"); fejl++; } } } catch (e) {}
      /* PIL PAA COMPUTEREN = FEJL (HAARD, Ida 21/9 kl. 14.00): tilfoej-felter viser Enter-tegnet paa 900+ */
      try { if (innerWidth >= 900) { var pil = [].filter.call(document.querySelectorAll(".sendfelt-knap, .htb-send-knap, .hs-send-knap"), function (e) { return e.getClientRects().length && !e.closest(".bs3-soeg") && getComputedStyle(e).display !== "none"; }); if (pil.length) { console.log("SELE SIDER FEJL " + navn + " pil paa computeren i " + pil.length + " tilfoej-felt(er) — skal vaere Enter-tegnet"); fejl++; } } } catch (e) {}
      var c = document.querySelector(".content");
      if (document.documentElement.scrollWidth > innerWidth + 1 || (c && c.scrollWidth > c.clientWidth + 1)) { console.log("SELE SIDER FEJL " + navn + " vandret sejlads: siden er bredere end skaermen"); fejl++; }
      var kl = klipTjek(navn, r); if (kl.length) { console.log("SELE SIDER FEJL " + navn + (SMAL ? " (frigjort menu)" : "") + " klippet: " + kl.slice(0, 4).join(" · ")); fejl++; }
      if (SMAL) {   /* skinne-passet maaler kun taeppet, sejlads og klip — telefonens regler (44 px, lange knapper, streger) hoerer til 390-passet */
        try { if (typeof lukLektion === "function") lukLektion(); } catch (e) {}
        try { if (typeof arkLuk === "function") arkLuk(true); } catch (e) {}
        try { if (typeof closeModal === "function") closeModal(); } catch (e) {}
        try { if (typeof drejebogTomLuk === "function") drejebogTomLuk(); } catch (e) {}
        document.querySelectorAll(".modal-back").forEach(function (m) { if (m.style.display === "flex") m.style.display = "none"; });
        document.querySelectorAll(".modal-back.on").forEach(function (m) { m.classList.remove("on"); });
        continue;
      }
      var kn = [].filter.call(r.querySelectorAll("button, a[onclick], [role=button], .row-btn, label.ark-knap"), function (b) { var q = b.getBoundingClientRect(); return q.height > 0 && q.width > 0; });
      /* RUNDT ER RUNDT (HAARD, Ida 18/9 kl. 13.37): en cirkel under 60 px uden ord (hoejst to tegn) skal have samme bredde og hoejde — 28 x 44 er en oval. */
      [].forEach.call(r.querySelectorAll("button, span, i, div"), function (e) {
        var q = e.getBoundingClientRect(); if (q.width < 12 || q.height < 12 || q.width >= 60 || q.height >= 60) return;
        var ce = getComputedStyle(e); if (ce.display === "none" || ce.visibility === "hidden") return;
        var rad = parseFloat(ce.borderTopLeftRadius) || 0; if (rad < Math.min(q.width, q.height) / 2 - 1) return;
        var ordL = (e.innerText || "").trim().length; if (ordL > 2) return;
        if (/rgba\(0, 0, 0, 0\)|transparent/.test(ce.backgroundColor) && (ce.borderTopStyle === "none" || parseFloat(ce.borderTopWidth) === 0)) return;   /* usynlig flade: intet at maale */
        if (ordL === 0 ? Math.abs(q.width - q.height) > 1.5 : q.height - q.width > 1.5) (function (m) { console.log("SELE SIDER FEJL " + m); fejl++; })("OVAL " + navn + " · " + e.tagName + "[" + String(e.className).split(" ")[0] + "] " + Math.round(q.width) + "x" + Math.round(q.height) + " — en cirkel skal vaere rund");
      });
      /* EN DAEKKET SIDE ER IKKE DET, KUNDEN SER (22/9): er der en aaben popup (.modal-back.on), ligger siden bagved under sloeret,
         og elementFromPoint rammer sloeret i stedet for knappen — hver eneste knap paa siden ville blive meldt som for lille. */
      var aabenModal = [].some.call(document.querySelectorAll(".modal-back"), function (m) { var mq = m.getBoundingClientRect(); return mq.width > 0 && mq.height > 0 && getComputedStyle(m).display !== "none"; });
      kn.forEach(function (b) {
        if (aabenModal && !b.closest(".modal-back")) return;
        if (!b.isConnected) return;   /* elementet blev tegnet om, efter listen blev samlet (MAALT 19/9: Idébankens chips) — det nye element maales i naeste runde */
        var q = b.getBoundingClientRect(); if (q.height >= 44) return;
        if (innerWidth > 760) {   /* computeren: 44 er telefonens maal. Husets egne computer-maal er 28-34 px (karrusel-pil 30, vaerktoejer 32-34, plus 33), og roede ord som knapper er tilladt dér (13/9). Kun det, der er mindre end 28 px OG ikke et rent ord, er en fejl. */
          var csb = getComputedStyle(b); var rentOrd = /rgba\(0, 0, 0, 0\)|transparent/.test(csb.backgroundColor) && (csb.borderStyle === "none" || parseFloat(csb.borderWidth) === 0);
          if (q.height >= 28 || rentOrd) return;
        }
        /* elementFromPoint ser kun det, der er inde i vinduet: rul knappen ind i midten foerst */
        /* UNDER BUNDMENUEN (16/12, SIDER med kundedata): en knap, der står bag den faste bundmenu, er ikke målt, hvor kunden trykker på den — den rulles ind som en knap ved kanten. Kravet på 44 px er uændret. */
        var bundKant = innerHeight; try { var bnv = document.querySelector(".bottom-nav"); if (bnv && bnv.getClientRects().length && getComputedStyle(bnv).position === "fixed" && getComputedStyle(bnv).display !== "none") bundKant = Math.min(innerHeight, bnv.getBoundingClientRect().top); } catch (e) {}
        if (q.top < 30 || q.bottom > bundKant - 30) { try { b.scrollIntoView({ block: "center", behavior: "instant" }); } catch (e) {} q = b.getBoundingClientRect(); }   /* instant (5/10): en blød rulning naaede ikke frem, foer der blev maalt */
        /* SWIPE-RAEKKER (25/10): en chip i en rakke, der swiper sidelaens, kan staa uden for skaermen, rul den ind, foer trykfladen maales (kravet paa 44 px er uaendret) */
        if (q.left < 0 || q.right > innerWidth) { try { b.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" }); } catch (e) {} q = b.getBoundingClientRect(); }
        var cx = q.left + q.width / 2, cy = q.top + q.height / 2;
        var op = document.elementFromPoint(cx, cy - 21), ned = document.elementFromPoint(cx, cy + 21);
        if ((op && b.contains(op)) && (ned && b.contains(ned))) return;
        if (!b.isConnected) return;   /* udskiftet undervejs (gentegning) — ikke en fejl i fladen */
        var ramt = function (e) { return e ? (e.id || String(e.className).split(" ")[0] || e.tagName) : "ingenting"; };
        console.log("SELE SIDER FEJL " + navn + " trykfelt under 44 px: " + (b.textContent.trim().slice(0, 24) || b.className.split(" ")[0] || b.tagName) + " (" + Math.round(q.width) + "x" + Math.round(q.height) + ", over: " + ramt(op) + ", under: " + ramt(ned) + ")"); fejl++;
      });
      /* ===== UX-POLITIET: KUN LANGE KNAPPER PAA TELEFONEN (Ida 14/9 kl. 09.37) =====
         Hendes ord: »Der maa ikke vaere smaa knapper som denne? … Vil du sende ux politiet afsted paa
         hele b2b en og tjekke at der kun er de lange knapper og ikke disse?«
         Reglen er laasen fra 4., 5. og 13. september: en KNAP paa telefonen er fuld bredde og mindst
         48 px. Maalt som mindst 60 % af skaermens bredde — en lang knap er ~88 % af 390, en lille som
         »Kom i gang« var ~49 %, saa graensen skiller dem rent uden at vaere paastaaelig.
         DET, DER IKKE ER EN KNAP I DEN FORSTAND, staar paa undtagelseslisten og er ikke pynt:
         chips (egen laast form), ikon-knapper uden tekst (klokke, mappe, mikrofon, send, naal, kryds),
         bundnavet og fanerne, fliser der er trykfelter (en flise er ikke en knap), sendefeltets
         cirkler, dagbogstaver og alt inde i en tabel. Alt andet SKAL vaere langt. */
      var UNDT = ".chip-btn,.chip,.ark-chip,.bs-chip,.cf-chip,.mood-chip,.hilsen-pill,.pr-chip,.dept-btn,.scale-btn,.esr-pill,.ib-chip,.ibn-chip,.ib-forslag,"   /* v3434: .ibn-chip = den nye Idébanks chips (Alle · Tema · Serie) — chips i egen bredde som de øvrige på listen */
        + ".bottom-nav,#dashBundnav,#woNavHost,.mobile-tabs,.ch-faner,.bs-spor,.cf-prikker,.bs-prik,.ib-faner,"
        + ".bs-doer,.bsm-flise,.bsam-flise,.hf-kort,.bs-kf,.gv,.mr-prog-r,.idea-kort,.lek-kort,.kv-flise,.post-card,.uge-dag,.cal-dag,.mr-flise,.bs-rk,"
        + ".sendfelt,.ark-send,.ark-rund,.bs-tjek,.hf-done,.hf-klokke,.vt-knap,.modal-close,.bdrop-knap,.cal-periode,.dsb-item,.dsb-under,table,"
        /* .kal-fpill: filterpillerne paa Arkivet er chips (egen laast form), ikke knapper.
           .lek-top: lektionssidens titelbjaelke — Tilbage dér er bjaelkens egen vej ud, og
           bjaelken baerer modulets navn og fremdriften. Skal bjaelken vaek paa telefonen
           (navigationslaasen siger »ingen topbar«), er det en beslutning om hele
           lektionsfladen, og den er Idas — derfor staar den her som en NAVNGIVEN undtagelse
           og ikke som en stille tilladelse. */
        + ".kal-fpill,.lek-top,.kort-plus,.uge-opret,.bf-plads,.lk-note-fold,.lk-tekstknap,.lk-vaerktoej,"
        /* .cover-tilbage: Tilbage i knapraekken under coveret er en pille i sin egen bredde (Idas klik 24/9: »I knaprækken«) — samme hoejde (44) som knapperne ved siden af */
        + ".cover-tilbage,"
        /* .tfl: RUNDVISNINGEN I DEN RØDE FLISE (Ida 12/11, godkendt telefonbud https://claude.ai/artifact/PbCcGu37nsTDsUxkxrT1jZ): hvid pille-knap, Tilbage som tekst og prikker i flisens bund — NAVNGIVEN undtagelse, Idas valg */
        + ".tfl,"
        /* HJEM = UGESTRIMLEN (25/9): datofliserne er fliser som .uge-dag (trykfelt 44+), og »I dag« er linjens pille som stiens Tilbage */
        /* »SE ALLE« FOR ENDEN AF SEKTIONSLINJEN (Idas klik 29/9, bud 1, K4x3Ln4DduuT16Bq6Euizx): en tekstknap i linjens hoejre ende paa Hjem (Opgaver, Kommende aktiviteter) — trykfeltet er 44 via ::before (revision 6/10) */
        + ".cf-se,"
        + ".hu-dag,.hu-idag"
        /* LEKTIONENS TO KNAPPER OVER VIDEOEN ER SMÅ (Ida 21/11: »mindre knapper og knapperne over videoen« · »Ja, lad os gøre det« · »Ja, små knapper«, v3417 bud 4):
           »Forrige« og »Markér som færdig«/»Videre« står side om side over videoen, 44 px høje, så notefeltet kan stå lige under videoen. KUN .lk4-top — alle andre knapper på telefonen er stadig lange. */
        + ",.lk4-top"
        /* KNAPPERNE UNDER VIDEOEN ER HALV HØJDE (Ida 9/12: »nærmest kun være halv højde«): 28 px med trykflade ±8 px via ::after — KUN .lk9-under */
        + ",.lk9-under"
        /* CONTENT-KALENDEREN PÅ TELEFONEN (v3557, Idas klik 9/12 kl. ca. 19: »Ja, undtag dem«): dagfliserne i ugestrimlen (.kn-sd) er fliser som .uge-dag/.hu-dag, og fanerne under »Sådan fordeler indholdet sig« er chips som .kal-fpill. KUN disse to; trykfladen på 44 px gælder stadig (fanerne har den via ::after). */
        /* KUNDENS INDBAKKE A (Idas kundeport-klik 15/12: »Ja, læg det ud«): fanerne Indbakke · Sendt er faner som .ib-faner/.ch-faner, ikke knapper. KUN .ibk-faner; trykfladen på 44 px gælder stadig (fanerne har den via ::before, målt i SIDER ovenfor) */
        + ",.ibk-faner"
        + ",.kn-sd,.kn-ford .hf-pchip"
        /* FORSIDEN OG CONTENT MED KUNDEDATA (16/12, KRÆVER IDAS KLIK — se FEJL OG SPÆRRER.md): dagfliserne i Forsidens ugestrimmel (.hf-dag) er fliser som .hu-dag/.kn-sd, og personchipsene (Test · Ida · Begge, .hf-pchips > .hf-pchip) er chips som .kn-ford .hf-pchip. KUN disse to; trykfladen på 44 px gælder stadig (chipsene har den via ::after). */
        + ",.hf-dag,.hf-pchips > .hf-pchip"
        /* HJOVK · »DET SKAL GØRES« (Ida 25/12 via Le Chef: »Ja, følg billedet«; Ida 23/12: rullemenuen smal ved siden af Test · Ida · Begge): KUN rullemenuen på chipsenes linje (.hf-dsg-lin .hf-dd) er en navngiven undtagelse fra de lange knapper; trykfladen på 44 px måles stadig ovenfor */
        + ",.hf-dsg-lin .hf-dd";   /* 15/9: tilfoej-knappen er 44 px i egen bredde paa telefonen (Idas klik). Lektionssiden (Idas klik 19.45, mockup v3): note-folden og »Alle noter« er tekstknapper i flisens hoved (44 px hoeje), vaerktoejslinjen er 44 px-cirkler. */
      var lange = [].filter.call(r.querySelectorAll("button, label.ark-knap, label.dbtn, a.dbtn"), function (b) {
        var q = b.getBoundingClientRect(); if (!(q.height > 0 && q.width > 0)) return false;
        if (b.closest(UNDT)) return false;
        var t = (b.textContent || "").replace(/\s+/g, " ").trim();
        if (t.length < 3) return false;                 /* ikon eller eet tegn: ikke en knap med et navn */
        return q.width < innerWidth * 0.6;
      }).map(function (b) {
        var q = b.getBoundingClientRect();
        return (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 22) + "(" + Math.round(q.width) + "x" + Math.round(q.height) + " " + (b.className.toString().split(" ")[0] || b.tagName) + ")";
      });
      if (lange.length && innerWidth <= 760) { console.log("SELE SIDER FEJL " + navn + " smaa knapper (" + lange.length + "): " + lange.slice(0, 6).join(", ")); fejl++; }   /* lange knapper er telefonens lov; computeren maa have ord til hoejre (laasen 13/9) */
      /* ===== ETIKETTEN HOERER TIL DET, DEN INDLEDER (Ida 14/9 kl. 09.40) =====
         »Datoen her staar stadig for taet paa hero og for langt fra fliserne.« Det er naerhedsreglen,
         og den kan maales: en sektions-etiket skal staa TAETTERE paa indholdet UNDER sig end paa det,
         der staar over. Sidens identitets-etiket lige under heroen er det modsatte: den hoerer til
         heroen. Staar en etiket lige langt fra begge (under 5 px forskel), svaever den, og saa ved
         oejet ikke, hvad den hoerer til.
         MAALT PAA GEOMETRIEN, IKKE PAA SOESKENDE (14/9): foerste udgave sammenlignede etikettens
         previousElementSibling og nextElementSibling — og paa Performance er etiketten FOERSTE barn i
         sin beholder, mens heroen staar uden for den. Reglen sprang derfor netop det, Ida pegede paa,
         over. Nu findes naermeste kant over og under paa fladen, som oejet ser den. */
      var SEKETIK = ".cf-sek,.pb-eye,.pb-sek,.bs-sek,.bsm-sek,.mr-sekhoved,.hf-sek,.bs-eye";
      var blokke = [].filter.call(r.querySelectorAll("div,section,ul,ol,table,button,h1,h2,h3,p,img"), function (e) {
        var q = e.getBoundingClientRect(); return q.height > 8 && q.width > 60 && getComputedStyle(e).visibility !== "hidden";
      });
      var svaever = [];
      [].forEach.call(r.querySelectorAll(SEKETIK), function (el) {
        var lr = el.getBoundingClientRect(); if (!(lr.height > 0 && lr.width > 40)) return;
        var over = null, under = null, overEl = null, underEl = null;
        blokke.forEach(function (e) {
          if (e === el || e.contains(el) || el.contains(e)) return;
          var q = e.getBoundingClientRect();
          if (q.bottom <= lr.top + 1 && (over === null || q.bottom > over)) { over = q.bottom; overEl = e; }
          if (q.top >= lr.bottom - 1 && (under === null || q.top < under)) { under = q.top; underEl = e; }
        });
        if (over === null || under === null) return;
        var gOver = Math.round(lr.top - over), gUnder = Math.round(under - lr.bottom);
        if (overEl.classList && (overEl.classList.contains("hf-hero") || overEl.classList.contains("mb-baand"))) gOver += 28;   /* baandets bue er luft — etiketten staar 32 fra buen (21/9) */
        if (gOver < 0 || gUnder < 0 || gOver > 120 || gUnder > 120) return;   /* langt fra hinanden: ikke een rytme */
        /* HVAD etiketten ER afgoer, hvad den hoerer til — ikke hvad der tilfaeldigvis staar over den.
           Kun sidens IDENTITETS-etiket (.bs-eye lige under heroen, fx »ENERGIDA« under »Dine rum«)
           hoerer til heroen. En sektions-etiket hoerer til sit indhold, OGSAA naar den staar lige
           under heroen — det var praecis Idas fund paa Performance: »Seneste 7 dage« klistrede til
           overskriften og svaevede 32 px over ringene, den beskriver. */
        var erIdentitet = el.classList.contains("bs-eye") && !el.classList.contains("pb-eye") && !el.classList.contains("pb-sek")
          && overEl.classList && (overEl.classList.contains("bs-hero") || overEl.classList.contains("ch-titel"));
        var ok = erIdentitet ? (gOver + 4 < gUnder) : (gUnder + 4 < gOver);
        if (!ok) svaever.push((el.className.toString().split(" ")[0] || "etiket") + ' "' + (el.textContent || "").trim().slice(0, 16) + '" over=' + gOver + " (" + overEl.tagName + "." + (overEl.className.toString().split(" ")[0] || "") + ") under=" + gUnder + " (" + underEl.tagName + "." + (underEl.className.toString().split(" ")[0] || "") + ")");   /* 16/9: naboerne staar med, saa fundet kan findes */
      });
      if (svaever.length) { console.log("SELE SIDER FEJL " + navn + " etiket svaever (" + svaever.length + "): " + svaever.slice(0, 5).join(", ")); fejl++; }
      /* SIDESTILLEDE ELEMENTER HAR SAMME STOERRELSE (HAARD, Ida 20/9 kl. 12.28): ens elementer i samme raekke maa ikke have forskellig hoejde.
         Maales paa kolonnehovederne i Idebanken, kortene i sporet paa Hjem/Forloebet (computeren) og ringfliserne — tolerance 2 px. */
      try {
        var grupper = [".ibb-1 .ibh", ".db-deck > .db-kort", ".db-ringe > .db-ringflise", ".pb-ringe > .pb-rg", ".ov-grid > .ws-card"];
        grupper.forEach(function (sel) {
          var els = [].filter.call(r.querySelectorAll(sel), function (e) { var q = e.getBoundingClientRect(); return q.height > 0 && getComputedStyle(e).display !== "none"; });
          if (els.length < 2) return;
          /* kun elementer, der faktisk staar paa samme raekke (samme top +/- 4 px) */
          var raekker = {}; els.forEach(function (e) { var t = Math.round(e.getBoundingClientRect().top / 8) * 8; (raekker[t] = raekker[t] || []).push(e); });
          Object.keys(raekker).forEach(function (t) {
            var rk = raekker[t]; if (rk.length < 2) return;
            var hs = rk.map(function (e) { return e.getBoundingClientRect().height; });
            var mn = Math.min.apply(null, hs), mx = Math.max.apply(null, hs);
            if (mx - mn > 2) { console.log("SELE SIDER FEJL " + navn + " sidestillede elementer i forskellig hoejde: " + sel + " " + Math.round(mn) + "–" + Math.round(mx) + " px"); fejl++; }
          });
        });
      } catch (e) {}
      var kryds = [].filter.call(r.querySelectorAll(".modal-close"), function (k) { return getComputedStyle(k).display !== "none" && k.getBoundingClientRect().height > 0; });
      if (kryds.length) { console.log("SELE SIDER FEJL " + navn + " synligt kryds paa siden"); fejl++; }
      var emoji = txt.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2728}]/gu);
      if (emoji) { console.log("SELE SIDER FEJL " + navn + " emoji i teksten: " + emoji.slice(0, 3).join(" ")); fejl++; }
      /* DEN GRAA KNAP (LAAST 18/9 kl. 11.10): ingen knap med ord har roed ramme + hvid flade, og ingen har roed tekst i en hvid knap.
         Huset har KUN den roede (fyldt) og den graa. Undtaget: valgt-tilstande (.on), runde ikon-knapper, datoboksen, soejle-fliserne, sendefeltets cirkel. */
      var roede = [].filter.call(r.querySelectorAll("button, .bf-plads, .bs-langknap, .cm-chip, .chip-knap, .dbtn, .row-btn, .ark-luk, .ark-knap, .ib-tilfoej"), function (k) {
        if (!(k.innerText || "").trim() || k.classList.contains("on") || k.closest(".on, .cf-dato, .pillar, .sendfelt, .hs-send, #briefSpmSkriv, .pf-godk, .pf-kort, .bs-rk, .sw-kasse, .spmpop")) return false;
        var cs = getComputedStyle(k); if (cs.display === "none" || cs.visibility === "hidden") return false;
        var b = k.getBoundingClientRect(); if (b.width < 20 || b.height < 20 || Math.abs(b.width - b.height) <= 8) return false;
        var hvid = /rgb\(255, ?255, ?255\)/.test(cs.backgroundColor), roedKant = /rgb\(252, ?36, ?4\)/.test(cs.borderTopColor) && parseFloat(cs.borderTopWidth) > 0, roedTekst = /rgb\(252, ?36, ?4\)/.test(cs.color);
        return hvid && (roedKant || roedTekst);
      });
      if (roede.length) { console.log("SELE SIDER FEJL " + navn + " roed ramme/roed tekst i hvid knap (" + roede.length + "): " + roede.slice(0, 4).map(function (k) { return (k.innerText || "").trim().slice(0, 18) + " [" + (k.className.toString().split(" ")[0] || k.tagName) + "]"; }).join(", ")); fejl++; }
      var st = siderStreger(r);
      if (st.length) { console.log("SELE SIDER FEJL " + navn + " streg inde i en flise: " + st.slice(0, 4).join(", ")); fejl++; }
      /* luk det, doeren maatte have aabnet, saa naeste side maales rent */
      try { if (typeof lukLektion === "function") lukLektion(); } catch (e) {}
      try { if (typeof arkLuk === "function") arkLuk(true); } catch (e) {}
      try { if (typeof closeModal === "function") closeModal(); } catch (e) {}
      try { if (typeof drejebogTomLuk === "function") drejebogTomLuk(); } catch (e) {}
      document.querySelectorAll(".modal-back").forEach(function (m) { if (m.style.display === "flex") m.style.display = "none"; });
      document.querySelectorAll(".modal-back.on").forEach(function (m) { m.classList.remove("on"); });
    }
    console.log(fejl ? "SELE SIDER FEJL i alt: " + fejl : "SELE SIDER OK: " + SIDER.length + " sider holder designlaasen" + (SMAL ? " med frigjort menu paa " + innerWidth : ""));
  } catch (e) { console.log("SELE SIDER FEJL probe: " + e.message); }
}, 1200);
