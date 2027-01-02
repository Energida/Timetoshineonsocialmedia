/* SIGNATURVIS (Ida 30/12 via Chef, ordret: »kan vi så ikke gøre sådan at jeg kan se den inde i mails i beskeden så jeg kan se præcis det samme som kunden ser?«).
   Backstage › Mails › Ny mail. SLUKKET bag MAILOUT_SIGVIS til Idas klik. Opdigtede data: mail_signatur og mail-outlook er byttet ud i prøven, intet sendes, intet gemmes.
   SLUKKET: som før (ingen signatur under teksten, eksemplet er tekst).
   TÆNDT (sat i prøven):
   1 · signaturen står under teksten i flisen »Mailen«, i en lukket ramme, med »De bedste hilsner«, de fem billeder (ingen cid:) og kan ikke rettes (ingen klik, ikke i teksten, der sendes)
   2 · »Sådan ser den ud hos …« er ORDRET den HTML, serverens krop.js (hentet fra træet) bygger for samme tekst — med kun cid: byttet til billederne — for: lange linjer, links, www, emoji, {fornavn}, tom besked
   3 · et www-link uden https vises som link, ligesom serveren sender det (MAILLINK, mail-outlook v6 og nyere)
   4 · mangler et billede: »Læg de fem billeder i Signatur først.« (serveren sender heller intet)
   5 · rammen er høj nok til hele mailen, billederne er tegnet, intet over skærmkanten, ingen sidefejl. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var PNG = "iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAIAAABvFaqvAAAAH0lEQVR4nGP4o8JCFcQwatCoQaMGjRo0atCoQQNvEADkrpEfkM70TAAAAABJRU5ErkJggg==";
  var BILL = ["foto", "ikon-telefon", "ikon-mail", "ikon-web", "logo"].map(function (n) { return { navn: n, type: "image/png", data: PNG }; });
  var glSb = sb, glKunder = CUSTOMERS, glKlar = MAILOUT_KLAR, kald = [], mangler = false;
  var kaede = function (t) { var k = { then: function (a, b) { var d = t === "mail_signatur" ? (mangler ? BILL.slice(0, 4) : BILL) : []; return Promise.resolve({ data: d, error: null }).then(a, b); } };
    ["select", "eq", "in", "order", "limit", "not", "gte"].forEach(function (m) { k[m] = function () { return k; }; }); return k; };
  var aabn = async function () { try { arkLuk(true); } catch (e) {} await V(250); mailOutNyArk(); await V(600); var c = document.querySelector('#arkChips .ark-chip[data-k="mig"]'); if (c) c.click(); await V(400); };
  var skriv = async function (t) { var x = document.getElementById("arkTekst"); x.value = t; x.dispatchEvent(new Event("input", { bubbles: true })); await V(700); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (typeof MAILOUT_SIGVIS === "undefined" || typeof MAILKROP === "undefined" || typeof mailOutVisHtml !== "function") throw new Error("SIGNATURVIS er ikke bygget");
    ok(MAILOUT_SIGVIS === false, "MAILOUT_SIGVIS er ikke slukket i koden (venter på Idas klik)");
    CUSTOMERS = [{ id: "k1", kunde: "Prøvebutikken", kontaktperson: "Anna Prøve", email: "anna@eksempel.dk", status: "Kunde", source: "Stripe", produkt: "YOU GOT THIS", mail_ok: true }];
    MAILOUT_KLAR = true; MAILOUT_SIGBILL = null;
    sb = Object.assign({}, glSb || {}, { from: kaede, functions: { invoke: async function (n, o) { kald.push(o && o.body); return { data: { ok: true }, error: null }; } } });
    /* SLUKKET */
    await aabn(); document.getElementById("arkTitel").value = "Prøve"; await skriv("Hej {fornavn},\n\nVi ses");
    ok(!document.getElementById("mailoutSigVis") && !!document.querySelector("#mailoutEks .mailout-eks-t") && !document.querySelector("#mailoutEks iframe"), "slukket: signaturen eller rammen står der, eller eksemplet er ikke som før");
    /* TÆNDT */
    MAILOUT_SIGVIS = true; MAILOUT_SIGBILL = null;
    await aabn(); document.getElementById("arkTitel").value = "Prøve"; await skriv("Hej {fornavn},\n\nVi ses");
    var sv = document.getElementById("mailoutSigVis"), sf = sv && sv.querySelector("iframe.mailout-ramme"), felt = document.getElementById("arkTekst");
    var iMailen = sv && sv.closest(".mailout-del-mailen"), fFl = felt && felt.closest(".mailout-del-mailen");
    ok(sf && synlig(sf) && iMailen && iMailen === fFl && (felt.compareDocumentPosition(sv) & Node.DOCUMENT_POSITION_FOLLOWING), "1 · signaturen står ikke under teksten i flisen »Mailen«");
    var sd = sf && sf.getAttribute("srcdoc") || "";
    ok(/De bedste hilsner/.test(sd) && !/cid:/.test(sd) && (sd.match(/src="data:image\/png;base64,/g) || []).length === 5, "1 · signaturen mangler tekst eller de fem billeder (cid: " + /cid:/.test(sd) + ")");
    ok(sf && sf.getAttribute("sandbox") === "allow-same-origin" && getComputedStyle(sf).pointerEvents === "none" && !/De bedste hilsner/.test(felt.value), "1 · signaturen kan rettes, eller den står i den tekst, der sendes");
    /* 2 · ordret mod serverens krop.js */
    var kode = await (await fetch("/supabase/functions/mail-outlook/krop.js", { cache: "no-store" })).text();
    var K = await import(URL.createObjectURL(new Blob([kode], { type: "text/javascript" })));
    var cid = function (h) { return h.replace(/src="cid:([a-z-]+)"/g, function (m0, c) { return 'src="data:image/png;base64,' + PNG + '"'; }); };
    var server = function (t) { return cid(K.bygMail({ tekst: String(t).trim(), navn: "Ida", gruppe: false, signatur: K.SIGNATUR, spor: null }).html); };
    var tekster = [["lange linjer", "Hej {fornavn},\n\n" + "Dette er en meget lang linje uden linjeskift, som bliver ved og ved for at se, at intet ombrydes anderledes end i den sendte mail. ".repeat(6)],
      ["links", "Se https://www.succesfulddetaildrift.dk/intro. og https://energida.dk/?a=1&b=2), tak"], ["www", "Gå ind på www.succesfulddetaildrift.dk/intro"],
      ["emoji", "Tak 🌸❤️👇🏻 for i dag ✨"], ["fornavn", "Kære {fornavn} og {navn}"], ["tom", "   "]];
    for (var i = 0; i < tekster.length; i++) {
      var tx = tekster[i];
      ok(mailOutVisHtml(tx[1], "Ida", MAILOUT_SIGBILL) === server(tx[1]), "2 · visningen er ikke serverens HTML for " + tx[0]);
      if (tx[0] !== "tom") { await skriv(tx[1]); var ef = document.querySelector("#mailoutEks iframe.mailout-ramme"); ok(ef && ef.getAttribute("srcdoc") === server(tx[1]), "2 · »Sådan ser den ud« er ikke serverens HTML for " + tx[0]); }
    }
    /* 3 · www */
    await skriv("Gå ind på www.succesfulddetaildrift.dk/intro");
    var wd = (document.querySelector("#mailoutEks iframe.mailout-ramme") || {}).getAttribute ? document.querySelector("#mailoutEks iframe.mailout-ramme").getAttribute("srcdoc") : "";
    ok(/<a [^>]*>www\.succesfulddetaildrift\.dk\/intro<\/a>/.test(wd), "3 · et www-link vises ikke som link, som serveren sender det (MAILLINK er på mail-outlook siden v6, 30/12)");   /* KROPKOPI (Chef 1/1): serveren linker www — visningen skal vise det samme som modtageren får */
    /* 5 · højde og billeder */
    await skriv("Hej {fornavn},\n\nVi ses i morgen 🌸"); await V(1200);
    var ef2 = document.querySelector("#mailoutEks iframe.mailout-ramme"), d2 = ef2 && ef2.contentDocument;
    var bill = d2 ? [].filter.call(d2.images, function (im) { return im.complete && im.naturalWidth > 0; }).length : 0;
    ok(ef2 && d2 && Math.abs(ef2.getBoundingClientRect().height - d2.documentElement.scrollHeight) <= 2 && ef2.getBoundingClientRect().height > 120, "5 · rammen er ikke høj nok til hele mailen (" + (ef2 ? Math.round(ef2.getBoundingClientRect().height) + "/" + (d2 && d2.documentElement.scrollHeight) : "") + ")");
    ok(bill === 5, "5 · billederne i signaturen er ikke tegnet (" + bill + " af 5)");
    var bred = [].filter.call(document.querySelectorAll("#arkSlor *"), function (e) { var q = e.getBoundingClientRect(); return synlig(e) && q.width > 0 && (q.right > W + 1 || q.left < -1); });
    ok(!bred.length, "5 · noget går ud over skærmkanten (" + (bred[0] ? bred[0].className || bred[0].tagName : "") + ")");
    /* 4 · et billede mangler */
    mangler = true; MAILOUT_SIGBILL = null; await aabn(); await skriv("Hej");
    ok(/Læg de fem billeder i Signatur først\./.test((document.getElementById("mailoutSigVis") || {}).textContent || "") && !document.querySelector("#mailoutSigVis iframe"), "4 · et manglende billede siges ikke");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { arkLuk(true); } catch (e) {}
  sb = glSb; CUSTOMERS = glKunder; MAILOUT_KLAR = glKlar; try { MAILOUT_SIGVIS = false; MAILOUT_SIGBILL = null; } catch (e) {}
  ok(!sidefejl.length, "5 · sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (f) { console.log("SELE SIGNATURVIS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE SIGNATURVIS FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE SIGNATURVIS OK " + W + ": " + tjek + " tjek");
}, 2500);
