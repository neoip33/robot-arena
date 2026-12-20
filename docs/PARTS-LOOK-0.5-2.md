# 0.5~2성 부품 생김새 지시서

작성: 2026-12-20 부품팀 (윤호: "우선 2성까지"). 형식은 [대표 묶음](PARTS-LOOK.md)과 같고, 이름이 겹치는 7개(짚신·조랑말·달구지·케찰·가죽 갑옷·항아리·바이킹 도끼)는 이 문서가 우선. 프로그램용 같은 내용: `docs/parts-look-0.5-2.json`.

## 1. 이번 묶음의 원칙
- **고철에서 시작하지만 싸구려는 아니다.** 얇은 판, 드러난 뼈대, 굵은 용접이 '고장 난 고물'이 아니라 '야전 장인이 일부러 튼튼하게 만든 물건'으로 읽히게: 용접 비드는 고르게, 보강 덧판은 대칭으로, 케이블은 묶어서 정리, 색은 건메탈 범위 안에서만 섞음
- **같은 종류끼리 실루엣이 구별된다.** 종류 공통 뼈대([공통])는 지키고, 부품마다 실루엣 특징([이 부품]) 하나를 크게 준다. 외곽선 크기는 종류 목표 면적의 ±5% 안
- 무기는 유형이 실루엣을 바꾼다: 속사형=짧고 여러 총열·통풍구, 강타형=굵고 묵직, 장거리형=30% 길고 가늚, 경량형=구멍 뚫린 뼈대
- **인간형을 고집하지 않는다.** 바디 형태는 인간형·포탑형·차체형, 바디 칸을 비우면 맨뼈대(아래 4-2, 기획 SPEC 4-3과 같음). 팔은 인간형에만. 하체마다 화면 크기와 무게감이 확실히 다름: 이족 < 4족 < 캐터필러
- 공통 금지(삼색·V뿔·쌍눈·둥근 통 투구, 동물·곤충 형상)와 좌표·관절 약속은 대표 묶음과 같음. 이름이 동물이면 무늬·장식 한 군데로만

## 2. 등급 4단계

| 등급 | 세대 | 보이는 차이 |
|---|---|---|
| 0.5성 | 고철 | 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물' |
| 1.0성 | 민수 개조 | 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개 |
| 1.5성 | 경비용 | 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄 |
| 2.0성 | 구식 군용 | 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨 |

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

### 낮은 등급 시험 조립 3대 (Tripo로 한 대씩 맞춰 볼 조합)

| 하체 | 바디(형태) | 무기 | 보여 줄 것 |
|---|---|---|---|
| 파발 (이족 2성) | 방패연 (경량·인간형 2성) | 머스킷 + 석궁(팔) | 가늘고 높은 날렵한 기체, 팔로 쥔 무기 |
| 켄타우로스 (4족 1.5성) | 마트료시카 (표준·포탑형 1.5성) | 컬버린(포탑) + 연노(옆) | 낮고 넓은 걷는 포탑 |
| 달구지 (캐터필러 1.5성) | 가마솥 (중장갑·차체형 1.5성) | 불랑기포(앞) + 폭죽 2(위) | 가장 크고 낮은 덩어리(화면 1.3배), 압도감 |

공통 금지어(negative):

```
red white and blue tricolor, V-shaped horn or crest, two human-like eyes, rounded bucket helmet, human face, mouth, insect parts, animal parts, fur, feathers, tail, claws, organic shapes, text, logos, letters, full robot, character, background scenery
```

## 3. 하체 12

### 조랑말 (0.5성) · 4족 · 고철  `leg-조랑말`
- 실루엣: [4족 공통] 낮은 사각 골반 틀 + 모서리에서 벌어진 다리 4개. 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음. [이 부품] 짧고 굵은 다리 4개, 낮고 다부진 상자 골반. [형상 굵고 낮음] 적재 81·속도 12.9·횡이동 0.8·밀림 저항 1.1 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 앞 골반의 작은 견인 고리
- 면적: 하체 29% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis with four mechanical legs splayed from a square pelvis frame, low wide heavy stance, thick legs, broad footprint, four short sturdy legs, low compact box pelvis, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, a small towing hook on the front of the pelvis frame, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 당나귀 (1.0성) · 4족 · 민수 개조  `leg-당나귀`
- 실루엣: [4족 공통] 낮은 사각 골반 틀 + 모서리에서 벌어진 다리 4개. 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음. [이 부품] 골반 위에 짐 받침대가 얹힌 긴 몸, 다리는 곧고 가늚. [형상 짐받이] 적재 85·속도 13.3·횡이동 0.74·밀림 저항 1.15 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 골반 옆에 매단 공구 상자 2개
- 면적: 하체 29% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis with four mechanical legs splayed from a square pelvis frame, low wide heavy stance, thick legs, broad footprint, long pelvis frame with a cargo rack on top, straight thin legs, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, two toolboxes hung on the sides of the pelvis frame, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 켄타우로스 (1.5성) · 4족 · 경비용  `leg-켄타우로스`
- 실루엣: [4족 공통] 낮은 사각 골반 틀 + 모서리에서 벌어진 다리 4개. 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음. [이 부품] 앞다리가 뒷다리보다 길어 앞이 들린 자세, 골반 앞쪽이 위로 솟아 바디를 높게 받침. [형상 가늘고 높음] 적재 71·속도 15.1·횡이동 0.8·밀림 저항 0.92 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 골반 앞 솟은 부분의 호박색 띠
- 면적: 하체 29% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis with four mechanical legs splayed from a square pelvis frame, low wide heavy stance, thick legs, broad footprint, front legs longer than rear legs giving a raised-front stance, pelvis front rising up to hold the torso high, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, an amber band on the raised front of the pelvis, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 스카라브 (2.0성) · 4족 · 구식 군용  `leg-스카라브`
- 실루엣: [4족 공통] 낮은 사각 골반 틀 + 모서리에서 벌어진 다리 4개. 전체 크기: 전체 키 약 6.5m, 폭 이족의 1.4배, 길이 1.6배(화면 크기 약 1.15배, 제안). 낮게 깔린 넓은 자세, 다리가 굵음. [이 부품] 둥근 등판(돔형 덮개)이 골반을 덮고 다리는 아래로 짧게 나옴. 위에서 보면 둥근 원반. [형상 굵고 낮음] 적재 87·속도 12.9·횡이동 0.8·밀림 저항 1.1 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 돔 덮개의 방사형 홈 무늬(풍뎅이 모양은 금지)
- 면적: 하체 29% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(제안 높이 1.25). 아래: 바닥 4점

