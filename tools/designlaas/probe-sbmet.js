/* SBMET (Idas klik 17/12 »Ja, ét svar alle steder«, via Le Chef): Rykker 1, Rykker 2 og Inkasso er det samme svar i opgaven til 3.2 (4-2), opgaven til 3.3 (4-3) og Mit Shinebarometer.
   Som kunde på 390 og 1440 med Idas spørgsmål fra basen. Intet går til basen (skrivningen er en attrap). Prøven kræver:
   G · tændt: barometeret viser kun det nyeste svar, aldrig »Tidligere svar«; det gamle ligger urørt i basen.
   0 · TÆNDT i koden (Idas klik 17/12); prøven slukker selv kontakten og ser, at slukket viser 3.3 sit eget svar som før.
   A · ret Rykker 1 i Mit Shinebarometer → feltet i 3.3 og i 3.2 viser rettelsen; »Gem ændringer« i 3.3 uden at røre feltet skriver intet nyt i 3.3 (det gamle svar ligger urørt).
   B · ret Rykker 2 i opgaven 3.3 → Mit Shinebarometer og feltet i 3.2 viser rettelsen; svaret i 3.2 er urørt.
   C · ret Inkasso i opgaven 3.2 → feltet i 3.3 og Mit Shinebarometer viser rettelsen; svaret i 3.3 er urørt.
   D · forskellige svar i 3.2 og 3.3: det nyeste gælder begge veje, og det andet ligger urørt.
   E · en usendt rettelse i 3.3 (kladden) står i feltet og overskrives ikke af det delte svar.
   F · intet andet svar i 3.2 og 3.3 er ændret; ingen kast. */
