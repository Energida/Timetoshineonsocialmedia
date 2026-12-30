#!/bin/bash
# GAMMELBASE-spærren (Chef 29/12): stopper en aflevering, når grenen ikke står på den nyeste live.
# Brug: basetjek.sh <arbejdskopi> [gren/commit]   — exit 1, hvis live-udgavens commit ikke er forfader til grenen.
# Live = tallet i https://b2b.energida.dk/version.txt; commit = den commit, GitHub sidst udgav grønt med det tal i version.txt
# (faldback: nyeste commit »<tal>:«).
K="${1:?Brug: basetjek.sh <arbejdskopi> [gren]}"; G="${2:-HEAD}"
cd "$K" || exit 2
git fetch -q origin dashboard-og-database 2>/dev/null
V=$(curl -fsS --max-time 15 https://b2b.energida.dk/version.txt | tr -dc '0-9')
[ -n "$V" ] || { echo "BASETJEK FEJL: kunne ikke læse live-versionen"; exit 2; }
# Live-commit = den commit, GitHub sidst udgav fra med grøn kørsel, hvis version.txt er live-tallet (Chef 30/12: »4067 SLIDETABT:«
# blev ikke fundet ud fra navnet). Faldback: den nyeste commit, hvis emne begynder med »<tal>:«.
L=""; for h in $(curl -fsS --max-time 20 "https://api.github.com/repos/Energida/Timetoshineonsocialmedia/actions/runs?branch=dashboard-og-database&status=success&per_page=40" 2>/dev/null | python3 -c "import json,sys;[print(r['head_sha']) for r in json.load(sys.stdin).get('workflow_runs',[]) if r.get('name')=='Hurtigspor']" 2>/dev/null); do
  git merge-base --is-ancestor "$h" origin/dashboard-og-database 2>/dev/null && [ "$(git show "$h:version.txt" 2>/dev/null | tr -dc '0-9')" = "$V" ] && { L=$h; break; }; done
[ -n "$L" ] || L=$(git log origin/dashboard-og-database --format='%H %s' -n 400 | awk -v v="$V:" '$2==v {print $1; exit}')
[ -n "$L" ] || { echo "BASETJEK FEJL: fandt hverken en grøn udgivelse med version.txt = $V eller en commit »$V:« på origin/dashboard-og-database"; exit 2; }
MB=$(git merge-base "$G" origin/dashboard-og-database)
if git merge-base --is-ancestor "$L" "$G"; then
  echo "BASETJEK OK: $G står på live $V ($(git log -1 --format=%h "$L")) eller nyere; base $(git log -1 --format='%h %s' "$MB" | cut -c1-60)"
  exit 0
fi
echo "BASETJEK FEJL: $G står på $(git log -1 --format='%h %s' "$MB" | cut -c1-60) — live er $V ($(git log -1 --format=%h "$L")). Læg grenen om på live som ny gren (ingen push -f), og mål igen på det præcise træ."
exit 1