```
four-legged mech walker chassis with four mechanical legs splayed from a square pelvis frame, low wide heavy stance, thick legs, broad footprint, rounded dome armor cover over the pelvis with short legs underneath, disc-shaped from above, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, radial groove pattern on the dome cover, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 나막신 (0.5성) · 이족 · 고철  `leg-나막신`
- 실루엣: [이족 공통] 곧은 무릎 두 다리, 정강이 앞판이 실루엣을 만듦. 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣. [이 부품] 짧고 굵은 다리, 통짜 상자형 발(나무를 파낸 듯한 두꺼운 신발 덩어리). 무릎이 거의 안 굽은 뭉툭한 자세. [형상 굵고 낮음] 적재 62·속도 15.7·횡이동 1·밀림 저항 0.77 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 발 앞코가 살짝 들린 상자형 발 덩어리
- 면적: 하체 20% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit, slender tall agile stance, short stubby legs with heavy one-piece block feet, almost straight blunt stance, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, block feet with slightly upturned toes, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 짚신 (1.0성) · 이족 · 민수 개조  `leg-짚신`
- 실루엣: [이족 공통] 곧은 무릎 두 다리, 정강이 앞판이 실루엣을 만듦. 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣. [이 부품] 가늘고 긴 정강이, 힘줄처럼 드러난 케이블 다발, 얇은 판 발. [형상 가늘고 높음] 적재 53·속도 19.4·횡이동 1·밀림 저항 0.64 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 발등을 감싼 케이블 엮음 무늬
- 면적: 하체 20% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit, slender tall agile stance, thin long shins with exposed tendon-like cable bundles and thin plate feet, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, woven cable wrapping around the foot pads, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 죽마 (1.5성) · 이족 · 경비용  `leg-죽마`
- 실루엣: [이족 공통] 곧은 무릎 두 다리, 정강이 앞판이 실루엣을 만듦. 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣. [이 부품] 네 종류 중 가장 높은 다리. 정강이가 긴 장대형 관 2개를 묶은 구조, 발은 작은 원판. [형상 가늘고 높음] 적재 54·속도 20.4·횡이동 1·밀림 저항 0.64 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 정강이 장대를 묶은 띠 3줄
- 면적: 하체 20% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit, slender tall agile stance, the tallest legs, each shin made of two long bound stilt tubes, small disc feet, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, three binding bands around the stilt tubes, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 파발 (2.0성) · 이족 · 구식 군용  `leg-파발`
- 실루엣: [이족 공통] 곧은 무릎 두 다리, 정강이 앞판이 실루엣을 만듦. 전체 크기: 전체 키 8m 기준, 폭은 키의 0.45. 가늘고 높은 날렵한 실루엣. [이 부품] 달리기용 앞으로 기운 자세, 허벅지 근육 같은 유압 실린더, 앞이 뾰족한 발판. [형상 표준] 적재 59·속도 19.8·횡이동 1·밀림 저항 0.7 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 허리 옆에 작은 전령 깃대 거치대(빈 거치대)
- 면적: 하체 20% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.52). 아래: 바닥

```
two-legged mech leg unit, slender tall agile stance, forward-leaning sprinter stance, large hydraulic cylinders on the thighs, pointed foot plates, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, a small empty courier flag holder at the hip, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 만리 (0.5성) · 캐터필러 · 고철  `leg-만리`
- 실루엣: [캐터필러 공통] 높고 굵은 궤도 두 줄 위 넓고 긴 차체 + 두꺼운 측면 스커트, 하체만으로 전차 차체 같은 덩어리. 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함. [이 부품] 길고 낮은 궤도, 스커트 없이 바퀴가 다 보임. 가장 날씬한 궤도. [형상 가늘고 높음] 적재 85·속도 10.8·횡이동 0.55·밀림 저항 1.47 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 궤도 옆 긴 연료통 한 줄
- 면적: 하체 38% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on tall heavy tracks with thick side skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, long low tracks without skirts, all road wheels visible, the slimmest tracked unit, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, a long fuel tank along the side of the track, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 드라카르 (1.0성) · 캐터필러 · 민수 개조  `leg-드라카르`
- 실루엣: [캐터필러 공통] 높고 굵은 궤도 두 줄 위 넓고 긴 차체 + 두꺼운 측면 스커트, 하체만으로 전차 차체 같은 덩어리. 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함. [이 부품] 앞이 길게 솟은 배 모양 차체(뱃머리처럼), 궤도는 짧음. [형상 표준] 적재 94·속도 10·횡이동 0.55·밀림 저항 1.6 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 뱃머리 끝에 단순한 소용돌이 무늬 판(용머리 금지)
- 면적: 하체 38% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on tall heavy tracks with thick side skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, boat-hull shaped chassis with a tall upswept prow, short tracks, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, a simple spiral pattern plate at the tip of the prow, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 달구지 (1.5성) · 캐터필러 · 경비용  `leg-달구지`
- 실루엣: [캐터필러 공통] 높고 굵은 궤도 두 줄 위 넓고 긴 차체 + 두꺼운 측면 스커트, 하체만으로 전차 차체 같은 덩어리. 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함. [이 부품] 상자 짐칸 같은 높은 차체, 나무판처럼 가로로 덧댄 철판 스커트. [형상 짐받이] 적재 108·속도 9.5·횡이동 0.51·밀림 저항 1.84 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 스커트 끝 큰 바퀴 모양 덮개 1쌍
- 면적: 하체 38% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on tall heavy tracks with thick side skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, tall cargo-box chassis, side skirts of horizontal bolted steel slats, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a pair of large wagon-wheel shaped hub covers at the skirt ends, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 눈썰매 (2.0성) · 캐터필러 · 구식 군용  `leg-눈썰매`
- 실루엣: [캐터필러 공통] 높고 굵은 궤도 두 줄 위 넓고 긴 차체 + 두꺼운 측면 스커트, 하체만으로 전차 차체 같은 덩어리. 전체 크기: 전체 키 약 6m(가장 낮음), 폭 이족의 1.7배, 길이 2.2배. 차체형과 쓰면 화면 크기 1.3배(SPEC). 궤도 높이가 전체의 40%, 굵은 바퀴·두꺼운 스커트·앞 경사판·배기관으로 압도감. 화면에서 가장 크고 무거워 보여야 함. [이 부품] 넓고 납작한 궤도, 앞에 위로 휜 썰매날 2개. [형상 짐받이] 적재 111·속도 9.5·횡이동 0.51·밀림 저항 1.84 — 생김새가 이 숫자를 설명해야 함
- 장갑: 얇은 판은 앞면(정강이·스커트)에만, 나머지는 뼈대
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 썰매날 끝의 서리 무늬 도색
- 면적: 하체 38% (같은 종류 안에서 외곽선 ±5%)
- 연결: 위: hip(시제품 높이 1.04). 아래: 바닥

