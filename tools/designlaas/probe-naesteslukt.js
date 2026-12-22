/* NAESTESLUKT (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B6): i spørgeskemaet (0.6) stod »Næste« rød og så aktiv ud, før der var svaret — men gjorde intet.
   Som YOU GOT THIS-kunde i skemaet, første spørgsmål uden svar: »Næste« er slukket og står som husets slukkede knap (hvid flade, grå kant #DEDEDE, grå tekst #686868, ingen skygge),
   og der står ingen grå hjælpelinje under. Når spørgsmålet er besvaret, er »Næste« tændt og rød (#FC2404, hvid tekst). Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var rgb = function (c) { return String(c).replace(/\s/g, ""); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true;
    var L0 = (KURSUS_LEKTIONER || []).filter(function (l) { try { return modulNrFor(l.id) === modulNrFor(KURSUS_LEKTIONER[0].id); } catch (e) { return false; } });
    try { SKEMA_ANSWERS = {}; visLektion((L0[L0.length - 1] || KURSUS_LEKTIONER[0]).id); await V(1200); lekSkemaVis(); } catch (e) { fejl.push("skemaet: " + e.message); }
    var sk = true, nk = null;
    for (var w = 0; w < 30 && !nk; w++) { await V(250); nk = document.querySelector("#lekSkemaPlads #swNaeste"); }
    T(!!sk && !!nk, "spørgeskemaet med »Næste« kom ikke frem");
    if (nk) {
      try { SKEMA_ANSWERS["q" + (SKEMA_I + 1)] = undefined; skemaWizNaesteLaas(); } catch (e) {} await V(200);
      var c = getComputedStyle(nk);
      T(nk.disabled, "»Næste« er ikke slukket, før der er svaret");
      T(rgb(c.backgroundColor) === "rgb(255,255,255)", "slukket »Næste« har fladen " + c.backgroundColor + ", ikke husets hvide");
      T(rgb(c.color) === "rgb(104,104,104)", "slukket »Næste« har teksten " + c.color + ", ikke husets grå #686868");
      T(rgb(c.borderTopColor) === "rgb(222,222,222)" && parseFloat(c.borderTopWidth) >= 1, "slukket »Næste« har kanten " + c.borderTopWidth + " " + c.borderTopColor + ", ikke husets grå #DEDEDE");
      var msg = document.getElementById("swMsg"), synlig = msg && msg.getClientRects().length && getComputedStyle(msg).display !== "none" && getComputedStyle(msg).visibility !== "hidden" && msg.textContent.trim();
      T(!synlig, "der står en grå hjælpelinje under: »" + (msg ? msg.textContent.trim() : "") + "«");
      nk.style.setProperty("transition", "none", "important");   /* slutfarven måles uden husets overgang på 0,13 s (under last stod den hvid midt i overgangen) */
      try { SKEMA_ANSWERS["q" + (SKEMA_I + 1)] = "x"; skemaWizNaesteLaas(); } catch (e) {} await V(200);
      /* husets overgang (background-color 0,13 s) skal være færdig, før farven læses — slutfarven måles uændret (Hurtigsporet 22/12: under last læste prøven midt i overgangen) */
      for (var tv = 0; tv < 20 && rgb(getComputedStyle(nk).backgroundColor) !== "rgb(252,36,4)"; tv++) await V(100);
      c = getComputedStyle(nk);
      T(!nk.disabled, "»Næste« tændes ikke, når der er svaret");
      T(rgb(c.backgroundColor) === "rgb(252,36,4)" && rgb(c.color) === "rgb(255,255,255)", "tændt »Næste« er ikke rød med hvid tekst (" + c.backgroundColor + " / " + c.color + ")");
      try { SKEMA_ANSWERS["q" + (SKEMA_I + 1)] = undefined; } catch (e) {}
    }
    try { lukLektion(); } catch (e) {}
    /* B6 UDVIDET (Ida 17/12 om 1.8: »havde vi ikke aftalt at man skulle skrive noget for at knappen videre blev rød?«): hver spørgsmålsside i alle lektioners øvelser og opgaver.
       Tom side: »Videre« er slukket (hvid, grå kant, grå tekst) og et tryk gør intet; »Forrige« og »Jeg gør det senere« er tændt. Skrevet: »Videre« er rød. Gemt svar: rød fra start. */
    var vid = function () { return document.querySelector("#lekVis .lk-oev-kn [data-ov=videre]") || [].filter.call(document.querySelectorAll("#lekVis .lk-oev-kn button"), function (b) { return /^Videre$/.test(b.textContent.trim()) && !b.getAttribute("data-ov"); })[0] || null; };
    var sider = 0, med18 = false, rod = function (b) { var c = getComputedStyle(b); return rgb(c.backgroundColor) === "rgb(252,36,4)" && rgb(c.color) === "rgb(255,255,255)"; };   /* skærpet 22/12 efter 1:1: tændt = rød flade OG hvid tekst */
    window.kursusGem = async function () { return true; }; CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { alt_aabent: true });
    /* 1.8 har flere spørgsmål live (Idas fund); har prøvens 1.8 kun ét, får den tre af samme slags, så 1.8 altid måles */
    var l18 = KURSUS_LEKTIONER.find(function (x) { return String(lekVisNr(x.id)) === "1.8"; }) || KURSUS_LEKTIONER.filter(function (x) { return String(lekVisNr(x.id)).split(".")[0] === "1"; }).pop();   /* selen har kun kodens lektioner: uden 1.8 står Modul 1's sidste lektion i dens sted (1.8 måles med live-data i billedværktøjet) */
    if (l18) { if (!Array.isArray(l18.ovelse) || !l18.ovelse.length) l18.ovelse = ["Hvad giver dig energi?"]; if (l18.ovelse.length < 2) { var q0 = l18.ovelse[0]; l18.ovelse = [0, 1, 2].map(function (k) { return typeof q0 === "object" ? Object.assign({}, q0, { side: "", spm: String(q0.spm || "Spørgsmål") + " (" + (k + 1) + ")" }) : String(q0) + " (" + (k + 1) + ")"; }); } }
    T(!!l18, "prøven fandt hverken 1.8 eller en lektion i Modul 1");
    var LL = KURSUS_LEKTIONER.filter(function (x) { return Array.isArray(x.ovelse) && x.ovelse.length > 1; });
    for (var a = 0; a < LL.length; a++) { var l = LL[a]; l.video = l.video || "x"; KURSUS_SVAR[l.id] = {}; try { ovelseKladdeSlet(l.id); } catch (e) {}
      try { visLektion(l.id); await V(250); LEK_OEV = { id: l.id, trin: "spm", startet: true, forbi: true }; startOvelse(l.id); OVELSE.svar = {}; OVELSE.i = 0; renderLektionVis(); await V(250); } catch (e) { continue; }
      for (var g = 0; g < 12; g++) {
        var vk = vid(); if (!vk) break;
        var fl = [].filter.call(document.querySelectorAll("#lekOevPlads textarea.ova-felt"), function (t) { return t.getClientRects().length; });
        if (fl.length) { sider++; if (l18 && String(l.id) === String(l18.id)) med18 = true; var hv = l.id + " side " + (OVELSE.i + 1);
          var c0 = getComputedStyle(vk); T(!rod(vk) && rgb(c0.backgroundColor) === "rgb(255,255,255)" && rgb(c0.color) === "rgb(104,104,104)" && rgb(c0.borderTopColor) === "rgb(222,222,222)" && parseFloat(c0.borderTopWidth) >= 1, W + " " + hv + ": »Videre« er ikke slukket og hvid, før der er skrevet (" + c0.backgroundColor + ")");
          var i0 = OVELSE.i; vk.click(); await V(150); T(OVELSE.i === i0, W + " " + hv + ": »Videre« gik videre uden svar");
          [].forEach.call(document.querySelectorAll("#lekVis .lk-oev-kn .lsi-forrige, #lekVis .lk-oev-kn [data-ov=senere]"), function (b) { T(!b.classList.contains("ov-tom") && getComputedStyle(b).pointerEvents !== "none", W + " " + hv + ": »" + b.textContent.trim() + "« er slukket"); });
          fl[0].value = "Prøvesvar"; fl[0].dispatchEvent(new Event("input", { bubbles: true })); await V(120);
          vk = vid(); T(vk && rod(vk), W + " " + hv + ": »Videre« bliver ikke rød, når der er skrevet");
          /* gemt svar: siden tegnes igen med svaret i feltet */
          try { ovelseGem(); } catch (e) {} renderLektionVis(); await V(150);
          vk = vid(); T(vk && rod(vk), W + " " + hv + ": et gemt svar tænder ikke »Videre«");
          var fl2 = document.querySelector("#lekOevPlads textarea.ova-felt"); T(fl2 && fl2.value.indexOf("Prøvesvar") > -1, W + " " + hv + ": svaret står ikke i feltet igen");
        }
        if (!vk) break; vk.classList.remove("ov-tom"); var i1 = OVELSE.i; try { ovelseNaeste(); } catch (e) { break; } await V(150); if (OVELSE.i === i1) break;
      }
      try { LEK_OEV = null; OVELSE = null; KURSUS_SVAR[l.id] = {}; ovelseKladdeSlet(l.id); lukLektion(); } catch (e) {} await V(80);
    }
    T(sider >= 5, "prøven fandt kun " + sider + " spørgsmålssider med »Videre« — den måler ikke det, den skal");
    T(med18, "1.8 blev ikke målt");
    console.log("SELE NAESTESLUKT SET " + W + ": " + sider + " spørgsmålssider" + (med18 ? " (med 1.8)" : ""));
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE NAESTESLUKT FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE NAESTESLUKT OK " + W + " (" + n + " tjek)");
}, 2500);
