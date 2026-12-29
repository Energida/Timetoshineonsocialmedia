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
# UDLÆGNINGSREGLEN (Ida 21/12, klik »Ja, sådan«: »ALLE tjek kører før produktion«): hurtigspor.yml's job »efter-udgivelsen« kalder stadig denne fil med
# gruppen »efter-udgivelsen« (filen under .github kan ikke ændres med nøglen uden »workflow«-adgang). Den gruppe findes ikke længere: hakjægeren, mellemtilstandene og
# briefen i rigtig tid måles i porten FØR udgiv (rigtig-tid-1/-2). Her måles KUN, at live (b2b og admin) er byte for byte den udgivne index.html.
if [ "$G" = "efter-udgivelsen" ]; then
  # EFTERKONTROL-CACHE (Idas klik 29/12 kl. ca. 19.30 hos Chef, ordret: »Ja, den må vente 5 min«; kortets spørgsmål: »Må kontrollen efter en udlægning
  # spørge igen i op til 5 minutter, før den melder rød? … Kravet om, at live er præcis den godkendte udgave, bliver stående.«): 4059's efterkontrol
  # var rød, fordi b2b's cache i ÉT kald gav den forrige index.html. Nu spørges igen hvert 20. sek. i HØJST 300 sek. (5 min); kravet er uændret:
  # b2b og admin skal være byte for byte den udgivne index.html — ellers rød. EFTER_URL/EFTER_VENT findes kun til spærrens modprøve (lokal server);
  # EFTER_VENT kan aldrig give mere end 300 sek.
  V=$(tr -d '[:space:]' < "$ROD/version.txt"); S1=$(shasum -a 256 "$ROD/index.html" | cut -c1-12)
  MAKS=${EFTER_VENT:-300}; [ "$MAKS" -gt 300 ] 2>/dev/null && MAKS=300
  for h in b2b admin; do
    U="${EFTER_URL:-https://$h.energida.dk}"; U="${U//\{h\}/$h}"; START=$(date +%s); F="${RUNNER_TEMP:-/tmp}/live-$h.html"
    while :; do
      LV=$(curl -s --max-time 10 "$U/version.txt?t=$(date +%s)" | tr -d '[:space:]')
      if [ -n "$LV" ] && [ "$LV" -gt "$V" ] 2>/dev/null; then echo "::notice title=Afloest::$h er allerede v$LV"; break; fi
      curl -s --compressed --max-time 180 "$U/?t=$(date +%s)" -o "$F"
      if cmp -s "$F" "$ROD/index.html"; then echo "$h: live index.html er byte for byte v$V ($S1) efter $(( $(date +%s) - START )) sek. — alle prøver er målt FØR produktion"; break; fi
      if [ $(( $(date +%s) - START )) -ge "$MAKS" ]; then
        echo "::error title=$h viser ikke udgaven v$V::live index.html ($(shasum -a 256 "$F" | cut -c1-12), $(wc -c < "$F") byte) er ikke v$V ($S1) efter $(( $(date +%s) - START )) sek. (spurgt igen hvert 20. sek. i op til $MAKS sek.)"; exit 1; fi
      echo "$h: endnu ikke v$V ($(shasum -a 256 "$F" | cut -c1-12)) — spørger igen om 20 sek."; sleep 20
    done
  done
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "## Live er udgaven v$V ($S1) · alle prøver blev målt før produktion" >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi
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
UDFALD_ROED=0
udfald() {  # KUN rigtig-tid-1/-2 (Ida 12/12: »det er virkelig vigtigt vi fanger alle fejl som hak efter så!!!«; UDLÆGNINGSREGLEN 21/12: FØR produktion) — $@ = logfilerne
  # De tre maalinger i rigtig tid faar ét fast sted: kørslens resumé med GROEN/ROED/IKKE MAALT, og hver roed/ikke maalt er en ::error, der STOPPER udgaven.
  # Et hak, der ikke staar i tools/hurtigspor/kendte-hak.txt, er NYT og faar sin egen ::error. Kendte hak er stadig roede — de er bare ikke nye.
  local PAR
  case "$G" in rigtig-tid-1) PAR="MELLEMTILSTANDE:Mellemtilstandene";; rigtig-tid-2) PAR="HAK:Hakjaegeren;BRIEFRT:Briefen i rigtig tid";; *) return 0;; esac
  local V; V=$(tr -d '[:space:]' < "$ROD/version.txt" 2>/dev/null)
  local K="$ROD/tools/hurtigspor/kendte-hak.txt" alle; alle=$(cat "$@")
  rm -f "$ARB/nye-hak.md"
  { echo "## Maalingen i rigtig tid FØR produktion · v$V · $G"; echo "| Maaling | Udfald |"; echo "|---|---|"; } > "$ARB/udfald.md"
  local navn tag u fund par PARS
  IFS=';' read -ra PARS <<< "$PAR"
  for par in "${PARS[@]}"; do
    tag=${par%%:*}; navn=${par#*:}
    fund=$(echo "$alle" | grep -a "SELE $tag FEJL" | grep -v "FEJL: [0-9]* fund" | awk '!s[$0]++')
    if echo "$alle" | grep -aq "SELE $tag FEJL"; then u="ROED ($(echo "$fund" | grep -c .) fund)"
    elif echo "$alle" | grep -aq "SELE $tag IKKE MAALT"; then u="IKKE MAALT"
    elif echo "$alle" | grep -aq "SELE $tag IKKE TESTET"; then u="IKKE TESTET ($(echo "$alle" | grep -a "SELE $tag IKKE TESTET" | awk '!s[$0]++' | grep -c .) klik fandt ikke deres knap)"
    elif echo "$alle" | grep -aq "SELE $tag OK"; then u="GROEN"
    else u="IKKE MAALT (ingen linje)"; fi
    echo "| $navn | $u |" >> "$ARB/udfald.md"
    case "$u" in GROEN) ;; *) UDFALD_ROED=1; echo "::error title=FØR PRODUKTION v$V: $navn er $u::se fundene i gruppen $G — udgaven stopper (kun hvis fundet også findes på live, går den videre som GAMMEL FEJL); tærsklen lempes ikke";; esac
    if [ "$tag" = HAK ] && [ -n "$fund" ]; then
      echo "$fund" | sed -E 's/^.*SELE HAK FEJL: ([0-9]+ px · [^·]+) ·.*$/\1/; s/ *$//' | awk '!s[$0]++' | while IFS= read -r k; do   # ét NYT HAK pr. sideskift, selv om begge forsoeg fandt det
        if ! grep -qxF "$k" "$K" 2>/dev/null; then
          echo "::error title=NYT HAK før produktion v$V (fandtes ikke før)::$k"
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
fund() {  # fundlinjerne i en log, som noter() ser dem, normaliseret til sammenligning: kun sekunder/millisekunder og versionsnummeret udjævnes
  { grep -a "FEJL" "$1" | grep -v "fund staar ovenfor\|afvigelser staar ovenfor\|maalingen sagde ikke OK\|i alt:\|maales i en anden gruppe";
    grep -a "SELE [A-ZÆØÅ0-9-]* " "$1" | grep -v " OK\|OK:\|RAPPORT\|SELE chromium\| SUM 0 \|FEJL"; } \
  | grep -av "^HURTIGSPOR TID" | sed -E 's/^[0-9T:.Z-]+ //; s/[0-9]+([.,][0-9]+)? ?(ms|sek\.?|s)\b/#t/g' \
  | sed -E "s/\b${VER_U:-x}\b/VER/g; s/\b${VER_L:-x}\b/VER/g" | awk '!s[$0]++' \
  | { local t; t=$(mktemp); cat > "$t"; python3 "$ROD/tools/hurtigspor/regel3_nye.py" fund "$t"; rm -f "$t"; } | grep -av '^$'   # REGEL3-HUL 23/12: oversigtslinjer (»SELE X SUM … fund«) er ikke fund
}
regel3() {  # UDLÆGNINGSREGLEN 21/12 pkt. 3 (Idas klik »Ja, sådan«): »Kun NYE fejl stopper. Porten måler live og udgaven, og en fejl, der også findes på live, stopper ikke, men bliver sin egen rettelse.«
  # $1 = udgavens log (andet forsøg). Samme gruppe, samme (udgavens) prøver, men sidens filer fra live (origin/produktion). Exit 0 = alle fund findes også på live.
  case "$G" in nedbrud|gem-og-sikkerhed|karantaene) echo "REGEL3: $G sammenlignes aldrig med live — hvert fund stopper"; return 1;; esac
  [ "$IKKE_BLOK" = "--ikke-blokerende" ] && return 1
  local U; U=$(fund "$1")
  [ -n "$U" ] || { echo "REGEL3: gruppen faldt uden en fundlinje — stopper"; return 1; }
  if echo "$U" | grep -aq "SELE KONTROL\|Syntaks\|Versionsnummer\|NEDBRUD\|test_lag1\|SIKKERHED"; then echo "REGEL3: fund i 1:1-kontrollen, syntaks, nedbrud eller sikkerhed — stopper altid"; return 1; fi
  git -C "$ROD" fetch -q origin produktion 2>/dev/null
  git -C "$ROD" rev-parse -q --verify origin/produktion >/dev/null || { echo "REGEL3: origin/produktion findes ikke — stopper"; return 1; }
  local LIVE="$ARB/live"; mkdir -p "$LIVE"
  git -C "$ROD" archive HEAD | tar -x -C "$LIVE" || return 1                                     # udgavens prøver (tools/, .github/)
  git -C "$ROD" archive origin/produktion -- . ':(exclude)tools' ':(exclude).github' | tar -x -C "$LIVE" || return 1   # live-sidens filer
  ( cd "$LIVE" && git init -q && git add -A && git -c user.name=r3 -c user.email=r3@x commit -qm live ) >/dev/null 2>&1
  VER_U=$(tr -d '[:space:]' < "$ROD/version.txt"); VER_L=$(tr -d '[:space:]' < "$LIVE/version.txt")
  echo "REGEL3: gruppen $G falder i begge forsøg på v$VER_U — måler samme gruppe med samme prøver på live v$VER_L"
  python3 "$LIVE/tools/hurtigspor/del_koer.py" skriv "$ARB/live-skript" >/dev/null 2>&1 || { echo "REGEL3: kunne ikke dele live-træet — stopper"; return 1; }
  HURTIGSPOR_ROD="$LIVE" bash "$ARB/live-skript/gruppe-$G.sh" > "$ARB/live.log" 2>&1
  U=$(fund "$1"); local LV; LV=$(fund "$ARB/live.log")
  local NYE; NYE=$(echo "$U" | grep -vxF -f <(echo "$LV"))
  local GAMLE; GAMLE=$(echo "$U" | grep -xF -f <(echo "$LV"))
  # REGEL3-HUL 23/12: et fund fra en spærre, udgaven selv har lagt ind eller ændret (nye »+«-linjer i koer.sh, nye/ændrede prøver og kilde-tjek), er altid NYT —
  # en ny spærre falder altid på live, så »findes også på live« siger intet om den.
  local TG="$ARB/egne-tags.txt" FU="$ARB/fund-udgave.txt"
  { git -C "$ROD" diff origin/produktion HEAD -- tools/designlaas/koer.sh | grep -a '^+' ; git -C "$ROD" diff --name-only origin/produktion HEAD -- tools/designlaas tools/sikkerhedschefen | grep -a '\.\(js\|py\|mjs\)$' | while IFS= read -r f; do [ -f "$ROD/$f" ] && cat "$ROD/$f"; done; } | grep -ao 'SELE [A-ZÆØÅ0-9-]*' | sort -u > "$TG"
  echo "$GAMLE" > "$FU"; local EGNE; EGNE=$(python3 "$ROD/tools/hurtigspor/regel3_nye.py" egne "$FU" "$TG" | grep -av '^$')
  if [ -n "$EGNE" ]; then NYE=$(printf "%s\n%s" "$NYE" "$EGNE" | grep -av '^$'); GAMLE=$(echo "$GAMLE" | grep -vxF -f <(echo "$EGNE")); fi
  local GF="$ROD/../gamle-fejl-$G.md"   # står i kørslens resumé og som ::error (læses af byggetråden via annotationerne)
  if [ -n "$NYE" ]; then
    echo "$NYE" | head -25 | while IFS= read -r l; do echo "::error title=$OVS — NY FEJL (findes ikke på live v$VER_L)::$l"; done
    [ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**NYE fund (ikke på live v$VER_L) — udgaven stopper:**"; echo "$NYE" | head -25 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
    return 1
  fi
  { echo "# GAMLE FEJL · gruppe $G · udgave v$VER_U · live v$VER_L"; echo "Hvert fund findes også på live. Udgaven går videre; hvert fund skrives i FEJL OG SPÆRRER.md som sin egen rettelse samme tur."; echo "$GAMLE" | sed 's/^/- /'; } > "$GF"
  echo "$GAMLE" | head -25 | while IFS= read -r l; do echo "::error title=$OVS — GAMMEL FEJL (findes også på live v$VER_L) · skal rettes som sin egen udgave::$l"; done
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**GAMLE fund (findes også på live v$VER_L) — stopper ikke, men skal rettes:**"; echo "$GAMLE" | head -25 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
  return 0
}
L1="$ARB/forsoeg1.log"; L2="$ARB/forsoeg2.log"
bash "$S" 2>&1 | tee "$L1"; R=${PIPESTATUS[0]}
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "### $OVS" >> "$GITHUB_STEP_SUMMARY"
if [ "$R" = 0 ]; then tider "$L1"; udfald "$L1"; [ "$UDFALD_ROED" = 0 ] && exit 0; R=1; echo "Maalingen i rigtig tid er ikke GROEN - proever gruppen igen om 20 sekunder"; fi
echo "Foerste forsoeg i $G fejlede - proever gruppen igen om 20 sekunder"; sleep 20
bash "$S" 2>&1 | tee "$L2"; R=${PIPESTATUS[0]}
tider "$L2"
UDFALD_ROED=0; udfald "$L1" "$L2"   # begge forsoeg: et hak i foerste forsoeg staar aldrig uset
[ "$R" = 0 ] && [ "$UDFALD_ROED" = 1 ] && R=1
if [ "$R" = 0 ]; then
  noter "$L1" warning
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**Ustabil: groen i andet forsoeg.** Foerste forsoeg fandt:"; grep -a FEJL "$L1" | head -8 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi
noter "$L2" error
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "**Roed i begge forsoeg:**"; grep -a FEJL "$L2" | head -20 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
[ "$IKKE_BLOK" = "--ikke-blokerende" ] && { echo "::warning title=$OVS::groenheden afgoeres ikke her (karantaene) — fundene staar ovenfor"; exit 1; }
regel3 "$L2" && { echo "REGEL3: alle fund i $G findes også på live — udgaven går videre, fundene er GAMMEL FEJL"; exit 0; }
exit 1
