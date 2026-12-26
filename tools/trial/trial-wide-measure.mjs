// 체험판 2탄(?slice=2, 200×120m 서울 도시 전장) 승률 재기. garage.js의 2탄 부품 변환·상대 구성과 city-plan.js의 건물 배치를 그대로 씀.
// node tools/trial/trial-wide-measure.mjs [판 수=60] [조작 good|hands|perfect] [표 all|stage|duel]
//   LOAD=wide  → 비교판 &load=wide 적재량(std.json 적재_넓게: 이족 80·4족 115·캐터필러 170)
//   stage = 추천 팀·하체별 팀이 판1~3 상대와 3대 전멸전, duel = 조립끼리 1대1 맞대결(서로 보통 조작)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { widePlan } from '../../prototype/maps/seoul-real/city-plan.js';
const require = createRequire(import.meta.url), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), R = p => path.join(ROOT, p);
const AMMOK = Object.fromEntries((process.env.AMMOK || '').split(';').filter(Boolean).map(x => x.split('=')));   // 예 AMMOK='소구경=초경심탄'
const SIM = require(process.env.SIM_PATH || R('prototype/battle-sim.js')), C = SIM.C, WIDE = process.env.LOAD === 'wide';
if (process.env.CSET) for (const kv of process.env.CSET.split(';')) { const [k, v] = kv.split('='), ks = k.split('.'); let o = C; ks.slice(0, -1).forEach(q => { o = o[q]; }); o[ks[ks.length - 1]] = JSON.parse(v); }   // 숫자 바꿔 보기: CSET='spot.cruise=1;spot.first={"acc":0,"pen":1}'
const STD0 = JSON.parse(fs.readFileSync(R('prototype/models/std/std.json'), 'utf8')), std = [...STD0.parts, ...(STD0.melee8 || [])], BY = {};
{ const ob = STD0.parts.find(p => p.name === '유압 브레이커'); if (ob) std.push({ ...ob, name: '옛 유압 브레이커', stats: { 피해: 28, 발사간격: 2.8, 사거리: 3.5, 손: '한손', 관통_mm: 220, 무게: 36, 무기내구도: 160, 무기장갑_mm: 60, 미는힘: 700 } }); }   // 비교용(PR 353까지의 밀어내기 브레이커)   // 근접 8종(모델 없는 6종은 melee8)
const ARMK = .1195;   // 장갑 막대 안: 정면 유효 1mm × 앞면적 1당 무게(로리카 기본 92mm가 무게 24의 60%가 되게). 모든 바디 같은 값
const WMUL = +(process.env.WMUL || 1);
for (const kv of (process.env.MSTAT || '').split(';').filter(Boolean)) { const [k, v] = kv.split('='), i = k.lastIndexOf('.'), p = std.find(q => q.name === k.slice(0, i)); if (p) { const f = k.slice(i + 1); if (f === '방패피해') p.stats.둔기 = { ...(p.stats.둔기 || {}), 방패피해: +v }; else p.stats[f] = +v; } }   // MSTAT='랜스.돌진배율=0.3;공성 철퇴.방패피해=1.25' 부품 숫자 시험   // 무기·방패 무게 한꺼번에 배율(윤호 2026-12-24 "무기들 무게를 좀 낮춰야 할 듯")
for (const p of std) if (WMUL !== 1 && p.part === 'weapon' && p.stats.무게) p.stats.무게 = Math.round(p.stats.무게 * WMUL);
for (const p of std) { p.std = true; if (p.stats2) Object.assign(p.stats, p.stats2); if (WIDE && p.stats.적재_넓게) p.stats.적재 = p.stats.적재_넓게; BY[p.name] = p; }   // assembly-3d.html P3.loadStd와 같음

// 전장: 200×120 도시(건물 30채, 양쪽 거울). 출발 자리도 city-plan.js 그대로
const WP = widePlan('200x120', { seed: 1, st: [0, 0] });
SIM.addField('wide', { field: { w: WP.field.w, h: WP.field.h }, covers: WP.covers.map(c => ({ ...c, pos: [c.pos[0], c.pos[2]] })) }, WP.field.spawn);

// garage.js 무기 변환(방패는 쏘지 않음)
const isSh = n => !!BY[n] && BY[n].family === '방패', TPL = { 소구경: '말벌', 대구경: '대포', 근접: '검', 화학: '부식포' };
for (const p of std) if (p.part === 'weapon' && p.family !== '방패') { const st = p.stats, fam = p.family;
  const b = fam === '미사일' ? { kind: '미사일', range: 45, speed: 28, acc: .85, pref: 22 } : { ...C.weapons[TPL[fam]] };
  const w = { ...b, name: p.name, kind: fam, grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / st.발사간격, range: st.사거리 ?? b.range, mag: st.탄창 ?? b.mag, reload: st.재장전초 ?? b.reload };
  if (fam === '근접') { w.hands = st.손 === '양손' ? 2 : 1; w.mag = 0; w.reload = 0; w.pen = [st.관통_mm, st.관통_mm]; if (st.미는힘) w.ram = st.미는힘; if (st.둔기) w.shieldMul = st.둔기.방패피해; Object.assign(w, { thrust: st.찌르기, partMul: st.부위파괴, melt: st.용해_mm, meltMax: st.용해최대_mm, lance: st.돌진배율, halberd: st.할버드, sweep: st.횡베기 }); }   // 근접 8종 특수 효과(TRIAL-v0 44장)   // garage.js와 같음
  else if (fam === '화학') { w.pen = null; w.elem = st.속성; w.headGauge = st.머리게이지배율 || 2; if (st.탄속) w.speed = st.탄속; if (st.누적) { w.stack = st.누적; w.stackMax = st.누적최대; } }
  else w.pen = [st.관통_mm, Math.round(st.관통_mm * (st.먼거리_관통배율 || 1))];
  if (st.엄폐물피해_배율) w.coverMul = st.엄폐물피해_배율;
  if (fam === '미사일') { w.mag = st.일제사격_발; w.rof = 1 / st.일제사격_간격; w.reload = st.재장전초; Object.assign(w, { range: st.사거리, speed: st.탄속, pref: st.선호거리 }); }
  C.weapons[p.name] = w; }
const CHIP_DEF = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' }, CFG_SPD = { 이족: 18, '4족': 14, 캐터필러: 10 }, CFG_STR = { 이족: 1, '4족': .8, 캐터필러: .55 };
function buildOf(r) { const L = BY[r.legs], B = BY[r.body], H = BY[r.head], tl = C.legs[L.type], shs = r.weps.filter(isSh), sh = shs[0], bodyArea = B.stats.앞면적 / BY[SB].stats.앞면적 || 1, SHB = SIM.shieldBuild ? SIM.shieldBuild(shs.map(n => BY[n].stats), bodyArea, shs.map(n => r.weps.indexOf(n))) : {}, cov = sh ? 1 - Math.pow(1 - Math.min(1, SHB.shieldCov ?? BY[sh].stats.맞는면적_몫 / bodyArea), shs.length) : 0, guns = r.weps.filter(n => !isSh(n));
  return { legs: L.type, body: B.type, weapon: guns[0], weapons: r.weps.map((n, i) => ({ key: n, grade: 3, ammo: AMMOK[BY[n] && BY[n].family] || '철갑탄', slot: i })).filter(w => !isSh(w.key)), ammo: '철갑탄', shield: sh ? 'free' : null, shields: sh ? BY[sh].stats.sim_shields : 0, shieldSlot: sh ? r.weps.indexOf(sh) : undefined, ...SHB, extra: 0, bodyType: process.env.OLDBODY ? undefined : B.bodyType, bodyArea,   // 바디 유형(OLDBODY=1이면 예전 규칙)
    headGrade: r.grade || (H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1), chip: r.chip || CHIP_DEF[H.type] || '카이팅', tall: r.tall || 0, prefMul: 1, aimAmmo: r.aimAmmo, area: sh ? [...tl.area.map(a => a * (1 - cov)), cov] : tl.area,
    headHitMul: H.stats.피탄_계수 || 1, headLead: H.stats.예고_초 || 0, headGauge: H.stats.약점게이지_배율 || 1, coreSensor: H.stats.정면관통_센서피해 || 0, detect: H.stats.탐지_m, senseGrade: H.stats.식별등급, accFall: H.stats.명중감소_m, aps: process.env.NOAPS ? 0 : H.stats.능동방어 ? 1 : 0, apsReact: H.stats.요격_반응초, apsV: H.stats.요격체_속도, apsAcc: H.stats.요격_명중, apsN: H.stats.요격_충전, sensePen: H.stats.가림뚫기, rangeMul: process.env.RMUL ? +process.env.RMUL : H.stats.사거리_배율,
    legStat: { load: L.stats.적재, hp: L.stats.내구도, spd: tl.spd * L.stats.속도 / CFG_SPD[L.type], strafe: tl.strafe * (L.stats.횡이동 / CFG_STR[L.type]), armor: L.stats.장갑_mm || Math.round(tl.armor * Math.max(.6, Math.min(1.5, L.stats.적재 / 80))) },
    bodyStat: SIM.armorStep(B.stats, r.armor ?? 'base'), headStat: { hp: H.stats.내구도, armor: H.stats.장갑_mm, wt: 5 } }; }

// garage.js 2탄 상대·추천(LOAD=wide면 셋째 추천이 4족)
const SB = '로리카 바디', SC = '컬버린 대구경 포', SM = '다총열 기관포', LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', HL = '정찰 헤드', HA = '중장갑 헤드', SR = '4연장 미사일', SH = '팔 방패';
const R_ = (legs, head, ...weps) => ({ legs, body: SB, head, weps }), G_ = (g, r) => Object.assign(r, { grade: g }), W_ = r => Object.assign(r, { worn: .6 }), all = ['ap', 'he', 'emp', 'acid', 'fire'];
const ENEMY = { 판1: [G_(3, R_(LB, HL, SM)), G_(3, R_(LQ, HL, SM)), G_(3, R_(LB, HL, SC, SC))].map(r => Object.assign(r, { worn: .8 })),   // garage.js 판1(2026-12-22 난이도 올림). 판3은 garage가 어둑시니 보스 한 대로 바뀜(보스 부품은 별도 파일, 기획 2팀이 잼) → 여기 판3은 예전 구성
  판2: [{ ...R_(LT, HA, SC), body: '모아이 바디' }, R_(LQ, HL, SC, SM, SH), G_(1, R_(LT, HA, SC, SR))], 판3: [R_(LT, HA, SM, SH), G_(5, R_(LQ, HL, SR, SM)), Object.assign(G_(5, R_(LT, HL, SC, SR)), process.env.BIGRAD === '0' ? {} : { rad3: 3.64 })] };   // 판3 기함: 키 14m 어둑시니 모델(개발 1팀, 발밑 반지름 3.64m)
const AMMO = { 판1: [['ap'], ['ap'], ['ap']], 판2: [['ap'], ['ap', 'he'], ['ap', 'he']], 판3: [all, all, all] }; for (const k in AMMO) AMMO[k].forEach((a, i) => { ENEMY[k][i].aimAmmo = a; });
if (process.env.BOSS !== '0') {   // 판3 = 실제 보스 어둑시니 한 대(garage.js BOSS·boss.json). 예전 호위 셋 구성으로 재려면 BOSS=0
  for (const p of JSON.parse(fs.readFileSync(R('prototype/models/boss/boss.json'), 'utf8')).parts) { BY[p.name] = p; for (const kv of (process.env.BST || '').split(',')) { const [k, v] = kv.split('='), [n, q] = k.split('.'); if (n && p.name.endsWith(n)) p.stats[q] = +v; } /* 보스 숫자 바꿔 보기: BST='흉갑.내구도=650,궤도포.피해=75' */ if (p.part !== 'weapon') continue; const st = p.stats, ms = p.family === '미사일' || p.type === '미사일', b = ms ? { kind: '미사일', acc: .85 } : { ...C.weapons.대포 };
    C.weapons[p.name] = { ...b, name: p.name, kind: ms ? '미사일' : '대구경', grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / (ms ? st.일제사격_간격 : st.발사간격), range: st.사거리, mag: ms ? st.일제사격_발 : st.탄창, reload: st.재장전초, pen: [st.관통_mm, st.관통_mm], ...(ms ? { speed: st.탄속, pref: st.선호거리 } : {}) }; }
  ENEMY.판3 = [Object.assign(G_(5, { legs: '어둑시니 궤도각', body: '어둑시니 흉갑', head: '어둑시니 투구', weps: ['어둑시니 궤도포', '어둑시니 발사구'] }), { look: 1, chip: '돌격', tall: 14.5, rad3: 3.64, aimAmmo: all, ...(process.env.BW ? { worn: +process.env.BW } : {}) })]; }   // BW = 보스 바디를 깎아서 시작(garage.js 3탄)
ENEMY.판2.forEach(r => { r.worn = +(process.env.E2W || .6); });   // garage.js 판2 낡음 60%(바꿔 보기 E2W)   // 판2 낡음 바꿔 보기
if (process.env.E1) { const [w, g, k] = process.env.E1.split('/'); ENEMY.판1.forEach(r => { r.worn = +w; r.grade = +g; r.aimAmmo = k.split(','); }); }   // 판1 상대 시험: E1=낡음/판단 단계/탄종(예 .8/3/ap,he)
// 판2: garage.js 2탄 판2(2026-12-23 첫 기체 중장갑 모아이, 방패는 둘째)
const KITS = { 판1: null, 판2: null, 판3: null };   // 2026-12-23: 판마다 주는 탄 없음, 달린 무기가 쏠 수 있는 탄(aim-flow KIT 모두)
const VP = '바이퍼 화학 분사기', REC = [R_(LB, HA, SM, SM), R_(LT, HA, SC, VP), WIDE ? R_(LQ, HL, SC, SM) : R_(LB, HL, SC, SM)];
// 하체별 조립(1대1 맞대결·하체 팀). 같은 하체 안에서 가벼운 것 → 화력 떡칠 순
const BUILDS = { '이족 기관포2': R_(LB, HA, SM, SM), '이족 기관포+방패': R_(LB, HA, SM, SH), '이족 포+기관포': R_(LB, HL, SC, SM), '이족 포2': R_(LB, HL, SC, SC),
  '4족 미사일+기관포': R_(LQ, HL, SR, SM), '4족 포+기관포': R_(LQ, HL, SC, SM), '4족 포+기관포+방패': R_(LQ, HL, SC, SM, SH),
  '캐터 포+기관포': R_(LT, HA, SC, SM), '캐터 포2': R_(LT, HA, SC, SC), '캐터 포2+방패': R_(LT, HA, SC, SC, SH), '캐터 포2+기관포+방패': R_(LT, HA, SC, SC, SM, SH) };

// 바디 유형 비교: TYPES=이족(또는 4족, 캐터필러) → 같은 하체에 세 바디 × 같은 무장 넷을 맞붙임. 예: TYPES=이족 node tools/trial/trial-wide-measure.mjs 30 good duel
if (process.env.TYPES) { for (const k in BUILDS) delete BUILDS[k]; const L = { 이족: LB, '4족': LQ, 캐터필러: LT }[process.env.TYPES];
  for (const [t, b] of [['인간형', SB], ['포탑형', '모아이 바디'], ['코어형', '알바트로스 바디']]) for (const [n, w] of [['기관포2', [SM, SM]], ['포+기관포', [SC, SM]], ['포2', [SC, SC]], ['포+방패', [SC, SH]]]) BUILDS[t + ' ' + n] = { ...R_(L, HA, ...w), body: b }; }
