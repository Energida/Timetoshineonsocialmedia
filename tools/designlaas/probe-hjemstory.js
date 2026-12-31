/* HJEMSTORY · KALFLISER ER ÉT DESIGN OVERALT (Chef 29/12: »HJEM FØLGER MED under samme kontakt KALFLISER_TAENDT … Mål, at slukket stadig er som i dag, og at tændt Hjem og tændt kalender er ens«).
   Prøvedata kun i hukommelsen (et opslag, en story med 3 slides og et forslag i dag). Telefon (390) og computer (1440):
   1) kontakten findes (kalflTil) og er TÆNDT som standard (KALFLISER_TAENDT = true, Idas tre klik 30/12 via Chef: »Ja, de er rigtige« · »Ja, ret de tre tjek« · »Ja, læg dem ud«);
      proben slukker den selv og måler punkt 2 slukket som før, så ingen tjek forsvinder;
   2) slukket: hverken Kalenderen eller Forsiden har KALFLISER-klasser (.kalfl), og storyen står med sin egen titel og »Ikke startet · 3 stories« begge steder, som i dag;
   3) tændt: Forsidens række og Kalenderens flise er ens for opslag, forslag og story — samme etiket, titel og linje under titlen, samme flade (story #F4F7FA med kant #DEDEDE),
      forslaget stiplet #686868 uden fyld og skygge begge steder; på telefonen også samme klasser og samme story-symbol.
   Faldt på live 98562304 (udgave 4046: kontakten findes ikke), består på grenen kalfliser. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900;
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var hel = function (e) { return e ? ren(e.getAttribute("data-hel") || e.textContent) : ""; };
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
  var stiplet = function (cs) { var bi = decodeURIComponent(cs.backgroundImage || ""); return /stroke-dasharray='6 4'/.test(bi) && /#686868/i.test(bi); };
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { localStorage.removeItem("kalfliser"); } catch (e) {}
    tjek(typeof kalflTil === "function", "kontakten KALFLISER (kalflTil) findes ikke");
    tjek(typeof KALFLISER_TAENDT !== "undefined" && KALFLISER_TAENDT === true && typeof kalflTil === "function" && kalflTil() === true, "kontakten KALFLISER er ikke tændt som standard (Idas klik 30/12)");
    try { KALFLISER_TAENDT = false; } catch (e) { window.KALFLISER_TAENDT = false; }   /* slukket måles stadig som i dag */
    tjek(typeof kalflTil === "function" && kalflTil() === false, "kontakten KALFLISER kan ikke slukkes (kalflTil følger ikke KALFLISER_TAENDT)");
    var d = new Date(), D = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "hst-1", titel: "Bag kulissen i køkkenet", type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    IDEER.push({ id: "hst-2", titel: "Story 1", type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", storyserie: [{ t: "Tekst", q: "Hvad tror du?" }, { t: "", q: "Se resultatet" }, { t: "", q: "", s: ["Ja", "Nej"] }, { t: "", q: "", s: ["", ""], m: "" }] } });
    IDEER.push({ id: "hst-3", titel: "Sådan arbejder vi med farver", type: "Reel", format: "Reel", status: "Klar til godkendelse", soejle: "2A", dato: D, brief: { format: "Reel", hvemPerson: "Annette" } });
    var kalTegn = async function () { showTab(8); await V(900); if (PC) { try { calUgeStart = (function () { var m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); m.setHours(0, 0, 0, 0); return m; })(); calVisning("uge"); } catch (e) {} } else { try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} } await V(1000); return document.getElementById(PC ? "screen8" : "kalUgeTlf"); };
    var hjemTegn = async function () { try { HU_OFF = 0; HU_VALGT = null; } catch (e) {} try { document.body.classList.remove("hjem-facit"); showTab(3); renderHome(); hjemUgeTegn(); } catch (e) {} await V(1300);
      return [].filter.call(document.querySelectorAll("#screen3 .hf"), function (x) { return x.getClientRects().length && x.getBoundingClientRect().height > 20; })[0] || null; };
    /* 2) slukket */
    var k0 = await kalTegn(), kt = k0 ? ren(k0.textContent) : "";
    tjek(!!k0 && !k0.querySelector(".kalfl, .kalfl-grid"), "slukket: Kalenderen har KALFLISER-klasser");
    tjek(kt.indexOf("Story 1") > -1 && kt.indexOf("Ikke startet · 3 stories") > -1, "slukket: Kalenderens story står ikke med sin egen titel og »Ikke startet · 3 stories« som i dag");
    var h0 = await hjemTegn(), ht = h0 ? ren(h0.textContent) : "";
    tjek(!!h0 && !h0.querySelector(".kalfl, .kalfl-grid"), "slukket: Forsiden har KALFLISER-klasser");
    tjek(ht.indexOf("Story 1") > -1 && ht.indexOf("Ikke startet · 3 stories") > -1, "slukket: Forsidens story står ikke med sin egen titel og »Ikke startet · 3 stories« som i dag (" + ht.slice(0, 120) + ")");
    /* 3) tændt: Forsiden = Kalenderen */
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var TIT = { "Bag kulissen i køkkenet": "opslag", "Opbygning til deling": "story", "Sådan arbejder vi med farver": "forslag" };
    var form = function (x) { if (!x) return null; var cs = getComputedStyle(x), et = x.querySelector(".uge-et, .hf-et"), t = x.querySelector(".t, .hf-rt > b"), sy = x.querySelector(".hf-sym svg");
      var under = x.querySelector(".hf-rt > .hf-stl") || (t ? [].filter.call(x.children, function (c) { return c !== et && c !== t && synlig(c) && !c.querySelector(".uge-chip") && (t.compareDocumentPosition(c) & 4); })[0] : null);
      return { et: et ? ren(et.textContent) : "", titel: hel(t), under: under ? ren(under.textContent) : "", bg: cs.backgroundColor, kant: cs.borderTopColor, stiplet: stiplet(cs), skygge: cs.boxShadow === "none" ? "ingen" : "ja",
        kl: ["kalfl", "kalfl-story", "kalfl-venter"].filter(function (k) { return x.classList.contains(k); }).join(" "), sym: sy ? sy.innerHTML.replace(/\s+/g, "") : "" }; };
    var find = function (rod, sel) { var ud = {}; [].forEach.call(rod ? rod.querySelectorAll(sel) : [], function (x) { if (!synlig(x)) return; var z = hel(x.querySelector(".t, .hf-rt > b")); if (TIT[z] && !ud[z]) ud[z] = form(x); }); return ud; };
    var k1 = find(await kalTegn(), PC ? ".uge-op" : ".hf-rk"), h1 = find(await hjemTegn(), ".hf-rk");
    Object.keys(TIT).forEach(function (tit) {
      var a = k1[tit], b = h1[tit], sl = TIT[tit];
      tjek(!!a, "tændt: Kalenderen viser ikke »" + tit + "«"); tjek(!!b, "tændt: Forsiden viser ikke »" + tit + "«"); if (!a || !b) return;
      ["et", "titel", "under", "bg", "kant", "stiplet", "skygge"].forEach(function (k) { tjek(a[k] === b[k], "tændt " + W + ": »" + tit + "« (" + sl + ") er ikke ens på Forsiden og i Kalenderen — " + k + ": Forsiden »" + b[k] + "«, Kalenderen »" + a[k] + "«"); });
      tjek(b.kl.indexOf("kalfl") === 0, "tændt " + W + ": Forsidens »" + tit + "« har ikke KALFLISER-formen");
      if (!PC) { tjek(a.kl === b.kl, "tændt telefon: »" + tit + "« har forskellige klasser (Forsiden »" + b.kl + "«, Kalenderen »" + a.kl + "«)"); tjek(a.sym === b.sym, "tændt telefon: »" + tit + "« har forskelligt symbol på Forsiden og i Kalenderen"); }
      if (sl === "story") tjek(b.bg === "rgb(244, 247, 250)" && b.under === "3 stories" && b.titel === "Opbygning til deling", "tændt " + W + ": Forsidens story er ikke #F4F7FA med skabelonens navn og »3 stories« (" + b.bg + " · " + b.titel + " · " + b.under + ")");
      if (sl === "forslag") tjek(b.stiplet && b.skygge === "ingen", "tændt " + W + ": Forsidens forslag er ikke stiplet #686868 uden skygge");
    });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = true; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE HJEMSTORY FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMSTORY FEJLET " + fejl.length + " " + innerWidth : "SELE HJEMSTORY OK " + innerWidth + ": " + n + " tjek — KALFLISER tændt som standard; slukket som i dag; tændt er Forsiden og Kalenderen ens for opslag, forslag og story");
}, 400);
