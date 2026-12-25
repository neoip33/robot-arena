#!/bin/bash
# make.sh 파일 부품 [면수] : 디자인 코드 → 굽기 → 재질 나누기 → out/부품.glb, out/부품-toon.glb
cd "$(dirname "$0")"; W=$PWD; PY=${PY:-python3}; f=$1; id=$2; t=${3:-0}; export KIT=$W; mkdir -p spec bake out
cat > spec/$id.py <<P
import os,sys,json; sys.path.insert(0,'$W')
import importlib; m=importlib.import_module('$f'); p=m.PARTS['$id'](); i=getattr(m,'INFO',{}).get('$id',{}); part=i.get('part','weapon'); T=$t or dict(legs=46000,body=30000,head=11000,weapon=16000)[part]
json.dump(dict(name='$id',kind='x',title='$id',source='$W/$f.py:$id',nodes={n:{} for n in p.order if n!='base'},tris=T,tex=1024,toon_clean=.15,toon_gain=1,chunks=1,sockets=dict(mount=dict(pos=[0,0,0],dir=[0,0,1]))),open('$W/spec/$id.json','w'))
i.update(muz=p.sock.get('muzzle'),file='$id.glb',toon='$id-toon.glb'); json.dump(i,open('$W/spec/$id.info.json','w'),ensure_ascii=False)
P
$PY spec/$id.py >/dev/null && $PY convert.py spec/$id.json bake 2>&1 | grep -E "^OK|Error|error|line [0-9]" | cut -c1-300 ; node split.mjs $id
