// 부산 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'busan-gwangan', land: '광안리', city: '부산', name: '광안리 해변', weather: '아침', spots: [[-22, -22], [18, -38], [-8, 4], [30, 6]], load: () => import('./busan-gwangan.js') },
  { slug: 'busan-haeundae', land: '해운대', city: '부산', name: '해운대 해변과 엘시티', weather: '낮', spots: [[8, -20], [26, 24], [-6, 18], [40, -20]], load: () => import('./busan-haeundae.js') },
  { slug: 'busan-cinema', land: '영화의전당', city: '부산', name: '영화의전당 지붕 아래', weather: '밤', spots: [[-14, -22], [30, -4], [-34, 4], [18, 14]], load: () => import('./busan-cinema.js') },
  { slug: 'busan-port', land: '감만', city: '부산', name: '감만 부두', weather: '노을', spots: [[-20, 6], [6, -14], [-46, 0], [4, 14]], load: () => import('./busan-port.js') },
  { slug: 'busan-marine', land: '마린시티', city: '부산', name: '마린시티 해안도로', weather: '밤', spots: [[-34, -10], [-44, 18], [-28, 14], [-46, -46]], load: () => import('./busan-marine.js') },
];
