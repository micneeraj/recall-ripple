#!/bin/sh
# Downloads archived FDA pages for the six cases into data/sources/raw/. Slow on purpose (archive rate limits).
cd "$(dirname "$0")/.."
mkdir -p data/sources/raw
while read -r case role ts slug; do
  [ -f "data/sources/raw/$case-$role.txt" ] && continue
  timeout 250 node scripts/fetch-page.mjs "$ts" "$slug" "data/sources/raw/$case-$role" || echo "FAILED $case $role"
  sleep 8
done <<'LIST'
A early 20260906000057 early-alert-iv-start-kit-issue-avid-medical
A later 20261014230341 convenience-kit-recall-avid-medical-removes-convenience-kits-affected-bd-chloraprep-applicator-0
B early 20260428205918 early-alert-thoracic-stent-graft-issue-bolton-medical
B later 20260521052841 thoracic-stent-graft-recall-bolton-medical-removes-relay-pro-system
C early 20260528052910 early-alert-iv-tubing-set-issue-icu-medical
C later 20261007215643 iv-tubing-set-correction-icu-medical-updates-use-instructions-iv-tubing-sets
D early 20260418105142 early-alert-convenience-kit-issue-avid-medical
D later 20260513012139 convenience-kit-recall-avid-medical-removes-convenience-kits-containing-namic-ra-syringes
E early 20261117111854 early-alert-arrow-international-removes-products-containing-spring-wire-guide-components
E later 20261205022848 spring-wire-guide-recall-arrow-international-removes-products-containing-spring-wire-guide
F early 20261027001449 early-alert-cardinal-health-issues-correction-presource-packs-containing-bd-alaris-pump-infusion
F later 20261206141914 convenience-kit-correction-cardinal-health-issues-correction-presource-packs-containing-bd-alaris
LIST
echo DONE
