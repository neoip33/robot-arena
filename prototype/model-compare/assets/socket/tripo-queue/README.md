# Tripo 충전 뒤 바로 뽑기 준비

- 순서·설정·목표 크기·결합 자리 초안: queue.json (6개 × 45 = 270크레딧, 여유 포함 약 360)
- 입력 그림: input/ (윤호 기준 그림 원본을 JPG로, 색 안 바꿈)
- 뽑은 뒤 손질: queue.json의 post_process 순서. 도구는 ../tools/
  - cut.mjs: 관절·포신 자르기 (조각 = 노드, 회전 중심 = pivot). 바디(허리 회전)·포 1호(포신 주퇴)로 시험함 → ../placeholder/cut-test.png
  - paint_mask.py: 칠 영역 마스크 + 도색 바꾸기 시험 → ../placeholder/paint-mask-test.png
  - settex.mjs: 색 텍스처 바꿔 끼우기
  - fix-cannon.mjs: 결합부 손질·법선·텍스처 교체 예시
- 이족 자르기 초안: seg-biped.json (실제 모델을 재고 경계값을 다듬음)
- 결과는 ../placeholder/ 의 같은 이름 파일을 바꿔 끼움 → 체험판 코드 수정 없음
