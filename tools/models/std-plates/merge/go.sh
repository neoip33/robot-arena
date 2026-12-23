#!/bin/bash
# go.sh "부품,부품" 결과폴더 [비율]
export NODE_PATH=/tmp/w/node_modules:/opt/node22/lib/node_modules; cd /tmp/w; rm -rf k2/tin; mkdir -p k2/tin k2/tout
for p in ${1//,/ }; do cp k2/pout/$p-toon.glb k2/tin/; done
node /home/user/robot-arena/tools/models/lighten-battle.js k2/tin ${3:-.55} k2/tout | cut -c1-120
cd up; BK=$1 OUT=$2 node build.js $1 '&toon' & (cd /tmp/w/up; BK=$1 OUT=$2 node build.js $1 '&real'); wait
