/* TITELPAS (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B5): på 390 løb titlen ind under »Hvem kan se dit svar«-mærket — »Find dit udgangspunkt« i 36 px,
   og »udgangspunkt« var bredere end pladsen ved siden af mærket (Opgave 1 tilsvarende). Som YOU GOT THIS-kunde åbnes hver opgave i forløbet (lektionens opgave, første side og siden efter forsiden, og skemaets side i 0.6),
   og på hver synlig flise med titel og mærke måles:
   - titlen og mærket står på samme linje (titlens top flugter med mærkets, ±12 px), og titlen går aldrig ind over mærket;
   - det længste ord kan være i titlens egen kasse (intet løber ud over kassen) — og titlen er stadig mindst 16 px;
   - et ord deles aldrig (overflow-wrap og word-break som låst 14/12).
   Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = 0, maalt = [];
  var faerdig = false, trin = "start";
  var T = function (ok, d) { n++; if (!ok && fejl.length < 12) fejl.push(d); };
  try {
    setTimeout(function () { if (!faerdig) { fejl.push("prøven nåede ikke igennem — den hang ved " + trin); slut(); } }, 200000);
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true });
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    window.__FT_SET = true; window.__TUR_SET = true;
    var maal = function (hvor) {
      [].forEach.call(document.querySelectorAll(".lk-flise.lk-oev:not(.lk-opg-forside) > .lsi-e-rk + .lsi-t"), function (t) {
        if (!t.getClientRects().length) return; var m = t.previousElementSibling, tb = t.getBoundingClientRect(), mb = m.getBoundingClientRect(); if (!tb.width || !mb.width) return;
        set++; var fs = parseFloat(getComputedStyle(t).fontSize), cs = getComputedStyle(t), nv = hvor + " »" + t.textContent.trim().slice(0, 40) + "«";
        maalt.push(nv + " " + Math.round(fs) + "px");
        T(Math.abs(tb.top - mb.top) <= 12, nv + ": titel og mærke står ikke på samme linje (top " + Math.round(tb.top) + " mod " + Math.round(mb.top) + ")");
        T(t.scrollWidth <= t.clientWidth + 1, nv + ": et ord er bredere end titlens kasse (" + t.scrollWidth + " mod " + t.clientWidth + " px) og løber ind under mærket");
        T(tb.right <= mb.left + 0.5 || tb.left >= mb.right - 0.5 || tb.bottom <= mb.top + 0.5, nv + ": titlen går ind over mærket");
        T(fs >= 16, nv + ": titlen er skrumpet under 16 px (" + fs + ")");
        T(cs.overflowWrap === "normal" && cs.wordBreak === "normal", nv + ": et ord kan deles (overflow-wrap " + cs.overflowWrap + ", word-break " + cs.wordBreak + ")");
      });
    };
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = false; try { localStorage.removeItem("skema_kladde_inden_start_" + (currentKode || "X")); } catch (e) {}   /* skemaets side før første svar (kun i prøven) */
    var L = (KURSUS_LEKTIONER || []).slice();
    for (var i = 0; i < L.length; i++) {
      var l = L[i]; trin = l.id; if (i % 8 === 0) console.log("SELE TITELPAS TRIN " + W + " " + l.id);
      try { l.video = l.video || "x"; visLektion(l.id); await V(500); } catch (e) {}
      if (document.querySelector("#lekSkemaPlads.lk-skema-intro")) { await V(400); maal(l.id + " skemaet"); try { lukLektion(); } catch (e) {} await V(150); continue; }
      try { LEK_OEV = { id: l.id, trin: "spm", startet: true }; startOvelse(l.id); try { renderLektionVis(); } catch (e) {} await V(500); } catch (e) { continue; }
      maal(l.id + " side 1");
      /* siden efter forsiden: den røde forsides knap */
      var vid = [].find.call(document.querySelectorAll(".lk-opg-forside button.lk-pil, .lk-opg-forside .lk-pil, .lk-oev-kn .lk-pil.roed"), function (b) { return b.getClientRects().length; });
      if (vid) { try { vid.click(); } catch (e) {} await V(500); maal(l.id + " side 2"); }
      try { lukLektion(); } catch (e) {} await V(150);
    }
    T(set > 0, "ingen flise med titel og mærke blev fundet — prøven måler ikke det, den skal");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  slut();
  function slut() { if (faerdig) return; faerdig = true;
  console.log("SELE TITELPAS SET " + W + ": " + maalt.length + " fliser · " + maalt.filter(function (x) { return /skemaet|px$/.test(x) && (/skemaet/.test(x) || maalt.indexOf(x) < 4); }).join(" ¦ "));
  console.log(fejl.length ? "SELE TITELPAS FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE TITELPAS OK " + W + " (" + n + " tjek)"); }
}, 2500);
