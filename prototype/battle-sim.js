/* 로봇 투기장 · 데모 1단계 전투 계산 (화면과 분리)
   SIM-START ~ SIM-END 사이만 전투 규칙. 숫자는 config/rules.json의 제안값을 옮긴 것.
   브라우저: window.BattleSim / node: require('./battle-sim.js')
   첫 발매 축소 범위: 관통, 하중, 방패, 탄창, 머리 고장, 철갑탄·고폭탄. 발견(레이더)은 아직 없음. */
(function (root) {
// SIM-START
const C = {
  // 2026-12-20 경기장 1.5배(40×8.4m → 60×12.6m): 기동·추격·거리 조절 공간 확보. 엄폐물 자리도 같은 배율(크기는 그대로). config/rules.json 맵.경기장
  // 맵 묶음(prototype/maps)은 40×8.4m 좌표로 그려 두고, 전투·3D 모두 mapScale 배율로 바닥면(자리·크기)을 늘려 씀
  mapScale: 1.5, arena: 40 * 1.5, depth: 8.4 * 1.5, dt: 0.05, maxT: 90, spawn: .14,
  // 거리 유지(카이팅): 원거리 무기는 근접 상대에게 안전거리(근접 사거리 + 여유, 최소 meleeSafe)를 지키고, 막히면 열린 쪽으로 빠짐. config 전투.거리_유지
  kite: { meleeSafe: 9, margin: 6, fast: 2, band: 1, hold: 2.5, back: .8, look: 5, wall: 3, dirs: 16, lead: .5, charge: 1.3, autoOrder: true },
  botR: 1.4,   // 로봇 발밑 반지름(m). 엄폐물과 이만큼 떨어져 섬: 3D 로봇(키 8m)의 다리가 차·상자 위에 올라타 보이지 않게 (2026-12-21 윤호 지적). 로봇 크기라 mapScale을 곱하지 않음
  // 방향: 하체 방향(이동)과 몸통 방향(조준)이 따로. 맞은 쪽에 따라 장갑·약점 게이지가 달라짐(정면/측면/후면)
  side: { 정면: { deg: 45, armor: 1, gauge: 1 }, 측면: { deg: 135, armor: .7, gauge: 2 }, 후면: { deg: 180, armor: .45, gauge: 3 } },
  fireArc: 60,                                   // 몸통 정면 ±60° 안에 있어야 쏨
  torsoTurn: { 경량: 110, 표준: 75, 중장갑: 45 }, // 몸통 회전 °/초 (머리 등급 배율 곱함)
  // 궁극기(config 경기.궁극기_사용가능_시작초 5, 밸런스.궁극기 바디_피해_비율 .35·약점게이지 .5). 피할 수 있는 상태면 덜 들어감(최대 60%)
  repair: { ratio: .4, broken: .2 },   // 정비 수리(config 정비.수리_회복_비율·완파_부위_수리_회복_비율)
  ult: { start: 5, ratio: .35, gauge: .5, charge: 1.5, dodgeMax: .6, dodgeK: .14 },
  knock: { k: 1.6, legMass: { 이족: 20, '4족': 40, 캐터필러: 60 } },   // 대구경에 밀리는 거리 = k × 피해 ÷ 무게
  // 엄폐물(A 강철 돔 데모판, 맵 스레드 dome-layout.json 40×8.4m 좌표). 대구경은 2배, 화학은 1.5배로 부숨. 아래 scaleCovers로 mapScale 배율 적용
  covers: [{ id: 'LB', type: 'barrier', x: 10.8, y: 1.8, r: 1.6, hp: 300 }, { id: 'RB', type: 'barrier', x: 29.2, y: 1.8, r: 1.6, hp: 300 },
    { id: 'LF', type: 'crate', x: 14.8, y: 6.6, r: 1.3, hp: 150 }, { id: 'RF', type: 'crate', x: 25.2, y: 6.6, r: 1.3, hp: 150 },
    { id: 'DR', type: 'drums', x: 20, y: 0.9, r: 1.0, hp: 40 }],
  legs: {
    이족: { load: 60, hp: 80, armor: 20, spd: 4.0, strafe: 3.0, turn: 360, area: [.45, .20, .22, .13] },
    캐터필러: { load: 100, hp: 150, armor: 60, spd: 1.8, strafe: 1.0, turn: 60, area: [.35, .38, .17, .10] },
    '4족': { load: 80, hp: 110, armor: 35, spd: 2.9, strafe: 2.0, turn: 180, area: [.40, .29, .19, .12] },   // 데모 클라이언트(3D 모델 부품)용. config 밸런스.하체.4족을 이 경기장 단위로 옮김
  },
  bodies: {
    경량: { wt: 15, hp: 144, armor: 32 },
    표준: { wt: 25, hp: 180, armor: 70 },
    중장갑: { wt: 40, hp: 185, armor: 184 },
  },
  head: { wt: 5, hp: 60, armor: 15 },
  // 2026-12-20 config/rules.json(밸런스.하체·바디·무기, 탄창, 관통, 상성)에 맞춤. 거리·속도(m, m/초)는 이 2D 경기장 단위라 그대로 둠. 장갑·관통 mm는 3성 기준
  weaponArmor: { 원거리: 5, 한손: 30, 양손: 80 },   // 원거리 무기는 5mm 고정, 근접은 예외(윤호 확정)
  // 2026-12-20 2D 보정(config 전투.2D_보정): 맵 1.5배·카이팅 뒤 무기별 승률 부식포 84%·검 35% → 부식포 피해 42→28(장갑 무시라 2D에서 유독 셈), 검 피해 34→40
  weapons: {
    말벌: { name: '말벌', kind: '소구경', wt: 15, hp: 80, dmg: 12, rof: 3, mag: 45, reload: 3, pen: [96, 48], range: 24, speed: 40, acc: .85, pref: 8 },
    대포: { name: '천둥포', kind: '대구경', wt: 50, hp: 80, dmg: 61, rof: .59, mag: 4, reload: 6, pen: [218, 218], range: 60, speed: 120, acc: .8, pref: 30 },
    검: { name: '한손검', kind: '근접', hands: 1, wt: 20, hp: 120, dmg: 40, rof: 1.25, mag: 0, reload: 0, pen: [120, 120], range: 3, speed: 0, acc: .9, pref: 1.5 },
    부식포: { name: '부식포', kind: '화학', wt: 25, hp: 80, dmg: 28, rof: .91, mag: 15, reload: 4, pen: null, range: 20, speed: 30, acc: .8, pref: 14, grade: 3, headGauge: 2, stack: .03, stackMax: 20 },
    박치기: { name: '박치기', kind: '근접', wt: 0, hp: 1, dmg: 12, rof: 1, mag: 0, reload: 0, pen: [30, 30], range: 2, speed: 0, acc: .8, pref: 1 },
  },
  ammo: {
    철갑탄: { pen: 1, dmg: 1, fail: .10, angle: true, breaker: 1 },
    고폭탄: { pen: .5, dmg: .8, fail: .50, angle: false, breaker: 1.5 },
    // 2026-12-21 윤호 탄약×장갑 지시, 무기군별 대표 탄종 1개씩(나머지는 config 탄종.이름만). 숫자는 임시(밸런스는 나중)
    초경심탄: { only: '소구경', pen: 1, near: [1.35, .55], dmg: 1, fail: .08, angle: true, ric: .8, breaker: 1 },   // 가까우면 관통 최상, 멀면 0.55배, 비스듬하면 더 잘 튕김
    지연작약탄: { only: '대구경', pen: .9, dmg: 1.1, fail: .12, angle: true, ric: 1.25, breaker: 1, splash: .35 },   // 덜 튕김, 뚫으면 안에서 터져 옆 부위 2곳에 35%
    용해부식액: { only: '화학', pen: 1, dmg: 1, fail: 1, angle: false, breaker: 1, perm: true },   // 부식이 그 경기 동안 회복되지 않음
    이중관통탄두: { only: '미사일', pen: 1, dmg: 1, fail: .1, angle: true, ric: 1, breaker: 1, tandem: true },   // 방패를 뚫고 뒤 부위를 맞힘
  },
  // 정밀 각도(config 탄종.각도.정밀식): 맞는 각 θ를 뽑아 유효 장갑 = 두께 ÷ cos θ. θ가 30°를 넘으면 튕길 확률이 늘어 70°에서 확정(탄의 ric 배율만큼 늦춰짐). 튕기면 피해 3%
  ang: { on: true, maxDeg: 80, skew: 1.6, ricFrom: 30, ricTo: 70, ricDmg: .03 },
  angle: [[.6, 1], [.3, 1.4], [.1, 0]],   // 정면 / 비스듬 1.4배 / 아주 비스듬 = 철갑탄 튕김
  shield: { wt: 10, hpRatio: .4, armor: 80, cut: .7 },
  weakRatio: .5, penGauge: .5,
  headStun: { acc: .7, rof: .8, dodge: .7, dur: 4 },
  headDead: { acc: .8, rof: .8, dodge: .7 },
  overload: { spdPer5: .1, spdMax: .8, expo: 2.5, self: .06, acc: .6 },   // 밸런스 PR 7: 게이지 1+2.5r, 자체 파손 초당 6r%(서 있으면 절반), 명중 -0.6r
  multiFire: 1.15,   // 밸런스 PR 7: 무기 n개면 각 무기 발사 속도 ÷(1+1.15×(n-1))
  partialPen: 3,     // 밸런스 PR 7: 못 뚫어도 (관통÷두께)³만큼 들어감(최소는 탄의 기본값)
  bodyMove: { 경량: 1.05, 표준: 1, 중장갑: .8 },
  dodgeK: 4, dodgeMax: .7,
  zones: 3,                                     // 부위마다 3칸(위·가운데·아래). 맞은 칸의 장갑으로 관통 계산
  corrode: { pct: [.10, .13, .16, .19, .22, .26, .30, .35, .40, .50], cells: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3], hold: 6, regen: .05 },   // 화학 등급별 약화%·칸 수, 6초 뒤 초당 5%p 회복
  orders: { uses: 3, dur: 4 },
  headGrade: { 1: { name: '프로그램', smart: 0, auto: false, dodge: .8, acc: -.05, guns: 1, turn: .7 }, 3: { name: '보조 판단', smart: .3, auto: true, dodge: 1, acc: .05, guns: 2, turn: 1 }, 5: { name: 'AI', smart: .7, auto: true, timing: true, dodge: 1.25, acc: .12, guns: 4, turn: 1.2 } },   // guns = 한꺼번에 쏠 수 있는 무기 수(사격 통제)
};
const PARTS = ['body', 'legs', 'weapon', 'head'];
const PART_KO = { body: '바디', legs: '하체', weapon: '무기', head: '머리', shield: '방패', weapon2: '무기2', weapon3: '무기3', weapon4: '무기4' };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 무기 등급(1·3·5성): 피해·관통·내구도가 오름. 별 예산(로봇 1대 11성 = 3대 33성)으로 머리와 나눠 씀
const WGRADE = { 1: { dmg: .6, pen: .7, hp: .8 }, 3: { dmg: 1, pen: 1, hp: 1 }, 5: { dmg: 1.2, pen: 1.22, hp: 1.15 } };
const STARS = { budget: 11, legs: 2, body: 2, shield: 1 };
// 무기는 여러 개(최대 4). b.weapons=[{key,grade}], 없으면 b.weapon/b.weaponGrade 한 개
const GUN_PARTS = ['weapon', 'weapon2', 'weapon3', 'weapon4'];
function wlist(b) { return (b.weapons && b.weapons.length ? b.weapons : [{ key: b.weapon, grade: b.weaponGrade || 3 }]).slice(0, 4); }
function gradeW(key, grade) { const w = C.weapons[key], g = WGRADE[grade || 3]; if (g === WGRADE[3]) return w;
  return { ...w, dmg: w.dmg * g.dmg, hp: w.hp * g.hp, pen: w.pen ? w.pen.map(v => Math.round(v * g.pen)) : null }; }
function gw(b) { const x = wlist(b)[0]; return gradeW(x.key, x.grade); }
function starsOf(b) { if (b.stars != null) return b.stars; return STARS.legs + (b.body ? STARS.body : 0) + (b.shield ? STARS.shield * (b.shields || 1) : 0) + (b.headGrade || 3) + wlist(b).reduce((s, x) => s + (x.grade || 3), 0); }
// 부품 이름으로 조립한 기체(3D 모델 데모): b.legStat·bodyStat·headStat이 종류 기본값을 덮어씀. 없으면 예전과 같음
const legsOf = b => b.legStat ? { ...C.legs[b.legs], ...b.legStat } : C.legs[b.legs];
const bodyOf = b => b.bodyStat ? { ...C.bodies[b.body], ...b.bodyStat } : C.bodies[b.body];
const headOf = b => b.headStat ? { ...C.head, ...b.headStat } : C.head;
function loadOf(b) {
  const L = legsOf(b);
  const tot = (b.body ? bodyOf(b).wt : 0) + headOf(b).wt + wlist(b).reduce((s, x) => s + C.weapons[x.key].wt, 0) + (b.shield ? C.shield.wt * (b.shields || 1) : 0) + (b.extra || 0);
  const over = Math.max(0, tot - L.load), r = over / L.load;
  return { tot, load: L.load, over, r, spdCut: Math.min(C.overload.spdMax, Math.floor(over / 5) * C.overload.spdPer5), expo: 1 + C.overload.expo * r, self: C.overload.self * r };
}

function makeBot(b, x, dir, y) {
  const L = legsOf(b), B = bodyOf(b), H = headOf(b), w = gw(b);
  const WL = wlist(b).map(x => ({ ...gradeW(x.key, x.grade), ammoKey: x.ammo || b.ammo }));   // 무기마다 탄을 따로 고름
  const hp = { body: B.hp, legs: L.hp, weapon: w.hp, head: H.hp, shield: b.shield ? B.hp * C.shield.hpRatio * (b.shields || 1) : 0 };
  WL.forEach((x, i) => { if (i) hp[GUN_PARTS[i]] = x.hp; });
  const wArm = x => x.kind === '근접' ? (x.hands === 2 ? C.weaponArmor.양손 : C.weaponArmor.한손) : C.weaponArmor.원거리;
  const st = { shots: 0, hits: 0, miss: 0, dodged: 0, pens: 0, bounces: 0, blockedByEnemy: 0, dealt: 0,
    taken: { body: 0, legs: 0, weapon: 0, head: 0, shield: 0, weapon2: 0, weapon3: 0, weapon4: 0 }, takenReload: 0, takenAll: 0, enemyShots: 0, iDodged: 0,
    enemyPens: 0, enemyHits: 0, iBlocked: 0, weak: {}, selfDmg: 0, headStunT: 0, weaponLost: false };
  const armor = { body: B.armor, legs: L.armor, weapon: wArm(w), head: H.armor, shield: C.shield.armor };
  WL.forEach((x, i) => { if (i) armor[GUN_PARTS[i]] = wArm(x); });
  const guns = WL.map((x, i) => ({ w: x, part: GUN_PARTS[i], ammo: x.mag, reloadT: 0, cd: .5 + i * .3, jam: 0 }));
  const parts = ['body', 'legs', 'head', 'shield', ...GUN_PARTS.slice(0, WL.length)];
  return { b, L, B, w, ld: loadOf(b), baseArmor: { ...armor }, x, y: y == null ? C.depth / 2 : y, hL: dir > 0 ? 0 : Math.PI, hT: dir > 0 ? 0 : Math.PI, vx: 0, vy: 0, z: 0, zdir: 1, dir, hp, max: { ...hp }, armor: { ...armor },
    gauge: Object.fromEntries(parts.map(k => [k, 0])), guns,
    zone: Object.fromEntries(parts.map(k => [k, Array.from({ length: C.zones }, () => ({ c: 0, t: 0, hit: 0 }))])), weakUsed: {}, ammo: w.mag, reloadT: 0, cd: 0.5,
    t: { head: 0, jam: 0, leg: 0, bodyDown: 0, slowAtk: 0, burn: 0, ice: 0 }, order: null, orderT: 0, ordersLeft: C.orders.uses, ultUsed: false, ultCharge: 0, dead: false, moving: false, st };
}

function wep(bot) { return bot.hp.weapon > 0 ? bot.w : C.weapons.박치기; }
function brain(bot) { return C.headGrade[bot.t.head > 0 || bot.hp.head <= 0 ? 1 : (bot.b.headGrade || 3)]; }
function headMul(bot, k) { return (bot.hp.head <= 0 ? C.headDead[k] : 1) * (bot.t.head > 0 ? C.headStun[k] : 1); }

// 도시 맵(서울 도심·부산 항구): 맵 스레드 layout.json의 엄폐물을 40×8.4m 전투 좌표(x 0~40, y 0~8.4)로 옮긴 뒤 scaleCovers로 mapScale 배율. w×d 상자 판정.
// 규칙은 config/rules.json 밸런스.맵.도시·부산 (BALANCE.md 16·22장): 건물 4채 내구 300, 앞줄 낮은 엄폐물은 35%만 가림
// 40×8.4m 좌표의 엄폐물을 경기장 배율만큼 늘림(가운데 기준 자리와 바닥 크기 모두. 3D 맵도 바닥면을 같은 배율로 늘림)
const scaleCovers = list => list.map(c => ({ ...c, x: c.x * C.mapScale, y: c.y * C.mapScale, ...(c.r ? { r: c.r * C.mapScale } : {}), ...(c.w ? { w: c.w * C.mapScale, d: c.d * C.mapScale } : {}) }));
C.covers = scaleCovers(C.covers);
const MAPS = {
  city: { rule: 'city', covers: scaleCovers([
    { id: 'shopL', type: 'shop2f', x: 11, y: 0.6, w: 7, d: 2.4, hp: 300, block: 1 }, { id: 'shopR', type: 'shop2f', x: 29, y: 0.6, w: 7, d: 2.4, hp: 300, block: 1 },
    { id: 'busL', type: 'busStop', x: 15, y: 7.5, w: 3.2, d: 1.2, hp: 300, block: .35 }, { id: 'busR', type: 'busStop', x: 25, y: 7.5, w: 3.2, d: 1.2, hp: 300, block: .35 },
    { id: 'carL', type: 'car', x: 3, y: 8.0, w: 4.2, d: 1.8, hp: 200, block: .35 }]) },
  busan: { rule: 'city', water: 8.8 * C.mapScale, covers: scaleCovers([
    { id: 'stackL', type: 'containerStack', x: 13.5, y: 1.0, w: 6.1, d: 2.44, hp: 300, block: 1 }, { id: 'stackR', type: 'containerStack', x: 26.5, y: 1.0, w: 6.1, d: 2.44, hp: 300, block: 1 },
    { id: 'tankL', type: 'storageTank', x: 5.5, y: 1.2, w: 3.2, d: 3.2, hp: 300, block: 1 }, { id: 'tankR', type: 'storageTank', x: 34.5, y: 1.2, w: 3.2, d: 3.2, hp: 300, block: 1 },
    { id: 'openL', type: 'openTop', x: 10, y: 7.2, w: 6.1, d: 2.44, hp: 150, block: .35 }, { id: 'openR', type: 'openTop', x: 30, y: 7.2, w: 6.1, d: 2.44, hp: 150, block: .35 }]) } };
// 건물 = 탄이 엄폐물에 주는 피해 배율, 관통 = 뒤의 로봇에게 들어가는 비율, 넘김 = 위로 넘어가 엄폐를 무시할 확률
const MATCHUP = { 근접: '대구경', 대구경: '화학', 화학: '소구경', 소구경: '근접', 미사일: '소구경' };
const CITY_RULE = { 소구경: { b: .3, p: 0 }, 대구경: { b: 2, p: .8 }, 미사일: { b: 1.5, p: .35, over: .5 }, 화학: { b: .3, p: .25 }, 근접: { b: 0, p: 1 } };
function create(buildA, buildB, seed, opt) {
  const R = rng(seed == null ? (Math.random() * 1e9) | 0 : seed);
  const A = makeBot(buildA, C.arena * C.spawn, 1), B = makeBot(buildB, C.arena * (1 - C.spawn), -1);
  const M = opt && MAPS[opt.map];
  return { C, R, A, B, time: 0, over: false, winner: null, events: [], map: M ? opt.map : null, rule: M ? M.rule : null, water: M ? M.water || 0 : 0, ultOn: !!(opt && opt.ult),
    covers: (M ? M.covers : C.covers).map(c => ({ ...c, r: c.r || Math.max(c.w, c.d) / 2, max: c.hp })) };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
function turnTo(h, goal, maxStep) { const d = wrap(goal - h); return h + Math.max(-maxStep, Math.min(maxStep, d)); }
function sideOf(b, a, part) { const h = part === 'legs' ? b.hL : b.hT, rel = Math.abs(wrap(angTo(b, a) - h)) * 180 / Math.PI;
  return rel <= C.side.정면.deg ? '정면' : rel <= C.side.측면.deg ? '측면' : '후면'; }
function coverBetween(S, a, b) {   // a→b 직선이 엄폐물을 지나면 그 엄폐물
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
  for (const c of S.covers) { if (c.hp <= 0) continue;
    if (c.w) {   // 상자: 선분이 [.15, .92] 구간에서 상자를 지나는지(슬랩 방식)
      let t0 = .15, t1 = .92; for (const [o, dd, lo, hi] of [[a.x, dx, c.x - c.w / 2, c.x + c.w / 2], [a.y, dy, c.y - c.d / 2, c.y + c.d / 2]]) {
        if (Math.abs(dd) < 1e-9) { if (o < lo || o > hi) { t0 = 2; break; } continue; } let u0 = (lo - o) / dd, u1 = (hi - o) / dd; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); }
      if (t0 <= t1) return c; continue; }
    const t = ((c.x - a.x) * dx + (c.y - a.y) * dy) / L2; if (t < .15 || t > .92) continue;
    const px = a.x + dx * t - c.x, py = a.y + dy * t - c.y; if (px * px + py * py < c.r * c.r) return c; }
  // 도시: 건물 바로 옆(1.5m 안)에 붙어 선 로봇은 쏘는 쪽에 건물이 있으면 건물이 먼저 맞음(뒷줄 건물은 경기 구역 끝이라 뒤로 숨을 자리가 없음)
  if (S.rule === 'city') for (const c of S.covers) { if (c.hp <= 0 || !c.w || c.block < 1) continue;
    const ex = Math.max(0, Math.abs(b.x - c.x) - c.w / 2), ey = Math.max(0, Math.abs(b.y - c.y) - c.d / 2);
    if (Math.hypot(ex, ey) < 1.5 && (c.x - b.x) * (a.x - b.x) > 0 && Math.abs(c.x - b.x) > c.w / 2 - 1) return c; }
  return null;
}
function order(S, who, kind) {        // 이동 지시: 붙어라 / 벌려라 / 피해라
  const bot = S[who]; if (bot.ordersLeft <= 0 || bot.dead) return false;
  bot.ordersLeft--; bot.order = kind; bot.orderT = C.orders.dur; S.events.push({ t: S.time, type: 'order', who, kind }); return true;
}

function triggerWeak(S, bot, part, who) {
  if (bot.weakUsed[part]) return; bot.weakUsed[part] = true; bot.st.weak[part] = (bot.st.weak[part] || 0) + 1;
  let txt = '';
  if (part === 'head') { bot.t.head = C.headStun.dur; txt = '머리 고장'; }
  else if (part === 'legs') { bot.t.leg = bot.b.legs === '이족' ? 1.5 : 3; txt = bot.b.legs === '이족' ? '넘어짐' : '궤도 이탈'; }
  else if (part === 'body') { bot.t.bodyDown = 3; txt = '출력 저하'; }
  else if (GUN_PARTS.includes(part)) {
    const g = bot.guns.find(x => x.part === part), k = g.w.kind;
    if (k === '대구경') { bot.hp[part] *= .7; bot.hp.body -= 10; txt = '탄약고 유폭'; }
    else if (k === '근접') { bot.t.slowAtk = 3; txt = '공격 속도 절반'; }
    else { g.jam = 2; if (part === 'weapon') bot.t.jam = 2; txt = '탄 걸림'; }
  }
  S.events.push({ t: S.time, type: 'weak', who, part, txt });
}

function damagePart(S, bot, part, dmg, who, gaugeMul, cell) {
  dmg *= 1 + (bot.corr || 0);
  if (part !== 'body' && part !== 'shield' && bot.hp[part] <= 0) part = 'body';
  if (cell != null) bot.zone[part][cell].hit = .4;
  bot.hp[part] = Math.max(0, bot.hp[part] - dmg); bot.st.taken[part] += dmg; bot.st.takenAll += dmg;
  if (bot.reloadT > 0) bot.st.takenReload += dmg;
  if (part !== 'shield') {
    if (bot.gauge[part] == null) bot.gauge[part] = 0;
    bot.gauge[part] += dmg * bot.ld.expo * gaugeMul;
    if (bot.gauge[part] >= bot.max[part] * C.weakRatio) triggerWeak(S, bot, part, who);
  }
  if (bot.hp[part] <= 0) {
    if (part === 'weapon' && !bot.st.weaponLost) { bot.st.weaponLost = true; S.events.push({ t: S.time, type: 'broken', who, part }); }
    if (part !== 'weapon' && GUN_PARTS.includes(part) && !bot['lost_' + part]) { bot['lost_' + part] = 1; S.events.push({ t: S.time, type: 'broken', who, part }); }
    if (part === 'head' || part === 'legs' || part === 'shield') { if (!bot['lost_' + part]) { bot['lost_' + part] = 1; S.events.push({ t: S.time, type: 'broken', who, part }); } }
  }
  if (bot.hp.body <= 0) bot.dead = true;
  return part;
}

function shoot(S, a, b, aw, bw, w) {
  const R = S.R, d = dist(a, b), ammo = C.ammo[w.ammoKey || a.b.ammo] || C.ammo.철갑탄;
  a.st.shots++; b.st.enemyShots++;
  const ranged = w.speed > 0, travel = ranged ? d / w.speed : 0;
  const ev = { t: S.time, arrive: S.time + travel, type: 'shot', who: aw, kind: w.kind, from: a.x, fromY: a.y, to: b.x };
  S.events.push(ev);
  if (R() > (w.acc + brain(a).acc - C.overload.acc * a.ld.r) * (1 - d / 100) * headMul(a, 'acc')) { a.st.miss++; ev.res = 'miss'; return; }
  if (ranged) {
    // 회피 = 탄이 날아오는 동안 탄 방향의 옆으로 움직인 거리(실제 이동 속도)
    const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1), perp = Math.abs(b.vx * uy - b.vy * ux);
    const p = Math.min(C.dodgeMax, perp * travel / C.dodgeK * brain(b).dodge) * headMul(b, 'dodge');
    if (R() < p) { a.st.dodged++; b.st.iDodged++; ev.res = 'dodge'; return; }
  }
  let passMul = 1;
  if (ranged) { const c = coverBetween(S, a, b); const CR = S.rule === 'city' ? CITY_RULE[w.kind] || { b: 1, p: 0 } : null;
    if (c && (!CR || ((c.block == null || R() < c.block) && !(CR.over && R() < CR.over)))) {   // 엄폐물이 대신 맞음(도시: 낮은 엄폐물은 일부만 가리고, 미사일은 절반이 위로 넘어감)
    const cd = w.dmg * (CR ? CR.b : w.kind === '대구경' ? 2 : w.kind === '화학' ? 1.5 : 1); c.hp = Math.max(0, c.hp - cd); ev.cover = c.id; ev.coverDmg = cd;
    if (c.hp <= 0) S.events.push({ t: S.time, type: 'coverBroken', id: c.id });
    if (!CR || !CR.p) { ev.res = 'cover'; ev.dmg = cd; b.st.covered = (b.st.covered || 0) + 1; return; }
    passMul = CR.p; ev.through = CR.p; } }   // 도시: 대구경 80%·미사일 35%·화학 25%는 건물을 뚫고 뒤의 로봇에게
  a.st.hits++; b.st.enemyHits++;
  // 맞는 부위 = 전투 화면에서 보이는 면적 비율. 조립 화면이 도트에서 센 값(b.area: 바디·하체·무기·머리·방패)을 그대로 씀
  let u = R(), part = 'body'; const area = b.b.area || b.L.area, P5 = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4'];
  const sum = area.reduce((x, y) => x + y, 0) || 1; u *= sum;
  for (let i = 0, acc = 0; i < area.length; i++) { acc += area[i]; if (u < acc) { part = P5[i]; break; } }
  const smart = R() < brain(a).smart;
  if (smart) {   // 좋은 머리: 약해진 칸·고장 직전 부위·방패 없는 곳을 골라 노림
    let best = null, bs = -1;
    for (const k of ['body', 'legs', 'head', ...b.guns.map(g => g.part)]) { if (k !== 'body' && b.hp[k] <= 0) continue; if (b.b.shield === k && b.hp.shield > 0) continue;
      const zc = Math.max(...b.zone[k].map(z => z.c)), g = b.weakUsed[k] ? 0 : b.gauge[k] / (b.max[k] * C.weakRatio);
      const sc = zc * 2 + g + (k === 'head' ? .3 : 0) + (b.armor[k] < 30 ? .2 : 0); if (sc > bs) { bs = sc; best = k; } }
    part = best || part;
    // 화학 무기를 든 좋은 머리는 상대 머리를 먼저 고장 내려 함(그다음 주무기로 마무리)
    if (w.kind === '화학' && b.hp.head > 0 && b.t.head <= 0) part = 'head';
  }
  if (!b.b.area && part === 'weapon' && b.guns.length > 1) part = b.guns[Math.floor(R() * b.guns.length)].part;
  if (GUN_PARTS.includes(part) && b.hp[part] == null) part = 'body';
  if (part === 'shield' && !(b.b.shield && b.hp.shield > 0)) part = b.b.shield || 'body';
  if (b.b.body == null && part === 'body') part = 'head';
  let cell = Math.floor(R() * C.zones);
  if (smart && part !== 'shield') { const Z = b.zone[part]; cell = Z.indexOf(Z.reduce((m, z) => z.c > m.c ? z : m, Z[cell])); }
  ev.cell = cell; ev.smart = smart;
  const side = sideOf(b, a, part), SD = C.side[side]; ev.side = side; if (side !== '정면') { a.st.flank = (a.st.flank || 0) + 1; b.st.flanked = (b.st.flanked || 0) + 1; }
  ev.part = part;
  let dmg = w.dmg * (w.kind === '근접' ? 1 : ammo.dmg);
  if (w.kind === '소구경') dmg *= d <= w.range ? 1 - .4 * d / w.range : .3;
  dmg *= passMul;
  if (MATCHUP[w.kind] === b.w.kind) dmg *= 1.15;   // 상성(config 밸런스.상성): 근접>대구경>화학>소구경>근접, 미사일>소구경
  if (w.kind === '소구경' && part !== 'body') dmg *= 1.25;   // 소구경 약점_피해배율
  if (w.kind === '근접' && a.t.slowAtk > 0) dmg *= 1;
  // 방패가 가린 부위면 방패가 먼저 받음(정면)
  const covered = !ammo.tandem && (b.b.area ? part === 'shield' : (b.b.shield && b.hp.shield > 0 && part === b.b.shield));   // 이중관통탄두는 방패를 뚫음
  if (covered) {
    const sd = dmg * (1 - C.shield.cut) * (w.kind === '근접' ? 1 : ammo.breaker);
    damagePart(S, b, 'shield', sd, bw, 0, cell); a.st.blockedByEnemy++; b.st.iBlocked++; ev.res = 'block'; ev.part = 'shield'; ev.dmg = sd; return;
  }
  let gaugeMul = 1;
  if (w.kind === '화학') {
    gaugeMul = part === 'head' ? w.headGauge : 1;
    // 속성(부품 이름 무기만 elem이 있음): 부식=장갑 약화(예전 그대로), 화염=3초 불(바디 초당 2%, 발사 -20%), 빙결=1.5초 느려짐(이동 -40%), 전기=머리 게이지 배율만
    if (!w.elem || w.elem === '부식') {
      const gi = Math.round(w.grade * 2) - 1, pct = C.corrode.pct[gi], n = C.corrode.cells[gi], Z = b.zone[part];
      for (let k = 0; k < n; k++) { const zz = Z[(cell + k) % C.zones]; zz.c = Math.max(zz.c, pct); zz.t = ammo.perm ? Infinity : C.corrode.hold; }
      b.corr = Math.min(w.stack * w.stackMax, (b.corr || 0) + w.stack); b.corrT = C.corrode.hold;   // 받는 피해 스택: 6초 동안 화학에 안 맞으면 초기화(config 부식.회복_대기_초, balance/engine.js와 같음)
    } else if (w.elem === '화염') b.t.burn = 3; else if (w.elem === '빙결') b.t.ice = 1.5;
    ev.res = 'chem';
  } else {
    const isAP = w.kind !== '근접' && ammo.angle;
    let pen = w.pen[0] + (w.pen[1] - w.pen[0]) * Math.min(1, d / w.range);
    if (w.kind !== '근접') pen *= ammo.pen;
    if (ammo.near) pen *= ammo.near[0] + (ammo.near[1] - ammo.near[0]) * Math.min(1, d / w.range);
    let mult = 1, ric = false;
    if (isAP && C.ang.on) { const A = C.ang, th = A.maxDeg * Math.pow(R(), A.skew), rk = ammo.ric || 1, t0 = A.ricFrom * rk, t1 = Math.min(85, A.ricTo * rk);
      ev.ang = Math.round(th); mult = 1 / Math.cos(th * Math.PI / 180); ric = th > t0 && R() < Math.min(1, (th - t0) / (t1 - t0)); }
    else if (isAP) { const r = R(); mult = r < C.angle[0][0] ? 1 : r < C.angle[0][0] + C.angle[1][0] ? C.angle[1][1] : 0; ric = mult === 0; }
    const eff = b.armor[part] * SD.armor * (1 - b.zone[part][cell].c) * (mult || 1);
    if (!ric && pen >= eff) { a.st.pens++; b.st.enemyPens++; gaugeMul = 1 + C.penGauge; ev.res = 'pen';
      if (ammo.splash) { ev.splash = []; for (const k of ['body', 'legs', 'head', ...b.guns.map(g => g.part)].filter(k => k !== part && b.hp[k] > 0).slice(0, 2)) { damagePart(S, b, k, dmg * ammo.splash, bw, 1, cell); ev.splash.push(k); } } }
    else if (ric) { dmg *= C.ang.ricDmg; a.st.bounces++; ev.res = 'bounce'; ev.ric = true; }
    else { const base = w.kind === '근접' ? C.ammo.철갑탄.fail : ammo.fail, part = Math.pow(Math.min(1, pen / eff), C.partialPen); dmg *= Math.max(base, part); a.st.bounces++; ev.res = 'bounce'; }
    if (w.kind !== '근접' && (part === 'legs' || part === 'weapon')) dmg *= ammo.breaker;
  }
  ev.part = damagePart(S, b, part, dmg, bw, gaugeMul * SD.gauge, cell); ev.dmg = dmg; a.st.dealt += dmg;
  if (w.kind === '대구경') {   // 넉백: 무거울수록 덜 밀림. 벽(돔 가장자리)에 막힘
    const mass = b.ld.tot + C.knock.legMass[b.b.legs], push = C.knock.k * dmg / mass, ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1);
    b.x = Math.max(1, Math.min(C.arena - 1, b.x + ux * push)); b.y = Math.max(1, Math.min(S.water ? S.water + .5 : C.depth - 1, b.y + (S.water && b.y > S.water - 2.8 ? uy * push + push * .3 : uy * push))); ev.push = push;
    if (S.water && b.y > S.water && !b.dead) { for (const k in b.hp) b.hp[k] = 0; b.dead = true; ev.drown = true; S.events.push({ t: S.time, type: 'drown', who: bw }); } }
}

