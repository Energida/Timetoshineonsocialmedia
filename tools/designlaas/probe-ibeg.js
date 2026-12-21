/* IBEG (Idas »Ja, læg det ud« 20/12 via Le Chef på kundeporten: »Er du sikker på, at kunden skal se det nu? Kunderne får en fane »Energidas idébank« ved siden af Min idébank med de idéer, du har slået på Udgivet i Content Studio. Kladder og dine private idéer ses aldrig. På telefonen står fanerne på to linjer.«)
   Kundens Idébank med prøvens rækker i hukommelsen (intet hentes eller gemmes): kontakten er tændt, fire faner (Min idébank · Energidas idébank · Inspiration · Arkiv) står helt inden for skærmen, ingen dobbelt Inspiration, Energidas fane viser kun de udgivne idéer, aldrig kladden, og spørger kun energida_idebank med udgivet = true. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth, ud = false;
  var slut = function () { if (ud) return; ud = true; console.log(fejl.length ? "SELE IBEG FEJL " + B + ": " + fejl.join(" | ") + " | " + fejl.length + " fund" : "SELE IBEG OK " + B + ": kundens fane »Energidas idébank« viser kun udgivne idéer, fire faner inden for skærmen (" + n + " tjek)"); };
  setTimeout(function () { T(false, "prøven blev ikke færdig på 40 sek."); slut(); }, 40000);
  try {
    for (var v = 0; v < 80 && typeof ibnFaneVis !== "function"; v++) await V(150);
    ["turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    T(typeof IB_EG_KUNDE !== "undefined" && IB_EG_KUNDE === true, "kontakten IB_EG_KUNDE er ikke tændt (Idas »Ja, læg det ud« 20/12)");
    var RK = [
      { id: "u1", titel: "IBEG udgivet et", beskrivelse: "", soejle: null, mappe: null, tags: [], udgivet: true, created_at: "2026-12-18T09:00:00Z" },
      { id: "u2", titel: "IBEG udgivet to med en meget lang titel, der skal kunne stå på en telefon uden at gå ud over kanten", beskrivelse: "", soejle: null, mappe: null, tags: [], udgivet: true, created_at: "2026-12-17T09:00:00Z" },
      { id: "u3", titel: "IBEG udgivet tre", beskrivelse: "", soejle: null, mappe: null, tags: [], udgivet: true, created_at: "2026-12-16T09:00:00Z" },
      { id: "k1", titel: "IBEG KLADDE MÅ ALDRIG SES", beskrivelse: "", soejle: null, mappe: null, tags: [], udgivet: false, created_at: "2026-12-19T09:00:00Z" } ];
    var kald = [];
    var g = sb.from.bind(sb), ida = []; sb.from = function (tab) {
      /* IDAENERGIDA (Le Chef 20/12: »kladder og IDAENERGIDA vises aldrig«): enhver anden tabel, der spørges med kode IDAENERGIDA, svarer med Idas private idé — den må aldrig spørges efter og aldrig ses */
      if (tab !== "energida_idebank") { var q = g(tab), og = { tab: tab, ida: false }; return new Proxy(q, { get: function (t, nv) { if (nv === "eq") return function (a2, c2) { if (/IDAENERGIDA/i.test(String(c2))) { og.ida = true; ida.push(tab); } q.eq(a2, c2); return this; }; if (nv === "then" && og.ida) return function (ok, no) { return Promise.resolve({ data: [{ id: "ida1", kode: "IDAENERGIDA", titel: "IBEG IDAENERGIDA PRIVAT MÅ ALDRIG SES", udgivet: true }], error: null }).then(ok, no); }; var v = t[nv]; return typeof v === "function" ? function () { var r = v.apply(t, arguments); return r === t ? this : r; } : v; } }); } var k = { tab: tab, eq: [] }; kald.push(k); var b = { select: function () { return b; }, eq: function (a, c) { k.eq.push(a + "=" + c); return b; }, order: function () { return b; }, limit: function () { return b; }, then: function (ok, no) { return Promise.resolve({ data: RK.map(function (r) { return Object.assign({}, r); }), error: null }).then(ok, no); } }; return b; };
    try { IB_EG = { kode: "", rows: [], hentet: false, henter: false, fejl: false }; } catch (e) {}
    try { showTab(2); } catch (e) {} await V(1500);
    try { ibnFaneTegn(); } catch (e) {} await V(300);
    var synlige = function () { return [].filter.call(document.querySelectorAll("#screen2 button, #screen2 [role=button]"), function (b) { var q = b.getBoundingClientRect(); return b.getClientRects().length && q.width > 0 && getComputedStyle(b).visibility !== "hidden"; }); };
    var navne = ["Min idébank", "Energidas idébank", "Inspiration", "Arkiv"];
    navne.forEach(function (nv) { var f = synlige().filter(function (b) { return b.textContent.replace(/\s+/g, " ").trim() === nv; });
      T(f.length >= 1, "fanen »" + nv + "« ses ikke");
      T(f.length <= 1, "fanen »" + nv + "« står " + f.length + " gange");
      f.forEach(function (b) { var q = b.getBoundingClientRect(); T(q.left >= 0 && q.right <= innerWidth + 0.5, "fanen »" + nv + "« går ud over skærmkanten (" + Math.round(q.left) + "–" + Math.round(q.right) + ")"); }); });
    try { ibnFaneVis("energida"); } catch (e) { T(false, "ibnFaneVis kastede " + e.message); } await V(1500);
    var tekst = document.getElementById("screen2").innerText;
    T(/IBEG udgivet et/.test(tekst) && /IBEG udgivet tre/.test(tekst), "de udgivne idéer ses ikke i Energidas idébank");
    T(!/IBEG KLADDE/.test(tekst), "kladden ses hos kunden");
    T(!/IBEG KLADDE/.test(document.body.innerText), "kladden står et sted på siden");
    T(!/IDAENERGIDA PRIVAT/.test(document.body.innerText), "Idas private idé (IDAENERGIDA) ses hos kunden");
    T(ida.length === 0, "kundens visning spørger efter IDAENERGIDA (" + ida.join(", ") + ")");
    T(kald.length >= 1, "Energidas idébank hentes ikke");
    T(kald.every(function (k) { return k.eq.indexOf("udgivet=true") >= 0; }), "hentningen spørger ikke kun efter udgivet = true");
    T(synlige().filter(function (b) { return b.textContent.replace(/\s+/g, " ").trim() === "Energidas idébank" && b.classList.contains("on"); }).length === 1, "fanen »Energidas idébank« er ikke markeret, når den er valgt");
    [].forEach.call(document.querySelectorAll("#screen2 .ibn-eg"), function (k) { if (!k.getClientRects().length) return; var q = k.getBoundingClientRect(); T(q.left >= 0 && q.right <= innerWidth + 0.5, "en idé fra Energida går ud over skærmkanten"); });
    try { ibnFaneVis("min"); } catch (e) {} await V(900);
    T(!/IBEG udgivet et/.test(document.getElementById("screen2").innerText), "Energidas idéer står i Min idébank");
  } catch (e) { T(false, "prøven kastede " + e.message); }
  slut();
}, 2500);
