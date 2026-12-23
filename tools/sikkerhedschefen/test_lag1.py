import unittest, os, sys, tempfile, json, datetime
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET, samlet
from sikkerhedschefen.tjek_version import app_version, tjek_version
from sikkerhedschefen.tjek_skriv import skrivninger_uden_kvittering
from sikkerhedschefen.tjek_motorer import doede_onclick, dobbelte_funktioner
from sikkerhedschefen.lag1 import rapport_tekst

def mappe(v_html="2713", v_txt="2713"):
    d = tempfile.mkdtemp()
    open(os.path.join(d, "index.html"), "w").write(f'const APP_VERSION = "{v_html}";')
    open(os.path.join(d, "version.txt"), "w").write(v_txt + "\n")
    return d

class TestResultat(unittest.TestCase):
    def test_samlet(self):
        self.assertEqual(samlet([Resultat(1, "a", BESTAAET)]), BESTAAET)
        self.assertEqual(samlet([Resultat(1, "a", BESTAAET), Resultat(2, "b", IKKE_TESTET)]), IKKE_TESTET)
        self.assertEqual(samlet([Resultat(1, "a", IKKE_TESTET), Resultat(2, "b", FEJLET)]), FEJLET)

class TestVersion(unittest.TestCase):
    def test_app_version(self):
        self.assertEqual(app_version('x const APP_VERSION = "2713"; y'), "2713")
        self.assertIsNone(app_version("ingen"))
    def test_ens(self):
        hent = lambda url: "2713\n" if url.endswith("version.txt") else 'const APP_VERSION = "2713";'
        self.assertEqual(tjek_version(mappe(), hent).tilstand, BESTAAET)
    def test_afviger(self):
        hent = lambda url: "2712\n" if url.endswith("version.txt") else 'const APP_VERSION = "2712";'
        r = tjek_version(mappe(), hent)
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("2712", r.detalje)
    def test_intet_net(self):
        def hent(url): raise OSError("net")
        self.assertEqual(tjek_version(mappe(), hent).tilstand, IKKE_TESTET)

class TestSkriv(unittest.TestCase):
    def test_finder_uden_select(self):
        html = 'a; sb.from("kunde_aftaler").delete().eq("id", 1);\nb; sb.from("kunde_aftaler").update({}).eq("id", 2).select();'
        u = skrivninger_uden_kvittering(html)
        self.assertEqual([(t, v) for t, v, l in u], [("kunde_aftaler", "delete")])
        self.assertEqual(u[0][2], 1)

class TestMotorer(unittest.TestCase):
    def test_doede(self):
        html = '<b onclick="findes()"></b><b onclick="mangler(1)"></b><b onclick="w()"></b><script>function findes(){} window.w = function(){};</script>'
        self.assertEqual(doede_onclick(html), ["mangler"])

class TestDobbelte(unittest.TestCase):
    def test_dobbelte(self):
        self.assertEqual(dobbelte_funktioner("<script>\nfunction a() {}\nasync function b() {}\nfunction a(x) {}\n</script>"), ["a"])
        self.assertEqual(dobbelte_funktioner("<script>\nfunction a() {}\n</script><script>\nfunction a(x) {}\n</script>"), [])   # bevidst overskrivning i senere blok

class TestAnon(unittest.TestCase):
    def test_kun_kursus_aabent(self):
        from sikkerhedschefen.tjek_anon import tjek_anon
        d = tempfile.mkdtemp(); open(os.path.join(d, "index.html"), "w").write('SUPABASE_URL = "https://x.supabase.co"; SUPABASE_ANON_KEY = "k"; sb.from("lektioner"); sb.from("content_ideer");')
        def hent(url, key):
            if url.endswith("/rest/v1/"): return 401, ""
            return 200, ('[{"id":1}]' if "lektioner" in url else "[]")
        self.assertEqual(tjek_anon(d, hent).tilstand, BESTAAET)
        def hent2(url, key):
            if url.endswith("/rest/v1/"): return 401, ""
            return 200, '[{"id":1}]'
        r = tjek_anon(d, hent2); self.assertEqual(r.tilstand, FEJLET); self.assertIn("content_ideer", r.detalje)

class TestRapport(unittest.TestCase):
    def test_overskrift(self):
        r = [Resultat(14, "Versionskæden", BESTAAET, "2713"), Resultat(2, "Kvittering", FEJLET, "125")]
        t = rapport_tekst(r, "2713", "2026-10-10 12:00")
        self.assertIn("LAG 1 · FEJLET · v2713 · 2026-10-10 12:00", t)
        self.assertIn("FEJLET  · 2 · Kvittering · 125", t)
        self.assertIn("Lag 1 alene siger aldrig »klar til nye kunder«.", t)

# R1 (sikkerhedsplanen del 1, Idas klik 9/12 »Ja, byg del 1«): rapporten skrives altid med dagens starttid — også når et tjek bryder ned eller kørslen stopper
def koersel(tjek, **kw):
    from sikkerhedschefen import samlet
    sti = os.path.join(tempfile.mkdtemp(), "rapport-samlet.json")
    open(sti, "w").write('{"tid": "i går", "status": "FÆRDIG", "klar": true}')   # gårsdagens fil må aldrig blive liggende
    d = samlet.koer_alle(tjek, sti=sti, version="3560", commit="abc1234", **kw)
    return d, json.load(open(sti, encoding="utf-8"))

class TestR1Nedbrud(unittest.TestCase):
    def test_tjek_der_kaster_bliver_ikke_testet(self):
        def braekker(): raise RuntimeError("Chromium døde")
        tjek = [("lag1 git", (14,), lambda: [Resultat(14, "Git rent", BESTAAET)]), ("lag1 anon", (17,), braekker),
                ("lag1 headers", (21,), lambda: [Resultat(21, "Headers", BESTAAET)])]
        d, fil = koersel(tjek)
        self.assertEqual(fil["status"], "FÆRDIG"); self.assertFalse(fil["klar"])
        self.assertEqual(fil["loefter"]["17"], IKKE_TESTET)
        r17 = [t for t in fil["tjek"] if t["loefte"] == 17][0]
        self.assertIn("tjekket brød ned", r17["detalje"]); self.assertIn("Chromium døde", r17["detalje"]); self.assertEqual(r17["kilde"], "lag1 anon")
        self.assertEqual(fil["loefter"]["14"], BESTAAET); self.assertEqual(fil["loefter"]["21"], BESTAAET)   # de øvrige løfter er med
        self.assertEqual(fil["commit"], "abc1234"); self.assertTrue(fil["start"].startswith(datetime.date.today().isoformat()))
    def test_stoppet_koersel_efterlader_dagens_fil_i_gang(self):
        class Stop(BaseException): pass
        def stop(): raise Stop()
        tjek = [("a", (14,), lambda: [Resultat(14, "a", BESTAAET)]), ("b", (21,), lambda: [Resultat(21, "b", BESTAAET)]), ("c", (17,), stop)]
        from sikkerhedschefen import samlet
        sti = os.path.join(tempfile.mkdtemp(), "rapport-samlet.json"); open(sti, "w").write('{"tid": "i går", "status": "FÆRDIG", "klar": true}')
        with self.assertRaises(Stop): samlet.koer_alle(tjek, sti=sti, version="3560", commit="abc1234")
        fil = json.load(open(sti, encoding="utf-8"))
        self.assertEqual(fil["status"], "I GANG"); self.assertFalse(fil["klar"]); self.assertEqual(len(fil["tjek"]), 2)
        self.assertTrue(fil["start"].startswith(datetime.date.today().isoformat()))

