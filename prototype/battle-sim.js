/* 로봇 투기장 · 데모 1단계 전투 계산 (화면과 분리)
   SIM-START ~ SIM-END 사이만 전투 규칙. 숫자는 config/rules.json의 제안값을 옮긴 것.
   브라우저: window.BattleSim / node: require('./battle-sim.js')
   첫 발매 축소 범위: 관통, 하중, 방패, 탄창, 머리 고장, 철갑탄·고폭탄. 발견(레이더)은 아직 없음. */
(function (root) {
// SIM-START
const C = {
  arena: 40, depth: 8.4, arena0: 40, depth0: 8.4, dt: 0.05, maxT: 90,
  halfCover: .6,   // 반파 엄폐물의 높이 비율 = 가리는 비율 배수
  botR: 1.4,   // 로봇 발밑 반지름(m). 엄폐물과 이만큼 떨어져 섬: 3D 로봇(키 8m)의 다리가 차·상자 위에 올라타 보이지 않게 (2026-12-21 윤호 지적)
  // 방향: 하체 방향(이동)과 몸통 방향(조준)이 따로. 맞은 쪽에 따라 장갑·약점 게이지가 달라짐(정면/측면/후면)
  side: { 정면: { deg: 45, armor: 1, gauge: 1 }, 측면: { deg: 135, armor: .7, gauge: 2 }, 후면: { deg: 180, armor: .45, gauge: 3 } },
  fireArc: 60,                                   // 몸통 정면 ±60° 안에 있어야 쏨
  torsoTurn: { 경량: 110, 표준: 75, 중장갑: 45 }, // 몸통 회전 °/초 (머리 등급 배율 곱함)
  // 궁극기(config 경기.궁극기_사용가능_시작초 5, 밸런스.궁극기 바디_피해_비율 .35·약점게이지 .5). 피할 수 있는 상태면 덜 들어감(최대 60%)
  repair: { ratio: .4, broken: .2 },   // 정비 수리(config 정비.수리_회복_비율·완파_부위_수리_회복_비율)
  ult: { start: 5, ratio: .35, gauge: .5, charge: 1.5, dodgeMax: .6, dodgeK: .14 },
  // 4족 전용: 건물 벽을 기어올라 옥상 저격(윤호 2026-12-23 23:07 지시문). 넓은 전장(폭 120m 이상)만. 숫자는 제안값, 승률 근거 docs/TRIAL-WIDE.md 7장
  //   h = 오를 수 있는 높이(m, 2~3층 상가), reach = 이 안의 건물만, away = 상대와 이만큼은 떨어진 옥상, v = 벽 타는 속도(m/s), edge = 벽에 붙고 옥상으로 넘어가는 데 각각 걸리는 초
  //   see = 탐지·먼 거리 명중 거리 배율, range = 사거리 배율, walk = 옥상에서 게걸음 속도 배율, sprint = 벽으로 달려갈 때 배율, blockT = 사선이 이만큼(초) 막히면 옥상을 찾음, lost = 옥상에서 사선이 이만큼 없으면 내려옴, cool = 내려온 뒤 다시 오르기까지 초
  //   fallAt = 건물 내구가 이 비율 아래면 옥상이 무너짐(화면의 '위층 붕괴' 단계와 같은 값), bld = 옥상에 상대가 있을 때 그 건물이 폭발에 더 받는 배율, wall = 벽·난간에 막힌 탄이 건물에 주는 배율, bash = 근접 무기로 벽을 칠 때 배율
  //   fall = 추락 때 하체 최대 내구의 몇 배(10m 기준), stun = 추락 뒤 못 움직이는 초
  // 4족 점프(시험, on 0, 윤호 12-24 "4족에 점프를 넣어 주면, 지형은 혼자 다 씹어 먹게"): 자리를 옮기는 점프. over m 이하 막힌 것 넘기, 트인 곳에서 맞으면 가던 쪽으로 뛰어 건너기(open), 벽 오르기를 점프 한 번으로(roof, dur초), 서 있던 건물이 무너지면 뛰어내려 추락 피해 없음(safe)
  jump4: { on: 0, v: 13, dur: 1, h: 5, cd: 5, over: 5, open: 1, roof: 1, safe: 1 },
  // 고층 등반(high, 윤호 12-25 "고층건물에는 못올라가나?", 총괄 안): 1이면 지붕 hi m까지 오르고, 더 높은 건물은 저층부 턱(엄폐물 led)에 오름.
  //   vHi = h[1]보다 높은 몫을 오르는 빠르기(m/s, 29.6m 약 3.7초), slow = 오래 매달리는 1초를 몇 m 더 걷는 것과 같게 보나(건물 고르기),
  //   safe = 다리로 받아 내는 높이. 점프(jump4.safe)가 켜져 있어도 이보다 높은 데서 건물이 무너지면 추락하고 넘친 높이만큼 다침, vDown = 스스로 내려올 때 벽을 짚고 내려오는 빠르기
  roof: { high: 0, hi: 31, vHi: 7, slow: 8, safe: 12, vDown: 18, on: true, seek: 0, h: [6, 11], reach: 24, away: 20, v: 12, edge: .35, see: 1.6, range: 1.15, walk: 2.4, sprint: 1.6, blockT: 1, lost: 7, cool: 5, goMax: 9, fallAt: .33, bld: .3, wall: .3, bash: 3, fall: .12, stun: .8, aim: 4 },
  shove: { t: .55, wait: .1, grip: .2, trip: 2.2 },   // 유압 브레이커 밀치기: 밀리는 거리 = 무기의 미는 힘 ÷ 맞은 기체 무게(하체 포함, knockRes도 곱함). 친 쪽도 같은 힘을 되받아 grip 몫만큼 밀림(가벼운 기체일수록 많이). t = 미끄러지는 초, wait = 정이 닿기까지, trip = 자폭 돌진 중에 맞으면 넘어져 있는 초
  knockRes: { '4족': .5 },   // 넉백 저항: 4족은 네 발로 버텨 밀리는 거리가 절반(윤호 2026-12-23)
  knock: { k: 1.6, legMass: { 이족: 20, '4족': 40, 캐터필러: 60 } },   // 대구경에 밀리는 거리 = k × 피해 ÷ 무게
  // 엄폐물(A 강철 돔 데모판, 맵 스레드 dome-layout.json을 40×8.4m로 옮김). 대구경은 2배, 화학은 1.5배로 부숨
  covers: [{ id: 'LB', type: 'barrier', x: 10.8, y: 1.8, r: 1.6, hp: 300 }, { id: 'RB', type: 'barrier', x: 29.2, y: 1.8, r: 1.6, hp: 300 },
    { id: 'LF', type: 'crate', x: 14.8, y: 6.6, r: 1.3, hp: 150 }, { id: 'RF', type: 'crate', x: 25.2, y: 6.6, r: 1.3, hp: 150 },
    { id: 'DR', type: 'drums', x: 20, y: 0.9, r: 1.0, hp: 40 }],
  legs: {
    이족: { load: 60, hp: 80, armor: 20, spd: 4.0, strafe: 3.0, turn: 360, area: [.45, .20, .22, .13] },
    캐터필러: { load: 100, hp: 150, armor: 60, spd: 1.8, strafe: 1.0, turn: 60, area: [.35, .38, .17, .10] },
    '4족': { load: 80, hp: 110, armor: 35, spd: 2.9, strafe: 2.8, turn: 180, area: [.40, .29, .19, .12] },   // 데모 클라이언트(3D 모델 부품)용. config 밸런스.하체.4족을 이 경기장 단위로 옮김
  },
  bodies: {
    경량: { wt: 15, hp: 144, armor: 32 },
    표준: { wt: 25, hp: 180, armor: 70 },
    중장갑: { wt: 40, hp: 185, armor: 184 },
  },
  head: { wt: 5, hp: 60, armor: 15 },
  // 2026-12-20 config/rules.json(밸런스.하체·바디·무기, 탄창, 관통, 상성)에 맞춤. 거리·속도(m, m/초)는 이 2D 경기장 단위라 그대로 둠. 장갑·관통 mm는 3성 기준
  weaponArmor: { 원거리: 5, 한손: 60, 양손: 80 },   // 원거리 무기는 5mm 고정, 근접은 예외(윤호 확정). 한손 30→60: 통쇠 머리라 닿기 전에 부서지지 않게(윤호 2026-12-23, TRIAL-v0 34장)
  weapons: {
    말벌: { name: '말벌', kind: '소구경', wt: 15, hp: 80, dmg: 12, rof: 3, mag: 45, reload: 3, pen: [96, 48], range: 24, speed: 40, acc: .85, pref: 8 },
    대포: { name: '천둥포', kind: '대구경', wt: 50, hp: 80, dmg: 61, rof: .59, mag: 4, reload: 6, pen: [218, 218], range: 60, speed: 120, acc: .8, pref: 30 },
    검: { name: '한손검', kind: '근접', hands: 1, wt: 20, hp: 120, dmg: 34, rof: 1.25, mag: 0, reload: 0, pen: [120, 120], range: 3, speed: 0, acc: .9, pref: 1.5 },
    부식포: { name: '부식포', kind: '화학', wt: 25, hp: 80, dmg: 42, rof: .91, mag: 15, reload: 4, pen: null, range: 20, speed: 30, acc: .8, pref: 14, grade: 3, headGauge: 2, stack: .03, stackMax: 20 },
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
  // 능동 방어(윤호 2026-12-24 "능동방어가 좋은 거 같은데 화려하고 멋있을 것 같아"): 관제 모듈 stats 능동방어가 있으면 날아오는 큰 탄(kinds)을 쏴서 떨어뜨림.
  // 발사기 둘이라 충전 charges발, 통은 한 판에 ammo발(모델: 발사기마다 통 6개), 한 발 다시 채우는 데 recharge초, 한 번에 성공 p, 쏜 곳이 몸통 정면 ±arc° 안·minD m 밖이어야 함(너무 가까우면 반응 못 함). 모듈이 부서지거나 마비(전도 연무 등)면 꺼짐
  // 능동 방어 요격(윤호 2026-12-24 "탄속이랑 요격체 탄속도 계산해서", "모듈 등급마다 차등"): 고정 확률 대신 만나는 자리로 정함. 탄이 쏘인 뒤 react초에 요격체(초속 vi)가 나가 날아오는 탄(초속 = 무기 탄속)과 만남.
  // 만나는 자리가 기체에서 minD m 안이면 너무 늦어 실패, minD~2×minD는 점점 나아짐, 그 밖이면 요격체 명중 acc. 가까이서 쏜 빠른 포탄은 뚫리고 멀리서 오는 느린 미사일은 막힘. 부품 값(std.json 요격_*)이 있으면 그것, 표는 TRIAL-v0 43장
  aps: { charges: 2, ammo: 12, recharge: 6, arc: 90, minD: 8, kinds: ['대구경', '미사일'], react: .28, vi: 80, acc: .83 },
  shield: { wt: 10, hpRatio: .4, armor: 80, cut: .8, aimLegs: 0, pen: 0, knock: 0, knockImm: .8 },   // knock(시험, 0=꺼짐, 윤호 12-24 "충격량이 흡수될 뿐 상쇄하는 게 아니니"): 방패로 막은 원거리 탄은 피해 × knock만큼의 미는 힘(C.shove와 같은 식)으로 뒤로 밀림, knockImm초 동안은 다시 안 밀림   // pen(시험, 0=꺼짐): 방패 장갑을 뚫은 탄은 피해 × pen이 몸통으로(윤호 12-24 "경심철갑도 있지 않았나")   // aimLegs: 골라 쏜 탄이 하체를 노리면 방패 밑으로(0) / 하체도 방패 몫만큼 막힘(1)
  // 바디 유형(윤호 2026-12-23 밤 지시문, docs/BODY-TYPES.md). 빌드의 bodyType이 없으면(1탄·보스·옛 시제품) 예전 규칙 그대로.
  // turn 조준 회전 °/초, arc 사격 가능 각(몸통·포탑 정면 ±°), waist 하체 기준 허리가 비틀리는 한계(없으면 360도), shieldArc 방패가 막는 각. 바디별 무장 무게 한도(carry)는 2026-12-25 윤호가 없앰: 무게는 하체 적재량 하나로만 봄
  // arm 팔: hp = 바디 내구 비율, area = 바디 맞는 면적 중 팔 둘의 몫. ring 포탑 링: 약점 원이 뜨고, 게이지가 차면 jam초 걸림, 부서지면 회전 × broken
  // 새 유형(정면 요새형 fortress, 중장비형 heavy_arm)은 여기에 한 줄 더하면 됨
  bodyType: {
    humanoid: { name: '인간형', turn: 75, arc: 75, waist: 120, shieldArc: 75, sway: .35, arm: { hp: .3, armor: 40, area: .2, jam: 2 } },
    turret: { name: '포탑형', turn: 45, arc: 20, shieldArc: 35, freeGuns: 0, noSwing: true, ring: { hp: .65, armor: 60, area: .06, jam: 3, broken: .25 } },
    core: { name: '코어형', turn: 110, arc: 60, shieldArc: 45, move: 1.22, sense: 1, stealth: 0 },   // stealth(시험 중 기본 0): 스텔스 몸 안(윤호 2026-12-24 "스텔스로 가자 한 가지 몸은"), 상대 탐지 거리 × stealth, C.stealth
  },
  // 새 조작(create opt.aim, 주소 ?aim=1): 적 노출 부위 타겟을 누르고 탄종을 골라 쏘는 "한 발". 전술 명령·궁극기는 양쪽 모두 없음.
  // 근거: docs/BALANCE.md 31장, tools/balance/ammo-physics.js. 관통은 단면적당 운동 에너지 E/A ∝ mm(다총열 철갑 73mm에 눈금 한 번),
  // 고폭 폭압 관통 ≈ 작약(∝구경³)의 세제곱근, 부식 깎임 ∝ 구경, 방전 ∝ 탄 부피^0.5(표면으로 흩어짐), 소이 ∝ 작약 발열량.
  // 한 발 = 소구경 1초 점사 6발(0.17초 간격), 대구경 1발. max = 1대1마다 다시 차는 발수, cool = 쏜 뒤 기다리는 초
  aim: {
    ammo: { ap: { name: '철갑·경심', max: 3, cool: 5, desc: '두꺼운 정면 장갑을 뚫음. 기관포 경심은 가까울수록 강함' },
      he: { name: '고폭', max: 2, cool: 8, desc: '얇은 무기·다리를 폭압으로 떼어 냄. 두꺼운 장갑도 못 뚫지만 폭압으로 겉을 부숨(피해 30%)' },
      emp: { name: '전도 연무', max: 1, cool: 12, desc: '전기가 통하는 안개로 어디에 맞아도 관제 모듈을 바로 마비(4초). 화학 무기 전용' },
      acid: { name: '부식액', max: 2, cool: 6, desc: '맞은 부위 장갑을 120mm 깎음(경기 끝까지). 다음 철갑이 뚫리게. 화학 무기 전용' },
      fire: { name: '소이액', max: 2, cool: 8, desc: '10초 불붙여 발사 -20%, 재장전 1.3배 느림, 바디 초당 2%. 화학 무기 전용' },
      slow: { name: '점착액', max: 2, cool: 8, desc: '다리에 엉겨 붙어 8초 동안 다리 부서진 것처럼 끌며 걸음(속도 35%), 대시·회피 못 함. 화학 무기 전용' } },
    order: ['ap', 'he', 'acid', 'fire', 'emp', 'slow'],   // 윤호 2026-12-23 16:48 "특수탄은 약점에서 쏠 수 없게, 쓰고 싶으면 무기 칸에 하나라도 넣어라": 포(소구경·대구경·미사일)는 철갑·고폭, 화학 무기는 부식·소이·전도 연무·점착 네 가지(aimGunFor)
    phys: { chem: { acid: { mm: 120, dmg: 1 }, fire: { burn: 10, dmg: 1 }, emp: { stun: 1, dmg: .6, off: 1 }, slow: { dur: 8, dmg: .6, spd: .35 } }, small: { ap: { near: 109, far: 36, dmg: 1.6, fail: .05 }, he: { pen: 5, dmg: 2.6, fail: .3 }, emp: { stun: .25, dmg: .2, off: .25 }, acid: { mm: 3, dmg: .3 }, fire: { burn: 2, dmg: .5 } },
      big: { ap: { near: 166, far: 118, dmg: 3, fail: .05 }, he: { pen: 18, dmg: 4.5, fail: .3, splash: .5 }, emp: { stun: 1, dmg: .2, off: .25 }, acid: { mm: 12, dmg: .3 }, fire: { burn: 5, dmg: .5 } } },
    smash: { t: 3.2, dmg: 1, trait: 0 },   // trait(시험, 0=꺼짐, 윤호 12-24 "근접 무기도 약점 공격이 있어야"): 약점 원 강타에 무기 특성을 얹음. 도끼·할버드 = 팔·다리·무기 부위 × 부위파괴, 철퇴(장갑 파괴) = 고른 부위 장갑 깎음, 랜스 = × (1 + 돌진배율)
    boss: { p: { 1: .15, 3: .3, 5: .45 }, cool: 6, guard: { cut: .25 }, shift: { at: .5, by: .35 }, k: { 이족: ['dodge', 'shift', 'guard'], 다른: ['guard', 'shift'] } }, burst: { 소구경: 6, 대구경: 1 }, gap: .17, burnMax: 10, burnReload: 1.3,   // 마지막 기체의 대응(윤호 2026-12-22 "약점 공격을 무력화·다른 리듬으로 카운터·회피, 마지막 1대가 그 역할"): 원이 뜰 때 판단 단계별 확률 p로 하나를 골라 바로 알림(bossRead). guard=맞아도 피해 ×cut·치명 없음(근접 무기로 치면 깨지고 경직), shift=고리가 반쯤 줄었을 때 by초 늦춰짐, dodge=PERFECT가 아니면 옆으로 대시해 빗나감(이족만)
    target: { crit: { p: .2, lead: .5, win: .6, dmg: 1.8 }, weaponTell: .3, first: 2, gap: 12, every: [5, 7], lead: .65, win: .13, keep: 1.2, open: 2 },   // 타겟: 링이 겹치는 때(act)까지 lead초, ±win이면 PERFECT(빗나감·회피 없음), act+keep까지 받고 keep만큼 더 떠 있음. gap = 앞 원이 뜬 뒤 다음 원까지 최소 초(2026-12-23 불릿 타임: 떠 있는 시간 2.4→3.6초, 대신 덜 자주)
    ai: { use: { 1: .3, 3: .45, 5: .6 }, perfect: { 1: .05, 3: .2, 5: .3 } } },   // 상대 AI가 타겟을 쓰는 비율·PERFECT 비율(머리 판단 단계별). TRIAL-v0 16장에서 맞춤
  weakRatio: .5, penGauge: .5,
  headStun: { acc: .55, rof: .7, dodge: .45, dur: 4 },   // 2026-12-22 윤호 지시문(예전 .7/.8/.7)
  headDead: { acc: .35, rof: .55, dodge: .25, sense: .4 },   // sense: 관제 모듈 완파면 탐지 거리·먼 거리 명중 거리 모두 0.4배(2026-12-22 윤호 "부서지면 원거리 사격이 크게 나빠짐")
  sense: { detect: 100, out: .4 },   // 관제 모듈 탐지 거리(m, 부품 값 detect가 없을 때). 탐지 거리 밖의 상대는 명중 × out   // 머리(센서·통제) 완파: 눈이 멀어 헛방 절반 이상, 회피 거의 못 함. 2026-12-22 윤호 지시문(TRIAL-v0 15장, 예전 .8/.8/.7)
  overload: { spdPer5: .1, spdMax: .8, expo: 2.5, self: { 이족: .06, '4족': .06, 캐터필러: 0 }, acc: .6 },   // 밸런스 PR 7: 게이지 1+2.5r, 자체 파손 초당 6r%(서 있으면 절반), 명중 -0.6r. 캐터필러는 하중을 궤도 전체로 나눠 받아 과적으로 하체가 닳지 않음(윤호 2026-12-24 1번), 느려짐·명중 감소·약점 게이지는 그대로
  multiFire: 1.15,   // 밸런스 PR 7: 무기 n개면 각 무기 발사 속도 ÷(1+1.15×(n-1))
  partialPen: 3,     // 밸런스 PR 7: 못 뚫어도 (관통÷두께)³만큼 들어감(최소는 탄의 기본값)
  bodyMove: { 경량: 1.05, 표준: 1, 중장갑: .8 },
  dodgeK: 4, dodgeMax: .7,
  zones: 3,                                     // 부위마다 3칸(위·가운데·아래). 맞은 칸의 장갑으로 관통 계산
  corrode: { pct: [.15, .20, .25, .30, .35, .40, .45, .50, .55, .60], cells: [1, 1, 2, 2, 2, 3, 3, 3, 3, 3], hold: 10, regen: .05 },   // 화학 등급별 약화%·칸 수, 6초 뒤 초당 5%p 회복
  orders: { uses: 3, dur: 4 },
  // v0.3 (docs/COMBAT-ACTION.md 8장): 머리 성향 칩·패턴 분석 카운터·경직·궁극기 게이지와 조합 궁극기. 숫자는 제안
  // 감사 지시 1번(2026-12-22): 목표 거리에서도 계속 돎. orbit=최고 속도의 몇 배로 채울지, flip=초당 도는 방향 바꿀 확률(캐터필러 flipT),
  // reverse=캐터필러 후진 속도 배율, block·blockR=막혀서 기대한 걸음의 blockR 배도 못 간 시간이 block초 넘으면 방향 바꿈, patSlow=빈틈·재장전 예고 때 속도(예전 .5), 엄폐: hide초 숨었다가 peekOut m 옆으로 나와 쏘고(최대 peek초, 나온 자리에선 peekStay초) 다시 숨음
  // 자폭 돌진(윤호 2026-12-22 지시문): v 속도(m/s), legless 다리 완파 때 배율, reach 닿았다고 볼 거리(몸 간격 밖으로 m), r 폭발 반경(몸 간격 밖으로 m), maxT 이 시간 안에 못 닿으면 그 자리 폭발
  // 폭발: Z(m/kg^⅓) × 작약^⅓ = 반경(Z 8.5 = 가벼운 구조물이 부서지는 환산 거리 → 대구경 11.1m·미사일 17.7m, 총괄·윤호 "건물째 날리게"). he = 계열별 작약 kg(31장: 30mm 0.035, 120mm 2.2, 미사일 탄두 9(기획 2팀 TRIAL-WIDE)), k = 직격 아닌 기체 피해 배율(반경 끝에서 0), cover = 엄폐물 피해 배율, miss = 빗나간 탄이 떨어지는 거리(m)
  ammoHE: { on: 0, 철갑탄: .02, 고폭탄: 1, 지연작약탄: .3 },   // 대구경 탄의 작약 몫(고폭탄 = 1, 윤호 12-25 "철갑탄의 빗나간 파편은 다리에 피해를 덜, 고폭탄이 그 역할", "주변이 터지는 폭압으로 크니까"). 반경 = Z × (작약 kg × 몫)^⅓ → 철갑탄 11.1m → 3.0m(파편만). 시험장·3탄 켬
  blast: { Z: 8.5, he: { 대구경: 2.2, 미사일: 9 }, k: .3, cover: 2, miss: 5 },
  accFall: 160,
  // 하체별 기동(윤호 2026-12-22 지시문): dash·hop = 부스터 있음, recoil = 대구경·미사일을 쏜 뒤 다리로 버티는 초(그동안 속도 × recoilSlow)
  legsMove: { 이족: { dash: true, hop: true, recoil: .5 }, '4족': { recoil: .25 }, 캐터필러: { recoil: 0 } }, recoilSlow: .4,
  // 부스터: v 속도(m/s), dur 초, cd 다시 쓰기까지 초, h 도약 높이(m). read = 큰 탄 쏘기 직전을 읽고 피할 확률(머리 회피 반응을 곱함), gap = 선호 거리와 이만큼(m) 어긋나면 앞뒤 대시, hopOver = 넘을 수 있는 엄폐물 높이(m)
  bust: { on: 0, small: 150, range: 1.2 },   // 숨은 상대 건물째 부수기(윤호 12-25 "상대가 숨었을 때 너무 어리버리, 화력으로 건물 날려버리면 안 되나"): 상대를 놓쳤고(spot false) 마지막 본 자리와 나 사이를 부술 수 있는 엄폐물이 가리면 그 엄폐물을 쏨. 대구경·미사일은 늘, 기관포는 남은 내구 small 이하만(마무리), 화학·근접은 안 쏨(돌아 들어감). 거리 = 사거리 × range. 이벤트 bust{who,id}, shot bust:1. 0=꺼짐
  size: { on: 0, legs: { 이족: 1.56, '4족': 1.32, 캐터필러: 1.32 }, head: .25, legArmor: { 이족: 0, '4족': 20, 캐터필러: 15 } },   // legArmor: 48판 측정(12-25) 커진 뒤 다리 파손 4족 32→40%, 캐터 40→45%, 이족 63→64% → 4족 +20(36%), 캐터 +15(41%), 이족은 그대로   // 새 크기(윤호 12-25 "관제모듈 반 이하로", "하체 크기를 키워, 파손이 우려되면 장갑 두께를 더"; 모델 스레드가 잰 실루엣 면적 비): 켜면 맞는 몫에서 하체 × legs, 관제 모듈 × head(모델 면적 약 1/4, 두뇌는 잘 보호되는 게 상식), 하체 장갑 + legArmor mm. 시험용 0=꺼짐
  drive: { keep: .25, climb: 12 },   // 직접 조종: 대시·특기 키를 기억하는 초, 4족이 Space로 오를 벽까지의 거리(m)
  booster: { wt: 10, v: 1.3, cd: .6, read: 1.25 },   // 등 부스터 부품(윤호 12-24 "부스터 부품", 총괄 안: 기본 대시·회피는 모든 기체, 부스터는 더 멀리·자주). 시험용, build.booster=1인 기체만: 대시·도약 속도 × v(같은 시간에 더 멀리), 다시 쓰기까지 × cd, 피하기 판단 확률 × read, 무게 wt(적재에 셈). boost 이벤트에 booster:1
  boost: { dash: { v: 14, dur: .45, cd: 2.5 }, hop: { v: 9, dur: .9, cd: 5, h: 3.5 }, read: .8, gap: 10, hopOver: 2.6,
    // 근접 무기 부스터(윤호 2026-12-24 "근접무기에는 기본적으로 대쉬", "회피기동도 자주"): 쫓아가 치는 근접 무기가 살아 있으면 하체와 상관없이 대시. 하체마다 느낌이 다름(이족 빠르고 짧게, 캐터필러 묵직하게 길게)
    // 흐름: 거리가 gap 넘게 벌어져 있으면 대시로 붙음 → 붙어서 stay초(또는 한 번 친 뒤) → 대시로 out m까지 이탈(그동안 다른 무기로 쏨) → 쉬는 시간이 끝나면 다시 대시. 상대가 쏘기 직전이면 read 확률로 앞쪽 비스듬히(fwd 라디안) 옆 대시해 흘리며 붙음
    // 회피 대시(윤호 2026-12-24 "게임 자체에 회피기동 발동도 넣자"): 모든 기체가 상대가 쏘기 직전을 읽고 read 확률로 옆 대시. 실제 회피는 dodgeOf가 옆으로 움직인 속도로 계산하므로 대시하면 실제로 잘 빗나감. 다리가 부서지면 못 함
    dodge: { 이족: { v: 14, dur: .45, cd: 2.5, read: .8 }, '4족': { v: 11, dur: .55, cd: 3.5, read: .6 }, 캐터필러: { v: 7.5, dur: .8, cd: 6, read: .4 } },
    melee: { legs: { 이족: { v: 15, dur: .42, cd: 1.6 }, '4족': { v: 13, dur: .5, cd: 2 }, 캐터필러: { v: 10.5, dur: .75, cd: 2.6 } }, gap: 3, stay: 1.4, out: 9, read: 1, fwd: .8 } },
  // 앵커 록 → 사격 통제 → 강철 폭우(윤호 2026-12-24 확정 이름, 캐터필러 "화력 떡칠"). 캐터필러가 교전 거리에서 사선이 트이면 멈춰 지지대를 박음(set초, 못 쏨) → 자리 잡은 동안 차체 고정·상체만 돎, 달린 원거리 무기를 모두 한꺼번에(사격 통제 자리 제한 없음, 동시 사격 감속 ×multi), 사거리 ×range, 명중 ×acc, 과적 명중 감소 ×(1−load), 밀리는 거리 ×shove
  // 풀기(off초, 못 쏘고 못 움직임): 상대가 near m 안·옆뒤 flank° 밖·사선이 losT초 막힘·사거리 out배 밖, 경직(돌진 충돌 등)이면 바로. 다시 박기까지 cool초
  // 사격 통제: 자리 잡은 동안 every초마다 타이밍 원(lead초 뒤 겹침). 겹치는 순간 ±win = 완벽 → 강철 폭우(dur초 동안 발사 속도 ×rof, 동시 사격 감속 없음, 엄폐물 피해 ×cover) / ±good = 명중 ×hit(t초) / 그 밖·안 누름 = 보통. 화면이 S.anchorUI[who]를 켜고 SIM.anchorHit(S, who)를 부르면 사람이 누름, 아니면 판단 단계별 확률 ai(1·3·5성 = [완벽, 좋음])
  anchor: { set: 1, off: 1, cool: 4, near: 10, flank: 100, losT: 1.5, out: 1.6, range: 1.15, acc: 1.15, load: .7, multi: .35, shove: .3,
    ctl: { first: 1.5, every: 4, lead: .9, win: .13, good: .35, hit: 1.3, t: 3, ai: { 1: [.05, .35], 3: [.15, .45], 5: [.3, .45] }, hand: { good: [.3, .7], perfect: [1, 0] } },
    storm: { burst: 3, gap: .5, hit: [.8, .55], dodge: .3, spread: 7, cover: 2 },   // 강철 폭우(윤호 2026-12-24 "3연발 느낌", "화망인데 18발 전부 명중할 리가 없잖아", "회피 같은 게 힘들겠지"): 원거리 무기마다 burst발을 gap초 간격으로. 발마다 따로 명중 판정 = 화망 명중 몫 hit(완벽 판정 한가운데 [0] ~ 가장자리 [1]), 회피 확률 ×dodge, 빗나간 발은 목표 둘레 spread m 안에 떨어짐(엄폐물 피해 ×cover)
    wall: { cov: .95 } },   // 방패 벽(윤호 2026-12-24): 방패 두 개가 살아 있는 채 박히면 두 방패를 맞물려 몸통 정면 맞는 면적의 cov를 막음. 위(옥상에서 내려 쏨)·옆·뒤는 열림
  // 센서 포착(윤호 2026-12-24 "개활지가 아닌 랜덤 위치에서 서로 찾아서", "건물 뒤·잔해·먼지 속 등 센서가 안 좋으면 포착을 못 하게", "선공권을 뺏었다 뺏기고"). mode 'timer' = 예전(1.5~3초 뒤 무조건 알아봄)
  // 보이는 거리 = 탐지 거리 × (1 − 가림 + 모듈의 가림뚫기)(0~1). 가림 = 사선의 건물 occ.wall(낮은 엄폐물은 occ.low) + 먼지·연기 occ.dust + 날씨 occ[S.weather]. 보이는 거리 안에 식별 시간(same/up/down)만큼 있으면 포착,
  // 놓친 채 lose초 지나면 다시 미탐지(lost, 마지막 본 자리만 앎). 출발은 서로 건물에 가려진 자리 spawn m. 쏘면 섬광으로, 맞으면 바로 드러남(그대로). 관제 모듈이 마비되면 가림뚫기 0
  sensor: { mode: 'sensor', occ: { wall: 1, low: .45, dust: .5, rain: .15, night: .25, fog: .4 }, pen: .3, stunDet: .5, lose: 2, spawn: [70, 120], search: 18, dust: { cover: [9, 7], blast: [.6, 3] }, hunt: { on: 0, after: 12, per: .03, max: .6, leak: .5 } },   // hunt(12-25, 3탄 점검 "서로 못 찾아 45~75초 빔", "다 죽어 가는 상대가 숨으면 못 찾음"): 아무도 안 다친 지 after초부터 초당 per씩 가림뚫기가 늘어(최대 max) 점점 잘 찾음, 망가진 상대는 연기·열이 새어 (1 − 바디 남은 비율) × leak만큼 더 잘 보임. 0=꺼짐
  // 무너진 건물 = 잔해(윤호 2026-12-24 "건물이 무너져 길이 막히고, 그 막힌 길은 4족에게 유리해지고"): 키 minTall m 이상 건물이 무너지면 자리(spread배 넓게 흩어짐)에 잔해가 남음. 잔해는 안 부서지고 낮은 엄폐(맞을 확률 block, 센서 가림 occ.low),
  // 위를 지나갈 때 하체별 속도 move(4족은 다리로 디디고 넘음, 이족은 발 디딜 곳을 고르며 느려짐, 캐터필러는 궤도가 걸려 크게 느려짐). 옥상·공중에서는 잔해 위로 쏨
  // 근접 8종(윤호 2026-12-24 지시문, TRIAL-v0 44장): 찌르기(한손 창·랜스)는 일직선이라 상대가 옆으로 움직이면 피함 = 탄 회피와 같은 식(dodgeOf)에 날아오는 시간 대신 wind초. 할버드는 찌르기(관통 pen배)와 내려치기(팔·다리·무기 part배)를 번갈아
  // 스텔스 몸(안, 윤호 12-24 "위장막은 좋은 듯", "잔상 미끼랑 교란을 섞으면"): 숨은 동안 상대 센서의 보이는 거리 × 바디 stealth, 쏘면 reveal초 드러남.
  // 잔상(decoy, 윤호 06:20 "교란은 빼고 잔상만"): 회피 대시 때 r m 안 상대가 속을 확률 = 1 − 상대 가림뚫기(정찰 .55면 45%), 속으면 상대 자동 조준의 다음 n발(dur초 안)이 잔상으로. 타이밍 원 사격·능동 방어는 안 속음. cd초마다
  // 연막(smoke, 시험용 on 0, 윤호 "해 보고 정하자"): 상대에게 들킨 순간 제자리에 먼지 구름(r m, dur초, cd초마다). 이미 있는 먼지 가림을 씀
  // 전투 시간대(안, 윤호 12-25 "전투 시간을 고를 수 있게, 야간에는 스텔스 능력이 강화"): 숫자는 스레드 제안, 양쪽에 똑같이. S.tod = { k: 'day'|'dusk'|'night', sun: [x, y] 해가 있는 쪽 } (판을 만든 뒤 화면이 넣음, 없으면 아무 일도 없음)
  //   see 탐지 거리와 먼 거리 명중에 곱함. 1보다 작으면 모듈의 가림뚫기만큼 덜 깎임(센서가 좋은 모듈은 어둠을 덜 탐)
  //   hide 스텔스 몸이 숨었을 때 보이는 거리에 더 곱함, lit 방금 쏘았거나(dur초) 불붙은 상대는 어둠 대신 이 배율로 보임, glare 해 쪽 cone도 안의 상대를 볼 때 곱함(역광), back 자동 조종이 해를 등진 자리를 좋아하는 정도(tactics.js)
  //   reveal 스텔스가 쏜 뒤 드러나는 시간에 곱함, shade 스텔스가 멀리서 쏘면(내 탐지 거리 × 위장 × 이 값보다 멀면) 맞아도 쏜 자리만 알고 못 찾음
  //   shadow 긴 그림자: 달리는 상대에게 쏜 탄의 명중에 곱함(상대 빠르기가 shadowV m/초면 다 걸리고 느리면 덜. 1 = 끔). 근접 공격과 옥상에서 쏜 탄은 안 걸림
  tod: { on: 0, day: { see: 1.35, hide: 1.5 }, dusk: { see: 1, hide: 1, glare: .4, cone: 50, back: 25, shadow: .4, shadowV: 9 }, night: { see: .65, hide: .5, reveal: .35, shade: 2.1, lit: 1.2, dur: 3 } },
  stealth: { reveal: 3, decoy: { r: 35, n: 2, dur: 1.5, cd: 4 }, smoke: { on: 0, r: 10, dur: 6, cd: 15 } },
  // 바디 장갑 세 단계(윤호 12-24 "장갑 막대 전에 버튼식 세 단계로 임시"): 정면 mm = 지금 정면_유효 × mul, 무게 = 지금 무게 + k × 앞면적 × (mm − 지금 mm). 옆·뒤는 C.side 비율로 따라감
  armorStep: { k: .22, mm: { 92: [60, 160], 144: [100, 200], 29: [20, 60] }, mul: { thin: .4, base: 1, thick: 1.6 },   // 12-25 장갑 훑기(Sonnet 스레드) 제안 mm: 기본 정면 mm별 [얇게, 두껍게](로리카 92·모아이 144·알바트로스 29), 표에 없으면 mul. k(앞면적 1·1mm당 무게) .1195→.22: 두껍게가 실제 하중을 먹게(로리카 +20·모아이 +19·알바트로스 +8, 이족 포+기관포에 두껍게면 거의 꽉 참)
    ko: { thin: '얇게', base: '기본', thick: '두껍게' } },
  thrust: { wind: .3, side: 1 }, halberd: { pen: 1.25, part: 1.4 }, sweepLegs: 1.5,
  rubble: { on: 1, minTall: 4, spread: 1.25, block: .6, move: { 이족: .55, '4족': 1, 캐터필러: .35 } },
  spot: { same: [1.5, 2], up: [.5, 1], down: [2, 3], g2: 120, g3: 180, first: { acc: .1, pen: 1.1 }, wary: .6, cruise: 1.9, near: 1.1, spawn: [55, 85], margin: 8, clear: 5 },   // 윤호 2026-12-23 12시 지시문(넓은 전장만): 식별 등급(build.senseGrade, 없으면 탐지 거리 g2·g3로 1~3) 차이로 먼저 알아봄. 동급 same초, 우위 up초·열세 down초(상대가 쏘거나 내가 맞으면 바로). 알아보기 전엔 안 쏘고 wary배 느린 경계 이동, 알아본 뒤 첫 교전 거리(pref×near)까지 cruise배 순항. 먼저 알아본 쪽 첫 발 명중 +first.acc·관통 ×first.pen. 출발 자리는 라운드마다 무작위, 두 기체 거리 spawn m
  loot: { min: .05, parts: ['legs', 'head', 'weapon', 'weapon2', 'weapon3', 'weapon4', 'weapon5', 'weapon6', 'shield'] },   // 노획(주소 loot=1, 윤호 2026-12-23 "1번"): 부순 적 기체에서 바디 말고 내구가 남은 부위를 하나 골라 내 기체 같은 부위에 붙임(남은 내구 그대로). 부품 갈아 끼우기는 화면(garage) 몫
  support: { acc: .55, volley: 3, delay: 1.2, gap: .15, hit: { body: .5, legs: .3, head: .2 }, ai: { t: 15, body: .6 }, ammo: 0, he: .8, chemDmg: .6, autoA: 0, blind: { on: 1, spread: 14, r: 3 },
    barrage: { on: 1, R: 14, tell: 1.6, gap: .16, min: 1.6, n: { 대구경: 9, 미사일: 14, 소구경: 36, 화학: 10 }, r: { 대구경: 4.5, 미사일: 4, 소구경: 2.2, 화학: 4 }, k: { 대구경: .7, 미사일: 1.4, 소구경: 1.6, 화학: 1 }, fall: .6, heR: 1.35, react: { 1: 1.3, 3: .9, 5: .6 } } },   // blind(윤호 12-25 "상대 식별 안 됐는데 명중"): 못 찾은 상대에게는 마지막 본 자리(없으면 전장 가운데) 둘레 spread m에 흩어져 떨어지고, 떨어진 자리가 상대 r m 안일 때만 맞음. 0=예전(어디 있든 겨냥)   // autoA: 시험장에서 내 쪽도 저절로 쏨(단추 없을 때)
    // 탄막 포격(윤호 12-25 "명중률보다 말 그대로 포격이니 탄막 형성으로"): on이면 명중 굴림 없이, 부른 순간 상대가 있던 자리(못 찾았으면 마지막 본 자리) 둘레 R m에 포탄이 흩어져 떨어짐. tell초 동안 바닥 예고 → 총 발수 × gap초 동안 낙하(최소 min초). 떨어진 순간 탄의 반경(r) 안에 있을 때만 맞고 멀수록 약함(가장자리 1 − fall). n = 무기 하나가 쏟는 발수, k = 한 발 피해 배율. 반경 안의 건물도 부서지고, 건물 지붕에 떨어진 탄은 그 옆 기체에 안 닿음. he는 반경 × heR. react = 스스로 싸우는 기체가 예고를 보고 벗어나기 시작하는 시간(관제 모듈 등급별). on 0 = 예전 명중 방식
    // 화학탄 효과는 한 발에 약점 원의 1/6(분사 6발 × 3묶음 ≈ 약점 원 3번). ammo(시험, 0=꺼짐, 윤호 12-24 "지원사격에서 가지고 있는 무기의 탄약을 고르게"): 쏘기 전 탄 고르기. 포·기관포·미사일 = ap(지금 그대로)·he(관통 없이 피해 × he, 중장갑 상대용), 화학 = acid·fire·emp·slow(약점 원 화학 효과, 피해 × chemDmg). 그 기체에 남은 무기의 탄만. 상대 AI도 상대를 보고 고름   // 지원 사격(윤호 "4번", 12-23 16:07 "못 쓰는 호기를 지원포격으로"): 싸울 수 없게 된 내 기체(누가 쏠지는 화면·측정이 opt.support로 넘김)가 라운드마다 한 번, 원거리 무기 한 번 분량을 전장 밖에서 쏨. 명중 = 무기 명중 × acc, delay초 뒤부터 gap초 간격으로 닿음. AI는 ai.t초가 지나거나 상대 바디가 ai.body 아래면 씀. volley 3 = 라운드당 피해 약 22(윤호 12-23 "가" 안, 1이면 8로 연출뿐)
  spawnWide: 65,   // 넓은 전장(폭 120m 이상)에 출발 자리가 없으면 가운데서 이만큼(m) 떨어져 마주봄(윤호 지시문 60~70m)
  guideDodge: .33, shieldArc: Math.PI / 3,   // 미사일 유도(회피 0.33배만, 거리 명중 감소 없음), 방패가 막는 몸통 정면 각(±60°)   // 거리에 따른 명중: × (1 - 거리/accFall). 넓은 맵 기준으로 다시 잼
  engageLong: true,
  engage: { meleeIn: 10, 소구경: .5, 대구경: .65, 화학: .6, 미사일: .6 },
  boom: { aiDelay: 0, trip: { hit: .15, dur: .6, cut: 1.5 }, v: 13, legless: .35, reach: .8, r: 4, maxT: 12, dmgK: 1, min: 80, shock: .3 },
  // 상식적인 움직임(윤호 12-25 "전투난이도가 아니라 전략전술을 상식적으로"): 어디로 갈지만 바꿈, 규칙은 tactics.js, 설명 docs/TACTICS.md. on 0=꺼짐. 피해·명중·센서 숫자는 그대로
  //   cell 길 찾기 칸(m), gap 길을 다시 찾기까지 최소 초, keep 같은 길을 쓰는 초, expo 상대에게 보이는 칸을 몇 배 멀게 볼지(역할별), burn* 들킨 자리 둘레를 피함(반지름 m·초), hideR 숨을 자리를 찾는 반지름
  //   H = 까닭·위험을 내다보는 초, think 다시 생각하는 간격, commit 고른 행동을 밀고 나가는 최소 초, margin 이만큼 나아야 행동을 바꿈, later 숨었다가 나중에 싸울 때 남는 이득의 몫, ghostPlus 숨는 몸이 돌거나 숨을 때 덤, open 숨는 몸이 훤히 드러난 동안의 벌점, nook 한두 걸음 옆에 가릴 곳이 없는 사격 자리의 벌점(m), cross 상대가 이쪽을 볼 때 훤한 곳으로 나서기 전 기다리는 최대 초, debt 숨어 있던 1초마다 숨는 이득이 주는 양, watch 길목에서 기다리는 초, stay 앵커 록에서 상대가 다시 나타나길 기대하는 초(클수록 오래 버팀), site 앵커 록 자리 점수
  // 속성 장치(윤호 12-26 "보조무기 개념보다 속성추가 느낌", "게이지는 무기가 적에게 준 피해 비례", 속성은 "데미지 주기보다 전투교란"): 무기에 붙여 그 무기가 준 피해만큼 상대의 속성 게이지를 채우고, 다 차면 효과가 터짐. on 0=꺼짐
  //   무기 = b.weapons[i].inf(속성 하나 또는 목록, 둘이면 반씩), 속성 장갑 = b.elArmor(속성 하나). 설명 docs/ELEMENTS.md
  //   cap 게이지 크기(그 기체 바디 내구의 몫. 큰 기체일수록 통이 큼), bounce 튕기거나 방패에 막힌 탄이 채우는 몫(제 피해의), coat 맞은 탄마다 피해와 별도로 묻는 양(연사가 빠를수록 이득), wt 장치 무게, pen 붙인 무기의 관통 배율, leak 장치 달린 무기가 부서지면 내 기체에 새는 세기
  //   armor 속성 장갑이 줄이는 몫(최대 75%, 윤호), armorWt 속성 장갑 무게(바디 앞면적 1당)
  //   acid mm = 장갑이 녹는 두께, fire dur = 불타는 초, emp dur = 못 쏘는 초, cold spd·dur = 느려진 속도와 초
  infuse: { on: 0, max: 2, cap: .5, bounce: 1, coat: 20, wt: 3, pen: .93, leak: .5, armor: .75, armorWt: 5, acid: { mm: 30 }, fire: { dur: 7 }, emp: { dur: 4 }, cold: { dur: 8, spd: .35 } },
  rush: { on: 0, low: .35, foe: 1.2, rof: 1.3, cd: .5 },   // cd(12-26 "붙기 전 단계"): 근접 기체의 대시 쉬는 시간 배율. 다가가며 자주 대시·회피해 하체를 덜 잃고 빨리 붙음
    // 몰아치기(윤호 12-25 "붙었을 때 휘몰아쳐야 하는데 때리고 도망가고 반복", "근접무기 공격속도 올려야겠다"): 붙은 근접 기체는 바디 low 아래이거나 상대 근접이 foe배 넘게 셀 때만 물러남, 근접 무기 치는 속도 × rof(유압 브레이커 제외). 시험장·3탄 켬
  fast: { on: 0, mul: { 이족: 1.5, '4족': 1.5 }, dash: { v: 1.2, cd: .75 } },   // 빠른 이족·4족(윤호 12-25 "다른 기체의 이동속도를 올리는게 더 좋을듯"): 걷기·옆걸음 × mul, 근접·회피 대시 속도 × dash.v, 근접 대시 쉬는 시간 × dash.cd. fastOn()으로 켬(시험장·3탄)
  tactic: { on: 0, cell: 3, body: 1.8, gap: .8, keep: 3, vary: .5, expo: { ghost: 14, melee: 3, shield: 2, track: 1, sniper: 2, line: 2 }, burnR: 12, burn: 4, burnT: 20, hideR: 34, flank: 1.2, ghostR: 26, watch: 7, sector: 20, H: 9, think: .6, commit: 1.6, margin: .07, later: .55, ghostPlus: .12, open: .15, nook: 12, cross: 1.5, debt: .05, stay: 5,
    site: { reach: 24, far: 60, open: 40, back: 18, walk: .7 } },
  corner: { minSize: 4, gap: .6, pref: .8, reachWide: 30 },   // 건물 모서리 숨기: 긴 변 4m 이상 건물만, 모서리에서 .6m 바깥, 거리 점수 .8배(가운데 뒤보다 모서리를 먼저), 넓은 맵(폭 100m 이상)은 30m 안 모서리까지
  move: { orbit: .85, orbitT: 1, flipCD: 1.2, block: .25, blockR: .35, blockWin: .5, patSlow: .8, flip: .2, flipT: .06, reverse: .8, stall: 8, stallPref: 16, stallDmg: 4, stallSum: 30, hide: .9, hideMax: 3, peek: 1.6, peekOut: 3, peekStay: .3, sway: 1.1, swayW: 2.6, arcMin: .75, ease: 3, revHold: .5, detour: 1.2, detourA: 1.4, bipedDrag: .35 },   // bipedDrag .35: 이족 다리 완파 = 속도 35%로 끌며 이동(CLAUDE.md 4장 윤호 확정 2026-12-22). 0이던 것을 확정값으로 되돌림(12-25)
  v03: { uses: { 1: 2, 3: 3, 5: 4 }, lead: { 1: .6, 3: 1.3, 5: 2 }, detect: { 1: .6, 3: .85, 5: 1 }, aimOrder: .85,
    chip: { aim: .35, kite: 1.3, rush: .6, rushDmg: 1.1 }, stag: .45, legBroken: .35,
    pat: { every: [7, 9], first: [3.5, 5.5], tell: 2, gap: 2.5, mag: 2, rush: 1, rushV: 13, rushDmg: 2, burst: 1.5, retreat: 2 },
    quick: { you: [1.2, 1.9], me: [4.5, 6.5], every: [5.5, 7] },   // 체험판 템포(create의 opt.quick): 상대 첫 패턴 1.2~1.9초(본 동작 3.2~3.9초), 내 첫 패턴은 그 뒤, 다음 패턴까지 5.5~7초
    ultFill: 12, ultCounter: 25, ultGood: 10, perfect: { 1: .12, 3: .18, 5: .25 }, chance: { dur: 1.5, dmg: 1.5, gauge: 2, stag: .3 }, wall: 2, wallPush: 3, blind: 1.5, blindAcc: .3, over: 3, overRof: 3, sigMul: 1.4, flankMul: 1.3 },
  // 반동·후폭풍(v0.3 후속): 한쪽 편중 장착(연사 무기)은 연사할수록 명중이 떨어지고(×장착 편차·열기), 대구경·미사일은 뒤 4.5m 안이 막히면 자체 피해
  mount: { recoilAcc: .16, heatUp: .1, heatDown: .45, backRange: 4.5, backSelf: .015, backHeavy: .5 },
  headGrade: { 1: { name: '프로그램', smart: 0, auto: false, dodge: .8, acc: -.05, guns: 1, turn: .7 }, 3: { name: '보조 판단', smart: .3, auto: true, dodge: 1, acc: .05, guns: 2, turn: 1 }, 5: { name: 'AI', smart: .7, auto: true, timing: true, dodge: 1.25, acc: .12, guns: 4, turn: 1.2 } },   // guns = 한꺼번에 쏠 수 있는 무기 수(사격 통제)
};
const PARTS = ['body', 'legs', 'weapon', 'head'];
const SIM_KO = k => PART_KO[k] || k;
const PART_KO = { armR: '오른팔', armL: '왼팔', ring: '포탑 링', body: '바디', legs: '하체', weapon: '무기', head: '머리', shield: '방패', weapon2: '무기2', weapon3: '무기3', weapon4: '무기4', weapon5: '무기5', weapon6: '무기6' };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 무기 등급(1·3·5성): 피해·관통·내구도가 오름. 별 예산(로봇 1대 11성 = 3대 33성)으로 머리와 나눠 씀
const WGRADE = { 1: { dmg: .6, pen: .7, hp: .8 }, 3: { dmg: 1, pen: 1, hp: 1 }, 5: { dmg: 1.2, pen: 1.22, hp: 1.15 } };
const STARS = { budget: 11, legs: 2, body: 2, shield: 1 };
// 무기는 여러 개(최대 4). b.weapons=[{key,grade}], 없으면 b.weapon/b.weaponGrade 한 개
const GUN_PARTS = ['weapon', 'weapon2', 'weapon3', 'weapon4', 'weapon5', 'weapon6'];   // 5·6 = 캐터필러 + 포탑형(윤호 2026-12-24 "6개가 좋겠네")
function wlist(b) { return (b.weapons && b.weapons.length ? b.weapons : [{ key: b.weapon, grade: b.weaponGrade || 3 }]).slice(0, GUN_PARTS.length); }   // 무기 칸은 바디·하체가 정함(격납고 SIM.wepSlots), 계산은 6칸까지 받음
function gradeW(key, grade, up) { let w = C.weapons[key]; const g = WGRADE[grade || 3]; if (up) w = { ...w, dmg: w.dmg * up }; /* up = 뽑은 무기의 품질(gacha.js boost) */ if (g === WGRADE[3]) return w;
  return { ...w, dmg: w.dmg * g.dmg, hp: w.hp * g.hp, pen: w.pen ? w.pen.map(v => Math.round(v * g.pen)) : null }; }
function gw(b) { const x = wlist(b)[0]; return gradeW(x.key, x.grade, x.up); }
function starsOf(b) { if (b.stars != null) return b.stars; return STARS.legs + (b.body ? STARS.body : 0) + (b.shield ? STARS.shield * (b.shields || 1) : 0) + (b.headGrade || 3) + wlist(b).reduce((s, x) => s + (x.grade || 3), 0); }
// 부품 이름으로 조립한 기체(3D 모델 데모): b.legStat·bodyStat·headStat이 종류 기본값을 덮어씀. 없으면 예전과 같음
const legsOf = b => { const L = b.legStat ? { ...C.legs[b.legs], ...b.legStat } : C.legs[b.legs], m = C.fast.on && C.fast.mul[b.legs]; return m ? { ...L, spd: L.spd * m, strafe: L.strafe * m } : L; };   // C.fast: 이족·4족 걷기·옆걸음 빠르게(윤호 12-25 "다른 기체의 이동속도를 올리는게 더 좋을듯")
const bodyOf = b => b.bodyStat ? { ...C.bodies[b.body], ...b.bodyStat } : C.bodies[b.body];
const headOf = b => b.headStat ? { ...C.head, ...b.headStat } : C.head;
const typeOf = b => C.bodyType[b.bodyType] || null;
const ARMS = ['armR', 'armL'];   // 자리 번호 0 = 오른팔, 1 = 왼팔(격납고 slot과 같음)
function armGun(b, arm) { const s = ARMS.indexOf(arm), i = wlist(b).findIndex((x, i) => (x.slot ?? i) === s); return i < 0 ? null : GUN_PARTS[i]; }   // 그 팔에 달린 무기 부위
// 화면에 내보내는 부위 이름: 팔은 그 팔의 무기(맨팔이면 바디), 포탑 링은 바디. 원래 이름은 이벤트의 sub에 따로 실음
function pubPart(bot, part) { return part === 'ring' ? 'body' : ARMS.includes(part) ? armGun(bot.b, part) || 'body' : part; }
const shWt = b => b.shield ? b.shieldWt ?? C.shield.wt * (b.shields || 1) : 0;   // 방패 무게: 부품 무게 합(std.json 무게), 없으면 예전 식
// 방패 조립값(격납고·재기 도구가 같이 씀). list = 단 방패들의 std.json stats, slots = 단 자리 번호. 인간형은 팔마다 하나씩 두 개까지(윤호 2026-12-24 "팔 하나에 하나")
// 방패 하나가 덮는 몫 c = 맞는면적_몫 ÷ 바디 크기, 두 개면 1 − (1 − c)²(겹치는 부분 빼고). 내구는 합, 막는 비율은 평균
function shieldBuild(list, bodyArea, slots) { const n = list.length; if (!n) return { shield: null, shields: 0 };
  const avg = k => list.reduce((s, x) => s + (x[k] || 0), 0) / n;
  return { shield: 'free', shields: list.reduce((s, x) => s + (x.sim_shields || 1), 0), shieldN: n, shieldCov: avg('맞는면적_몫') / (bodyArea || 1), shieldWt: list.reduce((s, x) => s + (x.무게 || C.shield.wt), 0), shieldCut: avg('막는_비율') || C.shield.cut, shieldArmor: avg('장갑_mm') || C.shield.armor, shieldSlots: slots, shieldSlot: slots[0] }; }
function shSlots(b) { return b.shieldSlots || (b.shieldSlot != null ? [b.shieldSlot] : []); }
function shAlive(bot) {   // 지금 살아 있는 방패 수: 방패 내구가 남고, 팔에 든 방패는 그 팔이 붙어 있어야
  if (!bot.b.shield || !(bot.hp.shield > 0)) return 0; const n = bot.b.shieldN || 1; if (!bot.T || !bot.T.arm) return n;
  const sl = shSlots(bot.b); return sl.length ? sl.filter(s => s > 1 || bot.hp[ARMS[s]] > 0).length : n; }
const infOf = x => C.infuse.on && x.inf ? [].concat(x.inf) : [];   // 무기에 붙은 속성 장치 목록
function loadOf(b) {
  const L = legsOf(b);
  const T = typeOf(b), FG = T && T.freeGuns ? wlist(b).map(x => C.weapons[x.key].wt).sort((p, q) => q - p).slice(0, T.freeGuns).reduce((s, v) => s + v, 0) : 0;   // 포탑형 freeGuns: 가장 무거운 무기 n개는 포탑 링이 받쳐 하체 적재에 안 셈(윤호 2026-12-24 "포탑형에는 2개를 기본적으로", 시험 중 기본 0)
  const tot = (b.body ? bodyOf(b).wt : 0) + headOf(b).wt + wlist(b).reduce((s, x) => s + C.weapons[x.key].wt, 0) + shWt(b) + (b.extra || 0) + (b.booster ? C.booster.wt : 0) + (C.infuse.on ? wlist(b).reduce((s, x) => s + infOf(x).length, 0) * C.infuse.wt + (b.elArmor ? C.infuse.armorWt * (b.bodyArea || 1) : 0) : 0) - FG;
  const arms = wlist(b).reduce((s, x) => s + C.weapons[x.key].wt, 0) + shWt(b);
  const over = Math.max(0, tot - L.load), r = over / L.load;
  return { tot, load: L.load, arms, over, r, spdCut: Math.min(C.overload.spdMax, Math.floor(over / 5) * C.overload.spdPer5), expo: 1 + C.overload.expo * r, self: (typeof C.overload.self === 'number' ? C.overload.self : C.overload.self[b.legs] ?? .06) * r };
}

function makeBot(b, x, dir, y) {
  const L = legsOf(b), B = bodyOf(b), H = headOf(b), w = gw(b);
  const WL = wlist(b).map(x => ({ ...gradeW(x.key, x.grade, x.up), ammoKey: x.ammo || b.ammo, inf: infOf(x) })).map(x => x.inf.length && x.pen ? { ...x, pen: x.pen.map(v => v * C.infuse.pen ** x.inf.length) } : x).map(x => C.rush.on && x.kind === '근접' && !ramOnly(x) && x.rof ? { ...x, rof: x.rof * C.rush.rof } : x).map(x => b.rangeMul && x.speed > 0 && x.kind !== '근접' ? { ...x, range: x.range * b.rangeMul } : x);   // 저격(정찰 헤드 사거리_배율): 원거리 무기 사거리가 늘어남, 관제 모듈이 부서지면 원래대로   // 무기마다 탄을 따로 고름
  const hp = { body: B.hp, legs: L.hp, weapon: w.hp, head: H.hp, shield: b.shield ? B.hp * C.shield.hpRatio * (b.shields || 1) : 0 };
  WL.forEach((x, i) => { if (i) hp[GUN_PARTS[i]] = x.hp; });
  const wArm = x => x.kind === '근접' ? (x.hands === 2 ? C.weaponArmor.양손 : C.weaponArmor.한손) : C.weaponArmor.원거리;
  const st = { shots: 0, hits: 0, miss: 0, dodged: 0, pens: 0, bounces: 0, blockedByEnemy: 0, dealt: 0,
    taken: { body: 0, legs: 0, weapon: 0, head: 0, shield: 0, weapon2: 0, weapon3: 0, weapon4: 0, weapon5: 0, weapon6: 0 }, takenReload: 0, takenAll: 0, enemyShots: 0, iDodged: 0,
    enemyPens: 0, enemyHits: 0, iBlocked: 0, weak: {}, selfDmg: 0, headStunT: 0, weaponLost: false };
  const armor = { body: B.armor, legs: L.armor + (C.size.on ? C.size.legArmor[b.legs] || 0 : 0), weapon: wArm(w), head: H.armor, shield: b.shieldArmor ?? C.shield.armor };
  WL.forEach((x, i) => { if (i) armor[GUN_PARTS[i]] = wArm(x); });
  const T = typeOf(b), sub = [];   // 바디 유형이 더하는 부위: 인간형 두 팔, 포탑형 링
  if (T && T.arm) for (const k of ARMS) { sub.push(k); hp[k] = Math.round(B.hp * T.arm.hp); armor[k] = T.arm.armor; }
  if (T && T.ring) { sub.push('ring'); hp.ring = Math.round(B.hp * T.ring.hp); armor.ring = T.ring.armor; }
  for (const k of sub) st.taken[k] = 0;
  const guns = WL.map((x, i) => ({ w: x, part: GUN_PARTS[i], ammo: x.mag, reloadT: 0, cd: .5 + i * .3, jam: 0 }));
  const parts = ['body', 'legs', 'head', 'shield', ...GUN_PARTS.slice(0, WL.length), ...sub];
  return { b, L, B, w, T, turretYaw: 0, ld: loadOf(b), baseArmor: { ...armor }, x, y: y == null ? C.depth / 2 : y, hL: dir > 0 ? 0 : Math.PI, hT: dir > 0 ? 0 : Math.PI, vx: 0, vy: 0, z: 0, zdir: 1, dir, hp, max: { ...hp }, armor: { ...armor },
    gauge: Object.fromEntries(parts.map(k => [k, 0])), guns, inf: { acid: 0, fire: 0, emp: 0, cold: 0 }, infCap: hp.body * C.infuse.cap,
    zone: Object.fromEntries(parts.map(k => [k, Array.from({ length: C.zones }, () => ({ c: 0, t: 0, hit: 0 }))])), weakUsed: {}, ammo: w.mag, reloadT: 0, cd: 0.5, aps: b.aps ? { n: b.apsN ?? C.aps.charges, t: 0, left: C.aps.ammo } : null,
    t: { head: 0, jam: 0, leg: 0, bodyDown: 0, slowAtk: 0, burn: 0, ice: 0, stag: 0, wall: 0, blind: 0, over: 0, chance: 0 }, elev: 0, pitch: 0, roof: null, order: null, orderT: 0, ordersLeft: C.v03.uses[b.headGrade || 3] || C.orders.uses, ultUsed: false, ultCharge: 0, ultG: 0, dead: false, moving: false, st,
    chip: b.chip || null, pat: { ph: null, t: 0, next: 0 }, fore: null, chance: null, recoilHeat: 0, noFireT: 0, backBlast: false };
}

function wep(bot) { return bot.hp.weapon > 0 ? bot.w : C.weapons.박치기; }
function brain(bot) { return C.headGrade[bot.t.head > 0 || bot.hp.head <= 0 ? 1 : (bot.b.headGrade || 3)]; }
function supGuns(sp) { const bot = makeBot(sp.build, 0, 1), hp = sp.hp || bot.max; return bot.guns.filter(g => g.w.kind !== '근접' && (hp[g.part] ?? bot.max[g.part]) > 0).map(g => g.w); }   // 부서진 기체도 남은 원거리 무기로 쏨
function supportCan(S, who) { const sp = S.sup && S.sup[who]; return !!(sp && !sp.used && !S.over && !S[who].dead && supGuns(sp).length); }   // 지원 사격 가능한가(라운드마다 한 번, 근접만 남으면 못 함)
function supportAmmo(S, who) { const sp = S.sup && S.sup[who]; if (!sp) return []; const ks = new Set(); for (const w of supGuns(sp)) for (const k of (w.kind === '화학' ? CHEM_K : ['ap', 'he'])) ks.add(k); return [...ks]; }   // 이 지원 기체가 쏠 수 있는 탄
function supportPick(S, who) { const ks = supportAmmo(S, who), tg = S[who === 'A' ? 'B' : 'A'], sp = S.sup[who], guns = supGuns(sp);   // 상대 AI의 탄 고르기: 관통이 모자라면 고폭·부식, 방패면 부식, 아니면 소이
  const pen = Math.max(0, ...guns.filter(w => w.pen).map(w => w.pen[1])), arm = tg.armor.body || 0, shield = (tg.armor.shield || 0) > 0 && tg.hp.shield > 0;
  if (ks.includes('acid') && (shield || pen < arm)) return 'acid'; if (ks.includes('he') && pen < arm) return 'he'; if (ks.includes('fire') && !ks.includes('ap')) return 'fire'; return ks.includes('ap') ? 'ap' : ks[0] || null; }
function supChem(S, b, q) { const P = C.aim.phys.chem[q.ammo], part = q.part; if (!P) return;   // 지원 사격 화학탄이 닿았을 때: 약점 원 화학 효과와 같은 숫자(한 발마다)
  if (q.ammo === 'acid') { const cut = Math.min(b.armor[part] || 0, P.mm / 6); b.armor[part] -= cut; q.fx = 'melt'; q.fxVal = Math.round(cut); }
  else if (q.ammo === 'fire') { b.t.burn = Math.min(C.aim.burnMax, (b.t.burn || 0) + P.burn / 6); q.fx = 'heat'; }
  else if (q.ammo === 'slow') { b.t.stick = Math.min(C.aim.burnMax, (b.t.stick || 0) + P.dur / 6); b.boost = null; q.fx = 'stick'; }
  else if (q.ammo === 'emp' && b.hp.head > 0) { b.empG = (b.empG || 0) + P.stun / 6 * (part === 'head' ? 1 : P.off ?? 1); if (b.empG >= .999) { b.empG = 0; b.t.head = C.headStun.dur; q.fx = 'shock'; S.events.push({ t: S.time, type: 'weak', who: q.foe, part: 'head', txt: '전기 마비(지원 사격)' }); } } }
function supportFire(S, who, ammo) {   // 지원 사격: 대기 기체의 원거리 무기 한 번 분량이 전장 밖에서 날아와 맞음. 발마다 이벤트 support{who, name, kind, part, res, dmg, arrive}
  if (!supportCan(S, who)) return false; if (C.support.barrage.on) return supBarrage(S, who, ammo); const sp = S.sup[who], SU = C.support, foe = who === 'A' ? 'B' : 'A', tg = S[foe], R = S.R; sp.used = true; let n = 0;
  const AMO = SU.ammo ? (ammo || (who === 'B' ? supportPick(S, who) : null)) : null;
  const BL = SU.blind && SU.blind.on && S[who].spot === false ? SU.blind : null, me = S[who], ctr = BL ? (me.last || { x: C.arena / 2, y: C.depth / 2 }) : null;   // 못 찾은 상대: 자리를 모르니 흩뿌림
  for (const w of supGuns(sp)) { const am = AMO && (w.kind === '화학' ? CHEM_K : ['ap', 'he']).includes(AMO) ? AMO : null, P = am && CHEM_K.includes(am) ? C.aim.phys.chem[am] : null; const shots = C.aim.burst[w.kind] || (w.kind === '미사일' ? (w.mag || 1) : 1);
    for (let i = 0; i < shots * SU.volley; i++) { const r = R(), part = r < SU.hit.body ? 'body' : r < SU.hit.body + SU.hit.legs && tg.hp.legs > 0 ? 'legs' : tg.hp.head > 0 ? 'head' : 'body';
      let land = null; if (BL) { const an = R() * Math.PI * 2, rr = BL.spread * Math.sqrt(R()); land = { x: ctr.x + Math.cos(an) * rr, y: ctr.y + Math.sin(an) * rr }; }
      const hit = BL ? Math.hypot(land.x - tg.x, land.y - tg.y) < BL.r : R() < (w.acc || .8) * SU.acc, pen = w.pen ? w.pen[1] : 0, arm = tg.armor[part] || 0, ok = am === 'he' || P || !w.pen || pen >= arm, dmg = hit ? Math.round(w.dmg * (am === 'he' ? SU.he : P ? SU.chemDmg : ok ? 1 : C.ammo.철갑탄.fail)) : 0;
      const q = { t: S.time, type: 'support', who, foe, name: sp.name || '', kind: w.kind, part, res: !hit ? 'miss' : P ? 'chem' : ok ? 'pen' : 'bounce', dmg, arrive: +(S.time + SU.delay + n * SU.gap).toFixed(3) }; if (am) q.ammo = am; if (land) { q.blind = 1; if (!hit) { q.x = +land.x.toFixed(1); q.y = +land.y.toFixed(1); } }   // 빗나간 흩뿌림 탄은 떨어진 자리(x,y)를 줌: 화면이 숨은 상대 둘레에 그리지 않게 n++;
      S.events.push(q); S.supQ.push(q); } }
  S.supQ.sort((a, b) => a.arrive - b.arrive); return true; }
/* 탄막 포격(C.support.barrage): 자리와 떨어지는 때만 미리 정하고, 맞았는지는 떨어지는 순간에 정함.
   이벤트 supZone{who, foe, name, x, y, r, t0, t1, n, ammo} 한 번 + 발마다 support(부를 때는 res 'miss'·dmg 0, 떨어질 때 supLand가 같은 이벤트에 res·part·dmg를 채움) */
function supBarrage(S, who, ammo) {
  const sp = S.sup[who], SU = C.support, K = SU.barrage, foe = who === 'A' ? 'B' : 'A', me = S[who], tg = S[foe], R = S.R, L = []; sp.used = true;
  const AMO = SU.ammo ? (ammo || (who === 'B' ? supportPick(S, who) : null)) : null, seen = me.spot !== false, ctr = seen ? tg : me.last || { x: C.arena / 2, y: C.depth / 2 }, cx = +ctr.x.toFixed(2), cy = +ctr.y.toFixed(2);
  for (const w of supGuns(sp)) { const chem = w.kind === '화학', am = AMO && (chem ? CHEM_K : ['ap', 'he']).includes(AMO) ? AMO : null; for (let i = 0; i < (K.n[w.kind] || 6); i++) L.push({ w, am, o: R() }); }
  L.sort((a, b) => a.o - b.o);   // 무기를 섞어 쏟아지게
  const t0 = S.time + K.tell, gap = Math.max(K.gap, K.min / L.length);
  L.forEach(({ w, am }, i) => { const an = R() * Math.PI * 2, rr = K.R * Math.sqrt(R()), x = Math.max(1, Math.min(C.arena - 1, cx + Math.cos(an) * rr)), y = Math.max(1, Math.min(C.depth - 1, cy + Math.sin(an) * rr));
    const q = { t: S.time, type: 'support', who, foe, name: sp.name || '', kind: w.kind, part: 'body', res: 'miss', dmg: 0, arrive: +(t0 + i * gap).toFixed(3), x: +x.toFixed(1), y: +y.toFixed(1), r: +(K.r[w.kind] * (am === 'he' ? K.heR : 1)).toFixed(2), rain: 1 };
    if (am) q.ammo = am; if (!seen) q.blind = 1; S.events.push(q); S.supQ.push(q); Object.defineProperty(q, 'w', { value: w }); });   // w는 화면·기록에 안 나가게 숨김
  const z = { t: S.time, type: 'supZone', who, foe, name: sp.name || '', x: cx, y: cy, r: K.R, t0: +t0.toFixed(3), t1: +(t0 + (L.length - 1) * gap).toFixed(3), n: L.length, blind: seen ? 0 : 1 }; if (AMO) z.ammo = AMO;
  S.events.push(z); (S.supZ || (S.supZ = [])).push(z); S.supQ.sort((a, b) => a.arrive - b.arrive); return true; }
function supLand(S, q) {   // 포탄 하나가 떨어짐: 건물과 기체가 같은 반경으로 맞음
  const SU = C.support, K = SU.barrage, w = q.w, r = q.r, tg = S[q.foe], P = q.ammo && CHEM_K.includes(q.ammo) ? C.aim.phys.chem[q.ammo] : null, base = w.dmg * K.k[w.kind] * (q.ammo === 'he' ? SU.he : P ? SU.chemDmg : 1);
  const gapTo = c => c.w ? rectGap(q, c) : Math.max(0, Math.hypot(q.x - c.x, q.y - c.y) - c.r), top = S.covers.find(c => c.hp > 0 && gapTo(c) <= 0), up = onRoof(tg) ? tg.roof.c : null;
  if (w.kind !== '화학') for (const c of S.covers) { const dd = c.hp > 0 ? gapTo(c) : r; if (dd < r) wallDamage(S, c, base * C.blast.cover * (w.coverMul || 1) * (c === up ? C.roof.bld : 1) * (1 - dd / r)); }
  if (r >= 4) addDust(S, q.x, q.y, r * C.sensor.dust.blast[0], C.sensor.dust.blast[1]);
  if (tg.dead || S.over || up !== (top || null) && (up || top)) return;   // 옥상과 바닥은 서로 안 닿음
  const dd = Math.max(0, Math.hypot(q.x - tg.x, q.y - tg.y) - (tg.rad || C.botR)); if (dd >= r) return;
  const u = S.R(), H = SU.hit, part = u < H.body ? 'body' : u < H.body + H.legs && tg.hp.legs > 0 ? 'legs' : tg.hp.head > 0 ? 'head' : 'body', ok = q.ammo === 'he' || P || !w.pen || w.pen[1] >= (tg.armor[part] || 0);
  const dmg = base * (1 - K.fall * dd / r) * (ok ? 1 : C.ammo.철갑탄.fail); q.part = part; q.res = P ? 'chem' : ok ? 'pen' : 'bounce'; q.dmg = Math.max(1, Math.round(dmg)); S[q.who].st.dealt += q.dmg;
  damagePart(S, tg, part, q.dmg, q.foe, 1, 0); if (P && !tg.dead) supChem(S, tg, q); }
function supEvade(S, a, aw, spd) {   // 스스로 싸우는 기체: 내 머리 위로 오는 탄막을 알아채면 가장 가까운 바깥으로 걸어 나감 [vx, vy] 또는 null
  const K = C.support.barrage, z = S.supZ && S.supZ.find(z => z.foe === aw && S.time <= z.t1); if (!z || S.time < z.t + K.react[gradeOf(a)] || a.anchor || a.roof || !(a.hp.legs > 0) || a.pat.ph === 'act') return null;
  const R = z.r + (a.rad || C.botR), dx = a.x - z.x, dy = a.y - z.y, d = Math.hypot(dx, dy); if (d >= R) return null;
  const free = (x, y) => x > 2 && y > 2 && x < C.arena - 2 && y < C.depth - 2 && !S.covers.some(c => c.hp > 0 && (c.w ? rectGap({ x, y }, c) : Math.hypot(x - c.x, y - c.y) - c.r) < (a.rad || C.botR)), g0 = d > .5 ? Math.atan2(dy, dx) : a.hL || 0;
  if (a.supGo == null || a.supZt !== z.t || !free(a.x + Math.cos(a.supGo) * 3, a.y + Math.sin(a.supGo) * 3)) { a.supZt = z.t; a.supGo = null;
    for (const o of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3]) { const g = g0 + o, c = Math.cos(g), s = Math.sin(g); if ([3, 6, 9].every(m => m > R - d + 3 || free(a.x + c * m, a.y + s * m))) { a.supGo = g; break; } } }
  return a.supGo == null ? null : [Math.cos(a.supGo) * spd, Math.sin(a.supGo) * spd]; }
function lootParts(build, hp, all) {   // 노획할 수 있는 부위: 바디 말고 내구가 C.loot.min(5%) 넘게 남은 것(개발 4팀: 1% 안 남은 부품이 0%로 보이며 붙음) [{part, hp, max}]. all이면 부서진 것(hp 0, 뜯어 수리 재료로만)도
  const bot = makeBot(build, 0, 1), h = hp || bot.max; return C.loot.parts.filter(k => bot.max[k] > 0 && (all || (h[k] ?? bot.max[k]) >= bot.max[k] * C.loot.min)).map(k => ({ part: k, hp: Math.max(0, Math.round(h[k] ?? bot.max[k])), max: Math.round(bot.max[k]) })); }
function senseGrade(a) { const det = a.b.detect || C.sense.detect, g = a.b.senseGrade || (det >= C.spot.g3 ? 3 : det >= C.spot.g2 ? 2 : 1); return Math.min(3, g + (a.T && a.T.sense || 0)); }   // 식별 등급 1~3
function shaded(S, a, b) {   // 밤의 스텔스(C.tod.night.shade): 총구 불빛이나 맞은 것만으로는 가까울 때만 들키고, 멀면 쏜 자리만 알려짐
  const K = todOf(S), TB = typeOf(b.b); return !!(K && K.shade && TB && TB.stealth && C.sensor.mode === 'sensor' && a.spotT != null && dist(a, b) > senseOf(a).det * Math.min(1, TB.stealth * K.hide) * K.shade); }
function spotNow(S, a, b, aw, by) { if (a.spot !== false || a.dead || a.ttDark) return; if ((by === 'flash' || by === 'hit') && shaded(S, a, b)) { a.last = { x: b.x, y: b.y }; return; } a.spot = true; const first = by === 'radar' && a.spotT === b.spotT ? null : b.spot === false ? true : false;
  a.spotAt = S.time; a.spotFirst = first === true; a.cruise = true; const TB = typeOf(b.b), SK = C.stealth.smoke; if (TB && TB.stealth && SK.on && !b.dead && S.time >= (b.smokeT ?? -9)) { b.smokeT = S.time + SK.cd; addDust(S, b.x, b.y, SK.r, SK.dur); S.events.push({ t: S.time, type: 'smoke', who: aw === 'A' ? 'B' : 'A', x: b.x, y: b.y, r: SK.r, dur: SK.dur }); }   // 스텔스 연막(시험용)
  S.events.push({ t: S.time, type: 'spot', who: aw, foe: aw === 'A' ? 'B' : 'A', first, by, lead: +((first ? Math.max(S.time, b.spotT) - S.time : (b.spotAt ?? S.time) - S.time)).toFixed(2) }); }   // 처음 알아본 순간(개발 2팀 이름). first true=선제·false=나중·null=동시, by radar|flash|hit, lead=상대보다 몇 초 빨랐나(음수=늦음)
function meltArmor(S, b, part, w, ev) {   // 플라즈마: 닿은 부위 장갑을 직접 녹임(경기 끝까지, 부위당 meltMax까지). 이벤트 shot.melt = 녹인 mm
  const M = b.melted || (b.melted = {}), m = Math.max(0, Math.min(w.melt, (w.meltMax || Infinity) - (M[part] || 0), b.armor[part] || 0)); if (!m) return; b.armor[part] -= m; M[part] = (M[part] || 0) + m; ev.melt = m; }
function apsChance(b, d, v) {   // 능동 방어가 거리 d에서 초속 v 탄을 막을 확률과 만나는 자리(기체에서 x m, 쏜 뒤 t초)
  const K = C.aps, tr = b.b.apsReact ?? K.react, vi = b.b.apsV ?? K.vi, acc = b.b.apsAcc ?? K.acc, t = (d + vi * tr) / (v + vi), x = Math.max(0, vi * (t - tr));
  return { p: acc * Math.max(0, Math.min(1, (x - K.minD) / K.minD)), x, t }; }
function canSee(S, a, b) { return dist(a, b) <= seeRange(S, a, b); }   // 센서 포착
function seeRange(S, a, b) {   // 지금 a가 b를 볼 수 있는 거리(m): 탐지 거리 × (1 − 가림 + 가림뚫기)
  const K = C.sensor, sn = senseOf(a), stun = a.t.head > 0, pen = stun ? 0 : a.b.sensePen ?? K.pen; let O = 0;
  const c = coverBetween(S, a, b); if (c) O += coverBlock(c) >= 1 ? K.occ.wall : K.occ.low; else if (rubbleBetween(S, a, b)) O += K.occ.low;
  if (S.dust) for (const u of S.dust) { if (S.time > u.until) continue; const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((u.x - a.x) * dx + (u.y - a.y) * dy) / L2)); if (Math.hypot(a.x + dx * t - u.x, a.y + dy * t - u.y) < u.r) { O += K.occ.dust; break; } }
  if (S.weather && K.occ[S.weather]) O += K.occ[S.weather]; if (SEA && S.sea) O += SEA.occ(S, a, b);
  const TB = typeOf(b.b), st = TB && TB.stealth && S.time > (b.revealT ?? -9) ? Math.min(1, TB.stealth * (todOf(S) ? todOf(S).hide : 1)) : 1;   // 스텔스 몸: 숨은 동안 덜 보임(시간대에 따라 더 또는 덜)
  const H = K.hunt.on ? Math.min(K.hunt.max, Math.max(0, (S.time - (S.lastHurt ?? 0)) - K.hunt.after) * K.hunt.per) + K.hunt.leak * Math.max(0, 1 - b.hp.body / b.max.body) : 0;   // 오래 조용하면·망가진 상대면 더 잘 찾음
  return sn.det * (a.todT || 1) * st * (stun ? K.stunDet : 1) * Math.max(0, Math.min(1, 1 - O + pen + H)); }
