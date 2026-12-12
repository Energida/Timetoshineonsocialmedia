#!/bin/bash
# TILBAGERULNING MED ÉT SKUB (hurtigsporet, punkt 4). Lægger den forrige groenne version tilbage paa »produktion«.
#   bash tools/hurtigspor/tilbagerul.sh            → den nyeste udgivet/<nummer>, der er ÆLDRE end det, der er live nu
#   bash tools/hurtigspor/tilbagerul.sh 3620       → praecis udgivet/3620
# Skubbet sker med --force-with-lease: det lykkes KUN, hvis produktion stadig staar paa det, vi lige har set
# (ingen overskriver en anden traads udgivelse). dashboard-og-database roeres ikke: den daarlige commit ligger der
# stadig, og naeste groenne skub skal indeholde rettelsen. Krogen kraever ENERGIDA_SECURITY_DEPLOY=1, som ved hvert skub.
set -eu
cd "$(dirname "$0")/../.."
git fetch origin produktion --tags --force >/dev/null 2>&1
NU=$(git rev-parse origin/produktion)
LIVE=$(git show origin/produktion:version.txt | tr -d '[:space:]')
if [ -n "${1:-}" ]; then MAAL="udgivet/$1"
else
  MAAL=$(git tag -l 'udgivet/*' | sed 's#udgivet/##' | sort -n | awk -v l="$LIVE" '$1 < l' | tail -1)
  [ -n "$MAAL" ] || { echo "Ingen groen version aeldre end v$LIVE med maerket udgivet/<nummer>"; exit 1; }
  MAAL="udgivet/$MAAL"
fi
SHA=$(git rev-parse "$MAAL^{commit}")
echo "Live nu: v$LIVE ($NU)"
echo "Laegges tilbage: $MAAL ($SHA) — v$(git show "$SHA:version.txt" | tr -d '[:space:]')"
ENERGIDA_SECURITY_DEPLOY=1 git push --force-with-lease="produktion:$NU" origin "$SHA:refs/heads/produktion"
echo "Skubbet. Se b2b.energida.dk/version.txt om et par minutter."
