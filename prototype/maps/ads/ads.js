// 전장 간판·전광판에 걸리는 광고를 정하는 한 곳. 여기만 고치면 3탄 전장(과 시험장)의 간판이 모두 바뀜.
//
// 광고 하나 바꾸기
//   1) 그림이 있으면 이 폴더(prototype/maps/ads/)에 넣고 img 에 파일 이름을 적음. 칸 모양에 맞춘 크기:
//        wide  448×132 (가로 간판)   tall  128×448 (세로 간판)   board 512×288 (벽 광고판·전광판)
//      없는 칸은 name·bg·fg 로 글자 간판을 그려서 채움. 그림을 못 읽어도 글자 간판으로 대신함
//   2) 그림이 없으면 name(간판 글자), sub(큰 판의 작은 글자), bg·fg(바탕·글자 색), mark(그림 표시)만 고침
//   weight: 자주 걸리는 정도(기본 1, 0 이면 안 걸림)
// 광고 끄기: on 을 false 로. 간판에는 '식당·약국' 같은 일반 낱말만 남고 큰 광고판은 사라짐
//
// 아래 이름은 모두 지어낸 것(2026-12-25 웹 검색에서 같은 이름의 가게·상표를 못 찾음). 출시 전 상표 검색으로 다시 확인.
// 실제 광고를 받을 때: 불법·선정 광고는 싣지 않고, 개인정보처리방침 링크를 챙길 것(CLAUDE.md 1장, 스팀판은 유료 광고 금지).
export const ADS = {
  on: true,
  brands: [
    { id: 'gukbap', name: '모루골 국밥', tall: '모루골', sub: '새벽 네 시에도 끓습니다', bg: '#7a1f16', fg: '#ffe9c4', mark: 'bowl' },
    { id: 'hardware', name: '쇠박새 철물', tall: '쇠박새', sub: '못 하나도 배달', bg: '#1d3f66', fg: '#f3f0e4', mark: 'nut' },
    { id: 'coffee', name: '늦달 커피', tall: '늦달커피', sub: '밤을 위한 진한 한 잔', bg: '#33231a', fg: '#f2c98a', mark: 'moon' },
    { id: 'pharmacy', name: '새벽숨 약국', tall: '새벽숨', sub: '연중무휴', bg: '#eef1ea', fg: '#17714a', mark: 'plus' },
    { id: 'karaoke', name: '메아리골 노래방', tall: '메아리골', sub: '한 곡 더 부르고 가세요', bg: '#4a1a5c', fg: '#ff9ae0', mark: 'note' },
    { id: 'pcroom', name: '별재 PC방', tall: '별재PC', sub: '좌석 212 · 라면 무료', bg: '#101c3c', fg: '#6fe3ff', mark: 'star' },
    { id: 'garage', name: '쇠모루 정비소', tall: '쇠모루', sub: '바퀴부터 다리까지', bg: '#e0a11c', fg: '#20180c', mark: 'nut' },
    { id: 'laundry', name: '굽은솔 세탁', tall: '굽은솔', sub: '맡기면 하루', bg: '#dfe9ee', fg: '#1b5f86', mark: 'drop' },
    { id: 'ramen', name: '매운바람 라면', tall: '매운바람', sub: '눈물 나게 맵다', bg: '#c5281a', fg: '#fff0d0', mark: 'flame' },
    { id: 'shipping', name: '먹고래 해운', tall: '먹고래', sub: '서울에서 노르웨이까지', bg: '#0d4f5c', fg: '#e6f6f2', mark: 'wave' },
    { id: 'milk', name: '둥근숲 우유', tall: '둥근숲', sub: '아침마다 문 앞에', bg: '#f4efdf', fg: '#2b6a3c', mark: 'leaf' },
    // 서울역 전장(place-station.js)이 이름으로 골라 거는 것(시안의 전광판). 다른 전장에도 똑같이 걸림
    { id: 'dokkaebi', name: '도깨비 라면', tall: '도깨비라면', sub: '한밤에도 끓는다', bg: '#d8441a', fg: '#fff4e0', mark: 'bowl' },
    { id: 'kkachi', name: '까치발통신', tall: '까치발통신', sub: '어디서나 이어집니다', bg: '#1748b0', fg: '#f2f6ff', mark: 'wave' },
    { id: 'yeoubi', name: '여우비 우산', tall: '여우비우산', sub: '비가 와도 괜찮아', bg: '#1f7a52', fg: '#f4f6ee', mark: 'drop' },
    { id: 'bandit', name: '반딧불 배달', tall: '반딧불배달', sub: '늦은 밤도 달려갑니다', bg: '#f0c21c', fg: '#20180c', mark: 'star' },
    { id: 'horong', name: '호롱불노래방', tall: '호롱불노래방', sub: '새벽까지 엽니다', bg: '#e6ecf8', fg: '#1c3f9a', mark: 'note' },
  ],
  // 걸리는 양(0~1): wide 1층 가로 간판, tall 모서리 세로 간판, board 벽 광고판, led 켜진 전광판(5층 넘는 건물 벽)
  amount: { wide: .8, tall: .62, board: .55, led: .4 },
};
