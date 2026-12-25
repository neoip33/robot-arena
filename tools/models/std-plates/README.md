# 2탄 부품을 기준 그림 수준으로 올리는 법

볼트로 덧댄 갈라진 판, 유압 봉, 전선, 통풍구, 물림쇠, 긁힌 자국을 무료 Blender 코드로 만들어 `prototype/models/std/`의 부품에 합칩니다. 유료 생성은 쓰지 않습니다.

- `pl.py`: 공용 도구. `tile()`(두꺼운 덧판 한 벌), `wire()`(전선), `nozzle()`(추진구), `glow()`(빛 선). 좌표는 게임과 같게 x 옆, y 위, z 앞(무기는 `fpart`, 파일 좌표)
- `bodies.py`, `heads.py`, `guns.py`, `legs.py`: 부품별 모양. 원본을 버리고 새로 만든 것은 중장갑 헤드와 컬버린, 나머지는 원본 위에 덧붙임
- `w3.py`: 무기(미사일, 방패, 분사포)에 덧대는 빛 줄과 밝은 테. `two.py`를 불러온 뒤 덧붙임
- `graft.js`: w3 까지 만든 무기 모델 위에 어제 모델의 날개(금색·연두 테)를 옮겨 붙임. 전투 거리에서 눈에 띄게
- `joints.json`: 새 판이 어느 관절을 따라 움직이는지
- `run.sh 파일 부품 면수`: Blender 모델을 굽기까지. `W`(작업 폴더) 아래 `k2/`에 이 파일들과 kit.py(2026-12-24 판), ext.py, melee_std.py, `tools/models/part-kit/convert.py`를 둠
- `merge/go.sh "부품,부품" 결과폴더`: 전투용을 가볍게 하고 원본과 합침. 원본은 저장소의 std가 아니라 프로젝트 폴더 `design/parts-v2/trial-polish/전체/original-model/`에서 시작할 것(아니면 판이 두 겹이 됨)

지킬 것
- 떨어져 나가는 판은 노드 이름을 `armor_`로 시작하고, 그 판의 빛은 `glow_armor_...`를 같은 판 안에 넣음(밖에 두면 판만 떨어지고 빛이 허공에 남음)
- 소켓, 관절 이름, 총구 자리, 전체 크기는 그대로 둠(크기를 바꾸면 전투 숫자도 다시 재야 함)
- 격납고 화면만 보지 말고 전투 거리(카메라 약 40m) 화면도 볼 것
- 등 칼날, 주황 테, 붉은 외곽선은 보스 어둑시니 전용
- `two.py`: 2차 10종(캐터필러, 4족, 알바트로스, 모아이, 정찰 헤드, 코어 바이저, 미사일, 방패, 철퇴, 분사포). 이 가지의 GLB는 아직 2탄에 합치지 않음
- 금색 테는 `GOLD=.15 ./run.sh two 부품 면수` 로 켬. 전투용(-toon)은 `node merge/gain.mjs 입력.glb 출력.glb 1.25` 로 바탕색을 밝게 하고 테를 호박색으로 낮춤(안 낮추면 형광 노랑, 1.7배는 허옇게 뜸)
- 날개·귀·어깨처럼 큰 실루엣은 예전보다 작아지면 안 됨. 작아졌으면 `node merge/graft.mjs 새.glb 예전.glb 출력.glb 노드정규식` 으로 옮겨 붙이고, 합치기 전에 검은 실루엣 전후 비교를 볼 것

