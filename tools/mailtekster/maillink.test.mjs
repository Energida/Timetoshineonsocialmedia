// MAILLINK (Ida 30/12 via Chef: »… hvis jeg fx gerne vil sende en mail på www.succesfulddetaildrift.dk/intro«) · mail-outlooks krop.js og index.ts. Node, intet net, intet sendes.
// 1 · links: http(s), www.… og vores egne domæner bliver målte https-links; teksten står som skrevet; punktum/komma sidst hører ikke med; mailadresser og fremmede ord røres ikke
// 2 · svar: den sendte mail selv (samme internetMessageId), Sendt, før sendt_at og autosvar tæller aldrig; den tidligste rigtige gør, med sit eget tidspunkt
// 3 · index.ts: links gemmes FØR sendMail; »Kun mig« spores; prøven til mig er uden sporing
// 4 · appen: succesfulddetaildrift.dk tæller som hjemmeside
import fs from 'fs'; import path from 'path'; import {fileURLToPath, pathToFileURL} from 'url';
const ROD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), MO = path.join(ROD, 'supabase', 'functions', 'mail-outlook');
const K = await import(pathToFileURL(path.join(MO, 'krop.js')).href);
let n = 0; const fejl = []; const ok = (b, t) => { n++; if (!b) fejl.push(t); };
const byg = (t) => K.bygMail({ tekst: t, navn: 'Ida', gruppe: false, signatur: '', spor: { sid: 'S', t: 'T', pixel: false } });
const a = (h) => [...h.matchAll(/<a href="([^"]+)">([^<]*)<\/a>/g)].map((m) => [m[1], m[2]]);
let r = byg('Se www.succesfulddetaildrift.dk/intro');
ok(JSON.stringify(r.links) === JSON.stringify(['https://www.succesfulddetaildrift.dk/intro']) && JSON.stringify(a(r.html)) === JSON.stringify([['https://b2b.energida.dk/l/k/S/T/0', 'www.succesfulddetaildrift.dk/intro']]), '1 · www.succesfulddetaildrift.dk/intro: ' + JSON.stringify([r.links, a(r.html)]));
r = byg('Læs succesfulddetaildrift.dk/intro. Tak');
ok(JSON.stringify(r.links) === JSON.stringify(['https://succesfulddetaildrift.dk/intro']) && /<\/a>\. Tak/.test(r.html), '1 · ren adresse med punktum sidst: ' + JSON.stringify(r.links));
r = byg('Kig på energida.dk, b2b.energida.dk/x og https://www.succesfulddetaildrift.dk/intro?a=1&b=2).');
ok(JSON.stringify(r.links) === JSON.stringify(['https://energida.dk', 'https://b2b.energida.dk/x', 'https://www.succesfulddetaildrift.dk/intro?a=1&b=2']), '1 · tre links i én linje: ' + JSON.stringify(r.links));
r = byg('Skriv til kontakt@energida.dk eller ida@succesfulddetaildrift.dk');
ok(r.links.length === 0 && !/<a /.test(r.html), '1 · en mailadresse blev til et link: ' + JSON.stringify(r.links));
r = byg('minenergida.dk og energida.dkx og www.example.com');
ok(JSON.stringify(r.links) === JSON.stringify(['https://www.example.com']), '1 · fremmede ord eller domæner: ' + JSON.stringify(r.links));
r = K.bygMail({ tekst: 'www.succesfulddetaildrift.dk/intro', navn: 'Ida', gruppe: false, signatur: '', spor: null });
ok(r.links.length === 0 && /<a href="https:\/\/www\.succesfulddetaildrift\.dk\/intro">www\.succesfulddetaildrift\.dk\/intro<\/a>/.test(r.html), '1 · uden sporing: linket peger ikke direkte på adressen');
// 1b · anførselstegn og tegn i adressen (Chef 30/12, MÅLT: energida.dk/a?x="y" gav et link, der endte på &quot)
const ét = (t) => { const r = byg(t); return [r.links, a(r.html), r.html]; };
let q = ét('energida.dk/a?x="y"');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://energida.dk/a?x=']) && !/&quot;?["<]|&quot(?!;)/.test(q[0][0]) && /<\/a>&quot;y&quot;/.test(q[2]), '1b · link med "…" i adressen: ' + JSON.stringify(q[0]));
q = ét('Se "www.succesfulddetaildrift.dk/intro" nu');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://www.succesfulddetaildrift.dk/intro']) && /&quot;<a [^>]+>www\.succesfulddetaildrift\.dk\/intro<\/a>&quot; nu/.test(q[2]), '1b · "…" om linket: ' + JSON.stringify(q[0]));
q = ét('Se »www.succesfulddetaildrift.dk/intro« nu');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://www.succesfulddetaildrift.dk/intro']) && /»<a [^>]+>www\.succesfulddetaildrift\.dk\/intro<\/a>« nu/.test(q[2]), '1b · »…« om linket: ' + JSON.stringify(q[0]));
q = ét('Se “www.succesfulddetaildrift.dk/intro”');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://www.succesfulddetaildrift.dk/intro']), '1b · “…” om linket: ' + JSON.stringify(q[0]));
q = ét('(se succesfulddetaildrift.dk/intro)');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://succesfulddetaildrift.dk/intro']) && /<\/a>\)$/.test(q[1].length ? q[2].match(/<div style="[^"]*">(.*?)<\/div>/)[1] : ''), '1b · (…) om linket: ' + JSON.stringify(q[0]));
q = ét('https://energida.dk/a?b=1&c=2.');
ok(JSON.stringify(q[0]) === JSON.stringify(['https://energida.dk/a?b=1&c=2']) && /href="https:\/\/b2b\.energida\.dk\/l\/k\/S\/T\/0">https:\/\/energida\.dk\/a\?b=1&amp;c=2<\/a>\./.test(q[2]), '1b · & i adressen: ' + JSON.stringify(q[0]));
q = ét('<b>energida.dk</b> & "x"');
ok(!/<b>|"x"/.test(q[2].replace(/<a href="[^"]+">/g, '')) && /&lt;b&gt;/.test(q[2]), '1b · tekst rundt om linket esc’es ikke');
const uden = K.bygMail({ tekst: 'energida.dk/a?x="y"', navn: '', gruppe: false, signatur: '', spor: null }).html;
ok(/<a href="https:\/\/energida\.dk\/a\?x=">/.test(uden) && !/&quot(?!;)/.test(uden), '1b · uden sporing: href ødelagt af anførselstegn');
// 2 · svar
const M = (fra, tid, ekstra) => Object.assign({ from: { emailAddress: { address: fra } }, receivedDateTime: tid, internetMessageId: '<x' + tid + '>', parentFolderId: 'INBOX', subject: 'SV: Prøve' }, ekstra || {});
const o = { email: 'kontakt@energida.dk', beskedId: '<sendt>', sendtAt: '2026-12-30T06:22:50Z', sendtMappe: 'SENT' };
const erSvar = typeof K.erSvar === 'function' ? K.erSvar : null;
ok(!!erSvar, '2 · krop.js har ingen erSvar (svar-læsningen tager den første mail fra adressen)');
if (erSvar) {
  ok(erSvar([M('kontakt@energida.dk', '2026-12-30T06:22:49Z', { internetMessageId: '<sendt>' }), M('kontakt@energida.dk', '2026-12-30T06:22:48Z', { internetMessageId: '<sendt>', parentFolderId: 'SENT' })], o) === null, '2 · den sendte mail tæller som svar, når Ida skriver til sig selv');
  ok(erSvar([M('kontakt@energida.dk', '2026-12-30T06:22:49Z')], o) === null, '2 · en mail før sendt_at tæller som svar');
  ok(erSvar([M('kontakt@energida.dk', '2026-12-30T06:30:00Z', { parentFolderId: 'SENT' })], o) === null, '2 · en mail i Sendt tæller som svar');
  ok(erSvar([M('kontakt@energida.dk', '2026-12-30T06:25:00Z', { subject: 'Automatisk svar: Prøve' }), M('kontakt@energida.dk', '2026-12-30T06:26:00Z', { subject: 'Automatic reply: Prøve' }), M('kontakt@energida.dk', '2026-12-30T06:27:00Z', { subject: 'Out of Office: x' })], o) === null, '2 · et autosvar tæller som svar');
  const s1 = erSvar([M('kontakt@energida.dk', '2026-12-30T06:22:49Z', { internetMessageId: '<sendt>' }), M('anden@example.invalid', '2026-12-30T06:30:00Z'), M('kontakt@energida.dk', '2026-12-30T07:40:00Z'), M('kontakt@energida.dk', '2026-12-30T06:38:52Z')], o);
  ok(s1 && s1.receivedDateTime === '2026-12-30T06:38:52Z', '2 · Idas rigtige svar til sig selv tæller ikke med sit eget, tidligste tidspunkt: ' + JSON.stringify(s1 && s1.receivedDateTime));
  const s2 = erSvar([M('kunde@example.invalid', '2026-12-30T08:00:00Z')], { ...o, email: 'Kunde@Example.invalid' });
  ok(s2 && s2.receivedDateTime === '2026-12-30T08:00:00Z', '2 · et svar fra en anden adresse (store bogstaver) tæller ikke');
}
// 2b · D1: kun https på Outlooks egne domæner
const oL = typeof K.outlookLink === 'function' ? K.outlookLink : () => 'mangler';
ok(oL('https://outlook.office365.com/owa/?ItemID=AAMk%2B1&exvsurl=1&viewmodel=ReadMessageItem').startsWith('https://outlook.office365.com/owa/') && oL('https://outlook.office.com/mail/x') !== '', '2b · et Outlook-link afvises');
ok(['http://outlook.office365.com/owa/', 'https://outlook.office365.com.ond.example/owa', 'https://ond@outlook.office.com/x', 'javascript:alert(1)', 'https://example.com/owa', '', null].every((u) => oL(u) === ''), '2b · et link uden for Outlook slipper igennem');
// 3 · index.ts
const ts = fs.readFileSync(path.join(MO, 'index.ts'), 'utf8');
const iLinks = ts.indexOf('const lk = await db.from("mail_spor").update({ links })'), iSend = ts.indexOf('const r = await fetch(G + "/sendMail"', ts.indexOf('for (const m of ud)'));
ok(iLinks > 0 && iSend > iLinks, '3 · links gemmes ikke, før mailen sendes');
ok(!/graph_besked_id: beskedId, links \}/.test(ts), '3 · links gemmes stadig først efter afsendelsen');
ok(/navn: "Ida", spores: true \}\];/.test(ts) && /bygMail\(\{ tekst, navn, gruppe: false, signatur: sig\.html, spor: null \}\)/.test(ts), '3 · »Kun mig« spores ikke, eller prøven til mig spores');
ok(/const fra = erSvar\(j\.value \|\| \[\], \{ email: r\.email, beskedId: r\.graph_besked_id, sendtAt: r\.sendt_at, sendtMappe \}\);/.test(ts), '3 · svar-læsningen bruger ikke erSvar');
const iA = ts.indexOf('if (krop.art === "aabn")'), iS = ts.indexOf('if (krop.art === "svar")'), gren = iA > 0 && iS > iA ? ts.slice(iA, iS) : '';
ok(gren && !/\.update\(|\.insert\(|\.delete\(|\.upsert\(|method: "POST"/.test(gren), '3 · »aabn« skriver noget eller findes ikke');
ok(/return svar\(\{ ok: true, link \}, 200\)/.test(gren) && !/subject:|emne|from:/.test(gren.slice(gren.indexOf('return svar({ ok: true'))), '3 · »aabn« sender mere end linket');
ok(/outlookLink\(fra\.webLink\)/.test(gren) && /erSvar\(/.test(gren) && /svaret_at/.test(gren), '3 · »aabn« bruger ikke erSvar og Outlook-tjekket på en række med svar');
ok(ts.indexOf('if (erAdmin !== true)') > 0 && ts.indexOf('if (erAdmin !== true)') < iA, '3 · »aabn« ligger før admin-tjekket');
// 4 · appen
const html = fs.readFileSync(path.join(ROD, 'index.html'), 'utf8'), fk = /function mailOutErHjemmeside\(u\) \{[^\n]*?\} \}/.exec(html);
const erH = fk ? new Function(fk[0] + '; return mailOutErHjemmeside;')() : () => false;
ok(erH('https://www.succesfulddetaildrift.dk/intro') && erH('https://energida.dk/x') && !erH('https://b2b.energida.dk/x') && !erH('https://example.com'), '4 · succesfulddetaildrift.dk tæller ikke som hjemmeside');
console.log(fejl.length ? 'MAILLINK FEJL: ' + fejl.length + ' af ' + n + '\n' + fejl.join('\n') : 'MAILLINK OK ' + n + ' tjek'); process.exit(fejl.length ? 1 : 0);
