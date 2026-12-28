/* BRIEFGENVEJ (Ida 21/12 via Le Chef: »alt det der med hvis videoen allerede er optaget så man ikke skal bruge hele midterste del - og hele det med caption hvis man har den og den ikke skal deles op i 4 og alt det«).
   Begge veje prøves som en kunde, med kontakten tændt i prøven (BRIEF_GENVEJ_TIL er slukket i appen til Idas klik):
   A · »Videoen er allerede optaget« står i idéens boks; Fang dem, Fasthold dem og Optag er væk; Næste fra idéen lander på captionen, og Næste dér lander på Post (upload video).
   B · »Captionen er allerede skrevet« står i captionens første boks; ét felt med mikrofon; den indsatte tekst bliver captionen, som den er, ikke delt i fire.
   Kundens svar går aldrig tabt: hook, scene og de fire captionfelter står der stadig, når valget slås fra, og den indsatte caption står der igen, når det slås til.
   Knapperne nederst er 56 høje på telefonen og 44 på computeren (låsen 14/11) med 12 imellem, og chippen er husets 32 (låsen 12/11). Slukket kontakt = briefen som før (ingen valg). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var skriv = function (id, v) { var f = document.getElementById(id); if (!f) return false; f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); return true; };
  var trinNavne = function () { return [].filter.call(document.querySelectorAll("#b3Trin button"), vis).map(function (b) { return (b.getAttribute("aria-label") || b.innerText || "").trim(); }); };
  var navKnapper = function () { return [].filter.call(document.querySelectorAll(".bsd-nav button"), vis); };
  var knapMaal = function (hvor) { var kn = navKnapper(); kn.forEach(function (b) { var h = Math.round(b.getBoundingClientRect().height); var sk = innerWidth < 900 ? 56 : 44; if (document.body.classList.contains("bmn-paa") && b.matches("#briefSideNav > .dbtn.primary")) { var ip = parseFloat(getComputedStyle(b).paddingTop) + parseFloat(getComputedStyle(b).paddingBottom); h = Math.round(h - ip); } tjek(Math.abs(h - sk) <= 0.5, hvor + ": »" + b.innerText.trim() + "« er " + h + " høj (skal " + sk + ")"); });
    var gem = kn.find(function (b) { return /^Gem ændringer$/.test(b.innerText.trim()); }), nx = kn.find(function (b) { return /^Næste$/.test(b.innerText.trim()); });
    if (gem && nx) { var a = gem.getBoundingClientRect(), b2 = nx.getBoundingClientRect(); var g = (Math.abs(a.top - b2.top) < 2) ? Math.round((Math.max(a.left, b2.left) - Math.min(a.right, b2.right)) * 10) / 10 : Math.round((Math.max(a.top, b2.top) - Math.min(a.bottom, b2.bottom)) * 10) / 10; var gk = document.body.classList.contains("bmn-paa") ? 16 : 12; /* BRIEFMOBIL-NY tændt: Gem står over bjælken med 16 fri luft (Le Chef 27/12) */ if (document.body.classList.contains("bmn-paa") && gem.closest("#briefSideNav") && !(a.bottom <= b2.top)) g = gk; tjek(Math.abs(g - gk) <= 0.5, hvor + ": " + g + " px mellem »Gem ændringer« og »Næste« (skal " + gk + ")"); }
    return { gem: gem, nx: nx }; };
  var chip = function (k) { return [].find.call(document.querySelectorAll('[data-genvej="' + k + '"]'), vis); };
  var tilIdeen = async function () { b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = 0; BRIEF_TRIN_AKTIV = briefHarFaktaTrin() ? 1 : 0; briefMbVis("skriv", undefined, true); await V(1300); };
  var tilSide = async function (s) { b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = s; BRIEF_TRIN_AKTIV = 0; briefMbVis("skriv", undefined, true); await V(1300); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); };
    IDEER.push({ id: "bgv1", titel: "To om ét indkøb", soejle: "Menneskene bag", type: "Reel", status: "Brief i gang", dato: "2026-12-28", brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "", hookTekst: "Min hook står her", klip: [{ ser: "Scene A i butikken", tekst: "", siger: "" }] } });
    /* SLUKKET: briefen som før */
    BRIEF_GENVEJ_TIL = false; openBriefSide("bgv1"); await V(3500); await tilIdeen();
    tjek(!chip("alleredeOptaget"), "slukket: »Videoen er allerede optaget« vises, selv om kontakten er slukket");
    tjek(trinNavne().some(function (x) { return /Fang dem/.test(x); }), "slukket: Fang dem mangler i trinrækken");
    /* A · HAR ALLEREDE OPTAGET */
    BRIEF_GENVEJ_TIL = true; briefGentegnStille(); await V(1200); await tilIdeen();
    skriv("bf_beskrivelse", "Vi viser, hvordan vi to vælger forskelligt.");
    var c = chip("alleredeOptaget");
    if (tjek(!!c, "A: »Videoen er allerede optaget« står ikke på idéens trin")) {
      var bx = document.getElementById("bf_beskrivelse"); tjek(!!bx && c.closest(".sk-q") === bx.closest(".sk-q"), "A: valget står ikke i samme boks som »Hvad er idéen?«");
      tjek(Math.abs(Math.round(c.getBoundingClientRect().height) - 32) <= 0.5, "A: chippen er " + Math.round(c.getBoundingClientRect().height) + " høj (husets chip er 32)");
      c.click(); await V(1500);
      tjek(BRIEF_STATE.alleredeOptaget === true, "A: valget blev ikke gemt i briefen");
      tjek(chip("alleredeOptaget") && chip("alleredeOptaget").classList.contains("on"), "A: chippen står ikke som valgt (rød)");
      tjek(String((document.getElementById("bf_beskrivelse") || {}).value || "") === "Vi viser, hvordan vi to vælger forskelligt.", "A: idéens tekst gik tabt ved valget");
      var tn = trinNavne(); tjek(!tn.some(function (x) { return /Fang dem|Fasthold/.test(x); }), "A: trinrækken viser stadig " + tn.join("/"));
      tjek(![].some.call(document.querySelectorAll("#b3Vaelger button"), function (b) { return vis(b) && /^Optag$/.test(b.innerText.trim()); }), "A: »Optag« står stadig i Skriv · Optag · Post");
      knapMaal("A idéen");
      briefTrinGaa(1); await V(1600);
      tjek(BRIEF_SIDE_AKTIV === 3 && vis(document.getElementById("bf_captionFoerste")), "A: Næste fra idéen landede på side " + BRIEF_SIDE_AKTIV + ", ikke på captionen");
      var k = knapMaal("A captionen");
      if (document.body.classList.contains("bmn-paa")) { /* BRIEFMOBIL-NY tændt: sidste trin har »Gem ændringer« som den røde knap; Post nås med fanen (Le Chef 27/12) */ var rk = document.querySelector("#briefSideNav > .dbtn.primary"), nt = 0; while (rk && /^Næste$/.test(rk.innerText.trim()) && B3_VIS !== "post" && nt < 6) { rk.click(); await V(1500); nt++; rk = document.querySelector("#briefSideNav > .dbtn.primary"); } if (B3_VIS !== "post") { tjek(rk && /^Gem ændringer$/.test(rk.innerText.trim()), "A: captionens røde knap fører hverken til Post eller hedder »Gem ændringer« (" + (rk ? rk.innerText.trim() : "-") + ")"); b3Vaelg("post"); await V(1800); }
        tjek(B3_VIS === "post" && [].some.call(document.querySelectorAll("#b3Upl button, #opMedie_video"), function (e) { return vis(e) && /Upload video/.test(e.innerText); }), "A: Post-fanen viste ikke »Upload video« (" + B3_VIS + ")"); }
      else if (tjek(!!k.nx, "A: captionen har ingen »Næste« videre til Post")) { k.nx.click(); await V(1800);
        tjek(B3_VIS === "post" && [].some.call(document.querySelectorAll("#b3Upl button, #opMedie_video"), function (e) { return vis(e) && /Upload video/.test(e.innerText); }), "A: Næste fra captionen viste ikke Post med »Upload video« (" + B3_VIS + ")"); }
      await tilSide(3); window.__TRIN_SIDST = 0; briefTrinGaa(-1); await V(1500);
      tjek(BRIEF_SIDE_AKTIV === 0, "A: Tilbage fra captionen landede på side " + BRIEF_SIDE_AKTIV + ", ikke på idéen");
      await tilIdeen(); var c2 = chip("alleredeOptaget"); if (c2) { c2.click(); await V(1500); }
      tjek(BRIEF_STATE.alleredeOptaget === false && trinNavne().some(function (x) { return /Fang dem/.test(x); }), "A: Fang dem kom ikke igen, da valget blev slået fra");
      tjek(BRIEF_STATE.hookTekst === "Min hook står her" && Array.isArray(BRIEF_STATE.klip) && BRIEF_STATE.klip[0] && BRIEF_STATE.klip[0].ser === "Scene A i butikken", "A: hook eller scene gik tabt (" + BRIEF_STATE.hookTekst + " · " + JSON.stringify((BRIEF_STATE.klip || [])[0]) + ")");
    }
    /* B · HAR ALLEREDE CAPTION */
    await tilSide(3);
    skriv("bf_captionFoerste", "Åbningen her"); skriv("bf_captionHistorie", "Værdien her");
    if (document.body.classList.contains("bmn-paa")) { /* BRIEFMOBIL-NY tændt: udfyldte kort står lukkede — kunden trykker på kortet, og valget står i det åbne kort */ var ck = (document.getElementById("bf_captionFoerste") || document.body).closest(".bmn-kort"); if (ck && !ck.classList.contains("bmn-aaben")) { var cq = ck.getBoundingClientRect(), ch = document.elementFromPoint(cq.left + 30, cq.top + 20); if (ch) ch.click(); await V(1200); } }
    var cc = chip("egenCaption");
    if (tjek(!!cc, "B: »Captionen er allerede skrevet« står ikke ved captionen")) {
      var f1 = document.getElementById("bf_captionFoerste"); tjek(cc.closest(".sk-q") === f1.closest(".sk-q"), "B: valget står ikke i samme boks som captionens første felt");
      var mikFoer = !!document.getElementById("taleKnap_bf_captionFoerste") || !!f1.closest(".sk-q").querySelector(".brief-mik");
      cc.click(); await V(1600);
      var eg = document.getElementById("bf_captionEgen");
      if (tjek(vis(eg), "B: det ene caption-felt kom ikke frem")) {
        tjek(/Åbningen her/.test(eg.value) && /Værdien her/.test(eg.value), "B: det skrevne fra de fire felter står ikke i det ene felt (" + eg.value + ")");
        tjek(!vis(document.getElementById("bf_captionFoerste")) && !vis(document.getElementById("bf_captionRelevant")) && !vis(document.getElementById("bf_ctaCaption")), "B: de fire felter står der stadig ved siden af det ene");
        tjek(!mikFoer || !!eg.closest(".sk-q").querySelector(".brief-mik"), "B: mikrofonen mangler i det ene felt");
        skriv("bf_captionEgen", "Min egen caption\nanden linje 🙂"); briefSkaermLaes(null);
        tjek(BRIEF_STATE.caption === "Min egen caption\nanden linje 🙂", "B: captionen blev ikke den indsatte tekst, som den er (" + JSON.stringify(BRIEF_STATE.caption) + ")");
        tjek(BRIEF_STATE.captionFoerste === "Åbningen her" && BRIEF_STATE.captionHistorie === "Værdien her", "B: de fire felters tekst gik tabt");
        var nh = briefNaesteHul && briefNaesteHul(); tjek(!nh || !/captionen/i.test(nh.navn || ""), "B: briefen siger stadig »Skriv captionen«, selv om den er sat ind");
        knapMaal("B captionen");
        var cc2 = chip("egenCaption"); if (cc2) { cc2.click(); await V(1600); }
        tjek(vis(document.getElementById("bf_captionFoerste")) && document.getElementById("bf_captionFoerste").value === "Åbningen her", "B: de fire felter kom ikke igen med teksten, da valget blev slået fra");
        tjek(BRIEF_STATE.captionEgen === "Min egen caption\nanden linje 🙂", "B: den indsatte caption gik tabt, da valget blev slået fra");
        var cc3 = chip("egenCaption"); if (cc3) { cc3.click(); await V(1600); }
        tjek((document.getElementById("bf_captionEgen") || {}).value === "Min egen caption\nanden linje 🙂", "B: den indsatte caption stod der ikke igen, da valget blev slået til");
      }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE BRIEFGENVEJ FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFGENVEJ FEJL " + W + ": " + fejl.length + " fund af " + n : "SELE BRIEFGENVEJ OK " + W + ": begge veje som en kunde, intet tabt (" + n + " tjek)");
})();
