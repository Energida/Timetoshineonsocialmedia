/* VERSALKS · INGEN VERSALER PÅ KUNDENS SIDE I BACKSTAGE (låst 11/12: »alle steder hvor vi bruger versaler nu bliver ændret til poppins som på b2b dashbordet« · Ida 23/12 via Le Chef med billede af »STJERNER OG FEEDBACK«).
   Tegner en YOU GOT THIS-kundes side med stjerner og en kommentar og måler hver synlig tekst i .ks2: ingen text-transform:uppercase og ingen spatiering over 0,3 px.
   Overskriften »Stjerner og feedback« står over den hvide flise, aldrig inde i den (låst 22/12). Køres af koer.sh som Backstage på 390 og 1440. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} await V(600);
    var K = "VERSALKSPROEVE1"; VIRKSOMHEDSKODER[K] = { virksomhed: "Prøvebutikken", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    var ids = ["0-1", "0-2", "1-1"];
    await sb.from("lektioner").insert(ids.map(function (id) { return { id: id, titel: "Lektion " + id, video_link: "https://vimeo.com/1" }; }));
    var db = JSON.parse(localStorage.getItem("SELE_DB") || "{}"); db.skema_svar = (db.skema_svar || []).filter(function (x) { return !(x.kode === "ENERGIDA" && x.skema === "publicering"); }); localStorage.setItem("SELE_DB", JSON.stringify(db));
    await sb.from("skema_svar").insert([{ kode: "ENERGIDA", navn: "config", skema: "publicering", svar: { lektioner: ids } },
      { kode: K, navn: "config", skema: "kunde_info", svar: { mail: "jakob@proeve.dk", kontakt: "Jakob Prøve" } },
      { kode: K, navn: "Jakob", skema: "lektion_feedback_0-1", svar: { stjerner: 4, kommentar: "Enkelt og nemt at forstå og omsætte til ens egen virksomhed", dato: "2026-12-23", lektion: "0-1" } },
      { kode: K, navn: "Jakob", skema: "lektion_feedback_0-2", svar: { stjerner: 5, kommentar: "", dato: "2026-12-23", lektion: "0-2" } }]);
    kundeSideVis(K); await V(4000);
    var ks = document.querySelector(".ks2");
    T(!!ks, "kundens side blev ikke tegnet");
    if (ks) {
      var vers = [];
      [].forEach.call(ks.querySelectorAll("*"), function (e) {
        var t = [].filter.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }).map(function (c) { return c.textContent.trim(); }).join(" ");
        if (!t) return; var r = e.getBoundingClientRect(); if (!r.width || !r.height) return; var cs = getComputedStyle(e);
        if (cs.textTransform === "uppercase" || parseFloat(cs.letterSpacing) > 0.3) vers.push("»" + t.slice(0, 40) + "« (" + (e.className || e.tagName) + ", " + cs.textTransform + ", " + cs.letterSpacing + ")");
      });
      T(!vers.length, vers.length + " tekster står i versaler eller med spatiering: " + vers.slice(0, 6).join(" · "));
      var stj = document.getElementById("ks2Stj"), rn = stj && stj.querySelector(".ks2-rn"), fl = stj && stj.querySelector(".ks2-fl");
      T(!!rn, "afsnittet »Stjerner og feedback« mangler");
      if (rn && fl) {
        T((rn.innerText || "").trim() === "Stjerner og feedback", "overskriften står som »" + (rn.innerText || "").trim() + "«, ikke »Stjerner og feedback«");
        var a = rn.getBoundingClientRect(), b = fl.getBoundingClientRect();
        T(a.bottom <= b.top + 0.5, "overskriften står inde i flisen (bund " + Math.round(a.bottom) + ", flisens top " + Math.round(b.top) + ")");
        T(getComputedStyle(fl).backgroundColor !== getComputedStyle(rn).backgroundColor || getComputedStyle(rn).backgroundColor === "rgba(0, 0, 0, 0)", "overskriften har flisens hvide baggrund");
      }
      T(document.documentElement.scrollWidth <= innerWidth, "vandret rulning: " + document.documentElement.scrollWidth + "/" + innerWidth);
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE VERSALKS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE VERSALKS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE VERSALKS OK " + innerWidth + ": kundens side i Backstage er uden versaler, og »Stjerner og feedback« står over flisen (" + n + " tjek)");
})();
