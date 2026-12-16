"""HAKFORB16 (fejltråden 16/12 for Le Chef, vej A — HAK 1440: Brief ↔ Kalender og browserens Tilbage/Frem frøs 440–590 ms ved CPU'en sat 16 gange ned, som GitHubs maskine).
Kører hakjægerens scener på 1440 i rigtig tid; CPU'en sættes 16 gange ned, når appen er startet. Måler den samlede tid i skHoldForbered (forberedelsen af den nye side) over alle scener.
Grænse: under 70 % af 3741's (8467bff6) tid, målt på denne Mac 16/12: GRUNDLINJE_MS. Kun Macen (GitHubs maskine er en anden).
Kør: python3 tools/sikkerhedschefen/tjek_hakforb.py [repo]"""
import os, sys
HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
GRUNDLINJE_MS = 5029   # 3741 (8467bff6) målt 3 gange 16/12: 5148, 4970, 5029 ms (median); vej A: 3089, 3025, 3130
FORKODE = r"""(function () {
  var F = window.__HAKFORB = { ms: 0, n: 0 }, o = window.skHoldForbered;
  if (typeof o === "function") window.skHoldForbered = function () { var t = performance.now(); try { return o.apply(this, arguments); } finally { F.ms += performance.now() - t; F.n++; } };
  var lg = console.log; console.log = function (x) { if (typeof x === "string" && x.indexOf("@@") === 0) { try { var d = JSON.parse(x.slice(2, x.lastIndexOf("@@"))); d.forb = { ms: Math.round(F.ms), n: F.n, pakket: typeof o === "function" }; x = "@@" + JSON.stringify(d) + "@@"; } catch (e) {} } return lg.apply(console, [x].concat([].slice.call(arguments, 1))); };
  lg.call(console, "STRUP NU");
})();
"""
def maal(repo):
    os.environ["HAK_STRUP"] = "16"; os.environ["HAK_STRUP_EFTER"] = "1"
    import sikkerhedschefen.tjek_hak as th
    d = th.jaeger(repo, 1440, forkode=FORKODE, raa=True)
    return (d or {}).get("forb")
if __name__ == "__main__":
    a = sys.argv[1:]; repo = next((x for x in a if not x.startswith("--")), os.path.dirname(os.path.dirname(HER)))
    f = maal(repo)
    if not f or not f.get("pakket") or not f.get("n"): print("SELE HAKFORB16 FEJL 1440: ingen måling (%s)" % f); sys.exit(1)
    if "--raa" in a or GRUNDLINJE_MS is None: print("SELE HAKFORB16 MAALT 1440: %d ms i %d forberedelser" % (f["ms"], f["n"])); sys.exit(0)
    g = int(GRUNDLINJE_MS * 0.7)
    print(("SELE HAKFORB16 OK 1440: forberedelsen %d ms i %d skift (grænse %d = 70 %% af 3741's %d)" if f["ms"] < g else "SELE HAKFORB16 FEJL 1440: forberedelsen %d ms i %d skift (grænse %d = 70 %% af 3741's %d)") % (f["ms"], f["n"], g, GRUNDLINJE_MS))
