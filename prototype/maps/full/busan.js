// 부산 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'busan-gwangan', land: '광안리', city: '부산', name: '광안리 해변', weather: '아침', spots: [[-22, -22], [18, -38], [-8, 4], [30, 6]], load: () => import('./busan-gwangan.js') },
  { slug: 'busan-haeundae', land: '해운대', city: '부산', name: '해운대 해변과 엘시티', weather: '낮', spots: [[8, -20], [26, 24], [-6, 18], [40, -20]], load: () => import('./busan-haeundae.js') },
  { slug: 'busan-cinema', land: '영화의전당', city: '부산', name: '영화의전당 지붕 아래', weather: '밤', spots: [[-14, -22], [30, -4], [-34, 4], [18, 14]], load: () => import('./busan-cinema.js') },
  { slug: 'busan-port', land: '감만', city: '부산', name: '감만 부두', weather: '노을', spots: [[-20, 6], [6, -14], [-46, 0], [4, 14]], load: () => import('./busan-port.js') },
  { slug: 'busan-marine', land: '마린시티', city: '부산', name: '마린시티 해안도로', weather: '밤', spots: [[-34, -10], [-44, 18], [-28, 14], [-46, -46]], load: () => import('./busan-marine.js') },
  { slug: 'busan-choryang', land: '초량', city: '부산', name: '초량 산복도로', weather: '아침', spots: [[-1, -6], [2, 36], [-30, 40], [34, -20]], load: () => import('./busan-choryang.js') },
  { slug: 'busan-gamcheon', land: '감천', city: '부산', name: '감천문화마을', weather: '낮', spots: [[-6, 2], [2, 44], [36, 14], [-32, -18]], load: () => import('./busan-gamcheon.js') },
  { slug: 'busan-jagalchi', land: '영도대교', city: '부산', name: '자갈치와 영도대교', weather: '노을', spots: [[-20, 0], [0, 44], [30, -10], [-26, 26]], load: () => import('./busan-jagalchi.js') },
];