// 지금 쓰는 무기(살아 있는 첫 무기, 다 부서지면 박치기)
function curW(bot) { const g = bot.guns.find(x => bot.hp[x.part] > 0); return g ? g.w : C.weapons.박치기; }
function botSpd(bot) { return bot.L.spd * (C.bodyMove[bot.b.body] || 1) * (1 - bot.ld.spdCut) * (bot.hp.legs <= 0 ? (bot.b.legs === '이족' ? 0 : .4) : 1); }
// 원거리가 근접 상대에게 지킬 안전거리
function safeDist(a, b) { const K = C.kite; return Math.max(K.meleeSafe, curW(b).range + K.margin) + (botSpd(b) > botSpd(a) ? K.fast : 0); }
// 빠질 방향 고르기: 16방향 중 look m 앞 지점이 상대에게서 가장 멀고, 벽·엄폐물에 막히지 않는 쪽. 앞 방향 유지에 가산점(떨림 방지)
function escapeDir(S, a, b, ymax) {
  const K = C.kite; let best = 0, bs = -1e9;
  for (let i = 0; i < K.dirs; i++) {
    const ang = i / K.dirs * Math.PI * 2, px = a.x + Math.cos(ang) * K.look, py = a.y + Math.sin(ang) * K.look;
    const cx = Math.max(1, Math.min(C.arena - 1, px)), cy = Math.max(1, Math.min(ymax, py));
    const clear = Math.min(cx - 1, C.arena - 1 - cx, cy - 1, ymax - cy);
    let sc = Math.hypot(cx - b.x, cy - b.y) - Math.max(0, K.wall - clear) * 1.5 - Math.hypot(cx - px, cy - py) * 1.5;
    for (const c of S.covers) { if (c.hp <= 0) continue; const ex = Math.max(0, Math.abs(cx - c.x) - (c.w ? c.w / 2 : c.r)), ey = Math.max(0, Math.abs(cy - c.y) - (c.w ? c.d / 2 : c.r)); if (Math.hypot(ex, ey) < .8) sc -= 3; }
    if (a.fleeA != null) sc += Math.cos(ang - a.fleeA) * .8;
    if (sc > bs) { bs = sc; best = ang; } }
  return (a.fleeA = best);
}

