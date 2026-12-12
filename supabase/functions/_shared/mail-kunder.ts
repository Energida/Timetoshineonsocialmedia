/* Automatisk kundemail: CRM's kunde_def.test er sandhedskilden.
   Kun serverlæst markering, aldrig pris, rabatkode, navn eller user_metadata.
   Bruges også af fremtidige automatiske opfølgninger før afsendelse. */
export function mailErTester(def: any): boolean { return !!(def && def.test); }
export async function mailKundeTilladt(db: any, kode: string): Promise<{ tilladt: boolean; grund?: string }> {
  const k = String(kode || "").trim().toUpperCase();
  if (!k) return { tilladt: false, grund: "ingen-kode" };
  try {
    const { data, error } = await db.from("skema_svar").select("svar").eq("kode", k).eq("navn", "config").eq("skema", "kunde_def").maybeSingle();
    if (error) return { tilladt: false, grund: "kunde-opslag-fejl" };
    return mailErTester(data && data.svar) ? { tilladt: false, grund: "tester" } : { tilladt: true };
  } catch (_e) { return { tilladt: false, grund: "kunde-opslag-fejl" }; }
}