function todOf(S) { return C.tod.on && S.tod && C.tod[S.tod.k] || null; }
function todStep(S, a, b) {   // 시간대: a.todK = 내 눈·조준에 늘 걸리는 배율(senseOf), a.todT = 지금 이 상대를 볼 때만 더 걸리는 배율(역광, 총구 불빛)
  const K = todOf(S); if (!K) { a.todK = a.todT = 1; return; }
  const pen = a.t.head > 0 ? 0 : a.b.sensePen ?? C.sensor.pen, dim = m => m < 1 ? 1 - (1 - m) * (1 - pen) : m; let t = 1;
  const TB = typeOf(b.b); if (K.lit && (S.time - (b.flashAt ?? -9) < (TB && TB.stealth ? Math.min(K.dur, C.stealth.reveal * (K.reveal || 1)) : K.dur) || b.t.burn > 0)) t = K.lit / dim(K.see);
  if (K.glare && S.tod.sun) { const d = dist(a, b) || 1; if (((b.x - a.x) * S.tod.sun[0] + (b.y - a.y) * S.tod.sun[1]) / d > Math.cos(K.cone * Math.PI / 180)) t *= dim(K.glare); }
  a.todK = dim(K.see); a.todT = t; }
function todHit(S, a, b, w) {   // 노을의 긴 그림자(C.tod.dusk.shadow): 달리는 상대는 그림자와 섞여 맞히기 어려움. 옥상에서 내려다보면 몸과 그림자가 갈라져 보여 안 속음
  const K = todOf(S); if (!K || !K.shadow || !(w.speed > 0) || onRoof(a)) return 1;
  return 1 - (1 - K.shadow) * Math.min(1, Math.hypot(b.vx || 0, b.vy || 0) / K.shadowV); }
