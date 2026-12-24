/* SBCHENT (REN FEJL 23/12, fundet ved DOWNLOAD/MEDIEHENT): Spørgsmålsboblens »Hent video« (sbcHentVideo) laver videoen i flere sekunder, før Del-arket åbnes — da har iPhone glemt trykket,
   navigator.share afviser (NotAllowedError), og fejlen blev slugt: intet skete. »Hent som PNG« (sbbHent) havde samme mønster. Begge brugte skærmbredden i stedet for hentErTlf.
   Prøven: på telefonen (iPhone) skal videoen og billedet nå Del-arket (evt. via kvitteringens »Gem …«), aldrig »intet sket«; Android og computeren henter filen via linket som før.
   Optageren er prøvens egen (falsk MediaRecorder, videoen er 1,2 sek.), intet sendes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var tlf = W < 900;
    var delt = [], ankre = [], aktiv = false, kvit = [];
    var k0 = window.husKvit; window.husKvit = function (t) { kvit.push({ t: String(t || ""), delt: delt.length }); return k0.apply(this, arguments); };
    document.addEventListener("click", function () { aktiv = true; setTimeout(function () { aktiv = false; }, 0); }, true);
    var a0 = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(this.download || this.href); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    try { Object.defineProperty(navigator, "canShare", { configurable: true, value: function (d) { return !!(d && d.files && d.files.length); } }); } catch (e) {}
    try { Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { if (!aktiv) { var e = new Error("iPhone har glemt trykket"); e.name = "NotAllowedError"; return Promise.reject(e); } aktiv = false; delt.push.apply(delt, [].slice.call(d.files || [])); return Promise.resolve(); } }); } catch (e) {}
    var IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
    var ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
    var MR0 = window.MediaRecorder;
    window.MediaRecorder = function () { var r = this; r.mimeType = "video/mp4"; r.start = function () {}; r.stop = function () { setTimeout(function () { if (r.ondataavailable) r.ondataavailable({ data: new Blob([new Uint8Array(400 * 1024)], { type: "video/mp4" }) }); if (r.onstop) r.onstop(); }, 50); }; };
    window.MediaRecorder.isTypeSupported = function (x) { return /mp4/.test(x); };
    var l0 = SBC.laengde; SBC.laengde = 1.2;
    var k0kode = currentKode, chat0 = SBBCHAT_TAENDT; currentKode = "ACORNS2026";   /* kun Acorns ser Spørgsmålsboblen; prøven trykker på de rigtige knapper (1:1 23/12) */
    var knapVideo = async function () { SBBCHAT_TAENDT = true; sbbAabn(); await V(900); return document.getElementById("sbcHent"); };
    var knapPng = async function () { SBBCHAT_TAENDT = false; sbbAabn(); await V(900); var x = null; [].forEach.call(document.querySelectorAll("#sbbWrap button"), function (b) { if (/Hent som PNG/.test(b.textContent || "")) x = b; }); return x; };
    var proev = async function (navn, findKnap, type, vent, iphone) {
      delt = []; ankre = []; kvit = [];
      var knap = await findKnap(), tekst0 = knap ? knap.textContent : "";
      if (!T(!!knap, navn + ": knappen findes ikke")) return;
      knap.click(); await V(vent);
      T(!knap.disabled && knap.textContent === tekst0 && !SBC.laver, navn + ": knappen hænger (" + (knap.disabled ? "slået fra" : "") + " »" + knap.textContent + "«" + (SBC.laver ? ", SBC.laver" : "") + ")");
      if (iphone && !delt.length) { var gb = document.querySelector("#husKvit .hus-kvit-fortryd"); if (gb && /gem/i.test(gb.textContent || "")) { gb.click(); await V(800); } }
      if (iphone) {
        T(delt.length === 1, navn + ": " + delt.length + " filer nåede Del-arket på telefonen (" + (ankre.length ? "kun et link" : "intet sket — iPhone havde glemt trykket") + ")");
        T(delt.length && delt[0].type === type, navn + ": filen er " + ((delt[0] || {}).type || "ingen") + " (skal være " + type + ")");
        T(!ankre.length, navn + ": telefonen hentede også via et link (" + ankre.length + ")");
        T(!kvit.some(function (k) { return /gemt|hentet/i.test(k.t) && k.delt === 0; }), navn + ": appen siger »gemt/hentet«, før filen er gemt");
      } else {
        T(ankre.length === 1 && !delt.length, navn + ": " + (tlf ? "Android" : "computeren") + " hentede " + ankre.length + " filer via linket (skal være 1) og " + delt.length + " i Del-arket");
      }
    };
    if (tlf) saetUA(IPHONE);
    await proev("Spørgsmålsboblens video", knapVideo, "video/mp4", 4500, tlf);
    await proev("Spørgsmålsboblen som PNG", knapPng, "image/png", 2000, tlf);
    if (tlf) {   /* ANDROID: linket som før, aldrig Del-arket */
      saetUA(ANDROID);
      await proev("Android: spørgsmålsboblens video", knapVideo, "", 4500, false);
      await proev("Android: spørgsmålsboblen som PNG", knapPng, "", 2000, false);
    }
    SBC.laengde = l0; window.MediaRecorder = MR0; currentKode = k0kode; SBBCHAT_TAENDT = chat0; HTMLAnchorElement.prototype.click = a0; saetUA(ua0); window.husKvit = k0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE SBCHENT " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE SBCHENT FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": spørgsmålsboblens video og billede kan gemmes " + (W < 900 ? "på telefonen (Del-arket)" : "på computeren")));
})();