function stepBot(S, a, b, aw, bw, dt) {
  if (a.dead) return;
  for (const k in a.t) if (a.t[k] > 0) a.t[k] = Math.max(0, a.t[k] - dt);
  if (a.t.head > 0) a.st.headStunT += dt;
  if (a.corrT > 0) { a.corrT -= dt; if (a.corrT <= 0) a.corr = 0; }
  if (a.t.burn > 0 && a.hp.body > 1) a.hp.body = Math.max(1, a.hp.body - a.max.body * .02 * dt);
  for (const k in a.zone) for (const z of a.zone[k]) { if (z.hit > 0) z.hit -= dt; if (z.t > 0) z.t -= dt; else if (z.c > 0) z.c = Math.max(0, z.c - C.corrode.regen * dt); }
  if (a.orderT > 0) { a.orderT -= dt; if (a.orderT <= 0) a.order = null; }
  const d = dist(a, b), alive = a.guns.filter(g => a.hp[g.part] > 0), w = alive.length ? alive[0].w : C.weapons.박치기, br = brain(a);
  let pref = alive.length ? Math.min(...alive.map(g => g.w.pref)) : 1;
  if (a.ultCharge > 0) { a.ultCharge -= dt; a.vx = a.vy = 0; a.moving = false; a.hT = turnTo(a.hT, angTo(a, b), Math.PI * dt); if (a.ultCharge <= 0) ultHit(S, aw); return; }   // 조준 포격: 1.5초 동안 서서 조준
  const legMul = a.hp.legs <= 0 ? (a.b.legs === '이족' ? 0 : .4) : 1, stop = a.t.leg > 0 ? 0 : 1;
  const bm = C.bodyMove[a.b.body] || 1, spd = a.L.spd * bm * (1 - a.ld.spdCut) * legMul * stop * (a.t.bodyDown > 0 ? .7 : 1) * (a.t.ice > 0 ? .6 : 1);
  const toE = angTo(a, b), away = toE + Math.PI, K = C.kite;
  // 상대가 지금 쓰는 무기(살아 있는 첫 무기, 다 부서지면 박치기)와 속도
  const ow = curW(b), meleeMe = w.kind === '근접', meleeOp = ow.kind === '근접', allReload = alive.length && alive.every(g => g.reloadT > 0);
  const losing = a.hp.body / a.max.body < .4 && b.hp.body / b.max.body > a.hp.body / a.max.body + .15;
  // 원거리 무기의 거리 기준: 근접 상대에게는 안전거리 = max(최소 안전거리, 상대 근접 사거리 + 여유), 상대가 나보다 빠르면 더 멀리
  const safe = !meleeMe && meleeOp ? safeDist(a, b) : 0;
  if (!meleeMe) pref = Math.max(pref, safe);
  // 어디로 갈지(목표 지점) 고르기. flee = 목표 지점 대신 열린 쪽으로 빠짐(escapeDir)
  let gx = b.x - Math.cos(toE) * pref, gy = b.y - Math.sin(toE) * pref, mode = '거리', flee = false, sprint = false, spdMul = 1;
  if (a.order === '붙어라') { pref = 1.5; gx = b.x; gy = b.y; mode = '붙기'; }
  else if (a.order === '벌려라') {   // 지시: 돌아서 달려 사거리 끝까지 벌림(후퇴 감속 없음). 벽에 막히면 열린 쪽으로
    pref = Math.max(pref, safe + 4, Math.min(w.range * .9, C.arena * .6));
    if (d < pref) { flee = true; sprint = true; } mode = '벌리기'; }
  else if (!meleeMe && safe && d < pref - K.band) { flee = true; mode = '후퇴'; }   // 근접 상대가 안전거리 안으로 → 쏘면서 열린 쪽으로 빠짐
  else if (a.order === '돌아라' || (br.smart >= .3 && a.L.turn > b.L.turn && !meleeMe && !meleeOp && !losing)) {   // 상대 옆·뒤로 돌아 들어감(근접 상대에게는 스스로 하지 않음)
    const r = Math.max(pref, 4), back = b.hT + Math.PI, s = wrap(angTo(b, a) - back) > 0 ? 1 : -1;
    const tgt = back + s * Math.max(0, Math.abs(wrap(angTo(b, a) - back)) - .5);
    gx = b.x + Math.cos(tgt) * r; gy = b.y + Math.sin(tgt) * r; mode = '돌기'; }
  else if (br.auto && !meleeMe && (losing || (allReload && d < 12))) {   // 도주: 느린 기체는 벽을 등지고(배수의 진), 빠른 기체는 엄폐물 뒤로
    if (a.L.turn < 120) { const walls = [[1, a.y], [C.arena - 1, a.y], [a.x, 1], [a.x, C.depth - 1]].sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y));
      gx = walls[0][0]; gy = walls[0][1]; mode = '벽 등지기'; }
    else { const cs = S.covers.filter(c => c.hp > 0).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
      if (cs) { const ca = Math.atan2(cs.y - b.y, cs.x - b.x), ux = Math.cos(ca), uy = Math.sin(ca);
        const rr = cs.w ? Math.min(cs.w / 2 / Math.max(1e-3, Math.abs(ux)), cs.d / 2 / Math.max(1e-3, Math.abs(uy))) : cs.r;   // 상자는 상대 반대쪽 면 바로 뒤
        gx = cs.x + ux * (rr + 1.2); gy = cs.y + uy * (rr + 1.2); mode = '엄폐'; }
      else { flee = true; mode = '도주'; } } }
  else if (meleeMe) {   // 근접: 상대가 빠지는 쪽을 앞질러 막음(이동 예측). 멀면 돌진(가속)
    const lt = Math.min(1.2, d / Math.max(1, spd)) * K.lead; gx = b.x + b.vx * lt - Math.cos(toE) * pref; gy = b.y + b.vy * lt - Math.sin(toE) * pref; mode = '돌진';
    if (d > 4) spdMul = K.charge; }
  else if (d < pref - K.band) { flee = true; mode = '후퇴'; }   // 원거리끼리: 내 거리보다 가까우면 빠짐
  else if (d < pref + K.hold) { gx = a.x; gy = a.y; }          // 알맞은 거리: 제자리에서 옆걸음만
  a.mode = mode;
  const ymax = S.water ? Math.min(C.depth - 1, S.water - .8) : C.depth - 1;   // 물가: 스스로는 바다 0.8m 앞에서 멈춤
  gx = Math.max(1, Math.min(C.arena - 1, gx)); gy = Math.max(1, Math.min(ymax, gy));
  // 속도 = 목표 쪽 + 옆걸음(회피)
  let vx = 0, vy = 0; const gd = Math.hypot(gx - a.x, gy - a.y);
  if (flee) { const fa = escapeDir(S, a, b, ymax), m = spd * (sprint ? 1 : K.back); vx = Math.cos(fa) * m; vy = Math.sin(fa) * m; }
  else { a.fleeA = null; if (gd > .6) { vx = (gx - a.x) / gd * spd * spdMul; vy = (gy - a.y) / gd * spd * spdMul; } }
  if (mode === '거리' || mode === '돌기' || mode === '후퇴' || a.order === '피해라') {   // 후퇴 중에도 옆걸음을 섞어 탄을 피함(절반)
    const st = a.L.strafe * bm * (1 - a.ld.spdCut) * legMul * stop * (a.order === '피해라' ? 2 : 1) * (mode === '후퇴' ? .5 : 1), pa = toE + Math.PI / 2 * a.zdir;
    vx += Math.cos(pa) * st; vy += Math.sin(pa) * st;
    if ((a.y < 1.6 && Math.sin(pa) < 0) || (a.y > ymax - .6 && Math.sin(pa) > 0) || S.R() < dt * .25) a.zdir *= -1; }
  // 하체는 움직이는 방향으로 돌고(하체 회전 속도), 캐터필러는 돌아가는 동안 느림
  const vm = Math.hypot(vx, vy);
  if (vm > .2) { a.hL = turnTo(a.hL, Math.atan2(vy, vx), a.L.turn * Math.PI / 180 * dt);
    const off = Math.abs(wrap(Math.atan2(vy, vx) - a.hL)); const k = a.b.legs === '캐터필러' ? Math.max(.15, Math.cos(off)) : Math.max(.6, Math.cos(off / 2));
    vx *= k; vy *= k; }
  // 몸통은 하체와 따로 상대를 향해 돔(바디 무게·머리 통제에 따라). 도망치면서 뒤로 쏠 수 있음
  a.hT = turnTo(a.hT, toE, (C.torsoTurn[a.b.body] || 140) * br.turn * Math.PI / 180 * dt);
  a.vx = vx; a.vy = vy;
  a.x = Math.max(1, Math.min(C.arena - 1, a.x + vx * dt)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + vy * dt));
  for (const c of S.covers) { if (c.hp <= 0) continue;
    if (c.w) { const hx = c.w / 2 + C.botR, hy = c.d / 2 + C.botR, ox = a.x - c.x, oy = a.y - c.y; if (Math.abs(ox) < hx && Math.abs(oy) < hy) { if (hx - Math.abs(ox) < hy - Math.abs(oy)) a.x = c.x + Math.sign(ox || 1) * hx; else a.y = c.y + Math.sign(oy || 1) * hy; } continue; }
    const ox = a.x - c.x, oy = a.y - c.y, od = Math.hypot(ox, oy); if (od < c.r + C.botR) { a.x = c.x + ox / (od || 1) * (c.r + C.botR); a.y = c.y + oy / (od || 1) * (c.r + C.botR); } }
  const nd = dist(a, b); if (nd < 1) { a.x -= Math.cos(toE) * (1 - nd); a.y -= Math.sin(toE) * (1 - nd); }
  a.moving = vm > .3;
  const strafe = vm;
  if (a.ld.self > 0 && (a.moving || strafe > 0) && a.hp.legs > 0) { const sd = a.max.legs * a.ld.self * dt * (a.moving ? 1 : .5); a.hp.legs = Math.max(0, a.hp.legs - sd); a.st.selfDmg += sd; }
  // 무기마다 자기 탄창·재장전으로 따로 쏨. 무기가 다 부서지면 박치기
  const list = alive.length ? alive : [a.punch || (a.punch = { w: C.weapons.박치기, part: 'weapon', ammo: 0, reloadT: 0, cd: .5, jam: 0 })];
  // 머리 등급 = 사격 통제: 한꺼번에 쏠 수 있는 무기 수(1성 1개, 3성 2개, 5성 4개). 나머지는 앞 무기가 재장전할 때 번갈아 쏨
  let slots = brain(a).guns;
  for (const g of list) {
    const gw = g.w; if (g.jam > 0) g.jam -= dt;
    if (g.reloadT > 0) { g.reloadT -= dt; if (g.reloadT <= 0) { g.ammo = gw.mag; S.events.push({ t: S.time, type: 'reloaded', who: aw, part: g.part }); } continue; }
    if (slots <= 0) continue; slots--;
    g.cd -= dt;
    if (g.cd > 0 || g.jam > 0) continue;
    if (Math.abs(wrap(toE - a.hT)) * 180 / Math.PI > (gw.kind === '근접' ? 75 : C.fireArc)) continue;   // 몸통이 아직 안 돌았으면 못 쏨
    if (d > gw.range && gw.kind === '근접') continue;
    if (d > gw.range * 2.2) continue;       // 너무 멀면 안 쏨
    const n0 = S.events.length; shoot(S, a, b, aw, bw, gw); if (S.events[n0] && S.events[n0].type === 'shot') S.events[n0].gun = g.part;   // 어느 무기가 쐈는지(그림용)
    g.cd = (1 + C.multiFire * (a.guns.length - 1)) / (gw.rof * headMul(a, 'rof') * (a.t.bodyDown > 0 ? .8 : 1) * (a.t.slowAtk > 0 ? .5 : 1) * (a.t.burn > 0 ? .8 : 1));
    if (gw.mag) { g.ammo--; if (g.ammo <= 0) { g.reloadT = gw.reload; S.events.push({ t: S.time, type: 'reload', who: aw, part: g.part }); } }
  }
  const m = a.guns[0]; a.ammo = m.ammo; a.reloadT = m.reloadT;
}

