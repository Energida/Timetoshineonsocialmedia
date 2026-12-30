/* OPSLAGDAG (REN FEJL 30/12, Ny kunde-tråden via Chef — set i Måle-Chrome, ikke på en rigtig iPhone): ét tryk på datofeltet flyttede opslaget til en forkert dag,
   fordi datoarket åbner på pointerdown og samme tryks klik ramte dagen under fingeren. Hele trykket (pointerdown, touchstart, hold 0/90/250/1200 ms, pointerup, touchend, klik der, hvor fingeren er)
   på et datofelt tre steder på skærmen: datoen er uændret og arket står åbent. Så et rigtigt tryk på en dag: den dag gemmes. Felter: briefens (bf-dato, telefon), Backstages (alle datofelter), klipperens deadline (inline). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var tryk = async function (x, y, hold) { var el = document.elementFromPoint(x, y); if (!el) return null; var o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: 0, buttons: 1, pointerId: 7, pointerType: 'touch', isPrimary: true };
    el.dispatchEvent(new PointerEvent('pointerdown', o)); if (el.tagName === 'INPUT' && el.style.position === 'fixed') el.style.zIndex = '1';   /* feltet ligger i siden under arket, som i appen */ try { el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [new Touch({ identifier: 7, target: el, clientX: x, clientY: y })] })); } catch (e) {}
    if (hold) await V(hold); var o2 = Object.assign({}, o, { buttons: 0 }); el.dispatchEvent(new PointerEvent('pointerup', o2)); try { el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, changedTouches: [new Touch({ identifier: 7, target: el, clientX: x, clientY: y })] })); } catch (e) {}
    var mal = document.elementFromPoint(x, y) || el; mal.dispatchEvent(new MouseEvent('click', Object.assign({}, o2, { detail: 1 }))); return mal; };
  var arkAabent = function () { var m = document.getElementById('bsFlytMenu'); return !!(m && m.style.display !== 'none' && m.querySelector('.dato-ark')); };
  var luk = async function () { try { if (arkAabent()) datoArkLuk(); } catch (e) {} try { bsFlytLuk(); } catch (e) {} await V(250); };
  var gemt = 0; var orgSave = window.saveBrief;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200);
    try { if (document.getElementById('dagensKort')) { dagensKortLuk(); await V(400); } } catch (e) {}
    window.saveBrief = function () { gemt++; return Promise.resolve(); }; try { saveBrief = window.saveBrief; } catch (e) {}
    var erDash = document.body.classList.contains('dash-mode'), erMb = document.body.classList.contains('mb');
    info.push('dash-mode=' + erDash + ' mb=' + erMb);
    var typer = [];
    if (erMb) typer.push({ navn: 'briefens datofelt (Postes)', lav: function (i) { var e = document.createElement('input'); e.type = 'date'; e.className = 'bf-dato'; e.id = 'opdTest' + i; return e; } });
    if (erDash) typer.push({ navn: 'Backstages datofelt', lav: function (i) { var e = document.createElement('input'); e.type = 'date'; e.id = 'opdTestD' + i; return e; } });
    typer.push({ navn: 'klipperens deadline', lav: function (i) { var w = document.createElement('div'); w.innerHTML = '<input type="date" data-ryd="Ingen deadline" onpointerdown="event.preventDefault();this.blur();datoArkVis(this)">'; return w.firstChild; } });
    var steder = [0.18, 0.45, 0.72];
    for (var ti = 0; ti < typer.length; ti++) { var T = typer[ti];
      for (var si = 0; si < steder.length; si++) { for (var hi = 0, H = [0, 90, 250, 1200]; hi < H.length; hi++) {
        var tag = T.navn + ' (' + Math.round(steder[si] * 100) + ' % nede, ' + H[hi] + ' ms)';
        var inp = T.lav(si); inp.value = '2026-12-30'; inp.style.cssText = 'position:fixed;left:20px;right:20px;width:' + (B - 40) + 'px;height:44px;top:' + Math.round(innerHeight * steder[si]) + 'px;z-index:2147483000;font-size:16px;';
        document.body.appendChild(inp); var q = inp.getBoundingClientRect(); var x = q.left + q.width / 2, y = q.top + q.height / 2;
        inp.style.zIndex = '2147483000'; var top = document.elementFromPoint(x, y); if (top !== inp) { info.push(tag + ': feltet var ikke øverst (' + (top && top.tagName) + ')'); inp.remove(); continue; }
        gemt = 0; var mal = await tryk(x, y, H[hi]); await V(350);
        tjek(inp.value === '2026-12-30', tag + ': ét tryk på feltet ændrede datoen til ' + (inp.value || 'tom') + ' (klikket ramte ' + (mal && (mal.className || mal.tagName)) + ')');
        tjek(arkAabent(), tag + ': datoarket står ikke åbent efter trykket');
        if (erMb && /bf-dato/.test(inp.className)) tjek(gemt === 0, tag + ': briefen blev gemt ved trykket på feltet');
        if (arkAabent() && si === 1 && hi === 1) {   /* et valg af en dag: den rigtige dag gemmes */
          var dag = Array.prototype.filter.call(document.querySelectorAll('#bsFlytMenu .dato-dag:not([disabled])'), function (b) { return /'2026-12-2[0-9]'/.test(b.getAttribute('onclick') || '') && b.getClientRects().length; })[0];
          if (!dag) { var alle = document.querySelectorAll('#bsFlytMenu .dato-dag:not([disabled])'); dag = alle[alle.length - 1]; }
          var iso = ((dag && dag.getAttribute('onclick')) || '').replace(/^.*'(\d{4}-\d\d-\d\d)'.*$/, '$1');
          var dq = dag.getBoundingClientRect(); await V(200); await tryk(dq.left + dq.width / 2, dq.top + dq.height / 2, 90); await V(400);
          tjek(inp.value === iso, tag + ': et tryk på dagen ' + iso + ' gemte ' + (inp.value || 'tom'));
          tjek(!arkAabent() || T.navn === 'klipperens deadline', tag + ': arket lukkede ikke efter valget af en dag');
          /* tastatur og skærmlæser: et klik uden tryk (detail 0) på en dag virker stadig */
          inp.value = '2026-12-30'; datoArkVis(inp); await V(250); var d2 = document.querySelector('#bsFlytMenu .dato-dag:not([disabled]):not(.on)'); var iso2 = ((d2 && d2.getAttribute('onclick')) || '').replace(/^.*'(\d{4}-\d\d-\d\d)'.*$/, '$1');
          if (d2) { d2.click(); await V(300); tjek(inp.value === iso2, tag + ': et klik fra tastatur eller skærmlæser på ' + iso2 + ' virkede ikke (' + inp.value + ')'); }
        }
        await luk(); inp.remove(); await V(150);
      } }
    }
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { window.saveBrief = orgSave; saveBrief = orgSave; } catch (e) {}
  info.forEach(function (t) { console.log('SELE OPSLAGDAG INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE OPSLAGDAG FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE OPSLAGDAG ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': ét tryk på datofeltet ændrer ikke datoen og lader arket stå åbent; et tryk på en dag gemmer netop den dag'));
}, 600);
