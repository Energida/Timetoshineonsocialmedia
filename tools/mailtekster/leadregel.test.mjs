// LEADREGEL (Chef 30/12, MÅLT: »Lead« blev omdøbt til »Ikke kontaktet«; 5 kontakter uden ja ville have fået mails). Node, intet net.
// Kører hver funktions egen regel (mail-outlook, mail-udsend, mail-ur) på opdigtede kontakter:
// 1 · omdøbt/ukendt/tom status uden ja springes over  2 · kunde uden svar får  3 · nej er altid nej  4 · Gamle kunder som i dag (får uden svar)  5 · lead med ja får
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const ROD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let n = 0; const fejl = []; const ok = (b, t) => { n++; if (!b) fejl.push(t); };
const TILF = [
  ['Ikke kontaktet', null, '', false], ['ikke kontaktet ', undefined, 'CRM', false], ['Lead', null, '', false], ['Ny status vi ikke kender', null, '', false], ['', null, '', false], [null, null, '', false],
  ['Kontaktet', null, '', false], ['Ikke kontaktet', true, '', true], ['Lead', true, '', true],
  ['Kunde', null, '', true], ['Aktiv', undefined, '', true], ['Passiv', null, '', true], ['Afsluttet', null, '', true], [' kunde ', null, '', true],
  ['Kunde', false, '', false], ['Ikke kontaktet', false, 'Gamle kunder', false], ['Ikke kontaktet', false, '', false],
  ['Ikke kontaktet', null, 'Gamle kunder', true], ['Kontaktet', null, ' Gamle kunder ', true], ['Lead', null, 'Gamle kunder', true]
];
for (const f of ['mail-outlook', 'mail-udsend', 'mail-ur']) {
  const s = fs.readFileSync(path.join(ROD, 'supabase', 'functions', f, 'index.ts'), 'utf8');
  const liste = /const (KUNDE_STATUS|LEAD_STATUS) = \[[^\]]*\];/.exec(s), lead = /const erLead = [^\n]*;/.exec(s), spring = /if \(k\.mail_ok === false \|\| \(erLead && k\.mail_ok !== true\)\) \{ sprunget\.ikkeJa\+\+; continue; \}/.test(s);
  ok(liste && lead && spring, f + ': reglen findes ikke, hvor den skal');
  if (!(liste && lead && spring)) continue;
  const faar = new Function('k', liste[0] + lead[0] + ' return !(k.mail_ok === false || (erLead && k.mail_ok !== true));');
  for (const [status, mail_ok, source, forv] of TILF) {
    const k = { status, mail_ok, source }; const r = faar(k);
    ok(r === forv, f + ': status ' + JSON.stringify(status) + ', ja ' + JSON.stringify(mail_ok) + ', kilde ' + JSON.stringify(source) + ' → ' + (r ? 'får' : 'springes over') + ', skulle ' + (forv ? 'få' : 'springes over'));
  }
}
console.log(fejl.length ? 'LEADREGEL FEJL: ' + fejl.length + ' af ' + n + '\n' + fejl.slice(0, 8).join('\n') : 'LEADREGEL OK ' + n + ' tjek'); process.exit(fejl.length ? 1 : 0);
