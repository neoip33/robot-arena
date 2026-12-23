# 인간형 팔 만드는 법

`arm_std.py`(무료 Blender 코드 모델)로 `prototype/models/std/arm-humanoid.glb`(격납고)와 `arm-humanoid-toon.glb`(전투)를 만듭니다. 유료 생성은 쓰지 않았습니다.

1. 준비: 프로젝트 폴더의 `design/parts-v2/melee-standard/code/`(melee_std.py, ext.py)와 공용 도구 kit.py를 `arm_std.py`와 같은 곳에 두고, `KIT`에 kit.py가 있는 폴더를 적습니다.
2. 변환: `tools/models/part-kit`에서 `KIT=<kit 폴더> python convert.py <arm.json 경로> <결과 폴더>` (arm.json의 source는 arm_std.py의 실제 경로로 바꿉니다)
3. 전투용 줄이기: 결과의 `-toon.glb`만 빈 폴더에 넣고 `node tools/models/lighten-battle.js <그 폴더> .42 <결과 폴더>`
4. 두 파일을 `prototype/models/std/`에 넣습니다.

크기를 바꾸면 `prototype/body-arm.js` 맨 위의 길이(L1, OUT, FW, UP)도 같이 바꿉니다. 윗팔 길이와 무기 받침 자리가 여기와 같아야 무기가 팔에서 뜨지 않습니다.

긁힌 자국은 kit.py의 `SCR`(재질별 세기)로 넣습니다. `arm_std.py` 위쪽에서 정하고, `arm.json`의 `toon_clean`을 낮출수록 전투 화면에도 자국이 더 남습니다. kit.py도 2026-12-24 판이어야 합니다.
