#!/bin/bash
# CHROME MED EN REN PROFILMAPPE, DER SLETTES BAGEFTER (Le Chef 14/12: disken på 96 % — hver testkørsel efterlod en scoped_dir-mappe på ca. 10 MB i
# ~/Library/Caches/Google/Chrome-headless; 373 på en time, 3,7 GB). Uden --user-data-dir lægger Chrome sine midlertidige mapper dér og rydder dem ikke.
# MÅLT 14/12: uden profil +2 scoped_dir pr. start, med profil +0. Hver start får sin egen friske mappe (selen gemmer i localStorage — en delt profil ville
# blande målingerne sammen), og mappen slettes, når Chrome slutter, også ved timeout (TERM/INT/HUP). En mappe, der blev efterladt af et SIGKILL, ryddes ved
# næste start, når den er over 15 min. gammel. Giver kalderen selv --user-data-dir (realtid.mjs, puppeteer), bruges den uændret.
# HJÆLPEPROCESSERNE MED (byggetråden 14/12: »3 Chrome-processer kører stadig« efter TERM på en travl maskine): Chromes renderer/gpu/netværk bærer samme
# --user-data-dir. Før mappen slettes, ventes der op til 10 sek. på, at ALLE processer med mappen er væk; de, der stadig lever, får KILL.
# INDPAKNINGEN PAKKER ALDRIG SIG SELV IND (CHROMERING, Le Chef 15/12: byggetrådens port i byg-276 og Studios port kl. 08.33 hang for evigt). MÅLT: med CHROME sat til
# husets indpakning (vaerktoej/chrome-ren.sh) satte koer.sh CHROME_EKTE til indpakningen selv; den indre fik --user-data-dir og kaldte »exec $EKTE« — sig selv — i ring.
# Er CHROME_EKTE en indpakning (denne eller en kopi — kendt på mærket CHROME_EKTE i filens start), bruges den rigtige Chrome i stedet; findes den ikke, stoppes der med det samme.
er_indpakning() { [ -f "$1" ] && head -c 4096 "$1" 2>/dev/null | grep -aq 'CHROME_EKTE'; }
rigtig_chrome() {
  local k; for k in "$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac/Chromium.app/Contents/MacOS/Chromium 2>/dev/null | tail -1)" \
    "$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux/chrome 2>/dev/null | tail -1)" "$(ls -d /opt/pw-browsers/chromium-*/chrome-linux/chrome 2>/dev/null | tail -1)" \
    "$(ls -d "$HOME"/Energida-byg-logs/maale-chrome/maale-chrome.sh 2>/dev/null)" \
    "$(command -v chromium 2>/dev/null)" "$(command -v chromium-browser 2>/dev/null)" "$(command -v google-chrome 2>/dev/null)"; do
    [ -n "$k" ] && [ -x "$k" ] && ! er_indpakning "$k" && { echo "$k"; return 0; }; done; return 1; }
EKTE="${CHROME_EKTE:-}"
case "$EKTE" in *"/Applications/Google Chrome.app"*) echo "chrome-ren.sh: CHROME_EKTE peger på Idas egen Chrome.app — brug Chrome for Testing i ~/Energida-byg-logs/maale-chrome" >&2; exit 2;; esac   # MAALE_CHROME_VAGT (Ida 15/12)
[ -z "$EKTE" ] && { echo "chrome-ren.sh: CHROME_EKTE er ikke sat" >&2; exit 2; }
if er_indpakning "$EKTE"; then EKTE=$(rigtig_chrome) || { echo "chrome-ren.sh: CHROME_EKTE peger på en indpakning, og ingen rigtig Chrome blev fundet" >&2; exit 2; }; export CHROME_EKTE="$EKTE"; fi
for a in "$@"; do case "$a" in --user-data-dir=*) exec "$EKTE" --use-mock-keychain --password-store=basic "$@";; esac; done
# TIDSGRÆNSE PÅ HVER START (CHROMERING): hænger Chrome, stoppes den efter CHROME_LOFT sek. (standard 900) som ved TERM udefra — mappen ryddes, og koden er 124 som hos timeout.
LOFT="${CHROME_LOFT:-900}"
ROD_P="${CHROME_PROFIL_ROD:-$HOME/Energida-byg-logs/chrome-profiler}"
mkdir -p "$ROD_P" 2>/dev/null || ROD_P="${TMPDIR:-/tmp}"
find "$ROD_P" -maxdepth 1 -type d -name 'ren-*' -mmin +15 -exec rm -rf {} + 2>/dev/null
P=$(mktemp -d "$ROD_P/ren-XXXXXX") || exec "$EKTE" --use-mock-keychain --password-store=basic "$@"
pid=""; vagt=""
alle() { pgrep -f -- "--user-data-dir=$P" 2>/dev/null; }
slut() {   # $1 = TERM først (ved stop udefra) eller tom (Chrome sluttede selv)
  [ -n "$vagt" ] && kill -TERM "$vagt" 2>/dev/null
  [ -n "$1" ] && [ -n "$pid" ] && kill -TERM "$pid" 2>/dev/null
  local i=0; while [ $i -lt 100 ] && [ -n "$(alle)" ]; do sleep 0.1; i=$((i+1)); [ $i -eq 30 ] && alle | xargs kill -TERM 2>/dev/null; done
  [ -n "$(alle)" ] && { alle | xargs kill -KILL 2>/dev/null; sleep 0.3; }
  [ -n "$pid" ] && wait "$pid" 2>/dev/null
  rm -rf "$P"
}
trap 'slut TERM; exit 143' TERM INT HUP
trap 'slut TERM; echo "chrome-ren.sh: Chrome stoppet efter $LOFT sek. (CHROME_LOFT)" >&2; exit 124' USR1
"$EKTE" --use-mock-keychain --password-store=basic --user-data-dir="$P" "$@" &   # INGEN NØGLERING (Le Chef 15/12): Chrome spørger aldrig efter Idas nøglering
pid=$!
mig=$$; ( exec >/dev/null 2>&1; sleep "$LOFT" & s=$!; trap 'kill $s 2>/dev/null; exit 0' TERM; wait $s; kill -USR1 "$mig" ) &
vagt=$!
wait "$pid"; r=$?
slut ""; exit $r
