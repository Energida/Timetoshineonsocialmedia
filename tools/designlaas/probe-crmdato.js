/* DATO VED STATUSSKIFT I CRM (Ida 14/12: »så fx hvis jeg ændre status fra lead til you got this sendt - så kan jeg skrive datoen ind«). I Backstage med en huskende stub af contacts og
   skema_svar (intet rigtigt gemmes): slukket må intet ses; tændt skiftes status på kontaktkortet, datoen står straks på i dag i samme boks og på kortet, gemmes i »crm_statusdatoer«,
   kan rettes, står efter genindlæsning, og et skift fra tabellen (setStatus) giver en ny linje; samme status igen giver ingen. Prøvekontakten er mærket PRØVE. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, DBR = [];
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    var kaede = function (tab) {
      var st = { op: "select", f: [], data: null };
      var p = new Proxy({}, { get: function (_, n) {
        if (n === "then") return function (a, b) { try {
          var hit = DBR.filter(function (r) { return r.__t === tab && st.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
          if (st.op === "insert") { var rr = [].concat(st.data).map(function (d) { var x = Object.assign({ __t: tab, id: "r" + DBR.length }, JSON.parse(JSON.stringify(d))); DBR.push(x); return x; }); return Promise.resolve({ data: rr, error: null }).then(a, b); }
          if (st.op === "update") { hit.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(st.data))); }); return Promise.resolve({ data: hit, error: null }).then(a, b); }
          return Promise.resolve({ data: st.one ? (hit[0] || null) : hit, error: null }).then(a, b); } catch (e) { return Promise.reject(e).then(a, b); } };
        return function () { var a = arguments;
          if (n === "insert" || n === "upsert") { st.op = "insert"; st.data = a[0]; } else if (n === "update") { st.op = "update"; st.data = a[0]; }
          else if (n === "eq") st.f.push([a[0], a[1]]); else if (n === "maybeSingle" || n === "single") st.one = true;
          return p; };
      } });
      return p;
    };
    var orig = sb.from.bind(sb);
    sb.from = function (t) { return (t === "skema_svar" || t === "contacts") ? kaede(t) : orig(t); };
    window.refresh = async function () {}; try { refresh = window.refresh; } catch (e) {}
    var ID = "prv-crmdato-1", idag = datoDK(), kort = crmStdKort(idag);
    DBR.push({ __t: "contacts", id: ID, kunde: "PRØVE Kontakt", status: "Lead" });
    CUSTOMERS.push({ id: ID, kunde: "PRØVE Kontakt", status: "Lead", produkt: "YOU GOT THIS" });
    var std = function () { var r = DBR.find(function (x) { return x.__t === "skema_svar" && x.skema === "crm_statusdatoer"; }); var l = r && Array.isArray(r.svar) ? r.svar : []; var e = l.find(function (x) { return String(x.id) === ID; }); return e ? e.h : []; };
    var msub = function () { var m = document.querySelector("#modalBody .msub"); return m ? m.textContent : ""; };
    var aabn = async function () { try { closeModal(); } catch (e) {} await V(200); openModal(ID); await V(900); };
    console.log("SELE CRMDATO statusvalg: " + plStatusListe().join(" / ") + " · »YOU GOT THIS sendt« findes " + (plStatusListe().some(function (x) { return /you got this sendt/i.test(x); }) ? "JA" : "NEJ") + " i prøvekundens liste");
    /* 1 · slukket */
    CRMDATO_TAENDT = false; await aabn();
    if (document.getElementById("kkStDato")) fejl.push("slukket: datofeltet står på kontaktkortet");
    /* 2 · tændt: skift status på kortet */
    CRMDATO_TAENDT = true; await aabn();
    var f = document.getElementById("kkStDato"); if (!f) throw new Error("tændt: intet datofelt i Status-boksen");
    if (!f.closest(".mfield") || !/Status/.test((f.closest(".mfield").querySelector(".k") || {}).textContent || "")) fejl.push("datofeltet står ikke i samme boks som Status");
    var chip = Array.prototype.find.call(document.querySelectorAll('#modalBody .kk-chips[data-felt="status"] .ark-chip'), function (b) { return b.textContent.trim() === "Kontaktet"; });
    if (!chip) throw new Error("fandt ikke status-valget »Kontaktet«");
    chip.click(); await V(150);
    if (document.getElementById("kkStDato").value !== idag) fejl.push("datoen står ikke straks på i dag efter statusskiftet (" + document.getElementById("kkStDato").value + ")");
    if (msub().indexOf("Kontaktet · " + kort) < 0) fejl.push("kortet viser ikke »Kontaktet · " + kort + "« (viser »" + msub() + "«)");
    await V(1500);
    var h = std(); if (!h.length || h[h.length - 1].s !== "Kontaktet" || h[h.length - 1].d !== idag) fejl.push("statusskiftet er ikke gemt med dagens dato (" + JSON.stringify(h) + ")");
    /* 3 · ret datoen */
    f = document.getElementById("kkStDato"); f.value = "2026-12-01"; f.dispatchEvent(new Event("change", { bubbles: true })); await V(900);
    h = std(); if (!h.length || h[h.length - 1].d !== "2026-12-01") fejl.push("den rettede dato er ikke gemt (" + JSON.stringify(h) + ")");
    if (msub().indexOf("Kontaktet · 1. dec.") < 0) fejl.push("kortet viser ikke den rettede dato (»" + msub() + "«)");
    /* 4 · genindlæsning */
    CRM_STD = {}; CRM_STD_LOFTE = null; await aabn();
    if ((document.getElementById("kkStDato") || {}).value !== "2026-12-01") fejl.push("efter genindlæsning står den rettede dato ikke i feltet");
    if (msub().indexOf("Kontaktet · 1. dec.") < 0) fejl.push("efter genindlæsning viser kortet ikke »Kontaktet · 1. dec.« (»" + msub() + "«)");
    /* 5 · skift fra tabellen, og samme status igen */
    try { closeModal(); } catch (e) {} await setStatus(ID, "Aktiv"); await V(300);
    h = std(); if (h.length !== 2 || h[1].s !== "Aktiv" || h[1].d !== idag || h[0].d !== "2026-12-01") fejl.push("skiftet fra tabellen gav ikke en ny linje med dagens dato (" + JSON.stringify(h) + ")");
    await setStatus(ID, "Aktiv"); await V(300);
    if (std().length !== 2) fejl.push("samme status igen gav en ny linje");
    try { closeModal(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { CUSTOMERS = CUSTOMERS.filter(function (c) { return c.id !== "prv-crmdato-1"; }); } catch (e) {}
  fejl.forEach(function (x) { console.log("SELE CRMDATO FEJL " + B + ": " + x); });
  console.log("SELE CRMDATO " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