```
massive twin tracked mech lower body, wide long hull on tall heavy tracks with thick side skirts, massive imposing tank-like tracked chassis, very wide and long, tall heavy track units, thick armored skirts, sloped front glacis, exhaust stacks, the heaviest and largest silhouette, wide flat tracks with two upward-curved sled runners at the front, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, frost pattern paint on the runner tips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 4. 바디 12

### 케찰 (0.5성) · 경량·인간형 · 고철  `body-케찰`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [경량] 판이 얇고 크기가 작음, 경사 20°. [이 부품] 가슴이 앞으로 길게 뾰족, 등 추진기가 가늘고 긺
- 장갑: 장갑 배치 표준형: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배. 정면 10mm·측면 6·후면 4 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 가슴판의 긴 안테나 한 줄
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, small and light with thin plates, front plate clearly thickest, side plates thinner, rear plate thinnest, chest tapering into a long forward point, long slim back thrusters, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, a single long thin antenna streamer on the chest, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 두정갑 (1.0성) · 경량·인간형 · 민수 개조  `body-두정갑`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [경량] 판이 얇고 크기가 작음, 경사 20°. [이 부품] 판 대신 작은 사각 판 수십 장을 징으로 박은 조끼형 몸통, 수직에 가까운 면
- 장갑: 장갑 배치 사방 균등형: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°). 정면 12mm·측면 9·후면 9 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 판마다 박힌 큰 둥근 징(무늬)
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, small and light with thin plates, uniform armor shell with the same plate thickness on every side, vest-like torso made of dozens of small square plates riveted on, nearly vertical faces, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, large round rivet studs on every small plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 방패연 (2.0성) · 경량·인간형 · 구식 군용  `body-방패연`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [경량] 판이 얇고 크기가 작음, 경사 20°. [이 부품] 가슴 앞 큰 사각 판 한 장에 가운데 둥근 구멍(흡기구), 옆·뒤는 뼈대
- 장갑: 장갑 배치 정면 집중형: 앞에 거대한 방패 같은 앞판 덩어리(+5° 더 누움). 옆과 뒤는 뼈대·배관이 드러날 만큼 얇음. 정면 29mm·측면 11·후면 7 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 사각 판 모서리를 잇는 대각선 띠
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, small and light with thin plates, one huge front armor block, sides and back skeletal with exposed frame, one large square front plate with a round central hole as an intake, skeletal sides and back, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, diagonal straps connecting the corners of the front plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 종이학 (1.5성) · 경량·포탑형 · 경비용  `body-종이학`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [경량] 판이 얇고 크기가 작음, 경사 20°. [이 부품] 포탑이 접은 종이처럼 크게 꺾인 다면체 판, 매우 얇고 날카로운 모서리
- 장갑: 장갑 배치 경사형: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면. 정면 16mm·측면 10·후면 7 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 포탑 위로 접힌 판 2장이 솟음(날개 모양 금지, 판으로만)
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, small and light with thin plates, thin but steeply sloped faceted plates on every face, turret built from faceted origami-like folded plates, very thin sharp edges, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, two folded plates rising above the turret, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 항아리 (0.5성) · 중장갑·차체형 · 고철  `body-항아리`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움. [이 부품] 배가 불룩한 둥근 차체, 윗면 둘레 두꺼운 테두리
- 장갑: 장갑 배치 경사형: 판은 얇지만 모든 면이 크게 꺾인 쐐기(+15°). 다면체처럼 각진 면. 정면 34mm·측면 22·후면 14 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 목 테두리의 띠 무늬
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, thin but steeply sloped faceted plates on every face, bulging rounded hull with a thick rim around the roof, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, band pattern on the neck rim, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 가마솥 (1.5성) · 중장갑·차체형 · 경비용  `body-가마솥`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움. [이 부품] 낮고 넓은 사발형 차체(가장 무거워 보임), 옆에 솥귀 같은 짧은 손잡이
- 장갑: 장갑 배치 표준형: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배. 정면 98mm·측면 59·후면 39 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 배 둘레의 두꺼운 테(솥 전 모양)
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, front plate clearly thickest, side plates thinner, rear plate thinnest, low wide heavy bowl-shaped hull with short lug handles on the sides, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a thick flange ring around the belly, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 현무 (2.0성) · 중장갑·차체형 · 구식 군용  `body-현무`
- 실루엣: [차체형] 팔 없는 낮고 넓은 상자 차체(전차·자주포 느낌). 하체와 한 덩어리로 이어지고 하체와 같이 돎. 윗면 무기 자리 2, 앞판 가운데 포곽 1, 양옆 2. 앞판이 특히 두꺼움. 전체 높이를 가장 낮게, 폭과 길이로 압도. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움. [이 부품] 차체 윗면과 뒤를 덮는 두꺼운 육각 판 장갑, 앞은 보통
- 장갑: 장갑 배치 후면 강화형: 뒤를 덮는 두꺼운 장갑판. 앞은 보통, 옆은 얇음. 정면 120mm·측면 70·후면 95 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 등 장갑의 육각 무늬(거북 형상은 금지, 무늬로만)
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 위 2 + 앞 1 + 옆 2 (5자리)

```
armless low wide casemate mech hull, fixed armored box merged with the chassis, one forward weapon embrasure in the thick front plate, two roof mounts and two side mounts, very low imposing profile, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, thick armored rear carapace, normal front, thin sides, thick hexagonal-plated armor over the roof and rear of the hull, normal front, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, hexagonal pattern on the rear armor, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 맷돌 (1.0성) · 중장갑·포탑형 · 민수 개조  `body-맷돌`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [중장갑] 두껍고 크며 앞판이 40°로 크게 누움. [이 부품] 두꺼운 원판 두 장을 겹친 납작한 원형 포탑(위짝이 돌아감), 앞쪽 판만 두꺼움
- 장갑: 장갑 배치 정면 집중형: 앞에 거대한 방패 같은 앞판 덩어리(+5° 더 누움). 옆과 뒤는 뼈대·배관이 드러날 만큼 얇음. 정면 86mm·측면 31·후면 21 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 원판 가장자리의 손잡이 모양 돌기 1개
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, large and heavy with thick plates and a steeply sloped front at forty degrees, one huge front armor block, sides and back skeletal with exposed frame, flat round turret made of two thick stacked discs, the upper disc rotating, only the front thick, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, one handle-shaped knob on the edge of the disc plates, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 가죽 갑옷 (1.0성) · 표준·인간형 · 민수 개조  `body-가죽 갑옷`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [표준] 보통 크기, 경사 30°. [이 부품] 가슴판을 가로지르는 띠 2줄, 어깨판이 겹쳐 내려옴
- 장갑: 장갑 배치 표준형: 앞판이 가장 두껍고 옆·뒤로 갈수록 얇아짐. 앞판 끝 단면이 옆판의 약 2배. 정면 30mm·측면 18·후면 12 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 띠 고정 버클 2개
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, medium size, front plate clearly thickest, side plates thinner, rear plate thinnest, two belt straps across the chest, overlapping shoulder plates, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, two strap buckles, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 사슬갑옷 (2.0성) · 표준·인간형 · 구식 군용  `body-사슬갑옷`
- 실루엣: [인간형] 각진 메카 상체 + 팔 2개. 사람 비율 금지: 가슴 블록이 넓고 낮으며 목은 짧고 머리는 어깨 사이에 낮게 묻힘. 팔은 굵은 기계팔(손은 무기 쥐는 집게). [표준] 보통 크기, 경사 30°. [이 부품] 몸통 겉을 금속 고리 그물이 덮음, 가슴판은 작음
- 장갑: 장갑 배치 사방 균등형: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°). 정면 40mm·측면 32·후면 30 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 어깨에서 늘어진 고리 그물 자락
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 팔 2 + 어깨 2 (4자리)