// 유압 브레이커 비교: BREAKER=1 → 포탑형·인간형에 단 것과 안 단 것, 붙는 상대(철퇴)까지 맞붙임. 끝에 대결마다 밀친 횟수
const HB = '유압 브레이커', MC = '공성 철퇴', TB = '모아이 바디';
if (process.env.BREAKER) { for (const k in BUILDS) delete BUILDS[k]; Object.assign(BUILDS, { '포탑 캐터 포+기관포': { ...R_(LT, HA, SC, SM), body: TB }, '포탑 캐터 포+브레이커': { ...R_(LT, HA, SC, HB), body: TB }, '포탑 캐터 포+기관포+브레이커': { ...R_(LT, HA, SC, HB, SM), body: TB }, '인간 이족 기관포2': R_(LB, HA, SM, SM), '인간 이족 기관포+브레이커': R_(LB, HA, SM, HB), '인간 캐터 포+기관포': R_(LT, HA, SC, SM), '인간 캐터 포+브레이커': R_(LT, HA, SC, HB), '인간 캐터 포+철퇴': R_(LT, HA, SC, MC), '이족 철퇴2': R_(LB, HA, MC, MC), '이족 브레이커2': R_(LB, HA, HB, HB) }); }
//   조작: good = 원마다 맞는 탄, any = 원마다 아무 탄, weapon = 무기 원만 맞는 탄(무기만 노리는 손), hands = 안 누름, perfect = 때까지 딱 맞춤, perfany = 딱 맞게 + 아무 탄
const N = +process.argv[2] || 60, MODE = process.argv[3] || 'good', WHAT = process.argv[4] || 'all';
let DOPT = null, SUPAM = process.env.SUPAMMO || null;   // 정비 비교(PIT)에서 지원 사격 대기 기체를 넘김
function duel(a, b, ha, hb, seed, last, kit, modeA, modeB) { const s = SIM.create(a, b, seed, { last, map: 'wide', ult: false, quick: true, aim: true, aimKit: kit, aimKitB: modeB ? kit : null, support: DOPT && DOPT.support });
  for (const w of ['A', 'B']) { s[w].rad = s[w].b.rad3 || 1.6; s[w].wr = s[w].b.rad3 || 2.2; }   // 3D 발 반지름(assembly-3d footRad3)과 비슷하게
  if (ha) for (const k in ha) s.A.hp[k] = Math.min(s.A.hp[k], ha[k]); if (hb) for (const k in hb) s.B.hp[k] = Math.min(s.B.hp[k], hb[k]);
  while (!s.over) { s.aimMode = { A: modeA === 'hands' ? 'off' : modeA, ...(modeB ? { B: modeB } : {}) }; SIM.aiOrders(s, 'A'); SIM.aiOrders(s, 'B'); if (DOPT && DOPT.support && modeA !== 'hands' && SIM.supportCan(s, 'A') && (process.env.SUPAT ? s.time >= +process.env.SUPAT : s.A.spot !== false) && (process.env.SUPAT || s.time >= C.support.ai.t || s.B.hp.body / s.B.max.body < C.support.ai.body)) SIM.supportFire(s, 'A', SUPAM || undefined); SIM.step(s); s._stall = Math.max(s._stall || 0, s.time - (s.lastHurt ?? 0)); }
  if (!modeB) { STALL.push(s._stall || 0); { const f = s.events.find(e => e.type === 'shot'); FIRST.push(f ? f.t : s.time); if (s.time >= C.maxT - .5) SPOT.cap = (SPOT.cap || 0) + 1; if (process.env.CAPLOG && s.time >= C.maxT - .5 && (SPOT.cl = (SPOT.cl || 0) + 1) <= 12) { const A = s.A, B = s.B, g = x => x.guns.filter(q => x.hp[q.part] > 0).map(q => q.w.kind).join('+') || '-'; const sh = s.events.filter(e => e.type === 'shot' && e.t > s.time - 20); console.error(`cap d=${Math.hypot(A.x - B.x, A.y - B.y).toFixed(0)} legs ${Math.round(A.hp.legs)}/${Math.round(B.hp.legs)} guns ${g(A)} | ${g(B)} lastHurt ${(s.lastHurt ?? 0).toFixed(0)} shots20s A${sh.filter(e => e.who === 'A').length} B${sh.filter(e => e.who === 'B').length} res ${[...new Set(sh.map(e => e.res))].join(',')} hide ${!!A.hide}/${!!B.hide} body ${Math.round(A.hp.body)}/${Math.round(B.hp.body)}`); } const sp = s.events.filter(e => e.type === 'spot'); if (sp.length) { SPOT.n++; if (sp[0].who === 'A' && sp[0].first) SPOT.a++; if (sp[0].first === null) SPOT.same++; } } RING.duel++; RING.t += s.time; for (const e of s.events) if (e.type === 'aimOpen' && e.who === 'A') { RING.n++; if (e.part !== 'body' && e.part !== 'legs' && e.part !== 'head') RING.w++; } }
  return s; }
const RING = { duel: 0, t: 0, n: 0, w: 0 }, STALL = [], FIRST = [], SPOT = { n: 0, a: 0, same: 0 };   // 내 쪽(A)에 뜬 약점 원: 1대1 대결 수·시간·원 수·그중 무기 원
if (process.env.TUT) {   // 판2 맛보기 확인: 2호기(캐터 컬버린+바이퍼) 대 판2 첫 상대(모아이). 몇 초를 버티는지, 그 상대가 몇 초에 쓰러지는지
  const a = buildOf(REC[1]), e = buildOf(ENEMY.판2[0]); e.worn = ENEMY.판2[0].worn; let die = [], kill = [], d25 = 0, n = +process.env.TUT;
  for (let q = 0; q < n; q++) { const s = duel(a, e, null, { body: e.bodyStat.hp * e.worn }, q * 7919 + 5, { A: false, B: false }, null, MODE); if (s.A.dead) die.push(s.time); if (s.B.dead) kill.push(s.time); if (!s.A.dead || s.time >= 25) d25++; }
  const md = v => v.length ? v.sort((x, y) => x - y)[Math.floor(v.length / 2)].toFixed(0) + '초' : '-';
  console.log(`2호기 대 모아이 ${n}판(${MODE}): 2호기가 짐 ${die.length}(중앙값 ${md(die)}), 모아이를 잡음 ${kill.length}(중앙값 ${md(kill)}), 25초 넘게 버팀 ${d25}`); process.exit(0); }
const worn = b => b && b.worn ? { body: b.bodyStat.hp * b.worn } : null;
function match(TA, TB, seed, kit) { let i = 0, j = 0, ha = null, hb = worn(TB[0]), t = 0, r = 0;
  while (i < TA.length && j < TB.length && r < 12) { const s = duel(TA[i], TB[j], ha, hb, seed + r * 31, { A: i === TA.length - 1, B: j === TB.length - 1 }, kit, MODE); t += s.time; r++;
    if (s.winner === 'A') { ha = { ...s.A.hp }; j++; hb = worn(TB[j]); } else { hb = { ...s.B.hp }; ha = null; i++; } }
  return { win: j >= TB.length && i < TA.length, t }; }
// 정비 비교: 게임의 라운드 흐름(assembly-3d pit3)을 따름. 기체마다 내구가 이어지고, 라운드가 끝나면 양쪽이 교체 또는 (o.repair일 때만) 수리
//   o.lootK = 한 경기(칸)에서 노획할 수 있는 개수, o.sup = 지원 사격을 누가 하나: wait(성한 대기 기체) / dead(부서진 기체) / down(부서졌거나 다리가 부서진 기체, 다리 부서진 기체는 다른 기체가 있으면 안 나감)
//   상대도 같은 지원 사격 규칙, 상대는 노획 안 하고 게임 AI대로 교체·수리
const PS = { scrap: 0, got: 0, equip: 0, n: 0, r: 0, t: 0, long: 0, legsOut: 0, legsLong: 0, loot: 0, lootLegs: 0, sup: 0, supDmg: 0, supHit: 0 };
const mk = r => { const b = buildOf(r); if (r.worn) b.worn = r.worn; if (r.rad3) b.rad3 = r.rad3; return b; };
const maxOf = x => SIM.makeBot(x.b, 0, 1).max, pct = (x, k) => { const m = maxOf(x), h = x.hp || m; return Math.max(0, h[k] ?? m[k]) / m[k]; };
const score = x => { const m = maxOf(x), g = ['weapon', 'weapon2'].filter(k => m[k] > 0); return pct(x, 'body') * .5 + pct(x, 'legs') * .2 + g.reduce((a, k) => a + pct(x, k), 0) / (g.length || 1) * .3; };
const ranged = x => { const m = maxOf(x), h = x.hp || m; return SIM.makeBot(x.b, 0, 1).guns.some(g => g.w.kind !== '근접' && (h[g.part] ?? m[g.part]) > 0); };
const legsGone = x => x.hp && x.hp.legs <= 0;
const newTeam = TA => TA.map(r => ({ r: { ...r, weps: [...r.weps] }, b: mk(r), hp: null, dead: false }));
function fight(my, TB, seed, kit, o) {
  const en = TB.map(r => ({ r, b: mk(r), hp: r.worn ? { body: mk(r).bodyStat.hp * r.worn } : null, dead: false }));
  const rep3 = (x, k) => { const m = maxOf(x); if (!x.hp) x.hp = { ...m }; const c = x.hp[k] ?? m[k], lost = m[k] - c; if (lost > 0) x.hp[k] = c + lost * (c <= 0 ? C.repair.broken : C.repair.ratio); };
  const usable = (T, x) => !x.dead && !(o.sup === 'down' && legsGone(x) && T.some(y => y !== x && !y.dead && !legsGone(y)));
  const shooter = (T, a) => { const c = T.filter(x => x !== a && ranged(x) && (o.sup === 'wait' ? !x.dead : o.sup === 'dead' ? x.dead : x.dead || legsGone(x))); return c.sort((p, q) => score(q) - score(p))[0]; };
  const pick = T => T.map((x, k) => [x, k]).filter(([x]) => usable(T, x)).sort((p, q) => score(q[0]) - score(p[0]))[0];
  let i = pick(my)[1], j = 0, t = 0, r = 0, looted = 0;
  while (my.some(x => !x.dead) && en.some(x => !x.dead) && r < 15) {
    const a = my[i], e = en[j], sa = o.sup && shooter(my, a), sb = o.sup && shooter(en, e);
    DOPT = sa || sb ? { support: { A: sa ? { build: sa.b, hp: sa.hp, name: '지원' } : null, B: sb ? { build: sb.b, hp: sb.hp, name: '상대 지원' } : null } } : null;
    const legsOut = legsGone(a);
    const s = duel(a.b, e.b, a.hp, e.hp, seed + r * 31, { A: my.filter(x => !x.dead).length === 1, B: en.filter(x => !x.dead).length === 1 }, kit, MODE); DOPT = null;
    t += s.time; r++; PS.r++; PS.t += s.time; if (s.time > 85) PS.long++; if (legsOut) { PS.legsOut++; if (s.time > 85) PS.legsLong++; }
    for (const ev of s.events) if (ev.type === 'support' && ev.who === 'A') { PS.sup++; PS.supDmg += ev.dmg; if (ev.res !== 'miss') PS.supHit++; }
    if (process.env.RLOG) { const hs = {}; for (const v of s.events) if (v.dmg > 0 && v.type === 'arrive') { const q = hs[v.who + ' ' + (v.kind || '') + '/' + (v.ammo || '') + '>' + v.part] ||= [0, 0]; q[0]++; q[1] += v.dmg; } console.error(`R${r} ${s.time.toFixed(0)}초 승 ${s.winner} 내 ${JSON.stringify(s.A.hp, (k, v) => typeof v === 'number' ? Math.round(v) : v)} 상대 ${JSON.stringify(s.B.hp, (k, v) => typeof v === 'number' ? Math.round(v) : v)}`, Object.entries(hs).map(([k, v]) => k + ' ' + v[0] + '회 ' + Math.round(v[1])).join(' | '), s.events.length && [...new Set(s.events.map(v => v.type))].join(',')); }   // RLOG=1: 라운드마다 무엇이 얼마나 깎였나
    a.hp = { ...s.A.hp }; e.hp = { ...s.B.hp }; a.dead = s.A.dead; e.dead = s.B.dead;
    if (e.dead) { PS.kill = (PS.kill || 0) + 1; if (e.hp.body > 0) PS.bodyLeft = (PS.bodyLeft || 0) + 1; if (s.events.some(v => v.type === 'boomStart' && v.who === 'B')) PS.boomKill = (PS.boomKill || 0) + 1; }
    if (o.collect && e.dead && !e.r.look) for (const c of SIM.lootParts(e.b, e.hp, !!process.env.SCRAPV)) { const eg = e.r.weps.filter(q => !isSh(q)), gi = GUN_PARTS_I(c.part); if (c.part === 'shield') continue; o.collect.push({ ...c, name: c.part === 'legs' ? e.r.legs : c.part === 'head' ? e.r.head : eg[gi] }); PS.got++; }
    if (!my.some(x => !x.dead) || !en.some(x => !x.dead)) break;
    // 노획: 적을 부쉈으면 그 적의 남은 부위 하나를 내 기체(부서진 기체 포함) 같은 부위에, 가장 많이 좋아지는 것. 칸마다 lootK개까지
    if (looted < (o.lootK || 0) && e.dead && !e.r.look) { let best = null;
      for (const c of SIM.lootParts(e.b, e.hp)) for (const x of my.filter(x => !x.dead)) { const m = maxOf(x); if (!(m[c.part] > 0)) continue; const gain = (c.hp / c.max - pct(x, c.part)) * (c.part === 'legs' ? 1.3 : c.part === 'head' ? .8 : 1);
        if (gain > .15 && (!best || gain > best.gain)) best = { gain, c, x }; }
      if (best) { const { c, x } = best, gi = GUN_PARTS_I(c.part), eg = e.r.weps.filter(n => !isSh(n)), xg = x.r.weps.filter(n => !isSh(n));
        if (c.part === 'legs') x.r.legs = e.r.legs; else if (c.part === 'head') x.r.head = e.r.head; else if (gi >= 0 && eg[gi] && gi < xg.length) { xg[gi] = eg[gi]; x.r.weps = [...xg, ...x.r.weps.filter(isSh)]; }
        const old = x.hp || maxOf(x); x.b = mk(x.r); const m2 = maxOf(x); x.hp = { ...m2, ...Object.fromEntries(Object.entries(old).filter(([k]) => k in m2).map(([k, v]) => [k, Math.min(v, m2[k])])) }; x.hp[c.part] = Math.min(m2[c.part], c.hp); (x.loot = x.loot || {})[c.part] = 1; looted++; PS.loot++; if (c.part === 'legs') PS.lootLegs++; } }
    if (o.stash) equipBag(my, o.collect, o);   // 체험판 노획 화면 규칙: 정비 때 예비 칸 부품을 몇 개든 붙임
    // 내 정비: 쓰러졌으면(또는 못 쓰게 됐으면) 가장 성한 기체, 바디 35% 아래면 더 성한 기체로 교체, 아니면 (수리 규칙일 때만) 가장 값진 수리
    const top = pick(my.map(x => x)), cur = my[i];
    if (!usable(my, cur)) { if (top) i = top[1]; else i = my.findIndex(x => !x.dead); }
    else if (pct(cur, 'body') < .35 && top && top[1] !== i && score(top[0]) > score(cur) + .15) i = top[1];
    else if (o.repair || (o.scrap && o.collect && o.collect.length)) { const m = maxOf(cur), h = cur.hp || m, W = { body: 1.5, weapon: 1.1, weapon2: 1.1 }; const fix = Object.keys(m).filter(k => m[k] > 0).map(k => { const c = h[k] ?? m[k]; return { k, g: (m[k] - c) * (c <= 0 ? C.repair.broken : C.repair.ratio) / m[k] * 100 }; }).filter(x => x.g >= 5).sort((p, q) => q.g * (W[q.k] || 1) - p.g * (W[p.k] || 1))[0]; if (fix) { if (o.repair) rep3(cur, fix.k); else { const it = o.collect.sort((p, q) => p.hp - q.hp).pop(); if (!cur.hp) cur.hp = { ...m }; cur.hp[fix.k] = Math.min(m[fix.k], Math.max(0, cur.hp[fix.k] ?? m[fix.k]) + scrapVal(it) * +(process.env.SCRAPK || 1)); PS.scrap++; } } }   // 노획 도시: 예비 칸 부품 하나를 뜯어 수리 1번(가장 낡은 것부터)
    // 상대 정비(게임 AI): 쓰러졌으면 다음, 바디 35% 아래면 더 성한 기체, 아니면 가장 많이 잃은 부위 수리(보스는 안 함)
    if (en[j].dead) j = en.findIndex(x => !x.dead); else if (!en[j].r.look) { const m = maxOf(en[j]), h = en[j].hp || m, alt = en.map((x, k) => [x, k]).filter(([x, k]) => !x.dead && k !== j).sort((p, q) => pct(q[0], 'body') - pct(p[0], 'body'))[0];
      if (h.body / m.body < .35 && alt) j = alt[1]; else if (o.repair) { let bk = null, bl = 0; for (const k in m) { if (!m[k]) continue; const l = (m[k] - (h[k] ?? m[k])) / m[k]; if (l > bl) { bl = l; bk = k; } } if (bk) rep3(en[j], bk); } }
  }
  PS.n++; return { win: en.every(x => x.dead) && my.some(x => !x.dead), t }; }
