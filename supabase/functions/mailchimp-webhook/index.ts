// ============================================================
//  Mailchimp → dit dashboard (SIKRET UDGAVE, 20. august 2026)
//  Modtager nye tilmeldinger fra Mailchimp og gemmer dem i Supabase.
//
//  SIKKERHEDSKONTRAKTEN §3 — de seks linjer:
//  1. Verify JWT: OFF — dokumenteret undtagelse: Mailchimp kan ikke
//     sende en JWT. Adgangskontrollen er token-tjekket nedenfor.
//  2. Hvem må kalde den: kun Mailchimp — via hemmeligheden
//     MAILCHIMP_WEBHOOK_TOKEN, som SKAL stå i URL'en (?token=...).
//  3. Egen authorization-logik: ja — token-tjek FØR alt andet;
//     forkert/manglende token = 401, og databasen røres aldrig.
//  4. Service-role: ja — men først EFTER verificeret token.
//  5. Kan nå: ét insert i tabellen `tilmeldinger` (navn, email, kilde).
//     Ingen læseadgang, ingen andre tabeller.
//  6. Direkte omkostning: nej (ingen AI-/API-kald).
//
//  Lukker kontraktbruddet fra 8. juli ("ÅBEN → skal løses før
//  kundeonboarding"). Mailchimp signerer ikke sine webhooks, så
//  hemmelighed-i-URL er Mailchimps egen anbefalede model.
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  // Adgangskontrol FØR alt andet — også før Mailchimps test-GET.
  const hemmelighed = Deno.env.get("MAILCHIMP_WEBHOOK_TOKEN") || "";
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!hemmelighed || !token || token !== hemmelighed) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Mailchimp tjekker endpointet med et GET-kald, når webhooken gemmes → 200
  if (req.method === "GET") return new Response("OK", { status: 200 });

  try {
    const form = await req.formData();
    const type  = String(form.get("type") || "");
    const email = String(form.get("data[email]") || "").slice(0, 320);
    const fname = String(form.get("data[merges][FNAME]") || "").slice(0, 120);
    const lname = String(form.get("data[merges][LNAME]") || "").slice(0, 120);

    if (type === "subscribe" && email) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );
      const navn = [fname, lname].filter(Boolean).join(" ").trim();
      const { error } = await supabase.from("tilmeldinger").insert({
        navn: navn || null,
        email: email,
        kilde: "Nyhedsbrev (Mailchimp)"
      }).select();
      if (error) console.error("tilmeldinger-insert fejlede:", error.message);
    }
  } catch (e) {
    // Vi svarer stadig 200 til en VERIFICERET Mailchimp, så webhooken
    // ikke slås fra — men fejlen logges i stedet for at blive slugt.
    console.error("mailchimp-webhook fejl:", e instanceof Error ? e.message : String(e));
  }

  return new Response("OK", { status: 200 });
});