```
angular mech upper body with two heavy mechanical arms, wide low chest block, very short neck, head sunk low between the shoulders, not human proportions, medium size, uniform armor shell with the same plate thickness on every side, torso covered by a metal ring-mesh layer over small chest plates, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, ring-mesh skirts hanging from the shoulders, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 면갑 (0.5성) · 표준·포탑형 · 고철  `body-면갑`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [표준] 보통 크기, 경사 30°. [이 부품] 두툼하게 누빈 듯한 둥근 상자 포탑(완충재 층이 보임)
- 장갑: 장갑 배치 사방 균등형: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°). 정면 16mm·측면 13·후면 12 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 가로 누빔 홈 무늬
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, uniform armor shell with the same plate thickness on every side, thick quilted-looking rounded box turret with visible padding layers, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, horizontal quilted groove pattern, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 마트료시카 (1.5성) · 표준·포탑형 · 경비용  `body-마트료시카`
- 실루엣: [포탑형] 팔 없는 회전 포탑. 몸통 위 넓은 포탑 고리에 납작하고 각진 포탑 덩어리. 포탑 가운데에 큰 무기 1개(대구경·미사일 자리), 몸통 양옆에 작은 무기 자리. 센서 머리는 포탑 윗면 한쪽에 작게. [표준] 보통 크기, 경사 30°. [이 부품] 달걀형에 가까운 포탑이 위아래 두 껍데기로 겹침(위 껍데기가 돌아감)
- 장갑: 장갑 배치 사방 균등형: 모든 면이 같은 두께의 상자 껍데기. 경사가 적어 수직에 가까운 면(-10°). 정면 32mm·측면 26·후면 24 (얇아서 판 끝이 날카로워 보임)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 두 껍데기 사이 이음매의 호박색 띠
- 면적: 바디 45%(이족)·40%(4족)·35%(캐터필러), 외곽선 ±5%
- 연결: 아래 hip, 위 neck. 무기 자리: 포탑 1(큰 무기, 대구경·미사일 무게 -15%) + 옆 2 (3자리)

```
armless mech hull with a rotating turret on a wide turret ring, flat angular turret housing with one large central main-gun mount, two small side weapon mounts on the hull, small offset sensor head on the roof, no arms, no human torso, medium size, uniform armor shell with the same plate thickness on every side, near-ovoid turret built from two nested shells, the upper shell rotating over the lower, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, an amber band along the seam between the nested shells, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 5. 머리 12

### 싸움닭 (0.5성) · 돌격대장 · 고철  `head-싸움닭`
- 실루엣: [돌격대장 공통] 낮고 단단한 박치기 머리 + 두꺼운 이마. [이 부품] 이마에서 뒤로 이어진 세로 볏 모양 판(낮고 짧게, 위로 솟는 뿔 금지), 앞으로 내민 턱 장갑
- 장갑: 머리 장갑 10mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 볏 판의 톱니 모서리
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact low compact ramming head with heavy brow armor, a low short vertical ridge plate running from brow to back, jutting chin armor, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, serrated edge on the ridge plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 바바야가 (1.0성) · 돌격대장 · 민수 개조  `head-바바야가`
- 실루엣: [돌격대장 공통] 낮고 단단한 박치기 머리 + 두꺼운 이마. [이 부품] 높고 좁은 상자 머리에 받침 다리 같은 목 기둥 2개(닭다리 오두막 연상은 기계 기둥으로만)
- 장갑: 머리 장갑 14mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 머리 윗면 굴뚝 모양 배기구 1개
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact low compact ramming head with heavy brow armor, tall narrow box head on two pillar-like neck struts, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, one chimney-shaped exhaust on top, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 사냥개 (1.0성) · 사냥꾼 · 민수 개조  `head-사냥개`
- 실루엣: [사냥꾼 공통] 앞으로 뾰족한 쐐기 머리 + 아래를 보는 턱 센서. [이 부품] 앞으로 긴 주둥이형 센서 상자(코 끝에 냄새 센서 그물), 귀 모양 금지
- 장갑: 머리 장갑 14mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 목에 두른 굵은 목걸이형 고리
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact forward-pointing wedge head with a downward-looking chin sensor, long forward snout-like sensor box with a sniffer mesh at the tip, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, a thick collar ring around the neck, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 포수 (1.5성) · 사냥꾼 · 경비용  `head-포수`
- 실루엣: [사냥꾼 공통] 앞으로 뾰족한 쐐기 머리 + 아래를 보는 턱 센서. [이 부품] 쐐기 머리 위에 조준경 받침 레일, 한쪽 눈 덮개
- 장갑: 머리 장갑 19mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 일부 덮개
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 레일 위 화승 모양 케이블 한 줄
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact forward-pointing wedge head with a downward-looking chin sensor, wedge head with a scope mounting rail on top and a one-side lens cover, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a fuse-cord-like cable along the rail, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 콰우틀리 (2.0성) · 사냥꾼 · 구식 군용  `head-콰우틀리`
- 실루엣: [사냥꾼 공통] 앞으로 뾰족한 쐐기 머리 + 아래를 보는 턱 센서. [이 부품] 날카로운 쐐기 머리 위를 덮는 투구 같은 판, 아래로 뾰족한 부리형 턱 센서(새 모양 금지, 각진 기계판)
- 장갑: 머리 장갑 23mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 덮개 정리
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 옆면 계단 무늬(아즈텍 기하 무늬)
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact forward-pointing wedge head with a downward-looking chin sensor, sharp wedge head with a helmet-like top plate and an angular downward pointed chin sensor, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, stepped geometric pattern on the sides, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 참새 (0.5성) · 유격대 · 고철  `head-참새`
- 실루엣: [유격대 공통] 작고 유선형 머리 + 뒤로 젖힌 수평 센서 핀. [이 부품] 가장 작은 머리, 둥근 앞부분에 작은 렌즈 1개, 짧은 뒤 핀
- 장갑: 머리 장갑 10mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 옆면 갈색 점무늬 도색
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact small streamlined head with horizontal swept-back sensor fins, the smallest head, rounded front with one small lens, short rear fins, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, brown speckle paint on the sides, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 도깨비 (1.5성) · 유격대 · 경비용  `head-도깨비`
- 실루엣: [유격대 공통] 작고 유선형 머리 + 뒤로 젖힌 수평 센서 핀. [이 부품] 네모난 얼굴판에 큰 가로 시야창, 이마에 짧은 혹 모양 센서 1개(뿔처럼 길지 않게)
- 장갑: 머리 장갑 19mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 일부 덮개
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 시야창 테두리 오방색 중 청록·호박 2색 띠
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact small streamlined head with horizontal swept-back sensor fins, square face plate with a large horizontal visor, one short knob sensor on the forehead, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, teal and amber bands around the visor, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 보안관 (0.5성) · 저격수 · 고철  `head-보안관`
- 실루엣: [저격수 공통] 좌우가 긴 낮은 머리 + 한쪽 망원 렌즈. [이 부품] 챙 넓은 모자처럼 머리 위를 덮는 넓은 차양판, 그 아래 가로 시야창 1줄
- 장갑: 머리 장갑 10mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 차양판 앞의 작은 별 모양 표식(호박색)
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact long low sensor head with a telescopic lens on one side, a wide brim-like sun visor plate over the top of the head, single horizontal visor slit underneath, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, a small amber star-shaped badge on the visor plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 파수꾼 (1.5성) · 저격수 · 경비용  `head-파수꾼`
- 실루엣: [저격수 공통] 좌우가 긴 낮은 머리 + 한쪽 망원 렌즈. [이 부품] 길쭉한 망루형 머리(위로 조금 긴 원통), 둘레에 작은 창 여러 개
- 장갑: 머리 장갑 19mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 일부 덮개
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 꼭대기의 작은 회전 탐조등
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact long low sensor head with a telescopic lens on one side, tall watchtower-like head, slightly elongated cylinder with several small window slits around it, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a small rotating searchlight on top, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 아르주나 (2.0성) · 저격수 · 구식 군용  `head-아르주나`
- 실루엣: [저격수 공통] 좌우가 긴 낮은 머리 + 한쪽 망원 렌즈. [이 부품] 좌우로 긴 머리에 망원 렌즈 2단 겹침, 뒤로 길게 뻗은 안정 핀
- 장갑: 머리 장갑 23mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 덮개 정리
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 이마의 작은 보석 모양 발광점
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact long low sensor head with a telescopic lens on one side, long wide head with a two-stage telescopic lens and long rear stabilizer fin, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, a small jewel-like glowing point on the forehead, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 고물상 (1.0성) · 해체자 · 민수 개조  `head-고물상`
- 실루엣: [해체자 공통] 넓고 납작한 머리 + 렌즈 여러 개. [이 부품] 덧붙인 렌즈와 공구가 비대칭으로 달린 머리, 한쪽에 작은 집게 팔
- 장갑: 머리 장갑 14mm, 판 1겹. 두뇌 단계: 1성 프로그램: 고정 카메라 상자, 노출 배선
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 옆에 매단 작은 저울 모양 측정기
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact wide flat head with several scanner lenses, asymmetric head with bolted-on extra lenses and tools, small gripper arm on one side, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, a small scale-like measuring device hanging on the side, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 대장장이 (2.0성) · 해체자 · 구식 군용  `head-대장장이`
- 실루엣: [해체자 공통] 넓고 납작한 머리 + 렌즈 여러 개. [이 부품] 넓은 머리 앞에 두꺼운 용접 가면 같은 얼굴판, 가운데 가는 시야창
- 장갑: 머리 장갑 23mm, 판 1겹. 두뇌 단계: 반자동: 센서 2~3개, 덮개 정리
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 얼굴판 옆에 꽂힌 작은 망치 모양 공구
- 면적: 머리 10~13% (가장 작게)
- 연결: 목 고리 → neck. 인간형은 어깨 사이에 낮게, 팔 없는 형태는 윗면 한쪽 센서 탑으로

