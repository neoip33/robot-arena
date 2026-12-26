/* 전투 시험장 (2026-12-24 윤호 "연습사격 같은 개발당시 바로 확인가능한 엔진"). 주소 prototype/lab.html
   게임과 같은 계산(battle-sim.js)·같은 3D 화면(RA.open3D)을 그대로 쓰고, 고르는 판과 조절 도구만 얹음. 쓰는 법·단추 더하는 법은 docs/LAB.md
   저장된 팀은 읽지도 쓰지도 않음(열 때마다 같은 기본값) */
import { buildTag } from './build-tag.js';
import { newKey, keyTally, keyLine, keyHTML, putReport, KEY_CSS } from './win-key.js';
import { TWO_HAND } from './garage-guide.js';
import { startPilot } from './pilot.js';
import { setupLook } from './lab-look.js';
import { installSea, seaView } from './sea-vars.js';
import { STAGE } from './stage-text.js';
import { ELEM, startInfuse } from './infuse-fx.js';
import './melee-skill.js'; import './melee-skill-fx.js';   // 근접 무기 기술(돌진·깊게·흔들기)

const LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', SB = '로리카 바디', TB = '모아이 바디', HA = '중장갑 헤드', HL = '정찰 헤드', HV = '내장형 코어 바이저',
  SC = '컬버린 대구경 포', SM = '다총열 기관포', SR = '4연장 미사일', SH = '팔 방패', VIPER = '바이퍼 화학 분사기', MACE = '공성 철퇴', HB = '유압 브레이커', AB = '알바트로스 바디', LA = '랜스', HD = '할버드', BR = '바디시';
const PRESETS = [   // [이름, 하체, 바디, 관제 모듈, ...무기]
  ['이족 철퇴+총', LB, SB, HA, MACE, SM],
  ['이족 총+방패', LB, SB, HA, SM, SH],
  ['4족 저격', LQ, SB, HL, SC],
  ['캐터필러 화력', LT, SB, HA, SC, SC, SM, SM],
  ['브레이커', LB, SB, HA, HB, SM],
  ['캐터필러+모아이 무기 6', LT, TB, HA, SC, SC, SC, SM, SM, SM],
  ['양팔 방패+대구경 2 (캐터필러)', LT, SB, HA, SH, SH, SC, SC],
  ['양팔 방패+대구경 2 (이족)', LB, SB, HA, SH, SH, SC, SC],
  ['스텔스 몸', LB, AB, HL, SC],
  ['스텔스 창', LB, AB, HA, HB, SM],
  ['정찰 저격', LB, SB, HL, SC, SM],
  ['할버드', LB, SB, HA, HD, SM],
  ['랜스', LB, SB, HA, LA, SM],
  ['바디시', LB, SB, HA, BR, SM],
  ['도검', LB, SB, HA, '도검', SM],
  ['도끼', LB, SB, HA, '도끼', SM],
  ['철퇴(장갑 파괴)+방패', LB, SB, HA, '공성 철퇴(장갑 파괴)', SH],
];

/* 정식판 부품으로 짠 등급별 조립. 1~19번 = 0.5~3성(models/full/full.json) 108종, 20~36번 = 3.5~5성(high.json) 78종이 모두 나옴 */
const KITS = [
  [.5, '피스톤', '모노코크 바디', '코요테', '철퇴', '방패 (0.5성)', '니들'], [.5, '하이에나', '케찰 바디', '자이로', '스파크', '플레어', '클러스터'], [.5, '만리', '토치카 바디', '투견', '투석구', '산성비', '아이스픽'],
  [1, '랩터', '허니콤 바디', '사냥개', '케페시', '방패 (1성)', '석궁'], [1, '멧돼지', '두정갑 바디', '바바야가', '쿨롱', '불화살', '스웜'], [1, '드라카르', '벙커 바디', '스캐빈저', '투석기', '독침', '얼음송곳'],
  [1.5, '사마귀', '툰드라 바디', '포수', '바이킹 도끼', '방패 (1.5성)', '연노'], [1.5, '켄타우로스', '칼새 바디', '도깨비', '패러데이', '인페르노', '화차'], [1.5, '토크', '용광로 바디', '파수꾼', '불랑기포', '맹독', '켈빈'],
  [2, '치타', '사슬갑옷 바디', '아르주나', '카타나', '방패 (2성)', '머스킷'], [2, '스카라브', '에어포일 바디', '콰우틀리', '전기뱀장어', '화룡', '파라볼라'], [2, '눈사태', '현무 바디', '브레이커', '컬버린', '바이퍼', '눈보라'],
  [2.5, '닌자', '로리카', '쿠노이치', '무라마사', '방패 (2.5성)', '로빈 후드'], [2.5, '페가수스', '콘도르 바디', '코사크', '뇌신', '도깨비불', '이카로스'], [2.5, '아르마딜로', '앙코르 바디', '청룡', '헤라클레스', '불가사리', '설녀'],
  [3, '늑대', '오요로이 바디', '주몽', '할버드 (3성)', '편전'], [3, '백호', '알바트로스', '아난시', '벼락', '그리스의 불', '매사냥'], [3, '거북선', '모아이', '텐구', '박격포', '독화살', '빙산'],
  [3, '늑대', '오요로이 바디', '주몽', '편전', '방패 (3성)'],
  [3.5, '두루미', '브리간딘 바디', '스파르타쿠스', '장팔사모', '스쿠툼', '신기전', '살라만더'], [3.5, '버팔로', '해동청 바디', '제갈', '유성우', '블랙맘바', '타이판'], [3.5, '매머드', '피라미드 바디', '판초 비야', '주작 포', '왕거미', '신기전'], [3.5, '두루미', '브리간딘 바디', '제갈', '방천화극', '신기전'],
  [4, '이다텐', '이지스 바디', '베르세르크', '파라슈', '파비스', '리볼버', '만드라고라'], [4, '만티코어', '천마 바디', '다이달로스', '용오름', '짐새', '바실리스크'], [4, '불곰', '판옥선 바디', '아누비스', '천자총통', '전갈', '리볼버'], [4, '이다텐', '이지스 바디', '다이달로스', '청룡언월도', '리볼버'], [4, '이다텐', '이지스 바디', '베르세르크', '분쇄기', '전갈'],
  [4.5, '재규어', '자금성 바디', '스핑크스', '묠니르', '테스투도', '개틀링', '아포피스'], [4.5, '그리핀', '발키리 바디', '윌리엄 텔', '아수라', '운석', '니드호그'], [4.5, '골렘', '트롤 바디', '홍길동', '차르 포', '요르문간드', '히드라'],
  [5, '축지', '콜로세움 바디', '스사노오', '', '바즈라', '루시퍼 포'], [5, '슬레이프니르', '봉황 바디', '아르테미스', '루시퍼 포', '루시퍼 포'], [5, '베헤모스', '장성 바디', '오디세우스', '루시퍼 포', '벨제붑', '구미호', '삼족오'], [5, '축지', '콜로세움 바디', '오디세우스', '궁니르', '제우스', '염라'], [5, '슬레이프니르', '콜로세움 바디', '스사노오', '타나토스', '구미호', '메두사'],
];
const kitName = k => `${k[0]}성 · ${k[1]} + ${k[2]} · ${k[4]}`;

/* ── 켜고 끄기·조절 막대 목록. 새 시스템은 LAB.addToggle / LAB.addSlider 한 줄로 더함(docs/LAB.md) ──
   ready(env)가 false면 아직 게임에 없는 것: 흐리게 두고 못 누름 */
const TOGGLES = [], SLIDERS = [];
const CHEM = [['', '보통(기본값)'], ['acid', '부식액'], ['fire', '소이액'], ['emp', '전도 연무']];
const INF = !/[?&]inf=0/.test(location.search);   // 무기에 붙이는 속성 장치(윤호 12-26, docs/ELEMENTS.md). &inf=0이면 예전처럼 화학 무기 하나가 네 탄을 약점 원에서 고름
const addToggle = t => TOGGLES.push(t), addSlider = s => SLIDERS.push(s);
const C = e => e.SIM.C;
let pilot = null;   // 직접 조종(pilot.js)

/* 스테이지마다 다른 상대(foe-kits.js, docs/STAGE-RIVALS.md). 주소 &rival=shield|sniper|night */
const RIVALS = [['', '없음'], ['sniper', '엄폐 저격형 · 잿빛 골목'], ['shield', '정면 방패형 · 끊어진 다리'], ['night', '어둑시니 · 어둑시니의 밤']], RIVAL = {   // [이름표, 부품 조립, 장갑, 전장]
  shield: { kit: 'bulwark', rig: ['정면 방패형', LT, SB, HA, SH, SH, SC, SC], armor: 'thick', map: 'cheong' },
  sniper: { kit: 'ranger', rig: ['엄폐 저격형', LB, SB, HL, SC], armor: 'thin', map: 'eulji', dist: 75 },
  night: { kit: 'night', boss: 'lord', hp: 40, map: 'station' } };
const NK = e => C(e).titan && C(e).titan.quiet ? C(e).titan : null;
for (const [id, label, unit, min, max, step, get, set] of [['lock', '붉은 띠가 굳고 돌진하기까지', '초', .4, 2, .05, K => K.charge.lock, (K, v) => { K.charge.lock = v; }], ['miss', '흘렸을 때 빈틈', '초', 1, 8, .5, K => K.charge.miss, (K, v) => { K.charge.miss = v; }], ['vent', '빈틈 동안 얇아지는 장갑', 'mm', 0, 250, 10, K => K.charge.vent, (K, v) => { K.charge.vent = v; }], ['dmg', '돌진 피해', '', 40, 260, 10, K => K.charge.dmg, (K, v) => { K.charge.dmg = v; }]])
  addSlider({ id: 'night_' + id, group: '어둑시니 상대(스테이지)', label, unit, min, max, step, ready: e => !!NK(e), get: e => get(NK(e)), set: (e, v) => set(NK(e), v) });
const RK = e => C(e).foes && C(e).foes.ranger;
for (const [id, label, unit, min, max, step, get, set] of [['tell', '조준선이 떠 있는 시간', '초', .4, 2, .05, K => K.tell, (K, v) => { K.tell = v; }], ['lock', '쏘기 전 조준이 굳는 시간', '초', .1, 1, .05, K => K.lock, (K, v) => { K.lock = v; }], ['dmg', '조준 사격 피해', '', 20, 150, 2, K => K.dmg, (K, v) => { K.dmg = v; }], ['miss', '빗나간 뒤 빈틈', '초', .5, 5, .1, K => K.miss, (K, v) => { K.miss = v; }], ['near', '조준을 못 하는 거리', 'm', 5, 35, 1, K => K.near, (K, v) => { K.near = v; }]])
  addSlider({ id: 'snipe_' + id, group: '엄폐 저격형 상대', label, unit, min, max, step, ready: e => !!RK(e), get: e => get(RK(e)), set: (e, v) => set(RK(e), v) });
const FK = e => C(e).foes && C(e).foes.bulwark;
for (const [id, label, unit, min, max, step, get, set] of [['turn', '포격 중 선회 속도(1초에)', '도', 0, 60, 1, K => K.turn, (K, v) => { K.turn = v; }], ['dur', '포격 시간', '초', 2, 12, .5, K => K.dur, (K, v) => { K.dur = v; }], ['tell', '포격 전 예고', '초', .5, 3, .1, K => K.tell, (K, v) => { K.tell = v; }], ['off', '지지대를 푸는 시간(빈틈)', '초', .5, 5, .5, K => K.off, (K, v) => { K.off = v; }], ['gap', '다음 포격까지', '초', 1, 15, .5, K => K.gap, (K, v) => { K.gap = v; }], ['dmg', '포탄 한 발 피해', '', 5, 60, 1, K => K.shell.dmg, (K, v) => { K.shell.dmg = v; }], ['fall', '포탄이 떨어지기까지', '초', .4, 2, .05, K => K.shell.tell, (K, v) => { K.shell.tell = v; }], ['brk', '포격이 끊기는 옆·뒤 피해', '', 10, 200, 5, K => K.breakAt, (K, v) => { K.breakAt = v; }]])
  addSlider({ id: 'siege_' + id, group: '정면 방패형 상대', label, unit, min, max, step, ready: e => !!FK(e), get: e => get(FK(e)), set: (e, v) => set(FK(e), v) });

if (INF) {
  addToggle({ id: 'infuse', label: '무기에 속성 붙이기·속성 장갑', again: true, get: e => !!C(e).infuse.on, set: (e, v) => { C(e).infuse.on = v ? 1 : 0; } });
  for (const [id, label, unit, min, max, step, get, set] of [['infCap', '게이지 크기(바디 내구의 몫, 작을수록 자주 터짐)', '%', 10, 80, 5, I => I.cap * 100, (I, v) => { I.cap = v / 100; }], ['infBnc', '튕긴 탄이 채우는 몫', '%', 0, 100, 10, I => I.bounce * 100, (I, v) => { I.bounce = v / 100; }], ['infCoat', '맞은 탄마다 더 차는 양', '', 0, 40, 2, I => I.coat, (I, v) => { I.coat = v; }], ['infArm', '속성 장갑이 줄이는 몫', '%', 0, 75, 5, I => I.armor * 100, (I, v) => { I.armor = v / 100; }], ['infAcid', '부식: 장갑이 녹는 두께', 'mm', 5, 80, 5, I => I.acid.mm, (I, v) => { I.acid.mm = v; }], ['infFire', '화염: 불타는 시간', '초', 1, 10, .5, I => I.fire.dur, (I, v) => { I.fire.dur = v; }], ['infEmp', '전기: 사격 방해 시간', '초', .5, 6, .5, I => I.emp.dur, (I, v) => { I.emp.dur = v; }], ['infCold', '빙결: 둔화 시간', '초', 1, 10, .5, I => I.cold.dur, (I, v) => { I.cold.dur = v; }], ['infSpd', '빙결: 줄어드는 속도', '%', 20, 90, 5, I => (1 - I.cold.spd) * 100, (I, v) => { I.cold.spd = 1 - v / 100; }]])
    addSlider({ id, group: '속성 장치', label, unit, min, max, step, build: id === 'infCap', get: e => get(C(e).infuse), set: (e, v) => set(C(e).infuse, v) }); }

