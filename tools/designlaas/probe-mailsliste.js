/* MAILSLISTE (REN FEJL 23/12, Le Chef: Mails-listen brød låsene): (1) »Sendte mails«, »Automatiske mails« og »Mere« står uden for fliserne, lige over dem (LÅST 22/12 23.10);
   (2) hver mail og hvert punkt er sin egen hvide flise med 1 px #DEDEDE og den dybe skygge, 8 px imellem, ingen streger (LÅST 13/12); (3) fliserne er lige brede, og plusset er husets
   røde runde plus øverst til højre på linje med den første overskrift, ikke en grå pille (lås 21/11, ÉT PLUS 18/11, 12/12); (4) telefonen: kontakt og pil på titlens linje,
   statusordet under titlen, ingen tom plads under teksten (LÅST 13/12). Tre opdigtede sendte mails i hukommelsen, intet gemmes, intet hentes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var glH = mailOutHent, glD = MAILOUT_DATA, glK = MAILOUT_KLAR;
  try {
    mailOutHent = async function () { return MAILOUT_DATA; };
    var nu = Date.now();
    MAILOUT_DATA = { mails: [1, 2, 3].map(function (i) { return { id: "pr" + i, emne: ["Juleåbent i studiet", "Nyt modul er åbent", "Tak for i år"][i - 1], sendt_at: new Date(nu - i * 864e5).toISOString() }; }), spor: [] };
    MAILOUT_KLAR = true;
    try { dagensKortLuk(); } catch (e) {}
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    MAILS_SIDE = ""; await mailsTegn(); await V(1500);
    var rod = document.querySelector("#mailsHost .mailsny"); ok(!!rod, "Mails-overblikket tegnes ikke"); if (!rod) throw new Error("intet overblik");
    var hs = [].filter.call(rod.querySelectorAll(".mailout-afd-o"), synlig);
    ok(hs.map(function (h) { return ren(h.textContent); }).join("|") === "Sendte mails|Automatiske mails|Mere", "overskrifterne er ikke Sendte mails · Automatiske mails · Mere (" + hs.map(function (h) { return ren(h.textContent); }).join(", ") + ")");
    /* 1 · overskriften står uden for enhver flise */
    hs.forEach(function (h) {
      var hr = h.getBoundingClientRect(), inde = [];
      for (var x = h.parentElement; x && x !== document.body; x = x.parentElement) { var c = getComputedStyle(x); if (c.display === "contents") continue; var har = c.boxShadow !== "none" || (parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none") || (c.backgroundColor !== "rgba(0, 0, 0, 0)" && x.closest("#mailsHost")); if (har && x.closest("#mailsHost")) inde.push(String(x.className).split(" ")[0]); }
      ok(!inde.length, "»" + ren(h.textContent) + "« står inde i en flise (" + inde.join(", ") + ")");
    });
    /* 2 · hver række er sin egen flise; 8 px imellem; ingen streger */
    var rk = [].filter.call(rod.querySelectorAll(".mailout-r"), synlig);
    /* FASTUD og FAERDIGUD 26/12 (Ida: »denne mail hader jeg alt ved - fjern den« og »slet mail 5 af 5«): 10 automatiske mails, ikke 12. Præcis tallet, så prøven også falder, hvis en af dem kommer tilbage. */
    ok(rk.length === 3 + 10 + 3, "forkert antal rækker (" + rk.length + ", ventet 3 sendte + 10 automatiske + 3 under Mere)");
    var udenFl = rk.filter(function (r) { var c = getComputedStyle(r); return !(c.borderTopWidth === "1px" && c.borderTopColor === "rgb(222, 222, 222)" && c.borderBottomWidth === "1px" && c.borderLeftWidth === "1px" && c.boxShadow !== "none" && c.backgroundColor === "rgb(255, 255, 255)"); });
    ok(!udenFl.length, udenFl.length + " rækker er ikke en hvid flise med 1 px #DEDEDE og skygge (fx »" + (udenFl[0] ? ren(udenFl[0].textContent).slice(0, 40) : "") + "«)");
    var afst = []; for (var i = 1; i < rk.length; i++) { if (rk[i].parentElement !== rk[i - 1].parentElement) continue; var d = Math.round(rk[i].getBoundingClientRect().top - rk[i - 1].getBoundingClientRect().bottom); if (Math.abs(d - 8) > 1) afst.push(d); }
    ok(!afst.length, "afstanden mellem fliserne er ikke 8 px (" + afst.slice(0, 5).join(", ") + ")");
    var hfl = hs.map(function (h) { var n = h.nextElementSibling; return n ? Math.round(n.getBoundingClientRect().top - h.getBoundingClientRect().bottom) : -1; });
    ok(hfl.every(function (d) { return Math.abs(d - 8) <= 1; }), "overskrift → flise er ikke 8 px (" + hfl.join(", ") + ")");
    /* 3 · lige brede; plusset rødt og rundt, på linje med første overskrift, uden at dække noget */
    var br = rk.map(function (r) { return Math.round(r.getBoundingClientRect().width); });
    ok(Math.max.apply(null, br) - Math.min.apply(null, br) <= 1, "fliserne er ikke lige brede (" + Math.min.apply(null, br) + "–" + Math.max.apply(null, br) + " px)");
    var sendt = rk.filter(function (r) { return /Juleåbent i studiet/.test(r.textContent); })[0];
    ok(!!sendt, "de sendte mails står ikke på listen");
    if (W >= 1000) {
      var k = document.querySelector("#bf3RumKnap .kv-menuknap"); ok(synlig(k), "plusset ses ikke på 1440");
      if (synlig(k)) {
        var kc = getComputedStyle(k), kr = k.getBoundingClientRect();
        ok(kc.backgroundColor === "rgb(252, 36, 4)" && Math.round(kr.width) === 44 && Math.round(kr.height) === 44 && /50%|22px/.test(kc.borderRadius), "plusset er ikke husets røde runde plus 44 px (" + kc.backgroundColor + " " + Math.round(kr.width) + "×" + Math.round(kr.height) + " " + kc.borderRadius + ")");
        ok(!/Ny mail/.test(k.textContent), "plusset er stadig pillen »Ny mail«");
        var h0 = hs[0].getBoundingClientRect(); ok(Math.abs((kr.top + kr.height / 2) - (h0.top + h0.height / 2)) <= 12, "plusset står ikke på linje med »Sendte mails« (" + Math.round(kr.top) + " mod " + Math.round(h0.top) + ")");
        var under = rk.filter(function (r) { var q = r.getBoundingClientRect(); return !(q.right <= kr.left || q.left >= kr.right || q.bottom <= kr.top || q.top >= kr.bottom); });
        ok(!under.length, "plusset dækker en flise");
      }
    }
    /* 4 · telefonen: kontakt + pil på titlens linje, status under titlen, kort række */
    var auto = [].filter.call(rod.querySelectorAll(".mailsny-auto .mailout-r"), synlig);
    if (W < 900) {
      var skaev = auto.filter(function (r) { var t = r.querySelector(".mailout-r-n").getBoundingClientRect(), s = r.querySelector(".mailsny-st").getBoundingClientRect(), kk = r.querySelector(".mails-kontakt").getBoundingClientRect(), v = r.querySelector(".mails-vink"); var vr = v ? v.getBoundingClientRect() : kk;
        return !(kk.left > t.left + 40 && kk.top < t.bottom + 30 && vr.left >= kk.right - 1 && s.top >= t.bottom - 1 && s.left < kk.left); });
      ok(!skaev.length, skaev.length + " rækker har ikke titel til venstre, kontakt + pil til højre og status under titlen (fx »" + (skaev[0] ? ren(skaev[0].querySelector(".mailout-r-n").textContent) : "") + "«)");
      var spild = auto.filter(function (r) { var ind = r.querySelector(".mailout-r-ind").getBoundingClientRect(), s = r.querySelector(".mailsny-st").getBoundingClientRect(); return r.getBoundingClientRect().height - (s.bottom - ind.top) - 30 > 4; });
      ok(!spild.length, spild.length + " rækker har tom plads under teksten (fx »" + (spild[0] ? ren(spild[0].querySelector(".mailout-r-n").textContent) : "") + "«)");
    }
    var dw = document.documentElement.clientWidth;
    var bred = [].filter.call(document.querySelectorAll("#mailsHost *"), function (e) { var b = e.getBoundingClientRect(); return e.getClientRects().length && b.width && (b.right > dw + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    console.log("SELE MAILSLISTE INFO " + W + ": listen er " + Math.round(rod.getBoundingClientRect().height) + " px høj");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { mailOutHent = glH; MAILOUT_DATA = glD; MAILOUT_KLAR = glK; removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSLISTE FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSLISTE FEJLET " + fejl.length + " " + W : "SELE MAILSLISTE OK " + W + ": " + tjek + " tjek — overskrifter uden for fliserne, hver mail sin egen flise, lige brede, husets røde plus, kort række på telefonen");
}, 4000);
