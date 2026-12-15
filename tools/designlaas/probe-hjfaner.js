/* HJFANER (Ida 15/12 kl. 14.0x via Le Chef, ordret: »jeg har tidligere bedt om at få flyttet to do over i højre side under aktivitetsflisen. og faner i den ene to do boks så jeg har det samlet... så overblikket over køb idag mm og kapløbet bliver rykket op under Idag og det fylder samme bredde som to-do gør idag«).
   Fejlen: v3514 (Ida 3/12) satte to-do i højre spalte, men Hjem 2 (12/12) flyttede den ind som nr. 2 i to CSS-kolonner, der fylder venstre først — to-do stod under I dag til venstre, og Køb i dag lå under begge spalter.
   Prøven, Backstages Hjem paa 390 og 1440, med prøvedata (to-dos + en fastgjort liste »Udvikling« fra Get shit done):
   SLUKKET · intet ændret: ingen #hjFaner, ingen klasse hj-faner.
   TÆNDT 1440 · venstre spalte: I dag øverst og Køb i dag lige under, samme bredde · højre spalte: Aktive kunder øverst, fanerne lige under · ÉN flise med fanerne To-do og Udvikling, kun den valgte synlig ·
   fanen Udvikling viser listens rullemenu, felt og mikrofon · To-do har sin rullemenu og sit felt · ingen flise inde i fliseboksen har egen ramme.
   TÆNDT 390 · fanerne står lige under I dag, fuld bredde, og begge lister ligger i den ene flise. */
setTimeout(async function () {
  var fejl = [], N = 0, B = innerWidth;
  function tjek(b, t) { N++; if (!b) fejl.push(t); }
  function vent(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function R(s) { var e = typeof s === "string" ? document.querySelector(s) : s; if (!e) return null; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; }
  async function tegn() { try { await dashForsideTegn(); } catch (e) {} await vent(2500); }
  try {
    HAENG = [{ id: "hf1", t: "Svare Acendic Influencer", dato: "2026-12-07" }, { id: "hf2", t: "Medlemsportal", dato: "2026-12-08" }];
    MR_RUM = [{ id: "hfr", navn: "Udvikling", aktiv: true, felter: { hjem: { tid: "2026-12-12T10:00" } } }]; MR_RUM_HENTET = true; MR_FELTER_KLAR = true;
    MR_NOTER = [{ id: "hfn", rum_id: "hfr", slags: "tjekliste", t: "Biblioteket som komplet vidensbank", tekst: "Biblioteket som komplet vidensbank" }]; MR_NOTER_HENTET = true; MR_NOTER_KLAR = true;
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
