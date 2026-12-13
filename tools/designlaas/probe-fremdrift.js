/* FREMDRIFTEN BLIVER STÅENDE EFTER GENINDLÆSNING (Ida 13/12 kl. ca. 16.15, gentesten af Modul 2 på IDALIVETEST2026: »alle 8 lektioner markeret gennemført … 8/8 og 100 % …
   efter genindlæsning 0/8 og 0 %«). Som kunde, med en huskende stub af skema_svar (intet rigtigt gemmes): Modul 2's lektioner markeres gennemført ad kundens vej (lektionSet),
   så tømmes hukommelsen og enhedens lager, og alt læses forfra som ved genindlæsning (kursusHent), og hver lektion skal stadig stå gennemført. Køres som almindelig kunde OG som Ida, der ser som kunden (SOM_KUNDE). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var DBR = [];
    var kaede = function (tab) {
      var st = { op: "select", f: [], data: null };
      var p = new Proxy({}, { get: function (_, n) {
        if (n === "then") return function (a, b) { try {
          var hit = DBR.filter(function (r) { return r.__t === tab && st.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
          if (st.op === "insert") { var rr = [].concat(st.data).map(function (d) { var x = Object.assign({ __t: tab, created_at: new Date(Date.now() + DBR.length).toISOString() }, JSON.parse(JSON.stringify(d))); DBR.push(x); return x; }); return Promise.resolve({ data: rr, error: null }).then(a, b); }
          if (st.op === "update") { hit.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(st.data))); }); return Promise.resolve({ data: hit, error: null }).then(a, b); }
          if (st.op === "delete") { DBR = DBR.filter(function (r) { return hit.indexOf(r) < 0; }); return Promise.resolve({ data: hit, error: null }).then(a, b); }
          return Promise.resolve({ data: st.one ? (hit[0] || null) : hit, error: null }).then(a, b); } catch (e) { return Promise.reject(e).then(a, b); } };
        return function () { var a = arguments;
          if (n === "insert" || n === "upsert") { st.op = "insert"; st.data = a[0]; }
          else if (n === "update") { st.op = "update"; st.data = a[0]; }
          else if (n === "delete") st.op = "delete";
          else if (n === "eq") st.f.push([a[0], a[1]]);
          else if (n === "maybeSingle" || n === "single") st.one = true;
          return p; };
      } });
      return p;
    };
    var orig = sb.from.bind(sb);
    sb.from = function (t) { return (t === "skema_svar" || t === "lektion_svar_privat") ? kaede(t) : orig(t); };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var ll = (m && m.lektioner || []).slice(0, 8); if (ll.length < 2) throw new Error("fandt ikke Modul 2's lektioner");
    var taeller = function () { return ll.filter(function (l) { return !!KURSUS_SET[l.id]; }).length; };
    for (var tur = 0; tur < 2; tur++) {
      var som = tur === 1, navn = som ? "som kunde (Ida ser som kunden)" : "almindelig kunde";
      try { SOM_KUNDE = som ? (SOM_KUNDE || { kode: currentKode }) : null; } catch (e) {}
      DBR = []; try { localStorage.removeItem(kursusLocalKey()); } catch (e) {}
      await kursusHent(); await V(300);
      for (var i = 0; i < ll.length; i++) { try { await lektionSet(ll[i].id); } catch (e) {} }
      var foer = taeller();
      if (foer !== ll.length) fejl.push(navn + ": kun " + foer + "/" + ll.length + " lektioner stod gennemført, før siden blev genindlæst");
      /* STRENG GENINDLÆSNING (Le Chef 13/12, skærpelse): hukommelsen og enhedens lager tømmes, så fremdriften KUN kan komme tilbage fra det, der er gemt — for den almindelige kunde basen, for Ida som kunden hendes egen nøgle */
      Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); try { localStorage.removeItem(kursusLocalKey()); } catch (e) {}
      await kursusHent(); await V(500);
      var efter = taeller();
      if (efter !== ll.length) fejl.push(navn + ": fremdriften forsvandt ved genindlæsning (" + foer + "/" + ll.length + " → " + efter + "/" + ll.length + ")");
    }
    try { SOM_KUNDE = null; } catch (e) {} try { localStorage.removeItem(kursusLocalKey()); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE FREMDRIFT FEJL " + B + ": " + f); });
  console.log("SELE FREMDRIFT " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
