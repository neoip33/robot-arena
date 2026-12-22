# 부품 그래픽 기준 (시범 바디, 2026-12-22)

윤호: "오늘 만든 바디가 그래픽 스탠다드야". 시범 바디가 통과되면 모든 부품을 아래 절차로 만든다.

## 1. 순서
1. 우리 디자인 그림 1장 (SpriteCook, nano-banana-3, HD, 흰 배경, 3/4 위에서) → 윤호·총괄 확인
2. 확인된 그림으로 Tripo 3D (image_to_model, hd v3.5, 2K PBR, delight) → 45크레딧
3. 2K로 내보내기(무료) → 아래 "크레딧 없이 다듬기" 적용
4. 결합 자리 좌표 측정 → sockets.json
5. 참고 그림과 같은 각도로 전/후 캡처

## 2. 생김새 규칙
- 부품 하나만. 다른 부위(팔·머리·다리·무기) 없음
- 결합 자리를 모델 안에 만든다: 위 목 링(낮게), 양옆 볼트 박힌 납작한 원형 플랜지(둥근 어깨 덩어리 금지), 아래 톱니 회전링 + 유압 실린더
- 평평한 각진 판을 겹겹이 볼트로 덧댐, 판 두께 보임, 모서리 또렷
- 잔 디테일: 손잡이, 경첩, 걸쇠, 들어올림 고리, 통풍구
- 색: 어두운 남색 판 + 짙은 건메탈 뼈대·링, 가벼운 모서리 마모, 호박색 경고 줄 1~2곳, 청록 발광 줄 1~2개
- 무광 도장 금속. 플라스틱 광택 금지

## 3. 그림 묘사문(바디, 그대로 재사용하고 부품 이름에 맞게 형태 문장만 바꿀 것)
Original concept art of a single mech torso core module, standalone assembly part, three-quarter front view from slightly above, plain white background, product render. Compact faceted armored chest block, wider than tall, wedge-shaped front with a low angled prow. Three clearly visible mounting interfaces built into the part: on top center a low wide circular neck mounting ring (short machined collar with clamp bolts, not tall); on the left and right sides a flat round bolted flange plate facing straight sideways, a thick disc with a ring of hex bolts and a hollow center socket, mounted flush on the side armor (no round shoulder pods); underneath a wide toothed slewing ring like a turret bearing, connected to the chest by short visible hydraulic cylinders and pistons. Armor is made of flat angular plates layered over each other and bolted down, crisp sharp edges, visible plate thickness, rows of small bolts along plate edges, recessed panel lines, grab handles, hinges, latches, lifting eyes on top, slotted vent grilles near the side flanges. Paint: dark navy blue armor plates with dark gunmetal bare-metal frame and rings, light edge wear, small amber hazard stripes on two corner plates, two thin cyan glowing light strips on the chest front. Hard-surface sci-fi industrial military design, realistic PBR materials, matte painted metal, symmetric, no arms, no head, no legs, no weapons, no text.

## 4. 크레딧 없이 다듬기 (저장소 prototype/model-compare/assets/socket/fix-body.mjs)
- Tripo 원본은 거칠기 약 0.12(번들번들), 금속 0.3 → 바꿀 값:
  - 거칠기(roughness) 0.55 중심(0.3~0.85), 남색 판 +0.05
  - 금속(metalness): 맨 금속(회색) 0.75, 도장 판(남색·호박색) 0.2
- 색 텍스처: 파란 부분 → 남색 (0.11, 0.15, 0.26) 쪽으로 75% 섞고 밝기 0.88배, 잡티는 5픽셀 중간값으로 65% 덮기. 회색 부분 → 건메탈 (0.30, 0.32, 0.35) 쪽으로 60%
- 청록 픽셀로 발광 맵 만들기 (0.25, 0.85, 1.0)
- 법선: 35도 넘게 꺾인 모서리는 끊어서 또렷하게
- 목 링 등 튀어나온 부분은 높이를 눌러 낮출 수 있음
- 내보내기: meshopt 압축·양자화 풀기 (gltf-transform copy → dequantize) — 윤호 화면 3D 뷰어에서 열리게

## 5. 파일
- design-body-1.jpg: 디자인 그림 (SpriteCook 12크레딧)
- socket-body-1-v2.glb: 글 묘사로 뽑은 1차 + 다듬기 결과 (비교용)
- sockets.json: 결합 자리 좌표 (게임 좌표 = y축 -90도 돌린 값)