# R2 (sikkerhedsplanen del 1): intet løfte kan gemme sig — 49, 50, 51 har navne, og et ukendt nummer vises og tæller som ikke bestået
class TestR2SkjulteLoefter(unittest.TestCase):
    def test_ukendt_og_50_vises(self):
        from sikkerhedschefen import samlet
        tjek = [("x", (50,), lambda: [Resultat(50, "Personnavne", IKKE_TESTET, "erPersonNavn findes ikke")]), ("y", (99,), lambda: [Resultat(99, "Noget nyt", BESTAAET)])]
        d, fil = koersel(tjek)
        self.assertEqual(fil["loefter"]["50"], IKKE_TESTET); self.assertIn("99", fil["loefter"])
        self.assertNotEqual(fil["loefter"]["99"], BESTAAET)   # ukendt nummer tæller som ikke bestået
        t = samlet.kort_rapport(d, d["_res"])
        self.assertIn("erPersonNavn findes ikke", t); self.assertIn("UKENDT LØFTE 99", t)
        for n in (49, 50, 51): self.assertIn(n, samlet.NAVNE)

# R11 (sikkerhedsplanen del 1): modprøverne er en fast spærre i porten — fjernes linjen fra koer.sh, falder denne prøve
class TestR11Porten(unittest.TestCase):
    def test_koer_sh_koerer_modproeverne(self):
        k = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "designlaas", "koer.sh"), encoding="utf-8").read()
        self.assertRegex(k, r"python3 -m unittest sikkerhedschefen\.test_lag1")
        self.assertIn("exit 1", k[k.index("sikkerhedschefen.test_lag1"):k.index("sikkerhedschefen.test_lag1") + 600])

# R4 (sikkerhedsplanen del 1): tjek_anon tæller det, den ikke fik svar på — netfejl, 500 og en tom kontroltabel er IKKE TESTET, aldrig BESTÅET
def anon_mappe():
    d = tempfile.mkdtemp(); open(os.path.join(d, "index.html"), "w").write('SUPABASE_URL = "https://x.supabase.co"; SUPABASE_ANON_KEY = "k"; sb.from("lektioner"); sb.from("content_ideer"); sb.from("kunde_aftaler");')
    return d

class TestR4Anon(unittest.TestCase):
    def svar(self, saerlig):
        def hent(url, key):
            if url.endswith("/rest/v1/"): return 401, ""
            for navn, f in saerlig.items():
                if f"/rest/v1/{navn}?" in url: return f()
            return 200, ('[{"id":1}]' if "lektioner" in url else "[]")
        return hent
    def test_netfejl_paa_en_tabel(self):
        def fejl(): raise OSError("timeout")
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"content_ideer": fejl}))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("content_ideer", r.detalje)
    def test_500_er_ikke_lukket(self):
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"kunde_aftaler": lambda: (500, "fejl")}))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("kunde_aftaler", r.detalje)
    def test_ulaeseligt_svar(self):
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"kunde_aftaler": lambda: (200, "<html>")}))
        self.assertEqual(r.tilstand, IKKE_TESTET)
    def test_kontroltabellen_tom(self):
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"lektioner": lambda: (200, "[]")}))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("måleren nåede ikke basen", r.detalje)
    def test_fejlet_vinder_stadig(self):
        def fejl(): raise OSError("timeout")
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"kunde_aftaler": lambda: (200, '[{"id":2}]'), "content_ideer": fejl}))
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("kunde_aftaler", r.detalje)
    def test_lukket_alle_svar(self):
        from sikkerhedschefen.tjek_anon import tjek_anon
        r = tjek_anon(anon_mappe(), self.svar({"kunde_aftaler": lambda: (401, ""), "content_ideer": lambda: (404, "")}))
        self.assertEqual(r.tilstand, BESTAAET)

# R5 (sikkerhedsplanen del 1): tjek_funktioner godtager kun 401/403 som »lukket«, og listen tager alle funktioner med
def fn_mappe(ekstra=""):
    d = tempfile.mkdtemp(); open(os.path.join(d, "index.html"), "w").write('SUPABASE_URL = "https://x.supabase.co"; fetch(SUPABASE_URL + "/functions/v1/kunde-admin"); ' + ekstra)
    return d

