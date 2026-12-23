/* IBFILHENT (REN FEJL 23/12, 1:1 af MEDIEHENT): et vedhæftet billede eller en video i en besked (Backstages Indbakke: ib2FilHent — kun Ida ser den) åbnede på iPhone et signeret link i Safari/Filer og kom aldrig i Fotos.
   Prøven: på telefonen (iPhone) skal et billede og en video nå Del-arket (evt. via kvitteringens »Gem …«), aldrig kun et link og aldrig »gemt« før det er sket; en pdf hentes stadig via linket.
   På computeren hentes alle tre via linket som før. Lageret er prøvens egne filer (kun læsning, kun CV_LAGER). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var tlf = W < 900;
    var kvit = [], k0 = window.husKvit; window.husKvit = function (t) { kvit.push({ t: String(t || ""), delt: delt.length }); return k0.apply(this, arguments); };
    var delt = [], ankre = [], aktiv = false;
    document.addEventListener("click", function () { aktiv = true; setTimeout(function () { aktiv = false; }, 0); }, true);
    var a0 = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(this.href); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    if (tlf) {
      saetUA("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1");
      try { Object.defineProperty(navigator, "canShare", { configurable: true, value: function (d) { return !!(d && d.files && d.files.length); } }); } catch (e) {}
      try { Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { if (!aktiv) { var e = new Error("iPhone har glemt trykket"); e.name = "NotAllowedError"; return Promise.reject(e); } aktiv = false; delt.push.apply(delt, [].slice.call(d.files || [])); return Promise.resolve(); } }); } catch (e) {}
    }
    var FILER = { "ib/IMG_2201.JPG": new Blob([new Uint8Array(300 * 1024)]), "ib/klip.mov": new Blob([new Uint8Array(1024 * 1024)]), "ib/kontrakt.pdf": new Blob([new Uint8Array(50 * 1024)]),
      "ib/foto.heic": new Blob([new Uint8Array(200 * 1024)]), "ib/1703-uden-navn.mp4": new Blob([new Uint8Array(512 * 1024)]) };
    var lagerFejl = "", st0 = sb.storage; sb.storage = { from: function (b) { var o = st0.from(b); return new Proxy(o, { get: function (m, k) {
      if (k === "download") return function (sti) { if (b !== CV_LAGER) lagerFejl = b; return V(300).then(function () { return FILER[sti] ? { data: FILER[sti], error: null } : { data: null, error: { message: "findes ikke" } }; }); };
      if (k === "createSignedUrl") return function (sti) { return Promise.resolve(FILER[sti] ? { data: { signedUrl: "https://lager.invalid/" + sti + "?token=x" }, error: null } : { data: null, error: { message: "findes ikke" } }); };
      var v = m[k]; return typeof v === "function" ? v.bind(m) : v; } }); } };
    var tryk = function (fn) { var b = document.createElement("button"); b.type = "button"; b.onclick = function () { fn(); }; document.body.appendChild(b); b.click(); b.remove(); };
    var proev = async function (navn, sti, filnavn, type, delNavn) {
      delt = []; ankre = []; kvit = [];
      tryk(function () { ib2FilHent(sti, filnavn); }); await V(2500);
      filnavn = delNavn || filnavn;
      if (tlf && type && !delt.length) { var gb = document.querySelector("#husKvit .hus-kvit-fortryd"); if (gb && /gem/i.test(gb.textContent || "")) { gb.click(); await V(800); } }
      if (tlf && type) {
        T(delt.length === 1, navn + ": " + delt.length + " filer nåede Del-arket på telefonen (" + (ankre.length ? "kun et link, som iPhone åbner i Safari/Filer" : "intet sket") + ")");
        T(delt.length && delt[0].type === type && delt[0].name === filnavn, navn + ": filen er " + ((delt[0] || {}).type || "ingen") + " »" + ((delt[0] || {}).name || "") + "« (skal være " + type + " »" + filnavn + "«)");
        T(!ankre.length, navn + ": telefonen åbnede også et link (" + ankre.length + ")");
        T(!kvit.some(function (k) { return /gemt/i.test(k.t) && k.delt === 0; }), navn + ": appen siger »gemt«, før filen er gemt");
      } else {
        T(ankre.length === 1 && ankre[0].indexOf(sti) > -1 && !delt.length, navn + ": " + (tlf ? "telefonen" : "computeren") + " hentede " + ankre.length + " filer via linket (skal være 1) og " + delt.length + " i Del-arket");
      }
    };
    await proev("Vedhæftet billede", "ib/IMG_2201.JPG", "IMG_2201.JPG", "image/jpeg");
    await proev("Vedhæftet video", "ib/klip.mov", "klip.mov", "video/quicktime");
    await proev("Vedhæftet pdf", "ib/kontrakt.pdf", "kontrakt.pdf", "");
    await proev("Vedhæftet HEIC-foto (store bogstaver)", "ib/foto.heic", "Foto & \"ferie\".HEIC", "image/heic");
    await proev("Vedhæftet video uden navn (ældre data)", "ib/1703-uden-navn.mp4", "", "video/mp4", "video.mp4");
    if (tlf) {   /* ANDROID: linket som før, aldrig Del-arket (1:1 23/12) */
      saetUA("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
      delt = []; ankre = []; tryk(function () { ib2FilHent("ib/klip.mov", "klip.mov"); }); await V(1500);
      T(ankre.length === 1 && !delt.length, "Android: videoen hentes ikke via linket som før (" + ankre.length + " links, " + delt.length + " i Del-arket)");
    }
    T(!lagerFejl, "filen blev hentet fra et andet lager (" + lagerFejl + ")");
    sb.storage = st0; HTMLAnchorElement.prototype.click = a0; saetUA(ua0); window.husKvit = k0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE IBFILHENT " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE IBFILHENT FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": vedhæftede billeder og videoer kan gemmes " + (W < 900 ? "på telefonen (Del-arket)" : "på computeren")));
})();