```
small compact wide flat head with several scanner lenses, wide head with a thick welding-mask-like face plate and a narrow center slit, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, a small hammer-shaped tool clipped to the side, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 6. 무기 32

### 카타나 (2.0성) · 근접·양손 · 구식 군용  `wep-카타나`
- 실루엣: [근접 공통] 금속 실물형 근접 무기, 날에 청록 발광 홈. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 길고 살짝 휜 양손 칼, 사각 코등이(장거리형)
- 장갑: 근접 한손 30mm·양손 80mm(두꺼운 날)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 손잡이 감은 마름모 무늬 띠
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형만: 두 손 handR·handL

```
realistic forged metal mech melee weapon with a cyan glowing groove, barrel or blade thirty percent longer and slimmer with stabilizers, long slightly curved two-handed blade with a square guard, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, diamond-pattern grip wrapping, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 곤봉 (0.5성) · 근접·한손 · 고철  `wep-곤봉`
- 실루엣: [근접 공통] 금속 실물형 근접 무기, 날에 청록 발광 홈. [유형 균형형] 기본 비율. [이 부품] 두툼한 원통 머리의 둔기, 짧은 자루
- 장갑: 근접 한손 30mm·양손 80mm(두꺼운 날)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 머리에 박힌 육각 볼트 머리들
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔 자리만: 손 handR

```
realistic forged metal mech melee weapon with a cyan glowing groove, standard proportions, blunt club with a thick cylindrical head and short handle, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, hexagonal bolt heads studded on the head, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 케페시 (1.0성) · 근접·한손 · 민수 개조  `wep-케페시`
- 실루엣: [근접 공통] 금속 실물형 근접 무기, 날에 청록 발광 홈. [유형 속사형] 짧고 총열·노즐 여러 개 또는 통풍 구멍 많은 덮개, 큰 탄창. [이 부품] 낫처럼 휜 넓은 한손 칼(속사형, 짧고 가벼움)
- 장갑: 근접 한손 30mm·양손 80mm(두꺼운 날)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 손잡이 끝 둥근 고리
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔 자리만: 손 handR

```
realistic forged metal mech melee weapon with a cyan glowing groove, shorter body with clustered barrels or a heavily vented shroud and a large magazine, short light sickle-curved broad one-handed blade, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, a round ring at the pommel, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 바이킹 도끼 (1.5성) · 근접·한손 · 경비용  `wep-바이킹 도끼`
- 실루엣: [근접 공통] 금속 실물형 근접 무기, 날에 청록 발광 홈. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 두꺼운 반달 도끼날, 짧은 자루(강타형)
- 장갑: 근접 한손 30mm·양손 80mm(두꺼운 날)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 도끼날의 단순한 매듭 무늬 각인
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔 자리만: 손 handR

```
realistic forged metal mech melee weapon with a cyan glowing groove, bulky heavy build with a thick barrel or head and reinforcement bands, thick crescent axe head on a short haft, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, simple knotwork engraving on the axe head, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 투석구 (0.5성) · 대구경 · 고철  `wep-투석구`
- 실루엣: [대구경 공통] 어깨에 얹는 긴 포신과 두꺼운 약실. [유형 균형형] 기본 비율. [이 부품] 짧고 굵은 단포신, 회전 장전 고리
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 포신을 감은 끈 무늬 띠
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 앞이 자연스러움, 인간형 어깨도 가능. 포구 = MZ

```
long shoulder-mounted mech heavy cannon with bulky breech, standard proportions, short thick stub cannon with a rotating loading ring, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, cord pattern bands around the barrel, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 투석기 (1.0성) · 대구경 · 민수 개조  `wep-투석기`
- 실루엣: [대구경 공통] 어깨에 얹는 긴 포신과 두꺼운 약실. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 포신 뒤에 길게 뻗은 균형추 팔(기계식 반동 흡수)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 균형추 끝의 네모 추
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 앞이 자연스러움, 인간형 어깨도 가능. 포구 = MZ

```
long shoulder-mounted mech heavy cannon with bulky breech, barrel or blade thirty percent longer and slimmer with stabilizers, long counterweight arm extending behind the barrel as a recoil absorber, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, a square weight block at the end of the arm, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 불랑기포 (1.5성) · 대구경 · 경비용  `wep-불랑기포`
- 실루엣: [대구경 공통] 어깨에 얹는 긴 포신과 두꺼운 약실. [유형 경량형] 구멍 뚫린 뼈대형 틀, 덮개 최소. [이 부품] 포신 뒤에 끼우는 분리형 약실(자포)이 위로 보임
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 약실 손잡이 고리
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 앞이 자연스러움, 인간형 어깨도 가능. 포구 = MZ

```
long shoulder-mounted mech heavy cannon with bulky breech, skeletal frame with lightening holes and minimal covers, detachable breech chamber cartridge visible on top behind the barrel, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a handle ring on the breech chamber, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 컬버린 (2.0성) · 대구경 · 구식 군용  `wep-컬버린`
- 실루엣: [대구경 공통] 어깨에 얹는 긴 포신과 두꺼운 약실. [유형 균형형] 기본 비율. [이 부품] 길고 가는 포신에 띠 장식, 포구가 나팔처럼 살짝 벌어짐
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 포신 가운데 고정 귀(트러니언) 한 쌍
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 앞이 자연스러움, 인간형 어깨도 가능. 포구 = MZ

