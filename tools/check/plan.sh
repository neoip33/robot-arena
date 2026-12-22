#!/usr/bin/env bash
# GitHub 하루 한 번 검사(check.yml)의 묶음 계획. 지난번에 통과한 뒤 main이 그대로면 화면 검사를 건너뛴다.
set -euo pipefail
sha=$(git rev-parse HEAD)
if [ "$EVENT" = "schedule" ]; then
  passed=$(gh api "repos/$REPO/commits/$sha/check-runs?per_page=100" --jq '[.check_runs[] | select(.name=="검사 결과" and .conclusion=="success")] | length' || echo 0)
  if [ "$passed" -gt 0 ]; then echo "이미 통과한 커밋 → 화면 검사 건너뜀"; echo "plan=[]" >> "$GITHUB_OUTPUT"; exit 0; fi
fi
plan=$(node tools/check/smoke.js --root=dist --plan </dev/null)
echo "계획: $plan"
echo "plan=$plan" >> "$GITHUB_OUTPUT"
