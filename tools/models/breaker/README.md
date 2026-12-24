# 유압 브레이커(한손 유압 창) 만드는 법

2026-12-24 윤호의 그림대로 창 모양으로 바꿨습니다. 변환 뒤 `finish.cjs`로 김 자리 노드를 넣고 그림을 줄입니다: `node finish.cjs <결과>/weapon-breaker.glb <저장소 std>/weapon-breaker.glb 1024`, 전투용은 lighten-battle.js(.55) 결과에 크기 512.

`breaker_std.py`(무료 Blender 코드 모델)로 `prototype/models/std/weapon-breaker.glb`(격납고)와 `weapon-breaker-toon.glb`(전투)를 만듭니다. 유료 생성은 쓰지 않았습니다.

준비와 변환, 전투용 줄이기는 `tools/models/humanoid-arm/README.md`와 같습니다. `arm_std.py` 대신 `breaker_std.py`, `arm.json` 대신 `breaker.json`을 씁니다.

팔 방향(A0), 타격 통과 정이 나가는 거리를 바꾸면 `prototype/breaker-arm.js` 맨 위의 A0, SLED, BIT도 같이 바꿉니다.

전투 화면은 그림 색을 약 1.8배 밝혀 그려서, 칠이 없는 회색 쇠는 허옇게 뜹니다. 남색 칠은 `toon_gain` 1로 씁니다. 긁힘을 줄이려면 `toon_clean`(0.15).
