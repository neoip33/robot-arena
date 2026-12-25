# 베르겐 상징물 블렌더 모델(GLB)

그림 시안에 쓴 블렌더 모델을 게임과 유니티가 함께 쓰는 GLB로 내보냅니다. 유료 생성은 쓰지 않습니다(Tripo·SpriteCook 크레딧 0).

## 어디에 있나

- 게임용: `prototype/models/bergen/<이름>.glb`(압축, 그림 없음)과 `tex/`(널벽·기와·벽돌·슬레이트·돌·칠, 여섯 가지를 모두 함께 씀). 불러오는 코드는 `prototype/maps/full/bergen/glb.js`
- 유니티·블렌더용: 프로젝트 공유 폴더 `design/bergen-places/glb/`(그림이 파일 안에 들어 있음, JPEG)
- 예전 코드 그림과 견주기: 시험장 주소 끝에 `&glb=0`

## 이름과 원점

단위 m, 위 +y, 건물 기준선 +x, 뒤쪽 -z.

| 이름 | 무엇 | 원점 |
|---|---|---|
| bryggen | 브뤼겐 목조 집 17채와 뒤채 | 집 줄 앞면, 부두 높이 |
| brick | 브뤼겐 오른쪽 벽돌 상가 | bryggen 과 같음 |
| church | 마리아 교회 | bryggen 과 같음 |
| johannes | 요한 교회(높이 약 61m) | 건물 가운데, 문 앞 바닥 |
| mathallen, zacharias, kjott | 어시장 건물, 물가 창고 줄, 고기 장터 | 건물 가운데, 땅 높이 |
| skansen | 스칸센 옛 소방서 | 건물 가운데, 땅 높이 |
| carred, carblue | 플뢰이바넨 차(길이 16.2m) | 차 가운데, 선로 높이 |
| mast, station, rest | 울리켄 송신탑(72m)과 기계동, 케이블카 윗역, 전망 식당 | 셋 다 송신탑 가운데, +x = 동쪽 |
| cabyel, cabred, pylon | 케이블카 칸(노랑, 빨강), 줄을 받치는 철탑 | 칸 바닥 가운데(줄은 6.7m 위), 철탑 밑 가운데(머리 30m) |
| bodred, bodwhite, bodochre | 산비켄 나무 창고(폭 13m, 길이 16m, 높이 15m) | 건물 가운데, 앞 박공이 +z |
| tent0, tent1 | 어시장 붉은 천막 한 칸 | 천막 가운데 |

## 다시 굽기

1. 공유 폴더 `design/bergen-places/만드는법/`의 파이썬 파일과 이 폴더의 `glbx.py`를 한 폴더에 둡니다. 실제 지도 자료 준비는 그 폴더의 `dl.py`에 있습니다.
2. `python glbx.py bryggen johannes …` 한 번에 여러 개도 되지만 `skansen`은 땅 기준점을 바꾸므로 `church`, `kjott`과 따로 돌립니다.
3. 게임용 압축: `npx -y @gltf-transform/cli@4 meshopt glb/web/X.glb prototype/models/bergen/X.glb --level medium --quantize-position 16`

엄폐물로 쓰는 모델(창고, 차, 천막)은 `glbNow`로 바로 붙여야 합니다. 부서지는 순간보다 한 박자 늦게 붙으면 게임이 전투 카메라 층을 못 입혀 화면에서 사라집니다.

창살은 실제(약 5cm)보다 굵은 13~17cm입니다. 게임 화면의 점 하나가 10cm 안팎이라 실제 굵기로는 선이 끊겨 보였습니다.
