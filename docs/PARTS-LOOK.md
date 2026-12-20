# 부품 생김새 지시서 (대표 묶음)

작성: 2026-12-20 부품팀. 그림 생성 → Tripo(그림을 3D로) → 코드 뼈대에 끼우기에 바로 쓰는 재료. 기계로 읽는 같은 내용은 `docs/parts-look.json`.
기준: CLAUDE.md, docs/SPEC.md(보이는 면적 = 맞는 확률), docs/PARTS.md(세대표·장갑 배치), prototype/assembly-3d.html(관절 이름), 프로젝트 디자인 방향(세련된 미래형).

## 1. 공통 원칙
- **메카만.** 이름이 동물·곤충·신화여도 몸은 기계. 동물 다리·꼬리·날개·털·더듬이 금지. 이름은 색·무늬·장식 **한 군데**에만, 이름의 형상은 궁극기 혼령으로만 (CLAUDE.md 확정)
- **유명 로봇 연상 금지:** 흰·파·빨 삼색, V자 뿔, 사람 같은 쌍눈, 둥근 통 투구 + 사람 비율
- **톤:** 건메탈(어두운 회색 금속) 판 + 가는 청록 발광 줄 + 작은 호박색 표시. 판 끝에 두께가 보이게 모따기
- **인간형을 고집하지 않는다.** 바디 형태는 인간형·포탑형·차체형(바디 없으면 맨뼈대), 팔은 인간형에만. 캐터필러·4족에는 포탑형·차체형 덩어리가 기본
- **하체마다 화면 크기와 무게감이 확실히 다르다.** 이족 < 4족 < 캐터필러(가장 크고 낮고 넓음)
- **보이는 면적 = 맞는 확률.** 아래 면적 목표를 외곽선 크기로 지킴. 장식(안테나·피스톤·불빛)은 면적에 넣지 않음. config/rules.json 전투.목표_면적_비율·면적 (이족 바디45 하체20 무기22 머리13 / 4족 40·29·19·12 / 캐터필러 35·38·17·10)
- **좌표 약속(Tripo 결과를 끼울 때):** 위 = +Y, 앞 = +Z, 로봇 키 약 8m(시제품 단위로 약 2.9). 부품마다 기준점(원점)을 연결 관절 자리에 둠

## 2. 등급대 (모든 부품 공통)

| 등급대 | 범위 | 보이는 차이 |
|---|---|---|
| 낮음 | 0.5~1.5성 고철·민수 개조·경비용 | 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개) |
| 중간 | 2~3.5성 구식 군용·정규군·개량형 (2.5성 전설은 장식 1단 더) | 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐 |
| 높음 | 4~5성 정예·실험기·신화 | 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔 |

## 3. 영어 묘사문 쓰는 법
- 각 부품의 `prompt_en`을 그대로 넣는다. 끝에 공통 스타일 문장이 붙어 있다.
- 금지어(negative)는 모든 부품에 같이 넣는다:

```
red white and blue tricolor, V-shaped horn or crest, two human-like eyes, rounded bucket helmet, human face, mouth, insect parts, animal parts, fur, feathers, tail, claws, organic shapes, text, logos, letters, full robot, character, background scenery
```

- 한 장에 부품 하나. 배경 없이 3/4 앞 시점. 좌우 대칭 부품(하체·바디)은 대칭을 지키게 생성 뒤 확인

## 4. 관절(연결부) 이름

| 관절 | 어디 | 끼우는 부품 |
|---|---|---|
| hip | 하체 윗면 가운데 (이족 1.52, 캐터필러 1.04, 4족 제안 1.25) | 바디 허리판 |
| neck | 바디 위 가운데 (바디 기준 1.12) | 머리 목 고리 |
| armL / armR | 바디 양 어깨 (인간형만, ±0.74, 0.98) | 팔 |
| 무기 자리 (팔·어깨·포탑·옆·위·앞) | 형태마다 다름 (4-2 표) | 무기·방패 |
| elL / elR | 팔꿈치 | 방패 팔뚝 받침 |
| handL / handR | 손 (인간형만) | 무기 손잡이 |
| 어깨 무기 자리 | 어깨 장갑 윗면 | 대구경·미사일·어깨 방패 |
| 등 자리 | 등 추진기 사이 | 미사일 포드·화학 탱크 |
| MZ (총구점) | 무기 끝 | 탄이 시작하는 점 |

## 4-2. 바디 형태와 무기 자리 [기획 SPEC 4-3과 같음, 윤호 2026-12-20 "인간형 고집 말 것, 팔 없어도 됨, 캐터필러 압도감"]

바디는 무게급(경량·표준·중장갑)과 따로 **형태**를 가진다(인간형·포탑형·차체형, 바디 칸을 비우면 맨뼈대). 어떤 하체에도 어떤 형태든 얹을 수 있지만, 하체마다 기본으로 어울리는 형태가 있다.

| 형태 | 생김새 | 무기 자리 | 근접 무기 | 어울리는 하체 |
|---|---|---|---|---|
| 인간형 | 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게) | 팔 2 + 어깨 2 (4자리) | 한손·양손 근접 가능(근접은 팔 자리만) | 이족 기본, 4족도 어울림 |
| 포탑형 | 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게 | 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리) | 불가 | 4족·캐터필러 기본, 이족에 얹으면 '걷는 포탑' |
| 차체형 | 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도 | 위 2 + 앞 1 + 옆 2 (5자리) | 불가 | 캐터필러 기본(4족도 가능) |
| 맨뼈대 | 바디 부품 없음(규칙, 부품 아님). 하체 hip 위에 짧은 받침 기둥과 무기 받침 2개, 그 위에 머리. 장갑 0, 뼈대·배관이 다 보임 | 위 2 | 불가 | 어떤 하체든 (가볍고 쌈) |

