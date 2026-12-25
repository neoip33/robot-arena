// 베르겐 목록(이야기 순서). 쓰는 법은 index.js 맨 위
export default [
  { slug: 'bergen-ulriken', land: '울리켄', city: '베르겐', name: '울리켄 산꼭대기 송신탑', weather: '낮', spots: [[-10, 22], [24, 6], [-28, -4], [4, -14]], load: () => import('./bergen/ulriken.js') },
  { slug: 'bergen-puddefjord', land: '푸데피오르', city: '베르겐', name: '푸데피오르 다리 밑 물가', weather: '낮', spots: [[-10, 32], [30, 16], [-42, -10], [4, -30]], load: () => import('./bergen/puddefjord.js') },
  { slug: 'bergen-sandvik', land: '산비켄', city: '베르겐', name: '산비켄 나무 창고 부두', weather: '밤비', spots: [[-8, 28], [28, 4], [-34, -16], [18, -20]], load: () => import('./bergen/sandvik.js') },
  { slug: 'bergen-nordnes', land: '노르네스', city: '베르겐', name: '노르네스 흰 집 골목', weather: '낮', spots: [[0, 30], [24, 14], [-24, -18], [4, -34]], load: () => import('./bergen/nordnes.js') },
  { slug: 'bergen-torgal', land: '토르알멘닝겐', city: '베르겐', name: '토르알멘닝겐 광장', weather: '낮', spots: [[-10, 26], [28, 8], [-28, -8], [6, -22]], load: () => import('./bergen/torgal.js') },
  { slug: 'bergen-brann', land: '브란1', city: '베르겐', name: '브란 경기장 (첫 정비소)', weather: '노을', spots: [[-8, 18], [26, 14], [-28, -14], [6, -16]], load: () => import('./bergen/brann.js') },
  { slug: 'bergen-torggaten', land: '베스트레토르가텐', city: '베르겐', name: '요한 교회 언덕길', weather: '밤비', spots: [[-2, 34], [12, 18], [-10, -20], [6, -26]], load: () => import('./bergen/torggaten.js') },
  { slug: 'bergen-lungegard', land: '룽에고르', city: '베르겐', name: '룽에고르 호수와 음악당', weather: '낮', spots: [[-6, 26], [30, 8], [-28, -8], [4, -26]], load: () => import('./bergen/lungegard.js') },
  { slug: 'bergen-floibanen', land: '플뢰이바넨', city: '베르겐', name: '멈춘 산악열차 플뢰이바넨', weather: '낮', spots: [[-2, 26], [24, 4], [-22, -4], [2, -26]], load: () => import('./bergen/floibanen.js') },
  { slug: 'bergen-torget', land: '토르게트', city: '베르겐', name: '비어 있는 어시장 토르게트', weather: '밤비', spots: [[-2, 26], [28, 4], [-26, -24], [4, -32]], load: () => import('./bergen/torget.js') },
  { slug: 'bergen-brann2', land: '브란2', city: '베르겐', name: '브란 경기장 (둘째 정비소)', weather: '밤비', spots: [[-8, 18], [26, 14], [-28, -14], [6, -16]], load: () => import('./bergen/brann2.js') },
  { slug: 'bergen-vagen', land: '보겐', city: '베르겐', name: '브뤼겐 앞 보겐 항구', weather: '밤비', spots: [[-6, 26], [30, 6], [-32, -10], [4, -26]], load: () => import('./bergen/vagen.js') },
];
