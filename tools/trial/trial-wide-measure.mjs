// 체험판 2탄(?slice=2, 200×120m 서울 도시 전장) 승률 재기. garage.js의 2탄 부품 변환·상대 구성과 city-plan.js의 건물 배치를 그대로 씀.
// node tools/trial/trial-wide-measure.mjs [판 수=60] [조작 good|hands|perfect] [표 all|stage|duel]
//   LOAD=wide  → 비교판 &load=wide 적재량(std.json 적재_넓게: 이족 80·4족 115·캐터필러 170)
//   stage = 추천 팀·하체별 팀이 판1~3 상대와 3대 전멸전, duel = 조립끼리 1대1 맞대결(서로 보통 조작)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { widePlan } from '../../prototype/maps/seoul-real/city-plan.js';
const require = createRequire(import.meta.url), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), R = p => path.join(ROOT, p);
const SIM = require(process.env.SIM_PATH || R('prototype/battle-sim.js')), C = SIM.C, WIDE = process.env.LOAD === 'wide';
if (process.env.CSET) for (const kv of process.env.CSET.split(';')) { const [k, v] = kv.split('='), ks = k.split('.'); let o = C; ks.slice(0, -1).forEach(q => { o = o[q]; }); o[ks[ks.length - 1]] = JSON.parse(v); }   // 숫자 바꿔 보기: CSET='spot.cruise=1;spot.first={"acc":0,"pen":1}'
const std = JSON.parse(fs.readFileSync(R('prototype/models/std/std.json'), 'utf8')).parts, BY = {};
for (const p of std) { p.std = true; if (p.stats2) Object.assign(p.stats, p.stats2); if (WIDE && p.stats.적재_넓게) p.stats.적재 = p.stats.적재_넓게; BY[p.name] = p; }   // assembly-3d.html P3.loadStd와 같음

// 전장: 200×120 도시(건물 30채, 양쪽 거울). 출발 자리도 city-plan.js 그대로
const WP = widePlan('200x120', { seed: 1, st: [0, 0] });
SIM.addField('wide', { field: { w: WP.field.w, h: WP.field.h }, covers: WP.covers.map(c => ({ ...c, pos: [c.pos[0], c.pos[2]] })) }, WP.field.spawn);

// garage.js 무기 변환(방패는 쏘지 않음)
const isSh = n => !!BY[n] && BY[n].family === '방패', TPL = { 소구경: '말벌', 대구경: '대포', 근접: '검', 화학: '부식포' };
for (const p of std) if (p.part === 'weapon' && p.family !== '방패') { const st = p.stats, fam = p.family;
  const b = fam === '미사일' ? { kind: '미사일', range: 45, speed: 28, acc: .85, pref: 22 } : { ...C.weapons[TPL[fam]] };
  const w = { ...b, name: p.name, kind: fam, grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / st.발사간격, range: st.사거리 ?? b.range, mag: st.탄창 ?? b.mag, reload: st.재장전초 ?? b.reload };
  if (fam === '근접') { w.hands = st.손 === '양손' ? 2 : 1; w.mag = 0; w.reload = 0; w.pen = [st.관통_mm, st.관통_mm]; if (st.둔기) w.shieldMul = st.둔기.방패피해; }   // garage.js와 같음
  else if (fam === '화학') { w.pen = null; w.elem = st.속성; w.headGauge = st.머리게이지배율 || 2; if (st.탄속) w.speed = st.탄속; if (st.누적) { w.stack = st.누적; w.stackMax = st.누적최대; } }
  else w.pen = [st.관통_mm, Math.round(st.관통_mm * (st.먼거리_관통배율 || 1))];
  if (fam === '미사일') { w.mag = st.일제사격_발; w.rof = 1 / st.일제사격_간격; w.reload = st.재장전초; Object.assign(w, { range: st.사거리, speed: st.탄속, pref: st.선호거리 }); }
  C.weapons[p.name] = w; }
