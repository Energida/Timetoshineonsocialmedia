// ============================================================================
// OPRET WORKOUT-BRUGER · Edge Function "opret-workout-bruger"
//
// Kunde-doeren til workout.energida.dk. Ida opretter kontoen; kunden saetter
// SELV sin adgangskode via Supabases invitationsmail. Ida kommer aldrig til at
// kende kundens kode (Idas valg 7/8).
//
// Deploy: Supabase -> Edge Functions -> New function
//         navn: opret-workout-bruger
//         VIGTIGT: "Verify JWT" skal staa TIL. Modsat signup-med-kode.
// Ingen secrets skal saettes - SUPABASE_URL og SERVICE_ROLE_KEY foelger med.
//
// ---------------------------------------------------------------------------
// HVORFOR DEN ER BYGGET SOM DET STIK MODSATTE AF signup-med-kode
//
// signup-med-kode kan kaldes UDEN login ("Verify JWT" slaaet fra), fordi den
// skal virke, foer brugeren har en konto. 1. august fik den en rettelse, der
// koblede en eksisterende bruger - men samtidig satte et nyt password via
// updateUserById. Dermed kunne enhver, der kendte en gyldig virksomhedskode
// og en kundes e-mail, overskrive kundens adgangskode. Fundet 6. august under
// Idas RLS-gennemgang.
//
// Derfor gaelder her, uden undtagelse:
//   1. Kaldet kraever et gyldigt login (Verify JWT TIL).
//   2. Kalderen skal staa i app_admins. En almindelig kunde kan ikke oprette
//      brugere - og ALLE der logger ind, ogsaa kunder og klipperen, har rollen
//      "authenticated". Rollen alene er derfor ikke adgangskontrol.
//   3. Funktionen kan KUN oprette. Findes e-mailen i forvejen, afvises kaldet.
//      Der findes ikke een sti gennem denne fil, der roerer en eksisterende
//      brugers adgangskode.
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

  // --- 1) HVEM RINGER? -----------------------------------------------------
  // "Verify JWT" har allerede afvist kald uden gyldigt token, men vi skal vide
  // HVEM det er - ikke bare at det er nogen.
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);

  const { data: kalder, error: kalderFejl } = await admin.auth.getUser(jwt);
  if (kalderFejl || !kalder?.user) return svar({ fejl: "Dit login kunne ikke bekræftes." }, 401);

  // --- 2) ER KALDEREN ADMINISTRATOR? --------------------------------------
  // Vi spoerger funktionen er_admin() SOM kalderen - den laeser auth.uid().
  //
  // Foerste udgave slog direkte op i tabellen app_admins med service-noeglen. Det virkede
  // ikke: tabellen er med VILJE usynlig for API'et (RLS slaaet til, ingen policies, ingen
  // grants - jf. kortet fra 6/8), og PostgREST svarer derfor "Could not find the table
  // 'public.app_admins' in the schema cache". Service-noeglen omgaar RLS, men ikke det
  // faktum at tabellen slet ikke er udstillet. Det gav "Kunne ikke slaa din adgang op"
  // for ALLE, ogsaa Ida (fundet 7/8).
  //
  // er_admin() er security definer og koerer som tabellens ejer - den naar den alligevel.
  // Det var praecis derfor den blev bygget.
  const somKalder = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: "Bearer " + jwt } } },
  );
  const { data: erAdmin, error: adminFejl } = await somKalder.rpc("er_admin");
  // Fejlen siges HOEJT. Foerste udgave skrev "proev igen", og saa kunne man proeve i en
  // uendelighed uden at faa at vide, hvad der var galt.
  if (adminFejl) return svar({ fejl: "Kunne ikke slå din adgang op: " + adminFejl.message }, 500);
  if (erAdmin !== true) return svar({ fejl: "Kun administratorer kan oprette Workout-konti." }, 403);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return svar({ fejl: "Ugyldigt kald." }, 400);
  }

  const handling = String(body.handling ?? "opret");

  // --- LISTEN ---------------------------------------------------------------
  // Saa knappen ikke staar uden data bag sig: Ida skal kunne se, hvem hun har
  // oprettet, og om de nogensinde er logget ind.
  if (handling === "liste") {
    const ude: Array<Record<string, unknown>> = [];
    for (let side = 1; side <= 20; side++) {
      const { data, error } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
      if (error) return svar({ fejl: "Kunne ikke hente listen — prøv igen." }, 500);
      const brugere = data?.users ?? [];
      for (const u of brugere) {
        const am = (u.app_metadata ?? {}) as Record<string, unknown>;
        if (am.workout !== true) continue;
        ude.push({
          id: u.id,
          email: u.email ?? "",
          navn: ((u.user_metadata ?? {}) as Record<string, unknown>).navn ?? "",
          oprettet: u.created_at ?? null,
          sidst_inde: u.last_sign_in_at ?? null,
        });
      }
      if (brugere.length < 200) break;
    }
    return svar({ ok: true, brugere: ude }, 200);
  }

  // --- OPRETTELSEN ----------------------------------------------------------
  const email = String(body.email ?? "").trim().toLowerCase();
  const navn = String(body.navn ?? "").trim();

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return svar({ fejl: "Skriv en gyldig e-mail." }, 400);
  }
  if (!navn) return svar({ fejl: "Skriv kundens navn." }, 400);

  // Findes e-mailen? Saa STOPPER vi. Vi kobler ikke, vi opdaterer ikke, og vi
  // roerer under ingen omstaendigheder et password. Det var praecis den vej,
  // der gjorde signup-med-kode til en kontoovertagelse.
  for (let side = 1; side <= 20; side++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
    if (error) return svar({ fejl: "Kunne ikke slå e-mailen op — prøv igen." }, 500);
    const brugere = data?.users ?? [];
    if (brugere.some((u) => String(u.email ?? "").toLowerCase() === email)) {
      return svar({
        fejl: "Der findes allerede en bruger på " + email +
          ". Den skal ikke oprettes igen — bed hende bruge \"Glemt din adgangskode?\" på loginet.",
      }, 409);
    }
    if (brugere.length < 200) break;
  }

  // Invitationen opretter brugeren UDEN adgangskode og sender hende et link,
  // hvor hun saetter sin egen. Ida faar aldrig kundens kode at se.
  // workout-maerket ligger i app_metadata, som kun serveren kan skrive i -
  // user_metadata kan brugeren selv redigere.
  // redirectTo er IKKE pynt. Uden den sender Supabase hende til projektets Site URL - som er
  // b2b-doeren. Hun ville saette sin adgangskode og lande i Content Studio, et sted hun ikke
  // har adgang til. Adressen skal ogsaa staa under Authentication -> URL Configuration ->
  // Redirect URLs, ellers falder Supabase stille tilbage til Site URL igen.
  const { error: invFejl } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { navn },
    redirectTo: "https://workout.energida.dk",
  });
  if (invFejl) return svar({ fejl: invFejl.message }, 400);

  // Maerket saettes bagefter, fordi invite ikke tager app_metadata med.
  // Her ER brugeren lige oprettet af os selv, og der roeres intet password.
  let id = "";
  for (let side = 1; side <= 20 && !id; side++) {
    const { data } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
    const brugere = data?.users ?? [];
    const f = brugere.find((u) => String(u.email ?? "").toLowerCase() === email);
    if (f) id = f.id;
    if (brugere.length < 200) break;
  }
  if (id) {
    await admin.auth.admin.updateUserById(id, { app_metadata: { workout: true } });
  }

  return svar({ ok: true, email, navn, id }, 200);
});