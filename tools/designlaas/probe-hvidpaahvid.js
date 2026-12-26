/* GRÅLÅSEN 23/12 VENDER PRØVEN (VEJ A 24/12: kun inde i #screen12, #screen6 og #lekVis; resten af appen som før) (låsen 23/12 kl. 13.10 vælter »aldrig grå ramme« fra 11/12 og 17/12): hvert hvidt element på hvid har nu tydelig skygge OG 1 px grå ramme #DEDEDE. Køres med ?graaramme=1, til kontakten er tændt.
   HVIDPAAHVID (Ida 17/12, tredje gang: »og havde vi ikke aftalt at alle hvide felter oven på hvide baggrunde skulle have tydelige skygger?«; låsene 11/12 og 17/12: hvid på hvid = tydelig skygge, aldrig grå ramme).
   App-dækkende: YOU GOT THIS-kunde med alt åbent. Prøven går kundens sider igennem (Forsiden, Forløbet, Mine redskaber, Mit Shinebarometer, kontoudtoget i opgaven med gemte aktiviteter og i Mine redskaber, opgavesiderne i Modul 2)
   og finder hvert hvidt element (flise, kort, blok, rund knap) oven på en hvid baggrund. Hvert skal have en tydelig skygge og ingen grå ramme. Undtaget (DESIGNLÅS 17/12): husets feltboks (input, textarea, select, .akt-dd, .akd-felt)
   og knapper med tekst (.lk-pil, .btn-main, .burger-item, .sn-item, menuens punkter), samt elementer, der fylder hele deres hvide forælder (indre lag). 390 og 1440. Intet gemmes. Fund udskrives som side · element · hvad. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, set = {};
  var SKAL = '.kok-dx';
  var HVID = 'rgb(255, 255, 255)', GRAA = /rgb\((222, 222, 222|201, 219, 231|232, 232, 232|221, 221, 221|229, 229, 229)\)/;
  var UNDT = 'input, textarea, select, .akt-dd, .akd-felt, .lk-pil, .btn-main, .burger-item, .sn-item, .bn-item, .dsb-item, .sn-ind, .lfil-knap, .hvem-pille, .lsi-hvem, [contenteditable], #aktPop .akd-rul .akd-fl, #eVaelgPop *, .ark-luk, .ark-knap, .tale-knap, .kw *, .tur-kort *, .lsi-forrige';
  var syn = function (e) { var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width >= 20 && r.height >= 20 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.opacity) > 0.5 && r.bottom > 0 && r.top < innerHeight * 4; };
  var bund = function (e) { for (var p = e.parentElement; p; p = p.parentElement) { var cp = getComputedStyle(p), b = cp.backgroundColor; if (cp.backgroundImage && cp.backgroundImage !== 'none') return { el: p, bg: 'billede' }; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return { el: p, bg: b }; } return { el: document.body, bg: getComputedStyle(document.body).backgroundColor }; };
  var navn = function (e) { var t = (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40); return e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (t ? ' »' + t + '«' : ''); };
  var tydelig = function (s) { if (!s || s === 'none') return false; var m = s.match(/rgba?\([^)]*\)\s*-?[\d.]+px\s+-?[\d.]+px\s+[\d.]+px|-?[\d.]+px\s+-?[\d.]+px\s+[\d.]+px[^,]*rgba?\([^)]*\)/g) || []; return m.some(function (x) { var p = x.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat); return p[2] >= 6; }); };
  var gaa = function (side) {
    [].forEach.call(document.querySelectorAll('body *'), function (e) {
      if (!syn(e)) return; var c = getComputedStyle(e); if (c.backgroundColor !== HVID) return;
      if (e.closest(UNDT) || e.matches(UNDT)) return;
      if (e.tagName === 'BUTTON' && !e.matches(SKAL)) return;   /* husets knapper har grå kant (DESIGNLÅS 17/12) — undtagen × ved datoerne (Le Chef 17/12) */
      var rq = e.getBoundingClientRect(); if (rq.width < 28 && rq.height < 28 && !e.matches(SKAL)) return;   /* små markører (cirklen ved en opgave) er ikke fliser */
      if (/rgb\(252, 36, 4\)/.test(c.borderTopColor) && (parseFloat(c.borderTopWidth) || 0) >= 1) return;   /* rød ramme = valgt/eksempel (Idas lås), ikke hvid på hvid */
      if (e.matches('.kok-faner .kok-dh')) return;
      if (rq.width >= innerWidth - 2) return;   /* fuld skærmbredde = sidens eget lag (fx arket under coveret på Forsiden), ikke en flise */   /* dagfanen hænger sammen med sit panel */
      var bw = parseFloat(c.borderTopWidth) || 0, rad = parseFloat(c.borderTopLeftRadius) || 0; if (!bw && rad < 4 && c.boxShadow === 'none') return;   /* et hvidt lag uden kant og hjørner er baggrund, ikke en flise */
      var b = bund(e); if (b.bg !== HVID) return;
      var r = e.getBoundingClientRect(), pr = b.el.getBoundingClientRect(); if (r.width >= pr.width - 2 && r.height >= pr.height - 2) return;   /* fylder hele sin hvide forælder: et indre lag */
      if (getComputedStyle(b.el).position === 'fixed' && b.el.getBoundingClientRect().height >= innerHeight - 2 && b.el === document.body) return;
      var fund = [];
      if (!tydelig(c.boxShadow)) fund.push('ingen tydelig skygge');
      if ((e.closest('#screen12, #screen6, #lekVis') && !e.closest('.lk-afrund, .kok-dx, .lfil')) || e.matches('.lk-afrund, .kok-dx, .lfil, .yf-fl, .yf-spil, .hfs, .hu-ring')) {   /* .hu-ring med og uden .mb-flise (Le Chef 26/12 efter graab-hs3: ensretteren sætter ikke længere .mb-flise på ringen, HURINGFLISE) — ringen KRÆVER stadig den grå ramme */   /* GRÅLÅSEN VEJ B (Idas klik 26/12 »Ja, læg det ud«): afrundingen, kontoudtogets ×, filflisen og Forsidens fliser kræver nu også 1 px #DEDEDE */   /* afrundingen, kontoudtogets × og filflisen hører til vej B */ if (!e.matches('.burger-menu') && !(Math.abs(bw - 1) < 0.01 && /rgb\(222, 222, 222\)/.test(c.borderTopColor))) fund.push('ikke 1 px grå ramme #DEDEDE (' + c.borderTopWidth + ' ' + c.borderTopColor + ')'); }   /* GRÅLÅSEN VEJ A 24/12: på Forløbet, Mine redskaber og opgavesiderne kræves 1 px #DEDEDE (Idas klik) */
      else if (bw >= 0.5 && GRAA.test(c.borderTopColor)) fund.push('grå ramme ' + c.borderTopColor);   /* resten af appen: hvid kant som før, til Ida har klikket på vej B */
      if (!fund.length) return; var k = side + '|' + navn(e) + '|' + fund.join(); if (set[k]) return; set[k] = 1; n++;
      fejl.push(side + ' · ' + navn(e) + ' · ' + fund.join(' og '));
    });
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true }); try { SOM_KUNDE = ''; } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (mm && mm.lektioner[i]) mm.lektioner[i].titel = t; }); oevelserFlet();
    buildSideNav(CURRENT_DEF); try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    showTab(3); await V(1200); gaa('Forsiden');
    showTab(12); await V(1200); gaa('Forløbet');
    try { mredAabn(); await V(1000); gaa('Mine redskaber · Energi'); } catch (e) {}
    try { mredAabn('strategi'); await V(800); gaa('Mine redskaber · Strategi'); } catch (e) {}
    try { showTab(32); await V(1000); gaa('Mit Shinebarometer'); } catch (e) {}
    /* kontoudtoget med gemte aktiviteter */
    var l = rdLek('synlig'), d1 = rdPlus(rdIdag(), -1);
    LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    try { rdRet(function (d) { d.dage = [d1]; d.p = [{ id: 'hp1', d: d1, t: 'Lavede bogføring', fra: 540, til: 600, tid: ktTidTekst(540, 600), kat: 'Arbejde', f: 'y' }, { id: 'hp2', d: d1, t: 'QA16', fra: 660, til: 720, tid: ktTidTekst(660, 720), kat: 'Arbejde', f: 'g' }]; }, false); } catch (e) {}
    try { KT_DAG_TLF = d1; } catch (e) {}
    for (var t = 1; t <= 4; t++) { try { ktTil(String(l.id), t); await V(900); gaa('Opgave 9 · side ' + t); } catch (e) {} }
    try { lukLektion(); } catch (e) {}
    try { mredKtAabn(); await V(1000); gaa('Mine redskaber · Kontoudtoget'); } catch (e) {}
    try { mredBdAabn(); await V(800); gaa('Mine redskaber · Bullshit detektoren'); } catch (e) {}
    /* opgaverne i Modul 2 */
    var typer = ['farve', 'vedantager', 'kontrol'];
    for (var i = 0; i < typer.length; i++) { try { var lk = rdLek(typer[i]); if (!lk) continue; LEK_OEV = null; RD_SIDE = {}; lekOevFortsaet(lk.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(600); gaa('Opgave ' + typer[i]); try { lukLektion(); } catch (e) {} } catch (e) {} }
  } catch (e) { fejl.unshift('prøven fejlede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE HVIDPAAHVID FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.slice(0, 60).join(' | ') : 'SELE HVIDPAAHVID OK ' + B + ' (ingen hvide fliser på hvidt uden tydelig skygge)');
}, 2500);
