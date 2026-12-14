/* HILSENMIA — HILSNEN TAGER ALDRIG ET TEAMMEDLEMS NAVN FOR FIRMANAVNET, OG APOSTROFFEN ER ’ (Ida 14/12 kl. 21.55, live 3681, Mia Studio i »Se kundens version«: »hvorfor står der ikke godaften Mia?«).
   Firmanavnsreglen fra 3/11 (»Go' aften, Testly«) skjulte ALLE navne, der lignede firmaet: »Mia Studio« minus »studio« = »mia« tog Mias navn, når det kom fra kundens brief.
   Prøven: 1) som Ida i »Se kundens version« (SOM_KUNDE, intet eget navn, briefens teammedlem »Mia Kirk Nørgaard«, firma »Mia Studio«) → »Mia«;
   2) kunden selv med profilens fornavn (»Mia«, __PROFIL_NAVN) → »Mia«; 3) navnet fra købet = firmanavnet uden profil (»Testly« / »Testly«) → intet navn (3/11 holder);
   4) forsidens hilsen står på skærmen med navnet og den typografiske ’ — ingen lige ' i »Go’ …«. Faldt på 3682 (1: tom), består med rettelsen. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var gem = { sk: typeof SOM_KUNDE !== 'undefined' ? SOM_KUNDE : '', h: CURRENT_HILSEN, nv: CURRENT_NAVN, bp: BRIEF_PERSONER, def: CURRENT_DEF, pn: window.__PROFIL_NAVN };
  var saet = function (o) { try { SOM_KUNDE = o.sk || ''; } catch (e) {} CURRENT_HILSEN = o.h || ''; CURRENT_NAVN = o.nv || ''; BRIEF_PERSONER = o.bp || null; window.__PROFIL_NAVN = !!o.pn; CURRENT_DEF = Object.assign({}, gem.def || {}, { virksomhed: o.firma, type: 'kunde', pakke: '' }); };
  try {
    var ida = idaErTeamHer; window.idaErTeamHer = function () { return false; }; try { idaErTeamHer = window.idaErTeamHer; } catch (e) {}
    saet({ sk: 'INGENUBAQ', bp: ['Mia Kirk Nørgaard'], firma: 'Mia Studio' }); tjek(hilsenFornavn() === 'Mia', '»Se kundens version« hos Mia Studio: hilsnen giver »' + hilsenFornavn() + '«, ikke »Mia«');
    saet({ h: 'Mia', nv: 'Mia Kirk Nørgaard', pn: true, firma: 'Mia Studio' }); tjek(hilsenFornavn() === 'Mia', 'Mia selv (profilens fornavn): »' + hilsenFornavn() + '«, ikke »Mia«');
    saet({ h: 'Testly', nv: 'Testly', firma: 'Testly' }); tjek(hilsenFornavn() === '', 'navnet fra købet = firmanavnet (Testly) skal ikke stå i hilsnen, men gav »' + hilsenFornavn() + '«');
    ['morgen', 'formiddag', 'eftermiddag', 'aften', 'nat'].forEach(function (x, i) { var t = dagensHilsen(new Date(2026, 11, 14, [7, 10, 14, 20, 2][i]), ''); tjek(t.indexOf("'") < 0 && /’/.test(t), 'hilsnen »' + t + '« har en lige apostrof, ikke ’'); });
    tjek(typeof hilsApostrof === 'function' && hilsApostrof("Go' aften") === 'Go’ aften', 'Idas egne hilsner (basen) vises ikke med ’');
    /* KAPLØBET (live 3681): en anden del af appen var begyndt at hente briefens personer — listen var tom, men koden passede — så Hjem tegnede hilsnen uden navn og aldrig igen */
    saet({ sk: 'INGENUBAQ', bp: [], firma: 'Mia Studio' }); try { BRIEF_PERSONER_KODE = String(currentKode || '').toUpperCase(); } catch (e) {}
    var hent = new Promise(function (r) { setTimeout(function () { BRIEF_PERSONER = ['Mia Kirk Nørgaard']; r(); }, 400); });
    try { BRIEF_PERSONER_LOEFTE = hent; } catch (e) {} var gl = window.briefPersonerHent; window.briefPersonerHent = async function () { await hent; return BRIEF_PERSONER; }; try { briefPersonerHent = window.briefPersonerHent; } catch (e) {}
    showTab(3); await V(1600);
    try { briefPersonerHent = gl; } catch (e) {} window.briefPersonerHent = gl;
    /* hilsnen findes, hvor den står på skærmen: det synlige element, hvis egen tekst starter med hilsnen (telefonens hero, computerens forside) */
    var hils = [].filter.call(document.querySelectorAll('body *'), function (e) { if (e.closest('script,style,template')) return false; var r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return false; var t = e.textContent.replace(/\s+/g, ' ').trim(); return /^(Go['’] |Godmorgen|Godaften|Hej|Buen|Hola)/.test(t) && t.length < 80 && e.children.length < 4; });
    var t = hils.map(function (e) { return e.textContent.replace(/\s+/g, ' ').trim(); });
    tjek(t.some(function (x) { return /Mia/.test(x); }), 'forsidens hilsen viser ikke »Mia« (' + JSON.stringify(t.slice(0, 2)) + ')');
    tjek(!t.some(function (x) { return /Go'/.test(x); }), 'forsidens hilsen har en lige apostrof (' + JSON.stringify(t.slice(0, 2)) + ')');
    console.log('SELE HILSENMIA TEKST ' + B + ': ' + JSON.stringify(t.slice(0, 3)));
    try { idaErTeamHer = ida; } catch (e) {} window.idaErTeamHer = ida;
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  saet({ sk: gem.sk, h: gem.h, nv: gem.nv, bp: gem.bp, pn: gem.pn, firma: (gem.def || {}).virksomhed }); CURRENT_DEF = gem.def;
  fejl.forEach(function (x) { console.log('SELE HILSENMIA FEJL ' + B + ': ' + x); });
  console.log('SELE HILSENMIA ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek'));
})();
