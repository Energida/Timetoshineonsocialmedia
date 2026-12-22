/* IBKOMARKIV (REN FEJL, regel 6 · Fejltrådens bifund 22/12, sendt af Le Chef: »et arkiveret opslag med en kommentar står stadig i Indbakken under ›Kommentar fra …‹«).
   Kundeappens Indbakke (indbakkeRegn → Til orientering) læste kommentarer fra ALLE opslag i IDEER, også arkiverede. Backstages kø henter allerede kun ikke-arkiverede (venterHent: .neq("status","Arkiveret")).
   Prøven lægger to opslag med en ny kommentar fra en kollega i browserens hukommelse: ét aktivt og ét arkiveret. Det aktive skal stå under »Kommentar fra …«, det arkiverede må ikke. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  try { dagensKortLuk(); } catch (e) {}
  var gl = IDEER.slice(), d = new Date().toISOString();
  try {
    var kom = function (t) { return { kommentarer: [{ af: "Prøvekollega Zeta", tekst: t, dato: d }] }; };
    IDEER.push({ id: "ibka-aktiv", titel: "Prøveopslag der stadig er i gang", type: "Reel", status: "Planlagt", dato: d.slice(0, 10), brief: kom("Kan vi tage den i morgen?") });
    IDEER.push({ id: "ibka-arkiv", titel: "Prøveopslag der er arkiveret", type: "Reel", status: "Arkiveret", dato: d.slice(0, 10), brief: kom("Denne må ikke stå i Indbakken") });
    var o = indbakkeRegn().orientering || [], tekst = o.map(function (r) { return String(r.t || ""); }).join(" | ");
    tjek(/Prøveopslag der stadig er i gang/.test(tekst) && /Prøvekollega Zeta/.test(tekst), "det aktive opslags kommentar står ikke i Indbakken (" + tekst.slice(0, 200) + ")");
    tjek(!/Prøveopslag der er arkiveret/.test(tekst), "et arkiveret opslag med en kommentar står stadig i Indbakken under »Kommentar fra …« (Fejltrådens bifund 22/12): " + tekst.slice(0, 200));
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { IDEER.length = 0; gl.forEach(function (x) { IDEER.push(x); }); }
  fejl.forEach(function (f) { console.log("SELE IBKOMARKIV FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBKOMARKIV FEJLET " + fejl.length + " " + innerWidth : "SELE IBKOMARKIV OK " + innerWidth + ": " + n + " tjek — et arkiveret opslag står aldrig under »Kommentar fra …« i Indbakken");
}, 400);