/* 근접 무기 기술(melee-skill.js, docs/MELEE-SKILLS.md). 끄기 &mskill=0 */
const MSK = !/[?&]mskill=0/.test(location.search), K6 = e => C(e).mskill;
addToggle({ id: 'mskill', label: '근접 무기 기술(약점 원의 근접 칸: 멀면 돌진, 붙으면 무기별 기술 둘)', ready: e => !!K6(e), get: e => !!K6(e).on, set: (e, v) => { K6(e).on = v ? 1 : 0; } });
for (const [id, label, unit, min, max, step, get, set] of [['cool', '다시 쓰기까지', '초', 0, 15, .5, K => K.cool, (K, v) => { K.cool = v; }], ['follow', '돌진이 맞은 뒤 다음 약점 원까지(0 = 꺼짐)', '초', 0, 5, .2, K => K.follow, (K, v) => { K.follow = v; }], ['reach', '붙은 것으로 보는 거리(무기 거리에 더함)', 'm', 0, 8, .5, K => K.reach, (K, v) => { K.reach = v; }], ['stun', '철퇴 내려찍기: 멈춤', '초', .5, 4, .1, K => K.mace.shake.stun, (K, v) => { K.mace.shake.stun = v; }], ['crack', '철퇴 파쇄: 얇아지는 장갑', '%', 0, 90, 5, K => K.mace.deep.crack * 100, (K, v) => { K.mace.deep.crack = v / 100; }], ['joint', '도검 찌르기: 관절 고장', '초', 1, 10, .5, K => K.sword.deep.dur, (K, v) => { K.sword.deep.dur = v; }], ['ram', '랜스 들이받기: 미는 힘', '배', 1, 6, .2, K => K.lance.shake.ram, (K, v) => { K.lance.shake.ram = v; }],
  ...['mace', 'sword', 'lance'].flatMap(f => ['deep', 'shake'].map(k => { const P = window.MSKILL.CFG[f][k]; return [`dmg_${f}_${k}`, `${{ mace: '철퇴', sword: '도검', lance: '랜스' }[f]} ${P.name}: 피해`, '배', .2, 6, .1, K => K[f][k].dmg, (K, v) => { K[f][k].dmg = v; }]; }))])
  addSlider({ id: 'mskill_' + id, group: '근접 무기 기술', label, unit, min, max, step, ready: e => !!K6(e), get: e => get(K6(e)), set: (e, v) => set(K6(e), v) });

/* 회피 대시: 하체마다 '읽고 피할 확률'을 0으로 두면 꺼짐(근접 기체와 예전 이족 대시의 확률까지) */
{ let kept = null; const list = e => [C(e).boost, C(e).boost.melee, ...Object.values(C(e).boost.dodge || {})].filter(Boolean);
  addToggle({ id: 'evade', label: '모든 기체 회피 대시', ready: e => !!C(e).boost.dodge, get: () => !kept, set: (e, v) => { if (!v && !kept) { kept = list(e).map(o => [o, o.read]); for (const [o] of kept) o.read = 0; } else if (v && kept) { for (const [o, r] of kept) o.read = r; kept = null; } } }); }
{ let kept = null;
  addToggle({ id: 'melee', label: '근접 대시(붙어 치고 빠지기)', ready: e => !!(C(e).boost.melee || kept), get: e => !!C(e).boost.melee, set: (e, v) => { if (!v) { kept = C(e).boost.melee; C(e).boost.melee = null; } else if (kept) C(e).boost.melee = kept; } }); }
addToggle({ id: 'dash', label: '거리 맞추기 대시(이족)', get: e => C(e).legsMove.이족.dash, set: (e, v) => { C(e).legsMove.이족.dash = v; } });
addToggle({ id: 'hop', label: '부스터 도약(이족)', get: e => C(e).legsMove.이족.hop, set: (e, v) => { C(e).legsMove.이족.hop = v; } });
addToggle({ id: 'roof', label: '4족 옥상 등반', get: e => C(e).roof.on, set: (e, v) => { C(e).roof.on = v; } });
addToggle({ id: 'smashTrait', label: '근접 약점 강타에 무기 특성(도끼 부위 파괴·철퇴 장갑 깎기)', ready: e => C(e).aim.smash.trait != null, get: e => !!C(e).aim.smash.trait, set: (e, v) => { C(e).aim.smash.trait = v ? 1 : 0; } });
addToggle({ id: 'jump4', label: '4족 점프(뛰어 건너기·한 번에 오르기·무너질 때 뛰어내리기)', ready: e => !!C(e).jump4, get: e => !!C(e).jump4.on, set: (e, v) => { C(e).jump4.on = v ? 1 : 0; } });
addSlider({ id: 'jump4h', group: '4족 점프', label: '높이', unit: 'm', min: 2, max: 10, step: .5, ready: e => !!C(e).jump4, get: e => C(e).jump4.h, set: (e, v) => { C(e).jump4.h = v; C(e).jump4.over = v; } });
addSlider({ id: 'jump4cd', group: '4족 점프', label: '다시 뛰기까지', unit: '초', min: 1, max: 12, step: .5, ready: e => !!C(e).jump4, get: e => C(e).jump4.cd, set: (e, v) => { C(e).jump4.cd = v; } });
addToggle({ id: 'roofHigh', label: '4족 고층 등반(30m 옥상, 더 높으면 저층부 턱)', ready: e => C(e).roof.high != null, get: e => !!C(e).roof.high, set: (e, v) => { C(e).roof.high = v ? 1 : 0; } });
addSlider({ id: 'roofV', group: '4족 점프', label: '고층 벽 오르는 빠르기', unit: 'm/초', min: 3, max: 14, step: 1, ready: e => C(e).roof.vHi != null, get: e => C(e).roof.vHi, set: (e, v) => { C(e).roof.vHi = v; } });
addToggle({ id: 'roofSeek', label: '4족 늘 높은 자리 찾기', ready: e => C(e).roof.seek != null, get: e => !!C(e).roof.seek, set: (e, v) => { C(e).roof.seek = v ? 1 : 0; } });
/* 미사일 탄막(윤호 12-24 "탄막으로 가자, 지형을 박살내야"): 부품 숫자(std.json 4연장 미사일)를 메모리에서 바꿈, '적용 후 다시' 필요 */
{ const MS = '4연장 미사일', st = e => e.BY[MS].stats; for (const [id, label, key, unit, min, max, step] of [['msN', '한 번에 쏘는 발수', '일제사격_발', '발', 4, 16, 1], ['msGap', '발 사이 간격', '일제사격_간격', '초', .1, 1.5, .05], ['msRl', '재장전', '재장전초', '초', 4, 14, .5], ['msDmg', '발당 피해', '피해', '', 5, 40, 1], ['msCov', '건물·엄폐물 피해 배율', '엄폐물피해_배율', '배', 1, 6, .25]])
  addSlider({ id, group: '미사일 탄막', label, unit, min, max, step, build: true, ready: e => !!e.BY[MS], get: e => st(e)[key] ?? 1, set: (e, v) => { st(e)[key] = v; if (key === '일제사격_발') st(e).탄창 = v;
    const w = C(e).weapons[MS]; if (w) Object.assign(w, { 일제사격_발: { mag: v }, 일제사격_간격: { rof: 1 / v }, 재장전초: { reload: v }, 피해: { dmg: v }, 엄폐물피해_배율: { coverMul: v } }[key]); } }); }   // 전투가 읽는 무기 숫자(garage.js가 열 때 한 번 만들어 둠)도 같이 바꿈
addSlider({ id: 'shieldKnock', group: '방패', label: '방패로 막으면 밀림(충격 배율, 0 = 꺼짐)', unit: '', min: 0, max: 20, step: 1, get: e => C(e).shield.knock || 0, set: (e, v) => { C(e).shield.knock = v; } });
addSlider({ id: 'shieldPen', group: '방패', label: '방패를 뚫은 탄이 넘어가는 몫(0 = 꺼짐)', unit: '', min: 0, max: 1, step: .05, get: e => C(e).shield.pen || 0, set: (e, v) => { C(e).shield.pen = v; } });
addSlider({ id: 'blastK', group: '폭발', label: '빗나간 포탄 폭발이 다리에 주는 몫', unit: '', min: 0, max: .5, step: .02, get: e => C(e).blast.k, set: (e, v) => { C(e).blast.k = v; } });
addToggle({ id: 'mouse', label: '수동일 때 마우스로 조준·사격(끄면 자동 조준)', get: () => !!(pilot && pilot.mouse), set: (e, v) => { pilot.setMouse(v); } });
addToggle({ id: 'aim', label: '약점 원·탄 고르기', again: true, value: true });
addToggle({ id: 'bust', label: '숨은 상대 건물째 부수기(놓친 자리를 가린 엄폐물을 포·미사일로)', ready: e => !!C(e).bust, get: e => !!C(e).bust.on, set: (e, v) => { C(e).bust.on = v ? 1 : 0; } });
addToggle({ id: 'tactic', label: '상식적인 움직임(행동마다 얻는 것과 위험을 재서 고름, 앵커 록은 뚜렷한 까닭이 있을 때만 풂)', ready: e => !!(C(e).tactic && e.SIM.tactics()), get: e => !!C(e).tactic.on, set: (e, v) => { C(e).tactic.on = v ? 1 : 0; } });
addToggle({ id: 'sea', label: '바다 변수(밀물에 잠기면 느려짐, 바다 안개가 센서를 가림. 부산 바닷가 전장)', again: true, ready: () => !!seaSpec, value: true });
for (const [k, f, label, unit, min, max, step] of [['tide', 'hold', '물이 차 있는 시간', '초', 4, 40, 1], ['tide', 'slope', '물이 깊어지는 정도(클수록 빨리 느려짐)', '', .01, .12, .01], ['fog', 'occ', '안개가 센서를 가리는 정도', '', 0, 1, .05], ['fog', 'v', '안개가 지나가는 빠르기', 'm/초', 2, 12, .5]])
  addSlider({ id: 'sea_' + k + f, group: '바다 변수', label, unit, min, max, step, ready: e => !!(C(e).sea && seaSpec && seaSpec[k]), get: e => C(e).sea[k][f], set: (e, v) => { C(e).sea[k][f] = v; } });
addToggle({ id: 'tod', label: '시간대 효과(낮·노을·밤에 따라 보이는 거리, 먼 거리 명중, 스텔스가 달라짐. 양쪽에 똑같이)', again: true, ready: e => !!C(e).tod, get: e => !!C(e).tod.on, set: (e, v) => { C(e).tod.on = v ? 1 : 0; } });
for (const [k, f, label, unit, min, max, step] of [['day', 'see', '낮: 보이는 거리와 먼 거리 명중', '배', .5, 1.6, .05], ['day', 'hide', '낮: 스텔스 몸이 보이는 거리(클수록 잘 들킴)', '배', .5, 1.8, .05], ['dusk', 'see', '노을: 보이는 거리와 먼 거리 명중', '배', .5, 1.6, .05], ['dusk', 'glare', '노을: 해를 마주 볼 때 보이는 거리(역광)', '배', .2, 1, .05], ['dusk', 'cone', '노을: 역광이 걸리는 각도(해에서 좌우로)', '도', 10, 90, 5], ['dusk', 'shadow', '노을: 달리는 상대를 쏠 때 명중(긴 그림자, 1이면 끔)', '배', .2, 1, .05], ['night', 'see', '밤: 보이는 거리와 먼 거리 명중', '배', .3, 1.2, .05], ['night', 'hide', '밤: 스텔스 몸이 보이는 거리(작을수록 잘 숨음)', '배', .3, 1.2, .05], ['night', 'shade', '밤: 멀리서 쏜 스텔스를 알아채는 거리(작을수록 쏘고도 안 들킴)', '배', .5, 4, .1], ['night', 'lit', '밤: 방금 쏘았거나 불붙은 상대가 보이는 거리', '배', .3, 2, .05], ['night', 'dur', '밤: 총구 불빛으로 드러나는 시간', '초', 0, 10, .5]])
  addSlider({ id: 'tod_' + k + f, group: '전투 시간대', label, unit, min, max, step, ready: e => !!C(e).tod, get: e => C(e).tod[k][f], set: (e, v) => { C(e).tod[k][f] = v; } });
addToggle({ id: 'why', label: '왜 그렇게 움직였는지 글로 보기', value: true });
for (const [f, label, unit, min, max, step] of [['margin', '행동을 바꾸려면 이만큼 나아야 함(클수록 덜 바꿈)', '', 0, .4, .01], ['commit', '고른 행동을 밀고 나가는 시간', '초', 0, 6, .1], ['H', '앞을 내다보는 시간', '초', 3, 20, 1], ['stay', '앵커 록에서 상대를 기다리는 시간(클수록 오래 버팀)', '초', 1, 20, .5], ['ghostPlus', '스텔스가 돌거나 숨기를 좋아하는 정도', '', 0, .5, .02], ['watch', '캐터필러가 길목에서 기다리는 시간', '초', 0, 30, 1]])
  addSlider({ id: 'tac_' + f, group: '상식적인 움직임', label, unit, min, max, step, ready: e => !!C(e).tactic, get: e => C(e).tactic[f], set: (e, v) => { C(e).tactic[f] = v; } });
addToggle({ id: 'hunt', label: '오래 조용하면 점점 잘 찾기·망가진 상대는 연기로 더 잘 보임', ready: e => !!C(e).sensor.hunt, get: e => !!C(e).sensor.hunt.on, set: (e, v) => { C(e).sensor.hunt.on = v ? 1 : 0; } });
addToggle({ id: 'size', label: '새 크기(하체 크게·관제 모듈 작게의 맞는 몫, 하체 장갑 보강)', ready: e => !!C(e).size, get: e => !!C(e).size.on, set: (e, v) => { C(e).size.on = v ? 1 : 0; } });
addToggle({ id: 'booster', label: '내 기체에 등 부스터(대시·회피 더 멀리·자주, 무게 10)', again: true, value: false });
addSlider({ id: 'bstV', group: '등 부스터', label: '대시 속도', unit: '배', min: 1, max: 2, step: .05, ready: e => !!C(e).booster, get: e => C(e).booster.v, set: (e, v) => { C(e).booster.v = v; } });
addSlider({ id: 'bstCd', group: '등 부스터', label: '다시 쓰기까지', unit: '배', min: .3, max: 1, step: .05, ready: e => !!C(e).booster, get: e => C(e).booster.cd, set: (e, v) => { C(e).booster.cd = v; } });
addSlider({ id: 'bstWt', group: '등 부스터', label: '무게', unit: '', min: 0, max: 30, step: 1, again: true, ready: e => !!C(e).booster, get: e => C(e).booster.wt, set: (e, v) => { C(e).booster.wt = v; } });
addToggle({ id: 'sup', label: '지원 사격(양쪽에 부서진 같은 기체 하나, 15초 뒤 저절로 쏨)', again: true, value: false });
addToggle({ id: 'supAmmo', label: '지원 사격 탄 고르기(상대를 보고 철갑·고폭·화학탄 고름)', ready: e => C(e).support.ammo != null, get: e => !!C(e).support.ammo, set: (e, v) => { C(e).support.ammo = v ? 1 : 0; } });
addToggle({ id: 'supRain', label: '지원 사격을 탄막 포격으로(끄면 예전 명중 방식)', ready: e => !!C(e).support.barrage, get: e => !!C(e).support.barrage.on, set: (e, v) => { C(e).support.barrage.on = v ? 1 : 0; } });
for (const [f, label, unit, min, max, step] of [['R', '포탄이 흩어지는 반경', 'm', 6, 30, 1], ['tell', '첫 발까지 예고 시간', '초', .5, 4, .1], ['gap', '포탄 사이 간격', '초', .05, .5, .01], ['fall', '가장자리에서 약해지는 몫', '', 0, 1, .05]])
  addSlider({ id: 'supR_' + f, group: '지원 포격', label, unit, min, max, step, ready: e => !!C(e).support.barrage, get: e => C(e).support.barrage[f], set: (e, v) => { C(e).support.barrage[f] = v; } });
