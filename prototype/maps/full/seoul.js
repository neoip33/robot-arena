// 서울 나머지 전장 목록. 쓰는 법은 index.js 맨 위
export default [
  { slug: 'seoul-gwanghwa', land: '광화문', city: '서울', name: '광화문 세종대로', weather: '낮', spots: [[-6, -8], [18, -30], [-28, 12], [14, 26]], load: () => import('./seoul-gwanghwa.js') },
  { slug: 'seoul-dongdaemun', land: '동대문', city: '서울', name: '동대문', weather: '밤', load: () => import('./seoul-dongdaemun.js') },
  { slug: 'seoul-gangnam', land: '강남대로', city: '서울', name: '강남대로', weather: '아침', load: () => import('./seoul-gangnam.js') },
  { slug: 'seoul-jamsil', land: '석촌호수', city: '서울', name: '잠실 석촌호수', weather: '낮', load: () => import('./seoul-jamsil.js') },
  { slug: 'seoul-ballpark', land: '잠실야구장1', city: '서울', name: '잠실야구장 (첫 정비소)', weather: '노을', load: () => import('./seoul-ballpark.js') },
  { slug: 'seoul-ballpark2', land: '잠실야구장2', city: '서울', name: '잠실야구장 (둘째 정비소)', weather: '밤비', load: () => import('./seoul-ballpark2.js') },
  { slug: 'seoul-banpo', land: '한강', city: '서울', name: '한강 반포', weather: '노을', load: () => import('./seoul-banpo.js') },
  { slug: 'seoul-yeouido', land: '여의도', city: '서울', name: '여의도 여의대로', weather: '밤', load: () => import('./seoul-yeouido.js') },
  { slug: 'seoul-namsan', land: '남산', city: '서울', name: '남산 비탈', weather: '아침', load: () => import('./seoul-namsan.js') },
];