function ghostOf(S, a, b) {   // 못 본 상대 대신 쫓을 자리. 계산 함수에 넘길 때 다른 값은 진짜 상대 것(읽기만), 자리만 바꿈
  let p = a.last; if (!p || Math.hypot(p.x - a.x, p.y - a.y) < 6) { if (a.last) a.last = null; if (!a.search || Math.hypot(a.search.x - a.x, a.search.y - a.y) < 8) { const K = C.sensor.search; a.search = { x: C.arena / 2 + (S.R() * 2 - 1) * K * 2, y: C.depth / 2 + (S.R() * 2 - 1) * K }; } p = a.search; }
  const g = Object.create(b); g.x = p.x; g.y = p.y; g.vx = 0; g.vy = 0; return g; }
function coverDust(S, c) { const D = C.sensor.dust.cover; addDust(S, c.x, c.y, Math.max(D[0], (c.w || c.r * 2) * .6), D[1]);
  coverRubble(S, c); }
function coverRubble(S, c) { const K = C.rubble; if (K.on && c.w && (c.block == null || c.block >= 1) && (c.tall || 3) >= K.minTall && !(S.rubble && S.rubble.includes(c))) { c.rubble = { w: c.w * K.spread, d: c.d * K.spread }; (S.rubble || (S.rubble = [])).push(c); S.events.push({ t: S.time, type: 'rubble', id: c.id, x: c.x, y: c.y, w: +c.rubble.w.toFixed(1), d: +c.rubble.d.toFixed(1) }); } }   // 큰 건물은 잔해로 남음
function rubbleAt(S, x, y) { if (S.rubble) for (const c of S.rubble) if (Math.abs(x - c.x) < c.rubble.w / 2 && Math.abs(y - c.y) < c.rubble.d / 2) return c; return null; }
function rubbleBetween(S, a, b) {   // 사선이 잔해 위를 낮게 지나면 그 잔해(옥상·공중이면 위로 넘어감)
  if (!S.rubble || a.elev > 0 || b.elev > 0) return null; const dx = b.x - a.x, dy = b.y - a.y;
  for (const c of S.rubble) { const st = slab(a.x, dx, c.x - c.rubble.w / 2, c.x + c.rubble.w / 2, .15, .92); if (st === null) continue; if (slab(a.y, dy, c.y - c.rubble.d / 2, c.y + c.rubble.d / 2, st[0], st[1]) !== null && !rubbleAt(S, a.x, a.y) && !rubbleAt(S, b.x, b.y)) return c; }   // 잔해 속에 선 쪽은 잔해 너머로 쏘고 맞음(가림 아님)
  return null; }   // 무너진 건물·엄폐물 자리에 먼지
function addDust(S, x, y, r, dur) { (S.dust || (S.dust = [])).push({ x, y, r, until: S.time + dur }); if (S.dust.length > 24) S.dust = S.dust.filter(u => S.time <= u.until); S.events.push({ t: S.time, type: 'dust', x: +x.toFixed(1), y: +y.toFixed(1), r: +r.toFixed(1), dur }); }
function senseOf(a) { const k = (a.hp.head <= 0 ? C.headDead.sense : 1) * (onRoof(a) ? C.roof.see : 1) * (a.todK || 1); return { det: (a.b.detect || C.sense.detect) * k, fall: (a.b.accFall || C.accFall) * k }; }   // 관제 모듈 형태별 탐지 거리·먼 거리 명중 감소 거리
function headMul(bot, k) { return (bot.hp.head <= 0 ? C.headDead[k] : 1) * (bot.t.head > 0 ? C.headStun[k] : 1); }

// 도시 맵(서울 도심·부산 항구): 맵 스레드 layout.json의 엄폐물을 전투 좌표(x 0~40, y 0~8.4)로 옮김. w×d 상자 판정.
// 규칙은 config/rules.json 밸런스.맵.도시·부산 (BALANCE.md 16·22장): 건물 4채 내구 300, 앞줄 낮은 엄폐물은 35%만 가림
const MAPS = {
  city: { rule: 'city', covers: [
    // 2026-12-22: 맵 스레드 배치안(layout.coverPlacementProposal) 적용. 상가를 0.6m 앞으로·깊이 3m로 해 뒷줄을 덮음 → 상가 옆에 숨으면 상대 탄이 실제로 건물을 지남
    { id: 'shopL', type: 'shop2f', x: 11, y: 1.2, w: 7, d: 3.0, hp: 300, block: 1 }, { id: 'shopR', type: 'shop2f', x: 29, y: 1.2, w: 7, d: 3.0, hp: 300, block: 1 },
    { id: 'busL', type: 'busStop', x: 15, y: 7.5, w: 3.2, d: 1.2, hp: 300, block: .35 }, { id: 'busR', type: 'busStop', x: 25, y: 7.5, w: 3.2, d: 1.2, hp: 300, block: .35 },
    { id: 'carL', type: 'car', x: 3, y: 8.0, w: 4.2, d: 1.8, hp: 200, block: .35 }] },
  busan: { rule: 'city', water: 8.8, covers: [
    { id: 'stackL', type: 'containerStack', x: 13.5, y: 1.0, w: 6.1, d: 2.44, hp: 300, block: 1 }, { id: 'stackR', type: 'containerStack', x: 26.5, y: 1.0, w: 6.1, d: 2.44, hp: 300, block: 1 },
    { id: 'tankL', type: 'storageTank', x: 5.5, y: 1.2, w: 3.2, d: 3.2, hp: 300, block: 1 }, { id: 'tankR', type: 'storageTank', x: 34.5, y: 1.2, w: 3.2, d: 3.2, hp: 300, block: 1 },
    { id: 'openL', type: 'openTop', x: 10, y: 7.2, w: 6.1, d: 2.44, hp: 150, block: .35 }, { id: 'openR', type: 'openTop', x: 30, y: 7.2, w: 6.1, d: 2.44, hp: 150, block: .35 }] } };
// 건물 = 탄이 엄폐물에 주는 피해 배율, 관통 = 뒤의 로봇에게 들어가는 비율, 넘김 = 위로 넘어가 엄폐를 무시할 확률
const MATCHUP = { 근접: '대구경', 대구경: '화학', 화학: '소구경', 소구경: '근접', 미사일: '소구경' };
const CITY_RULE = { 소구경: { b: .3, p: 0 }, 대구경: { b: 2, p: .8 }, 미사일: { b: 1.5, p: .35, over: .5 }, 화학: { b: .3, p: .25 }, 근접: { b: 0, p: 1 } };
function create(buildA, buildB, seed, opt) {
  const R = rng(seed == null ? (Math.random() * 1e9) | 0 : seed);
  const M = opt && MAPS[opt.map];
  // 경기 구역 크기: 맵마다 다를 수 있음(서울 실제 전장 80×24). 규칙 곳곳이 C.arena·C.depth를 보므로 경기를 만들 때 바꿔 둠(한 번에 한 경기)
  C.arena = M && M.arena || C.arena0; C.depth = M && M.depth || C.depth0;
  const sp = M && (M.spawn || (M.arena >= 120 ? { A: [M.arena / 2 - C.spawnWide / 2, M.depth / 2], B: [M.arena / 2 + C.spawnWide / 2, M.depth / 2] } : null)), A = sp ? makeBot(buildA, sp.A[0], 1, sp.A[1]) : makeBot(buildA, 5, 1), B = sp ? makeBot(buildB, sp.B[0], -1, sp.B[1]) : makeBot(buildB, C.arena - 5, -1);
  const WIDE = !!(M && M.arena >= 120);
  if (WIDE) {   // 라운드마다 무작위 자리(두 기체 거리 55~85m, 엄폐물 위 아님)
    const SP = C.spot, cv = M.covers || [], no = M.noStart || [], free = (x, y) => !no.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]) && x > SP.margin && x < M.arena - SP.margin && y > SP.margin && y < M.depth - SP.margin && !cv.some(c => Math.max(0, Math.abs(x - c.x) - (c.w || 2 * (c.r || 1)) / 2) < SP.clear && Math.max(0, Math.abs(y - c.y) - (c.d || 2 * (c.r || 1)) / 2) < SP.clear);
    const SEN = C.sensor.mode === 'sensor', TS = { covers: cv.map(c => ({ ...c, r: c.r || Math.max(c.w || 0, c.d || 0) / 2 })), rule: null }, rg = SEN ? C.sensor.spawn : SP.spawn;
    for (let i = 0; i < (SEN ? 400 : 80); i++) { const ax = R() * M.arena, ay = R() * M.depth; if (!free(ax, ay)) continue; const dd = rg[0] + R() * (rg[1] - rg[0]), th = R() * Math.PI * 2, bx = ax + Math.cos(th) * dd, by = ay + Math.sin(th) * dd;
      if (!free(bx, by)) continue; if (SEN && i < 360 && !coverBetween(TS, { x: ax, y: ay, elev: 0 }, { x: bx, y: by, elev: 0 })) continue;   // 서로 건물에 가려진 자리(못 찾으면 예전처럼)
      A.x = ax; A.y = ay; B.x = bx; B.y = by; const ha = Math.atan2(by - ay, bx - ax); A.hL = A.hT = ha; B.hL = B.hT = ha + Math.PI; break; }
    const gA = senseGrade(A), gB = senseGrade(B), rr = q => q[0] + R() * (q[1] - q[0]), same = rr(C.spot.same);
    A.spot = B.spot = false; A.spotT = gA === gB ? same : rr(gA > gB ? C.spot.up : C.spot.down); B.spotT = gA === gB ? same : rr(gB > gA ? C.spot.up : C.spot.down); }
  const Q = opt && opt.quick ? C.v03.quick : null;
  for (const bot of [A, B]) { const f = Q ? (bot === A ? Q.me : Q.you) : C.v03.pat.first; bot.pat.next = f[0] + R() * (f[1] - f[0]); }
  return { C, R, A, B, time: 0, over: false, winner: null, events: [], map: M ? opt.map : null, rule: M ? M.rule : null, water: M ? M.water || 0 : 0, ultOn: !!(opt && opt.ult) && !(opt && opt.aim), quick: Q, aim: !!(opt && opt.aim), aimN: 0, aimKit: { A: opt && opt.aimKit || null, B: opt && opt.aimKitB || null },
    last: { A: !!(opt && opt.last && opt.last.A), B: !!(opt && opt.last && opt.last.B) },
    sup: { A: opt && opt.support && opt.support.A ? { ...opt.support.A, used: false } : null, B: opt && opt.support && opt.support.B ? { ...opt.support.B, used: false } : null }, supQ: [],   // 지원 사격 대기 기체 {build, hp, name}   // 그 편의 마지막 기체인지(자폭 돌진 판단용)
    covers: (M ? M.covers : C.covers).map(c => ({ ...c, r: c.r || Math.max(c.w, c.d) / 2, max: c.hp })) };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const minGap = (a, b) => a.rad && b.rad ? ((a.wr || a.rad) + (b.wr || b.rad)) * .95 : 1;   // wr = 무기까지 포함한 몸 반지름   // 두 로봇이 겹치지 않는 거리(3D 하체 크기를 알 때만, 모르면 예전처럼 1m)
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
function turnTo(h, goal, maxStep) { const d = wrap(goal - h); return h + Math.max(-maxStep, Math.min(maxStep, d)); }
function sideOf(b, a, part) { const h = part === 'legs' ? b.hL : b.hT, rel = Math.abs(wrap(angTo(b, a) - h)) * 180 / Math.PI;
  return rel <= C.side.정면.deg ? '정면' : rel <= C.side.측면.deg ? '측면' : '후면'; }
const overIt = (a, b, c) => { const h = Math.max(a.b && a.b.tall || 0, b.b && b.b.tall || 0); return h > 0 && (c.tall || 9) < h * .6; };   // 키 큰 기체는 자기 키의 0.6배보다 낮은 건물 위로 쏘고 맞음
const SLAB = [0, 0];
function slab(o, dd, lo, hi, t0, t1) {   // 한 축 슬랩: 선분 구간 [t0, t1]과 겹치면 [새 t0, 새 t1], 아니면 null(배열을 새로 만들지 않아 가비지 없음, 최적화 2026-12-23)
  if (Math.abs(dd) < 1e-9) { if (o < lo || o > hi) return null; SLAB[0] = t0; SLAB[1] = t1; return SLAB; }
  let u0 = (lo - o) / dd, u1 = (hi - o) / dd; if (u0 > u1) { const q = u0; u0 = u1; u1 = q; }
  const n0 = t0 > u0 ? t0 : u0, n1 = t1 < u1 ? t1 : u1; if (n0 > n1) return null; SLAB[0] = n0; SLAB[1] = n1; return SLAB; }
/* ── 옥상(4족). bot.elev = 발 높이(m), bot.pitch = 벽에 붙은 정도(0 바닥~1 벽에 수직), bot.roof = {id, c, ph, t, nx, ny}
   ph: go 벽으로 감 → up 기어오름 → on 옥상 → down 스스로 뛰어내림 | fall 건물이 무너져 추락. 이벤트 climb·roofOn·roofDown·roofFall·roofLand ── */
function onRoof(a) { return !!(a.roof && a.roof.ph === 'on'); }
function offGround(a) { return !!(a.roof && a.roof.ph !== 'go'); }
function eyeH(a) { return (a.elev || 0) + (a.b && a.b.tall ? a.b.tall * .5 : C.roof.aim); }
function reachUp(a, b) { return (b.elev || 0) - (a.elev || 0) < (a.b.tall || 8) * .6; }   // 근접이 닿는 높이인가(키 큰 보스는 낮은 옥상까지 닿음)
function rectGap(p, c) { return Math.hypot(Math.max(0, Math.abs(p.x - c.x) - c.w / 2), Math.max(0, Math.abs(p.y - c.y) - c.d / 2)); }
function meleeGap(a, b) { return offGround(b) && !reachUp(a, b) ? Math.max(0, rectGap(a, b.roof.c) - (a.rad || C.botR)) + minGap(a, b) : dist(a, b); }   // 옥상 위 상대에게는 건물 벽까지의 거리로 잼
/** 화면(city-break.js)에서 빗나간 탄이 엄폐 건물을 긁은 몫. 10% 아래로는 안 깎음(완전 붕괴는 전투 계산이 정함). 시험장은 이 호출을 적어 두었다가 다시 보기에 그대로 씀 */
function chipCover(S, id, dmg) { const c = S.covers.find(c => c.id === id); if (c && c.hp > 0) c.hp = Math.max(Math.min(c.hp, c.max * .1), c.hp - dmg); }
function wallDamage(S, c, dmg) { if (c.hp <= 0) return; c.hp = Math.max(0, c.hp - dmg); if (c.hp <= 0) coverDust(S, c); if (c.hp <= 0) S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); }
function roofFree(S, x, y, r, own) { return x > 1.5 && x < C.arena - 1.5 && y > 1.5 && y < C.depth - 1.5 && !S.covers.some(c => c !== own && c.hp > 0 && (c.w ? rectGap({ x, y }, c) < r : Math.hypot(x - c.x, y - c.y) < c.r + r)); }
function roofTop(c) {   // 올라설 자리 {x,y,w,d,h}: 옥상 전체, 너무 높은 건물은 저층부 턱(n = 턱이 난 쪽). 못 오르면 null
  const K = C.roof; if (!c.w || !c.tall || c.tall < K.h[0]) return null; if (c.tall <= (K.high ? K.hi : K.h[1])) return Math.min(c.w, c.d) < 6 ? null : { x: c.x, y: c.y, w: c.w, d: c.d, h: c.tall };
  const L = c.led; if (!K.high || !L || Math.min(L.nx ? c.d : c.w, L.d) < 6) return null;
  return L.nx ? { x: c.x + L.nx * (c.w - L.d) / 2, y: c.y, w: L.d, d: c.d, h: L.h, n: L } : { x: c.x, y: c.y + L.ny * (c.d - L.d) / 2, w: c.w, d: L.d, h: L.h, n: L }; }
function climbT(H, r) {   // 벽을 오르는 초: 높이에 비례. 낮은 옥상은 점프 한 번(jump4)
  const K = C.roof, lo = Math.min(H, K.h[1]), t = K.edge * 2 + Math.max(.3, (lo - r * 1.7) / K.v); return (C.jump4.on && C.jump4.roof ? Math.min(t, C.jump4.dur) : t) + Math.max(0, H - K.h[1]) / K.vHi; }
const WALLS = [[0, 1], [1, 0], [-1, 0]];
function roofPick(S, a, b) {   // 오를 건물과 벽 고르기: 앞벽(카메라 쪽)과 옆벽만. 뒷벽은 화면에서 안 보이고, 옆벽은 각도에 따라 가려서 앞벽을 먼저 고름
  const K = C.roof, r = (a.rad || C.botR) + .5, pref = Math.max(...a.guns.filter(g => a.hp[g.part] > 0).map(g => prefOf(g.w))); let best = null, bs = 1e9;
  for (const c of S.covers) { const Q = roofTop(c); if (!Q || c.hp < c.max * .6 || (b.roof && b.roof.c === c)) continue;
    const top = { x: Math.max(Q.x - Q.w / 2 + r, Math.min(Q.x + Q.w / 2 - r, b.x)), y: Math.max(Q.y - Q.d / 2 + r, Math.min(Q.y + Q.d / 2 - r, b.y)), elev: Q.h, roof: { ph: 'on', c, H: Q.h, n: Q.n } }, dt = dist(top, b);
    if (dt < K.away || coverBetween(S, top, b)) continue;
    for (const [nx, ny] of WALLS) { if (Q.n && nx * Q.n.nx + ny * Q.n.ny < 0) continue; const hx = nx ? Q.x + nx * Q.w / 2 : Math.max(Q.x - Q.w / 2 + r, Math.min(Q.x + Q.w / 2 - r, a.x)), hy = ny ? Q.y + Q.d / 2 : Math.max(Q.y - Q.d / 2 + r, Math.min(Q.y + Q.d / 2 - r, a.y)), x = hx + nx * r, y = hy + ny * r, d = Math.hypot(x - a.x, y - a.y);
      if (d > K.reach || !roofFree(S, x, y, r - .4, c) || (d > 3 && coverBetween(S, a, { x, y }))) continue;
      const sc = d + Math.abs(dt - pref) * .5 + (nx ? 8 : 0) + (K.high ? Math.max(0, climbT(Q.h, r) - climbT(K.h[1], r)) * K.slow : 0); if (sc < bs) { bs = sc; best = { id: c.id, c, ph: 'go', t: 0, nx, ny, hx, hy, r, H: Q.h, n: Q.n, up: climbT(Q.h, r) }; } } }
  return best; }
function roofNear(S, a, b, D) {   // 직접 조종: 누른 쪽(안 눌렀으면 가까운 쪽)의 오를 수 있는 벽. 오를 수 있는 건물·벽 조건은 roofPick과 같고, 상대와의 거리·사선은 사람이 판단
  const K = C.roof, r = (a.rad || C.botR) + .5; let best = null, bs = 1e9;
  for (const c of S.covers) { const Q = roofTop(c); if (!Q || c.hp < c.max * .6 || (b.roof && b.roof.c === c)) continue;
    for (const [nx, ny] of WALLS) { if (Q.n && nx * Q.n.nx + ny * Q.n.ny < 0) continue; const hx = nx ? Q.x + nx * Q.w / 2 : Math.max(Q.x - Q.w / 2 + r, Math.min(Q.x + Q.w / 2 - r, a.x)), hy = ny ? Q.y + Q.d / 2 : Math.max(Q.y - Q.d / 2 + r, Math.min(Q.y + Q.d / 2 - r, a.y)), x = hx + nx * r, y = hy + ny * r, d = Math.hypot(x - a.x, y - a.y);
      if (d > C.drive.climb || dist(b, { x: hx, y: hy }) < 9 || !roofFree(S, x, y, r - .4, c) || (d > 3 && coverBetween(S, a, { x, y }))) continue;
      const sc = d + (D.x || D.y ? 6 * (1 + (D.x * nx + D.y * ny)) : 0); if (sc < bs) { bs = sc; best = { id: c.id, c, ph: 'go', t: 0, nx, ny, hx, hy, r, H: Q.h, n: Q.n, up: climbT(Q.h, r) }; } } }
  return best; }
function roofDrop(S, a, b, aw, ph) {   // 옥상(또는 벽)에서 땅으로: 가장 가까운 빈자리로
  const q = a.roof, c = q.c, r = (a.rad || C.botR) + .6, L = [[c.x - c.w / 2 - r, a.y], [c.x + c.w / 2 + r, a.y], [a.x, c.y + c.d / 2 + r], [a.x, c.y - c.d / 2 - r]].filter(p => !q.n || (p[0] - a.x) * q.n.nx + (p[1] - a.y) * q.n.ny > -r).sort((m, n) => Math.hypot(m[0] - a.x, m[1] - a.y) - Math.hypot(n[0] - a.x, n[1] - a.y)), p = L.find(([x, y]) => roofFree(S, x, y, r - .5, c)) || L[0];
  Object.assign(q, { ph, t: 0, x0: a.x, y0: a.y, e0: a.elev, p0: a.pitch, x1: Math.max(1, Math.min(C.arena - 1, p[0])), y1: Math.max(1, Math.min(C.depth - 1, p[1])), dur: ph === 'fall' ? Math.max(.45, Math.sqrt(2 * a.elev / 14)) : C.roof.high && a.elev > C.roof.safe ? Math.max(.95, .4 + a.elev / C.roof.vDown) : .95, slide: ph === 'down' && C.roof.high && a.elev > C.roof.safe ? 1 : 0 });
  S.events.push({ t: S.time, type: ph === 'fall' ? 'roofFall' : 'roofDown', who: aw, id: c.id, h: +a.elev.toFixed(1), dur: +q.dur.toFixed(2) }); }
function roofStep(S, a, b, aw, bw, dt) {   // true면 이번 걸음은 벽·공중에 있어 아래 이동·사격을 건너뜀
  const K = C.roof, q = a.roof; if (!K.on || C.arena < 120) return false; if (a.roofCD > 0) a.roofCD -= dt; const DV = S.drive && S.drive[aw];
  if (!q && DV) { if (S.time < DV.actT && a.b.legs === '4족' && a.hp.legs > 0 && !a.b.tall && !a.boom && !a.boost && !(a.t.stick > 0) && !(a.t.stag > 0) && armed(a) && !a.guns.some(x => a.hp[x.part] > 0 && chaseW(x.w))) { const n = roofNear(S, a, b, DV); if (n) { a.roof = n; DV.actT = 0; } } return false; }
  if (!q) { if (a.b.legs !== '4족' || a.hp.legs <= 0 || (a.spot === false && !(C.tactic.on && TAC && C.sensor.mode === 'sensor')) || a.b.tall || a.boom || a.order || a.t.stick > 0 || a.t.stag > 0 || a.pat.ph === 'act' || (S.aimNext && a === S.A)) return false;
    const g = a.guns.filter(x => a.hp[x.part] > 0); if (!g.length || g.some(x => chaseW(x.w))) return false;
    a.losT = coverBetween(S, a, b) ? (a.losT || 0) + dt : Math.max(0, (a.losT || 0) - dt);   // 사선이 막힌 시간
    if (a.roofCD > 0 || !(a.chip === '카이팅' || K.seek || a.spot === false || a.losT > K.blockT)) return false;   // K.seek: 4족은 성향과 상관없이 늘 높은 자리를 찾음(윤호 12-24 "지형을 최대한 활용, 개활지는 피하고")
    a.roofCD = 1; const n = roofPick(S, a, b); if (n && (!(C.tactic.on && TAC) || TAC.roofOk(S, a, b, n))) { a.roof = n; a.losT = 0; } return false; }
  q.t += dt; const c = q.c;
  if (q.ph === 'go') { if (DV && S.time < DV.actT) { DV.actT = 0; a.roof = null; return false; } if (a.hp.legs <= 0 || a.boom || a.t.stick > 0 || q.t > K.goMax || c.hp < c.max * .5 || dist(b, { x: q.hx, y: q.hy }) < 9 || !armed(a)) { a.roof = null; a.roofCD = K.cool * .5; return false; }
    if (Math.hypot(a.x - q.hx - q.nx * q.r, a.y - q.hy - q.ny * q.r) > 1 || a.t.stag > 0 || a.pat.ph === 'act') return false;
    q.ph = 'up'; q.t = 0; q.x0 = a.x; q.y0 = a.y; q.dur = climbT(q.H, q.r); if (C.jump4.on && C.jump4.roof && q.H <= K.h[1]) q.jump = 1; a.boost = null; a.st.climbs = (a.st.climbs || 0) + 1; S.events.push({ t: S.time, type: 'climb', who: aw, id: c.id, h: q.H, dur: +q.dur.toFixed(2), ...(q.jump ? { jump: 1 } : {}) }); }
  const leap = C.jump4.on && C.jump4.safe && a.hp.legs > 0 && !(K.high && a.elev > K.safe);   // 뛰어내려 받아 낼 수 있는 높이인가
  if (q.ph !== 'fall' && c.hp <= c.max * K.fallAt) { if (q.ph === 'down') { if (!leap && !q.fell) { q.ph = 'fall'; q.fell = 1; if (q.slide) { Object.assign(q, { x0: a.x, y0: a.y, e0: a.elev, p0: a.pitch, t: 0, dur: Math.max(.3, Math.sqrt(2 * a.elev / 14)) }); } } }   // 뛰어내리는 중엔 그대로(개발 2팀이 찾은 버그)
    else roofDrop(S, a, b, aw, leap ? 'down' : 'fall'); }   // 건물이 무너짐
  else if (K.high && q.ph === 'up' && a.hp.legs <= 0) roofDrop(S, a, b, aw, 'fall');   // 매달린 채 다리가 부서지면 떨어짐
  if (q.ph === 'on') { a.elev = q.H; a.pitch = 0; a.st.roofT = (a.st.roofT || 0) + dt; const far = a.guns.every(g => a.hp[g.part] <= 0 || dist(a, b) > g.w.range * K.range * 2.2);
    q.lost = far || coverBetween(S, a, b) ? (q.lost || 0) + dt : 0; const stall = S.time > C.move.stall && S.time - (S.lastHurt ?? 0) > C.move.stall && q.t > C.move.stall;
    if (DV ? !(S.time < DV.actT || a.hp.legs <= 0 || !armed(a) || a.boom) : !(q.lost > K.lost || stall || a.hp.legs <= 0 || !armed(a) || a.boom)) return false; if (a.t.stag > 0) return false; if (DV) DV.actT = 0; roofDrop(S, a, b, aw, 'down'); }
  const wall = q.ph === 'up' && !a.boom && !(a.ultCharge > 0);
  a.vx = a.vy = 0; a.moving = q.ph === 'up'; if (!wall) for (const g of a.guns) { if (g.jam > 0) g.jam -= dt; if (g.reloadT > 0) { g.reloadT -= dt; if (g.reloadT <= 0) { g.ammo = g.w.mag; S.events.push({ t: S.time, type: 'reloaded', who: aw, part: g.part }); } } }
  const toE = angTo(a, b), toS = seenAng(a, b); if (a.T) aimBody(a, toS, { turn: 1 }, dt); else a.hT = turnTo(a.hT, toS, (C.torsoTurn[a.b.body] || 140) * Math.PI / 180 * dt); const ez = v => v * v * (3 - 2 * v);
  if (q.ph === 'up') { const E = K.edge, r = q.r, h1 = q.H - r * .7, mid = q.dur - 2 * E; let out, el, pt;   // out = 벽에서 떨어진 거리(음수 = 옥상 안쪽)
    if (q.t < E) { const u = ez(q.t / E); out = r * (1 - u); el = r * u; pt = u; } else if (q.t < E + mid) { const u = (q.t - E) / mid; out = 0; el = r + (h1 - r) * u; pt = 1; }
    else { const u = ez(Math.min(1, (q.t - E - mid) / E)); out = -(r + .3) * u + Math.sin(u * Math.PI) * .5; el = h1 + (q.H - h1) * u + Math.sin(u * Math.PI) * .7; pt = 1 - u; }
    const k = Math.min(1, q.t / E), bx = q.nx ? q.hx : q.x0 + (q.hx - q.x0) * k, by = q.ny ? q.hy : q.y0 + (q.hy - q.y0) * k; a.x = bx + q.nx * out; a.y = by + q.ny * out; a.elev = el; a.pitch = pt; a.hL = turnTo(a.hL, Math.atan2(-q.ny, -q.nx), Math.PI * 2 * dt);
    if (q.t >= q.dur) { q.ph = 'on'; q.t = 0; q.lost = 0; a.elev = q.H; a.pitch = 0; S.events.push({ t: S.time, type: 'roofOn', who: aw, id: c.id, h: q.H }); }
    return wall ? 'wall' : true; }
  const u = Math.min(1, q.t / q.dur), F = q.ph === 'fall'; a.x = q.x0 + (q.x1 - q.x0) * u; a.y = q.y0 + (q.y1 - q.y0) * u; if (q.slide && !F) { const k = Math.min(1, u * 4), e = k * k * (3 - 2 * k); a.x = q.x0 + (q.x1 - q.x0) * e; a.y = q.y0 + (q.y1 - q.y0) * e; }   // 높은 데서는 벽 밖으로 넘어가 벽을 짚으며 내려옴
  a.elev = Math.max(0, F ? q.e0 * (1 - u * u) : q.e0 * (1 - u * u) + Math.sin(u * Math.PI) * 1.2); a.pitch = q.p0 * (1 - u);
  if (u >= 1) { a.elev = a.pitch = 0; a.roof = null; a.roofCD = K.cool; a.anc = null; a.blockT = 0; let dmg = 0;
    if (F) { dmg = Math.min(Math.max(0, a.hp.legs), a.max.legs * K.fall * Math.max(0, q.e0 - (K.high && C.jump4.on && C.jump4.safe && a.hp.legs > 0 ? K.safe : 0)) / 10); a.st.falls = (a.st.falls || 0) + 1; if (dmg > 0) damagePart(S, a, 'legs', dmg, aw, 1); stagger(S, a, aw, '추락'); a.t.stag = Math.max(a.t.stag, K.stun); }
    S.events.push({ t: S.time, type: 'roofLand', who: aw, fall: F, dmg: Math.round(dmg) }); solveCovers(S, a); }
  return true; }
