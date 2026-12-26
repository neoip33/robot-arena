// 서울 나머지 전장 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'seoul-gwanghwa', land: '광화문', city: '서울', name: '광화문 세종대로', weather: '낮', spots: [[-6, -8], [18, -30], [-28, 12], [14, 26]], load: () => import('./seoul-gwanghwa.js') },
  { slug: 'seoul-dongdaemun', land: '동대문', city: '서울', name: '동대문 꺼진 시장', weather: '밤', spots: [[-24, -4], [26, -40], [-32, 34], [30, 14]], load: () => import('./seoul-dongdaemun.js') },
  { slug: 'seoul-gangnam', land: '강남대로', city: '서울', name: '강남대로', weather: '아침', spots: [[-8, 2], [3, 0], [0, -14], [26, -22]], load: () => import('./seoul-gangnam.js') },
  { slug: 'seoul-jamsil', land: '석촌호수', city: '서울', name: '잠실 석촌호수', weather: '낮', spots: [[-30, 2], [20, -46], [14, 40], [38, 2]], load: () => import('./seoul-jamsil.js') },
  { slug: 'seoul-ballpark', land: '잠실야구장1', city: '서울', name: '잠실야구장 (첫 정비소)', weather: '노을', spots: [[-6, -22], [2, -4], [-30, 0], [30, 2]], load: () => import('./seoul-ballpark.js') },
  { slug: 'seoul-ballpark2', land: '잠실야구장2', city: '서울', name: '잠실야구장 (둘째 정비소)', weather: '밤비', spots: [[-6, -22], [2, -4], [-30, 0], [30, 2]], load: () => import('./seoul-ballpark2.js') },
  { slug: 'seoul-banpo', land: '한강', city: '서울', name: '한강 반포', weather: '노을', spots: [[-6, -8], [12, 14], [-34, 42], [25, 13]], load: () => import('./seoul-banpo.js') },
  { slug: 'seoul-yeouido', land: '여의도', city: '서울', name: '여의도 여의대로', weather: '밤', spots: [[-10, 28], [14, -12], [-42, 4], [34, 18]], load: () => import('./seoul-yeouido.js') },
  { slug: 'seoul-namsan', land: '남산', city: '서울', name: '남산 비탈', weather: '아침', spots: [[-34, 34], [0, 0], [26, 32], [30, -20]], load: () => import('./seoul-namsan.js') },
  { slug: 'seoul-broadcast', land: '방송국거리', city: '서울', name: '방송국 거리', weather: '밤', spots: [[-2, 16], [16, -4], [-34, 44], [24, 44]], load: () => import('./seoul-broadcast.js') },
  { slug: 'seoul-jonggak', land: '종각', city: '서울', name: '종각 네거리', weather: '노을', spots: [[-30, 22], [-4, -16], [8, 22], [-52, 14]], load: () => import('./seoul-jonggak.js') },
];
