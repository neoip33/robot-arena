// 체험판 v0(2026-12-27 목표) 부품 7종·상대 3판 확인용. 전투 계산은 prototype/battle-sim.js 그대로, 숫자는 docs/TRIAL-v0.md 2장.
// node tools/trial/trial-v0-sim.js [1대1 판 수=200] [팀전 판 수=150]
// 주의: battle-sim의 경기장(40×8.4m) 기준이라 시간·승률은 어림값. 3대 전멸전은 이긴 기체가 남은 내구도로 다음 상대를 맞는 단순 계산(정비 없음).
const path = require('path');
const S = require(path.join(__dirname, '..', '..', 'prototype', 'battle-sim.js')); const C = S.C;
// 무기 2종: robot-parts.json 2성 값. 회전식 소구경 = 머스킷(2성) + config 무기유형.속사형[피해 0.8, 발사간격 0.8]
C.weapons.회전포 = { ...C.weapons.말벌, name: '회전포', wt: 12, dmg: 12 * .8, rof: 3 / .8, mag: 40, pen: [73, 37] };
C.weapons.컬버린 = { ...C.weapons.대포, name: '컬버린', dmg: 62.9, pen: [167, 167], mag: 4, reload: 6 };
const LEG = { 이족: { legs: '이족', legStat: { hp: 82, load: 59 } }, 캐터필러: { legs: '캐터필러', legStat: { hp: 170, load: 111 } } };
// 머리 2종: 둘 다 판단은 계산 3단계(1.5~2성). 렌즈형 = 2성 아르주나 값(장갑 23mm, 기본 칩 카이팅), 장갑형 = 2.5성 코사크 값(장갑 28mm, 기본 칩 돌격)
// (시험한 다른 안: 장갑형만 판단 1단계로 낮추면 무기 2개를 한꺼번에 못 다뤄 거의 모든 조합에서 손해 → 함정 부품이 돼서 버림)
const HEAD = { 렌즈: { headStat: { hp: 62, armor: 23 }, chip: '카이팅', g: 3 }, 장갑: { headStat: { hp: 62, armor: 28 }, chip: '돌격', g: 3 } };
const WS = { 포: ['컬버린'], 회전: ['회전포'], '포+포': ['컬버린', '컬버린'], '회전+회전': ['회전포', '회전포'], '포+회전': ['컬버린', '회전포'] };
const mk = (l, w, h, g) => ({ ...LEG[l], body: '표준', bodyStat: { hp: 187, armor: 75, wt: 24 }, headStat: HEAD[h].headStat, chip: HEAD[h].chip, headGrade: g || HEAD[h].g,
  weapons: WS[w].map(k => ({ key: k, grade: 3 })), ammo: '철갑탄', shield: null });
function duel(a, b, ha, hb, seed) { const s = S.create(a, b, seed, { ult: true });
  if (ha) for (const k in ha) s.A.hp[k] = Math.min(s.A.hp[k], ha[k]); if (hb) for (const k in hb) s.B.hp[k] = Math.min(s.B.hp[k], hb[k]);
  while (!s.over) { S.aiOrders(s, 'A'); S.aiOrders(s, 'B'); S.step(s); } return s; }
function match(TA, TB, seed) { let i = 0, j = 0, ha = null, hb = null, t = 0, r = 0;
  while (i < TA.length && j < TB.length && r < 12) { const s = duel(TA[i], TB[j], ha, hb, seed + r * 31); t += s.time; r++;
    if (s.winner === 'A') { ha = { ...s.A.hp }; hb = null; j++; } else if (s.winner === 'B') { hb = { ...s.B.hp }; ha = null; i++; } else { i++; j++; ha = hb = null; } }
  return { win: j >= TB.length && i < TA.length, t }; }
const ENEMY = {
  '판1 순찰조': [mk('이족', '회전', '렌즈', 1), mk('이족', '회전', '렌즈', 1), mk('이족', '포', '렌즈', 1)],
  '판2 종지기': [mk('캐터필러', '포', '장갑'), mk('캐터필러', '포+회전', '렌즈'), mk('캐터필러', '포+포', '장갑')],
  '판3 어둑시니': [mk('캐터필러', '회전+회전', '장갑'), mk('이족', '회전+회전', '장갑'), mk('캐터필러', '포+회전', '렌즈', 5)],
};
const TEAM = {
  '추천 첫 조립': [mk('이족', '회전', '장갑'), mk('캐터필러', '포', '장갑'), mk('이족', '회전', '렌즈')],
  '빠른 셋(이족 회전2)': [0, 0, 0].map(() => mk('이족', '회전+회전', '장갑')),
  '캐터 앞장 + 이족 둘': [mk('캐터필러', '포+회전', '장갑'), mk('이족', '회전+회전', '장갑'), mk('이족', '회전+회전', '장갑')],
  '중포대(캐터 포2)': [0, 0, 0].map(() => mk('캐터필러', '포+포', '장갑')),
  '하중 실수(이족 포)': [0, 0, 0].map(() => mk('이족', '포', '렌즈')),
};
if (require.main === module) {
  const N1 = +process.argv[2] || 200, N3 = +process.argv[3] || 150, rows = [];
  const LEAD = { '판1 순찰조': ENEMY['판1 순찰조'][0], '판2 종지기': ENEMY['판2 종지기'][2], '판3 기함': ENEMY['판3 어둑시니'][2], '판3 호위': ENEMY['판3 어둑시니'][1] };
  for (const l in LEG) for (const w in WS) for (const h in HEAD) { const me = mk(l, w, h), ld = S.loadOf(me), r = { 조립: `${l}/${w}/${h}`, 하중: `${ld.tot}/${ld.load}` };
    for (const k in LEAD) { let win = 0, t = 0; for (let i = 0; i < N1; i++) { const s = S.run(me, LEAD[k], i * 7919 + 11); if (s.winner === 'A') win++; t += s.time; } r[k] = Math.round(win / N1 * 100); r[k + ' 초'] = Math.round(t / N1); }
    rows.push(r); }
  console.log(`1대1 승률(%)과 평균 초, 각 ${N1}판`); console.table(rows);
  const tr = []; for (const p in TEAM) { const r = { 팀: p }; for (const e in ENEMY) { let w = 0, t = 0; for (let k = 0; k < N3; k++) { const m = match(TEAM[p], ENEMY[e], k * 7919 + 5); if (m.win) w++; t += m.t; } r[e] = Math.round(w / N3 * 100); r[e + ' 초'] = Math.round(t / N3); } tr.push(r); }
  console.log(`3대 전멸전 승률(%)과 전투 시간 합(초), 각 ${N3}판`); console.table(tr);
}
module.exports = { S, mk, ENEMY, TEAM, match };
