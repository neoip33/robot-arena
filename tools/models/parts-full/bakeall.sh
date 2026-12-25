#!/bin/bash
# bakeall.sh 동시개수 "파일 부품" 줄 목록(표준 입력)
cd "$(dirname "$0")"; W=$PWD; PY=${PY:-python3}; xargs -P $1 -L 1 bash -c './make.sh $0 $1 $2 2>&1 | grep -E "^OK|SPLIT|rror" | cut -c1-230'
