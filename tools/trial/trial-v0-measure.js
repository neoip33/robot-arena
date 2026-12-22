// 체험판(?slice=1) 실제 값으로 서울 3판을 다시 잼: prototype/garage.js 의 무기 변환·buildOf·ENEMIES·BONUS 를 그대로 옮김, 서울 도심 엄폐물(city-korea-layout.json) 사용.
// node tools/trial/trial-v0-measure.js [판 수=150]
// 3대 전멸전: 진 기체는 교체, 이긴 기체는 남은 내구도로 계속. 정비(수리)는 하지 않음 → 사람이 수리를 잘 쓰면 조금 더 높게 나옴.
const path = require('path'), fs = require('fs'), R = p => path.join(__dirname, '..', '..', p);
const SIM = require(R('prototype/battle-sim.js')), C = SIM.C;
const std = JSON.parse(fs.readFileSync(R('prototype/models/std/std.json'), 'utf8')).parts, BY = {}; for (const p of std) BY[p.name] = p;
SIM.addMap('city', JSON.parse(fs.readFileSync(R('prototype/maps/city-korea/city-korea-layout.json'), 'utf8')));
const TPL = { 소구경: '말벌', 대구경: '대포' };
for (const p of std) if (p.part === 'weapon') { const st = p.stats, b = { ...C.weapons[TPL[p.family]] };
  C.weapons[p.name] = { ...b, name: p.name, kind: p.family, grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / st.발사간격, mag: st.탄창 ?? b.mag, reload: st.재장전초 ?? b.reload, pen: [st.관통_mm, Math.round(st.관통_mm * (st.먼거리_관통배율 || 1))] }; }
const CHIP_DEF = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' }, CFG_SPD = { 이족: 18, 캐터필러: 10 }, CFG_STR = { 이족: 1, 캐터필러: .55 };
function buildOf(r) { const L = BY[r.legs], B = BY[r.body], H = BY[r.head], tl = C.legs[L.type];
  return { legs: L.type, body: B.type, weapon: r.weps[0], weapons: r.weps.map(n => ({ key: n, grade: 3, ammo: '철갑탄' })), ammo: '철갑탄', shield: null, shields: 0, extra: 0,
    headGrade: r.grade || (H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1), chip: CHIP_DEF[H.type] || '카이팅', prefMul: 1, area: tl.area,
    legStat: { load: L.stats.적재, hp: L.stats.내구도, spd: tl.spd * L.stats.속도 / CFG_SPD[L.type], strafe: tl.strafe * (L.stats.횡이동 / CFG_STR[L.type]), armor: Math.round(tl.armor * Math.max(.6, Math.min(1.5, L.stats.적재 / 80))) },
    bodyStat: { wt: B.stats.무게, hp: B.stats.내구도, armor: B.stats.정면_유효_mm }, headStat: { hp: H.stats.내구도, armor: H.stats.장갑_mm, wt: 5 } }; }
const SB = '기준 바디 B2', SC = '대구경 포 C1', SM = '다총열 기관포', LB = '이족 하체', LT = '캐터필러 하체', HL = '렌즈형 머리', HA = '장갑형 머리';
const R_ = (legs, head, ...weps) => ({ legs, body: SB, head, weps }), G_ = (g, r) => Object.assign(r, { grade: g });
const ENEMY = { 판1: [G_(1, R_(LB, HL, SM)), G_(1, R_(LB, HL, SM)), G_(1, R_(LB, HL, SC))], 판2: [R_(LT, HA, SC), R_(LT, HL, SC, SM), R_(LT, HA, SC, SC)],
  판3: [R_(LT, HA, SM, SM), R_(LB, HA, SM, SM), G_(5, R_(LT, HL, SC, SM))] };
const TEAM = { '추천 첫 조립(말벌·토치카·파수꾼)': [R_(LB, HA, SM), R_(LT, HA, SC), R_(LB, HL, SM)], '빠른 셋(이족 다총열 2·장갑)': [0, 0, 0].map(() => R_(LB, HA, SM, SM)),
  '캐터 포+다총열 앞장 + 이족 다총열 2 둘': [R_(LT, HA, SC, SM), R_(LB, HA, SM, SM), R_(LB, HA, SM, SM)], '중포대(캐터 포 2 ×3)': [0, 0, 0].map(() => R_(LT, HA, SC, SC)),
  '하중 실수(이족 포 ×3)': [0, 0, 0].map(() => R_(LB, HL, SC)) };
const BONUS = { 없음: () => {}, 특수탄: b => { for (const w of b.weapons) { const k = C.weapons[w.key].kind; w.ammo = k === '대구경' ? '지연작약탄' : '초경심탄'; } b.ammo = b.weapons[0].ammo; },
  봉쇄칩: b => { b.chip = '하체'; }, 제압칩: b => { b.chip = '무기'; }, 지휘모듈: (b, i) => { if (i === 0) b.headGrade = 5; } };
function duel(a, b, ha, hb, seed) { const s = SIM.create(a, b, seed, { map: 'city', ult: true });
  if (ha) for (const k in ha) s.A.hp[k] = Math.min(s.A.hp[k], ha[k]); if (hb) for (const k in hb) s.B.hp[k] = Math.min(s.B.hp[k], hb[k]);
  while (!s.over) { SIM.aiOrders(s, 'A'); SIM.aiOrders(s, 'B'); SIM.step(s); } return s; }
function match(TA, TB, seed) { let i = 0, j = 0, ha = null, hb = null, t = 0, r = 0;
  while (i < TA.length && j < TB.length && r < 12) { const s = duel(TA[i], TB[j], ha, hb, seed + r * 31); t += s.time; r++;
    if (s.winner === 'A') { ha = { ...s.A.hp }; hb = null; j++; } else if (s.winner === 'B') { hb = { ...s.B.hp }; ha = null; i++; } else { i++; j++; ha = hb = null; } }
  return { win: j >= TB.length && i < TA.length, t, r }; }
const team = (rs, bon) => rs.map((r, i) => { const b = buildOf(r); (BONUS[bon] || BONUS.없음)(b, i); return b; });
if (require.main === module) {
  const N = +process.argv[2] || 150, rows = [];
  for (const p in TEAM) { const r = { 팀: p }; for (const e in ENEMY) { let w = 0, t = 0, n = 0; for (let k = 0; k < N; k++) { const m = match(team(TEAM[p]), team(ENEMY[e]), k * 7919 + 5); if (m.win) w++; t += m.t; n += m.r; }
    r[e] = Math.round(w / N * 100); r[e + ' 초'] = Math.round(t / N); r[e + ' 대결'] = +(n / N).toFixed(1); } rows.push(r); }
  console.log(`서울 도심, 3대 전멸전 승률(%) · 전투 시간 합(초) · 1대1 대결 수, 각 ${N}판`); console.table(rows);
  const br = []; for (const bon in BONUS) { const r = { 보급: bon }; for (const e of ['판2', '판3']) { let w = 0; for (let k = 0; k < N; k++) if (match(team(TEAM['추천 첫 조립(말벌·토치카·파수꾼)'], bon), team(ENEMY[e]), k * 7919 + 5).win) w++; r['추천 조립 ' + e] = Math.round(w / N * 100); } br.push(r); }
  console.log('보급 하나씩 붙였을 때 (추천 첫 조립)'); console.table(br);
}
module.exports = { SIM, buildOf, ENEMY, TEAM, BONUS, match, team };
