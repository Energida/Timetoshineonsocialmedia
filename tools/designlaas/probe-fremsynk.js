/* FORSIDEN SYNKRONISERER MED KUNDEN (fejltråden 15/12 for Le Chef — Ida: »Den synkroniserer ikke!! Hvorfor har sikkerhedschefen ikke fanget det!!!«). Heidi (Wunderwear) via »Se som kunde« på live 3712:
   forsiden sagde »Din første lektion · 0.1«, »1 af 22«, »0 af 8«, mens Kapløbet sagde Modul 1 · Lektion 1.2. Årsag: kursusHent læste fremdriften med navn = CURRENT_NAVN, og som kunden er det Idas eget navn.
   Prøven lægger kundens rækker (en huskende stub, intet rigtigt gemmes) under kundens navn, sætter Idas navn som CURRENT_NAVN og læser som 1) Ida, der ser som kunden, og 2) kunden selv i et forløb
   med rækker under et andet stavet navn. Forsidens fremdrift (set, afkrydset) skal være præcis den, Kapløbet tæller på koden (alle personrækker undtagen »config«). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var gl = {};
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var DBR = [];
    var like = function (val, m) { var re = new RegExp("^" + String(m).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$"); return re.test(String(val)); };
    var kaede = function (tab) {
      var st = { f: [] };
      var p = new Proxy({}, { get: function (_, nn) {
        if (nn === "then") return function (a, b) { var hit = DBR.filter(function (r) { return r.__t === tab && st.f.every(function (f) { return f(r); }); }).sort(function (x, y) { return String(x.created_at).localeCompare(String(y.created_at)); });
          return Promise.resolve({ data: st.one ? (hit[0] || null) : hit, error: null }).then(a, b); };
        return function () { var a = arguments;
          if (nn === "eq") st.f.push(function (r) { return String(r[a[0]]) === String(a[1]); });
          else if (nn === "like") st.f.push(function (r) { return like(r[a[0]], a[1]); });
          else if (nn === "in") st.f.push(function (r) { return (a[1] || []).map(String).indexOf(String(r[a[0]])) >= 0; });
          else if (nn === "or") { var dele = String(a[0]).split(",").map(function (d) { var x = d.split("."); return [x[0], x[1], x.slice(2).join(".")]; }); st.f.push(function (r) { return dele.some(function (d) { return d[1] === "like" ? like(r[d[0]], d[2]) : String(r[d[0]]) === d[2]; }); }); }
          else if (nn === "insert" || nn === "upsert" || nn === "update" || nn === "delete") st.f.push(function () { return false; });   /* intet skrives */
          else if (nn === "maybeSingle" || nn === "single") st.one = true;
          return p; };
      } });
      return p;
    };
    gl.from = sb.from; gl.navn = CURRENT_NAVN; gl.som = SOM_KUNDE; gl.def = CURRENT_DEF && CURRENT_DEF.type;
    sb.from = function (t) { return (t === "skema_svar" || t === "lektion_svar_privat") ? kaede(t) : gl.from.call(sb, t); };
    var lek = (KURSUS_LEKTIONER || []).map(function (l) { return String(l.id); }).filter(Boolean);
    tjek(lek.length >= 4, "fandt under 4 lektioner at prøve med");
    var t0 = Date.parse("2026-12-01T10:00:00Z"), ts = function (i) { return new Date(t0 + i * 60000).toISOString(); };
    var laeg = function (navn) { DBR = []; var K = currentKode;
      lek.slice(0, 3).forEach(function (id, i) { DBR.push({ __t: "skema_svar", kode: K, navn: navn, skema: "lektion_set_" + id, svar: { set: true }, created_at: ts(i) }); });
      DBR.push({ __t: "skema_svar", kode: K, navn: navn, skema: "lektion_gjort_" + lek[1], svar: { gjort: true }, created_at: ts(5) });
      DBR.push({ __t: "skema_svar", kode: K, navn: "config", skema: "lektion_set_" + lek[3], svar: { set: true }, created_at: ts(6) });   /* config tæller aldrig */
    };
    /* Kapløbets regel: alle personrækker på koden undtagen config */
    var kap = function () { var s = {}; DBR.forEach(function (r) { if (r.navn !== "config" && /^lektion_set_/.test(r.skema)) s[r.skema.slice(12)] = 1; }); return Object.keys(s).sort().join(","); };
    var forside = function () { return lek.filter(function (id) { return KURSUS_SET[id]; }).sort().join(","); };
    /* 1) Ida ser som kunden: forsiden = Kapløbet, opgaven afsluttet, Shinebarometeret låst op (kunden har svaret på lektion SBM_LEK) — uden at svaret selv læses */
    laeg("Heidi Prøve"); DBR.push({ __t: "skema_svar", kode: currentKode, navn: "Heidi Prøve", skema: "lektion_svar_" + SBM_LEK, svar: { "0": "kundens eget svar" }, created_at: ts(7) });
    CURRENT_NAVN = "Ida Jessen"; SOM_KUNDE = currentKode;
    try { localStorage.removeItem(kursusLocalKey()); localStorage.removeItem(somKundeSetKey()); } catch (e) {}
    await kursusHent(); await V(200);
    tjek(forside() === kap(), "Ida ser som kunden: forsidens gennemførte lektioner [" + forside() + "] ≠ Kapløbets [" + kap() + "]");
    tjek(!KURSUS_SET[lek[3]], "Ida ser som kunden: en config-række talte som gennemført");
    tjek(oevKlaret(lek[1]), "Ida ser som kunden: kundens afkrydsede opgave (" + lek[1] + ") står ikke afsluttet");
    tjek(vkOpgaveLavet(SBM_LEK), "Ida ser som kunden: Shinebarometeret er ikke låst op i Værktøjskassen, selvom kunden har svaret på " + SBM_LEK);
    tjek(!(KURSUS_SVAR[SBM_LEK] && JSON.stringify(KURSUS_SVAR[SBM_LEK]).indexOf("kundens eget svar") >= 0), "Ida ser som kunden: kundens svar blev læst (kun AT der er svaret må læses)");
    /* 2) Kunden selv, to personer på samme kode: hver ser kun sin egen fremdrift */
    DBR = []; var K = currentKode;
    DBR.push({ __t: "skema_svar", kode: K, navn: "Anna Prøve", skema: "lektion_set_" + lek[0], svar: { set: true }, created_at: ts(1) });
    DBR.push({ __t: "skema_svar", kode: K, navn: "Bo Prøve", skema: "lektion_set_" + lek[1], svar: { set: true }, created_at: ts(2) });
    DBR.push({ __t: "skema_svar", kode: K, navn: "Bo Prøve", skema: "lektion_svar_" + SBM_LEK, svar: { "0": "Bos svar" }, created_at: ts(3) });
    SOM_KUNDE = ""; if (CURRENT_DEF) CURRENT_DEF.type = "kursus";
    var personer = [["Anna Prøve", lek[0], false], ["Bo Prøve", lek[1], true]];
    for (var q = 0; q < personer.length; q++) { var P = personer[q]; CURRENT_NAVN = P[0];
      try { localStorage.removeItem(kursusLocalKey()); } catch (e) {}
      await kursusHent(); await V(200);
      tjek(forside() === P[1], P[0] + " ser [" + forside() + "], ikke kun sin egen fremdrift [" + P[1] + "]");
      tjek(vkOpgaveLavet(SBM_LEK) === P[2], P[0] + ": Shinebarometeret " + (P[2] ? "mangler, selvom personen har svaret" : "står åbent på en anden persons svar"));
    }
    if (CURRENT_DEF) CURRENT_DEF.type = gl.def;
  } catch (er) { fejl.push("prøven fejlede: " + er.message); }
  try { sb.from = gl.from; CURRENT_NAVN = gl.navn; SOM_KUNDE = gl.som; if (CURRENT_DEF) CURRENT_DEF.type = gl.def; localStorage.removeItem(kursusLocalKey()); } catch (e) {}
  console.log(fejl.length ? "SELE FREMSYNK FEJL " + B + ": " + fejl.join(" · ") : "SELE FREMSYNK OK " + B + ": " + n + " tjek (som kunden: forside, opgaver og Shinebarometer = Kapløbets; to personer på én kode ser hver sin egen)");
})();
