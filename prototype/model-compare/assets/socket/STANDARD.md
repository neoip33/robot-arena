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