const CHIP_DEF = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' }, CFG_SPD = { 이족: 18, '4족': 14, 캐터필러: 10 }, CFG_STR = { 이족: 1, '4족': .8, 캐터필러: .55 };
function buildOf(r) { const L = BY[r.legs], B = BY[r.body], H = BY[r.head], tl = C.legs[L.type], sh = r.weps.find(isSh), ss = sh && BY[sh].stats, guns = r.weps.filter(n => !isSh(n));
  return { legs: L.type, body: B.type, weapon: guns[0], weapons: guns.map(n => ({ key: n, grade: 3, ammo: '철갑탄' })), ammo: '철갑탄', shield: sh ? 'free' : null, shields: sh ? ss.sim_shields : 0, extra: 0,
    headGrade: r.grade || (H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1), chip: CHIP_DEF[H.type] || '카이팅', prefMul: 1, aimAmmo: r.aimAmmo, area: sh ? [...tl.area.map(a => a * (1 - ss.맞는면적_몫)), ss.맞는면적_몫] : tl.area,
    headHitMul: H.stats.피탄_계수 || 1, headLead: H.stats.예고_초 || 0, headGauge: H.stats.약점게이지_배율 || 1, coreSensor: H.stats.정면관통_센서피해 || 0, detect: H.stats.탐지_m, senseGrade: H.stats.식별등급, accFall: H.stats.명중감소_m,
    legStat: { load: L.stats.적재, hp: L.stats.내구도, spd: tl.spd * L.stats.속도 / CFG_SPD[L.type], strafe: tl.strafe * (L.stats.횡이동 / CFG_STR[L.type]), armor: L.stats.장갑_mm || Math.round(tl.armor * Math.max(.6, Math.min(1.5, L.stats.적재 / 80))) },
    bodyStat: { wt: B.stats.무게, hp: B.stats.내구도, armor: B.stats.정면_유효_mm }, headStat: { hp: H.stats.내구도, armor: H.stats.장갑_mm, wt: 5 } }; }

// garage.js 2탄 상대·추천(LOAD=wide면 셋째 추천이 4족)
const SB = '로리카 바디', SC = '컬버린 대구경 포', SM = '다총열 기관포', LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', HL = '정찰 헤드', HA = '중장갑 헤드', SR = '4연장 미사일', SH = '팔 방패';
const R_ = (legs, head, ...weps) => ({ legs, body: SB, head, weps }), G_ = (g, r) => Object.assign(r, { grade: g }), W_ = r => Object.assign(r, { worn: .6 }), all = ['ap', 'he', 'emp', 'acid', 'fire'];
const ENEMY = { 판1: [G_(3, R_(LB, HL, SM)), G_(3, R_(LQ, HL, SM)), G_(3, R_(LB, HL, SC, SC))].map(r => Object.assign(r, { worn: .8 })),   // garage.js 판1(2026-12-22 난이도 올림). 판3은 garage가 어둑시니 보스 한 대로 바뀜(보스 부품은 별도 파일, 기획 2팀이 잼) → 여기 판3은 예전 구성
  판2: [R_(LT, HA, SC, SH), R_(LQ, HL, SC, SM), G_(1, R_(LT, HA, SC, SR))], 판3: [R_(LT, HA, SM, SH), G_(5, R_(LQ, HL, SR, SM)), Object.assign(G_(5, R_(LT, HL, SC, SR)), process.env.BIGRAD === '0' ? {} : { rad3: 3.64 })] };   // 판3 기함: 키 14m 어둑시니 모델(개발 1팀, 발밑 반지름 3.64m)
