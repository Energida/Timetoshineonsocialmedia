/* BACKSTAGE-MAALINGEN (natten 14/9-15/9). probe-sider.js maaler KUNDEAPPEN; denne maaler IDAS side gennem de rigtige doere
   (bsSideGaa + Teknik + Soeg + To-do + Indbakken) mod DESIGNLÅS.md og designmanualen:
   - siden har tekst (ikke tom) · ingen vandret sejlads · trykfelter mindst 44 px (paa telefon) · intet synligt kryds ·
     ingen emoji · ingen streg inde i en flise · kun lange knapper paa telefonen (samme undtagelser som kundeappen)
   - ADMIN: markbaandet er heroen (20/9: Backstage i b2b-laasen; navn 56/34 px Didot, kant til kant, siden hvid) · 32 px luft under baandet · ingen billeder i Backstage (11/9) ·
     ingen fast topbar/fod paa telefonen (8/9) — bundmenuen og flyt-menuen er navigation og undtaget
   Koeres i selen: sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=390&kode=<denne fil>. Skriver
   SELE BACKSTAGE OK / SELE BACKSTAGE FEJL <side> <hvad>. Ny side i Backstage? Tilfoej dens doer i SIDER. */
const SIDER = [
  ["hjem", function () { visDashSide("overblik"); }],
  ["kunder", function () { visDashSide("crm"); }],
  ["salg", function () { mrGaaTil("salg"); }],
  ["pipeline", function () { bsSalgAabnListe("pipeline"); }],
  ["mails", function () { mrGaaTil("mails"); }],   /* Mails (19/10) */
  ["mailsmail", function () { mrGaaTil("mails"); setTimeout(function () { mailsAabn("adgangskode"); }, 300); }],
  ["mailsret", function () { mrGaaTil("mails"); setTimeout(function () { mailsAabn("adgangskode").then(function () { mailsRetVis("adgangskode"); }); }, 300); }],
  ["contentstudio", function () { csStudioAabn(); }],   /* Content Studio (24/11): siden med Energidas idébank, Skabeloner, Tekster og Guider */
  ["energidasidebank", function () { csIbAabn(); }],
  ["skabeloner", function () { mrGaaTil("csskabeloner"); }],
  ["tekster", function () { mrGaaTil("cstekster"); }],
  ["guider", function () { mrGaaTil("csguider"); }],
  ["energidascontentstudio", function () { mrGaaTil("contentstudio"); }],   /* den gamle Content Studio-side hedder nu Energidas Content Studio */
  ["optagestudie", function () { visDashSide("klip"); }],   /* hed Energida Studio til 24/11 */
  ["timetoshine", function () { bf3TtsAabn(); }],   /* Time to Shine = B2C-studiernes side (21/9) */
  ["saadangaardet", function () { visDashSide("klip"); klipVisningSaet("data"); }],   /* Optagestudiets tal (21/9; hed Energida Studio) */
  ["workout", function () { mrGaaTil("oevelser"); }],
  ["food", function () { mrGaaTil("food"); }],
  ["mindful", function () { mrGaaTil("mindful"); }],
  ["minerum", function () { visDashSide("energida"); }],
  ["teknik", function () { bsTeknikAabn(); }],
  ["soeg", function () { visDashSide("soeg"); }],
  ["indbakken", function () { visDashSide("indbakke"); }]
];
const FLISER = ".ws-card,.kort,.card,.hf-kort,.bsam-flise,.idea-kort,.post-card,.bs-doer,.kv-flise,.ib-kol,.lek-kort,.mr-flise,.bs-kf,.bs-rk,.brik,[class$=-flise],[class$=-kort]";
function bsRod() {
  var omr = [].filter.call(document.querySelectorAll(".mr-omr"), function (e) { return e.offsetParent && getComputedStyle(e).display !== "none"; })[0];
  if (omr) return omr;
  var ds = [].filter.call(document.querySelectorAll("[id^=dside-]"), function (e) { return e.offsetParent && getComputedStyle(e).display !== "none"; })[0];
  return ds || document.getElementById("dashMain") || document.body;
}
function bsStreger(r) {
  var ud = [];
  r.querySelectorAll("*").forEach(function (e) {
    if (/^(INPUT|TEXTAREA|BUTTON|SELECT|svg|path|line|circle)$/i.test(e.tagName)) return;
    var b = e.getBoundingClientRect(); if (b.width < 40) return;
    var cs = getComputedStyle(e); if (cs.display === "none") return;
    var synlig = function (c) { return !/rgba\(0, 0, 0, 0\)|transparent/.test(c); };
    var bt = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none" && synlig(cs.borderTopColor);
    var bb = parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== "none" && synlig(cs.borderBottomColor);
    var bl = parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== "none";
    var br = parseFloat(cs.borderRightWidth) > 0 && cs.borderRightStyle !== "none";
    var tynd = b.height > 0 && b.height <= 2 && synlig(cs.backgroundColor) && cs.backgroundColor !== "rgb(255, 255, 255)";
    if (!(e.tagName === "HR" || tynd || ((bt || bb) && !bl && !br))) return;
    var fl = e.parentElement && e.parentElement.closest(FLISER); if (!fl) return;
    /* FLISEN = ETIKET · ÉN SKILLELINJE · INDHOLD (Ida 15/9 kl. 08.27). En etiket (versaler, lille skrift) MAA have
       sin ene streg under sig — det er reglen, ikke fejlen. 12/9-forbuddet gjaldt dobbeltlinjer og doere. */
    var erEtiket = cs.textTransform === "uppercase" && parseFloat(cs.fontSize) <= 11.5 && bb && !bt;
    if (erEtiket) { var etiketter = fl.__etiketStreger = (fl.__etiketStreger || 0) + 1; if (etiketter === 1) return; }
    if (fl.classList.contains("ws-card") && fl.querySelector(".ws-head") === e) return;   /* kort-hovedets streg er manualens egen (19/7) — gammel form, ikke en flise */
    ud.push((fl.id || fl.className.toString().split(" ")[0]) + ">" + (e.id || e.className.toString().split(" ")[0] || e.tagName));
  });
  return ud;
}
setTimeout(async function () {
  try {
    var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var fejl = 0, rapport = 0, telefon = innerWidth <= 760;
    ["appLoader", "turOverlay", "dagensKort", "somkundeLoader"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { if (typeof studieVaelgerLuk === "function") studieVaelgerLuk(); } catch (e) {}
    for (var i = 0; i < SIDER.length; i++) {
      var navn = SIDER[i][0];
      try { SIDER[i][1](); } catch (e) { console.log("SELE BACKSTAGE FEJL " + navn + " kunne ikke aabnes: " + e.message); fejl++; continue; }
      await vent(900);
      /* startkortet og rundvisningen kan komme frem EFTER foerste oprydning (21/9: startkortet tegnes, naar forfra-blokken er klar) — ryddes foer hver maaling, ellers rammer hit-testen kortet */
      ["dagensKort", "turOverlay", "arkSlor"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
      /* taeppet: i selen har siderne ingen moebler, saa sideKlarNaar loefter det aldrig — det er selens vilkaar, ikke sidens. Maal bag det. */
      try { var al = document.getElementById("appLoader"); if (al) al.remove(); } catch (e) {}
      try { if (typeof studieVaelgerLuk === "function") studieVaelgerLuk(); } catch (e) {}
      try { if (typeof bsFlytLuk === "function") bsFlytLuk(); } catch (e) {}
      try { if (typeof arkLuk === "function") arkLuk(true); } catch (e) {}   /* Toem hovedet-arket aabner ved app-start paa telefonen (20/9) */
      try { window.scrollTo(0, 0); var dm = document.getElementById("dashMain"); if (dm) dm.scrollTop = 0; } catch (e) {}
      var r = bsRod(); var txt = (r.innerText || "").replace(/\s+/g, " ");
      var felter = r.querySelectorAll("input,textarea,select").length;   /* en side med kun et soegefelt har ingen innerText */
      if (txt.length < 20 && !felter) { console.log("SELE BACKSTAGE FEJL " + navn + " er tom (" + (r.id || r.className || "?") + ")"); fejl++; }
      if (document.documentElement.scrollWidth > innerWidth + 1) { console.log("SELE BACKSTAGE FEJL " + navn + " vandret sejlads: siden er bredere end skaermen"); fejl++; }
      /* BAGGRUNDEN UNDER BAANDET ER HVID (Ida 21/9: »baggrunden skiller«): buen (::after) staar paa hvidt, aldrig paa gradienten */
      try { var bb = document.querySelector("#dashMain > .bs-baand"); if (bb && bb.getClientRects().length) { var cb = getComputedStyle(document.body); var hvB = (navn === "hjem" && typeof hjemRoligTil === "function" && hjemRoligTil()) ? "rgb(244, 247, 250)" : "rgb(255, 255, 255)";   /* HJEMROLIG (Ida 26/12: »specielt baggrundsfarven synes jeg er lækkert«): Hjem står på husets lyseblå #F4F7FA, lige så præcist målt */
        if (cb.backgroundColor !== hvB || cb.backgroundImage !== "none") { console.log("SELE BACKSTAGE FEJL " + navn + " baggrund under baandet er ikke hvid (" + cb.backgroundColor + " / " + cb.backgroundImage.slice(0, 30) + ")"); fejl++; } } } catch (e) {}
      /* PIL PAA COMPUTEREN = FEJL (HAARD, Ida 21/9 kl. 14.00): tilfoej-felter viser Enter-tegnet paa 900+ */
      try { if (innerWidth >= 900) { var pil = [].filter.call(document.querySelectorAll(".sendfelt-knap, .htb-send-knap, .hs-send-knap"), function (e) { return e.getClientRects().length && !e.closest(".bs3-soeg") && getComputedStyle(e).display !== "none"; }); if (pil.length) { console.log("SELE BACKSTAGE FEJL " + navn + " pil paa computeren i " + pil.length + " tilfoej-felt(er) — skal vaere Enter-tegnet"); fejl++; } } } catch (e) {}
      /* ALDRIG EN LISTE I EEN FLISE (HAARD, Ida 21/9 kl. 16.55): tre eller flere raekker med indbyrdes streger i samme flise = fejl */
      try { var lister = [].filter.call(r.querySelectorAll(".ws-card, .bs3-fl, .bs-kf"), function (k) { if (!k.getClientRects().length) return false; var rk = [].filter.call(k.children, function (c) { var cs = getComputedStyle(c); return c.getClientRects().length && (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0) && !c.classList.contains("bs3-et") && !c.classList.contains("ws-head"); }); return rk.length >= 3; }); if (lister.length) { console.log("SELE BACKSTAGE FEJL " + navn + " liste i een flise (" + lister.length + "): " + (lister[0].className || lister[0].id)); fejl++; } } catch (e) {}
      /* HEROEN ER MARKBAANDET (Backstage i b2b-laasen, 20/9): baandet oeverst i #dashMain med sidens navn i hvid Didot (56 px computer / 34 px telefon),
         den gamle hero og stien skjult, 32 px luft under baandet, siden ren hvid. */
      var baand = document.querySelector("#dashMain > .bs-baand");
      var bq = baand ? baand.getBoundingClientRect() : null;
      /* COVERET MÅLES IGEN — FØRST SOM RAPPORT (fase 1, Ida 17/11): blokken var død, fordi BS_FORFRA er en let-variabel og aldrig står på window.
         Nu læses den rigtigt. Første kørsel 17/11: 0 fund på 18 sider, 390 og 1440 — derfor stopper de porten med det samme. */
      var BSF = (typeof BS_FORFRA !== "undefined") ? BS_FORFRA : window.BS_FORFRA;
      if (!BSF) { }
      else if (!baand || !bq || bq.height < 100 || getComputedStyle(baand).display === "none") { console.log("SELE BACKSTAGE FEJL " + navn + " intet markbaand oeverst"); fejl++; }
      else {
        var mn = baand.querySelector(".mb-navn"); var mfs = mn ? Math.round(parseFloat(getComputedStyle(mn).fontSize)) : 0; var mt = mn ? (mn.textContent || "").trim() : "";
        if (!mt) { console.log("SELE BACKSTAGE FEJL " + navn + " baandet har intet navn"); fejl++; }
        if (mfs !== (telefon ? 34 : 56)) { console.log("SELE BACKSTAGE FEJL " + navn + " baandets navn er " + mfs + " px, ikke " + (telefon ? 34 : 56)); fejl++; }
        if (!/Didot|Bodoni/.test(getComputedStyle(mn || baand).fontFamily)) { console.log("SELE BACKSTAGE FEJL " + navn + " baandets navn er ikke Didot"); fejl++; }
        var gamle = [].filter.call(r.querySelectorAll(".bs-hero, .ch-titel, .ov-h1, .ws-welcome h2"), function (h) { var q = h.getBoundingClientRect(); return q.height > 0 && q.width > 0 && parseFloat(getComputedStyle(h).fontSize) >= 30; });
        if (gamle.length) { console.log("SELE BACKSTAGE FEJL " + navn + " den gamle hero staar stadig under baandet (" + gamle[0].className.toString().split(" ")[0] + ")"); fejl++; }
        var sti = [].find.call(document.querySelectorAll("#dashMain > .navsti, .bs-baand .mb-sti .navsti-led, .bs-baand .mb-sti .navsti-nu, .bs-baand .mb-sti .mb-skil"), function (x) { var q = x.getBoundingClientRect(); return q.height > 0 && q.width > 0 && getComputedStyle(x).visibility !== "hidden"; }); if (sti) { console.log("SELE BACKSTAGE FEJL " + navn + " den gamle sti-bjaelke er synlig"); fejl++; }
        var sc = baand.parentElement, scR = sc ? sc.getBoundingClientRect().left + sc.clientLeft + sc.clientWidth : document.documentElement.clientWidth;   /* højre kant UDEN rullebjælken i Backstages eget indholdsfelt (17/11: skyens Chromium viser en 15 px bjælke dér) */
        if (Math.abs(bq.left - (telefon ? 0 : (document.querySelector(".dash-sidebar") ? document.querySelector(".dash-sidebar").getBoundingClientRect().right : 0))) > 1 || Math.abs(bq.right - scR) > 1)   /* RAPPORT indtil målt grøn i skyen (17/11) */ { console.log("SELE BACKSTAGE RAPPORT " + navn + " baandet gaar ikke kant til kant (" + Math.round(bq.left) + "-" + Math.round(bq.right) + ")"); rapport++; }
        /* 32 px luft under baandet: naermeste synlige blok under det */
        var naermest = null, nEl = null;
        [].forEach.call(r.querySelectorAll("div,section,button,ul,table,p,input,form"), function (e) {
          var q = e.getBoundingClientRect(); if (!(q.height > 6 && q.width > 60)) return;
          if (getComputedStyle(e).visibility === "hidden") return;
          if (q.top >= bq.bottom - 1 && (naermest === null || q.top < naermest)) { naermest = q.top; nEl = e; }
        });
        /* LUFTEN MAALES FRA BUEN (Idas laas 21/9 kl. 10.20): baandets hvide bue er 28 px hoej og hoerer til siden — 32 px fra buen, ikke fra baandets kant */
        if (naermest !== null) { var luft = Math.round(naermest - (bq.bottom - 28)); if (luft < 28 || luft > 36) { console.log("SELE BACKSTAGE FEJL " + navn + " luft under baandet er " + luft + " px, ikke 32 (" + (nEl.id || nEl.className.toString().split(" ")[0] || nEl.tagName) + ")"); fejl++; } }
        var bg = getComputedStyle(document.body).backgroundColor, hvS = (navn === "hjem" && typeof hjemRoligTil === "function" && hjemRoligTil()) ? "rgb(244, 247, 250)" : "rgb(255, 255, 255)"; if (bg !== hvS) { console.log("SELE BACKSTAGE FEJL " + navn + " siden er ikke ren hvid (" + bg + ")"); fejl++; }
      }
      /* ingen billeder i Backstage (Ida 11/9) — vandmaerket og ikoner er ikke billeder */
      var billeder = [].filter.call(r.querySelectorAll("img"), function (im) { var q = im.getBoundingClientRect(); return q.width > 40 && q.height > 40 && !/logo-hjerte/.test(im.src) && !im.closest(".hjerte-pynt") && !im.closest(".mails-ret"); });   /* UNDTAGELSE (Idas klik 19/10 »Byg det« på mailbyggeren, artifact BurSou7padxUQVyG1gthzd): billederne i mailredigeringen ER mailens indhold */
      if (billeder.length) { console.log("SELE BACKSTAGE FEJL " + navn + " billede i Backstage: " + billeder.slice(0, 3).map(function (im) { return im.src.split("/").pop().slice(0, 30); }).join(", ")); fejl++; }
      if (telefon) {
        /* ingen topbar/fod paa telefonen (8/9): faste elementer, der ikke er bundmenu, menu, ark eller flyt-menu */
        var faste = [].filter.call(document.querySelectorAll("body *"), function (e) {
          var cs = getComputedStyle(e); if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;   /* en toast, der ikke vises, er ikke en bjaelke */
          var q = e.getBoundingClientRect(); if (!(q.height > 8 && q.width > 100)) return false;
          if (e.closest("#dashBundnav,#bsFlytMenu,#arkSlor,.ark-slor,#dashMenu,.burger-menu,#modalBack,.modal-back,#appLoader,#nyVersion,#syncFejl,.hjerte-pynt,#versionsFod,#somkundeBanner")) return false;
          if (e.id === "dashBundnav" || e.id === "bsFlytMenu" || e.id === "versionsFod") return false;
          return true;
        });
        if (faste.length) { console.log("SELE BACKSTAGE FEJL " + navn + " fast bjaelke paa telefonen: " + faste.slice(0, 3).map(function (e) { return e.id || e.className.toString().split(" ")[0] || e.tagName; }).join(", ")); fejl++; }
        var kn = [].filter.call(r.querySelectorAll("button, a[onclick], [role=button], .row-btn"), function (b) { var q = b.getBoundingClientRect(); return q.height > 0 && q.width > 0 && getComputedStyle(b).visibility !== "hidden"; });   /* en skjult knap er intet trykfelt (25/9: swipe-sletten i lukket tilstand) — samme regel som luften og bjaelkerne ovenfor */
        var smaa = [];
        kn.forEach(function (b) {
          var q = b.getBoundingClientRect(); if (q.height >= 44) return;
          if (q.top < 110 || q.bottom > innerHeight - 110) { try { b.scrollIntoView({ block: "center" }); } catch (e) {} q = b.getBoundingClientRect(); }   /* 14/11: 110, saa bundmenuen ikke daekker trykfeltet under maalingen */
          if (q.left < 0 || q.right > innerWidth) { try { b.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} q = b.getBoundingClientRect(); }   /* swipe-raekker (25/10): chippen rulles ind sidelaens, foer trykfladen maales */
          var cx = q.left + q.width / 2, cy = q.top + q.height / 2;
          var op = document.elementFromPoint(cx, cy - 21), ned = document.elementFromPoint(cx, cy + 21);
          if ((op && b.contains(op)) && (ned && b.contains(ned))) return;
          smaa.push((b.textContent.trim().slice(0, 20) || b.className.toString().split(" ")[0] || b.tagName) + "(" + Math.round(q.width) + "x" + Math.round(q.height) + ")");
        });
        if (smaa.length) { console.log("SELE BACKSTAGE FEJL " + navn + " trykfelt under 44 px (" + smaa.length + "): " + smaa.slice(0, 6).join(", ")); fejl++; }
        var UNDT = ".chip-btn,.chip,.ark-chip,.bs-chip,.cf-chip,.bs-rumpil,.mq-tap.ark-chip,#dashBundnav,.bs-doer,.cs-fl,.bs-kf,.mr-flise,.bs-rk,.kv-flise,.sendfelt,.ark-send,.ark-rund,.bs-tjek,.bs-naal,.vt-knap,.modal-close,.bdrop-knap,.dsb-item,.dsb-under,table,.kv-menuknap,.bs-pin,.crm-fane,.ark-chips,.crm2-faner,.crm2-pins,.crm2-fl,.lv-trin-knap,.dt-tal,.dt-f,.dt-k,.dt-navn,.dt-th,.dt-tlf-rk";   /* .lv-trin-knap (19/11): Hjems talfliser (Vejen fra besøg til gennemført · Klik i dine mails), som Ida vil kunne trykke på for at se kilden — en flise, ikke en knap, som .kv-flise */
        var lange = [].filter.call(r.querySelectorAll("button, label.dbtn, a.dbtn"), function (b) {
          var q = b.getBoundingClientRect(); if (!(q.height > 0 && q.width > 0)) return false;
          if (b.closest(UNDT)) return false;
          if (document.documentElement.classList.contains("hjovs") && b.matches("#bsTodoHjem .hjt-ver .hf-dd")) return false;   /* HJOVS (Ida 23/12 ordre 5, ja 24/12): To-dos rullemenu står lille på overskriftens linje som »4 kunder« — kun den ene; trykfeltet ovenfor måler den stadig til 44 */
          var t = (b.textContent || "").replace(/\s+/g, " ").trim(); if (t.length < 3) return false;
          return q.width < innerWidth * 0.6;
        }).map(function (b) { var q = b.getBoundingClientRect(); return (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 22) + "(" + Math.round(q.width) + "x" + Math.round(q.height) + " " + (b.className.toString().split(" ")[0] || b.tagName) + ")"; });
        if (lange.length) { console.log("SELE BACKSTAGE FEJL " + navn + " smaa knapper (" + lange.length + "): " + lange.slice(0, 6).join(", ")); fejl++; }
      }
      var kryds = [].filter.call(r.querySelectorAll(".modal-close"), function (k) { return getComputedStyle(k).display !== "none" && k.getBoundingClientRect().height > 0; });
      if (kryds.length) { console.log("SELE BACKSTAGE FEJL " + navn + " synligt kryds paa siden"); fejl++; }
      /* RUNDT ER RUNDT — OGSAA UDEN FOR POPUPS (MAALT 21/9 paa Idas telefon: to-do-cirklerne var ovaler, fordi mq-tap gav min-height 44). Alt med border-radius 50 % maales. */
      var ovale = [].filter.call(r.querySelectorAll("*"), function (e) { var cs = getComputedStyle(e); if (!/50%/.test(cs.borderRadius) || cs.display === "none") return false; var b = e.getBoundingClientRect(); if (b.width < 8 || b.height < 8 || b.width > 120) return false; var tegn = cs.borderTopWidth !== "0px" || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent"); if (!tegn) return false; return Math.abs(b.width - b.height) > 1.5; }).map(function (e) { return (e.className && String(e.className).split(" ")[0]) || e.tagName; });
      if (ovale.length) { console.log("SELE BACKSTAGE FEJL " + navn + " oval cirkel (" + ovale.length + "): " + ovale.slice(0, 5).join(", ")); fejl++; }
      var emoji = txt.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2728}]/gu);
      if (emoji) { console.log("SELE BACKSTAGE FEJL " + navn + " emoji i teksten: " + emoji.slice(0, 3).join(" ")); fejl++; }
      var st = bsStreger(r);
      if (st.length) { console.log("SELE BACKSTAGE FEJL " + navn + " streg inde i en flise: " + st.slice(0, 4).join(", ")); fejl++; }
      try { if (typeof arkLuk === "function") arkLuk(true); } catch (e) {}
      try { if (typeof closeModal === "function") closeModal(); } catch (e) {}
      document.querySelectorAll(".modal-back.on").forEach(function (m) { m.classList.remove("on"); });
    }
    console.log(fejl ? "SELE BACKSTAGE FEJL i alt: " + fejl : "SELE BACKSTAGE OK: " + SIDER.length + " sider holder designlaasen" + (rapport ? " (" + rapport + " rapport-fund om coveret, se RAPPORT-linjerne)" : ""));
  } catch (e) { console.log("SELE BACKSTAGE FEJL probe: " + e.message); }
}, 1500);
