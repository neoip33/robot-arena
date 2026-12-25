/* 탄종·부위 설명 한 벌(2탄). 격납고 카드와 전투 안내가 같은 이름·색·문구를 쓰게 맞춤. 전투 쪽 표(aim-shot.js window.AMMO_INFO)가 있으면 그것을 씀.
   효과의 근거는 battle-sim.js C.aim.ammo, aimGunFor(어느 무기가 쏘는지), C.headDead·C.move.bipedDrag(부서지면) */
export const AMMO_INFO = window.AMMO_INFO || {
  ap: { name: '철갑탄', col: '#4fdcff', good: '두꺼운 장갑을 뚫습니다' },
  he: { name: '고폭탄', col: '#ff9a40', good: '무기처럼 얇은 부위를 부숩니다' },
  acid: { name: '부식액', col: '#9dff3a', good: '장갑을 녹여 다음 탄이 뚫리게 합니다' },
  fire: { name: '소이액', col: '#ff6a40', good: '과열시켜 상대의 사격을 늦춥니다' },
  emp: { name: '전도 연무', col: '#b98cff', good: '관제 모듈을 잠시 마비시킵니다' },
  slow: { name: '점착액', col: '#e8d24a', good: '하체에 엉겨 붙어 이동을 늦춥니다' } };
export const PART_INFO = {
  body: { name: '바디', does: '는 기체의 본체입니다. 정면 장갑은 두껍고 옆과 뒤는 얇습니다', broke: '기체가 쓰러집니다' },
  legs: { name: '하체', does: '는 이동을 맡고 무기 무게를 버팁니다', broke: '느려집니다' },
  head: { name: '관제 모듈', does: '은 상대를 찾고 조준합니다', broke: '조준이 흐려집니다' },
  weapon: { name: '무기', does: '는 팔이나 등의 빛나는 자리에 답니다', broke: '그 무기를 쓸 수 없습니다' },
  shield: { name: '방패', does: '는 앞에서 오는 탄을 막습니다. 쏘지는 못합니다', broke: '탄을 막지 못합니다' } };
/** 평소에 저절로 쏘는 탄(무기 칸에서 고르는 것) */
export const BASE_INFO = { 철갑탄: '두꺼운 장갑을 뚫습니다. 비스듬히 맞으면 튕깁니다', 고폭탄: '얇은 부위를 잘 부숩니다. 두꺼운 장갑에는 약합니다', 초경심탄: '가까이에서 가장 깊이 뚫습니다. 멀어지면 약해집니다', 지연작약탄: '뚫고 들어가 폭발해 옆 부위까지 피해를 줍니다', 용해부식액: '장갑을 녹입니다. 녹은 장갑은 전투가 끝날 때까지 돌아오지 않습니다', 이중관통탄두: '방패를 뚫고 뒤쪽 부위까지 맞힙니다' };
/** 무기 종류가 약점 원을 눌렀을 때 쏠 수 있는 탄 */
export const aimOf = family => family === '화학' ? ['acid', 'fire', 'emp', 'slow'] : ['소구경', '대구경', '미사일'].includes(family) ? ['ap', 'he'] : [];   // 2026-12-23 윤호 "특수탄은 무기 칸에 하나라도 넣어라"
/** 새 탄이 처음 나오는 판 */
export const AMMO_FROM = {};   // 2026-12-23부터 판마다 여는 탄 없음(달린 무기가 정함)
