# 임시 부품 (코드로 만든 것)

체험판 개발용 임시 모델이에요. Tripo 충전 뒤 진짜 모델이 나오면 **같은 파일 이름**으로 바꿔 넣어요. 좌표 규칙이 같아서 코드는 그대로 둬도 돼요.

- 파일: legs-biped.glb, legs-tracked.glb, head-lens.glb, head-armored.glb, weapon-minigun.glb (모두 압축 없음, 텍스처 없음)
- 진짜 모델: 바디 ../body-2.glb, 대구경 포 ../cannon-1.glb (만화풍 ../body-2-toon.glb, ../cannon-1-toon.glb)
- 좌표·결합 자리: parts.json (규칙은 rule 항목)
- 크기: ../STANDARD.md 9장 비율 기준표(하중 계산)대로
- 재질 이름: paint(칠 영역 = 도색 바뀌는 곳), metal, dark, amber, cyan_glow, lens_glow. 진짜 모델은 텍스처 하나라 칠 영역 마스크를 따로 줌
- 이족 하체는 관절 노드(hip_L·knee_L·ankle_L, R 같음)로 나뉘어 있어 걷기 동작을 바로 붙일 수 있어요. 진짜 모델도 같은 노드 이름으로 잘라 넣을 예정
- 조립: 바디 원점(허리 링 아래) = 하체 원점, 머리는 body.neck, 무기는 body.side_a / side_b(오른쪽은 z 배율 -1)
- 그리기 횟수: 노드마다 재질별로 합쳐 둠
- 다시 만들기: build-placeholders.html + export-placeholders.js (Playwright)
