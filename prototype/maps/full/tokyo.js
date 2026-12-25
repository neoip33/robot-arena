// 도쿄 목록(칸 순서는 docs/stages/0-cells.md 6장, 치수와 출처는 docs/TOKYO-FULL.md). 쓰는 법은 index.js 맨 위
export default [
  { slug: 'tokyo-odaiba', land: '오다이바', city: '도쿄', name: '오다이바 해변', weather: '아침', spots: [[-20, -2], [-5, 0], [10, -3], [27, -4]], load: () => import('./tokyo/odaiba.js') },
  { slug: 'tokyo-shiba', land: '시바', city: '도쿄', name: '시바 공원, 붉은 탑 아래', weather: '낮', spots: [[-20, 0], [-5, 7], [10, -3], [27, 2]], load: () => import('./tokyo/shiba.js') },
  { slug: 'tokyo-ginza', land: '긴자', city: '도쿄', name: '긴자 네거리', weather: '낮', spots: [[-20, 0], [-7, -4], [10, 0], [27, -4]], load: () => import('./tokyo/ginza.js') },
  { slug: 'tokyo-marunouchi', land: '마루노우치', city: '도쿄', name: '도쿄역 앞 광장', weather: '노을', spots: [[-20, 0], [-5, -1], [10, 0], [27, -12]], load: () => import('./tokyo/marunouchi.js') },
  { slug: 'tokyo-nihonbashi', land: '니혼바시', city: '도쿄', name: '니혼바시 물길', weather: '밤', spots: [[-20, 5], [-5, 0], [10, 0], [27, -4]], load: () => import('./tokyo/nihonbashi.js') },
  { slug: 'tokyo-dome', land: '도쿄돔1', city: '도쿄', name: '도쿄돔 (첫 정비소)', weather: '밤', spots: [[-20, -6], [-2, 0], [10, 10], [28, -11]], load: () => import('./tokyo/dome.js') },
  { slug: 'tokyo-akiba', land: '아키하바라', city: '도쿄', name: '아키하바라 간판 벽', weather: '밤', spots: [[-20, 0], [-5, 0], [10, 0], [27, -4]], load: () => import('./tokyo/akiba.js') },
  { slug: 'tokyo-sumida', land: '스미다', city: '도쿄', name: '아사쿠사 스미다강변', weather: '아침', spots: [[-20, -5], [-5, 0], [10, 0], [27, -4]], load: () => import('./tokyo/sumida.js') },
  { slug: 'tokyo-kabuki', land: '가부키초', city: '도쿄', name: '가부키초 붉은 문', weather: '밤비', spots: [[-20, 8], [-4, 0], [10, 8], [35, -4]], load: () => import('./tokyo/kabuki.js') },
  { slug: 'tokyo-shinjuku', land: '신주쿠', city: '도쿄', name: '신주쿠 서쪽 지하 광장', weather: '밤', spots: [[-20, 0], [-5, 4], [10, 0], [27, -4]], load: () => import('./tokyo/shinjuku.js') },
  { slug: 'tokyo-dome2', land: '도쿄돔2', city: '도쿄', name: '도쿄돔 (둘째 정비소)', weather: '아침', spots: [[-20, -6], [-2, 0], [10, 10], [32, -11]], load: () => import('./tokyo/dome2.js') },
  { slug: 'tokyo-shibuya', land: '시부야', city: '도쿄', name: '시부야 스크램블 교차로', weather: '밤', spots: [[-20, 0], [-5, 0], [10, 0], [27, -4]], load: () => import('./tokyo/shibuya.js') },
];
