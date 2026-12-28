// ============================================================================
// OPRET LOGIN MED KODE · Edge Function "signup-med-kode"
// UDGAVE 28. december 2026: + YOU GOT THIS KRAEVER ET KOEB (SIGNUPLUKKET).
// Fundet af Le Chef 28/12: IDALIVETEST2026 staar i den offentlige index.html,
// er aktiv, YOU GOT THIS og uden virksomhed. YOU GOT THIS-undtagelsen i 2a gjaldt
// alle koder i forloebet, saa tre fremmede kunne oprette sig gratis med koden.
// Nu gaelder undtagelsen kun en kode med et koeb bag (virksomhed_id er sat; maalt
// 28/12: 34 af 35 YOU GOT THIS-koder har det, kun IDALIVETEST2026 ikke). En
// YOU GOT THIS-kode uden koeb afvises med 403 for alle andre end en administrator.
//
// UDGAVE 26. december 2026: + LUKKET SELVOPRETTELSE HOLDES PAA SERVEREN.
// Fundet af Fejltraaden 26/12: funktionen tjekkede kun "aktiv", ikke
// "login_klar". Lukket selvoprettelse blev kun holdt i appen (custCheckCode),
// saa et direkte kald med en aktiv kode kunne stadig oprette et login.
// Nu afvises kaldet med 403 efter samme regel som appen: login_klar = true og
// forloebet er ikke YOU GOT THIS (dér opretter kollegerne sig med koebekoden,
// og loftet paa 3 holdes i 2b). En administrator (Ida fra admin) maa fortsat.
//
// DE SEKS LINJER (kontraktens regel 3):
// 1 · Verify JWT: FRA. Undtagelse: kunden opretter sig uden at vaere logget ind.
// 2 · Hvem maa kalde: alle med en aktiv kode, hvis selvoprettelse er aaben
//     (eller koden er en koebt YOU GOT THIS-kode); en administrator altid.
// 3 · Egen authorization: koden (aktiv + login_klar), loftet paa 3 for YOU GOT
//     THIS, en YOU GOT THIS-kode uden koeb (ingen virksomhed_id) lukket for alle
//     undtagen admin, og admin-flaget slaaet op paa kalderens eget token (getUser).
// 4 · Service-role: ja, kun paa serveren.
// 5 · Tabeller og data: virksomhedskoder (laeser kode, virksomhed, forloeb,
//     aktiv, virksomhed_id, login_klar), auth.users (opret; liste for loft og
//     for en e-mail, der findes; slet kun et efterladt forsoeg, kun som admin).
// 6 · Direkte omkostning: nej.
// UDGAVE 28. september 2026: + LOFT PAA 3 ADGANGE for YOU GOT THIS-koder og
// + virksomhed_id i app_metadata (§2). Resten er uaendret fra 24. august.
//
// SIKKER UDGAVE — 24. august 2026. Erstatter den udgave, der blev PAUSET
// 7. august, fordi den kunne saette en NY adgangskode paa en konto, der
// allerede fandtes (kundens mail + virksomhedskoden = kontoovertagelse).
//
// HULLET ER LUKKET VED RODEN: updateUserById med "password" findes ikke
// laengere i filen. Funktionen kan kun OPRETTE nye konti. Findes e-mailen,
// bliver den afvist — kontoen roeres aldrig.
//
// "Verify JWT" skal fortsat vaere SLAAET FRA. Funktionen bruges nemlig TO
// steder: kunden opretter selv sit login med en kode (uden at vaere logget
// ind), OG Ida opretter det fra admin. Derfor kan den ikke laases til admin.
//
// DEN ENE HANDLING, DER KRAEVER ADMIN: at rydde et efterladt forsoeg vaek
// (slet + opret forfra). Den er farlig i en fremmeds haand — derfor
// udfoeres den KUN, naar kaldet baerer en gyldig administrators token,
// og kun paa en konto, der aldrig har vaeret brugt og ingen kode har.
// Et kald uden admin-token kan ikke slette noget som helst.
//
// Deploy: Supabase -> Edge Functions -> signup-med-kode -> indsaet denne fil
//         -> "Verify JWT" SLAAET FRA (som foer)
// Ingen secrets skal saettes.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function svar(x: unknown, status: number) {
  return new Response(JSON.stringify(x), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // ---------- 0) ER DET EN ADMINISTRATOR, DER KALDER? ----------
  // Ikke en spaerring — et flag. Kunden opretter sig selv uden token, og det
  // skal den kunne. Flaget afgoer KUN, om et efterladt forsoeg maa ryddes.
  let erAdmin = false;
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (token) {
    try {
      const { data: kalder } = await admin.auth.getUser(token);
      const rolle = String(
        (kalder?.user?.app_metadata as Record<string, unknown> | undefined)?.rolle ?? "",
      ).trim();
      erAdmin = rolle === "admin";
    } catch { erAdmin = false; }
  }

  // ---------- 1) Kaldet ----------
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return svar({ fejl: "Ugyldigt kald." }, 400);
  }

  const kode = String(body.kode ?? "").trim().toUpperCase();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const navn = String(body.navn ?? "");
  const ental = body.ental === true;
  const rydOp = body.ryd_op === true;

  if (!kode || !email || password.length < 6) {
    return svar({ fejl: "Udfyld kode, brugernavn og en adgangskode paa mindst 6 tegn." }, 400);
  }

  // ---------- 2) Koden skal findes og vaere aktiv ----------
  const { data: kodeRow, error: kodeFejl } = await admin
    .from("virksomhedskoder")
    .select("kode, virksomhed, forloeb, aktiv, virksomhed_id, login_klar")
    .eq("kode", kode)
    .maybeSingle();
  if (kodeFejl) return svar({ fejl: "Kunne ikke tjekke koden — proev igen." }, 500);
  if (!kodeRow || !kodeRow.aktiv) return svar({ fejl: "Koden er ikke gyldig." }, 400);

  // ---------- 2a) LUKKET SELVOPRETTELSE (26/12) ----------
  // Samme regel som appens custCheckCode: Ida har allerede oprettet loginet, og
  // kunden skal logge ind, ikke oprette sig. YOU GOT THIS er undtaget: koeberens
  // kode er login_klar, og kollegerne opretter sig med den (loftet i 2b).
  // SIGNUPLUKKET (28/12): undtagelsen gaelder kun en kode med et koeb bag. En
  // YOU GOT THIS-kode uden virksomhed (fx Idas testkode, der staar i kilden) er
  // lukket for alle andre end en administrator, uanset login_klar.
  if (String(kodeRow.forloeb ?? "") === "YOU GOT THIS" && !kodeRow.virksomhed_id && !erAdmin) {
    return svar({ fejl: "Koden kan ikke bruges til at oprette et login. Skriv til Ida, hvis du har koebt forloebet.", lukket: true }, 403);
  }
  if (kodeRow.login_klar === true && String(kodeRow.forloeb ?? "") !== "YOU GOT THIS" && !erAdmin) {
    return svar({ fejl: "Loginet er allerede oprettet. Log ind med det brugernavn og den adgangskode, du har faaet af Ida.", lukket: true }, 403);
  }

  const nyBruger = {
    email,
    password,
    email_confirm: true,
    user_metadata: {
      navn,
      virksomhed: kodeRow.virksomhed ?? "",
      forloeb: kodeRow.forloeb ?? "",
      kode,
      ental,
    },
    // §2: virksomheden er ejeren. Den foelger med fra foerste sekund, saa en
    // kollega kan se virksomhedens data (min_virksomhed()) ligesom koeberen.
    app_metadata: kodeRow.virksomhed_id ? { kode, virksomhed_id: String(kodeRow.virksomhed_id) } : { kode },
  };

  // ---------- 2b) YOU GOT THIS: HOEJST 3 ADGANGE PAA KODEN ----------
  // Samme loft som inviter-kollega. Uden det kunne enhver med koden oprette
  // flere logins end de 3, koebet giver (handelsbetingelsernes punkt 2a).
  if (String(kodeRow.forloeb ?? "") === "YOU GOT THIS") {
    let paaKoden = 0;
    for (let side = 1; side <= 20; side++) {
      const { data, error: tf } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
      if (tf) return svar({ fejl: "Kunne ikke tjekke koden — proev igen." }, 500);
      const b = data?.users ?? [];
      paaKoden += b.filter((u) => String((u.app_metadata as Record<string, unknown> | undefined)?.kode ?? "").trim().toUpperCase() === kode).length;
      if (b.length < 200) break;
    }
    if (paaKoden >= 3) {
      return svar({ fejl: "Alle 3 adgange er i brug. Bed den, der har koebt, om at skrive til Ida." }, 409);
    }
  }

  // ---------- 3) Opret ----------
  const { error } = await admin.auth.admin.createUser(nyBruger);
  if (!error) return svar({ ok: true }, 200);
  if (!/already|exists|registered/i.test(error.message)) {
    return svar({ fejl: error.message }, 400);
  }

  // ---------- 4) E-mailen findes allerede ----------
  // HERFRA OG NED SAETTES DER ALDRIG EN ADGANGSKODE PAA EN KONTO, DER FINDES.
  let fundet:
    | { id: string; app_metadata?: Record<string, unknown>; last_sign_in_at?: string | null }
    | null = null;
  for (let side = 1; side <= 20 && !fundet; side++) {
    const { data, error: listeFejl } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
    if (listeFejl) return svar({ fejl: "Kunne ikke slaa brugeren op — proev igen." }, 500);
    const brugere = data?.users ?? [];
    fundet = brugere.find((u) => String(u.email ?? "").toLowerCase() === email) ?? null;
    if (brugere.length < 200) break;
  }
  if (!fundet) {
    return svar({ fejl: "E-mailen er optaget, men kontoen kunne ikke findes. Proev igen." }, 409);
  }

  const harKode = String(
    (fundet.app_metadata as Record<string, unknown> | undefined)?.kode ?? "",
  ).trim() !== "";
  const harVaeretBrugt = !!fundet.last_sign_in_at;

  // 4a) En rigtig konto — roeres ALDRIG.
  if (harKode || harVaeretBrugt) {
    return svar({
      fejl: "Den e-mail har allerede et login. Vaelg \"De har allerede et login\" i stedet, " +
            "eller brug en anden e-mail. Kodeordet kan kun kunden selv skifte.",
      findes: true,
    }, 409);
  }

  // 4b) Et efterladt forsoeg — og KUN en administrator maa rydde det.
  if (!erAdmin) {
    return svar({
      fejl: "Den e-mail er allerede i brug. Bed Ida om at rydde op, eller brug en anden e-mail.",
      findes: true,
    }, 409);
  }
  if (!rydOp) {
    return svar({
      fejl: "efterladt",
      besked: "Der ligger et halvt oprettet login paa den e-mail, som aldrig er blevet brugt. " +
              "Skal jeg rydde det vaek og oprette forfra?",
    }, 409);
  }

  const { error: sletFejl } = await admin.auth.admin.deleteUser(fundet.id);
  if (sletFejl) return svar({ fejl: "Kunne ikke rydde det gamle forsoeg: " + sletFejl.message }, 400);

  const { error: paaNyFejl } = await admin.auth.admin.createUser(nyBruger);
  if (paaNyFejl) return svar({ fejl: paaNyFejl.message }, 400);
  return svar({ ok: true, ryddet: true }, 200);
});
