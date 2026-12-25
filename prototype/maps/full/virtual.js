// 가상 장소(강철 돔, 결승 인공섬, 오프닝 지하 경기장) 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'dome', land: '강철돔', city: '강철 돔', name: '마루의 무대', weather: '밤비', load: () => import('./virtual/dome.js') },
  { slug: 'island', land: '정돈섬', city: '결승 인공섬', name: '중앙 정돈 구역', weather: '노을', load: () => import('./virtual/island.js') },
  { slug: 'basement', land: '지하장', city: '오프닝', name: '고물상 지하 경기장', weather: '밤비', load: () => import('./virtual/basement.js') },
];