const AMMO = { 판1: [['ap'], ['ap'], ['ap']], 판2: [['ap'], ['ap', 'he'], ['ap', 'he']], 판3: [all, all, all] }; for (const k in AMMO) AMMO[k].forEach((a, i) => { ENEMY[k][i].aimAmmo = a; });
ENEMY.판2.forEach(r => { r.worn = +(process.env.E2W || .6); });   // garage.js 판2 낡음 60%(바꿔 보기 E2W)   // 판2 낡음 바꿔 보기
if (process.env.E1) { const [w, g, k] = process.env.E1.split('/'); ENEMY.판1.forEach(r => { r.worn = +w; r.grade = +g; r.aimAmmo = k.split(','); }); }   // 판1 상대 시험: E1=낡음/판단 단계/탄종(예 .8/3/ap,he)
const KITS = { 판1: ['ap', 'he', 'emp'], 판2: ['ap', 'he', 'emp', 'acid'], 판3: null };
const REC = [R_(LB, HA, SM, SM), R_(LT, HA, SC, SM), WIDE ? R_(LQ, HL, SC, SM) : R_(LB, HL, SC, SM)];
// 하체별 조립(1대1 맞대결·하체 팀). 같은 하체 안에서 가벼운 것 → 화력 떡칠 순
const BUILDS = { '이족 기관포2': R_(LB, HA, SM, SM), '이족 기관포+방패': R_(LB, HA, SM, SH), '이족 포+기관포': R_(LB, HL, SC, SM), '이족 포2': R_(LB, HL, SC, SC),
  '4족 미사일+기관포': R_(LQ, HL, SR, SM), '4족 포+기관포': R_(LQ, HL, SC, SM), '4족 포+기관포+방패': R_(LQ, HL, SC, SM, SH),
  '캐터 포+기관포': R_(LT, HA, SC, SM), '캐터 포2': R_(LT, HA, SC, SC), '캐터 포2+방패': R_(LT, HA, SC, SC, SH), '캐터 포2+기관포+방패': R_(LT, HA, SC, SC, SM, SH) };

//   조작: good = 원마다 맞는 탄, any = 원마다 아무 탄, weapon = 무기 원만 맞는 탄(무기만 노리는 손), hands = 안 누름, perfect = 때까지 딱 맞춤, perfany = 딱 맞게 + 아무 탄
const N = +process.argv[2] || 60, MODE = process.argv[3] || 'good', WHAT = process.argv[4] || 'all';
function duel(a, b, ha, hb, seed, last, kit, modeA, modeB) { const s = SIM.create(a, b, seed, { last, map: 'wide', ult: false, quick: true, aim: true, aimKit: kit, aimKitB: modeB ? kit : null });
  for (const w of ['A', 'B']) { s[w].rad = s[w].b.rad3 || 1.6; s[w].wr = s[w].b.rad3 || 2.2; }   // 3D 발 반지름(assembly-3d footRad3)과 비슷하게
  if (ha) for (const k in ha) s.A.hp[k] = Math.min(s.A.hp[k], ha[k]); if (hb) for (const k in hb) s.B.hp[k] = Math.min(s.B.hp[k], hb[k]);
  while (!s.over) { s.aimMode = { A: modeA === 'hands' ? 'off' : modeA, ...(modeB ? { B: modeB } : {}) }; SIM.aiOrders(s, 'A'); SIM.aiOrders(s, 'B'); SIM.step(s); s._stall = Math.max(s._stall || 0, s.time - (s.lastHurt ?? 0)); }
  if (!modeB) { STALL.push(s._stall || 0); { const f = s.events.find(e => e.type === 'shot'); FIRST.push(f ? f.t : s.time); if (s.time >= C.maxT - .5) SPOT.cap = (SPOT.cap || 0) + 1; if (process.env.CAPLOG && s.time >= C.maxT - .5 && (SPOT.cl = (SPOT.cl || 0) + 1) <= 12) { const A = s.A, B = s.B, g = x => x.guns.filter(q => x.hp[q.part] > 0).map(q => q.w.kind).join('+') || '-'; const sh = s.events.filter(e => e.type === 'shot' && e.t > s.time - 20); console.error(`cap d=${Math.hypot(A.x - B.x, A.y - B.y).toFixed(0)} legs ${Math.round(A.hp.legs)}/${Math.round(B.hp.legs)} guns ${g(A)} | ${g(B)} lastHurt ${(s.lastHurt ?? 0).toFixed(0)} shots20s A${sh.filter(e => e.who === 'A').length} B${sh.filter(e => e.who === 'B').length} res ${[...new Set(sh.map(e => e.res))].join(',')} hide ${!!A.hide}/${!!B.hide} body ${Math.round(A.hp.body)}/${Math.round(B.hp.body)}`); } const sp = s.events.filter(e => e.type === 'spot'); if (sp.length) { SPOT.n++; if (sp[0].who === 'A' && sp[0].first) SPOT.a++; if (sp[0].first === null) SPOT.same++; } } RING.duel++; RING.t += s.time; for (const e of s.events) if (e.type === 'aimOpen' && e.who === 'A') { RING.n++; if (e.part !== 'body' && e.part !== 'legs' && e.part !== 'head') RING.w++; } }
  return s; }