class TestR5Funktioner(unittest.TestCase):
    def test_500_er_ikke_bevist(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        r = tjek_funktioner(fn_mappe(), lambda url: (500, "boom") if url.endswith("/kunde-admin") else (401, ""))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("kunde-admin", r.detalje); self.assertIn("500", r.detalje)
    def test_401_fra_alle(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        self.assertEqual(tjek_funktioner(fn_mappe(), lambda url: (401, "")).tilstand, BESTAAET)
    def test_200_er_fejlet(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        r = tjek_funktioner(fn_mappe(), lambda url: (200, "{}") if url.endswith("/kunde-admin") else (401, ""))
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("kunde-admin", r.detalje)
    def test_404_og_405_er_ikke_bevist(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        for st in (404, 405, 429):
            r = tjek_funktioner(fn_mappe(), lambda url, st=st: (st, "") if url.endswith("/kunde-admin") else (401, ""), post=lambda url, k: (405, ""))
            self.assertEqual(r.tilstand, IKKE_TESTET, st)
    # 12/12 (sikkerhedsrapporten 10.04, løfte 18): 405 på GET følges af det sikre POST; kun 401/403 eller en åben funktions kendte svar beviser adgangen
    def test_405_og_post_401_er_bevist(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        kald = []
        r = tjek_funktioner(fn_mappe('SUPABASE_ANON_KEY = "offentlig";'), lambda url: (405, '{"fejl":"Brug POST."}'), post=lambda url, k: (kald.append((url, k)), (401, ""))[1])
        self.assertEqual(r.tilstand, BESTAAET); self.assertIn("405→POST 401", r.detalje); self.assertIn(("https://x.supabase.co/functions/v1/kunde-admin", "offentlig"), kald); self.assertTrue(all(k == "offentlig" for _, k in kald))
    def test_405_og_post_500_er_ikke_bevist(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        r = tjek_funktioner(fn_mappe(), lambda url: (405, ""), post=lambda url, k: (500, "SyntaxError"))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("500 på POST", r.detalje)
    def test_405_og_post_2xx_er_fejlet(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        r = tjek_funktioner(fn_mappe(), lambda url: (405, ""), post=lambda url, k: (200, "{}"))
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("anonymt POST", r.detalje)
    def test_405_aabne_funktioner_med_kendt_svar(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        d = fn_mappe()
        for f in ("stripe-koeb", "mail-afmeld", "nyhedsbrev-tilmeld"): os.makedirs(os.path.join(d, "supabase", "functions", f)); open(os.path.join(d, "supabase", "functions", f, "index.ts"), "w").write("")
        kendt = {"stripe-koeb": 401, "mail-afmeld": 401, "nyhedsbrev-tilmeld": 400, "kunde-admin": 401}
        r = tjek_funktioner(d, lambda url: (405, ""), post=lambda url, k: (kendt[url.rsplit("/", 1)[1]], ""))
        self.assertEqual(r.tilstand, BESTAAET, r.detalje)
        r = tjek_funktioner(d, lambda url: (405, ""), post=lambda url, k: (400, "") if url.endswith("/mail-afmeld") else (kendt[url.rsplit("/", 1)[1]], ""))
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("mail-afmeld", r.detalje)
    # 23/12 (løfte 18 FEJLET 10.11): mail-spors pixel på GET godtages kun som præcis GIF og kun med 401 på det anonyme POST
    def test_mail_spor_pixel(self):
        from sikkerhedschefen.tjek_funktioner import tjek_funktioner
        d = fn_mappe(); os.makedirs(os.path.join(d, "supabase", "functions", "mail-spor")); open(os.path.join(d, "supabase", "functions", "mail-spor", "index.ts"), "w").write("")
        gif = "GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x01D\x00;"
        hent = lambda url: (200, gif) if url.endswith("/mail-spor") else (401, "")
        r = tjek_funktioner(d, hent, post=lambda url, k: (401, ""))
        self.assertEqual(r.tilstand, BESTAAET, r.detalje); self.assertIn("mail-spor pixel→POST 401", r.detalje)
        self.assertEqual(tjek_funktioner(d, hent, post=lambda url, k: (200, "{}")).tilstand, FEJLET)
        self.assertEqual(tjek_funktioner(d, hent, post=lambda url, k: (500, "")).tilstand, IKKE_TESTET)
        self.assertEqual(tjek_funktioner(d, lambda url: (200, '{"data":[1,2,3]}') if url.endswith("/mail-spor") else (401, ""), post=lambda url, k: (401, "")).tilstand, FEJLET)
        self.assertEqual(tjek_funktioner(d, lambda url: (200, gif) if url.endswith("/kunde-admin") else (401, ""), post=lambda url, k: (401, "")).tilstand, FEJLET)
    def test_invoke_kommer_paa_listen(self):
        from sikkerhedschefen.tjek_funktioner import funktioner
        f = funktioner(fn_mappe('sb.functions.invoke("mail-send", {body: {}}); await sb.functions.invoke( \'push-send\' );'))
        self.assertIn("mail-send", f); self.assertIn("push-send", f); self.assertIn("kunde-admin", f)
    def test_mapperne_kommer_paa_listen(self):
        from sikkerhedschefen.tjek_funktioner import funktioner
        d = fn_mappe(); os.makedirs(os.path.join(d, "supabase", "functions", "mail-afmeld")); open(os.path.join(d, "supabase", "functions", "mail-afmeld", "index.ts"), "w").write("")
        os.makedirs(os.path.join(d, "supabase", "functions", "_shared"))
        f = funktioner(d); self.assertIn("mail-afmeld", f); self.assertNotIn("_shared", f)

# R3 (sikkerhedsplanen del 1, Idas svar: 14 dage): et gammelt bevis fra Selvtest-knappen er ikke dagens bevis
class TestR3Alder(unittest.TestCase):
    def fil(self, tid):
        d = tempfile.mkdtemp(); sti = os.path.join(d, "lag3.json")
        json.dump({"17": {"tilstand": "BESTÅET", "tid": tid, "version": "2741", "detalje": "A·B·A"}}, open(sti, "w")); return sti
    def test_15_dage_gammelt(self):
        from sikkerhedschefen.samlet import lag3_resultat
        nu = datetime.datetime(2026, 12, 9, 7, 0); tid = (nu - datetime.timedelta(days=15)).strftime("%Y-%m-%dT%H:%M")
        r = lag3_resultat(self.fil(tid), nu); self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("15 dage siden", r.detalje); self.assertIn("v2741", r.detalje)
    def test_i_dag(self):
        from sikkerhedschefen.samlet import lag3_resultat
        nu = datetime.datetime(2026, 12, 9, 7, 0)
        self.assertEqual(lag3_resultat(self.fil("2026-12-09T06:30"), nu).tilstand, BESTAAET)
    def test_uden_aarstal(self):
        from sikkerhedschefen.samlet import lag3_resultat
        r = lag3_resultat(self.fil("11/10 kl. 09.56"), datetime.datetime(2026, 12, 9, 7, 0)); self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("kan ikke læses", r.detalje)
    def test_rigtig_fil_har_aarstal(self):
        l3 = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lag3-resultater.json"), encoding="utf-8"))
        datetime.datetime.strptime(l3["17"]["tid"], "%Y-%m-%dT%H:%M")

# R6 (sikkerhedsplanen del 1): ingen stille undtagelser i live-tjekkene — det, der ikke kunne læses, står som IKKE TESTET med navnet
class TestR6StilleUndtagelser(unittest.TestCase):
    def test_stripe_netfejl(self):
        from sikkerhedschefen import tjek_live
        auth = lambda: {"uri_allow_list": "https://b2b.energida.dk,https://admin.energida.dk", "mailer_otp_exp": 86400, "smtp_host": "x", "rate_limit_email_sent": 30}
        def hent(url, binaer=False):
            if "://energida.dk" in url: raise OSError("net væk")
            return 200, "intet"
        ud = tjek_live.koer(hent=hent, auth=auth, sql=lambda q: [])
        r = [x for x in ud if x.navn == "Ingen Stripe-testlinks live"][0]
        self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("energida.dk", r.detalje)
    def test_hemmeligheder_fil_der_ikke_kan_laeses_og_mellemrum(self):
        import subprocess, base64 as b64
        from sikkerhedschefen import tjek_hemmeligheder
        d = tempfile.mkdtemp(); subprocess.run(["git", "init", "-q", d], check=True)
        seg = lambda o: b64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
        open(os.path.join(d, "mappe med mellemrum.txt"), "w").write(seg({"alg": "HS256", "typ": "JWT"}) + "." + seg({"role": "service_role", "iss": "supabase"}) + ".abcdefghijklmnop")
        open(os.path.join(d, "vaek.txt"), "w").write("x")
        subprocess.run(["git", "add", "."], cwd=d, check=True); os.remove(os.path.join(d, "vaek.txt"))
        self.assertIn("mappe med mellemrum.txt: rolle service_role", "; ".join(tjek_hemmeligheder.roller(d)))   # filnavne med mellemrum blev aldrig læst
        ud = tjek_hemmeligheder.koer(d)
        self.assertEqual(ud[1].tilstand, FEJLET)
        ikke = [x for x in ud if x.tilstand == IKKE_TESTET]
        self.assertTrue(any("vaek.txt" in x.detalje for x in ikke))
        ikke_git = tjek_hemmeligheder.koer(tempfile.mkdtemp())   # ikke et git-arkiv: før gav det to stille BESTÅET
        self.assertEqual([x.tilstand for x in ikke_git], [IKKE_TESTET, IKKE_TESTET])

# R7 (sikkerhedsplanen del 1): et forventet deltjek, der mangler, kan ses — løftet er IKKE TESTET, ikke BESTÅET på resten
class TestR7Forventet(unittest.TestCase):
    def test_et_resultat_mangler(self):
        fv = {"loefter": {"21": 2}}
        d, fil = koersel([("headers a", (21,), lambda: [Resultat(21, "a", BESTAAET)]), ("headers b", (21,), lambda: [Resultat(21, "b", BESTAAET)])], forventet=fv)
        self.assertEqual(fil["loefter"]["21"], BESTAAET)
        d, fil = koersel([("headers a", (21,), lambda: [Resultat(21, "a", BESTAAET)]), ("headers b", (21,), lambda: [])], forventet=fv)
        self.assertEqual(fil["loefter"]["21"], IKKE_TESTET)
        r = [t for t in fil["tjek"] if t["loefte"] == 21 and t["tilstand"] == IKKE_TESTET][0]
        self.assertIn("1 af 2 deltjek", r["detalje"]); self.assertIn("headers a: 1", r["detalje"])
    def test_lag2_stopper_efter_skriv(self):
        fv = {"loefter": {"1": 4, "19": 2, "23": 2}}
        fuld = lambda b: [Resultat(1, f"ny idé ({b})", BESTAAET), Resultat(1, f"brief ({b})", BESTAAET), Resultat(19, f"XSS ({b})", BESTAAET), Resultat(23, f"to faner ({b})", BESTAAET)]
        stop = [Resultat(1, "ny idé (1440)", BESTAAET), Resultat(1, "Fase skriv (1440)", BESTAAET)]   # fasen efter »skriv« kom aldrig
        d, fil = koersel([("lag2 390", (1,), lambda: fuld(390)), ("lag2 1440", (1,), lambda: stop)], forventet=fv)
        self.assertEqual(fil["loefter"]["19"], IKKE_TESTET); self.assertEqual(fil["loefter"]["23"], IKKE_TESTET)
        r19 = [t for t in fil["tjek"] if t["loefte"] == 19 and t["tilstand"] == IKKE_TESTET][0]; self.assertIn("lag2 390: 1", r19["detalje"])
    def test_rigtig_fil(self):
        fv = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "forventet.json"), encoding="utf-8"))
        self.assertGreaterEqual(sum(fv["loefter"].values()), 700); self.assertGreaterEqual(fv["loefter"]["17"], 2)

# R8 (sikkerhedsplanen del 1): noten står også ved BESTÅET, kendte fund tælles samlet, og navnene siger, hvad der faktisk er prøvet
class TestR8Noter(unittest.TestCase):
    def test_kendte_fund_ses(self):
        from sikkerhedschefen import samlet
        d, fil = koersel([("mellemtilstande", (57,), lambda: [Resultat(57, "390 px · Menu", BESTAAET, "kendte fund: 3"), Resultat(57, "1440 px · Menu", BESTAAET, "")])])
        t = samlet.kort_rapport(d, d["_res"])
        linje = [l for l in t.splitlines() if "· 57" in l][0]
        self.assertIn("BESTÅET", linje); self.assertIn("kendte fund: 3", linje)
        self.assertIn("Kendte fund, der ikke tæller: 3", t)
        self.assertEqual(fil["noter"]["57"], ["kendte fund: 3"])
    def test_navnene(self):
        from sikkerhedschefen.samlet import NAVNE
        self.assertIn("simuleret tale", NAVNE[56]); self.assertIn("rigtig mikrofon er ikke prøvet", NAVNE[56])
        self.assertEqual(NAVNE[19], "Ét kodeangreb kører ikke i kundens fem visninger (testkopi)")
        self.assertEqual(NAVNE[17], "Den offentlige nøgle læser ingen kundedata")
        self.assertEqual(sorted(NAVNE), list(range(1, 43)) + list(range(44, 60)))   # 1–59 uden 43 (58 = fri disk, 15/12; 59 = hvid på hvid, Le Chef 18/12) (nedlagt?) — intet nummer må forsvinde

# R9 (sikkerhedsplanen del 1): den nyeste sikkerhedskopi må højst være 26 timer gammel (datofeltet inserted_at aflæst i Supabases svar 9/12)
class TestR9Kopier(unittest.TestCase):
    NU = datetime.datetime(2026, 12, 9, 7, 0, tzinfo=datetime.timezone.utc)
    def koer(self, backups, pitr=False):
        from sikkerhedschefen import tjek_backup
        return tjek_backup.koer(hent=lambda: {"region": "eu-central-1", "pitr_enabled": pitr, "backups": backups}, nu=self.NU)[0]
    def test_tre_dage_gammel(self):
        r = self.koer([{"status": "COMPLETED", "inserted_at": "2026-12-06T01:39:38.337Z"}])
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("3 dage gammel", r.detalje)
    def test_uden_dato(self):
        self.assertEqual(self.koer([{"status": "COMPLETED"}]).tilstand, IKKE_TESTET)
    def test_fra_i_nat(self):
        r = self.koer([{"status": "COMPLETED", "inserted_at": "2026-12-06T01:39:38.337Z"}, {"status": "COMPLETED", "inserted_at": "2026-12-09T01:39:32.748Z"}])
        self.assertEqual(r.tilstand, BESTAAET)
    def test_kun_ufaerdig_kopi_i_nat(self):
        r = self.koer([{"status": "COMPLETED", "inserted_at": "2026-12-06T01:39:38.337Z"}, {"status": "FAILED", "inserted_at": "2026-12-09T01:39:32.748Z"}])
        self.assertEqual(r.tilstand, FEJLET)
    def test_ingen_kopier(self):
        self.assertEqual(self.koer([]).tilstand, FEJLET)

# R10 (sikkerhedsplanen del 1, Idas klik 9/12 spørgsmål 2): løfte 9 læser portens eget resultat — morgentjekket starter aldrig en port nummer to
class TestR10Design(unittest.TestCase):
    def setUp(self):
        self.repo = mappe("3560", "3560"); self.ud = tempfile.mkdtemp()
        self.git = lambda repo, *a: {"HEAD": "aaaaaaa1", "origin/produktion": "bbbbbbb2"}.get(a[-1])
    def test_fil_med_anden_udgave(self):
        from sikkerhedschefen import port_resultat
        from sikkerhedschefen.tjek_design import tjek_design
        andet = mappe("3559", "3559"); port_resultat.skriv(andet, self.ud, 0)
        r = tjek_design(self.repo, mappe_=self.ud, git=self.git); self.assertEqual(r.tilstand, IKKE_TESTET); self.assertIn("3560", r.detalje)
    def test_roed_fil(self):
        from sikkerhedschefen import port_resultat
        from sikkerhedschefen.tjek_design import tjek_design
        port_resultat.skriv(self.repo, self.ud, 1)
        self.assertEqual(tjek_design(self.repo, mappe_=self.ud, git=self.git).tilstand, FEJLET)
    def test_groen_fil(self):
        from sikkerhedschefen import port_resultat
        from sikkerhedschefen.tjek_design import tjek_design
        port_resultat.skriv(self.repo, self.ud, 0)
        self.assertEqual(tjek_design(self.repo, mappe_=self.ud, git=self.git).tilstand, BESTAAET)
    def test_ingen_fil(self):
        from sikkerhedschefen.tjek_design import tjek_design
        r = tjek_design(self.repo, mappe_=self.ud, git=self.git); self.assertEqual(r.tilstand, IKKE_TESTET)
    def test_github_lagde_commit_i_produktion(self):
        from sikkerhedschefen.tjek_design import tjek_design
        r = tjek_design(self.repo, mappe_=self.ud, git=lambda repo, *a: "ccccccc3")
        self.assertEqual(r.tilstand, BESTAAET); self.assertIn("produktion", r.detalje)
    def test_starter_aldrig_porten(self):
        src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tjek_design.py"), encoding="utf-8").read()
        self.assertNotIn("koer.sh\"]", src); self.assertNotIn("subprocess.run([\"bash\"", src)
    def test_porten_skriver_resultatet(self):
        k = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "designlaas", "koer.sh"), encoding="utf-8").read()
        self.assertIn("port_resultat.py", k); self.assertIn("trap", k)

# R12 (sikkerhedsplanen del 1): hvert fejlet løfte skal have en række under »Åbne spærrer« i fejlloggen — rapporten siger, hvilke der mangler
class TestR12Fejllog(unittest.TestCase):
    LOG = """# FEJL OG SPÆRRER
## Åbne spærrer (læses af byggetråden før hvert nummer)
| 8/12 | Sikkerhedsrapporten: Løfte 36 og 44 · »I dag« | x |
| 8/12 | Sikkerhedsrapporten: løfte 1 · + Ny mappe | x |
## Lukkede (spærren er set falde på fejlen og bestå på rettelsen)
| 8/12 | Løfte 38 · lukket for længe siden | x |
"""
    def test_mangler_38(self):
        from sikkerhedschefen import samlet
        sti = os.path.join(tempfile.mkdtemp(), "FEJL OG SPÆRRER.md"); open(sti, "w", encoding="utf-8").write(self.LOG)
        tjek = [("a", (38,), lambda: [Resultat(38, "Tallene på Hjem", FEJLET, "null")]), ("b", (44,), lambda: [Resultat(44, "Små versaler", FEJLET, "")]),
                ("c", (1,), lambda: [Resultat(1, "Intet tabt", FEJLET, "")]), ("d", (36,), lambda: [Resultat(36, "Tekst", BESTAAET, "")])]
        d, fil = koersel(tjek, fejllog=sti)
        self.assertEqual(fil["fejllog"]["uden_raekke"], [38]); self.assertEqual(fil["fejllog"]["tilstand"], BESTAAET)
        self.assertIn("Fejlede løfter uden række i fejlloggen: 38", samlet.kort_rapport(d, d["_res"]))
    def test_en_linje_pr_loefte(self):
        from sikkerhedschefen import samlet
        d, fil = koersel([("a", (50,), lambda: [Resultat(50, "x", IKKE_TESTET, "erPersonNavn findes ikke\n    at evalFunction\nNode.js")])])
        linje = [l for l in samlet.kort_rapport(d, d["_res"]).splitlines() if "· 50" in l][0]
        self.assertIn("at evalFunction", linje)
    def test_ingen_fejllog(self):
        from sikkerhedschefen import samlet
        d, fil = koersel([("a", (38,), lambda: [Resultat(38, "x", FEJLET, "")])], fejllog="/findes/ikke/FEJL OG SPÆRRER.md")
        self.assertEqual(fil["fejllog"]["tilstand"], IKKE_TESTET)
        self.assertIn("IKKE TESTET", [l for l in samlet.kort_rapport(d, d["_res"]).splitlines() if "fejlloggen" in l][0])

# K1+K2 (del II, Ida 9/12 »Byg del 2 nu«): kundeadskillelse i den rigtige base — vurderingen prøvet med falske svar, intet net
def k1_svar(tabeller, admin=True):
    from sikkerhedschefen.tjek_adskillelse import MAERKE
    return json.dumps({"message": "Failed to run sql query: ERROR:  P0001: " + MAERKE + json.dumps({"admin_fundet": admin, "tabeller": tabeller})})
REN = {"tot": 5, "efter": 5, "anon": 0, "a": 1, "b": 1, "faelles": 0, "BA_egne": 1, "BA_retter": 0, "BA_sletter": 0, "BA_opretter": "42501:new row violates", "AB_egne": 1, "AB_retter": 0, "AB_sletter": 0, "AB_opretter": "42501:x"}
class TestK1Adskillelse(unittest.TestCase):
    def koer(self, tabeller, foer=None, efter=None):
        from sikkerhedschefen import tjek_adskillelse
        n = foer or {"public.kunde_maal": 5}
        tael = iter([n, efter or n])
        return tjek_adskillelse.koer(koer_sql=lambda q: k1_svar(tabeller), taelling=lambda: next(tael))
    def test_ren(self):
        ud = self.koer({"public.kunde_maal": REN}); self.assertEqual([r.tilstand for r in ud], [BESTAAET] * 3)
    def test_faelles_raekker(self):
        ud = self.koer({"public.kunde_maal": dict(REN, faelles=2)}); r = [x for x in ud if x.tilstand == FEJLET][0]; self.assertIn("kunde_maal", r.detalje)
    def test_b_retter_hos_a(self):
        ud = self.koer({"public.kunde_maal": dict(REN, BA_retter=1)}); self.assertIn(FEJLET, [x.tilstand for x in ud])
    def test_b_opretter_som_a(self):
        ud = self.koer({"public.kunde_maal": dict(REN, BA_opretter="lykkedes")}); self.assertIn(FEJLET, [x.tilstand for x in ud])
    def test_anonym_ser(self):
        ud = self.koer({"public.kunde_maal": dict(REN, anon=3)}); self.assertIn(FEJLET, [x.tilstand for x in ud])
    def test_katalog_maa_ses(self):
        ud = self.koer({"public.lektioner": dict(REN, anon=89, faelles=89), "public.kunde_maal": REN}); self.assertNotIn(FEJLET, [x.tilstand for x in ud])
    def test_rester_efter_koersel(self):
        ud = self.koer({"public.kunde_maal": REN}, foer={"public.kunde_maal": 5}, efter={"public.kunde_maal": 6})
        self.assertEqual(ud[1].tilstand, IKKE_TESTET); self.assertIn("kunde_maal", ud[1].detalje)
    def test_maaleren_naaede_ikke_frem(self):
        tomt = dict(REN, a=0, b=0, BA_egne=0, AB_egne=0)
        ud = self.koer({"public.kunde_maal": tomt}); self.assertIn("måleren nåede ikke frem", " ".join(r.detalje for r in ud))
    def test_intet_svar(self):
        from sikkerhedschefen import tjek_adskillelse
        ud = tjek_adskillelse.koer(koer_sql=lambda q: '{"message":"timeout"}', taelling=lambda: {})
        self.assertEqual(ud[0].tilstand, IKKE_TESTET)
    def test_modproeven_skrives_ind_i_blokken(self):
        from sikkerhedschefen.tjek_adskillelse import blok
        self.assertIn("using (true)", blok("kunde_kommentarer")); self.assertNotIn("k1_modproeve", blok())
        with self.assertRaises(ValueError): blok("x; drop table y")

# K3 (del II): anonymt POST mod hver funktion — falske svar, intet net
class TestK3FunktionerPost(unittest.TestCase):
    def koer(self, svar):
        from sikkerhedschefen import tjek_funktioner_post
        d = tempfile.mkdtemp(); open(os.path.join(d, "index.html"), "w").write('SUPABASE_URL = "https://x.supabase.co"; SUPABASE_ANON_KEY = "k"; functions/v1/ai-kollega functions/v1/kunde-slet functions/v1/nyhedsbrev-tilmeld')
        return tjek_funktioner_post.koer(d, post=lambda url, k: svar[url.rsplit("/", 1)[1]], udrullede=lambda: set(svar))
    def test_alle_afviser(self):
        ud = self.koer({"ai-kollega": (401, ""), "kunde-slet": (401, ""), "nyhedsbrev-tilmeld": (400, ""), "stripe-koeb": (401, "")})
        self.assertEqual(ud[0].tilstand, BESTAAET)
    def test_funktion_uden_kontrol(self):
        ud = self.koer({"ai-kollega": (500, '{"error":"SyntaxError"}'), "kunde-slet": (401, ""), "nyhedsbrev-tilmeld": (400, ""), "stripe-koeb": (401, "")})
        self.assertEqual(ud[0].tilstand, FEJLET); self.assertIn("ai-kollega", ud[0].detalje)
    def test_aaben_svarer_2xx(self):
        ud = self.koer({"ai-kollega": (401, ""), "kunde-slet": (401, ""), "nyhedsbrev-tilmeld": (200, "ok"), "stripe-koeb": (401, "")})
        self.assertEqual(ud[0].tilstand, FEJLET)
    def test_ikke_udrullet(self):
        ud = self.koer({"ai-kollega": (404, ""), "kunde-slet": (401, ""), "nyhedsbrev-tilmeld": (400, ""), "stripe-koeb": (401, "")})
        self.assertEqual(ud[0].tilstand, IKKE_TESTET)
    def test_roller_ikke_proevet(self):
        ud = self.koer({"ai-kollega": (401, ""), "kunde-slet": (401, ""), "nyhedsbrev-tilmeld": (400, ""), "stripe-koeb": (401, "")})
        self.assertEqual(ud[1].tilstand, IKKE_TESTET)

# Spærren for fejlen 9/12 »ai-kollega og ide-quiz kører uden login« (Idas klik »Ja, luk dem«)
GAMMEL_FN = 'Deno.serve(async (req) => {\n  if (req.method === "OPTIONS") return new Response("ok");\n  const b = await req.json();\n  await fetch("https://api.anthropic.com/v1/messages");\n});'
NY_FN = 'Deno.serve(async (req) => {\n  if (req.method === "OPTIONS") return new Response("ok");\n  const jwt = String(req.headers.get("Authorization") ?? "");\n  if (!jwt) return new Response("", { status: 401 });\n  const b = await req.json();\n});'
class TestAiFunktionerKraeverLogin(unittest.TestCase):
    def mappe(self, kode):
        d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, "ai-kollega")); open(os.path.join(d, "ai-kollega", "index.ts"), "w").write(kode); return d
    def test_funktion_uden_vagt_fanges(self):
        from sikkerhedschefen.tjek_funktioner_post import funktioner_uden_vagt
        self.assertEqual(funktioner_uden_vagt(self.mappe(GAMMEL_FN)), ["ai-kollega"]); self.assertEqual(funktioner_uden_vagt(self.mappe(NY_FN)), [])
    def test_urnoegle_med_enkelte_anfoerselstegn(self):   # 22/12 (løfte 18): profil-mail skriver headers.get('x-ur-noegle')
        from sikkerhedschefen.tjek_funktioner_post import funktioner_uden_vagt
        self.assertEqual(funktioner_uden_vagt(self.mappe("Deno.serve(async(req)=>{if(!samme(String(req.headers.get('x-ur-noegle')||''),key))return svar({},401);const b=await req.json();});")), [])
        self.assertEqual(funktioner_uden_vagt(self.mappe("Deno.serve(async(req)=>{const b=await req.json();if(!samme(String(req.headers.get('x-ur-noegle')||''),key))return svar({},401);});")), ["ai-kollega"])
    def test_app_med_offentlig_noegle_fanges(self):
        from sikkerhedschefen.tjek_funktioner_post import app_kalder_med_offentlig_noegle as f
        gammel = 'const res = await fetch(window.SUPABASE_URL + "/functions/v1/ai-kollega", {\n  method: "POST",\n  headers: { "Authorization": "Bearer " + window.SUPABASE_ANON_KEY, "apikey": window.SUPABASE_ANON_KEY },'
        self.assertEqual(len(f(gammel)), 1)
        self.assertEqual(f(gammel.replace('"Bearer " + window.SUPABASE_ANON_KEY', '"Bearer " + (await aiLoginToken())')), [])
        self.assertEqual(f(gammel.replace("ai-kollega", "nyhedsbrev-tilmeld")), [])   # bevidst åben
    def test_repoet_er_rent(self):   # PORTENS SPÆRRE: falder på index.html og supabase/functions, som de var før rettelsen
        from sikkerhedschefen.tjek_funktioner_post import kilde
        rod = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
        r = kilde(rod); self.assertEqual(r.tilstand, BESTAAET, r.detalje)

# 12/12 (rapporten 10.04, løfte 50 »erPersonNavn findes ikke«): funktionen bruger SYSTEM_NAVNE fra linjen over; prøven skal tage konstanten med og stadig fange en for venlig funktion
class TestPersonNavnKonstant(unittest.TestCase):
    def _repo(self, krop):
        d = tempfile.mkdtemp(); open(os.path.join(d, "index.html"), "w").write('x\nconst SYSTEM_NAVNE = ["delt", "config"];   /* note */\nfunction erPersonNavn(n) { n = String(n || "").trim(); ' + krop + ' }\n'); return d
    def _funk(self, d):
        import sikkerhedschefen.tjek_dbregler as db
        gl = db.sql; db.sql = lambda q: (_ for _ in ()).throw(RuntimeError("ingen base i prøven"))
        try:
            from sikkerhedschefen.tjek_personer import koer
            return [r for r in koer(d) if r.navn.startswith("erPersonNavn")]
        finally: db.sql = gl
    def test_konstanten_kommer_med(self):
        r = self._funk(self._repo('return !!n && SYSTEM_NAVNE.indexOf(n.toLowerCase()) < 0 && n.indexOf("@") === -1 && !/^[a-z0-9]+(_[a-z0-9]+)+$/.test(n) && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(n);'))
        self.assertEqual([x.tilstand for x in r], [BESTAAET])
    def test_for_venlig_funktion_fanges(self):
        r = self._funk(self._repo('return !!n || SYSTEM_NAVNE.length > 0;'))
        self.assertEqual([x.tilstand for x in r], [FEJLET])

# 12/12 (løfte 18): serveren skal køre repoets udgave — ai-kollega og ide-quiz kørte en udgave uden login, mens repoet havde vagten
class TestUdrulning(unittest.TestCase):
    REPO = '// hoved\nDeno.serve(async (req: Request) => {\n  const jwt: string = String(req.headers.get("Authorization") ?? "");\n  if (!jwt) return new Response("nej", { status: 401 });\n  let krop: { a?: string } = {};\n  return new Response(JSON.stringify(krop), { status: 200 });\n});\n'
    SERVER_ENS = b'\x00eszip// hoved\nDeno.serve(async (req)=>{\n  const jwt = String(req.headers.get("Authorization") ?? "");\n  if (!jwt) return new Response("nej", {\n    status: 401\n  });\n  let krop = {};\n  return new Response(JSON.stringify(krop), {\n    status: 200\n  });\n});\n'
    SERVER_GAMMEL = b'\x00eszip// hoved\nDeno.serve(async (req)=>{\n  let krop = {};\n  return new Response(JSON.stringify(krop), {\n    status: 200\n  });\n});\n'
    def _repo(self):
        d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, "supabase", "functions", "ai-kollega")); open(os.path.join(d, "supabase", "functions", "ai-kollega", "index.ts"), "w").write(self.REPO); return d
    def test_samme_udgave_er_bestaaet(self):
        from sikkerhedschefen.tjek_udrulning import koer
        self.assertEqual(koer(self._repo(), hent=lambda f: self.SERVER_ENS)[0].tilstand, BESTAAET)
    def test_gammel_udgave_paa_serveren_er_fejlet(self):
        from sikkerhedschefen.tjek_udrulning import koer
        r = koer(self._repo(), hent=lambda f: self.SERVER_GAMMEL)[0]
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("ai-kollega", r.detalje)
    def test_mangler_paa_serveren_er_fejlet(self):
        import urllib.error
        from sikkerhedschefen.tjek_udrulning import koer
        def hent(f): raise urllib.error.HTTPError("u", 404, "ikke fundet", {}, None)
        self.assertEqual(koer(self._repo(), hent=hent)[0].tilstand, FEJLET)
    def test_funktion_kun_paa_serveren_er_fejlet(self):
        from sikkerhedschefen.tjek_udrulning import koer
        r = koer(self._repo(), hent=lambda f: self.SERVER_ENS, liste=lambda: ["ai-kollega", "uge-rapport"])[0]
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("uge-rapport", r.detalje)
    def test_samme_funktioner_begge_veje_er_bestaaet(self):
        from sikkerhedschefen.tjek_udrulning import koer
        self.assertEqual(koer(self._repo(), hent=lambda f: self.SERVER_ENS, liste=lambda: ["ai-kollega"])[0].tilstand, BESTAAET)
    def _kort(self, kode):
        import json as _j
        return b'\x00eszip' + ('{"version":3,"sources":["source/index.ts"],"sourcesContent":[' + _j.dumps(kode) + '],"mappings":""}').encode()
    def test_hjaelper_over_deno_serve_tjekkes(self):
        # 12/12: en forskel i en hjælpefunktion over Deno.serve (mail-send, modul-mail) blev ikke set af den første udgave
        from sikkerhedschefen.tjek_udrulning import koer
        self.assertEqual(koer(self._repo(), hent=lambda f: self._kort(self.REPO), liste=lambda: ["ai-kollega"])[0].tilstand, BESTAAET)
        anden = "function h() { return '<ul style=\"\"margin:0'; }\n" + self.REPO
        r = koer(self._repo(), hent=lambda f: self._kort(anden), liste=lambda: ["ai-kollega"])[0]
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("ai-kollega", r.detalje)
    # 19/12 (Le Chef): instagram-maaling er en valgt, kendt forskel — men kun så længe serveren kører præcis den gemte udgave
    def _kendt_repo(self, kendt_kode):
        d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, "supabase", "functions", "instagram-maaling")); os.makedirs(os.path.join(d, "tools", "sikkerhedschefen", "kendte_forskelle"))
        open(os.path.join(d, "supabase", "functions", "instagram-maaling", "index.ts"), "w").write(self.REPO)
        open(os.path.join(d, "tools", "sikkerhedschefen", "kendte_forskelle", "instagram-maaling.ts"), "w").write(kendt_kode); return d
    def test_kendt_forskel_er_bestaaet_med_navn(self):
        from sikkerhedschefen.tjek_udrulning import koer
        gammel = '// hoved\nDeno.serve(async (req) => {\n  let krop = {};\n  return new Response(JSON.stringify(krop), { status: 200 });\n});\n'
        r = koer(self._kendt_repo(gammel), hent=lambda f: self._kort(gammel), liste=lambda: ["instagram-maaling"])[0]
        self.assertEqual(r.tilstand, BESTAAET); self.assertIn("kendt forskel: instagram-maaling", r.detalje)
    def test_kendt_forskel_fejler_naar_serveren_aendrer_sig(self):
        from sikkerhedschefen.tjek_udrulning import koer
        gammel = '// hoved\nDeno.serve(async (req) => {\n  let krop = {};\n  return new Response(JSON.stringify(krop), { status: 200 });\n});\n'
        r = koer(self._kendt_repo(gammel), hent=lambda f: self._kort(gammel.replace("200", "201")), liste=lambda: ["instagram-maaling"])[0]
        self.assertEqual(r.tilstand, FEJLET); self.assertIn("instagram-maaling", r.detalje)
    def test_kendt_forskel_gaelder_kun_den_navngivne(self):
        from sikkerhedschefen.tjek_udrulning import koer
        r = koer(self._repo(), hent=lambda f: self.SERVER_GAMMEL)[0]
        self.assertEqual(r.tilstand, FEJLET)
    def test_server_kan_ikke_naas_er_ikke_testet(self):
        from sikkerhedschefen.tjek_udrulning import koer
        def hent(f): raise OSError("net")
        self.assertEqual(koer(self._repo(), hent=hent)[0].tilstand, IKKE_TESTET)

