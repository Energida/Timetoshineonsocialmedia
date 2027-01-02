/* KALFLKLIPENS (Chef 2/1, KALFL-FART2: klippet stoler på canvas uden måling i siden, når der er KALFL_KLIP_MARGEN px luft på begge sider af grænsen):
   udfaldet skal være tegn for tegn det samme, som sidens egen binære søgning giver. Prøven tænder KALFLISER, lægger 210 opslag og stories med blandede titler
   (korte, lange, æøå, versaler, tal, tegn) og fire søjler i ugen (kun i hukommelsen) og holder hver synlig titel og hver uges søjle-visning (chip eller tekst) op mod sandheden:
   · titlen: hel tekst, hvis den passer i siden; ellers det længste klip (kalflSkaar), der passer — målt i siden med scrollWidth, som reserven gør
   · søjlerne: tekst (klassen kalfl-sjtekst), præcis når en chip i ugen står på mere end én linje med chippens egen stil (klassen taget af under målingen)
   Visninger: uge og måned i Kalenderen og Forsiden. Skriver også den største afvigelse mellem canvas og siden (px) og antal childList-ændringer på hele siden
   ved et skift Kalenderen → Forsiden uden ændringer. 0 afvigelser kræves. Falder på en variant uden kontrol (alt regnes sikkert), består på rettelsen.
   Udskrift: SELE KALFLKLIPENS OK <bredde>: … | SELE KALFLKLIPENS FEJL <bredde> (…) */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, PC = W > 900, fejl = [], n = 0, info = [], maks = 0, afv = 0;
  var T = function (b, t) { n++; if (!b) fejl.push(t); return !!b; };
  var sel = function (rod) { return [].filter.call(rod.querySelectorAll(KALFL_KLIP_SEL), function (e) { return e.getClientRects().length; }); };
  var passer = function (e) { return e.scrollWidth <= e.clientWidth + 0.5; };
  var tom = function () { try { if (KALFL_KLIP_MO) KALFL_KLIP_MO.takeRecords(); } catch (e) {} };
  /* sandheden for én titel: sidens egen binære søgning (som reserven i kalflKlip) */
  var sand = function (e, hel) { var vis = e.textContent, ud; e.textContent = hel;
    if (passer(e)) ud = hel; else { var m = /^(\d+[A-Za-zÆØÅæøå]?\s*·\s*)\S/.exec(hel), min = m ? m[1].length + 1 : 1, lo = min, hi = hel.length - 1; ud = kalflSkaar(hel, min);
      while (lo <= hi) { var md = (lo + hi) >> 1, t = kalflSkaar(hel, md); e.textContent = t; if (passer(e)) { ud = t; lo = md + 1; } else hi = md - 1; } }
    /* canvas mod siden for den hele tekst (samme regel som kalflKlipBredde) */
    try { e.textContent = hel; var r = document.createRange(); r.selectNodeContents(e); var wd = r.getBoundingClientRect().width, cs = getComputedStyle(e), wc = kalflKlipBredde(cs, hel); if (!isNaN(wc)) maks = Math.max(maks, Math.abs(wd - wc)); } catch (x) {}
    e.textContent = vis; return ud; };
  var tjekSide = function (navn, rod) { var el = sel(rod), d = [];
    el.forEach(function (e) { var hel = e.getAttribute("data-hel") || e.textContent, s = sand(e, hel); if (s !== e.textContent) d.push("»" + e.textContent.slice(0, 30) + "« skulle være »" + s.slice(0, 30) + "«"); });
    /* søjlerne: hver side med chips */
    var chips = [].filter.call(rod.querySelectorAll(".uge-op.kalfl .uge-chip"), function (c) { return c.getClientRects().length; }), sj = "";
    if (chips.length) { var har = rod.classList.contains("kalfl-sjtekst"); rod.classList.remove("kalfl-sjtekst"); var to = chips.some(function (c) { return kalflSjLinjer(c) > 1; }); rod.classList.toggle("kalfl-sjtekst", har);
      sj = " · søjler " + (har ? "tekst" : "chip"); if (har !== to) d.push("søjlerne står som " + (har ? "tekst" : "chip") + ", skulle være " + (to ? "tekst" : "chip")); }
    tom(); afv += d.length;
    /* udfaldet til før/efter-sammenligningen (samme datasæt): hver titel som [hel, vist] og søjlevisningen */
    try { var ud = el.map(function (e) { return [e.getAttribute("data-hel") || e.textContent, e.textContent]; }); console.log("SELE KALFLKLIPENS UD " + W + " " + navn + " " + (chips.length ? (rod.classList.contains("kalfl-sjtekst") ? "tekst" : "chip") : "-") + " " + JSON.stringify(ud)); } catch (x) {}
    T(!d.length, W + " · " + navn + ": " + d.length + " af " + el.length + " titler/søjler afviger (" + d.slice(0, 3).join(" · ") + ")");
    info.push(navn + " " + el.length + sj); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    T(typeof kalflTil === "function" && kalflTil() === true && typeof kalflSkaar === "function" && typeof kalflKlipBredde === "function", W + ": KALFLISER eller klippets funktioner findes ikke");
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var man = new Date(); man.setHours(12, 0, 0, 0); man.setDate(man.getDate() - ((man.getDay() + 6) % 7));
    var ORD = ["Tre gaver til hende", "Vinterjakken", "Sådan vælger du den rigtige størrelse", "ÆBLESKIVER OG GLØGG", "Nyt i butikken", "Weekendens tilbud: 20 % på alt", "Bag om Studio Nord", "Kundens favorit", "Ø", "Kl. 17.30 i morgen – kom forbi!", "Den store guide til vinterens farver, stoffer og snit i 2027", "«Hvorfor?» — spørg os", "WWWWWWWWWWWWWWWW", "iiiiiiiiiiiiiiiiiiiiiiii", "Prøveopslag med en meget lang titel, der aldrig kan stå på én linje i en flise",
      "🎄 Jul i butikken 🎁✨", "Nyt 👗", "😀😀😀😀😀😀😀😀😀😀😀😀", "A", "Åbent", "ÆØÅ ÆØÅ ÆØÅ ÆØÅ ÆØÅ ÆØÅ", "Slutter med mellemrum   ", "Tilbud ", "æøå æøå æøå æøå æøå æøå æøå æøå æøå æøå"];
    /* titler, der slutter med et tegn lige ved grænsen: »Tre gaver til hende« forlænget ét tegn ad gangen (a, aa, aaa …) */
    for (var g = 1; g <= 24; g++) ORD.push("Tre gaver til hende" + " abcdefghijklmnopqrstuvwxyzæøå".slice(0, g));
    var SJ = ["1A", "1B", "2A", "2B"];
    for (var i = 0; i < 240; i++) { var d = new Date(man), st = i % 11 === 0; d.setDate(man.getDate() + (i % 7));
      IDEER.push({ id: "kke-" + i, titel: ORD[i % ORD.length] + (i % 3 ? "" : " " + (i + 1)), type: st ? "Story" : "Reel", format: st ? "Story" : "Reel", status: "Planlagt", soejle: SJ[i % 4], dato: iso(d), brief: { format: st ? "Story" : "Reel", hvemPerson: i % 2 ? "Anna" : "Mette · Sara", tid: "17:30" } }); }
    showTab(8); await V(1500);
    if (PC) { try { calUgeStart = new Date(man); calUgeStart.setHours(0, 0, 0, 0); calVisning("uge"); } catch (e) {} } else { try { renderCalendar(); } catch (e) {} }
    await V(1200); tjekSide("uge", document.getElementById("screen8"));
    if (PC) { try { calVisning("maaned"); } catch (e) {} await V(1200); tjekSide("måned", document.getElementById("screen8")); try { calVisning("uge"); } catch (e) {} await V(1200); }
    /* K→F uden ændringer: childList-ændringer på hele siden */
    var cl = 0, mo = new MutationObserver(function (r) { r.forEach(function (x) { if (x.type === "childList") cl++; }); });
    mo.observe(document.body, { childList: true, subtree: true }); showTab(3); await V(900); mo.disconnect(); info.push("K→F childList " + cl);
    tjekSide("Forsiden", document.getElementById("screen3"));
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  info.push("største afvigelse canvas/side " + (Math.round(maks * 100) / 100) + " px");
  var U = fejl.length ? "SELE KALFLKLIPENS FEJL " + W + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ").slice(0, 900) + " | " + info.join(" · ") : "SELE KALFLKLIPENS OK " + W + ": " + n + " tjek, 0 afvigelser — " + info.join(" · ");
  console.log(U); console.log("@@KALFLKLIPENS " + U);
}, 2500);