// PIT=repair|loot|support|both|loot-down… : 체험판 세 판 비교용 이름
const STASH = {};   // 판1→판2→판3 이어지는 예비 칸(게임 하나마다), 새 판이면 내구가 가득 참
const PITS = { stash: { stash: 1, keepOld: 1, sup: 'dead' }, 'stash-nosup': { stash: 1, keepOld: 1 }, repair: { repair: 1 }, loot: { lootK: 9 }, support: { repair: 1, sup: 'dead' }, both: { lootK: 9, sup: 'dead' }, 'support-down': { repair: 1, sup: 'down' }, 'both-down': { lootK: 9, sup: 'down' }, 'support-wait': { repair: 1, sup: 'wait' } };
// 도시 한 곳(윤호 12-23 16:09~16:10): 전투 9칸 + 정비소. 정비소에서 전부 수리, 노획 부품 중 멀쩡한 것은 전리품(조합 재료). 노획품은 예비 칸에 모아 두고 칸 사이에 원할 때 닮(보스전에 몰아 써도 됨)
//   CITY=now: 지금 규칙(경기 안 수리, 칸 사이 잃은 내구 70% 회복·완파 40%로 복귀, 부산 명세)
//   CITY=loot: 경기 안·칸 사이 수리 없음. 부순 적의 바디 말고 남은 부위가 모두 예비 칸으로(BAG=예비 칸 크기, 0=무제한). USE=now 칸마다 바로 닮 / boss 보스 직전에만 닮. SHOP=정비소가 몇 번째 칸인가(0=없음). SUP=dead|down 지원 사격
//   지면 그 칸부터, 3대 모두 고친 상태(부산 명세 5장 추천). 예비 칸은 그대로
if (process.env.CW) for (const kv of process.env.CW.split(',')) { const [st, w] = kv.split(':'); ENEMY[st].forEach(r => { r.worn = +w; }); }   // 도시 칸 상대 낡음 바꿔 보기 CW='판1:.8,판2:.6'
const CITYF = (process.env.CITYF || '판1,판1,판1,판1,판2,판2,판2,판2,판3').split(',');
const SLOTK = c => c.part === 'legs' || c.part === 'head' ? c.part : c.part === 'shield' ? 'shield' : 'gun';
function equipBag(my, bag, o) {   // 예비 칸 부품을 가장 많이 좋아지는 자리에 닮(15%p 넘게 좋아질 때만). 떼어 낸 부품은 버림
  for (let guard = 0; guard < 12; guard++) { let best = null;
    bag.forEach((c, bi) => { if (!(c.hp > 0)) return; for (const x of my) { if (x.dead) continue; const m = maxOf(x), slots = SLOTK(c) === 'gun' ? GUN_PARTS_ALL.filter(k => m[k] > 0 && (x.r.weps.filter(n => !isSh(n))[GUN_PARTS_I(k)] ? 1 : 0)) : [c.part].filter(k => m[k] > 0);
      for (const k of slots) { if (overAfter(x, c, k)) continue; const g = (c.hp / c.max - pct(x, k)) * (k === 'legs' ? 1.3 : k === 'head' ? .8 : 1); if (g > .15 && (!best || g > best.g)) best = { g, bi, x, k }; } } });
    if (!best) return; const c = bag.splice(best.bi, 1)[0], x = best.x, k = best.k, gi = GUN_PARTS_I(k), xg = x.r.weps.filter(n => !isSh(n));
    if (o && o.keepOld) { const m0 = maxOf(x), h0 = (x.hp || m0)[k] ?? m0[k]; if (h0 > 0) bag.push({ part: k, name: k === 'legs' ? x.r.legs : k === 'head' ? x.r.head : xg[gi], hp: h0, max: m0[k] }); }   // 떼어 낸 내 부품도 내구가 남았으면 예비 칸으로(개발 1팀 화면 규칙)
    if (k === 'legs') x.r.legs = c.name; else if (k === 'head') x.r.head = c.name; else if (gi >= 0) { xg[gi] = c.name; x.r.weps = [...xg, ...x.r.weps.filter(isSh)]; }
    const old = x.hp || maxOf(x); x.b = mk(x.r); const m2 = maxOf(x); x.hp = { ...m2, ...Object.fromEntries(Object.entries(old).filter(([q]) => q in m2).map(([q, v]) => [q, Math.min(v, m2[q])])) }; x.hp[k] = Math.min(m2[k], c.hp); (x.loot = x.loot || {})[k] = 1; PS.equip++; } }
const SCR = +(process.env.SCRAPR || C.repair.ratio), SCRB = +(process.env.SCRAPB || C.repair.broken);   // 뜯어 수리 한 번의 회복(기본 = 지금 수리 40%·완파 20%)
const scrapVal = it => Math.max(it.hp, it.max * +(process.env.SCRAPV || 0));   // 뜯은 부품 하나의 수리량: 남은 내구, SCRAPV면 부서졌어도 최대 내구 × SCRAPV
function scrapFix(my, bag) {   // 칸 사이: 예비 칸 부품을 뜯어 수리. SCRAP=hp(기본): 뜯은 부품의 남은 내구 × SCRAPK 만큼 가장 급한 곳(바디 먼저)을 채움 / SCRAP=act: 지금 수리 1번(40%·완파 20%)
  const HP = process.env.SCRAP !== 'act', K = +(process.env.SCRAPK || 1);
  while (bag.length) { let best = null; for (const x of my) { const m = maxOf(x), h = x.hp || m, W = { body: 1.5, weapon: 1.1, weapon2: 1.1 };
      for (const k of Object.keys(m)) { if (!(m[k] > 0)) continue; const c = Math.max(0, h[k] ?? m[k]), g = (m[k] - c) / m[k] * 100 * (W[k] || 1) * (x.dead && k === 'body' ? 2 : 1); if (g >= 10 && (!best || g > best.g)) best = { g, x, k }; } }
    if (!best) return; const { x, k } = best, m = maxOf(x); if (!x.hp) x.hp = { ...m }; const c = Math.max(0, x.hp[k] ?? m[k]);
    bag.sort((p, q) => HP ? p.hp - q.hp : q.hp / q.max - p.hp / p.max); const it = HP ? bag.pop() : bag.pop();
    x.hp[k] = HP ? Math.min(m[k], c + scrapVal(it) * K) : c + (m[k] - c) * (c <= 0 ? SCRB : SCR); if (x.dead && k === 'body' && x.hp.body > 0) x.dead = false; PS.scrap++; } }
function overAfter(x, c, k) { const r = { ...x.r, weps: [...x.r.weps] }, gi = GUN_PARTS_I(k), xg = r.weps.filter(n => !isSh(n)); if (k === 'legs') r.legs = c.name; else if (k === 'head') r.head = c.name; else if (gi >= 0) { xg[gi] = c.name; r.weps = [...xg, ...r.weps.filter(isSh)]; } return SIM.loadOf(buildOf(r)).over > 0 && !(SIM.loadOf(x.b).over > 0); }   // 붙이면 과적이 되는 노획품은 안 붙임(사람도 하중 막대를 보고 피함)
const GUN_PARTS_ALL = ['weapon', 'weapon2', 'weapon3', 'weapon4'];
function city(TA, seed, o) { let my = newTeam(TA), bag = [], loss = 0, fights = 0, spoilShop = 0, k = 0, n = 0, got = 0, lostBag = 0, bossBag = 0;
  const heal = (x, r, rd) => { const m = maxOf(x); if (x.dead) { x.dead = false; x.hp = Object.fromEntries(Object.keys(m).map(q => [q, m[q] * rd])); } else if (x.hp) for (const q in m) { const c = Math.max(0, x.hp[q] ?? m[q]); x.hp[q] = c + (m[q] - c) * r; } };
  const take = () => { let c = 0; for (const x of my) if (x.loot) { for (const q in x.loot) if ((x.hp ? x.hp[q] : 1) > 0) c++; x.loot = null; } return c; };   // 달고 있는 노획 부품 중 내구가 남은 것
  const fixAll = () => my.forEach(x => { x.dead = false; x.hp = null; });
  const shopFix = () => { if (process.env.KEEPLOOT) return fixAll(); my = newTeam(TA); };   // 정비소: 전부 수리하고 처음 조립(내 부품)으로 되돌림. 사람은 낡은 노획품을 떼고 제 부품을 다시 단다고 봄
  let shopAt = null, shopBag = '[]', back = 0, shopped = 0, snap = null, tries = 0, stuck = 0, bossTry = 0, bossWin1 = -1;
  const save = () => JSON.stringify({ my: my.map(x => ({ r: x.r, hp: x.hp, dead: x.dead, loot: x.loot })), bag });
  const load = j => { const d = JSON.parse(j); my.forEach((x, i) => { const s0 = d.my[i]; x.r = s0.r; x.b = buildOf(s0.r); x.hp = s0.hp; x.dead = s0.dead; x.loot = s0.loot; }); bag = d.bag; };   // RETRY=snap: 지면 그 칸에 들어갈 때 상태로 다시(칸마다 자동 저장)
  while (k < CITYF.length && loss < 40) { n++;
    if (o.city === 'loot' && o.shops.includes(k + 1) && shopped !== k + 1) { shopped = k + 1; shopAt = k; spoilShop += take(); if (o.use !== 'boss') { spoilShop += bag.filter(c => c.hp > 0).length; bag = []; } shopFix(); shopBag = JSON.stringify(bag); }   // 바로 쓰는 쪽은 남은 노획품을 전리품으로, 몰아 쓰는 쪽은 예비 칸에 그대로   // 정비소: 전부 수리, 노획품은 전리품으로
    if (o.city === 'loot' && o.use !== 'never' && (o.use === 'now' || k === CITYF.length - 1)) { if (k === CITYF.length - 1) bossBag = bossBag || bag.length + 1e-9; equipBag(my, bag, o); if (o.scrap) scrapFix(my, bag); }
    if (process.env.RETRY === 'snap' && tries === 0) snap = save(); if (k === CITYF.length - 1) bossTry++;
    const tok = CITYF[k].match(/^(판\d)(?:x(\d))?(?:@([\d.]+))?$/), st = tok[1], T = ENEMY[st].slice(0, +(tok[2] || 3)).map(r => tok[3] ? { ...r, worn: +tok[3] } : r), kit = KITS[st];   // 칸 표기: 판1x2@.5 = 판1 상대 앞 2대, 낡음 50%
    const m = fight(my, T, seed + n * 101, kit, o.city === 'loot' ? { sup: o.sup, collect: bag, scrap: o.scrap && o.use === 'now' } : { repair: 1 }); fights++;
    if (o.city === 'loot' && o.bag > 0 && bag.length > o.bag) { bag.sort((p, q) => q.hp / q.max - p.hp / p.max); lostBag += bag.length - o.bag; bag.length = o.bag; }
    if (process.env.CDBG) console.error(`칸${k + 1} ${CITYF[k]} ${m.win ? '승' : '패'} 예비${bag.length} ` + my.map(x => x.dead ? '파괴' : ['body', 'legs', 'weapon', 'weapon2'].map(q => Math.round(pct(x, q) * 100)).join('/')).join(' | '));
    if (k === CITYF.length - 1 && bossWin1 < 0) bossWin1 = m.win;
    if (m.win) { k++; tries = 0; if (o.city === 'now') my.forEach(x => heal(x, .7, .4)); }
    else if (process.env.RETRY === 'snap') { loss++; tries++; if (tries >= +(process.env.TRYMAX || 5)) { if (process.env.BACK && shopAt != null) { back++; tries = 0; k = shopAt; my = newTeam(TA); bag = JSON.parse(shopBag); shopped = 0; continue; } stuck = 1; break; } load(snap); }   // BACK=1: 같은 칸을 TRYMAX번 지면 마지막 정비소(전부 수리)로 돌아가 거기서부터   // 같은 칸을 TRYMAX번 지면 막힘(그 상태로는 못 넘음)
    else { loss++; fixAll(); if (process.env.STOP1) break; }   // STOP1=1: 처음 지면 끝(안 지고 끝낼 확률만 잴 때 빠름)   // 진 칸부터, 모두 고친 상태(달고 있던 노획 부품은 그대로)
  }
  const end = o.city === 'loot' ? take() + bag.filter(c => c.hp > 0).length : 0;
  return { back, stuck, bossTry, bossWin1, done: k >= CITYF.length, loss, fights, spoil: spoilShop + end, spoilShop, shopped: !!shopped, boss: fights >= CITYF.length || k >= CITYF.length - 1, bossBag: Math.round(bossBag) }; }
