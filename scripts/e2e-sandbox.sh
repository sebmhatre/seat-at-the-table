#!/bin/sh
# Runs the Playwright tests where local ports are blocked (as in Claude's sandbox): no server, and each
# test in its own run, because Chromium only starts there in single-process mode, which allows one page
# context per browser. On a normal computer, use `npm run test:e2e` instead.
set -e
cd "$(dirname "$0")/.."
npm run build >/dev/null
export E2E_NO_SERVER=1
fail=0
for t in $(npx playwright test --list 2>/dev/null | grep -oE '[a-z-]+\.spec\.ts:[0-9]+'); do
  if out=$(npx playwright test "tests/e2e/$t" --workers=1 --reporter=list 2>&1); then :; else fail=1; fi
  printf '%s\n' "$out" | grep -E '✓|✘|Error:|Expected|Received' | grep -vE 'SCDynamic|CVDisplay|browserContext' || true
done
exit $fail
