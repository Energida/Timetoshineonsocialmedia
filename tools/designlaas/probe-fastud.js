/* FASTUD (Ida 26/12 om mailen »Sidder du fast et sted?«, ordret: »denne mail hader jeg alt ved - fjern den«).
   Mailen er fjernet helt: ingen række i Backstage › Mails, ingen dage, ingen afsender, og forloeb-mail kan aldrig vælge den.
   MÅLT før fjernelsen: mail_tekster havde ingen »fast«-nøgle (aldrig tændt), og mail_log har 0 rækker med »fast« — ingen kunde har fået den.
   1 · appen: MAILS_STD, MAILS_DAGE0 og MAILS_AFSENDER kender ikke »fast«; listen viser ikke »Sidder du fast et sted?«; de fem andre forløbsmails står der stadig
   2 · forloeb-mail (kildekoden hentet fra træet): FM_DAGE, FM_FAGLIGE og MAIL_STD kender ikke »fast«, og reglen efter »Fortsæt, hvor du slap« sender intet nyt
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
    ok(!MAILS_STD.some(function (m) { return m.id === "fast" || /Sidder du fast/.test(m.navn || "") || /Sidder du fast/.test(m.emne || ""); }), "1 · »Sidder du fast et sted?« står stadig i MAILS_STD");
    ok(!("fast" in MAILS_DAGE0) && !(MAILS_AFSENDER && MAILS_AFSENDER.fast), "1 · »fast« har stadig dage eller afsender");
    ["7d", "modul0", "til11", "fortsaet", "faerdig"].forEach(function (id) { ok(!!MAILS_STD.find(function (m) { return m.id === id; }) && MAILS_AFSENDER[id] && MAILS_AFSENDER[id].forloeb, "1 · forløbsmailen »" + id + "« er forsvundet med"); });
    MAILS_GEMT = { velkomst: { aktiv: true }, fast: { aktiv: true, emne: "Sidder du fast et sted?" } }; MAILS_HENTET = true;
    try { mrGaaTil("mails"); } catch (e) {} await V(900); MAILS_SIDE = ""; await mailsTegn(); await V(700);
    var tekst = ren((document.getElementById("mailsHost") || {}).textContent);
    ok(tekst.length > 50 && !/Sidder du fast/.test(tekst), "1 · listen viser stadig »Sidder du fast et sted?« (også med en gammel gemt nøgle)");
    var kode = ""; try { kode = await (await fetch("/supabase/functions/forloeb-mail/index.ts", { cache: "no-store" })).text(); } catch (e) {}
    ok(kode.length > 1000, "2 · forloeb-mail kunne ikke læses");
    ok(!/fast:\s*7/.test(kode) && !/fast:\|/.test(kode) && !/"fast":\{/.test(kode) && !/faglig\("fast"/.test(kode) && !/ygt-fast/.test(kode), "2 · forloeb-mail kan stadig vælge eller sende »fast«");
    ok(/return intet\(aktiv > fTid \? "i-gang-igen" : "fortsaet-sendt"\);/.test(kode), "2 · reglen efter »Fortsæt, hvor du slap« sender stadig noget nyt");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  MAILS_GEMT = glGemt; MAILS_HENTET = glHentet;
  ok(!sidefejl.length, "3 · sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (f) { console.log("SELE FASTUD FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE FASTUD FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE FASTUD OK " + W + ": " + tjek + " tjek");
}, 2500);