```
long shoulder-mounted mech heavy cannon with bulky breech, standard proportions, long slender barrel with decorative bands and a slightly flared muzzle, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, a pair of trunnions at the barrel center, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 폭죽 (0.5성) · 미사일 · 고철  `wep-폭죽`
- 실루엣: [미사일 공통] 위로 들린 발사관 상자 포드. [유형 균형형] 기본 비율. [이 부품] 발사관 4개가 다발로 묶인 작은 포드, 관 끝이 원뿔 마개
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 관을 묶은 띠의 호박색 매듭
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 = MZ

```
box mech missile launcher pod with tubes angled upward, standard proportions, small pod of four bundled tubes with conical caps, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, amber knots on the tube bindings, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 벌집 (1.0성) · 미사일 · 민수 개조  `wep-벌집`
- 실루엣: [미사일 공통] 위로 들린 발사관 상자 포드. [유형 속사형] 짧고 총열·노즐 여러 개 또는 통풍 구멍 많은 덮개, 큰 탄창. [이 부품] 육각 발사관이 빽빽한 벽돌형 포드
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 육각 관 둘레의 청록 테
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 = MZ

```
box mech missile launcher pod with tubes angled upward, shorter body with clustered barrels or a heavily vented shroud and a large magazine, brick-shaped pod densely packed with hexagonal launch tubes, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, cyan rims around the hexagonal tubes, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화차 (1.5성) · 미사일 · 경비용  `wep-화차`
- 실루엣: [미사일 공통] 위로 들린 발사관 상자 포드. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 바퀴 달린 수레 위 기울어진 발사 틀(사각 구멍 격자), 등에 얹음
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 틀 옆 작은 바퀴 2개
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 = MZ

```
box mech missile launcher pod with tubes angled upward, barrel or blade thirty percent longer and slimmer with stabilizers, tilted launch rack with a square-hole grid on a small wheeled cart frame, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, two small wheels on the side of the rack, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 소나기 (2.0성) · 미사일 · 구식 군용  `wep-소나기`
- 실루엣: [미사일 공통] 위로 들린 발사관 상자 포드. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 넓고 낮은 판형 포드, 위로 열리는 덮개 여러 장
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 덮개 위 빗줄기 모양 사선 무늬
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 포탑형 포탑(무게 -15%)·차체형 위·인간형 어깨. 발사관 출구 = MZ

```
box mech missile launcher pod with tubes angled upward, bulky heavy build with a thick barrel or head and reinforcement bands, wide low flat pod with several upward-opening hatch covers, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, diagonal rain-streak pattern on the hatches, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 새총 (0.5성) · 소구경 · 고철  `wep-새총`
- 실루엣: [소구경 공통] 짧고 굵은 팔 장착 기관포. [유형 균형형] 기본 비율. [이 부품] Y자 받침틀 사이에 짧은 총열(Y자 틀은 기계 받침대로)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 받침틀에 감은 고무 완충 띠
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·어깨 / 포탑형 옆 / 차체형 앞·옆·위 / 맨뼈대 위. 총구 = MZ

```
compact arm-mounted mech autocannon, standard proportions, short barrel mounted between a Y-shaped support frame, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, rubber damper bands wrapped around the frame, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 석궁 (1.0성) · 소구경 · 민수 개조  `wep-석궁`
- 실루엣: [소구경 공통] 짧고 굵은 팔 장착 기관포. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 총열 앞에 가로로 놓인 판 스프링 활대(기계식 장전 장치)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 활대 끝의 도르래 2개
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·어깨 / 포탑형 옆 / 차체형 앞·옆·위 / 맨뼈대 위. 총구 = MZ

```
compact arm-mounted mech autocannon, bulky heavy build with a thick barrel or head and reinforcement bands, horizontal leaf-spring bow assembly across the front of the barrel as a loading mechanism, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, two pulleys at the bow tips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 연노 (1.5성) · 소구경 · 경비용  `wep-연노`
- 실루엣: [소구경 공통] 짧고 굵은 팔 장착 기관포. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 총열 위에 세로로 얹은 상자 탄창(연발 장전통)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 탄창 옆 장전 손잡이 레버
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·어깨 / 포탑형 옆 / 차체형 앞·옆·위 / 맨뼈대 위. 총구 = MZ

```
compact arm-mounted mech autocannon, barrel or blade thirty percent longer and slimmer with stabilizers, tall vertical box magazine on top of the barrel, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a cocking lever on the side of the magazine, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 머스킷 (2.0성) · 소구경 · 구식 군용  `wep-머스킷`
- 실루엣: [소구경 공통] 짧고 굵은 팔 장착 기관포. [유형 경량형] 구멍 뚫린 뼈대형 틀, 덮개 최소. [이 부품] 길고 가는 단일 총열, 나무색 개머리(진한 갈색 복합재)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 총열 끝의 짧은 총검 꽂이
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·어깨 / 포탑형 옆 / 차체형 앞·옆·위 / 맨뼈대 위. 총구 = MZ

