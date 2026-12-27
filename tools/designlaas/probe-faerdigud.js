/* FAERDIGUD (Ida 26/12 kl. 19.06, ordret: »slet mail 5 af 5«): mailen »Hvad tager du med dig?« (id faerdig, dagen efter sidste lektion) er fjernet helt:
   ingen række i Backstage › Mails, ingen dage, ingen afsender, og forloeb-mail kan aldrig vælge den.
   MÅLT før fjernelsen: mail_tekster havde ingen »faerdig«-nøgle (aldrig tændt), og mail_log har 0 rækker med »faerdig« — ingen kunde har fået den.
   1 · appen: MAILS_STD, MAILS_DAGE0 og MAILS_AFSENDER kender ikke »faerdig«; listen viser ikke »Hvad tager du med dig?«, heller ikke med en gammel gemt nøgle; de fire andre forløbsmails står der stadig
   2 · forloeb-mail (kildekoden hentet fra træet): FM_DAGE, FM_FAGLIGE og MAIL_STD kender ikke »faerdig«, og et gennemført forløb giver ingen mail
   3 · ingen sidefejl. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var glGemt = MAILS_GEMT, glHentet = MAILS_HENTET;
  try {
    try { dagensKortLuk(); } catch (e) {}
    ok(!MAILS_STD.some(function (m) { return m.id === "faerdig" || /Hvad tager du med dig/.test(m.emne || "") || /Forløbet er gennemført/.test(m.navn || ""); }), "1 · »Hvad tager du med dig?« står stadig i MAILS_STD");
    ok(!("faerdig" in MAILS_DAGE0) && !(MAILS_AFSENDER && MAILS_AFSENDER.faerdig), "1 · »faerdig« har stadig dage eller afsender");
    ["7d", "modul0", "til11", "fortsaet"].forEach(function (id) { ok(!!MAILS_STD.find(function (m) { return m.id === id; }) && MAILS_AFSENDER[id] && MAILS_AFSENDER[id].forloeb, "1 · forløbsmailen »" + id + "« er forsvundet med"); });
    MAILS_GEMT = { velkomst: { aktiv: true }, faerdig: { aktiv: true, emne: "Hvad tager du med dig?" } }; MAILS_HENTET = true;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(700);
    var tekst = ren((document.getElementById("mailsHost") || {}).textContent);
    ok(tekst.length > 50 && !/Hvad tager du med dig/.test(tekst) && !/Forløbet er gennemført/.test(tekst), "1 · listen viser stadig »Hvad tager du med dig?« (også med en gammel gemt nøgle)");
    var kode = ""; try { kode = await (await fetch("/supabase/functions/forloeb-mail/index.ts", { cache: "no-store" })).text(); } catch (e) {}
    ok(kode.length > 1000, "2 · forloeb-mail kunne ikke læses");
    ok(!/faerdig:\s*1/.test(kode) && !/\|faerdig\)/.test(kode) && !/"faerdig":\{/.test(kode) && !/faglig\("faerdig"/.test(kode) && !/ygt-faerdig/.test(kode), "2 · forloeb-mail kan stadig vælge eller sende »faerdig«");
    ok(/if \(!mangler\.length\) return intet\("forloebet-gennemfoert"\);/.test(kode), "2 · et gennemført forløb giver stadig en mail");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  MAILS_GEMT = glGemt; MAILS_HENTET = glHentet;
  ok(!sidefejl.length, "3 · sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (f) { console.log("SELE FAERDIGUD FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE FAERDIGUD FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE FAERDIGUD OK " + W + ": " + tjek + " tjek");
}, 2500);