for (const k of ['대구경', '미사일', '소구경', '화학']) for (const [f, label, unit, min, max, step] of [['n', '발수(무기 하나)', '발', 1, 60, 1], ['k', '한 발 피해', '배', .2, 4, .1]])
  addSlider({ id: `supR_${f}_${k}`, group: '지원 포격', label: `${k} ${label}`, unit, min, max, step, ready: e => !!C(e).support.barrage, get: e => C(e).support.barrage[f][k], set: (e, v) => { C(e).support.barrage[f][k] = v; } });
addToggle({ id: 'last', label: '마지막 기체 행동(자폭·방어 태세)', again: true, value: false });
addToggle({ id: 'cuts', label: '등장 장면 보기', value: false });
addToggle({ id: 'loop', label: '끝나면 바로 다시 시작', value: false });
/* 앵커 록: C.anchor.near(이 거리 안이면 안 박음)를 아주 크게 하면 꺼짐 */
{ let kept = null;
  addToggle({ id: 'anchor', label: '앵커 록(캐터필러)', ready: e => !!C(e).anchor, get: () => kept === null, set: (e, v) => { if (!v && kept === null) { kept = C(e).anchor.near; C(e).anchor.near = 1e9; } else if (v && kept !== null) { C(e).anchor.near = kept; kept = null; } } }); }
addToggle({ id: 'ancShow', label: '앵커 록 때 지지대를 가까이 보기(카메라·차체 출렁임·먼지)', ready: e => !!(e.win.ANC3 && e.win.CAM2), get: e => !!e.win.ANC3.CFG.show, set: (e, v) => { e.win.ANC3.CFG.show = v ? 1 : 0; } });
addToggle({ id: 'hand', label: '사격 통제 직접 누르기', ready: e => !!(C(e).anchor && e.SIM.anchorHit), value: true });
addToggle({ id: 'shieldLegs', label: '직접 쏜 하체 탄은 방패 밑으로', ready: e => !!(C(e).shield && 'aimLegs' in C(e).shield), get: e => !C(e).shield.aimLegs, set: (e, v) => { C(e).shield.aimLegs = v ? 0 : 1; } });
/* 능동 방어: 관제 모듈 stats 능동방어(지금은 중장갑 헤드만)를 0으로 두면 꺼짐. 기체를 만들 때 읽어 다시 시작함 */
{ let kept = null; const heads = e => Object.values(e.BY).filter(p => p.part === 'head' && p.stats.능동방어);
  addToggle({ id: 'aps', label: '능동 방어(중장갑 헤드, 대구경·미사일 요격)', again: true, ready: e => !!(C(e).aps && (kept || heads(e).length)), get: () => !kept, set: (e, v) => { if (!v && !kept) { kept = heads(e); for (const p of kept) p.stats.능동방어 = 0; } else if (v && kept) { for (const p of kept) p.stats.능동방어 = 1; kept = null; } } }); }
/* 화면만 바뀜(boom-fx.js). 게임에는 윤호가 확인할 때까지 꺼져 있음 */
addToggle({ id: 'stance', label: '전투 자세 시안(손 무기 크게, 이족은 무릎 굽혀 벌린 자세와 큰 발)', again: true, ready: e => !!e.win.STANCE3, get: e => e.win.STANCE3.CFG.on, set: (e, v) => { e.win.STANCE3.CFG.on = v; } });
for (const [id, label, unit, min, max, step, get, set] of [
  ['k', '손 무기 크기(1 = 시안)', '배', .6, 1.4, .05, C => C.k, (C, v) => { C.k = v; }], ['squat', '무릎 굽히는 깊이', '', 0, .5, .01, C => C.squat, (C, v) => { C.squat = v; }],
  ['spread', '다리 벌리는 폭', '', 0, .4, .01, C => C.spread, (C, v) => { C.spread = v; }], ['foot', '발 크기', '배', 1, 1.8, .02, C => C.foot[0], (C, v) => { C.foot = [v, 1 + (v - 1) * .63, v + .04]; }]])
  addSlider({ id: 'stance_' + id, group: '전투 자세 시안', label, unit, min, max, step, build: id === 'k' || id === 'foot', ready: e => !!e.win.STANCE3, get: e => get(e.win.STANCE3.CFG), set: (e, v) => set(e.win.STANCE3.CFG, v) });
/* 등급이 다른 부품을 섞은 기체의 겉모습(part-fit.js, docs/PART-FIT.md). 전투 숫자는 그대로 */
addToggle({ id: 'fitSize', label: '크기 맞춤(5성은 1성의 1.2배까지, 이웃 부품과 10% 안에서 서로 맞춤)', again: true, ready: e => !!e.win.PARTFIT, get: e => e.win.PARTFIT.CFG.size, set: (e, v) => { e.win.PARTFIT.CFG.size = v; } });
addToggle({ id: 'fitCover', label: '접합부 덮개(등급이 1.5성 넘게 다르면 허리·어깨를 감싸는 고리)', again: true, ready: e => !!e.win.PARTFIT, get: e => e.win.PARTFIT.CFG.cover, set: (e, v) => { e.win.PARTFIT.CFG.cover = v; } });
addToggle({ id: 'cover', label: '방패로 몸 앞 가리기(막을 때 당겨 버팀, 멈추면 땅에 세움)', ready: e => !!(e.win.SHFX && e.win.SHFX.raise), get: e => e.win.SHFX.CFG.cover.on, set: (e, v) => { e.win.SHFX.CFG.cover.on = v; } });
addToggle({ id: 'feel', label: '무기별 타격감(멈칫·카메라·밀림·방패 흔들림)', ready: e => !!(e.win.MELEE3 && e.win.MELEE3.heavy), get: e => e.win.MELEE3.feel, set: (e, v) => { e.win.MELEE3.feel = v; } });
addToggle({ id: 'alarm', label: '피격 경보(나를 겨눈 미사일, 지원 사격). 켜면 한 번 들려줌', ready: e => !!e.win.ALARM3, get: e => e.win.ALARM3.CFG.on, set: (e, v) => { e.win.ALARM3.CFG.on = v; if (v) e.win.ALARM3.test(); } });
addToggle({ id: 'filmHit', label: '불타는 타격(맞는 순간의 불덩이·불똥, 근접 무기의 불길, 달아오른 자국)', ready: e => !!e.win.FILM3, get: e => !!e.win.FILM3.CFG.on, set: (e, v) => { e.win.FILM3.CFG.on = v ? 1 : 0; } });   // prototype/film-hit.js
addToggle({ id: 'tankHit', label: '전차 피격 폭발(황토 흙먼지 띠, 검은 연기 기둥, 사방 불똥·쇳조각, 낮은 폭발음)', ready: e => !!e.win.TANK3, get: e => !!e.win.TANK3.CFG.on, set: (e, v) => { e.win.TANK3.CFG.on = v ? 1 : 0; } });   // prototype/tank-hit.js
addToggle({ id: 'filmSlow', label: '근접이 제대로 들어가면 잠깐 느려지기', ready: e => !!e.win.FILM3, get: e => !!e.win.FILM3.CFG.slow.on, set: (e, v) => { e.win.FILM3.CFG.slow.on = v ? 1 : 0; } });
addToggle({ id: 'boom', label: '큰 폭발, 무너지는 건물, 미사일 탄막', ready: e => !!e.win.BOOM3, get: e => e.win.BOOM3.on, set: (e, v) => { e.win.BOOM3.on = v; } });
for (const [id, label, ks] of [['flinch', '큰 포탄에 움츠리기', ['flinch']], ['wreck', '크게 부서진 기체의 연기·불꽃, 무너진 건물의 흙먼지', ['wreck', 'dust']], ['vent', '5성 방열판의 더운 김', ['vent']], ['film', '불빛 머금은 연기·탄착 흙기둥(밤 전장이 가장 잘 보임)', ['film']]])
  addToggle({ id: 'live_' + id, label, ready: e => !!e.win.LIVE3, get: e => !!e.win.LIVE3.CFG[ks[0]], set: (e, v) => { for (const k of ks) e.win.LIVE3.CFG[k] = v ? 1 : 0; } });   // prototype/live-fx.js
addToggle({ id: 'night', label: '어둠 속 불빛(밤 전장·화질 높음: 안개와 젖은 바닥이 불빛을 머금음)', ready: e => !!(e.win.NIGHT3 && e.win.NIGHT3.stats()), get: e => !!e.win.NIGHT3.CFG.on, set: (e, v) => { e.win.NIGHT3.CFG.on = v ? 1 : 0; } });   // prototype/night-look.js
/* 스텔스 몸(알바트로스): 숨은 동안 상대에게 보이는 거리 × stealth. 0이면 꺼짐(docs/TRIAL-v0.md 44장). 센서로 서로 찾는 판에서만 뜻이 있음 */
const SBODY = e => C(e).stealth && C(e).bodyType.core;
let stealthK = .55;
addToggle({ id: 'stealth', label: '스텔스 몸(알바트로스): 위장막·잔상', again: true, ready: e => !!SBODY(e), get: e => !!SBODY(e).stealth, set: (e, v) => { SBODY(e).stealth = v ? stealthK : 0; } });
addToggle({ id: 'smoke', label: '스텔스 연막(들키면 먼지 구름)', ready: e => !!(C(e).stealth && C(e).stealth.smoke), get: e => !!C(e).stealth.smoke.on, set: (e, v) => { C(e).stealth.smoke.on = v ? 1 : 0; } });

/* 하체별 대시 숫자(battle-sim.js C.boost.dodge · melee). group = 접어 두는 묶음 이름 */
addSlider({ id: 'multi', group: '여러 무기 동시 사격', label: '무기 하나 늘 때 감속', unit: '', min: 0, max: 2.5, step: .05, get: e => C(e).multiFire, set: (e, v) => { C(e).multiFire = v; }, note: e => `발사 속도: 2개 ${Math.round(100 / (1 + C(e).multiFire))}% · 3개 ${Math.round(100 / (1 + 2 * C(e).multiFire))}% · 4개 ${Math.round(100 / (1 + 3 * C(e).multiFire))}%` });
for (const [leg, key] of [['이족', 'bi'], ['4족', 'quad'], ['캐터필러', 'track']]) {
  for (const [kind, name, fields] of [['dodge', '회피 대시', ['v', 'dur', 'cd', 'read']], ['melee', '근접 대시', ['v', 'dur', 'cd']]]) {
    const at = e => kind === 'dodge' ? (C(e).boost.dodge || {})[leg] : ((C(e).boost.melee || {}).legs || {})[leg];
    for (const f of fields) {
      const [label, unit, min, max, step] = { v: ['속도', 'm/s', 4, 30, .5], dur: ['시간', '초', .15, 1.4, .05], cd: ['다시 쓰기', '초', .5, 10, .1], read: ['읽고 피할 확률', '', 0, 1.5, .05] }[f];
      addSlider({ id: `${kind}_${key}_${f}`, group: `${name} · ${leg}`, label, unit, min, max, step, ready: e => !!at(e), get: e => at(e)[f], set: (e, v) => { at(e)[f] = v; }, note: f === 'dur' ? e => `한 번에 ${(at(e).v * at(e).dur).toFixed(1)}m` : undefined });
    }
  }
}
for (const [f, label, unit, min, max, step] of [['stay', '붙어 있는 시간', '초', .2, 5, .1], ['gap', '이만큼 벌어지면 다시 붙음', 'm', 1, 15, .5]])
  addSlider({ id: 'melee_' + f, group: '근접 대시 · 공통', label, unit, min, max, step, ready: e => !!C(e).boost.melee, get: e => C(e).boost.melee[f], set: (e, v) => { C(e).boost.melee[f] = v; } });
addSlider({ id: 'dashV', group: '거리 맞추기 대시(이족)', label: '속도', unit: 'm/s', min: 4, max: 40, step: 1, get: e => C(e).boost.dash.v, set: (e, v) => { C(e).boost.dash.v = v; } });
addSlider({ id: 'dashT', group: '거리 맞추기 대시(이족)', label: '시간', unit: '초', min: .15, max: 1.2, step: .05, get: e => C(e).boost.dash.dur, set: (e, v) => { C(e).boost.dash.dur = v; }, note: e => `한 번에 ${(C(e).boost.dash.v * C(e).boost.dash.dur).toFixed(1)}m` });
for (const [id, label, unit, min, max, step, at, f] of [['set', '지지대 박는 시간', '초', 0, 3, .1, a => a, 'set'], ['every', '타이밍 원 간격', '초', 1, 12, .5, a => a.ctl, 'every'], ['win', '완벽 판정 폭(앞뒤)', '초', .03, .4, .01, a => a.ctl, 'win'], ['sburst', '강철 폭우 무기마다 발 수', '발', 1, 6, 1, a => a.storm, 'burst'], ['sgap', '강철 폭우 발 간격', '초', .2, 1.5, .05, a => a.storm, 'gap'], ['shit', '화망 명중(완벽 한가운데)', '몫', .2, 1, .05, a => a.storm.hit, 0], ['shit2', '화망 명중(완벽 가장자리)', '몫', .1, 1, .05, a => a.storm.hit, 1], ['sdodge', '화망 회피 배율', '배', 0, 1, .05, a => a.storm, 'dodge']])
  addSlider({ id: 'anchor_' + id, group: '앵커 록 · 강철 폭우', label, unit, min, max, step, ready: e => !!C(e).anchor, get: e => at(C(e).anchor)[f], set: (e, v) => { at(C(e).anchor)[f] = v; } });
/* 방패: 부품 숫자(std.json 팔 방패)를 메모리에서 바꿈. build = 기체를 만들 때 읽는 값이라 '적용 후 다시'가 필요. 내구는 계산이 sim_shields를 쓰므로 같은 비율로 */
{ let base = null; const st = e => e.BY[SH].stats;
  for (const [id, label, unit, min, max, step, key] of [['cut', '방패가 막는 비율', '', 0, 1, .01, '막는_비율'], ['hp', '방패 내구', '', 50, 1000, 10, '내구도'], ['cov', '방패가 덮는 몫', '', .1, 1, .02, '맞는면적_몫'], ['mm', '방패 장갑', 'mm', 0, 300, 5, '장갑_mm']])
    addSlider({ id: 'shield_' + id, group: '방패', label, unit, min, max, step, build: true, ready: e => !!e.BY[SH], get: e => st(e)[key], set: (e, v) => { base = base || { hp: st(e).내구도, n: st(e).sim_shields }; st(e)[key] = v; if (key === '내구도') st(e).sim_shields = base.n * v / base.hp; } }); }
addSlider({ id: 'wall', group: '방패', label: '방패 벽이 막는 몫(앵커 록)', unit: '', min: 0, max: 1, step: .01, ready: e => !!(C(e).anchor && C(e).anchor.wall), get: e => C(e).anchor.wall.cov, set: (e, v) => { C(e).anchor.wall.cov = v; } });
const APSK = { react: '요격_반응초', vi: '요격체_속도', acc: '요격_명중', charges: '요격_충전' };
for (const [f, label, unit, min, max, step, build] of [['charges', '장전 발 수(연달아)', '발', 1, 6, 1, true], ['ammo', '한 판 통 수', '발', 1, 40, 1, true], ['recharge', '한 발 다시 채우는 시간', '초', .5, 20, .5], ['react', '요격 반응 시간', '초', .05, .6, .01, true], ['vi', '요격체 속도', 'm/s', 20, 200, 5, true], ['acc', '요격체 명중', '', 0, 1, .01, true], ['arc', '정면 좌우 각', '°', 15, 180, 5], ['minD', '이보다 가까우면 못 막음', 'm', 0, 30, 1]])
  addSlider({ id: 'aps_' + f, group: '능동 방어', label, unit, min, max, step, build, ready: e => !!C(e).aps, get: e => { const k = APSK[f], h = k && e.BY['중장갑 헤드']; return h && h.stats[k] != null ? h.stats[k] : C(e).aps[f]; }, set: (e, v) => { C(e).aps[f] = v; const k = APSK[f], h = k && e.BY['중장갑 헤드']; if (h) h.stats[k] = v; } });   // 부품 값(std.json 요격_*)이 있으면 그것을 바꿈(TRIAL-v0 43장)
