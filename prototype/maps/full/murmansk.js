// 무르만스크 목록. 쓰는 법은 index.js 맨 위. 이야기 순서대로(docs/stages/3-murmansk.md), 맨 끝 둘은 정비소
export default [
  { slug: 'murmansk-station', land: '첫눈승강장', city: '무르만스크', name: '첫눈 승강장', weather: '노을', load: () => import('./murmansk/station.js') },
  { slug: 'murmansk-square', land: '얼어붙은네거리', city: '무르만스크', name: '얼어붙은 네거리', weather: '노을', load: () => import('./murmansk/square.js') },
  { slug: 'murmansk-estate', land: '오로라아파트', city: '무르만스크', name: '오로라 아파트', weather: '노을', load: () => import('./murmansk/estate.js') },
  { slug: 'murmansk-lake', land: '얼음위', city: '무르만스크', name: '얼음 위', weather: '노을', load: () => import('./murmansk/lake.js') },
  { slug: 'murmansk-coal', land: '석탄부두', city: '무르만스크', name: '골리앗 하역기', weather: '노을', load: () => import('./murmansk/coal.js') },
  { slug: 'murmansk-bridge', land: '바람의다리', city: '무르만스크', name: '바람의 다리', weather: '노을', load: () => import('./murmansk/bridge.js') },
  { slug: 'murmansk-yard', land: '쇄빙조부두', city: '무르만스크', name: '쇄빙조', weather: '노을', load: () => import('./murmansk/yard.js') },
  { slug: 'murmansk-wreck', land: '배들의무덤', city: '무르만스크', name: '배들의 무덤', weather: '노을', load: () => import('./murmansk/wreck.js') },
  { slug: 'murmansk-avenue', land: '배급거리', city: '무르만스크', name: '배급 거리', weather: '노을', load: () => import('./murmansk/avenue.js') },
  { slug: 'murmansk-pier', land: '세개의불', city: '무르만스크', name: '세 개의 불', weather: '노을', load: () => import('./murmansk/pier.js') },
  { slug: 'murmansk-stadium', land: '중앙경기장', city: '무르만스크', name: '시내 중앙 경기장', weather: '노을', load: () => import('./murmansk/stadium.js') },
  { slug: 'murmansk-stadium-2', land: '중앙경기장둘', city: '무르만스크', name: '시내 중앙 경기장 (나빠진 뒤)', weather: '노을', load: () => import('./murmansk/stadium.js').then(m => ({ default: m.worse })) },
];
