/* MINE REDSKABER (Le Chefs beslutning 14/12 på Idas ordre: »3 underpunkter: Energi, strategi, resultat« · Mit Shinebarometer · Kontoudtoget · Min Energibank · Bullshit detektoren · »Mine noter får sit eget menufelt«).
   Del 1 måler med kontakten SLUKKET, at appen er som før: bundmenu B med Værktøjskassen, ingen Mine redskaber i menuerne, ingen afdelinger, linjen under noterne og rundvisningens trin som før.
   Del 2 tænder kontakten i prøven og måler det byggede: computeren har Min notesbog · Mine redskaber med Energi · Strategi · Resultat · ingen Værktøjskasse før modul 10; telefonen har fire lige brede punkter på én linje;
   siden har afdelingerne (hvid flise, 1 px grå ramme #DEDEDE — GRÅLÅSEN 23/12, som vælter HVIDRAMME 17/12, dyb skygge), Energi med de fire redskaber i Idas rækkefølge, låste rækker med »Låses op i modul N«, Min notesbog øverst på telefonen, Værktøjskassen sidst;
   Kontoudtoget (KTRED tændt 17/12): »Ny dag« som eneste røde knap, dagen med kundens farver og »Tidligere kontoudtog«; slukket: kundens poster i deres farver (kun læsning) og »Lav et nyt kontoudtog«. Kursuskunde i modul 2 med 1.3 og 2.3 lavet. Prøvedata, intet gemmes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, bred = W >= 900;
  var vent = async function (fn, ms) { var t = Date.now(); while (Date.now() - t < (ms || 8000)) { try { if (fn()) return true; } catch (e) {} await V(150); } return false; };
  await V(3500);
  var KONTAKT = typeof MINE_REDSKABER === "undefined" ? null : MINE_REDSKABER;
  if (KONTAKT === null) { console.log("SELE MINEREDSKABER FEJL " + W + ": kontakten MINE_REDSKABER findes ikke i appen"); console.log("SELE MINEREDSKABER FEJLET 1 " + W); return; }
  var MANUAL = ["rgb(252, 36, 4)", "rgb(244, 247, 250)", "rgb(201, 219, 231)", "rgb(248, 248, 248)", "rgb(222, 222, 222)", "rgb(104, 104, 104)", "rgb(255, 255, 255)", "rgb(26, 26, 26)", "rgb(0, 200, 83)", "rgb(245, 184, 0)"];
  try {
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.pubErPubliceret = function () { return true; };
    window.vkLaast = function () { return false; };   /* VKLAAS10 (Ida 17/12): Værktøjskassen er låst til Modul 10 — det måles af VKLAAS10; her måles Værktøjskassen åben, som når Modul 10 er nået */
    var d0 = new Date(datoDK()); d0.setDate(d0.getDate() - 9); YGT_START = d0.toISOString().slice(0, 10); try { Object.assign(YGT_DAG, YGT_DAG_STD); } catch (e) {}
    var TT = { "3-3": "Det synlige forbrug", "3-4": "Farver på dit kontoudtog", "3-5": "Hvad gør du med dit overblik?", "3-6": "Det usynlige forbrug og Tanketurneringen", "3-7": "Er jeg fair over for mig selv?", "3-8": "Kan jeg gøre noget ved det?" };
    var mEB = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (l) { return String(l.id).split("-")[0] === "3"; }); });
    if (mEB) Object.keys(TT).forEach(function (id) { if (!mEB.lektioner.some(function (l) { return l.id === id; })) mEB.lektioner.push({ id: id, titel: TT[id], video: "lektion.mp4" }); });
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { if (TT[l.id]) l.titel = TT[l.id]; l.video = l.video || "lektion.mp4"; }); });
    try { oevelserFlet(); } catch (e) {}
    /* forløbets egne modulnavne (Idas manus 2/12, basens nummer som i Studio), så låste rækker får de rigtige, lange titler */
    MODUL_TITLER = Object.assign({}, MODUL_TITLER || {}, { "Modul 6": "De fire byggesten", "Modul 7": "Contentstrategien", "Modul 8": "Contentmodellen", "Modul 9": "Gør sociale medier til din bedste sælger", "Modul 10": "En struktur der dur", "Modul 11": "Værktøjskassen" });
    KURSUS_SET = {}; KURSUS_GJORT = KURSUS_GJORT || {};
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { var mn = String(l.id).split("-")[0]; if (mn === "1" || mn === "2") KURSUS_SET[l.id] = true; }); });
    var kt = rdLekId("synlig"); KURSUS_GJORT[SBM_LEK] = true; KURSUS_SET[SBM_LEK] = true; if (kt) { KURSUS_GJORT[kt] = true; KURSUS_SET[kt] = true; } OB_SKEMA = true;
    /* prøvedata: et kontoudtog med to dage, farvet (kun i hukommelsen) */
    var dg = [rdPlus(rdIdag(), -2), rdPlus(rdIdag(), -1)];
    if (kt) { var lk = KURSUS_LEKTIONER.find(function (l) { return l.id === kt; }), ix = lk.ovelse.findIndex(function (x) { return x && x.type === "synlig"; });
      KURSUS_SVAR = KURSUS_SVAR || {}; KURSUS_SVAR[kt] = KURSUS_SVAR[kt] || {}; KURSUS_SVAR[kt][ovNoegle(lk, ix)] = JSON.stringify({ dage: dg, p: [{ id: "a1", d: dg[0], t: "Gåtur med hunden", f: "g" }, { id: "a2", d: dg[0], t: "Møde med banken", f: "r" }, { id: "a3", d: dg[1], t: "Indkøb", f: "y" }] }); }
    var bnTekst = function () { return [].map.call(document.querySelectorAll("#bottomNav .bn-item"), function (b) { return b.innerText.trim(); }); };
    var turT = function () { try { return turFlStopsByg().map(function (x) { return x.t || ""; }); } catch (e) { return ["FEJL " + e.message]; } };
    var snK = function (k) { return document.querySelector('#sideNav [data-k="' + k + '"]'); };

    /* ---- DEL 1 · kontakten slukket: alt som før ---- */
    MINE_REDSKABER = false; buildBottomNav(CURRENT_DEF); try { buildSideNav(CURRENT_DEF); } catch (e) {} await V(200);
    if (snK("dmr")) fejl.push("slukket: Mine redskaber står i sidemenuen");
    if (document.body.classList.contains("mred-paa") || document.body.classList.contains("bn-ygt5")) fejl.push("slukket: kontaktens klasser står på siden");
    if (!bred && bnTekst().indexOf("Værktøjskassen") < 0) fejl.push("slukket: bundmenuen har ikke Værktøjskassen som før (" + bnTekst().join(" · ") + ")");
    if (bred && !snK("d6")) fejl.push("slukket: sidemenuen har ikke Værktøjskassen som før");
    showTab(6); await V(900);
    if (document.querySelector("#vkList .mred")) fejl.push("slukket: Værktøjskassen viser afdelingerne fra Mine redskaber");
    if (turT().indexOf("Værktøjskassen") < 0 || turT().indexOf("Mine redskaber") > -1) fejl.push("slukket: rundvisningens trin er ikke »Værktøjskassen« som før");

    /* ---- DEL 2 · kontakten tændt i prøven (Idas »Nej, ret først« 15/12 to gange: kun Energi, Værktøjskassen og Min notesbog egne menupunkter, Værktøjskassen som live, fliserne som en godkendt live-flise) ---- */
    MINE_REDSKABER = true; buildBottomNav(CURRENT_DEF); try { buildSideNav(CURRENT_DEF); } catch (e) {} await V(200);
    var aaben = function () { return document.querySelector("#screen6.active #vkList .mred .mred-afd"); };
    var synlig = function (e) { return e && e.getBoundingClientRect().height > 0.5 && getComputedStyle(e).visibility !== "hidden"; };
    /* REFERENCEN: Værktøjskassens live-flise (sbmFliseHtml), tegnet i samme liste */
    var ref = null;
    var refHent = function () { var vk = document.getElementById("vkList"); var d = document.createElement("div"); d.className = "vkd-grid"; d.id = "mredRef"; d.innerHTML = sbmFliseHtml() + sbmFliseHtml() + sbmFliseHtml(); vk.appendChild(d); var f = d.querySelector(".vkd-flise"), ik = f.querySelector(".vkd-ik"), c = getComputedStyle(ik), n = getComputedStyle(f.querySelector(".vkd-navn")), q = f.getBoundingClientRect();
      var r = { w: Math.round(q.width), h: Math.round(q.height), ik: Math.round(ik.getBoundingClientRect().width) + "/" + c.borderTopLeftRadius + "/" + c.backgroundColor + "/" + c.borderTopWidth + " " + c.borderTopColor + "/" + c.color, svg: Math.round(ik.querySelector("svg").getBoundingClientRect().width), navn: n.fontFamily.split(",")[0] + " " + n.fontWeight + " " + n.fontSize + " " + n.color, r: getComputedStyle(f).borderTopLeftRadius, gap: getComputedStyle(d).columnGap }; d.remove(); return r; };
    /* MINE REDSKABER-SIDEN: kun Energi, overskriften over fliserne, fliserne = live-flisen + låsenes ramme og dybe skygge */
    var sideTjek = async function (hvor) {
      if (!ref) ref = refHent();
      var side = document.querySelector("#vkList .mred"); if (!side) { fejl.push(hvor + ": siden Mine redskaber vises ikke"); return; }
      /* MREDMENU (Idas klik 17/12 »Ja, læg det ud«): med kontakten tændt har siden Energi · Strategi · Resultat; Energi-afsnittet holdes stadig til de fire redskaber og intet andet */
      var MM = (typeof MRED_MENU !== "undefined" && MRED_MENU), eA = side.querySelector("#mredAfd-energi");
      var tx = MM && eA ? eA.innerText : side.innerText;
      ["Værktøjskassen", "Min notesbog", "Alle mine noter", "Strategi", "Resultat", "Indholdssøjlerne", "Indholdsmappen", "Sådan skriver du gode noter", "Contentmodellen", "Gør sociale medier"].forEach(function (o) { if (tx.indexOf(o) > -1) fejl.push(hvor + ": Mine redskaber viser »" + o + "« — siden har kun Energi"); });
      [].forEach.call(side.querySelectorAll("[onclick]"), function (e) { if (/mredGuidesAabn|vkNoterAabn|showTab\(6\)/.test(e.getAttribute("onclick"))) fejl.push(hvor + ": Mine redskaber linker til Værktøjskassen eller Min notesbog (" + e.getAttribute("onclick") + ")"); });
      var sek = [].filter.call(side.querySelectorAll(".mred-afd"), synlig), navne = sek.map(function (e) { var h = e.querySelector(":scope > .hf-dh"); return h ? h.textContent : "(uden overskrift)"; });
      /* MREDCOVER (Ida 17/12: »slet popppunsoverskriften Energi - det skal i stedet stå i coveret: Mine redskaber - energi«): tændt viser siden kun den valgte afdeling (Energi, når kunden trykker på Mine redskaber), uden Poppins-overskrift — coveret siger afdelingen (MREDHAK) */
      if (MM ? !(sek.length === 1 && sek[0].id === "mredAfd-" + ((typeof MRED_AFD !== "undefined" && MRED_AFD) || "energi") && navne[0] === "(uden overskrift)") : navne.join("|") !== "Energi") fejl.push(hvor + ": siden har ikke " + (MM ? "kun den valgte afdeling uden overskrift" : "kun afdelingen Energi") + " (" + navne.join(" · ") + ")");
      sek.forEach(function (e) { var h = e.querySelector(":scope > .hf-dh"), c = getComputedStyle(e); if (!h) return; var hc = getComputedStyle(h), fs = bred ? "28px/36px" : "24px/32px";
        if (c.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== "none") fejl.push(hvor + ": »" + h.textContent + "« står i en baggrundsflise");
        if (h.closest(".vkd-flise")) fejl.push(hvor + ": overskriften står inde i en flise");
        var f1 = e.querySelector(".vkd-flise"); if (f1 && h.getBoundingClientRect().bottom > f1.getBoundingClientRect().top + 0.5) fejl.push(hvor + ": »" + h.textContent + "« står ikke over fliserne");
        if (hc.fontSize + "/" + hc.lineHeight !== fs || !/Poppins/.test(hc.fontFamily) || hc.color !== "rgb(26, 26, 26)" || hc.textTransform !== "none") fejl.push(hvor + ": »" + h.textContent + "« er ikke husets Poppins-overskrift " + fs); });
      var fl = [].filter.call(side.querySelectorAll(MM ? "#mredAfd-energi .vkd-flise" : ".mred-afd .vkd-flise"), synlig), nv = fl.map(function (f) { return (f.querySelector(".vkd-navn") || {}).textContent; });
      if (nv.join("|") !== "Mit Shinebarometer|Kontoudtoget|Min Energibank|Bullshit detektoren") fejl.push(hvor + ": Energi er ikke de fire redskaber som live-fliser (" + nv.join(" · ") + ")");
      if (side.querySelector(".hf-rk, .hf-sym, .hf-liste")) fejl.push(hvor + ": siden bruger stadig rækker (hf-rk) i stedet for Værktøjskassens fliser");
      /* IKONERNE STÅR I SAMME HØJDE I HVER RÆKKE, OG NAVNET STARTER SAMME STED (Le Chef 15/12: Kontoudtoget rykkede ned, når naboens navn brød over to linjer) */
      var raekker = {}; fl.forEach(function (f) { var k = Math.round(f.getBoundingClientRect().top); (raekker[k] = raekker[k] || []).push(f); });
      Object.keys(raekker).forEach(function (k) { var r = raekker[k]; if (r.length < 2) return;
        var it = r.map(function (f) { var ik = f.querySelector(".vkd-ik"); return ik ? Math.round(ik.getBoundingClientRect().top - f.getBoundingClientRect().top) : -1; });
        var nt = r.map(function (f) { var n = f.querySelector(".vkd-navn"); return n ? Math.round(n.getBoundingClientRect().top - f.getBoundingClientRect().top) : -1; });
        if (Math.max.apply(null, it) - Math.min.apply(null, it) > 1) fejl.push(hvor + ": ikonerne står i forskellig højde i samme række (" + r.map(function (f, i) { return (f.querySelector(".vkd-navn") || {}).textContent + " " + it[i]; }).join(" / ") + ")");
        if (Math.max.apply(null, nt) - Math.min.apply(null, nt) > 1) fejl.push(hvor + ": navnene starter forskellige steder i samme række (" + nt.join("/") + ")"); });
      var gr = fl[0] && fl[0].parentElement; if (gr && getComputedStyle(gr).columnGap !== ref.gap) fejl.push(hvor + ": luften mellem fliserne er " + getComputedStyle(gr).columnGap + " — Værktøjskassen har " + ref.gap);
      fl.forEach(function (f, i) { var q = f.getBoundingClientRect(), c = getComputedStyle(f), t = nv[i], ik = f.querySelector(".vkd-ik"), ic = ik && getComputedStyle(ik), n = f.querySelector(".vkd-navn"), nc = n && getComputedStyle(n), laast = f.classList.contains("vkd-laast");
        if (Math.abs(q.width - ref.w) > 1 || Math.abs(q.height - ref.h) > 1) fejl.push(hvor + ": »" + t + "« er " + Math.round(q.width) + "x" + Math.round(q.height) + " — Værktøjskassens flise er " + ref.w + "x" + ref.h);
        if (c.borderTopLeftRadius !== ref.r) fejl.push(hvor + ": »" + t + "« har hjørne " + c.borderTopLeftRadius + " — Værktøjskassen har " + ref.r);
        /* GRÅLÅSEN 23/12 kl. 13.10 (»GRÅ RAMME OM FLISERNE IGEN: 1 PX #DEDEDE OG TYDELIG SKYGGE«) vælter HVIDRAMME 17/12: hver flise har 1 px #DEDEDE hele vejen rundt og tydelig skygge */
        ["Top", "Right", "Bottom", "Left"].forEach(function (k) { if (c["border" + k + "Width"] !== "1px" || c["border" + k + "Color"] !== "rgb(222, 222, 222)") fejl.push(hvor + ": »" + t + "« har ikke 1 px grå ramme #DEDEDE (" + k + ": " + c["border" + k + "Width"] + " " + c["border" + k + "Color"] + ") — GRÅLÅSEN 23/12"); });
        if (c.boxShadow === "none") fejl.push(hvor + ": »" + t + "« har ingen skygge — GRÅLÅSEN 23/12");
        if (!/28px 56px/.test(c.boxShadow) || !/10px 24px/.test(c.boxShadow)) fejl.push(hvor + ": »" + t + "« har ikke den låste dybe skygge");
        if (c.backgroundColor !== "rgb(255, 255, 255)") fejl.push(hvor + ": »" + t + "« er ikke hvid");
        var ikS = ik ? Math.round(ik.getBoundingClientRect().width) + "/" + ic.borderTopLeftRadius + "/" + ic.backgroundColor + "/" + ic.borderTopWidth + " " + ic.borderTopColor + "/" + ic.color : "væk";
        if (ikS !== ref.ik) fejl.push(hvor + ": ikonboksen ved »" + t + "« er " + ikS + " — Værktøjskassen har " + ref.ik);
        var sv = ik && ik.querySelector("svg"), sw = sv ? Math.round(sv.getBoundingClientRect().width) : 0; if (sw !== ref.svg && !(laast && sw === 26)) fejl.push(hvor + ": ikonet ved »" + t + "« er " + sw + " px — Værktøjskassen har " + ref.svg);
        if (sv) [].forEach.call(sv.querySelectorAll("path,circle,rect,line,polyline,polygon,ellipse"), function (x) { if (getComputedStyle(x).fill !== "none") fejl.push(hvor + ": ikonet ved »" + t + "« har fyld — husets ikoner er streg"); });
        var nS = nc ? nc.fontFamily.split(",")[0] + " " + nc.fontWeight + " " + nc.fontSize + " " + nc.color : "væk"; if (!laast && nS !== ref.navn) fejl.push(hvor + ": navnet »" + t + "« er " + nS + " — Værktøjskassen har " + ref.navn);
        var u0 = f.querySelector(".vkd-under"); if (laast && (!u0 || !synlig(u0) || !/^Låses op i modul \d+$/.test(u0.textContent))) fejl.push(hvor + ": den låste flise »" + t + "« viser ikke »Låses op i modul N«");
        if (u0) { var m = /modul (\d+)/.exec(u0.textContent); if (m && !ygtModulLaast(String(+m[1] + 1))) fejl.push(hvor + ": »" + u0.textContent + "« vises, selv om kunden allerede er i modul " + m[1]); }
        if (q.left < 0 || q.right > W + 0.5) fejl.push(hvor + ": »" + t + "« går ud over skærmen");
        [f].concat([].slice.call(f.querySelectorAll("*"))).forEach(function (x) { var st = getComputedStyle(x); ["color", "backgroundColor", "borderTopColor"].forEach(function (k) { var v = st[k]; if (!v || /rgba\(0, 0, 0, 0\)|transparent/.test(v) || (k === "borderTopColor" && parseFloat(st.borderTopWidth) === 0)) return; if (MANUAL.indexOf(v) < 0 && v !== "rgb(244, 247, 250)") fejl.push(hvor + ": »" + t + "« har en farve uden for manualen: " + k + " " + v); }); });
      });
    };
    /* VÆRKTØJSKASSEN SOM LIVE: samme indhold som med kontakten slukket — kun gitteret med Mine noter/Shinebarometer/Energibank er væk hos kursuskunden (de står nu i Min notesbog og Mine redskaber) */
    var vkTjek = async function (hvor) {
      var k = MINE_REDSKABER; MINE_REDSKABER = false; try { await renderVaerktoej(); } catch (e) {} var live = document.getElementById("vkList").innerHTML; MINE_REDSKABER = k;
      try { mredGuidesAabn(); } catch (e) {} await V(700); try { await renderVaerktoej(); } catch (e) {} await V(200);
      var nu = document.getElementById("vkList").innerHTML, tmp = document.createElement("div"); tmp.innerHTML = live;
      var g0 = tmp.firstElementChild; if (CURRENT_DEF && CURRENT_DEF.type === "kursus") { if (g0 && g0.classList.contains("vkd-grid")) g0.remove(); else fejl.push(hvor + ": prøven fandt ikke Værktøjskassens gitter i live-udgaven"); }
      var forv = tmp.innerHTML;
      if (nu.replace(/\s+/g, " ") !== forv.replace(/\s+/g, " ")) { var i = 0; while (i < nu.length && nu[i] === forv[i]) i++; fejl.push(hvor + ": Værktøjskassen er ikke som live (første forskel ved tegn " + i + ": »" + nu.slice(i, i + 60) + "« mod »" + forv.slice(i, i + 60) + "«)"); }
      if (document.querySelector("#vkList .mred")) fejl.push(hvor + ": Værktøjskassen er tegnet som en del af Mine redskaber");
    };
    /* MENUEN: Min notesbog, Mine redskaber og Værktøjskassen er tre egne punkter, ingen grupper */
    var menuTjek = async function (hvor) {
      if (bred) { var ord = [].map.call(document.querySelectorAll("#sideNav > .sn-item"), function (b) { return b.getAttribute("data-k"); }), i27 = ord.indexOf("d27");
        if (i27 < 0 || ord[i27 + 1] !== "dmr" || ord[i27 + 2] !== "d6") fejl.push(hvor + ": sidemenuen står ikke Min notesbog · Mine redskaber · Værktøjskassen (" + ord.join(",") + ")");
        if (document.querySelector(((typeof MRED_MENU !== "undefined" && MRED_MENU) ? '' : '#sideNav [data-k="dmr"] .sn-vk-pil, ') + '#sideNav [data-k^="dmr-"], #sideNav #snVaerktoejUnder')) fejl.push(hvor + ": Mine redskaber er stadig en gruppe med underpunkter");
        var d6 = snK("d6"); if (d6 && !/mredGuidesAabn/.test(d6.getAttribute("onclick") || "")) fejl.push(hvor + ": Værktøjskassen i menuen åbner ikke Værktøjskassen");
        return; }
      /* BUNDMENUEN ER PRÆCIS SOM LIVE (Le Chefs beslutning 15/12): punkter, ikoner og navne — sammenlignet med kontakten slukket */
      /* 17/12 (3817 rød hos GitHub, samme tekst på begge sider): menuen kan blive bygget færdig lidt efter. Sammenligningen gentages, til menuen er færdig (højst 6 gange, 400 ms imellem). Tjekket er det samme: den viste menu skal være præcis som live; fejlteksten viser nu første forskel. */
      var nuBn = "", liveBn = "", nuT = "", liveT = "";
      for (var bnF = 0; bnF < 6; bnF++) {
      if (bnF) await V(400);
      nuBn = document.getElementById("bottomNav").innerHTML; nuT = bnTekst().join(" · ");
      MINE_REDSKABER = false; buildBottomNav(CURRENT_DEF); liveBn = document.getElementById("bottomNav").innerHTML; liveT = bnTekst().join(" · "); MINE_REDSKABER = true; buildBottomNav(CURRENT_DEF); try { buildSideNav(CURRENT_DEF); } catch (e) {} await V(200);
      if (nuBn === liveBn) break; }
      if (nuBn !== liveBn) { var bnJ = 0; while (bnJ < nuBn.length && nuBn[bnJ] === liveBn[bnJ]) bnJ++; fejl.push(hvor + ": bundmenuen er ikke som live (" + nuT + " mod live " + liveT + "; første forskel ved tegn " + bnJ + ": »" + nuBn.slice(Math.max(0, bnJ - 40), bnJ + 60) + "« mod »" + liveBn.slice(Math.max(0, bnJ - 40), bnJ + 60) + "«)"); }
      var bnT = bnTekst(), mere = bnT.indexOf("Mere") > -1, buT = [];
      if (!mere && bnT.indexOf("Værktøjskassen") < 0) fejl.push(hvor + ": Værktøjskassen står ikke i bundmenuen som live (" + bnT.join(" · ") + ")");
      if (mere) { toggleBurger(); await V(300); buT = [].filter.call(document.querySelectorAll("#burgerItems .burger-item"), synlig).map(function (b) { return b.textContent.trim(); }); toggleBurger(); await V(200);
        var MM2 = (typeof MRED_MENU !== "undefined" && MRED_MENU), buU = MM2 ? buT.filter(function (x) { return ["Energi", "Strategi", "Resultat"].indexOf(x) < 0; }) : buT, iN = buU.indexOf("Min notesbog"); if (MM2) { var iR = buT.indexOf("Mine redskaber"); if (iR < 0 || buT.slice(iR + 1, iR + 4).join("|") !== "Energi|Strategi|Resultat") fejl.push(hvor + ": Mere har ikke Energi · Strategi · Resultat lige under Mine redskaber (" + buT.join(" · ") + ")"); }   /* MREDMENU, Idas klik 17/12 */
        if (iN < 0 || buU[iN + 1] !== "Mine redskaber" || buU[iN + 2] !== "Værktøjskassen") fejl.push(hvor + ": Mere står ikke Min notesbog · Mine redskaber · Værktøjskassen (" + buT.join(" · ") + ")"); }
      else {
        try { minProfilAaben(); } catch (e) {} await V(900);
        var pr = [].filter.call(document.querySelectorAll(".prof-k-mere .prof-rk"), synlig).map(function (r) { return r.textContent.trim(); });
        if (pr[0] !== "Min notesbog" || pr[1] !== "Mine redskaber") fejl.push(hvor + ": Min notesbog · Mine redskaber står ikke øverst i Mere på Profil (" + pr.join(" · ") + ")");
        if (pr.indexOf("Værktøjskassen") > -1) fejl.push(hvor + ": Værktøjskassen står på Profil — den står i bundmenuen");
        var mr = [].find.call(document.querySelectorAll(".prof-k-mere .prof-rk"), function (r) { return synlig(r) && r.textContent.trim() === "Mine redskaber"; });
        if (mr) { mr.click(); await vent(aaben, 5000); await V(300); if (!aaben()) fejl.push(hvor + ": »Mine redskaber« på Profil åbner ikke siden"); }
      }
      /* Værktøjskassen i bundmenuen åbner Værktøjskassen, også lige efter Mine redskaber */
      var vkB = [].find.call(document.querySelectorAll("#bottomNav .bn-item"), function (b) { return b.innerText.trim() === "Værktøjskassen"; });
      if (vkB) { mredAabn(); await V(500); vkB.click(); await V(800); if (document.querySelector("#vkList .mred") || !/Sådan skriver du gode noter/.test((document.getElementById("vkList") || {}).innerText || "")) fejl.push(hvor + ": Værktøjskassen i bundmenuen åbner ikke Værktøjskassen"); }
    };
    var kunde = async function (hvor) {
      buildBottomNav(CURRENT_DEF); try { buildSideNav(CURRENT_DEF); } catch (e) {} await V(300);
      await menuTjek(hvor);
      mredAabn(); await vent(aaben, 6000); await V(500); await sideTjek(hvor);
      await vkTjek(hvor);
    };
    await kunde("modul 2");
    var en = document.querySelector("#vkList .mred"); mredAabn(); await vent(aaben, 6000); await V(400);
    var bdR = [].find.call(document.querySelectorAll("#vkList .mred .vkd-flise"), function (r) { return /Bullshit/.test(r.textContent); });
    if (bdR && bdR.classList.contains("vkd-laast")) fejl.push("Bullshit detektoren står som låst for en kunde i modul 2");
    if (bdR) { var kald = "", gV = window.visLektion, gO = window.lksOevAabn; window.visLektion = function (id) { kald = "lektion " + id; }; window.lksOevAabn = function (id) { kald = "opgave " + id; };
      try { bdR.click(); } finally { window.visLektion = gV; window.lksOevAabn = gO; }
      /* MREDFLISE (Ida 17/12, HASTER: flisen åbner ALTID sit redskab, også før opgaven er lavet) — vender kravet fra 15/12 (»åbner opgaven, når den ikke er lavet«) */
      if (kald || MRED_SIDE !== "bullshit") fejl.push("Bullshit detektoren åbner ikke sit redskab, når opgaven ikke er lavet (" + (kald || ("side " + MRED_SIDE)) + ")"); }
    /* Kontoudtoget: kun læsning, kundens farver, overskriften over flisen, »Lav et nyt kontoudtog« åbner opgaven */
    mredKtAabn(); await V(700);
    if (typeof ktredTil === "function" && ktredTil()) {   /* KTRED TÆNDT (Idas klik »Ja, læg det ud« 17/12, via Le Chef): Kontoudtoget er redskabet — »Ny dag« øverst som eneste røde knap, én dag i 2.3's kalender
         med kundens farver, »Tidligere kontoudtog« med de andre dage; et tryk åbner dagen. Den fulde spærre er probe-ktred.js; her holdes kundens data og knappen fast. */
      var fl = function () { return [].map.call(document.querySelectorAll("#vkList .ktred .kok-fl[data-id]"), function (p) { return p.textContent.trim() + "=" + getComputedStyle(p).backgroundColor; }); };
      if (fl().indexOf("Indkøb=rgb(245, 184, 0)") < 0) fejl.push("Kontoudtoget viser ikke den nyeste dag med kundens farve (" + fl().join(", ") + ")");
      var roed = [].filter.call(document.querySelectorAll("#vkList .ktred button"), function (b) { return !b.closest(".kok-fl") && b.getClientRects().length && getComputedStyle(b).backgroundColor === "rgb(252, 36, 4)"; });
      if (roed.length !== 1 || roed[0].textContent.trim() !== "Ny dag") fejl.push("»Ny dag« er ikke den eneste røde knap (" + roed.map(function (b) { return b.textContent.trim(); }).join(" · ") + ")");
      else { if (!bred && Math.abs(roed[0].getBoundingClientRect().width - roed[0].parentElement.getBoundingClientRect().width) > 1) fejl.push("telefonen: »Ny dag« er ikke fuld bredde"); if (getComputedStyle(roed[0]).color !== "rgb(255, 255, 255)") fejl.push("»Ny dag« har ikke hvid tekst"); }
      var td = [].find.call(document.querySelectorAll("#vkList .ktred-dato"), function (b) { return b.textContent.trim() === rdDagNavn(dg[0]); });
      if (!td) fejl.push("»Tidligere kontoudtog« viser ikke den første dag");
      else { td.click(); await V(500); var f2 = fl(); if (f2.indexOf("Gåtur med hunden=rgb(0, 200, 83)") < 0 || f2.indexOf("Møde med banken=rgb(252, 36, 4)") < 0) fejl.push("et tryk i »Tidligere kontoudtog« viser ikke dagen med kundens farver (" + f2.join(", ") + ")"); }
      try { showTab(3); } catch (e) {}
    } else {
      var poster = [].map.call(document.querySelectorAll("#vkList .mred-kt .rd-post"), function (p) { return p.textContent + "=" + getComputedStyle(p).backgroundColor; });
      if (poster.indexOf("Gåtur med hunden=rgb(0, 200, 83)") < 0 || poster.indexOf("Møde med banken=rgb(252, 36, 4)") < 0 || poster.indexOf("Indkøb=rgb(245, 184, 0)") < 0) fejl.push("Kontoudtoget viser ikke kundens poster i deres farver (" + poster.join(", ") + ")");
      [].forEach.call(document.querySelectorAll("#vkList .mred-kt .hf-dh"), function (h) { if (h.closest(".mred-ktfl")) fejl.push("Kontoudtoget: »" + h.textContent + "« står inde i flisen"); });
      if (document.querySelector("#vkList .mred-kt textarea, #vkList .mred-kt input")) fejl.push("Kontoudtoget kan skrives i (det skal kun læses)");
      var ny = [].find.call(document.querySelectorAll("#vkList .mred-kt button"), function (b) { return b.textContent.trim() === "Lav et nyt kontoudtog"; });
      if (!ny) fejl.push("knappen »Lav et nyt kontoudtog« mangler");
      else { if (!bred && Math.abs(ny.getBoundingClientRect().width - ny.parentElement.getBoundingClientRect().width) > 1) fejl.push("telefonen: »Lav et nyt kontoudtog« er ikke fuld bredde");
        if (getComputedStyle(ny).backgroundColor !== "rgb(252, 36, 4)" || getComputedStyle(ny).color !== "rgb(255, 255, 255)") fejl.push("»Lav et nyt kontoudtog« er ikke den røde knap med hvid tekst");
        ny.click(); await vent(function () { return document.getElementById("lekOevPlads"); }, 6000); if (!document.getElementById("lekOevPlads")) fejl.push("»Lav et nyt kontoudtog« åbner ikke opgaven"); try { LEK_OEV = null; lukLektion(); } catch (e) {} }
    }
    var navn6 = (function () { try { MRED_SIDE = "kontoudtog"; return mredSideNavn(); } catch (e) { return ""; } })(); if (navn6 !== "Kontoudtoget") fejl.push("siden hedder ikke Kontoudtoget");
    try { MRED_SIDE = "redskaber"; } catch (e) {}
    /* rundvisningen peger på et menupunkt, der findes */
    /* TELEFONEN MED PROFIL I BUNDMENUEN (Le Chef 16/12, PRIORITET 1: »Hvert trin lyser præcis det op, det taler om«): Mine redskaber ligger på Profil, så trinnet hedder »Profil«, lyser Profil op og siger, at Mine redskaber ligger dér */
    try { var stA = turFlStopsByg(); var st = stA.find(function (x) { return x.t === "Mine redskaber"; }) || stA.find(function (x) { return x.tlfProfil && /Mine redskaber/.test(x.x) && x.t === "Profil"; }); if (!st) fejl.push("rundvisningen har ikke trinnet »Mine redskaber« (telefonen: »Profil«, der nævner Mine redskaber)");
      else if (!(st.m || []).some(function (sel) { try { return synlig(document.querySelector(sel)); } catch (x) { return false; } }) && !st.burger) fejl.push("rundvisningens trin »Mine redskaber« peger ikke på et menupunkt, der findes"); } catch (e) {}
    if (MB_NAVNE[27] !== "Mine noter") fejl.push("navnet på skærm 27 er ændret for alle");

    /* ---- DEL 3 · kunden i modul 7: bundmenuen har »Mere« ---- */
    try { if (document.getElementById("burgerMenu").classList.contains("open")) toggleBurger(); } catch (e) {}
    var d7 = new Date(datoDK()); d7.setDate(d7.getDate() - 45); YGT_START = d7.toISOString().slice(0, 10);
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { var mn = +String(l.id).split("-")[0]; if (mn >= 1 && mn <= 8) KURSUS_SET[l.id] = true; }); });
    DRIVE_LINK = ""; try { localStorage.removeItem("drivelink_" + (currentKode || "X")); } catch (e) {}
    if (ygtModul8Laast()) { buildBottomNav(CURRENT_DEF); } if (ygtModul8Laast()) fejl.push("modul 7: prøvekunden kom ikke ind i modul 7 (modul 8 i basen er låst)");
    await kunde("modul 7");

    /* ---- DEL 4 · SoMe-kunder med forløb, Content Planner og »Alt åbent« ----
       KUN YOU GOT THIS (REN FEJL, Ida 22/12: »min kunde Acorns som er I GOT YOU kan se min notesbog og mine redskaber?! Det skal KUN være you got this kunder!!!«) — VÆLTER 15/12 (alle forløbskunder):
       SoMe med forløb og Content Planner må IKKE have kontakten eller punkterne; de har menuen fra før 15/12. Kun »kursus med Alt åbent« (YOU GOT THIS) måles som før. Spærre for resten: MREDKUNYGT. */
    var ikkeYgt = [{ navn: "SoMe med forløb", def: { type: "forloeb", forloeb: "WE GOT THIS", alt_aabent: true } }, { navn: "Content Planner", def: { type: "contentplanner", pakke: "contentplanner", alt_aabent: true } }];
    for (var iy = 0; iy < ikkeYgt.length; iy++) { var KI = ikkeYgt[iy];
      CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { lektion_adgang: null }, KI.def); window.ygtAltAabent = function () { return true; };
      if (mredTaendt(CURRENT_DEF)) fejl.push(KI.navn + ": kontakten gælder kunden, men Min notesbog og Mine redskaber er KUN for YOU GOT THIS (Ida 22/12)");
      try { buildSideNav(CURRENT_DEF); } catch (e) {}
      var ny = [].filter.call(document.querySelectorAll("#sideNav .sn-item"), function (b) { return /^(Min notesbog|Mine redskaber)$/.test(((b.querySelector(".sn-tekst") || b).textContent || "").trim()); });
      if (ny.length) fejl.push(KI.navn + ": sidemenuen har Min notesbog/Mine redskaber");
    }
    var someKunder = [{ navn: "kursus med Alt åbent", def: { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true } }];
    for (var sk = 0; sk < someKunder.length; sk++) { var K = someKunder[sk];
      try { if (document.getElementById("burgerMenu").classList.contains("open")) toggleBurger(); } catch (e) {}
      CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { lektion_adgang: null }, K.def); window.ygtAltAabent = function () { return true; };
      if (!mredTaendt(CURRENT_DEF)) { fejl.push(K.navn + ": kontakten gælder ikke kunden"); continue; }
      await kunde(K.navn);
      var gammel = [].filter.call(document.querySelectorAll("#sideNav button"), function (b) { return /^(Mine noter|Lektionerne|Google Drive-mappen)$/.test(b.textContent.trim()); }).map(function (b) { return b.textContent.trim(); });
      if (gammel.length) fejl.push(K.navn + ": sidemenuen har stadig den gamle Værktøjskasses punkter (" + gammel.join(" · ") + ")");
      mredAabn(); await vent(aaben, 6000); await V(300);
      if (document.querySelector("#vkList .mred .vkd-laast")) fejl.push(K.navn + ": en flise står låst, selv om alt er åbent");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { MINE_REDSKABER = KONTAKT; }
  if (!KONTAKT) fejl.push("kontakten MINE_REDSKABER er slukket i koden — Ida klikkede »Ja, læg det ud« 15/12, den skal stå tændt");
  fejl.forEach(function (f) { console.log("SELE MINEREDSKABER FEJL " + W + ": " + f); });
  console.log("SELE MINEREDSKABER " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + W);
})();
