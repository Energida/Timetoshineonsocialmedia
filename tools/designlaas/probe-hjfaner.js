/* SLUKKER SELV (24/12, som KALDAGTOP-rettelsen): prøven måler Hjem, som det var før HJOVS; HJOVS står tændt i koden efter Idas ja til v13, så kontakten slukkes her først. HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* HJFANER (Ida 15/12 kl. 14.0x via Le Chef, ordret: »jeg har tidligere bedt om at få flyttet to do over i højre side under aktivitetsflisen. og faner i den ene to do boks så jeg har det samlet... så overblikket over køb idag mm og kapløbet bliver rykket op under Idag og det fylder samme bredde som to-do gør idag«).
   Fejlen: v3514 (Ida 3/12) satte to-do i højre spalte, men Hjem 2 (12/12) flyttede den ind som nr. 2 i to CSS-kolonner, der fylder venstre først — to-do stod under I dag til venstre, og Køb i dag lå under begge spalter.
   Prøven, Backstages Hjem paa 390 og 1440, med prøvedata (to-dos + en fastgjort liste »Udvikling« fra Get shit done):
   SLUKKET · intet ændret: ingen #hjFaner, ingen klasse hj-faner.
   TÆNDT 1440 · venstre spalte: I dag øverst og Køb i dag lige under, samme bredde · højre spalte: Aktive kunder øverst, fanerne lige under · ÉN flise med fanerne To-do og Udvikling, kun den valgte synlig ·
   fanen Udvikling viser listens rullemenu, felt og mikrofon · To-do har sin rullemenu og sit felt · ingen flise inde i fliseboksen har egen ramme.
   TÆNDT 390 · fanerne står lige under I dag, fuld bredde, og begge lister ligger i den ene flise.
   HELE SIDEN (Le Chef 15/12): Dagens aktivitet står i Aktive kunder-flisen over fanerne · Kapløbet står i venstre spalte med de lange navne · intet ord er delt over to linjer · talfliserne i samme gitter er lige brede ·
   hver flise har den grå ramme (#DEDEDE) · ingen versaler. */
