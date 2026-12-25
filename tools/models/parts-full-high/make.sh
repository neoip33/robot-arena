#!/bin/bash
# make.sh 부품 [면수] : 디자인 코드 → 굽기 → 재질 나누기 → out/부품.glb, out/부품-toon.glb   (PY = bpy 가 깔린 파이썬)
cd "$(dirname "$0")"; id=$1; t=${2:-0}; PY=${PY:-python3}; mkdir -p spec bake out log
cat > spec/$id.py <<P
import os,sys,json; sys.path.insert(0,'$PWD')
from allparts import PARTS,INFO
p=PARTS['$id'](); i=dict(INFO['$id']); part=i['part']
T=$t or (20000 if i.get('shape') in('melee1','shield') else dict(legs=46000,body=30000,head=11000,weapon=16000)[part])
json.dump(dict(name='$id',kind='x',title='$id',source='$PWD/allparts.py:$id',nodes={n:{} for n in p.order if n!='base'},tris=T,tex=1024,toon_clean=.15,toon_gain=1,chunks=1,sockets=dict(mount=dict(pos=[0,0,0],dir=[0,0,1]))),open('spec/$id.json','w'))
i.update(muz=p.sock.get('muzzle'),file='$id.glb',toon='$id-toon.glb',nodes=list(p.order)); json.dump(i,open('spec/$id.info.json','w'),ensure_ascii=False)
P
$PY spec/$id.py >log/$id.txt 2>&1 && OMP_NUM_THREADS=${TH:-2} $PY convert.py spec/$id.json bake >>log/$id.txt 2>&1; grep -E "^OK|Error|error" log/$id.txt | cut -c1-240; node split.mjs $id 2>&1 | grep -E "SPLIT|rror" | cut -c1-200