```
compact arm-mounted mech autocannon, skeletal frame with lightening holes and minimal covers, long slender single barrel with a dark brown composite stock, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, a short bayonet lug at the muzzle, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 산성비 (0.5성) · 화학(부식) · 고철  `wep-산성비`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 탁한 산성 녹색, 압력통과 분사관. [유형 균형형] 기본 비율. [이 부품] 위를 향한 넓은 샤워형 분사판 + 작은 탱크
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 분사판 아래 방울 받이 홈
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, murky acid green glow, pressure canister and spray lance, standard proportions, wide upward shower-head spray plate with a small tank, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, drip channels under the spray plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 독버섯 (1.0성) · 화학(부식) · 민수 개조  `wep-독버섯`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 탁한 산성 녹색, 압력통과 분사관. [유형 속사형] 짧고 총열·노즐 여러 개 또는 통풍 구멍 많은 덮개, 큰 탄창. [이 부품] 노즐 끝에 둥근 갓 모양 확산판, 짧고 통통한 몸(속사형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 갓 위 점무늬 도색
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, murky acid green glow, pressure canister and spray lance, shorter body with clustered barrels or a heavily vented shroud and a large magazine, short stubby projector with a round cap-shaped diffuser at the nozzle, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, dot pattern paint on the cap, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 두꺼비 (1.5성) · 화학(부식) · 경비용  `wep-두꺼비`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 탁한 산성 녹색, 압력통과 분사관. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 넓고 납작한 압력통이 노즐 바로 뒤에 불룩하게 붙음(강타형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 통 표면의 오돌토돌한 돌기 무늬
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, murky acid green glow, pressure canister and spray lance, bulky heavy build with a thick barrel or head and reinforcement bands, wide flat bulging pressure tank right behind the nozzle, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, bumpy texture pattern on the tank, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 코브라 (2.0성) · 화학(부식) · 구식 군용  `wep-코브라`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 탁한 산성 녹색, 압력통과 분사관. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 길고 가는 분사관, 노즐 끝이 넓게 펼쳐진 덮개판(뱀 형상 금지)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 덮개판 안쪽 눈 모양 아닌 띠 무늬
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, murky acid green glow, pressure canister and spray lance, barrel or blade thirty percent longer and slimmer with stabilizers, long slim spray lance with a wide flared hood plate at the nozzle, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, band pattern inside the hood plate, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 고드름 (0.5성) · 화학(빙결) · 고철  `wep-고드름`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 옅은 얼음 하늘색, 냉각 핀. [유형 균형형] 기본 비율. [이 부품] 아래로 뾰족한 노즐, 짧은 냉각통
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 노즐에 맺힌 서리 무늬
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, pale icy blue glow, cooling fins and frost, standard proportions, downward-pointed nozzle with a short cooling canister, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, frost pattern on the nozzle, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 얼음송곳 (1.0성) · 화학(빙결) · 민수 개조  `wep-얼음송곳`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 옅은 얼음 하늘색, 냉각 핀. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 굵고 뾰족한 송곳형 냉각포(강타형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 송곳 몸통의 나선 홈
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, pale icy blue glow, cooling fins and frost, bulky heavy build with a thick barrel or head and reinforcement bands, thick pointed spike-shaped cryo cannon, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, spiral groove along the spike, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 서리 (1.5성) · 화학(빙결) · 경비용  `wep-서리`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 옅은 얼음 하늘색, 냉각 핀. [유형 장거리형] 총열·날이 30% 더 길고 가늘며 안정판. [이 부품] 길고 가는 냉각 분사관 + 긴 냉각 핀 줄(장거리형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 핀 끝의 하얀 칠
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, pale icy blue glow, cooling fins and frost, barrel or blade thirty percent longer and slimmer with stabilizers, long slim cryo lance with a long row of cooling fins, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, white paint on the fin tips, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 눈보라 (2.0성) · 화학(빙결) · 구식 군용  `wep-눈보라`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 옅은 얼음 하늘색, 냉각 핀. [유형 경량형] 구멍 뚫린 뼈대형 틀, 덮개 최소. [이 부품] 구멍 뚫린 뼈대형 팬 분사기, 앞에 송풍 팬(경량형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 팬 날개의 눈 결정 모양 홈
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, pale icy blue glow, cooling fins and frost, skeletal frame with lightening holes and minimal covers, skeletal fan-driven projector with a blower fan at the front, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, snowflake-shaped cut on the fan blades, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 정전기 (0.5성) · 화학(전기) · 고철  `wep-정전기`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 흰빛 도는 푸른 번개, 전극. [유형 균형형] 기본 비율. [이 부품] 작은 둥근 축전기 공에서 가는 전극 1개
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 공 표면의 지그재그 홈
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, white-blue electric arcs, electrode emitter, standard proportions, small spherical capacitor ball with one thin electrode, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, zigzag grooves on the ball surface, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 번개구슬 (1.0성) · 화학(전기) · 민수 개조  `wep-번개구슬`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 흰빛 도는 푸른 번개, 전극. [유형 균형형] 기본 비율. [이 부품] 손잡이 위 유리 구 안에 빛나는 전극(구가 주된 실루엣)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 구를 감싼 금속 고리 3개
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, white-blue electric arcs, electrode emitter, standard proportions, glowing electrode inside a glass sphere on a handle, the sphere dominating the silhouette, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, three metal rings around the sphere, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 피뢰침 (1.5성) · 화학(전기) · 경비용  `wep-피뢰침`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 흰빛 도는 푸른 번개, 전극. [유형 속사형] 짧고 총열·노즐 여러 개 또는 통풍 구멍 많은 덮개, 큰 탄창. [이 부품] 길고 가는 막대 전극 여러 개가 앞으로 뻗음(속사형)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 막대 끝의 작은 연 모양 판
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, white-blue electric arcs, electrode emitter, shorter body with clustered barrels or a heavily vented shroud and a large magazine, several long thin rod electrodes pointing forward, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a small kite-shaped plate on the rod tip, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 전기뱀장어 (2.0성) · 화학(전기) · 구식 군용  `wep-전기뱀장어`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 흰빛 도는 푸른 번개, 전극. [유형 강타형] 굵고 묵직함, 두꺼운 총열·날, 보강 띠. [이 부품] 길고 유연한 관절식 전극 관(마디 여러 개)이 휘어짐(뱀장어 형상 금지)
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 관 마디마다 발광 고리
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, white-blue electric arcs, electrode emitter, bulky heavy build with a thick barrel or head and reinforcement bands, long segmented articulated electrode tube with many joints, slightly curved, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, glowing rings on every segment, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 횃불 (0.5성) · 화학(화염) · 고철  `wep-횃불`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 오렌지 불빛, 넓은 화염 노즐. [유형 균형형] 기본 비율. [이 부품] 막대형 짧은 분사기, 끝에 넓은 불꽃 바구니형 노즐
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 손잡이에 감은 띠
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, orange glow, wide flame nozzle, standard proportions, short rod-like projector with a wide basket-shaped flame nozzle, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, wrapped grip band, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 불화살 (1.0성) · 화학(화염) · 민수 개조  `wep-불화살`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 오렌지 불빛, 넓은 화염 노즐. [유형 경량형] 구멍 뚫린 뼈대형 틀, 덮개 최소. [이 부품] 가늘고 가벼운 발사관형 분사기, 앞이 화살촉처럼 뾰족
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 노즐 뒤 깃 모양 판 3장(깃털 금지, 판으로만)
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, orange glow, wide flame nozzle, skeletal frame with lightening holes and minimal covers, slim light tube projector with an arrowhead-shaped pointed tip, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, three fletching-shaped plates behind the nozzle, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화로 (1.5성) · 화학(화염) · 경비용  `wep-화로`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 오렌지 불빛, 넓은 화염 노즐. [유형 균형형] 기본 비율. [이 부품] 둥근 청동색 화로형 연소통이 노즐 뒤에 붙음
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 연소통 다리 3개 모양 받침
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, orange glow, wide flame nozzle, standard proportions, round bronze-toned brazier-like combustion chamber behind the nozzle, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, a three-legged support under the chamber, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 화룡 (2.0성) · 화학(화염) · 구식 군용  `wep-화룡`
- 실루엣: [화학 공통] 팔 분사기 + 등 압력 탱크. 오렌지 불빛, 넓은 화염 노즐. [유형 속사형] 짧고 총열·노즐 여러 개 또는 통풍 구멍 많은 덮개, 큰 탄창. [이 부품] 노즐 여러 개(3개)가 둥글게 모인 속사형 분사기
- 장갑: 원거리 무기 장갑 5mm(얇은 덮개)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 노즐 둘레 비늘 무늬 판(용 형상 금지)
- 면적: 무기 22% 안(이족), 길어도 가늘게
- 연결: 인간형 팔·포탑형 옆·차체형 앞/옆 + 탱크는 등·차체 뒤(장식). 노즐 = MZ

```
arm-mounted mech chemical projector with a hose to a pressurized tank, orange glow, wide flame nozzle, shorter body with clustered barrels or a heavily vented shroud and a large magazine, rapid-fire projector with three nozzles clustered in a ring, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, scale-pattern plates around the nozzles, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 7. 방패 4 (이름 없는 장비, 등급별)