function roofWalk(S, a, b, dt, spd, DV) {   // 옥상 가장자리에서 상대를 보며 좌우 게걸음. 난간 밖으로는 안 나감
  const c = roofTop(a.roof.c) || a.roof.c, r = (a.rad || C.botR) * .85, x0 = c.x - c.w / 2 + r, x1 = c.x + c.w / 2 - r, y0 = c.y - c.d / 2 + r, y1 = c.y + c.d / 2 - r, cl = (v, l, h) => Math.max(l, Math.min(h, v)), ax = Math.abs(Math.cos(angTo(a, b))) * c.d > Math.abs(Math.sin(angTo(a, b))) * c.w ? 'y' : 'x';   // 상대 쪽 가장자리를 따라 왔다 갔다. 상대를 향한 축은 가장자리에 붙음
  if (DV) { const v = spd * C.roof.walk; a.vx = DV.x * v; a.vy = DV.y * v; a.x = cl(a.x + a.vx * dt, x0, x1); a.y = cl(a.y + a.vy * dt, y0, y1); a.moving = Math.hypot(a.vx, a.vy) > .3; a.blockT = 0; a.boost = null; return; }
  const [l, h] = ax === 'x' ? [x0, x1] : [y0, y1]; if (a[ax] <= l + .2) a.roof.s = 1; else if (a[ax] >= h - .2) a.roof.s = -1; else if (!a.roof.s || S.R() < dt * .25) a.roof.s = S.R() < .5 ? 1 : -1;   // 가끔 방향을 바꿔 읽히지 않게
  const gx = ax === 'x' ? (a.roof.s > 0 ? x1 : x0) : cl(b.x, x0, x1), gy = ax === 'y' ? (a.roof.s > 0 ? y1 : y0) : cl(b.y, y0, y1), d = Math.hypot(gx - a.x, gy - a.y), v = Math.min(spd * C.roof.walk, d / dt), k = d > .05 ? v / d : 0;
  a.vx = (gx - a.x) * k; a.vy = (gy - a.y) * k; a.x = cl(a.x + a.vx * dt, x0, x1); a.y = cl(a.y + a.vy * dt, y0, y1); a.moving = v > .3; a.blockT = 0; a.boost = null; }
function towerHit(a, b, c, L) {   // a→b가 턱 뒤 고층부를 지나는가
  const x0 = c.x - c.w / 2 + (L.nx < 0 ? L.d : 0), x1 = c.x + c.w / 2 - (L.nx > 0 ? L.d : 0), y0 = c.y - c.d / 2, y1 = c.y + c.d / 2 - (L.ny > 0 ? L.d : 0), st = slab(a.x, b.x - a.x, x0, x1, 0, 1); return st !== null && slab(a.y, b.y - a.y, y0, y1, st[0], st[1]) !== null; }
function overRoof(a, b, c, t) {   // 옥상에서 쏘거나 옥상을 쏠 때: 자기 건물과, 쏜 선보다 낮은 건물은 막지 않음
  if (!(a.elev > 0) && !(b.elev > 0)) return false; const up = x => x.roof && x.roof.c === c && x.elev > (x.roof.H || c.tall) - 3, on = up(a) ? a : up(b) ? b : null; if (on) return !on.roof.n || !towerHit(a, b, c, on.roof.n);   // 저층부 턱에 섰으면 뒤로 솟은 고층부는 사선을 막음
    // 벽 중간에 매달린 동안엔 그 건물이 반대쪽 사선을 막음
  return (c.tall || 3) < eyeH(a) * (1 - t) + eyeH(b) * t; }
function bustShot(S, a, b, aw, bw, w, c, part, at) {   // 숨은 상대를 가린 엄폐물을 쏨: 엄폐물 피해는 보통 사격이 엄폐물에 막힐 때와 같음, 폭발도 그 자리에서
  const p = at || a.last, vx = p.x - a.x, vy = p.y - a.y, L2 = vx * vx + vy * vy || 1, tt = Math.max(0, Math.min(1, ((c.x - a.x) * vx + (c.y - a.y) * vy) / L2)), x = a.x + vx * tt, y = a.y + vy * tt;
  const TS = typeOf(a.b); if (TS && TS.stealth) a.revealT = S.time + C.stealth.reveal * (todOf(S) && todOf(S).reveal || 1); a.st.shots++; if (b.spot === false) spotNow(S, b, a, bw, 'flash');
  const ev = { t: S.time, arrive: S.time + Math.hypot(x - a.x, y - a.y) / (w.speed || 200), type: 'shot', who: aw, kind: w.kind, from: a.x, fromY: a.y, to: x, toY: y, gun: part, bust: 1, res: 'cover', cover: c.id };
  S.events.push(ev); const cd = w.dmg * (w.kind === '대구경' ? 2 : 1); ev.dmg = ev.coverDmg = cd; wallDamage(S, c, cd); blast(S, a, b, aw, bw, w, ev, x, y, false, c); }
function freeShot(S, a, b, aw, bw, w, p, part) {   // 직접 조준: 상대가 아닌 곳을 쏨. 가린 엄폐물이 있으면 그것을, 없으면 그 자리(사거리 안)에 떨어짐
  const d = Math.hypot(p.x - a.x, p.y - a.y) || 1, k = Math.min(1, w.range / d), q = { x: a.x + (p.x - a.x) * k, y: a.y + (p.y - a.y) * k }, c = coverBetween(S, a, q) || S.covers.find(c => c.hp > 0 && c.w && rectGap(q, c) <= 0 && !(a.roof && a.roof.c === c)); if (c) return bustShot(S, a, b, aw, bw, w, c, part, q);
  const TS = typeOf(a.b); if (TS && TS.stealth) a.revealT = S.time + C.stealth.reveal * (todOf(S) && todOf(S).reveal || 1); a.st.shots++; a.st.miss++; if (b.spot === false) spotNow(S, b, a, bw, 'flash');
  const ev = { t: S.time, arrive: S.time + d * k / (w.speed || 200), type: 'shot', who: aw, kind: w.kind, from: a.x, fromY: a.y, to: q.x, toY: q.y, x: +q.x.toFixed(2), y: +q.y.toFixed(2), gun: part, free: 1, res: 'miss' }; S.events.push(ev); blast(S, a, b, aw, bw, w, ev, q.x, q.y); }
function coverBetween(S, a, b) {   // a→b 직선이 엄폐물을 지나면 그 엄폐물
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
  for (const c of S.covers) { if (c.hp <= 0 || overIt(a, b, c)) continue;
    if (c.w) {   // 상자: 선분이 [.15, .92] 구간에서 상자를 지나는지(슬랩 방식)
      const st = slab(a.x, dx, c.x - c.w / 2, c.x + c.w / 2, .15, .92); if (st === null) continue; const s2 = slab(a.y, dy, c.y - c.d / 2, c.y + c.d / 2, st[0], st[1]); if (s2 !== null && !overRoof(a, b, c, (s2[0] + s2[1]) / 2)) return c; continue; }
    const t = ((c.x - a.x) * dx + (c.y - a.y) * dy) / L2; if (t < .15 || t > .92) continue;
    const px = a.x + dx * t - c.x, py = a.y + dy * t - c.y; if (px * px + py * py < c.r * c.r && !overRoof(a, b, c, t)) return c; }
  // 도시: 건물 바로 옆(1.5m 안)에 붙어 선 로봇은 쏘는 쪽에 건물이 있으면 건물이 먼저 맞음(뒷줄 건물은 경기 구역 끝이라 뒤로 숨을 자리가 없음)
  if (S.rule === 'city' && !(b.elev > 0)) for (const c of S.covers) { if (c.hp <= 0 || !c.w || c.block < 1 || (a.elev > 0 && a.roof && a.roof.c === c)) continue;
    const ex = Math.max(0, Math.abs(b.x - c.x) - c.w / 2), ey = Math.max(0, Math.abs(b.y - c.y) - c.d / 2);
    if (Math.hypot(ex, ey) < 1.5 && (c.x - b.x) * (a.x - b.x) > 0 && Math.abs(c.x - b.x) > c.w / 2 - 1) return c; }
  return null;
}
function solveCovers(S, a, over) { if (offGround(a)) return;   // 엄폐물과 겹치면 가장 가까운 면 밖으로 밀어냄. 발밑 반지름 = 3D 화면이 하체 크기로 알려 준 값(큰 캐터필러는 차에 겹치지 않게 더 멀리 섬)
  // 네 방향 중 경기 구역 안에 남는 쪽만 고름: 왼쪽 벽과 빨간 차 사이에 끼면 벽 밖으로 밀렸다가 다시 안으로 당겨져 차 위에 서 보였음(2026-12-22, 겹친 시간 9% → 0.4%)
  const rb = a.rad || C.botR, inside = (x, y, c) => c.w ? Math.abs(x - c.x) < c.w / 2 + rb && Math.abs(y - c.y) < c.d / 2 + rb : Math.hypot(x - c.x, y - c.y) < c.r + rb;
  for (let it = 0; it < 3; it++) { const c = S.covers.find(c => c.hp > 0 && !(over && (c.tall || 9) <= over) && inside(a.x, a.y, c)); if (!c) return;   // over: 이 높이 이하는 뛰어넘는 중
   
    let cand;
    if (c.w) { const hx = c.w / 2 + rb + .01, hy = c.d / 2 + rb + .01; cand = [[c.x - hx, a.y], [c.x + hx, a.y], [a.x, c.y - hy], [a.x, c.y + hy]]; }
    else { const ox = a.x - c.x, oy = a.y - c.y, od = Math.hypot(ox, oy) || 1, R = c.r + rb + .01; cand = [[c.x + ox / od * R, c.y + oy / od * R], [c.x - R, a.y], [c.x + R, a.y], [a.x, c.y - R], [a.x, c.y + R]]; }
    const ok = cand.filter(([x, y]) => x >= 1 && x <= C.arena - 1 && y >= 1 && y <= C.depth - 1);
    const p = (ok.length ? ok : cand).sort((m, n) => Math.hypot(m[0] - a.x, m[1] - a.y) - Math.hypot(n[0] - a.x, n[1] - a.y))[0];
    a.x = Math.max(1, Math.min(C.arena - 1, p[0])); a.y = Math.max(1, Math.min(C.depth - 1, p[1])); }
}
// 가리는 비율: 반파(내구 33% 이하)면 높이가 60%로 낮아져 덜 가림(맵 layout stages.halfHeight). 건물 1 → 0.6, 차·정류장 0.35 → 0.21
function coverBlock(c) { const b = c.block == null ? 1 : c.block; return c.max && c.hp <= c.max * .33 ? b * C.halfCover : b; }
function hideSpot(S, a, b) {   // 상대(b)에게서 엄폐물 반대편 바로 뒤. 실제로 선이 막히는 자리만, 가까운 곳 먼저
  const rb = a.rad || C.botR; let best = null, bs = 1e9;
  for (const c of S.covers) { if (c.hp <= 0 || !c.w || c.hp < c.max * .33) continue;
    const ca = Math.atan2(c.y - b.y, c.x - b.x), ux = Math.cos(ca), uy = Math.sin(ca);
    const rr = Math.min(c.w / 2 / Math.max(1e-3, Math.abs(ux)), c.d / 2 / Math.max(1e-3, Math.abs(uy)));
    const x = Math.max(1, Math.min(C.arena - 1, c.x + ux * (rr + rb + .4))), y = Math.max(1, Math.min(C.depth - 1, c.y + uy * (rr + rb + .4)));
    if (coverBetween(S, b, { x, y }) !== c) continue;
    const sc = Math.hypot(x - a.x, y - a.y) * (c.block >= 1 ? 1 : 1.6); if (sc < bs) { bs = sc; best = [x, y]; } }
  // 건물 모서리(긴 변 4m 이상, 완전히 막는 엄폐물): 상대에게서 가려지는 모서리 바깥 자리. 나와 쏠 때는 모서리 바깥쪽으로 나감(peek 방향 = 3번째 값)
  const K = C.corner;
  for (const c of S.covers) { if (c.hp <= 0 || !c.w || c.block < 1 || Math.max(c.w, c.d) < K.minSize || c.hp < c.max * .33) continue;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = c.x + sx * (c.w / 2 + rb + K.gap), y = c.y + sy * (c.d / 2 + rb + K.gap);
      if (x < 1 || x > C.arena - 1 || y < 1 || y > C.depth - 1 || coverBetween(S, b, { x, y }) !== c) continue;
      const sc = Math.hypot(x - a.x, y - a.y) * K.pref; if (sc < bs) { const ta = Math.atan2(b.y - y, b.x - x) + Math.PI / 2; bs = sc; best = [x, y, Math.sign(Math.cos(ta) * (x - c.x) + Math.sin(ta) * (y - c.y)) || 1]; } } }
  return best && bs < (C.arena >= 100 ? K.reachWide : 18) ? best : null;
}
function order(S, who, kind) {        // 전술 명령: 무기 노려! / 다리 끊어! / 붙어라 / 피해라 (예전 벌려라·돌아라도 계산은 됨)
  const bot = S[who]; if (bot.ordersLeft <= 0 || bot.dead) return false;
  bot.ordersLeft--; bot.order = kind; bot.orderT = C.orders.dur; S.events.push({ t: S.time, type: 'order', who, kind });
  counterCheck(S, who, kind); return true;
}
/* ── v0.3 행동 패턴: 주무기 계열마다 7~9초에 한 번. 예비 동작(tell) 2초 → 본 동작(act). 상대 머리가 등급만큼 먼저 예고 ── */
const PAT = {
  대구경: { kind: 'gap', txt: '재장전 틈 임박', tellTxt: '과열 김', counter: ['붙어라', '무기 노려'] },
  소구경: { kind: 'mag', txt: '탄창 바닥 감지', tellTxt: '연사 가속', counter: ['무기 노려', '붙어라'] },
  근접: { kind: 'rush', txt: '돌진 예열 감지', tellTxt: '부스터 예열', counter: ['피해라'] },
  화학: { kind: 'burst', txt: '연사 후 이탈 예고', tellTxt: '몰아 쏘기 준비', counter: ['다리 끊어'] },
  미사일: { kind: 'salvo', txt: '일제 사격 조준', tellTxt: '발사관 열림', counter: ['피해라'] } };
const ramOnly = w => !!w.ram && !w.thrust && !w.lance;   // 붙은 상대만 미는 옛 유압 브레이커(지금 std에는 없음). 한손 창(thrust)·랜스는 쫓아가 찌름
const chaseW = w => w.kind === '근접' && !ramOnly(w);   // 쫓아가서 치는 근접 무기인가. 유압 브레이커(ram)는 다가온 상대만 치므로 다른 무기가 살아 있으면 거리·움직임을 바꾸지 않음
function patOf(bot) { const g = bot.guns.find(x => bot.hp[x.part] > 0 && chaseW(x.w)) || bot.guns.find(x => bot.hp[x.part] > 0); return PAT[g ? g.w.kind : '근접'] || PAT.근접; }
function actDur(k) { const P = C.v03.pat; return k === 'gap' ? P.gap : k === 'mag' ? P.mag : k === 'rush' ? P.rush : k === 'burst' ? P.burst + P.retreat : .3; }
function gradeOf(bot) { return bot.t.head > 0 || bot.hp.head <= 0 ? 1 : (bot.b.headGrade || 3); }
function patStep(S, a, b, aw, bw, dt) {
  const P = C.v03.pat, pt = a.pat;
  if (!pt.ph) { pt.next -= dt; if (pt.next > 0 || a.t.stag > 0 || a.t.leg > 0) return;
    const pp = patOf(a); if (pp.kind === 'rush' && S.drive && S.drive[aw]) return;   // 직접 조종 중에는 저절로 돌진하지 않음(Shift 대시로 붙음)
    if (pt.mk) { pt.mk = 0; pt.mul = 1; pt.smash = pt.part = null; }   // 골라 쓴 돌진의 흔적을 저절로 하는 돌진에 남기지 않음
    pt.ph = 'tell'; pt.t = P.tell; pt.kind = pp.kind; pt.pp = pp; pt.countered = false; pt.hit = false;
    S.events.push({ t: S.time, type: 'tell', who: aw, kind: pp.kind, txt: pp.tellTxt, dur: P.tell });
    const g = gradeOf(b), lead = C.v03.lead[g] || 1;   // 상대(b) 머리가 알아채는 때와 확률
    b.fore = { foe: aw, kind: pp.kind, txt: pp.txt, counter: pp.counter, at: S.time + Math.max(0, P.tell - Math.max(0, lead + (b.b.headLead || 0))),   // headLead: 통제 장치 형태별 예고 앞당김(+)·늦춤(-)
       act: S.time + P.tell, win: C.v03.perfect[g] || .18, until: S.time + P.tell + actDur(pp.kind), ok: b.hp.head > 0 && (S.R() < (C.v03.detect[g] || 1) || !!(S.quick && aw === 'B' && !pt.n)), blind: b.hp.head <= 0, shown: false };   // 머리(센서)가 부서지면 예고를 못 봄
    return; }
  pt.t -= dt;
  if (pt.ph === 'tell' && pt.t <= 0) { pt.ph = 'act'; pt.t = actDur(pt.kind); S.events.push({ t: S.time, type: 'patAct', who: aw, kind: pt.kind, countered: pt.countered });
    if (pt.kind === 'salvo') {   // 일제 사격: 미사일 남은 탄을 한꺼번에(카운터당하면 모두 빗나감)
      for (const g of a.guns) if (a.hp[g.part] > 0 && g.w.kind === '미사일' && g.reloadT <= 0) { const n = Math.min(8, Math.max(1, g.ammo || 1));
        for (let i = 0; i < n; i++) { const n0 = S.events.length; shoot(S, a, b, aw, bw, g.w, pt.countered); if (S.events[n0] && S.events[n0].type === 'shot') { S.events[n0].gun = g.part; S.events[n0].salvo = 1; } }
        g.ammo = 0; g.reloadT = g.w.reload; } } }
  else if (pt.ph === 'act' && pt.t <= 0) { pt.ph = null; { const ev = S.quick ? S.quick.every : P.every; pt.next = ev[0] + S.R() * (ev[1] - ev[0]); pt.n = (pt.n || 0) + 1; } S.events.push({ t: S.time, type: 'patEnd', who: aw, kind: pt.kind }); }
}
/* 카운터: 예고가 뜰 때(머리 등급만큼 앞)부터 본 동작 끝까지 맞는 명령을 넣으면 성공 → 반격 사격 + 궁극기 게이지 +25% */
function counterCheck(S, who, kind) {
  const me = S[who], fw = who === 'A' ? 'B' : 'A', op = S[fw], f = me.fore, pt = op.pat;
  if (!f || f.foe !== fw || !pt.ph || pt.countered || S.time < f.at || S.time > f.until) return false;
  if (!f.counter.some(c => kind.startsWith(c))) return false;
  // 7-2 판정: 본 동작 시작(f.act) ± 머리 판단별 폭이면 PERFECT, 창 안 나머지는 GOOD. 예고를 못 본 머리는 늘 GOOD
  const perfect = f.ok && Math.abs(S.time - f.act) <= f.win, grade = perfect ? 'perfect' : 'good';
  pt.countered = true; me.ultG = Math.min(100, (me.ultG || 0) + (perfect ? C.v03.ultCounter : C.v03.ultGood)); me.st.counters = (me.st.counters || 0) + 1;
  if (perfect) me.st.perfect = (me.st.perfect || 0) + 1;
  S.events.push({ t: S.time, type: 'counter', who, foe: fw, kind: pt.kind, order: kind, txt: f.txt, grade, off: +(S.time - f.act).toFixed(3) });
  if (perfect) { const part = chancePart(op, pt.kind);   // 약점 찬스: 그 부위가 1.5초 노출, 첫 명중은 피해 ×1.5·게이지 ×2·경직 +0.3초
    if (part) { op.chance = { part, used: false }; op.t.chance = C.v03.chance.dur; S.events.push({ t: S.time, type: 'weakChance', who: fw, by: who, part, dur: C.v03.chance.dur }); } }
  me.counterAim = true;
  for (const g of me.guns) if (me.hp[g.part] > 0 && !me.dead && !op.dead) { const n0 = S.events.length; shoot(S, me, op, who, fw, g.w); if (S.events[n0] && S.events[n0].type === 'shot') { S.events[n0].gun = g.part; S.events[n0].counter = 1; S.events[n0].grade = grade; } }
  me.counterAim = false;
  return true;
}
function chancePart(bot, kind) {   // 7-2: 과열→대구경 포, 탄창→다총열(소구경), 돌진→하체, 이탈→바디, 일제 사격→미사일
  const gun = k => (bot.guns.find(g => g.w.kind === k && bot.hp[g.part] > 0) || {}).part;
  const p = kind === 'gap' ? gun('대구경') : kind === 'mag' ? gun('소구경') : kind === 'rush' ? 'legs' : kind === 'burst' ? 'body' : kind === 'salvo' ? gun('미사일') : null;
  return p && (p === 'body' || bot.hp[p] > 0) ? p : (bot.guns.find(g => bot.hp[g.part] > 0) || {}).part || 'body';
}
function wepSlots(body, legs) {   // 무기 칸 = 바디 장착 자리(std.json 무기칸) + 포탑 링이 닿는 차체 장착 자리(바디 차체장착 × 하체 차체장착칸). 인자는 std.json 부품의 stats
  return Math.min(GUN_PARTS.length, ((body && body.무기칸) || 4) + (body && body.차체장착 && legs ? legs.차체장착칸 || 0 : 0)); }
function seenAng(a, b) { return a.spot === false ? (a.last ? angTo(a, a.last) : a.hT) : angTo(a, b); }   // 몸통이 향할 쪽: 찾은 상대 또는 마지막 본 자리
function anchorGrade(S, a, aw, grade, off) {   // 사격 통제 판정: 완벽 = 강철 폭우, 좋음 = 명중 상승
  const an = a.anchor, K = C.anchor.ctl; if (!an || !an.ring) return null; const id = an.ring.id; an.ring = null; an.auto = null; an.next = K.every;
  if (grade !== 'miss') a.t.ctl = K.t; if (grade === 'perfect') { const ST = C.anchor.storm, e = Math.min(1, (off ?? S.R() * K.win) / K.win), hit = ST.hit[0] + (ST.hit[1] - ST.hit[0]) * e;
    const gs = a.guns.filter(g => a.hp[g.part] > 0 && g.w.speed > 0 && !ramOnly(g.w) && g.w.kind !== '근접'); for (const g of gs) if (g.w.mag && (g.reloadT > 0 || g.ammo < ST.burst)) { g.reloadT = 0; g.ammo = Math.max(g.w.mag, ST.burst); S.events.push({ t: S.time, type: 'reloaded', who: aw, part: g.part, storm: 1 }); }   // 강철 폭우는 모든 무기를 쏟아붓는 사격: 재장전 중(미사일은 재장전이 길어 자주 빠졌음, 윤호 12-24 "4연장포는 안 쏘는 버그")이거나 탄이 모자라면 바로 채움
    a.stormQ = gs.map((g, i) => ({ g, left: ST.burst, t: i * .06 })); a.stormHit = hit;
    const dur = +(ST.burst * ST.gap + gs.length * .06).toFixed(2); a.storm = dur; S.events.push({ t: S.time, type: 'storm', who: aw, dur, shots: gs.length * ST.burst, guns: gs.length, hit: +hit.toFixed(2) }); }
  S.events.push({ t: S.time, type: 'anchorCtl', who: aw, id, grade }); return grade; }
function anchorHit(S, who) {   // 화면에서 사격 통제 원을 눌렀을 때. 돌려줌: 'perfect' | 'good' | 'miss' | null(원 없음)
  const a = S[who], an = a && a.anchor; if (!an || !an.ring) return null; const K = C.anchor.ctl, off = Math.abs(S.time - an.ring.act);
  return anchorGrade(S, a, who, off <= K.win ? 'perfect' : off <= K.good ? 'good' : 'miss', off); }
function decoyOf(S, a, b, aw, bw) {   // 스텔스 몸 잔상: 회피 대시 자리에 가짜 실루엣, 가까운 상대가 속으면 다음 몇 발과 능동 방어 한 번이 잔상으로
  const TS = typeOf(a.b), K = C.stealth.decoy; if (!TS || !TS.stealth || b.dead || S.time < (a.decoyT ?? -9) || dist(a, b) > K.r) return;
  a.decoyT = S.time + K.cd; const p = Math.max(0, 1 - (b.t.head > 0 ? 0 : b.b.sensePen ?? C.sensor.pen)), ok = S.R() < p;
  if (ok) { b.fool = { n: K.n, until: S.time + K.dur, x: a.x, y: a.y }; a.st.decoy = (a.st.decoy || 0) + 1; }
  S.events.push({ t: S.time, type: 'decoy', who: aw, foe: bw, x: a.x, y: a.y, ok: ok ? 1 : 0, dur: K.dur, p: +p.toFixed(2) }); }
function armorStep(st, step) {   // 바디 부품 stats + 단계('thin'|'base'|'thick' 또는 mm 숫자, 나중 막대) → { wt, hp, armor, step, mm }. 격납고 buildOf의 bodyStat에 그대로
  const K = C.armorStep, base = st.정면_유효_mm, T = K.mm && K.mm[base], mm = typeof step === 'number' ? step : T && (step === 'thin' || step === 'thick') ? T[step === 'thin' ? 0 : 1] : Math.round(base * (K.mul[step] ?? 1));
  return { wt: +(st.무게 + K.k * (st.앞면적 || 1) * (mm - base)).toFixed(1), hp: st.내구도, armor: mm, step: typeof step === 'number' ? 'mm' : (K.mul[step] != null ? step : 'base'), mm }; }
function stagger(S, bot, who, why) { if (bot.dead || bot.t.stag > 0) return; bot.t.stag = C.v03.stag; S.events.push({ t: S.time, type: 'stagger', who, why }); }

function triggerWeak(S, bot, part, who) {
  if (bot.weakUsed[part]) return; bot.weakUsed[part] = true; bot.st.weak[part] = (bot.st.weak[part] || 0) + 1;
  let txt = '';
  if (part === 'ring') { bot.t.ring = bot.T.ring.jam; txt = '포탑 걸림'; }
  else if (ARMS.includes(part)) { const g = bot.guns.find(x => x.part === armGun(bot.b, part)); if (g && g.w.kind === '근접') bot.t.slowAtk = 3; else if (g) g.jam = bot.T.arm.jam; txt = '팔 관절 걸림'; }
  else if (part === 'head') { bot.t.head = C.headStun.dur; txt = '머리 고장'; }
  else if (part === 'legs') { bot.t.leg = bot.b.legs === '이족' ? 1.5 : 3; txt = bot.b.legs === '이족' ? '넘어짐' : '궤도 이탈'; }
  else if (part === 'body') { bot.t.bodyDown = 3; txt = '출력 저하'; }
  else if (GUN_PARTS.includes(part)) {
    const g = bot.guns.find(x => x.part === part), k = g.w.kind;
    if (k === '대구경') { bot.hp[part] *= .7; bot.hp.body -= 10; txt = '탄약고 유폭'; }
    else if (k === '근접') { bot.t.slowAtk = 3; txt = '공격 속도 절반'; }
    else { g.jam = 2; if (part === 'weapon') bot.t.jam = 2; txt = '탄 걸림'; }
  }
  S.events.push({ t: S.time, type: 'weak', who, part: pubPart(bot, part), ...(pubPart(bot, part) !== part ? { sub: part } : {}), txt, ...(S._chanceHit ? { chance: true } : {}) });
}

function damagePart(S, bot, part, dmg, who, gaugeMul, cell) { if (dmg >= C.move.stallDmg) S.lastHurt = S.time; if (dmg > 0) S.hurtAcc = (S.hurtAcc || 0) + dmg; if (dmg > 0) bot.hitAt = S.time; if (dmg > 0 && bot.spot === false) spotNow(S, bot, bot === S.A ? S.B : S.A, bot === S.A ? 'A' : 'B', 'hit');   // 마지막으로 누가 다친 때(오래 비면 서로 다가감). 튕긴 탄 같은 아주 작은 피해는 '싸움이 붙음'으로 안 셈(개발 4팀: 튕기는 탄만 주고받으며 90초). 맞으면 상대를 바로 알아챔(PR 233, 개발 4팀이 찾음: 예전엔 이 줄이 주석 뒤에 붙어 안 돌았음)
  dmg *= 1 + (bot.corr || 0); if (bot.b.boss && TITAN && TITAN.hurt) dmg = TITAN.hurt(S, bot, part, dmg);   // 정식판 보스(boss-kits.js): 단단하거나 약한 때
  if (part !== 'body' && part !== 'shield' && bot.hp[part] <= 0) part = 'body';
  if (cell != null) bot.zone[part][cell].hit = .4;
  bot.hp[part] = Math.max(0, bot.hp[part] - dmg); bot.st.taken[part] += dmg; bot.st.takenAll += dmg;
  if (bot.reloadT > 0) bot.st.takenReload += dmg;
  if (part !== 'shield') {
    if (bot.gauge[part] == null) bot.gauge[part] = 0;
    bot.gauge[part] += dmg * bot.ld.expo * gaugeMul;
    if (bot.gauge[part] >= bot.max[part] * C.weakRatio) triggerWeak(S, bot, part, who);
  }
  if (bot.hp[part] <= 0 && part !== 'body' && !bot['stg_' + part]) { bot['stg_' + part] = 1; stagger(S, bot, who, SIM_KO(part) + ' 파괴'); }
  if (bot.hp[part] <= 0) {
    if (C.infuse.on && GUN_PARTS.includes(part) && !bot['leak_' + part]) { bot['leak_' + part] = 1; const g = bot.guns.find(g => g.part === part); if (g) for (const k of g.w.inf) infPop(S, bot, who, k, C.infuse.leak); }   // 장치가 터져 내 기체에 샘
    if (part === 'weapon' && !bot.st.weaponLost) { bot.st.weaponLost = true; S.events.push({ t: S.time, type: 'broken', who, part }); }
    if (part !== 'weapon' && GUN_PARTS.includes(part) && !bot['lost_' + part]) { bot['lost_' + part] = 1; S.events.push({ t: S.time, type: 'broken', who, part }); }
    if (part === 'head' && bot.b.rangeMul && !bot.lost_head) for (const g of bot.guns) if (g.w.speed > 0 && g.w.kind !== '근접') g.w = { ...g.w, range: g.w.range / bot.b.rangeMul };
    if (part === 'head' || part === 'legs' || part === 'shield') { if (!bot['lost_' + part]) { bot['lost_' + part] = 1; S.events.push({ t: S.time, type: 'broken', who, part }); } }
  }
  if (bot.hp[part] <= 0 && bot.T && !bot['lost_' + part]) {
    if (part === 'ring') { bot.lost_ring = 1; S.events.push({ t: S.time, type: 'ringLost', who }); }
    else if (ARMS.includes(part)) { bot['lost_' + part] = 1; S.events.push({ t: S.time, type: 'armLost', who, arm: part, parts: dropArm(S, bot, part, who) }); } }
  if (bot.hp.body <= 0 && !(bot.b.boss && TITAN && TITAN.down && TITAN.down(S, bot))) bot.dead = true;
  return part;
}
function dropArm(S, bot, arm, who) {   // 팔이 부서지면 그 팔의 무기·방패도 잃음
  const out = [], g = armGun(bot.b, arm); if (g && bot.hp[g] > 0) out.push(g);
  if (bot.b.shield && shSlots(bot.b).includes(ARMS.indexOf(arm)) && bot.hp.shield > 0) { const n = bot.b.shieldN || 1;   // 방패 두 개 중 하나를 든 팔이면 그 몫(최대 내구 ÷ 개수)만 잃음
    if (n > 1 && shAlive(bot) > 0) { bot.hp.shield = Math.max(0, bot.hp.shield - bot.max.shield / n); S.events.push({ t: S.time, type: 'broken', who, part: 'shield', arm, one: 1 }); if (bot.hp.shield <= 0) { bot.lost_shield = 1; bot.stg_shield = 1; } }
    else out.push('shield'); }
  for (const k of out) { bot.hp[k] = 0; if (k === 'weapon') bot.st.weaponLost = true; bot['lost_' + k] = 1; bot['stg_' + k] = 1; S.events.push({ t: S.time, type: 'broken', who, part: k, arm }); }
  return out; }
