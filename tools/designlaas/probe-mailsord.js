/* MAILSORD (REN FEJL 23/12, Hurtigsporets 1:1 på MAILSIDESTATUS via Le Chef): mailens side har ingen versaler med spatiering (låsen 11/12), »Hvornår« står én gang,
   og statusordet er det samme som på listen under Automatiske mails: Kører · Slukket (MAILSNY 21/12) — aldrig »Tændt« eller »Slået fra«. Opdigtede data i hukommelsen, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var synlig = function (e) { return e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var LAGER = {}, glG = vaneGemRow, glR = vaneRow;
  vaneGemRow = async function (s, v) { LAGER[s] = JSON.parse(JSON.stringify(v)); return true; };
  vaneRow = async function (s) { return LAGER[s] ? JSON.parse(JSON.stringify(LAGER[s])) : null; };
  var side = async function (id) { MAILS_GEMT = null; MAILS_HENTET = false; await mailsAabn(id); await V(500); return document.querySelector("#mailsHost .mails-side"); };
  var listeOrd = async function (navn) { MAILS_SIDE = ""; await mailsTegn(); await V(500); var r = [].filter.call(document.querySelectorAll("#mailsHost .mailsny-auto .mailout-r"), function (x) { return x.textContent.indexOf(navn) >= 0; })[0]; var s = r && r.querySelector(".mailsny-st"); return s ? ren(s.textContent) : ""; };
  var versaler = function (rod) { return [].filter.call(rod.querySelectorAll("*"), function (e) { var c = getComputedStyle(e); return synlig(e) && e.children.length === 0 && ren(e.textContent) && !e.closest("iframe") && (c.textTransform === "uppercase" || parseFloat(c.letterSpacing) >= 1); }).map(function (e) { return ren(e.textContent); }); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    var fall = [["modul", "Ugens modul er åbent", { modul: { emne: "Nyt modul", aktiv: true, fliser: [{ et: "", tekst: "Hej {navn}" }] } }],
                ["modul", "Ugens modul er åbent", { modul: { emne: "Nyt modul", aktiv: false, fliser: [{ et: "", tekst: "Hej {navn}" }] } }],
                ["velkomst", "Velkomst efter profil", { velkomst: { emne: "Velkommen", aktiv: false, fliser: [{ et: "", tekst: "Hej {navn}" }] } }]];
    for (var f of fall) {
      LAGER.mail_tekster = f[2];
      var t = await side(f[0]); ok(!!t, f[1] + ": mailens side åbnede ikke"); if (!t) continue;
      var v = versaler(t); ok(!v.length, f[1] + ": versaler/spatiering på mailens side: " + v.slice(0, 5).join(", "));
      var hv = [].filter.call(t.querySelectorAll(".mails-e, .mails-lbl"), synlig).filter(function (e) { return ren(e.textContent) === "Hvornår"; });
      ok(hv.length <= 1, f[1] + ": »Hvornår« står " + hv.length + " gange");
      var n = t.querySelector(".mails-tid .bs3-n"), so = n ? ren(n.textContent) : "";
      ok(!/^(Tændt|Slået fra)$/.test(so), f[1] + ": mailens side siger »" + so + "«");
      var lo = await listeOrd(f[1]);
      ok(lo && so === lo, f[1] + ": listen siger »" + lo + "«, mailens side »" + so + "«");
    }
    LAGER.mail_tekster = {}; var t2 = await side("modul");
    var dw = document.documentElement.clientWidth;
    var bred = [].filter.call(document.querySelectorAll("#mailsHost *"), function (e) { var b = e.getBoundingClientRect(); return e.getClientRects().length && b.width && (b.right > dw + 1 || b.left < -1); });
    ok(!bred.length, "noget går ud over skærmkanten (" + (bred[0] ? bred[0].className : "") + ")");
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { vaneGemRow = glG; vaneRow = glR; MAILS_GEMT = null; MAILS_HENTET = false; removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  fejl.forEach(function (f) { console.log("SELE MAILSORD FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSORD FEJLET " + fejl.length + " " + W : "SELE MAILSORD OK " + W + ": " + tjek + " tjek — mailens side: ingen versaler, »Hvornår« én gang, samme statusord som listen");
}, 4000);
