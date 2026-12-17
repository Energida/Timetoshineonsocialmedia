var DB = {"2-3": {"titel": "Shinebarometeret", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Byg dit Shinebarometer", "efter": "Dit Shinebarometer ligger nu i Mine redskaber.", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omwcka7t902yli", "spm": "Hvordan kan du mærke på dig selv, at du har masser af energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du taler til dig selv.", "side": ""}, {"id": "omwcka7t923oyk", "spm": "Hvordan tænker du, når du har masser af energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": "Overskud"}, {"id": "omwcka7t91guws", "spm": "Hvordan er du, når du har meget lidt energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du opfører dig over for andre.", "side": ""}, {"id": "oe11bc70cz98vi", "spm": "Hvordan tænker du, når du har meget lidt energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": ""}]}, "4-2": {"titel": "Rykker 1, 2 & Inkasso", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Hvad fortæller din krop dig?", "efter": "", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omxp0fptbs5y9y", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 1?", "besk": "Eksempler: Træthed om morgenen, din krop skriger på kaffe, muskelspændinger, du falder i søvn på sofaen, svært ved at koncentrere dig, øget trang til sukker."}, {"id": "omxp0fptbugg2u", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 2?", "besk": "Eksempler: Smerter, forkølelsessår, hudproblemer, hukommelsen svigter, kortere lunte, flere konflikter, små ting føles store, hovedpine, mavesmerter."}, {"id": "omxp0fptbbwyef", "spm": "Hvordan fortæller din krop dig at du har ramt Inkasso?", "besk": "Eksempler: Angst, svimmelhed, depression, sygdom, diskusprolaps."}]}, "4-3": {"titel": "Lær kroppens sprog", "popup": null, "art": "opgave", "ovelse": [{"id": "op6r13w67", "spm": "Hvilke signaler forbinder du med Rykker 1 - de første milde tegn på underskud?"}, {"id": "orrxyrqxt", "spm": "Hvilke signaler forbinder du med Rykker 2 - når underskuddet bliver tydeligere?"}, {"id": "o898l2i7p", "spm": "Har du oplevet Inkasso - en situation, hvor du ikke længere kunne fortsætte som før? Hvilke signaler kom inden?", "besk": "Hvis symptomer bliver ved, bliver værre eller bekymrer dig, skal du tale med en læge."}]}};
/* SBMSYNK (Ida 17/12 via Le Chef: »sørg for, at det synkroniserer med opgaverne. Så hvis en kunde går ind i mine redskaber og retter til derinde, så er det vigtigt, at det bliver synkroniseret med opgaven på lektionen også«).
   Én kilde til svaret (kundens svar i lektion_svar_<lektion>): som kunde på 390 og 1440, med en kladde på enheden fra et tidligere besøg i opgaven (som hos en rigtig kunde).
   A · ret Overskud i Mit Shinebarometer → åbn opgaven 1.3 → feltet har rettelsen (ikke den gamle kladde).
   B · ret Rykker 1 i Mit Shinebarometer → åbn opgaven 3.2 → feltet har rettelsen.
   C · ret i opgaven 1.3 og tryk »Gem ændringer« → Mit Shinebarometer viser rettelsen.
   D · intet svar går tabt: de andre svar i 1.3 og 3.2 og svaret i 3.3 er urørte. Intet går til basen (skrivningen er en attrap). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var bar = function () { sbmAabn(); var w = document.getElementById('sbmWrap'); return w ? w.textContent.replace(/\s+/g, ' ') : ''; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.skemaSvarSkrivEn = async function () { return true; };   /* attrap: intet går til basen */
    window.kursusGem = async function () { return true; }; window.oevUdfoertGem = async function () { return true; };
    ['2-3', '4-2', '4-3'].forEach(function (id) { var l = KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); l.titel = DB[id].titel; l.popup = DB[id].popup; l.ovelse = JSON.parse(JSON.stringify(DB[id].ovelse)); });
    KURSUS_LEKTIONER.forEach(function (x) { if (/^(2|3|4)-/.test(x.id)) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; } });
    var lk = function (id) { return KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); }, l1 = lk('2-3'), l2 = lk('4-2'), l3 = lk('4-3');
    var fyld = function (l, p) { var s = {}; l.ovelse.forEach(function (q, i) { s[ovNoegle(l, i)] = p + i; }); return s; };
    KURSUS_SVAR['2-3'] = fyld(l1, 'GEMT-13-'); KURSUS_SVAR['4-2'] = fyld(l2, 'GEMT-32-'); KURSUS_SVAR['4-3'] = fyld(l3, 'GEMT-33-');
    /* kladden fra et tidligere besøg i opgaverne (samme tekst som det gemte) */
    var kl = {}; kl['2-3'] = fyld(l1, 'GEMT-13-'); kl['4-2'] = fyld(l2, 'GEMT-32-');
    try { localStorage.setItem(ovelseKladdeKey(), JSON.stringify(kl)); OVELSE_KLADDE = null; } catch (e) { fejl.push('kladden kunne ikke lægges (' + e.message + ')'); }
    var i13 = 0, k13 = ovNoegle(l1, i13), iR1 = sbmTrinIdx(l2, 0), kR1 = ovNoegle(l2, iR1);
    var opgFelt = function (id, i) { startOvelse(id); return OVELSE && OVELSE.svar ? String(OVELSE.svar[ovNoegle(lk(id), i)] || '') : '(ingen opgave)'; };
    var luk = function () { try { lukOvelse(); } catch (e) {} try { OVELSE = null; } catch (e) {} };
    /* A */
    bar(); sbmRetAabn('2-3', [i13]); await V(200); var f = document.getElementById('sbmFelt' + i13); T(!!f, 'A: Ret åbner ikke feltet i Mit Shinebarometer');
    if (f) { f.value = 'RETTET-I-REDSKABET-13'; await sbmRetGem(); await V(300); }
    T(bar().indexOf('RETTET-I-REDSKABET-13') >= 0, 'A: Mit Shinebarometer viser ikke rettelsen');
    var a = opgFelt('2-3', i13); T(a === 'RETTET-I-REDSKABET-13', 'A: opgaven 1.3 viser »' + a + '« efter rettelsen i Mit Shinebarometer (skal være rettelsen)'); luk(); await V(200);
    /* B */
    bar(); T(iR1 >= 0, 'B: Rykker 1 findes ikke i 3.2'); sbmRetAabn(SBM_RYK_LEK, [iR1]); await V(200); var f2 = document.getElementById('sbmFelt' + iR1);
    if (f2) { f2.value = 'RETTET-I-REDSKABET-R1'; await sbmRetGem(); await V(300); } else T(false, 'B: Ret åbner ikke Rykker 1');
    T(bar().indexOf('RETTET-I-REDSKABET-R1') >= 0, 'B: Mit Shinebarometer viser ikke Rykker 1-rettelsen');
    var b = opgFelt('4-2', iR1); T(b === 'RETTET-I-REDSKABET-R1', 'B: opgaven 3.2 viser »' + b + '« efter rettelsen i Mit Shinebarometer'); luk(); await V(200);
    /* C */
    var i13b = 1, k13b = ovNoegle(l1, i13b); startOvelse('2-3'); OVELSE.i = i13b; renderOvelse(); await V(400);
    var ta = document.getElementById('ovelseSvar') || document.querySelector('#lekOvFlise textarea[data-ovi="' + i13b + '"]') || document.querySelector('#ideBody textarea');
    T(!!ta, 'C: opgavens felt findes ikke'); if (ta) { ta.value = 'RETTET-I-OPGAVEN-13'; ta.dispatchEvent(new Event('input', { bubbles: true })); try { ovelseGem(); } catch (e) { fejl.push('C: Gem ændringer fejlede (' + e.message + ')'); } await V(600); }
    luk(); await V(300);
    T(bar().indexOf('RETTET-I-OPGAVEN-13') >= 0, 'C: Mit Shinebarometer viser ikke rettelsen fra opgaven 1.3 efter »Gem ændringer«');
    T(opgFelt('2-3', i13b) === 'RETTET-I-OPGAVEN-13', 'C: opgaven 1.3 viser ikke sin egen rettelse igen'); luk();
    /* D */
    l1.ovelse.forEach(function (q, i) { if (i === i13 || i === i13b) return; T(KURSUS_SVAR['2-3'][ovNoegle(l1, i)] === 'GEMT-13-' + i, 'D: svar ' + i + ' i 1.3 er ændret'); });
    l2.ovelse.forEach(function (q, i) { if (i === iR1) return; T(KURSUS_SVAR['4-2'][ovNoegle(l2, i)] === 'GEMT-32-' + i, 'D: svar ' + i + ' i 3.2 er ændret'); });
    l3.ovelse.forEach(function (q, i) { T(KURSUS_SVAR['4-3'][ovNoegle(l3, i)] === 'GEMT-33-' + i, 'D: svar ' + i + ' i 3.3 er ændret'); });
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {}
  console.log(fejl.length ? 'SELE SBMSYNK FEJL ' + W + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE SBMSYNK OK ' + W + ' (' + n + ' tjek)');
})();
