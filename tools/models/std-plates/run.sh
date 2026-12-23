#!/bin/bash
# run.sh 파일 부품 면수 → pout/부품.glb, -toon.glb
W=${W:-/tmp/w}; cd $W/k2; f=$1; id=$2; t=$3; tc=${4:-.15}; tg=${5:-1}
cat > s_$id.py <<P
import os,sys; sys.path.insert(0,'/tmp/w/k2'); os.environ['KIT']='/tmp/w/k2'
from $f import *
import json
p=PARTS['$id'](); json.dump(dict(name='$id',kind='x',title='$id',source='$W/k2/$f.py:$id',nodes={n:{} for n in p.order if n!='base'},tris=$t,tex=${6:-1024},toon_clean=$tc,toon_gain=$tg,chunks=1,sockets=dict(mount=dict(pos=[0,0,0],dir=[0,0,1]))),open('s_$id.json','w'))
P
KIT=$W/k2 $W/bv/bin/python s_$id.py && KIT=$W/k2 $W/bv/bin/python convert.py s_$id.json pout 2>&1 | grep -E "^OK|Error|error|line|속면|평면"
