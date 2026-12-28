// SIGNUPLUKKET (Le Chef 28/12): en YOU GOT THIS-kode uden køb (ingen virksomhed_id) må ikke kunne bruges til at oprette et login af en fremmed.
// IDALIVETEST2026 står i den offentlige index.html, og før kunne tre fremmede oprette sig gratis i forløbet med den.
// Kører funktionens egen kode med en falsk database: anonym afvises på en kode uden køb, købte koder er urørt (kolleger + loftet på 3),
// lukkede koder og ukendte koder som før, admin må stadig. Ingen database, intet net, ingen logins.
// Kør: node tools/designlaas/signuplukket-kilde.mjs <træ>  ·  »SELE SIGNUPLUKKET OK« og exit 0 = bestået. Spærre i koer.sh.
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const T = path.resolve(process.argv[2] || "."); let fejl = 0, ok = 0; const tjek = (n, b) => { if (b) ok++; else { fejl++; console.log("FEJL " + n); } };
const SR = "service-test", MARK = "signuplukket-rolletest-2812-ugyldig";
const fnFil = path.join(T, "supabase/functions/signup-med-kode/index.ts");
const kilde = fs.readFileSync(fnFil, "utf8").replace(/^import .*$/m, "");
const tmp = fs.mkdtempSync(path.join(T, ".signuplukket-tmp-")); process.on("exit", () => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {} });
const fil = path.join(tmp, "signup.ts"); fs.writeFileSync(fil, "export function lav(createClient, Deno) {\n" + kilde.replace("Deno.serve(", "return (") + "\n}\n");
const { lav } = await import(pathToFileURL(fil).href);

function lavVerden() {
  const V = {
    koder: {
      IDALIVETEST2026: { kode: "IDALIVETEST2026", virksomhed: "Ida live-test", forloeb: "YOU GOT THIS", aktiv: true, virksomhed_id: null, login_klar: false },
      ZZYGTKOEBT: { kode: "ZZYGTKOEBT", virksomhed: "Købt", forloeb: "YOU GOT THIS", aktiv: true, virksomhed_id: "v-1", login_klar: true },
      ZZYGTFULD: { kode: "ZZYGTFULD", virksomhed: "Fuld", forloeb: "YOU GOT THIS", aktiv: true, virksomhed_id: "v-2", login_klar: true },
      ZZLUKKET: { kode: "ZZLUKKET", virksomhed: "Lukket", forloeb: "Succesfuld Detaildrift", aktiv: true, virksomhed_id: "v-3", login_klar: true },
      ZZAABEN: { kode: "ZZAABEN", virksomhed: "Åben", forloeb: "Succesfuld Detaildrift", aktiv: true, virksomhed_id: null, login_klar: false },
    },
    brugere: [1, 2, 3].map((i) => ({ id: "u-fuld-" + i, email: "fuld" + i + "@example.invalid", app_metadata: { kode: "ZZYGTFULD" } })),
    oprettet: [],
  };
  const admin = {
    auth: {
      getUser: async (t) => (t === "jwt-admin" ? { data: { user: { app_metadata: { rolle: "admin" } } }, error: null }
        : t === "jwt-kunde" ? { data: { user: { app_metadata: { kode: "ZZYGTKOEBT" } } }, error: null } : { data: null, error: { message: "nej" } }),
      admin: {
        listUsers: async () => ({ data: { users: V.brugere.slice() }, error: null }),
        createUser: async (u) => { if (!/@/.test(u.email)) return { error: { message: "Unable to validate email address: invalid format" } }; V.oprettet.push(u); V.brugere.push({ id: "ny", email: u.email, app_metadata: u.app_metadata }); return { error: null }; },
        deleteUser: async () => ({ error: null }),
      },
    },
    from(tab) {
      const q = {};
      const b = { select() { return b; }, eq(k, v) { q[k] = v; return b; },
        maybeSingle: async () => ({ data: tab === "virksomhedskoder" && V.koder[q.kode] ? { ...V.koder[q.kode] } : null, error: null }) };
      return b;
    },
  };
  const env = { SUPABASE_URL: "https://x", SUPABASE_SERVICE_ROLE_KEY: SR };
  globalThis.fetch = async () => { throw new Error("intet net i spærren"); };
  V.h = lav(() => admin, { env: { get: (k) => env[k] } });
  V.kald = async (jwt, kode, email = MARK) => {
    const r = await V.h(new Request("https://x/functions/v1/signup-med-kode", { method: "POST", headers: jwt ? { Authorization: "Bearer " + jwt } : {}, body: JSON.stringify({ kode, email, password: "zz-tilfaeldig-2812", navn: "zz" }) }));
    let j = null; try { j = await r.json(); } catch (e) {} return { s: r.status, j };
  };
  return V;
}

