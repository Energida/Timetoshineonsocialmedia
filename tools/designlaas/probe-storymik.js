/* STORYMIK (ren fejl 22/12, regel 6; byggetrådens uafhængige 1:1 af STORYFUNK): i storyens redigering manglede mikrofonen i Spørgsmål, Svar 1/2 og Tekst — Manus havde den.
   Låsen 20/11: »mikrofonen fjernes aldrig fra fritekstfelter«. Prøven åbner en story-brief med tekst og meningsmåling, åbner værktøjerne »Tekst«, »Måling« og »Video« i storyen
   og kræver, at hvert synligt skrivefelt dér har husets mikrofon (.ark-mik-felt, 36 px som alle husets mikrofoner, taleToggle med feltets id) inde i feltet nederst til højre, uden at teksten løber ind under den.
   Kan browseren ikke tale (ingen SpeechRecognition), har Manus heller ingen mikrofon; så siger prøven det og måler kun, at felterne står i husets mikrofon-vært. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  var kanTale = !!(window.SpeechRecognition || window.webkitSpeechRecognition), maalt = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    try { briefAutosavePlan = function () {}; } catch (e) {} window.kursusBlobGem = function () {};
    IDEER.push({ id: "smik1", titel: "PRØVE Story", soejle: "Story", type: "Story", status: "Planlagt", dato: "2026-12-22", brief: { format: "Story", storytype: "Opbygning til deling",
      storyserie: [{ t: "Tekst", tOn: true, q: "Hvad gør du først mandag morgen?", pOn: true, pq: "Kaffe eller te?", s: ["Kaffe", "Te"], m: "" }] } });
    try { openBriefSide("smik1"); } catch (e) { fejl.push("briefen: " + e.message); }
    for (var w = 0; w < 30 && !document.querySelector("#storySerie .ss-el"); w++) await V(250);
    await V(700);
    var felt = function (f, navn) {
      if (!syn(f)) return; maalt.push(navn);
      var vt = f.parentElement;
      T(!!vt && vt.classList.contains("ark-mik-vaert"), W + " " + navn + ": feltet står ikke i husets mikrofon-vært (.ark-mik-vaert)");
      var m = vt && [].find.call(vt.children, function (c) { return c.classList && c.classList.contains("ark-mik-felt"); });
      if (document.body.classList.contains("redrum-til")) { /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12, REDRUM_TAENDT): når rummet er åbent, måles rummets udgave af kravet */ T(!m || !syn(m), W + " " + navn + ": mikrofonen står i billedredigeringen (lås 23/12: »fjern microfonen fra alle disse redigeringsværktøjer«)"); return; }
      if (!kanTale) return;
      T(!!m && syn(m), W + " " + navn + ": mikrofonen mangler");
      if (!m || !syn(m)) return;
      var q = m.getBoundingClientRect(), fq = f.getBoundingClientRect(), pr = parseFloat(getComputedStyle(f).paddingRight) || 0;
      var rs = 36; T(Math.round(q.width) === rs && Math.round(q.height) === rs, W + " " + navn + ": mikrofonen er " + Math.round(q.width) + "×" + Math.round(q.height) + " (skal være " + rs + " som husets mikrofon)");
      T(q.left >= fq.left - 0.5 && q.right <= fq.right + 0.5 && q.top >= fq.top - 0.5 && q.bottom <= fq.bottom + 0.5, W + " " + navn + ": mikrofonen står uden for feltet");
      T(Math.round(fq.right - q.right) === 8, W + " " + navn + ": mikrofonen står " + Math.round(fq.right - q.right) + " px fra højre kant (skal være 8 som Manus)"); T(fq.right - q.left + 4 <= pr + 0.5, W + " " + navn + ": under 4 px luft mellem teksten og mikrofonen (polstring " + pr + " px, mikrofonen " + Math.round(fq.right - q.left) + " px fra højre kant)");
      T(new RegExp("taleToggle\\('" + f.id + "'\\)").test(m.getAttribute("onclick") || ""), W + " " + navn + ": mikrofonen taler ikke ind i netop dette felt (" + (m.getAttribute("onclick") || "") + ")");
    };
    var vk = function (id) { return document.querySelector('#storySerie .ss-el .sf-vaerk .sf-vk[data-vk="' + id + '"]'); };
    var aabn = async function (id, tjek) { var k = vk(id); if (!k) return false; k.click(); await V(600); if (tjek && !document.querySelector(tjek + ":not([hidden])") || (tjek && !syn(document.querySelector(tjek)))) { k = vk(id); if (k) { k.click(); await V(600); } } return true; };   /* et værktøj, der stod åbent, lukkes af klikket: så klikkes igen */
    if (await aabn("tekst", "#storySerie textarea.ss-tx")) [].forEach.call(document.querySelectorAll("#storySerie textarea.ss-tx"), function (t, k) { felt(t, "Tekst " + (k + 1)); });
    else [].forEach.call(document.querySelectorAll("#storySerie textarea.ss-tx"), function (t, k) { felt(t, "Tekst " + (k + 1)); });
    await aabn("maaling", "#storySerie textarea[id$='_q']");
    felt(document.querySelector("#storySerie textarea[id$='_q']"), "Spørgsmål");
    [].forEach.call(document.querySelectorAll("#storySerie input[id*='_s']"), function (t) { felt(t, "Svar " + (Number(t.id.replace(/^.*_s/, "")) + 1)); });
    /* samme lodrette linje: alle mikrofoner i Måling står lige langt fra feltets højre kant */
    var hk = [].map.call(document.querySelectorAll("#storySerie .ss-mik .ark-mik-felt"), function (m) { var f = m.parentElement.querySelector("textarea,input"); return syn(m) && f ? Math.round(f.getBoundingClientRect().right - m.getBoundingClientRect().right) : null; }).filter(function (x) { return x !== null; });
    T(hk.every(function (x) { return x === hk[0]; }), W + ": mikrofonerne står ikke i samme lodrette linje (afstand til højre kant: " + hk.join(", ") + " px)");
    T(maalt.indexOf("Spørgsmål") > -1 && maalt.indexOf("Svar 1") > -1 && maalt.indexOf("Svar 2") > -1 && maalt.some(function (x) { return /^Tekst/.test(x); }), W + ": prøven nåede ikke alle felter (målt: " + maalt.join(", ") + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE STORYMIK FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE STORYMIK FEJLET " + fejl.length + " " + W : "SELE STORYMIK OK " + W + " (" + n + " tjek: " + maalt.join(", ") + (kanTale ? "" : " — browseren kan ikke tale, kun værten målt") + ")");
}, 400);
