/* HJEMNAVN (REN FEJL, Chef 28/12 · Ida omdøbte kundens side til »Forsiden«; knappen i »Forløbet er i mål« sagde stadig »Senere. Det venter på Hjem«):
   efter forløbets sidste lektion står »Fortæl, hvor du står nu« med »Senere. Det venter på Forsiden« under, og kortet nævner aldrig »Hjem« som kundens side.
   Prøven åbner kortet for den sidste aktive lektion (slutskemaet ikke svaret), læser knapperne og sætter alt tilbage. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, gl = {};
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    gl.alleMed = window.kursusAlleModulerMed; gl.from = sb.from; gl.set = Object.assign({}, KURSUS_SET || {}); try { gl.ob = OB_EFTER; } catch (e) {}
    sb.from = function () { var p = new Proxy({}, { get: function (_, nn) { if (nn === "then") return function (a, b) { return Promise.resolve({ data: null, error: null }).then(a, b); }; return function () { return p; }; } }); return p; };   /* intet gemmes */
    window.kursusAlleModulerMed = function () { return true; };
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; });
    var lek = kursusLektionerAktive();
    T(lek.length >= 2, "testkunden har kun " + lek.length + " aktive lektioner");
    lek.forEach(function (l) { KURSUS_SET[l.id] = true; });
    try { OB_EFTER = false; } catch (e) {}
    var sidst = lek[lek.length - 1];
    lekMoment(sidst.id, "lektion");
    await V(900);
    var kort = document.getElementById("lekPopKort");   /* kortet, som lekMoment() lige har tegnet i #lekPopKort */
    var knapper = kort ? [].slice.call(kort.querySelectorAll("button")) : [];
    var slut = knapper.filter(function (b) { return /lekMomentSlutskema/.test(b.getAttribute("onclick") || ""); })[0];
    T(!!slut, W + ": »Fortæl, hvor du står nu« står ikke på kortet efter sidste lektion (sidste " + sidst.id + ", knapper: " + knapper.map(function (b) { return (b.textContent || "").trim().slice(0, 30); }).join(" | ") + ")");
    if (slut) {
      var link = knapper.filter(function (b) { return /lekMomentVidere/.test(b.getAttribute("onclick") || "") && b.classList.contains("lek-moment-link"); })[0];
      var t = link ? (link.textContent || "").replace(/\s+/g, " ").trim() : "";
      T(t === "Senere. Det venter på Forsiden", W + ": knappen under siger »" + t + "« — skal sige »Senere. Det venter på Forsiden«");
      var alt = (kort.textContent || "").replace(/\s+/g, " ");
      T(!/\bHjem\b/.test(alt), W + ": kortet nævner stadig »Hjem« som kundens side: »" + (alt.match(/.{0,30}\bHjem\b.{0,10}/) || [""])[0] + "«");
    }
  } catch (e) { fejl.push(W + ": prøven fejlede: " + (e && e.message)); }
  finally {
    try { lukLekPop(); } catch (e) {}
    try { sb.from = gl.from; window.kursusAlleModulerMed = gl.alleMed; KURSUS_SET = gl.set; } catch (e) {}
    try { if (gl.ob !== undefined) OB_EFTER = gl.ob; } catch (e) {}
  }
  console.log(fejl.length ? "SELE HJEMNAVN FEJL " + W + ": " + fejl.join(" ## ") : "SELE HJEMNAVN OK " + n + " " + W + ": efter forløbets sidste lektion står »Senere. Det venter på Forsiden« under »Fortæl, hvor du står nu«");
}, 400);
