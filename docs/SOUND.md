# 소리 계획 (SOUND)

작성: 2026-12-20. 아직 게임 코드에는 넣지 않은 **계획 문서**다.
기준 문서: CLAUDE.md, docs/SPEC.md, docs/STORY.md, docs/PARTS.md.

표시: [확정]=윤호가 정함, [제안]=Claude 제안, [미정]=윤호에게 물어볼 것

## 0. 지킬 것

- [확정, 앱 제작 규칙 2] 노바1492·워썬더 등 기존 게임의 소리를 베끼지 않는다. 직접 만든 소리나 **CC0**(누구나 상업적으로 써도 되고 출처 표기 의무도 없는 공개 자료)만 쓴다.
- [제안] CC-BY(출처를 꼭 적어야 함), CC-BY-SA(내 게임도 같은 조건으로 풀어야 할 수 있음), "로열티 프리"(사이트마다 조건이 다름)는 **쓰지 않는다**. 좋은 소리라도 규칙을 단순하게 지키는 편이 안전하다.
- [제안] CC0여도 쓰기로 한 소리는 `docs/CREDITS.md`에 적는다(아래 5장 형식). 의무는 없지만 나중에 "이 소리 어디서 났나"를 바로 답할 수 있다.
- [제안] OpenGameArt는 남의 소리를 다시 올린 경우가 가끔 있다. 실제로 받기 전에 페이지 설명에 원작자가 본인인지 한 번 더 본다.

## 1. 소리가 해야 할 일 (게임 규칙에서 나온 것)

이 게임의 재미는 "어디가 부족했는지 보고 다시 조립하는 것"(SPEC)이다. 자동전투라 플레이어는 화면을 계속 보지 않을 수도 있으니, **소리만 들어도 지금 무슨 일이 일어나는지 알아야** 한다.

1. **튕김과 관통이 귀로 구별돼야 한다.** 튕기면 높고 가벼운 "깡", 뚫으면 낮고 둔한 "쿵 + 찢어지는 소리". 내 무기가 상대 장갑을 못 뚫는다는 것을 소리로 먼저 알게 한다.
2. **무기 계열마다 발사음이 확실히 다르다.** 소구경(빠른 연사) / 대구경(느리고 무거운 한 방) / 미사일(쉭- 날아가는 소리) / 화학(뿜는 소리) / 근접(휘두름).
3. **위험 신호는 짧고 분명하게**: 대구경 장전 완료(피해라 버튼을 누를 때), 머리 고장, 부위 파손 직전, 물가 접근.
4. **배속(×2·×4)에서 시끄럽지 않게** [제안]: 소리 높이를 올리지 않고, 같은 소리가 짧은 시간에 겹치면 일부를 건너뛴다(동시에 나는 소리 최대 16개). 궁극기는 배속이 풀리므로 원래대로 다 들린다.
5. **폰 스피커에서도 들려야 한다**: 아주 낮은 저음만으로 된 소리는 폰에서 안 들린다. 묵직한 소리에도 중간 음역(쿵 다음의 "철컥", "쨍")을 섞는다.

## 2. 필요한 소리 목록

"첫 발매"는 3장 최소 묶음에 들어가는지 표시. 개수는 같은 소리의 변형(같은 소리만 반복되면 지루하므로 2~3개씩) 포함 대략치.

### 2-1. 전투: 무기

| 소리 | 언제 | 개수 | 첫 발매 |
|---|---|---|---|
| 소구경 연사 | 0.2초마다 1발. 등급이 높을수록 조금 더 날카롭게 | 3 | ○ |
| 대구경 발사 | 2초에 1발. 쿵 + 짧은 메아리 | 2 | ○ |
| 대구경 장전 완료 | "철컥". 피해라 버튼 타이밍 신호 | 1 | ○ |
| 미사일 일제 발사 | 쉭쉭쉭 연달아(4~8발) | 2 | ○ |
| 미사일 비행·유도 | 날아가는 동안 작은 쉬익 | 1 | 나중 |
| 근접 한손 휘두름 | 빠른 "휙" | 2 | ○ |
| 근접 양손 휘두름 | 느리고 무거운 "부웅" | 2 | ○ |
| 재장전 시작·끝 | 탄창 빠짐 "착" / 들어감 "철컥". 소구경은 가볍게, 대구경은 무겁게 | 4 | ○ |
| 탄 다 씀 | 빈 격발 "틱" | 1 | 나중 |
| 무기 파괴 | 금속 부러짐 + 불꽃 | 1 | ○ |
| 박치기 (사격 무기 모두 파괴) | 둔한 몸통 충돌 | 1 | 나중 |

### 2-2. 전투: 맞는 소리

| 소리 | 언제 | 개수 | 첫 발매 |
|---|---|---|---|
| 튕김 | 관통 실패. 높은 "깡", 탄이 튀어 나가는 휘파람 | 3 | ○ |
| 관통 | 관통 성공. 낮은 "쿵" + 금속 찢김 | 3 | ○ |
| 비스듬히 맞음 | 각도 3단계 중 가운데. 튕김과 관통 사이 | 2 | 나중 (처음엔 관통 소리 재사용) |
| 근접 명중 (한손/양손) | 베기 "챙" / 내려찍기 "쾅" | 4 | ○ |
| 근접끼리 부딪힘 | 칼날 맞부딪힘 | 2 | 나중 |
| 방패 막기 | 둔하고 넓은 "텅". 막은 것을 확실히 알게 | 2 | ○ |
| 방패 파괴 | 판이 깨지는 소리 | 1 | ○ |
| 폭발 (대구경·미사일 착탄) | 크기 2단계(작은/큰) | 3 | ○ |
| 빗나감 | 바닥에 맞는 소리, 탄이 옆을 스침 | 2 | 나중 |

### 2-3. 전투: 화학 속성 (속성마다 "맞음"과 "상태가 걸려 있는 동안" 2가지)

| 속성 | 맞을 때 | 걸려 있는 동안 (반복) | 첫 발매 |
|---|---|---|---|
| 화염 (무기·탄창 과열) | 화르륵 붙는 소리 | 타닥타닥 타는 소리, 과열 경고 삐- | ○ |
| 전기 (머리 고장) | 찌직 방전 | 지직거리는 잡음, 끊기는 기계음 | ○ |
| 부식 (장갑 약화) | 치익 끓는 산 | 보글보글 녹는 소리 (작게) | ○ |
| 빙결 (하체 둔화) | 쩡 얼어붙음 | 삐걱이는 얼음, 녹을 때 사르르 | ○ |
| 화학 무기 발사 | 뿜는 소리. 속성 공용 1개 + 속성별 끝맺음 | | ○ (공용 1개) |

### 2-4. 전투: 파손과 로봇 상태

| 소리 | 언제 | 개수 | 첫 발매 |
|---|---|---|---|
| 약점 게이지 터짐 | 부위 고장 순간. 경고음 + 큰 스파크 | 1 | ○ |
| 하체 고장 | 캐터필러 궤도 이탈 / 4족 절룩 / 이족 넘어짐 쿵 | 3 | ○ |
| 머리 고장 | 화면 잡음 + "삐비빅" 경보. 시야 상실이면 소리도 먹먹하게 [제안] | 2 | ○ |
| 부위 완전 파손 | 금속이 떨어져 나가는 소리 | 2 | ○ |
| 로봇 쓰러짐 (전투 불능) | 큰 폭발 → 기계가 꺼지는 "위이잉…" | 1 | ○ |
| 연기·불 붙은 상태 | 파손 단계 2~3에서 작게 반복 | 1 | 나중 |
| 과적 삐걱 | 하중 초과로 스스로 망가질 때 금속 신음 | 1 | ○ |
| 침수 | 물에 빠짐 "풍덩" + 거품 + 전기 합선 | 1 | ○ |
| 물가 경고 | 경고 줄 가까이 갔을 때 짧은 경보 | 1 | 나중 |

### 2-5. 전투: 이동과 맵

| 소리 | 언제 | 개수 | 첫 발매 |
|---|---|---|---|
| 이족 발소리 | 가볍고 빠른 쿵쿵 | 2 | ○ |
| 4족 발소리 | 중간, 리듬이 다른 4박 | 2 | 나중 (처음엔 이족 소리를 낮춰 재사용) |
| 캐터필러 굴러감 | 덜컥덜컥 반복 | 1 | ○ |
| 몸통 회전 | 모터 "위잉". 느린 기체일수록 낮게 | 1 | 나중 |
| 넉백 (밀려남) | 바닥 긁힘 | 1 | 나중 |
| 건물·바위 파괴 | 콘크리트 무너짐 | 2 | 나중 (첫 맵 강철 돔에 기물이 적으면) |
| 숲 화재 | 불 번짐 | 1 | 나중 |
| 경기장 함성 | 관중 소리. 큰 한 방·궁극기에 커짐 | 2 | 나중 |

### 2-6. 조종 (플레이어가 누르는 것)