function armReady(bot) {   // 라운드 시작: 앞 라운드에서 잃은 팔에 무기를 수리하거나 새로 달았으면 팔도 같은 비율로 이어 붙임
  if (!bot.T || !bot.T.arm) return; ARMS.forEach((k, i) => { if (bot.hp[k] > 0) return; const g = armGun(bot.b, k), q = g || (bot.b.shield && shSlots(bot.b).includes(i) ? 'shield' : null); if (q && bot.hp[q] > 0) { bot.hp[k] = bot.max[k] * bot.hp[q] / bot.max[q]; bot['lost_' + k] = bot['stg_' + k] = 0; } }); }
function bodySub(b, a, R) {   // 바디 쪽으로 날아온 탄이 팔·포탑 링에 맞는 몫. 옆에서 쏘면 가까운 팔에 맞음
  const T = b.T; if (!T) return 'body'; const u = R();
  if (T.ring) return u < T.ring.area ? 'ring' : 'body';
  if (!T.arm || u >= T.arm.area) return 'body';
  const rel = wrap(angTo(b, a) - b.hT), side = Math.abs(rel) > Math.PI / 4 && Math.abs(rel) < Math.PI * 3 / 4;
  return side ? (rel > 0 ? 'armR' : 'armL') : u < T.arm.area / 2 ? 'armR' : 'armL'; }
function bigOf(b, w) { return w.speed > 0 ? .55 + .45 * (b.b.bodyArea || 1) : 1; }   // 앞에서 본 바디 크기(로리카 = 1, std.json 앞면적). 기체 앞모습의 약 45%가 바디라 그만큼만 명중에 반영

// 폭발 반경(윤호 2026-12-22): 대구경·미사일 고폭은 터진 자리에서 반경 r 안의 엄폐물과 기체에 피해. r = Z × 작약(kg)^(1/3) (폭약량 세제곱근, BALANCE 31장 작약 값)
// 직격이 아닐 때(빗나감·피함·엄폐물에 맞음) 기체는 거리에 따라 줄어드는 피해를 하체(없으면 바디)에 받음. 엄폐물 뒤에 숨어도 반경 안이면 맞고, 엄폐물도 함께 부서짐
function blastR(w, ak) { const kg = (w.he != null ? w.he : C.blast.he[w.kind]) * (C.ammoHE.on && w.kind === '대구경' && ak ? C.ammoHE[ak] ?? 1 : 1); return kg ? C.blast.Z * Math.cbrt(kg) : 0; }   // ak = 탄 이름: 철갑탄은 작약이 거의 없어 폭압 반경이 작음(C.ammoHE)
function blast(S, a, b, aw, bw, w, ev, x, y, direct, skip) { const AM = S._aim && S[S._aim.who] === a ? S._aim : null; if (AM && w.kind === '대구경' && AM.ammo !== 'he') return;   // 새 조작: 대구경은 고폭탄을 골랐을 때만 터짐
  const r = blastR(w, AM ? '고폭탄' : w.ammoKey || a.b.ammo || '철갑탄'); if (!r) return;
  const RF = onRoof(b) ? b.roof.c : null, bz = RF && !skip && rectGap({ x, y }, RF) < .5 ? b.elev : 0;   // 옥상 위 상대를 노린 탄은 그 옥상에서 터짐
  const B = C.blast, bl = { x: +x.toFixed(2), y: +y.toFixed(2), r: +r.toFixed(2), z: +bz.toFixed(2), covers: [], hit: [] };   // z = 터진 높이(m, 옥상)
  for (const c of S.covers) { if (c.hp <= 0 || c === skip) continue; const ex = Math.max(0, Math.abs(x - c.x) - (c.w || c.r * 2) / 2), ey = Math.max(0, Math.abs(y - c.y) - (c.d || c.r * 2) / 2), dd = Math.hypot(ex, ey);
    if (dd < r) { c.hp = Math.max(0, c.hp - w.dmg * B.cover * (w.coverMul || 1) * (c === RF ? C.roof.bld : 1) * (1 - dd / r)); bl.covers.push(c.id); if (c.hp <= 0) { coverDust(S, c); S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); } } }
  if (r >= 4) addDust(S, x, y, r * C.sensor.dust.blast[0], C.sensor.dust.blast[1]);   // 큰 폭발은 먼지·연기
  if (!direct && !b.dead) { const dd = Math.max(0, Math.hypot(b.x - x, b.y - y, (b.elev || 0) - bz) - (b.rad || C.botR));
    if (dd < r) { const dm = w.dmg * B.k * (1 - dd / r); damagePart(S, b, b.hp.legs > 0 ? 'legs' : 'body', dm, bw, 1); a.st.dealt += dm; bl.hit.push(bw); bl.dmg = Math.round(dm); } }
  ev.blast = bl; }
/* 명중·회피 확률. shoot과 화면 미리 보기(aimHit)가 같은 식을 씀. fb = 먼저 알아본 쪽 첫 발 */
function accOf(a, w, d, fb) {
  const sn = senseOf(a), heatPen = (w.rof >= 1.5 && a.b.legs === '이족' ? (a.recoilHeat || 0) * C.mount.recoilAcc * (a.b.mountOff ?? (a.T && a.T.sway || 0)) : 0);   // 캐터필러는 차체가 무거워, 4족은 네 발로 버텨 반동으로 흔들리지 않음(4족 = 윤호 2026-12-23 "이동 중에도 명중률 페널티 없게")   // 편중 장착 반동: 연사할수록 명중 ↓
  const AN = a.anchor && a.anchor.ph === 'on';
  return (w.acc + brain(a).acc + (fb ? fb.acc : 0) - C.overload.acc * a.ld.r * (AN ? 1 - C.anchor.load : 1) - heatPen) * (AN ? C.anchor.acc * (a.t.ctl > 0 ? C.anchor.ctl.hit : 1) : 1) * (w.kind === '미사일' ? 1 : Math.max(.1, 1 - d / sn.fall)) * (d > sn.det * (a.todT || 1) ? C.sense.out : 1) * headMul(a, 'acc') * (a.t.blind > 0 ? C.v03.blindAcc : 1);
}
function dodgeOf(a, b, w, d, travel) {   // 회피 = 탄이 날아오는 동안 탄 방향의 옆으로 움직인 거리(실제 이동 속도)
  const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1), perp = Math.abs(b.vx * uy - b.vy * ux);
  return Math.min(C.dodgeMax, perp * travel / C.dodgeK * brain(b).dodge * (b.order === '피해라' ? 2 : 1)) * headMul(b, 'dodge') * (w.kind === '미사일' ? C.guideDodge : 1);   // 미사일은 유도: 회피가 일부만 통함
}
function shoot(S, a, b, aw, bw, w, forceMiss, opt) { if (onRoof(a) && w.speed > 0) w = { ...w, range: w.range * C.roof.range };   // 고지대: 사거리 늘어남
  const R = S.R, d = dist(a, b), ammo = C.ammo[w.ammoKey || a.b.ammo] || C.ammo.철갑탄, AM = S._aim && S[S._aim.who] === a ? S._aim : null, sure = AM && AM.grade === 'perfect';
  const TS = typeOf(a.b); if (TS && TS.stealth) a.revealT = S.time + C.stealth.reveal * (todOf(S) && todOf(S).reveal || 1);   // 스텔스: 쏘면 잠깐 드러남
  if (w.speed > 0) a.flashAt = S.time; a.st.shots++; b.st.enemyShots++; if (b.spot === false) spotNow(S, b, a, bw, 'flash');   // 총구 섬광으로 역탐지
  const fb = a.spotFirst && !a.firstShot ? C.spot.first : null; if (a.spotFirst) a.firstShot = true;   // 먼저 알아본 쪽 첫 발
  const ranged = w.speed > 0, travel = ranged ? d / w.speed : 0;
  const ev = { t: S.time, arrive: S.time + travel, type: 'shot', who: aw, kind: w.kind, from: a.x, fromY: a.y, to: b.x };
  const SM = opt && opt.storm; if (SM) { ev.storm = opt.n; a.st.stormShots = (a.st.stormShots || 0) + 1; }
  S.events.push(ev);
  const FO = a.fool; if (FO && FO.n > 0 && S.time < FO.until && !AM && !SM) { FO.n--; a.st.miss++; ev.res = 'decoy'; ev.to = FO.x; ev.toY = FO.y; return; }   // 잔상에 속음: 잔상 자리로 쏨
  if (forceMiss || !sure && R() > (SM || accOf(a, w, d, fb) * bigOf(b, w) * todHit(S, a, b, w))) { a.st.miss++; ev.res = 'miss'; if (ranged) { const o = SM ? (.3 + .7 * Math.sqrt(R())) * C.anchor.storm.spread : (.5 + R()) * C.blast.miss, t = R() * Math.PI * 2, x = b.x + Math.cos(t) * o, y = b.y + Math.sin(t) * o; if (SM) { ev.x = +x.toFixed(2); ev.y = +y.toFixed(2); } blast(S, a, b, aw, bw, w, ev, x, y); } return; }
  if (!ranged && offGround(b) && !reachUp(a, b)) { const c = b.roof.c, cd = w.dmg * C.roof.bash; ev.res = 'cover'; ev.cover = c.id; ev.dmg = ev.coverDmg = cd; ev.wall3 = 1; wallDamage(S, c, cd); return; }   // 옥상에 안 닿는 근접 무기는 건물 벽을 부숨
  if (ranged) {
    const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1), p = dodgeOf(a, b, w, d, travel) * (SM ? C.anchor.storm.dodge : 1);
    if (!sure && R() < p) { a.st.dodged++; b.st.iDodged++; ev.res = 'dodge'; const o = C.blast.miss; blast(S, a, b, aw, bw, w, ev, b.x - uy * o * (R() < .5 ? 1 : -1), b.y + ux * o * (R() < .5 ? 1 : -1)); return; }
  }
  if (ranged && b.b.aps && b.aps && b.aps.n >= 1 && b.aps.left > 0 && b.hp.head > 0 && !(b.t.head > 0) && C.aps.kinds.includes(w.kind) && apsChance(b, d, w.speed).x >= C.aps.minD && Math.abs(wrap(angTo(b, a) - b.hT)) <= C.aps.arc * Math.PI / 180) {   // 능동 방어
    const AP = apsChance(b, d, w.speed), ok = R() < AP.p, k = Math.max(0, 1 - AP.x / (d || 1)); b.aps.n -= 1; b.aps.left -= 1; b.st.aps = (b.st.aps || 0) + 1; if (ok) b.st.apsOk = (b.st.apsOk || 0) + 1;   // 만나는 자리 = 기체에서 x m(너무 가까우면 아예 안 쏨, 충전 아낌)
    S.events.push({ t: S.time, type: 'aps', who: bw, foe: aw, kind: w.kind, ok: ok ? 1 : 0, at: +(S.time + AP.t).toFixed(3), p: +AP.p.toFixed(2), x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, left: b.aps.n, ammo: b.aps.left });
    if (ok) { ev.res = 'intercept'; ev.arrive = S.time + AP.t; return; } }
  if (!ranged && (w.thrust || w.lance) && !sure) { const p = dodgeOf(a, b, w, d, C.thrust.wind) * C.thrust.side; if (R() < p) { a.st.dodged++; b.st.iDodged++; ev.res = 'dodge'; ev.thrust = 1; return; } }   // 찌르기는 옆으로 비키면 빗나감
  const LB = w.lance && a.boost && a.boost.k === 'dash' ? 1 + w.lance * Math.min(1, Math.hypot(a.vx, a.vy) / ((C.boost.melee.legs[a.b.legs] || {}).v || 14)) : 1; if (LB > 1) ev.lance = +LB.toFixed(2);   // 랜스 돌진: 대시 속도만큼 피해·관통·밀어내기 배율
  const HB = w.halberd ? (a.hbT = !a.hbT) ? 'thrust' : 'chop' : null; if (HB) ev.halberd = HB;
  let passMul = 1;
  if (ranged) { const c0 = coverBetween(S, a, b), rb = !c0 && rubbleBetween(S, a, b); if (rb && R() < C.rubble.block) { ev.res = 'cover'; ev.cover = rb.id; ev.rubble = 1; ev.dmg = ev.coverDmg = 0; return; }   // 잔해가 대신 맞음(안 부서짐)
    const c = c0; const CR = S.rule === 'city' ? CITY_RULE[w.kind] || { b: 1, p: 0 } : null;
    const blk = c ? coverBlock(c) : 1;
    if (c && (!CR || ((blk >= 1 || R() < blk) && !(CR.over && R() < CR.over)))) {   // 엄폐물이 대신 맞음(도시: 낮은 엄폐물은 일부만 가리고, 미사일은 절반이 위로 넘어감)
    const cd = w.dmg * (CR ? CR.b : w.kind === '대구경' ? 2 : w.kind === '화학' ? 1.5 : 1) * (a.storm > 0 ? C.anchor.storm.cover : 1); c.hp = Math.max(0, c.hp - cd); ev.cover = c.id; ev.coverDmg = cd;
    if (c.hp <= 0) { coverDust(S, c); S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); }
    { const vx = b.x - a.x, vy = b.y - a.y, L2 = vx * vx + vy * vy || 1, tt = Math.max(0, Math.min(1, ((c.x - a.x) * vx + (c.y - a.y) * vy) / L2));   // 터진 자리 = 쏜 선 위에서 엄폐물에 가장 가까운 점
      blast(S, a, b, aw, bw, w, ev, a.x + vx * tt, a.y + vy * tt, !!(CR && CR.p), c); }
    if (!CR || !CR.p) { ev.res = 'cover'; ev.dmg = cd; b.st.covered = (b.st.covered || 0) + 1; return; }
    passMul = CR.p; ev.through = CR.p; } }   // 도시: 대구경 80%·미사일 35%·화학 25%는 건물을 뚫고 뒤의 로봇에게
  a.st.hits++; b.st.enemyHits++;
  // 맞는 부위 = 전투 화면에서 보이는 면적 비율. 조립 화면이 도트에서 센 값(b.area: 바디·하체·무기·머리·방패)을 그대로 씀
  // 통제 장치(머리) 형태별 피탄 면적 계수 headHitMul(기본 1): 머리 몫만 곱함(TRIAL-v0 15장). 노려 쏠 때도 길이 배율(√)만큼만 머리에 맞고 나머지는 뒤의 바디
  const hm = b.b.headHitMul ?? 1;
  let u = R(), part = 'body'; const area0 = b.b.area || b.L.area, shFront = Math.abs(wrap(angTo(b, a) - b.hT)) <= (b.T && b.T.shieldArc ? b.T.shieldArc * Math.PI / 180 : C.shieldArc), cv = b.b.shieldCov != null ? (shAlive(b) ? (b.wall && !onRoof(a) ? C.anchor.wall.cov : 1 - Math.pow(1 - Math.min(1, b.b.shieldCov), shAlive(b))) : 0) * (w.sweep ? 1 - w.sweep : 1) : null, area = (cv != null ? [...b.L.area.map(v => v * (1 - cv)), cv] : area0).map((v, i) => i === 3 ? v * hm * (C.size.on ? C.size.head : 1) : i === 4 && !shFront ? 0 : i === 1 ? v * (w.sweep ? C.sweepLegs : 1) * (C.size.on ? C.size.legs[b.b.legs] ?? 1 : 1) : v),   // 바디시 횡베기: 방패가 덮는 몫의 sweep만큼 돌아 들어가고 다리를 더 맞힘   // 방패는 몸통 정면 ±60° 안에서 쏜 탄만 막음(기획 2팀 TRIAL-WIDE 4장)
    P5 = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4', 'weapon5', 'weapon6'];
  const sum = area.reduce((x, y) => x + y, 0) || 1; u *= sum;
  for (let i = 0, acc = 0; i < area.length; i++) { acc += area[i]; if (u < acc) { part = P5[i]; break; } }
  if (!AM && part === 'body' && b.T) part = bodySub(b, a, R);
  if (AM) part = AM.part === 'body' || b.hp[AM.part] > 0 ? AM.part : 'body';
  if (AM && cv > 0 && shFront && !ammo.tandem && (part !== 'legs' || C.shield.aimLegs) && R() < cv) part = 'shield';   // 골라 쏜 탄도 정면이면 방패가 덮는 몫만큼 방패에 맞음(2026-12-24). 하체는 aimLegs 0이면 방패 밑으로 들어감   // 새 조작: 고른 부위(이미 부서졌으면 바디)
  const smart = !AM && R() < brain(a).smart;
  if (smart) {   // 좋은 머리: 약해진 칸·고장 직전 부위·방패 없는 곳을 골라 노림
    let best = null, bs = -1;
    for (const k of ['body', 'legs', 'head', ...b.guns.map(g => g.part)]) { if (k !== 'body' && b.hp[k] <= 0) continue; if (b.b.shield === k && b.hp.shield > 0) continue;
      const zc = Math.max(...b.zone[k].map(z => z.c)), g = b.weakUsed[k] ? 0 : b.gauge[k] / (b.max[k] * C.weakRatio);
      const sc = zc * 2 + g + (k === 'head' ? .3 : 0) + (b.armor[k] < 30 ? .2 : 0); if (sc > bs) { bs = sc; best = k; } }
    part = best || part;
    if (part === 'head' && hm < 1 && R() > Math.sqrt(hm)) part = 'body';   // 작은 머리는 노려도 그만큼 빗나가 뒤의 바디에 맞음
    // 화학 무기를 든 좋은 머리는 상대 머리를 먼저 고장 내려 함(그다음 주무기로 마무리)
    if (w.kind === '화학' && b.hp.head > 0 && b.t.head <= 0) part = 'head';
  }
  // v0.3: 명령(무기 노려·다리 끊어)이 머리 칩(무기 먼저·하체 먼저)보다 앞섬
  if (!AM) { const gp = (b.guns.find(g => b.hp[g.part] > 0) || {}).part, legsOK = b.hp.legs > 0;
    const want = a.order === '무기 노려' && R() < C.v03.aimOrder ? gp : a.order === '다리 끊어' && R() < C.v03.aimOrder ? (legsOK ? 'legs' : null)
      : a.chip === '무기' && R() < C.v03.chip.aim ? gp : a.chip === '하체' && R() < C.v03.chip.aim ? (legsOK ? 'legs' : null) : null;
    if (want) { part = want; ev.aimed = 1; }
    if (a.counterAim && b.chance && b.t.chance > 0 && !b.chance.used && R() < C.v03.aimOrder) { part = b.chance.part; ev.aimed = 1; } }
  if (!b.b.area && part === 'weapon' && b.guns.length > 1 && !ev.aimed) part = b.guns[Math.floor(R() * b.guns.length)].part;
  if (GUN_PARTS.includes(part) && b.hp[part] == null) part = 'body';
  if (part === 'shield' && !(b.b.shield && b.hp.shield > 0)) part = b.zone[b.b.shield] ? b.b.shield : 'body';   // 방패가 부서진 뒤: 가리던 부위(자유 배치 'free'는 바디)에 맞음
  if (b.b.body == null && part === 'body') part = 'head';
  if (part === 'legs' && ranged && onRoof(b) && eyeH(a) < b.elev + 2) { const c = b.roof.c, cd = w.dmg * (w.kind === '대구경' ? 1.5 : w.kind === '미사일' ? 1.2 : .5) * C.roof.wall; ev.res = 'cover'; ev.cover = c.id; ev.dmg = ev.coverDmg = cd; ev.wall3 = 1; ev.part = part; b.st.covered = (b.st.covered || 0) + 1; wallDamage(S, c, cd); return; }   // 아래에서 쏘면 외벽과 난간이 다리를 가림. 대신 건물이 상함
  let cell = Math.floor(R() * C.zones);
  if (smart && part !== 'shield') { const Z = b.zone[part]; cell = Z.indexOf(Z.reduce((m, z) => z.c > m.c ? z : m, Z[cell])); }
  ev.cell = cell; ev.smart = smart;
  const side = sideOf(b, a, part), SD = C.side[side]; ev.side = side; if (side !== '정면') { a.st.flank = (a.st.flank || 0) + 1; b.st.flanked = (b.st.flanked || 0) + 1; }
  ev.part = pubPart(b, part); if (ev.part !== part) ev.sub = part;
  let dmg = w.dmg * (w.kind === '근접' ? 1 : ammo.dmg);
  if (w.kind === '소구경') dmg *= d <= w.range ? 1 - .4 * d / w.range : .3;
  dmg *= passMul;
  if (a.chip === '돌격' && d < 8) dmg *= C.v03.chip.rushDmg;
  if (MATCHUP[w.kind] === b.w.kind) dmg *= 1.15;   // 상성(config 밸런스.상성): 근접>대구경>화학>소구경>근접, 미사일>소구경
  if (w.kind === '소구경' && part !== 'body') dmg *= 1.25;   // 소구경 약점_피해배율
  if (w.kind === '근접' && a.t.slowAtk > 0) dmg *= 1;
  if (w.kind === '근접') { dmg *= LB; const pm = HB === 'chop' ? C.halberd.part : w.partMul || 1; if (pm !== 1 && (part === 'legs' || GUN_PARTS.includes(part))) { dmg *= pm; ev.partMul = pm; } }   // 도끼·할버드 내려치기: 팔·다리·무기를 더 크게 부숨
  // 방패가 가린 부위면 방패가 먼저 받음(정면)
  const covered = !ammo.tandem && (b.b.area ? part === 'shield' : (b.b.shield && b.hp.shield > 0 && part === b.b.shield));   // 이중관통탄두는 방패를 뚫음
  if (covered) {
    const ak = b.baseArmor.shield > 0 ? Math.max(0, b.armor.shield) / b.baseArmor.shield : 1;   // 방패 장갑이 녹은 만큼 막는 비율이 줄어듦(부식액)
    const sd = w.shieldMul ? dmg * w.shieldMul : dmg * (1 - (b.b.shieldCut ?? C.shield.cut) * ak) * (w.kind === '근접' ? 1 : ammo.breaker);
    if (w.kind === '화학') chemShield(S, a, b, bw, w, AM, ev); if (w.shieldMul) { stagger(S, b, bw, '둔기 강타'); }
    const SP = C.shield.pen; if (SP > 0 && ranged && w.pen && w.kind !== '화학') { let pn = (w.pen[0] + (w.pen[1] - w.pen[0]) * Math.min(1, d / w.range)) * ammo.pen * (fb ? fb.pen : 1); if (ammo.near) pn *= ammo.near[0] + (ammo.near[1] - ammo.near[0]) * Math.min(1, d / w.range);
      if (pn >= Math.max(0, b.armor.shield)) { const th = dmg * SP; ev.shieldPen = Math.round(pn); ev.through = Math.round(th); damagePart(S, b, b.hp.body > 0 ? 'body' : 'legs', th, bw, 1, cell); a.st.dealt += th; } }   // 방패 관통(시험, C.shield.pen 0=꺼짐): 방패 장갑을 뚫은 탄은 피해 × pen이 뒤 몸통으로
    if (C.shield.knock > 0 && ranged && !(S.time < (b.knockImm ?? -9))) shieldKnock(S, a, b, aw, bw, dmg * C.shield.knock, ev);
    damagePart(S, b, 'shield', sd, bw, 0, cell); a.st.blockedByEnemy++; b.st.iBlocked++; ev.res = 'block'; ev.part = 'shield'; ev.dmg = sd; if (b.wall) ev.wall = 1; if (w.ram) shove(S, a, b, aw, bw, LB > 1 ? { ...w, ram: w.ram * LB } : w); if (w.melt) meltArmor(S, b, 'shield', w, ev); infHit(S, b, bw, w, d, ev); return;
  }
  let gaugeMul = 1;
  if (AM) { const r = aimEffect(S, a, b, bw, w, AM, part, cell, d, ev); dmg *= r.mul; gaugeMul = r.gauge; }
  else if (w.kind === '화학') {
    gaugeMul = part === 'head' ? w.headGauge : 1;
    // 속성(부품 이름 무기만 elem이 있음): 부식=장갑 약화(예전 그대로), 화염=3초 불(바디 초당 2%, 발사 -20%), 빙결=1.5초 느려짐(이동 -40%), 전기=머리 게이지 배율만
    if (!w.elem || w.elem === '부식') {
      const gi = Math.round(w.grade * 2) - 1, pct = C.corrode.pct[gi], n = C.corrode.cells[gi], Z = b.zone[part];
      for (let k = 0; k < n; k++) { const zz = Z[(cell + k) % C.zones]; zz.c = Math.max(zz.c, pct); zz.t = ammo.perm ? Infinity : C.corrode.hold; }
      b.corr = Math.min(w.stack * w.stackMax, (b.corr || 0) + w.stack);
    } else if (w.elem === '화염') b.t.burn = 3; else if (w.elem === '빙결') b.t.ice = 1.5;
    ev.res = 'chem';
  } else {
    const isAP = w.kind !== '근접' && ammo.angle;
    let pen = (w.pen[0] + (w.pen[1] - w.pen[0]) * Math.min(1, d / w.range)) * (fb ? fb.pen : 1);
    if (w.kind !== '근접') pen *= ammo.pen; else pen *= LB * (HB === 'thrust' ? C.halberd.pen : 1);
    if (ammo.near) pen *= ammo.near[0] + (ammo.near[1] - ammo.near[0]) * Math.min(1, d / w.range);
    let mult = 1, ric = false;
    if (b.t.wall > 0 && side === '정면') { ric = true; ev.wall = 1; }
    else if (isAP && C.ang.on) { const A = C.ang, th = A.maxDeg * Math.pow(R(), A.skew), rk = ammo.ric || 1, t0 = A.ricFrom * rk, t1 = Math.min(85, A.ricTo * rk);
      ev.ang = Math.round(th); mult = 1 / Math.cos(th * Math.PI / 180); ric = th > t0 && R() < Math.min(1, (th - t0) / (t1 - t0)); }
    else if (isAP) { const r = R(); mult = r < C.angle[0][0] ? 1 : r < C.angle[0][0] + C.angle[1][0] ? C.angle[1][1] : 0; ric = mult === 0; }
    const eff = b.armor[part] * SD.armor * (1 - b.zone[part][cell].c) * (mult || 1);
    if (!ric && pen >= eff) { a.st.pens++; b.st.enemyPens++; gaugeMul = 1 + C.penGauge; ev.res = 'pen';
      if (ammo.splash) { ev.splash = []; for (const k of ['body', 'legs', 'head', ...b.guns.map(g => g.part)].filter(k => k !== part && b.hp[k] > 0).slice(0, 2)) { damagePart(S, b, k, dmg * ammo.splash, bw, 1, cell); ev.splash.push(k); } } }
    else if (ric) { dmg *= C.ang.ricDmg; a.st.bounces++; ev.res = 'bounce'; ev.ric = true; }
    else { const base = w.kind === '근접' ? C.ammo.철갑탄.fail : ammo.fail, part = Math.pow(Math.min(1, pen / eff), C.partialPen); dmg *= Math.max(base, part); a.st.bounces++; ev.res = 'bounce'; }
    if (w.kind !== '근접' && (part === 'legs' || GUN_PARTS.includes(part))) dmg *= ammo.breaker;   // 무기는 모든 칸(전엔 첫 무기만, 12-25 고침)
  }
  const CH = b.chance && b.t.chance > 0 && !b.chance.used && b.chance.part === part ? C.v03.chance : null;
  if (CH) { b.chance.used = true; dmg *= CH.dmg; gaugeMul *= CH.gauge; ev.chance = 1; S._chanceHit = true; }
  const nW = S.events.length;
  { const q = damagePart(S, b, part, dmg, bw, gaugeMul * SD.gauge * (a.b.headGauge || 1), cell); ev.part = pubPart(b, q); if (ev.part !== q) ev.sub = q; else delete ev.sub; } ev.dmg = dmg; a.st.dealt += dmg; if (!ev.blast) blast(S, a, b, aw, bw, w, ev, b.x, b.y, true);   // headGauge: 정찰 헤드의 약점 포착(약점 게이지가 더 빨리 참)
  if (AM && ev.fx) S.events.push({ t: S.time, type: 'ammoFx', who: bw, part: pubPart(b, part), sub: ev.sub, ammo: AM.ammo, fx: ev.fx, dur: ev.fxDur || 0, val: ev.fxVal || 0, aim: AM.id, r: ev.blast ? ev.blast.r : undefined, crit: ev.crit || undefined });
  if (b.b.coreSensor && part === 'body' && ev.res === 'pen' && side === '정면' && b.hp.head > 0) damagePart(S, b, 'head', dmg * b.b.coreSensor, bw, 1, cell);   // 내장형 바이저: 바디 정면이 뚫리면 안쪽 센서도 상함
  if (CH) { S._chanceHit = false; a.st.chanceHits = (a.st.chanceHits || 0) + 1;
    if (!S.events.slice(nW).some(e => e.type === 'weak' && e.chance)) S.events.push({ t: S.time, type: 'weak', who: bw, part, txt: '약점 명중', chance: true, dmg });
    if (!b.dead) { const was = b.t.stag > 0; b.t.stag = Math.max(b.t.stag, C.v03.stag + CH.stag); if (!was) S.events.push({ t: S.time, type: 'stagger', who: bw, why: '약점 명중' }); } }
  if (w.kind === '대구경' && ev.res === 'pen') stagger(S, b, bw, '대구경 직격'); if (w.shieldMul && ev.res === 'pen') stagger(S, b, bw, '둔기 강타'); if (w.ram) shove(S, a, b, aw, bw, LB > 1 ? { ...w, ram: w.ram * LB } : w); if (w.melt) meltArmor(S, b, part, w, ev);
  infHit(S, b, bw, w, d, ev);
  if (w.kind === '대구경') {   // 넉백: 무거울수록 덜 밀림. 벽(돔 가장자리)에 막힘
    const mass = b.ld.tot + C.knock.legMass[b.b.legs], push = C.knock.k * dmg / mass * (C.knockRes[b.b.legs] || 1) * (b.anchor ? C.anchor.shove : 1), ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1);
    if (!offGround(b)) b.x = Math.max(1, Math.min(C.arena - 1, b.x + ux * push)); if (!offGround(b)) b.y = Math.max(1, Math.min(S.water ? S.water + .5 : C.depth - 1, b.y + (S.water && b.y > 6 ? uy * push + push * .3 : uy * push))); ev.push = push; if (b.rad) solveCovers(S, b);
    if (S.water && b.y > S.water && !b.dead) { for (const k in b.hp) b.hp[k] = 0; b.dead = true; ev.drown = true; S.events.push({ t: S.time, type: 'drown', who: bw }); } }
}

/* 속성 장치 */
const infPen = w => w.inf && w.inf.length ? C.infuse.pen ** w.inf.length : 1;
function infHit(S, b, bw, w, d, ev) {   // 준 피해만큼 게이지를 채움. 튕기거나 방패에 막힌 탄도 제 피해의 bounce만큼은 묻고, 닿은 탄마다 coat가 더 묻음
  if (!w.inf || !w.inf.length || b.dead) return; const I = C.infuse, full = w.dmg * (w.kind === '소구경' ? (d <= w.range ? 1 - .4 * d / w.range : .3) : 1);
  const amt = (/^(bounce|block)$/.test(ev.res) ? Math.max(ev.dmg || 0, full * I.bounce) : ev.dmg || 0) / w.inf.length + (/^(miss|dodge)$/.test(ev.res) ? 0 : I.coat / w.inf.length);
  for (const k of w.inf) { if (b.t[k === 'fire' ? 'burn' : k === 'cold' ? 'cold' : k === 'emp' ? 'mute' : ''] > 0) continue;   // 걸려 있는 동안은 안 참
    b.inf[k] += amt; if (b.inf[k] >= b.infCap) { b.inf[k] = 0; infPop(S, b, bw, k, 1, ev); } } }
function infPop(S, b, bw, k, mul, ev) {   // 터짐: 부식 = 장갑 녹음, 화염 = 불, 전기 = 사격 방해, 빙결 = 둔화. 맞는 속성 장갑이면 네 값 모두 armor만큼 줄어듦
  const I = C.infuse, P = I[k], res = b.b.elArmor === k ? 1 : 0, m = mul * (res ? 1 - I.armor : 1); let dur = (P.dur || 0) * m, val = 0;
  if (k === 'acid') for (const q of ['body', 'legs', 'shield']) { const cut = Math.min(Math.max(0, b.armor[q] || 0), P.mm * m); b.armor[q] -= cut; if (q === 'body') val = Math.round(cut); }
  else if (k === 'fire') b.t.burn = Math.max(b.t.burn || 0, dur);
  else if (k === 'cold') { dur = P.dur * mul; b.t.cold = dur; b.coldK = 1 - (1 - P.spd) * (res ? 1 - I.armor : 1); val = Math.round((1 - b.coldK) * 100); if (!res) b.boost = null; }
  else { b.t.mute = dur; for (const g of b.guns) if (g.w.kind !== '근접') g.jam = Math.max(g.jam, dur); if (b.guns.some(g => g.w.kind === '근접')) b.t.slowAtk = Math.max(b.t.slowAtk || 0, dur); if (b.tt && !b.tt.act) b.tt.next += dur; }   // 보스의 예고 공격은 그만큼 늦어짐
  b.st.inf = b.st.inf || {}; b.st.inf[k] = (b.st.inf[k] || 0) + 1; if (b.st.infT == null) b.st.infT = S.time;
  S.events.push({ t: S.time, type: 'infuse', who: bw, k, dur: +dur.toFixed(2), val, res, leak: ev ? 0 : 1, arrive: ev && ev.arrive || S.time, part: ev && ev.part || 'weapon' }); }
// 유압 브레이커: 맞은 기체를 쾅 밀어냄. 무거울수록 덜 밀리고, 친 쪽도 되받은 힘만큼 뒤로 밀림. 돌진·자폭 돌진은 끊김. 옥상이나 벽에 있는 기체는 안 밀림
function shove(S, a, b, aw, bw, w) { const V = C.shove, d = dist(a, b) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, far = q => w.ram / (q.ld.tot + C.knock.legMass[q.b.legs]) * (C.knockRes[q.b.legs] || 1) * (q.anchor ? C.anchor.shove : 1);   // 앵커 록이면 지지대로 버팀
  const go = (q, len, sg) => { if (q.dead || offGround(q) || len < .05) return 0; q.boost = null; q.shove = { t: -V.wait, len, ux: ux * sg, uy: uy * sg }; return len; };
  const len = go(b, far(b), 1), back = go(a, far(a) * V.grip, -1);
  if (len) { if (b.pat.ph === 'act' && b.pat.kind === 'rush') { b.pat.hit = true; b.pat.t = Math.min(b.pat.t, .05); }
    if (b.boom) { b.boom.trip = Math.max(b.boom.trip || 0, V.trip); S.events.push({ t: S.time, type: 'boomTrip', who: bw, cut: false, dur: V.trip }); } }
  a.st.shove = (a.st.shove || 0) + 1; S.events.push({ t: S.time, type: 'shove', who: bw, by: aw, len: +len.toFixed(2), back: +back.toFixed(2), dur: V.t }); }
function shieldKnock(S, a, b, aw, bw, ram, ev) {   // 방패로 받은 충격: 막은 쪽만 뒤로 밀림(쏜 쪽은 그대로). 무게·하체·앵커 록은 shove와 같은 식
  if (b.dead || offGround(b)) return; const V = C.shove, d = dist(a, b) || 1, len = ram / (b.ld.tot + C.knock.legMass[b.b.legs]) * (C.knockRes[b.b.legs] || 1) * (b.anchor ? C.anchor.shove : 1); if (len < .05) return;
  b.knockImm = S.time + C.shield.knockImm; b.boost = null; b.shove = { t: 0, len, ux: (b.x - a.x) / d, uy: (b.y - a.y) / d }; if (b.pat.ph === 'act' && b.pat.kind === 'rush') { b.pat.hit = true; b.pat.t = Math.min(b.pat.t, .05); }
  ev.knock = +len.toFixed(2); S.events.push({ t: S.time, type: 'shove', who: bw, by: aw, len: +len.toFixed(2), back: 0, dur: V.t, shield: 1 }); }
function shoveStep(S, a, dt) { const V = C.shove, s = a.shove, at = t => { const u = Math.max(0, Math.min(1, t / V.t)); return s.len * u * (2 - u); }, m = at(s.t + dt) - at(s.t); s.t += dt;   // 처음에 빠르고 점점 멈춤
  a.vx = s.ux * m / dt; a.vy = s.uy * m / dt; a.moving = false; a.x = Math.max(1, Math.min(C.arena - 1, a.x + s.ux * m)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + s.uy * m)); const px = a.x, py = a.y; if (a.rad) solveCovers(S, a); if (s.crash && MK()) MELEE.crash(S, a, s, px, py);
  if (s.t >= V.t) { a.shove = null; a.vx = a.vy = 0; } }