var DB = {"2-3": {"titel": "Shinebarometeret", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Byg dit Shinebarometer", "efter": "Dit Shinebarometer ligger nu i Mine redskaber.", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omwcka7t902yli", "spm": "Hvordan kan du mærke på dig selv, at du har masser af energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du taler til dig selv.", "side": ""}, {"id": "omwcka7t923oyk", "spm": "Hvordan tænker du, når du har masser af energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": "Overskud"}, {"id": "omwcka7t91guws", "spm": "Hvordan er du, når du har meget lidt energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du opfører dig over for andre.", "side": ""}, {"id": "oe11bc70cz98vi", "spm": "Hvordan tænker du, når du har meget lidt energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": ""}]}, "4-2": {"titel": "Rykker 1, 2 & Inkasso", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Hvad fortæller din krop dig?", "efter": "", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omxp0fptbs5y9y", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 1?", "besk": "Eksempler: Træthed om morgenen, din krop skriger på kaffe, muskelspændinger, du falder i søvn på sofaen, svært ved at koncentrere dig, øget trang til sukker."}, {"id": "omxp0fptbugg2u", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 2?", "besk": "Eksempler: Smerter, forkølelsessår, hudproblemer, hukommelsen svigter, kortere lunte, flere konflikter, små ting føles store, hovedpine, mavesmerter."}, {"id": "omxp0fptbbwyef", "spm": "Hvordan fortæller din krop dig at du har ramt Inkasso?", "besk": "Eksempler: Angst, svimmelhed, depression, sygdom, diskusprolaps."}]}, "4-3": {"titel": "Lær kroppens sprog", "popup": null, "art": "opgave", "ovelse": [{"id": "op6r13w67", "spm": "Hvilke signaler forbinder du med Rykker 1 - de første milde tegn på underskud?"}, {"id": "orrxyrqxt", "spm": "Hvilke signaler forbinder du med Rykker 2 - når underskuddet bliver tydeligere?"}, {"id": "o898l2i7p", "spm": "Har du oplevet Inkasso - en situation, hvor du ikke længere kunne fortsætte som før? Hvilke signaler kom inden?", "besk": "Hvis symptomer bliver ved, bliver værre eller bekymrer dig, skal du tale med en læge."}]}};
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); }, kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 90)); });
  var bar = function () { sbmAabn(); var w = document.getElementById('sbmWrap'); return w ? w.textContent.replace(/\s+/g, ' ') : ''; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.skemaSvarSkrivEn = async function () { return true; };   /* attrap: intet går til basen */
    window.kursusGem = async function () { return true; }; window.oevUdfoertGem = async function () { return true; };
    T(typeof SBMET_TAENDT !== 'undefined' && SBMET_TAENDT === true, '0: kontakten SBMET står ikke tændt (Idas klik »Ja, læg det ud« 17/12)'); SBMET_TAENDT = false;
    ['2-3', '4-2', '4-3'].forEach(function (id) { var l = KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); l.titel = DB[id].titel; l.popup = DB[id].popup; l.ovelse = JSON.parse(JSON.stringify(DB[id].ovelse)); });
    KURSUS_LEKTIONER.forEach(function (x) { if (/^(2|3|4)-/.test(x.id)) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; } });
    var lk = function (id) { return KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); }, l2 = lk('4-2'), l3 = lk('4-3');
    var fyld = function (l, p) { var s = {}; l.ovelse.forEach(function (q, i) { s[ovNoegle(l, i)] = p + i; }); return s; };
    var nul = function () { KURSUS_SVAR['4-2'] = fyld(l2, 'GEMT-32-'); KURSUS_SVAR['4-3'] = fyld(l3, 'GEMT-33-'); try { localStorage.removeItem(ovelseKladdeKey()); localStorage.removeItem(ovelseLsKey('beroert')); OVELSE_KLADDE = null; } catch (e) {} };
    var t2 = [0, 1, 2].map(function (k) { return sbmTrinIdx(l2, k); }), t3 = [0, 1, 2].map(function (k) { return sbmTrinIdx(l3, k); });
    T(t2.indexOf(-1) < 0 && t3.indexOf(-1) < 0, 'Rykker 1, Rykker 2 og Inkasso findes ikke i både 3.2 og 3.3');
    var luk = function () { try { lukOvelse(); } catch (e) {} try { OVELSE = null; } catch (e) {} };
    var felt = function (i) { return document.querySelector('#lekOvFlise textarea[data-ovi="' + i + '"]') || document.getElementById('ovelseSvar'); };
    var aaben = async function (id, i) { luk(); startOvelse(id); OVELSE.i = i; renderOvelse(); await V(300); return felt(i); };
    var vis = async function (id, i) { var f = await aaben(id, i); var x = f ? f.value : '(intet felt)'; luk(); return x; };
    var ret = async function (id, i, tekst) { var f = await aaben(id, i); if (!f) { T(false, 'feltet i ' + id + ' findes ikke'); return; } f.value = tekst; f.dispatchEvent(new Event('input', { bubbles: true })); try { ovelseGem(); } catch (e) { fejl.push('Gem fejlede i ' + id + ' (' + e.message + ')'); } await V(600); luk(); await V(200); };
    var gem = function (id, i) { return String((KURSUS_SVAR[id] || {})[ovNoegle(lk(id), i)] || ''); };
    /* 0 · slukket */
    nul(); bar(); sbmRetAabn(SBM_RYK_LEK, [t2[0]]); await V(200); var f0 = document.getElementById('sbmFelt' + t2[0]); if (f0) { f0.value = 'SLUKKET-R1'; await sbmRetGem(); await V(300); }
    T(await vis('4-3', t3[0]) === 'GEMT-33-' + t3[0], '0: slukket viser 3.3 ikke sit eget svar som før');
    SBMET_TAENDT = true;
    /* A */
    nul(); bar(); sbmRetAabn(SBM_RYK_LEK, [t2[0]]); await V(200); var fa = document.getElementById('sbmFelt' + t2[0]);
    if (fa) { fa.value = 'BAROMETER-R1'; await sbmRetGem(); await V(300); } else T(false, 'A: Ret åbner ikke Rykker 1 i Mit Shinebarometer');
    var a3 = await vis('4-3', t3[0]), a2 = await vis('4-2', t2[0]);
    T(a3 === 'BAROMETER-R1', 'A: feltet i 3.3 viser »' + a3 + '« efter rettelsen i Mit Shinebarometer (skal være rettelsen)');
    T(a2 === 'BAROMETER-R1', 'A: feltet i 3.2 viser »' + a2 + '«');
    var fA = await aaben('4-3', t3[0]); try { ovelseGem(); } catch (e) {} await V(600); luk();
    T(gem('4-3', t3[0]) === 'GEMT-33-' + t3[0], 'A: »Gem ændringer« i 3.3 uden rettelse skrev over det gamle svar (' + gem('4-3', t3[0]) + ')');
    T((OVELSE_KLADDE = null, (ovelseKladdeHent()['4-3'] || {})[ovNoegle(l3, t3[0])] !== 'BAROMETER-R1'), 'A: det delte svar blev lagt i 3.3\'s kladde');
    /* B */
    await ret('4-3', t3[1], 'OPGAVE33-R2');
    T(bar().indexOf('OPGAVE33-R2') >= 0, 'B: Mit Shinebarometer viser ikke rettelsen fra 3.3');
    var b2 = await vis('4-2', t2[1]); T(b2 === 'OPGAVE33-R2', 'B: feltet i 3.2 viser »' + b2 + '« efter rettelsen i 3.3');
    T(gem('4-2', t2[1]) === 'GEMT-32-' + t2[1], 'B: svaret i 3.2 blev skrevet om (' + gem('4-2', t2[1]) + ')');
    T(gem('4-3', t3[1]) === 'OPGAVE33-R2', 'B: rettelsen i 3.3 blev ikke gemt i 3.3');
    /* C */
    await ret('4-2', t2[2], 'OPGAVE32-INK');
    var c3 = await vis('4-3', t3[2]); T(c3 === 'OPGAVE32-INK', 'C: feltet i 3.3 viser »' + c3 + '« efter rettelsen i 3.2');
    T(bar().indexOf('OPGAVE32-INK') >= 0, 'C: Mit Shinebarometer viser ikke rettelsen fra 3.2');
    T(gem('4-3', t3[2]) === 'GEMT-33-' + t3[2], 'C: svaret i 3.3 blev skrevet om (' + gem('4-3', t3[2]) + ')');
    /* D · det nyeste gælder begge veje */
    nul(); var stp = function (id, i, txt, t) { var s = KURSUS_SVAR[id], k = ovNoegle(lk(id), i), m = rdJson(s._tid); m[k] = { t: t, h: sbmHash(txt) }; s[k] = txt; s._tid = JSON.stringify(m); };
    stp('4-2', t2[0], 'NYEST-32', '2026-12-17T10:00:00.000Z'); stp('4-3', t3[0], 'AELDRE-33', '2026-12-16T10:00:00.000Z');
    var d3 = await vis('4-3', t3[0]), d2 = await vis('4-2', t2[0]); T(d3 === 'NYEST-32' && d2 === 'NYEST-32', 'D: det nyeste (3.2) gælder ikke begge steder (3.3 »' + d3 + '«, 3.2 »' + d2 + '«)');
    stp('4-3', t3[0], 'NYEST-33', '2026-12-17T11:00:00.000Z');
    d3 = await vis('4-3', t3[0]); d2 = await vis('4-2', t2[0]); T(d3 === 'NYEST-33' && d2 === 'NYEST-33', 'D: det nyeste (3.3) gælder ikke begge steder (3.3 »' + d3 + '«, 3.2 »' + d2 + '«)');
    T(gem('4-2', t2[0]) === 'NYEST-32', 'D: det ældre svar i 3.2 er ikke urørt');
    var fD = await aaben('4-2', t2[0]); try { ovelseGem(); } catch (e) {} await V(600); luk(); T(gem('4-2', t2[0]) === 'NYEST-32', 'D: »Gem ændringer« i 3.2 uden rettelse skrev det nyeste svar over det gamle');
    /* G · ét svar også i barometeret (Le Chef for Ida 17/12): »Tidligere svar« vises ikke, når SBMET er tændt; det gamle svar ligger urørt i basen */
    var g1 = bar(); T(g1.indexOf('Tidligere svar') < 0, 'G: Mit Shinebarometer viser stadig »Tidligere svar«'); T(g1.indexOf('NYEST-33') >= 0 && g1.indexOf('NYEST-32') < 0, 'G: barometeret viser ikke kun det nyeste svar');
    T(gem('4-2', t2[0]) === 'NYEST-32', 'G: det gamle svar i 3.2 er ikke urørt i basen');
    SBMET_TAENDT = false; T(bar().indexOf('Tidligere svar') >= 0, 'G: slukket viser barometeret ikke længere »Tidligere svar« som før'); SBMET_TAENDT = true;
    /* E · usendt rettelse i kladden */
    nul(); stp('4-2', t2[1], 'DELT-R2', '2026-12-17T12:00:00.000Z'); var kl = {}; kl['4-3'] = {}; kl['4-3'][ovNoegle(l3, t3[1])] = 'KLADDE-33-R2'; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(kl)); OVELSE_KLADDE = null;
    var e3 = await vis('4-3', t3[1]); T(e3 === 'KLADDE-33-R2', 'E: kundens usendte rettelse i 3.3 blev overskrevet af det delte svar (»' + e3 + '«)');
    /* F */
    nul(); bar(); sbmRetAabn(SBM_RYK_LEK, [t2[0]]); await V(200); var fF = document.getElementById('sbmFelt' + t2[0]); if (fF) { fF.value = 'F-R1'; await sbmRetGem(); await V(300); }
    for (var q = 0; q < l3.ovelse.length; q++) { await vis('4-3', q); }
    l3.ovelse.forEach(function (x, i) { T(gem('4-3', i) === 'GEMT-33-' + i, 'F: svar ' + i + ' i 3.3 er ændret (' + gem('4-3', i) + ')'); });
    l2.ovelse.forEach(function (x, i) { if (i === t2[0]) return; T(gem('4-2', i) === 'GEMT-32-' + i, 'F: svar ' + i + ' i 3.2 er ændret'); });
    SBMET_TAENDT = true;
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { localStorage.removeItem(ovelseKladdeKey()); localStorage.removeItem(ovelseLsKey('beroert')); OVELSE_KLADDE = null; } catch (e) {}
  T(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE SBMET FEJL ' + W + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE SBMET OK ' + W + ' (' + n + ' tjek)');
})();