| 소리 | 언제 | 첫 발매 |
|---|---|---|
| 궁극기 준비됨 | 버튼이 반짝일 때 짧은 "띠링". 배속 중에도 놓치지 않게 | ○ |
| 궁극기 발동 | 아래 2-7 | ○ |
| 이동 지시 (붙어라/벌려라/피해라) | 무전 느낌 "치직 + 짧은 삐" 1개, 지시마다 높이만 다르게 | ○ |
| 배속·슬로우 바꿈 | 테이프 빨라지는/느려지는 짧은 소리 | 나중 (처음엔 일반 버튼 소리) |
| 정비: 교체 | 로봇이 들어가고 나오는 리프트 소리 | ○ |
| 정비: 수리 | 렌치·용접 "치익" | ○ |
| 정비 남은 시간 경고 | 마지막 3초 똑딱 | ○ |

### 2-7. 궁극기 (연출 2단계)

궁극기 순서는 "컷인 → 접근 → 흑백 정지 → 무기별 폭발 → 피해 숫자"(CLAUDE.md 8장). 소리도 이 순서를 따른다.

| 단계 | 소리 | 첫 발매 |
|---|---|---|
| 컷인 | 화면이 갈라지는 "샥" + 짧은 금관·신스 한 마디 (궁극기 공용 신호) | ○ |
| 접근 | 추진기 분사 고조 | ○ |
| 흑백 정지 | 모든 소리가 뚝 끊기고 고음 "키잉" 한 줄 (가장 중요한 "숨 멈춤") | ○ |
| 무기별 폭발 | 계열 공용 5종(소구경 탄막, 대구경 포격, 미사일 일제, 화학 속성 폭발, 근접 돌진 강타) | ○ |
| 피해 숫자 | 숫자가 쌓이는 "다다닥" + 마지막 "쾅" | ○ |
| 결정타 연장 (5~8초) | 공용 폭발 뒤 여운 + 함성 | 나중 |
| 2.5성·5성 무기 14종 전용 장면과 신기전 | 무기별 전용 소리 | 나중 (전용 장면이 생길 때 함께) |
| 나라 세트별 컷인 신호 | 나라마다 다른 짧은 악기 한 마디 | 나중 |

### 2-8. 조립 화면

| 소리 | 언제 | 첫 발매 |
|---|---|---|
| 부품 고르기 | 목록에서 부품 위에 올림 / 고름 | ○ |
| 부품 끼우기 | 부위별로 다르게: 하체 "쿵", 바디 "철컹", 머리 "착 + 눈 불빛 켜짐 삐", 무기 "철컥" | ○ |
| 부품 빼기 | 끼우기를 짧게 거꾸로 | ○ |
| 무기·방패 끌어다 붙이기 | 끄는 동안 작은 자석 "웅", 몸에 붙는 순간 "착" | ○ |
| 하중 초과 경고 | 적재량을 넘는 순간 낮은 경보 1번 + 계기판 바늘 떨림 (계속 울리지 않음) | ○ |
| 별 합계 33성 초과 | 막힘 "뚜웅" | ○ |
| 장갑 보기 켜기 | 스캔 "위이잉" | 나중 |
| 도색 바꾸기 | 스프레이 "칙" | 나중 |
| 3D 회전 | 소리 없음 (계속 돌리면 귀찮음) | - |

### 2-9. 화면 버튼과 메뉴

| 소리 | 첫 발매 |
|---|---|
| 버튼 누름 / 올림 | ○ |
| 뒤로 가기 | ○ |
| 안 되는 버튼 | ○ |
| 창 열기·닫기 | ○ |
| 알림 (보상 도착 등) | ○ |
| 글자가 한 자씩 나오는 대사 (스토리) | 나중 |

### 2-10. 뽑기, 합성, 보상

| 소리 | 언제 | 첫 발매 |
|---|---|---|
| 뽑기 시작 | 캡슐·상자 열리기 전 고조 | ○ |
| 등급 공개 3단계 | 0.5~2성 / 2.5~4성 / 4.5~5성마다 점점 화려하게. **확률과 맞지 않게 과장된 "거의 당첨" 소리는 쓰지 않는다** [제안] | ○ |
| 다시 뽑기·초기화 칩 | 짧은 "또 한 번" 신호 | ○ |
| 확률표 열기 | 일반 창 열기 소리 | ○ |
| 합성 | 부품 3개가 합쳐지는 용광로 소리 + 완성 "쨍" | 나중 (합성 기능과 함께) |
| 칭호·승수 달성 | 짧은 팡파르 | 나중 |

### 2-11. 경기 흐름

| 소리 | 첫 발매 |
|---|---|
| 경기 시작 신호 (라운드 시작 공) | ○ |
| 라운드 끝 | ○ |
| 승리 짧은 곡 (3~5초) | ○ |
| 패배 짧은 곡 (3~5초) | ○ |
| 명예의 전당 전광판에 이름 걸림 | 나중 |

### 2-12. 배경 음악

| 곡 | 쓰는 곳 | 길이 | 첫 발매 |
|---|---|---|---|
| 조립 | 조립·보관함·메뉴 (오래 들어도 안 지치게 차분하게) | 2~3분 반복 | ○ |
| 전투 | 일반전 | 2분 반복 | ○ |
| 보스 | 나라별 보스전 | 2분 반복 | ○ (공용 1곡) |
| 결승 | 최종 보스(라이벌)·세계 투어 마지막 | 2~3분 | ○ (첫 발매 스토리에 결승이 있으면) |
| 주제곡 | 타이틀 화면 | 1~2분 | ○ (조립 곡과 같은 멜로디로 묶어도 됨) |
| 나라별 보스곡 10곡 | 보스마다 그 나라 악기 한두 개 섞기 | | 나중 |
| 원정·대인전 전용곡 | | | 나중 |

[제안] 음악은 **같은 멜로디 하나를 조립(느리게)·전투(빠르게)·보스(무겁게)·결승(전부 합쳐 크게)으로 편곡**하면 곡 수가 적어도 게임의 얼굴이 생긴다. 슈퍼로봇 애니에서 주제가가 결정타 장면에 다시 나오는 방식의 "감정"만 빌린다(특정 곡을 닮게 만들지 않음).

### 2-13. 목소리 [미정, 첫 발매에서는 빼는 것을 추천]

아나운서("라운드 원!"), 궁극기 외침은 슈퍼로봇 느낌을 크게 살리지만 녹음·번역(글로벌 출시) 부담이 크다. 첫 발매는 글자와 효과음으로 대신하고, 나중에 추가 후보로 둔다.

## 3. 첫 발매 최소 묶음과 나중에 추가할 것

### 3-1. 첫 발매 최소 묶음 [제안]

위 표에서 ○ 표시한 것. 대략 **효과음 75개 안팎 + 음악 4~5곡**.

- 효과음은 전부 CC0 묶음(4장)과 직접 만든 소리로 채울 수 있다.
- 음악은 CC0에서 이 게임 분위기(80년대 슈퍼로봇)에 딱 맞는 곡이 드물다(4-3). 그래서:
  - 데모·시험판: CC0 곡을 임시로 쓴다.
  - 발매판: 주제 멜로디 1개를 오리지널로 만들고 4~5곡으로 편곡하는 것을 추천 [미정: 직접 만들기 / 작곡가에게 맡기기 / CC0로 끝까지].

### 3-2. 나중에 추가

| 묶음 | 언제 |
|---|---|
| 비스듬히 맞음, 빗나감, 근접끼리 부딪힘 등 세밀한 타격음 | 연출 1단계(평소 타격감) 다듬을 때 |
| 4족 발소리, 몸통 회전, 넉백 | 하체 약점·회전 속도 작업(작업 순서 4) |
| 건물·숲·함성 | 맵 기물이 실제로 들어갈 때 |
| 2.5성·5성 무기 14종과 신기전 전용 궁극기 소리 | 전용 궁극기 장면을 만들 때 |
| 나라별 컷인 신호, 나라별 보스곡 | 세계 투어 나라가 늘어날 때 |
| 합성·칭호 소리 | 뽑기·합성 작업(작업 순서 7) |
| 목소리(아나운서, 궁극기 외침) | 글로벌 판매가 자리 잡은 뒤 |
| 폰판 전광판 광고 소리 | 광고는 **기본 소리 없음** 추천(갑자기 소리 나는 광고는 불쾌함) |

## 4. CC0 후보 (각 페이지에서 라이선스를 직접 확인한 것만)

2026-12-20에 각 페이지를 열어 라이선스 칸이 CC0인 것을 확인했다. 아직 내려받아 들어 보지는 않았으므로 **실제로 쓸지는 들어 보고 고른다.**

### 4-1. 효과음 묶음