자리 수와 이름은 기획 SPEC 4-3과 config `바디_형태`가 기준이다(형태마다 2~5자리, 4-2의 '장착 자리 4개'를 대체). 자리 이름: 팔·어깨(인간형), 포탑·옆(포탑형), 위·앞·옆(차체형), 위(맨뼈대). 무기·방패는 끌어다 몸 아무 데나 붙이고 가장 가까운 자리에 맞춰진다(기획 확정). 3D 모델은 바디마다 이 자리 위치(점)와 neck 위치를 내보낸다.

| 무게급 | 형태에 더해지는 차이 |
|---|---|
| 경량 | 판이 얇고 크기가 작음, 경사 20° |
| 표준 | 보통 크기, 경사 30° |
| 중장갑 | 두껍고 크며 앞판이 40°로 크게 누움 |

### 하체별 크기와 무게감 (면적 목표는 그대로)

| 하체 | 화면에서 보이는 크기 |
|---|---|
| 이족 | 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣 |
| 4족 | 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음 |
| 캐터필러 | 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함 |

### 바디 30종의 형태 (맨뼈대는 부품 아님)

| 형태 | 바디 |
|---|---|
| 인간형 | 케찰, 두정갑, 가죽 갑옷, 방패연, 사슬갑옷, 로리카, 알바트로스, 오요로이, 해동청, 발키리, 트롤, 봉황 |
| 포탑형 | 면갑, 맷돌, 종이학, 마트료시카, 콘도르, 모아이, 브리간딘, 천마, 이지스, 콜로세움 |
| 차체형 | 항아리, 가마솥, 현무, 앙코르, 피라미드, 판옥선, 자금성, 장성 |

### 기획과 맞춘 점

- **맞춘 것 (2026-12-20, 기획 SPEC 4-3 기준으로 통일)**: 부품 쪽 '발사대형'은 없애고 기획의 포탑형·차체형에 합쳤다(그 바디 4종은 포탑형 3, 차체형 1로 옮김). '맨뼈대'는 바디 부품이 아니라 바디 칸을 비울 때의 모습으로 지시서에 넣었다. 자리 수는 형태마다 다름(인간형 4, 포탑형 3, 차체형 5, 맨뼈대 2)
- **근접은 인간형 팔 자리만** (SPEC). 그래서 근접 기체 = 인간형. 포탑·차체형에 '직결 근접'을 둘지는 밸런스가 형태별 승률을 본 뒤 다시 정함
- **조준 회전** (SPEC 몸통회전: 인간형 1.0, 포탑형 1.4, 차체형 0.6, 차체형은 하체와 같이 돎). 생김새로도 읽히게: 포탑형은 포탑 고리가 잘 보이고, 차체형은 하체와 이음매 없이 한 덩어리
- **캐터필러 + 차체형 크기**: SPEC대로 화면에서 인간형 이족의 1.3배 크게 보이고(config `캐터_차체형_보이는_크기`), 크게 보이는 만큼 잘 맞음. 그 안의 부위 비율은 형태별 면적 목표(기획이 다시 정하는 중)
- **방패**: 팔 없는 형태는 팔에 못 듦 → 옆·앞·위 자리에 고정해서 한 자리를 씀 [기획 확인]
- **바디 데이터**: robot-parts.json 바디 30종의 `형태`는 config `바디_형태`의 이름(인간형·포탑형·차체형)을 그대로 씀

## 5. 하체 (3종류 × 낮음·중간·높음)

