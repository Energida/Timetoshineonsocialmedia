/* VELKOMSTKODE (Idas klik 26/12 »Ja, fjern det« om »vi skal have fjernet dette med kollegakoden også«): velkomstmailens standard i Backstage › Mails
   er Idas live tekst (mail_tekster.velkomst, rettet 10/12) uden flisen om kollegakoden. Alt andet står ordret.
   1 · intet om kollegakoden: ingen flise med harKode/{kollegakode}, intet »kollega«, »Jeg har en kode« eller »Koden er til jer«, intet kode-login-billede
   2 · resten ordret: emnet, de syv fliser i Idas rækkefølge (foto · velkommen · første skridt · web-appen · hvem kan se · foto · IT-Ida), »adgangskode« står stadig
   3 · forhåndsvisningen (mailsHtml) viser ingen kollegakode og intet kodefelt */
setTimeout(function () {
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  try {
    var v = MAILS_STD.filter(function (m) { return m.id === "velkomst"; })[0] || {};
    var s = JSON.stringify(v);
    ok(!(v.fliser || []).some(function (f) { return f.harKode || /\{kollegakode\}/.test(f.kode || ""); }) && !/kollega|Jeg har en kode|Koden er til jer|login-crop/i.test(s), "1 · velkomstmailen nævner stadig kollegakoden");
    var et = (v.fliser || []).map(function (f) { return f.t || f.et || ""; });
    ok(v.emne === "Dit YOU GOT THIS forløb er klar" && JSON.stringify(et) === JSON.stringify(["billede", "Velkommen til dit YOU GOT THIS forløb.", "Dit første skridt", "", "Hvem kan se dine svar?", "hero", "Bare kald mig IT-Ida"]), "2 · emnet eller flisernes rækkefølge er ikke Idas (" + et.join(" | ") + ")");
    ok(/Log ind med din e-mail og den adgangskode, du valgte\./.test(s) && /then I'm on it/.test(s) && v.fod === "Gem gerne denne mail, så du altid kan finde den igen.", "2 · teksten står ikke ordret som Idas live tekst");
    var h = typeof mailsHtml === "function" ? mailsHtml(v, { navn: "Heidi", kollegakode: "ABC123" }) : "";
    ok(h.length > 1000 && !/ABC123|kollega/i.test(h), "3 · forhåndsvisningen viser stadig kollegakoden");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  fejl.forEach(function (x) { console.log("SELE VELKOMSTKODE FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE VELKOMSTKODE FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE VELKOMSTKODE OK " + W + ": " + tjek + " tjek");
}, 2500);
