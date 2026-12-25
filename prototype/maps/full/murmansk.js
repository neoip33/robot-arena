// 무르만스크 목록. 쓰는 법은 index.js 맨 위. 이야기 순서대로(docs/stages/3-murmansk.md)
export default [
  { slug: 'murmansk-station', land: '첫눈승강장', city: '무르만스크', name: '첫눈 승강장', weather: '노을', load: () => import('./murmansk/station.js') },
  { slug: 'murmansk-square', land: '얼어붙은네거리', city: '무르만스크', name: '얼어붙은 네거리', weather: '노을', load: () => import('./murmansk/square.js') },
  { slug: 'murmansk-estate', land: '오로라아파트', city: '무르만스크', name: '오로라 아파트', weather: '노을', load: () => import('./murmansk/estate.js') },
  { slug: 'murmansk-lake', land: '얼음위', city: '무르만스크', name: '얼음 위', weather: '노을', load: () => import('./murmansk/lake.js') },
];