## 6. 결과 (body-2, 2026-12-22)
- 그림 → Tripo image_to_model(hd v3.5, 2K PBR, delight, face_limit 40000). 원본 재질은 거칠기 0.44·금속 0.51이라 덜 손봄: 남색 55% 섞기, 건메탈 45%, 거칠기 0.55 중심, 금속 0.75/0.2, 청록 발광, 모서리 법선 35도
- 만화풍(전투용): 저장소 assembly-3d.html 방식 그대로. MeshToonMaterial(map, 3단 칠 [90,170,255], color 1.45) + 뒤집은 외곽선(색 #111722, 굵기 = 모델 대각선 × 0.006). 이 모델만 볼 때는 반구광 2.4를 더해야 너무 어둡지 않음
- 비교: body2-compare.png, 결합 자리: sockets-body-2.json
- 만화풍 색 맞춤(통과본): 만화풍 전용 색 텍스처는 남색을 회색 쪽으로 40% 빼고(채도↓), 호박색은 (1.5, 1.25, 0.8)배로 살림 → body-2-toon.glb. 재질 color 1.6, 반구광 2.6, 청록 발광 2.2배. 사실풍과 밝기가 비슷해짐 (body2-toon-color.png)

## 7. 무기 1호: 대구경 포 (cannon-1, 2026-12-22)
- 그림: Figma 그림 생성(gemini-3.1-flash-image, Figma AI 크레딧) → design-cannon-1.png. SpriteCook 잔액 0이라 대신 씀. 원본 크기 받기는 www.figma.com 허용 필요(환경에 추가함)
- 그림 묘사 핵심: 남색 포미(약실) + 건메탈 포신·포구 제동기 + 탄피 배출구 + 옆면 볼트 원판 플랜지 1개, body-2와 같은 재질·색, 흰 배경, 3/4 앞 위 시점
- Tripo image_to_model(hd v3.5, 2K PBR, delight, face_limit 15000), 45크레딧
- 주의: Tripo는 옆 원판을 좌우 대칭으로 2개 만듦(야포 바퀴처럼 보임) → 바깥쪽 원판을 지우고(삼각형 2,106개) 구멍을 평판으로 막은 뒤 안쪽 허브를 거울 복사해 축 덮개로. 다음 무기 그림에는 "flange on ONE side only, the other side flat armor" 를 넣고 negative에 "wheels, symmetric discs"
- 크기: 플랜지 반지름을 바디 옆 플랜지(0.175)와 같게 1.2398배 → 길이 1.24 (바디 0.98). 원점 = 플랜지 면 중심, 포신 +x
- 결합 좌표·포구 위치: sockets-cannon-1.json (body-2 원본 좌표와 게임 좌표 둘 다). 오른쪽에 달 때는 z 배율 -1
- 색: 텍스처 평균을 body-2 다듬은 값(남색 0.146,0.182,0.259 / 건메탈 0.265,0.278,0.294)에 맞춤 (tex-cannon.py), 기하 손질은 fix-cannon.mjs
- 파일: cannon-1.glb(사실풍, 압축 없음), cannon-1-toon.glb(만화풍 색), cannon-on-body2.png(바디에 단 캡처)

## 8. 종류별 기준 그림 (윤호 2026-12-22 "스탠다드로 써")
refs/ 폴더. 윤호가 다른 AI로 만든 그림 6장, 부품 종류별 생김새·디테일 기준.
| 파일 | 종류 | 결합부 |
|---|---|---|
| ref-legs-biped.png | 이족 하체 | 위쪽 큰 톱니 회전 링(바디 허리 링과 맞물림) |
| ref-legs-tracked.png | 캐터필러 하체 | 차체 위 톱니 포탑 링 |
| ref-head-lens.png | 머리(렌즈형, 안테나 2) | 아래 목 링 |
| ref-head-armored.png | 머리(장갑형, 연막 발사관) | 아래 톱니 목 링 |
| ref-weapon-cannon.png | 대구경 포 | 옆면에 파묻힌 원형 결합구(튀어나온 원판 아님) |
| ref-weapon-minigun.png | 소구경 다총열 | 탄통 옆 원형 결합구, 탄띠 |
공통: 볼트로 덧댄 평평한 각진 판, 톱니·볼트 결합 링, 유압·배선·탄띠, 낡은 칠. 그림은 올리브·회색이므로 색은 우리 기준(남색·건메탈·호박색·청록)으로 바꿈.

### 8-1. 결합 규격 (body-2 단위, 바디 폭 ≈ 1.0)
| 결합 | 바디 쪽 | 상대 쪽 | 지름 |
|---|---|---|---|
| 허리 | 아래 톱니 회전 링 | 하체 위 링 | 0.67 |
| 목 | 위 목 링 | 머리 아래 링 | 0.38 |
| 옆 | 옆 볼트 플랜지 | 무기 결합구 | 0.35 |
비율 허리:목:옆 ≈ 1 : 0.57 : 0.52. 3D를 만든 뒤 상대 쪽 링 지름이 위 값이 되게 배율을 맞춤.
그림 비율로 어림한 결과 크기(링에 맞춰 키웠을 때):
- 이족 하체 높이 ≈ 링 지름 × 2.8 ≈ 1.85 (바디 높이 0.82의 약 2.3배)
- 캐터필러 길이 ≈ 링 지름 × 3.2 ≈ 2.15
- 머리 높이 ≈ 목 링 × 1.5 ≈ 0.57 (머리 큰 2~3등신에 맞음)
- 대구경 포 길이 ≈ 결합구 × 5 ≈ 1.75, 다총열 ≈ 결합구 × 6 ≈ 2.1 → 너무 큼
- 그래서 무기는 링이 아니라 계열별 길이(대구경 약 1.3, 소구경 약 1.1)로 배율을 정하고, 바디 플랜지(0.35)와 무기 결합구 사이에 코드로 만든 표준 어댑터 원판을 끼움(크레딧 0)

### 8-2. 그림을 바로 3D 입력으로 쓰기 (윤호 2026-12-22: "색은 중요하지 않아, 나중에 도색 콘텐츠. 형태와 디테일이 기준")
- 그림 원본을 그대로 Tripo image_to_model에 넣음(그림 도구 크레딧 0). 2D 색 바꾸기는 하지 않음: 형태·디테일을 그림에 가장 가깝게 뽑는 것이 우선
- 3D 뒤에만 기본 색을 남색·건메탈로 고름(4장 방식). 색 맞춤에 공들이지 않음
- 도색 콘텐츠 대비: 텍스처마다 "칠 영역 마스크"(장갑판=흰색, 맨 금속·고무·렌즈=검정)를 따로 저장 → 게임에서 마스크 부분만 고른 도색으로 바꿈. 올리브 칠·회색 금속은 채도로 잘 갈림(refs/recolor.py의 판별식 재사용)
- refs/recolor-test.png는 판별이 되는지 본 시험으로만 남김

### 8-3. 충전 뒤 만들 순서 (1개 45크레딧: hd v3.5, 2K PBR)
| 순서 | 부품 | 방법 | 크레딧 |
|---|---|---|---|
| 1 | 이족 하체 | 통째로 1번 뽑고 둥근 관절 통(엉덩이·무릎·발목)에서 코드로 자름 | 45 |
| 2 | 머리 렌즈형 | 그림 그대로 | 45 |
| 3 | 소구경 다총열 | 그림 그대로 | 45 |
| 4 | 캐터필러 하체 | 그림 그대로 | 45 |
| 5 | 머리 장갑형 | 그림 그대로 | 45 |
| 6 | 대구경 포 2호 | 새 기준 그림으로 다시 | 45 |
| | 합계 | | 270 (다시 뽑기 여유 2회 포함 약 360) |
- 이족을 허벅지·정강이·발로 나눠 뽑으려면 조각별 새 그림 3장(그림 도구 크레딧) + 135크레딧이 들고, 따로 뽑은 조각은 관절 굵기가 서로 안 맞기 쉬움. 코드 자르기가 실패하면 Tripo 부위 나누기(약 40)를 예비로

## 9. 비율 기준표 (하중 계산, 2026-12-22, 윤호 "공학적으로 계산해서 비율을 정해 줘")
Tripo 결과물 크기를 맞추는 기준. 계산식: mock/load-calc.py. 게임용 단순 계산이지 실제 구조 해석이 아님.

가정(한 줄씩)
- 바디 폭 1 = 2.4m(로봇 키 약 8m), 게임 하중 1점 = 0.5톤
- 하중: config/rules.json 그대로 이족 60 · 4족 80 · 캐터필러 100(윤호 숫자와 같음). 바디 표준 25, 대구경 50, 소구경 15, 머리 5(설정에 없어 가정)
- 다리는 적재 한도까지 실은 상태를 버팀. 걷기·착지 충격 2배. 고장력강, 허용 응력 250MPa(안전율 2)
- 다리 뼈대 = 속 빈 원통(두께 = 지름 10%). 누르는 힘(단면적)과 휘는 힘(세제곱근)을 함께 버티는 가장 작은 지름
- 이족은 한 발로 설 때 전체 하중, 4족은 대각선 두 발. 무기는 마운트에서 앞으로 뻗고 무게중심은 길이의 1/4 앞(보수적)
- 넘어지지 않기: 무게중심이 발 길이 안쪽에 1.5배 여유로 들어올 것
- 캐터필러: 접지압 90kPa(전차 수준)

| 항목 (바디 폭 = 1) | 이족 | 4족 | 캐터필러 |
|---|---|---|---|
| 다리 1개가 받는 힘 | 589kN | 392kN | - |
| 다리 뼈대 지름 | 0.17 | 0.13 | - |
| 다리 장갑 폭(뼈대 × 1.5) | 0.25 이상 | 0.19 이상 | - |
| 무릎 관절 원판(뼈대 × 1.35) | 0.22 | 0.17 | - |
| 발 길이 | 0.65 | 0.5 | - |
| 궤도 폭(한쪽) | - | - | 0.36 (접지 길이 1.8) |
| 무기 최대 길이 | 1.2~1.3 (발 0.65일 때) | 안정 여유 큼(발 간격 넓음) | 안정 여유 큼(접지 길이 1.8) |
| 전체 키(머리 포함) | 약 3.1 | (그림 없음) | 약 2.0 |

- 기준 그림 대비: 이족 다리 굵기·발 길이 약 1.2배, 무릎 원판 약 1.25배로 키움. 링·바디·머리·무기는 그대로. 키가 2.8 → 3.1로 커지는 만큼 카메라를 뒤로
- 무기 마운트: 포 1문을 붙잡는 축 지름 0.1 필요 → 옆 플랜지 0.35 안에 충분히 들어감
- 캐터필러 기준 그림은 궤도 폭이 약 0.22라 접지압이 약 150kPa(무거운 편) → 궤도를 약 1.4배(0.3 이상) 넓히면 전차 수준
- 무게중심: 포+소구경이면 앞으로 0.18 치우침 → 발 0.53 이상, 포 2문이면 0.22 → 발 0.65
- 시안: mock/mock-A-load.png(고치기 전·후)

## 10. 기준 부품 5종 실제 모델 (2026-12-22, Tripo 45×5 = 225크레딧)
- 기준 그림 원본 그대로 image_to_model(hd v3.5, 2K PBR) → placeholder/ 같은 이름으로 교체. 코드 임시 부품은 placeholder/code-old/.
- 손질 순서(tools 사본: /tmp/gt/std.mjs, stdtex.py → 저장소 tools/): ① 앞 +x로 돌림(이족·장갑 머리는 그대로, 캐터필러 180°, 다총열 90°) ② 링 띠의 범위로 지름 맞춤(허리 0.67, 머리 목 링 0.40) ③ 원점 = 링 중심(머리는 원 맞춤으로 다시 잼) ④ 올리브 칠 → 남색(대비 55~100%로 눌러 흰 얼룩 방지), 회색 → 건메탈, 거칠기·금속값, 렌즈 발광 ⑤ 35° 모서리 법선 ⑥ 만화풍 사본 -toon.glb ⑦ 칠 마스크 masks/*.png(원래 올리브 영역 기준).
- 부품별: 렌즈 머리는 Tripo가 목 링을 10.4° 기울여 내서 바로 세움. 캐터필러는 링 아래 1.15배(길이 2.15) + 궤도 폭 0.24→0.30으로 바깥만 늘림. 다총열은 길이 1.1, 자체 결합 원판 지름 약 0.26이라 0.35 어댑터 필요.
- 이족 관절: tripo-queue/seg-biped.json(실제 모델용). hip (0,-0.36,±0.41), knee (0.26,-0.79,±0.41), ankle (-0.03,-1.42,±0.41). 수평면으로 잘라 ±20° 넘게 굽히면 단면 틈이 보임.
- ★바디 목 자리 고침: neck (-0.15,0.815,0) → (-0.06,0.79,0), 반지름 0.25(실제 링 원 맞춤). sockets-body-2.json·parts.json 반영.
- [수정 2026-12-22 윤호 "걱정되는 부분 개선해"] ① 이족: 장갑 입힌 그림을 3D 합성으로 만들어 다시 뽑았으나(45) 뼈대가 흰 플라스틱처럼 뭉개져 안 씀 → 원래 다리에 코드 장갑판(허벅지·정강이 앞·옆, 폭 0.30)을 관절 노드 자식으로 붙임(tools/armor/, merge.mjs). ② 관절 자른 자리에 덮개 원판(엉덩이 0.12·무릎 0.13·발목 0.10) → ±45°까지 틈 없음. ③ 캐터필러: face_limit 60000으로 다시 뽑음(45, 실제 약 4만 면) + 모서리 법선 60°로 부드럽게 → 녹은 듯한 조각 줄어듦. ④ 다총열: barrel 노드(피벗 0.27,0.188,0.197, rotation.x로 회전) 분리. 옛 파일은 placeholder/v1/.

## 11. 장갑판 기준 (윤호 2026-12-22 "앞으로 다른 부품도 비슷한 컨셉의 장갑으로")
- 기준 그림: refs/ref-armor-plates.png (허벅지·정강이 판을 앞·옆·뒤에서 본 6컷). 색은 기준 아님, 형태·디테일만.
- 개념: 뼈대 위에 **클립·볼트로 무는 덧댄 판**. 몸체와 한 덩어리로 녹이지 않고 따로 떨어지는 조각으로 만든다(파손 때 판만 떨어짐).
- 형태 규칙:
  1. 판은 두껍고(테두리 단이 보일 만큼) 면이 2~3번 각지게 꺾인다. 둥근 곡면·납작한 상자 금지.
  2. 큰 판 1장 + 겹쳐 얹은 작은 판 1~2장 (층이 보이게).
  3. 가장자리에 한 단 낮은 테두리(어두운 금속), 모서리마다 볼트.
  4. 디테일 몇 개만: 통풍 슬릿 2~3줄, 작은 주황 표식·경고 줄, 손잡이·걸쇠 1개.
  5. 뒷면은 어두운 금속 프레임 + 뼈대를 무는 클립형 고정구 2개(위·아래).
- 만드는 법: 판 그림을 한 장씩 오려 Tripo image_to_model(face_limit 8000 정도) → 판 하나 = GLB 하나 → 코드로 관절 노드에 자식으로 붙임(좌우는 z 대칭 복사). 비율표 9장 장갑 폭 0.25 이상.
- 다른 부품(머리·바디·무기)에 덧댄 장갑을 그릴 때도 같은 규칙으로 그림을 만들고 Tripo에 넣는다.

## 12. Tripo 크레딧 규칙 (윤호 확정 2026-12-22 13:20)
1. **사전 승인 필수**: Tripo 호출 전에 예상 크레딧과 사유를 먼저 알리고, 윤호 승인 없이 자동 호출·재시도하지 않는다.
2. **글로 즉흥 생성 금지**: 반드시 미리 검수된 시안 그림으로 image-to-3D 1회만 호출한다.
3. **코드·무료 보강 먼저**: 장갑판·부품 디테일·표면 보정은 three.js 코드(ExtrudeGeometry 등)나 무료 로컬 도구를 먼저 쓴다.
- 체험판 완성 전까지 Tripo 추가 생성·재시도 0 (윤호 13:20 지시문).
- [코드 장갑판 2026-12-22] tools/armor/armor-kit.js(ExtrudeGeometry: 45° 베벨, 육각 윤곽, 어두운 테두리 바탕판, 겹친 작은 판, 볼트, 슬릿, 주황 표식, 옆·뒤 클립). build2.html에서 무릎(이족)·어깨(body-2)·캐터필러 스커트 3장+앞 경사판을 만들고 merge.mjs로 GLB에 구움. Tripo 판(허벅지·정강이, placeholder/armor/)과 함께 씀.
- [2026-12-22 2차 점검] body-2는 기준 자체라 어깨판만 덧댐. 대구경 포 cannon-1에 코드 판 armor_cannon_side(바깥 옆, 둥근 축 덮개 가림)·armor_cannon_top(위 꺾인 판) 추가, 원본 cannon-1-noarmor.glb.
- [2026-12-22 16시 머리·무기·궤도] 노드 규칙: armor_*=떼어지는 판, track_L/R_0·1·2=떼어지는 궤도 조각(앞·가운데·뒤), cap_*·trim_*=안 떼어짐. 추가한 판: 렌즈 머리 armor_headside_L/R·armor_crown, 장갑 머리 armor_headside_L/R·armor_headback, 다총열 armor_gun_side·armor_gun_drum, 대구경 포 armor_cannon_sleeve(포신 방열 덮개)+고정 고리 trim_barrel. 작은 판은 옆 클립 없이(clips:false), 모서리를 많이 자른 판(cut 0.28 이상)은 볼트를 안쪽으로.
- 코드 판 재질 armor_paint는 512px 도장 그림(armor-kit.js paintMap: 얼룩·긁힘·닳은 모서리)이라 Tripo 표면과 같은 결로 보임. 재질별로 합쳐 판 1장 = 메시 3~4개.
- 궤도 나누기: tools/belt.mjs(차체 윤곽과의 거리로 띠만 고름, 바퀴 원판 제외). 게임 완파 처리와 파손 그을림 수정은 tools/track-wreck.patch.
