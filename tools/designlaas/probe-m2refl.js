/* M2REFL (Ida 17/12 via Le Chef, ordret: »opgaven i 2.7 er også en reflektionsøvelse - så skrivefeltet skal fjernes og der skal kun være den ene side efter forisden. lige nu er der 5 sider til den opgave!!!
   Det skal slettes hurtigst så der bare er den røde side og 1 hvid«) — TÆNDT for 2.7 (M2_REFL.vedantager):
   - 2.7 er den røde forside og ÉN hvid side: intet skrivefelt, ingen mikrofon, ingen »Hvem kan se dit svar«, ingen »Gem ændringer«; ÉN overskrift (opgavens navn fra Studio) og Idas tekst frit under den;
     knapperne Forrige · Jeg gør det senere · den sidste (ingen »Videre« til en side 2), 12 px imellem, på telefonen i fuld bredde over hinanden; opgaven kan markeres færdig uden svar;
     et svar, kunden allerede har skrevet, ligger urørt og vises hverken i opgaven, i Dine svar eller i Mine redskaber › Bullshit detektoren; Idas egen overskrift fra Studio vinder og står som den eneste.
   - STUDIO: kun den ene side efter forsiden, uden »Hvem kan se dit svar« og uden skrivefelt; overskrift og tekst står i felter med blyant, og overskriftsfeltet viser opgavens navn.
   Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var TEKST = 'Tænk på opgaven fra 2.6. Skriv den tanke, der fylder mest, sådan som den lyder i dit hoved.';
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    try { sb = null; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });   /* som M2BLYANT: Modul 2's opgaver kendes på lektionernes titler */
    ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (mm && mm.lektioner[i]) mm.lektioner[i].titel = t; }); oevelserFlet();
    var l = rdLek('vedantager'), it = rdItem('vedantager'); if (!l || !it) throw new Error('fandt ikke 2.7');
    if (!String(it.ret_spm_tanke || '').trim()) it.ret_spm_tanke = TEKST;
    tjek(m2xTil(), 'M2X er ikke tændt (prøvens udgangspunkt)');
    var GL = typeof M2_REFL === 'undefined' ? 'mangler' : M2_REFL.vedantager;
    tjek(GL === true, '2.7 er ikke tændt som ren refleksion i udgaven (M2_REFL.vedantager = ' + GL + ') — Idas ordre 17/12 »hurtigst«');
    var n0 = ovNoegle(l, 0), GAMMEL = JSON.stringify({ tanke: 'Mit gamle svar, som aldrig må slettes', ved: 'Gammel viden', antager: 'Gammel antagelse', fair: 'Gammelt fair' });
    var side = async function (svar) { try { LEK_OEV = null; RD_SIDE = {}; } catch (e) {} KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; if (svar !== undefined) KURSUS_SVAR[l.id][n0] = svar; else delete KURSUS_SVAR[l.id][n0];
      try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {}
      lekOevFortsaet(l.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(700); return document.getElementById('lekOevPlads'); };
    p = await side(GAMMEL);
    if (!p) throw new Error('2.7 blev ikke tegnet');
    tjek((RD_SIDE_N || {}).vedantager === 1, 'tændt: 2.7 har ' + (RD_SIDE_N || {}).vedantager + ' sider efter forsiden (skal være 1)');
    var titel = ren(lekOevForsideNavn(l)), tekst = ren(p.textContent);
    tjek(!p.querySelector('textarea, input, select, [contenteditable="true"]'), 'tændt: 2.7 har stadig et felt, kunden kan skrive i');
    tjek(!p.querySelector('.tale-knap, [class*="tale"], [aria-label*="ikrofon"]'), 'tændt: mikrofonen står der stadig');
    tjek(!p.querySelector('.lsi-hvem, .lsi-hvem-spm') && tekst.indexOf('Hvem kan se dit svar') < 0, 'tændt: »Hvem kan se dit svar« står der stadig');
    var ovs = [].filter.call(p.querySelectorAll('.lsi-t, h1, h2, h3'), syn);
    tjek(ovs.length === 1, 'tændt: ' + ovs.length + ' overskrifter (skal være præcis én)');
    tjek(ovs[0] && ren(ovs[0].textContent) === titel, 'tændt: overskriften er »' + ren(ovs[0] && ovs[0].textContent) + '«, ikke opgavens navn »' + titel + '«');
    var ind = p.querySelector('.m2-refl .rd-ind');
    tjek(!!ind && syn(ind) && ren(ind.textContent).indexOf(ren(rdT('vedantager', 'spm_tanke'))) > -1 && ren(ind.textContent).indexOf(ren(m2xForste('vedantager'))) > -1, 'tændt: Idas tekst står ikke ordret under overskriften (' + ren(ind && ind.textContent).slice(0, 90) + ')');
    tjek(ren(ind && ind.textContent).indexOf(ren(rdTStd('vedantager', 'hj_tanke') || 'Vælg én tanke om én bestemt situation')) < 0, 'tændt: hjælpeteksten til skrivefeltet står der stadig');
    tjek(!!(ind && ovs[0]) && ovs[0].getBoundingClientRect().bottom <= ind.getBoundingClientRect().top + 1, 'tændt: teksten står ikke under overskriften');
    /* teksten står frit: intet mellem teksten og opgavens flise har ramme hele vejen rundt, skygge eller egen baggrund (stregen mellem overskrift og tekst er husets streg mellem tekst) */
    var e = ind, kasse = '';
    while (e && e !== p) { var c = getComputedStyle(e); if (['Top', 'Right', 'Bottom', 'Left'].every(function (k) { return c['border' + k + 'Style'] !== 'none' && parseFloat(c['border' + k + 'Width']) > 0; }) || (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent' && c.backgroundColor !== getComputedStyle(p).backgroundColor) || c.boxShadow !== 'none') kasse = (e.id ? '#' + e.id : '') + (e.className ? '.' + String(e.className).split(' ').join('.') : e.tagName); e = e.parentElement; }
    tjek(!kasse, 'tændt: Idas tekst står i en kasse (' + kasse + ') — regel 8/12: opgavetekst aldrig i kasse');
    tjek(tekst.indexOf('Mit gamle svar') < 0 && tekst.indexOf('Gammel viden') < 0, 'tændt: kundens gamle svar vises stadig i opgaven');
    tjek(KURSUS_SVAR[l.id][n0] === GAMMEL, 'tændt: kundens gamle svar er ændret eller slettet');
    var pc = getComputedStyle(p); tjek(pc.boxShadow !== 'none' && /255,\s*255,\s*255/.test(pc.backgroundColor), 'tændt: opgaven står ikke i husets hvide flise med skygge');
    var vers = [].filter.call(p.querySelectorAll('*'), function (x) { return syn(x) && getComputedStyle(x).textTransform === 'uppercase' && ren(x.textContent); });
    tjek(!vers.length, 'tændt: versaler på siden (' + vers.map(function (x) { return ren(x.textContent).slice(0, 20); }).join(' · ') + ')');
    /* knapperne */
    var kn = [].filter.call(document.querySelectorAll('.lk-oev-kn button'), syn), ord = kn.map(function (b) { return ren(b.textContent); });
    tjek(ord.indexOf('Gem ændringer') < 0, 'tændt: »Gem ændringer« står der stadig');
    tjek(kn.length === 3 && ord[0] === 'Forrige' && ord[1] === 'Jeg gør det senere' && ord[2] !== 'Videre' && /data-ov="done"/.test(kn[2].outerHTML), 'tændt: knapperne er ' + JSON.stringify(ord) + ', ikke Forrige · Jeg gør det senere · den sidste knap');
    var rk = kn.map(function (b) { return b.getBoundingClientRect(); }), rr = document.querySelector('.lk-oev-kn').getBoundingClientRect();
    if (B < 900) {
      tjek(rk.every(function (r) { return r.width >= rr.width - 2; }), 'tændt: knapperne står ikke i fuld bredde på telefonen (' + rk.map(function (r) { return Math.round(r.width); }).join('/') + ' af ' + Math.round(rr.width) + ')');
      var s = rk.slice().sort(function (a, b) { return a.top - b.top; }), mel = [];
      for (var i = 1; i < s.length; i++) mel.push(Math.round(s[i].top - s[i - 1].bottom));
      tjek(mel.every(function (m) { return Math.abs(m - 12) <= 1; }), 'tændt: knapperne står ikke 12 px over hinanden på telefonen (' + mel.join('/') + ')');
    } else {
      var hs = rk.slice().sort(function (a, b) { return a.left - b.left; }), m2 = Math.round(hs[2].left - hs[1].right);
      tjek(Math.abs(m2 - 12) <= 1, 'tændt: »Jeg gør det senere« og den røde står ' + m2 + ' px fra hinanden (skal være 12)');
      tjek(rk.every(function (r) { return r.width >= 110; }), 'tændt: en knap er smallere end husets knaprække (' + rk.map(function (r) { return Math.round(r.width) + '×' + Math.round(r.height); }).join('/') + ')');   /* samme knaprække som de andre opgaver (OPGLAYOUT) */
    }
    tjek(rk.every(function (r) { return r.left >= 0 && r.right <= innerWidth + 0.5; }), 'tændt: en knap går over skærmkanten');
    /* færdig uden svar */
    await side();
    tjek(ovDoneKlar() === true, 'tændt: opgaven kan ikke markeres færdig uden svar');
    tjek(ovErRefl(l.ovelse.find(function (q) { return q && q.type === 'vedantager'; })) === true, 'tændt: 2.7 tæller ikke som refleksion uden dokumentationskrav');
    /* Dine svar og Mine redskaber › Bullshit detektoren viser det samme som opgaven: intet svar fra 2.7 */
    KURSUS_SVAR[l.id][n0] = GAMMEL;
    tjek(!ovSvarTekst(it, GAMMEL), 'tændt: Dine svar viser stadig 2.7\'s gamle felter');
    var glLav = vkOpgaveLavet; try { vkOpgaveLavet = function () { return true; }; var bd = mredBdHtml(); } finally { vkOpgaveLavet = glLav; }
    tjek(bd.indexOf('Mit gamle svar') < 0 && bd.indexOf('Gammel viden') < 0 && bd.indexOf('Gammel antagelse') < 0, 'tændt: Bullshit detektoren viser stadig 2.7\'s gamle felter');
    tjek(KURSUS_SVAR[l.id][n0] === GAMMEL, 'tændt: kundens gamle svar er ændret eller slettet');
    delete KURSUS_SVAR[l.id][n0];
    /* Idas egen overskrift fra Studio vinder */
    var glO = it.ret_ovs1; it.ret_ovs1 = 'Prøveoverskrift fra Studio';
    p = await side(); var ovs2 = [].filter.call(p.querySelectorAll('.lsi-t'), syn);
    tjek(ovs2.length === 1 && ren(ovs2[0].textContent) === 'Prøveoverskrift fra Studio', 'tændt: Idas overskrift fra Studio står ikke som den eneste (' + ovs2.map(function (x) { return ren(x.textContent); }).join(' · ') + ')');
    if (glO === undefined) delete it.ret_ovs1; else it.ret_ovs1 = glO;
    /* Studio */
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    KBU.lekId = l.id; KBU.oev = null; var ks = null;
    for (var w = 1; w < 6 && !ks; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (x) { fejl.push(hvor + 'Studio kunne ikke tegne (' + x.message + ')'); break; } if (KBU.wySide !== w) break; await V(60);
      var k0 = document.querySelector('#kbuOpg .kw-kundeside'); if (k0 && k0.querySelector('.m2-refl')) ks = k0; }
    tjek(!!ks, 'Studio: 2.7\'s side med Idas tekst blev ikke fundet');
    if (ks) {
      tjek(!ks.querySelector('.lsi-hvem, .lsi-hvem-spm') && ren(ks.textContent).indexOf('Hvem kan se dit svar') < 0, 'Studio: »Hvem kan se dit svar« står der stadig');
      tjek(!ks.querySelector('textarea'), 'Studio: skrivefeltet står der stadig');
      var fo = ks.querySelector('[data-felt="ret_ovs1"]'); tjek(!!fo && ren(fo.textContent) !== titel, 'Studio: titlen kan rettes to steder — overskriftsfeltet viser opgavens navn (titlen rettes ét sted, Ida 15/12)');
      tjek(!!ks.querySelector('[data-felt="ret_spm_tanke"]') && !!ks.querySelector('[data-felt="ret_spm1"]'), 'Studio: Idas tekst har ingen blyant');
      tjek(!ks.querySelector('[data-felt="ret_hj_tanke"]') && !ks.querySelector('[data-felt="ret_ph_tanke"]'), 'Studio: hjælpeteksten eller »Skriv tanken« står der stadig');
      var ko = [].map.call(ks.querySelectorAll('.lk-oev-kn button, .lk-oev-kn .kw-1kn, .lk-oev-kn .lk-pil'), function (b) { return ren(b.textContent); });
      tjek(ko.join(' ').indexOf('Gem ændringer') < 0, 'Studio: »Gem ændringer« står der stadig');
    }
    var sider = 0; for (var w2 = 0; w2 < 8; w2++) { KBU.wySide = w2; try { kbuOpgTegn(); } catch (x) { break; } if (KBU.wySide !== w2) break; await V(40); var k2 = document.querySelector('#kbuOpg .kw-kundeside'); if (k2 && k2.querySelector('.lk-oev:not(.lk-opg-forside):not(.lk-afrund)')) sider++; }
    tjek(sider === 1, 'Studio: ' + sider + ' sider efter forsiden (skal være 1)');
    box.remove(); KBU.oev = null;
  } catch (e) { fejl.push(hvor + 'prøven stoppede: ' + e.message); }
  if (fejl.length) fejl.forEach(function (f) { console.log('SELE M2REFL FEJL ' + f); }), console.log('SELE M2REFL FEJLET ' + fejl.length + ' ' + B);
  else console.log('SELE M2REFL OK ' + B + ': ' + n + ' tjek — 2.7 er en ren refleksion: rød forside og én hvid side med én overskrift, Idas tekst frit og tre knapper');
})();
