cd "$(dirname "$0")"; W=$PWD; PY=${PY:-python3}; printf '%s\n' "$@" | xargs -P 4 -I{} sh -c 'node split.mjs {} 2>&1 | grep -E "SPLIT|rror"'
