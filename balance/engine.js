// 밸런스 시뮬레이션 엔진 (화면 없음). 숫자는 모두 config/rules.json 에서 읽는다.
// 좌표는 1차원: 두 로봇이 길이 L 경기장 위에 있고, 횡이동은 "회피 확률"로 계산한다.
'use strict';
const fs = require('fs'), path = require('path');

function loadRules(file) {
  return JSON.parse(fs.readFileSync(file || path.join(__dirname, '..', 'config', 'rules.json'), 'utf8'));
}

function rng32(seed) { // 같은 seed면 같은 결과
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const LINES = ['근접', '소구경', '대구경', '화학', '미사일'];

// ---------- 조립: 부품 → 능력치 ----------
// part 공통: {star, roll}  roll: -1(최저)~+1(으뜸), 기본 0
// build = {name, legs:{type,star,roll}, body:{type,star,roll}, head:{style,star,roll}, weapons:[{line,el,star,roll}]}
function q(R, star, roll) { // 기본 능력치 배율 (0.5성당 +1%)
  const G = R.밸런스.등급; return 1 + G['기본_0.5성당'] * ((star - 0.5) / 0.5 + (roll || 0) * G['능력치_랜덤폭']);
}
function sp(R, star, roll) { // 특화 능력치 배율 (0.5성당 +5%)
  const G = R.밸런스.등급; return 0.95 + G['특화_0.5성당'] * ((star - 0.5) / 0.5 + (roll || 0) * G['능력치_랜덤폭']);
}

function lerpStar(range, star, roll, R) { // [0.5성 값, 5성 값] 사이를 등급(+랜덤폭)으로 보간
  const G = R.밸런스.등급, t = ((star - 0.5) + (roll || 0) * G['능력치_랜덤폭'] * 0.5) / 4.5;
  return range[0] + (range[1] - range[0]) * Math.max(-0.05, Math.min(1.05, t));
}
function headStage(R, star) { const T = R.머리_등급.기능표; return T[Math.min(T.length - 1, Math.max(0, Math.ceil(star) - 1))]; }
function weaponStars(R, ws) {
  const mode = R.밸런스.여러무기.별_계산;
  const s = ws.map(w => w.star).sort((a, b) => b - a);
  if (mode === '최고_더하기_절반') return s.reduce((t, x, i) => t + (i ? x / 2 : x), 0);
  return s.reduce((t, x) => t + x, 0);
}
function buildStars(R, b) { return b.legs.star + (b.body.type === '없음' ? 0 : b.body.star) + b.head.star + weaponStars(R, b.weapons) + (b.shield ? b.shield.star * shieldCost(R) : 0); }
function shieldCost(R) { const m = R.밸런스.방패_별_계산; return typeof m === 'number' ? m : m === '없음' ? 0 : m === '절반' ? 0.5 : 1; }

// ---------- 공학 표 (R.공학, 정식판용 config/parts-v2.json). 없으면 아래 값들은 예전과 똑같음 ----------
// 무게 → 크기: 같은 밀도면 길이 = 무게^(1/3), 면적 = 무게^(2/3). 장갑판은 속이 찬 강철이라 부피를 덜 차지함(판_부피비)
function engBody(V, type, faces, slope) { // 바디 = 뼈대 + 장갑판. 기운 판은 같은 높이를 덮으려면 1/cos만큼 길어서 그만큼 무거움
  const B = V.바디, sum = (faces.정면 / Math.cos(slope * Math.PI / 180) + 2 * faces.측면 + faces.후면) / 1000;
  const plate = B.한면_넓이_m2 * B.덮는_비율 * sum * B.강철_밀도 / V.하중1점_톤, frame = B.뼈대[type];
  return { frame, plate, weight: frame + plate, lin: Math.cbrt((frame + plate * B.판_부피비) / B.기준_부피) };
}
function engWeapon(R, V, w) { // 근접은 무장 팔 모듈 무게까지 포함
  const W = R.밸런스.무기[w.line], M = V.근접_모듈, base = w.line === '근접' ? (w.kind === '양손' ? M.양손_무기 + 2 * M.팔 : M.한손_무기 + M.팔) : W.무게;
  const k = lerpStar(V.무기_무게배율, w.star, w.roll, R); return { weight: base * k, lin: Math.cbrt(k) };
}
function engHead(R, V, star, roll) { const mm = lerpStar(V.머리.장갑_mm, star, roll, R), weight = V.머리.속 + V.머리.판_mm당 * mm; return { mm, weight, lin: Math.cbrt(weight / V.머리.기준_무게) }; }
function engLegs(R, V, type, load, star, roll) { const G = V.하체, k = load / G.기준_적재[type]; return { mm: lerpStar(G.장갑_mm[type], star, roll, R), lin: Math.cbrt(k), area: Math.pow(k, 2 / 3) }; }

function makeRobot(R, b) {
  const B = R.밸런스, L = B.하체[b.legs.type], BD = B.바디[b.body.type];
  const lq = q(R, b.legs.star, b.legs.roll), bq = q(R, b.body.star, b.body.roll), hq = q(R, b.head.star, b.head.roll);
  const lsp = sp(R, b.legs.star, b.legs.roll), bsp = sp(R, b.body.star, b.body.roll), hsp = sp(R, b.head.star, b.head.roll);
  const weapons = b.weapons.map(w => {
    const W = B.무기[w.line], m = q(R, w.star, w.roll), K = R.근접_종류, two = w.line === '근접' && w.kind === '양손';
    const P = R.관통.관통력_mm, MG = R.탄창[w.line];
    const mag = MG ? Math.round(lerpStar(MG.탄수 || MG.일제사격_발, w.star, w.roll, R)) : 0;
    const hp = W.내구도 * m * (w.line === '근접' ? R.무기_파손.근접무기_내구도_배율 : 1);
    const Y = (R.무기유형 && R.무기유형[w.style || '균형형']) || [1, 1, 1, 1]; // 무기 유형: 피해, 발사간격, 사거리, 무게
    return { line: w.line, kind: two ? '양손' : (w.line === '근접' ? '한손' : null), el: w.el || null, star: w.star,
      dmg: W.피해 * m * (two ? B.무기.근접.양손_피해배율 : 1) * Y[0], cd: W.재장전 / (two ? K.양손.공속_배율 : 1) * Y[1], salvoGap: (W.일제사격_간격 || 0) * Y[1], style: w.style || '균형형',
      mag, ammo: mag, stock: MG && MG.경기당_일제사격 ? MG.경기당_일제사격 * mag : Infinity, reload: MG ? MG.재장전_초 * Y[1] : 0, reloadLeft: 0, salvo: !!(MG && MG.일제사격_발),
      penMM: P[w.line] && Array.isArray(P[w.line]) ? lerpStar(P[w.line], w.star, w.roll, R) * (two ? K.양손.관통_배율 : 1) : 0,
      armMM: w.line === '근접' ? (two ? R.무기_장갑_mm.근접_양손 : R.무기_장갑_mm.근접_한손) : R.무기_장갑_mm.원거리_고정, acidStar: w.star, range: W.사거리 * (w.line === '근접' ? 1 : Y[2]),
      weight: W.무게 * Y[3], hp, max: hp, gauge: 0, gTrig: 0, cdLeft: 0.5, kb: W.밀어내기 || 0,
      shell: W.탄속 ? W.탄속 * (R.탄속[w.line] || 1) : 0, pen: W.관통 || 0, splash: W.범위 || 0, spec: sp(R, w.star, w.roll) };
  });
  // 바디 형태(인간형·포탑형·차체형·맨뼈대): 무기 자리, 근접 가능 여부, 몸통 회전, 형태 보너스
  const FM = R.바디_형태 || {}, form = b.body.type === '없음' ? '맨뼈대' : (b.body.form || '인간형'), FD = FM[form] || {};
  if (form === '포탑형' && FD.포탑_큰무기_무게) { const big = weapons.find(w => w.line === '대구경' || w.line === '미사일'); if (big) big.weight *= FD.포탑_큰무기_무게; }
  const S = R.밸런스.방패;
  const SP = R.방패, shHP = BD.내구도 * SP.방패_내구도_바디대비 * (R.밸런스.방패.성능_배율 || 1) * q(R, b.shield ? b.shield.star : 1, b.shield && b.shield.roll);
  const shield = b.shield ? { cover: b.shield.cover || '정면', onArm: (b.shield.cover || '정면') === '정면' && FD.근접 === true, hp: shHP, max: shHP } : null;
  if (shield && weapons.some(w => w.kind === '양손') && shield.onArm) shield.onArm = false, shield.cover = '정면', shield.back = true; // 양손이면 팔 방패 불가 → 어깨에 단 정면 방패로 취급
  const DR = B.방향 || {}, LY = (R.장갑배치 && R.장갑배치[b.body.layout || '표준형']) || { 정면: 1, 측면: 0.6, 후면: 0.4, 경사_더하기: 0 };
  const lyW = 1 + (DR.무게_반영 || 0) * ((LY.정면 + 2 * LY.측면 + LY.후면) / 2.6 - 1);
  const plate = b.body.type === '없음' ? 0 : lerpStar(R.관통.바디_장갑_mm[b.body.type], b.body.star, b.body.roll, R);
  const PM = DR.판_최대_mm || 300, slope = ((DR.기본_경사_도 || {})[b.body.type] || 0) + (LY.경사_더하기 || 0);
  const faces = { 정면: Math.min(PM, plate * LY.정면), 측면: Math.min(PM, plate * LY.측면), 후면: Math.min(PM, plate * LY.후면) };
  const loadMul = (form === '차체형' && b.legs.type !== '이족' && FD.캐터_4족_적재) ? FD.캐터_4족_적재 : 1;
  if (form === '차체형' && FD.앞장갑) faces.정면 = Math.min(PM, faces.정면 * FD.앞장갑);
  const V = R.공학, eB = V && b.body.type !== '없음' ? engBody(V, b.body.type, faces, slope) : null, eH = V ? engHead(R, V, b.head.star, b.head.roll) : null;
  const eW = V ? b.weapons.map((w, i) => { const e = engWeapon(R, V, w); weapons[i].weight = e.weight * (weapons[i].weight / B.무기[w.line].무게); return e; }) : null; // 뒤 배율 = 경량형·포탑형 할인
  const weight = (eB ? eB.weight : BD.무게 * lyW) + weapons.reduce((t, w) => t + w.weight, 0) + (shield ? (V ? lerpStar(V.방패_무게, b.shield.star, b.shield.roll, R) : SP.무게) : 0) + (eH ? eH.weight : 0);
  const SH = b.legs.shape || {}; // 하체 형상(생김새)이 정하는 배율: 굵고 넓으면 적재↑, 가늘고 길면 속도↑ (robot-parts.json 하체 stats.형상)
  const baseLoad = Array.isArray(L.적재_등급) ? lerpStar(L.적재_등급, b.legs.star, b.legs.roll, R) : L.적재; // 하체 등급이 오르면 적재가 늚
  const load = baseLoad * loadMul * (SH.적재 || 1), over = weight - load, r = Math.max(0, over) / load;
  const H = R.하중;
  const speedOver = over > 0 ? 1 - Math.min(H.속도_감소_최대, H.속도_감소_5당 * Math.floor(over / 5)) : 1;
  const eL = V ? engLegs(R, V, b.legs.type, load, b.legs.star, b.legs.roll) : null;
  const size = V ? { body: eB ? eB.lin ** 2 : 1, legs: eL.area, head: eH.lin ** 2, wep: eW.reduce((t, e) => t + e.lin ** 2, 0) / (eW.length || 1) } : null; // 부위별 보이는 면적 배율(= 맞는 비율)
  const A0 = V ? (b.legs.type === '4족' ? B.면적['4족'] : R.전투.목표_면적_비율[b.legs.type]) : null;
  const sizeLin = V ? Math.sqrt(A0.바디 * size.body + A0.하체 * size.legs + A0.무기 * size.wep + A0.머리 * size.head) : 1; // 몸 전체 길이 배율: 클수록 옆으로 비켜 피하기 어려움
  const T = b.trait || {};
  const bodyMax = BD.내구도 * bq * (b.body.type === '중장갑' ? bsp : 1) * (T.내구도 || 1);
  const legMax = L.내구도 * lq * (b.legs.type === '캐터필러' ? lsp : 1);
  const headMax = B.머리.내구도 * hq;
  return {
    name: b.name || '', build: b, stars: buildStars(R, b),
    legType: b.legs.type, bodyType: b.body.type, style: b.head.style,
    speed: L.속도 * (SH.속도 || 1) * (b.legs.type === '이족' ? lsp : 1) * speedOver * (BD.기동_배율 || 1) * (T.속도 || 1), lat: L.횡이동 * (SH.횡이동 || 1) * (b.body.type === '경량' ? bsp : 1) * (BD.기동_배율 || 1) * (T.횡이동 || 1),
    kbRes: L.밀림_저항 * (SH.밀림_저항 || 1), accBonus: (L.명중_보너스 || 0) * (b.legs.type === '4족' ? lsp : 1), legBroke: L.완파_속도,
    armor: BD.장갑, thick: plate, faces, slope, layout: b.body.layout || '표준형', lyGauge: LY.게이지 || {}, acidWeak: BD.부식_추가피해 || 0,
    rofBonus: BD.공속_보너스 || 0, repairBonus: (BD.수리_보너스 || 0) * (b.body.type === '표준' ? bsp : 1),
    radar: B.머리.레이더_기본 + B.머리.레이더_별당 * b.head.star, sensor: B.머리.명중_기본 * hq,
    control: hq, judge: headStage(R, b.head.star).회피, hspec: hsp, aimP: headStage(R, b.head.star).약점식별,
    weight, load, overR: r, form, torso: typeof FD.몸통회전 === 'number' ? FD.몸통회전 : 1, big: (form === '차체형' && b.legs.type === '캐터필러') ? (FM.캐터_차체형_보이는_크기 || 1) * sizeLin : sizeLin, size, partMM: V ? { legs: eL.mm, head: eH.mm } : null, gaugeMul: 1 + H.약점게이지_배율_계수 * r, selfDmg: H.자체파손_하체_초당_계수 * r,
    hp: { body: bodyMax, legs: legMax, head: headMax }, max: { body: bodyMax, legs: legMax, head: headMax },
    gauge: { body: 0, legs: 0, head: 0 }, trig: { body: 0, legs: 0, head: 0 }, headPerma: false,
    weapons, shield, trait: b.trait || null, dead: false, drowned: false,
  };
}

// ---------- 전투 한 라운드 ----------
function areaWeights(R, rb, attacker) {
  const B = R.밸런스, T = R.전투.목표_면적_비율;
  const base = rb.legType === '4족' ? B.면적['4족'] : T[rb.legType];
  let a = { body: base.바디, legs: base.하체, wep: base.무기 * (1 + B.면적.무기_추가당 * (rb.weapons.length - 1)), head: base.머리 };
  if (rb.size) { a.body *= rb.size.body; a.legs *= rb.size.legs; a.head *= rb.size.head; a.wep *= rb.size.wep; }
  if (rb.bodyType === '없음') { a.body *= B.면적.바디없음.바디; a.head *= B.면적.바디없음.머리; }
  if (attacker.style === '사냥꾼') a.legs *= 1.6 * attacker.hspec / 1.2;
  if (attacker.style === '해체자') a.wep *= 1.6 * attacker.hspec / 1.2;
  if (attacker.aimHead) a.head *= attacker.aimHead;
  return a;
}

function pickPart(R, F, rb, attacker, rnd, ai) {
  // 머리 등급이 높을수록 약해진 곳·약점을 골라 쏨 (5성 AI). 머리가 고장나면 프로그램 수준으로
  const aim = ai != null && !headBroken(F, ai) ? attacker.aimP * R.밸런스.정밀조준_반영 : 0;
  if (aim > 0 && rnd() < aim) {
    const c = [];
    if (rb.hp.head > 0) c.push([['head'], rb.hp.head / rb.max.head * 0.9]);
    if (rb.hp.legs > 0) c.push([['legs'], rb.hp.legs / rb.max.legs]);
    for (const w of rb.weapons) if (w.hp > 0) c.push([['wep', w], w.hp / w.max]);
    const u = F.p[1 - ai]; if (u.acidT > 0) c.push([['body', null, true], 0.5]);
    if (c.length) return c.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  }
  const a = areaWeights(R, rb, attacker);
  const alive = rb.weapons.filter(w => w.hp > 0);
  if (!alive.length) a.wep = 0;
  if (rb.hp.legs <= 0) a.legs = 0;
  if (rb.hp.head <= 0) a.head = 0;
  const tot = a.body + a.legs + a.wep + a.head; let k = rnd() * tot;
  if ((k -= a.body) < 0) return ['body'];
  if ((k -= a.legs) < 0) return ['legs'];
  if ((k -= a.wep) < 0) return ['wep', alive[Math.floor(rnd() * alive.length)]];
  return ['head'];
}

function unitState(x, dir) {
  return { x, dir, stun: 0, imm: 0, heat: 0, acid: 0, ice: 0, dot: 0, fallen: 0, stop: 0, armorNull: 0, outLow: 0, jam: 0, meleeSlow: 0,
    selfEl: 0, headDown: 0, lastShot: -9, policy: null, policyLeft: 0, policyDelay: 0, ultUsed: false, ultPlan: 0, osc: 0 };
}

function newRound(R, A, Bt, map, opts) {
  const L = R.밸런스.경기장.길이;
  const F = { t: 0, map: map || '평지', p: [unitState(L * 0.15, 1), unitState(L * 0.85, -1)], r: [A, Bt], fire: [], log: { ult: [0, 0], ringout: false, shots: [0, 0], hits: [0, 0], dmg: [0, 0], bodyDmg: [0, 0], dist: 0, n: 0, bldHits: 0 }, opts: opts || {} };
  if (F.map === '도시' || F.map === '부산') F.bld = (opts && opts.bld) || makeBuildings(R, F.map);
  for (const r of [A, Bt]) { r.gauge = { body: 0, legs: 0, head: 0 }; r.trig = { body: 0, legs: 0, head: 0 }; r.weapons.forEach(w => { w.gauge = 0; w.gTrig = 0; w.cdLeft = 0.5; w.ammo = Math.min(w.mag, w.stock); w.reloadLeft = 0; const MG = R.탄창[w.line]; if (MG && MG.시작_장전_비율 && w.ammo > 0) { w.ammo = 0; w.reloadLeft = w.reload * MG.시작_장전_비율; } }); }
  return F;
}

function useW(R, rb) { const f = R.무기_파손.파괴후_남는_화력 || 0; return rb.weapons.filter(w => (w.hp > 0 || f > 0) && !(w.stock <= 0)); } // 경기당 탄을 다 쓴 무기는 없는 셈
function makeBuildings(R, map) { // 경기장 가운데쪽에 건물을 고르게 둠 (양쪽 대칭)
  const C = R.밸런스.맵.도시, L = R.밸런스.경기장.길이, out = [];
  if (map === '부산') { // 맵 스레드 배치(40m 폭)를 그대로 옮김: 뒷줄 건물 4채 + 앞줄 낮은 컨테이너(바다 옆)
    const P = R.밸런스.맵.부산;
    for (const x of P.건물_x) out.push({ x: L * (x + 20) / 40, hp: P.내구도, max: P.내구도 });
    if (P.앞줄_켜기) for (const x of P.앞줄_x) out.push({ x: L * (x + 20) / 40, hp: P.앞줄_내구도, max: P.앞줄_내구도, low: true });
    return out;
  }
  const n = C.건물_수;
  for (let k = 0; k < n; k++) out.push({ x: L * (0.2 + 0.6 * (k + 0.5) / n), hp: C.내구도, max: C.내구도 });
  return out;
}
function coverFor(R, F, i, d) { // i가 쏜 탄 앞을 막는, 상대 바로 앞의 성한 건물
  if (!F.bld) return null;
  const me = F.p[i], op = F.p[1 - i], C = R.밸런스.맵.도시;
  const lo = Math.min(me.x, op.x), hi = Math.max(me.x, op.x);
  let best = null;
  for (const b of F.bld) if (b.hp > 0 && b.x > lo && b.x < hi && Math.abs(b.x - op.x) <= C.엄폐_거리 && (!best || Math.abs(b.x - op.x) < Math.abs(best.x - op.x))) best = b;
  return best;
}
function headBroken(F, i) { return F.p[i].headDown > 0 || F.r[i].headPerma; }
function judgeOf(R, F, i) { return headBroken(F, i) ? R.머리_등급.기능표[0].회피 : F.r[i].judge; }

function moveSpeed(R, F, i) {
  const me = F.p[i], rb = F.r[i], M = R.밸런스.맵;
  if (me.stun > 0 || me.fallen > 0 || me.stop > 0) return 0;
  let v = rb.speed;
  if (rb.hp.legs <= 0) v *= rb.legBroke; else v *= 0.6 + 0.4 * rb.hp.legs / rb.max.legs;
  if (me.ice > 0) v *= R.밸런스.속성.빙결.이동;
  if (F.map === '빙판') v *= M.빙판.속도;
  return v;
}

function latSpeed(R, F, i, moving) {
  const me = F.p[i], rb = F.r[i];
  let v = moveSpeed(R, F, i) * rb.lat * (moving ? R.밸런스.회피.이동중_횡이동 : 1);
  if (me.policy === '피해라') v *= 1.4;
  if (F.map === '빙판') v *= R.밸런스.맵.빙판.횡이동;
  return v;
}

function activeWeapons(R, F, i, d) {
  const rb = F.r[i], me = F.p[i];
  const alive = useW(R, rb);
  if (!alive.length) return [{ ram: true, line: '박치기', ...R.밸런스.무기.박치기, range: R.밸런스.무기.박치기.사거리, dmg: R.밸런스.무기.박치기.피해, cd: R.밸런스.무기.박치기.재장전, kb: R.밸런스.무기.박치기.밀어내기 }];
  if (alive.length === 1) return alive;
  const mode = R.밸런스.여러무기.발사;
  if (mode === '동시' || mode === '동시_감속') return alive;
  // 번갈아: 상대 머리가 멀쩡하면 화학 먼저, 고장나면 주무기
  const intact = alive.filter(w => w.hp > 0); if (intact.length && intact.length < alive.length) return activeWeaponsFrom(R, F, i, d, intact);
  return activeWeaponsFrom(R, F, i, d, alive);
}
function slowK(R, B, F, i) { // 여러 무기 동시 사격 감속: 머리(통제 장치) 등급이 높을수록 덜 느려짐. 머리 고장이면 0.5성 값
  const T = B.여러무기.동시_감속_머리; if (!Array.isArray(T)) return B.여러무기.동시_감속_계수;
  const h = F.r[i].build.head; return headBroken(F, i) ? T[0] : lerpStar(T, h.star, h.roll, R);
}
function gunsOf(R, F, i) { // 머리 등급별 동시 사격 수 (config 머리_등급.동시_사격). 없으면 제한 없음
  const T = R.머리_등급 && R.머리_등급.동시_사격; if (!T || !T.켜기) return 0;
  if (headBroken(F, i)) return 1;
  const st = F.r[i].build.head.star; let g = 1; for (const [s, n] of T.표) if (st >= s) g = n; return g;
}
function activeWeaponsFrom(R, F, i, d, alive) {
  if (alive.length === 1) return alive;
  const inR = alive.filter(w => d <= w.range + 1);
  const pool = inR.length ? inR : alive;
  const enemyHeadOk = !headBroken(F, 1 - i);
  const chem = pool.filter(w => w.line === '화학'), other = pool.filter(w => w.line !== '화학');
  if (chem.length && other.length) return [enemyHeadOk ? chem[0] : other[0]];
  return [pool.reduce((a, b) => (b.dmg / b.cd > a.dmg / a.cd ? b : a))];
}

function desiredDist(R, F, i) {
  const rb = F.r[i], me = F.p[i], L = R.밸런스.경기장.길이;
  const alive = useW(R, rb);
  let range = alive.length ? Math.max(...alive.map(w => w.range)) : 10;
  let minR = alive.length ? Math.min(...alive.map(w => w.range)) : 10;
  // 번갈아 쏘는 화학+주무기는 지금 쓸 무기의 사거리에 맞춘다
  let ref = range;
  if (alive.length > 1 && R.밸런스.여러무기.발사 === '번갈아') ref = activeWeapons(R, F, i, 999)[0].range;
  else if (alive.length > 1) ref = minR;
  let d = ref <= 20 ? 8 : ref * 0.8;
  const refW = alive.find(w => w.range === ref);
  if (refW && refW.line === '소구경') d = ref * R.밸런스.무기.소구경.선호_거리비;
  if (alive.some(w => w.line === '대구경') && alive.length === 1) d = Math.min(L - 8, ref * 0.95);
  if (rb.style === '저격수') d *= 1.15;
  if (rb.style === '돌격대장') d *= 0.7;
  if (rb.style === '유격대') { d = me.osc % 3.5 < 2 ? Math.min(d, ref * 0.5) : d * 1.1; }
  if (me.policy === '붙어라') d = Math.max(8, d * 0.5);
  if (me.policy === '벌려라') d = Math.max(d, range);
  return Math.max(8, d);
}

function aiPolicy(R, F, i) { // 이동 지시(라운드당 3번). F.opts.policy[i] === 'smart' 일 때만
  const me = F.p[i], op = F.p[1 - i], rb = F.r[i], ob = F.r[1 - i];
  if (!F.opts.policy || F.opts.policy[i] !== 'smart') return;
  if (me.policyLeft <= 0) return;
  const myR = Math.max(...rb.weapons.filter(w => w.hp > 0).map(w => w.range), 10);
  const opR = Math.max(...ob.weapons.filter(w => w.hp > 0).map(w => w.range), 10);
  let want = null;
  if (myR > opR + 8 && rb.speed >= ob.speed * 0.9) want = '벌려라';
  else if (opR > myR + 8) want = '붙어라';
  else if (ob.weapons.some(w => w.line === '화학' && w.hp > 0) && rb.lat >= 0.8) want = '피해라';
  if (want && want !== me.policy) { me.policy = want; me.policyLeft--; me.policyDelay = R.전투.이동_방침.변경_후_반응지연초; }
}

function shoot(R, F, i, w, d, rnd) {
  const B = R.밸런스, me = F.p[i], op = F.p[1 - i], rb = F.r[i], ob = F.r[1 - i];
  me.lastShot = F.t; F.log.shots[i]++;
  // 명중
  let acc;
  if (w.line === '근접' || w.ram) {
    const lat = latSpeed(R, F, 1 - i, false) * (headBroken(F, 1 - i) ? 1 - R.머리_고장.고장중.회피_감소 : 1);
    acc = B.명중.근접_기본 * (me.heat > 0 ? 0.8 : 1) * (1 - Math.min(B.명중.근접_회피_최대, B.명중.근접_회피_계수 * lat * judgeOf(R, F, 1 - i)));
  } else {
    acc = rb.sensor + rb.accBonus - (me.heat > 0 ? B.속성.화염.명중_감소 : 0) - (headBroken(F, i) ? (rb.headPerma ? R.머리_고장.완전파손.명중_감소 : R.머리_고장.고장중.명중_감소) : 0);
    if (me.quadLost) acc -= rb.accBonus;
    acc -= rb.overR * (R.하중.과적_명중_감소_계수 || 0); // 과적이면 자세가 흔들려 명중이 떨어짐
    // 발견: 상대가 나를 보고 있나 (상대 머리 레이더 + 엄폐)
    const spotted = isSpotted(R, F, 1 - i, d);
    const tFly = d / w.shell;
    const movingOp = F.p[1 - i].moving;
    let dodge = Math.min(B.회피.최대, B.회피.계수 * latSpeed(R, F, 1 - i, movingOp) * tFly * judgeOf(R, F, 1 - i) / (w.line === '대구경' ? 1.3 : 1));
    if (w.line === '미사일') dodge *= B.무기.미사일.유도_회피배율;
    if (!spotted) dodge *= R.발견.미발견_탄_회피_배율;
    if (headBroken(F, 1 - i)) dodge *= 1 - (ob.headPerma ? R.머리_고장.완전파손.회피_감소 : R.머리_고장.고장중.회피_감소);
    acc *= 1 - dodge / (ob.big || 1);
    if (F.map === '엄폐' && d > B.맵.엄폐.숨는_거리 && rnd() < B.맵.엄폐.막힘_확률) acc = 0;
  }
  if (rnd() >= Math.max(0.05, acc)) return;
  // 도시 맵: 상대가 건물 뒤에 있으면 탄이 먼저 건물에 맞음. 무기마다 건물 피해와 뚫고 들어가는 피해가 다름
  const CW = R.밸런스.맵.도시 && R.밸런스.맵.도시.무기[w.line];
  const cov = (w.line !== '근접' && !w.ram && !(CW && CW.넘김 && rnd() < CW.넘김)) ? coverFor(R, F, i, d) : null;
  if (cov && !(cov.low && rnd() >= R.밸런스.맵.부산.앞줄_가림)) { // 낮은 엄폐물은 아랫부분만 가림
    const C = R.밸런스.맵.도시.무기[w.line] || { 건물: 1, 관통: 0 };
    cov.hp = Math.max(0, cov.hp - w.dmg * C.건물); F.log.bldHits++;
    if (C.관통 > 0) { F.log.hits[i]++; hit(R, F, i, w, d, rnd, C.관통); }
    return;
  }
  F.log.hits[i]++;
  hit(R, F, i, w, d, rnd, 1);
}

function isSpotted(R, F, viewer, d) { // viewer가 상대를 보고 있는가
  if (headBroken(F, viewer)) return false;
  const tgt = F.p[1 - viewer], vb = F.r[viewer];
  if (F.map === '엄폐' && d > R.밸런스.맵.엄폐.숨는_거리 && F.t - tgt.lastShot > R.밸런스.맵.엄폐.숨기_조건_사격없음초) return false;
  if (d <= vb.radar) return true;
  return F.t - tgt.lastShot < R.밸런스.머리.사격후_노출초 - 1e-9 && F.t - tgt.lastShot > 0.05; // 쏜 뒤 잠시 드러남(그 탄 자체는 못 봄)
}

function hit(R, F, i, w, d, rnd, mult, forcedPart) {
  const B = R.밸런스, me = F.p[i], op = F.p[1 - i], rb = F.r[i], ob = F.r[1 - i];
  const fam = w.line === '박치기' ? null : w.line;
  const tFam = mainLine(ob);
  let dmg = w.dmg * mult * (0.8 + 0.4 * rnd());
  const lineKey = w.line === '화학' ? '화학' : w.line;
  if (ob.trait && ob.trait.받는피해) dmg *= ob.trait.받는피해[lineKey] ?? ob.trait.받는피해[w.el] ?? 1;
  if (rb.trait && rb.trait.주는피해) dmg *= rb.trait.주는피해;
  if (!w.ram && w.max) dmg *= w.hp > 0 ? 0.7 + 0.3 * w.hp / w.max : (R.무기_파손.파괴후_남는_화력 || 0);
  if (fam && B.상성.관계[fam] === tFam) dmg *= B.상성.피해;
  if (w.line === '소구경') { // 거리 감소
    const S = R.사거리.소구경, f = d <= w.range * 0.25 ? S.가까이_피해 : d <= w.range ? S.가까이_피해 + (S.유효사거리_끝_피해 - S.가까이_피해) * (d - w.range * 0.25) / (w.range * 0.75) : S.유효사거리_밖_피해;
    dmg *= f;
  }
  dmg *= 1 + Math.min(R.부식.받는피해_최대, R.부식.받는피해_스택당 * op.acid);
  // 방패: 앞에서 오는 탄을 확률로 막고 방패 내구도가 대신 깎임 (화학은 퍼져서 못 막음)
  if (ob.shield && ob.shield.hp > 0 && !forcedPart && ob.shield.cover === '정면') {
    const S = B.방패, pb = Math.min(0.9, (S.막는_확률[w.line] || 0) * (S.성능_배율 || 1));
    if (rnd() < pb * (w.line === '미사일' ? 1 : 1)) { const cut = R.방패.막기_피해감소; ob.shield.hp = Math.max(0, ob.shield.hp - dmg * cut); dmg *= 1 - cut; F.log.blocks = (F.log.blocks || 0) + 1; if (w.kb) w = { ...w, kb: w.kb * 0.5 }; }
  }
  let part = forcedPart || pickPart(R, F, ob, rb, rnd, i);
  const face = pickFace(R, rb, ob, w, rnd);
  const [pn, pw, onAcid] = part;
  // 부위 방패: 머리나 무기(로켓 발사대 등) 위에 달면 그 부위로 오는 탄을 높은 확률로 막음. 화학은 못 막음
  if (ob.shield && ob.shield.hp > 0 && ob.shield.cover !== '정면' && w.line !== '화학' && ((ob.shield.cover === '머리' && pn === 'head') || (ob.shield.cover === '무기' && pn === 'wep'))) {
    if (rnd() < Math.min(0.95, B.방패.부위_막는_확률 * (B.방패.성능_배율 || 1))) { const cut = R.방패.막기_피해감소; ob.shield.hp = Math.max(0, ob.shield.hp - dmg * cut); dmg *= 1 - cut; F.log.blocks = (F.log.blocks || 0) + 1; }
  }
  if (pn === 'body' && ob.bodyType !== '없음' && op.armorNull <= 0) {
    dmg *= 1 - ob.armor;
    // 관통: 장갑 두께(mm)보다 관통력이 낮으면 거의 안 들어감. 화학은 장갑 무시, 부식은 두께를 깎음
    if (w.line !== '화학') {
      // 부식: 맞은 칸만 약해짐. 등급이 높을수록 약화 %와 칸 수가 큼
      const onCell = op.acidT > 0 && (onAcid || rnd() < op.acidCells / R.부식.부위당_칸);
      const DR = B.방향;
      let base = ob.thick;
      if (DR && DR.켜기) { base = ob.faces[face]; if (face === '정면' && w.line !== '근접' && w.line !== '박치기') base /= Math.cos(ob.slope * Math.PI / 180); }
      const thick = base * (onCell ? 1 - op.acidCut : 1);
      let pen = w.penMM || B.관통_보조.박치기_mm;
      if (w.line === '소구경') { const f = Math.min(1, Math.max(0, (d - w.range * 0.25) / (w.range * 0.75))); pen = w.penMM * (1 - f * (1 - R.관통.관통력_mm.소구경_먼거리_배율)); }
      if (pen < thick) { dmg *= Math.max(R.관통.못뚫을때_피해, Math.pow(pen / thick, B.관통_보조.부분관통_지수)); F.log.bounce = (F.log.bounce || 0) + 1; }
    }
    if (w.el === '부식') dmg *= 1 + ob.acidWeak;
  }
  if (pn === 'wep' && pw && w.line !== '화학') { const pe = w.penMM || B.관통_보조.박치기_mm; if (pe < pw.armMM) dmg *= Math.max(R.관통.못뚫을때_피해, Math.pow(pe / pw.armMM, B.관통_보조.부분관통_지수)); }
  if (ob.partMM && ob.partMM[pn] && w.line !== '화학') { // 하체·머리 장갑(공학 표가 있을 때만). 바디와 같은 관통 계산, 경사 없음
    let pe = w.penMM || B.관통_보조.박치기_mm; if (w.line === '소구경') pe *= 1 - Math.min(1, Math.max(0, (d - w.range * 0.25) / (w.range * 0.75))) * (1 - R.관통.관통력_mm.소구경_먼거리_배율);
    if (pe < ob.partMM[pn]) dmg *= Math.max(R.관통.못뚫을때_피해, Math.pow(pe / ob.partMM[pn], B.관통_보조.부분관통_지수));
  }
  if (pn !== 'body' && w.line === '소구경') dmg *= R.밸런스.무기.소구경.약점_피해배율 || 1;
  if (pn === 'wep' && w.line === '근접') dmg *= 1 + R.무기_파손.근접_무기에_주는_추가피해;
  // 화학 효과
  if (w.line === '화학') {
    const E = B.속성[w.el], res = 1 / ob.control;
    dmg *= E.피해배율;
    if (w.el === '화염') { op.dot += dmg * E.지속피해_비율; dmg *= 1 - E.지속피해_비율; op.heat = E.열변형초 * res; if (F.map === '불바닥') F.fire.push({ x: op.x, t: B.맵.불바닥.지속초 }); }
    if (w.el === '전기') { const pr = F.map === '감전' ? B.맵.감전.정지_확률 : E.정지_확률; if (op.imm <= 0 && rnd() < pr) { op.stun = E.정지초 * res * (F.map === '감전' ? B.맵.감전.정지초_배율 : 1); op.imm = E.면역초; } }
    if (w.el === '부식') { const k = Math.min(9, Math.max(0, Math.round(w.star * 2) - 1)); op.acid++; op.acidT = R.부식.회복_대기_초; op.acidCut = Math.max(op.acidCut || 0, R.부식.등급별_약화[k]); op.acidCells = Math.max(op.acidCells || 0, R.부식.등급별_칸수[k]); }
    if (w.el === '빙결') op.ice = E.둔화초 * res * (F.map === '빙판' ? B.맵.빙판.둔화초_배율 : 1);
  }
  F.log.dmg[i] += dmg; if (pn === 'body') F.log.bodyDmg[i] += dmg;
  F.faceG = faceGauge(R, ob, face); F.log.face = F.log.face || { 정면: 0, 측면: 0, 후면: 0 }; F.log.face[face]++;
  applyDamage(R, F, 1 - i, pn, pw, dmg, w);
  F.faceG = 1;
  // 밀어내기
  if (w.kb && !ob.dead) knock(R, F, i, w.kb);
}

// 맞는 면: 기본 + 근접 + 공격자 하체(돌아 들어가기) + 방어자 하체(회전이 느리면 옆을 잘 내줌)
function pickFace(R, rb, ob, w, rnd) {
  const D = R.밸런스.방향; if (!D || !D.켜기) return '정면';
  const add = (w.line === '근접' ? D.근접_더하기 : 0) + (D.공격자_하체[rb.legType] || 0) + (D.방어자_하체[ob.legType] || 0) + (1 - (ob.torso ?? 1)) * ((R.바디_형태 && R.바디_형태.몸통회전_면_계수) || 0);
  const side = Math.max(0, D.기본.측면 + add * (1 - D.후면_비율)), rear = Math.max(0, D.기본.후면 + add * D.후면_비율);
  const u = rnd(); return u < rear ? '후면' : u < rear + side ? '측면' : '정면';
}
function faceGauge(R, ob, face) { const D = R.밸런스.방향; if (!D || !D.켜기) return 1; return (ob.lyGauge && ob.lyGauge[face]) || D.약점게이지[face] || 1; }

function knock(R, F, i, kb) {
  const op = F.p[1 - i], ob = F.r[1 - i], L = R.밸런스.경기장.길이;
  const push = kb / ob.kbRes * (F.map === '빙판' ? R.밸런스.맵.빙판.밀림_배율 : 1) * (1 + ob.overR);
  const dir = Math.sign(op.x - F.p[i].x) || 1;
  op.x += dir * push;
  if (F.map === '부산' && F.bld) { // 앞줄(낮은 컨테이너 옆)은 바다와 가까움: 밀리면 일부가 바다 쪽으로, 쌓이면 침수
    const P = R.밸런스.맵.부산, C = R.밸런스.맵.도시;
    op.sea = Math.max(0, (op.sea || 0) - (F.t - (op.seaT || 0)) * P.바다_복귀_초당); op.seaT = F.t;
    const front = F.bld.some(b => b.low && Math.abs(b.x - op.x) <= C.엄폐_거리);
    op.sea += push * (front ? P.앞줄_바다쪽_비율 : P.뒷줄_바다쪽_비율);
    if (op.sea > (front ? P.앞줄_바다까지 : P.가운데_바다까지)) { ob.dead = true; ob.drowned = true; ob.hp.body = 0; F.log.ringout = true; return; }
  }
  if (F.map === '물' && (op.x < 0 || op.x > L)) {
    if (F.map === '물') { ob.dead = true; ob.drowned = true; ob.hp.body = 0; F.log.ringout = true; }
    op.x = Math.max(0, Math.min(L, op.x));
  }
}

function mainLine(rb) { const w = rb.weapons.filter(w => w.hp > 0); if (!w.length) return null; return w.reduce((a, b) => (b.weight > a.weight ? b : a)).line; }

function applyDamage(R, F, j, pn, pw, dmg, w) {
  const rb = F.r[j], u = F.p[j], K = R.밸런스.약점, HB = R.머리_고장;
  let gm = rb.gaugeMul * (F.faceG || 1);
  if (pn === 'wep') {
    pw.hp = Math.max(0, pw.hp - dmg);
    pw.gauge += dmg * gm / (pw.max * K.게이지_내구도비);
    if (pw.gauge >= 1 && pw.gTrig < 1) { pw.gauge = 0; pw.gTrig++;
      if (pw.line === '근접') u.meleeSlow = K.무기.근접_공속반감초;
      if (pw.line === '소구경') u.jam = K.무기.소구경_탄걸림초;
      if (pw.line === '대구경') { rb.hp.body -= K.무기.대구경_유폭피해; }
      if (pw.line === '화학') { const e = pw.el; if (e === '전기') u.stun = 1; if (e === '빙결') u.ice = K.무기.화학_자기속성초; if (e === '화염') u.heat = K.무기.화학_자기속성초; if (e === '부식') { u.acid += 3; u.acidT = R.부식.회복_대기_초; u.acidCut = Math.max(u.acidCut || 0, 0.2); u.acidCells = Math.max(u.acidCells || 0, 1); } }
    }
  } else {
    rb.hp[pn] = Math.max(0, rb.hp[pn] - dmg);
    if (pn === 'head') { if (w && w.line === '화학') gm *= w.el === '전기' ? HB.전기탄_머리게이지_배율 : HB.화학탄_머리게이지_배율; }
    rb.gauge[pn] += dmg * gm / (rb.max[pn] * K.게이지_내구도비);
    const lim = pn === 'head' ? HB.고장중.라운드당_횟수 : 1;
    if (rb.gauge[pn] >= 1 && rb.trig[pn] < lim) { rb.gauge[pn] = 0; rb.trig[pn]++;
      if (pn === 'head') u.headDown = HB.고장중.지속_초;
      if (pn === 'legs') { if (rb.legType === '이족') u.fallen = K.하체.이족_넘어짐초; else if (rb.legType === '캐터필러') u.stop = K.하체.캐터필러_정지초; else u.quadLost = true; }
      if (pn === 'body') { if (rb.bodyType === '경량' || rb.bodyType === '없음') u.dot += K.바디.경량_화재피해; else if (rb.bodyType === '표준') u.outLow = K.바디.표준_출력저하초; else u.armorNull = K.바디.중장갑_장갑무효초; }
    }
    if (pn === 'head' && rb.hp.head <= 0) rb.headPerma = true;
  }
  if (rb.hp.body <= 0) { rb.hp.body = 0; rb.dead = true; }
}

function useUlt(R, F, i, rnd) {
  const me = F.p[i], op = F.p[1 - i], ob = F.r[1 - i], U = R.밸런스.궁극기;
  me.ultUsed = true; F.log.ult[i]++;
  // 상대가 피할 수 있는 상태면 덜 들어감
  const lat = latSpeed(R, F, 1 - i, false) * judgeOf(R, F, 1 - i);
  const dodge = Math.min(U.회피_최대 ?? 0.6, (U.회피_계수 ?? 0.035) * lat);
  const dmg = ob.max.body * U.바디_피해_비율 * (1 - dodge);
  applyDamage(R, F, 1 - i, 'body', null, dmg, null);
}

function ultGood(R, F, i) { // 좋은 타이밍: 상대가 못 피하는 상태 또는 마무리
  const op = F.p[1 - i], ob = F.r[1 - i];
  return op.stun > 0 || op.fallen > 0 || op.stop > 0 || headBroken(F, 1 - i) || ob.hp.body < ob.max.body * R.밸런스.궁극기.바디_피해_비율 * 0.9 || (F.t > R.밸런스.경기장.라운드_제한초 - 3);
}

function step(R, F, dt, rnd) {
  const B = R.밸런스, L = B.경기장.길이;
  F.t += dt;
  const order = rnd() < 0.5 ? [0, 1] : [1, 0];
  for (const i of order) {
    const me = F.p[i], op = F.p[1 - i], rb = F.r[i], ob = F.r[1 - i];
    if (rb.dead || ob.dead) continue;
    me.osc += dt;
    if (me.acidT > 0) { me.acidT -= dt; if (me.acidT <= 0) { me.acid = 0; me.acidCut = 0; me.acidCells = 0; } }
    for (const k of ['stun', 'imm', 'heat', 'ice', 'fallen', 'stop', 'armorNull', 'outLow', 'jam', 'meleeSlow', 'headDown', 'policyDelay']) me[k] = Math.max(0, me[k] - dt);
    if (F.t > 1) aiPolicy(R, F, i);
    // 이동
    let d = Math.abs(op.x - me.x);
    const want = me.policyDelay > 0 ? d : desiredDist(R, F, i);
    const v = moveSpeed(R, F, i), dir = Math.sign(op.x - me.x) || me.dir;
    let moveDir = 0; if (d > want + 2) moveDir = dir; else if (d < want - 2) moveDir = -dir;
    // 물 맵: 뒤가 물이면 더 물러나지 않고, 가장자리에 몰리면 옆으로 돌아 안쪽으로 빠져나옴
    if (F.map === '물') { const edge = Math.min(me.x, L - me.x), back = -dir; const toEdge = (back < 0 && me.x < L / 2) || (back > 0 && me.x > L / 2);
      if (moveDir === back && toEdge && edge < B.맵.물.물러남_한계) moveDir = 0;
      if (edge < B.맵.물.위험_거리 && v > 0) { me.x += (me.x < L / 2 ? 1 : -1) * v * dt * 0.6; } }
    // 도시 맵: 쏠 거리에 있으면 내 쪽 가까운 건물 뒤로 들어감 (원거리 기체만)
    if (F.bld && moveDir === 0 && v > 0 && !rb.weapons.some(w => w.line === '근접' && w.hp > 0)) {
      const C = R.밸런스.맵.도시; let tgt = null;
      for (const b of F.bld) if (b.hp > 0) { const spot = b.x - dir * C.엄폐_거리 * 0.5; const nd = Math.abs(op.x - spot); const inRange = rb.weapons.some(w => w.hp > 0 && nd <= w.range); if (inRange && Math.sign(op.x - b.x) === dir && Math.abs(spot - me.x) < C.찾는_거리 && (!tgt || Math.abs(spot - me.x) < Math.abs(tgt - me.x))) tgt = spot; }
      if (tgt != null && Math.abs(tgt - me.x) > 0.8) { me.x += Math.sign(tgt - me.x) * v * dt * 0.7; me.inCover = true; }
    }
    me.moving = moveDir !== 0 && v > 0;
    if (me.moving) {
      // 뒤로 빠질 때는 쏘면서 물러나므로 느림. 원형 경기장이라 벽에 막히지 않고 돌아 나감(물 맵만 가장자리가 위험)
      const melee = rb.weapons.some(w => w.line === '근접' && w.hp > 0) && moveDir === dir;
      me.x += moveDir * v * dt * (moveDir === dir ? (melee ? B.무기.근접.접근_배율 : 1) : B.경기장.후퇴_속도);
      if (F.map === '물') { const m = B.경기장.가장자리_여유; me.x = Math.max(m, Math.min(L - m, me.x)); }
    }
    // 과적: 부품이 버티지 못해 서 있어도 하체가 깎이고, 움직이면 두 배
    if (rb.selfDmg > 0) rb.hp.legs = Math.max(0, rb.hp.legs - rb.max.legs * rb.selfDmg * dt * (me.moving ? 1 : 0.5));
    if (Math.abs(op.x - me.x) < 6) me.x = op.x - Math.sign(op.x - me.x || 1) * 6;
    d = Math.abs(op.x - me.x);
    // 불바닥
    if (F.map === '불바닥') for (const f of F.fire) if (Math.abs(f.x - me.x) < B.맵.불바닥.반경) { rb.hp.body -= B.맵.불바닥.초당피해 * dt * 0.5; rb.hp.legs = Math.max(0, rb.hp.legs - B.맵.불바닥.초당피해 * dt * 0.5); me.heat = Math.max(me.heat, 0.5); }
    // 지속 피해
    if (me.dot > 0) { const b = Math.min(me.dot, 12 * dt); me.dot -= b; rb.hp.body -= b; }
    if (rb.hp.body <= 0) { rb.hp.body = 0; rb.dead = true; continue; }
    // 궁극기
    if (!me.ultUsed && F.t >= R.경기.궁극기_사용가능_시작초 && F.opts.ult) {
      const mode = F.opts.ult[i];
      if (mode === 'good' && ultGood(R, F, i)) useUlt(R, F, i, rnd);
      else if (mode === 'random') { if (!me.ultPlan) me.ultPlan = 5 + rnd() * 24; if (F.t >= me.ultPlan) useUlt(R, F, i, rnd); }
      if (ob.dead) continue;
    }
    // 사격
    if (me.stun > 0) continue;
    let rate = 1 + rb.rofBonus;
    if (rb.shield && rb.shield.onArm && rb.shield.hp > 0) rate *= 1 - R.방패.팔에_들때_공속_감소;
    if (me.ice > 0) rate *= B.속성.빙결.공속;
    if (headBroken(F, i)) rate *= 1 - (rb.headPerma ? R.머리_고장.완전파손.공격속도_감소 : R.머리_고장.고장중.공격속도_감소);
    if (me.outLow > 0) rate *= 0.8;
    let act = activeWeapons(R, F, i, d);
    const alive0 = useW(R, rb);
    const mode = B.여러무기.발사;
    // 머리 = 사격 통제: 한꺼번에 쏘는 무기 수(머리 등급별, 고장 나면 1개). 나머지는 앞 무기가 재장전할 때 번갈아 쏨
    let alive = alive0;
    const g = gunsOf(R, F, i);
    if (mode === '동시_감속' && g && alive0.length > g) {
      const ready = alive0.filter(w => !(w.mag && (w.ammo <= 0 || w.reloadLeft > 0)));
      const pool = (ready.length ? ready : alive0).slice().sort((a, b) => (d <= b.range + 1) - (d <= a.range + 1) || b.dmg / b.cd - a.dmg / a.cd);
      alive = pool.slice(0, g); act = alive;
    }
    for (const w of (alive.length ? alive : act)) {
      let r2 = rate;
      if (w.line === '근접' && me.meleeSlow > 0) r2 *= 0.5;
      if (mode === '동시_감속' && alive.length > 1) r2 /= 1 + slowK(R, B, F, i) * (alive.length - 1);
      if (w.hp <= 0) r2 *= 0.5;
      w.cdLeft = (w.cdLeft || 0) - dt * r2;
    }
    if (act[0].ram) { act[0].cdLeft = (me.ramCd || 0) - dt * rate; me.ramCd = act[0].cdLeft; }
    const kSlow = mode === '동시_감속' && alive.length > 1 ? 1 + slowK(R, B, F, i) * (alive.length - 1) : 1; // 재장전도 발사간격처럼 여러 무기 감속을 받음
    for (const w of alive0) if (w.reloadLeft > 0) { w.reloadLeft -= dt * rate / kSlow; if (w.reloadLeft <= 0) w.ammo = Math.min(w.mag, w.stock); }
    for (const w of act) {
      if (w.line === '소구경' && me.jam > 0) continue;
      if (w.mag && w.ammo <= 0) continue;
      const cdl = w.ram ? me.ramCd : w.cdLeft;
      if (cdl <= 0 && d <= w.range + 1) {
        let ncd = w.cd * (0.9 + 0.2 * rnd());
        if (w.mag) { w.ammo--; w.stock--; w.shots = (w.shots || 0) + 1; if (w.salvo) ncd = w.salvoGap || B.무기.미사일.일제사격_간격; if (w.ammo <= 0 && w.stock > 0) w.reloadLeft = w.reload * (headBroken(F, i) ? 1.2 : 1) * ((rb.trait && rb.trait.재장전) || 1); }
        if (w.ram) me.ramCd = ncd; else w.cdLeft = ncd;
        if (mode === '번갈아' && !w.ram) for (const o of alive) if (o !== w) o.cdLeft = Math.max(o.cdLeft, ncd * 0.5);
        shoot(R, F, i, w, d, rnd);
        if (ob.dead) break;
      }
    }
  }
  F.log.dist += Math.abs(F.p[0].x - F.p[1].x); F.log.n++;
  if (F.fire.length) F.fire = F.fire.filter(f => (f.t -= dt) > 0);
  return F.r[0].dead || F.r[1].dead || F.t >= B.경기장.라운드_제한초;
}

function fightRound(R, A, Bt, rnd, map, opts) {
  const F = newRound(R, A, Bt, map, opts);
  F.p[0].policyLeft = F.p[1].policyLeft = R.전투.이동_방침.라운드당_변경_횟수;
  const dt = 0.05;
  while (!step(R, F, dt, rnd));
  return F;
}

// 1대1 라운드 하나만 (둘 다 새 로봇)
function duel(R, bA, bB, n, seed, map, opts) {
  const rnd = rng32(seed || 1); let w = 0, t = 0, ties = 0, drown = 0;
  for (let k = 0; k < n; k++) {
    const swap = k & 1;
    const A = makeRobot(R, swap ? bB : bA), Bt = makeRobot(R, swap ? bA : bB);
    const F = fightRound(R, A, Bt, rnd, map, opts && swap ? { ...opts, ult: opts.ult && [opts.ult[1], opts.ult[0]], policy: opts.policy && [opts.policy[1], opts.policy[0]] } : opts);
    const me = swap ? Bt : A, en = swap ? A : Bt;
    let win;
    if (me.dead && !en.dead) win = 0; else if (en.dead && !me.dead) win = 1;
    else { const a = me.hp.body / me.max.body, b = en.hp.body / en.max.body; win = a > b ? 1 : a < b ? 0 : 0.5; ties++; }
    w += win; t += F.t; if (me.drowned) drown++;
  }
  return { win: w / n, time: t / n, timeout: ties / n, ringout: drown / n };
}

// ---------- 3대 전멸전 ----------
// team = [build,build,build], ai = {swap:'smart'|'none', ult:'good'|'random'|null, policy:'smart'|null, oneOnly:bool}
function score(R, me, en) { // 교체 판단용 간단 점수: 상성 + 남은 체력
  const fm = mainLine(me), fe = mainLine(en), C = R.밸런스.상성.관계;
  let s = me.hp.body / me.max.body;
  if (C[fm] === fe) s += 0.35; if (C[fe] === fm) s -= 0.35;
  if (me.weapons.some(w => w.line === '화학' && w.hp > 0) && me.weapons.length > 1) s += 0.1;
  if (en.trait && en.trait.받는피해) { const m = Math.max(...me.weapons.filter(w => w.hp > 0).map(w => en.trait.받는피해[w.line] ?? en.trait.받는피해[w.el] ?? 1), 0); s += (m - 1) * 1.2; }
  if (me.trait && me.trait.받는피해 && fe) s -= ((me.trait.받는피해[fe] ?? 1) - 1) * 0.6;
  return s;
}

function match(R, tA, tB, aiA, aiB, rnd, map) {
  // 원정처럼 파손이 이어지는 경기: 이미 만든 로봇(hp가 있는 것)을 넘기면 그대로 씀
  const T = [tA.map(b => (b && b.hp && b.max ? b : makeRobot(R, b))), tB.map(b => (b && b.hp && b.max ? b : makeRobot(R, b)))], AI = [aiA, aiB];
  const cur = [0, 0]; let rounds = 0;
  for (const s of [0, 1]) if (T[s][0].dead) { const k = T[s].findIndex(r => !r.dead); if (k >= 0) cur[s] = k; }
  const bldState = (map === '도시' || map === '부산') ? makeBuildings(R, map) : undefined; // 부서진 건물은 경기 끝까지 그대로
  const alive = s => T[s].filter(r => !r.dead);
  while (alive(0).length && alive(1).length && rounds < R.밸런스.경기장.최대_라운드) {
    rounds++;
    const opts = { ult: [AI[0].ult || null, AI[1].ult || null], policy: [AI[0].policy || null, AI[1].policy || null], bld: bldState };
    const A = T[0][cur[0]], Bt = T[1][cur[1]];
    fightRound(R, A, Bt, rnd, map, opts);
    // 정비
    for (const s of [0, 1]) {
      const me = T[s][cur[s]], en = T[1 - s][cur[1 - s]];
      const bench = T[s].map((r, k) => k).filter(k => k !== cur[s] && !T[s][k].dead);
      if (me.dead) { if (!bench.length) continue; cur[s] = AI[s].swap === 'smart' ? bench.reduce((a, b) => (score(R, T[s][b], en) > score(R, T[s][a], en) ? b : a)) : bench[0]; continue; }
      let doSwap = false;
      if (AI[s].swap === 'smart' && bench.length) {
        const best = bench.reduce((a, b) => (score(R, T[s][b], en) > score(R, T[s][a], en) ? b : a));
        if (score(R, T[s][best], en) > score(R, me, en) + (AI[s].swapGap ?? 0.3)) { cur[s] = best; doSwap = true; }
      }
      if (!doSwap) repair(R, me);
    }
  }
  const a = alive(0).length, b = alive(1).length;
  if (a && !b) return 1; if (b && !a) return 0;
  const hp = s => T[s].reduce((t, r) => t + r.hp.body / r.max.body, 0);
  return hp(0) > hp(1) ? 1 : hp(0) < hp(1) ? 0 : 0.5;
}

function repair(R, rb) { // 가장 많이 잃은 부위 하나(머리 완파·무기 파괴 우선 판단)
  const M = R.정비; let best = null, bv = 0;
  const parts = [['body', rb.hp.body, rb.max.body, 1], ['legs', rb.hp.legs, rb.max.legs, 0.8], ['head', rb.hp.head, rb.max.head, 1.5]];
  for (const [k, h, m, wgt] of parts) { const v = (m - h) / m * wgt; if (v > bv) { bv = v; best = k; } }
  for (const w of rb.weapons) { const v = (w.max - w.hp) / w.max * 1.2; if (v > bv) { bv = v; best = w; } }
  if (rb.shield) { const v = (rb.shield.max - rb.shield.hp) / rb.shield.max * 0.9; if (v > bv) { bv = v; best = rb.shield; } }
  if (!best) return;
  const ratio = (h) => (h <= 0 ? M.완파_부위_수리_회복_비율 : M.수리_회복_비율) * (1 + rb.repairBonus);
  if (typeof best === 'string') { const h = rb.hp[best]; rb.hp[best] = Math.min(rb.max[best], h + (rb.max[best] - h) * ratio(h)); if (best === 'head' && rb.hp.head > 0) rb.headPerma = false; }
  else { const h = best.hp; best.hp = Math.min(best.max, h + (best.max - h) * ratio(h)); }
}

function matches(R, tA, tB, aiA, aiB, n, seed, map) {
  const rnd = rng32(seed || 7); let w = 0;
  for (let k = 0; k < n; k++) w += (k & 1) ? 1 - match(R, tB, tA, aiB, aiA, rnd, map) : match(R, tA, tB, aiA, aiB, rnd, map);
  return w / n;
}

module.exports = { lerpStar, engBody, engWeapon, engHead, engLegs, makeBuildings, shieldCost, loadRules, rng32, makeRobot, buildStars, duel, match, matches, fightRound, repair, LINES };
