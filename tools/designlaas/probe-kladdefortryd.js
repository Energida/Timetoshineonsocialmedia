/* KLADDEFORTRYD (Chef 2/1, målt af Ny kunde ved 390): »Kladden er hentet. Slet« lå i 5 s oven på »Vælg tidspunkt«, og »Slet« tømte alt uden Fortryd.
   1 · efter genindlæsning rulles der straks ned: midt i »Send«, »Vælg tidspunkt« og »Send en prøve til mig« er knappen selv (og krydset, emnet og Til-feltet er fri) — på telefonen
   2 · Slet → Fortryd giver samme emne, tekst, modtagere id for id, fjernede og filter · 3 · skriver hun noget nyt efter Slet, forsvinder Fortryd, og hendes nye ord bliver. Opdigtede navne; intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var gl = { sb: sb, C: CUSTOMERS, KLAR: MAILOUT_KLAR, PLAN: MAILOUT_PLAN }, NK = "energida_nymail_kladde";
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    MAILOUT_TILFILTER = true; MAILOUT_CRMSEND = true; MAILOUT_KLAR = true; MAILOUT_PLAN = true;
    var Z = [["Anne", "Kunde"], ["Ole", "Kunde"], ["Lise", "Kunde"], ["Jens", "Lead"], ["Eva", "Kunde"]].map(function (x, i) { return { id: "z" + (i + 1), kunde: "Butik " + (i + 1), kontaktperson: x[0] + " Prøve" + (i + 1), email: "z" + (i + 1) + "@eksempel.dk", status: x[1], mail_ok: true }; });
    CUSTOMERS = Z;
    var tabel = function (t) { var k = { then: function (a, b) { return Promise.resolve({ data: t === "contacts" ? JSON.parse(JSON.stringify(CUSTOMERS)) : [], error: null }).then(a, b); } };
      ["select", "order", "limit", "not", "gte", "lte", "is", "ilike", "match", "range", "maybeSingle", "single", "eq", "neq", "in", "gt", "like", "insert", "update", "delete"].forEach(function (m) { k[m] = function () { return k; }; }); return k; };
    sb = Object.assign({}, gl.sb || {}, { from: tabel, functions: { invoke: async function () { return { data: { ok: true, sendt: 0, sprunget: {}, fejl: 0 }, error: null }; } } });
    var skrivMail = function (emne, tekst) { var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst"); ti.value = emne; tx.value = tekst; tx.dispatchEvent(new Event("input", { bubbles: true })); ti.dispatchEvent(new Event("input", { bubbles: true })); };
    var kvitT = function () { var k = document.getElementById("husKvit"); return k && k.classList.contains("on") ? ren(k.textContent) : ""; };
    var kvitKnap = function (t) { var k = document.getElementById("husKvit"), b = k && k.querySelector(".hus-kvit-fortryd"); return b && k.classList.contains("on") && ren(b.textContent) === t ? b : null; };
    var tilstand = function () { return JSON.stringify({ emne: (document.getElementById("arkTitel") || {}).value, tekst: (document.getElementById("arkTekst") || {}).value, tok: MAILOUT_TOK.map(function (t) { return t.a + ":" + (t.id || (t.ids || []).join("+")); }), ude: Object.keys(MAILOUT_TIL_UDE || {}).sort(), fl: (MAILOUT_FILTER && MAILOUT_FILTER.regler) || [] }); };
    MAILS_SIDE = "outlook"; try { mailsTegn(); } catch (e) {} await V(300);
    /* opsæt: emne, tekst, fire modtagere, én fjernet, et filter — gemt som kladde */
    localStorage.removeItem(NK); mailOutNyArk(); await V(1000);
    MAILOUT_TOK = ["z1", "z2", "z3", "z4"].map(function (x) { return { a: "person", id: x }; }); MAILOUT_TIL_UDE = { z2: 1 }; mailOutTilSync(); mailOutUdvTegn(); await V(200);
    MAILOUT_FILTER.regler = [{ felt: "status", op: "ikke", vaerdi: "Lead" }]; MAILOUT_FILTER_ID = null; mailOutTilSync(); mailOutUdvTegn(); try { mailOutFilterTegn(); } catch (e) {} await V(300);
    skrivMail("Forårets workshop", "Hej {fornavn},\n\nVi ses til workshoppen i april.\n\nKærlig hilsen"); await V(500);
    var foer = tilstand(), raa = localStorage.getItem(NK);
    /* 1 · som efter genindlæsning: arket åbnes med kladden, og der rulles straks ned */
    try { arkLuk(true); } catch (e) {} await V(400); localStorage.setItem(NK, raa); mailOutNyArk(); await V(1400);
    ok(/^Kladden er hentet\./.test(kvitT()), "1 · »Kladden er hentet.« står ikke efter genindlæsning: " + kvitT());
    if (W < 900) {
      var fri = function (e, navn) { if (!e) return navn + " findes ikke"; e.scrollIntoView({ block: "center" }); var q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? "" : navn + " er dækket af " + (h ? (h.id || h.className || h.tagName) : "intet") + " (" + Math.round(x) + "," + Math.round(y) + ")"; };
      var A = "#arkSlor .mailout-ark ", res = [fri(document.querySelector(A + ".ark-send-pille"), "Send"), fri(document.querySelector(A + ".mailout-planknap"), "Vælg tidspunkt"), fri(document.querySelector(A + ".mailout-proeve"), "Send en prøve til mig"),
        fri(document.querySelector('#arkSlor [aria-label="Luk"]'), "krydset"), fri(document.getElementById("arkTitel"), "emnet"), fri(document.getElementById("mailoutSoeg"), "Til-feltet")].filter(Boolean);
      ok(/^Kladden er hentet\./.test(kvitT()) && !res.length, "1 · 390: kvitteringen ligger over noget, hun kan trykke på: " + res.join(" · ") + " · kvittering »" + kvitT() + "«");
    }
    ok(tilstand() === foer, "1 · genindlæsningen gav ikke samme kladde: " + tilstand() + " ≠ " + foer);
    /* 2 · Slet → Fortryd */
    var sl = kvitKnap("Slet"); if (sl) sl.click(); else await mailOutKladdeSlet(); await V(600);
    var tom = ren((document.getElementById("arkTitel") || {}).value) === "" && !localStorage.getItem(NK), fb = kvitKnap("Fortryd");
    ok(tom && /^Kladden er slettet\./.test(kvitT()) && fb, "2 · »Slet« gav ikke »Kladden er slettet.« · »Fortryd«: " + kvitT());
    if (fb) { fb.click(); await V(1800); }
    ok(tilstand() === foer && localStorage.getItem(NK) && JSON.parse(localStorage.getItem(NK)).emne === "Forårets workshop", "2 · Fortryd gav ikke samme emne, tekst, modtagere, fjernede og filter: " + tilstand() + " ≠ " + foer);
    /* 3 · noget nyt efter Slet: Fortryd forsvinder, og hendes nye ord bliver */
    var sl3 = kvitKnap("Slet"); if (sl3) sl3.click(); else await mailOutKladdeSlet(); await V(600);
    skrivMail("En helt ny mail", "Hej {fornavn},\n\nNoget andet."); await V(400);
    ok(!kvitKnap("Fortryd") && (document.getElementById("arkTitel") || {}).value === "En helt ny mail", "3 · efter nye ord står Fortryd stadig, eller de nye ord er væk: " + kvitT());
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { arkLuk(true); localStorage.removeItem(NK); } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.C; try { MAILOUT_KLAR = gl.KLAR; MAILOUT_PLAN = gl.PLAN; MAILOUT_KLADDE = null; } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE KLADDEFORTRYD FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE KLADDEFORTRYD FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE KLADDEFORTRYD OK " + W + ": " + tjek + " tjek");
}, 2500);
