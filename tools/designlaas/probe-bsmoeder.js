/* BSMOEDER · FREDAGSMØDERNE UNDER »KOMMENDE AFTALER« PÅ BACKSTAGE-HJEM MED IDAS NOTER (Ida 22/12 via Le Chef: »Det skal gerne fremgå under kommende aftaler, som jeg skal have inde på mit dashboard i mit backstage.«
   · »jeg vil gerne have, at jeg kan skrive det ind via aftalen på mit dashboard i administrator i stedet for.« · Vækstmødet: »… jeg også har mulighed for at skrive noter ind på mit ugentlige møde med væksttråden.«).
   Prøven tænder og slukker kontakten selv (den står tændt i appen efter Idas ja 22/12): alle tre møder står i »Kommende aftaler« på en fredag fra den første dato, sammen med kundeaftalerne. Et tryk åbner husets popup med mødets navn, skrivefelt
   med mikrofon og rød »Gem«; en note gemmes i mødets egen liste i skema_svar (ENERGIDA/Ida), står derefter som sin egen flise under feltet, og en note på det andet møde havner ikke på det første. Slukket: ingen møder. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 0); };
  var tekster = function () { return [].filter.call(document.querySelectorAll(".bs3-n"), syn).map(function (e) { return e.textContent.trim(); }); };
  try {
    await V(4000);
    var gemt = {};
    window.vaneRow = async function (sk) { return gemt[sk] ? gemt[sk].slice() : null; };
    window.vaneGemBevist = async function (sk, l) { gemt[sk] = JSON.parse(JSON.stringify(l)); return true; };
    BS_MOEDER_TAENDT = false; await dashForsideTegn(); await V(800);
    tjek(tekster().indexOf("UX-møde") === -1, "slukket: UX-mødet står alligevel på Hjem");
    var iso = function (k) { var d = new Date(); d.setDate(d.getDate() + k); return d.toLocaleDateString("sv-SE"); };
    try { CRM_AFTALER = [{ id: "bsm-lang", kode: "HINGES2026", titel: "Personalebriefing om julesalget og de nye vinterkollektioner i butikken på Strøget", dato: iso(2), tid: "10:00:00" }]; } catch (e) {}
    BS_MOEDER_TAENDT = true; await dashForsideTegn(); await V(800);
    var t = tekster();
    tjek(BS_MOEDER.map(function (m) { return m.titel; }).join("|") === "UX-møde|Vækstmøde|Contentmøde", "titlerne er ikke »UX-møde«, »Vækstmøde« og »Contentmøde«");
    /* ÉN LINJE, ALDRIG HØJERE END DATOKASSEN (Le Chef 22/12; låsen 2/12): hver række i »Kommende aftaler«, også den lange kundeaftale */
    var vk = [].filter.call(document.querySelectorAll(".bs3-ver"), function (e) { return syn(e) && e.textContent.trim() === "Kommende aftaler"; })[0];
    var rkr = vk ? [].filter.call(vk.parentElement.querySelectorAll(".bs3-fl"), syn) : [];
    tjek(rkr.some(function (r) { return /Personalebriefing/.test(r.textContent); }), "den lange kundeaftale står ikke i afdelingen");
    rkr.forEach(function (r) {
      var k = r.querySelector(".bs3-tidb"), tb = r.querySelector(".bs3-t"), nn = r.querySelector(".bs3-n"); if (!k || !tb || !nn) return;
      var kh = k.getBoundingClientRect().height, th = tb.getBoundingClientRect().height, lh = parseFloat(getComputedStyle(nn).lineHeight) || 20;
      tjek(th <= kh + 0.5, "teksten er højere end datokassen i »" + nn.textContent.trim().slice(0, 30) + "« (" + Math.round(th) + " > " + Math.round(kh) + ")");
      tjek(nn.getBoundingClientRect().height <= lh * 1.5, "titlen brydes over flere linjer: »" + nn.textContent.trim().slice(0, 30) + "«");
      tjek(nn.getBoundingClientRect().right <= r.getBoundingClientRect().right + 0.5, "titlen står ud over flisen: »" + nn.textContent.trim().slice(0, 30) + "«");
    });
    tjek(t.indexOf("UX-møde") > -1, "UX-mødet står ikke under »Kommende aftaler«");
    tjek(t.indexOf("Vækstmøde") > -1, "Vækstmødet står ikke under »Kommende aftaler«");
    var ver = [].filter.call(document.querySelectorAll(".bs3-ver"), function (e) { return syn(e) && e.textContent.trim() === "Kommende aftaler"; })[0];
    var rk = [].filter.call(document.querySelectorAll(".bs3-fl"), function (e) { return syn(e) && /UX-møde/.test(e.textContent); })[0];
    var hjo = document.documentElement.classList.contains("hjovs");   /* HJOVS tændt i koden 24/12: rækkerne står hver i sin flise i .hj-ovs-bg under overskriften, i samme afdeling */
    tjek(!!ver && !!rk && (hjo ? ver.parentElement.contains(rk) && rk.parentElement.parentElement === ver.parentElement : ver.parentElement === rk.parentElement), "UX-mødet står ikke i afdelingen »Kommende aftaler«");
    tjek(t.indexOf("Contentmøde") > -1, "Contentmødet står ikke under »Kommende aftaler«");
    /* STREG i flisen (Le Chef 22/12 efter Idas regel 21/11): ingen streg over den første række; mellem rækkerne står stregen, som på det godkendte billede */
    if (ver) { var rr = [].filter.call(hjo ? ver.parentElement.querySelectorAll(":scope > .hj-ovs-bg > .bs3-fl") : ver.parentElement.children, function (e) { return e.matches(".bs3-fl") && syn(e); }), bw = function (e) { var c = getComputedStyle(e); return (parseFloat(c.borderTopWidth) || 0) >= 0.5 && c.borderTopStyle !== "none" && !/rgba\(\d+, \d+, \d+, 0\)/.test(c.borderTopColor); };
      tjek(rr.length >= 3, "der står færre end tre rækker under »Kommende aftaler« (" + rr.length + ")");
      /* stregen (22/12) er VÆLTET af »hvert punkt i sin egen flise« (23/12) og gælder kun den slukkede side; med HJOVS måler probe-hjovs.js rækkefliserne */
      if (!hjo) { if (rr[0]) tjek(!bw(rr[0]), "der står en streg over den første række »" + rr[0].textContent.trim().slice(0, 30) + "«");
      rr.slice(1).forEach(function (r) { tjek(bw(r), "stregen mellem rækkerne mangler over »" + r.textContent.trim().slice(0, 30) + "«"); }); } }
    /* datoerne (låst af Ida 22/12): første møde søndag 27/12 2026, derefter hver fredag fra 8/1 2027 — fredag 1/1 springes over */
    var u = BS_MOEDER[0], v = BS_MOEDER[1], c = BS_MOEDER[2], D = function (y, mo, da, h, mi) { return new Date(y, mo, da, h, mi || 0); };
    tjek(bsMoedeNaeste(u, D(2026, 11, 22, 12)) === "2026-12-27" && bsMoedeNaeste(v, D(2026, 11, 22, 12)) === "2026-12-27" && bsMoedeNaeste(c, D(2026, 11, 22, 12)) === "2026-12-27", "det første møde er ikke søndag 27/12 for alle tre");
    tjek(bsMoedeNaeste(u, D(2026, 11, 27, 9, 5)) === "2027-01-08" && bsMoedeNaeste(v, D(2026, 11, 27, 9, 5)) === "2026-12-27", "efter UX-mødet 27/12 kl. 9 er næste UX-møde ikke 8/1, eller vækstmødet er sprunget over");
    tjek(bsMoedeNaeste(c, D(2027, 0, 1, 12)) === "2027-01-08", "nytårsdag 1/1 er ikke sprunget over");
    tjek(bsMoedeNaeste(u, D(2027, 0, 15, 8, 30)) === "2027-01-15" && bsMoedeNaeste(u, D(2027, 0, 15, 9, 5)) === "2027-01-22", "fredag før/efter mødet viser ikke dagens/næste fredag");
    tjek(u.tid === "08:00" && v.tid === "09:00" && c.tid === "10:00", "tiderne er ikke 8, 9 og 10");
    /* 1:1 23/12 (spærre): kun UGENS noter, og datoen under en note er dansk, aldrig UTC */
    (function () { var gl = BS_MOEDE_NOTER[u.k], nu = new Date(), gaar = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate() - 1, 23, 30));
      var naeste = bsMoedeNaeste(u, nu), ti = new Date(nu - 10 * 86400000);
      BS_MOEDE_NOTER[u.k] = [{ id: "pgl", t: "GAMMEL-NOTE-X", dato: new Date(nu - 20 * 86400000).toISOString(), uge: ugeNr(new Date(nu - 20 * 86400000)), moede: "2000-01-07" },
                             { id: "pny", t: "NY-NOTE-X", dato: gaar.toISOString(), uge: ugeNr(nu), moede: naeste },
                             { id: "plg", t: "LANG-NOTE-X", dato: ti.toISOString(), uge: ugeNr(ti), moede: naeste },   /* skrevet 10 dage før til det kommende møde (fx 29/12 til 8/1): skal stå */
                             { id: "pud", t: "UDEN-MOEDE-X", dato: nu.toISOString() }];   /* ældre note uden mødedato: hører til mødet efter dens dato */
      var h = ""; try { h = bsMoedeNoterHtml(u); } catch (e) { h = "FEJL " + e.message; }
      BS_MOEDE_NOTER[u.k] = gl;
      tjek(h.indexOf("GAMMEL-NOTE-X") === -1, "en note fra en tidligere uge står stadig under mødet (låsen: ugens noter)");
      tjek(h.indexOf("NY-NOTE-X") > -1, "noten til det kommende møde står ikke under mødet");
      tjek(h.indexOf("LANG-NOTE-X") > -1, "en note skrevet 10 dage før til det kommende møde er skjult (1:1 23/12: noter hører til mødet, ikke ugen)");
      tjek(h.indexOf("UDEN-MOEDE-X") > -1, "en ældre note uden mødedato, skrevet i dag, står ikke under mødet");
      tjek(bsMoedeNaeste(u, D(2026, 11, 29, 12)) === "2027-01-08" && bsMoedeNaeste(u, D(2027, 0, 4, 8)) === "2027-01-08" && bsMoedeNaeste(u, D(2027, 0, 9, 10)) === "2027-01-15", "noter skrevet 29/12, mandag 4/1 og lørdag 9/1 hører ikke til mødet 8/1, 8/1 og 15/1");
      tjek(h.indexOf(esc(dkDatoKort(datoDK(gaar)))) > -1, "datoen under en note skrevet kl. 00.30 dansk tid er ikke den danske dato (" + dkDatoKort(datoDK(gaar)) + ")");
    })();
    if (rk) {
      rk.click(); await V(900);
      var ark = document.querySelector("#arkSlor .ark");
      tjek(!!ark && syn(ark), "et tryk på mødet åbner ikke husets popup");
      if (ark) {
        tjek(/UX-møde/.test((ark.querySelector(".ark-t") || {}).textContent || ""), "popuppen har ikke mødets navn");
        tjek(!!ark.querySelector("#arkTekst"), "popuppen har intet skrivefelt");
        var mik = ark.querySelector(".ark-mik"); tjek(!!mik || !(window.SpeechRecognition || window.webkitSpeechRecognition), "skrivefeltet har ingen mikrofon");
        var g = ark.querySelector(".ark-send-pille"); tjek(g && g.textContent.trim() === "Gem", "knappen hedder ikke »Gem«");
        tjek(!/Fjern|Forklaring|Her kan du/i.test(ark.textContent), "popuppen har en forklaringslinje");
        document.getElementById("arkTekst").value = "BSMOEDER note ét"; await arkSend(); await V(600);
        tjek(Array.isArray(gemt.ux_fredagsnoter) && gemt.ux_fredagsnoter.length === 1 && gemt.ux_fredagsnoter[0].t === "BSMOEDER note ét" && gemt.ux_fredagsnoter[0].uge > 0, "noten er ikke gemt i ux_fredagsnoter (" + JSON.stringify(gemt.ux_fredagsnoter) + ")");
        await bsMoedeAabn("ux"); await V(700);
        var fl = [].filter.call(document.querySelectorAll("#arkEkstra .bs3-fl[data-note]"), syn);
        tjek(fl.length === 1 && /BSMOEDER note ét/.test(fl[0].textContent), "noten står ikke som sin egen flise under feltet (" + fl.length + ")");
        tjek(fl.length && fl[0].hasAttribute("data-slet"), "noten kan ikke slettes med swipe");
        try { arkLuk(true); } catch (e) {} await V(300);
        await bsMoedeAabn("vaekst"); await V(700);
        tjek([].filter.call(document.querySelectorAll("#arkEkstra .bs3-fl[data-note]"), syn).length === 0, "UX-noten står også på Vækstmødet");
        document.getElementById("arkTekst").value = "BSMOEDER vækst"; await arkSend(); await V(600);
        tjek(gemt.vaekst_fredagsnoter && gemt.vaekst_fredagsnoter.length === 1 && gemt.ux_fredagsnoter.length === 1 && !gemt.content_fredagsnoter, "Vækstnoten er ikke gemt i sin egen liste");
        try { arkLuk(true); } catch (e) {} await V(300); await bsMoedeAabn("content"); await V(700); document.getElementById("arkTekst").value = "BSMOEDER content"; await arkSend(); await V(600);
        tjek(gemt.content_fredagsnoter && gemt.content_fredagsnoter.length === 1 && gemt.content_fredagsnoter[0].t === "BSMOEDER content", "Contentnoten er ikke gemt i content_fredagsnoter");
        await bsMoedeNoteSlet("ux", gemt.ux_fredagsnoter[0].id); await V(300);
        tjek(gemt.ux_fredagsnoter.length === 0, "sletning fjerner ikke noten fra listen");
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  try { arkLuk(true); } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE BSMOEDER FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BSMOEDER FEJLET " + fejl.length + " " + W : "SELE BSMOEDER OK " + W + ": " + n + " tjek — fredagsmøderne med noter");
})();
