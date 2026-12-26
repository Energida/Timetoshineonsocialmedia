var DB = {"2-3": {"titel": "Shinebarometeret", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Byg dit Shinebarometer", "efter": "Dit Shinebarometer ligger nu i Mine redskaber.", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omwcka7t902yli", "spm": "Hvordan kan du mærke på dig selv, at du har masser af energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du taler til dig selv.", "side": ""}, {"id": "omwcka7t923oyk", "spm": "Hvordan tænker du, når du har masser af energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": "Overskud"}, {"id": "omwcka7t91guws", "spm": "Hvordan er du, når du har meget lidt energi?", "besk": "Hvad tager du på af tøj? Hvad spiser du? Hvem har du lyst til at være sammen med, og hvad har du lyst til at lave? Tænk også over, hvordan du opfører dig over for andre.", "side": ""}, {"id": "oe11bc70cz98vi", "spm": "Hvordan tænker du, når du har meget lidt energi?", "besk": "Hvad tænker du om dig selv? Hvor meget fylder det, hvad andre tænker om dig? Og har du let ved at træffe beslutninger, eller tænker du meget over tingene?", "side": ""}]}, "4-2": {"titel": "Rykker 1, 2 & Inkasso", "popup": {"fb": {"ph": "Del meget gerne, hvad du synes var godt, og hvad der kunne være bedre.", "fra": false, "spm": "Hvordan var lektionen?"}, "fra": false, "oev": {"navn": "Hvad fortæller din krop dig?", "efter": "", "slut_gemt": "", "slut_titel": ""}, "knap": "Videre til næste", "tekst": "", "titel": "Godt gået"}, "art": "opgave", "ovelse": [{"id": "omxp0fptbs5y9y", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 1?", "besk": "Eksempler: Træthed om morgenen, din krop skriger på kaffe, muskelspændinger, du falder i søvn på sofaen, svært ved at koncentrere dig, øget trang til sukker."}, {"id": "omxp0fptbugg2u", "spm": "Hvilke signaler genkender du fra din krop ved Rykker 2?", "besk": "Eksempler: Smerter, forkølelsessår, hudproblemer, hukommelsen svigter, kortere lunte, flere konflikter, små ting føles store, hovedpine, mavesmerter."}, {"id": "omxp0fptbbwyef", "spm": "Hvordan fortæller din krop dig at du har ramt Inkasso?", "besk": "Eksempler: Angst, svimmelhed, depression, sygdom, diskusprolaps."}]}, "4-3": {"titel": "Lær kroppens sprog", "popup": null, "art": "opgave", "ovelse": [{"id": "op6r13w67", "spm": "Hvilke signaler forbinder du med Rykker 1 - de første milde tegn på underskud?"}, {"id": "orrxyrqxt", "spm": "Hvilke signaler forbinder du med Rykker 2 - når underskuddet bliver tydeligere?"}, {"id": "o898l2i7p", "spm": "Har du oplevet Inkasso - en situation, hvor du ikke længere kunne fortsætte som før? Hvilke signaler kom inden?", "besk": "Hvis symptomer bliver ved, bliver værre eller bekymrer dig, skal du tale med en læge."}]}};
/* SBMDESIGN (Ida 17/12 via Le Chef: »rykker 1, 2 og inkasso selvfølgelig har samme design som overskud og underskud med de røde. Og der mangler også hvide baggrundsfliser og tydelige skygger på hver enkelt del af Shine-barometeret her.« · »din krop i stedet for hedde kroppens signaler«).
   Bygget slukket bag SBM_DESIGN2. Slukket: appen er uændret. Tændt, som kunde på 390 og 1440 med svar i 1.3, 3.2 og 3.3:
   A · fem dele (Overskud, Underskud, Rykker 1, Rykker 2, Inkasso), hver en hvid flise med skygge og uden grå ramme.
   B · alle fem har bjælken med det røde symbol (samme design).
   C · ingen versaler; overskrifterne er »Din adfærd« og »Kroppens signaler«; »Din krop« står ingen steder.
   D · intet over kanten; hver del kan rettes (blyant), og en del uden svar står låst. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.skemaSvarSkrivEn = async function () { return true; }; window.kursusGem = async function () { return true; };
    ['2-3', '4-2', '4-3'].forEach(function (id) { var l = KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); l.titel = DB[id].titel; l.popup = DB[id].popup; l.ovelse = JSON.parse(JSON.stringify(DB[id].ovelse)); });
    KURSUS_LEKTIONER.forEach(function (x) { if (/^(2|3|4)-/.test(x.id)) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; } });
    var lk = function (id) { return KURSUS_LEKTIONER.find(function (x) { return x.id === id; }); }, l1 = lk('2-3'), l2 = lk('4-2'), l3 = lk('4-3');
    var fyld = function (l, p) { var s = {}; l.ovelse.forEach(function (q, i) { s[ovNoegle(l, i)] = p + i + ' med en lidt længere linje, så den skal brydes på telefonen uden at gå over kanten'; }); return s; };
    KURSUS_SVAR['2-3'] = fyld(l1, 'Svar 1.3 nr. '); KURSUS_SVAR['4-2'] = fyld(l2, 'Svar 3.2 nr. '); KURSUS_SVAR['4-3'] = fyld(l3, 'Svar 3.3 nr. ');
    try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {}
    var w = function () { return document.getElementById('sbmWrap'); };
    /* TÆNDT efter Idas »Ja, læg det ud« 17/12: kunden ser det nye design uden at prøven tænder noget */
    T(typeof SBM_DESIGN2 !== 'undefined' && SBM_DESIGN2 === true, 'kontakten SBM_DESIGN2 findes ikke eller står ikke tændt (Ida sagde ja 17/12)');
    sbmAabn(); await V(500); T(!!(w() && w().querySelector('.sbm3')), 'tændt: kunden ser ikke det nye Mit Shinebarometer');
    var tegn = function () { SBM_DESIGN2 = true; sbmAabn(); return V(600); };
    var tjek = async function (navn, forv) {
      await tegn(); var s = w() && w().querySelector('.sbm3');
      T(!!s, navn + ': tændt viser ikke det nye barometer'); if (!s) return;
      var dele = Array.prototype.slice.call(s.querySelectorAll(':scope > .sbm2-adf > .sbm2-afsnit'));
      T(dele.length === 5, navn + ': ' + dele.length + ' dele (skal være 5)');
      var navne = dele.map(function (d) { var b = d.querySelector('.sbm2-bn'); return b ? b.textContent.trim() : '?'; });
      T(navne.join('|') === 'Overskud|Underskud|Rykker 1|Rykker 2|Inkasso', navn + ': delene er ' + navne.join(', '));
      dele.forEach(function (d, k) {
        var cs = getComputedStyle(d), nv = navne[k];
        T(cs.backgroundColor === 'rgb(255, 255, 255)', navn + ': ' + nv + ' står ikke på hvid flise');
        T(cs.boxShadow && cs.boxShadow !== 'none', navn + ': ' + nv + ' har ingen skygge');
        T(parseFloat(cs.borderTopWidth) === 1 && cs.borderTopColor === 'rgb(222, 222, 222)', navn + ': ' + nv + ' har ikke 1 px grå ramme #DEDEDE (' + cs.borderTopWidth + ' ' + cs.borderTopColor + ') — GRÅLÅSEN VEJ B, Idas klik 26/12 »Ja, læg det ud«; vælter »uden grå ramme« 17/12 for Shinebarometerets dele');
        var sym = d.querySelector('.sbm2-bjaelke .sbm2-sym');
        T(!!sym && getComputedStyle(sym).color === 'rgb(252, 36, 4)' || forv[k] === 'laast', navn + ': ' + nv + ' har ikke det røde symbol i bjælken');
        var r = d.getBoundingClientRect(); T(r.right <= innerWidth + 0.5 && r.left >= -0.5, navn + ': ' + nv + ' går over skærmkanten');
        if (forv[k] === 'laast') T(!!d.querySelector('.sbm-ls') && !d.querySelector('.sbm2-ik'), navn + ': ' + nv + ' står ikke låst');
        else T(!!d.querySelector('.sbm2-ik'), navn + ': ' + nv + ' har ingen blyant');
      });
      var hd = Array.prototype.slice.call(s.querySelectorAll(':scope > h2')).map(function (h) { return h.textContent.trim(); });
      T(hd.join('|') === 'Din adfærd|Kroppens signaler', navn + ': overskrifterne er ' + hd.join(', '));
      T(!/Din krop\b/.test(s.textContent), navn + ': »Din krop« står stadig');
      Array.prototype.slice.call(s.querySelectorAll('*')).forEach(function (e) { if (getComputedStyle(e).textTransform === 'uppercase' && e.textContent.trim()) T(false, navn + ': versaler i »' + e.textContent.trim().slice(0, 30) + '«'); });
      T(document.documentElement.scrollWidth <= innerWidth + 1, navn + ': siden ruller vandret');
    };
    await tjek('alle svar', ['', '', '', '', '']);
    var kun = {}; kun[ovNoegle(l2, sbmTrinIdx(l2, 0))] = KURSUS_SVAR['4-2'][ovNoegle(l2, sbmTrinIdx(l2, 0))]; KURSUS_SVAR['4-2'] = kun; delete KURSUS_SVAR['4-3'];
    await tjek('kun Rykker 1', ['', '', '', 'laast', 'laast']);
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE SBMDESIGN FEJL ' + W + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE SBMDESIGN OK ' + W + ' (' + n + ' tjek)');
})();
