// EGEN CHROME (PORTSAMMENSTØD, Le Chef 28/12: »læser en måling en anden målings svar, kan en prøve blive falsk grøn på et andet træ«).
// Før valgte realtid.mjs og nedbrud/rute.mjs en tilfældig debug-port (9300–9799 / 9500–9899). To målinger side om side kunne trække samme port,
// og så koblede den ene sig på den andens Chrome og læste dens svar (spærre PORTVAGT: faldt med »måling A fik den anden målings svar«).
// Nu: Chrome startes med --remote-debugging-port=0, så styresystemet giver en fri port, og porten læses i DevToolsActivePort i målingens EGEN profilmappe
// (mkdtemp, ny for hver måling) — kun den Chrome, målingen selv startede, skriver dér.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PORT_ARG = "--remote-debugging-port=0";

// Venter på, at Chrome skriver sin port i profilmappen. Giver porten (tal) eller null.
export async function egenPort(prof, forsoeg = 80, ms = 250) {
  for (let i = 0; i < forsoeg; i++) {
    try {
      const l = readFileSync(join(prof, "DevToolsActivePort"), "utf8").split("\n");
      const p = parseInt(l[0], 10);
      if (p > 0 && l[1] && l[1].startsWith("/devtools/browser/")) return p;
    } catch {}
    await new Promise((r) => setTimeout(r, ms));
  }
  return null;
}