### 방패 (0.5성) · 방패 · 고철  `shield-0.5`
- 실루엣: [방패 공통] 팔에 다는 각진 방패. [이 등급] 용접한 철판 한 장, 뒤에 각목 같은 보강대
- 장갑: 테두리 단면에 판 두께가 보이게 (바디 장갑 기준 얇음)
- 등급 표현: 폐부품을 용접해 만든 수제품. 판 1겹(끝 단면이 얇게 보임), 굵고 고른 용접 비드, 삼각 보강 덧판, 뼈대가 절반 넘게 드러남, 건메탈 범위 안에서 서로 다른 회색 덧판, 청록 표시등 1개. 싸구려가 아니라 '야전 장인이 만든 튼튼한 고물'
- 이름 장식: 없음 (방패는 이름 없는 장비)
- 면적: 바디 정면의 약 40%, 가린 부위 대신 맞음
- 연결: 인간형: 팔뚝(elL 아래)·어깨 / 팔 없는 형태: 옆·앞·위 자리에 고정

```
arm-mounted angular mech shield, single welded steel sheet with beam-like braces behind, grade 0.5 salvage-built: handcrafted from salvaged machine parts, single thin plate layer with thin visible edges, clean thick weld beads, triangular reinforcement gussets, more than half of the inner frame exposed, mismatched grey patch panels within a gunmetal palette, one small cyan indicator light, rugged and deliberately field-engineered, not cheap or broken, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 방패 (1.0성) · 방패 · 민수 개조  `shield-1.0`
- 실루엣: [방패 공통] 팔에 다는 각진 방패. [이 등급] 굴착기 삽날을 다듬은 휜 방패
- 장갑: 테두리 단면에 판 두께가 보이게 (바디 장갑 기준 얇음)
- 등급 표현: 건설·농업 기계 부품을 무장. 판 1겹 + 덧댄 보강판, 굵은 유압 실린더와 호스, 줄지은 볼트 머리, 작은 호박색 경고 표시, 청록 표시등 2개
- 이름 장식: 없음 (방패는 이름 없는 장비)
- 면적: 바디 정면의 약 40%, 가린 부위 대신 맞음
- 연결: 인간형: 팔뚝(elL 아래)·어깨 / 팔 없는 형태: 옆·앞·위 자리에 고정

```
arm-mounted angular mech shield, curved shield cut from an excavator bucket blade, grade 1 converted civilian machinery: construction and farm machine parts armed for combat, single plate layer with bolted reinforcement plates, thick hydraulic cylinders and hoses, rows of bolt heads, small amber caution markings, two small cyan indicator lights, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 방패 (1.5성) · 방패 · 경비용  `shield-1.5`
- 실루엣: [방패 공통] 팔에 다는 각진 방패. [이 등급] 진압 방패처럼 위가 넓은 사각, 작은 관측창
- 장갑: 테두리 단면에 판 두께가 보이게 (바디 장갑 기준 얇음)
- 등급 표현: 경찰·경비 장갑차급. 주요 면만 판 2겹, 배관 절반은 덮개 안, 모따기한 판 끝, 번호 스텐실, 가는 청록 띠 1줄
- 이름 장식: 없음 (방패는 이름 없는 장비)
- 면적: 바디 정면의 약 40%, 가린 부위 대신 맞음
- 연결: 인간형: 팔뚝(elL 아래)·어깨 / 팔 없는 형태: 옆·앞·위 자리에 고정

```
arm-mounted angular mech shield, riot-shield-like rectangle wider at the top with a small viewing slot, grade 1.5 security vehicle grade: police armored vehicle quality, double plates only on the main faces, half of the pipes covered, chamfered plate edges, stenciled unit numbers, one thin cyan light strip, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 방패 (2.0성) · 방패 · 구식 군용  `shield-2.0`
- 실루엣: [방패 공통] 팔에 다는 각진 방패. [이 등급] 오각형 군용 방패, 가운데 꺾인 경사면 2겹
- 장갑: 테두리 단면에 판 두께가 보이게 (바디 장갑 기준 얇음)
- 등급 표현: 오래된 군용 표준 부품. 판 2겹, 배관은 덮개로 정리, 리벳 줄, 호박색 군용 스텐실, 청록 발광 줄 1~2개, 칠은 바랬지만 정비가 잘 됨
- 이름 장식: 없음 (방패는 이름 없는 장비)
- 면적: 바디 정면의 약 40%, 가린 부위 대신 맞음
- 연결: 인간형: 팔뚝(elL 아래)·어깨 / 팔 없는 형태: 옆·앞·위 자리에 고정

```
arm-mounted angular mech shield, pentagonal military shield with a two-layer center ridge, grade 2 old military standard: two layers of armor plates, pipes neatly covered, rivet lines, amber military stencils, one or two thin cyan light strips, faded but well-maintained finish, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

## 8. 맨뼈대 (바디 칸을 비운 모습, 부품 아님)

### 맨뼈대 + 켄타우로스 · 4족 · -  `bare-4족`
- 실루엣: 바디 부품 없음(규칙, 부품 아님). 하체 hip 위에 짧은 받침 기둥과 무기 받침 2개, 그 위에 머리. 장갑 0, 뼈대·배관이 다 보임
- 장갑: 장갑 0 (바디 칸 비움, 4-2 규칙)
- 등급 표현: 하체 등급을 따름
- 이름 장식: 없음
- 면적: config 면적.바디없음: 머리 1.8배로 자주 맞음
- 연결: hip 위 받침 기둥 → 위 2자리 + neck

```
bare mech frame with no torso armor, a short support pillar on the hip with two weapon mounts and a sensor head on top, exposed frame and pipes, mounted on a 4족 lower body, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 맨뼈대 + 파발 · 이족 · -  `bare-이족`
- 실루엣: 바디 부품 없음(규칙, 부품 아님). 하체 hip 위에 짧은 받침 기둥과 무기 받침 2개, 그 위에 머리. 장갑 0, 뼈대·배관이 다 보임
- 장갑: 장갑 0 (바디 칸 비움, 4-2 규칙)
- 등급 표현: 하체 등급을 따름
- 이름 장식: 없음
- 면적: config 면적.바디없음: 머리 1.8배로 자주 맞음
- 연결: hip 위 받침 기둥 → 위 2자리 + neck

```
bare mech frame with no torso armor, a short support pillar on the hip with two weapon mounts and a sensor head on top, exposed frame and pipes, mounted on a 이족 lower body, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

### 맨뼈대 + 달구지 · 캐터필러 · -  `bare-캐터필러`
- 실루엣: 바디 부품 없음(규칙, 부품 아님). 하체 hip 위에 짧은 받침 기둥과 무기 받침 2개, 그 위에 머리. 장갑 0, 뼈대·배관이 다 보임
- 장갑: 장갑 0 (바디 칸 비움, 4-2 규칙)
- 등급 표현: 하체 등급을 따름
- 이름 장식: 없음
- 면적: config 면적.바디없음: 머리 1.8배로 자주 맞음
- 연결: hip 위 받침 기둥 → 위 2자리 + neck

```
bare mech frame with no torso armor, a short support pillar on the hip with two weapon mounts and a sensor head on top, exposed frame and pipes, mounted on a 캐터필러 lower body, original sleek futuristic mecha part, hard-surface sci-fi design, gunmetal grey armor plates with dark panel seams, thin cyan emissive light lines, small amber accent markings, chamfered angular panels, visible plate thickness at the edges, single isolated part, no character, clean readable silhouette, three-quarter front view, plain light grey background, game asset
```