const series = (TA, TB, seed, kit, pit) => { const o = { ...PITS[pit] }; if (o.stash) { const b = STASH[seed] || (STASH[seed] = []); b.forEach(c => { c.hp = c.max; }); o.collect = b; PS.bagIn = (PS.bagIn || 0) + b.length; } return fight(newTeam(TA), TB, seed, kit, o); };
const GUN_PARTS_I = k => ['weapon', 'weapon2', 'weapon3', 'weapon4'].indexOf(k);
function runFights(TEAMS) {   // FIGHT=판1x2@.5,판2@.6 : 온전한 팀으로 그 칸 한 경기만 N번(지원 사격 SUP, 수리 있음)
  for (const tn of (process.env.ONLY || '추천').split(',')) { const key = Object.keys(TEAMS).find(k => k.includes(tn)), out = [];
    for (const f of process.env.FIGHT.split(',')) { const tok = f.match(/^(판\d)(?:x(\d))?(?:@([\d.]+))?$/), T = ENEMY[tok[1]].slice(0, +(tok[2] || 3)).map(r => tok[3] ? { ...r, worn: +tok[3] } : r); let w = 0, lost = 0;
      for (let q = 0; q < N; q++) { const my = newTeam(TEAMS[key]), m = fight(my, T, q * 7919 + 5, KITS[tok[1]], process.env.CITY === 'loot' ? { sup: 'dead' } : { repair: 1 }); w += m.win; lost += my.reduce((a, x) => a + (x.dead ? 1 : 1 - pct(x, 'body')), 0) / 3; }
      out.push(`${f} ${Math.round(w / N * 100)}%·바디 잃음 ${Math.round(lost / N * 100)}%`); }
    console.log(key, out.join(' | ')); } process.exit(0); }
function runCity(TEAMS) { const o = { city: process.env.CITY, shop: process.env.SHOP || '6', shops: (process.env.SHOP || '6').split(',').map(Number), lootK: +(process.env.LOOTK ?? 1), sup: process.env.SUP || 'dead', use: process.env.USE || 'now', scrap: process.env.SCRAP !== '0' && process.env.SCRAP !== 'no', bag: +(process.env.BAG || 0) }, rows = [];
  for (const tn of (process.env.ONLY || '추천').split(',')) { const key = Object.keys(TEAMS).find(k => k.includes(tn)); let bk = 0, stk = 0, bT = 0, bW = 0, bN = 0, done = 0, clean = 0, loss = 0, fights = 0, spoil = 0, shopS = 0, bb = 0, nb = 0, ns = 0, sd = 0; const t0 = PS.t;
    for (let q = 0; q < N; q++) { const c = city(TEAMS[key], q * 7919 + 5, o); stk += c.stuck; bk += c.back; bT += c.bossTry; if (c.bossWin1 >= 0) { bN++; bW += c.bossWin1; } done += c.done; clean += c.loss === 0; loss += c.loss; fights += c.fights; spoil += c.spoil; shopS += c.spoilShop; bb += c.bossBag; nb += c.boss; ns += c.shopped; if (c.done) sd += c.spoil; }
    rows.push({ 팀: key, 규칙: o.city === 'now' ? '지금(70%)' : `노획(${o.use === 'now' ? '바로' : '보스에 몰아'}${o.bag ? '·예비' + o.bag : ''})·지원${o.sup}·정비소${o.shop || '없음'}`, '보스까지 감%': Math.round(nb / N * 100), '보스 만남%': Math.round(bN / N * 100), '끝냄%': Math.round(done / N * 100), '막힘%': Math.round(stk / N * 100), '정비소로 돌아감(평균)': +(bk / N).toFixed(1), '보스 첫 판 승%': bN ? Math.round(bW / bN * 100) : '-', '보스 도전 수': bN ? +(bT / bN).toFixed(1) : '-', '안 지고 끝냄%': Math.round(clean / N * 100), '평균 진 횟수': +(loss / N).toFixed(1), '경기 수': +(fights / N).toFixed(1), '전투 분': +((PS.t - t0) / N / 60).toFixed(0), '전리품(정비소, 간 판)': +(shopS / Math.max(1, ns)).toFixed(1), '전리품(끝낸 판)': clean ? +(sd / clean).toFixed(1) : '-', '보스 앞 예비 칸': +(bb / N).toFixed(1) }); }
  console.table(rows); console.log(`라운드 ${PS.r}, 85초 넘음 ${PS.long}(${(PS.long / PS.r * 100).toFixed(1)}%), 다리 부서진 채 나감 ${PS.legsOut}(85초 넘음 ${PS.legsLong}), 적 격파 ${PS.kill || 0}(바디 남음 ${PS.bodyLeft || 0}, 자폭 ${PS.boomKill || 0}) · 주운 부품 ${PS.got}·단 것 ${PS.equip}·뜯어 수리 ${PS.scrap}, 지원 사격 ${PS.sup}발·맞음 ${PS.supHit}·피해 ${PS.supDmg}`); process.exit(0); }