// 자폭 돌진: 무기를 다 잃었을 때만, 경기당 한 번. 피해 = 내 바디 남은 내구도 × dmgK(최소 min), 다른 부위마다 그 shock배 충격. 반경 r 밖이면(시간 초과로 그 자리에서 터짐) 피해 없음
function rushOut(a, b) {   // 몰아치기(C.rush): 붙은 근접 기체는 까닭이 있을 때만 물러남. 내 바디가 low 아래, 또는 상대 근접이 내 것보다 더 세게 침
  if (a.hp.body < a.max.body * C.rush.low) return true; const md = q => Math.max(0, ...q.guns.filter(g => q.hp[g.part] > 0 && g.w.kind === '근접' && !ramOnly(g.w)).map(g => g.w.dmg * g.w.rof)); return md(b) > md(a) * C.rush.foe; }
function fastOn() { if (C.fast.on) return; C.fast.on = 1; const F = C.fast.dash; for (const k of ['이족', '4족']) { const m = C.boost.melee.legs[k], d = C.boost.dodge[k]; m.v *= F.v; m.cd *= F.cd; d.v *= F.v; } }   // 두 번 불러도 한 번만
function selfDestruct(S, who) { const a = S[who]; if (!a || a.dead || a.boom || a.boomUsed || armed(a) || TITAN && C.titan && C.titan.on && a.b.tall) return false;
  a.boomUsed = true; a.boom = { t: 0 }; S.events.push({ t: S.time, type: 'boomStart', who }); return true; }
function armed(a) { return a.guns.some(g => a.hp[g.part] > 0); }
function boomHit(S, a, b, aw, bw) { const B = C.boom, hi = offGround(b) && !reachUp(a, b), d = meleeGap(a, b), reach = minGap(a, b) + B.r;
  const dm = Math.max(B.min, a.hp.body * B.dmgK), ev = { t: S.time, type: 'boom', who: aw, x: a.x, y: a.y, r: reach, dmg: 0, hit: [] };
  if (hi && d <= reach) wallDamage(S, b.roof.c, b.roof.c.max);   // 벽에 붙어 터지면 건물이 통째로 무너짐
  if (d <= reach && !b.dead) { const k = (hi ? .5 : 1) * (d <= minGap(a, b) + B.reach ? 1 : 1 - (d - minGap(a, b) - B.reach) / Math.max(.1, B.r - B.reach));
    damagePart(S, b, 'body', dm * k, bw, 1.5, 1); for (const p in b.hp) if (p !== 'body' && b.hp[p] > 0) damagePart(S, b, p, dm * k * B.shock, bw, 1);
    ev.dmg = Math.round(dm * k); ev.hit.push(bw); a.st.dealt += dm * k; stagger(S, b, bw, '자폭 충격'); }
  for (const p in a.hp) a.hp[p] = 0; a.dead = true; a.boom = null; if (b.dead) { S.boomWin = aw; ev.mutual = true; } S.events.push(ev); }   // 함께 부서지면 자폭한 쪽 승리(2026-12-22 개발 1·4팀 질문, 기획 1팀 결정)
// 선호 거리: 무기 사거리 × 계열별 비율(원거리 무기는 멀리서). 무기를 여럿 달면 가장 먼 무기를 따름(감사 2번, 2026-12-22. 예전엔 가장 짧은 쪽)
function prefOf(w) { const k = C.engage[w.kind]; return k == null ? w.pref : w.range * k; }
function aimBody(a, toE, br, dt) {   // 유형별 조준 회전. 인간형은 허리가 하체 기준 ±waist까지만 비틀리고(뒤로는 못 돎), 포탑형은 360도 돌지만 회전이 느리고 링이 다치면 더 느려짐
  const T = a.T; let v = T.turn * br.turn * Math.PI / 180; if (T.ring) v *= a.t.ring > 0 ? 0 : a.hp.ring <= 0 ? T.ring.broken : 1;
  if (!T.waist) a.hT = turnTo(a.hT, toE, v * dt);
  else { const lim = T.waist * Math.PI / 180, cl = x => Math.max(-lim, Math.min(lim, x)), rel = cl(wrap(a.hT - a.hL)), goal = cl(wrap(toE - a.hL)); a.hT = a.hL + rel + Math.max(-v * dt, Math.min(v * dt, goal - rel)); }
  a.turretYaw = wrap(a.hT - a.hL); }
let SEA = null;   // sea-vars.js가 채움(setSea): 밀물에 잠긴 만큼 느려짐, 바다 안개 가림. S.sea가 없으면 아무 일도 없음
let TAC = null;   // tactics.js가 읽히면 채워짐(setTactics)
/* 직접 조종(윤호 2026-12-25 "이동키는 wsad", "자동이랑 수동 버튼"): 화면이 drive(S, 'A', 입력)를 부르면 그 기체는 이동을 스스로 정하지 않음. null이면 다시 자동.
   입력 { x, y 가는 쪽(경기장 좌표, 길이 1까지), dash 대시·회피 누름, act 하체 특기 누름(이족 도약·4족 점프와 옥상·캐터필러 앵커 록), aim {x,y} 직접 조준 자리(없으면 자동 조준), lock 상대를 겨눔, fire 쏘는 중 }
   속도·대시·쉬는 시간·끼임 판정은 자동과 같은 값. dash·act는 C.drive.keep초 동안 기억했다가 쓸 수 있을 때 한 번 씀. S.drive가 없으면 계산과 난수 순서가 예전과 같음 */
function drive(S, who, o) { S.drive = S.drive || {}; const p = S.drive[who]; if (!o) { S.drive[who] = null; return true; } const x = +o.x || 0, y = +o.y || 0, n = Math.max(1, Math.hypot(x, y)), K = C.drive.keep;
  S.drive[who] = { x: x / n, y: y / n, dashT: o.dash ? S.time + K : p ? p.dashT : 0, actT: o.act ? S.time + K : p ? p.actT : 0, aim: o.aim ? { x: +o.aim.x, y: +o.aim.y } : null, lock: !!o.lock, fire: !!o.fire }; return true; }
function stepBot(S, a, b, aw, bw, dt) {
  const DV = S.drive && S.drive[aw] || null;
  if (a.dead) return;
  for (const k in a.t) if (a.t[k] > 0) a.t[k] = Math.max(0, a.t[k] - dt);
  if (a.t.head > 0) a.st.headStunT += dt;
  if (a.t.burn > 0 && a.hp.body > 1) a.hp.body = Math.max(1, a.hp.body - a.max.body * .02 * dt);
  for (const k in a.zone) for (const z of a.zone[k]) { if (z.hit > 0) z.hit -= dt; if (z.t > 0) z.t -= dt; else if (z.c > 0) z.c = Math.max(0, z.c - C.corrode.regen * dt); }
  if (a.orderT > 0) { a.orderT -= dt; if (a.orderT <= 0) a.order = null; }
  // v0.3: 궁극기 게이지, 상대 패턴 예고(내 머리가 알아챈 때), 내 패턴 진행
  if (S.ultOn && !a.ultUsed) a.ultG = Math.min(100, (a.ultG || 0) + C.v03.ultFill * dt);
  if (a.fore && !a.fore.shown && S.time >= a.fore.at) { a.fore.shown = true; if (a.fore.ok) S.events.push({ t: S.time, type: 'forecast', who: aw, foe: a.fore.foe, kind: a.fore.kind, txt: a.fore.txt, counter: a.fore.counter, until: a.fore.until, act: a.fore.act, lead: +Math.max(0, a.fore.act - S.time).toFixed(3), win: a.fore.win, part: chancePart(b, a.fore.kind) }); else if (a.fore.blind) S.events.push({ t: S.time, type: 'blindFore', who: aw, until: a.fore.until }); }   // 화면: "센서 파손 — 분석 불가"
  if (a.fore && S.time > a.fore.until) a.fore = null;
  if (a.chance && a.t.chance <= 0) a.chance = null;
  if (MK() && MELEE.step(S, a, aw, dt)) return;   // 근접 기술을 쓰는 동안(melee-skill.js)
  const SEN = C.sensor.mode === 'sensor' && a.spotT != null; todStep(S, a, b);
  { const TT = typeOf(a.b); if (TT && TT.stealth) { const h = S.time > (a.revealT ?? -9); if (a.hid !== h) { a.hid = h; S.events.push({ t: S.time, type: 'stealth', who: aw, on: h ? 1 : 0 }); } } }   // 스텔스 몸: 숨음(on 1)·드러남(on 0)
  if (SEN) { const see = canSee(S, a, b);
    if (a.spot === false) { a.seeT = see ? (a.seeT || 0) + dt : 0; if (a.seeT >= a.spotT) spotNow(S, a, b, aw, 'sensor'); }
    else if (see) { a.lostT = 0; a.last = { x: b.x, y: b.y }; }
    else if ((a.lostT = (a.lostT || 0) + dt) > C.sensor.lose && !(S.time - (a.hitAt ?? -9) < C.sensor.lose) && !(a.aim && a.aim.T.length) && !(S.aimNext && a === S.A)) { a.spot = false; a.seeT = 0; a.lostT = 0; a.last = { x: b.x, y: b.y }; a.cruise = false; S.events.push({ t: S.time, type: 'lost', who: aw, foe: bw, x: +b.x.toFixed(1), y: +b.y.toFixed(1) }); } }   // 약점 원이 떠 있거나 맛보기 원을 부르는 동안은 조준 중이라 안 놓침
  else if (a.spot === false && S.time >= a.spotT) spotNow(S, a, b, aw, 'radar');
  const TON = !!(C.tactic.on && TAC && a.spotT != null && (SEN || a.spot !== false) && !a.b.tall && !(S.drive && S.drive[aw]) && (!TAC.only || TAC.only === aw));   // only = 재기 도구가 한쪽만 켤 때
  if (SEN && a.spot === false) b = TON ? TAC.ghost(S, a, b) : ghostOf(S, a, b);   // 못 본 상대: 마지막 본 자리(없으면 가운데 쪽 수색 지점)를 향해 움직임
  const TN = TITAN && C.titan && C.titan.on ? TITAN : null, big = !!(TN && (a.b.tall || a.b.boss));   // 보스의 사냥·예고 공격(boss-ai.js)
  if (big && TN.act(S, a, S[bw], aw, bw, dt)) return;
  if (a.spot !== false && !(big && a.tt.act)) patStep(S, a, b, aw, bw, dt);   // 알아보기 전엔 예비 동작·돌진 없음
  const wall = roofStep(S, a, b, aw, bw, dt); if (wall === true) return;   // 4족 벽 타기·추락. 'wall' = 네 다리로 벽에 매달린 동안(팔의 가벼운 무기는 쏨)
  if (a.shove) { shoveStep(S, a, dt); return; }   // 유압 브레이커에 밀려 미끄러지는 동안: 못 움직이고 못 쏨
  if (a.t.stag > 0) { a.vx = a.vy = 0; a.moving = false; return; }   // 경직: 못 움직이고 못 쏨
  const d = dist(a, b), alive = a.guns.filter(g => a.hp[g.part] > 0), w = alive.length ? alive[0].w : C.weapons.박치기, br = brain(a);
  const pk = a.pat.ph === 'act' ? a.pat.kind : null, pT = a.pat.t;
  let pref = (alive.length ? (C.engageLong ? Math.max : Math.min)(...(alive.some(g => !ramOnly(g.w)) ? alive.filter(g => !ramOnly(g.w)) : alive).map(g => prefOf(g.w))) : 1) ; const MW = alive.some(g => chaseW(g.w)) || alive.length > 0 && alive.every(g => ramOnly(g.w)); if (MW && alive.some(g => g.w.kind !== '근접')) pref = Math.min(pref, C.engage.meleeIn); pref = pref * (MW ? 1 : a.chip === '카이팅' ? C.v03.chip.kite : a.chip === '돌격' ? C.v03.chip.rush : 1) * (a.b.prefMul || 1);
  if (a.hp.head <= 0) pref = Math.min(pref, senseOf(a).det * .9);   // 관제 모듈이 부서지면 보이는 거리 안으로 다가감
  if (S.time > C.move.stall && (S.time - (S.lastHurt ?? 0) > C.move.stall || (S.hurtAcc || 0) < C.move.stallSum)) pref = Math.min(pref, C.move.stallPref);   // 오래 안 다치거나, 최근 피해가 아주 적으면(느린 소모전) 다가감
  if (a.cruise && (d <= pref * C.spot.near || a.st.shots > 0 || (S.lastHurt ?? 0) > 0)) a.cruise = false;   // 순항은 첫 교전 거리에 닿거나 누가 쏘거나 맞으면 끝   // 한동안(stall초) 아무도 안 다치면(다리 부서져 멀리 떨어진 채 등) 서로 다가감(개발 1팀 2탄 점검: 피해 없는 시간 최대 47초)
  if (a.boom) {   // 자폭 돌진(무기를 다 잃은 기체, 경기당 한 번): 최고 속도로 상대에게 곧장 달려가 닿으면 폭발. 내 기체는 파괴
    const B = C.boom, toE = angTo(a, b), lp = a.boom.legs ?? a.hp.legs; a.boom.legs = a.hp.legs;   // 저지: 돌진 중 다리를 맞히면 넘어짐(한 번에 다리 최대 내구의 trip.hit 이상 → trip.dur초), 다리가 끊기면 trip.cut초 넘어졌다가 legless 속도로 기어옴
    if (lp > 0 && a.hp.legs < lp && (a.hp.legs <= 0 || lp - a.hp.legs >= a.max.legs * B.trip.hit)) { const cut = a.hp.legs <= 0, dur = cut ? B.trip.cut : B.trip.dur; a.boom.trip = Math.max(a.boom.trip || 0, dur); S.events.push({ t: S.time, type: 'boomTrip', who: aw, cut, dur }); }
    if (a.boom.trip > 0) { a.boom.trip = Math.max(0, a.boom.trip - dt); a.vx *= .85; a.vy *= .85; a.x = Math.max(1, Math.min(C.arena - 1, a.x + a.vx * dt)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + a.vy * dt)); if (a.rad) solveCovers(S, a); a.moving = false; return; }   // 넘어져 미끄러지는 동안(시간은 안 셈)
    const v = B.v * (a.hp.legs > 0 ? 1 : B.legless); a.hL = a.hT = toE; a.vx = Math.cos(toE) * v; a.vy = Math.sin(toE) * v; a.moving = true; a.boom.t += dt;
    a.x = Math.max(1, Math.min(C.arena - 1, a.x + a.vx * dt)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + a.vy * dt)); if (a.rad) solveCovers(S, a);
    if (meleeGap(a, b) < minGap(a, b) + B.reach || a.boom.t > B.maxT) boomHit(S, a, b, aw, bw);
    return; }
  if (pk === 'rush') {   // 근접 돌진: 상대에게 직선으로. 닿으면 근접 피해 2배(카운터당하면 빗나감)
    const toE = angTo(a, b); a.hL = a.hT = toE; a.vx = Math.cos(toE) * C.v03.pat.rushV; a.vy = Math.sin(toE) * C.v03.pat.rushV; a.moving = true;
    a.x = Math.max(1, Math.min(C.arena - 1, a.x + a.vx * dt)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + a.vy * dt));
    { const md = minGap(a, b), nd = dist(a, b); if (nd < md && !offGround(b)) { a.x = Math.max(1, Math.min(C.arena - 1, a.x - Math.cos(toE) * (md - nd))); a.y = Math.max(1, Math.min(C.depth - 1, a.y - Math.sin(toE) * (md - nd))); } }   // 돌진도 상대 몸을 뚫고 들어가지 않게
    if (a.pat.mk && MK()) MELEE.plow(S, a); if (a.rad) solveCovers(S, a);
    if (!a.pat.hit && meleeGap(a, b) < Math.max(2.2, minGap(a, b) + .8)) { a.pat.hit = true; a.pat.t = Math.min(a.pat.t, .15);
      const ev = { t: S.time, arrive: S.time, type: 'shot', who: aw, kind: '근접', from: a.x, fromY: a.y, to: b.x, rush: 1, gun: (alive.find(g => g.w.kind === '근접') || {}).part }; S.events.push(ev);   // gun: 내려칠 근접 무기 팔(개발 1팀)
      if (offGround(b) && !reachUp(a, b)) { const mw = (alive.find(g => g.w.kind === '근접') || { w: C.weapons.박치기 }).w, cd = mw.dmg * C.v03.pat.rushDmg * C.roof.bash; ev.res = 'cover'; ev.cover = b.roof.c.id; ev.dmg = ev.coverDmg = cd; ev.wall3 = 1; wallDamage(S, b.roof.c, cd); }   // 옥상 위 상대: 벽을 들이받음
      else if (a.pat.countered) { ev.res = 'dodge'; a.st.dodged++; b.st.iDodged++; }
      else { const mw = (alive.find(g => g.w.kind === '근접') || { w }).w, dm = (mw.kind === '근접' ? mw.dmg : C.weapons.박치기.dmg * 2) * C.v03.pat.rushDmg; ev.res = 'pen'; { const q = a.pat.part && (b.hp[a.pat.part] > 0) ? a.pat.part : 'body'; let tm = 1; if (C.aim.smash.trait && a.pat.smash) { const pm = mw.partMul || (mw.halberd ? C.halberd.part : 1); if (pm !== 1 && (q === 'legs' || GUN_PARTS.includes(q))) { tm *= pm; ev.partMul = pm; } if (mw.melt) meltArmor(S, b, q, mw, ev); ev.trait = 1; } else if (mw.melt && mw.meltRush) meltArmor(S, b, q, mw, ev);   // 근접 약점 강타에 무기 특성
        const got = damagePart(S, b, q, dm * tm * (a.pat.mul || 1) * (a.pat.smash ? C.aim.smash.dmg : 1), bw, 1.5, 1); ev.part = pubPart(b, got); if (ev.part !== got) ev.sub = got; } a.st.smash = (a.st.smash || 0) + 1; ev.dmg = dm * (a.pat.mul || 1); a.st.dealt += ev.dmg; if (a.pat.mk && MK()) MELEE.dashHit(S, a, ev); stagger(S, b, bw, '돌진 충돌'); if (mw.ram && !(a.pat.mk && MK() && MELEE.keepNear(mw))) shove(S, a, b, aw, bw, mw); } }
    return; }
  if (a.ultCharge > 0) { a.ultCharge -= dt; a.vx = a.vy = 0; a.moving = false; a.hT = turnTo(a.hT, angTo(a, b), Math.PI * dt); if (a.ultCharge <= 0) ultHit(S, aw); return; }   // 조준 포격: 1.5초 동안 서서 조준
  const legMul = a.hp.legs <= 0 ? (a.b.legs === '이족' ? C.move.bipedDrag : C.v03.legBroken) : 1, stop = a.t.leg > 0 ? 0 : 1;   // 이족 완파 = 다리를 끌며 느리게(윤호 2026-12-22 결정, 예전 0)
  const rbm = S.rubble && !offGround(a) && !(a.elev > 0) && rubbleAt(S, a.x, a.y) ? C.rubble.move[a.b.legs] ?? 1 : 1; a.inRubble = rbm < 1;   // 잔해 위
  const bm = ((a.T && a.T.move) || C.bodyMove[a.b.body] || 1) * (SEA && S.sea ? SEA.move(S, a) : 1), spd = a.L.spd * bm * rbm * (1 - a.ld.spdCut) * legMul * stop * (a.t.bodyDown > 0 ? .7 : 1) * (a.t.ice > 0 ? .6 : 1) * (a.t.cold > 0 ? a.coldK : 1) * (a.t.stick > 0 ? C.aim.phys.chem.slow.spd : 1) * (a.t.joint > 0 ? C.mskill.sword.deep.slow : 1) * (pk === 'gap' || pk === 'mag' ? C.move.patSlow : 1) * (a.t.recoil > 0 ? C.recoilSlow : 1) * (a.spot === false ? C.spot.wary : a.cruise ? C.spot.cruise : a.roof && a.roof.ph === 'go' ? C.roof.sprint : 1);
  const toE = angTo(a, b), away = toE + Math.PI;
  // 어디로 갈지(목표 지점) 고르기
  let gx = b.x - Math.cos(toE) * pref, gy = b.y - Math.sin(toE) * pref, mode = '거리';
  const meleeMe = MW || !alive.length, allReload = alive.length && alive.every(g => ramOnly(g.w) ? alive.length > 1 : g.reloadT > 0);
  const losing = a.hp.body / a.max.body < .4 && b.hp.body / b.max.body > a.hp.body / a.max.body + .15;
  const retreat = pk === 'burst' && pT < C.v03.pat.retreat;
  if (a.order === '붙어라') { pref = 1.5; gx = b.x; gy = b.y; mode = '붙기'; }
  else if (a.order === '벌려라' || retreat) { gx = a.x + Math.cos(away) * 20; gy = a.y + Math.sin(away) * 20; mode = '벌리기'; }
  else if (a.order === '돌아라' || (br.smart >= .3 && a.L.turn > b.L.turn && !meleeMe && !losing)) {   // 상대 옆·뒤로 돌아 들어감
    const r = Math.max(pref, 4), back = b.hT + Math.PI, s = wrap(angTo(b, a) - back) > 0 ? 1 : -1;
    const tgt = back + s * Math.max(0, Math.abs(wrap(angTo(b, a) - back)) - .5);
    gx = b.x + Math.cos(tgt) * r; gy = b.y + Math.sin(tgt) * r; mode = '돌기'; }
  else if (br.auto && !meleeMe && !a.b.tall && (losing || (allReload && d < 12))) {   // 도주: 느린 기체는 벽을 등지고(배수의 진), 빠른 기체는 엄폐물 뒤로
    if (a.L.turn < 120) { const walls = [[1, a.y], [C.arena - 1, a.y], [a.x, 1], [a.x, C.depth - 1]].sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y));
      gx = walls[0][0]; gy = walls[0][1]; mode = '벽 등지기'; }
    else { const cs = S.covers.filter(c => c.hp > 0).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
      if (cs) { const ca = Math.atan2(cs.y - b.y, cs.x - b.x), ux = Math.cos(ca), uy = Math.sin(ca);
        const rr = cs.w ? Math.min(cs.w / 2 / Math.max(1e-3, Math.abs(ux)), cs.d / 2 / Math.max(1e-3, Math.abs(uy))) : cs.r;   // 상자는 상대 반대쪽 면 바로 뒤
        gx = cs.x + ux * (rr + 1.2); gy = cs.y + uy * (rr + 1.2); mode = '엄폐'; }
      else { gx = a.x + Math.cos(away) * 10; gy = a.y + Math.sin(away) * 10; mode = '도주'; } } }
  // 서울 도심: 긴급 회피 명령·재장전·내 재장전 틈·밀릴 때는 가까운 엄폐물 뒤(상대 쪽에서 선이 막히는 자리)로 들어감
  if ((S.map === 'city' || S.map === 'seoul' || (S.hasBlock ??= S.covers.some(c => c.w && c.block >= 1))) && !meleeMe && !a.b.tall && !(S.aimNext && a === S.A) && a.order !== '붙어라' && (a.order === '피해라' || pk === 'gap' || allReload || losing)) { const hp = hideSpot(S, a, b); if (hp) { gx = hp[0]; gy = hp[1]; mode = '엄폐'; a.corner = hp[2] || 0; if (a.corner) a.zdir = a.corner; } }   // 넓은 맵도 건물(완전히 막는 엄폐물)이 있으면 숨음
  let tg = null; if (TON && !a.order && !a.roof && !a.anchor && !pk && !a.boom) { const rg = alive.filter(g => g.w.speed > 0); tg = TAC.goal(S, a, b, { aw, pref, mode, long: rg.some(g => g.w.kind === '대구경' || g.w.kind === '미사일'), maxR: rg.length ? Math.max(...rg.map(g => g.w.range)) : 0 });
    if (tg && tg.std) { tg = null; if (mode !== '돌기' && !meleeMe) { gx = b.x - Math.cos(toE) * pref; gy = b.y - Math.sin(toE) * pref; mode = '거리'; } }   // 싸우기로 했으면 원래 거리 두고 돌기
    if (tg) { gx = tg.x; gy = tg.y; mode = tg.mode; if (mode === '엄폐') { a.corner = tg.corner || 0; if (a.corner) a.zdir = a.corner; } } }   // 상식적인 움직임(tactics.js)
  // 엄폐 되풀이: 숨기 → 옆으로 나와 쏘기 → 다시 숨기. 한자리에 오래 서 있지 않음(감사 지시 1번)
  if (mode === '엄폐') { const M = C.move;
    if (a.peekT > 0) { a.peekT -= dt; const pa = toE + Math.PI / 2 * a.zdir; gx += Math.cos(pa) * M.peekOut; gy += Math.sin(pa) * M.peekOut; mode = '엄폐 사격';
      if (Math.hypot(gx - a.x, gy - a.y) < .8) a.peekT = Math.min(a.peekT, M.peekStay); }
    else { const pa = toE + Math.PI / 2; const sw = Math.sin(S.time * M.swayW + (a.dir > 0 ? 0 : 1.7)) * M.sway; gx += Math.cos(pa) * sw; gy += Math.sin(pa) * sw; }   // 숨은 동안에도 엄폐물 뒤에서 좌우로 자리를 바꿈
    if (!(a.peekT > 0)) a.hideAll = (a.hideAll || 0) + dt;   // 숨을 자리에 못 닿아도(상대가 움직여 자리가 바뀜·다리 파손) hideMax초 지나면 나와 쏨(개발 4팀 2탄 점검)
    if (!(a.peekT > 0) && (Math.hypot(gx - a.x, gy - a.y) < 1.2 + M.sway || a.hideAll > M.hideMax)) { a.hideT = (a.hideT || 0) + dt; if (a.hideT > M.hide || a.hideAll > M.hideMax) { a.hideAll = 0; a.hideT = 0; a.peekT = M.peek; if (!a.corner && S.R() < .5) a.zdir *= -1; } } }
  else { a.hideT = 0; a.peekT = 0; a.hideAll = 0; }
  if (a.roof && a.roof.ph === 'go') { gx = a.roof.hx + a.roof.nx * a.roof.r; gy = a.roof.hy + a.roof.ny * a.roof.r; mode = '등반'; a.peekT = a.hideT = 0; }
  if (onRoof(a)) mode = '옥상'; if (wall) mode = '등반'; if (DV && mode !== '옥상' && mode !== '등반') { mode = '직접'; a.peekT = a.hideT = a.hideAll = 0; }
  { const AC = C.anchor, rg = alive.filter(g => !chaseW(g.w) && !ramOnly(g.w) && g.w.kind !== '근접'), maxR = rg.length ? Math.max(...rg.map(g => g.w.range)) : 0, an = a.anchor;   // 앵커 록(캐터필러)
    if (a.anchorCD > 0) a.anchorCD -= dt; if (a.storm > 0) { a.storm -= dt; if (a.storm <= 0) S.events.push({ t: S.time, type: 'stormEnd', who: aw }); }
    const off = why => { a.anchor = { ph: 'off', t: AC.off, dur: AC.off, hull: an.hull }; if (an.ring) S.events.push({ t: S.time, type: 'anchorCtl', who: aw, id: an.ring.id, grade: 'miss' }); S.events.push({ t: S.time, type: 'anchor', who: aw, ph: 'off', dur: AC.off, why }); };
    if (!an) { if (!big && !a.ttFlee && a.b.legs === '캐터필러' && (!DV || S.time < DV.actT) && a.hp.legs > 0 && !MW && rg.length && !a.boom && !(a.anchorCD > 0) && !a.roof && !(a.t.stag > 0) && (DV || a.spot !== false && (mode === '거리' || mode === '돌기') && (!TON || TAC.anchorOk(S, a)) && d >= AC.near && d <= maxR && !coverBetween(S, a, b))) { if (DV) DV.actT = 0;
        a.anchor = { ph: 'set', t: AC.set, dur: AC.set, hull: a.hL, next: AC.ctl.first, los: 0 }; a.boost = null; S.events.push({ t: S.time, type: 'anchor', who: aw, ph: 'set', dur: AC.set }); } }
    else if (an.ph === 'set') { an.t -= dt; if (a.hp.legs <= 0 || a.t.stag > 0) off('break'); else if (DV && S.time < DV.actT) { DV.actT = 0; off('hand'); } else if (an.t <= 0) { an.ph = 'on'; an.t = 0; S.events.push({ t: S.time, type: 'anchor', who: aw, ph: 'on' }); } }
    else if (an.ph === 'on') { an.t += dt; an.los = coverBetween(S, a, b) ? an.los + dt : 0;
      const flank = Math.abs(wrap(toE - an.hull)) * 180 / Math.PI > AC.flank;
      const ANCTL = () => { const K = AC.ctl; if (an.ring) { if (S.time > an.ring.act + K.good) { S.events.push({ t: S.time, type: 'anchorCtl', who: aw, id: an.ring.id, grade: 'miss' }); an.ring = null; an.next = K.every; } }
        else if ((an.next -= dt) <= 0) { const id = (S.ringId = (S.ringId || 0) + 1), act = +(S.time + K.lead).toFixed(3); an.ring = { id, act }; S.events.push({ t: S.time, type: 'anchorRing', who: aw, id, act, until: +(act + K.good).toFixed(3) });
          if (!(S.anchorUI && S.anchorUI[aw])) { const md = S.aimMode && S.aimMode[aw], P = md === 'perfect' || md === 'perfany' ? K.hand.perfect : md === 'good' || md === 'any' || md === 'weapon' ? K.hand.good : md === 'off' ? [0, 0] : K.ai[a.b.headGrade || 3] || K.ai[3], u = S.R();
            an.auto = u < P[0] ? 'perfect' : u < P[0] + P[1] ? 'good' : 'miss'; } }
        if (an.ring && an.auto && S.time >= an.ring.act) { anchorGrade(S, a, aw, an.auto); an.auto = null; } };
      const UNSEEN = () => { if (a.spot !== false) return ANCTL(); if (an.ring) { S.events.push({ t: S.time, type: 'anchorCtl', who: aw, id: an.ring.id, grade: 'miss' }); an.ring = null; an.auto = null; } an.next = Math.max(an.next ?? 0, AC.ctl.first); };   // 못 찾은 상대에게는 사격 통제 원이 안 뜨고 쌓이지 않음
      const why = TON ? TAC.anchorStay(S, a, b, { aw, d, maxR, los: an.los <= 0 }) : null;   // 상식적인 움직임: 뚜렷한 까닭이 있을 때만 풂
      if (a.hp.legs <= 0 || a.t.stag > 0) off('break'); else if (a.ttFlee && !DV) off('danger'); else if (DV && S.time < DV.actT) { DV.actT = 0; off('hand'); } else if (TON && why) off(why); else if (TON && !rg.length) off('far'); else if (TON) UNSEEN(); else if (!DV && d < AC.near) off('near'); else if (!DV && flank) off('flank'); else if (!DV && an.los > AC.losT) off('los'); else if (!rg.length || !DV && d > maxR * AC.out) off('far');
      else UNSEEN(); }
    else if (an.ph === 'off') { an.t -= dt; if (an.t <= 0) { a.anchor = null; a.anchorCD = AC.cool; S.events.push({ t: S.time, type: 'anchor', who: aw, ph: 'free' }); } }
    if (a.anchor && a.anchor.ph === 'on') { const rd = rg.filter(g => (!g.w.mag || g.ammo > 0) && !(g.reloadT > 0)).length; if (rd !== a.anchor.ready) { a.anchor.ready = rd; S.events.push({ t: S.time, type: 'anchorReady', who: aw, ready: rd, total: rg.length }); } }   // 기준 그림의 "6/6 준비": 박힌 동안 장전된 원거리 무기 수가 바뀔 때마다
    if (a.b.aps) { const P = a.aps || (a.aps = { n: a.b.apsN ?? C.aps.charges, t: 0, left: C.aps.ammo }); if (P.n < Math.min(a.b.apsN ?? C.aps.charges, P.left) && a.hp.head > 0) { P.t += dt; if (P.t >= C.aps.recharge) { P.t = 0; P.n += 1; S.events.push({ t: S.time, type: 'apsReady', who: aw, left: P.n }); } } }   // 능동 방어 충전(모듈이 살아 있어야)
    const wl = !!(a.anchor && a.anchor.ph === 'on' && shAlive(a) >= 2); if (wl !== !!a.wall) { a.wall = wl; S.events.push({ t: S.time, type: 'wall', who: aw, on: wl ? 1 : 0, hp: Math.round(a.hp.shield), max: Math.round(a.max.shield) }); } }   // 방패 벽: 박힌 동안 방패 두 개를 앞에 맞물림
  a.mode = mode;
  if (wall) a.boost = null; else if (onRoof(a)) roofWalk(S, a, b, dt, spd, DV); else {
  gx = Math.max(1, Math.min(C.arena - 1, gx)); gy = Math.max(1, Math.min(C.depth - 1, gy));
  // 속도 = 목표 쪽 + 옆걸음(회피)
  let vx = 0, vy = 0; const gd = Math.hypot(gx - a.x, gy - a.y), tracked = a.b.legs === '캐터필러';
  if (gd > .6) { const sl = mode === '거리' ? Math.min(1, gd / C.move.ease) : 1; vx = (gx - a.x) / gd * spd * sl; vy = (gy - a.y) / gd * spd * sl; }   // 목표 거리 근처에선 앞뒤로 덜컥거리지 않게 부드럽게 줄임
  if (mode === '거리' || mode === '돌기' || a.order === '피해라') {
    const st = a.L.strafe * bm * (1 - a.ld.spdCut) * legMul * stop * (a.t.stick > 0 ? C.aim.phys.chem.slow.spd : 1) * (a.t.cold > 0 ? a.coldK : 1) * (a.order === '피해라' ? 2 : 1), pa = toE + Math.PI / 2 * a.zdir;
    vx += Math.cos(pa) * st; vy += Math.sin(pa) * st; }   // 점착액은 옆걸음도 묶음(전엔 옆걸음이 점착을 안 받아 이족·4족이 거의 그대로 다님)
  // 목표 거리에 닿아도 서지 않음: 모자란 속도만큼 상대 둘레를 도는 방향(원)으로 채움. 숨은 동안·붙기·돌진은 빼고
  // 상대 몸에 닿아 있으면 안쪽으로 미는 힘은 버림(맞닿아 밀기만 하면 제자리). 남은 속도는 아래에서 옆으로 도는 데 씀
  const touch = d < minGap(a, b) + .6;
  if (touch) { const ux = Math.cos(toE), uy = Math.sin(toE), dot = vx * ux + vy * uy; if (dot > 0) { vx -= dot * ux; vy -= dot * uy; } }
  if (mode !== '엄폐' && !tg && mode !== '등반' && (mode !== '붙기' || touch) && spd > 0) { const M = C.move, want = spd * (tracked ? M.orbitT : M.orbit), cur = Math.hypot(vx, vy);
    if (cur < want) { const pa = toE + Math.PI / 2 * a.zdir, add = Math.sqrt(Math.max(0, want * want - cur * cur));
      // 도는 원을 그리면서 거리도 바로잡음: 멀면 안쪽, 가까우면 바깥쪽으로 살짝 기울임
      const rk = touch ? -.3 : Math.max(-.5, Math.min(.5, (d - pref) / 4));
      vx += (Math.cos(pa) * Math.sqrt(1 - rk * rk) + Math.cos(toE) * rk) * add; vy += (Math.sin(pa) * Math.sqrt(1 - rk * rk) + Math.sin(toE) * rk) * add; } }
  { const pa = toE + Math.PI / 2 * a.zdir, ex = a.x + Math.cos(pa) * 2.5, ey = a.y + Math.sin(pa) * 2.5;   // 벽·끝에 닿을 쪽이면, 그리고 가끔 도는 방향을 바꿈(캐터필러는 덜 자주)
    if (a.flipCD > 0) a.flipCD -= dt;   // 바로 다시 뒤집어 제자리에서 떨지 않게 잠깐 기다림
    else if (ey < 1.2 || ey > C.depth - 1.2 || ex < 1.2 || ex > C.arena - 1.2 || a.blockT > C.move.block || S.R() < dt * (tracked ? C.move.flipT : C.move.flip)) { a.zdir *= -1; a.flipCD = C.move.flipCD; a.blockT = 0; } }
  if (DV) { const v = spd * Math.hypot(1, a.L.strafe / a.L.spd); vx = mode === '직접' ? DV.x * v : vx; vy = mode === '직접' ? DV.y * v : vy; a.blockT = 0; a.detourT = 0; }   // 직접 조종: 자동이 정한 속도 대신 누른 쪽으로. 빠르기 = 자동이 다가가며 옆걸음칠 때의 속도(앞 속도와 옆걸음의 합)
  if (TN && !DV) { const v = big ? TN.walk(S, a, S[bw], aw, dt) : b.b.tall || b.b.boss ? TN.evade(S, a, S[bw], aw, dt, spd) : null; if (v) { vx = v[0]; vy = v[1]; a.blockT = 0; a.detourT = 0; } }   // 보스는 쫓아가고, 상대는 예고를 보고 피함
  if (S.supZ && !DV && !big && !a.ttFlee) { const v = supEvade(S, a, aw, spd); if (v) { vx = v[0]; vy = v[1]; a.blockT = 0; a.detourT = 0; } }   // 지원 탄막 밖으로
  // 이족 부스터(윤호 2026-12-22 지시문): 대시 = 큰 탄이 올 때 옆으로, 거리가 많이 어긋나면 앞뒤로. 도약 = 낮은 엄폐물에 막히면 넘어감. 화면은 bot.boost와 boost·land 이벤트를 읽음
  const LM = C.legsMove[a.b.legs] || {};
  if (a.boostCD > 0) a.boostCD -= dt;
  const MB = MW && a.hp.legs > 0 && alive.some(g => chaseW(g.w)) ? C.boost.melee : null, reach = MB ? Math.max(...alive.filter(g => chaseW(g.w)).map(g => g.w.range)) + minGap(a, b) : 0;   // 근접 부스터
  if (MB) { if (d <= reach + MB.gap) a.mClose = (a.mClose || 0) + dt; else if (!a.mOut) a.mClose = 0; }
  const DG = C.boost.dodge[a.b.legs], J4 = C.jump4.on && a.b.legs === '4족' && !a.roof ? C.jump4 : null;
  if (!a.boost && !a.anchor && !(a.ttHold && !a.ttDash && !DV) && (LM.dash || MB || DG || J4) && a.hp.legs > 0 && !(a.t.stick > 0) && !(a.boostCD > 0) && spd > 0) {
    const ug = b.guns.find(g => b.hp[g.part] > 0 && g.w.kind !== '근접' && g.ammo > 0 && !(g.reloadT > 0) && g.cd <= dt * 2 && d <= g.w.range * 2.2);
    let k = null, dx = 0, dy = 0;
    if (DV) { const go = DV.x || DV.y, n = Math.hypot(DV.x, DV.y) || 1, pa = toE + Math.PI / 2 * a.zdir;   // 방향 없이 누르면 상대 옆으로
      if (S.time < DV.dashT && (LM.dash || MB || DG)) { DV.dashT = 0; k = 'dash'; a.dodgeDash = 1; } else if (S.time < DV.actT && (LM.hop || J4)) { DV.actT = 0; k = 'hop'; }
      if (k) { dx = go ? DV.x / n : Math.cos(pa); dy = go ? DV.y / n : Math.sin(pa); } }
    else if (a.ttDash) { k = 'dash'; dx = a.ttDash.dx; dy = a.ttDash.dy; a.ttDash = null; a.dodgeDash = 1; }
    else if (big && a.b.tall) { /* 큰 보스는 대시하지 않음 */ }
    else if (ug && (!TON || a.spot !== false && !coverBetween(S, a, b)) && S.R() < Math.min(1, (MB ? MB.read : DG ? DG.read : C.boost.read) * (a.b.booster ? C.booster.read : 1)) * brain(a).dodge) { let zd = a.zdir; if (TON && tg && gd > 2) { const c = Math.cos(toE + Math.PI / 2) * (gx - a.x) + Math.sin(toE + Math.PI / 2) * (gy - a.y); if (Math.abs(c) > 1) zd = c > 0 ? 1 : -1; } const pa = toE + (MB && !a.mOut ? MB.fwd : Math.PI / 2) * zd; k = 'dash'; dx = Math.cos(pa); dy = Math.sin(pa); a.dodgeDash = 1; }   // 근접 기체는 앞쪽 비스듬히 흘리며 붙음. 상식적인 움직임(TON): 안 보이는 상대에게는 안 피하고, 피할 때는 가던 쪽으로
    else if (MB && !a.mOut && (C.rush.on ? rushOut(a, b) : a.mClose >= MB.stay || a.mHit)) { a.mOut = true; a.mHit = 0; a.mClose = 0; const pa = away + (S.R() - .5) * .9; k = 'dash'; dx = Math.cos(pa); dy = Math.sin(pa); }   // 치고 빠지기
    else if (MB && a.mOut) { a.mOut = false; a.mClose = 0; if (d > reach + MB.gap) { k = 'dash'; dx = Math.cos(toE); dy = Math.sin(toE); } }   // 쉬는 시간이 끝나면 다시 붙음
    else if (MB && d > reach + MB.gap) { k = 'dash'; const pa = tg && gd > 1 ? Math.atan2(gy - a.y, gx - a.x) : toE; dx = Math.cos(pa); dy = Math.sin(pa); }
    else if (LM.dash && tg && tg.dash && !MB && gd > 5) { k = 'dash'; dx = (gx - a.x) / gd; dy = (gy - a.y) / gd; }   // 숨거나 돌아갈 때 그 길로 대시
    else if (LM.dash && mode === '거리' && Math.abs(d - pref) > C.boost.gap) { const s1 = d > pref ? 1 : -1; k = 'dash'; dx = Math.cos(toE) * s1; dy = Math.sin(toE) * s1; }
    else if (J4 && J4.open && S.time - (a.hitAt ?? -9) < 1 && (vx || vy) && !coverBetween(S, a, b)) { const n = Math.hypot(vx, vy); k = 'hop'; dx = vx / n; dy = vy / n; }   // 4족 점프: 트인 곳에서 맞기 시작하면 가던 쪽으로 뛰어 건넘
    else if (a.blockT >= C.move.blockWin && (LM.hop || J4)) { const n = Math.hypot(vx, vy) || 1, c = S.covers.find(c => c.hp > 0 && (c.tall || 9) <= (J4 ? J4.over : C.boost.hopOver) && Math.hypot(c.x - a.x, c.y - a.y) < (c.r || 2) + (a.rad || C.botR) + 2.5);
      if (c) { k = 'hop'; dx = vx / n; dy = vy / n; a.blockT = 0; } }
    if (k) { const dg = a.dodgeDash ? 1 : 0, B = k === 'dash' && MB ? (MB.legs[a.b.legs] || C.boost.dash) : k === 'dash' && dg && DG ? DG : k === 'hop' && J4 ? J4 : C.boost[k]; a.dodgeDash = 0; const BX = a.b.booster ? C.booster : null; a.boost = { k, t: 0, dur: B.dur, dx, dy, h: 0, v: B.v * (BX ? BX.v : 1), ...(BX ? { booster: 1 } : {}), ...(k === 'hop' && J4 ? { hh: J4.h, jump: 1 } : {}), ...(MB ? { melee: 1 } : {}), ...(dg ? { dodge: 1 } : {}) }; a.boostCD = B.cd * (BX ? BX.cd : 1) * (C.rush.on && MB && k === 'dash' ? C.rush.cd : 1); if (dg) decoyOf(S, a, b, aw, bw); S.events.push({ t: S.time, type: 'boost', who: aw, k, dur: B.dur, dx: +dx.toFixed(3), dy: +dy.toFixed(3), v: a.boost.v, ...(BX ? { booster: 1 } : {}), legs: a.b.legs, ...(k === 'hop' && J4 ? { jump: 1, h: J4.h } : {}), ...(MB ? { melee: 1, out: a.mOut ? 1 : 0 } : {}), ...(dg ? { dodge: 1 } : {}) }); } }
  if (a.boost) { const B = a.boost, P = B.v ? B : C.boost[B.k]; B.t += dt; vx = B.dx * P.v; vy = B.dy * P.v; B.h = B.k === 'hop' ? 4 * (B.hh || P.h) * (B.t / B.dur) * (1 - B.t / B.dur) : 0;
    if (B.t >= B.dur) { if (B.k === 'hop') S.events.push({ t: S.time, type: 'land', who: aw }); a.boost = null; } }
  // 엄폐물 모서리에 끼었으면(막힌 시간이 쌓이면) 잠깐 옆으로 비켜 돌아감
  if (a.blockT >= C.move.blockWin && !(a.detourT > 0)) { a.detourT = C.move.detour; a.detourS = S.R() < .5 ? 1 : -1; a.blockT = 0; }
  if (a.detourT > 0) { a.detourT -= dt; const r = C.move.detourA * a.detourS, c = Math.cos(r), sn = Math.sin(r), m = Math.max(Math.hypot(vx, vy), spd * .8), n = Math.hypot(vx, vy) || 1;
    const ux = vx / n, uy = vy / n; vx = (ux * c - uy * sn) * m; vy = (ux * sn + uy * c) * m; }
  // 하체는 움직이는 방향으로 돌고(하체 회전 속도), 캐터필러는 돌아가는 동안 느림
  const vm = Math.hypot(vx, vy);
  if (vm > .2) { const va = Math.atan2(vy, vx);
    // 캐터필러는 옆걸음 대신 차체를 가는 방향으로 돌려 호를 그림. 뒤쪽이 더 가까우면 후진(조금 느림). 포탑(몸통)은 따로 상대를 겨눔
    const ao = Math.abs(wrap(va - a.hL)), want = tracked && (a.rev ? ao > Math.PI * .4 : ao > Math.PI * .6);
    if (want !== !!a.rev) { a.revT = (a.revT || 0) + dt; if (a.revT > C.move.revHold) { a.rev = want; a.revT = 0; } } else a.revT = 0;   // 전진·후진은 잠깐 이어질 때만 바꿈(앞뒤로 떨지 않게)
    const rev = tracked && !!a.rev; const hd = rev ? va + Math.PI : va;
    const crab = (a.b.legs === '4족' || a.b.legs === '이족' && tg && tg.face) && a.hp.legs > 0;   // 4족 게걸음: 정면을 상대에게 고정한 채 어느 쪽으로든 감(윤호 2026-12-23). 캐터필러는 도는 동안 옆이 드러남
    a.hL = turnTo(a.hL, crab ? toE : hd, a.L.turn * Math.PI / 180 * dt);
    const off = crab ? 0 : Math.abs(wrap(hd - a.hL));
    if (tracked) { // 캐터필러: 차체가 향한 쪽(후진이면 뒤쪽)으로만 달리며 도는 동안 호를 그림. 많이 틀어져 있으면 그만큼 느림
      const k = Math.max(C.move.arcMin, Math.cos(off)) * (rev ? C.move.reverse : 1), m = Math.hypot(vx, vy) * k, ha = a.hL + (rev ? Math.PI : 0);
      vx = Math.cos(ha) * m; vy = Math.sin(ha) * m; }
    else { const k = Math.max(.6, Math.cos(off / 2)); vx *= k; vy *= k; } }
  // 경기장 끝 벽을 향하는 성분은 버리고 같은 빠르기로 벽을 따라 미끄러짐(벽에 대고 밀며 서 있지 않게)
  { const m0 = Math.hypot(vx, vy); if (m0 > .2) { if ((a.x < 1.6 && vx < 0) || (a.x > C.arena - 1.6 && vx > 0)) vx = 0; if ((a.y < 1.6 && vy < 0) || (a.y > C.depth - 1.6 && vy > 0)) vy = 0;
    const m1 = Math.hypot(vx, vy); if (m1 > .05 && m1 < m0) { vx *= m0 / m1; vy *= m0 / m1; } } }
  if (a.anchor) { vx = 0; vy = 0; a.boost = null; a.hL = a.anchor.hull; }   // 앵커 록: 차체는 박힌 채, 상체만 돎
  // 몸통은 하체와 따로 상대를 향해 돔(바디 무게·머리 통제에 따라). 도망치면서 뒤로 쏠 수 있음
  const toA = DV && DV.aim && !DV.lock ? angTo(a, DV.aim) : seenAng(a, b);   // 못 찾은 상대는 몸통도 마지막 본 자리 쪽으로만(건물 너머로 따라 돌지 않음)
  if (DV && DV.aim && a.T && a.T.waist && vm <= .2 && !a.boost && !a.anchor && a.hp.legs > 0 && Math.abs(wrap(toA - a.hL)) > a.T.waist * .6 * Math.PI / 180) a.hL = turnTo(a.hL, toA, a.L.turn * Math.PI / 180 * dt);   // 직접 조준: 서 있을 때 허리가 많이 비틀리면 발을 디뎌 하체도 돌아섬(뒤를 겨눠도 허리 한계에 안 걸림)
  if (a.T) aimBody(a, toA, br, dt); else a.hT = turnTo(a.hT, toA, (C.torsoTurn[a.b.body] || 140) * br.turn * Math.PI / 180 * dt);
  a.vx = vx; a.vy = vy; const ox0 = a.x, oy0 = a.y;
  a.x = Math.max(1, Math.min(C.arena - 1, a.x + vx * dt)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + vy * dt));
  const md = minGap(a, b), nd = dist(a, b); if (nd < md && !offGround(b)) { a.x = Math.max(1, Math.min(C.arena - 1, a.x - Math.cos(toE) * (md - nd))); a.y = Math.max(1, Math.min(C.depth - 1, a.y - Math.sin(toE) * (md - nd))); }
    if (!(a.boost && a.boost.k === 'hop')) solveCovers(S, a); else if (DV) solveCovers(S, a, J4 ? J4.over : C.boost.hopOver);   // 도약 중엔 낮은 엄폐물 위를 넘어감. 상대와 떨어지기 뒤에 엄폐물 밀어내기(순서가 반대면 상대에게 밀려 차·건물 안으로 다시 들어갔음)
  { const qx = a.x, qy = a.y; // 엄폐물 면에 막혔으면 밀려난 방향(면의 법선)과 직각으로, 못 간 만큼 면을 따라 미끄러짐
    const nx = qx - (ox0 + vx * dt), ny = qy - (oy0 + vy * dt), nn = Math.hypot(nx, ny);
    if (nn > 1e-3 && vm > .2 && !a.boost && !DV) { let tx = -ny / nn, ty = nx / nn; if (tx * vx + ty * vy < 0) { tx = -tx; ty = -ty; } const left = Math.min(nn, vm * dt);
      a.x = Math.max(1, Math.min(C.arena - 1, a.x + tx * left)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + ty * left)); solveCovers(S, a); } }
  // 엄폐물·상대에 막혀 제자리 걸음이면 막힌 시간을 셈 → 다음 걸음에 도는 방향을 바꿈
  // (한 걸음씩 보면 모서리에서 앞뒤로 떨며 움직인 것처럼 보이므로 0.5초 동안 실제로 옮겨 간 거리로 봄)
  const an = a.anc || (a.anc = { x: a.x, y: a.y, t: 0, e: 0 }); an.t += dt; an.e += vm * dt;
  if (an.t >= C.move.blockWin) { const moved = Math.hypot(a.x - an.x, a.y - an.y);
    a.blockT = an.e > .4 && moved < an.e * C.move.blockR ? (a.blockT || 0) + an.t : 0; a.anc = { x: a.x, y: a.y, t: 0, e: 0 }; }
  a.moving = vm > .3; }
  if (onRoof(a)) a.hL = turnTo(a.hL, toE, a.L.turn * Math.PI / 180 * dt);
  const strafe = Math.hypot(a.vx, a.vy);   // (옥상이면 roofWalk가 정한 속도)
  if (a.ld.self > 0 && (a.moving || strafe > 0) && a.hp.legs > 0) { const sd = a.max.legs * a.ld.self * dt * (a.moving ? 1 : .5); a.hp.legs = Math.max(0, a.hp.legs - sd); a.st.selfDmg += sd; }
  // 무기마다 자기 탄창·재장전으로 따로 쏨. 무기가 다 부서지면 박치기
  const list = alive.length ? alive : [a.punch || (a.punch = { w: C.weapons.박치기, part: 'weapon', ammo: 0, reloadT: 0, cd: .5, jam: 0 })];
  // 머리 등급 = 사격 통제: 한꺼번에 쏠 수 있는 무기 수(1성 1개, 3성 2개, 5성 4개). 나머지는 앞 무기가 재장전할 때 번갈아 쏨
  const ON = a.anchor && a.anchor.ph === 'on', STORM = ON && a.storm > 0;
  let slots = ON ? 99 : brain(a).guns, firedNow = false;   // 앵커 록: 달린 무기 모두 한꺼번에
  if (a.stormQ) { const ST = C.anchor.storm; let live = 0;   // 강철 폭우: 무기마다 burst발 화망
    for (const q of a.stormQ) { if (q.left <= 0) continue; const g = q.g; if (a.hp[g.part] <= 0 || !ON || a.spot === false || (g.w.mag && g.reloadT > 0)) { q.left = 0; continue; } live++; q.t -= dt;
      while (q.left > 0 && q.t <= 0) { const n0 = S.events.length; shoot(S, a, b, aw, bw, g.w, false, { storm: a.stormHit, n: ST.burst - q.left + 1 }); firedNow = true; if (S.events[n0] && S.events[n0].type === 'shot') S.events[n0].gun = g.part;
        q.left--; q.t += ST.gap; if (g.w.mag) { g.ammo--; if (g.ammo <= 0) { g.reloadT = g.w.reload; S.events.push({ t: S.time, type: 'reload', who: aw, part: g.part }); q.left = 0; } } } }
    if (!live) a.stormQ = null; }
  const HAND = DV && DV.aim ? DV : null, toH = HAND ? HAND.lock && a.spot !== false ? toE : angTo(a, HAND.aim) : toE;   // 직접 조준(마우스)
  const BU = C.bust.on && !HAND && a.spot === false && a.last && !wall && !(a.anchor && !ON) ? coverBetween(S, a, a.last) : null;   // 숨은 상대를 가린 엄폐물
  if (BU && a.bustId !== BU.id) { a.bustId = BU.id; S.events.push({ t: S.time, type: 'bust', who: aw, id: BU.id }); } else if (!BU) a.bustId = null;
  for (const g of list) {
    if (a.stormQ && a.stormQ.some(q => q.g === g && q.left > 0)) continue;   // 화망 쏘는 무기는 보통 사격 쉼
    const gw = g.w; if (g.jam > 0) g.jam -= dt;
    if (a.t.over > 0 && g.reloadT > 0) { g.reloadT = 0; g.ammo = gw.mag; }   // 과부하 일제 사격: 재장전 무시
    if (g.reloadT > 0) { g.reloadT -= dt; if (g.reloadT <= 0) { g.ammo = gw.mag; S.events.push({ t: S.time, type: 'reloaded', who: aw, part: g.part }); } continue; }
    if ((pk === 'gap' || pk === 'mag' || pk === 'salvo') && !ramOnly(gw)) continue;   // 과열·재장전 멈춤(본 동작 동안 못 쏨). 유압 브레이커는 포와 따로 도는 유압이라 계속 씀(무기 수만큼 느려지지도 않음)
    if (a.spot === false && !(HAND && gw.speed > 0)) { if (BU && !(g.cd > 0 || g.jam > 0) && (gw.kind === '대구경' || gw.kind === '미사일' || (gw.kind === '소구경' && BU.hp <= C.bust.small)) && Math.hypot(BU.x - a.x, BU.y - a.y) <= gw.range * C.bust.range) { bustShot(S, a, b, aw, bw, gw, BU, g.part); firedNow = true;
      g.cd = (1 + C.multiFire * (a.guns.length - 1)) / (gw.rof * headMul(a, 'rof')); if (gw.mag) { g.ammo--; if (g.ammo <= 0) { g.reloadT = gw.reload; S.events.push({ t: S.time, type: 'reload', who: aw, part: g.part }); } } } else if (g.cd > 0) g.cd -= dt;
      continue; }   // 아직 못 알아봄(C.bust: 숨은 자리를 가린 엄폐물을 쏨)
    if (a.anchor && !ON) continue;   // 지지대를 박거나 빼는 동안은 못 쏨
    if (wall && gw.kind !== '소구경') continue;   // 벽에 매달려서는 반동이 큰 포·미사일은 못 쏨
    if (ramOnly(gw) && meleeGap(a, b) > gw.range + (a.rad && b.rad ? minGap(a, b) - 1 : 0)) { g.cd = Math.max(0, g.cd - dt); continue; }   // 유압 브레이커: 닿는 거리에 상대가 없으면 사격 통제 자리를 안 차지하고 압력만 채움
    if (slots <= 0) continue; slots--;
    g.cd -= dt;
    if (g.cd > 0 || g.jam > 0) continue;
    if (HAND && gw.speed > 0 && !HAND.fire) continue;
    if (Math.abs(wrap((gw.speed > 0 ? toH : toE) - a.hT)) * 180 / Math.PI > (gw.kind === '근접' ? 75 : a.T ? a.T.arc : C.fireArc)) continue;   // 몸통이 아직 안 돌았으면 못 쏨
    if (gw.kind === '근접' && meleeGap(a, b) > gw.range + (a.rad && b.rad ? minGap(a, b) - 1 : 0)) continue;   // 근접·박치기 거리는 몸 크기 뒤부터 잼(예전엔 2m < 로봇 최소 간격 약 4m라 한 번도 안 닿았음)
    const FREE = HAND && gw.speed > 0 && !(HAND.lock && a.spot !== false); if (!FREE && d > gw.range * 2.2 * (onRoof(a) ? C.roof.range : 1) * (ON ? C.anchor.range : 1)) continue;       // 너무 멀면 안 쏨
    const n0 = S.events.length; if (FREE) freeShot(S, a, b, aw, bw, gw, HAND.aim, g.part); else shoot(S, a, b, aw, bw, gw); firedNow = true; if (S.events[n0] && S.events[n0].type === 'shot') S.events[n0].gun = g.part; if (gw.kind === '근접' && S.events[n0] && S.events[n0].res !== 'dodge') a.mHit = 1;   // 근접으로 한 번 치면 치고 빠지기   // 어느 무기가 쐈는지(그림용)
    g.cd = (1 + (ramOnly(gw) || STORM ? 0 : C.multiFire * (ON ? C.anchor.multi : 1) * (a.guns.length - 1))) / (gw.rof * headMul(a, 'rof') * (a.t.bodyDown > 0 ? .8 : 1) * (a.t.slowAtk > 0 ? .5 : 1) * (a.t.burn > 0 ? .8 : 1)
      * (pk === 'burst' && !retreat ? 2 : 1) * (a.pat.ph === 'tell' && a.pat.kind === 'mag' ? 1.5 : 1) * (a.t.over > 0 ? C.v03.overRof : 1));
    if (gw.mag && a.t.over <= 0) { g.ammo--; if (g.ammo <= 0) { g.reloadT = gw.reload * (S.aim && a.t.burn > 0 ? C.aim.burnReload : 1); S.events.push({ t: S.time, type: 'reload', who: aw, part: g.part }); } }
  }
  // 반동 열기: 연사 무기(rof≥1.5)가 쏘면 차오르고 쉬면 식는다
  if (firedNow && (w.kind === '대구경' || w.kind === '미사일')) a.t.recoil = Math.max(a.t.recoil || 0, C.legsMove[a.b.legs] ? C.legsMove[a.b.legs].recoil : 0);   // 큰 포 반동: 다리로 버티는 동안 느림(캐터필러 0)
  if (firedNow && w.rof >= 1.5) { a.recoilHeat = Math.min(1, (a.recoilHeat || 0) + C.mount.heatUp); a.noFireT = 0; }
  else { a.noFireT = (a.noFireT || 0) + dt; if (a.noFireT > .35) a.recoilHeat = Math.max(0, (a.recoilHeat || 0) - dt * C.mount.heatDown); }
  // 후폭풍 배기: 대구경·미사일 뒤 4.5m 안이 벽·엄개물로 막혀 있으면 자체 피해 + 경고
  if (firedNow && (w.kind === '대구경' || w.kind === '미사일')) {
    const bx = a.x - Math.cos(toE) * C.mount.backRange, by = a.y - Math.sin(toE) * C.mount.backRange;
    let blocked = bx < 1 || bx > C.arena - 1 || by < 1 || by > (S.water || C.depth) - 1;
    if (!blocked) for (const c of S.covers) { if (c.hp <= 0 || (a.elev > 0 && (c.tall || 3) < a.elev + 2)) continue; const ex = Math.max(0, Math.abs(bx - c.x) - (c.w || c.r * 2) / 2), ey = Math.max(0, Math.abs(by - c.y) - (c.d || c.r * 2) / 2); if (Math.hypot(ex, ey) < 1.2) { blocked = true; break; } }
    a.backBlast = blocked;
    if (blocked) { const sd = a.max.body * C.mount.backSelf * (w.kind === '대구경' ? C.mount.backHeavy : .25); a.hp.body = Math.max(1, a.hp.body - sd); a.st.blastDmg = (a.st.blastDmg || 0) + sd;   // 후폭풍은 과적과 따로(진 이유가 '하중 79/111인데 과적'으로 나오던 것)
      S.events.push({ t: S.time, type: 'backblast', who: aw, dmg: Math.max(1, Math.round(sd)) }); }
  } else if (!firedNow) a.backBlast = false;
  const m = a.guns[0]; a.ammo = m.ammo; a.reloadT = m.reloadT;
}

