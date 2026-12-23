/* DOWNLOAD (REN FEJL 23/12 · Annette, Soft Rebels, iPhone: »Jeg kan ikke Downloade forsiden og story billede«; Ida: »HVORFOR KAN HUN IKKE DET!!!!«).
   iPhone: <a download> gør ingenting fra hjemmeskærmen, og Del-arket må kun åbnes, mens trykket stadig gælder (prøven lader trykket gælde til næste opgave i browseren, som iPhone).
   Prøven: »Download« på forsiden (coverbilledet) og på storyen som en kunde → billedet skal nå Del-arket (evt. via kvitteringens »Gem billedet«), og der står aldrig »gemt«, før det er sket.
   På 1440 (computeren): filen hentes som før. Prøven skriver aldrig til databasen: saveBrief er byttet ud, mens den kører. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var tlf = W < 900;
    var gem0 = window.saveBrief; window.saveBrief = function () { return Promise.resolve(true); };
    var kvit = [], k0 = window.husKvit; window.husKvit = function (t) { kvit.push({ t: String(t || ""), delt: delt.length }); return k0.apply(this, arguments); };
    var delt = [], ankre = [], aktiv = false;
    document.addEventListener("click", function () { aktiv = true; setTimeout(function () { aktiv = false; }, 0); }, true);
    var a0 = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(this.download); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    var IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
    if (tlf) {
      saetUA(IPHONE);
      var mm0 = window.matchMedia.bind(window);
      window.matchMedia = function (q) { if (/pointer:\s*coarse/.test(q)) return { matches: true, media: q, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; return mm0(q); };
      try { Object.defineProperty(navigator, "canShare", { configurable: true, value: function (d) { return !!(d && d.files && d.files.length); } }); } catch (e) {}
      try { Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { if (!aktiv) { var e = new Error("iPhone har glemt trykket"); e.name = "NotAllowedError"; return Promise.reject(e); } aktiv = false; delt.push.apply(delt, [].slice.call(d.files || [])); return Promise.resolve(); } }); } catch (e) {}
    }
    var tryk = function (fn) { var b = document.createElement("button"); b.type = "button"; b.onclick = function () { fn(); }; document.body.appendChild(b); b.click(); b.remove(); };
    var proev = async function (navn, fn, typer) {
      typer = [].concat(typer);
      delt = []; ankre = []; kvit = [];
      tryk(fn); await V(4000);
      if (tlf && !delt.length) { await V(3000); }   /* knappen skal stadig stå efter 7 sek. (1:1: 5 sek. var for kort) */
      if (tlf && !delt.length) { var gb = document.querySelector("#husKvit .hus-kvit-fortryd"); if (gb && /gem/i.test(gb.textContent || "")) { gb.click(); await V(800); } }
      if (tlf) {
        T(delt.length === typer.length, navn + ": " + delt.length + " af " + typer.length + " filer nåede Del-arket på telefonen (" + (ankre.length ? "kun en fil-download, som iPhone ikke gemmer fra hjemmeskærmen" : "intet sket" + (kvit.length ? ", besked: »" + kvit.map(function (k) { return k.t; }).join("«, »") + "«" : ", ingen besked")) + ")");
        T(delt.map(function (f) { return f.type; }).join() === typer.join(), navn + ": filerne er " + (delt.map(function (f) { return f.type; }).join() || "ingen") + " (skal være " + typer.join() + ")");
        T(!kvit.some(function (k) { return /gemt/i.test(k.t) && k.delt === 0; }), navn + ": appen siger »" + ((kvit.find(function (k) { return /gemt/i.test(k.t) && k.delt === 0; }) || {}).t) + "«, før billedet er gemt");
      } else {
        T(ankre.length === typer.length, navn + ": computeren hentede " + ankre.length + " filer (skal være " + typer.length + ")" + (ankre.length ? "" : (kvit.length ? ", besked: »" + kvit.map(function (k) { return k.t; }).join("«, »") + "«" : ", ingen besked")));
      }
    };
    var OP = "dl-proeve-opslag", ST = "dl-proeve-story", bid0 = BRIEF_ID, bs0 = BRIEF_STATE;
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Opslag", status: "Planlagt", brief: { tid: "18:00" } });
    IDEER.push({ id: ST, titel: "Prøveopslag", type: "Story", status: "Planlagt", brief: { format: "Story", forOpslag: OP } });
    BRIEF_ID = ST; BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [{ t: "Tekst", tOn: true, q: "Tre ting, du ikke vidste", s: ["", ""], m: "" }] };
    await proev("Download på storyen", function () { ssDownload(0); }, "image/png");
    BRIEF_ID = OP; BRIEF_STATE = { format: "Reel", __fri: true };
    await proev("Download af forsiden", function () { cvGemAlle(["cover"]); }, "image/jpeg");
    /* STORY MED FIL OG UDEN TEKST (Acorns' story 23/12: video 25 s quicktime 47 MB og billede 2268×4032, ingen tekst → ingen fil og ingen besked). Lageret er erstattet med prøvens egne filer, kun læsning. */
    var stor = document.createElement("canvas"); stor.width = 2268; stor.height = 4032; var sx = stor.getContext("2d"); sx.fillStyle = "#9AA9B8"; sx.fillRect(0, 0, 2268, 4032); sx.fillStyle = "#E30613"; sx.fillRect(300, 600, 1600, 2400);
    var storBlob = await new Promise(function (ok) { stor.toBlob(ok, "image/jpeg", 0.9); });
    var vidBlob = new Blob([new Uint8Array(3 * 1024 * 1024)], { type: "video/quicktime" });
    var FILER = { "dl/story-1.mov": vidBlob, "dl/story-2.jpg": storBlob };
    var st0 = sb.storage; sb.storage = { from: function (b) { var o = st0.from(b); return new Proxy(o, { get: function (m, k) { if (k === "download") return function (sti) { return Promise.resolve(FILER[sti] ? { data: FILER[sti], error: null } : { data: null, error: { message: "findes ikke" } }); }; var v = o[k]; return typeof v === "function" ? v.bind(o) : v; } }); } };
    var tom = function () { return { t: "Tekst", tOn: false, q: "", s: ["", ""], m: "", pOn: false, tx: { lag: [{ t: "" }] } }; };
    BRIEF_ID = ST; BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [Object.assign(tom(), { v: { sti: "dl/story-1.mov", navn: "IMG_4411.MOV", type: "video/quicktime", bytes: 47236233 } }), Object.assign(tom(), { v: { sti: "dl/story-2.jpg", navn: "IMG_4412.jpg", type: "image/jpeg", bytes: 1528092 } })] };
    await proev("Download af en video-story uden tekst", function () { ssDownload(0); }, "video/quicktime");
    await proev("Download af et stort billede (2268×4032) uden tekst", function () { ssDownload(1); }, "image/png");
    BRIEF_STATE.storyserie[0].tx = { lag: [{ t: "Nyt i butikken" }] }; BRIEF_STATE.storyserie[0].q = "Nyt i butikken"; BRIEF_STATE.storyserie[0].tOn = true;
    await proev("Download af en video-story med tekst", function () { ssDownload(0); }, ["video/quicktime", "image/png"]);
    if (tlf) {   /* ANDROID henter storybilledet direkte som i dag (1:1 23/12) — aldrig Del-arket */
      saetUA("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
      delt = []; ankre = []; tryk(function () { ssDownload(1); }); await V(3000);
      T(ankre.length === 1 && delt.length === 0, "Android: storybilledet hentes ikke direkte som i dag (" + ankre.length + " filer, " + delt.length + " i Del-arket)");
      saetUA(IPHONE);
    }
    /* ÉT TRYK AD GANGEN: to hurtige tryk på en video giver én hentning */
    var hentet = 0, dl0 = sb.storage; sb.storage = { from: function (b) { var o = dl0.from(b); return new Proxy(o, { get: function (m, k) { if (k === "download") return function (sti) { hentet++; return new Promise(function (ok) { setTimeout(function () { ok({ data: FILER[sti], error: null }); }, 800); }); }; var v = o[k]; return typeof v === "function" ? v.bind(o) : v; } }); } };
    delt = []; ankre = []; kvit = []; tryk(function () { ssDownload(0); }); await V(100); tryk(function () { ssDownload(0); }); await V(200);
    T(kvit.some(function (k) { return /henter videoen/i.test(k.t); }), "en stor video viser ingen besked, mens den hentes");
    await V(4000); T(hentet === 1, "to hurtige tryk hentede videoen " + hentet + " gange (skal være 1)");
    sb.storage = st0;
    BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = IDEER.filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    HTMLAnchorElement.prototype.click = a0; saetUA(ua0); window.husKvit = k0; window.saveBrief = gem0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE DOWNLOAD " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE DOWNLOAD FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": forsiden og storyen kan hentes " + (W < 900 ? "på telefonen (Del-arket)" : "på computeren")));
})();