# 19/12 (Idas fire betingelser): tjekket skal fange en landingsside, der gemmer samtykket uden kryds, og en betingelse, der forsvinder fra koden
class TestAfklaring(unittest.TestCase):
    GOD = """<script id="eg-meta-afklaring-v1">box.innerHTML='<input type="checkbox">';input.checked=false;if(!input.checked)return;send({op:'create'});send({op:'revoke'});'#cookie_action_close_header_reject'</script>"""
    def test_landingssiden_i_orden(self):
        from sikkerhedschefen.tjek_afklaring import landingssiden
        self.assertEqual(landingssiden(self.GOD), [])
    def test_samtykke_uden_kryds_fanges(self):
        from sikkerhedschefen.tjek_afklaring import landingssiden
        self.assertTrue(landingssiden(self.GOD.replace("if(!input.checked)return;", "")))
        self.assertTrue(landingssiden(self.GOD.replace("input.checked=false", "input.checked=true")))
    def test_signal_uden_for_scriptet_fanges(self):
        from sikkerhedschefen.tjek_afklaring import landingssiden
        self.assertTrue(landingssiden('<script>fetch("/functions/v1/afklaring-signal")</script>'))
    def test_betingelse_der_forsvinder_fejler(self):
        from sikkerhedschefen.tjek_afklaring import koer
        r = koer(".", prove=lambda repo: {"B1": ["booking godtog en session med payment_status ikke paid"], "B2": [], "B3": [], "B4": []}, side=lambda: self.GOD)
        self.assertEqual([x.tilstand for x in r], [FEJLET, BESTAAET, BESTAAET, BESTAAET])
    def test_alle_fire_bestaaet(self):
        from sikkerhedschefen.tjek_afklaring import koer
        r = koer(".", prove=lambda repo: {"B1": [], "B2": [], "B3": [], "B4": []}, side=lambda: self.GOD)
        self.assertEqual([x.tilstand for x in r], [BESTAAET] * 4)
    def test_rigtig_prove_paa_repoet(self):
        # kører prove_afklaring.mjs på repoets egne kilder: B1–B3 skal bestå; B4 består først, når loftet er lagt op og flettet ind
        import subprocess
        if subprocess.run(["node", "-e", "process.exit(typeof require('module').stripTypeScriptTypes==='function'?0:1)"], capture_output=True).returncode != 0:
            self.skipTest("Node uden stripTypeScriptTypes (under 22.13, fx GitHubs designlås-kørsel på Node 20) — måles på Macen og i morgentjekket")
        from sikkerhedschefen.tjek_afklaring import koer_prove
        d = koer_prove(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
        self.assertEqual((d["B1"], d["B2"], d["B3"]), ([], [], []))

# LÆKKEN 18/12 (Le Chef: 1.240 tmp*.js à 6,6 MB i TMPDIR fyldte Idas Mac): syntakstjekket må aldrig efterlade sine midlertidige filer
class TestSyntaksRydder(unittest.TestCase):
    def test_ingen_tmp_tilbage(self):
        from sikkerhedschefen.tjek_syntaks import tjek_syntaks
        import glob
        d = tempfile.mkdtemp()
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write("<script>var a = 1;</script><script>function b() { return 2; }</script>")
        foer = set(glob.glob(os.path.join(tempfile.gettempdir(), "tmp*.js")))
        tjek_syntaks(d)
        efter = set(glob.glob(os.path.join(tempfile.gettempdir(), "tmp*.js")))
        self.assertEqual(efter - foer, set(), "syntakstjekket efterlod midlertidige .js-filer")

if __name__ == "__main__":
    unittest.main()
