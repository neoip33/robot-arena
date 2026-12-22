#!/usr/bin/env bash
# GitHub 자동 검사(check.yml)에서 "어떤 화면을 볼지" 정한다. 조금이라도 애매하면 전부 검사한다.
set -euo pipefail
tree=$(git rev-parse 'HEAD^{tree}')          # 지금 파일 전체의 지문. 한 글자만 달라도 바뀜
echo "tree=$tree" >> "$GITHUB_OUTPUT"
files=""

passed() { gh api "repos/$REPO/commits/$1/check-runs?per_page=100" --jq '.check_runs[] | select(.name=="검사 결과" and .conclusion=="success") | .id' || true; }

# main에 합쳐진 커밋: 바로 앞 main이 통과한 상태였을 때만 줄여서 봄(앞 검사가 취소·실패했으면 전부 검사)
if [ "$EVENT" = "push" ] && prev=$(git rev-parse -q --verify 'HEAD^1') && [ -n "$(passed "$prev")" ]; then
  if pr=$(git rev-parse -q --verify 'HEAD^2'); then
    for id in $(passed "$pr"); do
      if gh api "repos/$REPO/check-runs/$id/annotations" --jq '.[].message' | grep -qx "tree=$tree"; then
        echo "PR 검사에서 똑같은 파일이 이미 통과함 → 화면 검사 건너뜀"
        echo "plan=[]" >> "$GITHUB_OUTPUT"; exit 0
      fi
    done
  fi
  files=$(git -c core.quotepath=off diff --name-only --no-renames "$prev" HEAD)
fi

if [ "$EVENT" = "pull_request" ]; then
  # 이름을 바꾼 파일은 예전 이름도 함께 봄
  files=$(gh api "repos/$REPO/pulls/$PR/files?per_page=100" --paginate --jq '.[] | .filename, (.previous_filename // empty)')
  # GitHub은 파일 목록을 3000개까지만 줌 → 그 근처면 전부 검사
  [ "$(echo "$files" | wc -l)" -lt 2900 ] || files=""
fi
echo "바뀐 파일:"; echo "${files:-(전부 검사)}"
plan=$(echo "$files" | node tools/check/smoke.js --root=dist --plan)
echo "계획: $plan"
echo "plan=$plan" >> "$GITHUB_OUTPUT"
