# 편 구분 도색 · 장갑판 떼기 · 만화풍 밝기 (2026-12-22, 모델링 스레드)

## 1. 편 구분 도색 — team-paint.js
- `applyTeamPaint(로봇루트, 'ally'|'enemy', {clone})`. 텍스처를 더 받지 않고 셰이더에서 칠 영역(남색 화소)만 바꿈. 건메탈·맨 금속·호박색 표식·렌즈는 그대로.
- 내 편 남색 [0.146,0.182,0.259] + 청록 발광, 상대 검붉은색 [0.25,0.095,0.085] + 적색 발광 (sRGB, `TEAM`에서 바꿈).
- 기준 부품 7종(body-2, legs-biped, legs-tracked, head-lens, head-armored, weapon-minigun, cannon-1) 모두 확인: team-paint-real.png.
- 게임 연결(assembly-3d.html glbClone3): 만화풍 재질을 만든 "뒤에" `patchMaterial(m, R.spec.team==='B'?'enemy':'ally', {clone:false})`. 지금의 TINT3 곱하기는 빼도 됨.
- 주의: legSwing3처럼 뒤에 onBeforeCompile을 거는 코드는 앞 것을 이어 불러야 함(`const prev=m.onBeforeCompile; m.onBeforeCompile=(sh,r)=>{prev&&prev(sh,r); ...}`), customProgramCacheKey도 이어 붙이기.

## 3. 장갑판 떼기 — armor-break.js
- GLB 규칙: 이름이 `armor_`로 시작하는 노드 = 떼어 낼 판 1장(아래 메시는 `_part`로 끝남, 재질별로 합쳐 판 1장에 메시 3~5개).
  - legs-biped: armor_thigh_L/R, armor_shin_L/R(Tripo 판, 노드 자체가 메시), armor_knee_L/R — hip_/knee_ 관절 자식
  - legs-tracked: armor_skirt_L0~2·R0~2, armor_glacis_L/R
  - body-2: armor_shoulder_L/R
  - cap_*(관절 덮개)는 판이 아님
- `listPlates(root)`, `pickPlate(plates, 맞은점)`, `popPlate(판, scene, 방향)` → `{g,v,r,t}` (조립 연출 FLY와 같은 모양), 수리 때 `restorePlate(판)`.
- 제안: 파손 1단계 = 맞은 쪽 판 1~2장 튕김, 2단계 = 남은 판 전부 + 지금처럼 그을림.

## 4. 만화풍 밝기 (서울 배경 위 비교: toon-seoul-ABC.png)
- A 지금(밝기 1.6), B 편 도색만, C 편 도색 + 밝기 2.2 · 반구광 3.4 · 3단 칠 [120,200,255] · 외곽선 1.5배·더 검게(#05070c) ← 추천
