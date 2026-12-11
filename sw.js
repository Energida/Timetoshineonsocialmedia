// Energida service worker — gør appen installérbar og viser push-beskeder på telefonen
/* CACHE-NAVNET ER EN UDSMIDER. Ved "activate" slettes ALLE cachenavne, der ikke er
   dette — saa et bump tvinger enhver enhed til at smide sit gamle indhold vaek.
   BUMPET 4/9: Idas browser serverede v1602 fra cachen — den build, der vaeltede
   appen 3/9 — og hun saa prototypens gamle faner i stedet for Content Studio.
   Bump navnet, hver gang en braekket build kan naa at blive cachet.
   BUMPET 5/9 (v4): Idas telefon sad fast paa 1642 i et doegn, mens serveren leverede
   1690. Safari lod baggrundshentningen (waitUntil i fetch) doe, saa cachen blev aldrig
   fornyet og "ny-version" aldrig sendt. Bumpet tvinger den friske ind ved activate.
   BUMPET 14/9 (v5): Idas telefon viste igen en gammel build, mens serveren leverede en ny.
   Roden: enhver GET blev svaret fra cachen FOERST, ogsaa navigationer — saa en genindlaesning
   gav den gamle side igen. Baggrundshentningen af index.html (1,2 MB) doer paa Safari, saa
   cachen blev aldrig fornyet. Nu tjekkes friskheden paa version.txt (fire tegn), og den store
   fil hentes KUN, naar serveren er nyere. Bumpet tvinger alle enheder friske denne ene gang.
   BUMPET 14/9 (v6): Ida: »Men jeg kan jo ikke bede mine kunder nulstille paa den maade! Det skal jo virke?«
   Og det er rigtigt. Indtil nu svarede workeren ALTID med den gemte kopi og tjekkede friskheden bagefter:
   kunden fik altsaa den gamle app, og foerst derefter en genindlaesning. Doede baggrundshentningen (Safari
   dropper store hentninger i waitUntil), kom den nye aldrig, og der var ingen vej ud uden ?nulstil.
   NU tjekkes de fire tegn i version.txt FOER der svares. Er serveren ikke nyere, svares den gemte kopi med
   det samme som foer. Er den nyere, hentes den nye side og DEN svares — saa kunden faar den rigtige app
   FOERSTE gang, uden genindlaesning og uden at skulle goere noget. */
/* BUMPET 27/10 (v7): Ida købte med en ny rabatkode i Safari og landede på build 2775 fra 9/10, mens serveren var 2998.
   Safari lod igen baggrundshentningen dø, saa den gamle kopi blev svaret i to uger. Nu hentes den nye FØR der svares,
   naar serveren er nyere (loft 8 sek.) — og bumpet tvinger alle enheder friske denne ene gang. */
/* BUMPET 30/11 (v8): iPhone-SOS (Ida kl. 17.03: kunder fra ikonet paa hjemmeskaermen fik »Der var gentagne problemer«).
   Workeren laeste HELE den gemte side (11 MB) som tekst ved hver aabning bare for at finde versionsnummeret. Nu ligger
   versionen i sin egen lille post ved siden af (APP_VER_NOEGLE), og den store fil laeses aldrig som tekst. Bumpet smider
   den gamle kopi og den gamle worker een gang paa alle enheder. */
const CACHE = "energida-v8";
const APP_VER_NOEGLE = "__app-version";

self.addEventListener("install", (e) => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      /* De sider, der allerede staar aabne, blev tegnet fra den GAMLE cache. Sig til,
         saa de henter sig selv forfra (5/9) — ellers skal man selv genindlaese to gange. */
      .then(() => sigTilSiderne({ type: "ny-version" }))
  );
});

/* GEMT KOPI FOERST, NYT I BAGGRUNDEN (Idas klik-valg 4. september 2026).
   Hendes ord: appen var "sindssyg langsom", og der kom ingen venteskaerm frem.
   MAALT: index.html er 4 MB (1,2 MB pakket), og med netvaerk-foerst kunne INTET
   tegne sig, foer hele filen var hentet — hver eneste gang, ogsaa naar telefonen
   allerede havde en god kopi.

   NU: den gemte kopi svares med det samme, og en frisk hentes i baggrunden.
   Er den friske ANDERLEDES end den gemte, faar siden besked (BESKED: "ny-version"),
   og appen genindlaeser sig selv — Idas valg: hurtigst OG altid nyeste.

   HVORFOR DET ER SIKKERT EFTER 3/9: en braekket build kan ikke laase nogen fast,
   for cachenavnet er stadig en udsmider ved "activate", og "Hent appen forfra" i
   fejlfladen afmelder service-workeren og sletter ALLE caches.

   NAVIGATIONER OG index.html er de eneste, der sammenlignes — resten (billeder,
   ikoner) opdateres bare stille. */
