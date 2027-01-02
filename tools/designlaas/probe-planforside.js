/* PLANFORSIDE (Chef 2/1, målt af Ny kunde ved 87621d21): en planlagt mail, der gik galt for nogle, sagde intet på Mails' forside.
   1 · plan »delvis« med 2 ikke sendt og 1 uvis → forsidens række siger »2 blev ikke sendt« og »ved ikke, om 1 kom frem« · 2 · en plan, hvor alt gik godt → kun »Sendt kl. …«
   3 · en almindelig mail → uændret · 4 · linjen går ikke over kanten (390). Opdigtede navne; intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { T: window.__MAILOUT_TEST, PLAN: MAILOUT_PLAN, C: CUSTOMERS };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    MAILOUT_PLAN = true; CUSTOMERS = [1, 2, 3].map(function (i) { return { id: "z" + i, kunde: "Butik " + i, kontaktperson: "Prøve Person" + i, email: "z" + i + "@eksempel.dk" }; });
    var t0 = new Date(Date.now() - 3 * 864e5).toISOString(), t1 = new Date(Date.now() - 2 * 864e5).toISOString(), t2 = new Date(Date.now() - 864e5).toISOString();
    var sp = function (mid, n, ts) { var l = []; for (var i = 0; i < n; i++) l.push({ id: mid + i, mail_id: mid, kontakt_id: "z" + i, navn: "x", email: "x" + i + "@eksempel.dk", spores: true, sendt_at: ts }); return l; };
    var spor = sp("m-del", 7, t0).concat([{ id: "m-del-u", mail_id: "m-del", kontakt_id: "z9", navn: "x", email: "u@eksempel.dk", spores: true, sendt_at: null }]).concat(sp("m-god", 10, t1)).concat(sp("m-alm", 4, t2));
    window.__MAILOUT_TEST = { mails: [{ id: "m-alm", emne: "Almindelig mail", tekst: "Hej", til: "udvalgte", sendt_at: t2, antal: 4 }, { id: "m-god", emne: "Prøvemail gik godt", tekst: "Hej", til: "udvalgte", sendt_at: t1, antal: 10 }, { id: "m-del", emne: "Prøvemail til mandag", tekst: "Hej", til: "udvalgte", sendt_at: t0, antal: 10 }],
      spor: spor, sig: [], planer: [{ id: "p-del", emne: "Prøvemail til mandag", status: "delvis", send_kl: t0, sendt_kl: t0, mail_outlook_id: "m-del", kontakter: [], resultat: { i_alt: 10, sendt: 7, fejl: 2, usikker: ["z9"] } },
        { id: "p-god", emne: "Prøvemail gik godt", status: "sendt", send_kl: t1, sendt_kl: t1, mail_outlook_id: "m-god", kontakter: [], resultat: { i_alt: 10, sendt: 10, fejl: 0, usikker: [] } }] };
    await mailOutHent(); try { await mailOutPlanHent(); } catch (e) {}
    var foer = ""; try { MAILOUT_PLAN = false; foer = (function () { var d = document.createElement("div"); d.innerHTML = mailsNySendtHtml(); var r = [].filter.call(d.querySelectorAll(".mailout-r"), function (e) { return ren((e.querySelector(".mailout-r-n") || {}).textContent) === "Almindelig mail"; })[0]; return r ? ren(r.querySelector(".mailout-r-s").textContent) : ""; })(); } finally { MAILOUT_PLAN = true; }
    MAILS_SIDE = ""; MAILOUT_AABEN = ""; await mailsTegn(); await V(900);
    var raekke = function (emne) { return [].filter.call(document.querySelectorAll("#mailsNySendt .mailout-r"), function (e) { return ren((e.querySelector(".mailout-r-n") || {}).textContent) === emne; })[0]; };
    var linje = function (emne) { var r = raekke(emne); return r ? ren((r.querySelector(".mailout-r-s") || {}).textContent) : ""; };
    var ld = linje("Prøvemail til mandag"), lg = linje("Prøvemail gik godt"), la = linje("Almindelig mail");
    ok(/ · Sendt kl\. \d\d\.\d\d/.test(ld) && / · 2 blev ikke sendt/.test(ld) && / · ved ikke, om 1 kom frem/.test(ld), "1 · forsidens række for en delvis plan siger ikke »2 blev ikke sendt« og »ved ikke, om 1 kom frem«: " + ld);
    ok(/ · Sendt kl\. \d\d\.\d\d$/.test(lg) && !/blev ikke sendt|ved ikke/.test(lg), "2 · en plan, hvor alt gik godt, siger mere end »Sendt kl. …«: " + lg);
    ok(la && la === foer && !/Sendt kl\./.test(la), "3 · en almindelig mails række er ændret: " + la + " ≠ " + foer);
    ["Prøvemail til mandag", "Prøvemail gik godt", "Almindelig mail"].forEach(function (e) { var r = raekke(e); if (!r) return; var q = r.getBoundingClientRect(), s = r.querySelector(".mailout-r-s"), qs = s && s.getBoundingClientRect();
      ok(q.right <= document.documentElement.clientWidth + 0.5 && q.left >= -0.5 && (!s || (qs.right <= q.right + 0.5 && s.scrollWidth <= s.clientWidth + 1)), "4 · " + e + " går over kanten ved " + W + ": række " + Math.round(q.left) + "–" + Math.round(q.right) + ", linje " + (qs ? Math.round(qs.right) : "-") + " / " + (s ? s.scrollWidth + ">" + s.clientWidth : "")); });
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  window.__MAILOUT_TEST = gl.T; MAILOUT_PLAN = gl.PLAN; CUSTOMERS = gl.C;
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE PLANFORSIDE FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE PLANFORSIDE FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE PLANFORSIDE OK " + W + ": " + tjek + " tjek");
}, 2500);
