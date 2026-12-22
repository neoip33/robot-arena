// 체험판(?slice=1) 실제 값으로 서울 3판을 다시 잼: prototype/garage.js 의 무기 변환·buildOf·ENEMIES·BONUS 를 그대로 옮김, 서울 도심 엄폐물(city-korea-layout.json) 사용.
// node tools/trial/trial-v0-measure.js [판 수=150] [조작 ai|none|hands|perfect|good(AIM=1일 때)] [bonus]   환경 변수: MAP=seoul(청계천 80×24), BODY_HP=280(바디 내구 시험), QUICK=0(예전 느린 첫 패턴)
// 3대 전멸전: 진 기체는 교체, 이긴 기체는 남은 내구도로 계속. 정비(수리)는 하지 않음 → 사람이 수리를 잘 쓰면 조금 더 높게 나옴.
const path = require('path'), fs = require('fs'), R = p => path.join(__dirname, '..', '..', p);
const SIM = require(R('prototype/battle-sim.js')), C = SIM.C;
const std = JSON.parse(fs.readFileSync(R('prototype/models/std/std.json'), 'utf8')).parts, BY = {}; for (const p of std) BY[p.name] = p;
SIM.addMap('city', JSON.parse(fs.readFileSync(R('prototype/maps/city-korea/city-korea-layout.json'), 'utf8')));
// MAP=seoul 이면 청계천 실제 지도 80×24(assembly-3d.html MAPS3.seoul과 같은 충돌 자료·출발 자리), 기본은 옛 서울 도심 40×8.4
const MAPK = process.env.MAP || 'city';
if (MAPK === 'seoul') SIM.addField('seoul', JSON.parse(fs.readFileSync(R('prototype/maps/seoul-real/seoul-real-collision-80x24.json'), 'utf8')), JSON.parse(fs.readFileSync(R('prototype/maps/seoul-real/seoul-real-layout.json'), 'utf8')).fields['80x24'].spawn);
const TPL = { 소구경: '말벌', 대구경: '대포' };
for (const p of std) if (p.part === 'weapon') { const st = p.stats, b = { ...C.weapons[TPL[p.family]] };
  C.weapons[p.name] = { ...b, name: p.name, kind: p.family, grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / st.발사간격, range: st.사거리 ?? b.range, mag: st.탄창 ?? b.mag, reload: st.재장전초 ?? b.reload, pen: [st.관통_mm, Math.round(st.관통_mm * (st.먼거리_관통배율 || 1))] }; }
const CHIP_DEF = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' }, CFG_SPD = { 이족: 18, 캐터필러: 10 }, CFG_STR = { 이족: 1, 캐터필러: .55 };
function buildOf(r) { const L = BY[r.legs], B = BY[r.body], H = BY[r.head], tl = C.legs[L.type];
  return { legs: L.type, body: B.type, weapon: r.weps[0], weapons: r.weps.map(n => ({ key: n, grade: 3, ammo: '철갑탄' })), ammo: '철갑탄', shield: null, shields: 0, extra: 0,
    headGrade: r.grade || (H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1), chip: r.chip || CHIP_DEF[H.type] || '카이팅', prefMul: r.prefMul || 1, aimAmmo: r.aimAmmo, area: tl.area, headHitMul: H.stats.피탄_계수 || 1, headLead: H.stats.예고_초 || 0, headGauge: H.stats.약점게이지_배율 || 1, coreSensor: H.stats.정면관통_센서피해 || 0, detect: H.stats.탐지_m, accFall: H.stats.명중감소_m,   // garage.js와 같음(std.json 관제 모듈 형태별 값)
    legStat: { load: L.stats.적재, hp: L.stats.내구도, spd: tl.spd * L.stats.속도 / CFG_SPD[L.type], strafe: tl.strafe * (L.stats.횡이동 / CFG_STR[L.type]), armor: L.stats.장갑_mm || Math.round(tl.armor * Math.max(.6, Math.min(1.5, L.stats.적재 / 80))) },
    bodyStat: { wt: B.stats.무게, hp: +process.env.BODY_HP || B.stats.내구도, armor: B.stats.정면_유효_mm }, headStat: { hp: H.stats.내구도, armor: H.stats.장갑_mm, wt: 5 } }; }