function step(S) {
  if (S.over) return;
  const dt = C.dt; S.time += dt;
  stepBot(S, S.A, S.B, 'A', 'B', dt); stepBot(S, S.B, S.A, 'B', 'A', dt);
  if (S.A.dead || S.B.dead || S.time >= C.maxT) {
    S.over = true;
    if (S.A.dead && !S.B.dead) S.winner = 'B'; else if (S.B.dead && !S.A.dead) S.winner = 'A';
    else S.winner = S.A.hp.body / S.A.max.body >= S.B.hp.body / S.B.max.body ? 'A' : 'B';
    S.events.push({ t: S.time, type: 'end', winner: S.winner });
  }
}


/* ── 궁극기: 라운드당 1번, 시작 5초 뒤부터. 무기 계열마다 다른 맛(센 것이 아니라 쓰는 때가 다름)
   근접=돌진 강타(벽에 몰린 상대를 더 세게 밀어 붙임), 소구경=탄막(붙었을 때 강함, 여러 부위에 흩어짐),
   대구경=조준 포격(1.5초 서서 조준, 상대가 느리거나 멈췄을 때), 화학=속성 폭발(쌓인 상태이상만큼 강함), 미사일=유도 일제 사격(잘 못 피함) */
function ultKind(bot) { const g = bot.guns.find(x => bot.hp[x.part] > 0); return g ? g.w.kind : '근접'; }
function ultReady(S, who) { const a = S[who]; return !!(S.ultOn && a && !a.ultUsed && !a.dead && !S.over && S.time >= C.ult.start && a.ultCharge <= 0); }
function ult(S, who) {
  if (!ultReady(S, who)) return false;
  const a = S[who], kind = ultKind(a); a.ultUsed = true; a.ultKind = kind;
  S.events.push({ t: S.time, type: 'ultStart', who, kind, charge: kind === '대구경' ? C.ult.charge : 0 }); S.ultFlag = true;   // ultFlag: 화면이 연출을 끼워 넣도록 계산을 잠시 멈추는 표시
  if (kind === '대구경') { a.ultCharge = C.ult.charge; return true; }
  ultHit(S, who); return true;
}
function ultHit(S, who) {
  const a = S[who], bw = who === 'A' ? 'B' : 'A', b = S[bw], kind = a.ultKind, d = dist(a, b), U = C.ult;
  a.ultCharge = 0; if (b.dead) return; S.ultFlag = true; const ax0 = a.x, ay0 = a.y;
  // 피하기: 상대가 실제로 움직이는 속도 × 머리 판단. 넘어짐·궤도 이탈·머리 고장이면 못 피함
  const spd = Math.hypot(b.vx, b.vy) * brain(b).dodge * headMul(b, 'dodge');
  let dodge = Math.min(U.dodgeMax, U.dodgeK * spd * (kind === '대구경' ? 2.2 : kind === '미사일' ? .4 : 1));
  if (b.t.leg > 0 || b.hp.legs <= 0 && b.b.legs === '이족') dodge = 0;
  let base = b.max.body * U.ratio, mul = 1, parts = { body: 1 }, push = 0;
  if (kind === '근접') {   // 돌진 강타: 상대 앞으로 뛰어들어 침. 벽(경기장 끝·물가)에 몰린 상대는 더 아픔
    const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1); a.x = b.x - ux * 1.4; a.y = b.y - uy * 1.4;
    const wall = Math.min(b.x - 1, C.arena - 1 - b.x, b.y - 1, (S.water || C.depth - 1) - b.y);
    mul = wall < 2.5 ? 1.25 : .9; dodge *= .5; push = 3.2 * C.knock.legMass.이족 / (b.ld.tot / 3 + (C.knock.legMass[b.b.legs] || 40)); }
  else if (kind === '소구경') { mul = d < 6 ? 1.3 : d < 10 ? .95 : d < 16 ? .7 : .5; parts = { body: .55, legs: .15, weapon: .15, head: .15 }; dodge *= .5; }
  else if (kind === '대구경') { mul = 1.1; push = 1.6; }
  else if (kind === '화학') { const cmax = (a.w.stack || .03) * (a.w.stackMax || 20);
    const st = Math.min(1, (b.corr || 0) / cmax) * .5 + (b.t.head > 0 ? .25 : 0) + (Math.max(...b.zone.body.map(z => z.c)) > 0 ? .25 : 0);
    mul = .4 + 1.2 * Math.min(1, st); dodge *= .7;
    }   // 쌓인 부식·고장을 터뜨림(쌓인 만큼 셈)
  else if (kind === '미사일') { mul = 1; parts = { body: .7, legs: .3 }; push = .8; }
  const dmg = base * mul * (1 - dodge); let dealt = 0;
  for (const k in parts) { const pk = k !== 'body' && b.hp[k] <= 0 ? 'body' : k; const v = dmg * parts[k] * (pk === 'body' ? 1 : b.max[pk] / b.max.body * 1.6);
    damagePart(S, b, pk, v, bw, U.gauge, null); dealt += v; }
  a.st.dealt += dealt; a.st.ult = dealt;
  const ev = { t: S.time, type: 'ultHit', who, kind, dmg: Math.round(dealt), dodge: Math.round(dodge * 100), fin: b.dead, ax0, ay0, ax: a.x, ay: a.y, bx0: b.x, by0: b.y };
  if (push && !b.dead) { const ux = (b.x - a.x) / (dist(a, b) || 1), uy = (b.y - a.y) / (dist(a, b) || 1);
    b.x = Math.max(1, Math.min(C.arena - 1, b.x + ux * push)); b.y = Math.max(1, Math.min(S.water ? S.water + .5 : C.depth - 1, b.y + uy * push + (S.water && b.y > S.water - 2.8 ? push * .3 : 0))); ev.push = push; ev.bx = b.x; ev.by = b.y;
    if (S.water && b.y > S.water) { for (const k in b.hp) b.hp[k] = 0; b.dead = true; ev.fin = true; ev.drown = true; } }
  S.events.push(ev); if (ev.drown) S.events.push({ t: S.time, type: 'drown', who: bw });
}
/* AI의 궁극기 판단: 머리가 스스로 판단하면(3성 이상) 계열별 좋은 때를 기다리고, 1성(프로그램)은 아무 때나 씀. 라운드 끝 3초 전에는 무조건 씀 */
function ultGood(S, who) {
  const a = S[who], b = S[who === 'A' ? 'B' : 'A'], d = dist(a, b), k = ultKind(a);
  if (b.t.leg > 0 || b.t.head > 0 || b.hp.head <= 0 || b.hp.body < b.max.body * C.ult.ratio * .9 || a.hp.body < a.max.body * .3 || S.time > C.maxT - 3) return true;   // 마무리, 또는 내가 곧 쓰러질 것 같으면 아끼지 않음
  if (k === '근접') return Math.min(b.x - 1, C.arena - 1 - b.x, b.y - 1, (S.water || C.depth - 1) - b.y) < 2.5 && d < 12;
  if (k === '소구경') return d < 6;
  if (k === '대구경') return Math.hypot(b.vx, b.vy) < .8 || b.ultCharge > 0;
  if (k === '화학') return (b.corr || 0) >= .3 && (b.t.head > 0 || Math.max(...b.zone.body.map(z => z.c)) > 0);
  return d < 14;
}
function aiUlt(S, who) {
  if (!ultReady(S, who)) return; const a = S[who], mode = S.ultMode && S.ultMode[who];
  if (mode === 'random' || (!mode && !brain(a).auto)) { if (!a.ultPlan) a.ultPlan = C.ult.start + S.R() * 12; if (S.time >= a.ultPlan) ult(S, who); return; }
  if (ultGood(S, who)) ult(S, who);
}

