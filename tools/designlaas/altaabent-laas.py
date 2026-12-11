"""SPÆRRE · INGEN HÆNGELÅS PÅ OPGAVEN, NÅR KUNDEN STÅR SOM »ALT ÅBENT« (Ida 8/12: »jeg har markeret denne kunde som alt åbent - og jeg kan gå til
opgaven! Alligevel står der hængelås på opgaven?!«).

Fejlen: lektionslistens opgaveflise (lksLek → lksOevHtml) fik hængelås, så længe videoen ikke var set (»!s«), uden at spørge ygtAltAabent().
Trykket på flisen (lksOevAabn) spurgte derimod ygtAltAabent(), så opgaven kunne åbnes — men stod som låst. Ingen prøve målte en kunde med alt åbent.

Prøven bygger hver lektion, der har en opgave og ikke er set, to gange i selen (kundeappen, 1440):
  LÅSEN 11/12 (Idas klik »Ja, læg det ud«: opgaven står først, når lektionen er markeret færdig) vælter hængelåsen uden alt åbent:
  UDEN flueben    → ingen opgaveflise, hverken uden eller med alt åbent.
  MED flueben     → opgavens flise står uden hængelås, uden og med alt åbent, og lektionens flise har heller ingen hængelås.
Ingen lektion målt = FEJL (en tom måling består aldrig). Kør: python3 tools/designlaas/altaabent-laas.py"""
import os, sys, time, socket, shutil, subprocess, tempfile, urllib.parse
ROD = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROD, "tools"))
from sikkerhedschefen.lag2 import chromium, fortolk

JS = r"""(async function(){ var V=function(ms){return new Promise(function(r){setTimeout(r,ms)})}; await V(6000); var r={maalt:0,fejl:[],lek:[]};
 try{
  var alle=(typeof KURSUS_LEKTIONER!=="undefined"&&KURSUS_LEKTIONER)||[];
  var kand=alle.filter(function(x){ try{ return lksHarOev(x) && !KURSUS_SET[x.id]; }catch(e){ return false; } });
  r.lektioner=alle.length; r.kandidater=kand.length;
  var foer=CURRENT_DEF.alt_aabent;
  var opg=function(h){ var d=document.createElement("div"); d.innerHTML=h; var a=[].slice.call(d.querySelectorAll(".lks-opg.lks-oev")); return { n:a.length, laast:a.filter(function(e){ return e.classList.contains("sekv") || !!e.querySelector(".lks-laas"); }).length, lekLaast: !!(d.querySelector(".lks-lek:not(.lks-oev)")||{classList:{contains:function(){return false}}}).classList.contains("sekv") }; };
  kand.forEach(function(x){ var id=String(x.id);
    try{ LKS_OEV_FOLD.__lek=String(typeof LEK_AABEN!=="undefined"&&LEK_AABEN||""); LKS_OEV_FOLD[id]=true;
      /* LÅSEN 11/12 (Idas klik »Ja, læg det ud«): opgaven står FØRST, når lektionen er markeret færdig. Uden flueben: ingen opgaveflise, hverken med eller uden alt åbent.
         Med flueben: opgaveflisen står uden hængelås, med og uden alt åbent. (Hængelåsen uden alt åbent findes ikke længere: flisen er der slet ikke, før lektionen er færdig.) */
      delete KURSUS_SET[id];
      delete CURRENT_DEF.alt_aabent; var u0=opg(lksLek(x,null,""));
      CURRENT_DEF.alt_aabent=true; var m0=opg(lksLek(x,null,""));
      KURSUS_SET[id]=true;
      delete CURRENT_DEF.alt_aabent; var u=opg(lksLek(x,null,""));
      CURRENT_DEF.alt_aabent=true; var m=opg(lksLek(x,null,""));
      delete KURSUS_SET[id];
      r.maalt++; r.lek.push(id);
      if(u0.n || m0.n) r.fejl.push(id+": opgavens flise står, før lektionen er markeret færdig (uden alt åbent "+u0.n+", med "+m0.n+")");
      if(!u.n || !m.n) r.fejl.push(id+": opgavens flise blev ikke bygget, da lektionen var markeret færdig (uden "+u.n+", med "+m.n+")");
      else { if(u.laast) r.fejl.push(id+": UDEN alt åbent står "+u.laast+" af "+u.n+" opgavefliser med hængelås, selvom lektionen er færdig");
             if(m.laast) r.fejl.push(id+": MED alt åbent står "+m.laast+" af "+m.n+" opgavefliser med hængelås");
             if(m.lekLaast) r.fejl.push(id+": MED alt åbent står lektionens flise med hængelås"); }
    }catch(e){ r.fejl.push(id+": "+e.message); }
    delete LKS_OEV_FOLD[id]; });
  if(foer===true) CURRENT_DEF.alt_aabent=true; else delete CURRENT_DEF.alt_aabent;
 }catch(e){r.fejl.push("script: "+e.message)} console.log("@@"+JSON.stringify(r)+"@@"); })();"""

def koer():
    c = chromium()
    if not c: return None
    sele = tempfile.mkdtemp(prefix="altaabent-")
    subprocess.run(["python3", os.path.join(ROD, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    try:
        fil = urllib.parse.quote("index-sele.html?selekode=HINGES2026", safe="")
        url = f"http://127.0.0.1:{port}/sele.html?vis=kunde&fil={fil}&bred=1440&hoej=900&kode={urllib.parse.quote(JS)}"
        p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", "--window-size=1440,900", "--virtual-time-budget=45000",
                            "--enable-logging=stderr", "--v=0", "--screenshot=" + os.path.join(sele, "s.png"), url], capture_output=True, text=True, timeout=200)
        return fortolk(p.stderr)
    except subprocess.TimeoutExpired:
        return None
    finally:
        srv.terminate(); shutil.rmtree(sele, ignore_errors=True)

if __name__ == "__main__":
    d = koer()
    if not d: print("SELE ALT-ÅBENT FEJL: ingen måling fra browseren"); sys.exit(1)
    if d.get("fejl") or not d.get("maalt"):
        for f in (d.get("fejl") or ["ingen lektion med opgave blev målt (%s lektioner, %s kandidater)" % (d.get("lektioner"), d.get("kandidater"))])[:8]: print("SELE ALT-ÅBENT FEJL: " + f)
        print("SELE ALT-ÅBENT FEJL: %d fund paa %d lektioner" % (len(d.get("fejl") or []), d.get("maalt", 0))); sys.exit(1)
    print("SELE ALT-ÅBENT OK: %d lektioner med opgave maalt — ingen opgaveflise før lektionen er færdig, ingen hængelås bagefter (med og uden alt åbent)" % d["maalt"])
