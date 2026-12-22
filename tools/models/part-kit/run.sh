# 규격 여러 개를 둘씩 동시에 변환. 실패도 이름과 함께 적는다.  run.sh 결과폴더 규격.json...   (PY = bpy가 깔린 파이썬)
here=$(cd "$(dirname "$0")" && pwd); export here PY=${PY:-python3} out=$1; shift; mkdir -p "$out/log"
printf '%s\0' "$@" | xargs -0 -P 2 -n 1 sh -c 'l="$out/log/$(basename "$1").txt"; "$PY" "$here/convert.py" "$1" "$out" > "$l" 2>&1; grep -h "^OK" "$l" || echo "실패 $1: $(tail -1 "$l")"' _