function erAppFilen(req) {
  if (req.mode === "navigate") return true;
  const u = req.url.split("?")[0];
  return u.endsWith("/") || u.endsWith("/index.html");
}
/* Versionsfilen maa ALDRIG svares fra cachen — den ER maalestokken (samme regel som _headers).
   Foer blev hvert tjek (version.txt?vagt=<tid>) ogsaa GEMT, saa cachen voksede med en raekke
   hvert femte minut, uden at nogen laeste dem igen. */
function erVersionsFilen(req) { const u = req.url.split("?")[0]; return u.endsWith("/version.txt") || u.endsWith("/haster.txt"); }   /* haster.txt (30/10) følger samme regel */

/* Versionen paa den gemte appfil ligger i en lille post for sig (30/11) — den store fil laeses aldrig som tekst. */
async function gemtVersion(cache) { try { const r = await cache.match(APP_VER_NOEGLE); if (!r) return null; const t = (await r.text()).trim(); return /^[0-9]{1,6}$/.test(t) ? Number(t) : null; } catch (e) { return null; } }
async function gemVersion(cache, v) { try { if (v != null) await cache.put(APP_VER_NOEGLE, new Response(String(v), { headers: { "Content-Type": "text/plain" } })); else await cache.delete(APP_VER_NOEGLE); } catch (e) {} }

/* Appfilen har EEN plads i cachen: basen uden parametre. Saa kan ?frisk= og ?nulstil= ikke
   efterlade hver sin kopi, og en frisk hentning erstatter altid den, den naeste plain visning
   faar. Foer laa /?frisk=123 som sin egen raekke, mens / stadig bar den gamle build. */
function appFilNoegle(req) {
  try { const u = new URL(req.url); u.search = ""; u.hash = ""; return new Request(u.toString(), { credentials: "same-origin" }); }
  catch (e) { return req; }
}
/* ?frisk= og ?nulstil= betyder "spring cachen over" — det er vejen ud af en gammel build. */
/* GENINDLÆS = DEN NYESTE (Ida 11/10: admin stod på 2744 efter genindlæsning, mens serveren var 2748). En genindlæsning, Ida SELV trykker
   (request.cache "no-cache"/"reload"), hentes fra nettet — uden net falder vi tilbage på kopien. Ellers som før: kopien med det samme. */
function friskKraevet(req) { return /[?&](frisk|nulstil)(=|&|$)/.test(req.url) || (req.mode === "navigate" && (req.cache === "no-cache" || req.cache === "reload")); }
/* De fire tegn, med et loft paa ventetiden: svarer nettet ikke hurtigt, svarer vi den gemte kopi
   i stedet for at lade kunden se paa en hvid skaerm. Timeouten afbryder ikke hentningen. */
async function udeVersion(ms) {
  try {
    const r = await Promise.race([
      fetch("version.txt?sw=" + Date.now(), { cache: "no-store" }),
      new Promise((res) => setTimeout(() => res(null), ms))
    ]);
    if (!r || !r.ok) return null;
    const t = (await r.text()).trim();
    return /^[0-9]{1,6}$/.test(t) ? Number(t) : null;
  } catch (err) { return null; }
}

/* friskNaarNyere er UDE (14/9): den tjekkede friskheden EFTER at den gamle kopi var svaret, og det
   var netop det, der lod en kunde staa paa en gammel build. Tjekket ligger nu FOER svaret i
   fetch-handleren. Een mekanik, ingen tvillinger. */