### 이족 · 낮음 — 짚신 (1성)  `leg-이족-낮음`
- 실루엣: 곧은 무릎의 두 다리. 허벅지 짧고 정강이가 길고 가늘다. 발은 넓고 납작한 판(앞뒤로 갈라진 접지판). 정강이 앞판이 몸통 쪽 실루엣을 만든다
- 형상과 능력치: 가늘고 높음 → 적재 53, 속도 19.4, 횡이동 1, 밀림 저항 0.64 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 정강이 앞판과 허벅지 앞판만 두껍게, 뒤쪽은 피스톤과 뼈대가 드러나 얇아 보이게
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 발등을 감싼 케이블 엮음(짚을 엮은 무늬) 한 군데
- 면적 목표: 하체 20% (전체에서 가장 가늘게, 무릎 아래가 대부분). 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣
- 연결부: 위: 허리 관절 hip(좌우 다리 사이 가운데, 시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit with straight knees, short thighs, long slim shins, wide flat split foot pads, thick front shin plates, exposed rear pistons, slender tall agile stance, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, woven cable wrapping around the foot pads, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 이족 · 중간 — 캥거루 (3성)  `leg-이족-중간`
- 실루엣: 곧은 무릎의 두 다리. 허벅지 짧고 정강이가 길고 가늘다. 발은 넓고 납작한 판(앞뒤로 갈라진 접지판). 정강이 앞판이 몸통 쪽 실루엣을 만든다
- 형상과 능력치: 도약형 → 적재 59, 속도 21.6, 횡이동 1.12, 밀림 저항 0.7 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 정강이 앞판과 허벅지 앞판만 두껍게, 뒤쪽은 피스톤과 뼈대가 드러나 얇아 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 발뒤꿈치에 굵은 도약용 스프링 피스톤 한 쌍
- 면적 목표: 하체 20% (전체에서 가장 가늘게, 무릎 아래가 대부분). 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣
- 연결부: 위: 허리 관절 hip(좌우 다리 사이 가운데, 시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit with straight knees, short thighs, long slim shins, wide flat split foot pads, thick front shin plates, exposed rear pistons, slender tall agile stance, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, a pair of heavy spring pistons at the heels for jumping, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 이족 · 높음 — 축지 (5성)  `leg-이족-높음`
- 실루엣: 곧은 무릎의 두 다리. 허벅지 짧고 정강이가 길고 가늘다. 발은 넓고 납작한 판(앞뒤로 갈라진 접지판). 정강이 앞판이 몸통 쪽 실루엣을 만든다
- 형상과 능력치: 표준 → 적재 66, 속도 25.2, 횡이동 1, 밀림 저항 0.7 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 정강이 앞판과 허벅지 앞판만 두껍게, 뒤쪽은 피스톤과 뼈대가 드러나 얇아 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 발목에 순간 이동 방출 핀(청록 빛이 새는 얇은 날개판 2장) — 고유 기믹 '축지'
- 면적 목표: 하체 20% (전체에서 가장 가늘게, 무릎 아래가 대부분). 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣
- 연결부: 위: 허리 관절 hip(좌우 다리 사이 가운데, 시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit with straight knees, short thighs, long slim shins, wide flat split foot pads, thick front shin plates, exposed rear pistons, slender tall agile stance, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, thin blink-emitter fins at the ankles leaking cyan light, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 4족 · 낮음 — 조랑말 (0.5성)  `leg-4족-낮음`
- 실루엣: 낮고 넓은 사각 골반 틀에 다리 4개가 네 모서리에서 바깥으로 벌어짐(무릎이 바깥·위로). 기중기 받침대처럼 안정적인 자세. 다리 끝은 둥근 접지 패드
- 형상과 능력치: 굵고 낮음 → 적재 81, 속도 12.9, 횡이동 0.8, 밀림 저항 1.1 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 골반 틀 윗면과 앞쪽 다리 정강이판이 두껍고, 다리 안쪽은 뼈대가 보임
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 짧고 굵은 다리, 장식 없음. 앞 골반에 작은 견인 고리
- 면적 목표: 하체 29% (이족보다 크고 캐터필러보다 작게). 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음
- 연결부: 위: hip(골반 틀 윗면 가운데, 제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis, low wide square pelvis frame, four mechanical legs splayed outward from the corners with knees bent up and out, round ground pads, stable crane-outrigger stance, low wide heavy stance, thick legs, broad footprint, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, short sturdy legs and a small towing hook on the front of the pelvis frame, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 4족 · 중간 — 백호 (3성)  `leg-4족-중간`
- 실루엣: 낮고 넓은 사각 골반 틀에 다리 4개가 네 모서리에서 바깥으로 벌어짐(무릎이 바깥·위로). 기중기 받침대처럼 안정적인 자세. 다리 끝은 둥근 접지 패드
- 형상과 능력치: 표준 → 적재 82, 속도 14, 횡이동 0.8, 밀림 저항 1 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 골반 틀 윗면과 앞쪽 다리 정강이판이 두껍고, 다리 안쪽은 뼈대가 보임
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 골반 틀과 정강이에 흰 사선 줄무늬 도색(무늬로만)
- 면적 목표: 하체 29% (이족보다 크고 캐터필러보다 작게). 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음
- 연결부: 위: hip(골반 틀 윗면 가운데, 제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis, low wide square pelvis frame, four mechanical legs splayed outward from the corners with knees bent up and out, round ground pads, stable crane-outrigger stance, low wide heavy stance, thick legs, broad footprint, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, white diagonal stripe paint pattern on the pelvis frame and shins, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 4족 · 높음 — 슬레이프니르 (5성)  `leg-4족-높음`
- 실루엣: 낮고 넓은 사각 골반 틀에 다리 4개가 네 모서리에서 바깥으로 벌어짐(무릎이 바깥·위로). 기중기 받침대처럼 안정적인 자세. 다리 끝은 둥근 접지 패드
- 형상과 능력치: 굵고 낮음 → 적재 97, 속도 12.9, 횡이동 0.8, 밀림 저항 1.1 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 골반 틀 윗면과 앞쪽 다리 정강이판이 두껍고, 다리 안쪽은 뼈대가 보임
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 다리마다 피스톤 2개(합쳐서 8개, '여덟 다리'의 흔적) — 고유 기믹 '여덟 발굽'
- 면적 목표: 하체 29% (이족보다 크고 캐터필러보다 작게). 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음
- 연결부: 위: hip(골반 틀 윗면 가운데, 제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis, low wide square pelvis frame, four mechanical legs splayed outward from the corners with knees bent up and out, round ground pads, stable crane-outrigger stance, low wide heavy stance, thick legs, broad footprint, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, twin hydraulic pistons on every leg, eight pistons in total, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 캐터필러 · 낮음 — 달구지 (1.5성)  `leg-캐터필러-낮음`
- 실루엣: 좌우의 높고 굵은 궤도 두 줄 위에 넓고 긴 평판 차체. 궤도 옆을 두꺼운 측면 덮개(스커트)가 가림. 앞은 경사판, 뒤에 배기관. 하체만으로도 전차 차체 같은 덩어리
- 형상과 능력치: 짐받이 → 적재 108, 속도 9.5, 횡이동 0.51, 밀림 저항 1.84 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 측면 스커트가 두꺼운 판으로 보이게(끝 단면에 겹이 보임). 궤도 바퀴는 스커트 아래로 일부만 노출
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 스커트가 나무판처럼 가로로 덧댄 철판 띠
- 면적 목표: 하체 38% (몸을 가려 대신 맞아 줌, 가장 크게). 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함
- 연결부: 위: hip(차체 윗면 가운데, 시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on two tall heavy caterpillar tracks, large thick side skirt armor covering the tracks, slightly sloped wedge front, road wheels partly visible under the skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, side skirts made of horizontal bolted steel slats like wooden planks, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 캐터필러 · 중간 — 거북선 (3성)  `leg-캐터필러-중간`
- 실루엣: 좌우의 높고 굵은 궤도 두 줄 위에 넓고 긴 평판 차체. 궤도 옆을 두꺼운 측면 덮개(스커트)가 가림. 앞은 경사판, 뒤에 배기관. 하체만으로도 전차 차체 같은 덩어리
- 형상과 능력치: 표준 → 적재 103, 속도 10, 횡이동 0.55, 밀림 저항 1.6 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 측면 스커트가 두꺼운 판으로 보이게(끝 단면에 겹이 보임). 궤도 바퀴는 스커트 아래로 일부만 노출
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 스커트 윗면에 육각형 판 무늬(등딱지 무늬는 무늬로만), 앞에 작은 충각
- 면적 목표: 하체 38% (몸을 가려 대신 맞아 줌, 가장 크게). 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함
- 연결부: 위: hip(차체 윗면 가운데, 시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on two tall heavy caterpillar tracks, large thick side skirt armor covering the tracks, slightly sloped wedge front, road wheels partly visible under the skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, hexagonal plate pattern on the top of the skirts and a small ram plate at the front, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 캐터필러 · 높음 — 베헤모스 (5성)  `leg-캐터필러-높음`
- 실루엣: 좌우의 높고 굵은 궤도 두 줄 위에 넓고 긴 평판 차체. 궤도 옆을 두꺼운 측면 덮개(스커트)가 가림. 앞은 경사판, 뒤에 배기관. 하체만으로도 전차 차체 같은 덩어리
- 형상과 능력치: 짐받이 → 적재 125, 속도 9.5, 횡이동 0.51, 밀림 저항 1.84 (생김새가 능력치를 정함, 모양과 숫자가 맞아야 함)
- 장갑이 보이는 방식: 측면 스커트가 두꺼운 판으로 보이게(끝 단면에 겹이 보임). 궤도 바퀴는 스커트 아래로 일부만 노출
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 차체 앞 좌우에 땅에 박는 거대한 고정 말뚝 2개 — 고유 기믹 '땅울림'
- 면적 목표: 하체 38% (몸을 가려 대신 맞아 줌, 가장 크게). 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함
- 연결부: 위: hip(차체 윗면 가운데, 시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on two tall heavy caterpillar tracks, large thick side skirt armor covering the tracks, slightly sloped wedge front, road wheels partly visible under the skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, two massive ground-anchor stakes at the front corners of the hull, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 6. 바디 (무게급 3 × 등급대, 형태 3가지가 모두 나오게)

### 경량·인간형 · 낮음 — 케찰 (0.5성, 인간형, 표준형)  `body-경량-낮음`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [경량] 판이 얇고 크기가 작음, 경사 20°
- 장갑이 보이는 방식: 장갑 배치 표준형: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 가슴판의 긴 안테나 한 줄
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, small and light with thin plates, front plate clearly thickest, side plates thinner, rear plate thinnest, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, a single long thin antenna streamer on the chest, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 경량·포탑형 · 중간 — 콘도르 (2.5성, 포탑형, 경사형)  `body-경량-중간`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [경량] 판이 얇고 크기가 작음, 경사 20°
- 장갑이 보이는 방식: 장갑 배치 경사형: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 포탑 양옆으로 길게 뻗은 수평 안정판 한 쌍(새 날개 모양 금지, 판으로만)
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, small and light with thin plates, thin but steeply sloped faceted wedge plates on every face, sharp edges, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, a pair of long horizontal stabilizer plates extending from the turret sides, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 경량·인간형 · 높음 — 봉황 (5성, 인간형, 경사형)  `body-경량-높음`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [경량] 판이 얇고 크기가 작음, 경사 20°
- 장갑이 보이는 방식: 장갑 배치 경사형: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 등 추진기 둘레의 호박색 불꽃 모양 배기판 — 고유 기믹 '불꽃 날개'
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, small and light with thin plates, thin but steeply sloped faceted wedge plates on every face, sharp edges, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, amber flame-shaped exhaust vanes around the back thrusters, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 표준·인간형 · 낮음 — 가죽 갑옷 (1성, 인간형, 표준형)  `body-표준-낮음`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [표준] 보통 크기, 경사 30°
- 장갑이 보이는 방식: 장갑 배치 표준형: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 가슴판을 가로지르는 띠 2줄과 버클
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, medium size, front plate clearly thickest, side plates thinner, rear plate thinnest, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, two belt-like steel straps with buckles across the chest, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 표준·포탑형 · 중간 — 브리간딘 (3.5성, 포탑형, 사방 균등형)  `body-표준-중간`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [표준] 보통 크기, 경사 30°
- 장갑이 보이는 방식: 장갑 배치 사방 균등형: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°)
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 포탑 겉에 작은 사각 판을 징으로 박아 겹친 무늬
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, uniform boxy armor shell with the same plate thickness on every side, nearly vertical faces, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, small square plates riveted in overlapping rows over the turret, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 표준·차체형 · 높음 — 자금성 (4.5성, 차체형, 후면 강화형)  `body-표준-높음`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [표준] 보통 크기, 경사 30°
- 장갑이 보이는 방식: 장갑 배치 후면 강화형: 뒤를 덮는 두꺼운 장갑판. 앞은 보통, 옆은 얇음
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 차체 윗면이 겹처마처럼 층층이 꺾인 판 — 고유 기믹 '금지 구역'
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, medium size, thick armored rear plating covering the back, normal front, thin sides, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, layered tiered roof-like plates on top of the hull, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 중장갑·차체형 · 낮음 — 항아리 (0.5성, 차체형, 경사형)  `body-중장갑-낮음`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움
- 장갑이 보이는 방식: 장갑 배치 경사형: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개)
- 이름 장식: 불룩한 둥근 차체에 두꺼운 테두리
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, thin but steeply sloped faceted wedge plates on every face, sharp edges, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, a bulging rounded hull with a thick rim, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 중장갑·포탑형 · 중간 — 모아이 (3성, 포탑형, 정면 집중형)  `body-중장갑-중간`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움
- 장갑이 보이는 방식: 장갑 배치 정면 집중형: 앞에 거대한 방패 같은 앞판 덩어리(+5° 더 누움). 옆과 뒤는 뼈대·배관이 드러날 만큼 얇음
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 포탑 앞판이 길고 평평한 석판 같은 덩어리, 돌 질감 도장
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, one huge shield-like front armor block, sides and back skeletal with exposed frame and pipes, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, a tall flat monolithic front slab on the turret with a stone-like matte finish, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 중장갑·차체형 · 높음 — 장성 (5성, 차체형, 정면 집중형)  `body-중장갑-높음`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움
- 장갑이 보이는 방식: 장갑 배치 정면 집중형: 앞에 거대한 방패 같은 앞판 덩어리(+5° 더 누움). 옆과 뒤는 뼈대·배관이 드러날 만큼 얇음
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔
- 이름 장식: 차체 앞판 윗변이 성가퀴처럼 톱니 모양, 윗면에 봉화 발광구 — 고유 기믹 '봉화'
- 면적 목표: 바디 45%(이족)·40%(4족)·35%(캐터필러), 형태별 목표는 기획이 다시 정하는 중. 팔 없는 형태는 팔 면적을 몸통 폭으로 채움
- 연결부: 아래: 하체 hip. 위: neck(머리). 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, one huge shield-like front armor block, sides and back skeletal with exposed frame and pipes, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, crenellated battlement-like top edge on the front plate and beacon lights on the roof, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 7. 장갑 배치 6유형 비교 (같은 표준 포탑형)

### 표준형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-표준형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, front plate clearly thickest, side plates thinner, rear plate thinnest, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 정면 집중형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-정면 집중형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 앞에 거대한 방패 같은 앞판 덩어리(+5° 더 누움). 옆과 뒤는 뼈대·배관이 드러날 만큼 얇음
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, one huge shield-like front armor block, sides and back skeletal with exposed frame and pipes, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 사방 균등형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-사방 균등형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°)
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, uniform boxy armor shell with the same plate thickness on every side, nearly vertical faces, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 경사형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-경사형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, thin but steeply sloped faceted wedge plates on every face, sharp edges, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 후면 강화형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-후면 강화형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 뒤를 덮는 두꺼운 장갑판. 앞은 보통, 옆은 얇음
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, thick armored rear plating covering the back, normal front, thin sides, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 측면 강화형 · 중간 — 표준 포탑형 3성 기준 비교용  `layout-측면 강화형`
- 실루엣: 표준 포탑형 실루엣 그대로(판이 잘 보이는 형태라 비교용으로 씀)
- 장갑이 보이는 방식: 옆을 따라 길게 뻗은 두꺼운 옆판. 앞에서 보면 폭이 넓어 보임
- 등급이 오르면: 배치 비교라 등급 고정(중간)
- 이름 장식: 없음. 배치 차이만 보이게
- 면적 목표: 외곽선 크기는 ±5% 안
- 연결부: 포탑형과 같음

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, long thick flank armor plates running down both sides, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 8. 머리 5성향

### 저격수 · 중간 — 주몽 (3성)  `head-저격수`
- 실루엣: 좌우가 긴 낮은 머리, 가로로 긴 가는 시야창 1줄 + 한쪽에만 길게 튀어나온 망원 렌즈(비대칭). 짧은 거리 측정 안테나 1개
- 장갑이 보이는 방식: 머리 장갑은 경량 바디 두께(10~50mm). 작고 단단해 보이게, 판 1~2겹
- 등급이 오르면: 등급 = 두뇌 세대: 1성 '프로그램' 고정 카메라 상자 1~2개·노출 배선 → 3성 센서 여러 개·덮개 → 5성 'AI' 판 틈으로 청록 코어 빛이 보이고 센서 조각이 미세하게 떠 움직임
- 이름 장식: 활시위처럼 휜 얇은 안테나 한 줄
- 면적 목표: 머리 10~13% (가장 작게. 맞으면 치명적이라 일부러 작음)
- 연결부: 아래: 목 고리 → 바디 neck. 인간형은 어깨 사이에 낮게, 포탑형·차체형은 윗면 한쪽에 작게 얹음(센서 탑), 맨뼈대는 받침 기둥 위

```
long low mech sensor head with one thin horizontal visor slit and a long telescopic lens protruding on one side only, short rangefinder antenna, small compact head, a thin curved bowstring-like antenna, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 사냥꾼 · 높음 — 아르테미스 (5성)  `head-사냥꾼`
- 실루엣: 앞으로 뾰족한 쐐기형 머리, 한쪽 뺨에 작은 렌즈 3개가 세로로 쌓임(비대칭), 턱 밑에 아래를 보는 센서(하체 노림)
- 장갑이 보이는 방식: 머리 장갑은 경량 바디 두께(10~50mm). 작고 단단해 보이게, 판 1~2겹
- 등급이 오르면: 등급 = 두뇌 세대: 1성 '프로그램' 고정 카메라 상자 1~2개·노출 배선 → 3성 센서 여러 개·덮개 → 5성 'AI' 판 틈으로 청록 코어 빛이 보이고 센서 조각이 미세하게 떠 움직임
- 이름 장식: 이마에 초승달 모양 호박색 발광판 — 고유 기믹 '사냥감 표시'
- 면적 목표: 머리 10~13% (가장 작게. 맞으면 치명적이라 일부러 작음)
- 연결부: 아래: 목 고리 → 바디 neck. 인간형은 어깨 사이에 낮게, 포탑형·차체형은 윗면 한쪽에 작게 얹음(센서 탑), 맨뼈대는 받침 기둥 위

```
forward-pointing wedge mech sensor head with three small lenses stacked vertically on one cheek, downward-looking sensor under the chin, small compact head, an amber crescent-shaped glowing plate on the forehead, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 해체자 · 높음 — 다이달로스 (4성)  `head-해체자`
- 실루엣: 넓고 납작한 머리, 이마를 따라 렌즈 여러 개가 호를 그리며 배열, 목 둘레에 회전하는 스캐너 고리
- 장갑이 보이는 방식: 머리 장갑은 경량 바디 두께(10~50mm). 작고 단단해 보이게, 판 1~2겹
- 등급이 오르면: 등급 = 두뇌 세대: 1성 '프로그램' 고정 카메라 상자 1~2개·노출 배선 → 3성 센서 여러 개·덮개 → 5성 'AI' 판 틈으로 청록 코어 빛이 보이고 센서 조각이 미세하게 떠 움직임
- 이름 장식: 옆면에 미궁 무늬가 새겨진 판
- 면적 목표: 머리 10~13% (가장 작게. 맞으면 치명적이라 일부러 작음)
- 연결부: 아래: 목 고리 → 바디 neck. 인간형은 어깨 사이에 낮게, 포탑형·차체형은 윗면 한쪽에 작게 얹음(센서 탑), 맨뼈대는 받침 기둥 위

```
wide flat mech head with a row of small scanner lenses arranged in an arc along the brow, rotating scanner ring around the neck collar, small compact head, a labyrinth pattern engraved on the side plates, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 돌격대장 · 높음 — 스사노오 (5성)  `head-돌격대장`
- 실루엣: 낮고 단단한 박치기형 머리, 두꺼운 이마 장갑이 앞으로 돌출, 그 아래 깊숙이 들어간 가는 센서 틈. 가장 장갑이 두꺼워 보임
- 장갑이 보이는 방식: 머리 장갑은 경량 바디 두께(10~50mm). 작고 단단해 보이게, 판 1~2겹
- 등급이 오르면: 등급 = 두뇌 세대: 1성 '프로그램' 고정 카메라 상자 1~2개·노출 배선 → 3성 센서 여러 개·덮개 → 5성 'AI' 판 틈으로 청록 코어 빛이 보이고 센서 조각이 미세하게 떠 움직임
- 이름 장식: 이마 장갑 옆에 폭풍 소용돌이 무늬 — 고유 기믹 '큰뱀 베기'
- 면적 목표: 머리 10~13% (가장 작게. 맞으면 치명적이라 일부러 작음)
- 연결부: 아래: 목 고리 → 바디 neck. 인간형은 어깨 사이에 낮게, 포탑형·차체형은 윗면 한쪽에 작게 얹음(센서 탑), 맨뼈대는 받침 기둥 위

```
low compact armored ramming mech head, heavy protruding brow armor, recessed narrow sensor slit underneath, small compact head, a storm swirl pattern on the brow armor, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 유격대 · 높음 — 홍길동 (4.5성)  `head-유격대`
- 실루엣: 작고 유선형인 머리, 감싸는 곡면 시야창, 뒤로 수평하게 젖혀진 비대칭 센서 핀(위로 솟는 뿔 금지)
- 장갑이 보이는 방식: 머리 장갑은 경량 바디 두께(10~50mm). 작고 단단해 보이게, 판 1~2겹
- 등급이 오르면: 등급 = 두뇌 세대: 1성 '프로그램' 고정 카메라 상자 1~2개·노출 배선 → 3성 센서 여러 개·덮개 → 5성 'AI' 판 틈으로 청록 코어 빛이 보이고 센서 조각이 미세하게 떠 움직임
- 이름 장식: 시야창 테두리가 반쯤 투명해지는 위장 패널 — 고유 기믹 '둔갑'
- 면적 목표: 머리 10~13% (가장 작게. 맞으면 치명적이라 일부러 작음)
- 연결부: 아래: 목 고리 → 바디 neck. 인간형은 어깨 사이에 낮게, 포탑형·차체형은 윗면 한쪽에 작게 얹음(센서 탑), 맨뼈대는 받침 기둥 위

```
small streamlined mech head with a wraparound curved visor and asymmetric sensor fins swept straight back horizontally, small compact head, a semi-transparent camouflage panel around the visor edge, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 9. 무기 계열 대표와 방패

### 소구경 · 중간 — 로빈 후드 (2.5성 전설)  `wep-소구경-로빈`
- 실루엣: 짧고 굵은 팔 장착 기관포. 원통 탄창 또는 상자 탄창, 총열 덮개, 짧은 소염기
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 총열 위에 활 몸통처럼 휜 안정판 한 쌍 + 숲 녹색 줄무늬
- 면적 목표: 무기 22% 안(이족). 팔 길이를 넘지 않음
- 연결부: 인간형: 팔(손 handR)·어깨 / 포탑형: 옆 / 차체형: 앞·옆·위 / 맨뼈대: 위. 총구 끝 = MZ

```
compact arm-mounted mech autocannon with a drum or box magazine, barrel shroud and short flash hider, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, a pair of bow-limb-shaped curved stabilizer fins over the barrel and a forest green stripe, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 소구경 · 높음 — 구미호 (5성 신화)  `wep-소구경-구미호`
- 실루엣: 짧고 굵은 팔 장착 기관포. 원통 탄창 또는 상자 탄창, 총열 덮개, 짧은 소염기
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 개머리 뒤 냉각 핀 9장이 부채처럼 펼쳐짐(꼬리 수의 흔적, 형상은 궁극기 혼령으로만)
- 면적 목표: 무기 22% 안(이족). 팔 길이를 넘지 않음
- 연결부: 인간형: 팔(손 handR)·어깨 / 포탑형: 옆 / 차체형: 앞·옆·위 / 맨뼈대: 위. 총구 끝 = MZ

```
compact arm-mounted mech autocannon with a drum or box magazine, barrel shroud and short flash hider, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, nine slender cooling fins fanned out behind the stock, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 대구경 · 중간 — 헤라클레스 (2.5성 전설)  `wep-대구경-헤라클레스`
- 실루엣: 어깨에 얹는 긴 포신(바디 높이만큼), 굵은 주퇴 실린더, 큰 포구 제동기. 뒤쪽 약실이 두꺼움
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 포신을 감은 강화 고리 12개(열두 과업)
- 면적 목표: 무기 22% 안. 포신이 길어도 가늘게, 약실 덩어리로 무게감
- 연결부: 포탑형 포탑(무게 -15%)·차체형 앞이 가장 자연스러움, 인간형 어깨도 가능. 포구 끝 = MZ

```
long shoulder-mounted mech heavy cannon, thick recoil cylinders, large muzzle brake, bulky breech block, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, twelve reinforcement rings around the barrel, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 대구경 · 높음 — 루시퍼 (5성 신화)  `wep-대구경-루시퍼`
- 실루엣: 어깨에 얹는 긴 포신(바디 높이만큼), 굵은 주퇴 실린더, 큰 포구 제동기. 뒤쪽 약실이 두꺼움
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 검게 그을린 마감 + 약실 옆 길고 각진 칼날형 방열판 한 쌍
- 면적 목표: 무기 22% 안. 포신이 길어도 가늘게, 약실 덩어리로 무게감
- 연결부: 포탑형 포탑(무게 -15%)·차체형 앞이 가장 자연스러움, 인간형 어깨도 가능. 포구 끝 = MZ

```
long shoulder-mounted mech heavy cannon, thick recoil cylinders, large muzzle brake, bulky breech block, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, burnt black finish and a pair of long angular blade-vane heat sinks beside the breech, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 미사일 · 중간 — 이카로스 (2.5성 전설)  `wep-미사일-이카로스`
- 실루엣: 상자형 발사 포드, 발사관 출구가 위로 30~45° 들려 있음(윗면 공격이 읽히게). 덮개가 열리는 구조
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 포드 양옆 날개 모양 안정판, 끝이 녹아내린 듯한 금색
- 면적 목표: 무기 17~22%. 등이나 어깨 위에 얹는 상자
- 연결부: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 가운데 = MZ

```
box-shaped mech missile launcher pod with launch tubes angled upward thirty to forty-five degrees, hinged armored cover, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, wing-shaped stabilizers on both sides of the pod with melted gold tips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 미사일 · 높음 — 삼족오 (5성 신화)  `wep-미사일-삼족오`
- 실루엣: 상자형 발사 포드, 발사관 출구가 위로 30~45° 들려 있음(윗면 공격이 읽히게). 덮개가 열리는 구조
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 발사관 3묶음 + 덮개에 금색 태양 원판
- 면적 목표: 무기 17~22%. 등이나 어깨 위에 얹는 상자
- 연결부: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 가운데 = MZ

```
box-shaped mech missile launcher pod with launch tubes angled upward thirty to forty-five degrees, hinged armored cover, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, three clustered tube banks and a golden sun disc emblem on the cover, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(화염) · 높음 — 염라 (화염 5성)  `wep-화학-염라`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 화염: 오렌지 불빛, 넓게 퍼지는 화염 노즐, 연료 탱크 2개
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 노즐 둘레에 판결문 판 같은 검은 패 6장
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, orange glow, wide flame nozzle, twin fuel tanks, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, six black tablet-like plates around the nozzle, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(전기) · 높음 — 제우스 (전기 5성)  `wep-화학-제우스`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 전기: 흰빛 도는 푸른 번개, 두 갈래 전극 + 축전기 고리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 전극이 번개 모양으로 꺾인 금색 가지
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, white-blue electric arcs, twin-prong electrode emitter with capacitor rings, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, golden lightning-bolt shaped electrode prongs, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(부식) · 높음 — 벨제붑 (부식 5성)  `wep-화학-벨제붑`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 부식: 탁한 산성 녹색, 압력통 + 긴 분사관, 노즐에 방울 받이
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 탱크 표면을 덮은 육각 통풍구 수십 개(파리 떼 형상 금지, 무늬로만)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, murky acid green glow, pressure canister and long spray lance with drip guards, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, dozens of tiny hexagonal vents covering the tank, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(빙결) · 높음 — 메두사 (빙결 5성)  `wep-화학-메두사`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 빙결: 옅은 얼음 하늘색, 냉각 핀이 고리로 둘린 냉각포, 노즐에 서리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 노즐을 감은 여러 가닥의 냉각 배관 다발(뱀 형상 금지)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, pale icy blue glow, cryo cannon with ring-shaped cooling fins, frost on the nozzle, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, bundles of coiled coolant tubes wrapped around the nozzle, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 근접 한손 · 낮음 — 바이킹 도끼 (1.5성)  `wep-근접 한손-바이킹`
- 실루엣: 한 손 칼·도끼·곤봉. 금속 실물형, 날에 청록 발광 홈. 길이는 팔 길이의 1.2배 이내
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 1겹, 볼트·용접 자국, 배관과 케이블이 밖으로 드러남, 칠 벗겨짐, 발광 거의 없음(작은 표시등 1~2개). 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 도끼날 뒤 용머리 대신 단순한 매듭 무늬 각인
- 면적 목표: 무기 22% 안 (얇아서 실제로 더 작음 → 잘 안 맞음)
- 연결부: 인간형 팔 자리만 (손 handR). 칼끝 = 공격점

```
one-handed mech melee weapon, realistic forged metal, cyan glowing groove along the edge, low-tier scrap-built version: single layer of bolted steel plates, visible weld seams, exposed pipes and cables, worn chipped paint, almost no glow, one small cyan indicator light, simple knotwork engraving on the axe head, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 근접 한손 · 높음 — 엑스칼리버 (5성 신화)  `wep-근접 한손-엑스칼리버`
- 실루엣: 한 손 칼·도끼·곤봉. 금속 실물형, 날에 청록 발광 홈. 길이는 팔 길이의 1.2배 이내
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 금색 십자 손잡이 + 칼날 밑동에 바위 조각이 붙은 듯한 거친 질감 고리
- 면적 목표: 무기 22% 안 (얇아서 실제로 더 작음 → 잘 안 맞음)
- 연결부: 인간형 팔 자리만 (손 handR). 칼끝 = 공격점

```
one-handed mech melee weapon, realistic forged metal, cyan glowing groove along the edge, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, golden crossguard and a rough rock-textured ring at the base of the blade, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 근접 양손 · 중간 — 무라마사 (2.5성 전설)  `wep-근접 양손-무라마사`
- 실루엣: 양손 장병기(언월도·창·대검). 자루가 길고 머리가 무거움. 양손으로 쥐는 두 손잡이 자리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 길고 휜 날, 칼날 발광이 청록 대신 짙은 보라(요도)
- 면적 목표: 무기 22% 안. 길어도 자루는 가늘게
- 연결부: 인간형만: 두 손 handR·handL. 날 끝 = 공격점

```
two-handed mech polearm or great blade, long shaft, heavy head, two grip positions, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, long curved blade with a deep violet glowing edge instead of cyan, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 근접 양손 · 높음 — 청룡언월도 (4성)  `wep-근접 양손-청룡언월도`
- 실루엣: 양손 장병기(언월도·창·대검). 자루가 길고 머리가 무거움. 양손으로 쥐는 두 손잡이 자리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 3겹(겹친 끝이 계단처럼 보임), 판 틈으로 속 뼈대와 발광 홈이 보임, 굵은 청록 발광 홈, 호박색 테두리 장식, 고유 기믹 장치 1개가 눈에 띔. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 넓은 언월 날 + 자루 위쪽 청록 비늘 무늬 판(용 형상 금지)
- 면적 목표: 무기 22% 안. 길어도 자루는 가늘게
- 연결부: 인간형만: 두 손 handR·handL. 날 끝 = 공격점

```
two-handed mech polearm or great blade, long shaft, heavy head, two grip positions, high-tier experimental prototype version: three stacked layers of armor plates with stepped edges, glimpses of inner frame through plate gaps, bold glowing cyan channels, fine amber trim, one distinctive experimental device, broad crescent glaive blade and a teal scale-pattern plate on the upper shaft, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 방패 · 중간 — 방패 (규칙만, 부품 없음)  `wep-방패-방패`
- 실루엣: 팔에 다는 각진 방패(위가 넓은 오각형), 가운데가 앞으로 꺾인 경사면. 어깨형은 더 작고 두꺼움
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm(얇은 덮개), 근접 한손 30mm·양손 80mm(두꺼운 날·자루). 방패는 바디 장갑 기준 두께가 테두리 단면에 보이게
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐. 실루엣은 계열마다 1개로 고정, 등급은 색·장식·발광으로
- 이름 장식: 없음. 등급은 두께와 테두리 겹 수로만
- 면적 목표: 방패는 가린 부위 대신 맞음. 정면 좌우 60°를 가리는 크기 = 바디 정면의 약 40%
- 연결부: 인간형: 팔뚝(elL 아래) 또는 어깨. 팔 없는 형태: 옆·앞·위 자리에 고정

```
arm-mounted angular mech shield, pentagonal shape wider at the top, center ridge with sloped faces, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(화염) · 중간 — 화염 계열 공용 기본형  `wep-화학-화염-기본`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 오렌지 불빛, 넓게 퍼지는 화염 노즐, 연료 탱크 2개
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 없음 (계열 공용)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, orange glow, wide flame nozzle, twin fuel tanks, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(전기) · 중간 — 전기 계열 공용 기본형  `wep-화학-전기-기본`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 흰빛 도는 푸른 번개, 두 갈래 전극 + 축전기 고리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 없음 (계열 공용)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, white-blue electric arcs, twin-prong electrode emitter with capacitor rings, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(부식) · 중간 — 부식 계열 공용 기본형  `wep-화학-부식-기본`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 탁한 산성 녹색, 압력통 + 긴 분사관, 노즐에 방울 받이
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 없음 (계열 공용)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, murky acid green glow, pressure canister and long spray lance with drip guards, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화학(빙결) · 중간 — 빙결 계열 공용 기본형  `wep-화학-빙결-기본`
- 실루엣: 팔 장착 분사기 + 등 쪽 압력 탱크(호스 연결). 속성마다 노즐 모양과 발광 색만 바꿈. 옅은 얼음 하늘색, 냉각 핀이 고리로 둘린 냉각포, 노즐에 서리
- 장갑이 보이는 방식: 원거리 무기 장갑 5mm
- 등급이 오르면: 판 2겹, 배관은 덮개 안으로 정리, 패널 선과 호박색 스텐실 표시, 가는 청록 발광 줄 1~2개, 3.5성부터 경사가 커짐
- 이름 장식: 없음 (계열 공용)
- 면적 목표: 무기 22% 안 (탱크는 무기 면적에 포함)
- 연결부: 인간형 팔·포탑형 옆·차체형 앞/옆 (탱크는 등·차체 뒤, 장식). 노즐 끝 = MZ

```
arm-mounted mech chemical projector with a nozzle, connected by a hose to a pressurized tank, pale icy blue glow, cryo cannon with ring-shaped cooling fins, frost on the nozzle, mid-tier military production version: two layers of clean armor plates, pipes hidden under covers, crisp panel lines, amber stencil markings, one or two thin cyan light strips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 10. 다음
- Tripo로 만든 결과는 면적을 다시 잰다(시제품의 면적 막대). 목표에서 ±3%p 넘게 벗어나면 외곽선 크기를 고친다.
- 이 묶음이 승인되면 나머지 170종을 같은 틀(종류 실루엣 + 등급대 + 이름 장식 한 줄)로 채운다.