setTimeout(async function () {
  var fejl = [], N = 0, B = innerWidth;
  function tjek(b, t) { N++; if (!b) fejl.push(t); }
  function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function R(s) { var e = typeof s === "string" ? document.querySelector(s) : s; if (!e) return null; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; }
  function data() {
    var k = Object.keys(VIRKSOMHEDSKODER || {})[0] || "HINGES2026", nu = Date.now();
    INDE.aktive = []; INDE.idag = [{ kode: k, navn: "Annette", t: nu - 3 * 36e5 }, { kode: k, navn: "Heidi Jacobsen", t: nu - 5 * 36e5 }]; INDE.hentet = true; INDE.fejl = false;
    DT.kunder = [["Psykolog Camilla Holmgaard", 12, .62, "3.4", 3], ["Frederikkestorm_", 9, .48, "2.6", 1], ["Hinges Hus", 6, .31, "2.1", 0]].map(function (x, i) { return { k: "KAP" + i, firma: x[0], navn: x[0], laengstN: x[1], laengstP: x[2], laengst: x[3], uge7: x[4], sidstDage: x[4] ? 0 : 4, setAabne: x[1], aabne: 20 }; });
    try { indeTegn(); } catch (e) {} try { kapTegn(); } catch (e) {}
  }
  async function tegn() { try { await dashForsideTegn(); } catch (e) {} await vent(2500); data(); await vent(400); try { hjFanerSaml(); } catch (e) {} await vent(300); }
  try {
    HAENG = [{ id: "hf1", t: "Svare Acendic Influencer", dato: "2026-12-07" }, { id: "hf2", t: "Medlemsportal", dato: "2026-12-08" }];
    MR_RUM = [{ id: "hfr", navn: "Udvikling", aktiv: true, felter: { hjem: { tid: "2026-12-12T10:00" } } }]; MR_RUM_HENTET = true; MR_FELTER_KLAR = true;
    MR_NOTER = [{ id: "hfn", rum_id: "hfr", slags: "tjekliste", t: "Biblioteket som komplet vidensbank", tekst: "Biblioteket som komplet vidensbank" }]; MR_NOTER_HENTET = true; MR_NOTER_KLAR = true;
    tjek(HJ_FANER_TIL === true, "kontakten HJ_FANER_TIL er ikke tændt (Idas klik 15/12 »Ja, læg det ud«)");
    visDashSide("overblik"); await vent(800);
    HJ_FANER_TIL = false; await tegn();
    tjek(!document.getElementById("hjFaner") && !document.querySelector(".hj-faner"), "slukket: fanerne er der alligevel");
    HJ_FANER_TIL = true; await tegn();
    var boks = document.getElementById("hjFaner");
    tjek(!!R(boks), "tændt: fliseboksen med fanerne mangler");
    if (boks) {
      var chips = [].map.call(boks.querySelectorAll(":scope > .hj-faner-chips .ark-chip"), function (b) { return b.textContent.trim(); });
      tjek(chips.length === 2 && /^To-do/.test(chips[0]) && /^Udvikling/.test(chips[1]), "fanerne er ikke To-do og Udvikling (" + chips.join(" / ") + ")");
      tjek(!!boks.querySelector(":scope > #bsTodoHjem") && !!boks.querySelector(':scope > .hj-gsd[data-doer="gsd-hfr"]'), "To-do og Udvikling ligger ikke begge i den ene flise");
      var synlige = [].filter.call(boks.querySelectorAll(":scope > .hj-fane-rude"), function (e) { return !!R(e); }).length;
      tjek(synlige === 1, "der står " + synlige + " lister synlige i fliseboksen, ventede 1");
      tjek(!!R("#bsTodoHjem .hjt-ddw") && !!R("#hjTodoNy"), "To-do mangler rullemenuen eller feltet");
      [].forEach.call(boks.querySelectorAll(":scope > .hj-fane-rude"), function (e) { var cs = getComputedStyle(e); tjek(cs.boxShadow === "none" && parseFloat(cs.borderTopWidth) === 0, "en liste inde i fliseboksen har egen ramme eller skygge"); });
      if (B >= 900) {
        var V = document.getElementById("hjKolV"), H = document.getElementById("hjKolH"), idag = document.querySelector('[data-doer="hjafd-idag"]'), inde = document.querySelector('[data-doer="hjafd-inde"]'), koeb = document.getElementById("bsLive");
        tjek(V && H && V.firstElementChild === idag, "venstre spalte starter ikke med I dag");
        tjek(V && koeb && koeb.parentElement === V && idag && idag.nextElementSibling === koeb, "Køb i dag står ikke lige under I dag i venstre spalte");
        tjek(H && H.firstElementChild === inde && inde && inde.nextElementSibling === boks, "højre spalte er ikke Aktive kunder og lige under fanerne");
        var rI = R(idag), rK = R(koeb), rF = R(boks), rA = R(inde);
        tjek(rI && rK && Math.abs(rI.width - rK.width) < 2 && Math.abs(rI.left - rK.left) < 2, "Køb i dag har ikke I dags bredde");
        tjek(rI && rF && rF.left > rI.right && rA && Math.abs(rA.width - rF.width) < 2, "fanerne står ikke i højre spalte i Aktive kunders bredde");
        tjek(rI && rA && Math.abs(rI.top - rA.top) < 2, "spalterne starter ikke i samme højde");
      } else {
        var idag2 = document.querySelector('[data-doer="hjafd-idag"]');
        tjek(idag2 && idag2.nextElementSibling === boks, "telefonen: fanerne står ikke lige under I dag");
        var r1 = R(idag2), r2 = R(boks); tjek(r1 && r2 && Math.abs(r1.width - r2.width) < 2, "telefonen: fanerne har ikke fuld bredde");
      }
      var ny = document.getElementById("hjNy");
      tjek(!!R(document.querySelector('[data-doer="hjafd-inde"] .ind-ver2')), "Dagens aktivitet står ikke i Aktive kunder-flisen");
      var kap = document.getElementById("bsKap"), kn = kap ? [].map.call(kap.querySelectorAll(".kap-navn"), function (e) { return e.textContent.trim(); }) : [];
      tjek(kn.some(function (t) { return /Camilla Holmgaard/.test(t); }) && kn.some(function (t) { return /Frederikkestorm/i.test(t); }), "Kapløbet viser ikke de lange navne (" + kn.join(" / ") + ")");
      if (B >= 900) tjek(kap && kap.parentElement && kap.parentElement.id === "hjKolV", "Kapløbet står ikke i venstre spalte");
      /* Kapløbet: dyret og teksten overlapper ikke */
      [].forEach.call(kap ? kap.querySelectorAll(".kap-bane") : [], function (bn) { var l = R(bn.querySelector(".kap-krop")) || R(bn.querySelector(".kap-loeber")); [".kap-mangler", ".kap-navn span", ".kap-uge"].forEach(function (q) { var t = R(bn.querySelector(q)); if (l && t && t.width) tjek(l.right <= t.left + 1 || l.left >= t.right - 1 || l.bottom <= t.top + 1 || l.top >= t.bottom - 1, "Kapløbet: dyret ligger oven på " + q + " (" + bn.textContent.trim().slice(0, 30) + ")"); }); });
      /* intet ord delt over to linjer */
      var delt = [], w = document.createTreeWalker(ny, NodeFilter.SHOW_TEXT), tn;
      while ((tn = w.nextNode())) { var el = tn.parentElement; if (!el || !R(el) || el.closest(".hj-fane-rude:not(.on)")) continue; var re = /\S{4,}/g, m;
        while ((m = re.exec(tn.data))) { var rg = document.createRange(); rg.setStart(tn, m.index); rg.setEnd(tn, m.index + m[0].length); var rr = [].filter.call(rg.getClientRects(), function (q) { return q.width > 0; }); var top = {}; rr.forEach(function (q) { top[Math.round(q.top)] = 1; }); if (Object.keys(top).length > 1) delt.push(m[0]); } }
      tjek(!delt.length, "ord delt over to linjer: " + delt.slice(0, 8).join(", "));
      /* talfliser i samme gitter er lige brede */
      [].forEach.call(ny.querySelectorAll(".lv-tal5, .lv-tre, .lv-tre-fl, .dt-tal3"), function (gr) { var bb = [].map.call(gr.children, function (e) { var r = R(e); return r ? Math.round(r.width) : 0; }).filter(Boolean); if (bb.length > 1) tjek(Math.max.apply(0, bb) - Math.min.apply(0, bb) <= 1, "fliserne i " + gr.className + " er ikke lige brede (" + bb.join("/") + ")"); });
      /* grå ramme om hver flise, ingen versaler */
      var fl = [].slice.call(ny.querySelectorAll(".hj-kol > *, #hjNy > [data-doer], #hjFaner .hjt-rk, .dt-tal, .kap-bane")).filter(function (e) { return R(e) && !e.classList.contains("hj-gv") && !e.classList.contains("hj-kol") && getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)"; });
      var udenRamme = fl.filter(function (e) { var cs = getComputedStyle(e); var kant = parseFloat(cs.borderTopWidth) > 0 && /222, 222, 222/.test(cs.borderTopColor); return !kant && !/rgb\(222, 222, 222\) 0px 0px 0px 1px/.test(cs.boxShadow); });
      tjek(!udenRamme.length, udenRamme.length + " fliser uden grå ramme (" + udenRamme.slice(0, 3).map(function (e) { return e.id || e.className.slice(0, 20); }).join(", ") + ")");
      var vers = [].filter.call(ny.querySelectorAll("*"), function (e) { return R(e) && getComputedStyle(e).textTransform === "uppercase" && e.textContent.trim(); });
      tjek(!vers.length, "versaler: " + vers.slice(0, 3).map(function (e) { return e.textContent.trim().slice(0, 20); }).join(", "));
      hjFaneVaelg("gsd-hfr"); await vent(300);
      var g = boks.querySelector(':scope > .hj-gsd[data-doer="gsd-hfr"]');
      tjek(!!R(g) && !R("#bsTodoHjem"), "fanen Udvikling viser ikke kun Udvikling");
      tjek(g && !!R(g.querySelector(".hf-ddw, .hjt-ddw, .hf-dd")) && !!R(g.querySelector(".sendfelt-felt")), "fanen Udvikling mangler rullemenuen eller feltet");
      tjek(g && !!g.querySelector(".brief-mik"), "fanen Udvikling mangler mikrofonen");
      var on = boks.querySelector(".ark-chip.on"); tjek(on && /^Udvikling/.test(on.textContent.trim()), "den valgte fane er ikke rød");
      hjFaneVaelg("todo"); await vent(200);
    }
  } catch (e) { fejl.push("prøven stoppede: " + e.message); }
  console.log(fejl.length ? "SELE HJFANER FEJL " + B + ": " + fejl.join(" · ") : "SELE HJFANER OK " + B + " (" + N + " tjek)");
}, 1500);
