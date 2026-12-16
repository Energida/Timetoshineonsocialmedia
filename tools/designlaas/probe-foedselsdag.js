/* FOEDSELSDAG · HELE ORDET KAN SES I FØDSELSDAGEN (Le Chef 16/12, beslutning 6 · Hans/Mette-testen af 3758: feltet »Dag« viste »Da« på telefonen).
   Profilguidens »Om dig« på 390 og 1440: hvert af de tre valg (Dag · Måned · År) viser hele sin tekst — det tomme ord (»Dag«, »Måned«) og hvert valg (1–31, januar–december, årene).
   Teksten måles med skriftens egne mål mod feltets indre bredde (feltet minus polstring og pil). Intet gemmes. Faldt på 3758, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { clearTimeout(window.__OPRET_VAGT); } catch (e) {}
    try { localStorage.removeItem(pfKladdeNoegle()); } catch (e) {}
    localStorage.setItem("energida_skal_ny_kode", "invitation"); PF = null; var gl = document.getElementById("pfFlow"); if (gl) gl.remove();
    try { await profilFlowStart(); } catch (e) { T(false, "profilFlowStart: " + e.message); } await V(500);
    var fandt = false;
    for (var k = 0; k < 12 && PF && !fandt; k++) {
      if (document.querySelector("#pfFlow #pf_dag")) { fandt = true; break; }
      PF.pw = false; PF.pwGemt = false; PF.trin = 1; PF.sp = k; try { pfTegn(); } catch (e) {} await V(250);
    }
    T(fandt, "profilguiden viser ikke fødselsdagen (proben kan ikke måle)");
    if (fandt) {
      var cv = document.createElement("canvas").getContext("2d");
      ["pf_dag", "pf_mdr", "pf_aar"].forEach(function (id) {
        var se = document.getElementById(id); if (!se) { T(false, id + " findes ikke"); return; }
        var c = getComputedStyle(se); cv.font = c.fontWeight + " " + c.fontSize + " " + c.fontFamily;
        var inde = se.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
        [].forEach.call(se.options, function (o) { var t = (o.textContent || "").trim(); if (!t) return; var b = cv.measureText(t).width;
          T(b <= inde + 0.5, "»" + t + "« i " + (se.getAttribute("aria-label") || id) + " kan ikke ses helt på " + W + " px (teksten er " + Math.ceil(b) + " px, feltet har " + Math.floor(inde) + " px)"); });
        var r = se.getBoundingClientRect(); T(r.left >= -0.5 && r.right <= innerWidth + 0.5, id + " står uden for skærmen");
      });
      var tre = document.querySelector("#pfFlow .pf-tre"); T(!!tre && tre.scrollWidth <= tre.clientWidth + 1, "fødselsdagens tre felter er bredere end rækken");
    }
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  try { PF = null; var gl2 = document.getElementById("pfFlow"); if (gl2) gl2.remove(); document.body.classList.remove("pf-aaben"); } catch (e) {}
  var ud = fejl.length > 6 ? fejl.slice(0, 6).concat(["… og " + (fejl.length - 6) + " til"]) : fejl;
  console.log(fejl.length ? "SELE FOEDSELSDAG FEJL " + W + ": " + ud.join(" ¦ ") : "SELE FOEDSELSDAG OK " + W + " (" + n + " tjek)");
}, 2500);
