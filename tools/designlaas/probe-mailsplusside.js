/* MAILSPLUSSIDE (23/12, Hurtigsporets 1:1 af 3973): bundmenuens plus på telefonen følger computerens plus på Mails. På overblikket skriver det »Ny mail«; på en enkelt
   mails side (fx »Dit login«) og i »Ret mailen«, hvor computeren intet plus har, åbner det Tøm hovedet — aldrig en Outlook-mail. Tilbage på overblikket skriver det igen »Ny mail«.
   Intet gemmes, intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var glG = vaneGemRow, glToem = window.bf3ToemFotoAabn, toem = 0;
  vaneGemRow = async function () { return true; };
  var outlook = function () { return !!document.querySelector("#arkSlor .mailout-ark, #arkSlor.mailout-ark, .ark.mailout-ark"); };
  var luk = async function () { try { arkLuk(true); } catch (e) {} await V(400); };
  var tryk = async function () { var b = document.querySelector("#dashBundnav .bn-plus"); if (!b) return false; b.click(); await V(900); return true; };
  try {
    if (W >= 900) { console.log("SELE MAILSPLUSSIDE OK " + W + ": 0 tjek — computeren har intet bundplus"); return; }
    window.bf3ToemFotoAabn = function () { toem++; };
    try { dagensKortLuk(); } catch (e) {}
    try { mrGaaTil("mails"); } catch (e) {} await V(900);
    MAILS_SIDE = ""; await mailsTegn(); await V(1200);
    ok(await tryk(), "bundmenuens plus ses ikke"); ok(outlook(), "overblikket: plusset skriver ikke »Ny mail«"); await luk();
    toem = 0; await mailsAabn("login"); await V(900);
    await tryk(); ok(!outlook(), "»Dit login«: bundplusset åbner »Ny mail«, men computeren har intet plus på mailens side"); ok(toem === 1, "»Dit login«: bundplusset åbner ikke Tøm hovedet (" + toem + ")"); await luk();
    toem = 0; try { mailsRetVis("velkomst"); } catch (e) {} await V(900);
    await tryk(); ok(!outlook(), "»Ret mailen«: bundplusset åbner »Ny mail«"); ok(toem === 1, "»Ret mailen«: bundplusset åbner ikke Tøm hovedet (" + toem + ")"); await luk();
    MAILS_SIDE = ""; await mailsTegn(); await V(1200);
    await tryk(); ok(outlook(), "tilbage på overblikket: plusset skriver ikke længere »Ny mail«"); await luk();
    ok(!sidefejl.length, "siden fejlede: " + sidefejl.join(" · "));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { vaneGemRow = glG; window.bf3ToemFotoAabn = glToem; try { arkLuk(true); } catch (e) {} removeEventListener("error", fang); removeEventListener("unhandledrejection", fang); }
  if (W >= 900) return;
  fejl.forEach(function (f) { console.log("SELE MAILSPLUSSIDE FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSPLUSSIDE FEJLET " + fejl.length + " " + W : "SELE MAILSPLUSSIDE OK " + W + ": " + tjek + " tjek — bundplusset skriver »Ny mail« kun på overblikket, ellers Tøm hovedet");
}, 4000);