/* AI의 이동 지시: 원거리인데 근접 상대가 안전거리 안으로 들어오면 "벌려라", 재장전 중에 상대가 가까우면 "벌려라", 근접이면 "붙어라" */
function aiOrders(S, who) {
  aiUlt(S, who);
  const a = S[who], b = S[who === 'A' ? 'B' : 'A'];
  if (a.ordersLeft <= 0 || a.order) return;
  const br = brain(a); if (!br.auto) return;
  const d = dist(a, b), mw = curW(a), ow = curW(b), meleeMe = mw.kind === '근접';
  if (meleeMe && d > 10 && b.reloadT > 0) order(S, who, '붙어라');
  else if (C.kite.autoOrder && !meleeMe && ow.kind === '근접' && d < safeDist(a, b) - 1 && botSpd(a) > 0 && a.t.leg <= 0) order(S, who, '벌려라');
  else if (a.reloadT > 0 && d < 10 && !meleeMe) order(S, who, '벌려라');
  else if (br.timing && ow.kind === '대구경' && b.reloadT <= 0 && b.cd < .4 && d > 15 && mw.kind !== '대구경') order(S, who, '피해라');
  else if (!br.timing && ow.kind === '대구경' && b.reloadT <= 0 && d > 15 && mw.kind !== '대구경') order(S, who, '피해라');
}

