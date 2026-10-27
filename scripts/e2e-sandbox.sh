#!/bin/sh
# Runs the Playwright tests where local ports are blocked (as in Claude's sandbox): no server, and each
# test in its own run, because Chromium only starts there in single-process mode, which allows one page
# context per browser. Tests are picked by file and full title. On a normal computer, use npm run test:e2e.
set -e
cd "$(dirname "$0")/.."
npm run build >/dev/null
export E2E_NO_SERVER=1
fail=0
npx playwright test --list --project=phone-360 2>/dev/null | grep ' › ' | sed -E 's/^ *\[[^]]*\] › ([^:]+):[0-9]+:[0-9]+ › (.*)$/\1|\2/' > "${TMPDIR:-/tmp}/e2e-tests.txt"
# An empty list means the tests could not even load: show why, and fail.
if [ ! -s "${TMPDIR:-/tmp}/e2e-tests.txt" ]; then
  npx playwright test --list --project=phone-360 2>&1 | grep -vE 'certificate' | head -20
  echo "No tests found: the test files did not load."
  exit 1
fi
while IFS='|' read -r file title; do
  pattern=$(printf '%s' "$title" | sed -e 's/[][\.*^$()+?{}|]/\\&/g')
  if out=$(npx playwright test "tests/e2e/$file" -g "^.*$pattern\$" --project=phone-360 --workers=1 --reporter=list 2>&1); then :; else fail=1; fi
  printf '%s\n' "$out" | grep -E '✓|✘|-  |Error:|Expected|Received' | grep -vE 'SCDynamic|CVDisplay|browserContext|INFO:CONSOLE' || true
done < "${TMPDIR:-/tmp}/e2e-tests.txt"
exit $fail
