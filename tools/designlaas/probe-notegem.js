/* NOTEGEM (REN FEJL, Chef 30/12, CRM-gennemgangen nr. 7): »Interne noter« så aldrig på basens svar, og alle kontakter delte én noteTimer.
   Spærren: to kontakter hurtigt efter hinanden → begge gemmes; afvist gem → besked, teksten venter og gemmes ved næste lukning; lukning af kortet og siden gemmer med det samme.
   sb er en lille contacts i hukommelsen; kun opdigtede kontakter (prv-note-…). Intet når en base. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [];
  var orgSb = sb, orgC = CUSTOMERS, orgB = husBesked, besked = [], db = {}, afvis = false, kald = 0;
  try {
    CUSTOMERS = [{ id: "prv-note-1", kunde: "Prøve A", noter: "" }, { id: "prv-note-2", kunde: "Prøve B", noter: "" }]; db = { "prv-note-1": "", "prv-note-2": "" };
    husBesked = function (t) { besked.push(String(t)); };
    sb = { from: function (t) { return { update: function (row) { var id; var o = { eq: function (k, v) { id = String(v); return o; }, select: function () { kald++; if (afvis || t !== "contacts" || !(id in db)) return Promise.resolve({ data: [], error: null }); db[id] = row.noter; return Promise.resolve({ data: [{ id: id }], error: null }); } }; return o; } }; } };
    /* 1 · to kontakter hurtigt efter hinanden */
    saveNote("prv-note-1", "Mødet gik godt"); await V(100); saveNote("prv-note-2", "Ring i januar"); await V(900);
    if (db["prv-note-1"] !== "Mødet gik godt") fejl.push("1: den første kontakts note gik tabt ved skift (" + JSON.stringify(db["prv-note-1"]) + ")");
    if (db["prv-note-2"] !== "Ring i januar") fejl.push("1: den anden kontakts note blev ikke gemt");
    /* 2 · afvist gem: besked, teksten venter og står i kortets hukommelse; næste lukning gemmer */
    afvis = true; besked = []; saveNote("prv-note-1", "Tilbud sendt"); await V(900); afvis = false;
    if (!besked.some(function (b) { return b === "Det blev ikke gemt. Prøv igen."; })) fejl.push("2: et afvist gem gav ingen besked (" + besked.join("|") + ")");
    if (CUSTOMERS[0].noter !== "Tilbud sendt") fejl.push("2: teksten forsvandt fra kortet efter afvist gem");
    if (db["prv-note-1"] !== "Mødet gik godt") fejl.push("2: afvist gem blev talt som gemt");
    try { closeModal(); } catch (e) {} await V(150);
    if (db["prv-note-1"] !== "Tilbud sendt") fejl.push("2: den ventende tekst blev ikke gemt ved lukning efter afvisningen");
    /* 3 · lukning af kortet gemmer med det samme (før de 500 ms) */
    saveNote("prv-note-2", "Vil have pris"); try { closeModal(); } catch (e) {} await V(120);
    if (db["prv-note-2"] !== "Vil have pris") fejl.push("3: lukning af kortet gemte ikke med det samme");
    /* 4 · siden lukkes (pagehide) */
    saveNote("prv-note-1", "Sidste tekst"); window.dispatchEvent(new Event("pagehide")); await V(120);
    if (db["prv-note-1"] !== "Sidste tekst") fejl.push("4: siden blev lukket, og noten blev ikke gemt");
    await V(700); var k = kald; await V(700); if (kald !== k) fejl.push("5: der blev ved med at blive skrevet efter gem");
    /* 6 · RÆKKEFØLGE (Chef 30/12): første svar tager 3 s, der skrives videre imens, kortet lukkes — basen skal ende med den SIDSTE tekst */
    var langsom = 1; sb = { from: function (t) { return { update: function (row) { var id; var o = { eq: function (k, v) { id = String(v); return o; }, select: function () { kald++; var vent = langsom-- > 0 ? 3000 : 50; return new Promise(function (r) { setTimeout(function () { db[id] = row.noter; r({ data: [{ id: id }], error: null }); }, vent); }); } }; return o; } }; } };
    saveNote("prv-note-2", "Ring"); await V(700); saveNote("prv-note-2", "Ring efter"); await V(700); saveNote("prv-note-2", "Ring efter nytår"); try { closeModal(); } catch (e) {} await V(4500);
    if (db["prv-note-2"] !== "Ring efter nytår") fejl.push("6: et langsomt gem landede sidst og overskrev den nyeste tekst (basen har " + JSON.stringify(db["prv-note-2"]) + ")");
    /* 8 · SIDEN FRYSER IKKE (Chef 30/12): uden sb og med en sb.from, der kaster med det samme — skriv to gange, luk kortet, og siden skal stadig svare. Frøs den, står »VENTER8« som sidste linje og intet OK. */
    console.log("SELE NOTEGEM VENTER8 " + B);
    var svar8 = false; setTimeout(function () { svar8 = true; }, 300);
    sb = null; saveNote("prv-note-1", "Uden net"); await V(600); saveNote("prv-note-1", "Uden net igen"); try { closeModal(); } catch (e) {} await V(400);
    sb = { from: function () { throw new Error("net nede"); } }; saveNote("prv-note-1", "Kaster"); await V(600); saveNote("prv-note-1", "Kaster igen"); try { closeModal(); } catch (e) {} await V(700);
    if (!svar8) fejl.push("8: siden svarede ikke efter gem uden net");
    /* 7 · kundernes lektionsnoter har stadig deres egen noteGemNu (en ny global af samme navn overskrev den) */
    if (typeof noteGemNu !== "function" || String(noteGemNu).indexOf("LEK_NOTE_T") < 0) fejl.push("7: lektionsnoternes noteGemNu er overskrevet af CRM-noterne");
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  sb = orgSb; CUSTOMERS = orgC; husBesked = orgB;
  fejl.forEach(function (t, i) { console.log("SELE NOTEGEM FUND " + B + " " + (i + 1) + ": " + t); });
  console.log("SELE NOTEGEM " + (fejl.length ? "FEJL " + B + ": " + fejl.length + " fund" : "OK " + B));
}, 600);
