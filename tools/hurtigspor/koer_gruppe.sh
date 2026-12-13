#!/bin/bash
# HURTIGSPORET: koerer ÉN gruppe af designlaasens proever (se del_koer.py). Bruges af .github/workflows/hurtigspor.yml.
#   bash tools/hurtigspor/koer_gruppe.sh <gruppe> [--ikke-blokerende]
# · Gruppen proeves én gang til efter 20 sek., hvis den falder (CLAUDE.md »Rettelser ud samme dag« pkt. 4) — kun gruppen, ikke hele porten.
# · HVERT fund staar som ::error med gruppens navn. Falder gruppen uden en eneste FEJL-linje, skrives de sidste linjer som ::error,
#   saa en roed koersel aldrig kun siger »exit code 1« (v3621 11/12).
# · Groen i andet forsoeg = ustabil: skrives som ::warning og i resumeet, saa proeven kan rettes (aldrig bare slettes).
set -u
G="${1:?gruppe}"; IKKE_BLOK="${2:-}"
ROD="$(cd "$(dirname "$0")/../.." && pwd)"
ARB="${RUNNER_TEMP:-$HOME/Energida-byg-hurtigspor}/hurtigspor-$G-$$"
mkdir -p "$ARB"
trap 'rm -rf "$ARB"' EXIT
python3 "$ROD/tools/hurtigspor/del_koer.py" skriv "$ARB/skript" >/dev/null || exit 1
S="$ARB/skript/gruppe-$G.sh"
[ -f "$S" ] || { echo "::error title=Hurtigsporet::gruppen »$G« findes ikke"; exit 1; }
export HURTIGSPOR_ROD="$ROD"
OVS="Gruppe $G"
noter() {  # $1 = log, $2 = niveau (error/warning)
  # FEJL-linjerne OG proevernes egne fundlinjer uden ordet FEJL (fx »SELE UX hjem · fliser med kant …« — derfor stod v3621 kun med »exit code 1«)
  local n; n=$( { grep -a "FEJL" "$1" | grep -v "fund staar ovenfor\|afvigelser staar ovenfor\|maalingen sagde ikke OK\|i alt:\|maales i en anden gruppe";
    grep -a "SELE [A-ZÆØÅ0-9-]* " "$1" | grep -v " OK\|OK:\|RAPPORT\|IKKE MAALT\|IKKE TESTET\|SELE chromium\| SUM 0 \|FEJL"; } | awk '!set[$0]++' | head -25)
  if [ -n "$n" ]; then
    echo "$n" | while IFS= read -r l; do echo "::$2 title=$OVS — her afviger siden::$l"; done
  else
    echo "::$2 title=$OVS faldt uden en FEJL-linje — de sidste linjer::$(grep -av '^HURTIGSPOR TID' "$1" | tail -12 | tr '\n' ' ' | cut -c1-900)"
  fi
  grep -a "SELE [A-Z0-9ÆØÅ-]* [A-ZÆØÅ ]*IKKE \(MAALT\|TESTET\)" "$1" | head -5 | while IFS= read -r l; do echo "::notice title=$OVS — ikke maalt her::$l"; done
}
tider() {
  local t; t=$(grep -a "^HURTIGSPOR TID" "$1" | sort -k4 -n -r | head -8 | awk '{printf "%s %ss · ", $3, $4}')
  echo "::notice title=$OVS — hvor tiden gik::$t"
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && grep -a "^HURTIGSPOR TID\|^HURTIGSPOR GRUPPE" "$1" | sed 's/^/    /' >> "$GITHUB_STEP_SUMMARY"
  return 0
}
udfald() {  # KUN efter-udgivelsen (Ida 12/12: »det er virkelig vigtigt vi fanger alle fejl som hak efter så!!!«) — $@ = logfilerne
  # De tre maalinger i rigtig tid faar ét fast sted: kørslens resumé med GROEN/ROED/IKKE MAALT, og hver roed/ikke maalt er en ::error.
  # Et hak, der ikke staar i tools/hurtigspor/kendte-hak.txt, er NYT og faar sin egen ::error. Kendte hak er stadig roede — de er bare ikke nye.
  [ "$G" = "efter-udgivelsen" ] || return 0
  local V; V=$(tr -d '[:space:]' < "$ROD/version.txt" 2>/dev/null)
  local K="$ROD/tools/hurtigspor/kendte-hak.txt" alle; alle=$(cat "$@")
  rm -f "$ARB/nye-hak.md"
  { echo "## Maalingen efter udgivelsen · v$V"; echo "| Maaling | Udfald |"; echo "|---|---|"; } > "$ARB/udfald.md"
  local navn tag u fund
  for par in "HAK:Hakjaegeren" "MELLEMTILSTANDE:Mellemtilstandene" "BRIEFRT:Briefen i rigtig tid"; do
    tag=${par%%:*}; navn=${par#*:}
    fund=$(echo "$alle" | grep -a "SELE $tag FEJL" | grep -v "FEJL: [0-9]* fund" | awk '!s[$0]++')
    if echo "$alle" | grep -aq "SELE $tag FEJL"; then u="ROED ($(echo "$fund" | grep -c .) fund)"
    elif echo "$alle" | grep -aq "SELE $tag IKKE MAALT"; then u="IKKE MAALT"
    elif echo "$alle" | grep -aq "SELE $tag IKKE TESTET"; then u="IKKE TESTET ($(echo "$alle" | grep -a "SELE $tag IKKE TESTET" | awk '!s[$0]++' | grep -c .) klik fandt ikke deres knap)"
    elif echo "$alle" | grep -aq "SELE $tag OK"; then u="GROEN"
    else u="IKKE MAALT (ingen linje)"; fi
    echo "| $navn | $u |" >> "$ARB/udfald.md"
    case "$u" in GROEN) ;; *) echo "::error title=EFTER UDGIVELSEN v$V: $navn er $u::se fundene i jobbet efter-udgivelsen — skal rettes (FEJL OG SPÆRRER.md), tærsklen lempes ikke";; esac
    if [ "$tag" = HAK ] && [ -n "$fund" ]; then
      echo "$fund" | sed -E 's/^.*SELE HAK FEJL: ([0-9]+ px · [^·]+) ·.*$/\1/; s/ *$//' | awk '!s[$0]++' | while IFS= read -r k; do   # ét NYT HAK pr. sideskift, selv om begge forsoeg fandt det
        if ! grep -qxF "$k" "$K" 2>/dev/null; then
          echo "::error title=NYT HAK efter udgivelsen v$V (fandtes ikke før)::$k"
          echo "- **NYT HAK:** $k" >> "$ARB/nye-hak.md"
        fi
      done
    fi
  done
  [ -f "$ARB/nye-hak.md" ] && { echo; cat "$ARB/nye-hak.md"; } >> "$ARB/udfald.md"
  cat "$ARB/udfald.md"
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && cat "$ARB/udfald.md" >> "$GITHUB_STEP_SUMMARY"
  return 0
}
L1="$ARB/forsoeg1.log"; L2="$ARB/forsoeg2.log"
bash "$S" 2>&1 | tee "$L1"; R=${PIPESTATUS[0]}
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "### $OVS" >> "$GITHUB_STEP_SUMMARY"
if [ "$R" = 0 ]; then tider "$L1"; udfald "$L1"; exit 0; fi
echo "Foerste forsoeg i $G fejlede - proever gruppen igen om 20 sekunder"; sleep 20
bash "$S" 2>&1 | tee "$L2"; R=${PIPESTATUS[0]}
tider "$L2"
udfald "$L1" "$L2"   # begge forsoeg: et hak i foerste forsoeg staar aldrig uset
if [ "$R" = 0 ]; then
  noter "$L1" warning
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**Ustabil: groen i andet forsoeg.** Foerste forsoeg fandt:"; grep -a FEJL "$L1" | head -8 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi
noter "$L2" error
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**Roed i begge forsoeg:**"; grep -a FEJL "$L2" | head -20 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
[ "$IKKE_BLOK" = "--ikke-blokerende" ] && { echo "::warning title=$OVS::groenheden afgoeres ikke her (karantaene eller maaling efter udgivelsen) — fundene staar ovenfor"; exit 1; }
exit 1