// 부품 이름이 바뀌어도 돌도록 std.json에서 종류로 찾음(이름은 garage.js와 같음)
const pick = (part, type) => (std.find(p => p.part === part && (!type || p.type === type)) || {}).name;
const SB = pick('body'), SC = pick('weapon', '대구경포'), SM = pick('weapon', '소구경포'), LB = pick('legs', '이족'), LT = pick('legs', '캐터필러'), HL = pick('head', '저격수'), HA = pick('head', '돌격대장'), HC = pick('head', '유격대');
const R_ = (legs, head, ...weps) => ({ legs, body: SB, head, weps }), G_ = (g, r) => Object.assign(r, { grade: g });
const W_ = r => Object.assign(r, { worn: .6 });   // garage.js 판1 순찰조: 낡아서 바디 60%로 출격
const ENEMY = { 판1: [W_(G_(1, R_(LB, HL, SM))), W_(G_(1, R_(LB, HL, SM))), W_(G_(1, R_(LB, HL, SC, SC)))], 판2: [R_(LT, HA, SC), R_(LT, HL, SC, SM), G_(1, R_(LT, HA, SC, SC))],
  판3: [R_(LT, HA, SM, SM), R_(LB, HA, SM, SM), G_(5, R_(LT, HL, SC, SM))] };
if (process.env.AIM === '1' && !process.env.KITB) { const all = ['ap', 'he', 'emp', 'acid', 'fire'], K = { 판1: [['ap'], ['ap'], ['ap']], 판2: [['ap'], ['ap', 'he'], ['ap', 'he']], 판3: [all, all, all] };   // garage.js 상대 탄종과 같음
  for (const k in K) K[k].forEach((a, i) => { ENEMY[k][i].aimAmmo = a; }); ENEMY.판3[1].grade = 5; }
const TEAM = { '추천 조립에 정찰 헤드만': [R_(LB, HL, SM, SM), R_(LT, HL, SC, SM), R_(LB, HL, SC, SM)], '추천 조립에 중장갑 헤드만': [R_(LB, HA, SM, SM), R_(LT, HA, SC, SM), R_(LB, HA, SC, SM)], '추천 조립에 바이저만': [R_(LB, HC, SM, SM), R_(LT, HC, SC, SM), R_(LB, HC, SC, SM)],
  '추천 첫 조립(말벌·토치카·파수꾼)': [R_(LB, HA, SM, SM), R_(LT, HA, SC, SM), R_(LB, HL, SC, SM)], '예전 추천(무기 1개씩)': [R_(LB, HA, SM), R_(LT, HA, SC), R_(LB, HL, SM)], '빠른 셋(이족 다총열 2·장갑)': [0, 0, 0].map(() => R_(LB, HA, SM, SM)),
  '캐터 포+다총열 앞장 + 이족 다총열 2 둘': [R_(LT, HA, SC, SM), R_(LB, HA, SM, SM), R_(LB, HA, SM, SM)], '중포대(캐터 포 2 ×3)': [0, 0, 0].map(() => R_(LT, HA, SC, SC)),
  '이족 포 1문 ×3': [0, 0, 0].map(() => R_(LB, HL, SC)),
  // 처음 하는 사람이 고를 법한 조립: 좋아 보이는 1대를 셋 복사 / 다 달기 욕심(과적) / 무기 하나씩 섞기
  '첫인상: 말벌 셋 복사(이족 다총열 장갑)': [0, 0, 0].map(() => R_(LB, HA, SM)),
  '첫인상: 이족 포+다총열 렌즈 ×3': [0, 0, 0].map(() => R_(LB, HL, SC, SM)),
  '하중 실수(이족 포 2문 ×3)': [0, 0, 0].map(() => R_(LB, HL, SC, SC)),
  '첫인상: 섞기(캐터 포+다총열 장갑 ×3)': [0, 0, 0].map(() => R_(LT, HA, SC, SM)) };
const BONUS = { 없음: () => {}, 특수탄: b => { for (const w of b.weapons) { const k = C.weapons[w.key].kind; w.ammo = k === '대구경' ? '지연작약탄' : '초경심탄'; } b.ammo = b.weapons[0].ammo; },
  제압칩: b => { b.chip = '무기'; }, 지휘모듈: (b, i) => { if (i === 0) b.headGrade = 5; } };
