#!/bin/bash
# 같이 쓰는 체험판 도구를 옆 폴더에서 가져옴(사본은 저장소에 넣지 않음)
cd "$(dirname "$0")"; cp ../std-plates/{pl,guns,heads,two,w3}.py .; cp ../std-plates/aps.py aps_std.py; cp ../melee8/{onehand,twohand}.py .; mkdir -p raw bake out spec view/shots