/* 서로 찾기(센서 포착, docs/TRIAL-v0.md 41장). 시작 위치를 '임의 · 서로 찾기'로 골라야 보임 */
for (const [id, label, unit, min, max, step, at, f] of [['lose', '놓친 뒤 다시 숨기까지', '초', 0, 8, .5, s => s, 'lose'], ['pen', '가림뚫기(모듈에 값이 없을 때)', '', 0, 1, .05, s => s, 'pen'], ['wall', '건물 가림', '', 0, 1, .05, s => s.occ, 'wall'], ['low', '낮은 엄폐물 가림', '', 0, 1, .05, s => s.occ, 'low'], ['dust', '먼지·연기 가림', '', 0, 1, .05, s => s.occ, 'dust']])
  addSlider({ id: 'see_' + id, group: '서로 찾기(센서)', label, unit, min, max, step, ready: e => !!C(e).sensor, get: e => at(C(e).sensor)[f], set: (e, v) => { at(C(e).sensor)[f] = v; } });
for (const [id, label, unit, min, max, step, head, key] of [['pen_scout', '정찰 헤드 가림뚫기', '', 0, 1, .05, HL, '가림뚫기'], ['pen_armor', '중장갑 헤드 가림뚫기', '', 0, 1, .05, HA, '가림뚫기'], ['pen_visor', '코어 바이저 가림뚫기', '', 0, 1, .05, HV, '가림뚫기'], ['det_scout', '정찰 헤드 탐지 거리', 'm', 40, 300, 10, HL, '탐지_m'], ['det_armor', '중장갑 헤드 탐지 거리', 'm', 40, 300, 10, HA, '탐지_m'], ['det_visor', '코어 바이저 탐지 거리', 'm', 40, 300, 10, HV, '탐지_m'], ['range_scout', '정찰 헤드 사거리 배율', '배', 1, 2, .05, HL, '사거리_배율']])
  addSlider({ id: 'see_' + id, group: '서로 찾기(센서)', label, unit, min, max, step, build: true, ready: e => !!(e.BY[head] && e.BY[head].stats[key] != null), get: e => e.BY[head].stats[key], set: (e, v) => { e.BY[head].stats[key] = v; } });
addSlider({ id: 'st_k', group: '스텔스 몸', label: '숨었을 때 보이는 거리', unit: '배', min: .1, max: 1, step: .05, ready: e => !!SBODY(e), get: () => stealthK, set: (e, v) => { stealthK = v; if (SBODY(e).stealth) SBODY(e).stealth = v; } });
for (const [id, label, unit, min, max, step, at, f] of [['reveal', '쏜 뒤 드러나는 시간', '초', 0, 10, .5, s => s, 'reveal'], ['dn', '잔상에 속는 발 수', '발', 0, 8, 1, s => s.decoy, 'n'], ['dcd', '잔상 다시 쓰기', '초', 1, 15, .5, s => s.decoy, 'cd'], ['sr', '연막 반지름', 'm', 3, 25, 1, s => s.smoke, 'r'], ['sdur', '연막 시간', '초', 1, 15, .5, s => s.smoke, 'dur'], ['scd', '연막 다시 쓰기', '초', 3, 40, 1, s => s.smoke, 'cd']])
  addSlider({ id: 'st_' + id, group: '스텔스 몸', label, unit, min, max, step, ready: e => !!C(e).stealth, get: e => at(C(e).stealth)[f], set: (e, v) => { at(C(e).stealth)[f] = v; } });
for (const [k, n] of [['thin', '얇게'], ['thick', '두껍게']])
  addSlider({ id: 'armor_' + k, group: '바디 장갑', label: `${n}: 기본의`, unit: '배', min: k === 'thin' ? .1 : 1, max: k === 'thin' ? 1 : 4, step: .05, build: true, ready: e => !!C(e).armorStep, get: e => C(e).armorStep.mul[k], set: (e, v) => { C(e).armorStep.mul[k] = v; } });
addSlider({ id: 'armor_k', group: '바디 장갑', label: '1mm마다 무게(앞면적 1 기준)', unit: '', min: 0, max: .4, step: .01, build: true, ready: e => !!C(e).armorStep, get: e => C(e).armorStep.k, set: (e, v) => { C(e).armorStep.k = v; } });
addSlider({ id: 'rushV', label: '근접 돌진 속도', unit: 'm/s', min: 5, max: 45, step: 1, get: e => C(e).v03.pat.rushV, set: (e, v) => { C(e).v03.pat.rushV = v; } });
addSlider({ id: 'stop', label: '명중 순간 멈춤', unit: '초', min: 0, max: .25, step: .01, ready: e => !!e.win.FEEL3, get: e => e.win.FEEL3.CFG.hitstop, set: (e, v) => { e.win.FEEL3.CFG.hitstop = v; } });
{ let base = null, k = 1;
  addSlider({ id: 'shake', label: '화면 흔들림', unit: '배', min: 0, max: 3, step: .1, ready: e => !!e.win.FEEL3, get: () => k, set: (e, v) => { const S = e.win.FEEL3.CFG.shake, K = e.win.FEEL3.CFG.counter.shake, all = [S.fire, S.hit, S.brk, K]; base = base || all.map(a => a[1]); all.forEach((a, i) => { a[1] = base[i] * v; }); k = v; } }); }
addSlider({ id: 'smash', label: '근접 직격 멈칫', unit: '초', min: 0, max: .3, step: .01, ready: e => !!(e.win.MOVE3 && e.win.MOVE3.CFG.smash), get: e => e.win.MOVE3.CFG.smash.stop, set: (e, v) => { e.win.MOVE3.CFG.smash.stop = v; } });
addSlider({ id: 'punch', label: '부스터 때 화각 넓힘', unit: '도', min: 0, max: 10, step: .2, ready: e => !!(e.win.CAM2 && e.win.CAM2.CFG.punch), get: e => e.win.CAM2.CFG.punch.deg, set: (e, v) => { e.win.CAM2.CFG.punch.deg = v; } });
addSlider({ id: 'lean', label: '대시 때 몸 기울기', unit: '', min: 0, max: .8, step: .02, ready: e => !!e.win.MOVE3, get: e => e.win.MOVE3.CFG.dash.lean, set: (e, v) => { e.win.MOVE3.CFG.dash.lean = v; } });

const CSS = `
#lab{position:fixed;inset:0;z-index:60;pointer-events:none;color:#e6f0f8;font:13px/1.45 'IBM Plex Sans KR',sans-serif}
#lab button,#lab select{font:inherit;color:inherit;cursor:pointer;min-height:36px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.92);padding:0 10px}
#lab button.on{border-color:#5fe0d0;color:#5fe0d0}#lab button.go{background:#f2b134;border-color:#f2b134;color:#0c131d;font-weight:600}
#lab button:disabled,#lab select:disabled{opacity:.38;cursor:default}
#labBar{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:flex;gap:5px;pointer-events:auto;white-space:nowrap}
#lab.open #labBar{left:calc((100% - 340px)/2)}
#labBar button{min-width:48px;height:42px;margin:0}
@media (max-width:1019px){body:not(.land) #labBar [data-b^=r][data-b$="1"],body:not(.land) #labBar [data-b="r.25"],body:not(.land) #labBar [data-b="r.5"]{display:none}body:not(.land) #labBar [data-b=speed]{display:block}}
@media (max-width:1359px){body.labOpen:not(.land) #labBar [data-b^=r][data-b$="1"],body.labOpen:not(.land) #labBar [data-b="r.25"],body.labOpen:not(.land) #labBar [data-b="r.5"]{display:none}body.labOpen:not(.land) #labBar [data-b=speed]{display:block}}
#labGpu{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,84vw);padding:16px 18px;border:1px solid #f2b134;border-radius:4px;background:rgba(9,18,31,.97);pointer-events:auto}#labGpu[hidden]{display:none}#labGpu b{color:#f2b134;font-size:15px}#labGpu p{margin:8px 0}#labGpu small{display:block;color:#8ea6ba;word-break:break-all}#labGpu button{margin:10px 8px 0 0}#lab.open #labGpu{left:calc((100% - 340px)/2)}body.land #lab.open #labGpu{left:calc((100% - min(340px,46vw))/2)}
body.labOpen #b3d{right:340px}body.labOpen.land #b3d{right:min(340px,46vw)}body.land #lab.open #labBar{top:54px;bottom:auto}
#labPan{position:absolute;right:0;top:0;bottom:0;width:340px;max-width:100%;box-sizing:border-box;flex-direction:column;background:rgba(9,18,31,.96);border-left:1px solid #2c4a63;pointer-events:auto;display:none}
#lab.open #labPan{display:flex}
#labPan .phead{display:flex;gap:4px;padding:8px 8px 6px;border-bottom:1px solid #2c4a63}#labPan .phead button{flex:1;padding:0 4px;white-space:nowrap}#labPan .phead [data-close]{flex:0 0 44px;font-size:20px}
#labPan .pbody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 12px 16px}
#labPan .pfoot{padding:6px 8px 8px;border-top:1px solid #2c4a63}#labPan .pfoot .row{flex-wrap:nowrap}#labPan .pfoot button{flex:1;padding:0 4px;white-space:nowrap}#labPan .pfoot [data-apply]{flex:1.6}#labPan .pfoot [data-apply].wait{box-shadow:0 0 0 2px #5fe0d0}
#labPan label.auto{display:flex;gap:8px;margin:6px 0 0;min-height:32px}#labPan label.auto input{width:18px;height:18px;margin:0;accent-color:#f2b134}
#labBar [data-b=speed]{display:none}body.land #labBar [data-b^=r][data-b$="1"],body.land #labBar [data-b="r.25"],body.land #labBar [data-b="r.5"]{display:none}body.land #labBar [data-b=speed]{display:block}body.land #lab.open #labBar [data-b=menu]{display:none}
#labLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(320px,80vw);padding:14px 16px;border:1px solid #2c4a63;border-radius:4px;background:rgba(9,18,31,.95);text-align:center}#labLoad[hidden]{display:none}#lab.open #labLoad{left:calc((100% - 340px)/2)}
#labLoad b{display:block;font-weight:600}#labLoad u{display:block;height:4px;margin:10px 0 8px;background:#22384f}#labLoad i{display:block;height:100%;background:#f2b134}#labLoad small{color:#8ea6ba}
#labPan h3{margin:14px 0 6px;font:600 12px 'IBM Plex Sans KR',sans-serif;letter-spacing:.08em;color:#5fe0d0;border-bottom:1px solid #22384f;padding-bottom:4px}
#labPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#labPan label{display:grid;grid-template-columns:74px 1fr;gap:6px;align-items:center;margin:4px 0;color:#9db4c2}
#labPan label select{width:100%;min-width:0}
#labPan .arm{display:grid;grid-template-columns:58px repeat(3,minmax(0,1fr));gap:4px;align-items:center;margin:4px 0;color:#9db4c2}#labPan .arm button{padding:3px 2px;color:#e6f0f8}#labPan .arm button.on{color:#5fe0d0}#labPan .arm small{display:block;font-size:11px;color:#8ea6ba;white-space:nowrap}
#labPan .sl{margin:8px 0}#labPan .sl div{display:flex;justify-content:space-between;gap:8px}#labPan .sl b{color:#f2b134;font-weight:600}#labPan .sl small,#labPan p{color:#8ea6ba;font-size:12px;margin:2px 0}
#labPan input[type=range]{width:100%;height:28px;accent-color:#f2b134}
#labPan summary{cursor:pointer;min-height:36px;display:flex;align-items:center;color:#cfe0ee}#labPan summary::before{content:'▸ ';color:#5fe0d0;white-space:pre}#labPan details[open]>summary::before{content:'▾ '}body.land #labPan summary{min-height:48px}
#labPan textarea{width:100%;box-sizing:border-box;height:120px;background:#0a1422;color:#e6f0f8;border:1px solid #2f4b66;font:12px monospace}
#labPan .tg{display:flex;flex-direction:column;gap:5px}#labPan .tg button{text-align:left}#labPan .tg.row3{flex-direction:row}#labPan .tg.row3 button{flex:1;text-align:center}
#labTag{position:absolute;left:18px;top:58px;color:#7f93a8;font-size:11px;text-shadow:0 1px 3px #000}
#labMsg{position:absolute;left:50%;top:64px;transform:translateX(-50%);padding:5px 14px;border:1px solid #f2b134;border-radius:4px;background:rgba(10,20,34,.92);color:#f2b134;white-space:nowrap;display:none}
#b3close{display:none!important}
#lab #labRing{position:absolute;left:18px;top:45%;width:96px;height:96px;border-radius:50%;padding:0;pointer-events:auto;touch-action:none;border:2px solid #f2b134;color:#f2b134;font-weight:600}#lab #labRing[hidden]{display:none}
#labRing i{position:absolute;inset:-2px;border-radius:50%;border:2px solid #5fe0d0;pointer-events:none}
#labAnchor{position:absolute;left:18px;top:80px;color:#f2b134;font-weight:600;text-shadow:0 1px 3px #000}
body.land #lab.open #labAnchor{top:112px}
#labWhy{position:absolute;left:178px;top:110px;max-width:min(430px,44%);color:#cfe0ee;font-size:13px;text-shadow:0 1px 3px #000,0 0 6px #000}#labWhy div{margin:2px 0}#labWhy b{color:#5fe0d0;font-weight:600}#labWhy .foe b{color:#ff8a7a}#labWhy small{color:#9db4c2}
body.land #labWhy{top:94px;font-size:12px}body.land #lab.open #labWhy{top:134px}
body.land #labTag{top:66px}body.land #labBar button{height:50px;margin:0}body.land #lab{font-size:15px}body.land #lab button,body.land #lab select{min-height:50px}body.land #labBar button{min-width:50px;padding:0 6px}body.land #labPan{width:min(340px,46vw)}body.land #lab.open #labBar{left:calc((100% - min(340px,46vw))/2)}body.land #lab.open #labLoad{left:calc((100% - min(340px,46vw))/2)}body.land #labPan .phead{padding:4px 6px}body.land #labPan .pfoot{padding:4px 6px}body.land #lab.open #labBar button{min-height:44px}body.land #labPan input[type=range]{height:44px}
`;

