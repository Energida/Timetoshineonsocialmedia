/* ARKMIK (Ida 19/12 kl. 12.43 via Le Chef: »Mic virker ik« — arket »Hvad skal tilføjes til manus?« på iPhone i Safari, tastaturet åbent).
   Som iPhone (Safari, ikke hjemmeskærm) på 390 og 1440, for hvert ark med mikrofon, der kan åbnes uden data (manus-arket fra Studio, fra Tøm hovedet og fra Hjems plus, og husets andre ark):
   A · mikrofonen har handleren taleToggle til arkets eget, synlige felt · B · trykfeltet er mindst 44×44 px: hvert punkt i en 42×42-firkant om midten rammer mikrofonen (intet overlay) ·
   C · synligt er den uændret 36×36 · D · et tryk med feltet i fokus starter talen i det synlige felt (talen er stubbet — intet optages, intet gemmes). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); }, maalt = [];
  var glSR = window.webkitSpeechRecognition, glSR2 = window.SpeechRecognition;
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { Object.defineProperty(navigator, 'userAgent', { configurable: true, get: function () { return 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'; } }); } catch (e) {}
    T(taleErIos() && !taleErHjemmeskaerm(), 'prøven står ikke som iPhone i Safari');
    var start = []; var Fake = function () { this.start = function () { var f = document.getElementById(TALE_FELT); start.push({ id: TALE_FELT, vis: !!(f && f.getClientRects().length) }); }; this.stop = function () { try { if (this.onend) this.onend(); } catch (e) {} }; };
    window.webkitSpeechRecognition = Fake; window.SpeechRecognition = Fake;
    var luk = function () { try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} TALE_REC = null; try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} var s = document.getElementById('arkSlor'); if (s) s.remove(); };
    var veje = [
      ['manus-arket fra Studio', function () { miStudioIdeArk('', '', ''); }, true],
      ['manus-arket fra Tøm hovedet', function () { bf3ToemArk('', 'manus'); }, true],
      ['manus-arket fra Hjems plus', async function () { bf3HjemPlusArk(); await V(400); bf3HjemPlusValg('manus'); }, true],
      ['Tøm hovedet', function () { bf3ToemArk('', ''); }], ['Ny to-do', function () { bf3TodoNyArk(); }], ['Idé til manus (fang)', function () { manusIdeFang(); }],
      ['Content-idé (fang)', function () { csIdeFang(); }], ['Fejl-arket', function () { fejlArkAaben(); }], ['App-ønske', function () { appOenskeAabn(); }],
      ['Ny mail', function () { mailsNyArk(); }], ['Ny kontakt', function () { bf3KontaktNyArk(); }], ['Tilføj på Hjem', function () { bf3HjemTilfoejArk(); }]
    ];
    for (var i = 0; i < veje.length; i++) {
      luk(); await V(300); start.length = 0; var navn = veje[i][0], skal = !!veje[i][2];
      try { await veje[i][1](); } catch (e) { T(!skal, navn + ': åbnede ikke (' + e.message + ')'); continue; }
      await V(1100);
      var mk = [].filter.call(document.querySelectorAll('#arkSlor .ark-mik, #arkSlor [id^="taleKnap_"]'), function (x) { return x.getClientRects().length; });
      if (!mk.length) { T(!skal, navn + ': ingen synlig mikrofon i arket'); continue; }
      mk.forEach(function (m) { maalt.push(navn); });
      for (var j = 0; j < mk.length; j++) {
        var m = mk[j], oc = m.getAttribute('onclick') || '', fid = (oc.match(/taleToggle\('([^']+)'\)/) || [])[1], f = fid && document.getElementById(fid);
        T(!!fid && !!f && !!f.getClientRects().length, 'A · ' + navn + ': mikrofonen har ingen handler til et synligt felt (onclick=' + oc + ')');
        if (f) { try { f.focus(); } catch (e) {} }
        try { m.scrollIntoView({ block: 'center' }); } catch (e) {} await V(150);
        var r = m.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, mis = [];
        [-21, -11, 0, 11, 21].forEach(function (dx) { [-21, -11, 0, 11, 21].forEach(function (dy) { var h = document.elementFromPoint(cx + dx, cy + dy); if (!(h && (h === m || m.contains(h)))) mis.push(dx + ',' + dy + '→' + (h ? h.tagName + (h.id ? '#' + h.id : '') + '.' + String(h.className && h.className.baseVal !== undefined ? h.className.baseVal : h.className).slice(0, 30) : 'intet')); }); });
        T(!mis.length, 'B · ' + navn + ': trykfeltet er under 44×44 px — ' + mis.length + ' af 25 punkter rammer ikke mikrofonen (' + mis.slice(0, 3).join(' · ') + ')');
        T(Math.abs(r.width - 36) <= 1 && Math.abs(r.height - 36) <= 1, 'C · ' + navn + ': mikrofonen ser ikke ud som før (' + Math.round(r.width) + '×' + Math.round(r.height) + ', skal være 36×36 — live har 35–36)');
        var h0 = document.elementFromPoint(cx, cy); if (h0) h0.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await V(300);
        T(start.length === 1 && start[0].id === fid && start[0].vis, 'D · ' + navn + ': et tryk starter ikke talen i arkets synlige felt (' + JSON.stringify(start) + ')');
        try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} TALE_REC = null; start.length = 0;
      }
    }
    /* E · MIKROFONERNE, DER STÅR INDE I FELTET, BLIVER DÉR (skub-tjekket 19/12: en bredere position:relative tog felt- og food-mikrofonen ud af feltet): husets egne klasser */
    var hv = document.createElement('div'); hv.style.cssText = 'position:fixed;left:0;top:0;width:300px'; hv.innerHTML = '<div class="ark-mik-vaert"><textarea></textarea><button type="button" class="ark-rund ark-mik ark-mik-felt" data-e="felt-mikrofonen (stjernekortet, arkenes ekstra felter)"></button></div><div class="food-ny"><button type="button" class="ark-rund ark-mik food-mik" data-e="food-arkets mikrofon"></button></div><div class="mailout-ark"><div class="mailout-soeg-vaert"><input type="text"><button type="button" class="ark-rund ark-mik mailout-soeg-mik" data-e="søgefeltets mikrofon i Mails via Outlook"></button></div></div>';
    document.body.appendChild(hv); [].forEach.call(hv.querySelectorAll('[data-e]'), function (b) { T(getComputedStyle(b).position === 'absolute', 'E · ' + b.getAttribute('data-e') + ' står ikke længere inde i feltet (position ' + getComputedStyle(b).position + ')'); }); /* F · INGEN ANDEN .ark-mik FÅR ET USYNLIGT TRYKFELT: et ::before på en knap uden position ville dække hele forælderen */
    [].forEach.call(document.querySelectorAll('.ark-mik'), function (b) { var cb = getComputedStyle(b, '::before'); if (cb.content && cb.content !== 'none' && cb.content !== 'normal' && cb.position === 'absolute') T(getComputedStyle(b).position !== 'static', 'F · ' + (b.id || b.className) + ' har et trykfelt uden at stå fast (position static)'); });
    hv.remove();
    T(maalt.length >= 6, 'kun ' + maalt.length + ' mikrofoner målt — prøven måler ikke det, den skal');
    luk();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  window.webkitSpeechRecognition = glSR; window.SpeechRecognition = glSR2;
  fejl.forEach(function (f) { console.log('SELE ARKMIK FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE ARKMIK FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE ARKMIK OK ' + innerWidth + ': arkenes mikrofon har handler og trykfelt på 44×44 px, ser ud som før og starter talen i feltet (' + maalt.length + ' ark: ' + maalt.join(', ') + ' · ' + n + ' tjek)');
})();
