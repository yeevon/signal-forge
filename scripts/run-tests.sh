#!/bin/bash
cd "$(dirname "$0")/.." || exit 1

failed=0

echo "--- Unit tests ---"
npm --prefix ./src/front-end/ test || failed=1

echo "--- API tests ---"
uv run --directory ./src/backend pytest || failed=1

echo "--- E2E tests ---"
npm --prefix ./src/front-end/ run test:e2e || failed=1

exit $failed