function step(S) {
  if (S.over) return;
  if (!S.time) { armReady(S.A); armReady(S.B); }
  if (!S.time && C.rubble.on && S.covers) for (const c of S.covers) if (c.hp <= 0 && c.max !== 0) coverRubble(S, c);   // 앞 라운드에 무너진 건물(화면이 hp를 이어 줌)은 잔해로 시작
  const dt = C.dt; S.time += dt; if (SEA && S.sea) SEA.step(S);
  S.hurtAcc = (S.hurtAcc || 0) * Math.exp(-dt / C.move.stall);   // 최근 약 stall초 동안 받은 피해 합(양쪽)
  while (S.supQ.length && S.supQ[0].arrive <= S.time + 1e-9) { const q = S.supQ.shift(), tg = S[q.foe]; if (q.rain) { supLand(S, q); continue; } if (!tg.dead && q.res !== 'miss' && q.dmg > 0) damagePart(S, tg, q.part, q.dmg, q.foe, 1, 0); if (!tg.dead && q.res === 'chem') supChem(S, tg, q); }
  const P0 = [S.A.x, S.A.y, S.B.x, S.B.y]; stepBot(S, S.A, S.B, 'A', 'B', dt); stepBot(S, S.B, S.A, 'B', 'A', dt);
  [S.A, S.B].forEach((q, i) => { if (Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.vx) && Number.isFinite(q.vy)) return; q.x = Number.isFinite(q.x) ? q.x : P0[i * 2]; q.y = Number.isFinite(q.y) ? q.y : P0[i * 2 + 1]; q.vx = q.vy = 0; q.boost = null;   // 자리·속도가 숫자가 아니게 되면 그 걸음만 되돌림(화면·소리가 멈추지 않게), 원인 찾기용 이벤트
    if (!S.nanAt) { S.nanAt = S.time; S.events.push({ t: S.time, type: 'nanFix', who: i ? 'B' : 'A', legs: q.b.legs, spot: q.spot, mode: q.anchor ? 'anchor' : q.roof ? 'roof' : q.shove ? 'shove' : '' }); if (typeof console !== 'undefined') console.warn('battle-sim: 자리 NaN 되돌림', i ? 'B' : 'A', q.b.legs, S.time.toFixed(2)); } });
  if (S.aim) for (const w of ['A', 'B']) aimStep(S, w, dt);
  if (S.A.dead || S.B.dead || S.time >= C.maxT) {
    S.over = true;
    if (S.A.dead && !S.B.dead) S.winner = 'B'; else if (S.B.dead && !S.A.dead) S.winner = 'A';
    else if (S.boomWin) S.winner = S.boomWin;
    else S.winner = S.A.hp.body / S.A.max.body >= S.B.hp.body / S.B.max.body ? 'A' : 'B';
    S.events.push({ t: S.time, type: 'end', winner: S.winner });
  }
}


/* ── 궁극기: 라운드당 1번, 시작 5초 뒤부터. 무기 계열마다 다른 맛(센 것이 아니라 쓰는 때가 다름)
   근접=돌진 강타(벽에 몰린 상대를 더 세게 밀어 붙임), 소구경=탄막(붙었을 때 강함, 여러 부위에 흩어짐),
   대구경=조준 포격(1.5초 서서 조준, 상대가 느리거나 멈췄을 때), 화학=속성 폭발(쌓인 상태이상만큼 강함), 미사일=유도 일제 사격(잘 못 피함) */
