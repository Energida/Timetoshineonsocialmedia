/* KFSRINGE (Hurtigsporet 16/12 for Le Chef — SELE MELLEMTILSTANDE 1440, »Kalenderen: plusset → Nyt opslag«: div.kfs-ringe.mb-flise »kommer først til efter første billede«, 447 ms
   med CPU'en 4 gange ned). Kalenderens fordelingsflise tegnes om, og husets ensretter satte .mb-flise på ringene først bagefter — skyggen kom senere. Prøven åbner kalenderen på
   computeren, tegner ringene om og ser I SAMME ØJEBLIK (før ensretteren kan nå det), at hver .kfs-ringe allerede er en færdig flise. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ud = function (t) { console.log(t); };
  try {
    if (typeof showTab === "function") showTab(2);
    for (var i = 0; i < 60 && !document.querySelector("#screen2.active .kfs-ringe, .kfs-ringe"); i++) await V(100);
    if (typeof renderKalRinge !== "function") return ud("SELE KFSRINGE FEJL: renderKalRinge findes ikke");
    renderKalRinge();
    var r = [].slice.call(document.querySelectorAll(".kfs-ringe"));
    if (!r.length) return ud("SELE KFSRINGE FEJL: ingen .kfs-ringe efter renderKalRinge (bredde " + innerWidth + ")");
    var uden = r.filter(function (e) { return !e.classList.contains("mb-flise"); }).length;
    await V(1500);
    var efter = [].slice.call(document.querySelectorAll(".kfs-ringe")).filter(function (e) { return e.classList.contains("mb-flise"); }).length;
    ud(uden ? "SELE KFSRINGE FEJL: " + uden + " af " + r.length + " ringe-afsnit tegnes uden .mb-flise og får den først bagefter (efter 1,5 sek.: " + efter + " med) — skyggen kommer, efter flisen er vist"
            : "SELE KFSRINGE OK: " + r.length + " ringe-afsnit er færdige fliser fra første billede (bredde " + innerWidth + ")");
  } catch (e) { ud("SELE KFSRINGE FEJL: " + e.message); }
})();