const team = rs => rs.map(r => { const b = buildOf(r); if (r.worn) b.worn = r.worn; if (r.rad3) b.rad3 = r.rad3; return b; });
const ld = r => { const l = SIM.loadOf(buildOf(r)); return `${l.tot}/${l.load}${l.over ? ` 과적 -${Math.round(l.spdCut * 100)}%` : ''}`; };
console.error(`[2탄 200×120 · 적재 ${WIDE ? '넓게(이족 80·4족 115·캐터필러 170)' : '지금(이족 92·4족 110·캐터필러 130)'} · 조작 ${MODE} · 각 ${N}판]`);
// 팀 직접 적기: TEAM='이족/로리카/중장갑/기관포+기관포,…' (세 대, 쉼표로). 이름은 앞부분만 적어도 됨
const TEAMX = process.env.TEAM && process.env.TEAM.split(';').map(t => t.split(',').map(x => { const [l, b, h, w] = x.split('/'), f = (q, part) => { const p = std.find(p => p.part === part && p.name.includes(q)); if (!p) throw Error('없는 부품 ' + q); return p.name; }; return { legs: f(l, 'legs'), body: f(b, 'body'), head: f(h, 'head'), weps: w.split('+').map(q => f(q, 'weapon')) }; }));
if (WHAT === 'stealth') {   // 스텔스 몸 안: 알바트로스(코어형) 저격·근접 × 대표 조합(정찰 헤드 / 능동 방어 헤드). CSET='bodyType.core.stealth=.55'로 켬
  const AB = '알바트로스 바디', HB = '유압 브레이커', VP = '바이퍼 화학 분사기', MC = '공성 철퇴', TB = '모아이 바디';
  const ME = { '스텔스 저격(이족 포+기관포)': { legs: LB, body: AB, head: HA, weps: [SC, SM] }, '스텔스 저격(4족 포+기관포)': { legs: LQ, body: AB, head: HA, weps: [SC, SM] }, '스텔스 근접(이족 창+기관포)': { legs: LB, body: AB, head: HA, weps: [HB, SM] }, '스텔스 저격(캐터 포+기관포)': { legs: LT, body: AB, head: HA, weps: [SC, SM] }, '비교: 인간형 이족 포+기관포': { legs: LB, body: SB, head: HA, weps: [SC, SM] }, '비교: 인간형 이족 창+기관포': { legs: LB, body: SB, head: HA, weps: [HB, SM] } };
  const FOE = { '이족 기관포+방패': [LB, SB, SM, SH], '이족 철퇴+방패': [LB, SB, MC, SH], '4족 저격': [LQ, SB, SC, SM], '캐터 포탑 6문': [LT, TB, SC, SC, SM, SM, SM, SM], '캐터 양팔 방패+대구경2': [LT, SB, SH, SH, SC, SC] };
  const rows = []; let sw = 0, n = 0, amb = 0, sh = 0;
  for (const mn in ME) { const A = buildOf(ME[mn]); const r = { 스텔스: mn }; for (const [hn, H] of [['정찰', HL], ['능동', HA]]) { let w = 0; for (const f in FOE) { const [lg, bd, ...wp] = FOE[f], B = buildOf({ legs: lg, body: bd, head: H, weps: wp });
      for (let q = 0; q < N; q++) { const s2 = q % 2, s = duel(s2 ? B : A, s2 ? A : B, null, null, q * 7919 + f.length * 13, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; w += s2 ? 1 - wA : wA;
        let cur = null, ch = 0; for (const e of s.events) { if (e.type === 'spot' || e.type === 'lost') { const st = e.type === 'spot' ? e.who : (e.who === 'A' ? 'B' : 'A'); if (cur && st !== cur) ch++; cur = st; } if (e.type === 'shot' && e.res === 'decoy') amb++; if (e.type === 'decoy') sh++; } sw += ch; n++; } }
    r['상대 ' + hn + ' 헤드'] = Math.round(100 * w / (N * Object.keys(FOE).length)); } rows.push(r); }
  console.table(rows); console.log(`주도권 바뀜 평균 ${(sw / n).toFixed(2)} · 잔상 1대1당 ${(sh / n).toFixed(2)} · 잔상에 쏜 탄 ${(amb / n).toFixed(2)}`); process.exit(0); }
if (WHAT === 'step') {   // 장갑 세 단계(얇게·기본·두껍게, SIM.armorStep): 같은 조립끼리 단계 맞대결 + 고정 상대 5종(기본 장갑) 평균
  const TB = '모아이 바디', MC = '공성 철퇴', VP = '바이퍼 화학 분사기', ST = ['thin', 'base', 'thick'], KO = C.armorStep.ko;
  const ME = { '이족 포탑 포+기관포': [LB, TB, SC, SM], '이족 포탑 포2': [LB, TB, SC, SC], '이족 인간형 기관포+방패': [LB, SB, SM, SH], '4족 인간형 포+기관포': [LQ, SB, SC, SM], '캐터 포탑 포2+기관포2': [LT, TB, SC, SC, SM, SM], '캐터 인간형 양팔 방패+포2': [LT, SB, SH, SH, SC, SC] };
  const FOE = { '이족 기관포+방패': [LB, SB, SM, SH], '이족 철퇴+방패': [LB, SB, MC, SH], '캐터 대구경2': [LT, SB, SC, SC], '4족 화학+기관포': [LQ, SB, VP, SM], '캐터 포탑 포+기관포4': [LT, TB, SC, SM, SM, SM, SM] };
  const mk = ([lg, bd, ...w], st) => buildOf({ legs: lg, body: bd, head: HA, weps: w, armor: st });
  const play = (x, y, sd) => { let w = 0; for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? y : x, sw ? x : y, null, null, sd + q * 31, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; w += sw ? 1 - wA : wA; } return w / N; };
  const rows = []; let sd = 1;
  for (const k in ME) { const r = { 조립: k }, B = {}; for (const st of ST) { B[st] = mk(ME[k], st); const L = SIM.loadOf(B[st]); r[KO[st] + ' mm/무게/과적'] = `${B[st].bodyStat.armor}/${Math.round(L.tot)}/${Math.round(L.over)}`; }
    r['얇게:기본'] = Math.round(100 * play(B.thin, B.base, (sd++) * 7919)); r['두껍게:기본'] = Math.round(100 * play(B.thick, B.base, (sd++) * 7919)); r['얇게:두껍게'] = Math.round(100 * play(B.thin, B.thick, (sd++) * 7919));
    for (const st of ST) { let t = 0; for (const f in FOE) t += play(B[st], mk(FOE[f], 'base'), (sd++) * 7919); r[KO[st] + ' 대 상대5'] = Math.round(100 * t / 5); }
    rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'legs') {   // 하체 셋(같은 바디·관제·무기) × 상대 5종. 지형 쓰는 비율·다리 파손은 훅(/tmp/ml/quad.cjs 같은 것)으로
  const MC = '공성 철퇴', VP = '바이퍼 화학 분사기', TB = '모아이 바디';
  const ME = { '4족 포+기관포': [LQ, SB, HL, SC, SM], '이족 포+기관포': [LB, SB, HL, SC, SM], '캐터 포+기관포': [LT, SB, HL, SC, SM] };
  const FOE = { '이족 기관포+방패': [LB, SB, HA, SM, SH], '이족 철퇴+방패': [LB, SB, HA, MC, SH], '캐터 대구경2': [LT, SB, HA, SC, SC], '4족 화학+기관포': [LQ, SB, HA, VP, SM], '캐터 포탑 포+기관포4': [LT, TB, HA, SC, SM, SM, SM, SM] };
  const mk = ([lg, bd, hd, ...w]) => buildOf({ legs: lg, body: bd, head: hd, weps: w }), rows = []; let sd = 1;
  for (const k in ME) { const r = { 조립: k }; let t = 0; for (const f in FOE) { let w = 0; for (let q = 0; q < N; q++) { const sw = q % 2, A = mk(ME[k]), B = mk(FOE[f]), s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; w += sw ? 1 - wA : wA; } r[f] = Math.round(100 * w / N); t += w / N; } r.평균 = Math.round(100 * t / 5); rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'mace') {   // 철퇴+방패 원인 찾기: 기관포 든 상대별 승률, 철퇴(무기) 부서진 비율·시각, 부서진 뒤 이긴 비율
  const MC = '공성 철퇴', ME = buildOf({ legs: LB, body: SB, head: HA, weps: [MC, SH] });
  const FOE = { '이족 기관포+방패': [LB, SM, SH], '이족 기관포2': [LB, SM, SM], '4족 기관포2': [LQ, SM, SM], '캐터 기관포4': [LT, SM, SM, SM, SM], '이족 포+기관포': [LB, SC, SM], '캐터 대구경2': [LT, SC, SC] };
  const rows = []; let sd = 1;
  for (const f in FOE) { const [lg, ...w] = FOE[f], B = buildOf({ legs: lg, body: SB, head: HA, weps: w }); let win = 0, br = 0, bt = 0, brWin = 0, blk = 0, hitW = 0, hits = 0;
    for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : ME, sw ? ME : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? 'B' : 'A', M = s[me], wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5, mw = sw ? 1 - wA : wA; win += mw;
      const gp = M.guns.find(g => g.w.kind === '근접'), broke = gp && M.hp[gp.part] <= 0; if (broke) { br++; brWin += mw; const e = s.events.find(e => e.type === 'shot' && e.who !== me && e.part === gp.part && M); }
      for (const e of s.events) if (e.type === 'shot' && e.who !== me && e.dmg > 0) { hits++; if (e.res === 'block') blk++; if (gp && e.part === gp.part) hitW++; } }
    rows.push({ 상대: f, '철퇴+방패 승': Math.round(100 * win / N), '철퇴 부서짐': Math.round(100 * br / N), '부서진 판 승': br ? Math.round(100 * brWin / br) : '-', '맞은 탄 중 방패': Math.round(100 * blk / Math.max(1, hits)), '맞은 탄 중 철퇴': Math.round(100 * hitW / Math.max(1, hits)) }); }
  console.table(rows); process.exit(0); }
if (WHAT === 'chem') {   // 분사기를 하체 셋에: 상대 유형별 승률. 사거리 안 시간·분사 횟수는 훅 /tmp/ml/chem.cjs, 상대 묶음은 ONLYF로
  const MC = '공성 철퇴', VP = '바이퍼 화학 분사기', SR2 = '4연장 미사일';
  const ME = { '캐터 분사기+기관포': [LT, VP, SM], '이족 분사기+기관포': [LB, VP, SM], '4족 분사기+기관포': [LQ, VP, SM] };
  const FOE = { '근접·방패: 이족 철퇴+방패': [LB, HA, MC, SH], '근접·방패: 이족 기관포+방패': [LB, HA, SM, SH], '대구경: 캐터 대구경2': [LT, HA, SC, SC], '저격: 4족 정찰 포+기관포': [LQ, HL, SC, SM], '미사일: 캐터 미사일2': [LT, HA, SR2, SR2] };
  const F = process.env.ONLYF ? Object.fromEntries(Object.entries(FOE).filter(([k]) => k.startsWith(process.env.ONLYF))) : FOE, rows = []; let sd = 1;
  for (const k in ME) { const [lg, ...w] = ME[k], A = buildOf({ legs: lg, body: SB, head: HA, weps: w }), r = { 조립: k }; for (const f in F) { const [fl, fh, ...fw] = F[f], B = buildOf({ legs: fl, body: SB, head: fh, weps: fw }); let v = 0; for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; v += sw ? 1 - wA : wA; } r[f] = Math.round(100 * v / N); } rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'booster') {   // 등 부스터(C.booster): 내 조립에 부스터 있음/없음 × 상대 5, 승률·1대1당 대시 수·맞은 비율
  const MC = '공성 철퇴', TB = '모아이 바디';
  const ME = { '이족 기관포+방패': [LB, SB, HA, SM, SH], '이족 포+기관포': [LB, SB, HL, SC, SM], '4족 포+기관포': [LQ, SB, HL, SC, SM], '이족 철퇴+방패': [LB, SB, HA, MC, SH], '캐터 포2': [LT, SB, HA, SC, SC] };
  const FOE = { '이족 포+기관포': [LB, SB, HL, SC, SM], '캐터 포탑 포2': [LT, TB, HA, SC, SC], '4족 포+기관포': [LQ, SB, HL, SC, SM], '이족 철퇴+방패': [LB, SB, HA, MC, SH], '캐터 미사일2': [LT, SB, HA, SR, SR] };
  const rows = []; let sd = 1;
  for (const k in ME) for (const bo of [0, 1]) { const [lg, bd, hd, ...w] = ME[k], A = { ...buildOf({ legs: lg, body: bd, head: hd, weps: w }), ...(bo ? { booster: 1 } : {}) }, r = { 조립: k, 부스터: bo ? '있음' : '없음' }; let t = 0, dash = 0, hit = 0, sh = 0, n = 0;
    for (const f in FOE) { const [fl, fb, fh, ...fw] = FOE[f], B = buildOf({ legs: fl, body: fb, head: fh, weps: fw }); let v = 0;
      for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? 'B' : 'A'; const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; v += sw ? 1 - wA : wA; n++;
        for (const e of s.events) { if (e.type === 'boost' && e.who === me) dash++; if (e.type === 'shot' && e.who !== me) { sh++; if (e.res && e.res !== 'miss' && e.res !== 'dodge' && e.res !== 'decoy') hit++; } } }
      r[f] = Math.round(100 * v / N); t += v / N; }
    r.평균 = Math.round(100 * t / 5); r['대시/판'] = +(dash / n).toFixed(1); r['맞은%'] = Math.round(100 * hit / Math.max(1, sh)); rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'support') {   // 지원 사격 탄 고르기(C.support.ammo): 지원 기체(포·분사기) × 상대, 탄마다 승률·지원 한 번 피해
  C.support.ammo = 1; const SUP = { '지원 포': [LB, SB, HA, SC], '지원 분사기': [LB, SB, HA, VP], '지원 기관포': [LB, SB, HA, SM] }, ME = [LB, SB, HA, SM, SH];
  const FOE = { '캐터 모아이 포': [LT, '모아이 바디', HA, SC], '이족 철퇴+방패': [LB, SB, HA, '공성 철퇴', SH], '4족 포+기관포': [LQ, SB, HL, SC, SM] };
  const A = buildOf({ legs: ME[0], body: ME[1], head: ME[2], weps: ME.slice(3) }), rows = []; let sd = 1;
  for (const sk in SUP) { const [l, b, h, ...w] = SUP[sk], sb = buildOf({ legs: l, body: b, head: h, weps: w }); DOPT = { support: { A: { build: sb, name: sk } } };
    const ks = SUP[sk].includes(VP) ? ['없음', 'acid', 'fire', 'emp', 'slow'] : ['없음', 'ap', 'he'];
    for (const k of ks) { SUPAM = k === '없음' ? null : k; C.support.ammo = k === '없음' ? 0 : 1; const r = { 지원: sk, 탄: k }; let dm = 0, nn = 0;
      for (const f in FOE) { const [fl, fb, fh, ...fw] = FOE[f], B = buildOf({ legs: fl, body: fb, head: fh, weps: fw }); let v = 0;
        for (let q = 0; q < N; q++) { const s = duel(A, B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE); v += s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; for (const e of s.events) if (e.type === 'support' && e.who === 'A') dm += e.dmg; nn++; }
        r[f] = Math.round(100 * v / N); } r['지원 피해/판'] = Math.round(dm / nn); rows.push(r); } }
  console.table(rows); process.exit(0); }
if (WHAT === 'supstr') {   // 지원 사격 세기(윤호 12-25 "너무 강함", "식별 안 됐는데 명중"): 지원 기체 × 상대, 지원 있음/없음 승률·한 번 피해(상대 전체 내구 %)·명중률·못 찾은 채 쏜 비율. SUPAT=초 이면 사람처럼 그 시각에 바로 누름(찾았든 말든)
  const SUP = { '지원 포': [LB, SB, HA, SC], '지원 포2': [LT, TB, HA, SC, SC], '지원 미사일': [LB, SB, HA, SR], '지원 기관포': [LB, SB, HA, SM] }, ME = [LB, SB, HA, SM, '팔 방패'];
  const FOE = { '캐터 모아이 포': [LT, TB, HA, SC], '이족 기관포+방패': [LB, SB, HA, SM, '팔 방패'], '4족 포+기관포': [LQ, SB, HL, SC, SM] };
  const A = buildOf({ legs: ME[0], body: ME[1], head: ME[2], weps: ME.slice(3) }), rows = []; let sd = 1;
  const tot = b => Object.values(b.max).reduce((x, y) => x + (y || 0), 0);
  for (const sk of ['없음', ...Object.keys(SUP)]) { const r = { 지원: sk }; let dm = 0, nn = 0, sh = 0, hit = 0, blind = 0, fired = 0, pct = 0;
    if (sk === '없음') DOPT = null; else { const [l, b, h, ...w] = SUP[sk]; DOPT = { support: { A: { build: buildOf({ legs: l, body: b, head: h, weps: w }), name: sk } } }; }
    for (const f in FOE) { const [fl, fb, fh, ...fw] = FOE[f], B = buildOf({ legs: fl, body: fb, head: fh, weps: fw }); let v = 0, sdd = sd;
      for (let q = 0; q < N; q++) { const s = duel(A, B, null, null, (sdd++) * 7919, { A: false, B: false }, null, MODE, MODE); v += s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; nn++;
        let d1 = 0, any = 0; for (const e of s.events) if (e.type === 'support' && e.who === 'A') { any = 1; sh++; if (e.res !== 'miss') hit++; if (e.blind) blind++; d1 += e.dmg; } if (any) { fired++; dm += d1; pct += d1 / tot(s.B); } }
      r[f] = Math.round(100 * v / N); }
    sd += 1000; r['쏜 판'] = Math.round(100 * fired / nn) + '%'; r['한 번 피해'] = fired ? Math.round(dm / fired) : 0; r['상대 전체 내구 %'] = fired ? (100 * pct / fired).toFixed(1) : 0; r.명중 = sh ? Math.round(100 * hit / sh) + '%' : '-'; r['못 찾고 쏨'] = sh ? Math.round(100 * blind / sh) + '%' : '-'; rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'yunho') {   // 윤호 12-25 시험장 설정 평가: 윤호 조립(캐터 모아이 컬버린3+미사일3) × 도전 조립. 판 길이·90초 넘김·하체 파손·미사일 발수. CSET·MSTAT로 설정을 바꿔 같은 표를 두 번 잼
  const SR2 = '4연장 미사일', HS = '팔 방패', ME = { '윤호: 캐터 모아이 포3+미사일3': [LT, TB, HA, SC, SC, SC, SR2, SR2, SR2] };
  const FOE = { '상대: 캐터 모아이 포3+기관포3': [LT, TB, HA, SC, SC, SC, SM, SM, SM], '캐터 모아이 포6': [LT, TB, HA, SC, SC, SC, SC, SC, SC], '캐터 모아이 미사일6': [LT, TB, HA, SR2, SR2, SR2, SR2, SR2, SR2], '캐터 모아이 포2': [LT, TB, HA, SC, SC], '4족 정찰 포+기관포': [LQ, SB, HL, SC, SM], '4족 미사일+기관포': [LQ, SB, HL, SR2, SM], '이족 철퇴+방패': [LB, SB, HA, MC, HS], '이족 기관포+방패': [LB, SB, HA, SM, HS], '캐터 로리카 포2+방패2': [LT, SB, HA, SC, SC, HS, HS] };
  const all = { ...ME, ...FOE }, rows = []; let sd = 1;
  const one = (ka, kb) => { const [la, ba, ha, ...wa] = all[ka], [lb, bb, hb, ...wb] = all[kb], A = buildOf({ legs: la, body: ba, head: ha, weps: wa }), B = buildOf({ legs: lb, body: bb, head: hb, weps: wb }); let v = 0, t = 0, to = 0, lgA = 0, lgB = 0, ms = 0;
    for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? 'B' : 'A', fo = sw ? 'A' : 'B'; const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; v += sw ? 1 - wA : wA;
      t += s.time; if (!s.A.dead && !s.B.dead) to++; if (s[me].hp.legs <= 0) lgA++; if (s[fo].hp.legs <= 0) lgB++; for (const e of s.events) if (e.type === 'shot' && e.kind === '미사일') ms++; }
    return { 짝: `${ka} 대 ${kb}`, 앞쪽승: Math.round(100 * v / N), 판초: Math.round(t / N), '안 끝남': Math.round(100 * to / N) + '%', 앞쪽다리파손: Math.round(100 * lgA / N) + '%', 뒤쪽다리파손: Math.round(100 * lgB / N) + '%', 미사일발: Math.round(ms / N) }; };
  for (const f in FOE) rows.push(one(Object.keys(ME)[0], f));
  for (const f of ['캐터 모아이 미사일6', '캐터 모아이 포6']) for (const g of ['4족 정찰 포+기관포', '이족 철퇴+방패', '캐터 모아이 포2', '캐터 로리카 포2+방패2']) rows.push(one(f, g));
  console.table(rows); process.exit(0); }
if (WHAT === 'missile') {   // 미사일 탄막: 미사일 조립 × 상대(4족 옥상·스텔스·방패 등) 승률, 1대1당 무너진 건물·남은 엄폐물. MSTAT로 미사일 숫자 바꿈
  const SR2 = '4연장 미사일', AB = '알바트로스 바디', MC = '공성 철퇴';
  const ME = { '캐터 미사일2': [LT, SB, HA, SR2, SR2], '이족 미사일+기관포': [LB, SB, HA, SR2, SM] };
  const FOE = { '4족 정찰 포+기관포': [LQ, SB, HL, SC, SM], '스텔스 저격(이족)': [LB, AB, HA, SC, SM], '이족 철퇴+방패': [LB, SB, HA, MC, SH], '캐터 대구경2': [LT, SB, HA, SC, SC], '이족 기관포+방패': [LB, SB, HA, SM, SH] };
  const rows = []; let sd = 1, br = 0, n = 0, cov = 0, legB = 0, quads = 0, aps = 0, mshots = 0;
  for (const k in ME) { const [lg, bd, hd, ...w] = ME[k], A = buildOf({ legs: lg, body: bd, head: hd, weps: w }), r = { 조립: k }; let t = 0;
    for (const f in FOE) { const [fl, fb, fh, ...fw] = FOE[f], B = buildOf({ legs: fl, body: fb, head: fh, weps: fw }); let v = 0;
      for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? 'B' : 'A', fo = sw ? 'A' : 'B'; const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; v += sw ? 1 - wA : wA; n++;
        br += s.events.filter(e => e.type === 'coverBroken').length; cov += s.covers.filter(c => c.hp > 0).length / Math.max(1, s.covers.length); if (s[fo].b.legs === '4족') { quads++; if (s[fo].hp.legs <= 0) legB++; }
        for (const e of s.events) { if (e.type === 'shot' && e.who === me && e.kind === '미사일') mshots++; if (e.type === 'aps' && e.foe === me && e.ok) aps++; } }
      r[f] = Math.round(100 * v / N); t += v / N; } r.평균 = Math.round(100 * t / 5); rows.push(r); }
  console.table(rows); console.log(`1대1당 무너진 엄폐물 ${(br / n).toFixed(1)} · 끝에 남은 엄폐물 ${Math.round(100 * cov / n)}% · 상대 4족 다리 파손 ${Math.round(100 * legB / Math.max(1, quads))}% · 미사일 발/1대1 ${(mshots / n).toFixed(1)} · 요격 성공 ${(100 * aps / Math.max(1, mshots)).toFixed(0)}%`); process.exit(0); }
if (WHAT === 'armor') {   // 장갑 막대 안: 얇게+무기 가득 vs 두껍게+무기 둘(같은 하체·바디), 이족·4족 포탑형이 몇 mm에서 실리는지
  const TB = '모아이 바디', MIN = 20, MAX = 200, fits = x => SIM.loadOf(buildOf(x)).over <= 0;
  const maxArm = x => { let a = -1; for (let m = MIN; m <= MAX; m += 2) if (fits({ ...x, armor: m })) a = m; return a; };
  const rows = [];
  for (const [lg, ln] of [[LB, '이족'], [LQ, '4족'], [LT, '캐터']]) for (const [bd, bn, n] of [[SB, '인간형', 4], [TB, '포탑형', lg === LT ? 6 : 4]]) {
    const two = { legs: lg, body: bd, head: HA, weps: [SC, SM] }, a2 = maxArm(two);
    let full = null; for (let k = n; k >= 1; k--) { const w = [SC, ...Array(k - 1).fill(SM)], x = { legs: lg, body: bd, head: HA, weps: w, armor: MIN }; if (fits(x)) { full = x; break; } }
    const r = { 하체: ln, 바디: bn, '기본 장갑에 포+기관포': fits(two) ? '됨' : '과적', '포+기관포 최대 두께': a2 < 0 ? '불가' : a2 + 'mm', '20mm에 싣는 무기': full ? full.weps.length + '개(포1+기관포' + (full.weps.length - 1) + ')' : '불가' };
    if (full && a2 >= 0) { let w = 0; const A = buildOf(full), B = buildOf({ ...two, armor: a2 }); for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, q * 7919 + 11, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; w += sw ? 1 - wA : wA; } r['얇게+가득 승률'] = Math.round(100 * w / N); }
    rows.push(r); }
  console.table(rows); process.exit(0); }