let seaSpec = null;   // 지금 연 전장의 바다 변수(전장 파일의 sea 칸)
export async function startLab(X) {
  const { RA, BY, P3, buildOf, specOf, partsOf, isSh } = X, SIM = RA.SIM;
  const env = { SIM, RA, BY, win: window };
  // 윤호가 바로 볼 수 있게 시험장에서는 새 계산을 켠 채로 시작(게임·3탄 기본값은 꺼짐): 방패 넉백 세기 4, 4족 늘 높은 자리 찾기
  if (SIM.fastOn) SIM.fastOn(); SIM.C.ammoHE.on = 1; SIM.C.rush.on = 1; SIM.C.roof.seek = 1; SIM.C.roof.high = 1; SIM.C.jump4.on = 1; SIM.C.aim.smash.trait = 1; SIM.C.support.ammo = 1; SIM.C.support.autoA = 1; SIM.C.blast.k = .18; SIM.C.size.on = 1; SIM.C.jump4.h = SIM.C.jump4.over = 7; SIM.C.shield.knock = 6; SIM.C.shield.pen = .3; SIM.C.multiFire = 0; { const M = BY['4연장 미사일'], W = SIM.C.weapons['4연장 미사일']; if (M) Object.assign(M.stats, { 일제사격_발: 8, 탄창: 8, 일제사격_간격: .25, 재장전초: 12 }); if (W) Object.assign(W, { mag: 8, rof: 4, reload: 12 }); }   /* 12-25 윤호 시험 설정을 기본으로(총괄 추천): 다리 몫 .18, 점프 7m, 방패 밀림 6·관통 .3, 동시 사격 감속 0, 미사일 8발·.25초·12초 */ SIM.C.bust.on = 1; SIM.C.sensor.hunt.on = 1; Object.assign(SIM.C.aim.phys.chem.slow, { spd: .12, dur: 5 });   /* 점착액 세게(3탄 'glue'와 같은 값) */   // blast.k: 게임 .3, 시험장 .24(4족 다리 파손 38→33%, 96판, 12-25)
  if (INF) { SIM.C.infuse.on = 1; if (/[?&]inf=1/.test(location.search)) Object.assign(SIM.C.infuse, { cap: .2, coat: 0, fire: { dur: 5 }, emp: { dur: 2.5 }, cold: { dur: 5, spd: .4 } }); startInfuse(SIM); }   // &inf=1 = 12-26 첫 값(PR 549)
  window.MSKILL.install(SIM).on = MSK ? 1 : 0;
  SIM.C.tod.on = 1;   // 전투 시간대(윤호 12-25)
  if (SIM.tactics()) SIM.C.tactic.on = 1;   // 상식적인 움직임(tactics.js)
  const SEA = installSea(SIM), seaDraw = seaView(SIM);   // 밀물·바다 안개(sea-vars.js)
  if (window.ANC3) window.ANC3.CFG.show = 1;   // 지지대 가까이 보기는 시험장에서만(윤호 확인 뒤 3탄)
  const V = await import('./maps/seoul-real/seoul-real-variants.js'), Q = new URLSearchParams(location.search);
  /* 3탄 전장 목록: STAGE3에 판이 늘면 저절로 한 줄 늘어남. PLACE는 실제 장소 이름과 주소 값(?map=), 없으면 판 이름을 그대로 씀 */
  const PLACE = { 골목: ['을지로', 'eulji'], 물길: ['청계천', 'cheong'], 빈터: ['서울역', 'station'] };
  const FIELDS = Object.entries(V.STAGE3).map(([stage, o]) => ({ stage, weather: o.weather, land: o.land, slug: (PLACE[o.land] || [, stage])[1], short: (PLACE[o.land] || [STAGE[stage] || stage])[0], city: '서울(3탄)', name: PLACE[o.land] ? `${STAGE[stage] || o.name} · ${PLACE[o.land][0]}` : STAGE[stage] || o.name || stage }));
  for (const f of (await import('./maps/full/index.js')).FULL) FIELDS.push({ ...f, stage: '판3', short: f.short || f.name });   // 정식판 도시 전장(maps/full, 시험장에서만)
  const CITIES = [...new Set(FIELDS.map(f => f.city))];
  const fieldOf = c => FIELDS.find(f => f.stage === c.stage && f.land === c.land);
  // 시간대(윤호 12-25 "전투 시간을 고를 수 있게"). 원래 시간대면 그 전장의 하늘 그대로, 다르면 낮·노을·밤 공용 하늘. fixTime = 시간대가 그 스테이지의 얼굴이라 못 바꾸는 곳
  const TIMEKO = { day: '낮', dusk: '노을', night: '밤' }, timeK = w => V.timeOf(w).k, fixTime = f => !!f && (f.fixTime || f.land === '빈터');
  function setTime(c, k) { const f = fieldOf(c); if (fixTime(f)) return false; c.weather = f && timeK(f.weather) === k ? f.weather : V.TIMES.find(t => t[1] === k)[0]; return true; }
  const SKYKO = { 해진직후: '해 진 직후', 갠밤: '맑은 밤', 비: '비 오는 밤', 밤비: '비 쏟아지는 밤', 붉은안개: '붉은 안개', 정전: '불 꺼진 밤' }, sky = w => SKYKO[w] || w;
  const { PLACES, placeOf } = await import('./maps/seoul-real/places.js');
  const setField = (c, f) => Object.assign(c, { stage: f.stage, layout: 'a', weather: f.weather, land: f.land });
  const ELKEY = { 부식: 'acid', 화염: 'fire', 전기: 'emp', 빙결: 'cold' }, chem = n => !!BY[n] && BY[n].family === '화학';
  /* 보스(정식판 docs/BOSS-KITS.md): 상대 자리에 부품 조립 대신 보스 한 기를 세움. 행동은 boss-kits.js(어둑시니는 boss-ai.js) */
  if (window.TITAN3) { await import('./boss-kits.js'); await import('./boss-kits-fx.js'); window.KITS3.install(SIM); await import('./foe-kits.js'); await import('./foe-kits-fx.js'); window.FOES3.install(SIM); }
  const BOSSES = [['', '없음(부품으로 조립)'], ['lord', '어둑시니 · 거대 추격'], ['imugi', '이무기 · 앵커 록 포대'], ['zmey', '즈메이 · 여러 무기'], ['draug', '드라우그 · 근접과 방패'], ['ace', '에이스 · 4족 고기동'], ['kama1', '가마이타치 하나 · 스텔스'], ['kama2', '가마이타치 둘 · 스텔스'], ['kama3', '가마이타치 셋 · 스텔스'], ['nuri', '누리 · 드론 지휘']], bossName = k => (BOSSES.find(b => b[0] === k) || BOSSES[0])[1].split(' · ')[0];
  const bossLegs = { 이족: '이족 하체', '4족': '4족 하체', 캐터필러: '캐터필러 하체' };
  function bossRig(k) { const who = k.replace(/^kama/, 'kama-'), L = (P3.boss || []).filter(p => k === 'lord' ? !p.who : p.who === who), by = t => L.find(e => e.part === t); if (!by('body')) return null;
    const W = L.filter(e => e.part === 'weapon').sort((a, b) => k === 'lord' ? 0 : 'rlc'.indexOf(a.id.slice(-1)) - 'rlc'.indexOf(b.id.slice(-1))); return { legs: by('legs').borrow || bossLegs[by('legs').type], body: '로리카 바디', head: '정찰 헤드', weps: W.map(e => ({ name: '다총열 기관포', ammo: '철갑탄' })), look: { legs: by('legs').name, body: by('body').name, head: by('head').name, weps: W.map(e => e.name) }, tall: 14.5, grade: 5 }; }
  function bossFoe(c) { const q = bossRig(c.boss); if (!q) return null; const spec = { ...specOf(q), livery: 'enemy2' }, build = buildOf(q), at = P3.by[q.look.body].sockets.arm_C, m = (c.bossHp || 100) / 100; if (at && spec.equip[2]) spec.equip[2].at = at;
    if (c.boss === 'lord') { build.bodyStat = { ...build.bodyStat, hp: Math.round(build.bodyStat.hp * m) }; SIM.C.titan.on = 1; } else window.KITS3.dress(SIM, build, c.boss, m); return { name: bossName(c.boss), spec, build, hp: null, dead: false }; }
  const def = () => ({ rival: '', boss: '', bossHp: 100, me: { ...fromPreset(0), dev: [{ el: 'fire', to: 1 }, { el: '', to: 0 }] }, foe: { ...fromPreset(1), dev: [{ el: 'emp', to: 0 }, { el: '', to: 0 }], elArm: 'cold' }, ammo: '', rev: 0, mode: 'fight', immortal: false, dist: 45, place: 'mid', stage: FIELDS[0].stage, layout: 'a', weather: FIELDS[0].weather, land: FIELDS[0].land });
  function fromPreset(i, list = PRESETS) { const [, legs, body, head, ...w] = list[i]; const G = w.filter(n => BY[n] && !isSh(n) && !chem(n)), lite = Math.max(0, G.indexOf([...G].sort((a, b) => BY[a].stats.무게 - BY[b].stats.무게)[0])), D = INF ? w.filter(chem).slice(0, 2).map(n => ({ el: ELKEY[BY[n].stats.속성] || 'acid', to: lite })) : [];   // 화학 무기가 든 조립은 그 속성의 장치를 가장 가벼운 무기에 붙인 것으로 바꿈
    return { legs, body, head, armor: 'base', weps: [0, 1, 2, 3, 4, 5].map(k => (INF ? w.filter(n => !chem(n)) : w)[k] || ''), dev: [0, 1].map(i => D[i] || { el: '', to: 0 }), elArm: '' }; }
  const cfg = def(); { const m = Q.get('map') || (Q.has('canal') && '물길'), f = m && (FIELDS.find(f => f.slug === m) || FIELDS.find(f => [f.stage, f.land, STAGE[f.stage]].includes(m))); if (f) setField(cfg, f); const k = Q.get('boss'); if (BOSSES.some(b => b[0] === k)) setBoss(cfg, k); const t = V.TIMES.find(t => t.includes(Q.get('time'))); if (t && setTime(cfg, t[1])) cfg.place = 'random'; }   // &time=day|dusk|night: 시간대를 골라 서로 찾기부터
  function setRival(c, k, field) { const was = RIVAL[c.rival]; c.rival = k; if (was && was.boss) { c.boss = ''; c.bossHp = 100; } if (!k) return void Object.assign(c.foe, fromPreset(1)); const v = RIVAL[k], f = field && FIELDS.find(f => f.slug === v.map); if (v.boss) { setBoss(c, v.boss); c.rival = k; c.bossHp = v.hp; c.foe = { ...c.foe, elArm: '' }; c.dist = 45; if (f) setField(c, f); return; } c.boss = ''; c.foe = { ...fromPreset(0, [v.rig]), armor: v.armor, dev: [{ el: '', to: 0 }, { el: '', to: 0 }], elArm: '' }; c.dist = v.dist || 45; if (f) setField(c, f); }
  if (RIVAL[Q.get('rival')]) { setRival(cfg, Q.get('rival'), !Q.get('map')); cfg.me = { ...cfg.me, ...fromPreset(1) }; }   // 내 기체는 장치 없는 보통 조립에서 시작(&me=, &melee=로 바꿀 수 있음)
  const rivalText = c => c.rival && window.FOES3 ? FOES3.TEXT[RIVAL[c.rival].kit] : null;
  function setBoss(c, k) { if (k) c.rival = ''; c.boss = k; const st = /^kama/.test(k); if (st) c.place = 'random'; else if (c.place === 'random') c.place = 'mid'; }   // 스텔스 보스는 서로 찾기부터
  for (const k of ['me', 'foe']) { const i = Q.get(k); if (i && KITS[i - 1] && (BY[KITS[i - 1][1]] || {}).full) cfg[k] = fromPreset(i - 1, KITS); }   // 주소 &me=1~36 &foe=1~36: 등급별 조립으로 시작
  { const n = { mace: '이족 철퇴+총', sword: '도검', lance: '랜스' }[Q.get('melee')], i = PRESETS.findIndex(p => p[0] === n); if (i >= 0) cfg.me = { ...cfg.me, ...fromPreset(i) }; }   // &melee=mace|sword|lance: 근접 기술을 바로 해 보는 조립
  // cfg = 패널에서 고르는 중, live = 지금 싸우는 판에 적용한 것. '적용 후 다시'를 누르면 cfg가 live가 됨
  const copy = o => JSON.parse(JSON.stringify(o));
  let live = copy(cfg), auto = false, sneakPlace = false,   /* 스텔스 조합이 시작 위치를 '서로 찾기'로 바꿔 둔 상태 */
    tab = 'mech';
  const pending = () => JSON.stringify(cfg) !== JSON.stringify(live);

  // 부품 조합 → 게임의 기체. 포탑형은 휘두르는 무기를 못 달아 브레이커로 바꿈(조립 화면과 같은 규칙)
  const wepMax = r => SIM.wepSlots(BY[r.body].stats, BY[r.legs].stats);   // 무기 칸: 캐터필러+포탑형이면 6
  const rig = r => {
    const turret = (SIM.C.bodyType[BY[r.body].bodyType] || {}).noSwing;
    let w = r.weps.slice(0, wepMax(r)).filter(n => BY[n] && !(INF && chem(n))).map(n => turret && BY[n].family === '근접' && (!BY[n].stats.미는힘 || BY[n].stats.손 === '양손') ? HB : n);
    const big = w.find(n => BY[n].stats.손 === '양손'); if (big) w = [big, ...w.filter(n => !isSh(n) && BY[n].family !== '근접')].slice(0, Math.max(1, wepMax(r) - 1));   // 양손 무기: 무기 칸 두 개를 차지하고 방패·다른 근접 무기와 같이 못 닮
    if (!w.some(n => !isSh(n))) w = [SM, ...w].slice(0, wepMax(r));
    // 방패는 팔 달린 인간형이 팔마다 하나씩 두 개, 나머지는 하나. 두 개면 방패가 팔(0·1), 무기는 등(2부터)
    const shields = w.filter(isSh).slice(0, (SIM.C.bodyType[BY[r.body].bodyType] || {}).arm ? 2 : 1), guns = w.filter(n => !isSh(n)), two = shields.length > 1;
    const arm = (shields.length || big) && (SIM.C.bodyType[BY[r.body].bodyType] || {}).arm, sSlot = two ? [0, 1] : [1], gSlot = [0, 1, 2, 3, 4, 5].filter(k => !sSlot.includes(k));   // 팔 달린 바디는 방패를 팔에(하나면 왼팔)
    const at = r.weps.slice(0, wepMax(r)).flatMap((n, i) => BY[n] && !(INF && chem(n)) ? [i] : []), gap = !shields.length && !big && at.length === guns.length && at.some((k, i) => k !== i);   // 앞 칸을 비워 두면(무기 1 없음) 그 자리를 빈손으로 남김
    return { legs: r.legs, body: r.body, head: r.head, armor: r.armor, weps: [...guns.map((name, i) => ({ name, ammo: '철갑탄', ...(arm ? { slot: gSlot[i] } : gap ? { slot: at[i] } : {}) })), ...shields.map((name, i) => ({ name, ammo: '철갑탄', ...(arm ? { slot: sSlot[i] } : {}) }))] };
  };
  // 속성 장치와 속성 장갑: 장치 최대 두 개, 붙일 무기를 고름(둘을 한 무기에 붙이면 게이지를 반씩 채움)
  const gunsIn = r => rig(r).weps.filter(w => !isSh(w.name)), toOf = (r, d) => Math.min(+d.to || 0, gunsIn(r).length - 1);
  const buildFor = (r, q = rig(r)) => { const b = buildOf(q); if (!INF) return b; for (const d of r.dev || []) if (d.el) { const w = b.weapons[toOf(r, d)]; w.inf = [...(w.inf || []), d.el]; } if (r.elArm) b.elArmor = r.elArm; return b; };
  const gunName = (r, i) => PARTN.plain(gunsIn(r)[i].name), devText = r => (r.dev || []).filter(d => d.el).map(d => `${ELEM[d.el].n} 장치(${gunName(r, toOf(r, d))})`).concat(r.elArm ? [`${ELEM[r.elArm].n} 장갑`] : []);
  const scout = c => !INF || !SIM.C.infuse.on ? '' : c.boss ? (c.foe.elArm ? `${ELEM[c.foe.elArm].n} 장갑` : '') : devText(c.foe).join(', ');   // 정찰에 보이는 상대의 속성
  // 상대 특수탄을 고르면 화학 분사기를 달아 줌(자리가 없으면 마지막 무기 대신)
  const foeRig = c => { if (!c.ammo) return c.foe; const w = c.foe.weps.slice(0, wepMax(c.foe)).map(n => n || ''); if (!w.includes(VIPER)) { let i = w.indexOf(''); if (i < 0) { i = w.length - 1; while (i > 0 && isSh(w[i])) i--; } w[i] = VIPER; } return { ...c.foe, weps: w }; };
  const make = () => {
    const one = (r, name, extra) => { const q = rig(r); if (name === '내 기체' && on('booster')) q.booster = 1; const b = buildFor(r, q); if (q.booster) b.booster = 1; return { name, spec: specOf(q), build: b, hp: null, dead: false, ...extra }; };
    const foe = live.boss && bossFoe(live) || one(foeRig(live), '상대'); if (live.boss && INF && live.foe.elArm) foe.build.elArmor = live.foe.elArm; foe.spec = { ...foe.spec, livery: 'enemy2' }; if (window.FOES3) { FOES3.night(SIM, live.rival === 'night'); if (live.rival && !RIVAL[live.rival].boss) foe.build.boss = RIVAL[live.rival].kit; }
    return { my: [one(live.me, '내 기체')], en: [foe] };
  };

  // ── 한 판 차리기 ──
  let seed = 1, stepN = 0, log = [], replay = null, rate = 1, paused = false, closing = false, busy = false, shownVariant = null, anchor = null;
  const variant = () => `${live.stage}/${live.layout}/${live.weather || V.VARIANTS[live.stage].weather[0]}${live.land ? '/' + live.land : ''}${live.land && live.weather !== (fieldOf(live) || live).weather ? '/1' : ''}`;
  const simOpt = () => ({ aim: !!window.AIM && on('aim'), ult: !window.AIM, last: on('last') ? { A: true, B: true } : undefined, support: on('sup') ? { A: { build: buildFor(live.me), name: '지원 기체' }, B: { build: buildFor(foeRig(live)), name: '상대 지원' } } : undefined });
  const on = id => TOGGLES.find(t => t.id === id).value;

  function setTod(S) { const m = RA.B3 && RA.B3.map, t = V.timeOf(live.weather, m && m.sky); S.tod = SIM.C.tod.on ? { k: t.k, sun: t.sun } : null; S.weather = SIM.C.tod.on ? t.wx : null; }   // 고른 하늘을 계산에도: 낮·노을·밤, 비·안개
  function place(S) {   // 시작 거리·자리. 게임 무작위를 고르면 계산이 정한 자리를 그대로 씀
    const A = S.A, B = S.B;
    if (live.place !== 'random') {
      const W = SIM.C.arena, D = SIM.C.depth, d = Math.min(live.dist, W - 10);
      const cx = live.place === 'left' ? d / 2 + 8 : live.place === 'right' ? W - d / 2 - 8 : W / 2;
      A.x = cx - d / 2; B.x = cx + d / 2; A.y = B.y = D / 2; A.hL = A.hT = 0; B.hL = B.hT = Math.PI;
    }
    if (live.place !== 'random') A.spot = B.spot = true;   // 마주 보기는 바로 서로 알아본 상태에서 시작(서로 찾기는 계산이 정한 대로)
    if (live.immortal) for (const bot of [B]) for (const k in bot.max) { bot.max[k] *= 1000; bot.hp[k] *= 1000; }
    anchor = { x: B.x, y: B.y };
  }
  function hold(S) {   // 서 있는 상대: 안 움직이고 안 쏨
    const B = S.B; B.t.stag = 1e9; B.pat.next = 1e9; B.x = anchor.x; B.y = anchor.y; B.vx = B.vy = 0;
  }
  const apply = e => { replayCall = true; try { SIM0[e.fn](RA.B3.S, ...e.args); } finally { replayCall = false; } };
  const onStep = S => {
    if (replay && replay.on) { while (replay.i < replay.log.length && replay.log[replay.i].n <= stepN) apply(replay.log[replay.i++]); if (stepN >= replay.end) endReplay(); }
    if (live.mode === 'still') hold(S);
    stepN++;
  };

  // 사람이 누른 조작(탄 쏘기·지원·자폭·명령)을 적어 두어야 '다시 보기'가 같은 장면이 됨
  const SIM0 = {}; let replayCall = false;
  for (const fn of ['anchorHit', 'aimShot', 'order', 'supportFire', 'selfDestruct', 'ult', 'drive', 'chipCover']) {
    SIM0[fn] = SIM[fn];
    SIM[fn] = (S, ...args) => { const live = RA.B3 && S === RA.B3.S; if (live && replay && !replayCall && args[0] !== 'B') return false; if (live && !replay && !replayCall && args[0] !== 'B') log.push({ n: stepN, fn, args: copy(args) }); return SIM0[fn](S, ...args); };
  }

  const pre = () => ({
    map: 'seoul', variant: variant(), make, slice: true, title: '전투 시험장', music: (i => i < 0 ? null : { battle: 'seoul_' + (i + 1), final: 'seoul_' + (i + 1) })(FIELDS.findIndex(f => f.land === live.land)), seed, simOpt: simOpt(), onStep,
    onStart: (S, b) => {
      place(S); setTod(S); SEA.begin(S, on('sea') ? seaSpec : null);
      S.anchorUI = { A: on('hand') };
      if (live.ammo) S.aimKit = { ...S.aimKit, B: [live.ammo] };   // 상대가 골라 쏘는 탄을 그것만으로
      if (live.mode === 'still') hold(S);
      stepN = 0; if (!replay) log = [];   // 불러오는 사이 옛 전투에 들어간 조작은 버림(남으면 걸음 번호가 뒤섞여 다시 보기에서 뒤의 조작이 막힘)
      if (replay) {   // 다시 보기: 화면 없이 그 앞까지 계산만 돌린 뒤 천천히 보여 줌
        replay.on = true;   // 새 전투가 열린 뒤에만 적어 둔 조작을 씀(불러오는 동안 옛 전투가 먼저 써 버리지 않게)
        const from = Math.max(0, replay.end - Math.round(6 / SIM.C.dt));
        while (stepN < from && !S.over) { SIM.aiOrders(S, 'B'); onStep(S); SIM.step(S); }
        b.evIdx = S.events.length;
      }
    },
    onEnd: () => {
      if (replay) endReplay();   // 이미 끝난 판의 '마지막 장면': 판이 끝나는 걸음에서는 onStep이 더 안 불려, 여기서 끝내지 않으면 다시 보기가 안 풀림
      if (on('loop')) return setTimeout(() => restart(), 600);
      const won = RA.B3.S.winner === 'A', WK = keyTally(newKey(), RA.B3.S), loss = !won && live.rival && window.FOES3 && FOES3.lossLine(RA.B3.S, 'B', RIVAL[live.rival].kit), key = loss ? { t: loss } : keyLine(WK, won);   // 이번 판 승패 요인 한 줄(win-key.js, 3탄 결과 화면과 같음)
      const be = RA.endPanel(`<div class="rs">${keyHTML(key && key.t, won)}<h3>${won ? '내 기체 승리' : '상대 승리'}</h3><div class="row"><button class="big" data-l="again">다시 싸우기</button><button class="alt" data-l="parts">부품 바꾸기</button><button class="alt" data-l="replay">마지막 장면</button></div></div>`);
      putReport(be, WK, won);
      be.querySelector('[data-l=parts]').onclick = () => { tab = 'mech'; open(true); };
      be.querySelector('[data-l=again]').onclick = () => restart(); be.querySelector('[data-l=replay]').onclick = () => startReplay();
    },
    onClose: () => { if (!closing) { open(true); msg('전투를 닫았습니다. 다시 단추를 누르세요'); } },
    onFrame: b => { seaDraw.tick(LOOK.on ? null : b); look(b); },
    cam: (b, ov, dt) => LOOK.cam(b, ov, dt),
    timeScale: () => paused ? 0 : replay ? .5 * rate : rate,
    progress: (t, k) => loading(t, k),
  });

  async function start(full) {
    if (busy) return; busy = true;
    try {
      const quick = !full && RA.B3 && shownVariant === variant();
      if (quick) msg('다시 시작하는 중…'); else loading('부품 모델 받는 중', .03);
      await P3.needToon([...(on('booster') ? ['등 부스터'] : []), ...partsOf(rig(live.me)), ...partsOf(live.boss && bossRig(live.boss) || rig(foeRig(live)))]);
      document.body.classList.remove('titleOn');
      { const p = PLACES[live.land] && await placeOf(live.land); seaSpec = p && p.sea || null; }
      if (SIM.C.sensor) SIM.C.sensor.mode = live.place === 'random' || on('sea') && seaSpec && seaSpec.fog ? 'sensor' : 'timer';   /* 바다 안개가 있는 곳은 마주 보고 시작해도 놓칠 수 있음 */   // 계산이 판을 만들기 전에 정해야 함
      if (quick) RA.restart3(pre());
      else { loading('전장 짓는 중', .08); await new Promise(r => setTimeout(r, 30)); closing = true; if (RA.B3) RA.close3D(); closing = false; shownVariant = variant(); await RA.open3D(pre()); }
      msg(replay ? '다시 보기 (절반 빠르기)' : rivalText(live) ? `정찰: ${rivalText(live).scout}` : scout(live) ? `정찰: 상대에게서 ${scout(live)} 포착` : '', replay ? 0 : rivalText(live) ? 7 : 5);
    } catch (e) { console.error(e); if (/webgl/i.test(e.message || e)) gpuNote('이 브라우저에서 3D를 켤 수 없습니다'); else msg('열지 못했습니다: ' + (e.message || e)); }
    loading(); busy = false; render();
  }
  function restart() { if (busy) return; live = copy(cfg); if (LOOK.on) LOOK.title(); replay = null; log = []; seed = 1 + Math.floor(Math.random() * 1e9); paused = false; return start(); }
  function startReplay() { if (!RA.B3 || busy) return; const end = replay ? replay.end : stepN; replay = { log: replay ? replay.log : log, i: 0, end }; paused = false; start(); }
  function endReplay() { log = replay.log.slice(); replay = null; msg('다시 보기 끝 · 이어서 진행', 2); render(); }

  // ── 화면 ──
  const st = document.createElement('style'); st.textContent = CSS + KEY_CSS; document.head.appendChild(st);
  const ui = document.createElement('div'); ui.id = 'lab';
  ui.innerHTML = `<div id="labBar"><button data-b="menu">설정</button><button data-b="again" class="go">다시</button><button data-b="pause">멈춤</button><button data-b="r.25">×¼</button><button data-b="r.5">×½</button><button data-b="r1">×1</button><button data-b="speed">×1</button><button data-b="replay">방금 장면</button></div><div id="labPan"></div><button id="labRing" hidden><i></i><span>사격 통제</span></button><div id="labAnchor"></div><div id="labWhy"></div><div id="labMsg"></div><div id="labTag"></div><div id="labGpu" hidden></div><div id="labLoad" hidden><b></b><u><i></i></u><small></small></div>`;
  document.body.appendChild(ui);
  const $ = s => ui.querySelector(s);
  $('#labTag').textContent = buildTag().replace(/^3탄/, '시험장');
  const LOOK = setupLook({ RA, SIM, P3, buildOf, specOf, partsOf, ui, msg, name: () => (fieldOf(live) || { name: V.VARIANTS[live.stage].name }).name,
    /* 크기 비교용 기체가 설 자리(전투 좌표): 두 기체가 싸움을 시작하는 가운데 둘레. 서울역은 버스·승강장이 나란히 보이는 네거리 */
    spots: (S, i) => { const o = (fieldOf(live) || {}).spots; if (o) return [SIM.C.arena / 2 + o[i][0], SIM.C.depth / 2 + o[i][1]]; const c = live.land === '빈터' ? [SIM.C.arena / 2 + 23, SIM.C.depth / 2 - 6] : [(S.A.x + S.B.x) / 2, (S.A.y + S.B.y) / 2]; return [c[0] + (live.land === '물길' ? [-31, -18, 18, 32] : [-18, -6, 6, 20])[i], c[1]];   /* 물길은 가운데 도랑을 피해 양쪽 길에 */ },
    fields: FIELDS, now: () => fieldOf(live), go: f => goField(f),
    fight: () => { LOOK.set(false); restart(); } });
  ui.addEventListener('lookmenu', () => { tab = 'mech'; const o = !ui.classList.contains('open'); open(o); if (o) $('#labFields').scrollIntoView({ block: 'start' }); });
  const goField = f => { setField(cfg, f); restart(); };
  const TABS = [['mech', '기체·전장'], ['sys', '시스템'], ['num', '값 조절']];
  $('#labPan').innerHTML = `<div class="phead">${TABS.map(([k, n]) => `<button data-tab="${k}">${n}</button>`).join('')}<button data-close aria-label="닫기">×</button></div><div class="pbody"></div>`
    + `<div class="pfoot"><textarea data-text hidden readonly></textarea><div class="row"><button data-apply class="go">적용 후 다시</button><button data-copy>값 복사</button><button data-reset>처음 값으로</button></div></div>`;
  let loadT = 0, loadAt = 0;
  function loading(t, k) {   // 불러오는 단계와 지난 시간. 글 없이 부르면 닫음
    const box = $('#labLoad');
    if (!t) { clearInterval(loadT); loadT = 0; box.hidden = true; return; }
    if (!busy) return;
    const tick = () => { box.querySelector('small').textContent = `${Math.round((performance.now() - loadAt) / 1000)}초 지남. 처음 한 번은 오래 걸릴 수 있습니다`; };
    if (!loadT) { loadAt = performance.now(); loadT = setInterval(tick, 500); tick(); }
    msg(''); box.hidden = false; box.querySelector('b').textContent = t; box.querySelector('i').style.width = Math.round(Math.max(.03, Math.min(1, k)) * 100) + '%';
  }
  let msgT = 0;
  function msg(t, sec) { const m = $('#labMsg'); clearTimeout(msgT); m.textContent = t; m.style.display = t ? 'block' : 'none'; if (t && sec) msgT = setTimeout(() => { m.style.display = 'none'; }, sec * 1000); }
  $('#labBar').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.b; b.blur();
    if (k === 'speed') { rate = rate === 1 ? .5 : rate === .5 ? .25 : 1; paused = false; }
    else if (k === 'menu') { open(!ui.classList.contains('open')); } else if (k === 'again') restart(); else if (k === 'replay') startReplay();
    else if (k === 'pause') paused = !paused; else if (k[0] === 'r') { rate = +k.slice(1); paused = false; }
    marks();
  };
  function marks() { for (const b of ui.querySelectorAll('#labBar button')) { const k = b.dataset.b; if (k === 'speed') b.textContent = rate === 1 ? '×1' : rate === .5 ? '×½' : '×¼'; b.classList.toggle('on', k === 'pause' ? paused : k === 'menu' ? ui.classList.contains('open') : k[0] === 'r' && k !== 'replay' && !paused && rate === +k.slice(1)); } }
  function open(v) { ui.classList.toggle('open', v); document.body.classList.toggle('labOpen', v); dispatchEvent(new Event('resize')); render(); marks(); }   // 고르는 판이 열리면 전투 화면을 그만큼 좁혀 가리지 않음
  // 게임의 단축키(스페이스·숫자)가 고르는 칸의 키 조작을 가로채지 않게
  $('#labPan').addEventListener('keydown', e => e.stopPropagation());

  const parts = (part) => P3.list.filter(p => p.part === part && p.std && !p.boss);
  const starOf = p => p.full ? p.star + '성' : '체험판 부품', kindOf = p => p.form && p.part === 'head' ? p.form : p.bodyType ? { humanoid: '인간형', turret: '포탑형', core: '코어형' }[p.bodyType] : p.type;
  const opts = (list, cur, none) => (none ? `<option value="">${none}</option>` : '') + [...new Set(list.map(starOf))].map(g => { const o = list.filter(p => starOf(p) === g).map(p => `<option value="${p.name}"${p.name === cur ? ' selected' : ''}>${PARTN.plain(p.name)}${p.full ? ' · ' + kindOf(p) : ''}</option>`).join(''); return `<optgroup label="${g}">${o}</optgroup>`; }).join('');
  const armorOf = (body, k) => SIM.armorStep(BY[body].stats, k), KO = { thin: '얇게', base: '기본', thick: '두껍게' };
  function side(key, title) {
    const r = cfg[key], q = rig(r), l = SIM.loadOf(buildFor(r, q));
    return `<h3>${title}</h3><div class="row">${PRESETS.map((p, i) => `<button data-pre="${key}:${i}">${p[0]}</button>`).join('')}</div>`
      + (BY[KITS[0][1]].full ? `<label>등급별 조립<select data-kit="${key}"><option value="">0.5~5성 새 부품으로 고르기</option>${[...new Set(KITS.map(k => k[0]))].map(s => `<optgroup label="${s}성">${KITS.map((k, i) => k[0] === s ? `<option value="${i}"${k[1] === r.legs && k[2] === r.body && k[4] === r.weps[0] ? ' selected' : ''}>${kitName(k)}</option>` : '').join('')}</optgroup>`).join('')}</select></label>` : '')
      + [['legs', '하체'], ['body', '바디'], ['head', '관제 모듈']].map(([k, n]) => `<label>${n}<select data-part="${key}:${k}">${opts(parts(k), r[k])}</select></label>`).join('')
      + (SIM.armorStep ? `<div class="arm"><span>장갑</span>${Object.entries(KO).map(([k, n]) => { const a = armorOf(q.body, k); return `<button data-arm="${key}:${k}" class="${(r.armor || 'base') === k ? 'on' : ''}">${n}<small>${a.mm}mm<br>무게 ${Math.round(a.wt)}</small></button>`; }).join('')}</div>` : '')
      + Array.from({ length: wepMax(r) }, (_, i) => i).map(i => `<label>무기 ${i + 1}<select data-wep="${key}:${i}">${opts(parts('weapon').filter(p => !(INF && p.family === '화학')), r.weps[i], '없음')}</select></label>`).join('')
      + (INF && SIM.C.infuse.on ? devRows(key, r) : '')
      + `<p>무게 ${Math.round(l.tot)} / 적재 ${l.load}${l.over > 0 ? ` · 과적 속도 -${Math.round(l.spdCut * 100)}%` : ''}</p>` + (q.weps.some(w => BY[w.name].stats.손 === '양손') ? '<p>양손 무기는 무기 칸 둘을 차지하고 방패와 함께 달 수 없습니다.</p>' : '');
  }
  const elOpts = (cur, none) => `<option value="">${none}</option>` + Object.entries(ELEM).map(([k, e]) => `<option value="${k}"${cur === k ? ' selected' : ''}>${e.n}</option>`).join('');
  const armRow = (key, r) => `<label>속성 장갑<select data-elarm="${key}">${elOpts(r.elArm, '없음')}</select></label>`;
  const devRows = (key, r) => `<h3>속성 장치</h3>` + r.dev.map((d, i) => `<label>장치 ${i + 1}<select data-dev="${key}:${i}:el">${elOpts(d.el, '없음')}</select></label>` + (d.el ? `<label>붙일 무기<select data-dev="${key}:${i}:to">${gunsIn(r).map((g, k) => `<option value="${k}"${toOf(r, d) === k ? ' selected' : ''}>${k + 1}번 ${PARTN.plain(g.name)}</option>`).join('')}</select></label>` : '')).join('') + armRow(key, r)
    + `<p>준 피해만큼 상대의 속성 게이지가 차고, 다 차면 효과가 터집니다. 부식은 장갑을 녹이고, 화염은 불태우고, 전기는 사격을 막고, 빙결은 느리게 합니다. 장치를 붙인 무기는 관통력이 ${Math.round((1 - SIM.C.infuse.pen) * 100)}% 줄고, 부서지면 내 로봇에 효과가 샙니다. 속성 장갑은 고른 속성의 효과를 ${Math.round(SIM.C.infuse.armor * 100)}% 줄입니다.</p>`;
  const num = (s, v) => +v.toFixed(s.step < 1 ? 2 : 0);
  let defaults = null; const opened = new Set(['여러 무기 동시 사격']);
  const shown = () => SLIDERS.filter(s => !s.ready || s.ready(env)), groups = () => { const m = new Map(); for (const s of shown()) { const g = s.group || ''; if (!m.has(g)) m.set(g, []); m.get(g).push(s); } return [...m].sort((a, b) => !a[0] - !b[0]); };
  const slider = s => { const v = num(s, s.get(env)); return `<div class="sl"><div><span>${s.label}</span><b data-out="${s.id}">${v}${s.unit}</b></div><input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" data-sl="${s.id}">${s.note ? `<small data-note="${s.id}">${s.note(env)}</small>` : ''}${s.build ? '<small>\'적용 후 다시\'를 눌러야 바뀜</small>' : ''}</div>`; };
  let drawn = '';
  function render() {
    if (!ui.classList.contains('open') || !RA.B3) return;
    const pan = $('#labPan'), box = pan.querySelector('.pbody'), top = drawn === tab ? box.scrollTop : 0, V1 = V.VARIANTS[cfg.stage], sel = (k, list) => `<select data-cfg="${k}">${list.map(([v, n]) => `<option value="${v}"${String(cfg[k]) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    /* 세부: 전장을 고르면 다 맞춰지므로 접어 둠. 엄폐물 자리는 장소 파일이 직접 놓은 전장에서는 고를 것이 없어 숨김 */
    const detail = now => { const own = PLACES[cfg.land] && (typeof PLACES[cfg.land] === 'function' || PLACES[cfg.land].covers), base = now ? now.weather : V1.weather[0], ws = [...new Set([base, ...Object.values(V.STAGE3).map(s => s.weather), ...V1.weather])], w = V.pickVariant(cfg.stage, { layout: cfg.layout, weather: cfg.weather, land: cfg.land }).weather;
      return fixTime(now) ? '' : `<details data-g="field"${opened.has('field') ? ' open' : ''}><summary>자세히(선택)</summary><label>시간·날씨${sel('weather', ws.map(x => [x, sky(x) + (x === base ? ' (원래)' : '')]))}</label><p>${w.note || '맑게 갠 밤, 간판 절반이 켜짐'}. 화면과 함께 보이는 거리도 바뀝니다(비·안개는 센서를 더 가림).</p>`
        + (own ? '' : `<label>엄폐물 자리${sel('layout', Object.entries(V1.layouts).map(([k, v], i) => [k, `${i + 1}번 · ${v.name}`]))}</label><p>숨을 수 있는 차·방호벽·초소가 놓이는 위치입니다. 게임에서는 셋 가운데 하나가 무작위로 나옵니다.</p>`) + '</details>'; };
    const TIP = { day: '멀리까지 잘 보이고 먼 거리 사격이 잘 맞습니다. 스텔스는 잘 들킵니다', dusk: '해를 마주 보면 눈이 부셔 상대가 잘 안 보입니다. 해를 등지는 쪽이 먼저 찾습니다. 긴 그림자 때문에 달리는 상대를 맞히기 어려워 근접 기체가 파고들기 좋습니다', night: '보이는 거리가 짧고 먼 사격이 덜 맞습니다. 스텔스가 잘 숨고, 쏘면 불빛에 자리가 드러납니다' };
    const times = now => { const k = timeK(cfg.weather), fx = fixTime(now); return `<h3>전투 시간대</h3><div class="tg row3">${V.TIMES.map(([, t]) => `<button data-time="${t}" class="${k === t ? 'on' : ''}"${fx && k !== t ? ' disabled' : ''}>${TIMEKO[t]}</button>`).join('')}</div><p>${fx ? '이 전장은 시간대가 정해져 있습니다. ' : ''}${SIM.C.tod.on ? TIP[k] + '.' : '시간대 효과를 꺼 두어 하늘만 바뀝니다.'}</p>`; };
    const fields = () => { const now = fieldOf(cfg); return `<h3 id="labFields">전장</h3>${CITIES.length > 1 ? `<label>도시<select data-city>${CITIES.map((c, i) => `<option value="${i}"${now && now.city === c ? ' selected' : ''}>${c}</option>`).join('')}</select></label>` : ''}<div class="tg">${FIELDS.map((f, i) => now && f.city !== now.city ? '' : `<button data-field="${i}" class="${now === f ? 'on' : ''}">${f.name}<small> ${sky(f.weather)}</small></button>`).join('')}</div><div class="row" style="margin-top:6px"><button data-look class="${LOOK.on ? 'on' : ''}">${LOOK.on ? '둘러보는 중 (누르면 전투로)' : '전투 없이 둘러보기'}</button></div>` + times(now) + detail(now); };
    const bossMoves = () => { const L = live.boss && live.boss === cfg.boss && live.boss !== 'lord' ? Object.keys(SIM.C.kits[live.boss]).filter(k => window.KITFX.SAY[k] || /^(fog|jam|vent|mend)$/.test(k)) : []; return L.length ? `<p>공격 하나를 바로 보기</p><div class="row">${L.map(k => `<button data-atk="${k}">${(window.KITFX.SAY[k] || window.KITFX.NOTE[k])[0]}</button>`).join('')}</div>` : ''; };
    const mech = () => fields() + `<label class="auto"><input type="checkbox" data-auto${auto ? ' checked' : ''}> 바꾸면 바로 다시 시작</label>` + (scout(cfg) ? `<p class="scout"><b>정찰</b> 상대에게서 포착: ${scout(cfg)}</p>` : '') + side('me', '내 기체') + `<h3>스테이지 상대</h3><label>상대할 유형<select data-rival>${RIVALS.map(([k, n]) => `<option value="${k}"${cfg.rival === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` + (rivalText(cfg) ? `<p class="scout"><b>정찰</b> ${rivalText(cfg).scout}</p>` : '') + `<h3>보스</h3><label>상대할 보스<select data-boss>${BOSSES.map(([k, n]) => `<option value="${k}"${cfg.boss === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` + (cfg.boss ? `<div class="sl"><div><span>보스 내구</span><b data-out="bossHp">${cfg.bossHp}%</b></div><input type="range" min="40" max="200" step="10" value="${cfg.bossHp}" data-bosshp></div>` + (INF && SIM.C.infuse.on ? armRow('foe', cfg.foe) : '') + bossMoves() : side('foe', '상대'))
      + `<label>상대 행동${sel('mode', [['fight', '전투(기본)'], ['still', '가만히 서 있음']])}</label><div class="row"><button data-imm class="${cfg.immortal ? 'on' : ''}">쓰러지지 않는 상대</button></div>` + (INF ? '' : `<label>상대 탄${sel('ammo', CHEM)}</label>`) + (cfg.ammo ? '<p>상대에게 화학 분사기를 달고, 약점 원에는 이 탄만 쏩니다(가끔, 2번까지). \'약점 원·탄 고르기\'가 켜져 있어야 합니다.</p>' : '')
      + '<h3>전투 시작</h3>'
      + `<label>시작 위치${sel('place', [['mid', '가운데'], ['left', '왼쪽 끝'], ['right', '오른쪽 끝'], ['random', '무작위, 서로 찾기부터(기본)']])}</label>`
      + `<div class="sl"><div><span>시작 거리</span><b data-out="dist">${cfg.dist}m</b></div><input type="range" min="5" max="120" step="5" value="${cfg.dist}" data-dist></div>`;
    const sys = () => `<h3>켜고 끄기</h3><div class="tg">${TOGGLES.map(t => { const ok = !t.ready || t.ready(env), v = ok && (t.get ? t.get(env) : t.value); return `<button data-tg="${t.id}" class="${v ? 'on' : ''}"${ok ? '' : ' disabled'}>${v ? '켬' : '끔'} · ${t.label}${ok ? '' : ' (만드는 중)'}</button>`; }).join('')}</div>`;
    const nums = () => `<h3>값 조절 (바로 적용)</h3>${groups().map(([g, list]) => { const h = list.map(slider).join(''); return g ? `<details data-g="${g}"${opened.has(g) ? ' open' : ''}><summary>${g}</summary>${h}</details>` : h; }).join('')}`;
    box.innerHTML = { mech, sys, num: nums }[tab]();
    box.scrollTop = top; drawn = tab; foot();
  }
  function foot() {
    for (const b of ui.querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === tab);
    const a = ui.querySelector('[data-apply]'); a.classList.toggle('wait', pending()); a.textContent = pending() ? '적용 후 다시 ●' : '적용 후 다시';
  }
  function text() {
    const rigT = r => { const q = rig(r); return [q.legs, q.body + (r.armor && r.armor !== 'base' ? `(장갑 ${KO[r.armor]})` : ''), q.head, ...q.weps.map(w => PARTN.plain(w.name)), ...(INF ? devText(r) : [])].join(' / '); };   // 복사하는 값은 지금 싸우는 판(live) 기준
    return [`[전투 ${$('#labTag').textContent}]`, `내 기체: ${rigT(live.me)}`, `상대: ${live.boss ? `보스 ${bossName(live.boss)}(내구 ${live.bossHp}%)` : rigT(live.foe)}`, `전장: ${LOOK.name()} · ${sky(live.weather)} · 거리 ${live.dist}m`, ...(live.ammo ? [`상대 탄: ${CHEM.find(c => c[0] === live.ammo)[1]}`] : []),
      ...shown().map(s => { const v = num(s, s.get(env)), d = defaults[s.id]; return `${s.group ? s.group + ' · ' : ''}${s.label}: ${v}${s.unit}${v !== d ? ` (원래 ${d}${s.unit})` : ''}`; }),
      ...(RA.B3 ? RA.B3.S.events.filter(e => e.type === 'think').slice(-20).map(e => `${e.t.toFixed(1)}초 ${e.who === 'A' ? '내 기체' : '상대'}: ${e.act} (${e.why || ''})${e.gain != null ? ` 얻는 것 ${e.gain} 위험 ${e.risk}` : ''}`) : []),
      `끈 것: ${TOGGLES.filter(t => t.get && !t.get(env)).map(t => t.label).join(', ') || '없음'}`].join('\n');
  }
  const pan = $('#labPan');
  pan.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.sl) { const s = SLIDERS.find(x => x.id === t.dataset.sl); s.set(env, +t.value); pan.querySelector(`[data-out="${s.id}"]`).textContent = num(s, +t.value) + s.unit; if (s.build) { cfg.rev++; foot(); } for (const q of shown()) if (q.note) { const n = pan.querySelector(`[data-note="${q.id}"]`); if (n) n.textContent = q.note(env); } }
    if (t.dataset.bosshp !== undefined) { cfg.bossHp = +t.value; pan.querySelector('[data-out=bossHp]').textContent = cfg.bossHp + '%'; foot(); }
    if (t.dataset.dist !== undefined) { cfg.dist = +t.value; pan.querySelector('[data-out=dist]').textContent = cfg.dist + 'm'; foot(); }
  });
  pan.addEventListener('toggle', e => { const g = e.target.dataset.g; if (g) e.target.open ? opened.add(g) : opened.delete(g); }, true);
  pan.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.rival !== undefined) { setRival(cfg, t.value, true); restart(); return; }
    if (d.boss !== undefined) { setBoss(cfg, t.value); restart(); return; }
    if (d.auto !== undefined) { auto = t.checked; if (auto && pending()) restart(); return; }
    if (d.kit) { if (!t.value) return; cfg[d.kit] = fromPreset(+t.value, KITS); return restart(); }
    if (d.part) { const [k, p] = d.part.split(':'); cfg[k][p] = t.value; }
    else if (d.wep) { const [k, i] = d.wep.split(':'); cfg[k].weps[+i] = t.value; if (t.value && BY[t.value].stats.손 === '양손' && cfg[k].weps.some(n => n && isSh(n))) msg(TWO_HAND, 4); if (t.value && BY[t.value].stats.손 === '양손' && !(SIM.C.bodyType[BY[cfg[k].body].bodyType] || {}).arm) { cfg[k].body = SB; msg('양손 무기는 두 팔이 필요해 로리카 바디로 바꿨습니다', 4); } }
    else if (d.dev) { const [k, i, f] = d.dev.split(':'); cfg[k].dev[+i][f] = f === 'to' ? +t.value : t.value; }
    else if (d.elarm) cfg[d.elarm].elArm = t.value;
    else if (d.city !== undefined) return goField(FIELDS.find(f => f.city === CITIES[+t.value]));
    else if (d.cfg) { cfg[d.cfg] = t.value; }
    else if (d.dist === undefined && d.bosshp === undefined && !(d.sl && SLIDERS.find(x => x.id === d.sl).build)) return;
    if (auto) restart(); else render();
  });
  pan.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; render(); }
    else if (d.arm) { const [k, v] = d.arm.split(':'); cfg[k].armor = v; if (auto) restart(); else render(); }
    else if (d.field) goField(FIELDS[+d.field]);
    else if (d.time) { if (setTime(cfg, d.time)) { cfg.place = 'random'; sneakPlace = false; restart(); } }   // 시간대는 서로 찾는 싸움에서 드러나므로 시작 위치도 '서로 찾기부터'로
    else if (d.look !== undefined) { LOOK.set(!LOOK.on); if (LOOK.on && matchMedia('(pointer:coarse)').matches) open(false); render(); }
    else if (d.close !== undefined) open(false);
    else if (d.apply !== undefined) restart();
    else if (d.pre) { const [k, i] = d.pre.split(':'); cfg[k] = { ...fromPreset(+i), dev: cfg[k].dev, elArm: cfg[k].elArm }; if (cfg[k].body === AB && SBODY(env)) { SBODY(env).stealth = stealthK; cfg.place = 'random'; sneakPlace = true; } else if (sneakPlace) { cfg.place = 'mid'; sneakPlace = false; } restart(); }
    else if (d.atk) { const B = RA.B3 && RA.B3.S.B; if (B && B.tt && !B.dead) { B.tt.force = d.atk; B.tt.next = 0; B.tt.act = null; } }
    else if (d.imm !== undefined) { cfg.immortal = !cfg.immortal; restart(); }
    else if (d.tg) { const t = TOGGLES.find(x => x.id === d.tg), v = !(t.get ? t.get(env) : t.value); if (t.set) t.set(env, v); else t.value = v; if (t.id === 'hand' && RA.B3) RA.B3.S.anchorUI = { A: v }; if (t.again) restart(); else render(); }
    else if (d.copy !== undefined) { const s = text(), box = pan.querySelector('[data-text]'); const show = () => { box.hidden = false; box.value = s; box.focus(); box.select(); msg('아래 글을 길게 눌러 복사해 주세요', 4); };
      if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => msg('복사했습니다. 채팅에 붙여 넣으세요', 3), show); else show(); }
    else if (d.reset !== undefined) location.reload();
  });
  // 앵커 록 상태 글과 사격 통제 단추(전투 화면에 아직 연출이 없어 시험장이 보여 줌)
  const whyBox = $('#labWhy'); let whyNow = '';
  const ring = $('#labRing'), note = $('#labAnchor'), GRADE = { perfect: '성공, 강철 폭우', good: '양호, 명중 상승', miss: '빗나감' };
  ring.onpointerdown = e => { e.preventDefault(); if (!RA.B3 || replay || paused) return; const g = SIM.anchorHit(RA.B3.S, 'A'); if (g) msg(GRADE[g], 1.5); };
  let eyesAt = 0, eyesT = '';
  const watch = () => {
    const S = RA.B3 && RA.B3.S, A = S && !S.over && S.A, an = A && A.anchor, r = an && an.ring;
    ring.hidden = !(r && S.anchorUI && S.anchorUI.A && !replay);
    if (!ring.hidden) ring.firstChild.style.transform = `scale(${1 + Math.max(0, r.act - S.time) / SIM.C.anchor.ctl.lead})`;
    const say = (bot, name) => bot && bot.anchor ? `${name}: ${bot.storm > 0 ? '강철 폭우' : { set: '지지대 박는 중', on: '앵커 록', off: '지지대 푸는 중' }[bot.anchor.ph]}` : '';
    const sneak = (bot, name) => { const k = bot && SIM.C.stealth && /^(core|shadow)$/.test(bot.b.bodyType) && SIM.C.bodyType[bot.b.bodyType].stealth; return !k ? '' : `${name}: ${S.events.some(e => e.type === 'decoy' && e.ok && S.time - e.t < 1.5 && S.time >= e.t && S[e.who] === bot) ? '잔상에 속음' : S.time > (bot.revealT ?? -9) ? '숨음' : '드러남'}`; };
    const eyes = S => { if (performance.now() - eyesAt > 400) { eyesAt = performance.now(); eyesT = `내가 보는 거리 ${Math.round(SIM.seeRange(S, S.A, S.B))}m, 상대가 보는 거리 ${Math.round(SIM.seeRange(S, S.B, S.A))}m`; } return eyesT; };
    const t = S && !S.over ? [say(S.A, '내 기체'), say(S.B, '상대'), live.place === 'random' && sneak(S.A, '내 스텔스'), live.place === 'random' && sneak(S.B, '상대 스텔스'), live.place === 'random' && S.tod && !S.A.dead && !S.B.dead && `${TIMEKO[S.tod.k]}: ${eyes(S)}`].filter(Boolean).join(' · ') : '';
    if (note.textContent !== t) note.textContent = t;
    { const th = on('why') && S && !S.over && SIM.C.tactic && SIM.C.tactic.on, one = (bot, name, c) => { const w = bot && !bot.dead && !(S.drive && S.drive[bot === S.A ? 'A' : 'B']) && bot.tac && bot.tac.why; return w ? `<div class="${c}">${name}: <b>${w.act}</b> ${w.why || ''}${w.gain != null ? ` <small>얻는 것 ${w.gain} · 위험 ${w.risk}</small>` : ''}</div>` : ''; }, h = th ? one(S.A, '내 기체', 'me') + one(S.B, '상대', 'foe') : ''; if (h !== whyNow) whyBox.innerHTML = whyNow = h; }   // 왜 그렇게 움직였는지(tactics.js bot.tac.why)
    requestAnimationFrame(watch);
  };
  // 3D가 안 그려질 때 검은 화면 대신 안내. 2초마다 그림을 아주 작게 줄여 비었는지 봄(윤호 2026-12-24 엣지 검은 화면)
  const gpuBox = $('#labGpu'), eye = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); eye.canvas.width = 24; eye.canvas.height = 12;
  let blank = 0, eyeT = 0, lostT = 0, watched = null, dismissed = false;
  function card() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return 'WebGL 꺼짐'; const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)), l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return n; } catch (e) { return String(e.message || e); } }
  function gpuNote(title) {
    if (dismissed) return; const b = RA.B3, edge = /Edg\//.test(navigator.userAgent);
    gpuBox.innerHTML = `<b></b><p>${edge ? '엣지 설정 → 시스템 및 성능' : '브라우저 설정 → 시스템'}에서 "가능한 경우 그래픽 가속 사용"을 켜고 브라우저를 다시 열어 주세요. 이미 켜져 있으면 새로고침해 주세요.</p><small></small><button class="go" data-re>새로고침</button><button data-x>닫기</button>`;
    gpuBox.querySelector('b').textContent = title; gpuBox.querySelector('small').textContent = `${card()} · 화질 ${window.__b3 ? window.__b3.Q : '-'}${b && b.useComp ? ' · 빛 번짐' : ''}`;
    gpuBox.querySelector('[data-re]').onclick = () => location.reload(); gpuBox.querySelector('[data-x]').onclick = () => { dismissed = true; gpuBox.hidden = true; }; gpuBox.hidden = false;
  }
  function look(b) {   // 게임이 한 장을 그린 바로 뒤에 불림(그 뒤로는 브라우저가 그림판을 비워 읽을 수 없음)
    const cv = b.ren.domElement;
    if (cv !== watched) { watched = cv;
      cv.addEventListener('webglcontextlost', () => { clearTimeout(lostT); msg('그래픽 연결 복구 중…'); lostT = setTimeout(() => { msg(''); gpuNote('그래픽카드 연결이 끊겨 3D를 표시할 수 없습니다'); }, 5000); });
      cv.addEventListener('webglcontextrestored', () => { clearTimeout(lostT); gpuBox.hidden = true; msg('그래픽을 복구했습니다', 2); }); }
    const now = performance.now(); if (busy || b.hold || b.cine || paused || LOOK.on || document.hidden || b.ren.getContext().isContextLost() || now - eyeT < 2000) return; eyeT = now;
    eye.clearRect(0, 0, 24, 12); eye.drawImage(cv, 0, 0, 24, 12); const d = eye.getImageData(0, 0, 24, 12).data; let a = 0, lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { a += d[i + 3]; const v = Math.max(d[i], d[i + 1], d[i + 2]); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (a > 0 && hi - lo > 2) { blank = 0; if (!lostT || gpuBox.dataset.b) gpuBox.hidden = true; delete gpuBox.dataset.b; return; }
    if (++blank < 2) return;   // 한 번은 그림이 지워진 틈일 수 있음
    if (blank === 2 && b.useComp) { b.useComp = false; console.warn('화면이 비어 빛 번짐을 끔'); return; }   // 먼저 빛 번짐을 끄고 그려 봄
    if (blank >= 4 && gpuBox.hidden) { gpuBox.dataset.b = 1; gpuNote('3D 화면이 표시되지 않습니다'); }
  }
  // 등장 장면을 끄면 바로 넘김
  const skip = () => { const b = RA.B3; if (b && !on('cuts') && b.cine && /^(entry|round|spot)$/.test(b.cine.k)) b.cine.skip = true; requestAnimationFrame(skip); };

  /* 재기 도구: 조립 i번(PRESETS)과 보스 k를 화면 없이 seed로 한 판. 지금 열린 전장과 켜 둔 시스템 그대로(사람 조작 없음) */
  function duel(i, k, seed) { const e = bossFoe({ boss: k, bossHp: 100 }), S = SIM.create(buildFor(fromPreset(i)), e.build, seed, { map: RA.B3.S.map, aim: false, quick: true }); setTod(S); SEA.begin(S, on('sea') ? seaSpec : null); S.A.rad = RA.B3.S.A.rad; S.B.rad = e.build.tall ? 3.6 : 2.6; let n = 0; while (!S.over && n++ < 4000) SIM.step(S); return { win: S.winner, t: S.time, hp: S.B.hp.body / S.B.max.body, over: S.over, nan: S.nanAt || 0, ev: S.nanAt ? S.events.find(e => e.type === 'nanFix') : 0 }; }
  /* 재기 도구: 지금 고른 상대와 화면 없이 한 판(열린 전장·켜 둔 시스템 그대로). i = PRESETS 번호, drive(S, 걸음) = 사람 대신 조종하는 함수(없으면 자동 방치), dev = 내 속성 장치 [{el,to}] */
  function trial(i, seed, drive, dev) { const r = { ...fromPreset(i), ...(dev ? { dev } : {}) }, e = make().en[0], S = SIM.create(buildFor(r), e.build, seed, { map: RA.B3.S.map, aim: true, quick: true }); place(S); setTod(S); S.A.rad = RA.B3.S.A.rad; S.B.rad = RA.B3.S.B.rad; let n = 0; while (!S.over && n++ < 6000) { S.aimMode = { A: 'off' }; SIM.aiOrders(S, 'B'); if (drive) drive(S, n); SIM.step(S); } return S; }
  window.LAB = { duel, trial, presets: PRESETS.map(p => p[0]), look: LOOK, fields: FIELDS, addToggle: t => { addToggle(t); render(); }, addSlider: s => { addSlider(s); if (defaults && (!s.ready || s.ready(env))) defaults[s.id] = num(s, s.get(env)); render(); }, restart, startReplay, cfg, env, text, get stepN() { return stepN; }, get touring() { return LOOK.on; }, get replaying() { return !!replay; }, set paused(v) { paused = v; }, set rate(v) { rate = v; } };
  pilot = startPilot({ RA, root: ui, busy: () => !!replay || paused || busy || !!window.LAB.touring, say: msg });
  if (/[?&]drive=1/.test(location.search)) pilot.set(true);
  window.LAB.pilot = pilot;
  SIM.C.maxT = 900;   // 시험장은 90초 시간 끝이 없음
  skip(); watch(); if (Q.get('look') === '1') LOOK.set(true);
  await restart();
  defaults = {}; for (const s of SLIDERS) if (!s.ready || s.ready(env)) defaults[s.id] = num(s, s.get(env));
  marks(); window.LAB.ready = true;
}
