/* SKEMAMIK (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B8 + B13): i spørgeskemaet (0.6) var skalaens tal 26 px, fritekstfelterne havde ingen mikrofon (strider mod låsen),
   og »Vælg én eller flere.« stod som grå hjælpelinje; »Navn på aktiviteten« i kontoudtoget havde heller ingen mikrofon. Som YOU GOT THIS-kunde i skemaet, spørgsmål for spørgsmål:
   - hvert fritekstfelt har husets mikrofon (#taleKnap_swFelt) inde i feltet (knappen står inden for feltets kant);
   - hvert skalatal er mindst 44 × 44 px, og alle tal står inden for skemaets flise (intet ud over kanten);
   - »Vælg én eller flere.« står ingen steder i skemaet.
   Og »Navn på aktiviteten« (Opret ny aktivitet) har mikrofonen inde i feltet. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = { felt: 0, skala: 0 };
  var T = function (ok, d) { n++; if (!ok && fejl.length < 14) fejl.push(d); };
  var inde = function (a, b) { return a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    T(!!(window.SpeechRecognition || window.webkitSpeechRecognition), "prøvebrowseren har ingen talegenkendelse — mikrofonen kan ikke måles");
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true;
    var L0 = (KURSUS_LEKTIONER || []).filter(function (l) { try { return modulNrFor(l.id) === modulNrFor(KURSUS_LEKTIONER[0].id); } catch (e) { return false; } });
    try { SKEMA_ANSWERS = {}; visLektion((L0[L0.length - 1] || KURSUS_LEKTIONER[0]).id); await V(1200); lekSkemaVis(); } catch (e) { fejl.push("skemaet: " + e.message); }
    for (var w = 0; w < 30 && !document.querySelector("#lekSkemaPlads #swNaeste"); w++) await V(250);
    var def = SKEMAER[SKEMA_KEY || "inden_start"], pl = document.getElementById("lekSkemaPlads");
    T(!!(def && pl), "spørgeskemaet kom ikke frem i lektionen");
    if (def && pl) {
      for (var i = 0; i < def.sp.length; i++) {
        if (def.sp[i].skjult) continue;
        try { SKEMA_I = i; skemaWizTegn(); } catch (e) { continue; } await V(150);
        var tr = "spørgsmål " + (i + 1) + " (" + def.sp[i].t + ")", fb = pl.getBoundingClientRect();
        var f = document.getElementById("swFelt");
        if (f && f.getClientRects().length) { set.felt++;
          var k = document.getElementById("taleKnap_swFelt");
          T(!!(k && k.getClientRects().length), tr + ": fritekstfeltet har ingen mikrofon");
          if (k && k.getClientRects().length) T(inde(k.getBoundingClientRect(), f.getBoundingClientRect()), tr + ": mikrofonen står ikke inde i feltet"); }
        var sk = [].filter.call(document.querySelectorAll("#swSkala .scale-btn"), function (b) { return b.getClientRects().length; });
        if (sk.length) { set.skala++;
          var lille = sk.filter(function (b) { var r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; });
          T(!lille.length, tr + ": " + lille.length + " skalatal er under 44 px (" + (lille[0] ? Math.round(lille[0].getBoundingClientRect().width) + "×" + Math.round(lille[0].getBoundingClientRect().height) : "") + ")");
          var ude = sk.filter(function (b) { var r = b.getBoundingClientRect(); return r.left < fb.left - 0.5 || r.right > fb.right + 0.5; });
          T(!ude.length, tr + ": " + ude.length + " skalatal står ud over flisen"); }
        T(!/Vælg én eller flere\./.test(pl.textContent), tr + ": »Vælg én eller flere.« står i skemaet");
      }
      T(set.felt > 0 && set.skala > 0, "skemaet havde ingen fritekstfelter eller skalaer — prøven måler ikke det, den skal (" + JSON.stringify(set) + ")");
    }
    try { lukLektion(); } catch (e) {}
    /* »Navn på aktiviteten« (Opret ny aktivitet) */
    try { aktAabn(0, 9 * 60); await V(200); var kat = (aktFaelles()[0] || {}).navn || "Andet"; AKT.kat = kat; aktNy(); await V(300); } catch (e) { fejl.push("aktiviteten: " + e.message); }
    var af = document.getElementById("aktFelt"), ak = document.getElementById("taleKnap_aktFelt");
    T(!!(af && af.getClientRects().length), "»Navn på aktiviteten« kom ikke frem");
    T(!!(ak && ak.getClientRects().length), "»Navn på aktiviteten« har ingen mikrofon");
    if (af && ak && ak.getClientRects().length) T(inde(ak.getBoundingClientRect(), af.getBoundingClientRect()), "mikrofonen står ikke inde i »Navn på aktiviteten«");
    try { aktLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE SKEMAMIK FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SKEMAMIK OK " + W + " (" + n + " tjek · " + set.felt + " felter, " + set.skala + " skalaer)");
}, 2500);