if (WHAT === 'load') {   // 적재 표: 기본 조립 무게와 과적, 하체·바디별 과적 없이 싣는 포 수
  const TB = '모아이 바디', HB = '유압 브레이커', VP = '바이퍼 화학 분사기', show = (n, x) => { const b = buildOf(x), L = SIM.loadOf(b); return { 조립: n, 무게: Math.round(L.tot), 적재: L.load, 과적: Math.round(L.over), 속도: L.spdCut ? '-' + Math.round(L.spdCut * 100) + '%' : '' }; };
  const rows = [show('3탄 1호 이족 인간형 기관포2+창', { legs: LB, body: SB, head: HA, weps: [SM, HB, SM] }), show('3탄 2호 캐터 포탑 포+분사기', { legs: LT, body: TB, head: HA, weps: [SC, VP] }), show('3탄 3호 4족 인간형 포+기관포', { legs: LQ, body: SB, head: HL, weps: [SC, SM] }),
    show('캐터 인간형 포2', { legs: LT, body: SB, head: HA, weps: [SC, SC] }), show('캐터 포탑 포2+기관포4', { legs: LT, body: TB, head: HA, weps: [SC, SC, SM, SM, SM, SM] }), show('캐터 포탑 포6', { legs: LT, body: TB, head: HA, weps: [SC, SC, SC, SC, SC, SC] }), show('캐터 양팔 방패+포2', { legs: LT, body: SB, head: HA, weps: [SH, SH, SC, SC] })];
  console.table(rows); const mx = [];
  for (const [lg, ln] of [[LB, '이족'], [LQ, '4족'], [LT, '캐터필러']]) for (const [bd, bn, n] of [[SB, '인간형', 4], [TB, '포탑형', lg === LT ? 6 : 4]]) { const r = { 하체: ln, 바디: bn }; for (const [wn, wk] of [['포', SC], ['미사일', SR], ['기관포', SM]]) { let k = 0; for (let i = 1; i <= n; i++) if (SIM.loadOf(buildOf({ legs: lg, body: bd, head: HA, weps: Array(i).fill(wk) })).over <= 0) k = i; r[wn + ' 과적 없이'] = k + '/' + n; } mx.push(r); }
  console.table(mx); process.exit(0); }
if (WHAT === 'twohand') {   // 양손 근접 셋(2026-12-25 윤호 "붙고나서도 데미지가 너무약해"): 3탄 스위치를 켠 채 상대별 승률과 처음 때린 때까지 잃은 바디, 한 방·붙은 뒤 초당 피해. MSTAT·CSET으로 숫자 바꿈
  Object.assign(C.aim.smash, { trait: 1 }); C.jump4.on = 1; C.shield.knock = 4; C.roof.seek = 1; C.blast.k = .24; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55;   // lab-in-trial.js와 같은 값
  Object.assign(C.weapons[SR], { mag: 10, rof: 4, reload: 10, dmg: 12, coverMul: 3 });
  const AB = '알바트로스 바디', MB = '모아이 바디', ME = {}, LG = { 이족: LB, '4족': LQ, 캐터: LT };
  for (const l of (process.env.LEGS || '이족,4족,캐터').split(',')) for (const m of ['랜스', '할버드', '바디시']) ME[`${m} ${l}`] = [LG[l], SB, m];
  for (const m of ['도검', '도끼', '공성 철퇴(장갑 파괴)', '유압 브레이커']) ME[`${m}+방패 이족`] = [LB, SB, m, SH];
  if (process.env.COMBO) { for (const k in ME) delete ME[k]; for (const m of ['랜스', '할버드', '바디시']) Object.assign(ME, { [m + '+기관포2 이족']: [LB, SB, m, SM, SM], [m + '+포+화학 캐터']: [LT, SB, m, SC, VP], [m + '+미사일+기관포 4족']: [LQ, SB, m, SR, SM] }); }   // COMBO=1: 양손에 총을 함께 단 조립
  const FOE = { '이족 기관포2': [LB, SB, SM, SM], '이족 기관포+방패': [LB, SB, SM, SH], '이족 철퇴+방패': [LB, SB, '공성 철퇴(장갑 파괴)', SH], '4족 포+기관포': [LQ, SB, SC, SM], '4족 화학+기관포': [LQ, SB, VP, SM], '4족 미사일+기관포': [LQ, SB, SR, SM], '캐터 포2': [LT, SB, SC, SC], '캐터 방패벽 포2': [LT, SB, SH, SH, SC, SC], '캐터 모아이 포2+기관포': [LT, MB, SC, SC, SM], '이족 스텔스 기관포2': [LB, AB, SM, SM] };
  if (process.env.HARD) { for (const k in FOE) delete FOE[k]; Object.assign(FOE, { '4족 화학2': [LQ, SB, VP, VP], '4족 화학+포': [LQ, SB, VP, SC], '4족 화학+기관포+방패': [LQ, SB, VP, SM, SH], '캐터 화학+포2': [LT, SB, VP, SC, SC], '캐터 모아이 미사일6': [LT, MB, SR, SR, SR, SR, SR, SR], '캐터 모아이 포3+화학': [LT, MB, SC, SC, SC, VP], '캐터 모아이 기관포6': [LT, MB, SM, SM, SM, SM, SM, SM], '이족 스텔스 화학+기관포': [LB, AB, VP, SM], '이족 철퇴+화학': [LB, SB, '공성 철퇴(장갑 파괴)', VP], '캐터 철퇴+방패+포': [LT, SB, '공성 철퇴(장갑 파괴)', SH, SC] , '두껍게 캐터 철퇴+방패+포': [LT, SB, '공성 철퇴(장갑 파괴)', SH, SC, 'thick'], '두껍게 4족 화학+기관포+방패': [LQ, SB, VP, SM, SH, 'thick'], '두껍게 캐터 화학+포+방패': [LT, SB, VP, SC, SH, 'thick'], '두껍게 이족 철퇴+방패+화학': [LB, SB, '공성 철퇴(장갑 파괴)', SH, VP, 'thick'], '4족 할버드+화학': [LQ, SB, '할버드', VP], '이족 랜스+기관포2': [LB, SB, '랜스', SM, SM], '캐터 바디시+포+화학': [LT, SB, '바디시', SC, VP] }); }   // HARD=1: 양손을 잡으려고 짠 상대
  const mk = ([l, b, ...w]) => buildOf({ legs: l, body: b, head: HA, weps: w.filter(q => q !== 'thick'), armor: w.includes('thick') ? 'thick' : 'base' }), rows = [], sum = []; let sd = 1;
  if (process.env.FOES) for (const k in FOE) if (!process.env.FOES.split(',').includes(k)) delete FOE[k];
  for (const k in ME) { if (process.env.ONLY && !process.env.ONLY.split(',').some(o => k.includes(o))) continue; const r = { 조립: k }, x = mk(ME[k]), q = { n: 0, never: 0, t: 0, lost: 0, hit: 0, sw: 0, dmg: 0, near: 0, len: 0, lostW: 0, win: 0, res: {} };
    for (const f in FOE) { const y = mk(FOE[f]); let w = 0; for (let i = 0; i < N; i++) { const s = duel(x, y, null, null, sd * 7919 + i * 31, { A: false, B: false }, null, MODE, MODE), ev = s.events.filter(e => e.who === 'A' && e.kind === '근접' && e.type === 'shot');
        w += s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; q.n++; q.len += s.time; if (s.A.st.weaponLost) q.lostW++; if (!ev.length) q.never++; else { q.t += ev[0].t; q.near += s.time - ev[0].t; }
        for (const e of ev) { q.sw++; q.res[e.res] = (q.res[e.res] || 0) + 1; if (e.dmg > 0 && !['cover'].includes(e.res)) { q.hit++; q.dmg += e.dmg; if (e.part === 'body') q.max = Math.max(q.max || 0, e.dmg); if (s.events.some(v => v.who === 'B' && v.t === e.t && (v.type === 'broken' || v.type === 'armLost'))) q.brk = (q.brk || 0) + 1; } } } sd++; r[f] = Math.round(w / N * 100); q.win += w / N; }
    r.평균 = Math.round(q.win * 100 / Object.keys(FOE).length); rows.push(r); const g = q.n - q.never || 1; sum.push({ 조립: k, '첫 타격(초)': +(q.t / g).toFixed(1), '한 번도 못 침%': Math.round(q.never / q.n * 100), '1대1당 휘두름': +(q.sw / q.n).toFixed(1), '맞은 비율%': Math.round(q.hit / (q.sw || 1) * 100), '맞은 한 방 피해': +(q.dmg / (q.hit || 1)).toFixed(1), '바디 한 방 최대': Math.round(q.max || 0), '맞으면 부위가 부서짐%': Math.round((q.brk || 0) / (q.hit || 1) * 100), '붙은 뒤 초당 피해': +(q.dmg / (q.near || 1)).toFixed(1), '무기 잃음%': Math.round(q.lostW / q.n * 100), '1대1 길이': Math.round(q.len / q.n), 결과: Object.entries(q.res).map(([a, b]) => a + Math.round(b / q.sw * 100)).join(' ') }); }
  console.table(rows); console.table(sum); process.exit(0); }
if (WHAT === 'melee') {   // 근접 8종 표(TRIAL-v0 44장): 근접 조립 × 원거리 상대 4 승률, 근접끼리 맞대결. 관제 모듈은 모두 중장갑 헤드
  const ONE = ['도검', '도끼', '공성 철퇴', '공성 철퇴(장갑 파괴)', '유압 브레이커'], TWO = ['랜스', '할버드', '바디시'], ME = {};
  for (const m of ONE) { ME[m + '+방패(이족)'] = [LB, m, SH]; ME[m + '+기관포(이족)'] = [LB, m, SM]; }
  for (const m of TWO) ME[m + '(이족)'] = [LB, m];
  for (const m of ['도검', '공성 철퇴', '유압 브레이커', '랜스']) { ME[m + (TWO.includes(m) ? '' : '+방패') + '(4족)'] = TWO.includes(m) ? [LQ, m] : [LQ, m, SH]; ME[m + (TWO.includes(m) ? '' : '+방패') + '(캐터)'] = TWO.includes(m) ? [LT, m] : [LT, m, SH]; }
  const FOE = { '이족 기관포+방패': [LB, SM, SH], '캐터 대구경2': [LT, SC, SC], '4족 화학+기관포': [LQ, VP, SM], '캐터 방패 벽(양팔 방패+대구경2)': [LT, SH, SH, SC, SC] };
  const mk = ([lg, ...w]) => buildOf({ legs: lg, body: SB, head: HA, weps: w }), fb = Object.fromEntries(Object.entries(FOE).map(([k, v]) => [k, mk(v)])), mb = Object.fromEntries(Object.entries(ME).map(([k, v]) => [k, mk(v)]));
  const play = (x, y, sd) => { let w = 0, len = 0; for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? y : x, sw ? x : y, null, null, sd + q * 31, { A: false, B: false }, null, MODE, MODE); const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; w += sw ? 1 - wA : wA; len += s.time; } return [w / N, len / N]; };
  const rows = [], keys = Object.keys(ME); let sd = 1;
  for (const k of keys) { const r = { 근접: k }; let t = 0, L = 0; for (const f in fb) { const [w, l] = play(mb[k], fb[f], (sd++) * 7919); r[f] = Math.round(100 * w); t += w; L += l; } r.원거리평균 = Math.round(100 * t / 4); r.길이 = Math.round(L / 4); rows.push(r); }
  console.table(rows);
  const MM = keys.filter(k => k.endsWith('(이족)') && !k.includes('기관포')), mm = [];
  const short = k => k.replace('(이족)', '').replace('+방패', '+방').replace('플라즈마 절단기', '플라즈마').replace('유압 브레이커', '창').replace('공성 철퇴', '철퇴');
  const res = {}; for (let i = 0; i < MM.length; i++) for (let j = i + 1; j < MM.length; j++) { const [w] = play(mb[MM[i]], mb[MM[j]], (sd++) * 104729); res[MM[i] + '|' + MM[j]] = w; res[MM[j] + '|' + MM[i]] = 1 - w; }
  for (const a of MM) { const r = { '': short(a) }; let t = 0; for (const b of MM) { r[short(b)] = a === b ? '-' : Math.round(100 * res[a + '|' + b]); if (a !== b) t += res[a + '|' + b]; } r.평균 = Math.round(100 * t / (MM.length - 1)); mm.push(r); } console.table(mm);
  process.exit(0); }
if (WHAT === 'trace') { (await import('./tactic-trace.mjs')).default({ SIM, C, buildOf, ROOT, require }); process.exit(0); }
if (WHAT === 'tactic') { (await import('./tactic-measure.mjs')).default({ SIM, C, buildOf, duel, N, MODE, ROOT, require }); process.exit(0); }   // 상식적인 움직임 켬·끔 비교(docs/TACTICS.md)
if (WHAT === 'tod') { (await import('./tod-measure.mjs')).default({ SIM, C, buildOf, duel, N, MODE, ROOT, require }); process.exit(0); }   // 전투 시간대 비교(docs/TIME-OF-DAY.md)
if (WHAT === 'legsrc') {   // 하체가 얼마나 빨리, 무엇에 부서지는가(윤호 12-25 "다리가 너무 쉽게 파괴되는 느낌"): 3탄 값 + 빠른 이족·4족. SIM_PATH=부위별 기록 감싸개(s._lg)가 필요
  Object.assign(C.aim.smash, { trait: 1 }); Object.assign(C.jump4, { on: 1, h: 7, over: 7 }); Object.assign(C.shield, { knock: 6, pen: .3 }); C.roof.seek = 1; C.roof.high = 1; C.blast.k = .18; C.multiFire = 0; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55; if (C.tactic) C.tactic.on = 1; if (SIM.fastOn) SIM.fastOn();
  Object.assign(C.aim.phys.chem.slow, { spd: .12, dur: 5 }); Object.assign(C.weapons[SR], { mag: 8, rof: 4, reload: 12, dmg: 25, coverMul: 3 });
  const TB = '모아이 바디', AB = '알바트로스 바디', MC = '공성 철퇴';
  const B = { '캐터 모아이 포3+미사일3': [LT, TB, HA, SC, SC, SC, SR, SR, SR], '캐터 모아이 포2+기관포4': [LT, TB, HA, SC, SC, SM, SM, SM, SM], '캐터 로리카 포2+방패2': [LT, SB, HA, SC, SC, SH, SH], '캐터 로리카 포+분사기': [LT, SB, HA, SC, VP], '4족 정찰 포+기관포': [LQ, SB, HL, SC, SM], '4족 미사일+기관포': [LQ, SB, HL, SR, SM], '4족 화학+포': [LQ, SB, HL, VP, SC], '이족 기관포+방패': [LB, SB, HA, SM, SH], '이족 포+기관포': [LB, SB, HL, SC, SM], '이족 할버드+기관포': [LB, SB, HA, '할버드', SM] };
  const K = Object.keys(B), bo = k => { const [l, b, h, ...w] = B[k]; return buildOf({ legs: l, body: b, head: h, weps: w }); }, R = {}, LEG = { '이족 하체': '이족', '4족 하체': '4족', '캐터필러 하체': '캐터' }; let sd = 1;
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(bo(sw ? K[j] : K[i]), bo(sw ? K[i] : K[j]), null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE);
    for (const [side, k] of [['A', sw ? K[j] : K[i]], ['B', sw ? K[i] : K[j]]]) { const g = LEG[B[k][0]], r = R[g] || (R[g] = { n: 0, brk: 0, t: [], first: {}, src: {}, len: 0 }), o = s._lg[side]; r.n++; r.len += s.time; if (o.brk != null) { r.brk++; r.t.push(o.brk); } if (o.first) r.first[o.first] = (r.first[o.first] || 0) + 1; for (const x in o.src) r.src[x] = (r.src[x] || 0) + o.src[x]; } }
  const md = v => v.length ? v.slice().sort((x, y) => x - y)[Math.floor(v.length / 2)].toFixed(0) : '-';
  for (const g in R) { const r = R[g], tot = Object.values(r.src).reduce((x, y) => x + y, 0), fs = Object.entries(r.first).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${Math.round(100 * v / r.n)}%`).join(', ');
    console.log(`${g}: ${r.n}판, 하체 부서짐 ${Math.round(100 * r.brk / r.n)}%, 부서진 때 중앙 ${md(r.t)}초(판 길이 평균 ${Math.round(r.len / r.n)}초), 먼저 부서진 부위 ${fs}`);
    console.log('   하체 피해 출처: ' + Object.entries(r.src).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${Math.round(100 * v / tot)}%`).join(', ')); }
  process.exit(0); }
