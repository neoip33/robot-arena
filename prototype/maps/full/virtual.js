// 가상 장소(강철 돔, 결승 인공섬) 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'dome', land: '강철돔', city: '강철 돔', name: '마루의 무대', weather: '밤비', load: () => import('./virtual/dome.js') },
  { slug: 'island', land: '정돈섬', city: '결승 인공섬', name: '중앙 정돈 구역', weather: '노을', load: () => import('./virtual/island.js') },
];