let V = lavVerden(), x;
// 1 · anonym med en YOU GOT THIS-kode uden køb (IDALIVETEST2026) — skal lukkes
x = await V.kald(null, "IDALIVETEST2026"); tjek("anonym på IDALIVETEST2026 (YOU GOT THIS uden køb) afvises med 403 lukket", x.s === 403 && x.j && x.j.lukket === true);
x = await V.kald(null, "IDALIVETEST2026", "fremmed@example.invalid"); tjek("en fremmed med gyldig e-mail kan ikke oprette sig på IDALIVETEST2026", x.s === 403 && V.oprettet.length === 0);
x = await V.kald("jwt-kunde", "IDALIVETEST2026", "kunde@example.invalid"); tjek("en kunde med eget login kan heller ikke oprette sig i Idas testforløb", x.s === 403 && V.oprettet.length === 0);
// 2 · købte koder er urørt (frisk verden, så tallene ikke afhænger af afsnit 1)
V = lavVerden();
x = await V.kald(null, "ZZYGTKOEBT"); tjek("købt YOU GOT THIS-kode slipper forbi 2a (standses af testmarkøren, 400)", x.s === 400 && !(x.j && x.j.lukket));
x = await V.kald(null, "ZZYGTKOEBT", "kollega@example.invalid"); tjek("en kollega kan stadig oprette sig med købekoden", x.s === 200 && V.oprettet.length === 1);
x = await V.kald(null, "ZZYGTFULD", "nr4@example.invalid"); tjek("loftet på 3 holder stadig (409)", x.s === 409 && V.oprettet.length === 1);
// 3 · de øvrige regler som før
V = lavVerden();
x = await V.kald(null, "ZZLUKKET"); tjek("lukket kode (login_klar) afvises stadig med 403", x.s === 403 && x.j && x.j.lukket === true);
x = await V.kald(null, "ZZAABEN"); tjek("åben kode uden for YOU GOT THIS slipper forbi 2a som før", x.s === 400 && !(x.j && x.j.lukket));
x = await V.kald(null, "SIGNUPLUKKETFINDESIKKE"); tjek("ukendt kode: 400 »Koden er ikke gyldig«", x.s === 400 && /ikke gyldig/.test((x.j && x.j.fejl) || ""));
// 4 · admin må stadig
V = lavVerden();
x = await V.kald("jwt-admin", "IDALIVETEST2026", "idastest@example.invalid"); tjek("admin kan stadig oprette et login på IDALIVETEST2026", x.s === 200 && V.oprettet.length === 1);
// 5 · ingen testmarkør blev til et login, og de seks linjer er opdateret
tjek("testmarkøren blev aldrig et login", !V.brugere.some((u) => u.email === MARK));
const fn = fs.readFileSync(fnFil, "utf8");
tjek("de seks linjer nævner virksomhed_id som krav for YOU GOT THIS", /YOU GOT THIS-kode uden koeb \(ingen virksomhed_id\)/.test(fn));
console.log(fejl ? `SELE SIGNUPLUKKET FEJL: ${fejl} fund, ${ok} bestået` : `SELE SIGNUPLUKKET OK: ${ok} tjek — YOU GOT THIS uden køb lukket for fremmede, købte koder, loftet, lukkede koder og admin som før`);
process.exit(fejl ? 1 : 0);
