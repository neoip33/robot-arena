/* 탄종·부위 설명 한 벌(2탄). 격납고 카드와 전투 안내가 같은 이름·색·문구를 쓰게 맞춤. 전투 쪽 표(aim-shot.js window.AMMO_INFO)가 있으면 그것을 씀.
   효과의 근거는 battle-sim.js C.aim.ammo, aimGunFor(어느 무기가 쏘는지), C.headDead·C.move.bipedDrag(부서지면) */
export const AMMO_INFO = window.AMMO_INFO || {
  ap: { name: '철갑탄', col: '#4fdcff', good: '두꺼운 장갑을 뚫어요' },
  he: { name: '고폭탄', col: '#ff9a40', good: '무기처럼 얇은 부위를 부숴요' },
  acid: { name: '부식액', col: '#9dff3a', good: '장갑을 녹여 다음 탄이 뚫려요' },
  fire: { name: '소이액', col: '#ff6a40', good: '불을 붙여 상대가 느리게 쏴요' },
  emp: { name: '전도 연무', col: '#b98cff', good: '관제 모듈을 잠깐 마비시켜요' },
  slow: { name: '점착액', col: '#e8d24a', good: '다리에 엉겨 붙어 느려져요' } };
export const PART_INFO = {
  body: { name: '바디', does: '버티는 힘이에요. 정면은 두껍고 옆과 뒤는 얇아요', broke: '쓰러져요' },
  legs: { name: '하체', does: '움직이고 무기 무게를 버텨요', broke: '느려져요' },
  head: { name: '관제 모듈', does: '상대를 먼저 찾고 조준해요', broke: '조준이 흐려져요' },
  weapon: { name: '무기', does: '팔·등의 빛나는 자리에 달아요', broke: '그 무기는 못 쏴요' },
  shield: { name: '방패', does: '앞에서 오는 탄을 막아요. 쏘지는 못해요', broke: '못 막아요' } };
/** 평소에 저절로 쏘는 탄(무기 칸에서 고르는 것) */
export const BASE_INFO = { 철갑탄: '두꺼운 장갑을 뚫어요. 비스듬히 맞으면 튕겨요', 고폭탄: '얇은 부위를 잘 부숴요. 두꺼운 장갑에는 약해요', 초경심탄: '붙으면 가장 깊이 뚫고, 멀면 약해져요', 지연작약탄: '뚫고 들어가 터져서 옆 부위까지 다쳐요', 용해부식액: '녹인 장갑이 경기가 끝날 때까지 돌아오지 않아요', 이중관통탄두: '방패를 뚫고 뒤쪽 부위를 맞혀요' };
/** 무기 종류가 약점 원을 눌렀을 때 쏠 수 있는 탄 */
export const aimOf = family => family === '화학' ? ['acid', 'fire', 'emp', 'slow'] : ['소구경', '대구경', '미사일'].includes(family) ? ['ap', 'he'] : [];   // 2026-12-23 윤호 "특수탄은 무기 칸에 하나라도 넣어라"
/** 새 탄이 처음 나오는 판 */
export const AMMO_FROM = {};   // 2026-12-23부터 판마다 여는 탄 없음(달린 무기가 정함)
