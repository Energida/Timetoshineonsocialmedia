/* PORTAPP · appens del af PORTIONER (Chef 30/12). Kun med MAILOUT_CRMSEND tændt i prøven; serveren er en stub, der efterligner forbered/portion/status/samtaler; intet sendes.
   1 · Send går gennem forbered + portioner med ét mail-id og tæller »N af M sendt« · 2 · går nettet ned midt i: »30 af 152 sendt« og knappen »Send til resten«, aldrig »Prøv igen«
   3 · »Send til resten« bruger SAMME mail-id og gør den færdig; næste mail får et nyt id · 4 · Sendte mails: ikke færdig → »Send til resten«; hængende → navnene
   5 · samme emne og tekst inden for et døgn: linjen siger, hvor mange der allerede har fået den, og de er valgt fra
   6 · RETUR: »1 sendt · 1 kunne ikke leveres« med tryk til kontakten, rækken, listen, og næste gang »Kunne ikke leveres sidst« indtil adressen er rettet
   7 · »Prøv igen« tager adressen med igen, indtil en ny mail kommer retur; aldrig »forkert«; intet i basen */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, C: CUSTOMERS, KLAR: MAILOUT_KLAR, D: MAILOUT_DATA, TL: CRM_TAGS_LOFTE }, kald = [], S = { sendt: 0, i_alt: 0, ned: 0, mid: null };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    if (typeof mailOutPortioner !== "function") throw new Error("PORTIONER er ikke bygget i appen");
    var C = []; for (var i = 0; i < 152; i++) C.push({ id: "p" + i, kunde: "Butik " + i, kontaktperson: ["Anne", "Bo", "Carl", "Dorte"][i % 4] + " Hansen", email: "p" + i + "@eksempel.dk", status: "Kunde" });
    CUSTOMERS = C; CRM_TAGS_LOFTE = Promise.resolve(); MAILOUT_KLAR = true; MAILOUT_TILFILTER = true; MAILOUT_PORTION = true; MAILOUT_RETUR = true;
    var kaede = function () { var k = { then: function (a, b) { return Promise.resolve({ data: [], error: null }).then(a, b); } }; ["select", "in", "order", "limit", "not", "gte", "is", "ilike", "eq", "update"].forEach(function (m) { k[m] = function () { return k; }; }); return k; };
    var svar = function (d) { return { data: Object.assign({ ok: true, mail_id: S.mid, i_alt: S.i_alt, sendt: S.sendt, venter: S.i_alt - S.sendt, fejl: 0, uvis: [] }, d || {}), error: null }; };
    sb = Object.assign({}, gl.sb || {}, { from: kaede, functions: { invoke: async function (navn, o) { var b = (o && o.body) || {}; kald.push(b);
      if (b.art === "forbered") { if (S.mid && S.mid !== b.mail_id) S.sendt = 0; S.mid = b.mail_id; S.i_alt = b.kontakter.length; return svar(); }
      if (b.art === "portion") { if (S.ned && --S.ned === 0) return { data: null, error: { message: "Failed to fetch", context: { status: 0 } } }; S.sendt = Math.min(S.i_alt, S.sendt + 10); return svar({ portion: 10 }); }
      if (b.art === "status" || b.art === "samtaler") return svar();
      return svar(); } } });
    /* FRISKSTUB (Chef 31/12): basen svarer med prøvens egne kontakter og crm_tags — appen læser et tomt svar med en kopi som »Kunne ikke hentes« (HENTFEJL); skrivninger og andre skemaer går til prøvens egen stub */
    (function () { var fra0 = sb.from; sb.from = function (t) { if (t !== "contacts" && t !== "skema_svar") return fra0.apply(sb, arguments); var kald0 = [], f = {};
      var k = { then: function (a, b) { var skriv = kald0.some(function (x) { return /^(update|insert|upsert|delete)$/.test(x[0]); });
          var d = skriv ? undefined : (t === "contacts" ? JSON.parse(JSON.stringify((typeof CUSTOMERS !== "undefined" && CUSTOMERS) || [])) : (f.skema === "crm_tags" ? [{ svar: JSON.parse(JSON.stringify((typeof CRM_TAGS !== "undefined" && CRM_TAGS) || [])) }] : undefined));
          if (d !== undefined) return Promise.resolve({ data: d, error: null }).then(a, b);
          var c = fra0.call(sb, t); kald0.forEach(function (x) { if (c && typeof c[x[0]] === "function") c = c[x[0]].apply(c, x[1]); }); return Promise.resolve(c).then(a, b); } };
      ["select", "eq", "in", "order", "limit", "not", "gte", "lte", "is", "ilike", "neq", "match", "range", "update", "insert", "upsert", "delete", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { kald0.push([m, [].slice.call(arguments)]); if (m === "eq") f[arguments[0]] = arguments[1]; return k; }; });
      return k; }; })();
    MAILOUT_DATA = { mails: [], spor: [], sig: [] };
    mailOutNyArk(); await V(900);
    var i1 = document.getElementById("mailoutSoeg"); i1.focus(); MAILOUT_TOK = [{ a: "crm", ids: C.map(function (c) { return c.id; }) }]; mailOutTilSync(); mailOutUdvTegn(); await V(200);
    var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst"); ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true })); await V(300);
    /* 2 · nettet går ned ved 4. portion */
    S.ned = 4; var pil = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); pil.click(); await V(2500);
    var kv = ren((document.getElementById("arkKvit") || {}).textContent);
    ok(/^30 af 152 sendt\. Tryk »Send til resten«/.test(kv) && !/Prøv igen/.test(kv), "2 · teksten efter afbrydelsen: " + kv);
    ok(ren(pil.textContent) === "Send til resten" && !!document.querySelector("#arkSlor .ark.mailout-ark"), "2 · knappen siger ikke »Send til resten« (eller arket lukkede): " + ren(pil.textContent));
    var f1 = kald.filter(function (b) { return b.art === "forbered"; }); ok(f1.length === 1 && /^[0-9a-f-]{36}$/.test(f1[0].mail_id) && f1[0].kontakter.length === 152, "1 · forbered med ét mail-id og 152");
    ok(kald.filter(function (b) { return b.art === "portion"; }).every(function (b) { return b.mail_id === f1[0].mail_id; }), "1 · portionerne brugte ikke samme mail-id");
    /* 3 · Send til resten */
    pil.click(); await V(3000);
    var f2 = kald.filter(function (b) { return b.art === "forbered"; });
    ok(f2.length === 2 && f2[1].mail_id === f1[0].mail_id && S.sendt === 152, "3 · »Send til resten« brugte ikke samme id / blev ikke færdig: " + S.sendt);
    ok(typeof MAILOUT_MAIL_ID === "undefined" || MAILOUT_MAIL_ID === null, "3 · den færdige mail beholdt sit id");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 4 · Sendte mails */
    MAILOUT_DATA = { mails: [{ id: "m1", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nVi ses.", til: "udvalgte", sendt_at: new Date().toISOString(), antal: 5 }], sig: [],
      spor: [{ mail_id: "m1", navn: "Anne", email: "a@eksempel.dk", status: "sendt", sendt_at: new Date().toISOString() }, { mail_id: "m1", navn: "Bo", email: "b@eksempel.dk", status: "sendt", sendt_at: new Date().toISOString() },
        { mail_id: "m1", navn: "Carl", email: "c@eksempel.dk", status: "venter" }, { mail_id: "m1", navn: "Anne Hansen", email: "d@eksempel.dk", status: "sender" }, { mail_id: "m1", navn: "Eva", email: "e@eksempel.dk", status: "venter" }] };
    var host = document.createElement("div"); host.id = "mailOutHost"; document.body.appendChild(host); host.innerHTML = mailOutMailHtml("m1");
    var rs = host.querySelector("#mailoutResten"), kn = host.querySelector(".mailout-resten-knap");
    ok(rs && ren(rs.textContent) === "2 af 5 sendt · 1 kan ikke bekræftes · Anne Hansen" && kn && ren(kn.textContent) === "Send til resten", "4 · Sendte mails viser ikke status og »Send til resten«: " + (rs ? ren(rs.textContent) : "intet"));
    MAILOUT_DATA.spor = MAILOUT_DATA.spor.filter(function (r) { return r.status !== "venter"; }); host.innerHTML = mailOutMailHtml("m1"); kn = host.querySelector(".mailout-resten-knap");
    ok(kn && ren(kn.textContent) === "Slå op i Sendt", "4 · en hængende række uden ventende giver ikke »Slå op i Sendt«");
    MAILOUT_DATA.spor.forEach(function (r) { r.status = "sendt"; }); host.innerHTML = mailOutMailHtml("m1"); ok(!host.querySelector("#mailoutResten"), "4 · en færdig mail viser stadig »Afsendelsen«");
    host.remove();
    /* 5 · samme mail inden for et døgn */
    MAILOUT_DATA = { mails: [{ id: "m2", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nVi ses.", sendt_at: new Date(Date.now() - 3600e3).toISOString() }], sig: [], spor: [0, 1, 2].map(function (i) { return { mail_id: "m2", email: "p" + i + "@eksempel.dk", status: "sendt", sendt_at: new Date(Date.now() - 3600e3).toISOString() }; }) };
    mailOutNyArk(); await V(900); MAILOUT_DATA = { mails: [{ id: "m2", emne: "Godt nytår", tekst: "Hej {fornavn},\n\nVi ses.", sendt_at: new Date(Date.now() - 3600e3).toISOString() }], sig: [], spor: [0, 1, 2].map(function (i) { return { mail_id: "m2", email: "p" + i + "@eksempel.dk", status: "sendt", sendt_at: new Date(Date.now() - 3600e3).toISOString() }; }) };
    MAILOUT_TOK = [{ a: "crm", ids: C.slice(0, 10).map(function (c) { return c.id; }) }]; mailOutTilSync();
    ti = document.getElementById("arkTitel"); tx = document.getElementById("arkTekst"); ti.value = "Godt nytår"; tx.value = "Hej {fornavn},\n\nVi ses."; tx.dispatchEvent(new Event("input", { bubbles: true })); mailOutUdvTegn(); await V(300);
    var hk = document.getElementById("mailoutHvemK"); ok(hk && ren(hk.textContent) === "7 får mailen · 3 får den ikke", "5 · linjen siger ikke, hvor mange der allerede har fået den: " + (hk ? ren(hk.textContent) : ""));
    MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(200); var fk5 = [].filter.call(document.querySelectorAll("#mailoutIkke .mailout-foer-fl .bs3-s"), function (e) { return /^Fik den /.test(ren(e.textContent)); }).length; MAILOUT_DETALJE = false; mailOutUdvTegn(); await V(200);
    ok(fk5 === 3, "5 · de 3, der allerede har fået den, står ikke med »Fik den …« under »får den ikke«: " + fk5);
    pil = document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); ok(pil && ren(pil.textContent) === "Send til 7", "5 · knappen: " + (pil ? ren(pil.textContent) : ""));
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 6 · RETUR (Chef 30/12): en mail, der kom retur */
    var nu2 = new Date(Date.now() - 1800e3).toISOString();
    MAILOUT_DATA = { mails: [{ id: "m3", emne: "Succesfuld Detaildrift", tekst: "x", til: "udvalgte", sendt_at: nu2, antal: 2 }], sig: [],
      spor: [{ mail_id: "m3", kontakt_id: "p0", navn: "Anne", email: "p0@eksempel.dk", status: "sendt", sendt_at: nu2, retur_at: new Date().toISOString(), svaret_at: null }, { mail_id: "m3", kontakt_id: "p1", navn: "Bo", email: "p1@eksempel.dk", status: "sendt", sendt_at: nu2 }] };
    var h3 = document.createElement("div"); h3.id = "mailOutHost"; document.body.appendChild(h3); h3.innerHTML = mailOutMailHtml("m3");
    var rl = h3.querySelector(".mailout-retur-k"); ok(rl && ren(rl.textContent) === "1 sendt · 1 kunne ikke leveres" && /openModal\('p0'\)/.test(rl.getAttribute("onclick")), "6 · linjen »1 sendt · 1 kunne ikke leveres« med tryk til kontakten mangler: " + (rl ? ren(rl.textContent) : "intet"));
    var rr = h3.querySelector(".mailout-retur-r .mailout-r-s"); ok(rr && /^Kunne ikke leveres /.test(ren(rr.textContent)) && !/Svaret|Afsendt/.test(rr.textContent), "6 · rækken siger ikke »Kunne ikke leveres«");
    ok(!/findes ikke/i.test(h3.textContent), "6 · teksten siger »findes ikke«"); h3.remove();
    ok(/1 kunne ikke leveres/.test(mailOutListeHtml()), "6 · listen over sendte mails viser det ikke");
    mailOutNyArk(); await V(900); MAILOUT_DATA.mails = MAILOUT_DATA.mails; MAILOUT_TOK = [{ a: "crm", ids: ["p0", "p1"] }]; mailOutTilSync();
    var vv = mailOutVurder(mailOutKontakter("udvalgte")); ok(vv.faar.length === 1 && vv.ude.some(function (x) { return x.grund === "Kunne ikke leveres sidst" && x.c.id === "p0"; }), "6 · adressen blev ikke sprunget over med »Kunne ikke leveres sidst«");
    /* 7 · PRØV IGEN (Chef 30/12): ét tryk tager adressen med igen; aldrig »forkert«; intet skrives i basen; gemt kun på computeren */
    var igenFoer = localStorage.getItem("energida_mail_retur_igen"); localStorage.removeItem("energida_mail_retur_igen");
    MAILOUT_DETALJE = true; mailOutUdvTegn(); await V(200);
    var pk = document.querySelector("#mailoutCrm .mailout-retur-igen"); ok(!!pk && ren(pk.textContent) === "Prøv igen", "7 · »Prøv igen« står ikke ved »Kunne ikke leveres sidst«");
    ok(!/forkert/i.test((document.getElementById("mailoutCrm") || {}).textContent || ""), "7 · teksten siger, at adressen er forkert");
    var skrivFoer = (typeof opd !== "undefined" ? opd.length : 0); if (pk) { pk.click(); await V(250); }
    vv = mailOutVurder(mailOutKontakter("udvalgte")); ok(vv.faar.length === 2 && !vv.ude.some(function (x) { return x.c.id === "p0"; }), "7 · adressen kom ikke med efter »Prøv igen«");
    ok((typeof opd !== "undefined" ? opd.length : 0) === skrivFoer, "7 · »Prøv igen« skrev i basen");
    var mIg = mailOutReturIgen(); mIg["p0@eksempel.dk"] = "2000-01-01T00:00:00Z"; localStorage.setItem("energida_mail_retur_igen", JSON.stringify(mIg));
    var spIg = MAILOUT_DATA.spor.filter(function (r) { return String(r.email).toLowerCase() === "p0@eksempel.dk"; })[0];
    vv = mailOutVurder(mailOutKontakter("udvalgte")); ok(!spIg || vv.ude.some(function (x) { return x.c.id === "p0"; }), "7 · en ny retur efter »Prøv igen« blev ikke vist igen");
    if (igenFoer === null) localStorage.removeItem("energida_mail_retur_igen"); else localStorage.setItem("energida_mail_retur_igen", igenFoer); MAILOUT_DETALJE = false;
    C[0].email = "p0@rettet.dk"; (CUSTOMERS || []).forEach(function (c) { if (String(c.id) === "p0") c.email = "p0@rettet.dk"; });   /* den friske hentning lægger en ny liste i CUSTOMERS */
    vv = mailOutVurder(mailOutKontakter("udvalgte")); ok(vv.faar.length === 2, "6 · en rettet adresse blev stadig sprunget over");
    try { arkLuk(true); } catch (e) {}
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PORTION = false; MAILOUT_RETUR = false; MAILOUT_SKAB = false; arkLuk(true); } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.C; MAILOUT_KLAR = gl.KLAR; MAILOUT_DATA = gl.D; CRM_TAGS_LOFTE = gl.TL; try { MAILOUT_MAIL_ID = null; } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE PORTAPP FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE PORTAPP FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE PORTAPP OK " + W + ": " + tjek + " tjek");
}, 2500);