const RING = { duel: 0, t: 0, n: 0, w: 0 }, STALL = [], FIRST = [], SPOT = { n: 0, a: 0, same: 0 };   // 내 쪽(A)에 뜬 약점 원: 1대1 대결 수·시간·원 수·그중 무기 원
const worn = b => b && b.worn ? { body: b.bodyStat.hp * b.worn } : null;
function match(TA, TB, seed, kit) { let i = 0, j = 0, ha = null, hb = worn(TB[0]), t = 0, r = 0;
  while (i < TA.length && j < TB.length && r < 12) { const s = duel(TA[i], TB[j], ha, hb, seed + r * 31, { A: i === TA.length - 1, B: j === TB.length - 1 }, kit, MODE); t += s.time; r++;
    if (s.winner === 'A') { ha = { ...s.A.hp }; j++; hb = worn(TB[j]); } else { hb = { ...s.B.hp }; ha = null; i++; } }
  return { win: j >= TB.length && i < TA.length, t }; }
const team = rs => rs.map(r => { const b = buildOf(r); if (r.worn) b.worn = r.worn; if (r.rad3) b.rad3 = r.rad3; return b; });
const ld = r => { const l = SIM.loadOf(buildOf(r)); return `${l.tot}/${l.load}${l.over ? ` 과적 -${Math.round(l.spdCut * 100)}%` : ''}`; };
console.log(`[2탄 200×120 · 적재 ${WIDE ? '넓게(이족 80·4족 115·캐터필러 170)' : '지금(이족 92·4족 110·캐터필러 130)'} · 조작 ${MODE} · 각 ${N}판]`);
if (WHAT !== 'duel') { const rows = [], TEAMS = { 추천: REC, '이족 셋(기관포2)': [0, 0, 0].map(() => BUILDS['이족 기관포2']), '4족 셋(포+기관포+방패)': [0, 0, 0].map(() => BUILDS['4족 포+기관포+방패']), '캐터 셋(포2+방패)': [0, 0, 0].map(() => BUILDS['캐터 포2+방패']), '캐터 셋(포2+기관포+방패)': [0, 0, 0].map(() => BUILDS['캐터 포2+기관포+방패']), '이족 기관포2 혼자': [BUILDS['이족 기관포2']], '캐터 포+기관포 혼자': [BUILDS['캐터 포+기관포']], '4족 포+기관포 혼자': [BUILDS['4족 포+기관포']], '이족 철퇴2 셋': [0, 0, 0].map(() => R_(LB, HA, '공성 철퇴', '공성 철퇴')), '넷 캐터 포+기관포2+방패 셋': [0, 0, 0].map(() => R_(LT, HL, SC, SM, SM, SH)), '넷 4족 포+기관포+미사일+방패 셋': [0, 0, 0].map(() => R_(LQ, HL, SC, SM, SR, SH)), '넷 섞음(이족 기관포2+방패·캐터 포2+기관포+방패·4족 포+기관포+방패)': [R_(LB, HA, SM, SM, SH), R_(LT, HL, SC, SC, SM, SH), R_(LQ, HL, SC, SM, SH)], '이족 철퇴+분사포 셋': [0, 0, 0].map(() => R_(LB, HA, '공성 철퇴', '부식 분사포')) };
  for (const tn in TEAMS) { if (process.env.ONLY && !process.env.ONLY.split(',').some(o => tn.includes(o))) continue; const row = { 팀: tn, 하중: TEAMS[tn].map(ld).join(' · ') }; for (const e in ENEMY) { if (process.env.STAGES && !process.env.STAGES.split(',').includes(e)) continue; let w = 0, t = 0; for (let k = 0; k < N; k++) { const m = match(team(TEAMS[tn]), team(ENEMY[e]), k * 7919 + 5, KITS[e]); w += m.win; t += m.t; } row[e] = Math.round(w / N * 100); row[e + ' 초'] = Math.round(t / N); } rows.push(row); }
  console.log('판1~3 승률(%) · 경기 시간(초)'); console.table(rows); console.log(`내 쪽 약점 원: 1대1 대결 하나에 ${(RING.n / RING.duel).toFixed(2)}개(분당 ${(RING.n / RING.t * 60).toFixed(2)}개), 그중 무기 원 ${Math.round(RING.w / Math.max(1, RING.n) * 100)}%`); STALL.sort((x, y) => x - y); console.log(`아무도 안 다친 가장 긴 시간: 1대1 대결 중앙값 ${STALL[STALL.length >> 1].toFixed(1)}초, 90% ${STALL[Math.floor(STALL.length * .9)].toFixed(1)}초, 최대 ${STALL[STALL.length - 1].toFixed(1)}초, 25초 넘은 대결 ${STALL.filter(x => x > 25).length}/${STALL.length}`); FIRST.sort((x, y) => x - y); console.log(`첫 사격까지(1대1 대결 시작부터): 중앙값 ${FIRST[FIRST.length >> 1].toFixed(1)}초, 90% ${FIRST[Math.floor(FIRST.length * .9)].toFixed(1)}초 · 시간 다 채운 대결 ${SPOT.cap || 0}/${FIRST.length} · 식별: 내가 먼저 ${SPOT.a}/${SPOT.n}, 동시 ${SPOT.same}/${SPOT.n}`); }