function run(buildA, buildB, seed, opts = {}) {
  const S = create(buildA, buildB, seed, { map: opts.map, ult: opts.ult !== false }); if (opts.ultMode) S.ultMode = opts.ultMode;
  while (!S.over) { if (opts.aiA !== false) aiOrders(S, 'A'); aiOrders(S, 'B'); step(S); }
  return S;
}

/* 경기 뒤 진 이유(또는 잘한 점) 카드. slot = 조립 화면에서 깜빡일 칸 */
function reasons(S, who) {
  const me = S[who], op = S[who === 'A' ? 'B' : 'A'], won = S.winner === who, out = [];
  const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  if (me.st.hits > 10 && me.st.bounces / me.st.hits > .25)
    out.push({ s: me.st.bounces / me.st.hits, bad: true, slot: 'ammo', title: `내 공격의 ${pc(me.st.bounces, me.st.hits)}%가 튕겼어요`, tip: `상대 바디 장갑이 ${Math.round(op.armor.body)}mm예요. ${me.b.ammo === '철갑탄' ? '고폭탄은 못 뚫어도 50%가 들어가요.' : '근접이나 화학 무기는 두꺼운 장갑을 처리해요.'}` });
  if ((me.st.weak.head || 0) + (me.hp.head <= 0 ? 1 : 0) > 0)
    out.push({ s: .5 + me.st.headStunT / 20, bad: true, slot: 'shield', title: me.hp.head <= 0 ? '머리(통제 장치)가 부서졌어요' : `머리가 고장 나 ${me.st.headStunT.toFixed(1)}초 동안 명중·회피가 떨어졌어요`, tip: me.b.shield === 'head' && me.hp.shield <= 0 ? '머리 앞 방패가 부서진 뒤 맞았어요. 거리를 벌리거나 방패 내구도가 큰 바디(방패는 바디의 40%)를 써 보세요.' : me.b.shield === 'head' ? '방패가 다 못 가린 틈으로 맞았어요. 화학탄은 머리 고장을 2배로 채워요.' : '머리 앞에 방패를 달면 정면 공격을 70% 막아요.' });
  if (me.st.selfDmg > 3)
    out.push({ s: me.st.selfDmg / me.max.legs + .2, bad: true, slot: 'legs', title: `과적으로 다리가 스스로 ${Math.round(me.st.selfDmg)} 상했어요`, tip: `하중 ${me.ld.tot}/${me.ld.load}. 짐을 줄이거나 적재량이 큰 하체로 바꿔 보세요.` });
  if (me.st.enemyHits > 5 && me.st.enemyPens / me.st.enemyHits > .6 && me.b.body !== '중장갑')
    out.push({ s: me.st.enemyPens / me.st.enemyHits * .8, bad: true, slot: 'body', title: `상대 공격의 ${pc(me.st.enemyPens, me.st.enemyHits)}%가 내 장갑을 뚫었어요`, tip: `바디 장갑 ${me.B.armor}mm. 더 두꺼운 바디는 무겁지만 튕겨 내요.` });
  if (me.st.takenAll > 20 && me.st.takenReload / me.st.takenAll > .3)
    out.push({ s: me.st.takenReload / me.st.takenAll, bad: true, slot: 'order', title: `재장전하는 동안 받은 피해가 ${pc(me.st.takenReload, me.st.takenAll)}%예요`, tip: '재장전이 시작되면 "벌려라" 지시로 거리를 벌려 보세요.' });
  if (me.st.weaponLost && me.guns.every(g => me.hp[g.part] <= 0))
    out.push({ s: .7, bad: true, slot: 'shield', title: me.guns.length > 1 ? '무기가 모두 부서져 박치기로 싸웠어요' : '내 무기가 부서져 박치기로 싸웠어요', tip: me.w.kind === '근접' ? '근접 무기도 대구경·화학에는 부서져요.' : '원거리 무기 장갑은 5mm로 얇아요. 무기 앞에 방패를 달아 보세요.' });
  if (me.st.enemyShots > 10 && me.st.iDodged / me.st.enemyShots < .08 && op.w.speed > 0)
    out.push({ s: .35, bad: true, slot: 'legs', title: `상대 탄을 ${pc(me.st.iDodged, me.st.enemyShots)}%밖에 못 피했어요`, tip: `${op.w.name}은 탄이 ${op.w.speed >= 100 ? '아주 빨라 피하기 어려워요. 장갑이나 방패로 버티는 쪽이 나아요.' : '느린 편이에요. 이족과 "피해라" 지시로 더 피할 수 있어요.'}` });
  if ((me.st.flanked || 0) > 6 && me.st.enemyHits && me.st.flanked / me.st.enemyHits > .25)
    out.push({ s: .3 + me.st.flanked / me.st.enemyHits, bad: true, slot: 'body', title: `옆·뒤를 ${me.st.flanked}번 맞았어요`, tip: `옆은 장갑 70%, 뒤는 45%만 막고 약점이 2~3배로 차요. 몸통이 빨리 도는 가벼운 바디로 바꾸거나, "벌려라"로 벽을 등지면 뒤를 안 잡혀요.` });
  if ((me.st.flank || 0) > 6 && me.st.hits && me.st.flank / me.st.hits > .25)
    out.push({ s: .3 + me.st.flank / me.st.hits, bad: false, good: true, slot: 'legs', title: `상대 옆·뒤를 ${me.st.flank}번 쳤어요`, tip: '빠른 하체로 돌아 들어가 얇은 쪽 장갑을 노렸어요.' });
  if (op.st.iBlocked > 5)
    out.push({ s: op.st.iBlocked / Math.max(1, me.st.hits), bad: true, slot: 'ammo', title: `상대 방패가 내 공격을 ${op.st.iBlocked}번 막았어요`, tip: '고폭탄은 방패를 1.5배로 부숴요. 방패가 없는 부위가 맞기를 노릴 수도 있어요.' });
  // 잘한 점
  if (me.st.hits > 5 && me.st.pens / me.st.hits > .5) out.push({ s: me.st.pens / me.st.hits, bad: false, slot: 'ammo', title: `내 공격의 ${pc(me.st.pens, me.st.hits)}%가 장갑을 뚫었어요`, tip: '무기와 탄이 상대에게 잘 맞았어요.' });
  if (me.st.iBlocked > 3) out.push({ s: .6, bad: false, slot: 'shield', title: `방패가 ${me.st.iBlocked}번 막았어요`, tip: '방패 자리를 잘 골랐어요.' });
  if (me.st.enemyShots > 10 && me.st.iDodged / me.st.enemyShots > .25) out.push({ s: .5, bad: false, slot: 'legs', title: `상대 탄의 ${pc(me.st.iDodged, me.st.enemyShots)}%를 피했어요`, tip: '횡이동이 잘 통했어요.' });
  if ((op.st.weak.head || 0) > 0) out.push({ s: .55, bad: false, slot: 'ammo', title: '상대 머리를 고장냈어요', tip: '머리가 고장 난 동안 상대의 명중·회피가 떨어졌어요.' });
  const pick = out.filter(r => r.bad !== won).sort((x, y) => y.s - x.s);
  return won ? pick.slice(0, 1) : pick.slice(0, 3);
}

