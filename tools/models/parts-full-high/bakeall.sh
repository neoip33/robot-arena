#!/bin/bash
# bakeall.sh 동시개수 < ids.txt
cd "$(dirname "$0")"; xargs -P ${1:-3} -I{} ./make.sh {}
