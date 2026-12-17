#!/bin/bash
# 18 real Rovo runs on the blind copies: 3 rounds over cases A..F. Prompt frozen (see eval/prompt.sha256).
cd "$(dirname "$0")/.."
for rep in 1 2 3; do
  for pair in A:RR-10 B:RR-11 C:RR-12 D:RR-13 E:RR-14 F:RR-15; do
    c=${pair%%:*}; i=${pair##*:}
    f=eval/runs/${c}-run${rep}.log
    [ -s "$f" ] && grep -q CONFIRMS "$f" && continue
    echo "$(date +%T) start $c run$rep $i"
    ISSUE=$i timeout 330 node scripts/drive.mjs scripts/steps/rovo-check.mjs > "$f" 2>&1
    echo "$(date +%T) end $c run$rep exit $?"
  done
done
echo ALLDONE
