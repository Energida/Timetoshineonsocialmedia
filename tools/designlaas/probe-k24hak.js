/* K24HAK — farvekortet i skemaet (Rød · Gul · Grøn) med husets flueben (Ida 15/12 via Le Chef, ordret: »kan vi gøre sådan at når kunden har valgt en af de 3 farver - så er det ikke en rød ramme der kommer omkring men så bliver der bare sat et flueben. og selvfølgelig et energida flueben som vi bruger alle andre steder - det med cirklen«).
   Med kontakten tændt (K24_HAK_TIL): for hver farve valgt → præcis én valgt flise; alle fliser har grå ramme #DEDEDE (aldrig rød); til højre husets enkeltvalg som i listerne (.bdrop-kort):
   24 px cirkel, tom = 1,5 px grå ramme og hvid, valgt = rød #FC2404 med hvidt flueben; det gamle tynde røde ✓ (.akt-ck) ses ikke. Intet gemmes: posten er en prøvepost i hukommelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], N = 0, B = innerWidth;
  function tjek(b, t) { N++; if (!b) fejl.push(B + ": " + t); }
  var GRAA = "rgb(222, 222, 222)", ROED = "rgb(252, 36, 4)";
  try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
  try { K24_HAK_TIL = true; } catch (e) {}
  var post = { id: "prove1", s: "tid", d: "2026-12-14", t: "Kundemøde med Hanne", kat: "Arbejde", fra: 540, til: 600, tid: "09.00–10.00", f: "" };
  var aegte = window.k24Post; try { k24Post = function () { return post; }; } catch (e) {}
  try {
    ["r", "y", "g"].forEach(function () {});
    for (var f of ["r", "y", "g"]) {
      post.f = f; try { k24Aabn("prove1"); } catch (e) { fejl.push(B + ": farvekortet kunne ikke åbnes (" + e.message + ")"); break; }
      await V(250);
      var pop = document.querySelector("#aktPop .k24-pop"); if (!pop) { fejl.push(B + ": farvekortet står ikke"); break; }
      var fl = [].slice.call(pop.querySelectorAll(".akt-fl.k24-v")); tjek(fl.length === 3, "farvekortet har " + fl.length + " fliser, ikke 3");
      var valgte = fl.filter(function (b) { return b.classList.contains("valgt"); }); tjek(valgte.length === 1 && valgte[0].getAttribute("data-f") === f, f + ": ikke præcis den valgte farve er valgt");
      fl.forEach(function (b) {
        var on = b.classList.contains("valgt"), c = getComputedStyle(b), a = getComputedStyle(b, "::after"), nv = (b.textContent || "").slice(0, 6);
        tjek(c.borderTopColor === GRAA && c.borderTopColor !== ROED, f + " »" + nv + "«: rammen er " + c.borderTopColor + ", ikke grå #DEDEDE" + (on ? " (den valgte må ikke få rød ramme)" : ""));
        tjek(a.content !== "none" && Math.round(parseFloat(a.width)) === 24 && Math.round(parseFloat(a.height)) === 24 && /50%|12px/.test(a.borderTopLeftRadius), f + " »" + nv + "«: husets 24 px cirkel mangler (" + a.content + " " + a.width + "×" + a.height + ")");
        if (on) { tjek(a.backgroundColor === ROED && a.borderTopColor === ROED && /svg/.test(a.backgroundImage) && /white/.test(decodeURIComponent(a.backgroundImage)), f + " »" + nv + "«: den valgte har ikke husets røde cirkel med hvidt flueben"); }
        else { tjek(a.backgroundColor === "rgb(255, 255, 255)" && a.backgroundImage === "none" && a.borderTopColor !== ROED, f + " »" + nv + "«: den ikke-valgte er ikke husets tomme grå cirkel"); }
        var ck = b.querySelector(".akt-ck"); tjek(!ck || !ck.getClientRects().length || getComputedStyle(ck).display === "none", f + " »" + nv + "«: det tynde røde ✓ står der stadig");
        var r = b.getBoundingClientRect(), ar = r.right - parseFloat(c.paddingRight); tjek(r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1, f + " »" + nv + "«: flisen løber over");
      });
    }
  } catch (e) { fejl.push(B + ": prøven stoppede: " + (e && e.message)); }
  try { k24Luk(); } catch (e) {} try { k24Post = aegte; } catch (e) {}
  console.log(fejl.length ? "SELE K24HAK FEJL " + B + ": " + fejl.slice(0, 8).join(" ¦ ") : "SELE K24HAK OK " + B + " (" + N + " tjek)");
}, 3500);