- turret.py: 포탑형 바디에 얹을 때의 관제 모듈 겉모습(관측 장비 3종). std.json의 obs로 연결. 만들기는 다른 부품과 같고(run.sh turret obs-scout 7000), 전투용은 lighten-battle .7 뒤 gain.mjs 1.25.
- outrig.py: 캐터필러 앵커 지지대 4개(접은 자세). run.sh outrig outrig 8000 .15 1 512 뒤 merge/graft.mjs로 legs-tracked(-toon)에 `^outrig_(mount_)?[FB][LR]$` 노드를 옮겨 붙임. 펴는 동작은 prototype/outrig.js.
- mounts.py: 모아이 무기 받침 6곳과 뒤 옆구리 약점(body-heavy에 graft `^(mount_(arm|roof|aux)_[LR]|weak_flank_[LR])$`). boost.py: 이족 골반 포드·종아리 노즐(legs-biped에 graft `^boost_(hip|calf|damper)_[LR]$`). 불꽃 자리 노드 thrust_hip_L/R, thrust_calf_L/R, thrust_calf2_L/R.

## quadx.py (4족 덧붙임, 2026-12-24)
발톱(`fix_claw_*`, 발목 밑)·정강이 유압(`fix_hyd_*`)·무릎 관절 가시(`fix_kdisc_*`)·허벅지 유압(`fix_thyd_*`)·정강이 겉판(`armor_shinfront_*`, 떨어지는 판).
`bash run.sh quadx quadx 4000 .15 1 256` → `-toon`은 lighten-battle .45 뒤 gain.mjs 1.15, `merge/graft.mjs 예전.glb 새.glb 출력 '^(fix_claw|fix_hyd|fix_kdisc|fix_thyd|armor_shinfront)_'`로 legs-quad에 옮겨 붙임. 발톱 끝은 발바닥 높이(-1.31)를 넘지 않게.

## albax.py (알바트로스 몸통 덧붙임, 2026-12-24)
가슴 동력핵(`armor_core_alba`)·옆구리 흡기통(`fix_intake_*`)·허리 판(`armor_skirt_*`). 둥근 고리를 크게 쓰면 전투 거리에서 전조등처럼 보이므로 각진 덩어리로.
`bash run.sh albax albax 3000 .15 1 256` → lighten-battle .7 → gain.mjs 1.15 → graft.mjs `'^(fix_intake|armor_skirt|armor_core_alba)'`.

## aps.py (중장갑 관제 모듈 = 능동 방어 모듈, 2026-12-24 윤호)
`aps-head`(머리)·`aps-tower`(포탑형 관측탑). `bash run.sh aps aps-head 3500 .15 1 256` → lighten-battle .7 → gain.mjs 1.2 → graft.mjs `'^(aps_turret|fix_aps)_'`.
노드: `aps_turret_L/R`(세로축 yaw로 돔, +yaw = R 쪽), 그 자식 `aps_muzzle_L/R`(불꽃 자리, 앞 = 파일 +x)·`aps_lamp_L/R`(청록 빛, 재충전 중 끄기).

## merge/tone.mjs (쇠와 장갑 색 갈라 주기, 2026-12-25)
`node merge/tone.mjs 입력.glb 출력.glb 칠밝기 세기` : 바탕색 그림만 고침(모양·노드·소켓은 그대로). 전투용 `.24 1`, 격납고용 `.235 .7`. 몸통 3·하체 3·관제 모듈 3과 포탑형 관측 장비 3에 적용함.
- 전투 거리에서 어둡고 밋밋하던 까닭: 바탕 모델의 쇠가 푸른 회색이라 `team-paint.js`가 장갑으로 보고 궤도·바퀴·뼈대까지 편 색으로 칠함(캐터필러 바탕은 넓이의 99%), 이족 다리 껍데기만 칠 밝기 0.14로 옆 부품(0.20~0.33)보다 어두움
- 쇠는 푸른 기를 빼고, 장갑 칠은 노드마다 밝기를 맞춤. 궤도·다리 뼈대처럼 색으로 못 가르는 곳은 파일 안 `METAL` 표에 노드 이름과 자리로 적음
- 전투용의 쇠 자리는 격납고용 모델로 정하므로 두 파일을 같은 폴더에 두고, **전투용을 먼저** 돌리거나 다른 폴더로 내보낼 것
- 새 부품을 붙인 뒤 다시 돌릴 때는 이미 고친 파일에 또 돌려도 거의 그대로지만, 날개·볏·귀(`KEEP`)는 일부러 건드리지 않음