// 맵 묶음(prototype/maps/*/…-layout.json)의 엄폐물을 전투 좌표로 옮겨 등록. 각 엄폐물에 sim{x,y,w,d,block}이 있으면 그대로, 없으면 pos·size로 셈
// (맵 x -20~20 → 0~40, z -4.2~4.2 → 0~8.4, 그다음 mapScale 배율). 물(water.edgeZ)이 있으면 그 줄을 넘으면 침수
function addMap(key, layout, rule) {
  const covers = scaleCovers((layout.covers || []).filter(c => c.hp && c.size).map(c => {
    const m = c.sim || {}, w = m.w != null ? m.w : (m.r ? m.r * 2 : c.size[0]), d = m.d != null ? m.d : (m.r ? m.r * 2 : c.size[2]);
    return { id: c.id, type: c.type, x: m.x != null ? m.x : c.pos[0] + 20, y: m.y != null ? m.y : c.pos[2] + 4.2, w, d, hp: c.hp,
      block: m.block != null ? m.block : (c.size[1] >= 2.5 ? 1 : .35) };
  }));
  const W = layout.arena && layout.arena.water;
  MAPS[key] = { rule: rule || 'city', covers, water: W && W.edgeZ != null ? (W.edgeZ + 4.2) * C.mapScale : 0 };
  return MAPS[key];
}

const API = { C, PART_KO, loadOf, makeBot, create, addMap, step, order, aiOrders, ult, ultReady, ultKind, run, reasons, starsOf, STARS, WGRADE, wlist, gradeW, GUN_PARTS };
// SIM-END
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BattleSim = API;
})(typeof window !== 'undefined' ? window : globalThis);
