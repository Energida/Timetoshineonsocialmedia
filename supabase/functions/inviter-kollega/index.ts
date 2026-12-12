// ============================================================================
// INVITER EN KOLLEGA · Edge Function "inviter-kollega"
//
// YOU GOT THIS giver 3 adgange i samme virksomhed (Ida 28/9, handelsbetingelsernes
// punkt 2a). Kunden inviterer selv sine kolleger fra Min profil › Team. Denne
// funktion er den ENESTE vej til de to ekstra adgange, og den er det, der holder
// loftet: appen viser bare tallet, den bestemmer ingenting.
//
// Deploy: Supabase -> Edge Functions -> New function, navn: inviter-kollega
//         "Verify JWT" skal staa TIL (standard). Ingen secrets skal saettes.
//
// ---------------------------------------------------------------------------
// DE SEKS LINJER · sikkerhedskontraktens §3
//
// 1. VERIFY JWT: TIL.
// 2. HVEM MAA KALDE DEN: en indlogget YOU GOT THIS-kunde. Anon-noeglen alene
//    duer ikke (§3): kalderen slaas op paa sit EGET token med getUser(jwt).
// 3. EGEN AUTHORIZATION: JA. Kode og virksomhed_id tages KUN fra kalderens
//    app_metadata (som brugeren ikke selv kan rette) — aldrig fra kaldet.
//    Koden skal vaere aktiv, hoere til YOU GOT THIS og til samme virksomhed_id.
//    Man kan derfor kun invitere ind i sin EGEN virksomhed.
// 4. SERVICE-ROLE: JA, men foerst EFTER at kalderen er slaaet op og godkendt.
// 5. RAEKKEVIDDE: laeser virksomhedskoder (een raekke) og auth-brugerne paa
//    samme kode; opretter KUN en invitation + laaser app_metadata paa den nye.
//    Listen, der sendes tilbage, indeholder kun navn og e-mail paa folk i
//    kalderens egen virksomhed.
// 6. OMKOSTNING: ingen direkte. Ingen AI-kald. Hoejst to invitationsmails pr.
//    koeb, fordi loftet er 3 inkl. koeberen.
//
// §6 · Findes e-mailen i forvejen: STOP. Der saettes aldrig et kodeord — den
// inviterede vaelger selv sit via mailen.
//
// Kendt graense (INFERERET, ikke maalt): to invitationer sendt i praecis samme
// sekund kan begge naa igennem, foer de taeller hinanden med. Det kan hoejst
// give een adgang for meget og kun, hvis kunden selv trykker to gange samtidig.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const MAKS = 3;   // YOU GOT THIS: koeberen + to kolleger

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
function svar(x: unknown, status: number) {
  return new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

type Bruger = { id: string; email?: string; app_metadata?: Record<string, unknown>; user_metadata?: Record<string, unknown>; last_sign_in_at?: string | null };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // ---------- 1) HVEM KALDER? (paa kalderens eget token) ----------
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const { data: kd, error: kf } = await admin.auth.getUser(token);
  const kalder = kd?.user as Bruger | undefined;
  if (kf || !kalder) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const am = (kalder.app_metadata ?? {}) as Record<string, unknown>;
  const kode = String(am.kode ?? "").trim().toUpperCase();
  const virksomhedId = String(am.virksomhed_id ?? "").trim();
  if (!kode || !virksomhedId) return svar({ fejl: "Din adgang er ikke koblet til en virksomhed. Skriv til Ida." }, 403);

  // ---------- 2) KODEN: aktiv, YOU GOT THIS, samme virksomhed ----------
  const { data: kr, error: kodeFejl } = await admin.from("virksomhedskoder")
    .select("kode, virksomhed, forloeb, aktiv, virksomhed_id").eq("kode", kode).maybeSingle();
  if (kodeFejl) return svar({ fejl: "Kunne ikke tjekke din adgang. Prøv igen." }, 500);
  if (!kr || !kr.aktiv || String(kr.virksomhed_id ?? "") !== virksomhedId) {
    return svar({ fejl: "Din adgang er ikke aktiv. Skriv til Ida." }, 403);
  }
  if (String(kr.forloeb ?? "") !== "YOU GOT THIS") {
    return svar({ fejl: "Invitationer bruges kun i YOU GOT THIS. Skriv til Ida." }, 403);
  }

  // ---------- 3) HVEM ER MED? (alle brugere paa koden) ----------
  const alle: Bruger[] = [];
  for (let side = 1; side <= 20; side++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: side, perPage: 200 });
    if (error) return svar({ fejl: "Kunne ikke slå teamet op. Prøv igen." }, 500);
    const b = (data?.users ?? []) as Bruger[];
    alle.push(...b);
    if (b.length < 200) break;
  }
  const paaKoden = alle.filter((u) => String((u.app_metadata ?? {}).kode ?? "").trim().toUpperCase() === kode);
  const team = paaKoden.map((u) => ({
    navn: String((u.user_metadata ?? {}).navn ?? "").trim(),
    email: String(u.email ?? ""),
    dig: u.id === kalder.id,
    venter: !u.last_sign_in_at,
  }));

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { body = {}; }
  const handling = String(body.handling ?? "liste");

  if (handling === "liste") return svar({ ok: true, team, brugt: team.length, maks: MAKS }, 200);
  if (handling !== "inviter") return svar({ fejl: "Ukendt handling." }, 400);

  // ---------- 4) INVITER ----------
  const email = String(body.email ?? "").trim().toLowerCase();
  const navn = String(body.navn ?? "").trim().slice(0, 80);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return svar({ fejl: "Skriv en rigtig e-mail." }, 400);
  if (paaKoden.length >= MAKS) {
    return svar({ fejl: "Alle " + MAKS + " adgange er i brug.", team, brugt: team.length, maks: MAKS }, 409);
  }
  // §6: findes e-mailen, stopper vi. Vi kobler ikke og roerer aldrig en konto.
  if (alle.some((u) => String(u.email ?? "").toLowerCase() === email)) {
    return svar({ fejl: "Den e-mail har allerede et login hos Energida. Brug en anden, eller skriv til Ida.", findes: true }, 409);
  }

  const { data: ny, error: invFejl } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { navn, kode, virksomhed: kr.virksomhed ?? "", forloeb: "YOU GOT THIS", inviteret_af: kalder.email ?? "" },
    redirectTo: "https://b2b.energida.dk",
  });
  if (invFejl) return svar({ fejl: "Invitationen blev ikke sendt: " + invFejl.message }, 500);

  // Laas koden og virksomheden fast paa den NYE bruger (samme moenster som
  // stripe-koeb). Kun app_metadata — aldrig et kodeord.
  const nyId = ny?.user?.id;
  if (!nyId) return svar({ fejl: "Invitationen er sendt, men brugeren kom ikke tilbage. Skriv til Ida." }, 500);
  const { error: laasFejl } = await admin.auth.admin.updateUserById(nyId, { app_metadata: { kode, virksomhed_id: virksomhedId } });
  if (laasFejl) return svar({ fejl: "Invitationen er sendt, men adgangen blev ikke låst fast: " + laasFejl.message }, 500);

  team.push({ navn, email, dig: false, venter: true });
  return svar({ ok: true, inviteret: email, team, brugt: team.length, maks: MAKS }, 200);
});
