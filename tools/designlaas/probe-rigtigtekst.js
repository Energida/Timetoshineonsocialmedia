/* RIGTIGTEKST — IDAS RIGTIGE TEKSTER INDEN FOR FLISEN (Ida 14/12 ca. 20.12: »selvom det skal gå hurtigt skal vi jo ikke bygge med røven«; fejlen: »GOD FORNØJELSE!« stod uden for den hvide flise oven i knapperne,
   afsnittene havde store huller, og vejledningen ved skemaet rullede). Prøvefladens korte tekster skjulte fejlen: denne prøve lægger et ØJEBLIKSBILLEDE af Idas tekster fra basen ind
   (lektion_oevelser 3-3 og 3-4, læst 14/12 kl. ca. 20.30 — opdateres, når hun retter i Studio) og måler kundens 2.3-beskrivelse, 2.3-skemaet og 2.4-beskrivelsen:
   1) ingen synlig tekst stikker ud af opgaveflisen (#lekOevPlads) eller står oven i knaprækken, 2) flisen ruller ikke (scrollHeight ≤ clientHeight + 2), 3) ingen tom <p> og ingen to linjeskift i træk i Idas tekst (ét afsnitsmellemrum),
   4) ingen vandret rul. Skemaets eget rullefelt (.kok-kal) er undtaget fra 1). Faldt på 3680 (1440: 15 px under flisen; 1024: over knapperne; vejledningen ruller 184 px), består med rettelsen. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var IDA = {"3-3": [{"id": "kontoudtog_synlig", "spm": "Hvad brugte du tiden på?", "besk": "", "type": "synlig", "ret_ind": "Du skal nu lave dit eget kontoudtog over dit synlige energiforbrug, altså det, du har brugt din tid på.\n\n\nNår du har lavet opgaven, kan du se, hvordan din tid rent faktisk fordeler sig, og om det stemmer overens med det, du troede. Det giver dig et konkret udgangspunkt at arbejde ud fra i resten af forløbet.\n\n\nKig tilbage på de seneste dage, og vælg 3 dage, du vil bruge til dit kontoudtog. Skriv ind, hvad du brugte tiden på fra morgen til aften, også det, der ikke stod i din kalender. Cirkatider er helt fine.\n\n\nHvis det er svært at huske tilbage, kan du i stedet bruge de næste 3 dage og udfylde skemaet hver aften.\n\n\nPå næste side kan du se et eksempel, før du udfylder dit eget skema.\n\n\nGOD FORNØJELSE!", "ret_spm": "Hvad brugte du tiden på?", "ret_brug": "Tilføj en dag: Tryk på »Tilføj dag«, og vælg datoen.\n\n\nOpret en aktivitet: Tryk på et tidspunkt i skemaet. Vælg først en kategori og derefter en aktivitet. Vælg ›Opret ny aktivitet‹ nederst på listen, hvis du vil tilføje din egen. Tryk på ›Tilføj‹ for at gemme.\n\n\nÆndr tiden: Træk i aktivitetens øverste eller nederste kant. Træk i midten for at flytte den.\n\n\nSlet en aktivitet: Tryk på den, og tryk på »Slet aktivitet«.\n\n\nFjern en dag: Tryk på × ved datoen."}], "3-4": [{"id": "kontoudtog_farver", "spm": "Hvordan påvirkede aktiviteterne din energi?", "besk": "", "type": "farve", "ret_ind": "Giv aktiviteterne på dit eksisterende kontoudtog en farve.\nRød: Aktiviteten drænede dig for energi.\nGul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.\nGrøn: Aktiviteten gav dig energi.\n\nTag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben.", "ret_spm": "Hvordan påvirkede aktiviteterne din energi?"}]};
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05; };
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var maal = function (navn) {
    var f = document.getElementById('lekOevPlads'); if (!syn(f)) { tjek(false, navn + ': ingen opgaveflise'); return; }
    var fr = f.getBoundingClientRect(), kn = [].filter.call(document.querySelectorAll('#lekMain .lk-oev-kn button, #lekMain .lk-oev-kn .lk-pil'), syn).map(function (b) { return { b: b, r: b.getBoundingClientRect() }; });
    tjek(f.scrollHeight <= f.clientHeight + 2, navn + ': flisen ruller ' + (f.scrollHeight - f.clientHeight) + ' px');
    var tw = document.createTreeWalker(f, NodeFilter.SHOW_TEXT), t;
    while ((t = tw.nextNode())) { var s = t.textContent.trim(); if (!s || !syn(t.parentElement)) continue; var rg = document.createRange(); rg.selectNodeContents(t);
      [].forEach.call(rg.getClientRects(), function (r) { if (r.width < 1 || r.height < 1) return;
        if (!t.parentElement.closest('.kok-kal')) tjek(r.bottom <= fr.bottom + 1 && r.top >= fr.top - 1, navn + ': »' + s.slice(0, 30) + '« står ' + Math.round(r.bottom - fr.bottom) + ' px under flisens bund');
        kn.forEach(function (k) { if (k.b.contains(t)) return; tjek(!(r.left < k.r.right - 1 && r.right > k.r.left + 1 && r.top < k.r.bottom - 1 && r.bottom > k.r.top + 1), navn + ': »' + s.slice(0, 30) + '« står oven i knappen »' + k.b.textContent.trim().slice(0, 20) + '«'); }); }); }
    [].forEach.call(f.querySelectorAll('*'), function (e) { var c = getComputedStyle(e); if (e.closest('.kok-kal') || !syn(e)) return; if (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2) tjek(false, navn + ': »' + (e.className || e.tagName) + '« ruller ' + (e.scrollHeight - e.clientHeight) + ' px'); });
    [].forEach.call(f.querySelectorAll('.kt-ind-ida'), function (e) { tjek(!/\n\s*\n/.test(e.innerText.replace(/\n\n(?!\n)/g, '\u0001')), navn + ': Idas tekst har mere end ét afsnitsmellemrum'); [].forEach.call(e.querySelectorAll('p'), function (p) { tjek(p.textContent.trim() !== '', navn + ': tom <p> i Idas tekst'); var q = p.nextElementSibling; if (q && q.tagName === 'P') { var mel = q.getBoundingClientRect().top - p.getBoundingClientRect().bottom; tjek(mel >= 6 && mel <= 24, navn + ': afsnitsmellemrummet i Idas tekst er ' + Math.round(mel) + ' px (skal være ét normalt afsnit, 6–24)'); } }); });
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, navn + ': vandret rul ' + document.documentElement.scrollWidth + ' px');
  };
  try {
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    KURSUS_MODULER.forEach(function (mx) { (mx.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    Object.keys(IDA).forEach(function (k) { var ny = function () { return JSON.parse(JSON.stringify(IDA[k] || [])).map(ovNorm).filter(Boolean); }, l = ny(), ty = l[0] && l[0].type, id = ty ? rdLekId(ty) : ''; OEVELSER_DB[k] = l; if (id && id !== k) OEVELSER_DB[id] = ny(); });   /* basens id (3-3, 3-4) og den lektion, prøvefladen viser typen i */
    oevelserFlet(); if (!rdLek('synlig')) fejl.push('Idas 2.3-tekst fandt ingen lektion'); if (!rdLek('farve')) fejl.push('Idas 2.4-tekst fandt ingen lektion');
    var l3 = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l3.id); await V(900); var r = document.querySelector('.lk-oev-kn .lk-pil.roed'); if (r) r.click(); await V(900);
    maal('2.3 beskrivelsen');
    try { ktTil(String(l3.id), 3); await V(1300); maal('2.3 skemaet'); } catch (e) { fejl.push('2.3 skemaet: ' + e.message); }
    var l4 = rdLek('farve'); if (l4) { LEK_OEV = null; lekOevFortsaet(l4.id); await V(900); var r4 = document.querySelector('.lk-oev-kn .lk-pil.roed'); if (r4) r4.click(); await V(900); maal('2.4 beskrivelsen'); }
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.slice(0, 30).forEach(function (x) { console.log('SELE RIGTIGTEKST FEJL ' + B + ': ' + x); });
  console.log('SELE RIGTIGTEKST ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (Idas tekster)'));
})();
