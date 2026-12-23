# 유압 브레이커 만드는 법

`breaker_std.py`(무료 Blender 코드 모델)로 `prototype/models/std/weapon-breaker.glb`(격납고)와 `weapon-breaker-toon.glb`(전투)를 만듭니다. 유료 생성은 쓰지 않았습니다.

준비와 변환, 전투용 줄이기는 `tools/models/humanoid-arm/README.md`와 같습니다. `arm_std.py` 대신 `breaker_std.py`, `arm.json` 대신 `breaker.json`을 씁니다.

팔 방향(A0), 타격 통과 정이 나가는 거리를 바꾸면 `prototype/breaker-arm.js` 맨 위의 A0, SLED, BIT도 같이 바꿉니다.

전투 화면은 그림 색을 약 1.8배 밝혀 그려서, 칠이 없는 회색 쇠는 허옇게 뜹니다. `breaker.json`의 `toon_gain`(지금 0.62)이 전투용 그림만 그만큼 어둡게 하고, 청동과 구리처럼 색이 있는 곳은 덜 어둡게 합니다.
