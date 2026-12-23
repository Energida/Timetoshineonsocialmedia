/* MEDIEHENT (REN FEJL 23/12, Le Chef efter DOWNLOAD): på iPhone åbnede »Download« af storyens video, opslagets færdige video og opslagets videoer/coverbilleder et signeret link,
   som iPhone viser i Safari/Filer i stedet for at gemme i Fotos (og fra hjemmeskærmen gør det ingenting). Prøven: på telefonen skal hver fil nå Del-arket (evt. via kvitteringens »Gem …«),
   og der står aldrig »gemt«, før det er sket; på computeren hentes filen som før via det signerede link. Lageret er erstattet med prøvens egne filer (kun læsning); saveBrief er byttet ud. */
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
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(this.href); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    if (tlf) {
      saetUA("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1");
      try { Object.defineProperty(navigator, "canShare", { configurable: true, value: function (d) { return !!(d && d.files && d.files.length); } }); } catch (e) {}
      try { Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { if (!aktiv) { var e = new Error("iPhone har glemt trykket"); e.name = "NotAllowedError"; return Promise.reject(e); } aktiv = false; delt.push.apply(delt, [].slice.call(d.files || [])); return Promise.resolve(); } }); } catch (e) {}
    }
    var FILER = { "mh/story.mov": new Blob([new Uint8Array(2 * 1024 * 1024)], { type: "video/quicktime" }), "mh/faerdig.mp4": new Blob([new Uint8Array(1024 * 1024)], { type: "video/mp4" }),
      "mh/raa.mov": new Blob([new Uint8Array(1024 * 1024)], { type: "video/quicktime" }), "mh/cover.jpg": new Blob([new Uint8Array(200 * 1024)], { type: "image/jpeg" }) };
    var hentet = 0, langsom = 0, lagerFejl = "", st0 = sb.storage; sb.storage = { from: function (b) { var o = st0.from(b); return new Proxy(o, { get: function (m, k) {
      if (k === "download") return function (sti) { hentet++; if (b !== CV_LAGER) lagerFejl = b; return V(langsom).then(function () { return FILER[sti] ? { data: FILER[sti], error: null } : { data: null, error: { message: "findes ikke" } }; }); };
      if (k === "createSignedUrl") return function (sti) { return Promise.resolve(FILER[sti] ? { data: { signedUrl: "https://lager.invalid/" + sti + "?token=x" }, error: null } : { data: null, error: { message: "findes ikke" } }); };
      var v = m[k]; return typeof v === "function" ? v.bind(m) : v; } }); } };
    var tryk = function (fn) { var b = document.createElement("button"); b.type = "button"; b.onclick = function () { fn(); }; document.body.appendChild(b); b.click(); b.remove(); };
    var proev = async function (navn, fn, type, sti) {
      delt = []; ankre = []; kvit = [];
      tryk(fn); await V(2500);
      if (tlf && !delt.length) { var gb = document.querySelector("#husKvit .hus-kvit-fortryd"); if (gb && /gem/i.test(gb.textContent || "")) { gb.click(); await V(800); } }
      if (tlf) {
        T(delt.length === 1, navn + ": " + delt.length + " filer nåede Del-arket på telefonen (" + (ankre.length ? "kun et link, som iPhone åbner i Safari/Filer" : "intet sket" + (kvit.length ? ", besked: »" + kvit.map(function (k) { return k.t; }).join("«, »") + "«" : "")) + ")");
        T(delt.length && delt[0].type === type, navn + ": filen er " + ((delt[0] || {}).type || "ingen") + " (skal være " + type + ")");
        T(!ankre.length, navn + ": telefonen åbnede også et link (" + ankre.length + ")");
        T(!kvit.some(function (k) { return /gemt/i.test(k.t) && k.delt === 0; }), navn + ": appen siger »gemt«, før filen er gemt");
      } else {
        T(ankre.length === 1 && ankre[0].indexOf(sti) > -1, navn + ": computeren hentede " + ankre.length + " filer via linket (skal være 1 med " + sti + ")");
        T(!delt.length, navn + ": computeren åbnede Del-arket");
      }
    };
    var OP = "mh-proeve-opslag", bid0 = BRIEF_ID, bs0 = BRIEF_STATE;
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Reel", status: "Planlagt", brief: { format: "Reel" } });
    BRIEF_ID = OP; BRIEF_STATE = { format: "Story", storyserie: [{ t: "Tekst", tOn: false, q: "", s: ["", ""], m: "", v: { sti: "mh/story.mov", navn: "IMG_5001.MOV", type: "video/quicktime", bytes: 2097152 } }] };
    await proev("Storyens video (Hent)", function () { ssVideoDownload(0); }, "video/quicktime", "mh/story.mov");
    BRIEF_STATE = { format: "Reel", faerdigVideo: { sti: "mh/faerdig.mp4", navn: "faerdig.mp4", type: "video/mp4", bytes: 1048576 },
      medier: { video: [{ sti: "mh/raa.mov", navn: "raa.mov", type: "video/quicktime", bytes: 1048576, titel: "Uden tekst" }], cover: [{ sti: "mh/cover.jpg", navn: "cover.jpg", type: "image/jpeg", bytes: 204800, titel: "Original" }] } };
    await proev("Opslagets færdige video", function () { opVideoDownload(); }, "video/mp4", "mh/faerdig.mp4");
    await proev("Opslagets video uden tekst", function () { opMedieDownload("video", 1); }, "video/quicktime", "mh/raa.mov");
    await proev("Opslagets coverbillede", function () { opMedieDownload("cover", 0); }, "image/jpeg", "mh/cover.jpg");
    /* 1:1 23/12: iPhone har glemt trykket, når hentningen tager tid → kunden skal igennem kvitteringens »Gem …« */
    langsom = 400;
    await proev("Opslagets færdige video, langsom hentning", function () { opVideoDownload(); }, "video/mp4", "mh/faerdig.mp4");
    if (tlf) {
      /* hentningen fejler: ingen fil, intet link, en besked, og aldrig »gemt« */
      var bes = [], b0 = window.husBesked; window.husBesked = function (t) { bes.push(String(t || "")); };
      BRIEF_STATE.medier.video.push({ sti: "mh/findes-ikke.mov", navn: "x.mov", type: "video/quicktime", bytes: 1 });
      delt = []; ankre = []; kvit = []; tryk(function () { opMedieDownload("video", 2); }); await V(1500);
      T(!delt.length && !ankre.length && bes.some(function (t) { return /kunne ikke hentes/i.test(t); }) && !kvit.some(function (k) { return /gemt/i.test(k.t); }), "en fil, der ikke kan hentes: " + delt.length + " i Del-arket, " + ankre.length + " links, beskeder »" + bes.join("«, »") + "«");
      window.husBesked = b0;
      /* to hurtige tryk på en stor video henter den én gang */
      hentet = 0; delt = []; tryk(function () { opVideoDownload(); }); await V(100); tryk(function () { opVideoDownload(); }); await V(2500);
      T(hentet === 1, "to hurtige tryk hentede videoen " + hentet + " gange (skal være 1)");
      var gb2 = document.querySelector("#husKvit .hus-kvit-fortryd"); if (gb2 && /gem/i.test(gb2.textContent || "")) { gb2.click(); await V(800); }
      T(!lagerFejl, "filen blev hentet fra et andet lager (" + lagerFejl + ")");
    }
    sb.storage = st0; BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = IDEER.filter(function (x) { return x && x.id !== OP; });
    HTMLAnchorElement.prototype.click = a0; saetUA(ua0); window.husKvit = k0; window.saveBrief = gem0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE MEDIEHENT " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE MEDIEHENT FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": opslagets og storyens videoer og billeder kan hentes " + (W < 900 ? "på telefonen (Del-arket)" : "på computeren")));
})();
