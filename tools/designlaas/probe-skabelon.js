/* SKABELON · mailskabeloner i Ny mail (Ida 30/12: »kunne vi oprette skabeloner? fx med denne mail så jeg har den ?«) + »Åbnet« aldrig tom (Chef 30/12). Kun med MAILOUT_CRMSEND tændt i prøven; basen er en stub.
   1 · »Gem som skabelon«: navneforslaget er emnet; gemt ordret (også {fornavn} og links) og ALDRIG modtagere · 2 · »Skabeloner« viser navnene; et tryk i en tom mail sætter emne og tekst ind
   3 · har hun skrevet noget, spørges der først; Annuller beholder hendes tekst · 4 · at rette i mailen ændrer aldrig skabelonen · 5 · omdøb; to med samme navn skilles ad med datoen
   6 · slet med fortryd · 7 · fra en sendt mail, ordret · 8 · »Åbnet«: »Måles ikke« / »1 af 2 måles«, tryk viser hvem; »Klikket« viser 0 */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, C: CUSTOMERS, KLAR: MAILOUT_KLAR, D: MAILOUT_DATA, TL: CRM_TAGS_LOFTE, HK: husKvit }, LAGER = [], fortryd = null, kvit = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    if (typeof mailSkabListe !== "function") throw new Error("skabelonerne er ikke bygget");
    CUSTOMERS = [{ id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", spor_ok: true }, { id: "k2", kunde: "Prøvecaféen", kontaktperson: "Bo Prøve", email: "bo@eksempel.dk", status: "Kunde", spor_ok: false }];
    CRM_TAGS_LOFTE = Promise.resolve(); MAILOUT_KLAR = true; MAILOUT_TILFILTER = true; MAILOUT_SKAB = true;
    husKvit = function (t, f) { kvit.push(t); fortryd = f || null; };
    var kaede = function (tabel) { var f = {}, op = null, v2 = null; var k = { then: function (a, b) { return Promise.resolve(svar()).then(a, b); } };
      var svar = function () { if (tabel !== "skema_svar") return { data: [], error: null };
        var hit = LAGER.filter(function (r) { return Object.keys(f).every(function (n) { return r[n] === f[n]; }); });
        if (op === "update") { hit.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(v2))); }); return { data: hit.map(function (r) { return { id: r.id }; }), error: null }; }
        if (op === "insert") { var r = Object.assign({ id: "r" + (LAGER.length + 1) }, JSON.parse(JSON.stringify(v2))); LAGER.push(r); return { data: [{ id: r.id }], error: null }; }
        return { data: JSON.parse(JSON.stringify(hit)), error: null }; };
      k.select = function () { return k; }; k.limit = function () { return k; }; k.order = function () { return k; }; k.in = function () { return k; }; k.not = function () { return k; }; k.gte = function () { return k; };
      k.eq = function (n, x) { f[n] = x; return k; }; k.update = function (x) { op = "update"; v2 = x; return k; }; k.insert = function (x) { op = "insert"; v2 = x; return k; }; return k; };
    sb = Object.assign({}, gl.sb || {}, { from: kaede, functions: { invoke: async function () { return { data: { ok: true }, error: null }; } } });
    /* FRISKSTUB (Chef 31/12): basen svarer med prøvens egne kontakter og crm_tags — appen læser et tomt svar med en kopi som »Kunne ikke hentes« (HENTFEJL); skrivninger og andre skemaer går til prøvens egen stub */
    (function () { var fra0 = sb.from; sb.from = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra0.apply(sb, arguments); var kald0 = [], f = {};
      var k = { then: function (a, b) { var skriv = kald0.some(function (x) { return /^(update|insert|upsert|delete)$/.test(x[0]); });
          var d = skriv ? undefined : (t === "contacts" ? JSON.parse(JSON.stringify((typeof CUSTOMERS !== "undefined" && CUSTOMERS) || [])) : (f.skema === "crm_tags" ? [{ svar: JSON.parse(JSON.stringify((typeof CRM_TAGS !== "undefined" && CRM_TAGS) || [])) }] : undefined));
          if (d !== undefined) return Promise.resolve({ data: d, error: null }).then(a, b);
          var c = fra0.call(sb, t); kald0.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "eq", "in", "order", "limit", "not", "gte", "lte", "is", "ilike", "neq", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { kald0.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; });
      return k; }; })();
    MAILOUT_DATA = { mails: [], spor: [], sig: [] };
    var TEKST = "Hej {fornavn},\n\nSe introduktionen: https://www.succesfulddetaildrift.dk/intro\n\nKærlig hilsen\nIda";
    var NK = "energida_nymail_kladde", glK = localStorage.getItem(NK); localStorage.removeItem(NK);   /* KLADDEHUSK (4083): en ny mail henter den gemte kladde — prøven starter og slutter uden kladde */
    mailOutNyArk(); await V(900);
    var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst");
    ti.value = "Godt nytår"; tx.value = TEKST; tx.dispatchEvent(new Event("input", { bubbles: true }));
    MAILOUT_TOK = [{ a: "crm", ids: ["k1", "k2"] }]; mailOutTilSync();
    /* 1 */
    var gk = document.querySelector("#arkSlor .mailout-skab-gem"); ok(!!gk && ren(gk.textContent) === "Gem som skabelon", "1 · »Gem som skabelon« står ikke i Ny mail"); gk.click(); await V(200);
    var nf = document.getElementById("mailoutSkabNavn"); ok(nf && nf.value === "Godt nytår", "1 · navneforslaget er ikke emnet: " + (nf && nf.value));
    nf.value = "Nytår"; document.querySelector("#mailoutSkab .mailout-skab-ok").click(); await V(400);
    var rk = LAGER[0]; ok(rk && rk.kode === "_MAILSKABELONER" && rk.skema === "mail" && rk.navn === "skabeloner" && rk.svar.length === 1, "1 · skabelonen blev ikke gemt i én skema_svar-række");
    ok(rk && rk.svar[0].tekst === TEKST && rk.svar[0].emne === "Godt nytår" && rk.svar[0].navn === "Nytår", "1 · teksten blev ikke gemt ordret");
    ok(rk && !/kontakt|modtag|ids|email|til"/i.test(JSON.stringify(rk.svar)) && Object.keys(rk.svar[0]).sort().join() === "emne,id,navn,oprettet,rettet,tekst", "1 · skabelonen gemmer andet end navn, emne og tekst: " + (rk && Object.keys(rk.svar[0]).join()));
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 2 · tom mail */
    localStorage.removeItem(NK); mailOutNyArk(); await V(900); ok(!(document.getElementById("arkTitel") || {}).value, "2 · den nye mail er ikke tom (kladden fra trin 1 blev hentet)"); document.querySelector("#arkSlor .mailout-skab-k").click(); await V(300);   /* 2 · en TOM mail: kladden fra trin 1 ryddes først */
    var fl = document.querySelectorAll("#mailoutSkab .mailout-skab-fl"); ok(fl.length === 1 && ren(fl[0].querySelector(".bs3-n").textContent) === "Nytår", "2 · listen viser ikke navnet");
    fl[0].querySelector(".mailout-skab-brug").click(); await V(200);
    ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst");
    ok(ti.value === "Godt nytår" && tx.value === TEKST, "2 · emne og tekst blev ikke sat ordret ind");
    /* 4 · ret i mailen */
    tx.value = TEKST + "\nPS"; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(100); ok(LAGER[0].svar[0].tekst === TEKST, "4 · skabelonen ændrede sig, da hun rettede i mailen");
    /* 3 · spørg først */
    document.querySelector("#arkSlor .mailout-skab-k").click(); await V(300);
    document.querySelector("#mailoutSkab .mailout-skab-brug").click(); await V(100);
    var sp = document.querySelector("#mailoutSkab .mailout-skab-fl"); ok(sp && /Erstat det, du har skrevet\?/.test(sp.textContent) && tx.value === TEKST + "\nPS", "3 · der blev ikke spurgt, før det skrevne blev erstattet");
    sp.querySelector(".dbtn:not(.dbtn-roed)").click(); await V(100); ok(tx.value === TEKST + "\nPS", "3 · Annuller beholdt ikke teksten");
    document.querySelector("#mailoutSkab .mailout-skab-brug").click(); await V(100); document.querySelector("#mailoutSkab .mailout-skab-erstat").click(); await V(100);
    ok(tx.value === TEKST, "3 · Erstat satte ikke skabelonen ind");
    /* 5 · omdøb + to ens */
    LAGER[0].svar.push({ id: "x2", navn: "Nytår", emne: "B", tekst: "B", oprettet: "2026-12-29T10:00:00Z", rettet: "2026-12-29T10:00:00Z" });
    document.querySelector("#arkSlor .mailout-skab-k").click(); await V(100); document.querySelector("#arkSlor .mailout-skab-k").click(); await V(300);
    var navne = [].map.call(document.querySelectorAll("#mailoutSkab .mailout-skab-fl .bs3-n"), function (x) { return ren(x.textContent); });
    ok(navne.length === 2 && navne[0] !== navne[1] && navne.every(function (n) { return /^Nytår · /.test(n); }), "5 · to med samme navn skilles ikke ad: " + navne.join(" | "));
    document.querySelectorAll("#mailoutSkab .mailout-skab-omd")[1].click(); await V(200);
    nf = document.getElementById("mailoutSkabNavn"); ok(nf && nf.value === "Nytår", "5 · omdøb starter ikke med det gamle navn"); nf.value = "Nytår kort"; document.querySelector("#mailoutSkab .mailout-skab-ok").click(); await V(400);
    ok(LAGER[0].svar[1].navn === "Nytår kort" && LAGER[0].svar[1].tekst === "B", "5 · omdøb gemte ikke / rørte teksten");
    /* 6 · slet med fortryd */
    document.querySelectorAll("#mailoutSkab .mailout-skab-slet")[1].click(); await V(400);
    ok(LAGER[0].svar.length === 1 && typeof fortryd === "function" && /er slettet/.test(kvit[kvit.length - 1] || ""), "6 · slet gav ikke en kvittering med fortryd");
    await fortryd(); await V(300); ok(LAGER[0].svar.length === 2 && LAGER[0].svar[1].navn === "Nytår kort", "6 · fortryd lagde den ikke tilbage");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 7 + 8 · sendt mail */
    var nu = new Date().toISOString();
    MAILOUT_DATA = { mails: [{ id: "m1", emne: "Hej igen", tekst: TEKST, til: "udvalgte", sendt_at: nu, antal: 2 }], sig: [],
      spor: [{ mail_id: "m1", kontakt_id: "k1", navn: "Anna", email: "anna@eksempel.dk", spores: false, sendt_at: nu }, { mail_id: "m1", kontakt_id: "k2", navn: "Bo", email: "bo@eksempel.dk", spores: false, sendt_at: nu }] };
    var host = document.createElement("div"); host.id = "mailOutHost"; document.body.appendChild(host); host.innerHTML = mailOutMailHtml("m1");
    var t = [].map.call(host.querySelectorAll(".mailout-talfl"), function (x) { return ren([].map.call(x.children, function (y) { return y.textContent; }).join(" ") || x.textContent); });
    ok(t[2] === "Åbnet Måles ikke" && t[3] === "Klikket 0", "8 · fliserne: " + t.join(" | "));
    host.querySelector(".mailout-tal-knap").click(); var mi = host.querySelector("#mailoutMaalesIkke");
    ok(mi && !mi.hidden && mi.querySelectorAll(".mailout-r").length === 2 && mi.querySelectorAll(".ark-chip").length === 4, "8 · trykket viser ikke hvem med »Må spores«");
    MAILOUT_DATA.spor[0].spores = true; host.innerHTML = mailOutMailHtml("m1"); t = [].map.call(host.querySelectorAll(".mailout-talfl"), function (x) { return ren([].map.call(x.children, function (y) { return y.textContent; }).join(" ") || x.textContent); });
    ok(t[2] === "Åbnet 0 1 af 2 måles", "8 · delvis måling: " + t[2]);
    MAILOUT_DATA.spor[1].spores = true; host.innerHTML = mailOutMailHtml("m1"); ok(!host.querySelector(".mailout-tal-knap"), "8 · alle måles, men flisen er stadig en knap");
    host.querySelector(".mailout-skab-sendtrk .mailout-skab-gem").click(); await V(200);
    nf = document.getElementById("mailoutSkabNavn"); ok(nf && nf.value === "Hej igen", "7 · forslaget fra en sendt mail er ikke emnet"); nf.value = "Fra sendt"; host.querySelector(".mailout-skab-ok").click(); await V(400);
    var s3 = LAGER[0].svar[2]; ok(s3 && s3.tekst === TEKST && s3.emne === "Hej igen", "7 · den sendte mail blev ikke gemt ordret");
    host.remove();
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { arkLuk(true); if (glK) localStorage.setItem(NK, glK); else localStorage.removeItem(NK); } catch (e) {}
  try { arkLuk(true); } catch (e) {}
  MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; sb = gl.sb; CUSTOMERS = gl.C; MAILOUT_KLAR = gl.KLAR; MAILOUT_DATA = gl.D; CRM_TAGS_LOFTE = gl.TL; husKvit = gl.HK;
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE SKABELON FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE SKABELON FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE SKABELON OK " + W + ": " + tjek + " tjek");
}, 2500);