if (WHAT === 'infuse') {   // 속성 장치(윤호 12-26, docs/ELEMENTS.md): 어둑시니(예고 공격 켬, 같은 조립 셋이 차례로)와 보통 상대 다섯(1대1)에게 안 단 것 / 예전 분사기 / 장치를 가벼운 무기·큰 무기에 단 것. PART=boss|foe|time|armor 하나만
  require(R('prototype/tactics.js')); require(R('prototype/boss-ai.js')).install(SIM); C.titan.on = 1; if (SIM.fastOn) SIM.fastOn(); if (C.ammoHE) C.ammoHE.on = 1; C.rush.on = 1;
  Object.assign(C.aim.smash, { trait: 1 }); Object.assign(C.jump4, { on: 1, h: 7, over: 7 }); Object.assign(C.shield, { knock: 6, pen: .3 }); C.roof.seek = 1; C.roof.high = 1; C.blast.k = .18; C.multiFire = 0; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55; C.tactic.on = 1;
  Object.assign(C.aim.phys.chem.slow, { spd: .12, dur: 5 }); Object.assign(C.weapons[SR], { mag: 8, rof: 4, reload: 12, dmg: 25, coverMul: 3 }); C.infuse.on = 1;
  const MC = '공성 철퇴', TB = '모아이 바디', KO = { acid: '부식', fire: '화염', emp: '전기', cold: '빙결' }, EL = Object.keys(KO), P = process.env.PART;
  // 조립 = [하체, 바디, 머리, 큰 무기, 가벼운 무기, …]. dev = { 무기 번호: 속성 }, arm = 속성 장갑
  const mk = (b, dev = {}, arm, more = []) => { const q = buildOf({ legs: b[0], body: b[1], head: b[2], weps: [...b.slice(3), ...more] }); q.weapons.forEach((w, i) => { if (dev[i]) w.inf = dev[i]; }); if (arm) q.elArmor = arm; return q; };
  const BASE = { '이족 포+기관포': [LB, SB, HL, SC, SM], '4족 포+기관포': [LQ, SB, HL, SC, SM], '이족 철퇴+기관포': [LB, SB, HA, MC, SM] }, WAY = { 없음: [], '예전 분사기': [{}, null, [VP]] };
  if (process.env.K) for (const k in BASE) if (!k.startsWith(process.env.K)) delete BASE[k];   // K='이족 포'처럼 조립 하나만(나눠서 동시에 돌릴 때)
  for (const e of EL) WAY[KO[e] + '→기관포'] = [{ 1: e }]; for (const e of EL) WAY[KO[e] + '→큰 무기'] = [{ 0: e }]; WAY['부식+전기'] = [{ 0: 'acid', 1: 'emp' }]; WAY['화염+빙결'] = [{ 0: 'fire', 1: 'cold' }];
  if (process.env.W) for (const w in WAY) if (!new RegExp(process.env.W).test(w)) delete WAY[w];   // W='없음|부식→기관포'처럼 볼 줄만
  const boss = ENEMY.판3[0], FOE = { '두꺼운 캐터(모아이 포2)': [LT, TB, HA, SC, SC], '방패 이족(기관포)': [LB, SB, HA, SM, SH], '빠른 근접(이족 철퇴)': [LB, SB, HA, MC, SM], '4족 저격(포)': [LQ, SB, HL, SC, SM], '앵커 화력(캐터 포2+기관포2)': [LT, SB, HA, SC, SC, SM, SM] };
  const pops = s => Object.values(s.st.inf || {}).reduce((x, y) => x + y, 0), sum = o => Object.values(o).reduce((x, y) => x + y, 0);
  const one = (A, B) => { let v = 0, n = 0, ft = [], len = 0; for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, 100 + q * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? s.B : s.A, op = sw ? s.A : s.B; v += op.dead && !me.dead ? 1 : me.dead && !op.dead ? 0 : .5; n += pops(op); len += s.time; if (op.st.infT != null) ft.push(op.st.infT); } ft.sort((x, y) => x - y); return { w: Math.round(100 * v / N), n: +(n / N).toFixed(1), p: Math.round(100 * ft.length / N), t: ft.length ? Math.round(ft[ft.length >> 1]) : '-', len: Math.round(len / N) }; };
  if (!P || P === 'time') { const rows = []; for (const [n, b, i] of [['기관포', [LB, SB, HL, SM, SM], 0], ['컬버린', [LQ, SB, HL, SC, SM], 0], ['미사일', [LQ, SB, HL, SR, SM], 0], ['철퇴', [LB, SB, HA, MC, SM], 0], ['할버드', [LB, SB, HA, '할버드', SM], 0]]) { const r = { 장치를_단_무기: n }; for (const f in FOE) { const o = one(mk(b, { [i]: 'emp' }), mk(FOE[f])); r[f] = `${o.t}초 / ${o.p}% / ${o.n}번`; } rows.push(r); } console.log('첫 번째로 터진 때(전투 시작부터, 중앙값) / 한 판에 터진 횟수'); console.table(rows); }
  if (!P || P === 'boss') { const rows = []; for (const k in BASE) for (const w in WAY) { const A = mk(BASE[k], ...WAY[w]), B = buildOf(boss); let v = 0, t = 0, left = 0, n = 0; for (let q = 0; q < N; q++) { let hb = boss.worn ? { body: B.bodyStat.hp * boss.worn } : null, s; for (let i = 0; i < 3; i++) { s = duel(A, B, null, hb, 100 + q * 7919 + i * 31, { A: i === 2, B: true }, null, MODE); t += s.time; n += pops(s.B); hb = { ...s.B.hp }; if (s.B.dead) { v++; break; } } left += s.B.hp.body / s.B.max.body; } rows.push({ 조립: k, 속성: w, '승률': Math.round(100 * v / N), '판 길이': Math.round(t / N), '보스 남은 바디%': Math.round(100 * left / N), '터진 횟수': +(n / N).toFixed(1) }); } console.table(rows); }
  if (!P || P === 'foe') for (const k in BASE) { const rows = []; for (const w in WAY) { const r = { 속성: w }; let x = 0; for (const f in FOE) x += r[f] = one(mk(BASE[k], ...WAY[w]), mk(FOE[f])).w; r.평균 = Math.round(x / 5); rows.push(r); } console.log(k); console.table(rows); }
  if (!P || P === 'armor') { const rows = []; for (const e of EL) { const r = { 내_속성: KO[e] }; for (const a of [null, ...EL]) { let x = 0, m = 0; for (const f in FOE) for (const k in BASE) { x += one(mk(BASE[k], { 1: e }), mk(FOE[f], {}, a)).w; m++; } r[a ? KO[a] + ' 장갑' : '장갑 없음'] = Math.round(x / m); } rows.push(r); } console.log('내 속성(기관포에 부착) × 상대 속성 장갑: 내 평균 승률'); console.table(rows); }
  process.exit(0); }
if (WHAT === 'anchor') {   // 앵커 록(캐터필러) 조립을 이기는 조립이 있는가(윤호 12-25 "앵커록이 많이 세긴 하다"): 3탄 스위치 값 + 상식 움직임으로 앵커 조립 × 상대 12종, 앵커를 박은 판 비율도
  if (process.env.TAC !== '0') require(R('prototype/tactics.js')); if (process.env.NEW !== '0') { if (SIM.fastOn) SIM.fastOn(); C.rush.on = 1; C.ammoHE.on = 1; }   // 상식 움직임(tactics.js)을 실제로 읽음(12-26 전엔 C.tactic.on만 켜고 안 읽었음), 12-25 뒤 3탄 값(빠른 이족·4족, 몰아치기, 철갑탄 폭압)
  Object.assign(C.aim.smash, { trait: 1 }); Object.assign(C.jump4, { on: 1, h: 7, over: 7 }); Object.assign(C.shield, { knock: 6, pen: .3 }); C.roof.seek = 1; C.roof.high = 1; C.blast.k = .18; C.multiFire = 0; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55; if (C.tactic) C.tactic.on = 1;   // lab-in-trial.js와 같은 값
  Object.assign(C.aim.phys.chem.slow, { spd: .12, dur: 5 }); Object.assign(C.weapons[SR], { mag: 8, rof: 4, reload: 12, dmg: 25, coverMul: 3 });   // 점착액·탄막 미사일(lab-in-trial.js glue·BARRAGE)
  const TB = '모아이 바디', AB = '알바트로스 바디', MC = '공성 철퇴';
  const ME = { '캐터 모아이 포6': [LT, TB, HA, SC, SC, SC, SC, SC, SC], '캐터 모아이 포3+미사일3': [LT, TB, HA, SC, SC, SC, SR, SR, SR], '캐터 모아이 포2+기관포4': [LT, TB, HA, SC, SC, SM, SM, SM, SM], '캐터 로리카 포+분사기(추천 2호)': [LT, SB, HA, SC, VP], '캐터 로리카 포2+방패2': [LT, SB, HA, SC, SC, SH, SH] };
  const FOE = { '4족 화학2': [LQ, SB, HL, VP, VP], '4족 화학+포': [LQ, SB, HL, VP, SC], '4족 정찰 포+기관포': [LQ, SB, HL, SC, SM], '4족 미사일+기관포': [LQ, SB, HL, SR, SM], '4족 모아이 미사일4': [LQ, TB, HL, SR, SR, SR, SR], '이족 기관포+방패': [LB, SB, HA, SM, SH], '이족 철퇴+방패': [LB, SB, HA, MC, SH], '이족 랜스': [LB, SB, HA, '랜스'], '스텔스 이족 랜스': [LB, AB, HL, '랜스'], '스텔스 4족 포': [LQ, AB, HL, SC], '캐터 모아이 미사일6': [LT, TB, HA, SR, SR, SR, SR, SR, SR], '캐터 로리카 화학+포2': [LT, SB, HA, VP, SC, SC] };
  if (process.env.MELEE) { for (const k in ME) delete ME[k]; Object.assign(ME, { '이족 철퇴+방패': [LB, SB, HA, MC, SH], '이족 랜스': [LB, SB, HA, '랜스'], '이족 할버드+기관포': [LB, SB, HA, '할버드', SM], '4족 할버드+기관포': [LQ, SB, HA, '할버드', SM], '이족 도검+기관포': [LB, SB, HA, '도검', SM] });
    for (const k in FOE) if (/랜스|철퇴/.test(k)) delete FOE[k]; Object.assign(FOE, { '캐터 모아이 포3+미사일3': [LT, TB, HA, SC, SC, SC, SR, SR, SR], '캐터 모아이 포2+기관포4': [LT, TB, HA, SC, SC, SM, SM, SM, SM], '캐터 로리카 포+분사기': [LT, SB, HA, SC, VP] }); }
  const all = { ...ME, ...FOE }, rows = []; let sd = 1, TT = 0, TN = 0;
  let W1 = 0, far = 0, lg = 0; const MS = { n: 0, hit: 0, dash: 0, t: 0 }; const TOT = { n: 0 };
  for (const ka in ME) { const r = { 앵커조립: ka }; let best = 100, bk = '', set = 0, nn = 0;
    for (const kb in FOE) { const [la, ba, ha, ...wa] = all[ka], [lb, bb, hb, ...wb] = all[kb], A = buildOf({ legs: la, body: ba, head: ha, weps: wa }), B = buildOf({ legs: lb, body: bb, head: hb, weps: wb }); let v = 0;
      for (let q = 0; q < N; q++) { const sw = q % 2, s = duel(sw ? B : A, sw ? A : B, null, null, (sd++) * 7919, { A: false, B: false }, null, MODE, MODE), me = sw ? 'B' : 'A'; const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; v += sw ? 1 - wA : wA;
        nn++; TT += s.time; TN++; for (const e of s.events) { if (e.who !== me) continue; if (e.type === 'shot' && e.kind === '근접') { MS.n++; if (e.res !== 'miss' && e.res !== 'dodge') MS.hit++; } if (e.type === 'boost' && e.k === 'dash') MS.dash++; } MS.t += s.time; if (s.events.some(e => e.type === 'anchor' && e.ph === 'on' && e.who === me)) set++; const fo = sw ? 'A' : 'B', won = s[fo].dead && !s[me].dead; if (won) { W1++; if (s[fo].st.dealt < s[me].max.body * .2) far++; if (s[fo].hp.legs <= 0) lg++; } }
      const p = Math.round(100 * v / N); r[kb] = p; if (p < best) { best = p; bk = kb; } }
    r.평균 = Math.round(Object.keys(FOE).reduce((x, k) => x + r[k], 0) / Object.keys(FOE).length); r['가장 약한 상대'] = `${bk} ${best}`; r['앵커 박은 판'] = Math.round(100 * set / nn) + '%'; rows.push(r); console.error(ka, r.평균, r['가장 약한 상대']); }
  console.table(rows); console.log(`판 길이 평균 ${Math.round(TT / TN)}초 · 앞쪽 근접 휘두름 ${(60 * MS.n / MS.t).toFixed(1)}/분(맞음 ${(60 * MS.hit / MS.t).toFixed(1)}) · 대시 ${(60 * MS.dash / MS.t).toFixed(1)}/분 · 앞쪽이 이긴 판 ${W1}: 상대가 앵커 기체 바디 20%도 못 깎고 끝남 ${Math.round(100 * far / W1)}%, 상대 하체가 부서져 있었음 ${Math.round(100 * lg / W1)}%`); process.exit(0); }