function ultKind(bot) { const g = bot.guns.find(x => bot.hp[x.part] > 0); return g ? g.w.kind : '근접'; }
function ultReady(S, who) { const a = S[who]; return !!(S.ultOn && a && !a.ultUsed && !a.dead && !S.over && (a.ultG || 0) >= 100 && a.ultCharge <= 0 && a.t.stag <= 0); }
/* v0.3 조합 궁극기: 조립으로 정해짐(위에서부터). 계열별 피해 장면(ultKind)은 그대로 나오고 조합 효과가 덧붙음 */
const ULT_COMBO = { sig: '시그니처', wall: '철벽 돌진', smoke: '연막 급습', over: '과부하 일제 사격' };
function ultCombo(bot) {
  const names = bot.guns.map(g => g.w.name || '');
  const sig = names.find(n => /신기전|구미호/.test(n));
  if (sig) return { key: 'sig', name: /신기전/.test(sig) ? '신기전 일제 발사' : '구미호 여우불', core: /신기전/.test(sig) ? '신기전' : '구미호' };
  if (bot.b.body === '중장갑' || bot.b.shield) return { key: 'wall', name: ULT_COMBO.wall };
  const g = bot.guns.find(x => bot.hp[x.part] > 0);
  if ((bot.b.legs !== '캐터필러' && bot.b.body === '경량') || (g && g.w.kind === '화학')) return { key: 'smoke', name: ULT_COMBO.smoke };
  return { key: 'over', name: ULT_COMBO.over };
}
function ult(S, who) {
  if (!ultReady(S, who)) return false;
  const a = S[who], kind = ultKind(a), combo = ultCombo(a); a.ultUsed = true; a.ultKind = kind; a.ultCombo = combo; a.ultG = 0;
  S.events.push({ t: S.time, type: 'ultStart', who, kind, combo: combo.key, name: combo.name, core: combo.core, charge: kind === '대구경' ? C.ult.charge : 0 }); S.ultFlag = true;   // ultFlag: 화면이 연출을 끼워 넣도록 계산을 잠시 멈추는 표시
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
  // 조합 효과(v0.3)
  const cb = a.ultCombo || { key: 'over' }, V = C.v03;
  if (cb.key === 'sig') mul *= V.sigMul;
  else if (cb.key === 'wall') { a.t.wall = V.wall; const ux = (b.x - a.x) / (dist(a, b) || 1), uy = (b.y - a.y) / (dist(a, b) || 1); if (kind !== '근접') { a.x = b.x - ux * 1.8; a.y = b.y - uy * 1.8; } push = Math.max(push, V.wallPush); dodge *= .3; }
  else if (cb.key === 'smoke') { b.t.blind = V.blind; const sa = b.hT + Math.PI / 2 * (S.R() < .5 ? 1 : -1); a.x = Math.max(1, Math.min(C.arena - 1, b.x + Math.cos(sa) * 4)); a.y = Math.max(1, Math.min(C.depth - 1, b.y + Math.sin(sa) * 4)); mul *= V.flankMul; dodge = 0; }
  else if (cb.key === 'over') a.t.over = V.over;
  const dmg = base * mul * (1 - dodge); let dealt = 0;
  for (const k in parts) { const pk = k !== 'body' && b.hp[k] <= 0 ? 'body' : k; const v = dmg * parts[k] * (pk === 'body' ? 1 : b.max[pk] / b.max.body * 1.6);
    damagePart(S, b, pk, v, bw, U.gauge, null); dealt += v; }
  a.st.dealt += dealt; a.st.ult = dealt;
  const ev = { t: S.time, type: 'ultHit', who, kind, combo: cb.key, name: cb.name, dmg: Math.round(dealt), dodge: Math.round(dodge * 100), fin: b.dead, ax0, ay0, ax: a.x, ay: a.y, bx0: b.x, by0: b.y };
  if (push && !b.dead) { const ux = (b.x - a.x) / (dist(a, b) || 1), uy = (b.y - a.y) / (dist(a, b) || 1);
    b.x = Math.max(1, Math.min(C.arena - 1, b.x + ux * push)); b.y = Math.max(1, Math.min(S.water ? S.water + .5 : C.depth - 1, b.y + uy * push + (S.water && b.y > 6 ? push * .3 : 0))); ev.push = push; if (b.rad) solveCovers(S, b); ev.bx = b.x; ev.by = b.y;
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

/* 스스로 지원 사격: 상대는 늘, 내 쪽은 C.support.autoA를 켰을 때. 게임은 내 기체에 aiOrders를 부르지 않으므로 이것만 따로 부름(assembly-3d.html) */
function aiSupport(S, who) {
  if (S.sup && S.sup[who] && (who === 'B' || C.support.autoA) && supportCan(S, who)) { const me = S[who], op = S[who === 'A' ? 'B' : 'A'], AI = C.support.ai; if (me.spot !== false && (S.time >= AI.t || op.hp.body / op.max.body < AI.body)) supportFire(S, who, C.support.ammo ? supportPick(S, who) : undefined); }
}
/* AI의 이동 지시: 재장전 중에 상대가 가까우면 "벌려라", 근접이면 "붙어라" */
function aiOrders(S, who) {
  aiSupport(S, who);
  { const me = S[who]; if (!me.dead && !me.boomUsed && !armed(me)) {   // 무기를 다 잃음: 마지막 기체면 잠깐 뒤 자폭 돌진, 아니면 박치기로 달려듦(긴급 철수는 아직 없음)
    me.unarmedT = me.unarmedT == null ? S.time : me.unarmedT; if (S.time - me.unarmedT >= C.boom.aiDelay) selfDestruct(S, who); } }   // 2026-12-22 윤호 지시문: 무기가 다 부서지면 뜸 들이지 않고 바로 자폭 돌진(예전엔 마지막 기체만 1초 뒤, 아니면 박치기)
  if (S.aim) return aiAim(S, who);   // 새 조작: 전술 명령·궁극기 대신 골라 쏘기
  aiUlt(S, who);
  const a = S[who], b = S[who === 'A' ? 'B' : 'A'];
  if (a.ordersLeft <= 0 || a.order) return;
  const br = brain(a); if (!br.auto) return;
  const d = dist(a, b);
  if (a.fore && a.fore.shown && a.fore.ok && b.pat.ph && !b.pat.countered && (!br.timing || S.time >= a.fore.act - a.fore.win * .6) && order(S, who, a.fore.counter[0])) return;   // 판단 5단계 머리는 PERFECT 때까지 기다림   // 머리가 읽은 패턴에 카운터
  if (a.w.kind === '근접' && d > 10 && b.reloadT > 0) order(S, who, '붙어라');
  else if (a.reloadT > 0 && d < 10 && a.w.kind !== '근접') order(S, who, '벌려라');
  else if (br.timing && b.w.kind === '대구경' && b.reloadT <= 0 && b.cd < .4 && d > 15 && a.w.kind !== '대구경') order(S, who, '피해라');
  else if (!br.timing && b.w.kind === '대구경' && b.reloadT <= 0 && d > 15 && a.w.kind !== '대구경') order(S, who, '피해라');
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
    out.push({ s: me.st.bounces / me.st.hits, bad: true, slot: 'ammo', title: `내 공격의 ${pc(me.st.bounces, me.st.hits)}%가 튕겼습니다`, tip: `상대 바디 장갑이 ${Math.round(op.armor.body)}mm입니다. ${me.b.ammo === '철갑탄' ? '고폭탄은 뚫지 못해도 피해의 50%가 들어갑니다.' : '근접 무기와 화학 무기는 두꺼운 장갑에도 통합니다.'}` });
  if ((me.st.weak.head || 0) + (me.hp.head <= 0 ? 1 : 0) > 0)
    out.push({ s: .5 + me.st.headStunT / 20, bad: true, slot: 'shield', title: me.hp.head <= 0 ? '머리(통제 장치)가 부서졌습니다' : `머리가 고장 나 ${me.st.headStunT.toFixed(1)}초 동안 명중과 회피가 떨어졌습니다`, tip: me.b.shield === 'head' && me.hp.shield <= 0 ? '머리 앞 방패가 부서진 뒤 맞았습니다. 거리를 벌리거나 방패 내구도가 큰 바디(방패는 바디의 40%)로 바꾸세요.' : me.b.shield === 'head' ? '방패가 가리지 못한 틈으로 맞았습니다. 화학탄은 머리 고장을 2배로 채웁니다.' : '머리 앞에 방패를 달면 정면 공격을 70% 막습니다.' });
  if (me.st.selfDmg > 3 && me.ld.over > 0)
    out.push({ s: me.st.selfDmg / me.max.legs + .2, bad: true, slot: 'legs', title: `과적으로 하체가 ${Math.round(me.st.selfDmg)} 손상됐습니다`, tip: `하중 ${me.ld.tot}/${me.ld.load}. 무게를 줄이거나 적재량이 큰 하체로 바꾸세요.` });
  if (me.st.enemyHits > 5 && me.st.enemyPens / me.st.enemyHits > .6 && me.b.body !== '중장갑')
    out.push({ s: me.st.enemyPens / me.st.enemyHits * .8, bad: true, slot: 'body', title: `상대 공격의 ${pc(me.st.enemyPens, me.st.enemyHits)}%가 내 장갑을 뚫었습니다`, tip: `바디 장갑 ${me.B.armor}mm. 더 두꺼운 바디는 무겁지만 공격을 튕겨 냅니다.` });
  if (me.st.takenAll > 20 && me.st.takenReload / me.st.takenAll > .3)
    out.push({ s: me.st.takenReload / me.st.takenAll, bad: true, slot: 'order', title: `재장전하는 동안 받은 피해가 ${pc(me.st.takenReload, me.st.takenAll)}%입니다`, tip: '재장전이 시작되면 "벌려라" 지시로 거리를 벌리세요.' });
  if (me.st.weaponLost && me.guns.every(g => me.hp[g.part] <= 0))
    out.push({ s: .7, bad: true, slot: 'shield', title: me.guns.length > 1 ? '무기가 모두 부서져 박치기로 싸웠습니다' : '내 무기가 부서져 박치기로 싸웠습니다', tip: me.w.kind === '근접' ? '근접 무기도 대구경 포와 화학 무기에는 부서집니다.' : '원거리 무기의 장갑은 5mm로 얇습니다. 무기 앞에 방패를 다세요.' });
  if (me.st.enemyShots > 10 && me.st.iDodged / me.st.enemyShots < .08 && op.w.speed > 0)
    out.push({ s: .35, bad: true, slot: 'legs', title: `상대 탄을 ${pc(me.st.iDodged, me.st.enemyShots)}%밖에 못 피했습니다`, tip: `${op.w.name.replace('4연장 ', '')}은 탄이 ${op.w.speed >= 100 ? '아주 빨라 피하기 어렵습니다. 장갑이나 방패로 버티는 편이 낫습니다.' : '느린 편입니다. 이족 하체와 "피해라" 지시로 더 피할 수 있습니다.'}` });
  if ((me.st.flanked || 0) > 6 && me.st.enemyHits && me.st.flanked / me.st.enemyHits > .25)
    out.push({ s: .3 + me.st.flanked / me.st.enemyHits, bad: true, slot: 'body', title: `옆·뒤를 ${me.st.flanked}번 맞았습니다`, tip: `옆은 장갑 70%, 뒤는 45%만 막고 약점이 2~3배로 찹니다. 몸통이 빨리 도는 가벼운 바디로 바꾸거나, "벌려라"로 벽을 등지면 뒤를 잡히지 않습니다.` });
  if ((me.st.flank || 0) > 6 && me.st.hits && me.st.flank / me.st.hits > .25)
    out.push({ s: .3 + me.st.flank / me.st.hits, bad: false, good: true, slot: 'legs', title: `상대 옆·뒤를 ${me.st.flank}번 맞혔습니다`, tip: '빠른 하체로 돌아 들어가 얇은 쪽 장갑을 노렸습니다.' });
  if (op.st.iBlocked > 5)
    out.push({ s: op.st.iBlocked / Math.max(1, me.st.hits), bad: true, slot: 'ammo', title: `상대 방패가 내 공격을 ${op.st.iBlocked}번 막았습니다`, tip: '고폭탄은 방패에 1.5배 피해를 줍니다. 방패가 없는 부위를 노려도 됩니다.' });
  // 잘한 점
  if (me.st.hits > 5 && me.st.pens / me.st.hits > .5) out.push({ s: me.st.pens / me.st.hits, bad: false, slot: 'ammo', title: `내 공격의 ${pc(me.st.pens, me.st.hits)}%가 장갑을 뚫었습니다`, tip: '무기와 탄이 상대에게 효과가 컸습니다.' });
  if (me.st.iBlocked > 3) out.push({ s: .6, bad: false, slot: 'shield', title: `방패가 ${me.st.iBlocked}번 막았습니다`, tip: '방패 위치가 좋았습니다.' });
  if (me.st.enemyShots > 10 && me.st.iDodged / me.st.enemyShots > .25) out.push({ s: .5, bad: false, slot: 'legs', title: `상대 탄의 ${pc(me.st.iDodged, me.st.enemyShots)}%를 피했습니다`, tip: '옆으로 움직여 피했습니다.' });
  if ((op.st.weak.head || 0) > 0) out.push({ s: .55, bad: false, slot: 'ammo', title: '상대 머리를 고장 냈습니다', tip: '머리가 고장 난 동안 상대의 명중과 회피가 떨어졌습니다.' });
  const pick = out.filter(r => r.bad !== won).sort((x, y) => y.s - x.s);
  return won ? pick.slice(0, 1) : pick.slice(0, 3);
}

// 맵 묶음(prototype/maps/*/…-layout.json)의 엄폐물을 전투 좌표로 옮겨 등록. 각 엄폐물에 sim{x,y,w,d,block}이 있으면 그대로, 없으면 pos·size로 셈
// (맵 x -20~20 → 0~40, z -4.2~4.2 → 0~8.4). 물(water.edgeZ)이 있으면 그 줄을 넘으면 침수
function addMap(key, layout, rule) {
  const covers = (layout.covers || []).filter(c => c.hp && c.size).map(c => {
    const m = c.sim || {}, w = m.w != null ? m.w : (m.r ? m.r * 2 : c.size[0]), d = m.d != null ? m.d : (m.r ? m.r * 2 : c.size[2]);
    return { id: c.id, type: c.type, x: m.x != null ? m.x : c.pos[0] + C.arena / 2, y: m.y != null ? m.y : c.pos[2] + C.depth / 2, w, d, hp: c.hp,
      block: m.block != null ? m.block : (c.size[1] >= 2.5 ? 1 : .35) };
  });
  const W = layout.arena && layout.arena.water;
  MAPS[key] = { rule: rule || 'city', covers, water: W && W.edgeZ != null ? W.edgeZ + C.depth / 2 : 0 };
  return MAPS[key];
}

// 실제 지도 전장(맵 스레드 seoul-real-collision-*.json): field{w,h}, covers[{pos:[x,z], rotY, size:[w,h,d], hp, block}] → 전투 좌표(x 0~w, y 0~h).
// 돌린 상자는 감싸는 직사각형으로 판정. spawn = layout.fields[..].spawn {A:[x,z],B:[x,z]}
function addField(key, col, spawn, rule) {
  const W = col.field.w, H = col.field.h;
  const covers = (col.covers || []).filter(c => c.hp && c.size).map(c => { const a = c.rotY || 0, cs = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    return { id: c.id, type: c.type, x: c.pos[0] + W / 2, y: c.pos[1] + H / 2, w: c.size[0] * cs + c.size[2] * sn, d: c.size[0] * sn + c.size[2] * cs, hp: c.hp, block: c.block != null ? c.block : 1, tall: c.size[1], ...(c.led ? { led: c.led } : {}) }; });
  const at = p => [p[0] + W / 2, p[1] + H / 2];
  const noStart = (col.noStart || []).map(([x0, z0, x1, z1]) => [x0 + W / 2, z0 + H / 2, x1 + W / 2, z1 + H / 2]);   // 시작 자리로 뽑지 않을 네모(물길 안·다리 밑)
  MAPS[key] = { rule: rule || 'city', covers, noStart, arena: W, depth: H, spawn: spawn ? { A: at(spawn.A), B: at(spawn.B) } : null };
  return MAPS[key];
}

/* ── 새 조작: 부위·탄종 골라 쏘기(create opt.aim). 개발 2팀 화면과 맞춘 이름: aimOpen/aimClose 이벤트, aimAmmo, aimShot, aimPreview, ammoFx ── */
const AIM_K = { pierce: 'ap', bounce: 'ap', blast: 'he', shock: 'emp', melt: 'acid', heat: 'fire', stick: 'slow' };
const CHEM_K = ['acid', 'fire', 'emp', 'slow'];   // 화학 무기만 쏘는 탄
function aimGunFor(bot, k) { const mk = MK(); if (mk && mk.has(k)) return mk.gunOf(bot); const al = bot.guns.filter(g => bot.hp[g.part] > 0), f = q => al.find(g => q.includes(g.w.kind)); if (CHEM_K.includes(k)) return f(['화학']) || null; return f(['대구경', '소구경', '미사일']) || (k === 'ap' && !mk ? f(['근접']) : null) || null; }
function aimGun(bot, k) { if (k) return aimGunFor(bot, k); return bot.guns.find(g => bot.hp[g.part] > 0) || null; }   // 미사일은 대구경 표(big)로 한 발
function chemShield(S, a, b, bw, w, AM, ev) {   // 화학탄이 방패에 맞아도 효과가 붙음(2026-12-24 윤호 "방패를 뚫으려면 부식·소이·전기"): 부식액 = 방패 장갑을 녹여 막는 비율이 줄어듦, 소이액 = 불, 전도 연무 = 방패 든 팔로 전기(관제 모듈 마비 게이지), 점착액 = 끈적임. 숫자는 C.aim.phys.chem 그대로
  if (!AM) {   // 분사기 보통 탄: 보통 화학 명중과 같은 효과(부식 누적·3초 불·1.5초 느려짐)
    const e = w.elem || '부식'; ev.chemShield = e; if (e === '부식') b.corr = Math.min((w.stack || 0) * (w.stackMax || 0), (b.corr || 0) + (w.stack || 0)); else if (e === '화염') b.t.burn = Math.max(b.t.burn || 0, 3); else if (e === '빙결') b.t.ice = Math.max(b.t.ice || 0, 1.5); return; }
  const k = AM.ammo, P = C.aim.phys.chem[k]; if (!P) return; ev.chemShield = k;
  if (k === 'acid') { const cut = Math.min(Math.max(0, b.armor.shield), P.mm); b.armor.shield -= cut; ev.fx = 'melt'; ev.fxVal = Math.round(cut); }
  else if (k === 'fire') { b.t.burn = Math.min(C.aim.burnMax, (b.t.burn || 0) + P.burn); ev.fx = 'heat'; ev.fxDur = +b.t.burn.toFixed(1); }
  else if (k === 'slow') { b.t.stick = Math.min(C.aim.burnMax, (b.t.stick || 0) + P.dur); b.boost = null; ev.fx = 'stick'; ev.fxDur = +b.t.stick.toFixed(1); }
  else if (k === 'emp' && b.hp.head > 0) { b.empG = (b.empG || 0) + P.stun * (P.off ?? 1); if (b.empG >= .999) { b.empG = 0; b.t.head = C.headStun.dur; ev.fx = 'shock'; ev.fxDur = C.headStun.dur; S.events.push({ t: S.time, type: 'weak', who: bw, part: 'head', txt: '전기 마비(방패 전도)' }); } } }
function aimEffect(S, a, b, bw, w, AM, part, cell, d, ev) {
  const P = C.aim.phys[w.kind === '소구경' ? 'small' : w.kind === '화학' ? 'chem' : 'big'][AM.ammo], R = S.R, st = a.st.aim || (a.st.aim = { n: 0, by: {}, bounce: 0, detach: 0, stun: 0 });
  const eff = b.armor[part] * C.side[ev.side].armor * (1 - b.zone[part][ev.cell].c);
  let mul = P.dmg, gauge = 1;
  if (AM.ammo === 'ap' || AM.ammo === 'he') {
    let pen = AM.ammo === 'ap' ? (P.near + (P.far - P.near) * Math.min(1, d / w.range)) * infPen(w) : P.pen * infPen(w), k = 1, ric = false;
    if (AM.ammo === 'ap' && C.ang.on) { const A = C.ang, th = A.maxDeg * Math.pow(R(), A.skew); k = 1 / Math.cos(th * Math.PI / 180); ric = th > A.ricFrom && R() < Math.min(1, (th - A.ricFrom) / (A.ricTo - A.ricFrom)); ev.ang = Math.round(th); }
    ev.pen = Math.round(pen); ev.armor = Math.round(eff * k);
    if (!ric && pen >= eff * k) { a.st.pens++; b.st.enemyPens++; gauge = 1 + C.penGauge; ev.res = 'pen'; ev.fx = AM.ammo === 'ap' ? 'pierce' : 'blast';
      if (P.splash) for (const q of ['body', 'legs', 'head', ...b.guns.map(g => g.part)].filter(q => q !== part && b.hp[q] > 0).slice(0, 2)) damagePart(S, b, q, w.dmg * P.splash, bw, 1, cell); }
    else { a.st.bounces++; st.bounce++; ev.res = 'bounce'; ev.fx = 'bounce'; mul = ric ? C.ang.ricDmg : P.fail; }
  } else {
    ev.res = 'chem';
    if (AM.ammo === 'emp') { if (b.hp.head > 0) { b.empG = (b.empG || 0) + P.stun * (part === 'head' ? 1 : P.off ?? 1); if (b.empG >= .999) { b.empG = 0; b.t.head = C.headStun.dur; st.stun++; ev.fx = 'shock'; ev.fxDur = C.headStun.dur; S.events.push({ t: S.time, type: 'weak', who: bw, part: 'head', txt: '전기 마비' }); } } }
    else if (AM.ammo === 'acid') { const cut = Math.min(b.armor[part], P.mm); b.armor[part] -= cut; ev.fx = 'melt'; ev.fxVal = Math.round(cut * 10) / 10; }
    else if (AM.ammo === 'fire') { b.t.burn = Math.min(C.aim.burnMax, (b.t.burn || 0) + P.burn); ev.fx = 'heat'; ev.fxDur = +b.t.burn.toFixed(1); }
    else if (AM.ammo === 'slow') { b.t.stick = Math.min(C.aim.burnMax, (b.t.stick || 0) + P.dur); b.boost = null; ev.fx = 'stick'; ev.fxDur = +b.t.stick.toFixed(1); }   // 점착: 다리 완파 끌며 걷기와 같은 속도(윤호 12-23 "점착은 효과가 미미"), 대시 중이면 끊김
  }
  if (AM.crit && AM.grade === 'perfect') { mul *= C.aim.target.crit.dmg; ev.crit = true; }
  if (AM.guard) { mul *= C.aim.boss.guard.cut; gauge = 0; ev.guard = true; }   // 방어 태세에 막힘   // 치명 약점(고리가 빠른 원)은 고리가 겹친 순간(PERFECT)에 맞혀야 피해가 붙음(개발 2팀)
  return { mul, gauge };
}
function aimInit(S, who) { const a = S[who]; if (a.aim) return a.aim; const own = (S.aimKit && S.aimKit[who]) || a.b.aimAmmo || C.aim.order;
  a.aim = { left: Object.fromEntries(own.map(k => [k, C.aim.ammo[k].max])), cd: Object.fromEntries(own.map(k => [k, 0])), T: [], next: C.aim.target.first, q: [], plan: {} }; return a.aim; }
function aimAmmo(S, who) { const A = aimInit(S, who), gun = aimGun(S[who]);
  const can = k => S[who].guns.some(g => CHEM_K.includes(k) ? g.w.kind === '화학' : ['대구경', '소구경', '미사일'].includes(g.w.kind) || k === 'ap' && g.w.kind === '근접' && !MK());   // 달린 무기가 쏠 수 있는 탄만(부서진 무기의 탄은 ok:false로 남음)
  return C.aim.order.filter(k => k in A.left && can(k)).map(k => ({ k, name: C.aim.ammo[k].name, left: A.left[k], max: C.aim.ammo[k].max, cd: +Math.max(0, A.cd[k]).toFixed(2), ok: !!aimGun(S[who], k) && A.left[k] > 0 && A.cd[k] <= 0 && !A.q.length })).concat(MK() ? MELEE.list(S, who, A) : []); }
function aimOpenT(S, who, part, why, act, until) { const A = aimInit(S, who), fw = who === 'A' ? 'B' : 'A', T = C.aim.target;
  if (A.T.length >= T.open || A.T.some(t => t.part === part)) return null;
  const CR = C.aim.target.crit, crit = why === 'open' && !GUN_PARTS.includes(part) && S.R() < CR.p;   // 치명 약점: 무기 아닌 부위에 확률 p로, 고리가 lead배 빨리 줄고 맞히면 피해 dmg배(윤호 2026-12-22 "빠른 원은 치명적 약점")
  if (crit) { const now = S.time; act = now + (act - now) * CR.lead; until = act + (until - act) * CR.lead; }
  const t = { id: ++S.aimN, who, foe: fw, part, why, forced: why === 'guide' || undefined, lead: +(act - S.time).toFixed(3), act, win: T.win * (crit ? CR.win : 1), until, crit };
  A.last = S.time; A.T.push(t); S.events.push({ t: S.time, type: 'aimOpen', ...t });
  const BS = C.aim.boss, df = S[fw];   // 마지막 기체의 대응: 원이 뜨는 순간 무엇을 할지 보여 줌(눈 불빛·자세 = 화면, 이벤트 bossRead)
  if (why !== 'guide' && fw === 'B' && S.last && S.last[fw] && !df.dead && S.time - (df.bossT ?? -99) >= BS.cool && S.R() < (BS.p[gradeOf(df)] || 0)) { const ks = BS.k[df.b.legs === '이족' ? '이족' : '다른']; t.resp = ks[Math.floor(S.R() * ks.length)]; df.bossT = S.time;
    S.events.push({ t: S.time, type: 'bossRead', who: fw, id: t.id, k: t.resp });
    if (t.resp === 'guard') { df.guard = { id: t.id, until: t.until + C.aim.target.keep }; S.events.push({ t: S.time, type: 'bossGuard', who: fw, id: t.id, dur: +(df.guard.until - S.time).toFixed(2) }); } }
  return t; }
function nonGun(S, op) { const ps = (op.T && op.T.ring ? ['body', 'legs', 'head', 'ring'] : ['body', 'legs', 'head']).filter(p => p === 'body' || op.hp[p] > 0 && !(p === 'legs' && onRoof(op)));   // 옥상 난간에 가린 다리에는 원이 안 뜸
  return ps[Math.floor(S.R() * ps.length)]; }
function aimStep(S, who, dt) {
  const A = aimInit(S, who), me = S[who], fw = who === 'A' ? 'B' : 'A', op = S[fw], T = C.aim.target;
  for (const k in A.cd) A.cd[k] -= dt;
  // 점사 대기열: 소구경 6발을 0.17초 간격으로
  while (A.q.length && A.q[0].t <= S.time + 1e-9) { const s = A.q.shift(), g = (s.gun && me.guns.find(q => q.part === s.gun && me.hp[q.part] > 0)) || aimGun(me, s.ammo); if (!g || me.dead || op.dead) { A.q.length = 0; break; }
    if (MK() && MELEE.has(s.ammo)) { MELEE.start(S, me, op, who, fw, s); continue; }   // 근접 기술(melee-skill.js)
    if (s.dodged) { S.events.push({ t: S.time, type: 'shot', who, gun: g.part, kind: g.w.kind, aim: s.id, ammo: s.ammo, grade: s.grade, res: 'miss', dodged: true }); continue; }   // 피한 점사는 빗나감
    if (g.w.kind === '근접') { me.pat = { ph: 'act', kind: 'rush', t: C.aim.smash.t, part: s.part, smash: s.grade, hit: false, next: 0, n: me.pat.n }; continue; }
    S._aim = s; const n0 = S.events.length; shoot(S, me, op, who, fw, g.w); S._aim = null;
    const ev = S.events[n0]; if (ev && ev.type === 'shot') Object.assign(ev, { gun: g.part, aim: s.id, ammo: s.ammo, grade: s.grade }); }
  if (op.guard && S.time > op.guard.until) { op.guard = null; S.events.push({ t: S.time, type: 'bossGuardEnd', who: fw }); }
  for (const t of A.T) if (t.resp === 'shift' && !t.shifted && S.time >= t.act - t.lead * C.aim.boss.shift.at) { const by = C.aim.boss.shift.by; t.shifted = true; t.act += by; t.until += by; S.events.push({ t: S.time, type: 'aimShift', who, id: t.id, act: +t.act.toFixed(3), until: +t.until.toFixed(3), by }); }   // 다른 리듬: 고리가 반쯤 줄었을 때 늦춰짐
  // 닫힐 타겟
  for (let i = A.T.length - 1; i >= 0; i--) if (S.time > A.T[i].until + T.keep || (A.T[i].part !== 'body' && op.hp[A.T[i].part] <= 0)) { S.events.push({ t: S.time, type: 'aimClose', id: A.T[i].id, who }); A.T.splice(i, 1); }
  if (me.dead || op.dead || !aimGun(me) || me.spot === false) return;
  // 상대가 예비 동작에 들어가면 그 부위(무기·다리), 평소엔 몇 초마다 노출 부위 하나
  const rest = A.last != null && S.time - A.last < T.gap;   // 원이 너무 자주 뜨지 않게: 앞 원이 뜬 뒤 gap초는 쉼(예비 동작 원도 포함)
  if (!rest && op.pat.ph === 'tell' && op.pat.t <= T.lead && op.pat.t >= T.lead * .7 && !op.pat.countered && !A.T.some(t => t.why === 'tell')) { let p = chancePart(op, op.pat.kind); if (GUN_PARTS.includes(p) && S.R() >= T.weaponTell) p = nonGun(S, op); const act = S.time + op.pat.t; aimOpenT(S, who, p, 'tell', act, act + T.keep); }
  A.next -= dt;
  if (who === 'A' && S.aimNext && !A.T.length && !A.q.length && !coverBetween(S, me, op)) { const p = S.aimNext; S.aimNext = null; aimOpenT(S, who, p, 'guide', S.time + T.lead, S.time + T.lead + T.keep); return; }   // 맛보기 원(개발 2팀): 간격 없이 바로(가려져 있지 않고 쏘는 중인 탄이 없을 때), 치명·상대 대응 없음, aimOpen forced:true. 켜져 있는 동안 A는 엄폐 뒤로 숨지 않음
  if (!rest && A.next <= 0 && S.time - (A.last ?? -99) >= T.gap && !coverBetween(S, me, op)) { A.next = T.every[0] + S.R() * (T.every[1] - T.every[0]);
    const p = nonGun(S, op);   // 평소 원은 하체·관제 모듈·바디만. 무기 원은 상대가 발사 준비·재장전할 때 weaponTell 확률로만(윤호 2026-12-22 "무기 약점만 공략하면 기체 하나로 다 깸")
    aimOpenT(S, who, p, 'open', S.time + T.lead, S.time + T.lead + T.keep); }   // 상대가 건물에 가려 있으면 평소 원은 기다렸다가 사선이 트이면 바로 뜸(개발 4팀: 판1 원 27개 중 11개가 엄폐에 막힘)
}
function aimShot(S, who, o) {
  if (!S.aim || S.over) return false; const A = aimInit(S, who), me = S[who], fw = who === 'A' ? 'B' : 'A', op = S[fw], t = A.T.find(x => x.id === o.id), k = o.ammo, mk = MK() && MELEE.has(k) ? MELEE : null, mg = !MK() && t && t.resp === 'guard' && op.guard && k === 'ap' && me.guns.find(q => chaseW(q.w) && me.hp[q.part] > 0), g = mg || aimGun(me, k);   // 방어 태세 원에 철갑 자리 = 근접 무기가 있으면 강타로 깸(포를 같이 달아도)
  if (mk && !mk.can(S, who, k)) return false;
  if (!t || !g || !(k in A.left) || A.left[k] <= 0 || A.cd[k] > 0 || A.q.length || S.time > t.until + C.aim.target.keep) return false;
  const at = o.at == null ? S.time : o.at, grade = Math.abs(at - t.act) <= t.win ? 'perfect' : 'good';
  A.left[k]--; A.cd[k] = C.aim.ammo[k].cool; if (mk) mk.used(A, k); A.T.splice(A.T.indexOf(t), 1); S.events.push({ t: S.time, type: 'aimClose', id: t.id, who, used: k });
  const st = me.st.aim || (me.st.aim = { n: 0, by: {}, bounce: 0, detach: 0, stun: 0 }); st.n++; st.by[k] = (st.by[k] || 0) + 1; if (grade === 'perfect') st.perfect = (st.perfect || 0) + 1;
  // 예비 동작 중에 맞히면 반격: 상대 동작이 끊기고 그 탄 1발을 돌려받음
  if (t.why === 'tell' && op.pat.ph && !op.pat.countered) { op.pat.countered = true; A.left[k] = Math.min(C.aim.ammo[k].max, A.left[k] + 1); me.st.counters = (me.st.counters || 0) + 1; if (grade === 'perfect') me.st.perfect = (me.st.perfect || 0) + 1;
    S.events.push({ t: S.time, type: 'counter', who, foe: fw, kind: op.pat.kind, aim: 1, grade, ammo: k }); }
  const n = C.aim.burst[g.w.kind] || 1, part = o.part && (o.part === t.part) ? o.part : t.part;
  let dodged = false, guard = false;
  if (t.resp === 'dodge') { if (grade !== 'perfect' && !op.boost && op.hp.legs > 0 && !(op.t.stick > 0)) { const pa = Math.atan2(op.y - me.y, op.x - me.x) + Math.PI / 2 * (S.R() < .5 ? 1 : -1), B = C.boost.dash; dodged = true; op.boost = { k: 'dash', t: 0, dur: B.dur, dx: Math.cos(pa), dy: Math.sin(pa), h: 0 }; op.boostCD = B.cd;
      S.events.push({ t: S.time, type: 'boost', who: fw, k: 'dash', dur: B.dur, dx: +Math.cos(pa).toFixed(3), dy: +Math.sin(pa).toFixed(3) }); }
    S.events.push({ t: S.time, type: 'aimDodge', who: fw, id: t.id, ok: dodged }); }   // ok:false = 딱 맞춰서 회피를 뚫음
  if (t.resp === 'guard' && op.guard) { if (g.w.kind === '근접' || g.w.shieldMul) { op.guard = null; S.events.push({ t: S.time, type: 'guardBreak', who: fw, id: t.id }); stagger(S, op, fw, '방어 깨짐'); } else guard = true; }   // 철퇴 같은 근접 무기는 방어 태세를 바로 깨고 경직(기획 2팀·윤호)
  for (let i = 0; i < n; i++) A.q.push({ t: S.time + i * C.aim.gap, who, id: t.id, part, ammo: k, grade, crit: t.crit && !guard, dodged, guard, gun: mg ? mg.part : undefined });
  aimStep(S, who, 0); return true;
}
function penChance(pen, eff, angled) {   // 뚫릴 확률(aimEffect와 같은 식: 맞는 각도에 따라 두꺼워지고 튕김). 난수를 쓰지 않아 전투 결과에 영향 없음
  if (!angled || !C.ang.on) return pen >= eff ? 1 : 0;
  const A = C.ang, N = 60; let p = 0;
  for (let i = 0; i < N; i++) { const th = A.maxDeg * Math.pow((i + .5) / N, A.skew); if (pen >= eff / Math.cos(th * Math.PI / 180)) p += th > A.ricFrom ? 1 - Math.min(1, (th - A.ricFrom) / (A.ricTo - A.ricFrom)) : 1; }
  return +(p / N).toFixed(3); }
function aimPreview(S, who, part, k) {   // 화면 미리 보기(확률 없이 정면·지금 거리 기준)
  if (MK() && MELEE.has(k)) return MELEE.preview(S, who, k, part);
  const me = S[who], op = S[who === 'A' ? 'B' : 'A'], g = aimGun(me, k); if (!g) return null; if (g.w.kind === '근접') return { res: 'pen', pen: g.w.pen[0], armor: Math.round(op.armor[part] || 0), dmg: Math.round(g.w.dmg * C.v03.pat.rushDmg) };
  const P = C.aim.phys[g.w.kind === '소구경' ? 'small' : g.w.kind === '화학' ? 'chem' : 'big'][k], d = dist(me, op), armor = Math.round(op.armor[part] || 0), n = C.aim.burst[g.w.kind] || 1;
  if (k === 'ap' || k === 'he') { const pen = Math.round((k === 'ap' ? P.near + (P.far - P.near) * Math.min(1, d / g.w.range) : P.pen) * infPen(g.w)), ok = pen >= armor; return { res: ok ? 'pen' : 'bounce', pen, armor, dmg: Math.round(g.w.dmg * (ok ? P.dmg : P.fail) * n), side: sideOf(op, me, part), chance: penChance(pen, armor * C.side[sideOf(op, me, part)].armor, k === 'ap'), gun: g.w.name }; }
  return { res: k === 'emp' ? 'shock' : k === 'acid' ? 'melt' : k === 'slow' ? 'stick' : 'heat', pen: 0, armor, dmg: Math.round(g.w.dmg * P.dmg * n), val: k === 'acid' ? P.mm * n : k === 'fire' ? Math.min(C.aim.burnMax, P.burn * n) : k === 'slow' ? Math.min(C.aim.burnMax, P.dur * n) : P.stun * n, gun: g.w.name };
}
function aimHit(S, who, k) {   // 고리에 딱 맞추지 못했을 때 맞을 확률(딱 맞추면 늘 맞음). 난수를 쓰지 않음. 엄폐물은 넣지 않음
  const me = S[who], op = S[who === 'A' ? 'B' : 'A'], g = aimGun(me, k); if (!g) return null; if (!(g.w.speed > 0)) return 1;
  const d = dist(me, op), fb = me.spotFirst && !me.firstShot ? C.spot.first : null; return +(Math.max(0, Math.min(1, accOf(me, g.w, d, fb) * bigOf(op, g.w) * todHit(S, me, op, g.w))) * (1 - dodgeOf(me, op, g.w, d, d / g.w.speed))).toFixed(3);
}
function aimBlock(S, who, k) {   // 지금 쏘면 엄폐물에 막혀 상대에게 닿지 않을 확률(뚫고 지나가는 포는 0). shoot과 같은 규칙
  const me = S[who], op = S[who === 'A' ? 'B' : 'A'], g = aimGun(me, k); if (!g || !(g.w.speed > 0)) return 0; const c = coverBetween(S, me, op); if (!c) return 0;
  const CR = S.rule === 'city' ? CITY_RULE[g.w.kind] || { b: 1, p: 0 } : null; return !CR ? 1 : CR.p ? 0 : Math.min(1, coverBlock(c)) * (1 - (CR.over || 0));
}
function aimPick(S, who, part) {   // AI가 고르는 탄: 머리=전기, 얇은 부위=고폭, 뚫리면 철갑, 안 뚫리면 부식, 그 밖엔 소이
  const L = aimAmmo(S, who).filter(x => x.ok).map(x => x.k), op = S[who === 'A' ? 'B' : 'A'], pv = k => aimPreview(S, who, part, k);
  if (MK()) { const m = MELEE.pick(S, who, part, L, pv); if (m) return m; }
  if (onRoof(op) && L.includes('he')) { const g = aimGun(S[who], 'he'), c = op.roof.c; if (g && blastR(g.w) && c.hp - g.w.dmg * C.blast.cover * C.roof.bld <= c.max * C.roof.fallAt) return 'he'; }   // 한 발이면 무너질 건물 위의 상대: 고폭탄으로 떨어뜨림
  if (part === 'head' && op.hp.head > 0 && op.t.head <= 0 && L.includes('emp')) return 'emp';
  if (part === 'legs' && op.hp.legs > 0 && !(op.t.stick > 0) && L.includes('slow')) return 'slow';
  if (part !== 'head' && L.includes('acid') && op.armor[part] > 90 && L.includes('ap') && pv('ap').res !== 'pen') return 'acid';
  if (part !== 'body' && L.includes('he') && pv('he').res === 'pen') return 'he';
  if (L.includes('ap') && pv('ap').res === 'pen') return 'ap';
  if (L.includes('acid') && part === 'body') return 'acid';
  return L.includes('fire') ? 'fire' : L[0] || null;
}
function aiAim(S, who) {
  const A = aimInit(S, who), me = S[who], g = gradeOf(me), AI = C.aim.ai, mode = S.aimMode && S.aimMode[who];
  if (mode === 'off') return;
  if ((me.b.tall || me.b.boss) && TITAN && C.titan && C.titan.on) return;   // 큰 보스는 약점 골라 쏘기 대신 예고 있는 공격을 씀(전에는 예고 없는 한 발 378에 시작 3초 만에 부서지는 판이 있었음)
  for (const t of A.T) { let p = A.plan[t.id];
    if (!p) { const hand = mode === 'perfect' || mode === 'good' || mode === 'weapon' || mode === 'any' || mode === 'perfany', use = mode === 'weapon' && !GUN_PARTS.includes(t.part) ? 0 : hand ? 1 : AI.use[g] || .8, pf = mode === 'perfect' || mode === 'perfany' ? 1 : hand ? 0 : AI.perfect[g] || .4;   // 재는 손: weapon = 무기 원만 쏨, any = 탄을 아무거나(남은 것 중 무작위), perfany = 딱 맞게 + 아무 탄
      p = A.plan[t.id] = S.R() < use ? { at: S.R() < pf ? t.act : t.act + t.win + S.R() * (t.until - t.act - t.win) } : { skip: 1 }; }
    if (p.pf == null) p.pf = Math.abs(p.at - t.act) < 1e-9; if (p.pf && t.shifted && !p.adj) { p.at = t.act; p.adj = 1; }   // 딱 맞게 누르는 손은 늦춰진 고리도 보고 맞춤
    if (p.skip || p.done || S.time < p.at) continue;
    const L = mode === 'any' || mode === 'perfany' ? aimAmmo(S, who).filter(x => x.ok).map(x => x.k) : null, k = L ? L[Math.floor(S.R() * L.length)] || null : aimPick(S, who, t.part); p.done = 1; if (k) aimShot(S, who, { id: t.id, part: t.part, ammo: k, at: p.at }); break; }
}
let TITAN = null, MELEE = null;
function MK() { return MELEE && C.mskill && C.mskill.on ? MELEE : null; }   // 근접 기술(melee-skill.js)이 켜져 있을 때만
function setMelee(make) { MELEE = make ? make({ C, dist, minGap, meleeGap, angTo, solveCovers, damagePart, wallDamage, stagger, shove, infHit, pubPart, offGround, reachUp, rectGap, GUN_PARTS }) : null; }
function setTitan(make) { TITAN = make ? make({ C, dist, angTo, wrap, turnTo, damagePart, coverDust, coverBetween, gradeOf, offGround, shAlive }) : null; }
const API = { C, fastOn, setTitan, setMelee, melee: () => MK(), drive, chipCover, armorStep, apsChance, anchorHit, wepSlots, shieldBuild, shAlive, PART_KO, PAT, loadOf, makeBot, create, addMap, addField, step, order, aiOrders, aiSupport, ult, ultReady, ultKind, ultCombo, run, reasons, starsOf, STARS, WGRADE, wlist, gradeW, GUN_PARTS, aimAmmo, aimShot, aimPreview, aimHit, aimBlock, aimPick, selfDestruct, armed, supportCan, supportFire, supportAmmo, supportPick, lootParts, onRoof, offGround, coverBetween,
  setTactics: t => { TAC = t; }, setSea: t => { SEA = t; }, sea: () => SEA, seeRange, tactics: () => TAC, tacticKit: { coverBetween, dist, wrap, angTo, prefOf, chaseW, ramOnly, hideSpot, senseOf, shAlive } };
// SIM-END
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BattleSim = API;
})(typeof window !== 'undefined' ? window : globalThis);
