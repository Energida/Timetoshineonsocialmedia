/* HENTGEMT (REN FEJL 23/12, 1:1 af MEDIEHENT): på en iPhone uden fildeling (ældre iOS, intet navigator.canShare for filer) faldt hentFiler tilbage til a.download, som intet gør fra hjemmeskærmen,
   og sagde alligevel »Billedet er gemt«. Prøven: på telefonen (390) siger appen aldrig »gemt« og kalder aldrig kalderens »gemt«-svar, når filen ikke kan deles, men viser en besked om, hvad kunden kan gøre;
   en iPhone MED fildeling går stadig til Del-arket, og Android henter som før. På computeren (1440) hentes filen som før. Kun filer i hukommelsen, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var tlf = W < 900, kvit = [], bes = [], ankre = [], delt = [], efter = 0;
    var k0 = window.husKvit, b0 = window.husBesked;
    window.husKvit = function (t) { kvit.push(String(t || "")); };
    window.husBesked = function (t) { bes.push(String(t || "")); };
    var a0 = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(this.download); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    var saet = function (k, v) { try { Object.defineProperty(navigator, k, { configurable: true, value: v }); } catch (e) {} };
    var cs0 = navigator.canShare, sh0 = navigator.share;
    var billede = function () { return new File([new Uint8Array(2048)], "billede.png", { type: "image/png" }); };
    var video = function () { return new File([new Uint8Array(4096)], "video.mp4", { type: "video/mp4" }); };
    var proev = async function (navn, filer, medEfter) {
      kvit = []; bes = []; ankre = []; delt = []; efter = 0;
      var svar = await hentFiler(filer, medEfter ? function () { efter++; } : undefined); await V(filer.length * 220 + 300);
      return { svar: svar };
    };
    if (tlf) {
      /* ældre iPhone: ingen fildeling */
      saetUA("Mozilla/5.0 (iPhone; CPU iPhone OS 14_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1");
      saet("canShare", undefined); saet("share", undefined);
      var SAGER = [["Ét billede", [billede()], false], ["En video", [video()], false], ["To billeder", [billede(), billede()], false], ["Billede med eget svar (spørgsmålsboblen)", [billede()], true], ["Video med eget svar", [video()], true]];
      for (var i = 0; i < SAGER.length; i++) {
        var s = SAGER[i], r = await proev(s[0], s[1], s[2]);
        T(!kvit.some(function (t) { return /gemt/i.test(t); }), "ældre iPhone · " + s[0] + ": appen siger »" + kvit.join(" / ") + "«, men intet er gemt");
        T(!efter, "ældre iPhone · " + s[0] + ": kalderens »gemt«-svar blev kaldt, selvom intet er gemt");
        T(bes.some(function (t) { return /kan ikke gemme/i.test(t); }), "ældre iPhone · " + s[0] + ": ingen besked om, hvad kunden kan gøre (besked: »" + bes.join(" / ") + "«)");
        T(r.svar === false, "ældre iPhone · " + s[0] + ": hentFiler svarede " + r.svar + " (skal være false)");
        T(!ankre.length, "ældre iPhone · " + s[0] + ": et link blev trykket (" + ankre.length + "), som intet gør fra hjemmeskærmen");
      }
      /* 1:1: en ældre iPad hedder iPad i beskeden */
      saetUA("Mozilla/5.0 (iPad; CPU OS 14_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1");
      await proev("ældre iPad", [billede()], false);
      T(bes.some(function (t) { return /Din iPad kan ikke gemme/.test(t) && !/iPhone/.test(t); }) && !kvit.some(function (t) { return /gemt/i.test(t); }), "ældre iPad: besked »" + bes.join(" / ") + "« (skal sige iPad og aldrig »gemt«)");
      /* ny iPhone med fildeling: stadig Del-arket */
      saetUA("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1");
      saet("canShare", function (d) { return !!(d && d.files && d.files.length); });
      saet("share", function (d) { delt.push(d.files.length); return Promise.resolve(); });
      var r2 = await proev("ny iPhone", [video()], true);
      T(delt.length === 1 && efter === 1 && r2.svar === true && !bes.length, "ny iPhone: Del-arket " + delt.length + " gange, svar " + efter + ", besked »" + bes.join(" / ") + "« (skal være Del-arket én gang og kalderens svar)");
      /* Android: henter som før */
      saetUA("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
      saet("canShare", undefined); saet("share", undefined);
      await proev("Android", [billede()], false);
      T(ankre.length === 1 && kvit.some(function (t) { return /gemt/i.test(t); }), "Android: " + ankre.length + " filer hentet, kvittering »" + kvit.join(" / ") + "« (skal være 1 og »gemt«)");
    } else {
      saet("canShare", undefined);
      await proev("computer", [billede(), billede()], false);
      T(ankre.length === 2 && kvit.some(function (t) { return /gemt/i.test(t); }) && !bes.length, "computeren: " + ankre.length + " filer hentet, kvittering »" + kvit.join(" / ") + "«, besked »" + bes.join(" / ") + "« (skal være 2 og »gemt«)");
    }
    saet("canShare", cs0); saet("share", sh0); saetUA(ua0);
    HTMLAnchorElement.prototype.click = a0; window.husKvit = k0; window.husBesked = b0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE HENTGEMT " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE HENTGEMT FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": " + (W < 900 ? "en iPhone uden fildeling siger aldrig »gemt«; ny iPhone og Android som før" : "computeren henter som før")));
})();
