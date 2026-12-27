/* MANUSSKRIV (Ida 27/12 kl. ca. 11.15, ordret: »Jeg vil også rigtig gerne have, at man inde på modulet kan tilføje idéer til manus. Både inde på modulet, men også bare på produktet.«).
   Studio › YOU GOT THIS › Modul 9 og produktets side, med kontakten MANUSIDEER_TAENDT tændt i målekopien:
   ét skrivefelt øverst i »Idéer til manus« (husets sendefelt, grå mikrofon, ↵) i sin egen flise; hvor idéen hører til vælges med husets lille rullemenu i feltets højre side
   (.hf-ddw .hjt-dag-ddw som »I dag ⌄« ved To-do, Ida 26/12: »de chips skal være drop down«), forvalgt »Modulet« på modulsiden; produktsiden gemmer på produktet.
   Enter gemmer: idéen står straks øverst i sin gruppe med datoen i husets format, og listen, der gemmes, har alle de idéer, der lå der før, urørte (fletningen pr. id).
   Grupperne »Modulet« og »Produktet« (under »Modulet«) vises; hver idé i sin flise med 1 px #DEDEDE og den låste skygge; på telefonen sletter swipe, og sletningen huskes i manus_ideer_fjernet.
   Intet går ud over kanten, intet »…«. Intet skrives i basen (vaneRow og vaneGemRow er erstattet af en hukommelse i prøven). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(2500);
  try { dagensKortLuk(); } catch (e) {}
  var W = innerWidth, fejl = [], N = 0, ok = function (b, t) { N++; if (!b) fejl.push(t); };
  try {
    ok(typeof MANUSIDEER_TAENDT !== "undefined" && MANUSIDEER_TAENDT === false, "kontakten MANUSIDEER_TAENDT findes ikke eller er ikke slukket i udgaven (" + (typeof MANUSIDEER_TAENDT === "undefined" ? "mangler" : MANUSIDEER_TAENDT) + ")");
    try { MANUSIDEER_TAENDT = true; } catch (e) {}
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) window.webkitSpeechRecognition = function () {};   /* Chrome har talegenkendelsen; den hovedløse målebrowser ikke altid */
    KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
    /* basen i prøven: tre idéer, der lå der før, plus én fra en anden fane (skal flettes ind, aldrig tabes) */
    var M = "Modul 9", MK = "Modul 9 · En struktur der dur";
    var GAMLE = [
      { id: "mi1766226000001", t: "Sæt på forstyr ikke", dato: "2026-12-20", kursus: "YOU GOT THIS", produkt: "yougotthis", lekModul: M, lek: "", lekNavn: "" },
      { id: "mi1766226000002", t: "Fokusvejrtrækning. Fokus højre – kreativitet venstre", dato: "2026-12-20", kursus: "YOU GOT THIS", produkt: "yougotthis", lekModul: M, lek: "", lekNavn: "" },
      { id: "mi1766226000003", t: "Aktiver klokker på profiler", dato: "2026-12-20", kursus: "YOU GOT THIS", produkt: "yougotthis", lekModul: M, lek: "", lekNavn: "" }
    ];
    var ANDEN = { id: "mi1766226009999", t: "Idé fra en anden fane", dato: "2026-12-19", kursus: "YOU GOT THIS", produkt: "yougotthis", lekModul: "Modul 4", lek: "", lekNavn: "" };
    var BASE = { manus_ideer: JSON.parse(JSON.stringify(GAMLE.concat([ANDEN]))), manus_ideer_fjernet: [] }, GEMT = [];
    vaneRow = async function (sk) { (window.VANE_LAEST = window.VANE_LAEST || {})[sk] = true; return BASE[sk] ? JSON.parse(JSON.stringify(BASE[sk])) : null; };
    vaneGemRow = async function (sk, svar) { BASE[sk] = JSON.parse(JSON.stringify(svar)); GEMT.push(sk); return true; };
    try { visDashSide("klip"); } catch (e) {}
    await V(1500);
    klipHent = async function () {}; lekSkjultHent = async function () {}; lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
    KLIP_OPGAVER = [{ id: "ms1", titel: "9.1 · En struktur der dur", modul: MK, status: "Manus ikke godkendt", sort_nr: 1, manus_tekst: "Hej.", beskrivelse: "", video_link: "" }];
    KLIP_HAR_SORT = true; LEK_PUB = {}; LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
    MODUL_TITLER = { "Modul 9": "En struktur der dur" }; MODUL_EKSTRA = []; MODUL_PRODUKT = { "Modul 9": "yougotthis" };
    PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }]; PROD_LEK = []; PROD_KOBL = new Set();
    MANUS_IDEER = JSON.parse(JSON.stringify(GAMLE)); MANUS_IDEER_HENTET = false;   /* listen er IKKE hentet i fanen: gem skal hente og flette først */
    BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler";
    var syn = function (e) { if (!e || !e.getClientRects().length) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
    var felter = function () { return [].filter.call(document.querySelectorAll("#klipPageList .mi-skriv"), syn); };
    var afsnit = function () { return [].filter.call(document.querySelectorAll("#klipPageList .mi-skriv-afsnit"), syn)[0]; };
    var tekster = function (a) { return [].map.call(a.querySelectorAll(".bs3-fl:not(.mi-skriv) .bs3-n"), function (e) { return e.textContent.trim(); }); };
    var etiketter = function (a) { return [].map.call(a.querySelectorAll(".bs3-mi-lek"), function (e) { return e.textContent.trim(); }); };
    var enter = function (f, t) { f.focus(); f.value = t; f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); };
    var kanter = function (a, hvor) {
      [].forEach.call(a.querySelectorAll(".bs3-fl"), function (e) {
        if (!syn(e)) return; var cs = getComputedStyle(e);
        ok(cs.borderTopWidth === "1px" && /222, 222, 222/.test(cs.borderTopColor), hvor + ": flisen »" + e.textContent.trim().slice(0, 24) + "« har ikke 1 px #DEDEDE (" + cs.borderTopWidth + " " + cs.borderTopColor + ")");
        ok(/28px 56px/.test(cs.boxShadow), hvor + ": flisen »" + e.textContent.trim().slice(0, 24) + "« har ikke den låste skygge (" + cs.boxShadow.slice(0, 60) + ")");
      });
      [].forEach.call(a.querySelectorAll("*"), function (e) {
        if (!syn(e)) return; var r = e.getBoundingClientRect();
        ok(r.left >= -0.5 && r.right <= W + 0.5, "OVERKANT " + hvor + ": »" + (e.className || e.tagName) + "« går ud over skærmen (" + Math.round(r.left) + "–" + Math.round(r.right) + ")");
        if (e.children.length === 0 && e.textContent.trim()) { ok(e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline", hvor + ": »" + e.textContent.trim().slice(0, 30) + "« er skåret over"); }
      });
      ok(a.innerText.indexOf("…") < 0, hvor + ": der står »…« i afsnittet");
    };
    var feltDele = function (box, hvor, medRul) {
      var f = box.querySelector("input.sendfelt-felt, textarea.sendfelt-felt"), mik = box.querySelector(".brief-mik"), knap = box.querySelector(".sendfelt-knap"), rul = box.querySelector(".hf-ddw.hjt-dag-ddw");
      ok(!!f, hvor + ": skrivefeltet (husets sendefelt) mangler");
      ok(!!mik && syn(mik), hvor + ": den grå mikrofon mangler i feltet");
      var sf = f && f.closest(".sendfelt"), efter = sf ? getComputedStyle(sf, "::after") : null;
      var enterTegn = W >= 900 ? (!!efter && /svg/.test(efter.backgroundImage) && (!knap || !syn(knap))) : (!!knap && syn(knap));   /* ↵ i gråt på computeren (::after), pil-cirklen kun under 900 (låst 21/9) */
      ok(!!sf && syn(sf), hvor + ": skrivefeltet står ikke synligt på siden (lånt af plusset?)");
      ok(enterTegn, hvor + ": " + (W >= 900 ? "↵-tegnet i gråt mangler i feltet" : "pil-knappen mangler i feltet"));
      if (medRul) {
        ok(!!rul && syn(rul) && !!rul.querySelector("button.hf-dd") && rul.querySelectorAll(".hf-rul .hf-rul-v").length === 2, hvor + ": valget er ikke husets lille rullemenu (.hf-ddw.hjt-dag-ddw med to valg)");
        ok(box.querySelectorAll(".ark-chip").length === 0, hvor + ": valget står som chips (skal være rullemenu, Ida 26/12)");
      }
      if (f && mik && sf) {
        var rf = f.getBoundingClientRect(), rs = sf.getBoundingClientRect();
        var enterR = W >= 900 ? { left: rs.right - 30, right: rs.right - 14, top: rs.top + rs.height / 2 - 8, bottom: rs.top + rs.height / 2 + 8 } : knap.getBoundingClientRect();
        var dele = [mik.getBoundingClientRect(), enterR].concat(rul ? [rul.querySelector(".hf-dd").getBoundingClientRect()] : []);
        dele.forEach(function (r) { ok(r.left >= rf.left - 0.5 && r.right <= rf.right + 0.5 && r.top >= rf.top - 0.5 && r.bottom <= rf.bottom + 0.5, hvor + ": mikrofon, ↵ eller rullemenu står uden for feltet"); });
        for (var i = 0; i < dele.length; i++) for (var j = i + 1; j < dele.length; j++) ok(dele[i].right <= dele[j].left + 0.5 || dele[j].right <= dele[i].left + 0.5, hvor + ": mikrofon, ↵ og rullemenu ligger oven i hinanden");
        var pr = parseFloat(getComputedStyle(f).paddingRight); ok(rf.right - pr <= Math.min.apply(null, dele.map(function (r) { return r.left; })) + 0.5, hvor + ": teksten i feltet kan løbe ind under mikrofonen eller rullemenuen");
      }
      return f;
    };

    /* 1 · modulsiden */
    bf3ModulAabn(M); await V(1500); renderKlipperum(); await V(700);
    var a = afsnit();
    ok(!!a, "modulsiden: afsnittet »Idéer til manus« med feltet blev ikke tegnet");
    if (a) {
      ok(felter().length === 1, "modulsiden: skrivefeltet står " + felter().length + " gange (skal være 1)");
      var box = felter()[0], f = box && feltDele(box, "modulsiden", true);
      var ovs = a.querySelector(".bs3-ver"); ok(!!ovs && /Idéer til manus/.test(ovs.textContent) && !!box && (ovs.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING) && a.querySelector(".bs3-fl") === box, "modulsiden: feltet står ikke øverst i »Idéer til manus«");
      var dd = box && box.querySelector(".hjt-dag-ddw .hf-dd span"); ok(!!dd && dd.textContent.trim() === "Modulet" && box.dataset.hvor === "modul", "modulsiden: rullemenuen er ikke forvalgt »Modulet« (" + (dd && dd.textContent) + ")");
      ok(JSON.stringify(etiketter(a)) === JSON.stringify(["Modulet"]) && tekster(a).join("|") === GAMLE.map(function (x) { return x.t; }).join("|"), "modulsiden: gruppen »Modulet« med de tre idéer fra 20/12 står ikke rigtigt (" + etiketter(a).join(",") + " / " + tekster(a).join(" | ") + ")");
      kanter(a, "modulsiden");
      /* 2 · Enter gemmer på modulet: øverst i »Modulet«, dato i husets format, intet tabt */
      if (f) {
        enter(f, "Pauser i kalenderen"); await V(900);
        a = afsnit(); var t1 = a ? tekster(a) : [];
        ok(t1[0] === "Pauser i kalenderen", "modulsiden: den nye idé står ikke øverst i »Modulet« efter Enter (" + t1.slice(0, 2).join(" | ") + ")");
        var fl1 = a && [].filter.call(a.querySelectorAll(".bs3-fl:not(.mi-skriv)"), function (e) { return /Pauser i kalenderen/.test(e.textContent); })[0];
        var forvent = dkDatoKort(datoDK()); ok(!!fl1 && !!fl1.querySelector(".bs3-s") && fl1.querySelector(".bs3-s").textContent.trim() === forvent, "modulsiden: datoen står ikke i husets format (" + (fl1 && fl1.querySelector(".bs3-s") ? fl1.querySelector(".bs3-s").textContent : "ingen") + ", forventet " + forvent + ")");
        var nf = felter()[0] && felter()[0].querySelector(".sendfelt-felt"); ok(!!nf && nf.value === "", "modulsiden: feltet er ikke tomt efter Enter");
        var B = BASE.manus_ideer || [];
        ok(GEMT.indexOf("manus_ideer") > -1 && B.length === 5 && B[0].t === "Pauser i kalenderen" && B[0].lekModul === M && B[0].produkt === "yougotthis" && !B[0].lek, "modulsiden: idéen blev ikke gemt på modulet (" + JSON.stringify(B[0] || null).slice(0, 120) + ", " + B.length + " i listen)");
        GAMLE.concat([ANDEN]).forEach(function (g) { var x = B.find(function (y) { return y.id === g.id; }); ok(!!x && JSON.stringify(x) === JSON.stringify(g), "GEM MÅ ALDRIG SLETTE: idéen »" + g.t + "« er ikke urørt i den gemte liste"); });
      }
      /* 3 · rullemenuen: »Produktet« → gruppen »Produktet« under »Modulet« */
      box = felter()[0]; var knapDd = box && box.querySelector(".hjt-dag-ddw .hf-dd");
      if (knapDd) {
        knapDd.click(); await V(200);
        var rul = box.querySelector(".hjt-dag-ddw .hf-rul"); ok(!!rul && rul.classList.contains("on") && syn(rul), "modulsiden: rullemenuen åbner ikke");
        if (rul) { var rr = rul.getBoundingClientRect(); ok(rr.left >= 0 && rr.right <= W + 0.5, "OVERKANT modulsiden: rullemenuen går ud over skærmen (" + Math.round(rr.left) + "–" + Math.round(rr.right) + ")"); }
        var vp = rul && rul.querySelector('.hf-rul-v[data-hvor="produkt"]'); if (vp) vp.click(); await V(200);
        ok(box.dataset.hvor === "produkt" && box.querySelector(".hjt-dag-ddw .hf-dd span").textContent.trim() === "Produktet", "modulsiden: valget »Produktet« i rullemenuen slog ikke igennem");
        enter(box.querySelector(".sendfelt-felt"), "Idé til hele forløbet"); await V(900);
        a = afsnit(); var et = a ? etiketter(a) : [];
        ok(et[0] === "Modulet" && et[1] === "Produktet", "modulsiden: grupperne står ikke »Modulet« og så »Produktet« (" + et.join(", ") + ")");
        var B2 = BASE.manus_ideer || [], p0 = B2[0] || {};
        ok(p0.t === "Idé til hele forløbet" && p0.produkt === "yougotthis" && !p0.lekModul && !p0.lek, "modulsiden: idéen på produktet blev ikke gemt uden modul (" + JSON.stringify(p0).slice(0, 120) + ")");
        var pl = a && [].filter.call(a.children, function (e) { return syn(e); }), ip = pl ? pl.findIndex(function (e) { return e.textContent.trim() === "Produktet"; }) : -1;
        ok(ip > -1 && pl[ip + 1] && /Idé til hele forløbet/.test(pl[ip + 1].textContent), "modulsiden: den nye idé står ikke øverst i gruppen »Produktet«");
        ok(B2.length === 6 && GAMLE.concat([ANDEN]).every(function (g) { return B2.some(function (y) { return JSON.stringify(y) === JSON.stringify(g); }); }), "GEM MÅ ALDRIG SLETTE: efter andet gem mangler en af de gamle idéer (" + B2.length + ")");
        ok(felter()[0] && felter()[0].dataset.hvor === "produkt", "modulsiden: valget »Produktet« blev ikke husket efter gem");
        kanter(afsnit(), "modulsiden efter gem");
      }
      /* 4 · swipe-slet på telefonen husker sletningen */
      if (W < 1000) {
        a = afsnit(); var sw = a && [].filter.call(a.querySelectorAll(".bs3-swipe"), function (e) { return /Aktiver klokker/.test(e.textContent); })[0];
        ok(!!sw && !!sw.querySelector(".bs3-swipe-slet") && !!sw.querySelector("[data-slet]"), "telefonen: idéen kan ikke slettes med swipe (ingen .bs3-swipe)");
        if (sw) { sw.querySelector(".bs3-swipe-slet").click(); await V(1400); }
        ok((BASE.manus_ideer_fjernet || []).indexOf("mi1766226000003") > -1, "telefonen: sletningen blev ikke husket i manus_ideer_fjernet (" + JSON.stringify(BASE.manus_ideer_fjernet) + ")");
        ok(!(BASE.manus_ideer || []).some(function (x) { return x.id === "mi1766226000003"; }) && tekster(afsnit()).indexOf("Aktiver klokker på profiler") < 0, "telefonen: den slettede idé står stadig");
        ok(["mi1766226000001", "mi1766226000002", ANDEN.id].every(function (id) { return (BASE.manus_ideer || []).some(function (x) { return x.id === id; }); }), "telefonen: sletningen tog andre idéer med");
      }
    }
    /* 5 · produktets side */
    MI_SKRIV_HVOR = { side: "", v: "" };
    BF3_MODUL_AABEN = false; BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler"; renderKlipperum(); await V(900);
    var ap = afsnit();
    ok(!!ap && !!ap.closest(".bs3-prod-ideer"), "produktsiden: afsnittet »Idéer til manus« med feltet blev ikke tegnet");
    if (ap) {
      ok(felter().length === 1, "produktsiden: skrivefeltet står " + felter().length + " gange (skal være 1)");
      var bp = felter()[0], fp = bp && feltDele(bp, "produktsiden", false);
      ok(!!bp && bp.dataset.hvor === "produkt", "produktsiden: feltet er ikke forvalgt »Produktet«");
      ok(ap.querySelector(".bs3-fl") === bp, "produktsiden: feltet står ikke øverst i »Idéer til manus«");
      ok(tekster(ap)[0] === "Idé til hele forløbet" && tekster(ap).indexOf("Sæt på forstyr ikke") < 0, "produktsiden: produktets idéer står ikke rigtigt (" + tekster(ap).join(" | ") + ")");
      kanter(ap, "produktsiden");
      if (fp) {
        enter(fp, "Lyd og lys før optagelse"); await V(900);
        var B3 = BASE.manus_ideer || [];
        ok(B3[0] && B3[0].t === "Lyd og lys før optagelse" && B3[0].produkt === "yougotthis" && !B3[0].lekModul, "produktsiden: idéen blev ikke gemt på produktet");
        ok(tekster(afsnit())[0] === "Lyd og lys før optagelse", "produktsiden: den nye idé står ikke øverst");
        ok(["mi1766226000001", "mi1766226000002", ANDEN.id].every(function (id) { return B3.some(function (x) { return x.id === id; }); }), "GEM MÅ ALDRIG SLETTE: produktsidens gem tabte en idé");
      }
    }
    /* 5b · FOLDNING (Le Chef 27/12, MANUSIDEER r2): gruppen »Produktet« på modulsiden viser de 3 nyeste, resten bag »Vis alle N« (samme knap som »Vis alle 8« på Backstages Hjem: dbtn mq-tap bs3-lang lv-fb-mere);
       starter altid foldet; ved 3 eller færre intet link; efter tryk alle i samme rækkefølge; en ny idé til »Produktet« står øverst; produktsiden viser alle. Med 2, 3 og 30 produktidéer. */
    var prodGrp = function (a) { var ud = [], i = false; [].forEach.call(a.querySelectorAll(".bs3-mi-lek, .bs3-fl:not(.mi-skriv) .bs3-n"), function (e) { if (!syn(e)) return; if (e.classList.contains("bs3-mi-lek")) { i = e.textContent.trim() === "Produktet"; return; } if (i) ud.push(e.textContent.trim()); }); return ud; };
    var mereKn = function (a) { return [].filter.call(a.querySelectorAll("button.lv-fb-mere"), syn); };
    for (var ni = 0; ni < 3; ni++) {
      var n = [2, 3, 30][ni], hv = "foldning " + n + " produktidéer";
      var PR = []; for (var k = n; k >= 1; k--) PR.push({ id: "mi17662270" + String(k).padStart(5, "0"), t: "Produktidé nr. " + k, dato: "2026-12-21", kursus: "YOU GOT THIS", produkt: "yougotthis" });
      var forv = PR.map(function (x) { return x.t; });
      MANUS_IDEER = JSON.parse(JSON.stringify(PR.concat(GAMLE))); BASE.manus_ideer = JSON.parse(JSON.stringify(PR.concat(GAMLE))); BASE.manus_ideer_fjernet = []; MANUS_IDEER_HENTET = true;
      MI_SKRIV_HVOR = { side: "", v: "" };
      BF3_PROD_VALGT = "yougotthis"; bf3ModulAabn(M); await V(900); renderKlipperum(); await V(600);
      var af = afsnit(); ok(!!af, hv + ": modulsidens afsnit blev ikke tegnet"); if (!af) continue;
      var g0 = prodGrp(af);
      ok(g0.length === Math.min(n, 3), hv + ": modulsiden viser " + g0.length + " produktidéer før tryk (højst 3, forventet " + Math.min(n, 3) + ")");
      ok(g0.join("|") === forv.slice(0, 3).join("|"), hv + ": modulsiden viser ikke de 3 nyeste øverst (" + g0.join(" | ") + ")");
      var mk = mereKn(af);
      if (n > 3) {
        ok(mk.length === 1 && mk[0].textContent.trim() === "Vis alle " + n, hv + ": linket »Vis alle " + n + "« mangler eller har forkert tal (" + mk.map(function (b) { return b.textContent.trim(); }).join(",") + ")");
        ok(mk.length === 1 && ["dbtn", "mq-tap", "bs3-lang", "lv-fb-mere"].every(function (c) { return mk[0].classList.contains(c); }), hv + ": »Vis alle« er ikke samme knap som på Backstages Hjem (dbtn mq-tap bs3-lang lv-fb-mere)");
        if (mk[0]) { var lab = [].filter.call(af.querySelectorAll(".bs3-mi-lek"), function (e) { return e.textContent.trim() === "Produktet"; })[0]; ok(!!lab && (lab.compareDocumentPosition(mk[0]) & Node.DOCUMENT_POSITION_FOLLOWING), hv + ": »Vis alle« står ikke under gruppen »Produktet«");
          var rb = mk[0].getBoundingClientRect(); ok(rb.left >= -0.5 && rb.right <= W + 0.5, "OVERKANT " + hv + ": »Vis alle« går ud over skærmen");
          mk[0].click(); await V(600); af = afsnit(); var g1 = prodGrp(af);
          ok(g1.join("|") === forv.join("|"), hv + ": efter tryk står ikke alle " + n + " i samme rækkefølge (" + g1.length + ": " + g1.slice(0, 4).join(" | ") + ")");
          kanter(af, hv + " foldet ud");
          bf3ModulAabn(M); await V(700); renderKlipperum(); await V(500); af = afsnit();
          ok(prodGrp(af).length === 3 && mereKn(af).length === 1 && mereKn(af)[0].textContent.trim() === "Vis alle " + n, hv + ": modulsiden starter ikke foldet igen, når den åbnes på ny");
          /* ny idé til »Produktet« står øverst, stadig foldet */
          var bx = felter()[0], dk = bx && bx.querySelector(".hjt-dag-ddw .hf-dd");
          if (dk) { dk.click(); await V(200); var vpp = bx.querySelector('.hf-rul-v[data-hvor="produkt"]'); if (vpp) vpp.click(); await V(200);
            enter(bx.querySelector(".sendfelt-felt"), "Helt ny produktidé"); await V(1000); af = afsnit(); var g2 = prodGrp(af);
            ok(g2[0] === "Helt ny produktidé" && g2.length === 3, hv + ": den nye idé står ikke øverst i »Produktet« med 3 synlige (" + g2.join(" | ") + ")");
            ok(mereKn(af).length === 1 && mereKn(af)[0].textContent.trim() === "Vis alle " + (n + 1), hv + ": efter ny idé står der ikke »Vis alle " + (n + 1) + "« (" + mereKn(af).map(function (b) { return b.textContent.trim(); }).join(",") + ")");
          } else ok(false, hv + ": feltets rullemenu mangler");
        }
      } else {
        ok(mk.length === 0, hv + ": der står et »Vis alle«-link ved kun " + n + " produktidéer");
      }
      kanter(afsnit(), hv);
      /* produktsiden viser alle */
      MI_SKRIV_HVOR = { side: "", v: "" };
      BF3_MODUL_AABEN = false; BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler"; renderKlipperum(); await V(700);
      var app = afsnit(), pt = app ? tekster(app).filter(function (t) { return /^Produktidé nr\./.test(t); }) : [];
      ok(pt.join("|") === forv.join("|"), hv + ": produktsiden viser ikke alle " + n + " i rækkefølge (" + pt.length + ")");
      ok(!!app && mereKn(app).length === 0, hv + ": produktsiden har et »Vis alle«-link (skal vise alle)");
    }
    /* 6 · slukket: som i dag — intet felt */
    MANUSIDEER_TAENDT = false; renderKlipperum(); await V(600);
    ok(felter().length === 0, "slukket: feltet står på siden");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE MANUSSKRIV FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MANUSSKRIV FEJLET " + fejl.length + " " + W : "SELE MANUSSKRIV OK " + N + " " + W + ": " + N + " tjek — feltet øverst i »Idéer til manus« på modul- og produktsiden, mikrofon, rullemenuen Modulet/Produktet, Enter gemmer øverst uden at tabe noget, grupperne, rammer og skygger, swipe-slet husket, »Produktet« foldet til 3 + »Vis alle N« på modulsiden (2, 3 og 30), intet over kanten");
})();