## gunx.py (컬버린·다총열 기관포 덧붙임, 2026-12-25)
전투 거리에서 두 무기만 검은 덩어리로 보여서, 판 둘레의 호박색 테·굵은 빛 줄·포신 옆 받침 팔·탄통 판을 더함. 원본 모델(커밋 f29e7af의 cannon-1, weapon-minigun)에서 시작할 것(이미 붙은 모델에 다시 하면 밝기가 두 번 올라감).
1. `bash run.sh gunx gunx-cannon 4000 .15 1 512`, `bash run.sh gunx gunx-minigun 5000 .15 1 512`
2. 전투용: 새 조각은 lighten-battle .6 뒤 gain.mjs 1.25, 원본 -toon은 gain.mjs 로 컬버린 1.45, 기관포 1.6
3. `merge/graft.mjs 원본 새조각 출력 '^gunx_'`, 이어서 `merge/glowmat.mjs 입력 출력`(빛 줄을 편 색 재질로. 안 하면 적 기체에서도 청록으로 남음)
노드: `gunx_side`·`gunx_top`·`gunx_drum`은 같은 이름의 `armor_*` 판의 자식(같이 떨어짐), `gunx_brl`은 `barrel`의 자식(같이 돎), `gunx_body`는 몸체에 고정.

## 가슴 바이저 나누기 (merge/visor.mjs, 2026-12-25)

내장형 코어(`head-core`, `-toon`)를 다시 만들면 끝에 `node visor.mjs 들어갈.glb 나올.glb`를 한 번 돌려 가슴 바이저를 `glass` 노드로 나눔. 없으면 목 위 센서를 줄일 때 바이저가 몸속으로 들어감. 부품 비율(관제 모듈, 하체)은 모델이 아니라 `prototype/sockets.js`의 `HEAD_K`·`LEG_K`에서 정함

## backpack.py (등 부스터, 2026-12-25)
바디에 덧붙이는 조각이 아니라 따로 받는 부품 `booster-back`(유료 생성 없음). `boost.py`의 bell()을 같이 씀.
1. `GOLD=.15 bash run.sh backpack booster-back 9000 .15 1 512`
2. 전투용: lighten-battle .5 → gain.mjs 1.25 → `node merge/solo.mjs 들어갈.glb booster-back-toon.glb toon`, 격납고용: `node merge/solo.mjs 들어갈.glb booster-back.glb real`
- 붙는 자리는 std.json `arms`의 `at`(바디 모델 좌표, 앞이 +z). 세 바디 모두 등 가운데 판(폭 .5, 높이 .4~.6, z -.65~-.73)이 비어 있어 같은 값
- 노드: `boost_pod_L/R` = 위아래로 꺾이는 분사통(축은 파일 z), `thrust_back_L/R` = 불꽃 자리. 움직임은 `prototype/move-fx.js`의 pods()
- 게임에 다는 곳: `assembly-3d.html` skin3(조립 화면·전투), `lobby-robot.js`(로비). 전투에서는 기체의 묶음 그리기에 들어가고, 자기 그림이 있어 그리기 횟수는 단 기체마다 1번 늘어남

## merge/refill.mjs (줄이다 망가진 전투용 조각 되살리기, 2026-12-25)
캐터필러 전투용의 `base_glow_part`(작은 등 여러 개)와 `base_plate_part`가 lighten-battle에서 서로 이어 붙어 긴 띠로 뭉개지고, 뒤 배기통이 사라졌음(PR 308부터). 조립용 모델에서 모양만 다시 가져옴.
`node merge/refill.mjs legs-tracked.glb legs-tracked-toon.glb 나올.glb '^base_(glow|plate)_part$=1' '^tripo_node_=.3'`
- 새로 줄인 뒤에는 조립용과 전투용을 앞뒤로 나란히 볼 것. 떨어진 작은 조각이 한 노드에 모여 있으면 lighten-battle의 "그대로 둘 이름"에 넣을 것