// 우리 쪽 조작: ai = 머리 AI가 명령(기본), none = 명령을 전혀 안 씀(궁극기만 AI), hands = 손 놓기(명령도 궁극기도 안 누름, 실제 게임에서 아무것도 안 누른 것과 같음), perfect = 예고가 뜨면 원이 다 줄어드는 순간(PERFECT)에만 맞는 버튼
let MODE = 'ai';
const AIM = process.env.AIM === '1', KIT = process.env.KIT ? process.env.KIT.split(',') : null, KITS = { 판1: ['ap', 'he', 'emp'], 판2: ['ap', 'he', 'emp', 'acid'] }; let STAGE = '';   // AIM=1: 새 조작(부위·탄종 골라 쏘기, 궁극기·명령 없음). KIT=ap,he,emp: 내가 가진 탄종(없으면 aim-flow.js 판별 지급 그대로)
function myOrders(s) { const a = s.A, b = s.B, f = a.fore;
  if (AIM) { s.aimMode = { A: MODE === 'hands' || MODE === 'none' ? 'off' : MODE === 'perfect' ? 'perfect' : MODE === 'good' ? 'good' : null }; return SIM.aiOrders(s, 'A'); }
  if (MODE === 'ai') return SIM.aiOrders(s, 'A');
  if (MODE === 'hands') return;   // 게임은 내 궁극기를 직접 눌러야 발동(assembly-3d.html은 B만 aiOrders)
  const keep = a.ordersLeft; a.ordersLeft = 0; SIM.aiOrders(s, 'A'); a.ordersLeft = keep;   // 궁극기만 AI에게 맡김
  if (MODE === 'perfect' && f && f.shown && f.ok && b.pat.ph && !b.pat.countered && Math.abs(s.time - f.act) <= f.win * .5) SIM.order(s, 'A', f.counter[0]); }
function duel(a, b, ha, hb, seed, last) { const s = SIM.create(a, b, seed, { last, map: MAPK, ult: !AIM, quick: process.env.QUICK !== '0', aim: AIM, aimKit: KIT || KITS[STAGE] || null, aimKitB: process.env.KITB ? process.env.KITB.split(',') : null });
  if (ha) for (const k in ha) s.A.hp[k] = Math.min(s.A.hp[k], ha[k]); if (hb) for (const k in hb) s.B.hp[k] = Math.min(s.B.hp[k], hb[k]);
  while (!s.over) { myOrders(s); SIM.aiOrders(s, 'B'); SIM.step(s); } return s; }
function match(TA, TB, seed) { let i = 0, j = 0, ha = null, hb = TB[0] && TB[0].worn ? { body: TB[0].bodyStat.hp * TB[0].worn } : null, t = 0, r = 0;
  while (i < TA.length && j < TB.length && r < 12) { const s = duel(TA[i], TB[j], ha, hb, seed + r * 31, { A: i === TA.length - 1, B: j === TB.length - 1 }); t += s.time; r++;
    if (s.winner === 'A') { ha = { ...s.A.hp }; j++; hb = TB[j] && TB[j].worn ? { body: TB[j].bodyStat.hp * TB[j].worn } : null; } else if (s.winner === 'B') { hb = { ...s.B.hp }; ha = null; i++; } else { i++; j++; ha = null; hb = TB[j] && TB[j].worn ? { body: TB[j].bodyStat.hp * TB[j].worn } : null; } }
  return { win: j >= TB.length && i < TA.length, t, r }; }
const team = (rs, bon) => rs.map((r, i) => { const b = buildOf(r); if (r.worn) b.worn = r.worn; (BONUS[bon] || BONUS.없음)(b, i); return b; });
if (require.main === module) {
  const N = +process.argv[2] || 150, rows = []; MODE = process.argv[3] || 'ai';
  const only = process.argv[4];   // 'bonus'면 보급표만
  if (only !== 'bonus') for (const p in TEAM) { const r = { 팀: p }; for (const e in ENEMY) { let w = 0, t = 0, n = 0; STAGE = e; for (let k = 0; k < N; k++) { const m = match(team(TEAM[p]), team(ENEMY[e]), k * 7919 + 5); if (m.win) w++; t += m.t; n += m.r; }
    r[e] = Math.round(w / N * 100); r[e + ' 초'] = Math.round(t / N); r[e + ' 대결'] = +(n / N).toFixed(1); } rows.push(r); }
  if (rows.length) { console.log(`[조작 ${MODE} · 맵 ${MAPK}${process.env.BODY_HP ? ' · 바디 ' + process.env.BODY_HP : ''}] 서울, 3대 전멸전 승률(%) · 전투 시간 합(초) · 1대1 대결 수, 각 ${N}판`); console.table(rows); }
  const br = []; for (const bon in BONUS) { const r = { 보급: bon }; for (const e of ['판2', '판3']) { let w = 0; STAGE = e; for (let k = 0; k < N; k++) if (match(team(TEAM['추천 첫 조립(말벌·토치카·파수꾼)'], bon), team(ENEMY[e]), k * 7919 + 5).win) w++; r['추천 조립 ' + e] = Math.round(w / N * 100); } br.push(r); }
  console.log('보급 하나씩 붙였을 때 (추천 첫 조립)'); console.table(br);
}
module.exports = { SIM, buildOf, ENEMY, TEAM, BONUS, match, team, setMode: m => { MODE = m; } };