if (WHAT === 'grid') {   // 종합 표: 대표 조합 9 × 관제 모듈 3을 모두 맞붙임(쌍마다 N판, 자리 번갈아). 조합끼리 승률, 조합별 모듈 승률, 1대1 길이·첫 사격·주도권 바뀜
  const BLD = { '이족 기관포+방패': [LB, SM, SH], '이족 철퇴+기관포': [LB, MC, SM], '이족 철퇴+방패': [LB, MC, SH], '4족 저격(포+기관포)': [LQ, SC, SM], '4족 화학(분사기+기관포)': [LQ, VP, SM], '캐터 포탑 6문(포2+기관포4)': ['T', LT, SC, SC, SM, SM, SM, SM], '캐터 양팔 방패+대구경2': [LT, SH, SH, SC, SC], '이족 브레이커+기관포': [LB, HB, SM], '4족 미사일+기관포': [LQ, SR, SM] };
  const HD = { 정찰: HL, '능동 방어': HA, '코어 바이저': '내장형 코어 바이저' }, L = [];
  for (const bn in BLD) for (const hn in HD) { const x = BLD[bn], tb = x[0] === 'T', [lg, ...w] = tb ? x.slice(1) : x; L.push({ bn, hn, b: buildOf({ legs: lg, body: tb ? TB : SB, head: HD[hn], weps: w }), w: 0, n: 0 }); }
  const M = {}, len = [], fs = [], sw = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let q = 0; q < N; q++) { const sw2 = q % 2, P = sw2 ? L[j] : L[i], Q = sw2 ? L[i] : L[j];
    const s = duel(P.b, Q.b, null, null, (i * 97 + j) * 7919 + q * 31, { A: false, B: false }, null, MODE, MODE); let cur = null, ch = 0; for (const e of s.events) { if (e.type === 'spot' || e.type === 'lost') { const st = e.type === 'spot' ? e.who : (e.who === 'A' ? 'B' : 'A'); if (cur && st !== cur) ch++; cur = st; } }
    const f = s.events.find(e => e.type === 'shot'); fs.push(f ? f.t : s.time); len.push(s.time); sw.push(ch);
    const wA = s.B.dead && !s.A.dead ? 1 : s.A.dead && !s.B.dead ? 0 : .5; P.w += wA; Q.w += 1 - wA; P.n++; Q.n++;
    const k = P.bn + '|' + Q.bn, k2 = Q.bn + '|' + P.bn; (M[k] = M[k] || [0, 0]); (M[k2] = M[k2] || [0, 0]); if (P.bn !== Q.bn) { M[k][0] += wA; M[k][1]++; M[k2][0] += 1 - wA; M[k2][1]++; } }
  const md = v => v.slice().sort((x, y) => x - y)[Math.floor(v.length / 2)].toFixed(0), avg = v => (v.reduce((x, y) => x + y, 0) / v.length).toFixed(2);
  console.log(`1대1 ${len.length}판 · 길이 중앙 ${md(len)}초 · 첫 사격 중앙 ${md(fs)}초 · 주도권 바뀜 평균 ${avg(sw)}번`);
  const rows = Object.keys(BLD).map(bn => { const r = { 조합: bn }; let w = 0, n = 0; for (const x of L.filter(x => x.bn === bn)) { r[x.hn] = Math.round(100 * x.w / x.n); w += x.w; n += x.n; } r.전체 = Math.round(100 * w / n); return r; }); console.table(rows);
  const short = bn => bn.split('(')[0].replace('캐터 ', 'C').replace('이족 ', 'B').replace('4족 ', 'Q'); const mx = Object.keys(BLD).map(a => { const r = { '': short(a) }; for (const b of Object.keys(BLD)) r[short(b)] = a === b ? '-' : Math.round(100 * M[a + '|' + b][0] / M[a + '|' + b][1]); return r; }); console.table(mx);
  const hr = {}; for (const x of L) { (hr[x.hn] = hr[x.hn] || [0, 0]); hr[x.hn][0] += x.w; hr[x.hn][1] += x.n; } console.log('모듈 전체 승률 ' + Object.entries(hr).map(([k, v]) => `${k} ${Math.round(100 * v[0] / v[1])}%`).join(' · '));
  process.exit(0); }
if (WHAT === 'aps') {   // 능동 방어 표: 공격 조립(정찰 헤드) × 중장갑 헤드 상대. NOAPS=1이면 능동 방어 끔
  const ATK = { '대구경2(캐터)': R_(LT, HL, SC, SC), '포+기관포(이족)': R_(LB, HL, SC, SM), '미사일+기관포(4족)': R_(LQ, HL, SR, SM), '기관포2(이족)': R_(LB, HL, SM, SM), '분사기+기관포(이족)': R_(LB, HL, VP, SM) };
  const TGT = { '이족 기관포2(중장갑)': R_(LB, HA, SM, SM), '캐터 포+기관포(중장갑)': R_(LT, HA, SC, SM) }, rows = [];
  for (const tn in TGT) { const e = buildOf(TGT[tn]); for (const an in ATK) { const a = buildOf(ATK[an]); let win = 0, tr = 0, ok = 0;
    for (let q = 0; q < N; q++) { const s = duel(a, e, null, null, q * 7919 + 5, { A: false, B: false }, null, MODE); if (s.B.dead && !s.A.dead) win++; tr += s.B.st.aps || 0; ok += s.B.st.apsOk || 0; }
    rows.push({ 상대: tn, 공격: an, 승률: Math.round(100 * win / N), '요격/판': (tr / N).toFixed(1), '성공/판': (ok / N).toFixed(1) }); } }
  console.table(rows); process.exit(0); }
if (WHAT === 'shield') {   // 방패 상대 표: 공격 조립(탄 하나로 고정) × 방패 든 상대. 1대1 N판, 방패 부순 비율·부순 시간(중앙값)·막힌 탄 몫·옆뒤 맞힘·승률
  const ATK = { '기관포 철갑(이족)': [R_(LB, HA, SM, SM), ['ap']], '대구경 철갑(캐터)': [R_(LT, HA, SC, SM), ['ap']], '대구경 고폭(캐터)': [R_(LT, HA, SC, SM), ['he']], '부식액(이족 분사기+기관포)': [R_(LB, HA, VP, SM), ['acid']], '소이액': [R_(LB, HA, VP, SM), ['fire']], '전도 연무': [R_(LB, HA, VP, SM), ['emp']], '철퇴(이족)': [R_(LB, HA, MC, SM), ['ap']], '브레이커(이족)': [R_(LB, HA, HB, SM), ['ap']], '4족 옥상 포+기관포': [R_(LQ, HL, SC, SM), ['ap']], '미사일(캐터)': [R_(LT, HA, SR, SM), ['ap']] };
  const TGT = { '이족 기관포+방패': R_(LB, HA, SM, SH), '캐터 방패2+포2(벽)': R_(LT, HA, SH, SH, SC, SC) }, rows = [], md = v => v.length ? v.sort((x, y) => x - y)[Math.floor(v.length / 2)].toFixed(0) : '-';
  for (const tn in TGT) { if (process.env.ONLY && !process.env.ONLY.split(',').some(o => tn.includes(o))) continue; const e = buildOf(TGT[tn]);
    for (const an in ATK) { const a = buildOf({ ...ATK[an][0], aimAmmo: ATK[an][1] }); let win = 0, br = [], sh = 0, blk = 0, hit = 0, side = 0;
      for (let q = 0; q < N; q++) { const s = duel(a, e, null, null, q * 7919 + 5, { A: false, B: false }, null, MODE); if (s.B.dead && !s.A.dead) win++;
        const f = s.events.find(x => x.type === 'broken' && x.who === 'B' && x.part === 'shield' && !x.one); if (f) br.push(f.t);
        for (const x of s.events) if (x.type === 'shot' && x.who === 'A' && x.res && x.res !== 'miss') { hit++; if (x.res === 'block') blk++; else if (x.side && x.side !== '정면') side++; } }
      rows.push({ 상대: tn, 공격: an, 승률: Math.round(100 * win / N), 방패부숨: Math.round(100 * br.length / N) + '%', 부순시간: md(br), 막힘: Math.round(100 * blk / (hit || 1)) + '%', 옆뒤: Math.round(100 * side / (hit || 1)) + '%' }); } }
  console.table(rows); process.exit(0); }
if (WHAT !== 'duel') { const rows = [], TEAMS = TEAMX ? Object.fromEntries(TEAMX.map((t, i) => [process.env.TEAM.split(';')[i], t])) : { 추천: REC, '포만(옛 추천)': [R_(LB, HA, SM, SM), R_(LT, HA, SC, SM), WIDE ? R_(LQ, HL, SC, SM) : R_(LB, HL, SC, SM)], '분사기 셋(포+분사기)': [0, 0, 0].map(() => R_(LT, HA, SC, VP)), '이족 셋(기관포2)': [0, 0, 0].map(() => BUILDS['이족 기관포2']), '4족 셋(포+기관포+방패)': [0, 0, 0].map(() => BUILDS['4족 포+기관포+방패']), '캐터 셋(포2+방패)': [0, 0, 0].map(() => BUILDS['캐터 포2+방패']), '캐터 셋(포2+기관포+방패)': [0, 0, 0].map(() => BUILDS['캐터 포2+기관포+방패']), '이족 기관포2 혼자': [BUILDS['이족 기관포2']], '캐터 포+기관포 혼자': [BUILDS['캐터 포+기관포']], '4족 포+기관포 혼자': [BUILDS['4족 포+기관포']], '추천 2호만 모아이 포+브레이커': [R_(LB, HA, SM, SM), { ...R_(LT, HA, SC, '유압 브레이커'), body: '모아이 바디' }, REC[2]], '이족 철퇴2 셋': [0, 0, 0].map(() => R_(LB, HA, '공성 철퇴', '공성 철퇴')), '넷 캐터 포+기관포2+방패 셋': [0, 0, 0].map(() => R_(LT, HL, SC, SM, SM, SH)), '넷 4족 포+기관포+미사일+방패 셋': [0, 0, 0].map(() => R_(LQ, HL, SC, SM, SR, SH)), '넷 섞음(이족 기관포2+방패·캐터 포2+기관포+방패·4족 포+기관포+방패)': [R_(LB, HA, SM, SM, SH), R_(LT, HL, SC, SC, SM, SH), R_(LQ, HL, SC, SM, SH)], '이족 철퇴+분사포 셋': [0, 0, 0].map(() => R_(LB, HA, '공성 철퇴', '바이퍼 화학 분사기')), '철퇴 추천(1호 이족 철퇴+바이퍼)': [R_(LB, HA, '공성 철퇴', VP), REC[1], REC[2]], '철퇴+방패 3호': [REC[0], REC[1], R_(LB, HA, '공성 철퇴', '팔 방패')], '캐터 포탑 기관포6 셋': [0, 0, 0].map(() => ({ ...R_(LT, HA, SM, SM, SM, SM, SM, SM), body: '모아이 바디' })), '캐터 포탑 포2+기관포4 셋': [0, 0, 0].map(() => ({ ...R_(LT, HA, SC, SC, SM, SM, SM, SM), body: '모아이 바디' })), '캐터 인간형 방패2+포2 셋(과적)': [0, 0, 0].map(() => R_(LT, HA, SH, SH, SC, SC)), '캐터 인간형 포2+기관포2 셋(과적)': [0, 0, 0].map(() => R_(LT, HA, SC, SC, SM, SM)), '이족 인간형 방패2+기관포2 셋': [0, 0, 0].map(() => R_(LB, HA, SH, SH, SM, SM)), '추천 2호를 캐터 포탑 포+기관포4+바이퍼로': [REC[0], { ...R_(LT, HA, SC, SM, SM, SM, SM, VP), body: '모아이 바디' }, REC[2]] }; if (process.env.FIGHT) runFights(TEAMS); if (process.env.CITY) runCity(TEAMS);
  for (const tn in TEAMS) { if (process.env.ONLY && !process.env.ONLY.split(',').some(o => tn.includes(o))) continue; const row = { 팀: tn, 하중: TEAMS[tn].map(ld).join(' · ') }; for (const e in ENEMY) { if (process.env.STAGES && !process.env.STAGES.split(',').includes(e)) continue; let w = 0, t = 0; for (let k = 0; k < N; k++) { const m = process.env.PIT ? series(TEAMS[tn], ENEMY[e], k * 7919 + 5, KITS[e], process.env.PIT) : match(team(TEAMS[tn]), team(ENEMY[e]), k * 7919 + 5, KITS[e]); w += m.win; t += m.t; } row[e] = Math.round(w / N * 100); row[e + ' 초'] = Math.round(t / N); } rows.push(row); }
  if (process.env.PIT) console.log(`정비 ${process.env.PIT}: 라운드 ${PS.r}개(경기당 ${(PS.r / PS.n).toFixed(1)}), 라운드 평균 ${(PS.t / PS.r).toFixed(0)}초, 85초 넘은 라운드 ${PS.long}(${(PS.long / PS.r * 100).toFixed(1)}%), 다리 부서진 채 나간 라운드 ${PS.legsOut}(그중 85초 넘음 ${PS.legsLong}), 노획 ${PS.loot}번(다리 ${PS.lootLegs}), 예비 칸 주움 ${PS.got}·붙임 ${PS.equip}·판 시작 때 예비 칸 평균 ${(PS.bagIn / Math.max(1, PS.n)).toFixed(1)}개, 지원 사격 ${PS.sup}발·피해 ${PS.supDmg}`);
  console.log('판1~3 승률(%) · 경기 시간(초)'); console.table(rows); console.log(`내 쪽 약점 원: 1대1 대결 하나에 ${(RING.n / RING.duel).toFixed(2)}개(분당 ${(RING.n / RING.t * 60).toFixed(2)}개), 그중 무기 원 ${Math.round(RING.w / Math.max(1, RING.n) * 100)}%`); STALL.sort((x, y) => x - y); console.log(`아무도 안 다친 가장 긴 시간: 1대1 대결 중앙값 ${STALL[STALL.length >> 1].toFixed(1)}초, 90% ${STALL[Math.floor(STALL.length * .9)].toFixed(1)}초, 최대 ${STALL[STALL.length - 1].toFixed(1)}초, 25초 넘은 대결 ${STALL.filter(x => x > 25).length}/${STALL.length}`); FIRST.sort((x, y) => x - y); console.log(`첫 사격까지(1대1 대결 시작부터): 중앙값 ${FIRST[FIRST.length >> 1].toFixed(1)}초, 90% ${FIRST[Math.floor(FIRST.length * .9)].toFixed(1)}초 · 시간 다 채운 대결 ${SPOT.cap || 0}/${FIRST.length} · 식별: 내가 먼저 ${SPOT.a}/${SPOT.n}, 동시 ${SPOT.same}/${SPOT.n}`); }
if (WHAT !== 'stage') { const K = Object.keys(BUILDS), bl = Object.fromEntries(K.map(k => [k, buildOf(BUILDS[k])])), W = {}, T = {}, H = {}, SV = {}; K.forEach(k => { W[k] = 0; T[k] = 0; });
  const M = Math.max(2, Math.round(N / 5));   // 짝마다 판 수(좌우 바꿔 번갈아)
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) for (let q = 0; q < M; q++) { const sw = q & 1, a = sw ? K[j] : K[i], b = sw ? K[i] : K[j];
    const s = duel(bl[a], bl[b], null, null, q * 7919 + i * 31 + j, { A: true, B: true }, null, MODE, MODE); T[a]++; T[b]++; const win = s.winner === 'A' ? a : b; W[win]++; for (const [w, n] of [['A', a], ['B', b]]) SV[n] = (SV[n] || 0) + (s[w].st.shove || 0);
    const la = a.split(' ')[0], lb = b.split(' ')[0]; if (la !== lb) { const key = [la, lb].sort().join(' 대 '); H[key] = H[key] || {}; H[key][win.split(' ')[0]] = (H[key][win.split(' ')[0]] || 0) + 1; } }
  console.log(`1대1 맞대결(서로 ${MODE}, 짝마다 ${M}판): 조립별 전체 승률`); console.table(K.map(k => ({ 조립: k, 하중: ld(BUILDS[k]), 승률: Math.round(W[k] / T[k] * 100), ...(process.env.BREAKER ? { '밀친 수': +(SV[k] / T[k]).toFixed(1) } : {}) })).sort((x, y) => y.승률 - x.승률));
  console.log(process.env.TYPES ? '바디 유형끼리(승률 %)' : '하체끼리(다른 하체 조립끼리만 센 승률 %)'); console.table(Object.entries(H).map(([k, v]) => { const [p, q] = k.split(' 대 '), n = (v[p] || 0) + (v[q] || 0); return { 짝: k, [p]: Math.round((v[p] || 0) / n * 100), [q]: Math.round((v[q] || 0) / n * 100) }; })); }