async function sigTilSiderne(besked) {
  const liste = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  liste.forEach((c) => { try { c.postMessage(besked); } catch (err) {} });
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (e.request.url.indexOf(self.location.origin) !== 0) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);

    /* version.txt: altid fra nettet, aldrig gemt. Kun uden net falder vi tilbage paa en kopi. */
    if (erVersionsFilen(e.request)) {
      try { const r = await fetch(e.request, { cache: "no-store" }); if (r) return r; } catch (err) {}
      const k = await cache.match(e.request);
      return k || new Response("", { status: 504 });
    }

    /* ===== APPFILEN: TJEK FOERST, SVAR DEREFTER (14/9) =====
       1) ?frisk=/?nulstil= i adressen: hent fra nettet, gem paa basens plads, svar.
       2) ingen gemt kopi: hent, gem, svar.
       3) gemt kopi + serveren er IKKE nyere: svar kopien med det samme (som foer, lige saa hurtigt).
       4) gemt kopi + serveren ER nyere: hent den nye og svar MED den. Tager den for lang tid,
          svares den gamle, mens hentningen koerer videre og lander i cachen — saa er naeste
          visning frisk, uden at nogen skal goere noget. */
    if (erAppFilen(e.request)) {
      const noegle = appFilNoegle(e.request);
      const gemtApp = friskKraevet(e.request) ? null : await cache.match(noegle);
      const hentNy = async (kendt) => {
        const [res, v] = await Promise.all([fetch(e.request, { cache: "reload" }), kendt != null ? kendt : udeVersion(4000)]);
        if (res && res.ok) { try { await cache.put(noegle, res.clone()); await gemVersion(cache, v); } catch (err) {} }
        return res;
      };
      if (!gemtApp) {
        try { const res = await hentNy(); if (res) return res; } catch (err) {}
        const n = await cache.match(noegle);
        return n || new Response("", { status: 504 });
      }
      const gammel = await gemtVersion(cache);
      const ude = await udeVersion(1200);
      if (ude == null || (gammel != null && ude <= gammel)) return gemtApp;
      /* SERVEREN ER NYERE — MEN SKAERMEN MAA IKKE STAA TOM MENS VI HENTER (Ida 14/9 kl. 09.23:
         »Forstaar stadig heller ikke hvorfor jeg i admin skal kigge mere end 6 sekunder paa denne
         skaerm EFTER loading siden er faerdig??«).
         MAALT samme dag: den foerste udgave af dette svar VENTEDE paa den nye fil, foer den svarede
         navigationen — med en langsom server stod skaermen tom i fire sekunder, og med et loft paa
         seks. Det var min egen fejl, og den var praecis den, hun peger paa.
         NU: den gemte kopi svares MED DET SAMME, saa der altid staar noget paa skaermen. Den nye
         hentes ved siden af, og naar den ligger i cachen, faar siden besked og henter sig selv
         forfra paa en adresse uden kopi. Det er 4/9-reglen: kunden venter aldrig paa den store fil. */
      /* SERVEREN ER NYERE = DEN NYE SVARES (27/10): baggrundshentningen døde på Safari, og kunden stod på en uge gammel app.
         Nu hentes den nye i forgrunden og svares; kun hvis nettet er for langsomt (8 sek.), svares kopien, mens hentningen kører videre. */
      const ny = hentNy(ude).catch(() => null);
      const vundet = await Promise.race([ny, new Promise((res) => setTimeout(() => res(null), 8000))]);
      if (vundet && vundet.ok) return vundet;
      e.waitUntil(ny.then((res) => { if (res && res.ok) return sigTilSiderne({ type: "ny-version" }); }).catch(() => null));
      return gemtApp;
    }

    const gemt = await cache.match(e.request);

    if (gemt) {
      e.waitUntil(fetch(e.request).then(async (res) => { if (res && res.ok) await cache.put(e.request, res.clone()); }).catch(() => null));
      return gemt;
    }

    /* ingen kopi: hent, gem, svar */
    try {
      const res = await fetch(e.request);
      if (res && res.ok) await cache.put(e.request, res.clone());
      return res || new Response("", { status: 504 });
    } catch (err) { return new Response("", { status: 504 }); }
  })());
});

// PUSH PÅ TELEFONEN (Ida 11/12: »kan du gøre det for mig?«). push-send sender { title, body } (og evt. url).
// Beskeden vises altid (iPhone kræver det), med Energidas ikon. Et tryk åbner Indbakken: er appen allerede åben,
// hentes den frem og får besked »push-aabn«; ellers åbnes den på ./?push=indbakke, som appen selv læser ved opstart.
const PUSH_STED = "./?push=indbakke";
self.addEventListener("push", (e) => {
  const data = (() => { try { return e.data.json(); } catch (err) { return { title: "Energida", body: e.data ? e.data.text() : "" }; } })();
  const url = (typeof data.url === "string" && /^\.\/\?push=[a-z]+$/.test(data.url)) ? data.url : PUSH_STED;   /* kun appens egne steder, aldrig en fremmed adresse */
  e.waitUntil(
    self.registration.showNotification(String(data.title || "Energida").slice(0, 80), {
      body: String(data.body || "").slice(0, 200),
      icon: "icon-192.png",
      badge: "icon-192.png",
      tag: "energida-besked",
      renotify: true,
      data: { url: url }
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || PUSH_STED;
  e.waitUntil((async () => {
    const vinduer = await clients.matchAll({ type: "window", includeUncontrolled: true });
    const her = vinduer.find((v) => { try { return new URL(v.url).origin === self.location.origin; } catch (err) { return false; } });
    if (her) {
      try { her.postMessage({ type: "push-aabn", sted: new URL(url, self.location.href).searchParams.get("push") || "indbakke" }); } catch (err) {}
      try { return await her.focus(); } catch (err) {}
    }
    return clients.openWindow(url);
  })());
});