| 후보 | 만든 사람 | 내용 | 쓸 곳 | 라이선스 |
|---|---|---|---|---|
| [Sci-fi Sounds](https://www.kenney.nl/assets/sci-fi-sounds) | Kenney | 70개. 엔진, 폭발, 레이저 등 | 폭발, 추진기, 궁극기 접근, 전기·장전 기계음 | CC0 1.0 |
| [Digital Audio](https://kenney.nl/assets/digital-audio) | Kenney | 60개. 전자음·레이저 | 궁극기 준비됨, 머리 고장 경보, 스캔 | CC0 |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds) | Kenney | 100개. 클릭·버튼 | 화면 버튼, 창 열기·닫기 | CC0 |
| [UI Audio](https://www.kenney.nl/assets/ui-audio) | Kenney | 50개. 버튼·스위치·클릭 | 화면 버튼, 조립 부품 고르기 | CC0 |
| [Music Jingles](https://www.kenney.nl/assets/music-jingles) | Kenney | 짧은 음악 신호(8비트 신스·드럼·피치카토·색소폰·스틸드럼) | 승리·패배 짧은 곡, 뽑기 등급 공개 | CC0 1.0 |
| [60 CC0 Sci-fi SFX](https://opengameart.org/content/60-cc0-sci-fi-sfx) | rubberduck | 22종 × 변형 2~3개. 삐 소리, 레이저, 금속, 단말기 | 이동 지시 무전, 조립 끼우기, 경보 | CC0 |
| [100 CC0 Metal and Wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | rubberduck | 100개. 금속 문, 망치, 잠금, 때림, 떨어짐, 스프링 | 부품 끼우기·빼기, 재장전, 부위 파손, 정비 수리 | CC0 |
| [Metal Impact Sounds](https://opengameart.org/content/metal-impact-sounds) | BMacZero (Brian MacIntosh) | 7개. 금속 "깡·쿵" | 튕김, 방패 막기 | CC0 |
| [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) | StarNinjas | 칼 휘두름·부딪힘(방패 막기로도 쓸 수 있다고 적힘) | 근접 한손 휘두름·명중, 근접끼리 부딪힘 | CC0 |
| [Battle at Sea](https://opengameart.org/content/battle-at-sea) | Thimras | 대포 발사, 물에 떨어지는 탄, 갑판 파괴·화약 폭발, 돌 성벽 붕괴, 침몰 | 대구경 발사, 큰 폭발, 침수 풍덩, 건물 파괴 | CC0 |
| [The Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library) | Ben Jaszczak 외 3명 (대학생 팀, 직접 녹음) | 194MB 총기 녹음 모음 | 소구경 연사, 재장전, 빈 격발 (묵직한 방향일 때) | CC0 |
| [Mech Stomp Step Sound](https://opengameart.org/content/mech-stomp-step-sound) | hc (qubodup 협업) | 무거운 기계 발소리 | 이족·4족 발소리 바탕 | CC0 |

### 4-2. 음악

| 후보 | 만든 사람 | 내용 | 쓸 곳 | 라이선스 |
|---|---|---|---|---|
| [Boss Battle (loop)](https://opengameart.org/content/boss-battle-loop) | Pro Sensory | 반복되는 보스전 곡(우주 분위기) | 데모용 임시 보스곡 | CC0 |
| [8-bit Danger!! Strong Boss](https://opengameart.org/content/8-bit-danger-strong-boss) | HydroGene | 8비트 보스곡, 끊김 없이 반복 | 레트로 방향일 때 보스곡 | CC0 |

### 4-3. 확인했지만 CC0가 아니라서 뺀 것

찾다 보면 다시 눈에 띌 수 있어 적어 둔다.

| 자료 | 라이선스 | 이유 |
|---|---|---|
| [Ice + Electricity Magic](https://opengameart.org/content/ice-electricity-magic) (qubodup) | CC-BY 3.0 | 출처 표기 의무 |
| [8 Magic Attacks](https://opengameart.org/content/8-magic-attacks) (leohpaz) | CC-BY 4.0 | 출처 표기 의무 |
| [Fire Loop](https://opengameart.org/content/fire-loop) (qubodup) | CC-BY 3.0 | 출처 표기 의무 |
| [Electric Sound Effects Library](https://opengameart.org/content/electric-sound-effects-library) (Little Robot Sound Factory) | CC-BY 3.0 | 출처 표기 의무 |
| [Light Machine Gun](https://opengameart.org/content/light-machine-gun) (KuraiWolf) | CC-BY 4.0 | 출처 표기 의무 |
| [Q009's Weapon Sounds](https://opengameart.org/content/q009s-weapon-sounds) | CC-BY-SA 3.0 | 같은 조건 공개 의무 |
| [Neon Action II](https://opengameart.org/content/neon-action-ii) (Bogart VGM) | CC-BY 4.0 | 80년대 신스 액션곡으로 분위기는 딱 맞지만 출처 표기 의무 |
| "CC0 Retro Music", "CC0 BGM" 모음 | 모음집 | 모음 제목만 CC0이고 곡마다 따로 확인 필요. 쓰려면 곡 페이지를 하나씩 확인 |

### 4-4. 직접 만들기 (오리지널)

CC0로 채우기 어려운 것(화학 속성 4종, 궁극기 신호, 흑백 정지 "키잉", 하중 경고)은 **코드로 직접 만드는 것**을 추천한다. 그림을 코드로 그리는 것과 같은 방식이고, 결과물이 우리 것이라 라이선스 걱정이 없다.

- [ZzFX](https://github.com/KilledByAPixel/ZzFX): 1KB도 안 되는 자바스크립트 효과음 생성기, MIT 라이선스. 숫자 몇 개로 "삐", "쾅", "지직"을 만든다. 도구 자체는 MIT라 `docs/CREDITS.md`에 적고, 만든 소리는 우리가 만든 오리지널로 본다.
- 브라우저 기본 기능(Web Audio)으로 CC0 소리에 필터·잔향을 입혀 변형하는 것도 직접 만들기에 들어간다. 같은 금속음 하나로 튕김(높게)·관통(낮게+찢김)을 만들 수 있다.
- 장점: 파일이 거의 없어 가볍고, 등급마다 소리를 조금씩 바꾸기 쉽다. 단점: 녹음한 소리보다 가볍게 들릴 수 있어 묵직한 소리(대구경, 폭발)는 CC0 녹음을 바탕으로 쓰는 편이 낫다.

## 5. 출처 표기 (docs/CREDITS.md 형식)

지금 `docs/CREDITS.md`는 `| 자료 | 쓰는 곳 | 라이선스 |` 표 하나다. 소리를 실제로 넣을 때 같은 표에 아래처럼 줄을 더한다. (아직 넣은 소리가 없으므로 CREDITS.md는 이번에 바꾸지 않았다.)

```
| Sci-fi Sounds, Kenney (https://www.kenney.nl/assets/sci-fi-sounds) | 폭발, 추진기 소리 | CC0 1.0 |
| Battle at Sea, Thimras (https://opengameart.org/content/battle-at-sea) | 대구경 발사, 침수 | CC0 |
| ZzFX (https://github.com/KilledByAPixel/ZzFX) | 화학 속성·경보 효과음 생성 | MIT |
```

- 한 묶음에서 여러 개를 써도 한 줄. 쓰는 곳에 대표적인 것만 적는다.
- 직접 만든 소리는 표 아래에 "효과음 중 ○○은 직접 만든 오리지널"이라고 한 줄로 적는다(그림과 같은 방식).
- 소리 파일 이름 앞에 출처를 붙여 두면 나중에 찾기 쉽다 [제안]: `kenney_scifi_explosion01.ogg`, `own_corrode_hit.ogg`.

## 6. 분위기 방향 [확정 2026-12-20 윤호: A 중심 + B 섞기]

### A. 80년대 슈퍼로봇 애니풍

금관·신스 팡파르, 과장된 "슈왁·콰광", 컷인마다 힘찬 한 마디, 숨 멈춤 정적.

- 장점: 이미 정한 화면 톤(80년대 셀화, 코발트·노랑·빨강)과 밝은 스포츠 스토리(강철 만국 순회)에 딱 맞다. 궁극기가 제일 빛난다. 메카 팬에게 바로 통한다.
- 단점: 이 느낌의 CC0 음악이 거의 없어 음악은 결국 오리지널로 만들어야 한다. 자동전투를 오래 보면 과장된 효과음이 피곤하다. 특정 애니 주제가를 닮지 않게 신경 써야 한다.

### B. 묵직한 밀리터리·메카풍

실제 포 소리, 금속 마찰, 유압 피스톤, 낮게 깔리는 기계음. 음악은 타악기 위주.

- 장점: 튕김·관통·장갑 두께 같은 "장갑 싸움"이 귀로 잘 전달된다. CC0 녹음(총기 라이브러리, 해전 소리)이 많아 효과음을 채우기 쉽다.
- 단점: 밝은 셀화 그림·스포츠 스토리와 어긋나 진지한 전쟁 게임처럼 느껴질 수 있다. 흔한 소리라 게임의 개성이 약하다. 폰 스피커에서 저음이 잘 안 들린다.

### C. 레트로 신시사이저 (칩튠 + 80년대 FM 신스)

도트 그림처럼 소리도 옛 게임기 느낌. 효과음 대부분을 코드로 만든다.

- 장점: 돈이 거의 안 들고 파일이 가볍다. 직접 만들어 저작권 걱정이 없다. 도트 전투 화면과 잘 어울린다.
- 단점: 9.99달러 유료 스팀 게임으로는 가볍게 들릴 수 있다. "궁극기는 더 화려하고 몰입감 있게"라는 목표에 비해 박력이 부족하다.

### 확정: A를 중심으로 B를 섞기 (2026-12-20 윤호가 추천안 선택)

- **음악·궁극기·화면·뽑기 = A(애니풍)**: 게임의 얼굴. 주제 멜로디 하나를 오리지널로.
- **평소 전투 타격음 = B(묵직한 녹음)**: 튕김·관통이 잘 들려야 "어디가 부족한지"를 알 수 있다. CC0 녹음에 중간 음역을 더해 폰에서도 들리게.
- **경보·화학 속성 = C(직접 만든 신스음)**: CC0에서 찾기 어려운 것만.

## 7. 기술 메모 [제안, 구현할 때 다시 정함]

- 소리 이름표는 `config/sounds.json` 한 곳에 모은다(소리 이름 → 파일, 크기, 변형 개수, 동시에 몇 개까지). 숫자를 한 곳에 모으는 `config/rules.json` 방식과 같다.
- 음량은 4가지로 나눠 설정 화면에서 조절: 전체 / 음악 / 효과음 / 화면 버튼. 창이 뒤로 가면 소리 끄기.
- "번쩍임 줄이기" 설정처럼 "큰 소리 줄이기"(폭발·궁극기 음량 제한)도 둔다.
- 파일 형식: OGG와 MP3 두 가지로 저장함(9-1장).
- 첫 소리를 넣는 작업은 작업 순서 2번 "평소 타격감"과 같이 하는 것을 추천한다. 타격감은 그림(멈춤·섬광)과 소리가 같이 있어야 완성된다.

## 8. 윤호에게 물어볼 것

1. [확정 2026-12-20] 분위기 방향: **A 중심 + B 섞기** (6장).
2. [미정] 발매판 음악: CC0 임시곡으로 시작하고, 출시 전에 **주제 멜로디 1개를 오리지널로 만들어 4~5곡으로 편곡**하는 것을 추천. 만드는 방법(직접 / 작곡가 의뢰 / CC0로 끝까지)은 나중에 정해도 된다.
3. [미정] 목소리(아나운서, 궁극기 외침): 첫 발매에서 빼는 것을 추천 (2-13).

## 9. 2단계 결과: 실제 소리 묶음 (2026-12-20)

미리듣기 페이지: https://claude.ai/artifact/XEUfFTg8H13Mk2zdBrAwpE (눌러서 듣고, 음악은 역할마다 "이걸로" → "선택 복사")

### 9-1. 파일 위치 (개발 스레드가 바로 붙이는 곳)

- `assets/sounds/sfx/ogg/이름.ogg` + `assets/sounds/sfx/mp3/이름.mp3`: 효과음 101개 (각 약 2MB). 44.1kHz 모노.
- `assets/sounds/music/이름.ogg`: 음악 18곡(19MB). 같은 곡 MP3는 `/mnt/project-files/sound/music-mp3/`.
- `assets/sounds/manifest.json`: 이름, 분류, 한글 설명, 길이, 반복(loop) 여부, 쓴 원본.
- `tools/sound/`: 만드는 코드(`build_kit.py`, `snd.py`)와 원본 주소(`sources.json`). 원본 녹음(약 1.3GB)은 저장소에 넣지 않고 주소만 적는다.
- 재생은 OGG 먼저, 사파리(아이폰)에서 안 되면 MP3. 반복 소리는 OGG로(MP3는 앞뒤에 작은 빈틈이 생겨 이음매가 들림).

### 9-2. 3D 전투 효과 ↔ 소리 짝

| 화면 효과 | 소리 (번갈아 재생) | 만든 방법 |
|---|---|---|
| 소구경 예광탄 발사 | sg_fire_1~3 | 실제 소총 근거리 단발 + 함포 저음 + 기계 철컥, 낮게 내림 |
| 탄피 튐 | casing_1~3, casing_heavy | 금속 핑·쇠 소리 |
| 대구경 포구 화염 | hc_fire_1/2 | 함포 발사 + 소총 "딱" 소리 + 쇳덩이 쾅 |
| 재장전 (탄창) | sg_reload_out/in, hc_reload, hc_ready, empty_click | 장전 녹음 + 공방 소리 |
| 화학 분사 | chem_spray | 증기 분출 녹음 |
| 근접 휘두름 / 맞음 | melee_swing_*, melee_hit_* | 휘두름 + 칼 부딪힘 + 쇳덩이 |
| 미사일 발사·비행 | missile_launch_1/2, missile_fly_loop | 로켓 발사 + 엔진 |
| 튕김 (못 뚫음) | ricochet_1~3 | 높은 "핑" + 휙 (밝은 소리, 4.6~5.2kHz) |
| 관통 (뚫음) | penetrate_1~3 | 쇠 냄비 쾅 + 긁힘 (둔한 소리, 약 1kHz) |
| 방패 막음 / 깨짐 | shield_block_1/2, shield_break | |
| 폭발 작음·큼·먼 곳, 빗나감 | explosion_small_*, explosion_large_*, explosion_distant, miss_ground | |
| 맞는 순간 멈춤 / 밀려남 | hitstop_thump(직접 만듦), knockback_scrape | |
| 화염·전기·부식·빙결 | fire_*, elec_*, corrode_*, ice_* | |
| 약점·부위 파손, 머리 고장, 쓰러짐, 과적 삐걱, 물에 빠짐 | weakpoint_break, part_break, head_glitch, robot_down, overload_creak, splash_sink | |
| 발걸음 (이족/무거운), 캐터필러, 관절, 몸통 회전, 착지, 등장 | step_biped_1~4, step_heavy_1/2, track_loop, servo_1~3, turret_turn_loop, land, entrance | |
| 건물 금감·무너짐·잔해·먼지, 나무 불 | building_crack_*, building_collapse_*, debris_*, dust_settle, tree_fire | |
| 대사 컷인, 궁극기 준비·모으기·흑백 정지, 피해 숫자 | cutin_whoosh, ult_ready, ult_charge, ult_freeze(직접 만듦), dmg_count | |
| 화면·조립·경기 | ui_*, part_attach/detach, overload_alarm, round_start_bell, jingle_gacha_low/mid/high, voice_* | |

### 9-3. 묵직한 우리 소리를 만드는 법 (겹치기)

1. **세 겹**: 앞머리(딱, 짧고 밝음) + 몸통(쾅, 중간) + 꼬리(웅, 낮고 길게). 한 녹음만 쓰면 가볍다.
2. **낮게 내리기**: 높이를 0.8배 안팎으로 내리면 로봇 크기(8m)에 맞게 커진다.
3. **폰에서도 들리게**: 저음만 키우면 폰 스피커에서 안 들린다. 600Hz·1.8~2.5kHz를 살짝 올려 둔다(지금 소구경·대구경은 중간 음역이 충분한지 숫자로 확인함).
4. **변형 2~3개**: 같은 소리가 연달아 나오면 기계 같다. 번갈아 재생 + 재생할 때 높이 ±5% 흔들기.
5. **튕김과 관통은 귀로 구분**: 튕김은 밝은 핑, 관통은 둔한 쾅. 관통 개념이 "어디가 부족한지" 알려 주는 단서라서 일부러 크게 다르게 했다.
6. 재생 규칙: ×2·×4 배속에서는 같은 소리 겹침을 줄이고, 동시에 나는 소리는 최대 16개.

### 9-4. 음악 후보 (역할별, 모두 CC0, 윤호가 미리듣기에서 고름)

타이틀 1, 조립 2, 일반전 3, 보스 3(인트로+반복 두 쌍 포함), 결승 3, 승리 팡파르 2, 결과 1, 패배 1. 목록과 원작자는 `docs/CREDITS.md`. 출시 전에 오리지널 주제 멜로디로 바꾸는 계획(8장 2번)은 그대로.

### 9-5. 영화·워썬더·다큐 소리를 써도 되나

- **실제 무기 소리라는 "사실"은 누구 것도 아니지만, 그 소리를 녹음하고 다듬은 결과물은 만든 사람 것**이다. 영화·게임(워썬더 포함)·다큐의 소리를 따오면 저작권 침해다. 다큐에 옛날 기록 영상이 들어 있어도 다큐 자체는 저작물이다.
- **공공 기록물**: 미국 연방정부가 만든 영상은 원칙적으로 공공 영역(17 USC 105)이지만, 미국 국립문서보관소(NARA)는 소장품이 모두 공공 영역은 아니라고 경고한다(제3자 저작권, 기증 조건, 초상권). 보증도 해 주지 않는다. 옛 필름 소리는 음질이 낮고, 나중에 영화사가 음악·해설을 섞어 넣은 경우가 많다. 한국 공공누리 1유형은 출처 표시하면 상업 이용 가능.
- **추천**: 기록물 소리에 기대지 않는다. CC0 녹음 + 우리 겹치기로 충분하고, 대표 소리만 유료 묶음으로 보강한다.

### 9-6. 유료 효과음 후보 (윤호가 할 일: 구매·다운로드. 가격은 2026-12 기준, 세일 때 사는 것을 추천)

| 묶음 | 가격 | 내용 | 쓰는 조건 |
|---|---|---|---|
| Sonniss GDC 2026 묶음 | 무료 | 17개 회사 7.47GB 이상 | 로열티 없음, 표기 불필요, 모든 프로젝트에 평생. gdc.sonniss.com에서 받기(이 작업 환경에서는 막힌 주소). 원본 재배포 조건은 받은 파일 속 License.pdf로 확인 |
| BOOM Library Cannons (Designed) | 139달러부터 (묶음 최대 269달러) | 대포 75파일·450소리, 2.1GB | 로열티 없음, 프로젝트 수 무제한, 영구. 다음 작품에도 사용 가능. 소리 자체를 되팔거나 나눠 주는 것은 금지. 1명 사용 |
| BOOM Library Destruction (Designed) | 129달러 | 건물·금속·바위·유리 파괴 76파일·304소리 | 위와 같은 BOOM 라이선스 |
| (선택) BOOM Cinematic Metal / SoundMorph Robotic Lifeforms 2 | 139달러~ / 249달러 | 금속 연출음 / 로봇 관절·발걸음 4,100파일 | 각 사이트 라이선스 확인 |

추천 순서: ① Sonniss 무료 묶음 받기 → ② 대포(Cannons) 구매 → ③ 건물 파괴가 부족하면 Destruction. 사면 원본은 `/mnt/project-files/sound/paid/`처럼 공개되지 않는 곳에 두고, 게임에 섞인 결과물만 저장소에 넣는다.

## 10. 데모 기본 배정 [임시, 2026-12-20]

윤호: "데모에서 플레이 영상으로 확인해야지 하나씩 들으면 몰라" → 음악·효과음을 음향팀이 임시로 정해 데모에 먼저 붙이고, 플레이하며 바꾼다.

- 배정표: `assets/sounds/sound-map.json` (battle-sim.js 이벤트 이름 → 소리 파일, 크기, 높이 흔들기, 동시 최대 개수, 반복 여부, 재생 규칙). 만드는 코드 `tools/sound/sound_map.py`.
- 작은 묶음: `assets/sounds/demo/` 효과음 92개 + 음악 9곡. 브라우저는 OGG나 MP3 한쪽만 받으므로 실제로 받는 양은 약 6~7MB.
- 음악 기본: 타이틀 title_play_now / 조립 assembly_hero_preparing / 일반전 battle_determination / 보스 boss_symphonic_metal(시작→반복) / 결승 final_unchained_destiny / 승리 win_heavy_fanfare / 결과 result_hero_joyful / 패배 lose_hero_sadness.
- 효과음 키는 `shot.<계열>`, `hit.<결과>`(pen·bounce·block·chem·cover·miss·dodge), `broken.<부위>`, `cover.stage1·stage2`·`coverBroken`(건물 흠집→반파→잔해), `step.<하체>`, `track`, `reload.<계열>`, `ult.*`, `ui.*`, `gacha.*`.
- 파일 이름은 바꾸지 않는다. 더 좋은 소리를 찾으면 같은 이름의 내용만 바꿔서, 개발 쪽 코드를 고칠 필요가 없게 한다.

## 11. 3단계: 무료 소리 더 모으기 (2026-12-20)

윤호: "음향은 우선 최대한 서치로 확보해". 구매는 뒤로 미루고 CC0만 찾았다. Freesound 접속은 윤호가 허용했다.

- Freesound에서 CC0 검색 48번 → 329개를 받고, 소리마다 페이지에서 CC0인지 다시 확인함. 그중 68개로 **새 효과음 66개**를 만들어 효과음은 모두 **167개**.
- OpenGameArt에서 CC0 음악 19곡을 더 받아 **음악 후보는 37곡**(애플 루프로 만든 곡은 뺌).
- 데모 배정표 `sound-map.json`을 새 소리로 바꿨다(파일 이름은 그대로, 키만 추가). 데모 묶음은 효과음 148개, 음악 11곡이고, 형식 하나당 약 10MB.

| 채운 곳 | 새 소리 |
|---|---|
| 대포 | hc_fire_3~6 (실제 곡사포·전차포·야포 녹음 + 저음 겹치기) |
| 큰 폭발 | explosion_large_3/4, explosion_huge, explosion_distant_2 |
| 도시 건물 4단계 | 흠집 building_crack_3 → 반파 building_half_1/2 → 잔해 building_collapse_3~5 → 먼지 dust_settle_2, 유리 glass_break_1~3, 잔해 debris_3/4 |
| 미사일 | missile_launch_3~5, 일제사격 missile_salvo_4/8, 날아옴 missile_incoming, 연기 missile_smoke |
| 하체별 움직임 | 이족 step_mech_1~6, 4족 step_quad_1~4, 캐터필러 track_loop_2(실제 궤도 녹음)·track_start, 관절 servo_4/5, 유압 hydraulic_1/2 |
| 궁극기 | ult_braam(시작), ult_charge_2/3, ult_riser, ult_impact_1~3, ult_shockwave, ult_emp |
| 화면·뽑기 | ui_hover/confirm/click_2/notify/scan, gacha_open/reveal/rare/legend/success |
| 관중 | crowd_loop, crowd_cheer_1/2, crowd_gasp |
| 음악 | 일반전 6곡, 보스 3곡(시작+반복 2쌍 포함), 결승 2곡, 타이틀 1, 조립 1, 결정타 합창 1, 승리·결과 3 |

### 11-1. 무료로는 끝내 부족한 것 (나중에 유료 묶음이나 직접 제작)

1. **원본 음질**: Freesound는 로그인 없이 미리듣기 파일(약 128kbps)만 받을 수 있다. 데모에는 충분하지만 발매판은 원본 WAV로 바꾸는 게 좋다. 윤호가 Freesound에 무료로 가입하면 같은 소리의 원본을 받을 수 있다(번호는 `tools/sound/sources.json`).
2. **대포의 "대표 소리" 한 방**: 실제 포 녹음은 생겼지만, 게임 얼굴이 될 만큼 정돈된 소리는 아니다. 발매 전 BOOM Cannons(9-6장)를 사서 hc_fire를 같은 이름으로 바꾸는 계획은 그대로다.
3. **큰 콘크리트 건물이 길게 무너지는 소리**: 나무 건물과 벽돌 붕괴는 있지만 빌딩 규모의 붕괴는 짧은 것들을 겹쳐 만든 수준이다(BOOM Destruction 후보).
4. **4족 발걸음과 캐터필러**: 각각 원본 녹음 1개에서 나눈 것이라 오래 들으면 반복이 느껴질 수 있다.
5. **무기별 전용 궁극기 소리(14종)**: 공용 궁극기 소리는 충분하다. 무기마다 다른 맛은 궁극기 연출을 만들 때 위 소리를 겹쳐서 만든다.
6. **오리지널 주제 멜로디**와 **한국어 아나운서 목소리**: 무료 자료로는 구할 수 없다. 작곡과 녹음이 필요하다(8장 2·3번).

## 12. 4단계: 새 세계관 소리 (2026-12-21)

세계관이 "AI에게 점령당한 지구, 도시 탈환 전쟁"으로 바뀌어, 점령된 도시·저항군 기지·양산형 AI 기체·요괴 모티브 보스·나라별 분위기 소리를 더 모았다. 규칙은 그대로(CC0만, 애니풍 중심 + 묵직한 타격음). 효과음 68개(모두 235개), 음악 38곡(모두 75곡)이 늘었다. 만드는 방법은 `tools/sound/build_kit3.py`, 배정은 `sound-map.json`의 새 키.

### 12-1. 새 효과음

| 묶음 | 파일 | sound-map 키 |
|---|---|---|
| 분위기(반복) | 폐허 도시 amb_city_ruins, 버려진 거리 amb_abandoned, 스산한 바람 amb_eerie_wind, 먼 전투 amb_war_distant, 벙커 amb_bunker, 기지 기계 소리 amb_base_hum, 발전기 amb_generator, 지하 amb_underground, 야영지 amb_camp | amb.city / amb.war / amb.base / amb.underground / amb.camp |
| 저항군 기지 | 공습 경보 siren_air_raid, 경고음 base_klaxon, 무전 잡음 base_radio_static, 모스 신호 base_morse | base.siren / base.klaxon / base.radio |
| 양산형 AI 기체 | 신호음 ai_beep_1/2, 기동 ai_wake·ai_power_up, 꺼짐 ai_power_down·ai_shutdown, 탐색 ai_scan, 조준 ai_lock, 고장 ai_glitch_1/2·ai_malfunction, 데이터 ai_data·ai_data_whoosh·ai_signal, 전파 방해 ai_interference, 드론 ai_drone_flyby·ai_drone_loop, AI 핵 박동 ai_core_heartbeat | ai.* |
| 요괴 모티브 AI 보스 | 포효 yokai_roar_1~3, 으르렁 yokai_growl, 각성 yokai_awaken, 웃음 yokai_laugh·witch_laugh, 귀신 ghost_whisper·ghost_groan·undead_groan, 보스 방 배경 ghost_choir·horror_drone, 필살 예고 death_whistle | yokai.* |
| 나라 악기(입장 장식음) | 아래 12-3 표 | nation.<나라> |

요괴 소리는 동물·사람 목소리 녹음에 기계 떨림(링 변조)과 낮은 울림을 섞어 "요괴를 흉내 낸 AI 기계"처럼 만들었다. 고장·전파 방해 소리는 원본이 커서 배정표에서 음량을 낮춰 두었다(0.35~0.45).

### 12-2. 새 음악 (역할 → 기본곡, 나머지는 alt 후보)

| 역할 | 기본곡 | 후보 |
|---|---|---|
| 점령된 도시 city | city_imaginary_dystopia | city_dark, city_empty, city_bleak_terminal, city_wastelands, city_village_ruins |
| 저항군 기지 base | base_factory | base_cold_silence, base_laments_war |
| AI 탈환전 ai_battle | ai_open_warfare | ai_savage_ambush, ai_cybersecutor, ai_machines, ai_electric_city, ai_claimed_by_void, ai_simulation_unknown |
| 요괴 보스 yokai_boss | yokai_ancient_evil | yokai_apocalypse, yokai_menacing_otherworld, yokai_hunter_lifeform, yokai_witch_lair, yokai_whispers |
| 나라 nation_<나라> | 12-3 표 | |

### 12-3. 나라별 분위기

| 나라 | 악기 효과음 | 음악 |
|---|---|---|
| 한국 | 가야금 kr_gayageum, 대금 kr_daegeum, 북 대신 임시 kr_dagu | 없음 (CC0 국악풍 음악을 못 찾음) |
| 일본 | 태고 jp_taiko_1/2·jp_taiko_loop, 샤쿠하치 jp_shakuhachi, 절 종 jp_temple_bell, 고토 jp_koto | jp_fight, jp_prepare_swords, jp_koto_booth |
| 중국 | 징 cn_gong, 얼후 cn_erhu, 구정 cn_guzheng | cn_oriental_1/2 |
| 러시아 | 발랄라이카 ru_balalaika | ru_preobrazhensky_march |
| 노르웨이 | 전쟁 뿔나팔 no_war_horn, 낮은 뿔나팔 no_deep_horn | no_viking_march, no_vikings_at_shore, no_thor_victory |
| 이집트 | 우드 eg_oud, 뱀 부리는 가락 eg_snake_melody, 다르부카 eg_darbuka_loop | eg_hidden_temple, eg_arab_synthwave |
| 그리스 | 부주키 gr_bouzouki, 리라 gr_lyre | gr_greek_city, gr_greek_boss |
| 멕시코 | 팬플루트 mx_pan_flute, 마라카스 mx_maracas | 없음 |
| 미국 | 밴조 us_banjo, 하모니카 us_harmonica | us_spaghetti_western, us_western_rock_metal, us_old_west |

### 12-4. 아직 부족한 것

1. **한국 악기**: CC0로는 가야금·대금 녹음 하나씩만 있다. 장구, 북, 꽹과리, 징, 해금, 피리, 태평소, 거문고는 Freesound·OpenGameArt에서 CC0를 찾지 못했다. 첫 나라이자 대표 세트라 우선순위가 가장 높다. 방법: 유료 국악 샘플 구매, 국악 연주자 녹음 의뢰, 또는 작곡가에게 국악풍 곡과 함께 의뢰.
2. **한국·멕시코 음악**: CC0 곡이 없다. 오리지널 주제 멜로디(8장)를 나라별로 편곡하는 방식이 가장 깔끔하다.
3. **나라별 요괴 전용 소리**: 지금은 요괴 소리가 공용이다(포효·귀신·웃음). 도깨비·구미호처럼 보스가 정해지면 공용 소리를 겹치고 나라 악기를 섞어 보스마다 하나씩 만든다.
4. **러시아 종소리, 노르웨이 하르당에르 바이올린, 멕시코 마리아치 트럼펫**: CC0를 찾지 못했다.
5. **음질**: Freesound 미리듣기 파일(약 128kbps)이라 발매 전 원본으로 바꾸는 것이 좋다(11-1장 1번).

## 13. 5단계: 격납고 조립 소리 (2026-12-21)

윤호 요청 "격납고에서 조립할 때 손맛, 사운드까지 조사". Freesound CC0 원본 14개로 `asm_*` 효과음 14개를 만들고(`tools/sound/build_kit4.py`), 조립 화면(prototype/assembly-3d.html)에 연결했다. 배정은 sound-map.json의 `asm.*`.

| 순간 | 이벤트 | 소리 |
|---|---|---|
| 하체·바디가 닿음 | asm.drop | 쿵-철컥 (하체·바디 무게에 따라 높이 0.82~1.15배) |
| 무기·방패·머리가 닿음 | asm.clamp | 철컥 |
| 닿은 뒤 0.12초 | asm.bolt / asm.ratchet | 임팩트 렌치 드르륵, 라쳇 |
| 머리 돌려 잠그기 | asm.twist | 드르륵-탁 |
| 마무리 | asm.hiss | 압축 공기 치익 |
| 등급 바꾸기 / 탄 바꾸기 | asm.lever / asm.ratchet | 쇠 레버 / 라쳇 |
| 부품 떼기 | asm.detach | 떼는 소리 + 치익 |
| 공장 조립 | asm.buzzer, asm.crane, asm.arm, asm.weld, asm.power, asm.wake, asm.stomp, asm.factory(반복) | 시작 부저, 크레인, 로봇팔, 용접, 동력 차오름, 눈 켜짐, 한 발 구르기, 공장 웅웅 |

- 소리 4겹 원칙: 닿는 순간 "쿵"(저음) → 바로 "철컥"(잠금) → 0.1초 뒤 "드르륵"(볼트) → 0.4초 뒤 "치익"(공기). 같은 부품을 여러 번 눌러도 질리지 않게 높이를 ±5~8% 흔든다.
- [윤호 2026-12-21] 부품을 바꾸는 동안에는 짧은 손맛만, "조립 완료"를 누르면(확정) 하체부터 하나씩 올리는 공장 조립 연출(약 5초, 장면을 끊어 클로즈업)을 매번 보여 준다. 반복은 건너뛰기 버튼으로 보완.
- 다음 후보: 등급별(4.5~5성) 조립 마무리 소리, 나라 세트별 완성 소리(나라 악기 겹치기).


## 14. 6단계: 체험판(2026-12-27)용 소리 (2026-12-22)

체험판 범위(기준 바디 + 대구경 포 + 회전식 다총열 소구경, 이족·캐터필러, 서울 도심, 전투 v0.3)에 필요한 소리 가운데 빠진 25개를 만들어 `sound-map.json`에 키로 연결했다. 이미 있던 소리(대구경 발사 shot.대구경·재장전 reload.대구경·큰 탄피 casing.대구경, 이족 걸음 step.이족, 캐터필러 track, 조립 철컥 asm.clamp)는 그대로 쓴다. 조리법 `tools/sound/build_kit6.py`.

| 필요 | sound-map 키 | 파일 |
|---|---|---|
| 회전식 소구경 총열 회전 시작 | rot.spinUp | rot_spin_up (녹음 + 모터 회전음 합성) |
| 연사(반복) | rot.fire.loop | rot_fire_loop, rot_fire_loop_2 |
| 짧은 연사 | rot.burst | rot_burst |
| 멈춤 | rot.spinDown | rot_spin_down |
| 탄피 쏟아짐 | casing.rotary.loop / casing.rotary.end | casing_shower_loop, casing_shower_end |
| 과열 / 식음 | rot.overheat / rot.cool | rot_overheat, rot_overheat_tick |
| 대구경 주퇴 복귀 | recoil.대구경 | hc_recoil_return |
| 후폭풍 | backblast | backblast |
| 패턴 예고 | tell | sig_tell |
| 머리가 패턴을 읽음 | forecast | sig_forecast (코드로 합성) |
| 카운터 성공 | counter | sig_counter |
| 경직 | stagger | sig_stagger |
| 궁극기 게이지 가득 | ult.full | ult_full |
| 서울 소품 파괴 | coverBroken.car / busStop / barrier / crate / drums | prop_car_crash, prop_bus_stop, prop_barrier_1/2, prop_crate_1/2, prop_drum_burst |
| 소품 맞음 | hit.cover.drums / hit.cover.car | prop_drum_hit |
| 부서진 차 경보 | prop.carAlarm (반복) | prop_car_alarm_loop |

v0.3 신호 키(tell, forecast, counter, stagger, backblast)는 battle-sim.js 이벤트 type과 이름이 같다.

## 15. 7단계: 체험판 첫인상과 새 화면 소리 (2026-12-22)

윤호 "첫인상이 구매로 이어진다". 화면 시안(`/mnt/project-files/design/slice-ui/UI-SPEC.md`)의 제목·타이밍 카운터·결과·보급 화면에 맞춰 소리 13개를 만들고, 체험판 음악 역할을 정했다. 조리법 `tools/sound/build_kit5.py`.

### 15-1. 음악 (SND.music 역할 → 파일)
| 역할 | 곡 | 쓰는 곳 |
|---|---|---|
| slice_title | title_epic_main_menu (후보 title_play_now) | 제목 화면 |
| slice_hangar | assembly_hero_preparing (후보 base_factory) | 격납고 조립 |
| slice_map | city_bleak_terminal | 작전 지도 |
| seoul_1 | ai_open_warfare | 서울 1판 순찰조(긴장 낮음) |
| seoul_2 | ai_savage_ambush | 서울 2판 중간보스(더 빠름) |
| seoul_3 | boss_metal9_opening → boss_metal9_loop | 서울 3판 보스(가장 셈) |
| slice_win | win_embers (5초, 한 번. 20장) | 승리 |
| slice_supply | after_embers (20장) | 보급 고르기 |
| slice_lose | base_cold_silence | 패배·진 이유 |

데모 묶음의 음악은 이제 소리 크기를 맞춰(EBU R128, -16 LUFS) 만든다. 곡마다 크기가 많이 달라(-24~-6 dB) 화면이 바뀔 때 갑자기 커지거나 작아지던 것을 막는다.

### 15-2. 효과음
| 화면 | 키 | 파일 | 언제 |
|---|---|---|---|
| 제목 | ui.start | ui_start | 출격 준비 버튼 |
| 타이밍 카운터 | counter.ring | counter_ring | 링이 좁혀 오기 시작(예고 0.6초). 파일 1.0초 지점이 PERFECT 순간 |
| | counter.perfect / counter.good | counter_perfect, counter_good | 판정 |
| | weak.chance | weak_chance | 약점 찬스 열림(0.4초 박동) |
| | weak.hit | weak_hit | WEAKPOINT HIT |
| | hitstop.heavy | hitstop_heavy | 히트스톱 순간의 쿵 |
| 보급 | supply.in / supply.hover / supply.pick / supply.reroll | supply_cards_in, supply_hover, supply_pick, supply_reroll | 카드 등장·올림·고름·다시 뽑기 |
| 패배 | defeat.hit | defeat_hit | 패배 글자가 뜰 때 |
| | reason.flip | reason_flip | 진 이유 카드 한 장마다 |

## 16. 체험판 소리 점검 (2026-12-22)

사람 귀 대신 도구로 확인: `node tools/sound/play_check.js 나올폴더 [--fast]`. 제목부터 판1 승리, 보급, 정찰, 판2 패배, 격납고까지 자동으로 돌려 재생 기록표(log.json)와 게임과 같은 음량·겹침의 소리 파일(mix.wav)을 만든다. 소리 연결을 바꾸면 다시 돌려 "준비 전 / 키 없음 / 겹침 제한"과 [찌그러짐]을 볼 것.

- `sound3.js` 마지막 단에 제한기를 둠(고치기 전에는 큰 타격이 겹칠 때 한계의 2.8배까지 커져 찌그러짐)
- 같은 키는 0.03초 안에 한 번만, 한 방에 겹치는 신호(weak·broken·counter·stagger·hitstop·explode·backblast)는 뒤에 온 것일수록 작게
- 자리가 없으면 0.35초 넘게 울린 같은 소리를 줄여 끄고 새 소리를 냄
- `SND.musicNext(역할)`: 한 번짜리 곡이 끝난 뒤 이어서. `SND.warm(키, 역할)`: 첫 클릭 전에 파일만 미리 받기
- 배정표의 `trim`: 같은 키에서 번갈아 나는 파일끼리 크기를 맞추는 배율(sound_map.py의 TRIM)
- 처음에 안 받는 키(nation, yokai, gacha, merge, crowd, amb, base, ai, tree)는 처음 부를 때 받으므로 첫 번째는 소리가 안 남. 화면에 연결할 때 `sound3.js`의 LATER에서 뺄 것(빠뜨리면 `checks.js`의 '화면이 부르는 소리'가 잡음)

## 17. 2탄 어둑시니 등장·격납고 장착 소리 (2026-12-23)

점검: `node tools/sound/play_check.js 폴더 --part=4`(장착) · `--part=5`(판3 등장). 크기는 재생 기록과 녹음 파일의 숫자로 맞췄고, 사람이 들어 본 확인은 따로 필요함.

- 등장 순서: 으르렁(음악은 1/4로) → 발소리 둘(둘째가 큼) → 천둥(포성 hc_fire_1 + 느린 폭발음) → 심장·조준음만 남는 고요 → 포효(가장 큼) + 천둥. 숫자는 `entry-cut.js`의 `BOARDS.titan`
- 등장 컷 소리는 기체가 화면 가운데이므로 좌우로 치우치지 않게 함
- 배정표의 `skip`: 파일 앞 조용한 부분을 건너뛰는 초(sound_map.py의 SKIP). 포효 2번은 앞이 0.75초 비어 있었음
- `SND.play`의 `dur`(이만큼 울리고 줄어듦), `SND.fade(키, 초)`(울리는 소리를 줄여 끔)
- 장착: 무기·관제 모듈에도 짧은 '쿵'을 깖(무거울수록 큼, `garage-feel.js`). 용접 불꽃과 떼는 소리는 거의 안 들려서 키움

## 18. 2탄 피탄·화학탄·지원 사격·궤도포 소리 (2026-12-23)

만들기 `python3 tools/sound/build_kit7.py`(새로 받은 원본 없음, 저장소의 CC0 효과음과 코드로 만든 소리). 점검 `node tools/sound/play_check.js 폴더 --part=6`(사건을 하나씩 넣는 소리 시험대, 2분 안). 모두 숫자로만 맞췄고 사람이 들어 본 확인은 따로 필요함.

| 키 | 언제 |
|---|---|
| hit.pen.대구경 / hit.bounce.대구경 | 포 관통(철판이 우그러짐) / 튕김(깡) |
| hit.pen.소구경 / hit.bounce.소구경 | 기관포 연사. 한 발 0.2~0.3초로 짧게 |
| hit.chem.acid / fire / emp / slow | 부식액 치이익 / 소이액 화악 / 전도 연무 파지직 / 점착액 철퍽. 0.7초 안에 잇달아 맞으면 둘째부터 작게 |
| shot.궤도포 | 어둑시니 궤도포(무기 이름으로 고름) |
| support.call / support.in | 지원 사격 알림의 무전과 먼 포성 / 떨어지기 1초 전 휘익 |

- 맞는 소리는 `assembly-3d.html`의 `hitSnd3` 한 곳에서만 냄. `hit-fx.js`·`ammo-fx.js`는 쿵과 남는 소리(불길, 감전, 부글거림)만 냄. 1탄은 예전 소리 그대로
- 화학 소리는 포보다 15dB 넘게 작아 거의 안 들렸음 → 4~7dB 차이로 올림
- 끊김: 소리는 전투 중 부담이 거의 없음(한 번 내는 데 약 0.24ms). 효과음 풀기는 넷씩 나눠 하고, 끝난 곡은 메모리에서 뺌

## 19. 근접 8종 소리 (2026-12-24, 윤호 지시문)

만들기 `python3 tools/sound/build_kit8.py`(새 원본 없음). 점검 `play_check.js 폴더 --part=7`(시험장에서 여덟 종을 차례로). 크기와 음색은 숫자로만 맞춤.

- 휘두름 `swing.<무기>`, 맞음 `hit.melee.<무기>`. 무기 이름과의 짝은 `assembly-3d.html`의 `MEL3`. 새 근접 무기는 여기에 한 줄 더하면 됨(없으면 옛 근접 공용 소리)
- 도검=높게 긁고 챙, 도끼=콱 쪼개짐, 철퇴=낮은 쿵, 플라즈마=치이익, 유압 창=텅 뚫고 압력 빠짐, 랜스=추진기 바람과 큰 충돌, 할버드=찌르기와 내려치기가 다름(이벤트의 halberd), 바디시=길게 가름
- 튕기면 챙, 방패가 막으면 텅을 겹치고 무기 소리는 작게
- 격납고: 양손 무기를 달면 `asm.lockTwo`(두 칸이 잠기는 철컥-철컥-쿵), 방패와 미는 한손 창이 함께면 `asm.pair`(한 벌로 맞물림). `garage-feel.js`의 `lock`을 격납고와 노획 화면이 부름
- 배경음 전환: 새 곡이 준비된 뒤에 옛 곡을 줄여 약 1초 반 겹쳐 넘어감. 같은 곡이면 끊지 않고 이어 감(로비와 격납고). 승리 팡파르는 첫 소리가 묻히지 않게 바로 냄

## 20. 전투가 끝난 뒤의 소리 (2026-12-25, 윤호 "승리했을 때 사운드가 너무 오락실 게임같아")

만들기 `python3 tools/sound/build_kit9.py`(악기 녹음은 Freesound CC0, 나머지는 코드). 점검 `play_check.js 폴더 --part=8`(시험장에서 이기고 지기). 크기와 음 높이는 숫자로만 맞췄고 사람이 들어 본 확인은 따로 필요함.

| 자리 | 예전 | 지금 |
|---|---|---|
| 이긴 순간 `end` | voice_winner (영어 "Winner!" 목소리) | win_settle: 강철이 낮게 울리고 기체가 김을 내뿜음 |
| 승리 곡 `win`·`slice_win` | win_victory_sting 8초 / win_brass_fanfare 12초 | win_embers 5초: 호른이 주제 동기 레-파-도를 불고 라로 내려앉음 |
| 보급 고르기 `slice_supply`·`result` | result_hero_joyful (신나는 신스 록) | after_embers 32초 반복: 낮은 현과 먼 호른, 드럼 없음 |
| 시험장 패배 `lose` | lose_hero_sadness 52초 | lose_embers 5초: 같은 선율이 라에 못 닿고 솔#에서 멈춤 |
| 라운드 시작 `round` | round_start_bell + voice_fight (권투 종, "Fight!") | round_arm + round_go: 동력이 차오르고 0.9초에 큰북·강철·낮은 금관. 되돌리기는 `assembly-3d.html`의 `RSND3`를 `'round.old'`로 |
| 보급 카드 고름 `supply.pick` | supply_pick (승인음 + 반짝) | supply_latch: 잠금쇠가 철컥 물림 |

- 충격은 미리 받아 두는 효과음(`end`), 선율은 음악(`win`)으로 나눔. 음악 파일이 조금 늦게 풀려도 이긴 순간의 울림은 제때 남
- 체험판 패배 화면(`defeat.hit` + `slice_lose`)은 이미 낮고 조용해서 그대로 둠
- 저음만으로 만들면 노트북·폰 스피커에서 안 들리므로, 150~1000Hz의 쇳소리와 금관을 함께 넣을 것

## 21. 배경 음악 다시 편곡 (2026-12-25, 방향은 총괄 안)

윤호가 승리 소리를 "너무 오락실 게임같아"라고 한 기준을 배경 음악에 그대로 적용함. 만들기 `python3 tools/sound/score/build.py [이름]` 다음 `python3 tools/sound/sound_map.py score_이름`. 크기·음 높이·박자는 숫자로만 확인했고 사람이 들어 본 확인은 따로 필요함.

**되돌리기**: `prototype/sound3.js`의 `MUSIC_SET`을 `'old'`로 바꾸거나 주소 끝에 `&bgm=old`. 예전 곡은 배정표의 `old`에 남아 있음.

| 장면(역할) | 예전 곡에서 걸린 점(잰 값) | 새 곡 |
|---|---|---|
| 제목 slice_title | 161 BPM으로 잡히는 빠른 신스, 1초에 4.2번 때림 | score_title 76 BPM. 차가운 도시 → 낮은 금관이 주제를 부름 → 기계가 틀리게 흉내 |
| 로비·격납고 slice_hangar | 신스 히어로풍, 앞선 음이 1173Hz로 높음 | score_hangar 80 BPM. 낮은 피아노와 첼로, 먼 쇠 두드리는 소리 |
| 작전 지도 slice_map | 앞부분이 -42 LUFS라 거의 안 들리다 -11까지 커짐 | score_map 64 BPM. 낮은 맥박과 먼 호른 |
| 잿빛 골목 seoul_1 | 161 BPM, 1초에 6.7번, 5kHz 위가 가장 많음(-12.5dB) | score_seoul1 96 BPM. 울림이 짧고 마름, 순찰대의 쇳소리 발걸음 |
| 끊어진 다리 seoul_2 | 장조, 밋밋하게 이어짐 | score_seoul2 84 BPM 셋잇단. 물결 같은 현, 먼 종, 첼로 선율 |
| 어둑시니의 밤 seoul_3 | 장조 메탈, 1초에 7.6번 | score_seoul3 104 BPM. 반음으로 부딪히는 낮은 덩어리, 합창, 끝에 저항군의 노래 |
| 진 이유 slice_lose | 거의 저음뿐이라 작은 스피커에서 안 들림 | score_lose 60 BPM. 느린 피아노와 첼로 |
| 시험장 battle / final·boss | 록·메탈 | score_seoul1 / score_seoul3. 시험장은 고른 전장의 곡이 나옴(`lab.js` pre의 music) |
| 이야기 story_open·bridge·end | 없음 | score_open 25초, score_bridge 8초, score_ending 41초 |

- 승리(win_embers)와 보급(after_embers)은 20장에서 이미 바꿔 그대로 둠
- 뺀 것: 신스 아르페지오·선율, 하이햇과 백비트 드럼, 삑삑거리는 신호음, 찌그러뜨린 기타, 라5까지 치솟는 트럼펫. 새 곡은 5kHz 위의 소리가 예전 곡보다 1~12dB 적음(패배 곡만 예외: 예전 곡이 거의 저음뿐이었음)
- 주제 선율(레-파-도, 시b-솔-라)은 그대로, 한 옥타브 낮춤. 기계(어둑시니)가 부르면 끝이 반음 어긋남(라→솔#)
- 크기: 전투·제목 -16, 로비·지도 -17, 패배 -17.5 LUFS. 반복 곡은 앞뒤를 돌려 붙인 채 크기를 맞추고, `score_` 곡은 배정표를 만들 때 다시 크기를 맞추지 않음(이음매가 튀지 않게)

## 22. 신호·화면 소리를 낮은 기계음으로 (2026-12-25, 윤호 "오락실 코인넣는듯한 사운드가 있는데", "총소리 포탄소리는 너무 좋은데")

만들기 `python3 tools/sound/build_kit10.py` 다음 `python3 tools/sound/sound_map.py`. 새로 받은 원본은 없음. 총·포·폭발·피격 소리는 그대로. 크기와 음색은 숫자로만 맞췄고 사람이 들어 본 확인은 따로 필요함.

**되돌리기**: `prototype/sound3.js`의 `SFX_SET`을 `'old'`로 바꾸거나 주소 끝에 `&sfx=old`. 예전 소리는 배정표 events의 `old`에 남아 있음.

윤호가 짚은 소리(20:24)는 **약점 원이 생길 때**: `weak.chance`(660·990Hz 박동 세 번), 붉은 치명 원이면 `ult.ready`("띠링")까지 겹쳤음(`aim-shot.js`). 치명 원은 이제 `weak.crit`(낮은 잠금쇠).

같은 계열로 함께 바꾼 `tell`: 사각파 988Hz → 1480Hz 두 음(전형적인 동전 소리의 짜임)이고, 자동으로 돌린 한 판에 6~7번 울림.

| 언제 | 키 | 예전 | 지금 |
|---|---|---|---|
| 상대가 큰 공격을 준비 | `tell` | 사각파 두 음 | sig_brace: 유압이 차고 관절이 두 번 잠김 |
| 우리 관제 모듈이 읽음 | `forecast` | 맑게 올라가는 세 음 | sig_read: 릴레이 둘, 낮은 웅 |
| 반격 테두리가 좁혀 옴 | `counter.ring` | 2400Hz 똑딱과 3520Hz 핑 | ring_ratchet: 빨라지는 래칫, 1.0초에 잠김 |
| 반격 성공 / 완벽 / 당함 | `counter.good` `.perfect` `counter` | 맑은 화음과 칼날 반짝 | parry_good / parry_perfect / parry_foe |
| 약점이 열림 | `weak.chance` | 660·990Hz 박동 | weak_throb: 낮은 고동 세 번 |
| 궁극기 준비 | `ult.full` `ult.ready` | 도미솔도 화음, 띠링 | ult_locked: 동력이 차고 탄창이 물림 |
| 궁극기 피해 숫자 | `dmg.count` | 점점 높아지는 딸깍 | count_ratchet: 낮은 드르륵 |
| 과열된 총열이 식음 | `rot.cool` | 2600Hz 삑 네 번 | barrel_cool: 쇠가 톡톡 |
| 이야기 장면의 기계 신호 | `ai.beep` | 전자 삑삑 | ai_relay: 낮은 릴레이 |
| 단추 누름 / 뗌 / 올림 | `ui.tap` `ui.release` `ui.hover` | 방패 막는 소리·레버·래칫을 1.5~1.7배 높게 | ui_tap / ui_rel / ui_tick (`ui-hit.js`) |
| 확인, 클릭, 창 열림, 지시, 안내 | `ui.confirm` `ui.click` `ui.open` `order` `ui.scan` `ui.notify` | 차임, 높은 딸깍, 위로 올라가는 쓸림 | ui_lock / ui_tap / ui_slide / ui_sweep |

- 새 신호음 기준: 음 높이가 또렷한 음을 두 개 이상 잇지 않음, 위로 올라가는 음을 쓰지 않음, 소리의 중심은 300~1000Hz
- 로비는 배정표를 거치지 않고 파일을 바로 틀므로 `lobby.js`의 `MECH`에서 이름을 바꿈

## 23. 피격 경보와 무전 치직음 (2026-12-25)

윤호 "무전음은 일단 소스만 만들어두고 경보만넣자". 만들기 `python3 tools/sound/build_kit11.py` 다음 `python3 tools/sound/sound_map.py`. 전부 코드로 만든 소리, 목소리 없음.

| 언제 | 키 | 소리 |
|---|---|---|
| 상대가 나를 겨눠 미사일 일제사격을 시작 | `alarm.lock` | alarm_lock: 낮고 거친 버저 세 번(172Hz, 0.34초) |
| 나에게 오는 지원 사격이 떨어지기 1.7초 전(그보다 빨리 오면 부르자마자) | `alarm.support` | alarm_support: 더 낮고 긴 버저 두 번(128Hz, 0.66초) |

- 22장 기준대로 같은 높이만 되풀이하고 위로 올라가지 않음. 경보 사이 최소 3초(`prototype/alarm-fx.js`의 `CFG`)
- 내가 쏜 것, 건물을 겨눈 것, 못 찾고 쏜 미사일에는 울리지 않음. 승패 계산은 안 건드림
- 시험장은 켜짐(시스템 탭 '피격 경보', 켤 때 두 소리를 한 번 들려줌. `&alarm=0`으로 끔). 3탄도 기본으로 켜짐(2026-12-26, `lab-in-trial.js`의 `alarm`). 끄기는 게임 안 '새 기능' 창이나 주소 `&off=alarm`
- 무전 치직음 `radio_static_1`(짧게) `radio_static_2`(두 번 끊김) `radio_drop`(끊김)은 `assets/sounds/sfx/`에 파일만 있음. 배정표에 없어 게임에서 나지 않음. 이을 자리는 부위 완파 순간
