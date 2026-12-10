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

if __name__ == "__main__":
    unittest.main()
