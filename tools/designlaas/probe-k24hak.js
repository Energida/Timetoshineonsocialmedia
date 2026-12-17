/* K24HAK — enkeltvalg i modul 2 med husets flueben (Ida 15/12 via Le Chef, ordret: »kan vi gøre sådan at når kunden har valgt en af de 3 farver - så er det ikke en rød ramme der kommer omkring men så bliver der bare sat et flueben. og selvfølgelig et energida flueben som vi bruger alle andre steder - det med cirklen« · »lav tingene ens«).
   Med kontakten tændt (K24_HAK_TIL) måles: 2.3-farvekortet (k24, alle tre farver), 2.6-kortet (m26), m2x-listerne (2.5–2.8) og 2.6’s farver (u26).
   Hver flise: grå ramme #DEDEDE (aldrig rød, heller ikke den valgte); til højre husets enkeltvalg som i listerne (.bdrop-kort): 24 px cirkel, tom = grå ramme og hvid, valgt = rød #FC2404 med hvidt flueben;
   det gamle tynde røde ✓ (.akt-ck/.m2x-ck) ses ikke; intet løber over. Intet gemmes: prøveposter i hukommelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], N = 0, B = innerWidth, steder = 0;
  function tjek(b, t) { N++; if (!b) fejl.push(B + ": " + t); }
  var GRAA = "rgb(222, 222, 222)", ROED = "rgb(252, 36, 4)";
  function maal(fl, hvor) {
    if (!fl.length) { fejl.push(B + ": " + hvor + ": ingen fliser at måle"); return; } steder++;
    tjek(fl.filter(function (b) { return b.classList.contains("valgt"); }).length === 1, hvor + ": ikke præcis én valgt flise");
    fl.forEach(function (b) {
      var on = b.classList.contains("valgt"), c = getComputedStyle(b), a = getComputedStyle(b, "::after"), nv = hvor + " »" + (b.textContent || "").trim().slice(0, 8) + "«";
      /* HVIDRAMME (Idas ordre 17/12): aktivitetsfliserne har hvid ramme; den valgte beholder sin grå kant (aldrig rød) */
      tjek(on ? (c.borderTopColor === GRAA || c.borderTopColor === "rgb(255, 255, 255)") : c.borderTopColor === "rgb(255, 255, 255)", nv + ": rammen er " + c.borderTopColor + (on ? ", skal grå eller hvid (den valgte må ikke få rød ramme)" : ", ikke hvid (HVIDRAMME 17/12)"));
      tjek(a.content !== "none" && Math.round(parseFloat(a.width)) === 24 && Math.round(parseFloat(a.height)) === 24 && /50%|12px/.test(a.borderTopLeftRadius), nv + ": husets 24 px cirkel mangler (" + a.content + " " + a.width + "×" + a.height + ")");
      if (on) tjek(a.backgroundColor === ROED && a.borderTopColor === ROED && /svg/.test(a.backgroundImage) && /white/.test(decodeURIComponent(a.backgroundImage)), nv + ": den valgte har ikke husets røde cirkel med hvidt flueben");
      else tjek(a.backgroundColor === "rgb(255, 255, 255)" && a.backgroundImage === "none" && a.borderTopColor !== ROED, nv + ": den ikke-valgte er ikke husets tomme grå cirkel");
      var ck = b.querySelector(".akt-ck, .m2x-ck"); tjek(!ck || !ck.getClientRects().length || getComputedStyle(ck).display === "none", nv + ": det tynde røde ✓ står der stadig");
      var r = b.getBoundingClientRect(), ar = a.content !== "none" ? 1 : 0; tjek(r.right <= innerWidth + 0.5 && b.scrollWidth <= b.clientWidth + 1, nv + ": flisen løber over");
    });
  }
  try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
  try { K24_HAK_TIL = true; } catch (e) {}
  var post = { id: "prove1", s: "tid", d: "2026-12-14", t: "Kundemøde med Hanne", kat: "Arbejde", fra: 540, til: 600, tid: "09.00–10.00", f: "" };
  var aegte = window.k24Post; try { k24Post = function () { return post; }; } catch (e) {}
  try {
    for (var f of ["r", "y", "g"]) {
      post.f = f; try { k24Aabn("prove1"); } catch (e) { fejl.push(B + ": 2.3-farvekortet kunne ikke åbnes (" + e.message + ")"); break; }
      await V(250); var pop = document.querySelector("#aktPop .k24-pop"); if (!pop) { fejl.push(B + ": 2.3-farvekortet står ikke"); break; }
      var fl = [].slice.call(pop.querySelectorAll(".akt-fl.k24-v")); tjek(fl.length === 3 && fl.some(function (b) { return b.classList.contains("valgt") && b.getAttribute("data-f") === f; }), "2.3-farvekortet " + f + ": ikke 3 fliser med den rigtige valgt");
      maal(fl, "2.3-farvekortet " + f);
    }
    try { k24Luk(); } catch (e) {} try { k24Post = aegte; } catch (e) {}
    for (var f2 of ["r", "g"]) {
      try { m26Aabn("", "2026-12-14"); M26.f = f2; m26Tegn(); } catch (e) { fejl.push(B + ": 2.6-kortet kunne ikke åbnes (" + e.message + ")"); break; }
      await V(250); var p26 = document.querySelector("#aktPop .m26-pop"); if (!p26) { fejl.push(B + ": 2.6-kortet står ikke"); break; }
      maal([].slice.call(p26.querySelectorAll(".akt-fl.k24-v")), "2.6-kortet " + f2);
    }
    try { k24Luk(); } catch (e) {} try { M26 = null; } catch (e) {}
    var bx = document.createElement("div"); bx.id = "k24hakProeve"; bx.style.cssText = "position:fixed;left:0;top:0;width:" + Math.min(innerWidth, 640) + "px;z-index:99999;background:#fff;padding:16px;box-sizing:border-box"; document.body.appendChild(bx);
    try { bx.innerHTML = '<div class="rd m2x">' + m2xValg([{ id: "pa", t: "Jeg er ikke god nok", f: "r" }, { id: "pb", t: "Det går nok", f: "g" }], "pa", "void") + m2xValgTekst("Min egen tanke", false, "void") + '</div>'; } catch (e) { fejl.push(B + ": m2x-listen kunne ikke tegnes (" + e.message + ")"); }
    await V(150); maal([].slice.call(bx.querySelectorAll(".m2x-v")), "m2x-listen");
    try { RD_NY_F = "y"; var hu = u26Html({}, [], "2026-12-14", [], { t: "", sam: "" }); var m = /<div class="m2x-lst u26-farver"[\s\S]*?<\/button><\/div>/.exec(hu); bx.innerHTML = '<div class="rd u26 m2x">' + (m ? m[0] : "") + '</div>'; } catch (e) { fejl.push(B + ": 2.6’s farver kunne ikke tegnes (" + e.message + ")"); }
    await V(150); maal([].slice.call(bx.querySelectorAll(".u26-f")), "2.6’s farver");
    try { RD_NY_F = ""; } catch (e) {} bx.remove();
  } catch (e) { fejl.push(B + ": prøven stoppede: " + (e && e.message)); }
  try { k24Luk(); } catch (e) {} try { k24Post = aegte; } catch (e) {}
  tjek(steder >= 7, "kun " + steder + " steder målt");
  console.log(fejl.length ? "SELE K24HAK FEJL " + B + ": " + fejl.slice(0, 8).join(" ¦ ") : "SELE K24HAK OK " + B + " (" + steder + " steder, " + N + " tjek)");
}, 3500);