if (WHAT !== 'stage') { const K = Object.keys(BUILDS), bl = Object.fromEntries(K.map(k => [k, buildOf(BUILDS[k])])), W = {}, T = {}, H = {}; K.forEach(k => { W[k] = 0; T[k] = 0; });
  const M = Math.max(2, Math.round(N / 5));   // 짝마다 판 수(좌우 바꿔 번갈아)
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) for (let q = 0; q < M; q++) { const sw = q & 1, a = sw ? K[j] : K[i], b = sw ? K[i] : K[j];
    const s = duel(bl[a], bl[b], null, null, q * 7919 + i * 31 + j, { A: true, B: true }, null, MODE, MODE); T[a]++; T[b]++; const win = s.winner === 'A' ? a : b; W[win]++;
    const la = a.split(' ')[0], lb = b.split(' ')[0]; if (la !== lb) { const key = [la, lb].sort().join(' 대 '); H[key] = H[key] || {}; H[key][win.split(' ')[0]] = (H[key][win.split(' ')[0]] || 0) + 1; } }
  console.log(`1대1 맞대결(서로 ${MODE}, 짝마다 ${M}판): 조립별 전체 승률`); console.table(K.map(k => ({ 조립: k, 하중: ld(BUILDS[k]), 승률: Math.round(W[k] / T[k] * 100) })).sort((x, y) => y.승률 - x.승률));
  console.log('하체끼리(다른 하체 조립끼리만 센 승률 %)'); console.table(Object.entries(H).map(([k, v]) => { const [p, q] = k.split(' 대 '), n = (v[p] || 0) + (v[q] || 0); return { 짝: k, [p]: Math.round((v[p] || 0) / n * 100), [q]: Math.round((v[q] || 0) / n * 100) }; })); }
